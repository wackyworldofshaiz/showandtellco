// The staff portal's Ideas tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/ideas — every idea | GET /api/portal/ideas?pic=<name> — one picture
// POST /api/portal/ideas { action:'save', id?, title, notes, topic, by, links:[address], keep:[picture names], pics:[new JPEGs as base64] }
// POST { action:'like', id, by, on } | { action:'comment', id, by, text } | { action:'comment-delete', id, entry } | { action:'delete', id }
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listIdeas, getPicture, saveIdea, likeIdea, addComment, deleteComment, deleteIdea } from '../lib/ideas.mjs';

const ACTIONS = { save: saveIdea, like: likeIdea, comment: addComment, 'comment-delete': deleteComment, delete: deleteIdea };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store();
  if (req.method === 'GET') {
    const pic = new URL(req.url).searchParams.get('pic');
    if (!pic) return json({ ok: true, ideas: await listIdeas(s) });
    const b = await getPicture(s, pic);
    return b ? new Response(Buffer.from(b, 'base64'), { headers: { 'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } }) : json({ error: 'not-found' }, 404);
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return json({ ok: true, id: r.idea ? r.idea.id : null, ideas: await listIdeas(s) });
};

export const config = { path: '/api/portal/ideas' };
