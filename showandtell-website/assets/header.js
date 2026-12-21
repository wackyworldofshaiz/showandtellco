// The site header on every page: a thin grey bar of audience links (TOP_LINKS), then the
// currency switch, logo and search on one row, the menu underneath, and the scrolling announcements last.
// Edit ANNOUNCEMENTS or NAV to change them everywhere. Each page has
// <div id="site-header" data-page="..."></div> followed by this script;
// data-page matches an item's page so it shows as the current one.
// Bestsellers, Collectibles, the Holiday Gift Guide and All products are off the menu for now; their pages still work if linked.

// Prices go in as <span data-price="..."></span> and assets/prices.js fills them in NGN or EUR.
var ANNOUNCEMENTS = [
  'New: Story Kits. Only 10 made',
  'Totes made online, ready in 3 days',
  'Patch bar in Abuja and Barcelona',
  'Prints <span data-price="print"></span> · patches <span data-price="patch"></span> · pins <span data-price="pin"></span>'
];

// ---------- Your WhatsApp number ----------
// The only place it's set. Every page loads this file first, so the help line beside the search icon,
// every "Order on WhatsApp" button and the footer link all use it.
// HELP_PHONE is how it reads on the page; WHATSAPP_NUMBER is the same number, digits only
// (international format, for example 2348012345678), for the chat links.
var HELP_PHONE = '+234 705 777 6753';
var WHATSAPP_NUMBER = '2347057776753';
var HELP_WHATSAPP = WHATSAPP_NUMBER; // older name, kept so nothing breaks

// ---------- Ordering on or off ----------
// While SHOP_OPEN is false, every order button (cards, designs, totes, Story Kits, puzzles)
// shows SOON_LABEL, greyed out. Set it to true to turn ordering back on.
var SHOP_OPEN = false;
var SOON_LABEL = 'Available soon';
// Products that are open for ordering already, while SHOP_OPEN is still false.
// Junior cards stay Available soon (see cards.html).
var OPEN_NOW = { weddings: true, cards: true, sketchbooks: true, notebooks: true, earrings: true, pins: true, giftWrap: true, stickers: true, patches: true, storyKits: true, totes: true };
function isOpen(kind) { return SHOP_OPEN || !!OPEN_NOW[kind]; }

// ---------- Smaller images for grids and thumbnails ----------
// imgAt('images/cards/card-07.jpg', 600) gives a copy of the image 600 px wide, made by Netlify's
// image service the first time it's asked for and then kept. Netlify also picks the lightest format
// each browser can show (WebP or AVIF). The original file is untouched, and product pages still use it.
// On a computer preview (localhost) the service isn't there, so the original is used instead.
var IMG_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === 'file:';
function imgAt(src, width) {
  if (!src || IMG_LOCAL || /^(https?:|data:|\/\/)/.test(src)) return src;
  return '/.netlify/images?url=' + encodeURIComponent('/' + src.replace(/^\//, '')) + '&w=' + width;
}

// The thin grey bar above everything: one link for each audience. short is the label on phones.
var TOP_LINKS = [
  { page: 'weddings', label: 'Show and Tell for Weddings', short: 'For Weddings', href: 'weddings.html' },
  { page: 'corporate-gifting', label: 'Show and Tell for Business', short: 'For Business', href: 'corporate-gifting.html' },
  { page: 'junior', label: 'Show and Tell for Kids', short: 'For Kids', href: 'junior.html' }
];

// Each item: page (matches data-page), label, href, optional children (the drop-down),
// optional pages (more data-page values that count as this item), optional sale: true (shown in red).
// The Holiday Gift Guide is off the menu for now; holiday-gift-guide.html still works if linked.
// All products is off the bar too: the search icon opens it.
var NAV = [
  { page: 'sales', label: 'Sales', href: 'sales.html', sale: true },
  { page: 'cards', label: 'Cards & Invitations', href: 'cards.html', children: [
    { label: 'Physical cards', href: 'cards.html' },
    { label: 'Digital cards', href: 'send-a-card.html' },
    { label: 'Digital invitations', href: 'digital-invitations.html' }
  ] },
  { page: 'stationery', label: 'Stationery & Stickers', href: 'stationery.html', children: [
    { label: 'Stickers', href: 'stickers.html' },
    { label: 'Sketchbooks', href: 'sketchbooks.html' },
    { label: 'Notebooks', href: 'notebooks.html' }
  ] },
  { page: 'totes', pages: ['story-kits'], label: 'Totes & Story Kits', href: 'build-your-tote.html', children: [
    { label: 'Build your tote', href: 'build-your-tote.html' },
    { label: 'Story Kits', href: 'story-kit.html' }
  ] },
  { page: 'designs', label: 'Prints, Patches & Pins', href: 'patches.html', children: [
    // ?type= opens the designs page already filtered to that type.
    { label: 'Prints', href: 'patches.html?type=print' },
    { label: 'Patches', href: 'patches.html?type=patch' },
    { label: 'Pins', href: 'pins.html' },
    { label: 'Earrings', href: 'earrings.html' }
  ] },
  { page: 'games', pages: ['play'], label: 'Games & Puzzles', href: 'games.html', children: [
    { label: 'Puzzles', href: 'puzzle.html' },
    { label: 'All games', href: 'games.html' },
    { label: 'Play', href: 'play.html' }   // prototype of the play membership: puzzles and Stop! online
  ] },
  { page: 'junior', label: 'ST Junior', href: 'junior.html' },
  { page: 'gifting', pages: ['corporate-gifting', 'popup'], label: 'Gifting & Pop-ups', href: 'corporate-gifting.html', children: [
    { label: 'Gift wrapping', href: 'gift-wrapping.html' },
    { label: 'Corporate gifting', href: 'corporate-gifting.html' },
    { label: 'Pop-up spots', href: 'popup.html' }
  ] },
  { page: 'design-services', pages: ['special-orders'], label: 'Design Services', href: 'design-services.html', children: [
    { label: 'Custom design', href: 'design-services.html' },
    { label: 'Custom cards & invitations', href: 'special-orders.html' }
  ] }
  // About us and FAQ are in the footer.
];

(function () {
  var host = document.getElementById('site-header');
  if (!host) return;
  var current = host.getAttribute('data-page');

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function regionSwitch(cls) {
    return '<div role="group" aria-label="Prices in" class="region-switch ' + cls + '">'
      + '<button type="button" data-set-region="ng" aria-pressed="false">NG (₦)</button><span aria-hidden="true">/</span>'
      + '<button type="button" data-set-region="eu" aria-pressed="false">EU (€)</button></div>';
  }
  var icon = function (paths, size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  };
  var portalIcon = icon('<path d="M6 21V9a6 6 0 0 1 12 0v12"/><path d="M3.5 21h17"/><circle cx="14.6" cy="14.2" r="0.7" fill="currentColor"/>', 21);
  var chevron = icon('<path d="M6 9l6 6 6-6"/>', 14);

  // The messages appear twice so the scroll can loop without a gap; the copy is hidden from screen readers.
  var msgs = ANNOUNCEMENTS.map(function (m) { return '<span>' + m + '</span><span aria-hidden="true">✦</span>'; }).join('');
  var announce = '<div class="announce"><div class="announce-track">'
    + '<div class="announce-set">' + msgs + '</div><div class="announce-set" aria-hidden="true">' + msgs + '</div>'
    + '</div></div>';

  var items = NAV.map(function (n, i) {
    var on = n.page === current || (n.pages || []).indexOf(current) >= 0;
    var cur = on ? ' aria-current="page"' : '';
    var link = '<a href="' + esc(n.href) + '"' + cur + '>' + esc(n.label) + '</a>';
    var liCls = n.sale ? ' class="nav-sale"' : '';
    if (!n.children) return '<li' + liCls + '>' + link + '</li>';
    var panelId = 'nav-drop-' + i;
    return '<li class="nav-drop' + (n.sale ? ' nav-sale' : '') + '">' + link
      + '<button type="button" class="drop-btn" aria-expanded="false" aria-controls="' + panelId + '" aria-label="' + esc(n.label) + ' sections">' + chevron + '</button>'
      + '<ul class="drop-panel" id="' + panelId + '">'
      + n.children.map(function (c) { return '<li><a href="' + esc(c.href) + '">' + esc(c.label) + '</a></li>'; }).join('')
      + '</ul></li>';
  }).join('');

  var topbar = '<nav class="top-links" aria-label="Show and Tell for"><ul>'
    + TOP_LINKS.map(function (t) {
      return '<li><a href="' + esc(t.href) + '"' + (t.page === current ? ' aria-current="page"' : '') + '>' + '<span class="top-long">' + esc(t.label) + '</span><span class="top-short">' + esc(t.short) + '</span>' + '</a></li>';
    }).join('') + '</ul></nav>';

  host.className = 'site-bar';
  // Order: the grey audience bar, the logo row and menu, then the scrolling announcements.
  host.innerHTML = topbar
    + '<div class="site-nav"><div class="nav-top">'
    + '<div class="nav-left">'
    + '<button type="button" class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="site-links">'
    + icon('<path class="menu-bars" d="M4 7h16M4 12h16M4 17h16"/><path class="menu-x" d="M6 6l12 12M18 6L6 18"/>', 22) + '</button>'
    + regionSwitch('region-desktop')
    + '</div>'
    + '<a class="nav-logo" href="index.html" aria-label="Show and Tell Co home">'
    // The wide logo on computers, the stacked one on tablets and phones (see .nav-logo in assets/site.css).
    + '<picture><source media="(max-width: 1099px)" srcset="images/brand/logo-stacked-violet.png" width="173" height="136">'
    + '<img src="images/brand/logo-horizontal-violet.png" alt="Show and Tell Co" width="299" height="42"></picture></a>'
    + '<div class="nav-right">'
    + '<a class="nav-help" href="https://wa.me/' + esc(HELP_WHATSAPP) + '" target="_blank" rel="noopener" aria-label="Do you need help? Message us on WhatsApp at ' + esc(HELP_PHONE) + '">' + icon('<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.4-2.6 3.9"/><circle cx="12" cy="17.3" r="0.6" fill="currentColor"/>', 22)
    + '<span class="nav-help-text" aria-hidden="true"><span class="nav-help-q">Do you need help?</span><span class="nav-help-num">' + esc(HELP_PHONE) + '</span></span></a>'
    + '<a class="nav-icon" href="all-products.html#search" aria-label="Search products">' + icon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', 21) + '</a>'
    // The cart (assets/cart.js): a bag with the number of things in it
    + '<button type="button" class="nav-icon nav-cart" data-cart-open aria-label="Cart">' + icon('<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>', 22) + '<span class="nav-cart-count" data-cart-count hidden>0</span></button>'
    // The staff portal (portal.html): an arched doorway. Staff sign in there with the code.
    // On smaller screens it moves into the hamburger menu instead (.nav-portal-menu below).
    + '<a class="nav-icon nav-portal" href="portal.html" aria-label="Staff portal" title="Staff portal">' + portalIcon + '</a></div>'
    + '</div>'
    + '<nav id="site-links" class="site-links" aria-label="Main"><ul>' + items + '</ul>' + regionSwitch('region-mobile')
    + '<a class="nav-portal-menu" href="portal.html">' + portalIcon + '<span>Staff portal</span></a></nav></div>'
    + announce;

  // The cart and the checkout, on every page. Pages that list checkout.js themselves still work: it only runs once.
  ['assets/checkout.js', 'assets/cart.js'].forEach(function (src) {
    var sc = document.createElement('script');
    sc.src = src; sc.async = false;
    document.head.appendChild(sc);
  });
})();
