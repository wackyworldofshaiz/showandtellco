// POST /api/cards/create — saves a card from send-a-card.html.
// With the right test code (CARDS_TEST_CODE) it is sent or scheduled straight away, free.
// Otherwise it is saved as "unpaid" and we send back a link to Flutterwave's payment page.
// When the payment is confirmed (functions/card-confirm.mjs or the webhook, functions/pay-flutterwave.mjs)
// the card is sent or scheduled.
import { store, validate, newId, json, env, siteUrl, activate, doneView } from '../lib/cards.mjs';
import { paymentsOn, priceOf, startPayment, CURRENCY } from '../lib/pay.mjs';

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  let input;
  try { input = await req.json(); } catch (e) { return json({ error: 'Something went wrong. Please try again.' }, 400); }

  const testCode = env('CARDS_TEST_CODE');
  const typed = String(input.testCode || '').trim();
  const free = !!typed;
  if (free && (!testCode || typed !== testCode)) return json({ error: 'That test code is not right.', field: 'testCode' }, 403);
  if (!free && !paymentsOn()) return json({ error: 'Card payments aren’t switched on yet. Please try again soon.' }, 503);

  const { card, error } = validate(input);
  if (error) return json({ error }, 400);

  const s = store();
  const site = siteUrl(req);
  card.id = newId(14);
  card.key = newId(24);
  card.createdAt = new Date().toISOString();

  if (free) {
    card.paid = 'test';
    return json(doneView(await activate(s, card, site), site));
  }

  const origin = new URL(req.url).origin;
  const region = CURRENCY[input.region] ? input.region : 'ng';
  let price;
  try { price = await priceOf(origin, 'digitalCard', region); } catch (e) { price = null; }
  if (!price) return json({ error: 'Digital cards don’t have a price yet, so they can’t be paid for. Please try again soon.' }, 503);

  card.status = 'unpaid';
  card.price = price;
  card.currency = CURRENCY[region];
  card.txRef = 'card-' + card.id;
  await s.setJSON('card/' + card.id, card);

  let payLink;
  try {
    payLink = await startPayment({
      txRef: card.txRef, amount: price, currency: card.currency,
      redirectUrl: origin + '/send-a-card.html?paid=' + encodeURIComponent(card.id),
      email: card.fromEmail, name: card.fromName,
      title: 'Show and Tell Co', description: 'Digital card for ' + card.toName
    });
  } catch (e) {
    console.log('Flutterwave payment start failed: ' + e.message);
    return json({ error: 'We couldn’t open the payment page just now. Please try again in a minute.' }, 502);
  }
  return json({ pay: payLink, id: card.id, key: card.key });
};

export const config = { path: '/api/cards/create' };
