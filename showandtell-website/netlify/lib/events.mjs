// Events, for the staff portal's Events tool: events, popups, collaborations and sales the team is working
// towards. Kept in Netlify Blobs (store "orders", one record per event at event/<id>), never in the site's code.
// start and end are days like 2027-02-14. start is null until there's a date; end is null when it's one day.
import { newId } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';
import { names } from './tasks.mjs';

const PREFIX = 'event/';
export const KINDS = ['event', 'popup', 'collab', 'sale', 'other'];
export const STAGES = ['idea', 'planning', 'confirmed'];
const GONE = 'That event wasn’t found. Someone may have deleted it.';
const isDay = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const MAX_DAYS = 366;

// By date, with the ones that have no date yet at the end.
const byDate = (a, b) => (a.start || '9999').localeCompare(b.start || '9999') || (a.time || '').localeCompare(b.time || '') || a.createdAt.localeCompare(b.createdAt);

export async function listEvents(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean).sort(byDate);
}

async function getEvent(s, id) { id = cleanId(id); return id ? s.get(PREFIX + id, { type: 'json' }) : null; }

// Adds an event, or changes one when input.id is given.
export async function saveEvent(s, input) {
  const title = line(input.title, 140);
  if (!title) return { error: 'Please give it a name.', field: 'title' };
  if (!KINDS.includes(input.kind)) return { error: 'Choose what kind it is.', field: 'kind' };
  if (!STAGES.includes(input.stage)) return { error: 'Choose how far along it is.', field: 'stage' };
  const start = line(input.start, 10), end = line(input.end, 10), time = line(input.time, 5);
  if (start && !isDay(start)) return { error: 'Please check the start date.', field: 'start' };
  if (end && !isDay(end)) return { error: 'Please check the last day.', field: 'end' };
  if (end && !start) return { error: 'Add the start date too.', field: 'start' };
  if (end && end < start) return { error: 'The last day is before the start date.', field: 'end' };
  if (end && (Date.parse(end) - Date.parse(start)) / 864e5 > MAX_DAYS) return { error: 'That’s longer than a year. Please check the last day.', field: 'end' };
  if (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return { error: 'Please check the start time.', field: 'time' };
  if (time && !start) return { error: 'Add the start date too.', field: 'start' };
  let e = { id: newId(12), createdAt: new Date().toISOString() };
  if (input.id) {
    e = await getEvent(s, input.id);
    if (!e) return { error: GONE };
  }
  Object.assign(e, {
    title, kind: input.kind, stage: input.stage, start: start || null, end: end && end !== start ? end : null, time: time || null,
    place: line(input.place, 140), partner: line(input.partner, 140), who: names(input.who), notes: text(input.notes, 4000).trim(),
    updatedAt: new Date().toISOString(),
  });
  await s.setJSON(PREFIX + e.id, e);
  return { event: e };
}

export async function deleteEvent(s, input) {
  const e = await getEvent(s, input.id);
  if (!e) return { error: GONE };
  await s.delete(PREFIX + e.id);
  return { event: e };
}
