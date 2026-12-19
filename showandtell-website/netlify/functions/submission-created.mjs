// Netlify runs this after every form submission it accepts (spam is filtered out first).
// For a pop-up patch bar sign-up (form "popup", list "spot"), it records how many spots were taken,
// so the spots-left count on popup.html goes down by itself. Waitlist sign-ups are not counted.
// The submission itself is still in Netlify's Forms tab as before.
import { store, eventKey } from '../lib/popup.mjs';

export default async (req) => {
  let body = {};
  try { body = await req.json(); } catch (e) { return new Response('ok'); }
  const p = body.payload || body;
  const data = p.data || {};
  const form = p.form_name || data['form-name'];
  if (form !== 'popup' || data.list !== 'spot') return new Response('ok');
  const spots = Math.min(4, Math.max(1, parseInt(data.spots, 10) || 1));
  const id = String(p.id || p.number || Date.now() + '-' + Math.random().toString(36).slice(2));
  await store().setJSON('signups/' + eventKey(data.event) + '/' + id, { spots, at: p.created_at || new Date().toISOString() });
  return new Response('ok');
};
