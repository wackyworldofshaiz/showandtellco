// Payments with Flutterwave (flutterwave.com), using their hosted payment page ("Flutterwave Standard").
// The customer pays on Flutterwave's own page, so card details never touch this site.
// Settings are environment variables in Netlify (Site configuration › Environment variables):
//   FLW_SECRET_KEY    your Flutterwave secret key (Settings › API keys). Use the TEST key until you go live.
//   FLW_SECRET_HASH   a password you make up and also type into Flutterwave (Settings › Webhooks),
//                     so the site can tell that a "payment received" message really came from Flutterwave
// The webhook address to put in Flutterwave is https://showandtellco.shop/api/pay/flutterwave
// Prices come from assets/prices.js with any changes made in the portal's Inventory on top (netlify/lib/shop.mjs), the same as the shop.
import vm from 'node:vm';
import { createHash, timingSafeEqual } from 'node:crypto';
import { env, store, activate, json } from './cards.mjs';
import { getShop, applyShopPrices } from './shop.mjs';

const API = () => (env('FLW_API_BASE') || 'https://api.flutterwave.com/v3').replace(/\/$/, '');
export const CURRENCY = { ng: 'NGN', eu: 'EUR' };

export function paymentsOn() { return !!env('FLW_SECRET_KEY'); }

async function flw(path, options) {
  const res = await fetch(API() + path, {
    ...options,
    headers: { authorization: 'Bearer ' + env('FLW_SECRET_KEY'), 'content-type': 'application/json' }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.status !== 'success') throw new Error((data && data.message) || 'Flutterwave error (' + res.status + ')');
  return data.data;
}

// Reads the price list from the site's own assets/prices.js. Returns the PRICES object.
export async function loadBasePrices(origin) {
  const res = await fetch(origin + '/assets/prices.js', { cache: 'no-store' });
  if (!res.ok) throw new Error('Could not read the prices.');
  const js = await res.text();
  const start = js.indexOf('var PRICES =');
  const end = js.indexOf('// ---------- End of prices');
  if (start < 0 || end < 0) throw new Error('Could not read the prices.');
  const body = js.slice(start + 'var PRICES ='.length, end).trim().replace(/;\s*$/, '');
  return vm.runInNewContext('(' + body + ')', Object.create(null), { timeout: 50 });
}

// The prices customers see: the list above with the changes from the portal. If the changes can't be read this
// throws, so nobody is charged an old price.
export async function loadPrices(origin) {
  const [prices, shop] = await Promise.all([loadBasePrices(origin), getShop()]);
  return applyShopPrices(prices, shop.prices);
}

// The price of one item for a region ('ng' or 'eu'), or null if it isn't set yet.
export async function priceOf(origin, key, region) {
  const prices = await loadPrices(origin);
  const v = prices[region] && prices[region][key];
  return typeof v === 'number' && v > 0 ? v : null;
}

// Starts a payment and returns the link to Flutterwave's payment page.
export async function startPayment({ txRef, amount, currency, redirectUrl, email, name, title, description }) {
  const data = await flw('/payments', {
    method: 'POST',
    body: JSON.stringify({
      tx_ref: txRef, amount, currency, redirect_url: redirectUrl,
      customer: { email, name },
      customizations: { title: title || 'Show and Tell Co', description: description || '' },
      meta: { source: 'showandtellco.shop' }
    })
  });
  if (!data || !data.link) throw new Error('Flutterwave did not give a payment link.');
  return data.link;
}

// Asks Flutterwave about a payment, and checks it is the one we expected, paid in full.
// Returns { ok: true, tx } or { ok: false, reason }.
export async function checkPayment(transactionId, want) {
  if (!/^\d{1,20}$/.test(String(transactionId || ''))) return { ok: false, reason: 'no-transaction' };
  let tx;
  try { tx = await flw('/transactions/' + transactionId + '/verify', { method: 'GET' }); }
  catch (e) { return { ok: false, reason: e.message }; }
  if (!tx) return { ok: false, reason: 'not-found' };
  if (tx.tx_ref !== want.txRef) return { ok: false, reason: 'wrong-payment' };
  if (tx.status !== 'successful') return { ok: false, reason: 'not-paid', status: tx.status };
  if (tx.currency !== want.currency || !(Number(tx.amount) >= want.amount)) return { ok: false, reason: 'wrong-amount' };
  return { ok: true, tx: { id: String(tx.id), amount: Number(tx.amount), currency: tx.currency, method: tx.payment_type || '', at: tx.created_at || new Date().toISOString() } };
}

// Checks the secret on a webhook from Flutterwave.
export function webhookIsReal(req) {
  const want = env('FLW_SECRET_HASH');
  const got = req.headers.get('verif-hash') || '';
  if (!want || !got) return false;
  const a = createHash('sha256').update(got).digest(), b = createHash('sha256').update(want).digest();
  return timingSafeEqual(a, b);
}

// ---------- Digital cards ----------
// A card waiting for payment has status "unpaid". Once Flutterwave confirms the payment (from the
// customer coming back to the site, or from the webhook, whichever is first) it is sent or scheduled.
// The "paid/<id>" entry makes sure that only happens once, even if both arrive together.
export async function finishCardPayment(id, transactionId, site) {
  const s = store();
  let card = await s.get('card/' + id, { type: 'json' });
  if (!card) return { error: 'not-found' };
  if (card.status !== 'unpaid') return { card: await finished(s, card) };
  const check = await checkPayment(transactionId, { txRef: card.txRef, amount: card.price, currency: card.currency });
  if (!check.ok) return { card, notPaid: check.reason, status: check.status };
  const { modified } = await s.set('paid/' + id, check.tx.id, { onlyIfNew: true });
  // If the other one got there first, wait for it to finish.
  if (!modified) return { card: await finished(s, await s.get('card/' + id, { type: 'json' })) };
  card.paid = { by: 'flutterwave', ...check.tx };
  card = await activate(s, card, site);
  return { card };
}

// activate() saves the receipt last, so once it is there the card is finished being sent.
async function finished(s, card) {
  for (let i = 0; i < 15 && (card.status === 'unpaid' || (card.paid && card.paid.by === 'flutterwave')) && !('receipt' in card); i++) {
    await new Promise((r) => setTimeout(r, 400));
    card = await s.get('card/' + card.id, { type: 'json' });
  }
  return card;
}

export { json };
