// GET /api/popup/spots?event=... — how many patch bar spots sign-ups have taken for that pop-up.
// popup.html adds this to its own "taken" number (for spots you confirm another way).
import { store, eventKey, json } from '../lib/popup.mjs';

export default async (req) => {
  const event = new URL(req.url).searchParams.get('event');
  const s = store();
  const { blobs } = await s.list({ prefix: 'signups/' + eventKey(event) + '/' });
  const all = await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })));
  const taken = all.reduce((n, x) => n + (x && x.spots ? x.spots : 0), 0);
  return json({ taken, signups: all.filter(Boolean).length });
};

export const config = { path: '/api/popup/spots' };
