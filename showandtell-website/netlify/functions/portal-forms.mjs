// Staff-only API for creating and reviewing client logo briefs.
import { checkCode, json, store } from '../lib/portal.mjs';
import { createLogoBrief, listLogoBriefs } from '../lib/logo-briefs.mjs';

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') return json({ ok: true, forms: await listLogoBriefs(s) });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (body.action !== 'create') return json({ error: 'unknown-action' }, 400);
  const result = await createLogoBrief(s, body);
  if (result.error) return json({ error: result.error, field: result.field }, 400);
  return json({ ok: true, id: result.brief.id, forms: await listLogoBriefs(s) });
};

export const config = { path: '/api/portal/forms' };
