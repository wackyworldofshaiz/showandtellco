// Prices changed and products taken off the shop in the staff portal's Inventory.
// The starting prices are in assets/prices.js; what's changed here goes on top. Kept in Netlify Blobs
// (store "portal", key "shop"): { prices: { ng: { card: 3600 }, eu: {} }, removed: [{ id, label, at }] }.
// Shop pages read it from /api/shop.js (netlify/functions/shop-js.mjs) and the checkout reads it here,
// so what a customer sees and what they're charged come from the same place.
import { getStore } from '@netlify/blobs';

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
  return { prices: { ng: (x.prices && x.prices.ng) || {}, eu: (x.prices && x.prices.eu) || {} }, removed: x.removed || [] };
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
  const next = { prices: { ng: { ...shop.prices.ng }, eu: { ...shop.prices.eu } }, removed: shop.removed };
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
