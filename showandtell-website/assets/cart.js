// The cart, on every page (assets/header.js adds this file and assets/checkout.js).
// Every "Add to cart" button calls openCheckout({ order, title, sub, img }) as before; here that adds the
// product to the cart instead of paying for it straight away. The bag icon in the header opens the cart.
// The cart lives in the visitor's browser (localStorage 'stc-cart'). Prices are never kept here: the cart asks
// the site (/api/cart/quote, netlify/functions/cart-quote.mjs) each time it opens, so it always shows what
// the checkout will charge, in the visitor's currency. Checkout sends the whole cart as one order.
(function () {
  if (window.__stcCart) return;
  window.__stcCart = true;
  var KEY = 'stc-cart';
  var MAX_LINES = 20;

  var css = ''
    + '.ct{position:fixed;inset:0 0 0 auto;margin:0 0 0 auto;width:min(440px,100%);max-width:none;height:100%;max-height:none;padding:0;border:0;background:#FDFDFD;color:#1A0B45;box-shadow:-20px 0 60px rgba(26,11,69,.25);font-family:\'Jost\',Helvetica,Arial,sans-serif}'
    + '.ct::backdrop{background:rgba(26,11,69,.45)}'
    + '.ct[open]{display:flex;flex-direction:column}'
    + '.ct-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px;border-bottom:1px solid #E6E6E3}'
    + '.ct-head h2{margin:0;font-size:22px;font-weight:600}'
    + '.ct-x{width:44px;height:44px;border:0;border-radius:50%;background:#F4F0FF;color:#1A0B45;font-size:24px;cursor:pointer}'
    + '.ct-body{flex:1;overflow-y:auto;padding:6px 20px}'
    + '.ct-empty{display:flex;flex-direction:column;align-items:center;gap:14px;padding:60px 10px;text-align:center;font-size:17px;color:#4A3F6B}'
    + '.ct-line{display:grid;grid-template-columns:76px minmax(0,1fr) auto;gap:14px;padding:16px 0;border-bottom:1px solid #EFEDF5}'
    + '.ct-img{display:block;width:76px;height:76px;border-radius:12px;background:#F4F0FF;overflow:hidden}'
    + '.ct-img img{width:100%;height:100%;object-fit:contain;display:block}'
    + '.ct-info{display:flex;flex-direction:column;gap:4px;min-width:0}'
    + '.ct-title{font-size:16px;font-weight:600;line-height:1.3;color:#1A0B45;text-decoration:none}'
    + '.ct-title:hover{color:#5D1AFA}'
    + '.ct-sub{font-size:14px;line-height:1.4;color:#4A3F6B}'
    + '.ct-bad{font-size:14px;line-height:1.4;color:#8A1538}'
    + '.ct-row{display:flex;align-items:center;gap:14px;margin-top:6px}'
    + '.ct-step{display:inline-flex;align-items:center;border:1.5px solid #CFC6F2;border-radius:999px}'
    + '.ct-step button{width:34px;height:34px;border:0;background:none;color:#1A0B45;font-size:18px;cursor:pointer}'
    + '.ct-step button[disabled]{opacity:.35;cursor:default}'
    + '.ct-step span{min-width:22px;text-align:center;font-weight:600}'
    + '.ct-rm{border:0;background:none;padding:6px 0;color:#4A3F6B;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer}'
    + '.ct-price{font-size:16px;font-weight:600;white-space:nowrap}'
    + '.ct-foot{display:flex;flex-direction:column;gap:12px;padding:16px 20px 20px;border-top:1px solid #E6E6E3;background:#FFFFFF}'
    + '.ct-total{display:flex;justify-content:space-between;align-items:baseline;font-size:18px;font-weight:600}'
    + '.ct-total b{font-size:22px}'
    + '.ct-note{margin:0;font-size:13px;line-height:1.45;color:#4A3F6B}'
    + '.ct-err{margin:0;padding:10px 14px;border-radius:12px;background:#FFE3EC;color:#8A1538;font-size:14px;line-height:1.45}'
    + '.ct-go{min-height:54px;border:0;border-radius:999px;background:#5D1AFA;color:#FDFDFD;font:inherit;font-size:17px;font-weight:700;cursor:pointer}'
    + '.ct-go[disabled]{opacity:.5;cursor:not-allowed}'
    + '.ct-alt{display:flex;justify-content:space-between;gap:12px;font-size:14px}'
    + '.ct-alt a,.ct-alt button{border:0;background:none;padding:4px 0;color:#1A0B45;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer}'
    + '.ct-toast{position:fixed;z-index:100;left:50%;bottom:24px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:12px 14px 12px 18px;border-radius:999px;background:#1A0B45;color:#FFFFFF;font-family:\'Jost\',Helvetica,Arial,sans-serif;font-size:15px;box-shadow:0 12px 30px rgba(26,11,69,.3)}'
    + '.ct-toast button{min-height:38px;padding:0 16px;border:0;border-radius:999px;background:#E4EE3F;color:#1A0B45;font:inherit;font-weight:700;cursor:pointer}'
    + '.nav-cart{position:relative;border:0;background:none;cursor:pointer}'
    + '.nav-cart-count{position:absolute;top:4px;right:2px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#5D1AFA;color:#FFFFFF;font-size:11px;font-weight:700;line-height:18px;text-align:center;box-sizing:border-box}'
    + '.nav-cart-count[hidden]{display:none}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} count(); }
  function cap(t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); }
  function reg() { return typeof region === 'function' ? region() : 'ng'; }

  // How many things a line is: its qty, or the stickers in a single-stickers line.
  function many(line) {
    var o = line.order;
    if (o.item === 'single-stickers') return (o.picks || []).reduce(function (t, p) { return t + (Number(p.qty) || 0); }, 0);
    return Number(o.qty) || 1;
  }
  // Lines that can't take a quantity: a built tote and a wedding design are one of a kind, and single stickers are counted inside.
  function fixedQty(line) { return line.order.item === 'tote' || line.order.item === 'wedding-design' || line.order.item === 'single-stickers'; }
  function same(a, b) {
    if (a.item === 'single-stickers' || b.item === 'single-stickers') return a.item === b.item;
    if (a.item === 'tote' || b.item === 'tote' || a.item === 'wedding-design' || b.item === 'wedding-design') return false;
    var x = Object.assign({}, a), y = Object.assign({}, b);
    delete x.qty; delete y.qty;
    return JSON.stringify(x, Object.keys(x).sort()) === JSON.stringify(y, Object.keys(y).sort());
  }

  function count() {
    var n = load().reduce(function (t, l) { return t + many(l); }, 0);
    Array.prototype.forEach.call(document.querySelectorAll('[data-cart-count]'), function (el) {
      el.textContent = n > 99 ? '99+' : n;
      el.hidden = !n;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-cart-open]'), function (b) {
      b.setAttribute('aria-label', n ? 'Cart, ' + n + (n === 1 ? ' item' : ' items') : 'Cart, empty');
    });
  }

  // ---------- Adding ----------
  window.addToCart = function (o) {
    var c = load();
    var order = JSON.parse(JSON.stringify(o.order || {}));
    var had = c.filter(function (l) { return same(l.order, order); })[0];
    if (had && order.item === 'single-stickers') {
      (order.picks || []).forEach(function (p) {
        var hp = had.order.picks.filter(function (x) { return x.id === p.id; })[0];
        if (hp) hp.qty = Math.min(20, hp.qty + p.qty); else had.order.picks.push(p);
      });
      had.sub = had.order.picks.map(function (p) { return (p.qty > 1 ? p.qty + ' × ' : '') + (p.name || p.id); }).join(', ');
    } else if (had) {
      had.order.qty = Math.min(10, (Number(had.order.qty) || 1) + (Number(order.qty) || 1));
    } else {
      if (c.length >= MAX_LINES) { toast('Your cart is full. Please check out first.'); return false; }
      c.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), order: order, title: o.title || 'Item', sub: o.sub || '',
        img: o.img || '', href: o.href || (location.pathname.replace(/^\//, '') + location.search) });
    }
    save(c);
    toast((o.title || 'It') + ' is in your cart.');
    return true;
  };
  // Every buy button on the site already calls openCheckout: now it adds to the cart.
  window.openCheckout = window.addToCart;

  var toastEl, toastTimer;
  function toast(text) {
    if (toastEl) toastEl.remove();
    toastEl = document.createElement('div');
    toastEl.className = 'ct-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.innerHTML = '<span>' + esc(text) + '</span><button type="button" data-cart-open>View cart</button>';
    document.body.appendChild(toastEl);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toastEl) { toastEl.remove(); toastEl = null; } }, 4500);
  }

  // ---------- The cart panel ----------
  var panel, quote = null, asked = 0;
  function openCart() {
    if (toastEl) { toastEl.remove(); toastEl = null; }
    if (!panel) {
      panel = document.createElement('dialog');
      panel.className = 'ct';
      panel.setAttribute('aria-labelledby', 'ct-h');
      document.body.appendChild(panel);
      panel.addEventListener('click', function (e) { if (e.target === panel) panel.close(); });
    }
    draw();
    if (!panel.open) panel.showModal();
    ask();
  }
  window.openCart = openCart;

  // Ask the site what everything costs now. Locally (no server) the cart still works, without prices.
  function ask() {
    var c = load(), me = ++asked;
    if (!c.length) { quote = null; draw(); return; }
    quote = 'loading'; draw();
    fetch('/api/cart/quote', { method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ region: reg(), items: c.map(function (l) { return l.order; }) }) })
      .then(function (r) { return r.json(); })
      .then(function (q) { if (me === asked) { quote = q && q.lines ? q : { failed: true }; draw(); } })
      .catch(function () { if (me === asked) { quote = { failed: true }; draw(); } });
  }

  function waLink(c) {
    var text = "Hi Show and Tell! I'd like to order:\n" + c.map(function (l) {
      var n = many(l);
      return '- ' + l.title + (l.sub ? ' (' + l.sub + ')' : '') + (n > 1 && !fixedQty(l) ? ' × ' + n : '');
    }).join('\n') + (typeof regionNote === 'function' ? regionNote() : '');
    return 'https://wa.me/' + (typeof WHATSAPP_NUMBER === 'string' ? WHATSAPP_NUMBER : '2347057776753') + '?text=' + encodeURIComponent(text);
  }

  function draw() {
    if (!panel) return;
    var c = load(), n = c.reduce(function (t, l) { return t + many(l); }, 0);
    var q = quote && quote.lines && quote.lines.length === c.length ? quote : null;
    var head = '<div class="ct-head"><h2 id="ct-h">Your cart' + (n ? ' (' + n + ')' : '') + '</h2><button type="button" class="ct-x" data-cart-close aria-label="Close the cart">×</button></div>';
    if (!c.length) {
      panel.innerHTML = head + '<div class="ct-body"><div class="ct-empty"><p style="margin:0">Your cart is empty.</p>'
        + '<a class="ct-go" style="display:inline-flex;align-items:center;padding:0 28px;text-decoration:none" href="all-products.html">Start shopping</a></div></div>';
      return;
    }
    var body = c.map(function (l, i) {
      var line = q ? q.lines[i] : null;
      var k = many(l);
      return '<div class="ct-line">'
        + '<a class="ct-img" href="' + esc(l.href) + '">' + (l.img ? '<img src="' + esc(l.img) + '" alt="" loading="lazy">' : '') + '</a>'
        + '<div class="ct-info"><a class="ct-title" href="' + esc(l.href) + '">' + esc(l.title) + '</a>'
        // The site's own description once prices are in (it follows the quantity), the product page's until then
        + ((line && line.ok && line.detail) || l.sub ? '<span class="ct-sub">' + esc(line && line.ok && line.detail ? cap(line.detail) : l.sub) + '</span>' : '')
        + (line && !line.ok ? '<span class="ct-bad">' + esc(line.error) + '</span>' : '')
        + '<div class="ct-row">'
        + (fixedQty(l) ? '' : '<span class="ct-step"><button type="button" data-cart-qty="' + i + '" data-d="-1" aria-label="One less"' + (k <= 1 ? ' disabled' : '') + '>−</button><span>' + k + '</span><button type="button" data-cart-qty="' + i + '" data-d="1" aria-label="One more"' + (k >= 10 ? ' disabled' : '') + '>+</button></span>')
        + '<button type="button" class="ct-rm" data-cart-rm="' + i + '">Remove</button></div></div>'
        + '<span class="ct-price">' + (line && line.ok ? esc(line.priceText) : quote === 'loading' ? '…' : '') + '</span>'
        + '</div>';
    }).join('');
    var ready = q && q.ok;
    var bad = q ? q.lines.filter(function (x) { return !x.ok; }).length : 0;
    var err = bad ? (bad === 1 ? 'One thing in your cart' : bad + ' things in your cart') + ' can’t be paid for online. Remove ' + (bad === 1 ? 'it' : 'them') + ' to check out, or order everything on WhatsApp.'
      : q && !q.ok ? (q.error || 'Something in your cart can’t be paid for online right now.')
      : quote && quote.failed ? 'We couldn’t check the prices just now. You can still order on WhatsApp.' : '';
    panel.innerHTML = head + '<div class="ct-body">' + body + '</div>'
      + '<div class="ct-foot">'
      + '<div class="ct-total"><span>Total</span><b>' + (q ? esc(q.totalText) : quote === 'loading' ? '…' : '') + '</b></div>'
      + (c.every(function (l) { return l.order.item === 'wedding-design'; })
        ? '<p class="ct-note">Nothing to deliver: after you pay, we get in touch for your details and send your design by email.</p>'
        : '<p class="ct-note">Delivery is paid separately: after you pay, we message you on WhatsApp with the fee, or to arrange pickup.</p>')
      + (err ? '<p class="ct-err" role="alert">' + esc(err) + '</p>' : '')
      + '<button type="button" class="ct-go" data-cart-checkout' + (ready ? '' : ' disabled') + '>' + (ready ? 'Checkout · ' + esc(q.totalText) : 'Checkout') + '</button>'
      + '<div class="ct-alt"><button type="button" data-cart-close>Keep shopping</button><a href="' + esc(waLink(c)) + '" target="_blank" rel="noopener">Order on WhatsApp instead</a></div>'
      + '</div>';
  }

  function change(fn) { var c = load(); fn(c); save(c); draw(); ask(); }

  document.addEventListener('click', function (e) {
    var t;
    if (e.target.closest('[data-cart-open]')) { e.preventDefault(); openCart(); return; }
    if (e.target.closest('[data-cart-close]')) { if (panel) panel.close(); return; }
    if ((t = e.target.closest('[data-cart-qty]'))) {
      var i = Number(t.getAttribute('data-cart-qty')), d = Number(t.getAttribute('data-d'));
      change(function (c) { if (c[i]) c[i].order.qty = Math.max(1, Math.min(10, (Number(c[i].order.qty) || 1) + d)); });
      return;
    }
    if ((t = e.target.closest('[data-cart-rm]'))) {
      var j = Number(t.getAttribute('data-cart-rm'));
      change(function (c) { c.splice(j, 1); });
      return;
    }
    if (e.target.closest('[data-cart-checkout]')) {
      var c = load(), n = c.reduce(function (s, l) { return s + many(l); }, 0);
      if (!quote || !quote.ok || typeof openDetails !== 'function') return;
      panel.close();
      openDetails({
        order: { items: c.map(function (l) { return l.order; }), returnTo: location.pathname },
        title: n + (n === 1 ? ' item' : ' items'),
        sub: c.map(function (l) { return l.title; }).join(', '),
        total: quote.totalText
      });
    }
  });
  window.addEventListener('regionchange', function () { if (panel && panel.open) ask(); });
  // A paid order was this cart: empty it.
  window.addEventListener('orderpaid', function () { save([]); if (panel) draw(); });
  // Another tab changed the cart
  window.addEventListener('storage', function (e) { if (e.key === KEY) { count(); if (panel && panel.open) { draw(); ask(); } } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', count); else count();
  try { if (new URLSearchParams(location.search).get('cart') === 'open') openCart(); } catch (e) {}
})();
