// Staff tasks, for the staff portal's Tasks board. Kept in Netlify Blobs (store "orders", one record per
// task at task/<id>), never in the site's code. "order" is a task's place in its column, smallest at the top.
import { newId } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';

const PREFIX = 'task/';
export const COLUMNS = ['todo', 'doing', 'waiting', 'done'];
const GONE = 'That task wasn’t found. Someone may have deleted it.';
const byOrder = (a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt);

// The people doing a task: a list of names, each one once. The first tasks held a single name as text, so that works too.
export function names(who) {
  const out = [];
  for (const v of Array.isArray(who) ? who : [who]) {
    const n = line(v, 60);
    if (n && !out.some((x) => x.toLowerCase() === n.toLowerCase())) out.push(n);
  }
  return out.slice(0, 20);
}

async function read(s, key) {
  const t = await s.get(key, { type: 'json' });
  if (t) t.who = names(t.who);
  return t;
}

export async function listTasks(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => read(s, b.key)))).filter(Boolean).sort(byOrder);
}

async function getTask(s, id) { id = cleanId(id); return id ? read(s, PREFIX + id) : null; }

async function save(s, t) {
  t.updatedAt = new Date().toISOString();
  await s.setJSON(PREFIX + t.id, t);
  return { task: t };
}

// Puts a task in a column: above the task called "before", at the bottom when before is '', or at the top when it's left out.
async function place(s, t, column, before) {
  const col = (await listTasks(s)).filter((x) => x.column === column && x.id !== t.id);
  let i = before === '' ? col.length : before ? col.findIndex((x) => x.id === before) : 0;
  if (i < 0) i = 0; // the task it was dropped above has since moved
  const prev = col[i - 1], next = col[i];
  t.order = prev && next ? (prev.order + next.order) / 2 : prev ? prev.order + 1 : next ? next.order - 1 : 0;
  if (prev && next && (t.order <= prev.order || t.order >= next.order)) { // no room left between them, so number the column again
    col.splice(i, 0, t);
    col.forEach((x, n) => { x.order = n; });
    await Promise.all(col.filter((x) => x !== t).map((x) => s.setJSON(PREFIX + x.id, x)));
  }
  if (column !== 'done') t.doneAt = null;
  else if (t.column !== 'done') t.doneAt = new Date().toISOString();
  t.column = column;
}

// Adds a task, or changes one when input.id is given.
export async function saveTask(s, input) {
  const title = line(input.title, 140);
  if (!title) return { error: 'Please say what needs doing.', field: 'title' };
  const due = line(input.due, 10);
  if (due && (!/^\d{4}-\d{2}-\d{2}$/.test(due) || isNaN(Date.parse(due)))) return { error: 'Please check the date.', field: 'due' };
  if (!COLUMNS.includes(input.column)) return { error: 'Choose a column.', field: 'column' };
  let t = { id: newId(12), createdAt: new Date().toISOString(), column: null, doneAt: null, order: 0 };
  if (input.id) {
    t = await getTask(s, input.id);
    if (!t) return { error: GONE };
  }
  Object.assign(t, { title, due: due || null, who: names(input.who), notes: text(input.notes, 4000).trim(), urgent: input.urgent === true });
  if (t.column !== input.column) await place(s, t, input.column);
  return save(s, t);
}

export async function moveTask(s, input) {
  if (!COLUMNS.includes(input.column)) return { error: 'Choose a column.' };
  const t = await getTask(s, input.id);
  if (!t) return { error: GONE };
  await place(s, t, input.column, input.before == null ? undefined : cleanId(input.before));
  return save(s, t);
}

export async function deleteTask(s, input) {
  const t = await getTask(s, input.id);
  if (!t) return { error: GONE };
  await s.delete(PREFIX + t.id);
  return { task: t };
}
