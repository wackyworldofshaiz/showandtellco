// Draws the wedding shop's inner pages from assets/wedding-catalog.js. Each page has
// <main class="ws" id="ws-page" data-view="...">:
//   category  wedding-category.html?c=save-the-dates   tiles for the types and looks in one category
//   list      wedding-designs.html?c=...&sub=...&theme=...   every design, with filters on the left
//   design    wedding-design.html?d=<design id>         one design, with "Pay for this design"
// Paying adds the design to the cart (assets/cart.js); the checkout takes the payment and the email.
// After that we message the couple, make the design with their details and email it to them.
(function () {
  var root = document.getElementById('ws-page');
  if (!root) return;
  var view = root.getAttribute('data-view');
  var q = new URLSearchParams(location.search);
  var CATS = WEDDING_CATEGORIES, DESIGNS = WEDDING_DESIGNS, THEMES = WEDDING_THEMES;
  var HELP_HREF = 'design-services.html?service=Cards%20and%20invitations#request';

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function catOf(d) { return find(CATS, d.cat) || {}; }
  function subOf(d) { return find(catOf(d).subs || [], d.sub) || {}; }
  function themeOf(d) { return find(THEMES, d.theme) || {}; }
  function img(src, w) { return typeof imgAt === 'function' ? imgAt(src, w) : src; }
  function priceOf(d) { var k = d.priceKey || catOf(d).priceKey; return k && typeof priceFor === 'function' ? priceFor(k) : null; }
  function priceText(d) { var p = priceOf(d); return p == null ? 'Price coming soon' : money(p); }
  function listHref(params) {
    var parts = [];
    Object.keys(params).forEach(function (k) { if (params[k]) parts.push(k + '=' + encodeURIComponent(params[k])); });
    return 'wedding-designs.html' + (parts.length ? '?' + parts.join('&') : '');
  }
  function designHref(d) { return 'wedding-design.html?d=' + encodeURIComponent(d.id); }
  function wa(text) {
    var num = typeof WHATSAPP_NUMBER === 'string' ? WHATSAPP_NUMBER : '2347057776753';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
  }

  function pic(src, cls, flag, eager) {
    return '<span class="ws-ph' + (cls ? ' ' + cls : '') + '">'
      + (src ? '<img src="' + esc(img(src, 700)) + '" alt=""' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + '>' : '<span class="ws-ph-empty">Photo coming soon</span>')
      + (flag ? '<span class="ws-flag">' + esc(flag) + '</span>' : '') + '</span>';
  }
  // A tile that opens a list or a category: a photo and a name.
  function navTile(name, href, src, cls) {
    return '<li><a class="ws-tile" href="' + esc(href) + '">' + pic(src, cls) + '<span class="ws-tname">' + esc(name) + '</span></a></li>';
  }
  // A design tile: photo, type, look and price.
  function designTile(d) {
    return '<li><a class="ws-tile" href="' + esc(designHref(d)) + '">' + pic(d.img, 'is-tall', d.isNew ? 'New' : '')
      + '<span class="ws-tile-text"><span class="ws-tkind">' + esc(subOf(d).name || catOf(d).name) + '</span>'
      + '<span class="ws-tname">' + esc(d.name) + '</span>'
      + '<span class="ws-tprice">' + esc(priceOf(d) == null ? 'Price coming soon' : 'From ' + money(priceOf(d))) + '</span></span></a></li>';
  }
  function crumbs(items) {
    return '<nav class="ws-crumbs ws-edge" aria-label="Breadcrumb"><ol>' + items.map(function (c, i) {
      return '<li>' + (i === items.length - 1 ? '<span aria-current="page">' + esc(c[0]) + '</span>' : '<a href="' + esc(c[1]) + '">' + esc(c[0]) + '</a>') + '</li>';
    }).join('') + '</ol></nav>';
  }
  function help(title, text) {
    return '<section class="ws-sec ws-edge"><div class="ws-in"><div class="ws-help"><div>'
      + '<h2 class="ws-wide"><span class="ws-script">Made</span>' + esc(title || 'just for you') + '</h2>'
      + '<p>' + esc(text || 'Have an idea of your own, or want a design changed? Our designers can draw it from scratch.') + '</p></div>'
      + '<a class="ws-btn" href="' + esc(HELP_HREF) + '">Ask our designers</a></div></div></section>';
  }
  function notFound(what) {
    document.title = 'Not found: Show and Tell for Weddings';
    root.innerHTML = crumbs([['Weddings', 'weddings.html'], ['Not found']])
      + '<section class="ws-sec ws-edge"><div class="ws-in"><h1 class="ws-h2 ws-wide">We couldn’t find that ' + esc(what) + '</h1>'
      + '<p class="ws-lead">It may have moved. Have a look round the wedding shop instead.</p>'
      + '<p><a class="ws-btn ws-btn-ink" href="weddings.html">Go to the wedding shop</a></p></div></section>';
  }
  // The first photo among some designs, for a tile with no photo of its own.
  function firstImg(list) { for (var i = 0; i < list.length; i++) if (list[i].img) return list[i].img; return ''; }

  // ---------- Category ----------
  function drawCategory() {
    var cat = find(CATS, q.get('c'));
    if (!cat) return notFound('category');
    document.title = cat.name + ': Show and Tell for Weddings';
    var inCat = DESIGNS.filter(function (d) { return d.cat === cat.id; });
    var sections = (cat.sections || []).map(function (s) {
      var tiles = s.tiles === 'themes'
        ? THEMES.map(function (t) {
            var ds = inCat.filter(function (d) { return d.theme === t.id; });
            return navTile(t.name, listHref({ c: cat.id, theme: t.id }), t.img || firstImg(ds), 'is-tall');
          })
        : [navTile('All ' + cat.name.toLowerCase(), listHref({ c: cat.id }), cat.img || firstImg(inCat))].concat((cat.subs || []).map(function (sb) {
            var ds = inCat.filter(function (d) { return d.sub === sb.id; });
            return navTile(sb.name, sb.studio || listHref({ c: cat.id, sub: sb.id }), sb.img || firstImg(ds));
          }));
      return '<section class="ws-sec is-tight ws-edge"><div class="ws-in"><div class="ws-head">'
        + '<h2 class="ws-h2 ws-wide">' + esc(s.title) + '</h2>' + (s.note ? '<p class="ws-lead">' + esc(s.note) + '</p>' : '') + '</div>'
        + '<ul class="ws-g ws-g6">' + tiles.join('') + '</ul></div></section>';
    }).join('');
    var others = CATS.filter(function (c) { return c.id !== cat.id; }).map(function (c) {
      return navTile(c.name, 'wedding-category.html?c=' + encodeURIComponent(c.id), c.img || firstImg(DESIGNS.filter(function (d) { return d.cat === c.id; })));
    }).join('');
    root.innerHTML = crumbs([['Weddings', 'weddings.html'], [cat.name]])
      + '<section class="ws-hero ws-edge"><div class="ws-hero-in">'
      + '<p class="ws-script ws-hero-kicker">Wedding shop</p><h1 class="ws-wide">' + esc(cat.name) + '</h1>'
      + '<p class="ws-hero-intro">' + esc(cat.intro) + '</p></div></section>'
      + sections
      + '<section class="ws-sec is-tight ws-edge"><div class="ws-in"><div class="ws-head"><h2 class="ws-h2 ws-wide">More for the wedding</h2></div>'
      + '<ul class="ws-g ws-g6">' + others + '</ul></div></section>'
      + help();
  }

  // ---------- List ----------
  var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#FDFDFD" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="#1A0B45" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="#1A0B45" stroke-width="2"/><path d="M20 20l-4-4" stroke="#1A0B45" stroke-width="2" stroke-linecap="round"/></svg>';
  var SORTS = [['featured', 'Featured'], ['new', 'Newest first'], ['az', 'Name, A to Z']];
  var L = { picked: {}, q: '', sort: 'featured', railOpen: false };

  function listGroups(cat) {
    var g = [];
    if (!cat) g.push({ key: 'cat', label: 'Category', opts: CATS.map(function (c) { return [c.id, c.name]; }), of: function (d) { return d.cat; } });
    else g.push({ key: 'sub', label: 'Type', opts: (cat.subs || []).map(function (s) { return [s.id, s.name]; }), of: function (d) { return d.sub; } });
    g.push({ key: 'theme', label: 'Look', opts: THEMES.map(function (t) { return [t.id, t.name]; }), of: function (d) { return d.theme; } });
    var cols = [];
    DESIGNS.forEach(function (d) { if (d.colour && cols.indexOf(d.colour) < 0) cols.push(d.colour); });
    g.push({ key: 'colour', label: 'Colour', opts: cols.map(function (c) { return [c, c]; }), of: function (d) { return d.colour; } });
    return g;
  }
  function passes(d, groups, skip) {
    if (L.q) {
      var hay = [d.name, subOf(d).name, catOf(d).name, themeOf(d).name, d.colour, d.text].join(' ').toLowerCase();
      if (hay.indexOf(L.q.toLowerCase()) < 0) return false;
    }
    return groups.every(function (g) {
      if (g.key === skip) return true;
      var on = L.picked[g.key] || [];
      return !on.length || on.indexOf(g.of(d)) >= 0;
    });
  }
  function drawList(keepFocus) {
    var cat = q.get('c') ? find(CATS, q.get('c')) : null;
    if (q.get('c') && !cat) return notFound('category');
    var pool = cat ? DESIGNS.filter(function (d) { return d.cat === cat.id; }) : DESIGNS.slice();
    var groups = listGroups(cat);
    var shown = pool.filter(function (d) { return passes(d, groups); });
    if (L.sort === 'az') shown.sort(function (a, b) { return a.name.localeCompare(b.name); });
    if (L.sort === 'new') shown.sort(function (a, b) { return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0); });

    var subName = cat && (L.picked.sub || []).length === 1 ? (find(cat.subs, L.picked.sub[0]) || {}).name : '';
    var title = subName || (cat ? cat.name : 'All wedding designs');
    document.title = title + ': Show and Tell for Weddings';

    var rail = '<div class="cl-rail">'
      + '<label class="cl-search"><span class="cl-sr">Search designs</span>' + SEARCH + '<input type="search" data-q placeholder="Search designs" value="' + esc(L.q) + '"></label>'
      + '<button type="button" class="cl-toggle" data-rail aria-expanded="' + L.railOpen + '">Filters</button>'
      + '<div class="cl-panel" data-open="' + L.railOpen + '"><div class="cl-head"><strong>Filter</strong>'
      + (Object.keys(L.picked).some(function (k) { return L.picked[k].length; }) ? '<button type="button" class="cl-btn" data-clear>Clear all</button>' : '') + '</div>'
      + groups.map(function (g) {
          return '<details class="cl-group" open><summary>' + esc(g.label) + CHEV + '</summary><div class="cl-opts" role="group" aria-label="' + esc(g.label) + '">'
            + g.opts.map(function (o) {
                var n = pool.filter(function (d) { return g.of(d) === o[0] && passes(d, groups, g.key); }).length;
                var on = (L.picked[g.key] || []).indexOf(o[0]) >= 0;
                return '<button type="button" class="cl-opt" role="checkbox" aria-checked="' + on + '" data-f="' + esc(g.key) + '" data-v="' + esc(o[0]) + '"' + (!n && !on ? ' disabled' : '') + '>'
                  + '<span class="cl-box">' + CHECK + '</span>' + esc(o[1]) + '<span class="cl-n">' + n + '</span></button>';
              }).join('') + '</div></details>';
        }).join('') + '</div></div>';

    var chips = [];
    groups.forEach(function (g) {
      (L.picked[g.key] || []).forEach(function (v) {
        var o = g.opts.filter(function (x) { return x[0] === v; })[0];
        if (o) chips.push('<button type="button" class="cl-chip" data-f="' + esc(g.key) + '" data-v="' + esc(v) + '" aria-label="Remove ' + esc(o[1]) + '">' + esc(o[1]) + ' ×</button>');
      });
    });

    var crumbList = [['Weddings', 'weddings.html']];
    if (cat) crumbList.push([cat.name, 'wedding-category.html?c=' + encodeURIComponent(cat.id)]);
    crumbList.push([subName || 'All designs']);

    root.innerHTML = crumbs(crumbList)
      + '<section class="ws-list-head ws-edge"><div class="ws-in" style="gap: 10px"><h1 class="ws-wide">' + esc(title) + '</h1>'
      + (cat && !subName ? '<p class="ws-lead">' + esc(cat.intro) + '</p>' : '') + '</div></section>'
      + '<section class="ws-sec is-tight ws-edge"><div class="ws-in"><div class="cl">' + rail
      + '<div><div class="cl-top"><p class="ws-count" role="status">' + shown.length + (shown.length === 1 ? ' design' : ' designs') + '</p>'
      + '<label class="cl-sort">Sort by <select data-sort>' + SORTS.map(function (s) { return '<option value="' + s[0] + '"' + (L.sort === s[0] ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></label></div>'
      + (chips.length ? '<div class="cl-chips" style="margin-bottom: 18px">' + chips.join('') + '</div>' : '')
      + (shown.length ? '<ul class="ws-g ws-g4">' + shown.map(designTile).join('') + '</ul>'
        : '<p class="ws-empty">No designs match those filters yet. <button type="button" class="cl-btn" data-clear>Clear the filters</button></p>')
      + '</div></div></div></section>'
      + help();

    // Keep the address in step with the filters, so the page can be shared or reloaded.
    var params = { c: cat ? cat.id : '' };
    ['sub', 'theme', 'colour', 'cat'].forEach(function (k) { if ((L.picked[k] || []).length) params[k] = L.picked[k].join(','); });
    try { history.replaceState(null, '', listHref(params)); } catch (e) {}
    if (keepFocus) { var el = root.querySelector(keepFocus); if (el) { el.focus(); if (el.setSelectionRange && el.value) el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function startList() {
    ['sub', 'theme', 'colour', 'cat'].forEach(function (k) { if (q.get(k)) L.picked[k] = q.get(k).split(','); });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (b) {
        var k = b.getAttribute('data-f'), v = b.getAttribute('data-v'), on = L.picked[k] = L.picked[k] || [];
        var i = on.indexOf(v); if (i >= 0) on.splice(i, 1); else on.push(v);
        drawList(b.classList.contains('cl-opt') ? '[data-f="' + k + '"][data-v="' + v + '"]' : null);
        return;
      }
      if (e.target.closest('[data-clear]')) { L.picked = {}; L.q = ''; drawList(); return; }
      if (e.target.closest('[data-rail]')) { L.railOpen = !L.railOpen; drawList('[data-rail]'); }
    });
    root.addEventListener('input', function (e) { if (e.target.matches('[data-q]')) { L.q = e.target.value; drawList('[data-q]'); } });
    root.addEventListener('change', function (e) { if (e.target.matches('[data-sort]')) { L.sort = e.target.value; drawList('[data-sort]'); } });
    window.addEventListener('regionchange', function () { drawList(); });
    drawList();
  }

  // ---------- Design ----------
  var P = { photo: 0, names: '', date: '', notes: '' };
  function drawDesign(d) {
    var cat = catOf(d), sub = subOf(d), theme = themeOf(d), price = priceOf(d);
    var kind = sub.name || cat.name || 'Wedding design';
    document.title = d.name + ' ' + kind.toLowerCase() + ': Show and Tell for Weddings';
    var photos = [d.img].concat(d.imgs || []).filter(Boolean);
    var open = typeof isOpen === 'function' ? isOpen('weddings') : false;
    var ask = wa("Hi Show and Tell! I'd like to ask about the " + d.name + ' ' + kind.toLowerCase() + ' (' + d.id + ') for our wedding.');
    var buy = !open
      ? '<a class="ws-btn" aria-disabled="true">' + esc(typeof SOON_LABEL === 'string' ? SOON_LABEL : 'Available soon') + '</a>'
      : price == null
        ? '<a class="ws-btn" aria-disabled="true">Price coming soon</a><p class="ws-pd-hint">Want it now? <a href="' + esc(ask) + '" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>'
        : '<button type="button" class="ws-btn ws-btn-violet" data-pay>Pay for this design · ' + esc(money(price)) + '</button>'
          + '<p class="ws-pd-hint">You pay now, then we message you for anything we still need. Questions first? <a href="' + esc(ask) + '" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p>';
    var more = DESIGNS.filter(function (x) { return x.theme === d.theme && x.id !== d.id; }).slice(0, 4);

    var crumbList = [['Weddings', 'weddings.html']];
    if (cat.id) crumbList.push([cat.name, 'wedding-category.html?c=' + encodeURIComponent(cat.id)]);
    if (sub.id) crumbList.push([sub.name, listHref({ c: cat.id, sub: sub.id })]);
    crumbList.push([d.name]);

    root.innerHTML = crumbs(crumbList)
      + '<div class="ws-edge"><div class="ws-pd">'
      + '<div class="ws-pd-pics">' + pic(photos[P.photo] || '', '', d.isNew ? 'New' : '', true)
      + (photos.length > 1 ? '<ul class="ws-pd-thumbs">' + photos.map(function (src, i) {
          return '<li><button type="button" data-photo="' + i + '" aria-label="Photo ' + (i + 1) + ' of ' + photos.length + '" aria-current="' + (i === P.photo) + '"><img src="' + esc(img(src, 200)) + '" alt=""></button></li>';
        }).join('') + '</ul>' : '') + '</div>'
      + '<div class="ws-pd-info">'
      + '<div style="display: flex; flex-direction: column; gap: 10px"><span class="ws-tkind">' + esc(kind) + (theme.name ? ' · ' + esc(theme.name) + ' look' : '') + '</span>'
      + '<h1 class="ws-wide">' + esc(d.name) + '</h1></div>'
      + '<p class="ws-pd-price">' + esc(priceText(d)) + '<small>Designed for you and sent by email</small></p>'
      + (d.text ? '<p class="ws-pd-text">' + esc(d.text) + '</p>' : '')
      + '<div class="ws-pd-form"><h2 class="ws-wide">Your details</h2>'
      + '<p>Fill in what you know now. After you pay, we message you for the rest.</p>'
      + '<div class="ws-field-row"><label class="ws-field">Your names<input data-in="names" maxlength="120" autocomplete="off" placeholder="e.g. Amara and Tobi" value="' + esc(P.names) + '"></label>'
      + '<label class="ws-field">Wedding date<input data-in="date" maxlength="40" autocomplete="off" placeholder="e.g. 12 June 2027" value="' + esc(P.date) + '"></label></div>'
      + '<label class="ws-field">Anything else we should know? (optional)<textarea data-in="notes" maxlength="500" placeholder="Wording, colours, venue, how many guests...">' + esc(P.notes) + '</textarea></label></div>'
      + '<div class="ws-pd-buy">' + buy + '</div>'
      + '<div><h2 class="ws-h2 ws-wide" style="font-size: 18px; margin-bottom: 14px">How it works</h2><ol class="ws-steps">'
      + '<li><span><b>Pay for the design</b>Pay securely online. You get a receipt by email.</span></li>'
      + '<li><span><b>We get in touch</b>Within 48 hours we message you for your names, date, wording and anything else we need.</span></li>'
      + '<li><span><b>Your design arrives by email</b>We make it, check it with you, then send the finished file by email, ready to print or share.</span></li>'
      + '</ol></div>'
      + '<div class="ws-pd-acc">'
      + '<details><summary>What you get</summary><div><p>Your ' + esc(kind.toLowerCase()) + ' in the ' + esc(d.name) + ' look, made with your details and sent as a file by email. Want it printed too? Tell us in your details and we’ll send a price.</p></div></details>'
      + '<details><summary>Changes</summary><div><p>We send you a draft before the final file, so you can ask for changes to the wording and details.</p></div></details>'
      + '<details><summary>Want something different?</summary><div><p>Our designers can change this design or draw one from scratch. <a href="' + esc(HELP_HREF) + '">Ask our designers</a>.</p></div></details>'
      + '</div></div></div></div>'
      + (more.length ? '<section class="ws-sec is-tight ws-edge"><div class="ws-in"><div class="ws-head"><h2 class="ws-h2 ws-wide">More in the ' + esc(theme.name || d.name) + ' look</h2>'
        + '<p class="ws-lead">Match every piece of your wedding.</p></div><ul class="ws-g ws-g4">' + more.map(designTile).join('') + '</ul></div></section>' : '')
      + help();
  }
  function startDesign() {
    var d = find(DESIGNS, q.get('d'));
    if (!d) return notFound('design');
    root.addEventListener('input', function (e) { var k = e.target.getAttribute && e.target.getAttribute('data-in'); if (k) P[k] = e.target.value; });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-photo]');
      if (b) { P.photo = +b.getAttribute('data-photo'); drawDesign(d); var t = root.querySelector('[data-photo="' + P.photo + '"]'); if (t) t.focus(); return; }
      if (e.target.closest('[data-pay]') && typeof openCheckout === 'function') {
        var kind = subOf(d).name || catOf(d).name || 'Wedding design';
        var added = openCheckout({
          order: { item: 'wedding-design', design: d.id, names: P.names.trim(), date: P.date.trim(), notes: P.notes.trim() },
          title: d.name + ': ' + kind,
          sub: 'Designed for you, sent by email' + (P.names.trim() ? ', for ' + P.names.trim() : ''),
          total: money(priceOf(d)), img: d.img ? img(d.img, 300) : '', href: designHref(d)
        });
        // Straight to paying: open the cart, where the checkout button is.
        var bag = document.querySelector('[data-cart-open]');
        if (added !== false && bag) bag.click();
      }
    });
    window.addEventListener('regionchange', function () { drawDesign(d); });
    drawDesign(d);
  }

  if (view === 'category') drawCategory();
  else if (view === 'list') startList();
  else if (view === 'design') startDesign();
})();
