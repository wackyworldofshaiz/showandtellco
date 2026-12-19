// The staff portal's Orders tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/orders                       — orders, newest first (paid ones, plus unpaid from the last 2 days)
// POST /api/portal/orders { action:'done', id, done } — tick an order off as sent or collected (or untick it)
// POST /api/portal/orders { action:'delete-unpaid', id? } — delete one unpaid order, or every unpaid one (never a paid one)
import { checkCode } from '../lib/portal.mjs';
import { store, listOrders, saveIndex, deleteUnpaid, json } from '../lib/orders.mjs';

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') {
    const since = Date.now() - 2 * 864e5;
    const list = (await listOrders(s)).filter((o) => o.status === 'paid' || Date.parse(o.createdAt) > since);
    return json({ orders: list.slice(0, 200) });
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
  if (body.action === 'delete-unpaid') {
    const id = body.id ? String(body.id).replace(/[^A-Za-z0-9]/g, '') : null;
    const deleted = await deleteUnpaid(s, id ? [id] : null);
    return json({ ok: true, deleted });
  }
  return json({ error: 'unknown-action' }, 400);
};

export const config = { path: '/api/portal/orders' };
