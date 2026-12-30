// Sticker packs page (stickers.html): the "What's inside" tabs, sticker grid and sticker details,
// the "See what's inside" buttons on each pack, and the WhatsApp order button.

// ---------- Your stickers ----------
// The stickers themselves (name, story) are in STICKER_LIST in assets/catalog.js.
var STICKERS = {};
STICKER_LIST.forEach(function (x) { STICKERS[x.id] = x; });

// The packs, in the order they show on the page. items are sticker keys from STICKERS above.
// The pack cards themselves (name, line, picture) are in stickers.html.
var PACKS = [
  { id: 'lagos-life', name: "Lagos Life", bg: '#FFC531', fg: '#1A0B45',
    items: ["danfo", "lagos-taxi", "okada", "brt", "street", "las-gidi", "generator", "gmg", "cowry", "vendor"] },
  { id: 'japa-1', name: "Japa Edition 1", bg: '#0A4C35', fg: '#F6F1E7',
    items: ["japa", "lagos-stamp", "abuja-stamp", "zuma", "city-gate", "theatre", "not-yelling", "eko-o-ni-baje", "no-condition", "no-wahala"] },
  { id: 'japa-2', name: "Japa Edition 2", bg: '#FF8FCF', fg: '#1A0B45',
    items: ["danfo", "las-gidi", "jollof", "suya", "meat-pie", "vhs", "detty", "money-spray", "wahala", "stargirl"] }
];
// Packs deleted in the portal come off the page. With none left, both pack sections go and the single stickers stay.
(function () {
  var left = PACKS.filter(function (p) { return !isOffShop('stickers-' + p.id); });
  PACKS.forEach(function (p) {
    var a = document.querySelector('.sk-pack [data-pick="' + p.id + '"]');
    if (a && left.indexOf(p) < 0) a.closest('.sk-pack').hidden = true;
  });
  if (left.length) PACKS = left;
  else ['#packs', '#inside', '.sk-order'].forEach(function (x) { var el = document.querySelector(x); if (el) el.hidden = true; });
})();
// ---------- End of stickers ----------

(function () {
  var IMG = 'images/stickers/';
  var tabsEl = document.querySelector('[data-tabs]');
  var gridEl = document.querySelector('[data-grid]');
  var detail = document.querySelector('[data-detail]');
  var orderBtn = document.querySelector('[data-order]');
  if (!tabsEl || !gridEl || !detail) return;

  // While sticker packs can't be bought (OPEN_NOW / SHOP_OPEN in assets/header.js), the order button
  // says SOON_LABEL, greyed out, like every other order button on the site. When they can, it opens the
  // checkout (assets/checkout.js) for the pack picked in "What's inside", paid with Flutterwave.
  var orderWa = null;
  if (orderBtn && typeof isOpen === 'function' && isOpen('stickers') && typeof openCheckout === 'function') {
    orderWa = document.createElement('p');
    orderWa.className = 'sk-order-wa';
    var box = document.createElement('div');
    box.className = 'sk-order-buy';
    orderBtn.parentNode.insertBefore(box, orderBtn);
    box.appendChild(orderBtn);
    box.appendChild(orderWa);
    orderBtn.removeAttribute('target');
    orderBtn.setAttribute('role', 'button');
    orderBtn.addEventListener('click', function (e) {
      var price = priceFor('stickerPack');
      if (price == null) return; // no price here yet: the link goes to WhatsApp
      e.preventDefault();
      var pack = packById(state.pack);
      openCheckout({ order: { item: 'stickers', pack: pack.id, qty: 1 }, title: pack.name + ' sticker pack', sub: '10 stickers + a free logo sticker', total: money(price), img: 'images/stickers/card-' + pack.id + '.webp' });
    });
  } else if (orderBtn && typeof isOpen === 'function' && !isOpen('stickers')) {
    var soon = document.createElement('div');
    soon.className = 'sk-soon';
    orderBtn.parentNode.replaceChild(soon, orderBtn);
    orderBtn.removeAttribute('href');
    orderBtn.removeAttribute('target');
    orderBtn.setAttribute('aria-disabled', 'true');
    orderBtn.textContent = SOON_LABEL;
    soon.appendChild(orderBtn);
    orderBtn = null;
  }

  var state = { pack: PACKS[0].id, sticker: PACKS[0].items[0] };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function packById(id) {
    for (var i = 0; i < PACKS.length; i++) if (PACKS[i].id === id) return PACKS[i];
    return PACKS[0];
  }
  function packsWith(key) {
    return PACKS.filter(function (p) { return p.items.indexOf(key) >= 0; }).map(function (p) { return p.name; });
  }

  function draw() {
    var pack = packById(state.pack);
    var key = pack.items.indexOf(state.sticker) >= 0 ? state.sticker : pack.items[0];
    var s = STICKERS[key];

    tabsEl.innerHTML = PACKS.map(function (p) {
      var on = p.id === pack.id;
      return '<li><button type="button" class="sk-tab' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-pick="' + p.id + '">'
        + '<span class="sk-tab-dot" style="background: ' + p.bg + '"></span>' + esc(p.name) + '</button></li>';
    }).join('');

    gridEl.setAttribute('aria-label', pack.name + ' stickers');
    gridEl.innerHTML = pack.items.map(function (k) {
      var on = k === key;
      return '<li><button type="button" class="sk-tile' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-sticker="' + k + '">'
        + '<img src="' + IMG + k + '.webp" alt=""><span>' + esc(STICKERS[k].name) + '</span></button></li>';
    }).join('');

    detail.style.background = pack.bg;
    detail.style.color = pack.fg;
    var img = detail.querySelector('[data-detail-img]');
    img.src = IMG + key + '.webp';
    img.alt = s.name + ' sticker';
    detail.querySelector('[data-detail-name]').textContent = s.name;
    detail.querySelector('[data-detail-story]').textContent = s.story;
    detail.querySelector('[data-detail-packs]').innerHTML = '<span>In</span>' + packsWith(key).map(function (n) {
      return '<span class="sk-pill">' + esc(n) + '</span>';
    }).join('');

    if (orderBtn) {
      var text = "Hi Show and Tell! I'd like to order the " + pack.name + ' sticker pack.';
      var wa = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text + regionNote());
      var price = priceFor('stickerPack');
      if (orderWa && price != null) {
        orderBtn.href = '#';
        orderBtn.textContent = 'Add the ' + pack.name + ' pack to cart · ' + money(price);
        orderWa.innerHTML = 'Add it, keep shopping, then pay for everything at once. Or <a href="' + esc(wa) + '" target="_blank" rel="noopener">order on WhatsApp</a>.';
      } else {
        orderBtn.href = wa;
        orderBtn.setAttribute('target', '_blank');
        orderBtn.textContent = 'Order on WhatsApp';
      }
    }
  }

  document.addEventListener('click', function (e) {
    var pick = e.target.closest('[data-pick]');
    if (pick) {
      var p = packById(pick.getAttribute('data-pick'));
      state.pack = p.id;
      state.sticker = p.items[0];
      draw();
      return; // the pack cards' links still scroll down to "What's inside"
    }
    var tile = e.target.closest('[data-sticker]');
    if (tile) {
      state.sticker = tile.getAttribute('data-sticker');
      draw();
      // On phones the details sit under the grid, so bring them into view
      if (window.matchMedia('(max-width: 1000px)').matches) detail.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
  window.addEventListener('regionchange', draw);
  draw();
})();

// ---------- Single stickers ----------
// Every design in STICKER_LIST, priced 'sticker' each (assets/prices.js). Tap a sticker for a close-up,
// add as many as you like, then pay online (assets/checkout.js) or order on WhatsApp from the bar at the bottom.
// A link like stickers.html?sticker=danfo opens that sticker's close-up.
(function () {
  var grid = document.querySelector('[data-singles]');
  if (!grid || typeof STICKER_LIST === 'undefined') return;
  var IMG = 'images/stickers/';
  var SAVED = 'stc-sticker-picks';
  var filtersEl = document.querySelector('[data-sfilters]');
  var bar = document.querySelector('[data-sbar]');
  var dlg = document.querySelector('[data-sdlg]');
  var addCurrent = document.querySelector('[data-add-current]');
  var picks = {};
  try { picks = JSON.parse(localStorage.getItem(SAVED)) || {}; } catch (e) {}
  Object.keys(picks).forEach(function (k) { if (!STICKERS[k] || !(picks[k] > 0)) delete picks[k]; });
  var filter = 'all', viewing = null;

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function price() { return priceFor('sticker'); }
  function canBuy() { return price() != null && typeof isOpen === 'function' && isOpen('stickers') && typeof openCheckout === 'function'; }
  function packsOf(id) { return PACKS.filter(function (p) { return p.items.indexOf(id) >= 0; }); }
  function bgOf(id) { var p = packsOf(id)[0]; return p ? p.bg : '#F4F4F2'; }
  function shown() {
    if (filter === 'all') return STICKER_LIST;
    var pack = PACKS.filter(function (p) { return p.id === filter; })[0];
    return STICKER_LIST.filter(function (s) { return pack.items.indexOf(s.id) >= 0; });
  }
  function total() { return Object.keys(picks).reduce(function (t, k) { return t + picks[k]; }, 0); }
  function save() { try { localStorage.setItem(SAVED, JSON.stringify(picks)); } catch (e) {} }
  function setQty(id, n) {
    n = Math.max(0, Math.min(20, n));
    if (n) picks[id] = n; else delete picks[id];
    save(); draw();
  }
  function stepper(id) {
    var n = picks[id] || 0, name = esc(STICKERS[id].name);
    return n
      ? '<div class="sk-step"><button type="button" data-sminus="' + id + '" aria-label="One less ' + name + '">−</button><span>' + n + ' added</span><button type="button" data-splus="' + id + '" aria-label="One more ' + name + '">+</button></div>'
      : '<button type="button" class="sk-sadd" data-splus="' + id + '">Add' + (price() != null ? ' · ' + esc(money(price())) : '') + '</button>';
  }
  function waLink() {
    var list = Object.keys(picks).map(function (k) { return (picks[k] > 1 ? picks[k] + ' × ' : '') + STICKERS[k].name; });
    var text = list.length ? "Hi Show and Tell! I'd like these single stickers: " + list.join(', ') + '.' : "Hi Show and Tell! I'd like to order some single stickers.";
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text + regionNote());
  }

  function draw() {
    var p = price();
    // Hide the "or ₦1,000 a sticker" bits while the sticker has no price in this currency.
    document.querySelectorAll('[data-singles-note]').forEach(function (el) { el.hidden = p == null; });
    if (addCurrent) addCurrent.hidden = p == null;

    filtersEl.innerHTML = [{ id: 'all', name: 'All stickers', bg: '#FFFFFF' }].concat(PACKS).map(function (f) {
      var on = f.id === filter;
      return '<li><button type="button" class="sk-tab' + (on ? ' is-on' : '') + '" aria-pressed="' + on + '" data-sfilter="' + f.id + '">'
        + '<span class="sk-tab-dot" style="background: ' + f.bg + '"></span>' + esc(f.name) + '</button></li>';
    }).join('');

    grid.innerHTML = shown().map(function (s) {
      var n = picks[s.id] || 0;
      return '<li class="sk-scard' + (n ? ' is-picked' : '') + '">'
        + '<button type="button" class="sk-sview" data-sview="' + s.id + '" aria-label="See the ' + esc(s.name) + ' sticker up close">'
        + '<img src="' + IMG + s.id + '.webp" alt="" loading="lazy">' + (n ? '<span class="sk-scount">' + n + '</span>' : '') + '</button>'
        + '<div class="sk-sinfo"><span class="sk-sname">' + esc(s.name) + '</span>' + stepper(s.id) + '</div></li>';
    }).join('');

    var n = total();
    bar.hidden = !n;
    if (n) {
      bar.querySelector('[data-sbar-sum]').textContent = n + (n === 1 ? ' sticker' : ' stickers') + (p != null ? ' · ' + money(p * n) : '');
      bar.querySelector('[data-swa]').href = waLink();
      bar.querySelector('[data-sbuy]').hidden = !canBuy();
    }
    if (viewing) drawDialog();
  }

  function drawDialog() {
    var s = STICKERS[viewing];
    dlg.querySelector('[data-sdlg-art]').style.background = bgOf(viewing);
    var img = dlg.querySelector('[data-sdlg-img]');
    img.src = IMG + viewing + '.webp'; img.alt = s.name + ' sticker';
    dlg.querySelector('[data-sdlg-name]').textContent = s.name;
    dlg.querySelector('[data-sdlg-story]').textContent = s.story;
    dlg.querySelector('[data-sdlg-packs]').innerHTML = '<span>In</span>' + packsOf(viewing).map(function (p) { return '<span class="sk-pill">' + esc(p.name) + '</span>'; }).join('');
    dlg.querySelector('[data-sdlg-buy]').innerHTML = (price() != null ? '<span class="sk-sdlg-price">' + esc(money(price())) + '</span>' : '<span>Ask us on WhatsApp for the price.</span>') + stepper(viewing);
  }
  function openView(id) {
    if (!STICKERS[id]) return;
    viewing = id; drawDialog();
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  }
  function step(d) {
    var list = shown(), i = list.map(function (s) { return s.id; }).indexOf(viewing);
    if (i < 0) list = STICKER_LIST, i = list.map(function (s) { return s.id; }).indexOf(viewing);
    openView(list[(i + d + list.length) % list.length].id);
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-sfilter]'))) { filter = t.getAttribute('data-sfilter'); draw(); return; }
    if ((t = e.target.closest('[data-sview]'))) { openView(t.getAttribute('data-sview')); return; }
    if ((t = e.target.closest('[data-splus]'))) { var id = t.getAttribute('data-splus'); setQty(id, (picks[id] || 0) + 1); return; }
    if ((t = e.target.closest('[data-sminus]'))) { var id2 = t.getAttribute('data-sminus'); setQty(id2, (picks[id2] || 0) - 1); return; }
    if ((t = e.target.closest('[data-snav]'))) { step(Number(t.getAttribute('data-snav'))); return; }
    if (e.target.closest('[data-sclose]') || e.target === dlg) { dlg.close(); return; }
    if (e.target.closest('[data-sclear]')) { picks = {}; save(); draw(); return; }
    if (e.target.closest('[data-add-current]')) {
      // The sticker showing in "What's inside": its picture is images/stickers/<id>.webp
      var m = /([^\/]+)\.webp$/.exec(document.querySelector('[data-detail-img]').getAttribute('src') || '');
      if (m && STICKERS[m[1]]) { setQty(m[1], (picks[m[1]] || 0) + 1); addCurrent.textContent = 'Added. ' + total() + ' in your picks'; setTimeout(function () { addCurrent.innerHTML = 'Add just this one · ' + esc(money(price())); }, 1600); }
      return;
    }
    if (e.target.closest('[data-sbuy]')) {
      var list = Object.keys(picks).map(function (k) { return { id: k, qty: picks[k] }; }), n = total();
      // Into the cart as one line (assets/cart.js); the picks start again for the next lot.
      var added = openCheckout({ order: { item: 'single-stickers', picks: list.map(function (x) { return { id: x.id, qty: x.qty, name: STICKERS[x.id].name }; }) }, title: 'Single stickers',
        sub: list.map(function (x) { return (x.qty > 1 ? x.qty + ' × ' : '') + STICKERS[x.id].name; }).join(', '), total: money(price() * n), img: IMG + list[0].id + '.webp', href: 'stickers.html#singles' });
      if (added !== false && typeof addToCart === 'function') { picks = {}; save(); draw(); }
    }
  });
  if (dlg) dlg.addEventListener('close', function () { viewing = null; });
  document.addEventListener('keydown', function (e) {
    if (!viewing) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  window.addEventListener('regionchange', draw);
  // A paid order empties the picks
  window.addEventListener('orderpaid', function () { picks = {}; save(); draw(); });
  draw();
  try { var want = new URLSearchParams(location.search).get('sticker'); if (want) openView(want); } catch (e) {}
})();
