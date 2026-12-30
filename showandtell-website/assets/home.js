// The homepage: fills the product rows from assets/catalog.js (HOME and the
// 'new-arrivals' list) with live NGN/EUR prices, runs the New arrivals pager,
// and sends the club and newsletter forms to Netlify Forms.

// The WhatsApp number is WHATSAPP_NUMBER in assets/header.js.

(function () {
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function tile(it) {
    var shape = it.group === 'Cards' ? 'is-card' : (it.group === 'Designs' ? 'is-design' : 'is-blank');
    var kind = it.group === 'Tote bags' ? it.cat : it.kind; // Story kits show 'Story kit · N left'
    var badges = badgesOf(it.id);
    return '<li><a class="ptile" href="' + esc(it.href) + '">'
      + '<span class="ptile-img ' + shape + (it.bg ? ' has-bg" style="background:' + esc(it.bg) : '') + '">'
      + (badges.length ? '<span class="ptile-badge">' + esc(badges.join(' | ')) + '</span>' : '')
      + '<img src="' + esc(imgAt(it.img, 600)) + '" alt="" loading="lazy"></span>'
      + '<span class="ptile-info"><span class="ptile-text"><span class="ptile-kind">' + esc(kind) + '</span>'
      + '<span class="ptile-name">' + esc(it.name) + '</span></span>'
      + '<span class="ptile-price">' + tilePrice(it) + '</span></span>'
      + '</a></li>';
  }

  var LISTS = {
    forHer: function () { return HOME.forHer; },
    forCouples: function () { return HOME.forCouples; },
    newArrivals: function () { return COLLECTIONS['new-arrivals'].items; }
  };

  // Keeps the light homepage copy (images/home/) already in the page when it is the same picture,
  // so the browser doesn't download a second, bigger copy. Otherwise loads a resized one.
  function setImg(img, src, width) {
    if (!img || !src) return;
    var name = src.split('/').pop().replace(/\.\w+$/, '');
    var now = (img.getAttribute('src') || '').split('/').pop().replace(/\.\w+$/, '');
    if (name !== now) img.src = imgAt(src, width);
  }

  function render() {
    var els = document.querySelectorAll('[data-list]');
    for (var i = 0; i < els.length; i++) {
      els[i].innerHTML = catalogItems(LISTS[els[i].getAttribute('data-list')]()).map(tile).join('');
    }
    var pun = catalogItem(HOME.punCard);
    var card = document.querySelector('[data-pun-card]');
    if (pun && card) {
      card.href = pun.href;
      setImg(card.querySelector('img'), pun.img, 600);
      card.querySelector('[data-pun-name]').textContent = pun.name;
      card.querySelector('[data-pun-price]').textContent = pun.price == null ? 'Price coming soon' : money(pun.price);
    }
    storyKit();
    pager();
  }

  // Story Kits: the hero panel and the band further down both show the first kit in STORY_KITS,
  // with its live price and stock.
  function storyKit() {
    var boxes = document.querySelectorAll('[data-kit-feature], [data-kit-hero]');
    if (typeof STORY_KITS === 'undefined' || !STORY_KITS.length) { boxes.forEach(function (b) { b.hidden = true; }); return; }
    var k = STORY_KITS[0], n = kitLeft(k), price = priceFor(k.priceKey);
    var href = 'story-kit.html?kit=' + encodeURIComponent(k.id);
    function set(box, sel, text) { var el = box.querySelector(sel); if (el) el.textContent = text; }
    boxes.forEach(function (box) {
      if (box.matches('a')) box.href = href;
      box.querySelectorAll('a').forEach(function (a) { a.href = href; });
      set(box, '[data-kit-name]', k.name);
      set(box, '[data-kit-edition]', k.edition);
      var pe = box.querySelector('[data-kit-price]'); if (pe) pe.innerHTML = price == null ? 'Price coming soon' : priceHtml(k.priceKey, true);
      set(box, '[data-kit-left]', n ? 'Only ' + n + ' left' : 'Sold out');
      set(box, '[data-kit-link]', n ? 'Shop the kit' : 'See the kit');
      [0, 1].forEach(function (i) { var g = k.gallery[i], img = box.querySelector('[data-kit-img="' + i + '"]'); if (g && img) { setImg(img, g.src, img.loading === 'lazy' ? 800 : 1000); if (g.alt && img.alt) img.alt = g.alt; } });
    });
  }

  // New arrivals: one bar per screenful of products; tap a bar to scroll there.
  var row = document.querySelector('.product-row');
  var bars = document.querySelector('[data-pager]');
  function pages() { return row ? Math.max(1, Math.round(row.scrollWidth / row.clientWidth)) : 1; }
  function current() { return Math.round(row.scrollLeft / row.clientWidth); }
  function pager() {
    if (!row || !bars) return;
    var n = pages();
    if (n < 2) { bars.innerHTML = ''; return; }
    var html = '';
    for (var i = 0; i < n; i++) html += '<button type="button" data-page="' + i + '" aria-label="New arrivals, page ' + (i + 1) + ' of ' + n + '"></button>';
    bars.innerHTML = html;
    mark();
  }
  function mark() {
    var b = bars.querySelectorAll('button'), c = current();
    for (var i = 0; i < b.length; i++) b[i].setAttribute('aria-current', i === c ? 'true' : 'false');
  }
  if (row && bars) {
    bars.addEventListener('click', function (e) {
      var b = e.target.closest('[data-page]');
      if (b) row.scrollTo({ left: Number(b.getAttribute('data-page')) * row.clientWidth, behavior: 'smooth' });
    });
    row.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    window.addEventListener('resize', pager);
  }

  // WhatsApp buttons on the page (the footer's own link is set in assets/footer.js).
  var wa = document.querySelectorAll('[data-whatsapp]');
  for (var w = 0; w < wa.length; w++) {
    wa[w].href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent("Hi Show and Tell! I'd like to place an order.");
  }

  // Club sign-ups go to Netlify Forms (see them under Forms in the Netlify dashboard).
  // The footer's newsletter form is handled by assets/footer.js.
  // Without JavaScript the forms still post, and Netlify shows its own thank-you page.
  var forms = document.querySelectorAll('form[data-signup]');
  for (var f = 0; f < forms.length; f++) {
    forms[f].addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.currentTarget, status = form.querySelector('.form-status'), btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      }).then(function (res) {
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = form.getAttribute('name') === 'club' ? 'Welcome to the club! Look out for our first email.' : 'Thanks, you’re on the list.';
      }).catch(function () {
        status.textContent = 'Sorry, that didn’t go through. Please try again in a moment.';
      }).then(function () { btn.disabled = false; });
    });
  }

  window.addEventListener('regionchange', render);
  render();

  // Hero: show the kit photo first, then fade to the video of the kit being made.
  // Skipped on Data Saver, 2G connections and Reduce Motion: they keep the photo.
  (function () {
    var v = document.querySelector('[data-kit-video]');
    if (!v || !v.play) return;
    var c = navigator.connection || {};
    if (c.saveData || /2g/.test(c.effectiveType || '')) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var shown = Date.now(), ready = false, waited = false;
    function go() {
      if (!ready || !waited) return;
      var p = v.play();
      if (p && p.catch) p.catch(function () {}); // the browser said no: the photo stays
    }
    v.addEventListener('playing', function () { v.classList.add('is-on'); }, { once: true });
    v.addEventListener('canplaythrough', function () { ready = true; go(); }, { once: true });
    function start() {
      v.preload = 'auto';
      v.src = v.getAttribute('data-kit-video');
      v.load();
      // Keep the photo up for at least 2.5 seconds.
      setTimeout(function () { waited = true; go(); }, Math.max(0, 2500 - (Date.now() - shown)));
    }
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  })();
})();
