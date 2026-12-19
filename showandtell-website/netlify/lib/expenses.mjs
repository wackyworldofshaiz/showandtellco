// Business expenses (delivery, packaging, adverts, rent...), entered in the portal's Orders and taken off
// the profit there. Kept in Netlify Blobs (store "orders", key "expenses") as one list, newest first.
// Product costs aren't expenses here: they come off already through the cost prices (lib/costs.mjs).
import { newId } from './cards.mjs';

export const EXPENSE_TYPES = ['Materials and supplies', 'Packaging', 'Delivery and transport', 'Adverts and marketing', 'Rent and bills', 'Staff', 'Fees and charges', 'Equipment', 'Other'];
const KEY = 'expenses';
const clean = (s, max) => String(s == null ? '' : s).replace(/[\u0000-\u001F]/g, ' ').trim().slice(0, max);

export async function listExpenses(s) { return (await s.get(KEY, { type: 'json' })) || []; }

// Adds an expense, or changes one when input.id is given. Returns { expense } or { error, field }.
export async function saveExpense(s, input) {
  const what = clean(input.what, 120);
  if (!what) return { error: 'Please say what the expense was for.', field: 'what' };
  const amount = Math.round(Number(String(input.amount == null ? '' : input.amount).replace(/,/g, '')) * 100) / 100;
  if (!(amount > 0) || amount > 1000000000) return { error: 'Please add the amount, in naira.', field: 'amount' };
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : null;
  if (!date || isNaN(Date.parse(date)) || Date.parse(date) > Date.now() + 864e5) return { error: 'Please check the date.', field: 'date' };
  const list = await listExpenses(s);
  const id = input.id ? String(input.id).replace(/[^A-Za-z0-9]/g, '') : null;
  const old = id ? list.find((e) => e.id === id) : null;
  if (id && !old) return { error: 'That expense wasn’t found. It may have been deleted.' };
  const e = {
    id: old ? old.id : newId(12), date, what, amount,
    type: EXPENSE_TYPES.includes(input.type) ? input.type : 'Other',
    note: clean(input.note, 200),
    by: old ? old.by : clean(input.by, 40),
    createdAt: old ? old.createdAt : new Date().toISOString(),
    editedAt: old ? new Date().toISOString() : null
  };
  const next = list.filter((x) => x.id !== e.id).concat(e).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  await s.setJSON(KEY, next.slice(0, 5000));
  return { expense: e };
}

export async function deleteExpense(s, id) {
  const list = await listExpenses(s);
  const next = list.filter((x) => x.id !== id);
  if (next.length === list.length) return false;
  await s.setJSON(KEY, next);
  return true;
}

// Totals for today, this week (from Monday), this month and all time, in Lagos days.
export function expenseStats(list) {
  const now = new Date(Date.now() + 3600e3);
  const today = now.toISOString().slice(0, 10), month = today.slice(0, 7);
  const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - (now.getUTCDay() + 6) % 7)).toISOString().slice(0, 10);
  const out = { today: 0, week: 0, month: 0, all: 0 };
  for (const e of list) {
    out.all += e.amount;
    if (e.date.slice(0, 7) === month) out.month += e.amount;
    if (e.date >= monday) out.week += e.amount;
    if (e.date === today) out.today += e.amount;
  }
  return out;
}
