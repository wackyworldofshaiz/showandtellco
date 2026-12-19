// GET /api/orders/stock — how many of each limited item (sketchbooks, Story Kit sizes) have been paid
// for online, so sketchbook.html and story-kit.html can show what's really left. See soldCounts in netlify/lib/orders.mjs.
import { store, soldCounts, json } from '../lib/orders.mjs';

export default async () => {
  try { return json({ sold: await soldCounts(store()) }); }
  catch (e) { console.log('Stock count failed: ' + e.message); return json({ sold: {} }); }
};

export const config = { path: '/api/orders/stock' };
