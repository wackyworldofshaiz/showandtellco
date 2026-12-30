// Vendors, for the staff portal's Vendors tool: suppliers (people you buy from) and stockists (shops that
// sell for you). Kept in Netlify Blobs (store "orders", one record per vendor at vendor/<id>), never in the site's code.
// money: a "bill" adds to what's owed and a "payment" takes it off. For a supplier that's what you owe them;
// for a stockist it's what they owe you. A payment to a supplier can also be saved as an expense.
import { newId } from './cards.mjs';
import { EXPENSE_TYPES, listExpenses, saveExpense, deleteExpense } from './expenses.mjs';

const PREFIX = 'vendor/';
export const KINDS = ['supplier', 'stockist'];
export const line = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, max);
export const text = (v, max) => String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F]/g, ' ').slice(0, max);
export const cleanId = (v) => String(v || '').replace(/[^A-Za-z0-9]/g, '');
const naira = (v) => { const n = Math.round(Number(String(v == null ? '' : v).replace(/[,₦\s]/g, '')) * 100) / 100; return n > 0 && n <= 1e9 ? n : null; };
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

export function balance(v) {
  return Math.round(v.money.reduce((t, m) => t + (m.type === 'bill' ? m.amount : -m.amount), 0) * 100) / 100;
}

export async function getVendor(s, id) { id = cleanId(id); return id ? s.get(PREFIX + id, { type: 'json' }) : null; }

export async function listVendors(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  const all = (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean);
  // An expense can be deleted in Orders, so check which payments are still in there.
  const have = new Set((await listExpenses(s)).map((e) => e.id));
  for (const v of all) {
    v.balance = balance(v);
    for (const m of v.money) m.inExpenses = !!m.expenseId && have.has(m.expenseId);
  }
  return all.sort((a, b) => a.name.localeCompare(b.name));
}

async function save(s, v) {
  v.updatedAt = new Date().toISOString();
  await s.setJSON(PREFIX + v.id, v);
  return { vendor: v };
}

// Adds a vendor, or changes one's details when input.id is given (notes, money and prices stay as they are).
export async function saveVendor(s, input) {
  const name = line(input.name, 80);
  if (!name) return { error: 'Please add the vendor’s name.', field: 'name' };
  if (!KINDS.includes(input.kind)) return { error: 'Choose supplier or stockist.', field: 'kind' };
  const email = line(input.email, 200);
  if (email && !EMAIL_RE.test(email)) return { error: 'Please check the email address.', field: 'email' };
  let v = { id: newId(12), notes: '', money: [], prices: [], createdAt: new Date().toISOString() };
  if (input.id) {
    v = await getVendor(s, input.id);
    if (!v) return { error: 'That vendor wasn’t found. They may have been deleted.' };
    // Swapping would turn "you owe them" into "they owe you".
    if (v.kind !== input.kind && v.money.length) return { error: 'This vendor has bills or payments, so they can’t change between supplier and stockist. Add them again as the other kind.', field: 'kind' };
  }
  Object.assign(v, { kind: input.kind, name, email, what: line(input.what, 120), contact: line(input.contact, 80), phone: line(input.phone, 30), address: line(input.address, 200) });
  return save(s, v);
}

export async function deleteVendor(s, id) {
  const v = await getVendor(s, id);
  if (!v) return false;
  await s.delete(PREFIX + v.id);
  return true;
}

export async function saveNotes(s, input) {
  const v = await getVendor(s, input.id);
  if (!v) return { error: 'That vendor wasn’t found. They may have been deleted.' };
  v.notes = text(input.notes, 10000);
  return save(s, v);
}

export async function addMoney(s, input) {
  const v = await getVendor(s, input.id);
  if (!v) return { error: 'That vendor wasn’t found. They may have been deleted.' };
  if (!['bill', 'payment'].includes(input.type)) return { error: 'Choose what this is.', field: 'type' };
  const amount = naira(input.amount);
  if (!amount) return { error: 'Please add the amount, in naira.', field: 'amount' };
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : null;
  if (!date || isNaN(Date.parse(date)) || Date.parse(date) > Date.now() + 864e5) return { error: 'Please check the date.', field: 'date' };
  const m = { id: newId(12), type: input.type, amount, date, what: line(input.what, 120), createdAt: new Date().toISOString(), expenseId: null };
  if (input.expense && m.type === 'payment' && v.kind === 'supplier') {
    if (!EXPENSE_TYPES.includes(input.expenseType)) return { error: 'Choose the type of expense.', field: 'expenseType' };
    const r = await saveExpense(s, { what: v.name + (m.what ? ': ' + m.what : ''), amount, date, type: input.expenseType, note: 'From Vendors', by: input.by });
    if (r.error) return r;
    m.expenseId = r.expense.id;
  }
  v.money = v.money.concat(m).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  return save(s, v);
}

// Deleting a payment also deletes the expense it made.
export async function deleteMoney(s, input) {
  const v = await getVendor(s, input.id);
  const m = v && v.money.find((x) => x.id === input.entry);
  if (!m) return { error: 'That wasn’t found. It may have been deleted already.' };
  v.money = v.money.filter((x) => x !== m);
  const r = await save(s, v);
  if (m.expenseId) await deleteExpense(s, m.expenseId);
  return r;
}

// Adds a price, or changes one when input.entry is given.
export async function savePrice(s, input) {
  const v = await getVendor(s, input.id);
  if (!v) return { error: 'That vendor wasn’t found. They may have been deleted.' };
  const item = line(input.item, 100);
  if (!item) return { error: 'Please say what the price is for.', field: 'item' };
  const price = naira(input.price);
  if (!price) return { error: 'Please add the price, in naira.', field: 'price' };
  const old = input.entry ? v.prices.find((x) => x.id === input.entry) : null;
  if (input.entry && !old) return { error: 'That price wasn’t found. It may have been deleted.' };
  const p = { id: old ? old.id : newId(12), item, price, per: line(input.per, 40) || 'each', note: line(input.note, 200), updatedAt: new Date().toISOString() };
  v.prices = v.prices.filter((x) => x !== old).concat(p).sort((a, b) => a.item.localeCompare(b.item) || a.per.localeCompare(b.per));
  return save(s, v);
}

export async function deletePrice(s, input) {
  const v = await getVendor(s, input.id);
  if (!v || !v.prices.some((x) => x.id === input.entry)) return { error: 'That wasn’t found. It may have been deleted already.' };
  v.prices = v.prices.filter((x) => x.id !== input.entry);
  return save(s, v);
}
