// Client logo briefs shared through a private, unguessable link.
import { newId } from './cards.mjs';

const PREFIX = 'logo-brief/';
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

export async function listLogoBriefs(s) {
  const { blobs } = await s.list({ prefix: PREFIX });
  return (await Promise.all(blobs.map((b) => s.get(b.key, { type: 'json' })))).filter(Boolean)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createLogoBrief(s, input) {
  const clientName = clean(input.clientName, 100);
  const company = clean(input.company, 120);
  const email = clean(input.email, 200).toLowerCase();
  const phone = clean(input.phone, 40);
  if (!clientName) return { error: 'Add the client’s name.', field: 'clientName' };
  if (!email && !phone) return { error: 'Add an email address or WhatsApp number so you can send the link.', field: 'email' };
  if (email && !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(email)) return { error: 'Check the email address.', field: 'email' };
  const id = newId(40);
  const brief = { id, token: id, clientName, company, email, phone, createdAt: new Date().toISOString(), submission: null };
  await s.setJSON(PREFIX + id, brief);
  return { brief };
}

export async function getLogoBrief(s, token) {
  token = String(token || '');
  return /^[A-Za-z0-9]{40}$/.test(token) ? s.get(PREFIX + token, { type: 'json' }) : null;
}

export async function submitLogoBrief(s, token, input) {
  const brief = await getLogoBrief(s, token);
  if (!brief) return { error: 'This form link is not valid.', status: 404 };
  if (brief.submission) return { error: 'This form has already been sent. Please contact Show and Tell Co if you need to update your answers.', status: 409 };
  const fields = {
    contactName: clean(input.contactName, 100),
    company: clean(input.company, 120),
    email: clean(input.email, 200).toLowerCase(),
    business: clean(input.business, 3000),
    audience: clean(input.audience, 2000),
    logoText: clean(input.logoText, 500),
    tagline: clean(input.tagline, 500),
    personality: clean(input.personality, 1500),
    colors: clean(input.colors, 1000),
    avoid: clean(input.avoid, 1000),
    useCases: clean(input.useCases, 1200),
    inspiration: clean(input.inspiration, 2000),
    notes: clean(input.notes, 3000)
  };
  if (!fields.contactName) return { error: 'Add your name.', field: 'contactName' };
  if (!fields.email || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(fields.email)) return { error: 'Add a valid email address.', field: 'email' };
  if (!fields.business) return { error: 'Tell us a little about the business.', field: 'business' };
  if (!fields.audience) return { error: 'Tell us who the logo is for.', field: 'audience' };
  brief.submission = { ...fields, submittedAt: new Date().toISOString() };
  await s.setJSON(PREFIX + brief.id, brief);
  return { submitted: true };
}
