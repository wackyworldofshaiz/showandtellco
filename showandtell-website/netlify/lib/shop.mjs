// Prices changed and products taken off the shop in the staff portal's Inventory.
// The starting prices are in assets/prices.js; what's changed here goes on top. Kept in Netlify Blobs
// (store "portal", key "shop"): { prices: { ng: { card: 3600 }, eu: {} }, removed: [{ id, label, at }], added: [product] }.
// added: products staff made in the portal, newest first (see saveAdded below).
// Shop pages read it from /api/shop.js (netlify/functions/shop-js.mjs) and the checkout reads it here,
// so what a customer sees and what they're charged come from the same place.
import { getStore } from '@netlify/blobs';
import { randomBytes } from 'node:crypto';

const KEY = 'shop';
export const shopStore = () => getStore({ name: 'portal', consistency: 'strong' });

// The prices staff can change, under the same group names as the Inventory page. Keys are from assets/prices.js;
// 'cardBulk.5' is the price of each card when someone buys 5.
export const PRICE_GROUPS = {
  'Cards': [['card', 'Card'], ['cardBulk.5', 'Each card, when they buy 5'], ['cardBulk.10', 'Each card, when they buy 10'], ['kraftEnvelope', 'Kraft envelope (extra)'], ['digitalCard', 'Digital card']],
  'Totes': [['jeanBag', 'Jean bag'], ['jeanHoboBag', 'Jean hobo bag'], ['whiteCanvasBag', 'White canvas bag'], ['blackCanvasBag', 'Black canvas bag'], ['whiteBlueBag', 'White and blue canvas bag'], ['blackXlTote', 'Black XL tote'], ['logoTote', 'Show and Tell tote'], ['logoToteZip', 'Show and Tell tote, with zip']],
  'Patches': [['patch', 'Patch']],
  'Prints': [['print', 'Print']],
  'Notebooks and sketchbooks': [['notebook', 'Slim notebook'], ['sketchbook', 'Sketchbook']],
  'Puzzles and Story Kits': [['puzzle', 'Puzzle set'], ['storyKit', 'Story Kit']],
  'Stickers, pins and earrings': [['stickerPack', 'Sticker pack'], ['sticker', 'Single sticker'], ['pin', 'Enamel pin'], ['earrings', 'Earrings, set of 3']]
};
const KEYS = Object.values(PRICE_GROUPS).flat();

export async function getShop(s) {
  const x = (await (s || shopStore()).get(KEY, { type: 'json' })) || {};
  return { prices: { ng: (x.prices && x.prices.ng) || {}, eu: (x.prices && x.prices.eu) || {} }, removed: x.removed || [], added: x.added || [] };
}
export const saveShop = (s, shop) => s.setJSON(KEY, shop);

// Puts the changed prices on top of the list from prices.js. The same rules as applyShopPrices in assets/prices.js.
export function applyShopPrices(prices, over) {
  for (const r of Object.keys(prices)) {
    for (const [k, v] of Object.entries((over && over[r]) || {})) {
      const [key, qty] = k.split('.');
      if (qty) prices[r][key] = Object.assign({}, prices[r][key], { [qty]: v });
      else prices[r][key] = v;
    }
    // Buying more never costs more: a lower price for 5 or 10 cards only counts while it is lower.
    const bulk = {};
    for (const [q, v] of Object.entries(prices[r].cardBulk || {})) if (v != null && prices[r].card != null && v < prices[r].card) bulk[q] = v;
    prices[r].cardBulk = Object.keys(bulk).length ? bulk : null;
  }
  return prices;
}
export function readPrice(prices, region, k) {
  const [key, qty] = k.split('.'), v = prices[region] && prices[region][key];
  return (qty ? v && v[qty] : v) ?? null;
}

// Checks typed prices: { ng: { card: '3600' }, eu: { card: '' } }. Empty means no price, shown as "Price coming soon".
// base: the list from prices.js. A price typed back to that one is no longer a change. Returns { shop, changes } or { error, field }.
export function setPrices(shop, base, values) {
  const changes = [], before = applyShopPrices(structuredClone(base), shop.prices);
  const next = { prices: { ng: { ...shop.prices.ng }, eu: { ...shop.prices.eu } }, removed: shop.removed, added: shop.added };
  for (const region of ['ng', 'eu']) {
    for (const [k, label] of KEYS) {
      const raw = values && values[region] && values[region][k];
      if (raw === undefined) continue;
      const t = String(raw == null ? '' : raw).replace(/[,₦€\s]/g, '');
      const n = t === '' ? null : Number(t);
      if (n !== null && (!/^\d+(\.\d{1,2})?$/.test(t) || !(n > 0) || n > 1e7 || (region === 'ng' && n % 1))) {
        return { error: 'Please check the price for ' + label + (region === 'ng' ? ' in naira. Use whole naira, like 3500.' : ' in euros. Use a price like 6 or 5.50.'), field: region + '|' + k };
      }
      if (n === readPrice(base, region, k)) delete next.prices[region][k]; else next.prices[region][k] = n;
    }
  }
  const after = applyShopPrices(structuredClone(base), next.prices);
  for (const region of ['ng', 'eu']) {
    for (const [k, label] of KEYS) {
      if (!values || !values[region] || values[region][k] === undefined) continue;
      const typed = next.prices[region][k] !== undefined ? next.prices[region][k] : readPrice(base, region, k);
      if (k.includes('.') && typed != null && typed !== readPrice(after, region, k)) {
        return { error: label + ' should be less than the normal card price. Leave it empty if there’s no lower price.', field: region + '|' + k };
      }
      const a = readPrice(before, region, k), b = readPrice(after, region, k), sym = region === 'ng' ? '₦' : '€';
      const say = (v) => (v == null ? 'no price' : sym + v.toLocaleString('en-GB'));
      if (a !== b) changes.push(label + ': ' + say(a) + ' to ' + say(b));
    }
  }
  return { shop: next, changes };
}

// ---------- Products added in the portal ----------
// { id, name, section, ng, eu, desc, photo, isNew, cost, at }. ng and eu are its own prices (null: no price yet).
// cost is what it costs us: it stays in the portal, so publicAdded leaves it out.
// section: the shop page it goes on (a key in COLLECTIONS, assets/catalog.js) and the word in front of its name in Inventory.
export const SECTIONS = { 'gift-items': 'Gift item', 'art-prints': 'Art print', 'games': 'Game', 'stationery': 'Stationery' };
export const addedLabel = (p) => SECTIONS[p.section] + ': ' + p.name;
const photoKey = (id) => 'shop-photo/' + id;
export const getPhoto = (id) => (/^[a-z0-9]{12}$/.test(id) ? shopStore().get(photoKey(id)) : null);

const rand = () => Array.from(randomBytes(12), (n) => 'abcdefghijkmnpqrstuvwxyz23456789'[n % 32]).join('');
const text = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F]/g, ' ').trim().slice(0, max);
// '' is no price. Whole naira; euros and costs can have cents.
function amount(v, whole) {
  const t = String(v == null ? '' : v).replace(/[,₦€\s]/g, '');
  if (t === '') return null;
  const n = Number(t);
  return /^\d+(\.\d{1,2})?$/.test(t) && n > 0 && n <= 1e7 && !(whole && n % 1) ? n : undefined;
}

// Adds a product, or changes one (input.id). input.photo: a JPEG as base64; leave it out to keep the one it has.
// Returns { shop, product, before } or { error, field }. The caller saves the shop.
export async function saveAdded(s, shop, input) {
  const before = input.id ? shop.added.find((p) => p.id === input.id) : null;
  if (input.id && !before) return { error: 'That product wasn’t found. It may have been changed on another computer.' };
  const name = text(input.name, 80).replace(/\s+/g, ' ');
  if (!name) return { error: 'Give the product a name.', field: 'name' };
  if (!Object.hasOwn(SECTIONS, input.section)) return { error: 'Choose where it goes on the shop.', field: 'section' };
  const p = { ...(before || { id: rand(), at: new Date().toISOString() }), name, section: input.section, desc: text(input.desc, 1500), isNew: !!input.isNew };
  p.ng = amount(input.ng, true); p.eu = amount(input.eu); p.cost = amount(input.cost);
  if (p.ng === undefined) return { error: 'Please check the naira price. Use whole naira, like 3500.', field: 'ng' };
  if (p.eu === undefined) return { error: 'Please check the euro price. Use a price like 6 or 5.50.', field: 'eu' };
  if (p.cost === undefined) return { error: 'Please check what it costs you.', field: 'cost' };
  if (p.ng === null && p.eu === null) return { error: 'Add a price.', field: 'ng' };
  if (shop.added.some((x) => x.id !== p.id && addedLabel(x).toLowerCase() === addedLabel(p).toLowerCase())) return { error: 'There’s already a product with that name there. Give this one a different name.', field: 'name' };
  if (!before && shop.added.length >= 300) return { error: 'That’s the most products that can be added here.' };
  if (input.photo) {
    const raw = String(input.photo), bytes = Buffer.from(raw.slice(0, 3e6), 'base64');
    if (raw.length >= 3e6 || !(bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF)) return { error: 'That photo couldn’t be used. Try a smaller JPG or PNG.', field: 'photo' };
    p.photo = rand(); // a new name each time, because browsers keep photos
    await s.set(photoKey(p.photo), bytes.toString('base64'));
  }
  if (!p.photo) return { error: 'Add a photo.', field: 'photo' };
  return { shop: { ...shop, added: before ? shop.added.map((x) => (x.id === p.id ? p : x)) : [p, ...shop.added] }, product: p, before };
}

// How many are left of a product, from the count in Inventory, or null when nobody counts it.
export function leftOf(items, p) { const it = items && items[addedLabel(p)]; return it ? Math.max(0, it.count) : null; }
// What shop pages may see.
export function publicAdded(shop, items) {
  const off = new Set(shop.removed.map((x) => x.id));
  return shop.added.filter((p) => !off.has('added-' + p.id)).map((p) => ({ id: p.id, name: p.name, section: p.section, kind: SECTIONS[p.section], ng: p.ng, eu: p.eu, desc: p.desc, photo: p.photo, isNew: p.isNew, left: leftOf(items, p) }));
}
