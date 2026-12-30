// GET /api/shop.js — the prices and removed products set in the portal's Inventory, for the shop pages.
// Every shop page loads it just before assets/prices.js. It only holds what customers can see anyway.
// Kept for up to a minute by Netlify's network, so pages stay fast. If this fails, pages use assets/prices.js as it is.
import { getShop } from '../lib/shop.mjs';

export default async () => {
  let shop = null;
  try { shop = await getShop(); } catch (e) { console.log('Shop settings failed: ' + e.message); }
  const body = shop ? { prices: shop.prices, removed: shop.removed.map((x) => x.id) } : {};
  return new Response('window.SHOP = ' + JSON.stringify(body) + ';\n', { headers: {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=0, must-revalidate',
    'netlify-cdn-cache-control': shop ? 'public, s-maxage=20, stale-while-revalidate=40' : 'no-store'
  } });
};

export const config = { path: '/api/shop.js' };
