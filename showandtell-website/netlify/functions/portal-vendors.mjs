// The staff portal's Vendors tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/vendors — every vendor, with their notes, money and prices
// POST /api/portal/vendors { action:'save', id?, kind, name, what, contact, phone, email, address } — add a vendor, or change one
// POST /api/portal/vendors { action:'delete', id } — delete a vendor (expenses made from their payments stay)
// POST /api/portal/vendors { action:'notes', id, notes }
// POST /api/portal/vendors { action:'money', id, type:'bill'|'payment', amount, date, what, expense?, expenseType? }
// POST /api/portal/vendors { action:'money-delete', id, entry }
// POST /api/portal/vendors { action:'price', id, entry?, item, price, per, note } — add a price, or change one
// POST /api/portal/vendors { action:'price-delete', id, entry }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { EXPENSE_TYPES } from '../lib/expenses.mjs';
import { listVendors, saveVendor, deleteVendor, saveNotes, addMoney, deleteMoney, savePrice, deletePrice } from '../lib/vendors.mjs';

const ACTIONS = { save: saveVendor, notes: saveNotes, money: addMoney, 'money-delete': deleteMoney, price: savePrice, 'price-delete': deletePrice };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  const view = async (extra) => json({ ok: true, vendors: await listVendors(s), expenseTypes: EXPENSE_TYPES, ...extra });
  if (req.method === 'GET') return view();
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await req.json().catch(() => ({}));
  if (body.action === 'delete') return await deleteVendor(s, body.id) ? view() : json({ error: 'That vendor wasn’t found. They may have been deleted already.' }, 404);
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return view({ id: r.vendor.id });
};

export const config = { path: '/api/portal/vendors' };
