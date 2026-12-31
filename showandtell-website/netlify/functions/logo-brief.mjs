// Public API for viewing and submitting one client logo brief. The random link token is its access key.
import { json } from '../lib/cards.mjs';
import { store } from '../lib/portal.mjs';
import { getLogoBrief, submitLogoBrief } from '../lib/logo-briefs.mjs';

export default async (req) => {
  const url = new URL(req.url);
  if (req.method === 'GET') {
    const brief = await getLogoBrief(store(), url.searchParams.get('token'));
    if (!brief) return json({ error: 'This form link is not valid.' }, 404);
    return json({ ok: true, clientName: brief.clientName, company: brief.company, email: brief.email, submitted: !!brief.submission });
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  const result = await submitLogoBrief(store(), body.token, body);
  if (result.error) return json({ error: result.error, field: result.field }, result.status || 400);
  return json({ ok: true, submitted: true });
};

export const config = { path: '/api/logo-brief' };
