// POST /api/orders/confirm { id, transactionId, status } — the customer is back from Flutterwave's
// payment page. We ask Flutterwave whether they paid before marking the order paid.
import { store, finishOrderPayment, receiptView, json } from '../lib/orders.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  let input = {};
  try { input = await req.json(); } catch (e) {}
  const id = String(input.id || '');
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) return json({ error: 'not-found' }, 404);

  let out;
  if (input.status === 'cancelled' || !input.transactionId) {
    const o = await store().get('order/' + id, { type: 'json' });
    out = o ? { order: o, notPaid: 'cancelled' } : { error: 'not-found' };
  } else {
    out = await finishOrderPayment(id, input.transactionId);
  }
  if (out.error || !out.order) return json({ error: 'not-found' }, 404);
  const o = out.order;
  if (o.status !== 'paid') return json({ paid: false, reason: out.notPaid === 'cancelled' ? 'cancelled' : out.status === 'pending' ? 'pending' : 'failed' });
  return json({ paid: true, ...receiptView(o) });
};

export const config = { path: '/api/orders/confirm' };
