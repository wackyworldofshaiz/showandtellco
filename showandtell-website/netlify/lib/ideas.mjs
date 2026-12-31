// The idea dump, for the staff portal's Ideas tool. Kept in Netlify Blobs (store "orders", one record per idea at idea/<id>;
// pictures at idea-photo/<name>). Pictures are only given to people with the staff code.
import { newId } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';

const PREFIX = 'idea/', PHOTO = 'idea-photo/', MAX = 6;
const GONE = 'That idea wasn’t found. Someone may have deleted it.';
const get = (s, id) => { id = cleanId(id); return id ? s.get(PREFIX + id, { type: 'json' }) : null; };
async function put(s, x) { x.updatedAt = new Date().toISOString(); await s.setJSON(PREFIX + x.id, x); return { idea: x }; }
export async function listIdeas(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const getPicture = (s, name) => { name = cleanId(name); return name ? s.get(PHOTO + name) : null; };
// Only web addresses: "instagram.com/p/x" gets https:// in front. Anything else (like javascript:) is refused.
export function linkFrom(v) {
  let u = line(v, 2000); if (!u) return '';
  if (!/^[a-z][a-z0-9+.-]*:/i.test(u) || /^[\w.-]+:\d/.test(u)) u = 'https://' + u;
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) && x.hostname.includes('.') && !x.username ? x.href : null; } catch (e) { return null; }
}
export async function saveIdea(s, input) {
  const title = line(input.title, 140);
  if (!title) return { error: 'Give the idea a name.', field: 'title' };
  const links = [];
  for (const v of Array.isArray(input.links) ? input.links.slice(0, 12) : []) {
    const u = linkFrom(v);
    if (u === null) return { error: '“' + line(v, 60) + '” doesn’t look like a web address.', field: 'links' };
    if (u && !links.includes(u)) links.push(u);
  }
  let x = { id: newId(12), pics: [], likes: [], comments: [], createdAt: new Date().toISOString() };
  if (input.id) { x = await get(s, input.id); if (!x) return { error: GONE }; }
  const keep = x.pics.filter((p) => (Array.isArray(input.keep) ? input.keep : x.pics).includes(p)), fresh = Array.isArray(input.pics) ? input.pics : [];
  if (keep.length + fresh.length > MAX) return { error: 'An idea can have up to ' + MAX + ' pictures.', field: 'pics' };
  const bytes = [];
  for (const p of fresh) {
    const raw = String(p), b = Buffer.from(raw.slice(0, 2e6), 'base64');
    if (raw.length >= 2e6 || !(b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF)) return { error: 'One of those pictures couldn’t be used. Try a smaller JPG or PNG.', field: 'pics' };
    bytes.push(b);
  }
  const made = await Promise.all(bytes.map(async (b) => { const n = newId(16); await s.set(PHOTO + n, b.toString('base64')); return n; }));
  const drop = x.pics.filter((p) => !keep.includes(p));
  Object.assign(x, { title, notes: text(input.notes, 5000).trim(), topic: line(input.topic, 40), by: line(input.by, 60), links, pics: keep.concat(made) });
  const r = await put(s, x);
  await Promise.all(drop.map((p) => s.delete(PHOTO + p)));
  return r;
}
export async function likeIdea(s, input) {
  const x = await get(s, input.id); if (!x) return { error: GONE };
  const by = line(input.by, 60); if (!by) return { error: 'Say who you are first.', field: 'by' };
  const same = (n) => n.toLowerCase() === by.toLowerCase();
  x.likes = x.likes.filter((n) => !same(n)); if (input.on) x.likes.push(by);
  return put(s, x);
}
export async function addComment(s, input) {
  const x = await get(s, input.id); if (!x) return { error: GONE };
  const by = line(input.by, 60), words = text(input.text, 2000).trim();
  if (!by) return { error: 'Say who you are first.', field: 'by' };
  if (!words) return { error: 'Write the comment first.', field: 'text' };
  x.comments = x.comments.concat({ id: newId(8), by, text: words, at: new Date().toISOString() }).slice(-300);
  return put(s, x);
}
export async function deleteComment(s, input) {
  const x = await get(s, input.id); if (!x) return { error: GONE };
  x.comments = x.comments.filter((c) => c.id !== input.entry);
  return put(s, x);
}
export async function deleteIdea(s, input) {
  const x = await get(s, input.id); if (!x) return { error: GONE };
  await s.delete(PREFIX + x.id);
  await Promise.all(x.pics.map((p) => s.delete(PHOTO + p)));
  return { deleted: true };
}
