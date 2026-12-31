// Plans, for the staff portal's Plans tool. Kept in Netlify Blobs (store "orders"), never in the site's code:
//   area/<id>     a type of customer (Kids, Weddings...), who manages it, and the plan for it
//   plan/<id>     one thing on an area's roadmap. start and end are months like 2027-02, or null
//   insight/<id>  something learned about an area's customers
import { newId } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';

export const STATUSES = ['todo', 'doing', 'stuck', 'done'];
export const INSIGHTS = ['said', 'working', 'not-working', 'idea'];
export const COLOURS = ['violet', 'pink', 'lime', 'orange', 'green', 'lilac'];
const MAX_AREAS = 20, MAX_MONTHS = 36;
const gone = (what) => 'That ' + what + ' wasn’t found. Someone may have deleted it.';
const isMonth = (m) => /^20\d{2}-(0[1-9]|1[0-2])$/.test(m);
const monthNo = (m) => +m.slice(0, 4) * 12 + +m.slice(5);
const now = () => new Date().toISOString();

async function list(s, prefix) {
  const { blobs } = await s.list({ prefix });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean);
}
async function get(s, prefix, id) { id = cleanId(id); return id ? s.get(prefix + id, { type: 'json' }) : null; }

export async function listPlans(s) {
  const [areas, plans, insights] = await Promise.all([list(s, 'area/'), list(s, 'plan/'), list(s, 'insight/')]);
  return {
    areas: areas.sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt)),
    // By date, with the ones that have no date yet at the end
    plans: plans.sort((a, b) => (a.start || '9999').localeCompare(b.start || '9999') || a.createdAt.localeCompare(b.createdAt)),
    insights: insights.sort((a, b) => b.createdAt.localeCompare(a.createdAt)), // newest first
  };
}

const sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
function freeColour(areas) {
  const used = (c) => areas.filter((a) => a.colour === c).length;
  return COLOURS.reduce((best, c) => (used(c) < used(best) ? c : best));
}
const newArea = (areas, name, manager) => ({ id: newId(12), createdAt: now(), order: areas.reduce((m, a) => Math.max(m, a.order + 1), 0), colour: freeColour(areas), name, manager, about: '', plan: '' });

// The first time: several areas at once. areas: [{ name, manager }]
export async function setUp(s, input) {
  if ((await list(s, 'area/')).length) return { error: 'The areas are already set up. Refresh the page to see them.' };
  const made = [];
  for (const a of Array.isArray(input.areas) ? input.areas.slice(0, MAX_AREAS) : []) {
    const name = line(a && a.name, 60);
    if (!name) continue;
    if (made.some((x) => sameName(x.name, name))) return { error: '“' + name + '” is there twice.' };
    made.push(newArea(made, name, line(a.manager, 60)));
  }
  if (!made.length) return { error: 'Add at least one type of customer.' };
  await Promise.all(made.map((a) => s.setJSON('area/' + a.id, a)));
  return { id: made[0].id };
}

export async function saveArea(s, input) {
  const name = line(input.name, 60);
  if (!name) return { error: 'Please say what type of customer this is.', field: 'name' };
  const areas = await list(s, 'area/');
  let a;
  if (input.id) {
    a = areas.find((x) => x.id === cleanId(input.id));
    if (!a) return { error: gone('area') };
  } else if (areas.length >= MAX_AREAS) return { error: 'That’s as many areas as the portal can hold.' };
  if (areas.some((x) => x !== a && sameName(x.name, name))) return { error: 'There’s already an area with that name.', field: 'name' };
  a = a || newArea(areas, name, '');
  Object.assign(a, { name, manager: line(input.manager, 60), about: text(input.about, 2000).trim(), plan: text(input.plan, 4000).trim(), updatedAt: now() });
  await s.setJSON('area/' + a.id, a);
  return { id: a.id };
}

// Only an empty area can go, so nobody's roadmap disappears with it.
export async function deleteArea(s, input) {
  const a = await get(s, 'area/', input.id);
  if (!a) return { error: gone('area') };
  const { plans, insights } = await listPlans(s), has = (x) => x.area === a.id;
  if (plans.some(has) || insights.some(has)) return { error: 'This area still has things on its roadmap or insights. Move them to another area or delete them first.' };
  await s.delete('area/' + a.id);
  return { id: a.id };
}

export async function savePlan(s, input) {
  const title = line(input.title, 140);
  if (!title) return { error: 'Please say what the plan is.', field: 'title' };
  if (!STATUSES.includes(input.status)) return { error: 'Choose how it’s going.', field: 'status' };
  const start = line(input.start, 7), end = line(input.end, 7);
  if (start && !isMonth(start)) return { error: 'Please check the month it starts.', field: 'start' };
  if (end && !isMonth(end)) return { error: 'Please check the month it finishes.', field: 'end' };
  if (end && !start) return { error: 'Choose the month it starts too.', field: 'start' };
  if (end && end < start) return { error: 'It finishes before it starts.', field: 'end' };
  if (end && monthNo(end) - monthNo(start) >= MAX_MONTHS) return { error: 'That’s longer than three years. Please check the months.', field: 'end' };
  const area = await get(s, 'area/', input.area);
  if (!area) return { error: 'Choose which customers it’s for.', field: 'area' };
  let p = { id: newId(12), createdAt: now(), doneAt: null };
  if (input.id) { p = await get(s, 'plan/', input.id); if (!p) return { error: gone('plan') }; }
  p.doneAt = input.status === 'done' ? p.doneAt || now() : null;
  Object.assign(p, { area: area.id, title, status: input.status, start: start || null, end: end && end !== start ? end : null, notes: text(input.notes, 4000).trim(), updatedAt: now() });
  await s.setJSON('plan/' + p.id, p);
  return { id: p.id };
}

export async function saveInsight(s, input) {
  const words = text(input.text, 1500).trim();
  if (!words) return { error: 'Please write what you’ve learned.', field: 'text' };
  if (!INSIGHTS.includes(input.kind)) return { error: 'Choose what kind of insight it is.', field: 'kind' };
  const area = await get(s, 'area/', input.area);
  if (!area) return { error: 'Choose which customers it’s about.', field: 'area' };
  let i = { id: newId(12), createdAt: now() };
  if (input.id) { i = await get(s, 'insight/', input.id); if (!i) return { error: gone('insight') }; }
  Object.assign(i, { area: area.id, text: words, kind: input.kind, source: line(input.source, 140), updatedAt: now() });
  await s.setJSON('insight/' + i.id, i);
  return { id: i.id };
}

const remove = (prefix, what) => async (s, input) => {
  const x = await get(s, prefix, input.id);
  if (!x) return { error: gone(what) };
  await s.delete(prefix + x.id);
  return { id: x.id };
};
export const deletePlan = remove('plan/', 'plan');
export const deleteInsight = remove('insight/', 'insight');
