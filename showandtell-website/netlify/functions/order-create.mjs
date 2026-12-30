// POST /api/orders/create — one product from the shop, or a whole cart ({ items: [...] }), (a card, sketchbooks, sticker packs, prints, patches or a Story Kit). Checks the form, works out the price
// on the server (assets/prices.js and assets/catalog.js), saves the order as "unpaid" and sends back
// a link to Flutterwave's payment page. See netlify/lib/orders.mjs.
import { store, buildOrder, saveIndex, returnPath, json } from '../lib/orders.mjs';
import { paymentsOn, startPayment } from '../lib/pay.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (!paymentsOn()) return json({ error: 'Online payments aren’t switched on yet. Please order on WhatsApp for now.' }, 503);
  let input;
  try { input = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }

  const origin = new URL(req.url).origin;
  let built;
  try { built = await buildOrder(input, origin); }
  catch (e) { console.log('Order check failed: ' + e.message); return json({ error: 'Something went wrong. Please try again in a minute.' }, 502); }
  if (built.error) return json({ error: built.error, field: built.field, index: built.index }, 400);

  const o = built.order;
  o.txRef = 'order-' + o.id;
  const s = store();
  await s.setJSON('order/' + o.id, o);
  await saveIndex(s, o);

  try {
    const pay = await startPayment({
      txRef: o.txRef, amount: o.total, currency: o.currency,
      redirectUrl: origin + backTo(input, o) + 'paid=' + encodeURIComponent(o.id),
      email: o.customer.email, name: o.customer.name || undefined,
      title: 'Show and Tell Co', description: o.items.map((i) => (i.type === 'card' ? 'Card: ' + i.title : i.title + (i.qty > 1 ? ' x' + i.qty : ''))).join(', ')
    });
    return json({ pay, id: o.id });
  } catch (e) {
    console.log('Flutterwave payment start failed: ' + e.message);
    return json({ error: 'We couldn’t open the payment page just now. Please try again in a minute.' }, 502);
  }
};

// After paying, the buyer comes back to the page they checked out from (a cart can be paid from any page),
// or to the product's own page.
function backTo(input, o) {
  const page = typeof input.returnTo === 'string' ? input.returnTo : '';
  if (/^\/([a-z0-9-]+\.html)?$/.test(page)) return page + '?';
  return returnPath(o.items[0]);
}

export const config = { path: '/api/orders/create' };
