// POST /api/cards/confirm { id, k, transactionId, status } — the customer is back from Flutterwave's
// payment page. We ask Flutterwave whether they paid, then send or schedule the card.
// The key (k) is only needed to get the card's private details back; the payment check works without it.
import { store, json, siteUrl, doneView } from '../lib/cards.mjs';
import { finishCardPayment } from '../lib/pay.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  let input = {};
  try { input = await req.json(); } catch (e) {}
  const id = String(input.id || '');
  if (!/^[A-Za-z0-9]{1,40}$/.test(id)) return json({ error: 'not-found' }, 404);
  const site = siteUrl(req);

  let out;
  if (input.status === 'cancelled' || !input.transactionId) {
    const card = await store().get('card/' + id, { type: 'json' });
    out = card ? { card, notPaid: 'cancelled' } : { error: 'not-found' };
  } else {
    out = await finishCardPayment(id, input.transactionId, site);
  }
  if (out.error) return json({ error: 'not-found' }, 404);
  const card = out.card;
  const mine = input.k && input.k === card.key;
  if (card.status === 'unpaid') {
    return json({ paid: false, reason: out.notPaid === 'cancelled' ? 'cancelled' : out.status === 'pending' ? 'pending' : 'failed' });
  }
  return json({ paid: true, ...(mine ? doneView(card, site) : { toName: card.toName, status: card.status }) });
};

export const config = { path: '/api/cards/confirm' };
