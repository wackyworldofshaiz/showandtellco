// Studio (studio.html): templates people make their own.
// Each design is drawn in HTML, so the words and colour can change as someone types.
// To add a design: add it to DESIGNS, then draw it in assets/studio.css under .p-<id>.
(function () {
  // main: the background. on: words on it. pop: the second colour (words on it are dark, or onpop).
  var COLOURS = [
    { id: 'violet', name: 'Violet', main: '#5D1AFA', on: '#FFFFFF', pop: '#E4EE3F' },
    { id: 'pink', name: 'Pink', main: '#FF8FCF', on: '#1A0B45', pop: '#5D1AFA', onpop: '#FFFFFF' },
    { id: 'green', name: 'Green', main: '#0B5D3B', on: '#FFFFFF', pop: '#FFB3DD' },
    { id: 'red', name: 'Red', main: '#C8102E', on: '#FFFFFF', pop: '#FFC9E6' },
    { id: 'ink', name: 'Midnight', main: '#1A0B45', on: '#FFFFFF', pop: '#FF8FCF' }
  ];
  // The occasions and the products, with the heading each one's page shows.
  var OCCASIONS = { holidays: 'Holiday Shop', weddings: 'Wedding Shop', birthdays: 'Birthday Shop', baby: 'Baby Shop', graduation: 'Graduation Shop' };
  var FOR = Object.assign({ business: 'Small business' }, OCCASIONS);
  var TYPES = { invitations: 'Invitations', 'save-the-dates': 'Save the dates', 'business-cards': 'Business cards', stickers: 'Stickers, labels and tags',
    table: 'Menus and table cards', 'thank-you': 'Greeting and thank-you cards', signs: 'Signs and posters', 'cards-and-signs': 'Business cards, signs and posters', clothing: 'Clothing and bags' };
  // A type that lists the designs of more than one type
  var BOTH = { 'cards-and-signs': ['business-cards', 'signs'] };

  // name: what it says before anyone types. line: the second line, which people can change too.
  // {n} and {l} are where the name and the line go.
  var DESIGNS = [
    { id: 'loud-invite', type: 'invitations', colour: 'violet', title: 'Loud and proud', kind: 'Wedding invitation', who: 'weddings', name: 'Ada & Tolu', line: '12 June 2027, Abuja', stack: true,
      html: '<div class="n" data-fit>{n}</div><p>are getting married</p><p class="l">{l}</p>' },
    { id: 'round-label', type: 'stickers', colour: 'red', title: 'Sunburst', kind: 'Sticker', who: 'business', name: 'Mama Nkechi', line: 'Small batch pepper sauce',
      html: '<div class="burst"></div><div class="disc"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'stripe-menu', type: 'table', colour: 'green', title: 'Party stripes', kind: 'Menu card', who: 'weddings', name: 'Ada & Tolu', line: 'Dinner, 12 June 2027',
      html: '<div class="sheet"><b class="script">Menu</b><p>Pepper soup</p><p>Jollof rice and grilled chicken</p><p>Asun</p><p>Small chops</p><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'block-card', type: 'business-cards', colour: 'ink', title: 'Two halves', kind: 'Business card', who: 'business', name: 'Zuri Okoro', line: 'Hair and make-up, Abuja', wide: true,
      html: '<div class="half"></div><div class="info"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'big-number', type: 'invitations', colour: 'red', title: 'The big one', kind: 'Birthday invitation', who: 'birthdays', name: 'Aunty Bola', line: 'Saturday 20 March, 6pm', extra: { label: 'Age', value: '50' },
      html: '<div class="num">{x}</div><div class="foot"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'thanks-note', type: 'thank-you', colour: 'pink', title: 'Many thanks', kind: 'Thank-you card', who: 'business', name: 'Zuri Beauty', line: 'Your order was packed by hand', wide: true,
      html: '<b class="script">Thank you</b><div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'arch-invite', type: 'save-the-dates', colour: 'green', title: 'Garden gate', kind: 'Save the date', who: 'weddings', name: 'Ada & Tolu', line: '12 June 2027',
      html: '<div class="arch"><i></i><div class="n script" data-fit>{n}</div></div><p>Save the date</p><p class="l">{l}</p>' },
    { id: 'wavy-kids', type: 'invitations', colour: 'violet', title: 'Wobble', kind: 'Children\'s party invitation', who: 'birthdays', name: 'Zara', line: 'Sunday at 2pm, our house', extra: { label: 'Age', value: '6' },
      html: '<div class="blob">{x}</div><div class="n" data-fit>{n}</div><p>is having a party</p><p class="l">{l}</p>' },
    { id: 'bottle-label', type: 'stickers', colour: 'ink', title: 'House pour', kind: 'Drink label', who: 'birthdays', name: 'Bola at 50', line: 'Drink slowly, dance quickly', wide: true,
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'swing-tag', type: 'stickers', colour: 'pink', title: 'Tag along', kind: 'Swing tag', who: 'business', name: 'Zuri Beauty', line: 'Made in Abuja',
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'loyalty-card', type: 'business-cards', colour: 'green', title: 'Tenth one free', kind: 'Loyalty card', who: 'business', name: 'Suya Corner', line: 'Buy nine, the tenth is on us', wide: true,
      html: '<div class="n" data-fit>{n}</div><div class="dots">' + new Array(11).join('<i></i>') + '</div><p class="l">{l}</p>' },
    { id: 'open-poster', type: 'signs', colour: 'violet', title: 'Come in', kind: 'Poster', who: 'business', name: 'Suya Corner', line: 'Every day from 4pm',
      html: '<div class="big">We are open</div><div class="low"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'table-number', type: 'table', colour: 'red', title: 'Find your seat', kind: 'Table number', who: 'weddings', name: 'Ada & Tolu', line: '12 June 2027', extra: { label: 'Table', value: '7' },
      html: '<b class="script">Table</b><div class="num">{x}</div><div style="width:100%"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'place-card', type: 'table', colour: 'violet', title: 'Scallop', kind: 'Place card', who: 'weddings', name: 'Aunty Bola', line: 'Table 7', wide: true,
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    // find: extra words the search box should match
    { id: 'bauble-card', type: 'thank-you', colour: 'red', title: 'Big bauble', kind: 'Christmas card', who: 'holidays', name: 'The Okoros', line: 'With love, Christmas 2027', find: 'xmas festive',
      html: '<b class="script">Merry Christmas</b><div class="ball"><div class="n" data-fit>{n}</div></div><p class="l">{l}</p>' },
    { id: 'ribbon-tag', type: 'stickers', colour: 'green', title: 'Tied with a bow', kind: 'Gift label', who: 'holidays', name: 'For Tolu', line: 'Do not open early', wide: true, find: 'christmas present xmas festive',
      html: '<div class="bow"></div><div class="box"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'moon-shower', type: 'invitations', colour: 'ink', title: 'Over the moon', kind: 'Baby shower invitation', who: 'baby', name: 'Baby Okafor', line: 'Saturday 8 May, 2pm',
      html: '<div class="moon"></div><div class="low"><p>A baby shower for</p><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'hello-baby', type: 'thank-you', colour: 'pink', title: 'Hello, you', kind: 'Birth announcement', who: 'baby', name: 'Kamsi', line: 'Born 3 March 2027', wide: true, find: 'newborn new',
      html: '<div class="hi">hello</div><div class="low"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'cap-invite', type: 'invitations', colour: 'green', title: 'Hats off', kind: 'Graduation invitation', who: 'graduation', name: 'Dami Bello', line: 'Party on 17 July, 4pm', extra: { label: 'Class of', value: '2027', max: 4 },
      html: '<div class="cap"><i></i></div><p>Class of {x}</p><div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'did-it-poster', type: 'signs', colour: 'violet', title: 'We did it', kind: 'Graduation poster', who: 'graduation', name: 'Dami Bello', line: 'Class of 2027',
      html: '<div class="big">We<br>did<br>it!</div><div class="low"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' }
  ];
  var QUANTITIES = [25, 50, 100, 250];

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var byId = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };

  var ed = null; // the design open in the editor

  function draw(el, d, v) {
    var c = byId(COLOURS, v.colour);
    var name = esc(v.name || d.name);
    // "Ada & Tolu" on three lines, for designs that stack the names.
    if (d.stack) name = name.replace(/ (&amp;|and) /, '<br>$1<br>');
    el.className = el.className.replace(/(^| )pc .*$/, '').trim() + ' pc p-' + d.id + (d.wide ? ' is-wide' : '');
    el.style.cssText = '--main:' + c.main + ';--on:' + c.on + ';--pop:' + c.pop + ';--onpop:' + (c.onpop || '#1A0B45');
    el.innerHTML = '<div class="face">' + d.html.replace('{n}', function () { return name; })
      .replace('{l}', function () { return esc(v.line || d.line); })
      .replace('{x}', function () { return esc(v.extra || (d.extra || {}).value || ''); }) + '</div>';
    fit(el);
  }
  // Long names shrink until they fit the space the design gives them. Letters always stick out of these
  // tight lines a little, so the height only counts once it's nearly half a line too tall.
  function fit(el) {
    var n = el.querySelector('[data-fit]');
    if (!n || !n.clientWidth) return;
    n.style.fontSize = '';
    var size = parseFloat(getComputedStyle(n).fontSize), i = 0;
    while ((n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + size * 0.45) && i++ < 60) {
      size *= 0.95; n.style.fontSize = size + 'px';
    }
  }

  function swatches(where, colour, pick) {
    var box = document.querySelector('[data-swatches="' + where + '"]');
    box.innerHTML = COLOURS.map(function (c) {
      return '<label title="' + c.name + '"><input type="radio" name="colour-' + where + '" value="' + c.id + '"' + (c.id === colour ? ' checked' : '') + '><span style="background:' + c.main + '"></span><em>' + c.name + '</em></label>';
    }).join('');
    box.onchange = function (e) { pick(e.target.value); };
  }

  // ---------- The homepage ----------
  // A piece on the page: a design, with its own colour and words unless you give others.
  function piece(id, o) {
    o = o || {};
    return '<span class="' + (o.cls || '') + '" data-piece="' + id + '" data-colour="' + (o.colour || '') + '" data-name="' + esc(o.name || '') + '" data-line="' + esc(o.line || '') + '"></span>';
  }
  function pic(inner, bg) { return '<span class="su-pic"' + (bg ? ' style="--bg:' + bg + '"' : '') + '>' + inner + '</span>'; }
  // near zooms the tile in on part of the photo: how much, then which point to zoom towards (across, down)
  function photo(src, alt, cut, near) {
    var z = near && near.split(' ');
    return '<img src="images/' + src + '" alt="' + esc(alt || '') + '" loading="lazy"' + (cut ? ' class="is-cut"' : '') + (z ? ' style="transform:scale(' + z[0] + ');transform-origin:' + z[1] + ' ' + z[2] + '"' : '') + '>';
  }
  function link(href, picture, name, text) {
    return '<li><a class="su-tile" href="' + href + '">' + picture + '<b>' + name + '</b>' + (text ? '<span>' + text + '</span>' : '') + '</a></li>';
  }
  // A design for sale: opens the editor.
  function product(id, o) {
    var d = byId(DESIGNS, id);
    return '<li><button type="button" class="su-tile" data-open="' + id + '" data-with="' + ((o || {}).colour || '') + '">' + pic(piece(id, o)) + '<b>' + d.title + '</b><span>' + d.kind + '</span><small>From [PRICE] for ' + QUANTITIES[0] + '</small></button></li>';
  }
  var LILAC = '#EFE9FF', LIME = '#E4EE3F', PINK = '#FFC6E6', CREAM = '#F6F1E7';
  var ROWS = {
    categories: [
      link('studio.html?type=invitations', pic(piece('big-number', { cls: 'is-back', colour: 'violet' }) + piece('loud-invite', { cls: 'is-front', colour: 'red' }), LILAC), 'Invitations'),
      link('studio.html?type=business-cards', pic(photo('studio/business-cards.webp', '', false, '1.4 100% 28%')), 'Business cards'),
      link('studio.html?type=clothing', pic(photo('totes/tote-pair-styled.webp', '', false, '1.2 50% 95%')), 'Clothing and bags'),
      link('studio.html?type=table', pic(piece('table-number', { cls: 'is-back', colour: 'violet' }) + piece('stripe-menu', { cls: 'is-front', colour: 'red' }), CREAM), 'Menus and table cards'),
      link('studio.html?type=thank-you', pic(piece('thanks-note', { colour: 'green' }), LILAC), 'Greeting and thank-you cards'),
      link('studio.html?type=signs', pic(piece('open-poster'), LIME), 'Signs and posters'),
      link('studio.html?type=save-the-dates', pic(piece('arch-invite', { colour: 'violet' }), PINK), 'Save the dates'),
      link('design-services.html', '<span class="su-pic" style="--bg:#5D1AFA;color:#fff"><span class="su-word"><i>Just</i>for you</span></span>', 'Design services')
    ],
    popular: [product('loud-invite'), product('round-label'), product('stripe-menu'), product('thanks-note'), product('big-number', { colour: 'green' }), product('place-card')],
    collections: [
      link('studio.html?for=holidays', pic(piece('bauble-card', { cls: 'is-back' }) + piece('ribbon-tag', { cls: 'is-front' }), PINK), OCCASIONS.holidays),
      link('weddings.html', pic(piece('arch-invite', { cls: 'is-back', colour: 'violet' }) + piece('loud-invite', { cls: 'is-front', colour: 'pink' }), LILAC), OCCASIONS.weddings),
      link('studio.html?for=birthdays', pic(piece('big-number', { cls: 'is-back', colour: 'pink' }) + piece('bottle-label', { cls: 'is-front' }), LIME), OCCASIONS.birthdays),
      link('studio.html?for=baby', pic(piece('moon-shower', { cls: 'is-back' }) + piece('hello-baby', { cls: 'is-front' }), CREAM), OCCASIONS.baby),
      link('studio.html?for=graduation', pic(piece('did-it-poster', { cls: 'is-back' }) + piece('cap-invite', { cls: 'is-front' }), PINK), OCCASIONS.graduation)
    ],
    business: [product('block-card', { colour: 'green' }), product('swing-tag'), product('loyalty-card', { colour: 'violet' }), product('open-poster', { colour: 'red' }), product('thanks-note', { colour: 'ink' }), product('round-label', { colour: 'green' })],
    services: [
      link('design-services.html', '<span class="su-pic" style="--bg:#1A0B45;color:#E4EE3F"><span class="su-word"><i>From</i>scratch</span></span>', 'Design services', 'Our designers draw something new for you.'),
      link('https://wa.me/' + WHATSAPP_NUMBER, '<span class="su-pic" style="--bg:#FF8FCF"><span class="su-word"><i>Hello</i>let\'s talk</span></span>', 'Help on WhatsApp', 'Ask a real person about wording, sizes or dates.'),
      link('build-your-tote.html', pic(photo('totes/tote-lagos-navy.webp')), 'Build a tote', 'Pick a bag and choose the patches.'),
      link('digital-invitations.html', pic(photo('invitations/shop/black-luxe-wedding-tile.webp')), 'Digital invitations', 'An invitation you send as a link.'),
      link('gift-wrapping.html', '<span class="su-pic" style="--bg:#E4EE3F"><span class="su-word"><i>All</i>wrapped up</span></span>', 'Gift wrapping', 'Paper, ribbon or a custom bag.'),
      link('events.html', pic(photo('home/hero-tote-patches.webp')), 'Patch bar for events', 'We press patches for your guests, live.')
    ],
    // The page at studio.html?type=clothing: things to link to, not designs to edit
    clothing: [
      link('build-your-tote.html', pic(photo('totes/tote-pair-styled.webp', '', false, '1.2 50% 95%')), 'Build your tote', 'Pick a bag, then add your designs.'),
      link('design-services.html?service=Totes%2C%20tees%20or%20merch#request', pic(photo('products/tee-front.png', '', true)), 'T-shirts with your design', 'Tell us your idea and we\'ll send a price.'),
      link('story-kit.html?kit=danfo-days', pic(photo('story-kits/danfo-days-model.webp')), 'Danfo Days tee kit', 'A tee and iron-on pieces to tell a story.'),
      link('build-your-tote.html?style=logo-black', pic(photo('totes/logo-tote-black.webp')), 'Show and Tell totes', 'Our logo tote, in black or blue.'),
      link('corporate-gifting.html#enquire', '<span class="su-pic" style="--bg:#1A0B45;color:#E4EE3F"><span class="su-word"><i>For the</i>whole team</span></span>', 'Totes and tees for teams', 'With your logo or each person\'s name.'),
      link('junior.html', pic(photo('junior/gallery/unicorn-tote.webp')), 'Children\'s patch bar', 'Each child designs a tote or tee.')
    ],
    made: [
      link('build-your-tote.html', pic(photo('totes/tote-outdoors.webp')), 'Patched totes'),
      link('story-kit.html', pic(photo('story-kits/danfo-days-flatlay.webp')), 'Story Kits'),
      link('junior.html', pic(photo('junior/gallery/unicorn-tote.webp')), 'Totes for kids'),
      link('cards.html', pic(photo('home/card-07.jpg', '', true), '#F6F1E7'), 'Pun cards')
    ]
  };

  function drawPage() {
    document.querySelectorAll('[data-piece]').forEach(function (el) {
      var d = byId(DESIGNS, el.getAttribute('data-piece'));
      draw(el, d, { colour: el.getAttribute('data-colour') || d.colour, name: el.getAttribute('data-name'), line: el.getAttribute('data-line') });
    });
  }
  var CHEVRON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="';
  function slider(box) {
    var ul = box.querySelector('ul');
    var make = function (cls, label, path, dir) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'su-arrow ' + cls; b.setAttribute('aria-label', label); b.innerHTML = CHEVRON + path + '"/></svg>';
      b.onclick = function () { ul.scrollBy({ left: dir * ul.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
      box.appendChild(b); return b;
    };
    var prev = make('is-prev', 'Show earlier', 'M15 6l-6 6 6 6', -1), next = make('is-next', 'Show more', 'M9 6l6 6-6 6', 1);
    var update = function () {
      prev.hidden = ul.scrollLeft < 8;
      next.hidden = ul.scrollLeft + ul.clientWidth > ul.scrollWidth - 8;
      var p = ul.querySelector('.su-pic'); // the arrows sit level with the middle of the pictures
      prev.style.top = next.style.top = (p.offsetHeight / 2 - 24) + 'px';
    };
    ul.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update); update();
  }

  // ---------- A list of designs: studio.html?kind=gift-label, ?type=stickers, ?for=weddings, ?q=menu or ?all ----------
  var query = new URLSearchParams(location.search);
  var type = query.get('type'), who = query.get('for'), q = (query.get('q') || '').trim();
  // 'Gift label' is ?kind=gift-label
  var slug = function (t) { return t.toLowerCase().replace(/[^a-z]+/g, '-'); };
  var ofKind = DESIGNS.filter(function (d) { return slug(d.kind) === query.get('kind'); });
  if (ofKind.length || TYPES[type] || FOR[who] || query.has('q') || query.has('all')) {
    var words = q.toLowerCase().split(/\s+/).map(function (w) { return w.replace(/s$/, ''); });
    var found = ofKind.length ? ofKind : DESIGNS.filter(function (d) {
      if (BOTH[type]) return BOTH[type].indexOf(d.type) >= 0;
      if (TYPES[type]) return d.type === type;
      if (FOR[who]) return d.who === who;
      var text = [d.title, d.kind, FOR[d.who], TYPES[d.type], d.find || ''].join(' ').toLowerCase();
      return words.every(function (w) { return text.indexOf(w) >= 0; });
    });
    var title = (ofKind.length ? ofKind[0].kind + 's' : '') || TYPES[type] || FOR[who] || (q ? 'Results for \u201c' + q + '\u201d' : 'All designs');
    document.title = title + ': Show and Tell Studio';
    $('home').hidden = true; $('list').hidden = false;
    $('list-title').textContent = title; $('list-here').textContent = title;
    $('chips').innerHTML = '<a href="studio.html?all"' + (title === 'All designs' ? ' aria-current="page"' : '') + '>All designs</a>' + Object.keys(OCCASIONS).map(function (k) {
      return '<a href="studio.html?for=' + k + '"' + (k === who ? ' aria-current="page"' : '') + '>' + OCCASIONS[k] + '</a>';
    }).join('');
    var links = !ofKind.length && type === 'clothing' ? ROWS.clothing : [];
    $('grid').innerHTML = links.join('') + found.map(function (d) { return product(d.id); }).join('');
    $('none').hidden = links.length + found.length > 0;
  } else {
    document.querySelectorAll('[data-row]').forEach(function (box) {
      box.innerHTML = '<ul>' + ROWS[box.getAttribute('data-row')].join('') + '</ul>';
      slider(box);
    });
  }
  drawPage();

  // ---------- The editor ----------
  function drawEditor() { draw($('ed-piece'), ed.d, ed); }
  function open(id, colour) {
    var d = byId(DESIGNS, id);
    ed = { d: d, name: d.name, line: d.line, extra: (d.extra || {}).value, colour: colour || d.colour };
    $('ed-title').textContent = d.title;
    $('ed-kind').textContent = d.kind;
    var field = function (key, label, value, max) {
      return '<label for="ed-' + key + '">' + label + '</label><input type="text" id="ed-' + key + '" data-key="' + key + '" maxlength="' + max + '" autocomplete="off" value="' + esc(value) + '">';
    };
    $('ed-fields').innerHTML = field('name', d.who === 'business' ? 'Business or name' : 'Name or names', ed.name, 26)
      + (d.extra ? field('extra', d.extra.label, d.extra.value, d.extra.max || 2) : '') + field('line', 'Second line', ed.line, 34);
    $('ed-qty').innerHTML = QUANTITIES.map(function (q, i) {
      return '<label><input type="radio" name="qty" value="' + q + '"' + (i === 0 ? ' checked' : '') + '><span>' + q + '</span></label>';
    }).join('');
    swatches('editor', ed.colour, function (c) { ed.colour = c; drawEditor(); });
    $('ed-form').hidden = false; $('ed-done').hidden = true; $('ed-notes').value = '';
    $('editor').showModal();
    drawEditor();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-open]'); if (b) open(b.getAttribute('data-open'), b.getAttribute('data-with')); });
  $('ed-fields').oninput = function (e) { ed[e.target.getAttribute('data-key')] = e.target.value.trim(); drawEditor(); };
  $('ed-form').onsubmit = function (e) {
    e.preventDefault();
    $('ed-form').hidden = true; $('ed-done').hidden = false;
    $('ed-done').querySelector('h2').focus();
  };
  $('ed-close').onclick = $('ed-back').onclick = function () { $('editor').close(); };
  $('editor').onclick = function (e) { if (e.target === this) this.close(); };

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPage);
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { drawPage(); if ($('editor').open) drawEditor(); }, 120); });
})();
