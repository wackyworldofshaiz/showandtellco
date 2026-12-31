// GET /api/shop/photo/<name>.jpg — the photo of a product added in the portal's Inventory (netlify/lib/shop.mjs).
// A changed photo gets a new name, so browsers can keep each one for good.
import { getPhoto } from '../lib/shop.mjs';

export default async (req) => {
  const id = new URL(req.url).pathname.split('/').pop().replace(/\.jpg$/, '');
  const photo = await getPhoto(id);
  if (!photo) return new Response('Not found', { status: 404 });
  return new Response(Buffer.from(photo, 'base64'), { headers: {
    'content-type': 'image/jpeg', 'x-content-type-options': 'nosniff',
    'cache-control': 'public, max-age=31536000, immutable', 'netlify-cdn-cache-control': 'public, max-age=31536000, immutable'
  } });
};

export const config = { path: '/api/shop/photo/:name' };
