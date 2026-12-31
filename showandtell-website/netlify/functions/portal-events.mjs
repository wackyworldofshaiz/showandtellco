// The staff portal's Events tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/events — every event in date order, and the names already used on tasks
// POST /api/portal/events { action:'save', id?, title, kind, stage, start, end, time, place, partner, who, notes } — add an event, or change one (who: a list of names)
// POST /api/portal/events { action:'delete', id }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listTasks } from '../lib/tasks.mjs';
import { listEvents, saveEvent, deleteEvent } from '../lib/events.mjs';

const ACTIONS = { save: saveEvent, delete: deleteEvent };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') {
    const [events, tasks] = await Promise.all([listEvents(s), listTasks(s)]);
    return json({ ok: true, events, team: [...new Set(tasks.flatMap((t) => t.who))] });
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return json({ ok: true, id: r.event.id, events: await listEvents(s) });
};

export const config = { path: '/api/portal/events' };
