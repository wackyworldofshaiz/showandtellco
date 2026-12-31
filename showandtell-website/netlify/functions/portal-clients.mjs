// The staff portal's Clients tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/clients — every client, with what they've bought, been sent and been told
// POST /api/portal/clients { action:'save', id?, name, company, email, phone, address, type, stage, who, followUp }
// POST { action:'note', id, text } | { action:'note-delete', id, entry } | { action:'delete', id }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listClients, saveClient, addNote, deleteNote, deleteClient } from '../lib/clients.mjs';

const ACTIONS = { save: saveClient, note: addNote, 'note-delete': deleteNote, delete: deleteClient };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') return json({ ok: true, clients: await listClients(s) });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return json({ ok: true, id: r.client ? r.client.id : null, clients: await listClients(s) });
};

export const config = { path: '/api/portal/clients' };
