// Clients, for the staff portal's Clients tool. Kept in Netlify Blobs (store "orders", one record per client at client/<id>).
// The list is those records plus everyone found in paid orders, receipts, invoices and proposals. Someone found that way
// has an id starting "auto" until their details are changed or a note is added; then they get a record of their own.
// People are matched by email, then phone. A name is only used when there is no email or phone at all.
import { createHash } from 'node:crypto';
import { newId } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';
import { listOrders } from './orders.mjs';
import { store as portalStore } from './portal.mjs';
import { listInvoices, isDay, round, EMAIL_RE } from './invoices.mjs';
import { listProposals } from './proposals.mjs';
import { names } from './tasks.mjs';

const PREFIX = 'client/';
export const STAGES = ['lead', 'talking', 'client', 'past'];
const GONE = 'That client wasn’t found. Someone may have deleted them.';
export function phoneKey(v) { const d = String(v || '').replace(/\D/g, '').replace(/^00/, '').replace(/^234(0?)(?=\d{10}$)/, '').replace(/^0(?=\d{10}$)/, ''); return d.length >= 7 ? 'p:' + d : ''; }
export function keysOf(x) {
  const k = [x.email ? 'e:' + String(x.email).trim().toLowerCase() : '', phoneKey(x.phone)].filter(Boolean);
  if (k.length) return k;
  const n = String(x.name || x.company || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return n ? ['n:' + n] : [];
}
async function saved(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
// Everything clients have done, newest first: { kind, id, title, who, clientId, amount, currency, at, status }
async function activity(s) {
  const [orders, receipts, invoices, proposals] = await Promise.all([listOrders(s), portalStore().get('index/receipts', { type: 'json' }), listInvoices(s), listProposals(s)]);
  return [
    ...orders.filter((o) => o.status === 'paid').map((o) => ({ kind: 'order', id: o.id, title: o.number || 'Order', who: { name: o.name, email: o.email, phone: o.phone }, amount: o.total, spent: o.total, currency: o.currency, at: o.paidAt || o.createdAt, status: o.done ? 'Sent' : 'To send' })),
    ...(receipts || []).map((r) => ({ kind: 'receipt', id: r.number, title: r.number, who: { name: r.name, email: r.email }, amount: r.total, currency: r.currency, at: r.createdAt, status: r.payment })),
    ...invoices.map((v) => ({ kind: 'invoice', id: v.id, title: v.number, who: v.client, clientId: v.clientId, amount: v.total, spent: v.paid, balance: v.balance, currency: v.currency, at: v.createdAt, status: v.status, due: v.due })),
    ...proposals.map((p) => ({ kind: 'proposal', id: p.id, title: p.title, who: p.client, clientId: p.clientId, amount: p.total, currency: p.currency, at: p.createdAt, status: p.status }))
  ].sort((a, b) => String(b.at).localeCompare(String(a.at)));
}
export async function listClients(s) {
  const [recs, acts] = await Promise.all([saved(s), activity(s)]);
  const owner = new Map(), byId = new Map(), loose = [];
  for (const c of recs) { c.activity = []; byId.set(c.id, c); }
  // Someone taken off the list comes last, so if they've been added again their orders go to the new record.
  for (const c of recs.slice().sort((a, b) => !!a.hiddenAt - !!b.hiddenAt)) { for (const k of [...keysOf(c), ...(c.keys || [])]) if (!owner.has(k)) owner.set(k, c); }
  for (const a of acts) {
    const keys = keysOf(a.who), c = byId.get(a.clientId) || keys.map((k) => owner.get(k)).find(Boolean);
    if (c) c.activity.push(a); else if (keys.length) loose.push({ a, keys });
  }
  // Join up whoever is left: the same person can appear with only an email in one place and only a phone in another.
  const up = new Map(), top = (k) => { while (up.get(k) !== k) k = up.get(k); return k; };
  for (const { keys } of loose) { for (const k of keys) if (!up.has(k)) up.set(k, k); for (const k of keys) up.set(top(k), top(keys[0])); }
  const groups = new Map();
  for (const { a, keys } of loose) { const k = top(keys[0]); if (!groups.has(k)) groups.set(k, { list: [], keys: new Set() }); const g = groups.get(k); g.list.push(a); keys.forEach((x) => g.keys.add(x)); }
  const autos = [...groups.values()].map(({ list, keys }) => {
    const pick = (f) => (list.find((a) => a.who[f]) || { who: {} }).who[f] || '', sorted = [...keys].sort();
    return { id: 'auto' + createHash('sha256').update(sorted[0]).digest('hex').slice(0, 16), auto: true, name: pick('name'), company: pick('company'), email: pick('email'), phone: pick('phone'), address: pick('address'), type: '', stage: list.some((a) => a.kind !== 'proposal' && !(a.kind === 'invoice' && !a.spent)) ? 'client' : 'talking', who: [], followUp: '', notes: [], keys: sorted, activity: list, createdAt: list[list.length - 1].at };
  });
  // Someone taken off the list comes back if they buy again.
  const all = recs.filter((c) => !c.hiddenAt || c.activity.some((a) => a.at > c.hiddenAt)).concat(autos);
  for (const c of all) {
    if (c.hiddenAt) for (const f of ['email', 'phone', 'address']) c[f] = c[f] || (c.activity.find((a) => a.at > c.hiddenAt && a.who[f]) || { who: {} }).who[f] || '';
    c.spent = {}; for (const a of c.activity) if (a.spent) c.spent[a.currency] = round((c.spent[a.currency] || 0) + a.spent);
    c.last = [c.activity[0] && c.activity[0].at, c.notes[0] && c.notes[0].at, c.createdAt].filter(Boolean).sort().pop();
    for (const a of c.activity) { delete a.who; delete a.clientId; }
  }
  return all.sort((a, b) => b.last.localeCompare(a.last));
}
// The record to change: one that's saved, or a new one made from someone found in the orders.
async function record(s, id) {
  id = cleanId(id); if (!id) return null;
  if (!id.startsWith('auto')) return s.get(PREFIX + id, { type: 'json' });
  const c = (await listClients(s)).find((x) => x.id === id); if (!c) return null;
  const { auto, activity: a, spent, last, ...rest } = c;
  return { ...rest, id: newId(12) };
}
async function put(s, c) { c.updatedAt = new Date().toISOString(); await s.setJSON(PREFIX + c.id, c); return { client: c }; }

export async function saveClient(s, input) {
  const name = line(input.name, 80), company = line(input.company, 100), email = line(input.email, 200).toLowerCase(), phone = line(input.phone, 30), followUp = line(input.followUp, 10);
  if (!name && !company) return { error: 'Please add a name or a company.', field: 'name' };
  if (email && !EMAIL_RE.test(email)) return { error: 'Please check the email address.', field: 'email' };
  if (followUp && !isDay(followUp)) return { error: 'Check the follow-up date.', field: 'followUp' };
  if (!STAGES.includes(input.stage)) return { error: 'Choose where things are.', field: 'stage' };
  const mine = cleanId(input.id), keys = keysOf({ email, phone }), twin = keys.length && (await listClients(s)).find((c) => c.id !== mine && [...keysOf(c), ...(c.keys || [])].some((k) => keys.includes(k) && !k.startsWith('n:')));
  if (twin && !input.id) return { error: (twin.name || twin.company) + ' is already on the list with that email or phone number.', field: email ? 'email' : 'phone' };
  let c = { id: newId(12), notes: [], keys: [], createdAt: new Date().toISOString() };
  if (input.id) { c = await record(s, input.id); if (!c) return { error: GONE }; }
  c.keys = [...new Set([...(c.keys || []), ...keysOf(c)])].slice(0, 40); // so what they've already bought stays with them
  delete c.hiddenAt;
  Object.assign(c, { name, company, email, phone, address: line(input.address, 200), type: line(input.type, 60), stage: input.stage, who: names(input.who), followUp });
  return put(s, c);
}
export async function addNote(s, input) {
  const words = text(input.text, 4000).trim(); if (!words) return { error: 'Write the note first.', field: 'text' };
  const c = await record(s, input.id); if (!c) return { error: GONE };
  c.notes = [{ id: newId(8), text: words, at: new Date().toISOString() }, ...c.notes].slice(0, 500);
  return put(s, c);
}
export async function deleteNote(s, input) {
  const c = await record(s, input.id); if (!c) return { error: GONE };
  c.notes = c.notes.filter((n) => n.id !== input.entry);
  return put(s, c);
}
// Takes someone off the list and forgets their details and notes. What they bought stays in Orders, Receipts and Invoices.
export async function deleteClient(s, input) {
  const c = await record(s, input.id); if (!c) return { error: GONE };
  const keys = [...new Set([...(c.keys || []), ...keysOf(c)])].slice(0, 40);
  const has = (await listClients(s)).find((x) => x.id === cleanId(input.id) && x.activity.length);
  if (!has) await s.delete(PREFIX + c.id);
  else await s.setJSON(PREFIX + c.id, { id: c.id, name: c.name, company: c.company, email: '', phone: '', address: '', type: '', stage: 'client', who: [], followUp: '', notes: [], keys, createdAt: c.createdAt, hiddenAt: new Date().toISOString() });
  return { deleted: true };
}
