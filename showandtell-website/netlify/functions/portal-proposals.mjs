// The staff portal's Proposals tool. Every request needs the staff code (header x-portal-code).
// GET  /api/portal/proposals — every proposal, and the wording new ones start with
// POST /api/portal/proposals { action:'save', id?, title, name, company, email, phone, address, currency, date, until, intro, work:[{what,detail}], items:[{what,qty,price}], discount, steps:[{when,what}], about, terms, accept, from, cover }
// POST { action:'email', id, message, pdf } — pdf: the proposal as base64 | { action:'status', id, status } | { action:'delete', id }
// POST { action:'wording', about, terms, accept } — the wording new proposals start with
// Every POST that works answers with the full list again, so the page is always up to date.
import { checkCode } from '../lib/portal.mjs';
import { store, json } from '../lib/orders.mjs';
import { listProposals, getWording, saveWording, saveProposal, emailProposal, setStatus, deleteProposal } from '../lib/proposals.mjs';

const ACTIONS = { save: saveProposal, email: emailProposal, status: setStatus, delete: deleteProposal, wording: saveWording };

export default async (req) => {
  const wrong = await checkCode(req);
  if (wrong) return wrong;
  const s = store(), view = async (extra) => json({ ok: true, proposals: await listProposals(s), wording: await getWording(s), ...extra });
  if (req.method === 'GET') return view();
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const body = (await req.json().catch(() => null)) || {};
  if (!Object.hasOwn(ACTIONS, body.action)) return json({ error: 'unknown-action' }, 400);
  const r = await ACTIONS[body.action](s, body);
  if (r.error) return json({ error: r.error, field: r.field }, 400);
  return view({ id: r.proposal ? r.proposal.id : null });
};

export const config = { path: '/api/portal/proposals' };
