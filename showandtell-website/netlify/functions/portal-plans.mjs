// The staff portal's Plans tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/plans — every area, plan and insight, with the tasks still to do and the events, to show next to them
// POST /api/portal/plans { action:'set-up', areas: [{ name, manager }] } — the first areas, all at once
// POST /api/portal/plans { action:'save-area', id?, name, manager, about, plan }
// POST /api/portal/plans { action:'save-plan', id?, area, title, status, start, end, notes } — start and end: months like 2027-02
// POST /api/portal/plans { action:'save-insight', id?, area, kind, text, source }
// POST /api/portal/plans { action:'delete-area' | 'delete-plan' | 'delete-insight', id }
// Every POST that works answers with everything again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listTasks } from '../lib/tasks.mjs';
import { listEvents } from '../lib/events.mjs';
import { listPlans, setUp, saveArea, savePlan, saveInsight, deleteArea, deletePlan, deleteInsight } from '../lib/plans.mjs';

const ACTIONS = { 'set-up': setUp, 'save-area': saveArea, 'save-plan': savePlan, 'save-insight': saveInsight, 'delete-area': deleteArea, 'delete-plan': deletePlan, 'delete-insight': deleteInsight };

async function everything(s) {
  const [all, tasks, events] = await Promise.all([listPlans(s), listTasks(s), listEvents(s)]);
  return { ok: true, ...all, tasks: tasks.filter((t) => t.column !== 'done'), events };
}

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') return json(await everything(s));
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return json({ ...(await everything(s)), id: r.id });
};

export const config = { path: '/api/portal/plans' };
