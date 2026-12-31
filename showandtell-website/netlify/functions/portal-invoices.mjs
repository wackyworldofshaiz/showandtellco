// The staff portal's Invoices tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/invoices — every invoice with its payments, and the bank details shown on them
// POST /api/portal/invoices { action:'save', id?, name, company, email, phone, address, currency, date, due, items:[{what,qty,price}], delivery, discount, note, clientId?, proposal? }
// POST { action:'email', id, message, pdf } — pdf: the invoice as base64 | { action:'sent', id } — shared another way
// POST { action:'payment', id, amount, date, method } | { action:'payment-delete', id, entry }
// POST { action:'cancel', id } | { action:'delete', id } — only a draft can be deleted | { action:'bank', NGN, EUR }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { siteUrl } from '../lib/cards.mjs';
import { paymentsOn } from '../lib/pay.mjs';
import { listInvoices, getSettings, saveSettings, saveInvoice, emailInvoice, markSent, addPayment, deletePayment, cancelInvoice, deleteInvoice, METHODS } from '../lib/invoices.mjs';

const ACTIONS = { save: saveInvoice, email: emailInvoice, sent: markSent, payment: addPayment, 'payment-delete': deletePayment, cancel: cancelInvoice, delete: deleteInvoice, bank: saveSettings };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store(), view = async (extra) => json({ ok: true, invoices: await listInvoices(s), bank: await getSettings(s), online: paymentsOn(), site: siteUrl(req), methods: METHODS, ...extra });
  if (req.method === 'GET') return view();
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body, siteUrl(req));
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return view({ id: r.invoice ? r.invoice.id : null });
};

export const config = { path: '/api/portal/invoices' };
