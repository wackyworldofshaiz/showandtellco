// GET /api/shop.js — the prices, removed products and added products set in the portal's Inventory, for the shop pages.
// Every shop page loads it just before assets/prices.js. It only holds what customers can see anyway.
// Kept for up to a minute by Netlify's network, so pages stay fast. If this fails, pages use assets/prices.js as it is.
import { getShop, publicAdded, shopStore } from '../lib/shop.mjs';
import { getStock } from '../lib/portal.mjs';

export default async () => {
  let shop = null, items = null;
  try { shop = await getShop(); if (shop.added.length) items = (await getStock(shopStore())).items; } catch (e) { console.log('Shop settings failed: ' + e.message); }
  const body = shop ? { prices: shop.prices, removed: shop.removed.map((x) => x.id), added: publicAdded(shop, items) } : {};
  return new Response('window.SHOP = ' + JSON.stringify(body).replace(/</g, '\\u003c') + ';\n', { headers: {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=0, must-revalidate',
    'netlify-cdn-cache-control': shop ? 'public, s-maxage=20, stale-while-revalidate=40' : 'no-store'
  } });
};

export const config = { path: '/api/shop.js' };
