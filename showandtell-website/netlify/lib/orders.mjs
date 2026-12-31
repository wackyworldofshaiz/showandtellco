// Shop orders paid online with Flutterwave, one product per order: a printed card (cards.html),
// sketchbooks (sketchbook.html), sticker packs (stickers.html), prints and patches (patches.html),
// Story Kits (story-kit.html), notebooks (notebook.html), earrings (earrings.html), pins (pin.html) or a tote from the builder (build-your-tote.html). Sketchbooks and Story Kits can't be bought past what's left in stock.
// An order is saved as "unpaid", the customer pays on Flutterwave's page, and once Flutterwave
// confirms it (the customer coming back, or the webhook, whichever is first) it becomes "paid":
// the customer gets a confirmation email, the shop gets one at ORDERS_EMAIL, and it shows in the
// staff portal's Orders tool.
// Settings (Netlify › Site configuration › Environment variables), on top of the Flutterwave ones in pay.mjs:
//   ORDERS_EMAIL   where new paid orders are emailed, for example hello@showandtellco.shop (optional:
//                  without it, orders are only in the staff portal)
import vm from 'node:vm';
import { getStore } from '@netlify/blobs';
import { env, newId, json, sendEmail } from './cards.mjs';
import { loadPrices, checkPayment, CURRENCY } from './pay.mjs';
import { getShop, shopStore, addedLabel, leftOf } from './shop.mjs';
import { getStock, saveStock, logChange } from './portal.mjs';

export { json };

export function store() {
  return getStore({ name: 'orders', consistency: 'strong' });
}

const INDEX = 'index/orders';
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const SYMBOL = { NGN: '₦', EUR: '€' };
export const ENVELOPES = { white: { name: 'White envelope', priceKey: null }, kraft: { name: 'Kraft envelope', priceKey: 'kraftEnvelope' } };

function clean(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
export function money(n, currency) {
  const d = currency === 'EUR' && n % 1 ? 2 : 0;
  return (SYMBOL[currency] || '') + Number(n).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: 2 });
}

// A list (CARDS, SKETCHBOOKS) from the site's own assets/catalog.js, so names, Junior cards and stock match the shop.
// file: another list file in assets/, e.g. 'wedding-catalog.js' for WEDDING_DESIGNS.
export async function loadList(origin, name, file) {
  const res = await fetch(origin + '/assets/' + (file || 'catalog.js'), { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not read the catalogue.');
  const js = await res.text();
  const head = 'var ' + name + ' = [';
  const start = js.indexOf(head);
  const end = js.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error('Could not read the catalogue.');
  return vm.runInNewContext('(' + js.slice(start + head.length - 1, end + 2) + ')', Object.create(null), { timeout: 50 });
}

// The products staff took off the shop in the portal's Inventory, as ids like 'card-05' or 'p22:print'.
async function removedIds() { return new Set((await getShop()).removed.map((x) => x.id)); }
// A list from loadList without those products. The same rules as "Taken off the shop" in assets/catalog.js.
async function forSale(origin, name, file) {
  const list = await loadList(origin, name, file);
  const pre = { CARDS: 'card-', BLANKS: '', STORY_KITS: 'kit-', SKETCHBOOKS: 'sketchbook-', STICKER_PACKS: 'stickers-' }[name];
  if (pre == null && name !== 'PATCHES') return list;
  const off = await removedIds();
  if (name !== 'PATCHES') return list.filter((x) => !off.has(pre + (name === 'CARDS' ? x.no : x.id)));
  return list.map((d) => {
    const types = (d.types || ['print', 'patch']).concat(d.pinSrc ? ['pin'] : []).filter((t) => !off.has(d.id + ':' + t));
    return { ...d, types, pinSrc: types.includes('pin') ? d.pinSrc : undefined };
  }).filter((d) => d.types.length);
}

// How many of each limited item have been paid for online: { 'sketchbook-<id>': n }.
// One entry per paid order ("sold/<item>/<order id>"), so two payments at once can't lose a count.
export async function soldCounts(s) {
  const out = {};
  const { blobs } = await s.list({ prefix: 'sold/' });
  for (const b of blobs) {
    const key = b.key.split('/')[1];
    out[key] = (out[key] || 0) + (Number(await s.get(b.key)) || 0);
  }
  return out;
}

// The stock entry an item counts against, for things made in limited numbers.
function stockKey(i) {
  if (i.type === 'sketchbook') return 'sketchbook-' + i.id;
  if (i.type === 'storykit') return 'storykit-' + i.id + '-' + i.size;
  if (i.type === 'added') return 'added-' + i.id;
  return null;
}

// The page the buyer comes back to after paying.
export function returnPath(i) {
  const e = encodeURIComponent;
  if (i.type === 'sketchbook') return '/sketchbook.html?book=' + e(i.id) + '&';
  if (i.type === 'storykit') return '/story-kit.html?kit=' + e(i.id) + '&';
  if (i.type === 'added') return '/item.html?id=' + e(i.id) + '&';
  if (i.type === 'giftwrap') return '/gift-wrapping.html?';
  if (i.type === 'patch' || i.type === 'print') return '/patches.html?design=' + e(i.id) + '&type=' + i.type + '&';
  if (i.type === 'stickers' || i.type === 'sticker') return '/stickers.html?';
  if (i.type === 'notebook') return '/notebook.html?';
  if (i.type === 'earrings') return '/earrings.html?';
  if (i.type === 'pins') return '/pin.html?';
  if (i.type === 'tote') return '/build-your-tote.html?';
  if (i.type === 'wedding') return '/wedding-design.html?d=' + e(i.id) + '&';
  return '/cards.html?';
}

// The item being bought, checked against the catalogue, with its price from prices.js.
async function pickItem(input, origin, prices) {
  const qtyOf = () => { const q = Math.floor(Number(input.qty)); return q >= 1 && q <= 10 ? q : 0; };
  const priced = (unit, what) => (typeof unit === 'number' && unit > 0 ? null : { error: what + ' don’t have a price here yet. Please order on WhatsApp for now.' });

  // These have one page each. The rest are checked in forSale.
  const single = { notebook: 'notebook', pins: 'pin', earrings: 'earrings' }[input.item];
  if (single && (await removedIds()).has(single)) return { error: 'Sorry, this isn’t available any more. Please remove it.' };

  // A product added in the portal's Inventory. It has its own prices, and its count there is what's left.
  if (input.item === 'added') {
    const shop = await getShop(), p = shop.added.find((x) => x.id === clean(input.id, 20));
    if (!p || shop.removed.some((x) => x.id === 'added-' + p.id)) return { error: 'Sorry, this isn’t available any more. Please remove it.' };
    const unit = p[input.region === 'eu' ? 'eu' : 'ng'];
    if (!(unit > 0)) return { error: 'This doesn’t have a price here yet. Please order on WhatsApp for now.' };
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    const left = leftOf((await getStock(shopStore())).items, p);
    if (left === 0) return { error: 'Sorry, this has sold out.' };
    if (left !== null && qty > left) return { error: 'Sorry, there ' + (left === 1 ? 'is only 1' : 'are only ' + left) + ' left. Please pick fewer.' };
    const gift = !!input.gift;
    return { item: { type: 'added', id: p.id, title: p.name, qty, gift, unit, price: Math.round(unit * qty * 100) / 100, detail: 'quantity ' + qty + (gift ? ', gift note' : '') } };
  }

  if (input.item === 'notebook') {
    const unit = prices.notebook;
    const bad = priced(unit, 'Notebooks');
    if (bad) return bad;
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    const gift = !!input.gift;
    return { item: { type: 'notebook', id: 'notebook', title: 'Slim notebook', qty, gift, unit, price: unit * qty,
      detail: qty + (qty === 1 ? ' notebook' : ' notebooks') + ', design to pick on WhatsApp' + (gift ? ', gift note' : '') } };
  }

  if (input.item === 'pins') {
    const unit = prices.pin;
    const bad = priced(unit, 'Pins');
    if (bad) return bad;
    const qty = Math.floor(Number(input.qty));
    if (!qty || qty < 1 || qty > 10) return { error: 'Please pick how many pins you’d like.' };
    const gift = !!input.gift;
    return { item: { type: 'pins', id: 'pin', title: 'Enamel pins', qty, gift, unit, price: unit * qty,
      detail: qty + (qty === 1 ? ' pin' : ' pins') + ', designs to pick on WhatsApp' + (gift ? ', gift note' : '') } };
  }

  if (input.item === 'earrings') {
    const unit = prices.earrings;
    const bad = priced(unit, 'Earrings');
    if (bad) return bad;
    const qty = qtyOf();
    if (!qty || qty > 5) return { error: 'Please pick how many sets you’d like.' };
    const gift = !!input.gift;
    return { item: { type: 'earrings', id: 'earrings', title: 'Earrings, set of 3 pairs', qty, gift, unit, price: unit * qty,
      detail: qty + (qty === 1 ? ' set' : ' sets') + ', designs to pick on WhatsApp' + (gift ? ', gift note' : '') } };
  }

  // A wedding design (wedding-design.html): we make it with the couple's details and email it. One per line.
  if (input.item === 'wedding-design') {
    const designs = await forSale(origin, 'WEDDING_DESIGNS', 'wedding-catalog.js');
    const d = designs.find((x) => x.id === clean(input.design, 80));
    if (!d) return { error: 'That design wasn’t found. Please pick it again.' };
    const cats = await forSale(origin, 'WEDDING_CATEGORIES', 'wedding-catalog.js');
    const cat = cats.find((c) => c.id === d.cat) || {};
    const sub = (cat.subs || []).find((x) => x.id === d.sub) || {};
    const unit = prices[d.priceKey || cat.priceKey];
    const bad = priced(unit, 'Wedding designs');
    if (bad) return bad;
    const names = clean(input.names, 120), date = clean(input.date, 40), notes = clean(input.notes, 500);
    const kind = sub.name || cat.name || 'Wedding design';
    return { item: { type: 'wedding', id: d.id, title: d.name + ': ' + kind, qty: 1, unit, price: unit, names, date, notes,
      detail: 'designed and sent by email' + (names ? ', for ' + names : '') + (date ? ', ' + date : '') } };
  }

  if (input.item === 'tote') {
    const blanks = await forSale(origin, 'BLANKS');
    const blank = blanks.find((b) => b.id === clean(input.style, 20));
    if (!blank) return { error: 'Please pick a tote first.' };
    if (blank.kind !== 'Tote') return { error: 'T-shirts can’t be bought online yet. Please order on WhatsApp for now.' };
    // Some bags also come with a zip (zipPriceKey in BLANKS), at their own price.
    const zip = !!(input.zip && blank.zipPriceKey);
    const base = prices[zip ? blank.zipPriceKey : blank.priceKey];
    const bad = priced(base, 'Totes');
    if (bad) return bad;
    const list = Array.isArray(input.designs) ? input.designs : [];
    if (list.length > 10) return { error: 'That’s more than 10 designs. Please remove some.' };
    const designs = await forSale(origin, 'PATCHES');
    const own = (d) => d.prices && d.prices[input.region === 'eu' ? 'eu' : 'ng'];
    const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) * 10) / 10 || 0));
    const placed = [];
    let sum = base;
    for (const x of list) {
      const d = designs.find((q) => q.id === clean(x && x.pid, 20));
      const type = clean(x && x.type, 10);
      const types = (d && d.types) || ['print', 'patch'];
      const has = d && (types.indexOf(type) >= 0 || (type === 'pin' && d.pinSrc));
      if (!has) return { error: 'One of the designs on your tote wasn’t found. Please remove it and add it again.' };
      const p = own(d) && own(d)[type] != null ? own(d)[type] : prices[type];
      if (typeof p !== 'number' || p < 0) return { error: 'Some designs don’t have a price here yet. Please order on WhatsApp for now.' };
      sum += p;
      placed.push({ pid: d.id, name: d.name, type, price: p, side: x.side === 'back' ? 'back' : 'front',
        x: num(x.x, 0, 100), y: num(x.y, 0, 100), s: num(x.s, 0, 4), r: num(x.r, -360, 360) });
    }
    const view = Buffer.from(JSON.stringify({ st: blank.id, z: zip ? 1 : 0, d: placed.map((q) => [q.pid, q.type, q.x, q.y, q.s, q.r, q.side === 'back' ? 1 : 0]) })).toString('base64url');
    const names = placed.map((q) => q.name + ' (' + q.type + ')');
    return { item: { type: 'tote', id: blank.id, title: blank.name + (zip ? ', with zip' : ''), zip, qty: 1, designs: placed, notes: clean(input.notes, 300), price: sum,
      layoutUrl: origin + '/build-your-tote.html?view=' + view,
      detail: placed.length ? placed.length + (placed.length === 1 ? ' design: ' : ' designs: ') + names.join(', ') : 'no designs' } };
  }

  if (input.item === 'stickers') {
    const packs = await forSale(origin, 'STICKER_PACKS');
    const pack = packs.find((x) => x.id === clean(input.pack, 60));
    if (!pack) return { error: 'That sticker pack wasn’t found. Please pick it again.' };
    const unit = prices.stickerPack;
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    return priced(unit, 'Sticker packs') || { item: { type: 'stickers', id: pack.id, title: pack.name, qty, unit, price: unit * qty,
      detail: qty === 1 ? '1 pack' : qty + ' packs' } };
  }

  // Single stickers (stickers.html): any mix of designs, priced 'sticker' each. picks: [{ id, qty }].
  if (input.item === 'single-stickers') {
    const unit = prices.sticker;
    const bad = priced(unit, 'Single stickers');
    if (bad) return bad;
    const all = await forSale(origin, 'STICKER_LIST');
    const picks = Array.isArray(input.picks) ? input.picks.slice(0, 40) : [];
    const chosen = [];
    let qty = 0;
    for (const x of picks) {
      const st = all.find((y) => y.id === clean(x && x.id, 40));
      const n = Math.floor(Number(x && x.qty));
      if (!st || !(n >= 1 && n <= 20)) return { error: 'One of your stickers wasn’t found. Please pick it again.' };
      const had = chosen.find((c) => c.id === st.id);
      if (had) had.qty += n; else chosen.push({ id: st.id, name: st.name, qty: n });
      qty += n;
    }
    if (!qty) return { error: 'Please pick at least one sticker.' };
    if (qty > 50) return { error: 'That’s more than 50 stickers. For big orders, please message us on WhatsApp.' };
    return { item: { type: 'sticker', id: 'single-stickers', title: 'Single stickers', qty, unit, price: unit * qty, stickers: chosen,
      detail: chosen.map((c) => (c.qty > 1 ? c.qty + ' × ' : '') + c.name).join(', ') } };
  }

  if (input.item === 'giftwrap') {
    const base = prices.giftWrap;
    const bad = priced(base, 'Gift wrapping options');
    if (bad) return bad;
    const PAPERS = { none: null, christmas: 'Christmas paper', showandtell: 'Show and Tell paper' };
    const paper = clean(input.paper, 20);
    if (!(paper in PAPERS)) return { error: 'Please pick a wrapping paper.', field: 'paper' };
    const ribbon = !!input.ribbon, bag = !!input.bag;
    const extras = [[paper !== 'none', 'giftWrapPaper'], [ribbon, 'giftWrapRibbon'], [bag, 'giftWrapBag']];
    let unit = base;
    for (const [on, key] of extras) {
      if (!on) continue;
      if (typeof prices[key] !== 'number' || prices[key] < 0) return { error: 'That option isn’t available here yet. Please order on WhatsApp for now.' };
      unit += prices[key];
    }
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many gifts to wrap.' };
    const parts = [PAPERS[paper] || 'no wrapping paper', ribbon ? 'ribbon' : null, bag ? 'custom paper bag' : null].filter(Boolean);
    return { item: { type: 'giftwrap', id: 'giftwrap', title: 'Gift wrapping', qty, paper, ribbon, bag, unit, price: unit * qty,
      notes: clean(input.wrapNote, 300),
      detail: qty + (qty === 1 ? ' gift' : ' gifts') + ': ' + parts.join(', ') } };
  }

  // A print or a patch on its own, without a tote.
  if (input.item === 'patch' || input.item === 'print') {
    const type = input.item;
    const designs = await forSale(origin, 'PATCHES');
    const d = designs.find((x) => x.id === clean(input.design, 20));
    if (!d || (d.types || ['print', 'patch']).indexOf(type) < 0) return { error: 'That ' + type + ' wasn’t found. Please pick it again.' };
    const own = d.prices && d.prices[input.region === 'eu' ? 'eu' : 'ng'];
    const unit = own && own[type] != null ? own[type] : prices[type];
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    return priced(unit, type === 'patch' ? 'Patches' : 'Prints') || { item: { type, id: d.id, title: d.name + ' ' + type, qty, unit, price: unit * qty,
      detail: qty === 1 ? '1 ' + type : qty + (type === 'patch' ? ' patches' : ' prints') } };
  }

  if (input.item === 'storykit') {
    const kits = await forSale(origin, 'STORY_KITS');
    const kit = kits.find((x) => x.id === clean(input.kit, 60));
    if (!kit) return { error: 'That Story Kit wasn’t found. Please pick it again.' };
    const size = clean(input.size, 6);
    if (!(size in (kit.stock || {}))) return { error: 'Please pick a size.', field: 'size' };
    const unit = prices[kit.priceKey || 'storyKit'];
    const bad = priced(unit, 'Story Kits');
    if (bad) return bad;
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    const left = Math.max(0, (kit.stock[size] || 0) - ((await soldCounts(store()))['storykit-' + kit.id + '-' + size] || 0));
    if (left === 0) return { error: 'Sorry, size ' + size + ' has sold out.' };
    if (qty > left) return { error: 'Sorry, there ' + (left === 1 ? 'is only 1' : 'are only ' + left) + ' left in size ' + size + '. Please pick fewer.' };
    const gift = !!input.gift;
    return { item: { type: 'storykit', id: kit.id, size, title: 'Story Kit: ' + kit.name, qty, gift, unit, price: unit * qty,
      detail: 'size ' + size + ', ' + qty + (qty === 1 ? ' kit' : ' kits') + (gift ? ', gift note' : '') } };
  }

  if (input.item === 'sketchbook') {
    const books = await forSale(origin, 'SKETCHBOOKS');
    const sb = books.find((b) => b.id === clean(input.book, 60));
    if (!sb) return { error: 'That sketchbook wasn’t found. Please pick it again.' };
    const unit = prices[sb.priceKey || 'sketchbook'];
    if (typeof unit !== 'number' || unit <= 0) return { error: 'Sketchbooks don’t have a price here yet. Please order on WhatsApp for now.' };
    const qty = qtyOf();
    if (!qty) return { error: 'Please pick how many you’d like.' };
    const left = Math.max(0, (sb.stock || 0) - ((await soldCounts(store()))['sketchbook-' + sb.id] || 0));
    if (left === 0) return { error: 'Sorry, this sketchbook has sold out.' };
    if (qty > left) return { error: 'Sorry, there ' + (left === 1 ? 'is only 1' : 'are only ' + left) + ' left. Please pick fewer.' };
    const gift = !!input.gift;
    return { item: { type: 'sketchbook', id: sb.id, title: sb.name, qty, gift, unit, price: unit * qty,
      detail: 'sketchbook, ' + qty + (qty === 1 ? ' copy' : ' copies') + (gift ? ', gift note' : '') } };
  }

  const cards = await forSale(origin, 'CARDS');
  const card = cards.find((c) => c.no === clean(input.card, 6));
  if (!card) return { error: 'That card wasn’t found. Please pick it again.' };
  const forWho = card.for || [];
  if (forWho.indexOf('junior') >= 0 && forWho.indexOf('adults') < 0) return { error: 'Junior cards aren’t available to buy yet.' };
  const envelope = ENVELOPES[input.envelope] ? input.envelope : 'white';
  const base = prices.card;
  const extra = ENVELOPES[envelope].priceKey ? prices[ENVELOPES[envelope].priceKey] : 0;
  if (typeof base !== 'number' || base <= 0) return { error: 'Cards don’t have a price yet. Please try again soon.' };
  if (typeof extra !== 'number' || extra < 0) return { error: 'The kraft envelope isn’t available here yet. Please pick the white one.', field: 'envelope' };
  const size = (card.sizes || ['A5'])[0];
  // One card unless qty is given (the cart can ask for more than one of the same card).
  const qty = input.qty == null ? 1 : qtyOf();
  if (!qty) return { error: 'Please pick how many cards you’d like.' };
  // cardBulk in prices.js: a lower price per card at exactly that many, e.g. { 5: 5.5, 10: 5.25 }, as on cards.html.
  const bulk = prices.cardBulk && typeof prices.cardBulk === 'object' ? prices.cardBulk[qty] : null;
  const unit = (typeof bulk === 'number' && bulk > 0 ? bulk : base) + extra;
  return { item: { type: 'card', no: card.no, title: card.title, size, envelope, envelopeName: ENVELOPES[envelope].name, qty, unit, price: unit * qty,
    detail: size + ', ' + ENVELOPES[envelope].name.toLowerCase() + (qty > 1 ? ', ' + qty + ' cards' : '') } };
}

// ---------- The cart ----------
// The same product twice (same options, any quantity) counts as one line, so stock and the 10-per-line limit are checked together.
const MAX_CART = 20;
function sameKey(x) {
  if (x.item === 'single-stickers') return 'single-stickers';
  const c = Object.assign({}, x); delete c.qty; delete c.key; delete c.region;
  return JSON.stringify(c, Object.keys(c).sort());
}
function mergeCart(list) {
  const out = [];
  for (const raw of list.slice(0, 60)) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const x = Object.assign({}, raw);
    delete x.items; // no carts inside carts
    const had = out.find((y) => sameKey(y) === sameKey(x));
    if (had && x.item === 'single-stickers') had.picks = (had.picks || []).concat(x.picks || []);
    else if (had && x.item !== 'tote' && x.item !== 'wedding-design') had.qty = (Number(had.qty) || 1) + (Number(x.qty) || 1); // a tote is one of a kind: two stay two lines
    else out.push(x);
  }
  return out;
}
// Every product in the cart, priced like a single buy. { items } or { error, index }.
async function pickCart(list, region, origin, prices) {
  const entries = mergeCart(list);
  if (!entries.length) return { error: 'Your cart is empty.' };
  if (entries.length > MAX_CART) return { error: 'That’s more than ' + MAX_CART + ' different things. Please split it into two orders.' };
  const items = [];
  for (let n = 0; n < entries.length; n++) {
    const got = await pickItem(Object.assign({}, entries[n], { region }), origin, prices);
    if (got.error) return { error: got.error, index: n };
    items.push(got.item);
  }
  // Limited items (sketchbooks, Story Kit sizes) in more than one line, e.g. one as a gift: check the stock for them together.
  const groups = {};
  items.forEach((i, n) => { const k = stockKey(i); if (k) (groups[k] = groups[k] || []).push(n); });
  for (const k of Object.keys(groups)) {
    if (groups[k].length < 2) continue;
    const qty = groups[k].reduce((t, n) => t + items[n].qty, 0);
    const got = await pickItem(Object.assign({}, entries[groups[k][0]], { region, qty: Math.min(qty, 10) }), origin, prices);
    if (got.error) return { error: got.error, index: groups[k][0] };
    if (qty > 10) return { error: 'That’s more than 10 of ' + items[groups[k][0]].title + '. Please pick fewer.', index: groups[k][0] };
  }
  return { items };
}
// What the cart costs, line by line, without saving anything (the cart drawer asks for this).
// Each line is priced on its own, so one problem (sold out, no price in euros) doesn't hide the rest.
export async function quoteCart(input, origin) {
  const region = CURRENCY[input.region] ? input.region : 'ng';
  const currency = CURRENCY[region];
  const prices = (await loadPrices(origin))[region] || {};
  const list = Array.isArray(input.items) ? input.items.slice(0, 60) : [];
  const lines = [];
  for (const x of list) {
    const got = x && typeof x === 'object' ? await pickItem(Object.assign({}, x, { region }), origin, prices) : { error: 'Something went wrong with this item.' };
    lines.push(got.error ? { ok: false, error: got.error }
      : { ok: true, title: got.item.title, detail: detailOf(got.item), qty: got.item.qty || 1, price: got.item.price, priceText: money(got.item.price, currency) });
  }
  const total = Math.round(lines.reduce((t, l) => t + (l.ok ? l.price : 0), 0) * 100) / 100;
  const whole = mergeCart(list).length > 0 ? await pickCart(list, region, origin, prices) : { error: 'Your cart is empty.' };
  return { currency, lines, total, totalText: money(total, currency), ok: !whole.error && lines.every((l) => l.ok), error: whole.error || null, index: whole.index ?? null };
}

// Checks the order form and works out the price on the server, from prices.js and catalog.js.
// Returns { order } or { error, field }.
export async function buildOrder(input, origin) {
  const region = CURRENCY[input.region] ? input.region : 'ng';
  const currency = CURRENCY[region];
  const prices = (await loadPrices(origin))[region] || {};
  // One product (the older buy buttons) or a whole cart: input.items, each like the one-product input.
  const many = Array.isArray(input.items);
  const picked = many ? await pickCart(input.items, region, origin, prices) : await pickItem(input, origin, prices);
  if (picked.error) return picked;
  const items = many ? picked.items : [picked.item];

  // skip: the buyer gave only an email (Flutterwave needs one) and will sort out delivery or pickup on WhatsApp.
  const skip = !!input.skip;
  const customer = skip
    ? { name: '', email: clean(input.email, 200).toLowerCase(), phone: '' }
    : { name: clean(input.name, 80), email: clean(input.email, 200).toLowerCase(), phone: clean(input.phone, 30) };
  if (!skip && !customer.name) return { error: 'Please add your name.', field: 'name' };
  if (!EMAIL_RE.test(customer.email)) return { error: skip ? 'Please add your email: we send your receipt there.' : 'Please check your email address.', field: 'email' };
  if (!skip && !/^\+?[0-9 ()-]{7,20}$/.test(customer.phone)) return { error: 'Please add your WhatsApp number, with the country code.', field: 'phone' };

  // Only wedding designs in the order: nothing to deliver, the design is sent by email.
  const digital = items.every((i) => i.type === 'wedding');
  const method = digital ? 'email' : skip ? 'later' : input.delivery === 'pickup' ? 'pickup' : 'delivery';
  const delivery = { method, address: method === 'delivery' ? clean(input.address, 300) : '' };
  if (method === 'delivery' && delivery.address.length < 8) return { error: 'Please add the full delivery address.', field: 'address' };

  return {
    order: {
      id: newId(14), status: 'unpaid', region, currency,
      items, total: Math.round(items.reduce((t, i) => t + i.price, 0) * 100) / 100,
      customer, delivery, note: clean(input.note, 300),
      createdAt: new Date().toISOString()
    }
  };
}

function summary(o) {
  return { id: o.id, number: o.number || null, status: o.status, name: o.customer.name, phone: o.customer.phone, email: o.customer.email,
    items: o.items.map((i) => i.title + ' · ' + detailOf(i) + (i.notes ? ' · Notes: ' + i.notes : '')),
    links: o.items.filter((i) => i.layoutUrl).map((i) => i.layoutUrl), total: o.total, currency: o.currency, delivery: o.delivery,
    note: o.note, createdAt: o.createdAt, paidAt: o.paid ? o.paid.at : null, done: !!o.done,
    manual: !!o.manual, via: o.paid && o.paid.via ? o.paid.via : null, edited: !!(o.edits && o.edits.length),
    lines: o.manual ? o.items.map((i) => ({ product: i.title, qty: i.qty || 1, price: i.unit != null ? i.unit : i.price, cost: i.unitCost ?? null })) : undefined };
}

// ---------- Orders added by hand in the portal (paid by transfer, cash, POS...) ----------
const PAID_VIA = ['Bank transfer', 'Cash', 'POS', 'Flutterwave', 'Other'];
const naira = (n) => '₦' + Number(n).toLocaleString('en-GB', { maximumFractionDigits: 2 });
// Checks the contact and delivery details (any order) and, for orders added by hand, the products,
// amounts, how and when it was paid. lines: [{ product, qty, price }], from the inventory list or typed in.
function handFields(input, withItems) {
  const f = {};
  const name = clean(input.name, 80);
  if (!name) return { error: 'Please add the customer’s name.', field: 'name' };
  const email = clean(input.email, 200).toLowerCase();
  if (email && !EMAIL_RE.test(email)) return { error: 'Please check the email address, or leave it empty.', field: 'email' };
  f.customer = { name, email, phone: clean(input.phone, 30) };
  const method = ['delivery', 'pickup', 'handed', 'later', 'email'].includes(input.delivery) ? input.delivery : 'handed';
  f.delivery = { method, address: method === 'delivery' ? clean(input.address, 300) : '' };
  f.note = clean(input.note, 300);
  if (!withItems) return { fields: f };
  const lines = [];
  for (const l of Array.isArray(input.lines) ? input.lines.slice(0, 30) : []) {
    const product = clean(l && l.product, 120);
    if (!product) continue;
    const qty = Number(l.qty), blank = l.price === '' || l.price == null, price = Math.round(Number(l.price) * 100) / 100;
    if (!Number.isInteger(qty) || qty < 1 || qty > 999) return { error: 'Please check how many of “' + product + '”.', field: 'lines' };
    if (blank || !(price >= 0) || price > 100000000) return { error: 'Please add a price for “' + product + '”.', field: 'lines' };
    // cost: what one costs you (optional). Empty uses the cost prices list in the portal.
    const noCost = l.cost === '' || l.cost == null, cost = Math.round(Number(l.cost) * 100) / 100;
    if (!noCost && !(cost >= 0 && cost <= 100000000)) return { error: 'Please check the cost of “' + product + '”.', field: 'lines' };
    lines.push({ product, qty, price, cost: noCost ? null : cost });
  }
  if (!lines.length) return { error: 'Please add what they bought.', field: 'lines' };
  const total = Math.round(lines.reduce((t, l) => t + l.qty * l.price, 0) * 100) / 100;
  if (!(total > 0)) return { error: 'The total is ₦0. Please check the prices.', field: 'lines' };
  const day = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : null;
  const paidAt = day ? new Date(day + 'T12:00:00+01:00') : new Date();
  if (isNaN(paidAt) || paidAt.getTime() > Date.now() + 864e5) return { error: 'Please check the date.', field: 'date' };
  f.items = lines.map((l) => ({ title: l.product, qty: l.qty, price: l.qty * l.price, unit: l.price, unitCost: l.cost, detail: l.qty + ' × ' + naira(l.price) }));
  f.total = total;
  f.via = PAID_VIA.includes(input.via) ? input.via : 'Other';
  f.paidAt = paidAt.toISOString();
  return { fields: f };
}
export async function addManualOrder(s, input) {
  const r = handFields(input, true);
  if (r.error) return r;
  const f = r.fields;
  const o = {
    id: newId(14), number: await nextNumber(s), status: 'paid', manual: true, region: 'ng', currency: 'NGN',
    items: f.items, total: f.total, customer: f.customer, delivery: f.delivery, note: f.note,
    createdAt: new Date().toISOString(),
    paid: { by: 'manual', via: f.via, at: f.paidAt, addedBy: clean(input.addedBy, 40) },
    done: !!input.done, doneAt: input.done ? new Date().toISOString() : null
  };
  await s.setJSON('order/' + o.id, o);
  await saveIndex(s, o);
  return { order: o };
}
// Changes an order. One added by hand can change everything; one paid online keeps its products and amount
// (that's what Flutterwave charged), but the contact details, delivery and note can be corrected.
export async function editOrder(s, id, input) {
  const o = await s.get('order/' + id, { type: 'json' });
  if (!o) return { error: 'That order wasn’t found.' };
  const r = handFields(input, !!o.manual);
  if (r.error) return r;
  const f = r.fields;
  o.customer = f.customer; o.delivery = f.delivery; o.note = f.note;
  if (o.manual) {
    o.items = f.items; o.total = f.total;
    o.paid = { ...o.paid, via: f.via, at: f.paidAt };
  }
  o.edits = (o.edits || []).concat({ at: new Date().toISOString(), by: clean(input.addedBy, 40) }).slice(-20);
  await s.setJSON('order/' + o.id, o);
  await saveIndex(s, o);
  return { order: o };
}
// Deletes an order added by hand (a duplicate or a mistake). Orders paid online can't be deleted.
export async function deleteManualOrder(s, id) {
  const o = await s.get('order/' + id, { type: 'json' });
  if (!o || !o.manual) return false;
  await s.delete('order/' + id);
  const list = (await s.get(INDEX, { type: 'json' })) || [];
  await s.setJSON(INDEX, list.filter((x) => x.id !== id));
  return true;
}

// Naira totals of paid orders, for the cards at the top of the portal's Orders. Days are Lagos days.
// costOf(order summary): { cost, missing } (see lib/costs.mjs); without it there's no profit.
export function orderStats(list, costOf) {
  const lagos = (t) => new Date(t + 3600e3); // UTC+1, no daylight saving
  const now = lagos(Date.now());
  const today = now.toISOString().slice(0, 10), month = today.slice(0, 7);
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (now.getUTCDay() + 6) % 7)).toISOString().slice(0, 10);
  const blank = () => ({ total: 0, count: 0, cost: 0, profit: 0, missing: 0 });
  const out = { today: blank(), week: blank(), month: blank(), all: blank(), unpaid: 0, missingNames: [] };
  for (const o of list) {
    if (o.currency !== 'NGN') continue;
    if (o.status !== 'paid') { out.unpaid++; continue; }
    const d = lagos(Date.parse(o.paidAt || o.createdAt)).toISOString().slice(0, 10);
    const c = costOf ? costOf(o) : { cost: 0, missing: [] };
    for (const n of c.missing) if (!out.missingNames.includes(n) && out.missingNames.length < 12) out.missingNames.push(n);
    const add = (k) => {
      const x = out[k], t = Number(o.total) || 0;
      x.total += t; x.count++; x.cost += c.cost; x.profit += t - c.cost;
      if (c.missing.length) x.missing++;
    };
    add('all');
    if (d.slice(0, 7) === month) add('month');
    if (d >= monday) add('week');
    if (d === today) add('today');
  }
  return out;
}
export async function saveIndex(s, o) {
  const list = (await s.get(INDEX, { type: 'json' })) || [];
  const at = list.findIndex((x) => x.id === o.id);
  if (at >= 0) list[at] = summary(o); else list.unshift(summary(o));
  await s.setJSON(INDEX, list.slice(0, 1000));
}
// Deletes unpaid orders (tests, or payments that were never finished). A paid order is never deleted,
// and nor is one made in the last hour, in case that customer is still on Flutterwave's page.
// ids: the orders to delete, or null for every unpaid one. Returns how many were deleted.
export async function deleteUnpaid(s, ids) {
  const cutoff = Date.now() - 3600e3;
  const list = (await s.get(INDEX, { type: 'json' })) || [];
  const gone = new Set();
  for (const x of list) {
    if (x.status !== 'unpaid' || (ids && !ids.includes(x.id)) || !(Date.parse(x.createdAt) < cutoff)) continue;
    const o = await s.get('order/' + x.id, { type: 'json' });
    if (o && o.status !== 'unpaid') continue;
    if (await s.get('paid/' + x.id)) continue;
    await s.delete('order/' + x.id);
    gone.add(x.id);
  }
  if (gone.size) {
    const now = (await s.get(INDEX, { type: 'json' })) || [];
    await s.setJSON(INDEX, now.filter((x) => !gone.has(x.id)));
  }
  return gone.size;
}
export async function listOrders(s) { return (await s.get(INDEX, { type: 'json' })) || []; }

// Order numbers people can read out: ST-0001, ST-0002...
async function nextNumber(s) {
  for (let i = 0; i < 20; i++) {
    const n = ((await s.get('counter/orders', { type: 'json' })) || 0) + 1;
    const { modified } = await s.set('number/' + n, '1', { onlyIfNew: true });
    if (modified) { await s.setJSON('counter/orders', n); return 'ST-' + String(n).padStart(4, '0'); }
    await s.setJSON('counter/orders', n);
  }
  return 'ST-' + Date.now().toString(36).toUpperCase();
}

function detailOf(i) { return i.detail || (i.size + ', ' + String(i.envelopeName || '').toLowerCase()); }
function lines(o) {
  const d = o.delivery.method === 'pickup' ? 'Pickup (we’ll message you on WhatsApp to arrange it)'
    : o.delivery.method === 'email' ? 'Sent by email: we’ll get in touch for your details, then email your design'
    : o.delivery.method === 'later' ? 'Delivery or pickup: to sort out on WhatsApp (details skipped at checkout)'
    : 'Delivery to: ' + o.delivery.address;
  return {
    items: o.items.map((i) => i.title + ' (' + detailOf(i) + ') · ' + money(i.price, o.currency)),
    delivery: d
  };
}
function emailHtml(title, intro, o, extra) {
  const l = lines(o);
  const row = (a, b) => '<tr><td style="padding:6px 0;color:#6B6B68;vertical-align:top;width:120px">' + esc(a) + '</td><td style="padding:6px 0;color:#1A0B45">' + b + '</td></tr>';
  return '<!doctype html><html><body style="margin:0;background:#F6F1E7;padding:32px 16px;font:16px/1.55 Helvetica,Arial,sans-serif;color:#1A0B45">'
    + '<div style="max-width:520px;margin:0 auto;background:#FFFFFF;border-radius:18px;padding:28px">'
    + '<h1 style="margin:0 0 12px;font-size:24px">' + esc(title) + '</h1><p style="margin:0 0 18px">' + intro + '</p>'
    + '<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px">'
    + row('Order', esc(o.number)) + row('Order details', l.items.map(esc).join('<br>')) + row('Paid', esc(money(o.total, o.currency)))
    + row(o.delivery.method === 'pickup' ? 'Pickup' : 'Delivery', esc(o.delivery.method === 'pickup' ? 'We’ll message you on WhatsApp to arrange it'
      : o.delivery.method === 'email' ? 'By email, once your design is ready'
      : o.delivery.method === 'later' ? 'To sort out on WhatsApp: send us your order number' : o.delivery.address))
    + o.items.filter((i) => i.layoutUrl).map((i) => row('Layout', '<a href="' + esc(i.layoutUrl) + '" style="color:#5D1AFA">See the ' + esc(i.title.toLowerCase()) + ' design</a>')).join('')
    + o.items.filter((i) => i.notes).map((i) => row('Notes', esc(i.notes))).join('')
    + (o.note ? row('Note', esc(o.note)) : '') + (extra || '')
    + '</table></div><p style="max-width:520px;margin:16px auto 0;font-size:13px;color:#6B6B68">Show and Tell Co · Everyday joy, printed to keep</p></body></html>';
}
function customerEmail(o) {
  const l = lines(o);
  return {
    to: o.customer.email, replyTo: env('ORDERS_EMAIL'),
    subject: 'Your Show and Tell order ' + o.number,
    html: emailHtml('Thank you' + (o.customer.name ? ', ' + o.customer.name.split(' ')[0] : '') + '!', o.delivery.method === 'email'
      ? 'We’ve got your order and payment. Within 48 hours we’ll ' + (o.customer.phone ? 'message you on WhatsApp at ' + esc(o.customer.phone) : 'reply to this email') + ' for your names, date and wording, then send your design to this email address.'
      : o.delivery.method === 'later'
      ? 'We’ve got your order and payment. Please message us on WhatsApp at +234 705 777 6753, or reply to this email, with your order number ' + esc(o.number) + ' and tell us whether you’d like delivery or pickup. Delivery is paid separately.'
      : 'We’ve got your order and payment. We’ll message you on WhatsApp at ' + esc(o.customer.phone) + (o.delivery.method === 'pickup' ? ' to arrange pickup.' : ' with the delivery fee before we send it. In Abuja it’s the fee on the delivery app; elsewhere in Nigeria, what our delivery partner charges.'), o),
    text: 'Thank you! Order ' + o.number + '\n' + l.items.join('\n') + '\nPaid: ' + money(o.total, o.currency) + '\n' + l.delivery + '\n' + (o.delivery.method === 'email'
      ? 'Within 48 hours we’ll ' + (o.customer.phone ? 'message you on WhatsApp at ' + o.customer.phone : 'reply to this email') + ' for your details, then send your design to this email address.'
      : o.delivery.method === 'later'
      ? 'Please message us on WhatsApp at +234 705 777 6753, or reply to this email, with your order number to arrange delivery or pickup.'
      : 'We’ll message you on WhatsApp at ' + o.customer.phone + (o.delivery.method === 'pickup' ? ' to arrange pickup.' : ' with the delivery fee before we send it.'))
  };
}
function shopEmail(o) {
  const l = lines(o);
  const who = 'Skipped the details: only an email. They should message you on WhatsApp with the order number; you can also reply to this email.';
  const extra = '<tr><td style="padding:6px 0;color:#6B6B68">Customer</td><td style="padding:6px 0">' + (!o.customer.phone ? esc(o.customer.email) + '<br>' + esc(who) : esc(o.customer.name) + '<br>' + esc(o.customer.email) + '<br>WhatsApp ' + esc(o.customer.phone)) + '</td></tr>';
  return {
    to: env('ORDERS_EMAIL'), replyTo: o.customer.email,
    subject: 'New order ' + o.number + ': ' + o.items.map((i) => i.title).join(', '),
    html: emailHtml('New paid order', 'Paid online with Flutterwave' + (o.paid && o.paid.id ? ' (transaction ' + esc(o.paid.id) + ')' : '') + '.', o, extra),
    text: 'New paid order ' + o.number + '\n' + l.items.join('\n') + '\nPaid: ' + money(o.total, o.currency) + '\n' + l.delivery + '\n' + (!o.customer.phone ? o.customer.email + ' (skipped the details; they should message you on WhatsApp)' : o.customer.name + ', ' + o.customer.email + ', WhatsApp ' + o.customer.phone) + (o.note ? '\nNote: ' + o.note : '')
  };
}

// Products added in the portal come off their count in Inventory once they're paid for.
async function takeOffAdded(o) {
  const mine = o.items.filter((i) => i.type === 'added');
  if (!mine.length) return;
  const s = shopStore(), shop = await getShop(s), inv = await getStock(s);
  let changed = false;
  for (const i of mine) {
    const p = shop.added.find((x) => x.id === i.id), it = p && inv.items[addedLabel(p)];
    if (!it) continue; // not being counted
    it.count -= i.qty; it.updatedAt = new Date().toISOString(); changed = true;
    logChange(inv, { product: addedLabel(p), change: -i.qty, count: it.count, reason: 'Sold online, order ' + o.number });
  }
  if (changed) await saveStock(s, inv);
}

// Once Flutterwave confirms the payment. The "paid/<id>" entry makes sure this runs once,
// even when the customer's return and the webhook arrive together.
export async function finishOrderPayment(id, transactionId) {
  const s = store();
  let o = await s.get('order/' + id, { type: 'json' });
  if (!o) return { error: 'not-found' };
  if (o.status !== 'unpaid') return { order: await settled(s, o) };
  const check = await checkPayment(transactionId, { txRef: o.txRef, amount: o.total, currency: o.currency });
  if (!check.ok) return { order: o, notPaid: check.reason, status: check.status };
  const { modified } = await s.set('paid/' + id, check.tx.id, { onlyIfNew: true });
  if (!modified) return { order: await settled(s, await s.get('order/' + id, { type: 'json' })) };

  o.status = 'paid';
  o.paid = { by: 'flutterwave', ...check.tx };
  o.number = await nextNumber(s);
  for (const i of o.items) {
    const key = stockKey(i);
    if (key && i.type !== 'added') await s.set('sold/' + key + '/' + o.id, String(i.qty));
  }
  await s.setJSON('order/' + id, o);
  await saveIndex(s, o);
  await takeOffAdded(o).catch((e) => console.error('stock', e)); // never blocks the order
  const sent = await sendEmail(customerEmail(o));
  o.emails = { customer: sent.id ? 'sent' : (sent.error || sent.note || 'not sent') };
  if (env('ORDERS_EMAIL')) { const shop = await sendEmail(shopEmail(o)); o.emails.shop = shop.id ? 'sent' : (shop.error || 'not sent'); }
  o.finishedAt = new Date().toISOString();
  await s.setJSON('order/' + id, o);
  return { order: o };
}

// Waits for the other request to finish marking the order paid.
async function settled(s, o) {
  for (let i = 0; i < 15 && o && o.status === 'paid' && !o.finishedAt; i++) {
    await new Promise((r) => setTimeout(r, 400));
    o = await s.get('order/' + o.id, { type: 'json' });
  }
  return o;
}

// What the shop page shows the customer after paying.
export function receiptView(o) {
  return { number: o.number, total: money(o.total, o.currency), items: lines(o).items, delivery: lines(o).delivery, email: o.customer.email, phone: o.customer.phone };
}
