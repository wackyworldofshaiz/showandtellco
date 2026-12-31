// POST /api/pay/flutterwave — Flutterwave tells us here when a payment goes through.
// Put this address in your Flutterwave dashboard (Settings › Webhooks), with the same secret hash
// as FLW_SECRET_HASH in Netlify. We never trust the message itself: we ask Flutterwave about the
// payment before doing anything. It covers customers who pay but close the page before coming back.
import { siteUrl } from '../lib/cards.mjs';
import { webhookIsReal, finishCardPayment } from '../lib/pay.mjs';
import { store, finishOrderPayment } from '../lib/orders.mjs';
import { finishInvoicePayment } from '../lib/invoices.mjs';

export default async (req) => {
  if (req.method !== 'POST') return new Response('Use POST.', { status: 405 });
  if (!webhookIsReal(req)) return new Response('Not allowed.', { status: 401 });
  let body = {};
  try { body = await req.json(); } catch (e) {}
  const data = body.data || body;
  const ref = String(data.tx_ref || data.txRef || '');
  const txId = data.id;
  if (ref.startsWith('card-') && txId) {
    const r = await finishCardPayment(ref.slice(5), txId, siteUrl(req));
    console.log('Flutterwave webhook for ' + ref + ': ' + (r.card ? r.card.status : r.error) + (r.notPaid ? ' (' + r.notPaid + ')' : ''));
  }
  if (ref.startsWith('order-') && txId) {
    const r = await finishOrderPayment(ref.slice(6), txId);
    console.log('Flutterwave webhook for ' + ref + ': ' + (r.order ? r.order.status : r.error) + (r.notPaid ? ' (' + r.notPaid + ')' : ''));
  }
  if (ref.startsWith('invoice-') && txId) {
    const r = await finishInvoicePayment(store(), ref, txId, siteUrl(req));
    console.log('Flutterwave webhook for ' + ref + ': ' + (r.invoice ? r.invoice.status : r.error) + (r.notPaid ? ' (' + r.notPaid + ')' : ''));
  }
  return new Response('ok');
};

export const config = { path: '/api/pay/flutterwave' };
