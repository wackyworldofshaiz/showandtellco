// Shop prices and removed products, for the portal's Inventory. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/shop — { groups, prices, over, removed }
// POST /api/portal/shop { action:'prices', values:{ ng:{ card:'3600' }, eu:{} }, staff } — change prices on the shop
// POST /api/portal/shop { action:'remove', id, label, staff } — take a product off the shop (id as in COLLECTIONS, e.g. 'card-05', 'p22:print')
// POST /api/portal/shop { action:'restore', id, staff } — put it back
// Changes are also written in the stock history. Counts are kept, so a product put back still has its number.
import { checkCode, json, store, getStock, saveStock, logChange } from '../lib/portal.mjs';
import { loadBasePrices } from '../lib/pay.mjs';
import { PRICE_GROUPS, getShop, saveShop, setPrices, applyShopPrices, readPrice } from '../lib/shop.mjs';

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  const base = await loadBasePrices(new URL(req.url).origin);
  let shop = await getShop(s);
  const view = () => {
    const now = applyShopPrices(structuredClone(base), shop.prices), prices = {};
    for (const [k] of Object.values(PRICE_GROUPS).flat()) prices[k] = { ng: readPrice(now, 'ng', k), eu: readPrice(now, 'eu', k) };
    return json({ ok: true, groups: PRICE_GROUPS, prices, over: shop.prices, removed: shop.removed });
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
