// The invoice page customers open (invoice.html?id=...). The id in the link is the key, so there's no staff code here.
// GET  /api/invoice?id=... — the invoice (never a draft, and without the customer's email or phone)
// POST /api/invoice { id, action:'pay', email? } — starts an online payment for what's left and answers with Flutterwave's link
// POST /api/invoice { id, action:'paid', txRef, transactionId } — back from Flutterwave: check it really was paid
import { store, json } from '../lib/orders.mjs';
import { siteUrl } from '../lib/cards.mjs';
import { paymentsOn } from '../lib/pay.mjs';
import { getInvoice, getSettings, publicView, payInvoice, finishInvoicePayment } from '../lib/invoices.mjs';

export default async (req) => {
  const s = store(), body = req.method === 'POST' ? (await req.json().catch(() => null)) || {} : {};
  const id = String((req.method === 'GET' ? new URL(req.url).searchParams.get('id') : body.id) || '');
  if (!/^[A-Za-z0-9]{24}$/.test(id)) return json({ error: 'not-found' }, 404);
  const view = async (v, extra) => (v && v.status !== 'draft' ? json({ invoice: publicView(v, await getSettings(s), paymentsOn()), ...extra }) : json({ error: 'not-found' }, 404));
  if (req.method === 'GET') return view(await getInvoice(s, id));
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (body.action === 'pay') {
    if (!paymentsOn()) return json({ error: 'off' }, 503);
    try { const r = await payInvoice(s, id, siteUrl(req), body.email); return r.link ? json(r) : json(r, r.error === 'not-found' ? 404 : r.error === 'email' ? 400 : 409); }
    catch (e) { console.error('invoice pay', e); return json({ error: 'payment-page' }, 502); }
  }
  if (body.action === 'paid') {
    if (!String(body.txRef || '').startsWith('invoice-' + id + '-')) return json({ error: 'not-found' }, 404);
    const r = await finishInvoicePayment(s, body.txRef, body.transactionId, siteUrl(req));
    return r.error ? json({ error: r.error }, 404) : view(r.invoice, { justPaid: !r.notPaid, pending: r.status === 'pending' });
  }
  return json({ error: 'unknown-action' }, 400);
};

export const config = { path: '/api/invoice' };
