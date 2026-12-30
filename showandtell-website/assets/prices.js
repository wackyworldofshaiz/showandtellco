// ---------- Your prices ----------
// The easy way to change most prices is the staff portal: Inventory, open a group, Change prices. Prices set there
// are used instead of the ones below.
// One list per region. Put numbers in place of null (for example 25 or 24.50).
// null shows "Price coming soon" on the site, and totals show "Coming soon" until every price in them is set.
var PRICES = {
  ng: {
    card: 3500,           // each card
    cardBulk: null,       // price per card at 5 or 10, e.g. { 5: 3250, 10: 3100 }. null = every card is the normal card price. 10 cards is the most per order
    kraftEnvelope: 500,   // added to each card when someone picks a kraft envelope instead of the free white one
    giftWrap: 1000,       // gift wrapping service, per gift (gift-wrapping.html)
    giftWrapPaper: 500,   // added for wrapping paper (Christmas or Show and Tell), per gift
    giftWrapRibbon: 100,  // added for a ribbon, per gift
    giftWrapBag: 2500,    // added for a custom paper bag, per gift
    cardA4Extra: null,    // added to each A4 card (A5 is the normal card price). null shows "Price coming soon" until you set it
    jeanBag: 40000,       // Jean bag, large (build-your-tote.html)
    whiteCanvasBag: 9500, // White canvas bag, small
    blackCanvasBag: 12000, // Black canvas bag, small
    whiteBlueBag: 8000,   // White and blue canvas bag, small
    jeanHoboBag: 40000,   // Jean hobo bag
    blackXlTote: 30000,   // Black tote, XL
    logoTote: 12000,      // Show and Tell tote (black or blue), no zip
    logoToteZip: 15000,   // Show and Tell tote (black or blue), with zip
    print: 500,
    patch: 3500,
    pin: 3500,            // one enamel pin (pin.html), also a pin added to a tote
    storyKit: 20000,      // Story Kit: printed tee + iron-on pieces. Christmas price (normally 30000, see SALE below)
    puzzle: 25000,        // Puzzle set: two 120-piece puzzles in a book box
    stickerPack: 9500,    // Sticker pack: 10 die-cut stickers + a free logo sticker. Christmas price (normally 12000, see SALE below)
    sticker: 1000,        // one single sticker, any design (stickers.html, Single stickers)
    digitalInvitation: null, // Digital invitation, made for you. null shows "Price coming soon" until you set it
    sketchbook: 8500,     // each sketchbook (sketchbook.html)
    notebook: 4500,       // each slim notebook (notebook.html)
    earrings: 3000,       // a set of 3 pairs of earrings (earrings.html)
    // Junior patch bar (junior.html). Per child unless it says otherwise. null shows "Ask for a price".
    patchBarParty: 15000,     // The party: 8 to 12 children, 1 hour, tote or tee + 3 patches each
    patchBarClass: 10000,     // The class: up to 30 children, 2 hours
    patchBarMinChildren: 8,   // smallest group we book (a number of children, not a price)
    patchBarExtraPatch: 2500, // one more patch for a child, on the day
    patchBarFavour: 5000,     // sticker favour bag: 10 stickers, per guest
    patchBarDeposit: 50000,   // deposit that holds a date
    digitalCard: 1500,    // Digital card (send-a-card.html), paid online with Flutterwave. null = can't be paid for yet
    // Wedding designs (wedding-design.html), one price per category, paid online. We design it and email it.
    // null shows "Price coming soon" and the design can't be paid for yet.
    weddingSaveTheDate: null,
    weddingInvitationSuite: null,
    weddingDayOf: null,       // Ceremony and reception essentials
    weddingSign: null,
    weddingParty: null,       // Parties and showers
    weddingThankYou: null,
    weddingKeepsake: null,
    // Studio (studio.html): the price of ONE, by how many they order. For example { 25: 900, 50: 800, 100: 700, 250: 600 }.
    // Customers can type any amount: 60 gets the price for 50, and fewer than 25 gets the price for 25.
    // null shows "Price coming soon" until you set it.
    studio: {
      'invitations': { 25: null, 50: null, 100: null, 250: null },
      'save-the-dates': { 25: null, 50: null, 100: null, 250: null },
      'thank-you': { 25: null, 50: null, 100: null, 250: null },
      'table': { 25: null, 50: null, 100: null, 250: null },
      'business-cards': { 25: null, 50: null, 100: null, 250: null },
      'signs': { 25: null, 50: null, 100: null, 250: null },
      'stickers': { 25: null, 50: null, 100: null, 250: null },
      'guest-experience': { 25: null, 50: null, 100: null, 250: null },
      'notepads': { 1: null }, 'notebooks': { 1: null }, 'sticky-notes': { 1: null }, 'journals': { 1: null },
      'note-cards': { 25: null, 50: null, 100: null, 250: null }, 'bookmarks': { 25: null, 50: null, 100: null, 250: null }
    },
    studioEdges: { rounded: null, wavy: null } // added to each one for a rounded or wavy edge. 0 shows "Included". Straight is always included
  },
  eu: {
    card: 6,
    cardBulk: { 5: 5.5, 10: 5.25 },
    kraftEnvelope: null,
    giftWrap: null,
    giftWrapPaper: null,
    giftWrapRibbon: null,
    giftWrapBag: null,
    cardA4Extra: null,
    jeanBag: null,
    whiteCanvasBag: null,
    blackCanvasBag: null,
    whiteBlueBag: null,
    jeanHoboBag: null,
    blackXlTote: null,
    logoTote: null,
    logoToteZip: null,
    print: 1,
    patch: 9,
    pin: 7,
    storyKit: 35,
    puzzle: 35,
    stickerPack: 5,
    sticker: null,
    digitalInvitation: null,
    sketchbook: 5,
    notebook: null,
    earrings: null,
    patchBarParty: null,
    patchBarClass: null,
    patchBarMinChildren: null,
    patchBarExtraPatch: null,
    patchBarFavour: null,
    patchBarDeposit: null,
    digitalCard: 2,
    weddingSaveTheDate: null,
    weddingInvitationSuite: null,
    weddingDayOf: null,
    weddingSign: null,
    weddingParty: null,
    weddingThankYou: null,
    weddingKeepsake: null,
    // Studio (studio.html): the price of ONE, by how many they order. For example { 25: 900, 50: 800, 100: 700, 250: 600 }.
    // Customers can type any amount: 60 gets the price for 50, and fewer than 25 gets the price for 25.
    // null shows "Price coming soon" until you set it.
    studio: {
      'invitations': { 25: null, 50: null, 100: null, 250: null },
      'save-the-dates': { 25: null, 50: null, 100: null, 250: null },
      'thank-you': { 25: null, 50: null, 100: null, 250: null },
      'table': { 25: null, 50: null, 100: null, 250: null },
      'business-cards': { 25: null, 50: null, 100: null, 250: null },
      'signs': { 25: null, 50: null, 100: null, 250: null },
      'stickers': { 25: null, 50: null, 100: null, 250: null },
      'guest-experience': { 25: null, 50: null, 100: null, 250: null },
      'notepads': { 1: null }, 'notebooks': { 1: null }, 'sticky-notes': { 1: null }, 'journals': { 1: null },
      'note-cards': { 25: null, 50: null, 100: null, 250: null }, 'bookmarks': { 25: null, 50: null, 100: null, 250: null }
    },
    studioEdges: { rounded: null, wavy: null } // added to each one for a rounded or wavy edge. 0 shows "Included". Straight is always included
  }
};
// ---------- End of prices ----------

// Prices changed in the staff portal, on top of the list above. They come from /api/shop.js, which pages load
// just before this file. The checkout does the same in netlify/lib/shop.mjs, so keep the two alike.
function applyShopPrices(prices, over) {
  Object.keys(prices).forEach(function (r) {
    var p = prices[r], o = (over && over[r]) || {}, bulk = {};
    Object.keys(o).forEach(function (k) {
      var at = k.split('.');
      if (!at[1]) { p[k] = o[k]; return; }
      p[at[0]] = Object.assign({}, p[at[0]]); p[at[0]][at[1]] = o[k];
    });
    // Buying more never costs more: a lower price for 5 or 10 cards only counts while it is lower.
    Object.keys(p.cardBulk || {}).forEach(function (q) { var v = p.cardBulk[q]; if (v != null && p.card != null && v < p.card) bulk[q] = v; });
    p.cardBulk = Object.keys(bulk).length ? bulk : null;
  });
  return prices;
}
if (window.SHOP) applyShopPrices(PRICES, window.SHOP.prices);

// ---------- Sale ----------
// The old price of anything on sale. The site shows it crossed out next to the price above, with the label.
// To end the sale: put the normal prices back in the list above, then empty these lists ({}).
var SALE = {
  label: 'Christmas price',
  was: {
    ng: { storyKit: 30000, stickerPack: 12000 },
    eu: {}
  }
};
// ---------- End of sale ----------

// Which region's prices a visitor sees. The first visit guesses from the time zone
// (Europe/... = euros, anything else = naira), the switch in the header changes it,
// and the browser remembers the choice. A link ending in ?region=eu or ?region=ng sets it too.
var REGIONS = {
  ng: { name: 'Nigeria', currency: 'naira', code: 'NGN', symbol: '₦' },
  eu: { name: 'Europe', currency: 'euros', code: 'EUR', symbol: '€' }
};
var REGION_ORDER = ['ng', 'eu'];

var currentRegion = (function () {
  var r = null;
  try { r = new URLSearchParams(location.search).get('region'); } catch (e) {}
  if (REGIONS[r]) { try { localStorage.setItem('stc-region', r); } catch (e) {} return r; }
  try { r = localStorage.getItem('stc-region'); } catch (e) {}
  if (REGIONS[r]) return r;
  try { r = /^Europe\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'eu' : 'ng'; } catch (e) { r = 'ng'; }
  return r;
})();

function region() { return currentRegion; }
// A price from the list above for the current region, or null if it isn't set.
function priceFor(key) {
  var v = PRICES[currentRegion][key];
  return v == null ? null : v;
}
// The crossed-out old price of something on sale, or null if it isn't on sale.
function wasFor(key) {
  var w = SALE.was[currentRegion] || {}, v = w[key], now = priceFor(key);
  return v != null && now != null && v > now ? v : null;
}
function escHtml(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
// A price as HTML, with the old price crossed out when it's on sale. label: true adds "Christmas price".
function priceHtml(key, label) {
  var now = priceFor(key), was = wasFor(key);
  if (was == null) return escHtml(money(now));
  return '<s class="was-price">' + escHtml(money(was)) + '</s> <span class="sale-price">' + escHtml(money(now)) + '</span>'
    + (label ? ' <span class="sale-tag">' + escHtml(SALE.label) + '</span>' : '');
}
// The price in a product tile (it from catalogItem), as HTML.
function tilePrice(it) {
  if (it.price == null) return 'Price coming soon';
  var txt = (it.from ? 'from ' : '') + money(it.price);
  return it.priceKey && wasFor(it.priceKey) != null
    ? '<s class="was-price">' + escHtml(money(wasFor(it.priceKey))) + '</s> <span class="sale-price">' + escHtml(txt) + '</span>'
    : escHtml(txt);
}
function money(n) {
  if (n == null) return 'Price coming soon';
  return REGIONS[currentRegion].symbol + Number(n).toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}
// Added to WhatsApp orders so you can tell which prices the customer saw.
function regionNote() {
  return currentRegion === 'ng' ? '' : ' (Prices in ' + REGIONS[currentRegion].currency + ', ordering from ' + REGIONS[currentRegion].name + '.)';
}
(function () {
  // Static pages mark prices with data-price="<key>" and fill them in here.
  function fillStatic() {
    var els = document.querySelectorAll('[data-price]');
    for (var i = 0; i < els.length; i++) els[i].innerHTML = priceHtml(els[i].getAttribute('data-price'), els[i].hasAttribute('data-sale-label'));
    var btns = document.querySelectorAll('[data-set-region]');
    for (var j = 0; j < btns.length; j++) btns[j].setAttribute('aria-pressed', btns[j].getAttribute('data-set-region') === currentRegion ? 'true' : 'false');
  }
  function setRegion(r) {
    if (!REGIONS[r] || r === currentRegion) return;
    currentRegion = r;
    try { localStorage.setItem('stc-region', r); } catch (e) {}
    fillStatic();
    window.dispatchEvent(new Event('regionchange')); // the interactive pages redraw on this
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-set-region]');
    if (btn) setRegion(btn.getAttribute('data-set-region'));
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fillStatic);
  else fillStatic();
})();
