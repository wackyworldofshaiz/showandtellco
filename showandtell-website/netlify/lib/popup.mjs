// Pop-up patch bar sign-ups, counted so popup.html can show how many spots are left.
// Each sign-up is saved as its own entry, signups/<event>/<submission id> = { spots, at },
// so two people signing up at once can't overwrite each other.
import { getStore } from '@netlify/blobs';

export function store() {
  return getStore({ name: 'popup', consistency: 'strong' });
}

export function eventKey(event) {
  return String(event || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'unknown';
}

export function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }
  });
}
