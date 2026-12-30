// The staff portal's Tasks board. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/tasks — every task, in column order
// POST /api/portal/tasks { action:'save', id?, title, who, due, notes, urgent, column } — add a task, or change one (who: a list of names)
// POST /api/portal/tasks { action:'move', id, column, before? } — before: the task to go above, or '' for the bottom
// POST /api/portal/tasks { action:'delete', id }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listTasks, saveTask, moveTask, deleteTask } from '../lib/tasks.mjs';

const ACTIONS = { save: saveTask, move: moveTask, delete: deleteTask };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') return json({ ok: true, tasks: await listTasks(s) });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return json({ ok: true, id: r.task.id, tasks: await listTasks(s) });
};

export const config = { path: '/api/portal/tasks' };
