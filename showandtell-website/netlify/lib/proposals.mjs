// Proposals, for the staff portal's Proposals tool. Kept in Netlify Blobs (store "orders", one record per proposal at
// proposal/<id>). The PDF is made in the portal from the same template every time (assets/pdf.js); the wording that
// stays the same is saved at settings/proposals and can be changed in the portal.
import { newId, sendEmail, env } from './cards.mjs';
import { line, text, cleanId } from './vendors.mjs';
import { clientFrom, linesFrom, nextNumber, isDay, today, pdfFrom, letter, niceDay } from './invoices.mjs';

const PREFIX = 'proposal/', SETTINGS = 'settings/proposals';
export const STATUSES = ['draft', 'sent', 'accepted', 'declined'];
const GONE = 'That proposal wasn’t found. Someone may have deleted it.';
// The first wording: from the site's own About us and events pages. Used until someone changes it in the portal.
export const FIRST = {
  about: 'Show and Tell Co is a small print studio between Abuja and Barcelona. We take the everyday moments everyone recognises and print them onto things you can give, wear, play with and keep.\n\nWhatever we make, it should feel like something worth sharing, displaying and holding on to.',
  terms: 'A 50% deposit confirms the booking and starts production. The balance is due before the event or delivery.\nPlease confirm final numbers seven days before. After that we can add more if stock allows, but we can’t reduce the count, because the stock is already made.\nTravel and accommodation outside Abuja are quoted separately.',
  accept: 'Reply to this proposal by email or message us on WhatsApp on +234 705 777 6753. We’ll send an invoice for the deposit, and get started once it’s paid.'
};
export async function getWording(s) { return { ...FIRST, ...((await s.get(SETTINGS, { type: 'json' })) || {}) }; }
export async function saveWording(s, input) {
  const w = { about: text(input.about, 3000).trim(), terms: text(input.terms, 5000).trim(), accept: text(input.accept, 1500).trim() };
  await s.setJSON(SETTINGS, w);
  return { wording: w };
}
export async function listProposals(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
const get = (s, id) => { id = cleanId(id); return id ? s.get(PREFIX + id, { type: 'json' }) : null; };
async function put(s, p) { p.updatedAt = new Date().toISOString(); await s.setJSON(PREFIX + p.id, p); return { proposal: p }; }
const pairs = (list, a, b, max) => (Array.isArray(list) ? list.slice(0, 30) : []).map((x) => ({ [a]: line(x && x[a], 140), [b]: text(x && x[b], max).trim() })).filter((x) => x[a] || x[b]);

export async function saveProposal(s, input) {
  const title = line(input.title, 100);
  if (!title) return { error: 'Give the proposal a title.', field: 'title' };
  const who = clientFrom(input); if (who.error) return who;
  if (!['NGN', 'EUR'].includes(input.currency)) return { error: 'Choose naira or euros.', field: 'currency' };
  const date = line(input.date, 10) || today(), until = line(input.until, 10);
  if (!isDay(date)) return { error: 'Check the date.', field: 'date' };
  if (until && !isDay(until)) return { error: 'Check the date it’s valid until.', field: 'until' };
  if (until && until < date) return { error: 'It can’t run out before its own date.', field: 'until' };
  const l = linesFrom(input); if (l.error) return l;
  let p;
  if (input.id) { p = await get(s, input.id); if (!p) return { error: GONE }; }
  else p = { id: newId(16), number: await nextNumber(s, 'PRO'), status: 'draft', createdAt: new Date().toISOString(), sentAt: null };
  Object.assign(p, l, { title, client: who.client, clientId: cleanId(input.clientId) || p.clientId || null, currency: input.currency, date, until,
    intro: text(input.intro, 4000).trim(), work: pairs(input.work, 'what', 'detail', 1500), steps: pairs(input.steps, 'when', 'what', 400),
    about: text(input.about, 3000).trim(), terms: text(input.terms, 5000).trim(), accept: text(input.accept, 1500).trim(), from: line(input.from, 80), cover: line(input.cover, 20) });
  return put(s, p);
}
export async function setStatus(s, input) {
  const p = await get(s, input.id); if (!p) return { error: GONE };
  if (!STATUSES.includes(input.status)) return { error: 'Choose what happened.' };
  p.status = input.status; if (p.status !== 'draft') p.sentAt = p.sentAt || new Date().toISOString();
  return put(s, p);
}
export async function deleteProposal(s, input) {
  const p = await get(s, input.id); if (!p) return { error: GONE };
  await s.delete(PREFIX + p.id);
  return { deleted: true };
}
export async function emailProposal(s, input) {
  const p = await get(s, input.id); if (!p) return { error: GONE };
  if (!p.client.email) return { error: 'This proposal has no email address. Edit it to add one.' };
  const message = text(input.message, 3000).trim(), attachments = pdfFrom(input.pdf, p.number + ' ' + p.title + '.pdf');
  if (!message) return { error: 'Add a message.', field: 'message' };
  if (!attachments) return { error: 'The PDF couldn’t be attached. Please try again.' };
  const small = 'The proposal is attached as a PDF.' + (p.until ? ' It’s valid until ' + niceDay(p.until) + '.' : '');
  const sent = await sendEmail({ to: p.client.email, subject: 'Proposal from Show and Tell Co: ' + p.title, replyTo: env('ORDERS_EMAIL') || undefined,
    html: letter({ label: 'Proposal', title: p.title, message, small }), text: message + '\n\n' + small, attachments });
  if (!sent.id) return { error: 'The email wasn’t sent: ' + (sent.error || sent.note) };
  p.emailedAt = new Date().toISOString(); p.sentAt = p.sentAt || p.emailedAt; if (p.status === 'draft') p.status = 'sent';
  return put(s, p);
}
