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
  'Live sticker &amp; patch bar in Abuja and Barcelona',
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
var OPEN_NOW = { weddings: true, cards: true, sketchbooks: true, notebooks: true, earrings: true, pins: true, giftWrap: true, stickers: true, patches: true, storyKits: true, totes: true, added: true };
function isOpen(kind) { return SHOP_OPEN || !!OPEN_NOW[kind]; }

// ---------- Smaller images for grids and thumbnails ----------
// imgAt('images/cards/card-07.jpg', 600) gives a copy of the image 600 px wide, made by Netlify's
// image service the first time it's asked for and then kept. Netlify also picks the lightest format
// each browser can show (WebP or AVIF). The original file is untouched, and product pages still use it.
// On a computer preview (localhost) the service isn't there, so the original is used instead.
var IMG_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || location.protocol === 'file:';
function imgAt(src, width) {
  if (!src || IMG_LOCAL || /^(https?:|data:|\/\/|\/api\/)/.test(src)) return src;
  return '/.netlify/images?url=' + encodeURIComponent('/' + src.replace(/^\//, '')) + '&w=' + width;
}

// The two sides of the site, as two tabs at the very top of every page.
// Shop: things we've made. Studio: templates people make their own, and we print them.
// STUDIO_PAGES lists the data-page values that belong to Studio; every other page is Shop.
var SIDES = [
  { side: 'shop', label: 'Shop', note: 'Things we\'ve made', href: 'index.html' },
  { side: 'studio', label: 'Studio', note: 'Make it yours, we print it', href: 'studio.html' }
];
var STUDIO_PAGES = ['studio', 'weddings', 'corporate-gifting', 'junior', 'design-services', 'special-orders'];

// Beside the tabs on computers: one link for each audience.
var TOP_LINKS = [
  { page: 'weddings', label: 'For Weddings', href: 'weddings.html' },
  { page: 'corporate-gifting', label: 'For Business', href: 'corporate-gifting.html' },
  { page: 'junior', label: 'For Kids', href: 'junior.html' }
];

// Each item: page (matches data-page), label, href, optional cols and pics (the wide panel),
// optional pages (more data-page values that count as this item), optional sale: true (shown in red).
// The Holiday Gift Guide is off the menu for now; holiday-gift-guide.html still works if linked.
// All products is off the bar too: the search icon opens it.
// cols: each column is a list of groups, and each group is a heading, its page ('' for no link) and its links.
// pics: one or two pictures on the right. Each is a photo (img; cut: true shows all of it on the bg colour),
// or words on a colour (script, word, bg, ink).
function cardsFor(cat) { return 'cards.html?cat=' + encodeURIComponent(cat); }
function designs(type, cat) { return 'patches.html?type=' + type + (cat ? '&cat=' + encodeURIComponent(cat) : ''); }
var NAV = [
  { page: 'sales', label: 'Sales', href: 'sales.html', sale: true },
  { page: 'events', label: 'Live Patch & Sticker Bar', href: 'events.html' },

  { page: 'cards', label: 'Cards & Invitations', href: 'cards.html', cols: [
    [['Physical cards', 'cards.html', [['Birthday', cardsFor('Birthday')], ['Love', cardsFor('Love')], ['Friendship', cardsFor('Friendship')], ['Anniversary', cardsFor('Anniversary')], ['Christmas', cardsFor('Christmas')]]]],
    [['More occasions', '', [['Wedding', cardsFor('Wedding')], ['New baby', cardsFor('Baby')], ['Graduation', cardsFor('Graduation')], ['Thank you & congrats', cardsFor('Thank you & congrats')], ['See all cards', 'cards.html']]]],
    [['Send it online', '', [['Digital cards', 'send-a-card.html'], ['Digital invitations', 'digital-invitations.html']]],
     ['Finishing touch', '', [['Gift wrapping', 'gift-wrapping.html']]]]
  ], pics: [{ href: 'cards.html', img: 'images/home/card-25.jpg', cut: true, bg: '#FF8FCF', title: 'Pun cards', text: 'Terrible jokes, lovely paper.' }] },

  { page: 'stationery', label: 'Stationery & Stickers', href: 'stationery.html', cols: [
    [['Stickers', 'stickers.html', [['Sticker packs', 'stickers.html#packs'], ['Single stickers', 'stickers.html#singles']]],
     ['Notebooks', 'notebooks.html', [['Line-ruled notebooks', 'notebooks.html']]]],
    [['Sketchbooks', 'sketchbooks.html', [['I Had to Put It Somewhere', 'sketchbook.html?book=put-it-somewhere'], ['The Tiny Artist', 'sketchbook.html?book=tiny-artist'], ['Stuff I Will Forget', 'sketchbook.html?book=stuff-i-will-forget']]]]
  ], pics: [
    { href: 'stickers.html', img: 'images/stickers/card-lagos-life.webp', cut: true, bg: '#E4EE3F', title: 'Sticker packs', text: '10 stickers in every pack.' },
    { href: 'sketchbooks.html', img: 'images/sketchbooks/tiny-artist-front.jpg', title: 'Sketchbooks', text: 'For doodles, plans and big ideas.' }] },

  { page: 'art-prints', label: 'Art Prints', href: 'art-prints.html' },   // coming soon for now. For walls; the iron-on prints are under Prints, Patches & Pins

  { page: 'totes', pages: ['story-kits'], label: 'Totes & Story Kits', href: 'build-your-tote.html', cols: [
    [['Build your tote', 'build-your-tote.html', [['White canvas bag', 'build-your-tote.html?style=white-canvas'], ['Black canvas bag', 'build-your-tote.html?style=black-canvas'], ['White and blue canvas bag', 'build-your-tote.html?style=white-blue'], ['Jean bag', 'build-your-tote.html?style=jean'], ['Jean hobo bag', 'build-your-tote.html?style=jean-hobo'], ['Black XL tote', 'build-your-tote.html?style=black-xl']]]],
    [['Show and Tell totes', '', [['Black', 'build-your-tote.html?style=logo-black'], ['Blue', 'build-your-tote.html?style=logo-blue']]],
     ['Story Kits', 'story-kit.html', [['Danfo Days', 'story-kit.html?kit=danfo-days']]]]
  ], pics: [
    { href: 'build-your-tote.html', img: 'images/home/hero-tote-patches.webp', title: 'Build your tote', text: 'Pick a bag, then add your designs.' },
    { href: 'story-kit.html', img: 'images/home/danfo-days-model.webp', title: 'Danfo Days', text: 'A tee and iron-on pieces to tell a story.' }] },

  { page: 'designs', label: 'Prints, Patches & Pins', href: 'patches.html', cols: [
    [['Prints', designs('print'), [['Places', designs('print', 'Places')], ['Sayings', designs('print', 'Sayings')], ['Rides', designs('print', 'Rides')], ['Culture', designs('print', 'Culture')], ['Snacks & drinks', designs('print', 'Snacks & drinks')]]]],
    [['Patches', designs('patch'), [['Places', designs('patch', 'Places')], ['Sayings', designs('patch', 'Sayings')], ['Rides', designs('patch', 'Rides')], ['Food', designs('patch', 'Food')], ['Snacks & drinks', designs('patch', 'Snacks & drinks')]]]],
    [['Pins & earrings', '', [['Pins', 'pins.html'], ['Earrings', 'earrings.html']]],
     ['See everything', '', [['All designs', 'patches.html']]]]
  ], pics: [{ href: 'patches.html?type=patch', img: 'images/home/patch-keke.webp', cut: true, bg: '#C9B6FF', title: 'Patches', text: 'For bags, jackets and jeans.' }] },

  { page: 'gift-items', label: 'Gift Items', href: 'gift-items.html' },   // coming soon for now

  { page: 'games', pages: ['play'], label: 'Games', href: 'games.html', cols: [
    [['Puzzles', 'games.html', [['Owambe Wahala', 'puzzle.html?puzzle=owambe-wahala'], ['Lagos Traffic Chronicles', 'puzzle.html?puzzle=lagos-traffic']]]],
    [['Play online', 'play.html', [['Puzzles', 'play.html#puzzles'], ['Stop!', 'play.html#stop']]]]   // prototype of the play membership
  ], pics: [
    { href: 'puzzle.html?puzzle=owambe-wahala', img: 'images/puzzles/owambe-wahala-box-standing.webp', bg: '#F1EFEE', title: 'Owambe Wahala', text: 'Two puzzles, one eventful party.' },
    { href: 'puzzle.html?puzzle=lagos-traffic', img: 'images/puzzles/lagos-traffic-box-standing.webp', bg: '#F1EFEE', title: 'Lagos Traffic Chronicles', text: 'Two puzzles, one long go-slow.' }] }
  // About us and FAQ are in the footer.
];

// The menu on Studio pages, by product. type matches studio.html?type=... so the open one shows as current.
// The links work the same way as in NAV above. kindOf('gift-label') lists the designs of that kind in
// assets/studio.js, and wed('category', 'type') opens the matching Studio designs, or the Wedding Shop's page (assets/wedding-catalog.js)
// when Studio has none.
function kindOf(id) { return 'studio.html?kind=' + id; }
// The wedding pieces Studio has designs for go straight to them; the rest open the Wedding Shop's own lists
var WED_KINDS = { invitation: 'wedding-invitation', rsvp: 'details-and-rsvp-card', details: 'details-and-rsvp-card', 'place-cards': 'place-card', 'menu-cards': 'menu-card', 'itinerary-cards': 'order-of-events-card', 'table-numbers': 'table-number',
  'welcome-signs': 'welcome-sign', 'seating-charts': 'seating-chart', 'bar-signs': 'bar-menu', engagement: 'engagement-party-invitation', 'bridal-shower': 'bridal-shower-invitation', 'monogram-prints': 'monogram-sign' };
// These whole categories have a page in Studio too (WEDDING_LISTS in assets/studio.js)
var WED_TYPES = ['save-the-dates', 'invitation-suites', 'ceremony-and-reception', 'parties-and-showers', 'wedding-signs', 'thank-you-cards'];
var WED_LINKS = { 'save-the-dates/one-photo': 'studio.html?type=save-the-dates&photo=With your photo', 'save-the-dates/no-photo': 'studio.html?type=save-the-dates&photo=No photo', 'invitation-suites/full-suite': 'studio.html?type=invitation-suites' };
function wed(cat, sub) { return WED_LINKS[cat + '/' + sub] ? WED_LINKS[cat + '/' + sub] : cat === 'thank-you-cards' && sub === 'no-photo' ? kindOf('wedding-thank-you-card') : WED_KINDS[sub] ? kindOf(WED_KINDS[sub]) : sub ? 'wedding-designs.html?c=' + cat + '&sub=' + sub : WED_TYPES.indexOf(cat) >= 0 ? 'studio.html?type=' + cat : 'wedding-category.html?c=' + cat; }
// types: more ?type= lists that count as this item. A \n in a label starts its second line on computers.
function ask(service) { return 'design-services.html?service=' + encodeURIComponent(service) + '#request'; }
var STUDIO_NAV = [
  { page: 'weddings', label: 'Shop by Occasion', href: 'studio.html#occasions', cols: [
    [['Holiday Shop', 'studio.html?for=holidays', [['Holiday party invitations', kindOf('holiday-party-invitation')], ['Christmas cards', kindOf('christmas-card')], ['Gift labels', kindOf('gift-label')]]],
     ['Birthday Shop', 'studio.html?for=birthdays', [['Birthday invitations', kindOf('birthday-invitation')], ['Children\'s party invitations', kindOf('children-s-party-invitation')], ['Drink labels', kindOf('drink-label')]]]],
    [['Baby Shop', 'studio.html?for=baby', [['Baby shower invitations', kindOf('baby-shower-invitation')], ['Birth announcements', kindOf('birth-announcement')]]],
     ['Graduation Shop', 'studio.html?for=graduation', [['Graduation invitations', kindOf('graduation-invitation')], ['Graduation posters', kindOf('graduation-poster')]]]],
    [['Wedding Shop', 'weddings.html', [['Save the dates', wed('save-the-dates')], ['Invitation suites', wed('invitation-suites')], ['Ceremony and reception', wed('ceremony-and-reception')], ['Wedding signs', wed('wedding-signs')], ['Parties and showers', wed('parties-and-showers')], ['Thank you cards', wed('thank-you-cards')], ['Keepsakes', wed('keepsakes')]]]]
  ], pics: [{ href: 'weddings.html', img: 'images/invitations/shop/luxe-wedding-tile.webp', title: 'Shop all wedding', text: 'Every piece for the day, in one matching look.' }] },

  { page: 'design-services', pages: ['special-orders'], label: 'Design Services', href: 'design-services.html' },

  // off: true keeps it out of the menu for now. Delete that to bring it back.
  // Gifts for anyone, mostly from the Shop side, with the business enquiry page alongside.
  { type: 'gifts', off: true, pages: ['corporate-gifting'], label: 'Gift Items', href: 'studio.html?type=gifts', cols: [
    [['Make it theirs', '', [['Build a tote', 'build-your-tote.html'], ['Story Kits', 'story-kit.html'], ['Couple portraits', wed('keepsakes', 'couple-portraits')], ['Monogram prints', wed('keepsakes', 'monogram-prints')]]],
     ['Finishing touch', '', [['Gift wrapping', 'gift-wrapping.html'], ['Gift labels', kindOf('gift-label')]]]],
    [['Ready to give', 'all-products.html', [['Puzzles', 'games.html'], ['Sketchbooks', 'sketchbooks.html'], ['Notebooks', 'notebooks.html'], ['Sticker packs', 'stickers.html'], ['Patches', designs('patch')], ['Pins', 'pins.html'], ['Earrings', 'earrings.html'], ['Pun cards', 'cards.html']]]],
    [['Business gifts', 'corporate-gifting.html', [['Gifts for clients and teams', 'corporate-gifting.html'], ['Ask for a quote', 'corporate-gifting.html#enquire']]]]
  ], pics: [{ href: 'build-your-tote.html', img: 'images/home/hero-tote-patches.webp', title: 'Build a tote', text: 'Pick a bag, then add their favourite things.' }] },

  { type: 'invitations', types: ['stationery', 'save-the-dates', 'guest-experience', 'table', 'invitation-suites', 'ceremony-and-reception', 'parties-and-showers', 'wedding-signs', 'thank-you-cards'], label: 'Invitations, Stationery\n& Wedding', href: 'studio.html?type=invitations', cols: [
    [['Party invitations', 'studio.html?type=invitations', [['Holiday party invitations', kindOf('holiday-party-invitation')], ['Birthday invitations', kindOf('birthday-invitation')], ['Children\'s party invitations', kindOf('children-s-party-invitation')], ['Baby shower invitations', kindOf('baby-shower-invitation')], ['Bridal shower invitations', kindOf('bridal-shower-invitation')], ['Graduation invitations', kindOf('graduation-invitation')]]],
     ['Stationery gifts', 'studio.html?type=stationery', [['Note cards', kindOf('note-card')], ['Notepads', kindOf('notepad')], ['Notebooks', kindOf('notebook')], ['Bookmarks', kindOf('bookmark')]]],
     ['Cards', 'studio.html?type=thank-you', [['Thank-you cards', kindOf('thank-you-card')], ['Christmas cards', kindOf('christmas-card')], ['Birth announcements', kindOf('birth-announcement')]]]],
    [['Wedding invitations', wed('invitation-suites'), [['Full invitation suites', wed('invitation-suites', 'full-suite')], ['Invitations', wed('invitation-suites', 'invitation')], ['RSVP cards', wed('invitation-suites', 'rsvp')], ['Details cards', wed('invitation-suites', 'details')]]],
     ['Save the dates', wed('save-the-dates'), [['With one photo', wed('save-the-dates', 'one-photo')], ['With more photos', wed('save-the-dates', 'photos')], ['No photo', wed('save-the-dates', 'no-photo')]]]],
    [['Matching collections', 'studio.html?for=weddings', [['The Thandi collection', 'studio.html?set=thandi'], ['The Imani collection', 'studio.html?set=imani'], ['Aso ebi cards', kindOf('aso-ebi-card')], ['Cards for guests to fill in', 'studio.html?type=guest-experience']]],
     ['Before the wedding', wed('parties-and-showers'), [['Introduction ceremony', wed('parties-and-showers', 'introduction')], ['Engagement party', wed('parties-and-showers', 'engagement')], ['Bridal shower', wed('parties-and-showers', 'bridal-shower')], ['Bachelorette', wed('parties-and-showers', 'bachelorette')], ['Rehearsal dinner', wed('parties-and-showers', 'rehearsal-dinner')]]]],
    [['Menus and table cards', 'studio.html?type=table', [['Menu cards', kindOf('menu-card')], ['Place cards', kindOf('place-card')], ['Table numbers', kindOf('table-number')], ['Bar menus', kindOf('bar-menu')], ['Order of events cards', kindOf('order-of-events-card')]]],
     ['For the wedding day', wed('ceremony-and-reception'), [['Programmes', wed('ceremony-and-reception', 'programmes')], ['Wedding signs', wed('wedding-signs')], ['Napkins', wed('ceremony-and-reception', 'napkins')], ['Coasters', wed('ceremony-and-reception', 'coasters')], ['Party cups', wed('ceremony-and-reception', 'party-cups')], ['Drink labels', wed('ceremony-and-reception', 'drink-labels')]]]]
  ], pics: [{ href: 'digital-invitations.html', img: 'images/invitations/shop/black-luxe-wedding-tile.webp', title: 'Digital invitations', text: 'An invitation you send as a link.' }] },

  // Websites isn't a service of its own on the request form yet, so it opens with "Something else" ticked. Logos are under Design Services.
  { label: 'Websites', href: 'design-services.html', cols: [
    [['Websites', ask('Something else'), [['Ask us about a website', ask('Something else')], ['Digital invitations', 'digital-invitations.html']]]]
  ], pics: [{ href: 'design-services.html', script: 'Look', word: 'like you', bg: '#5D1AFA', ink: '#E4EE3F', title: 'See all design services', text: 'Our designers draw it, you approve it.' }] },

  // off: we don't do business designs any more. Its designs are off in assets/studio.js too.
  { type: 'cards-and-signs', off: true, types: ['business-cards', 'signs', 'stickers'], label: 'Business Branding', href: 'studio.html?type=cards-and-signs', cols: [
    [['Business cards', 'studio.html?type=business-cards', [['Business cards', kindOf('business-card')], ['Loyalty cards', kindOf('loyalty-card')]]],
     ['For your packaging', '', [['Stickers, labels & tags', 'studio.html?type=stickers'], ['Thank-you cards', kindOf('thank-you-card')]]]],
    [['Posters', 'studio.html?type=signs', [['Business posters', kindOf('poster')], ['Graduation posters', kindOf('graduation-poster')]]],
     ['Prints to keep', wed('keepsakes'), [['Vow prints', wed('keepsakes', 'vow-prints')], ['Couple portraits', wed('keepsakes', 'couple-portraits')], ['Monogram prints', wed('keepsakes', 'monogram-prints')]]]],
    [['Wedding signs', wed('wedding-signs'), [['Welcome signs', wed('wedding-signs', 'welcome-signs')], ['Seating charts', wed('wedding-signs', 'seating-charts')], ['Direction signs', wed('wedding-signs', 'direction-signs')], ['Bar and menu signs', wed('wedding-signs', 'bar-signs')]]]]
  ], pics: [{ href: 'design-services.html', script: 'Go', word: 'bigger', bg: '#1A0B45', ink: '#E4EE3F', title: 'Need something else?', text: 'Tell us the size and we\'ll design it.' }] },

  // There's no T-shirt to buy online yet, so T-shirt links open the request form.
  // off: true keeps it out of the menu for now. Delete that to bring it back.
  { type: 'clothing', off: true, label: 'Clothing & Bags', href: 'studio.html?type=clothing', cols: [
    [['Bags', 'build-your-tote.html', [['Build your tote', 'build-your-tote.html'], ['Canvas bags', 'build-your-tote.html?style=white-canvas'], ['Jean bags', 'build-your-tote.html?style=jean'], ['Black XL tote', 'build-your-tote.html?style=black-xl'], ['Show and Tell totes', 'build-your-tote.html?style=logo-black']]]],
    [['Clothing', '', [['T-shirts with your design', ask('Totes, tees or merch')], ['Danfo Days tee kit', 'story-kit.html?kit=danfo-days']]],
     ['Add to them', '', [['Patches', designs('patch')], ['Pins', 'pins.html']]]],
    [['For groups', '', [['Totes and tees for your team', 'corporate-gifting.html#enquire'], ['Patch bar for events', 'events.html'], ['Children\'s patch bar', 'junior.html']]]]
  ], pics: [{ href: 'build-your-tote.html', img: 'images/totes/tote-pair-styled.webp', title: 'Build your tote', text: 'Pick a bag, then add your designs.' }] },

  // off: true keeps it out of the menu for now. Delete that to bring it back.
  { type: 'thank-you', off: true, label: 'Greeting Cards', href: 'studio.html?type=thank-you', cols: [
    [['Thank-you cards', kindOf('thank-you-card'), [['For your customers', kindOf('thank-you-card')], ['Wedding, with a photo', wed('thank-you-cards', 'photo')], ['Wedding, no photo', wed('thank-you-cards', 'no-photo')]]]],
    [['Greeting cards', 'studio.html?type=thank-you', [['Christmas cards', kindOf('christmas-card')], ['Birth announcements', kindOf('birth-announcement')]]]],
    [['From the Shop', '', [['Pun cards', 'cards.html'], ['Digital cards', 'send-a-card.html'], ['Gift wrapping', 'gift-wrapping.html']]]]
  ], pics: [{ href: 'cards.html', img: 'images/home/card-07.jpg', cut: true, bg: '#F6F1E7', title: 'Pun cards', text: 'Ready to send, from our Shop.' }] },

  // Computers have For Kids at the very top of the page; phones don't show that row, so it's here for them.
  { page: 'junior', label: 'For Kids', href: 'junior.html', phoneOnly: true }
];

(function () {
  var host = document.getElementById('site-header');
  if (!host) return;
  var current = host.getAttribute('data-page');
  var query = new URLSearchParams(location.search);
  var side = STUDIO_PAGES.indexOf(current) >= 0 ? 'studio' : 'shop';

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

  // The wide panel under a menu item: columns of links, then one or two pictures.
  function mega(n, id) {
    return '<div class="drop-panel mega" id="' + id + '"><div class="mega-in" style="--cols:' + n.cols.length + ';--pics:' + n.pics.length + '">'
      + n.cols.map(function (groups) {
        return '<div class="mega-col">' + groups.map(function (g) {
          return '<div class="mega-group">' + (g[1] ? '<a class="mega-title" href="' + esc(g[1]) + '">' + esc(g[0]) + '</a>' : '<span class="mega-title">' + esc(g[0]) + '</span>')
            + '<ul>' + g[2].map(function (l) { return '<li><a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a></li>'; }).join('') + '</ul></div>';
        }).join('') + '</div>';
      }).join('')
      + n.pics.map(function (p) {
        return '<a class="mega-pic" href="' + esc(p.href) + '"><span class="mega-img" style="background:' + (p.bg || '#F3F3F2') + ';color:' + (p.ink || '#1A0B45') + '">'
          + (p.img ? '<img src="' + imgAt(p.img, 500) + '" alt="" loading="lazy"' + (p.cut ? ' class="is-cut"' : '') + '>' : '<i>' + esc(p.script) + '</i><b>' + esc(p.word) + '</b>')
          + '</span><strong>' + esc(p.title) + '</strong><span>' + esc(p.text) + '</span></a>';
      }).join('') + '</div></div>';
  }

  var items = (side === 'studio' ? STUDIO_NAV : NAV).filter(function (n) { return !n.off; }).map(function (n, i) {
    var on = n.type ? (n.pages || []).indexOf(current) >= 0 || current === 'studio' && [n.type].concat(n.types || []).indexOf(query.has('set') ? 'invitations' : query.get('type')) >= 0 : n.page === 'weddings' && current === 'studio' ? query.has('for') && query.get('for') !== 'business' : n.page === current || (n.pages || []).indexOf(current) >= 0;
    var cur = on ? ' aria-current="page"' : '';
    var link = '<a href="' + esc(n.href) + '"' + cur + '>' + esc(n.label) + '</a>';
    var liCls = n.sale ? ' class="nav-sale"' : n.phoneOnly ? ' class="nav-phone"' : '';
    if (!n.cols) return '<li' + liCls + '>' + link + '</li>';
    var panelId = 'nav-drop-' + i;
    return '<li class="nav-drop' + (n.sale ? ' nav-sale' : '') + (n.label.indexOf('\n') > 0 ? ' nav-lines' : '') + '">' + link
      + '<button type="button" class="drop-btn" aria-expanded="false" aria-controls="' + panelId + '" aria-label="' + esc(n.label) + ' sections">' + chevron + '</button>'
      + mega(n, panelId) + '</li>';
  }).join('');

  var topbar = '<div class="top-bar"><nav class="side-tabs" aria-label="Shop or Studio">'
    + SIDES.map(function (t) {
      return '<a href="' + t.href + '"' + (t.side === side ? ' aria-current="true"' : '') + '><b>' + t.label + '</b><span>' + t.note + '</span></a>';
    }).join('') + '</nav>'
    + '<nav class="top-links" aria-label="Show and Tell for"><ul>'
    + TOP_LINKS.map(function (t) {
      return '<li><a href="' + esc(t.href) + '"' + (t.page === current ? ' aria-current="page"' : '') + '>' + esc(t.label) + '</a></li>';
    }).join('') + '</ul></nav></div>';

  // Studio has a search box beside the logo, for finding a design.
  var search = side === 'studio' ? '<form class="nav-search" action="studio.html" role="search"><input type="search" name="q" aria-label="Search designs" placeholder="Search designs" value="' + esc(query.get('q') || '') + '">'
    + '<button type="submit" aria-label="Search">' + icon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', 22) + '</button></form>' : '';

  host.className = 'site-bar' + (side === 'studio' ? ' is-studio' : '');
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
    + search
    + '<div class="nav-right">'
    + '<a class="nav-help" href="https://wa.me/' + esc(HELP_WHATSAPP) + '" target="_blank" rel="noopener" aria-label="Do you need help? Message us on WhatsApp at ' + esc(HELP_PHONE) + '">' + icon('<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9.3a2.7 2.7 0 0 1 5.2 1c0 1.8-2.6 2.4-2.6 3.9"/><circle cx="12" cy="17.3" r="0.6" fill="currentColor"/>', 22)
    + '<span class="nav-help-text" aria-hidden="true"><span class="nav-help-q">Do you need help?</span><span class="nav-help-num">' + esc(HELP_PHONE) + '</span></span></a>'
    + '<a class="nav-icon nav-find" href="all-products.html#search" aria-label="Search products">' + icon('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>', 21) + '</a>'
    // The cart (assets/cart.js): a bag with the number of things in it
    + '<button type="button" class="nav-icon nav-cart" data-cart-open aria-label="Cart">' + icon('<path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>', 22) + '<span class="nav-cart-count" data-cart-count hidden>0</span></button>'
    // The staff portal (portal.html): an arched doorway. Staff sign in there with the code.
    // On smaller screens it moves into the hamburger menu instead (.nav-portal-menu below).
    + '<a class="nav-icon nav-portal" href="portal.html" aria-label="Staff portal" title="Staff portal">' + portalIcon + '</a></div>'
    + '</div>'
    + '<nav id="site-links" class="site-links" aria-label="Main"><ul>' + items + '</ul>' + regionSwitch('region-mobile')
    + '<a class="nav-portal-menu" href="portal.html">' + portalIcon + '<span>Staff portal</span></a></nav></div>'
    + (side === 'shop' ? announce : '');   // the moving banner is about Shop products, so Studio pages don't show it

  // The cart and the checkout, on every page. Pages that list checkout.js themselves still work: it only runs once.
  ['assets/checkout.js', 'assets/cart.js'].forEach(function (src) {
    var sc = document.createElement('script');
    sc.src = src; sc.async = false;
    document.head.appendChild(sc);
  });
})();
