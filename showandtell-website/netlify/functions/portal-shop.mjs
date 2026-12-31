// Shop prices, removed products and added products, for the portal's Inventory. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/shop — { groups, prices, over, removed, added, sections }
// POST /api/portal/shop { action:'prices', values:{ ng:{ card:'3600' }, eu:{} }, staff } — change prices on the shop
// POST /api/portal/shop { action:'remove', id, label, staff } — take a product off the shop (id as in COLLECTIONS, e.g. 'card-05', 'p22:print')
// POST /api/portal/shop { action:'restore', id, staff } — put it back
// POST /api/portal/shop { action:'save', id?, name, section, ng, eu, desc, cost, isNew, photo?, count?, staff } — add a product to the shop, or change one added here
// Changes are also written in the stock history. Counts are kept, so a product put back still has its number.
import { checkCode, json, store, whole, getStock, saveStock, logChange } from '../lib/portal.mjs';
import { loadBasePrices } from '../lib/pay.mjs';
import { PRICE_GROUPS, SECTIONS, getShop, saveShop, setPrices, applyShopPrices, readPrice, saveAdded, addedLabel } from '../lib/shop.mjs';

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  const base = await loadBasePrices(new URL(req.url).origin);
  let shop = await getShop(s);
  const view = () => {
    const now = applyShopPrices(structuredClone(base), shop.prices), prices = {};
    for (const [k] of Object.values(PRICE_GROUPS).flat()) prices[k] = { ng: readPrice(now, 'ng', k), eu: readPrice(now, 'eu', k) };
    return json({ ok: true, groups: PRICE_GROUPS, prices, over: shop.prices, removed: shop.removed, added: shop.added, sections: SECTIONS });
  };
  if (req.method === 'GET') return view();
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await req.json().catch(() => ({}));
  const log = [];
  if (body.action === 'prices') {
    const r = setPrices(shop, base, body.values);
    if (r.error) return json({ error: r.error, field: r.field }, 400);
    shop = r.shop;
    for (const c of r.changes) { const i = c.indexOf(': '); log.push({ product: c.slice(0, i), reason: 'Price changed from ' + c.slice(i + 2) }); }
  } else if (body.action === 'remove') {
    const id = String(body.id || ''), label = String(body.label || '').replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, 120);
    if (!/^[a-z0-9-]{1,60}(:(print|patch|pin))?$/.test(id) || !label) return json({ error: 'That product wasn’t found.' }, 400);
    if (!shop.removed.some((x) => x.id === id)) { shop.removed.unshift({ id, label, at: new Date().toISOString() }); log.push({ product: label, reason: 'Taken off the shop' }); }
  } else if (body.action === 'restore') {
    const x = shop.removed.find((y) => y.id === body.id);
    if (x) { shop.removed = shop.removed.filter((y) => y !== x); log.push({ product: x.label, reason: 'Put back on the shop' }); }
  } else if (body.action === 'save') {
    const none = body.count == null || String(body.count).trim() === '', count = none ? null : whole(String(body.count).trim(), 0, 99999);
    if (!none && count === null) return json({ error: 'Please check how many you have. Use a whole number, like 12.', field: 'count' }, 400);
    const r = await saveAdded(s, shop, body);
    if (r.error) return json({ error: r.error, field: r.field }, 400);
    shop = r.shop;
    const label = addedLabel(r.product), was = r.before && addedLabel(r.before), inv = await getStock(s);
    // Inventory counts products by name, so the count moves with a new name.
    if (was && was !== label && inv.items[was]) { inv.items[label] = inv.items[was]; delete inv.items[was]; }
    if (!r.before && count !== null) inv.items[label] = { count, low: null, updatedAt: new Date().toISOString() };
    logChange(inv, { product: label, change: (!r.before && count) || 0, count: inv.items[label] ? inv.items[label].count : null, reason: r.before ? (was !== label ? 'Changed on the shop. It was ' + was : 'Changed on the shop') : 'Added to the shop', staff: body.staff });
    await saveStock(s, inv);
  } else return json({ error: 'unknown-action' }, 400);
  await saveShop(s, shop);
  if (log.length) {
    const inv = await getStock(s);
    for (const e of log) logChange(inv, { product: e.product, change: 0, count: null, reason: e.reason, staff: body.staff });
    await saveStock(s, inv);
  }
  return view();
};

export const config = { path: '/api/portal/shop' };
