// Cost prices (what each product costs Show and Tell Co), for the profit cards in the portal's Orders.
// The numbers are kept in Netlify Blobs (store "orders", key "costs"), not in this file, because the code
// is public. Staff fill them in on the portal: Orders › Cost prices. Only the names of the products are here.
export const COST_ITEMS = [
  { key: 'sketchbook', label: 'Sketchbook' },
  { key: 'notebook', label: 'Slim notebook' },
  { key: 'stickerPack', label: 'Sticker pack' },
  { key: 'sticker', label: 'Sticker, single' },
  { key: 'print', label: 'Print' },
  { key: 'patch', label: 'Patch' },
  { key: 'pin', label: 'Enamel pin' },
  { key: 'earrings', label: 'Earrings, set of 3' },
  { key: 'jeanBag', label: 'Jean bag' },
  { key: 'whiteCanvasBag', label: 'White canvas bag' },
  { key: 'blackCanvasBag', label: 'Black canvas bag' },
  { key: 'whiteBlueBag', label: 'White and blue canvas bag' },
  { key: 'jeanHoboBag', label: 'Jean hobo bag' },
  { key: 'blackXlTote', label: 'Black XL tote' },
  { key: 'logoTote', label: 'Show and Tell tote, no zip' },
  { key: 'logoToteZip', label: 'Show and Tell tote, with zip' },
  { key: 'storyKit', label: 'Story Kit' },
  { key: 'puzzle', label: 'Puzzle set' },
  { key: 'card', label: 'Printed card' },
  { key: 'kraftEnvelope', label: 'Kraft envelope (extra)' },
  { key: 'giftWrap', label: 'Gift wrapping, per gift' },
  { key: 'digitalCard', label: 'Digital card' }
];

export async function getCosts(s) {
  const c = (await s.get('costs', { type: 'json' })) || {};
  return c.values || {};
}
export async function saveCosts(s, input) {
  const values = {};
  for (const { key } of COST_ITEMS) {
    const v = input && input[key];
    if (v === '' || v == null) continue;
    const n = Math.round(Number(String(v).replace(/,/g, '')) * 100) / 100;
    if (!(n >= 0) || n > 100000000) return { error: 'Please check the cost of ' + COST_ITEMS.find((x) => x.key === key).label + '.' };
    values[key] = n;
  }
  await s.setJSON('costs', { values, updatedAt: new Date().toISOString() });
  return { values };
}

// Products added in the portal carry their own cost. This puts those beside the list above, by id for online
// orders and by name for ones added by hand.
export function withAddedCosts(costs, shop, labelOf) {
  const out = { ...costs };
  for (const p of shop.added) if (p.cost != null) { out['added-' + p.id] = p.cost; out['name:' + labelOf(p).toLowerCase()] = p.cost; }
  return out;
}

// What an order cost to make. blanks: BLANKS from catalog.js (the tote styles).
// Returns { cost, missing: [product names with no cost price yet] }.
export function orderCost(o, costs, blanks) {
  let cost = 0;
  const missing = [];
  const add = (key, qty, name) => {
    const c = costs[key];
    if (typeof c === 'number') cost += c * (qty || 1);
    else missing.push(name);
  };
  for (const i of o.items || []) {
    const qty = i.qty || 1;
    if (o.manual) {
      if (typeof i.unitCost === 'number') { cost += i.unitCost * qty; continue; } // cost typed in on the order
      const own = 'name:' + String(i.title || '').toLowerCase();
      add(typeof costs[own] === 'number' ? own : guessKey(i.title, blanks), qty, i.title);
      continue;
    }
    switch (i.type) {
      case 'notebook': add('notebook', qty, 'Slim notebook'); break;
      case 'pins': add('pin', qty, 'Enamel pin'); break;
      case 'earrings': add('earrings', qty, 'Earrings'); break;
      case 'stickers': add('stickerPack', qty, 'Sticker pack'); break;
      case 'sticker': add('sticker', qty, 'Sticker, single'); break;
      case 'patch': add('patch', qty, 'Patch'); break;
      case 'print': add('print', qty, 'Print'); break;
      case 'storykit': add('storyKit', qty, 'Story Kit'); break;
      case 'sketchbook': add('sketchbook', qty, 'Sketchbook'); break;
      case 'giftwrap': add('giftWrap', qty, 'Gift wrapping'); break;
      case 'added': add('added-' + i.id, qty, i.title); break;
      case 'wedding': break; // a wedding design, sent by email: no materials to cost
      case 'tote': {
        const b = (blanks || []).find((x) => x.id === i.id);
        add(b ? (i.zip && b.zipPriceKey ? b.zipPriceKey : b.priceKey) : null, 1, i.title);
        for (const d of i.designs || []) add(d.type, 1, d.type === 'pin' ? 'Enamel pin' : d.type === 'patch' ? 'Patch' : 'Print');
        break;
      }
      case 'card': add('card', qty, 'Printed card'); if (i.envelope === 'kraft') add('kraftEnvelope', qty, 'Kraft envelope'); break;
      default: missing.push(i.title || 'Unknown item');
    }
  }
  return { cost, missing };
}

// For orders added by hand: works out the product from its name, e.g. "Tote: Jean bag" or "Sticker pack: Lagos Life".
export function guessKey(title, blanks) {
  const t = String(title || '').toLowerCase();
  const zip = /\bzip\b/.test(t) && !/no zip|without zip|no-zip/.test(t);
  const bags = (blanks || []).slice().sort((a, b) => b.name.length - a.name.length);
  for (const b of bags) {
    if (t.includes(b.name.toLowerCase())) return zip && b.zipPriceKey ? b.zipPriceKey : b.priceKey;
  }
  // Shorter ways of writing the bag names, e.g. "white and blue tote" or "tote show and tell large".
  if (/white (and|&) blue/.test(t)) return 'whiteBlueBag';
  if (/hobo/.test(t)) return 'jeanHoboBag';
  if (/\bjean|denim/.test(t) && /bag|tote/.test(t)) return 'jeanBag';
  if (/show ?and ?tell|show ?& ?tell|logo/.test(t) && /bag|tote/.test(t)) return zip ? 'logoToteZip' : 'logoTote';
  if (/\b(xl|extra[ -]?large)\b/.test(t) && /bag|tote/.test(t)) return 'blackXlTote';
  if (/white canvas|white (bag|tote)/.test(t)) return 'whiteCanvasBag';
  if (/black canvas|black (bag|tote)/.test(t)) return 'blackCanvasBag';
  if (/digital card|e-?card/.test(t)) return 'digitalCard';
  if (/sticker pack|stickers pack/.test(t)) return 'stickerPack';
  if (/sticker/.test(t)) return 'sticker';
  if (/sketch ?book/.test(t)) return 'sketchbook';
  if (/notebook/.test(t)) return 'notebook';
  if (/earring/.test(t)) return 'earrings';
  if (/\bpins?\b/.test(t)) return 'pin';
  if (/\bpatch(es)?\b/.test(t)) return 'patch';
  if (/\bprints?\b/.test(t)) return 'print';
  if (/story ?kit/.test(t)) return 'storyKit';
  if (/puzzle/.test(t)) return 'puzzle';
  if (/gift ?wrap/.test(t)) return 'giftWrap';
  if (/\bcards?\b/.test(t) && !/digital/.test(t)) return 'card';
  return null;
}
