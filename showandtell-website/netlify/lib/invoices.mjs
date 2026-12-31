// Invoices, for the staff portal's Invoices tool and the page customers open (invoice.html). Kept in Netlify Blobs
// (store "orders", one record per invoice at invoice/<id>), never in the site's code. The id is long and random,
// because anyone with the link can open the invoice.
// Payments are kept apart, one record each at invoice-paid/<id>/<payment id>, so two arriving together can't
// overwrite each other and the same Flutterwave payment can never count twice.
import { newId, sendEmail, env } from './cards.mjs';
import { startPayment, checkPayment } from './pay.mjs';
import { line, text, cleanId } from './vendors.mjs';
import { money } from './portal.mjs';

const PREFIX = 'invoice/', PAID = 'invoice-paid/', TRY = 'invoice-try/', SETTINGS = 'settings/invoices';
export const METHODS = ['Bank transfer', 'Cash', 'POS', 'Flutterwave', 'Other'];
export const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const GONE = 'That invoice wasn’t found. Someone may have deleted it.';
export const round = (n) => Math.round(n * 100) / 100;
export const isDay = (v) => DAY_RE.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v;
export const today = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10); // the day in Abuja
export function amount(v) { const n = Number(String(v == null || v === '' ? 0 : v).replace(/[,₦€\s]/g, '')); return Number.isFinite(n) && n >= 0 && n <= 1e9 ? round(n) : NaN; }

// Who an invoice or a proposal is for. Returns { client } or { error, field }.
export function clientFrom(input) {
  const c = { name: line(input.name, 80), company: line(input.company, 100), email: line(input.email, 200).toLowerCase(), phone: line(input.phone, 30), address: line(input.address, 200) };
  if (!c.name && !c.company) return { error: 'Please add who it’s for.', field: 'name' };
  if (c.email && !EMAIL_RE.test(c.email)) return { error: 'Please check the email address.', field: 'email' };
  return { client: c };
}
// The lines of an invoice or a proposal, with the totals worked out. Returns { items, subtotal, ... } or { error }.
export function linesFrom(input) {
  const items = [];
  for (const r of Array.isArray(input.items) ? input.items.slice(0, 60) : []) {
    const what = line(r && r.what, 200), price = amount(r && r.price), qty = Number(r && r.qty);
    if (!what && !price) continue;
    if (!what) return { error: 'Say what each line is for.', field: 'items' };
    if (!(Number.isInteger(qty) && qty >= 1 && qty <= 99999)) return { error: 'Check the quantity for “' + what + '”.', field: 'items' };
    if (Number.isNaN(price)) return { error: 'Check the price for “' + what + '”.', field: 'items' };
    items.push({ what, qty, price, total: round(qty * price) });
  }
  const delivery = amount(input.delivery), discount = amount(input.discount);
  if (Number.isNaN(delivery)) return { error: 'Check the delivery amount.', field: 'delivery' };
  if (Number.isNaN(discount)) return { error: 'Check the discount.', field: 'discount' };
  const subtotal = round(items.reduce((t, x) => t + x.total, 0)), total = round(subtotal + delivery - discount);
  if (total < 0 && items.length) return { error: 'The discount is bigger than the total.', field: 'discount' };
  return { items, subtotal, delivery, discount, total };
}
// A number people can read out: INV-0001, INV-0002... Each is claimed once, even if two are made together.
export async function nextNumber(s, kind) {
  const counter = 'counter/' + kind;
  for (let i = 0; i < 40; i++) {
    const n = ((await s.get(counter, { type: 'json' })) || 0) + 1;
    const { modified } = await s.set('number-' + kind + '/' + n, '1', { onlyIfNew: true });
    await s.setJSON(counter, n);
    if (modified) return kind + '-' + String(n).padStart(4, '0');
  }
  return kind + '-' + Date.now().toString(36).toUpperCase();
}

// ---------- Bank details, typed in by staff ----------
export async function getSettings(s) { return (await s.get(SETTINGS, { type: 'json' })) || { NGN: '', EUR: '', updatedAt: null }; }
export async function saveSettings(s, input) {
  const set = { NGN: text(input.NGN, 600).trim(), EUR: text(input.EUR, 600).trim(), updatedAt: new Date().toISOString() };
  await s.setJSON(SETTINGS, set);
  return { settings: set };
}

// ---------- Reading ----------
function withMoney(v, payments) {
  payments.sort((a, b) => a.date.localeCompare(b.date) || a.at.localeCompare(b.at));
  const paid = round(payments.reduce((t, p) => t + p.amount, 0)), balance = round(v.total - paid);
  const status = v.cancelledAt && !paid ? 'cancelled' : !v.sentAt && !paid ? 'draft' : balance <= 0 ? 'paid' : v.due && v.due < today() ? 'overdue' : paid ? 'part' : 'sent';
  return { ...v, payments, paid, balance, status };
}
export async function getInvoice(s, id) {
  id = cleanId(id);
  const v = id && await s.get(PREFIX + id, { type: 'json' });
  if (!v) return null;
  const { blobs } = await s.list({ prefix: PAID + id + '/' });
  return withMoney(v, (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean));
}
export async function listInvoices(s) {
  const [a, b] = await Promise.all([s.list({ prefix: PREFIX }), s.list({ prefix: PAID })]);
  const [all, paid] = await Promise.all([a, b].map((l) => Promise.all(l.blobs.map(async (x) => [x.key, await s.get(x.key, { type: 'json' })]))));
  return all.filter((x) => x[1]).map(([, v]) => withMoney(v, paid.filter(([k, p]) => p && k.startsWith(PAID + v.id + '/')).map((x) => x[1])))
    .sort((x, y) => y.createdAt.localeCompare(x.createdAt));
}
async function put(s, v) {
  const { payments, paid, balance, status, ...rest } = v; // worked out each time, so not saved
  rest.updatedAt = new Date().toISOString();
  await s.setJSON(PREFIX + rest.id, rest);
  return { invoice: await getInvoice(s, rest.id) };
}

// ---------- Changing ----------
export async function saveInvoice(s, input) {
  const who = clientFrom(input); if (who.error) return who;
  if (!['NGN', 'EUR'].includes(input.currency)) return { error: 'Choose naira or euros.', field: 'currency' };
  const date = line(input.date, 10) || today(), due = line(input.due, 10);
  if (!isDay(date)) return { error: 'Check the invoice date.', field: 'date' };
  if (due && !isDay(due)) return { error: 'Check the date it’s due.', field: 'due' };
  if (due && due < date) return { error: 'It can’t be due before the invoice date.', field: 'due' };
  const l = linesFrom(input); if (l.error) return l;
  if (!l.items.length) return { error: 'Add at least one line.', field: 'items' };
  if (!(l.total > 0)) return { error: 'The total needs to be more than zero.', field: 'items' };
  let v;
  if (input.id) {
    v = await getInvoice(s, input.id);
    if (!v) return { error: GONE };
    if (v.cancelledAt) return { error: 'This invoice was cancelled, so it can’t be changed.' };
    if (v.paid && v.currency !== input.currency) return { error: 'Money has been paid on this invoice, so the currency can’t change.', field: 'currency' };
    if (l.total < v.paid) return { error: 'They’ve already paid ' + money(v.paid, v.currency) + ', which is more than this total.', field: 'items' };
  } else v = { id: newId(24), number: await nextNumber(s, 'INV'), createdAt: new Date().toISOString(), sentAt: null, cancelledAt: null };
  Object.assign(v, l, { client: who.client, clientId: cleanId(input.clientId) || v.clientId || null, proposal: cleanId(input.proposal) || v.proposal || null, currency: input.currency, date, due, note: text(input.note, 1500).trim() });
  return put(s, v);
}
export async function deleteInvoice(s, input) {
  const v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  if (v.status !== 'draft') return { error: 'This invoice has been sent, so it can’t be deleted. You can cancel it instead.' };
  await s.delete(PREFIX + v.id);
  return { deleted: true };
}
export async function cancelInvoice(s, input) {
  const v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  if (v.paid) return { error: 'Money has been paid on this invoice, so it can’t be cancelled.' };
  v.cancelledAt = new Date().toISOString();
  return put(s, v);
}
export async function markSent(s, input) {
  const v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  if (v.cancelledAt) return { error: 'This invoice was cancelled.' };
  if (v.sentAt) return { invoice: v };
  v.sentAt = new Date().toISOString();
  return put(s, v);
}
export async function addPayment(s, input) {
  const v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  if (v.cancelledAt) return { error: 'This invoice was cancelled.' };
  const n = amount(input.amount), date = line(input.date, 10) || today();
  if (!(n > 0)) return { error: 'Add how much they paid.', field: 'amount' };
  if (n > v.balance) return { error: 'That’s more than the ' + money(v.balance, v.currency) + ' left to pay.', field: 'amount' };
  if (!isDay(date)) return { error: 'Check the date.', field: 'date' };
  const p = { id: 'hand' + newId(10), amount: n, date, method: METHODS.includes(input.method) ? input.method : METHODS[0], at: new Date().toISOString() };
  await s.setJSON(PAID + v.id + '/' + p.id, p);
  return { invoice: await getInvoice(s, v.id) };
}
export async function deletePayment(s, input) {
  const v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  const p = v.payments.find((x) => x.id === input.entry);
  if (!p) return { error: 'That payment wasn’t found.' };
  if (p.online) return { error: 'This was paid online, so it can’t be removed.' };
  await s.delete(PAID + v.id + '/' + p.id);
  return { invoice: await getInvoice(s, v.id) };
}

// ---------- The page customers open ----------
export const invoiceLink = (site, v) => site + '/invoice.html?id=' + v.id;
export function publicView(v, settings, online) {
  return {
    number: v.number, status: v.status === 'overdue' ? (v.paid ? 'part' : 'sent') : v.status, late: v.status === 'overdue', date: v.date, due: v.due, currency: v.currency, client: { name: v.client.name, company: v.client.company, address: v.client.address },
    items: v.items, subtotal: v.subtotal, delivery: v.delivery, discount: v.discount, total: v.total, paid: v.paid, balance: v.balance, note: v.note,
    payments: v.payments.map((p) => ({ amount: p.amount, date: p.date, method: p.method })), bank: settings[v.currency] || '', online, askEmail: !v.client.email
  };
}
// Starts an online payment for what's left. Each try gets its own reference, so changing the invoice later is safe.
// email: typed on the invoice page when the invoice has none, because Flutterwave needs one.
export async function payInvoice(s, id, site, typed) {
  const v = await getInvoice(s, id);
  if (!v || v.status === 'draft') return { error: 'not-found' };
  if (v.cancelledAt || v.balance <= 0) return { error: 'nothing-to-pay' };
  const email = v.client.email || line(typed, 200).toLowerCase();
  if (!EMAIL_RE.test(email)) return { error: 'email' };
  const txRef = 'invoice-' + v.id + '-' + newId(8);
  await s.setJSON(TRY + txRef, { amount: v.balance, currency: v.currency, at: new Date().toISOString() });
  const link = await startPayment({
    txRef, amount: v.balance, currency: v.currency, redirectUrl: invoiceLink(site, v),
    email, name: v.client.name || v.client.company, description: 'Invoice ' + v.number
  });
  return { link };
}
// Checks a payment with Flutterwave and adds it to the invoice, once. txRef: invoice-<id>-<try>.
export async function finishInvoicePayment(s, txRef, transactionId, site) {
  const m = /^invoice-([A-Za-z0-9]{24})-[A-Za-z0-9]{8}$/.exec(String(txRef || ''));
  const want = m && await s.get(TRY + txRef, { type: 'json' });
  const v = want && await getInvoice(s, m[1]);
  if (!v) return { error: 'not-found' };
  const check = await checkPayment(transactionId, { txRef, amount: want.amount, currency: want.currency });
  if (!check.ok) return { invoice: v, notPaid: check.reason, status: check.status };
  const p = { id: 'flw' + check.tx.id, amount: round(check.tx.amount), date: today(), method: 'Flutterwave', online: true, at: new Date().toISOString() };
  const { modified } = await s.set(PAID + v.id + '/' + p.id, JSON.stringify(p), { onlyIfNew: true });
  const now = await getInvoice(s, v.id);
  if (modified) {
    try {
      if (now.client.email) await sendEmail(paidEmail(now, p, site));
      if (env('ORDERS_EMAIL')) await sendEmail({ ...paidEmail(now, p, site), to: env('ORDERS_EMAIL'), subject: 'Invoice ' + now.number + ' paid online: ' + money(p.amount, now.currency) });
    } catch (e) { console.error('invoice email', e); } // the payment is saved either way
  }
  return { invoice: now };
}

// ---------- Emails ----------
export function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
export const niceDay = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const firstName = (c) => (c.name || c.company).split(' ')[0];
export function letter({ label, title, message, rows, button, small }) {
  const p = 'font:16px/1.55 Helvetica,Arial,sans-serif;color:#1A0B45;';
  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:#F4F0FF;">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F0FF;"><tr><td align="center" style="padding:32px 16px;">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:18px;">'
    + '<tr><td style="padding:28px 32px;background:#5D1AFA;border-radius:18px 18px 0 0;"><p style="margin:0;font:700 14px/1.2 Helvetica,Arial,sans-serif;color:#E4EE3F;">' + esc(label) + '</p>'
    + '<p style="margin:10px 0 0;font:800 26px/1.15 Helvetica,Arial,sans-serif;color:#FFFFFF;">' + esc(title) + '</p></td></tr><tr><td style="padding:26px 32px 30px;">'
    + message.split(/\n{2,}/).map((x) => '<p style="margin:0 0 16px;' + p + '">' + esc(x).replace(/\n/g, '<br>') + '</p>').join('')
    + (rows && rows.length ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 22px;">' + rows.map(([a, b]) => '<tr><td style="padding:9px 0;border-bottom:1px solid #E3DCF7;' + p + '">' + esc(a) + '</td><td align="right" style="padding:9px 0;border-bottom:1px solid #E3DCF7;font-weight:700;' + p + 'font-weight:700;">' + esc(b) + '</td></tr>').join('') + '</table>' : '')
    + (button ? '<a href="' + esc(button.href) + '" style="display:inline-block;padding:15px 28px;border-radius:10px;background:#5D1AFA;color:#FFFFFF;font:700 16px/1 Helvetica,Arial,sans-serif;text-decoration:none;">' + esc(button.label) + '</a>' : '')
    + (small ? '<p style="margin:20px 0 0;font:14px/1.5 Helvetica,Arial,sans-serif;color:#5A5170;">' + esc(small) + '</p>' : '')
    + '</td></tr></table><p style="margin:20px 0 0;font:13px/1.5 Helvetica,Arial,sans-serif;color:#5A5170;">Show and Tell Co</p></td></tr></table></body></html>';
}
export function invoiceEmail(v, message, site) {
  const rows = [['Invoice', v.number], [v.paid ? 'Left to pay' : 'Total', money(v.balance, v.currency)]].concat(v.due ? [['Due', niceDay(v.due)]] : []);
  const link = invoiceLink(site, v);
  return { to: v.client.email, subject: 'Invoice ' + v.number + ' from Show and Tell Co', replyTo: env('ORDERS_EMAIL') || undefined,
    html: letter({ label: 'Invoice ' + v.number, title: 'Show and Tell Co', message, rows, button: { href: link, label: v.balance > 0 ? 'See and pay the invoice' : 'See the invoice' }, small: 'The invoice is also attached as a PDF.' }),
    text: message + '\n\n' + rows.map((r) => r.join(': ')).join('\n') + '\n\nSee and pay the invoice: ' + link };
}
function paidEmail(v, p, site) {
  const rows = [['Paid', money(p.amount, v.currency)], ['Left to pay', money(Math.max(0, v.balance), v.currency)]], link = invoiceLink(site, v);
  const message = 'Hi ' + firstName(v.client) + ',\n\nThank you. We’ve received your payment for invoice ' + v.number + '.';
  return { to: v.client.email, subject: 'Payment received for invoice ' + v.number, replyTo: env('ORDERS_EMAIL') || undefined,
    html: letter({ label: 'Payment received', title: 'Show and Tell Co', message, rows, button: { href: link, label: 'See the invoice' } }), text: message + '\n\n' + rows.map((r) => r.join(': ')).join('\n') + '\n\n' + link };
}
// A PDF made by the portal, checked before it's attached to an email.
export function pdfFrom(b64, name) {
  const raw = String(b64 || '');
  if (!raw || raw.length > 5e6 || Buffer.from(raw.slice(0, 8), 'base64').toString('latin1').slice(0, 5) !== '%PDF-') return null;
  return [{ filename: name.replace(/[^A-Za-z0-9 _.-]/g, '') || 'document.pdf', content: raw }];
}
export async function emailInvoice(s, input, site) {
  let v = await getInvoice(s, input.id); if (!v) return { error: GONE };
  if (v.cancelledAt) return { error: 'This invoice was cancelled.' };
  if (!v.client.email) return { error: 'This invoice has no email address. Edit it to add one.' };
  const message = text(input.message, 3000).trim(), attachments = pdfFrom(input.pdf, v.number + '.pdf');
  if (!message) return { error: 'Add a message.', field: 'message' };
  if (!attachments) return { error: 'The PDF couldn’t be attached. Please try again.' };
  const sent = await sendEmail({ ...invoiceEmail(v, message, site), attachments });
  if (!sent.id) return { error: 'The email wasn’t sent: ' + (sent.error || sent.note) };
  v.emailedAt = new Date().toISOString(); v.sentAt = v.sentAt || v.emailedAt;
  return put(s, v);
}
