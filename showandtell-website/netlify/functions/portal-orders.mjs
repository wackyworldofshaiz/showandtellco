// The staff portal's Orders tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/orders                       — orders, newest first (paid ones, plus unpaid from the last 2 days)
// POST /api/portal/orders { action:'costs', values:{ key: naira } } — save the cost prices (for the profit cards)
// POST /api/portal/orders { action:'expense', id?, date, what, amount, type, note } — add an expense, or change one
// POST /api/portal/orders { action:'expense-delete', id } — delete an expense
// POST /api/portal/orders { action:'done', id, done } — tick an order off as sent or collected (or untick it)
// POST /api/portal/orders { action:'add', name, lines:[{product,qty,price}], via, date, ... } — add a paid order by hand (transfer, cash, POS)
// POST /api/portal/orders { action:'edit', id, ...same fields } — change an order (one paid online keeps its products and amount)
// POST /api/portal/orders { action:'delete-manual', id } — delete an order added by hand
// POST /api/portal/orders { action:'delete-unpaid', id? } — delete one unpaid order, or every unpaid one (never a paid one)
import { checkCode } from '../lib/portal.mjs';
import { store, listOrders, saveIndex, deleteUnpaid, addManualOrder, editOrder, deleteManualOrder, orderStats, loadList, json } from '../lib/orders.mjs';
import { getShop, addedLabel } from '../lib/shop.mjs';
import { COST_ITEMS, getCosts, saveCosts, orderCost, withAddedCosts } from '../lib/costs.mjs';
import { EXPENSE_TYPES, listExpenses, saveExpense, deleteExpense, expenseStats } from '../lib/expenses.mjs';

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') {
    const since = Date.now() - 2 * 864e5;
    const all = await listOrders(s);
    const list = all.filter((o) => o.status === 'paid' || Date.parse(o.createdAt) > since);
    list.sort((a, b) => Date.parse(b.paidAt || b.createdAt) - Date.parse(a.paidAt || a.createdAt));
    // Profit: each paid naira order's cost, from its full record and the cost prices.
    const costs = withAddedCosts(await getCosts(s), await getShop(), addedLabel);
    const blanks = await loadList(new URL(req.url).origin, 'BLANKS').catch(() => []);
    const paid = all.filter((o) => o.status === 'paid' && o.currency === 'NGN');
    const full = await Promise.all(paid.map((o) => s.get('order/' + o.id, { type: 'json' }).catch(() => null)));
    const costById = {};
    paid.forEach((o, i) => { costById[o.id] = full[i] ? orderCost(full[i], costs, blanks) : { cost: 0, missing: ['Order ' + (o.number || o.id)] }; });
    for (const o of list) if (costById[o.id]) { o.cost = costById[o.id].cost; o.costMissing = costById[o.id].missing; }
    const stats = orderStats(all.filter((o) => o.status === 'paid' || Date.parse(o.createdAt) > since), (o) => costById[o.id] || { cost: 0, missing: [] });
    // Expenses come off the profit: net profit = sales − product costs − expenses.
    const expenses = await listExpenses(s);
    const ex = expenseStats(expenses);
    for (const k of ['today', 'week', 'month', 'all']) { stats[k].expenses = ex[k]; stats[k].net = stats[k].profit - ex[k]; }
    return json({ orders: list.slice(0, 200), stats, expenses: expenses.slice(0, 300), expenseTypes: EXPENSE_TYPES, costItems: COST_ITEMS.map((c) => ({ ...c, value: costs[c.key] ?? null })) });
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = await req.json().catch(() => ({}));
  if (body.action === 'done') {
    const id = String(body.id || '').replace(/[^A-Za-z0-9]/g, '');
    const o = await s.get('order/' + id, { type: 'json' });
    if (!o) return json({ error: 'not-found' }, 404);
    o.done = !!body.done;
    o.doneAt = o.done ? new Date().toISOString() : null;
    await s.setJSON('order/' + id, o);
    await saveIndex(s, o);
    return json({ ok: true, done: o.done });
  }
  if (body.action === 'expense') {
    const r = await saveExpense(s, body);
    if (r.error) return json({ error: r.error, field: r.field }, 400);
    return json({ ok: true });
  }
  if (body.action === 'expense-delete') {
    return json({ ok: await deleteExpense(s, String(body.id || '').replace(/[^A-Za-z0-9]/g, '')) });
  }
  if (body.action === 'costs') {
    const r = await saveCosts(s, body.values);
    if (r.error) return json({ error: r.error }, 400);
    return json({ ok: true });
  }
  if (body.action === 'add') {
    const r = await addManualOrder(s, body);
    if (r.error) return json({ error: r.error, field: r.field }, 400);
    return json({ ok: true, number: r.order.number });
  }
  if (body.action === 'edit') {
    const id = String(body.id || '').replace(/[^A-Za-z0-9]/g, '');
    const r = await editOrder(s, id, body);
    if (r.error) return json({ error: r.error, field: r.field }, 400);
    return json({ ok: true, number: r.order.number });
  }
  if (body.action === 'delete-manual') {
    const id = String(body.id || '').replace(/[^A-Za-z0-9]/g, '');
    return json({ ok: await deleteManualOrder(s, id) });
  }
  if (body.action === 'delete-unpaid') {
    const id = body.id ? String(body.id).replace(/[^A-Za-z0-9]/g, '') : null;
    const deleted = await deleteUnpaid(s, id ? [id] : null);
    return json({ ok: true, deleted });
  }
  return json({ error: 'unknown-action' }, 400);
};

export const config = { path: '/api/portal/orders' };
