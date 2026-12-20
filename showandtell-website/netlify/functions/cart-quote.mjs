// POST /api/cart/quote — prices the cart (assets/cart.js) line by line from assets/prices.js and assets/catalog.js,
// so the cart always shows the same prices the checkout will charge. Saves nothing.
import { quoteCart, json } from '../lib/orders.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  let input;
  try { input = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }
  try { return json(await quoteCart(input || {}, new URL(req.url).origin)); }
  catch (e) { console.log('Cart quote failed: ' + e.message); return json({ error: 'We couldn’t check the prices just now. Please try again in a minute.' }, 502); }
};

export const config = { path: '/api/cart/quote' };
