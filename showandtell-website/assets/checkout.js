// Checkout for things paid online with Flutterwave. Loaded on every page (assets/header.js adds it).
// openDetails({ order, title, sub, total }) opens a small form for the buyer's details, then sends them to
// Flutterwave's payment page. The cart (assets/cart.js) calls it with order = { items: [...], returnTo }.
// The product pages call openCheckout(...), which the cart turns into "add to cart". order is what the server needs to know: { card, envelope } for a card, or
// { item: 'sketchbook', book, qty, gift } for sketchbooks. When they come back (?paid=<order id>), this
// checks the payment with the site (netlify/functions/order-confirm.mjs) and shows the result.
(function () {
  if (window.__stcCheckout) return; // loaded twice on pages that also list it themselves
  window.__stcCheckout = true;
  var css = ''
    + '.ck{border:0;padding:0;border-radius:20px;width:min(520px,calc(100% - 24px));max-height:calc(100% - 24px);color:#1A0B45;background:#FDFDFD;box-shadow:0 30px 80px rgba(26,11,69,.35);font-family:\'DM Sans\',Helvetica,Arial,sans-serif;font-size:16px}'
    + '.ck::backdrop{background:rgba(26,11,69,.55)}'
    + '.ck [hidden]{display:none!important}'
    + '.ck form,.ck .ck-msg{display:flex;flex-direction:column;gap:16px;padding:26px 24px 24px}'
    + '.ck h2{margin:0;font-size:26px;line-height:1.15}'
    + '.ck-sum{display:flex;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:14px;background:#F4F0FF;font-size:15px}'
    + '.ck-sum b{font-size:18px;white-space:nowrap}'
    + '.ck label,.ck legend{display:flex;flex-direction:column;gap:6px;font-size:15px;font-weight:700}'
    + '.ck input[type=text],.ck input[type=email],.ck input[type=tel],.ck textarea{min-height:48px;padding:10px 14px;border-radius:12px;border:2px solid #E3DCF7;font:inherit;font-weight:400;color:#1A0B45;background:#FFF}'
    + '.ck textarea{min-height:76px;resize:vertical}'
    + '.ck input:focus,.ck textarea:focus{outline:none;border-color:#5D1AFA}'
    + '.ck fieldset{margin:0;padding:0;border:0;display:flex;flex-direction:column;gap:8px}'
    + '.ck-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}'
    + '.ck-opt{flex-direction:row!important;align-items:center;gap:10px!important;min-height:52px;padding:0 14px;border-radius:12px;border:2px solid #E3DCF7;cursor:pointer;font-weight:700}'
    + '.ck-opt:has(input:checked){border-color:#5D1AFA;background:#F4F0FF}'
    + '.ck-opt input{accent-color:#5D1AFA;width:18px;height:18px;margin:0}'
    + '.ck small{font-size:13px;font-weight:400;color:#3B2E6B;line-height:1.45}'
    + '.ck-err{margin:0;padding:10px 14px;border-radius:12px;background:#FFE3EC;color:#8A1538;font-size:14px}'
    + '.ck-go{min-height:56px;border:0;border-radius:999px;background:#5D1AFA;color:#FDFDFD;font:inherit;font-size:17px;font-weight:700;cursor:pointer}'
    + '.ck-go[disabled]{opacity:.6;cursor:wait}'
    + '.ck-x{align-self:center;min-height:44px;border:0;background:none;color:#3B2E6B;font:inherit;font-size:15px;text-decoration:underline;cursor:pointer}'
    + '.ck-msg p{margin:0;font-size:16px;line-height:1.55}'
    + '.ck-skip{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;padding:12px 14px;border-radius:14px;border:2px dashed #CFC6F2;font-size:14px;color:#3B2E6B}'
    + '.ck-skip button{border:0;background:none;padding:6px 0;color:#5D1AFA;font:inherit;font-size:15px;font-weight:700;text-decoration:underline;cursor:pointer}'
    + '@media (max-width:480px){.ck-two{grid-template-columns:1fr}}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function dialog(html) {
    var d = document.createElement('dialog');
    d.className = 'ck';
    d.innerHTML = html;
    document.body.appendChild(d);
    d.addEventListener('close', function () { d.remove(); });
    d.showModal();
    return d;
  }
  var SAVED = 'stc-checkout-details';
  function saved() { try { return JSON.parse(localStorage.getItem(SAVED)) || {}; } catch (e) { return {}; } }

  window.openDetails = function (o) {
    var me = saved();
    // Only wedding designs in the cart: nothing to deliver, so no delivery or address (they're sent by email).
    var list = o.order && Array.isArray(o.order.items) ? o.order.items : [o.order || {}];
    var digital = list.length > 0 && list.every(function (x) { return x && x.item === 'wedding-design'; });
    var d = dialog(
      '<form novalidate>'
      + '<h2 class="disp">Your details</h2>'
      + '<div class="ck-sum"><span>' + esc(o.title) + '<br><small>' + esc(o.sub) + '</small></span><b>' + esc(o.total) + '</b></div>'
      + '<div class="ck-skip"><span data-skip-text>In a hurry? Only your email is needed.</span><button type="button" data-skip>Skip the rest</button></div>'
      + '<label data-full>Your name<input type="text" name="name" autocomplete="name" maxlength="80" required value="' + esc(me.name) + '"></label>'
      + '<label>Email<input type="email" name="email" autocomplete="email" maxlength="200" required value="' + esc(me.email) + '"><small>We email your receipt here.</small></label>'
      + '<label data-full>WhatsApp number<input type="tel" name="phone" autocomplete="tel" maxlength="30" required placeholder="With country code, e.g. +234" value="' + esc(me.phone) + '"><small>' + (digital ? 'We message you here for your details.' : 'We message you here about delivery or pickup.') + '</small></label>'
      + (digital ? '' : '<fieldset data-full><legend>How do you want it?</legend><div class="ck-two">'
      + '<label class="ck-opt"><input type="radio" name="delivery" value="delivery"' + (me.delivery !== 'pickup' ? ' checked' : '') + '> Delivery</label>'
      + '<label class="ck-opt"><input type="radio" name="delivery" value="pickup"' + (me.delivery === 'pickup' ? ' checked' : '') + '> Pickup</label>'
      + '</div><small>Delivery isn’t included in this price. <b>In Abuja</b>, we use local delivery apps: we check the fee on the app, and that’s what you pay. <b>Elsewhere in Nigeria</b>, we send it with our delivery partners and charge what they charge. We’ll message you on WhatsApp with the fee before we send it, or to arrange pickup.</small></fieldset>'
      + '<label data-address>Delivery address<textarea name="address" autocomplete="street-address" maxlength="300">' + esc(me.address) + '</textarea></label>')
      + '<p class="ck-skip" data-skipped hidden>' + (digital ? 'After you pay, we reply to your receipt email for your details. You can also message us on WhatsApp at +234 705 777 6753 with your order number.' : 'After you pay, message us on WhatsApp at +234 705 777 6753 (or reply to your receipt email) with your order number, and we’ll sort out delivery or pickup with you.') + '</p>'
      + '<label>Note for us (optional)<textarea name="note" maxlength="300" placeholder="Anything we should know?"></textarea></label>'
      + '<p class="ck-err" role="alert" hidden></p>'
      + '<button class="ck-go" type="submit">Pay ' + esc(o.total) + '</button>'
      + '<small style="text-align:center">You pay on Flutterwave’s secure page, by card, bank transfer or USSD.</small>'
      + '<button class="ck-x" type="button" data-close>Cancel</button>'
      + '</form>');
    var form = d.querySelector('form'), err = d.querySelector('.ck-err'), go = d.querySelector('.ck-go');
    // Skip: only the email is sent (Flutterwave needs one for the receipt); the buyer sorts out delivery on WhatsApp after paying.
    var skip = false;
    function syncAddress() {
      Array.prototype.forEach.call(d.querySelectorAll('[data-full]'), function (el) { el.hidden = skip; });
      if (!digital) d.querySelector('[data-address]').hidden = skip || form.elements.delivery.value === 'pickup';
      d.querySelector('[data-skipped]').hidden = !skip;
      d.querySelector('[data-skip-text]').textContent = skip ? 'Just your email, then pay.' : 'In a hurry? Only your email is needed.';
      d.querySelector('[data-skip]').textContent = skip ? 'Add my details instead' : 'Skip the rest';
    }
    syncAddress();
    d.querySelector('[data-skip]').addEventListener('click', function () { skip = !skip; err.hidden = true; syncAddress(); form.elements.email.focus(); });
    form.addEventListener('change', syncAddress);
    d.querySelector('[data-close]').addEventListener('click', function () { d.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      var body = Object.assign({}, o.order, {
        region: typeof region === 'function' ? region() : 'ng',
        email: form.elements.email.value, note: form.elements.note.value
      }, skip ? { skip: true } : {
        name: form.elements.name.value, phone: form.elements.phone.value,
        delivery: digital ? 'email' : form.elements.delivery.value, address: digital ? '' : form.elements.address.value
      });
      try { localStorage.setItem(SAVED, JSON.stringify(skip ? Object.assign(saved(), { email: body.email }) : digital ? Object.assign(saved(), { name: body.name, email: body.email, phone: body.phone }) : { name: body.name, email: body.email, phone: body.phone, delivery: body.delivery, address: body.address })); } catch (x) {}
      go.disabled = true; go.textContent = 'Opening the payment page…';
      fetch('/api/orders/create', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (res) {
          if (res.pay) { location.href = res.pay; return; }
          throw res;
        })
        .catch(function (res) {
          err.textContent = (res && res.error) || 'Sorry, that didn’t go through. Please try again, or order on WhatsApp.';
          err.hidden = false;
          if (res && res.field && form.elements[res.field]) form.elements[res.field].focus();
          go.disabled = false; go.textContent = 'Pay ' + o.total;
        });
    });
  };

  // Without the cart, a buy button pays straight away.
  if (!window.openCheckout) window.openCheckout = window.openDetails;
  // Kept so older pages still work.
  window.openCardCheckout = function (c) {
    window.openCheckout({ order: { card: c.no, envelope: c.envelope }, title: c.title, sub: c.envelopeName, total: c.total, img: c.img });
  };

  // Back from Flutterwave: ?paid=<order id>&status=...&transaction_id=... (other settings, like ?book=, stay).
  var q = new URLSearchParams(location.search);
  var id = q.get('paid');
  if (!id) return;
  var keep = new URLSearchParams(location.search);
  ['paid', 'status', 'tx_ref', 'transaction_id'].forEach(function (k) { keep.delete(k); });
  history.replaceState(null, '', location.pathname + (keep.toString() ? '?' + keep : ''));
  var d = dialog('<div class="ck-msg"><h2 class="disp">Checking your payment…</h2><p>One moment.</p></div>');
  var box = d.querySelector('.ck-msg');
  fetch('/api/orders/confirm', { method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: id, status: q.get('status'), transactionId: q.get('transaction_id') }) })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (res.paid) {
        window.dispatchEvent(new Event('orderpaid'));
        box.innerHTML = '<h2 class="disp">Thank you!</h2>'
          + '<div class="ck-sum"><span>Order ' + esc(res.number) + '<br><small>' + res.items.map(esc).join('<br>') + '</small></span><b>' + esc(res.total) + '</b></div>'
          + (/^Sent by email/.test(res.delivery)
            ? '<p>Your payment went through. We’ve emailed a receipt to ' + esc(res.email) + '. Within 48 hours we’ll ' + (res.phone ? 'message you on WhatsApp at ' + esc(res.phone) : 'reply to that email') + ' for your details, then send your design by email.</p>'
            : res.phone
            ? '<p>Your payment went through. We’ve emailed a receipt to ' + esc(res.email) + ' and we’ll message you on WhatsApp at ' + esc(res.phone) + ' about ' + (/^Pickup/.test(res.delivery) ? 'pickup' : 'delivery') + '.</p>'
            : '<p>Your payment went through. We’ve emailed a receipt to ' + esc(res.email) + '. Now <a href="https://wa.me/' + (typeof WHATSAPP_NUMBER === 'string' ? WHATSAPP_NUMBER : '2347057776753') + '?text=' + encodeURIComponent('Hi Show and Tell! I just paid for order ' + res.number + '.') + '" target="_blank" rel="noopener">message us on WhatsApp</a> with your order number, ' + esc(res.number) + ', and we’ll sort out delivery or pickup.</p>')
          + '<button class="ck-go" type="button" data-close>Keep browsing</button>';
      } else {
        var why = res.reason === 'cancelled' ? 'The payment was cancelled, so nothing was charged.'
          : res.reason === 'pending' ? 'Your payment is still being processed. If it goes through, we’ll email you a receipt.'
          : 'The payment didn’t go through, so nothing was charged.';
        box.innerHTML = '<h2 class="disp">Not paid yet</h2><p>' + why + ' You can try once more, or order on WhatsApp.</p>'
          + '<button class="ck-go" type="button" data-close>OK</button>';
      }
    })
    .catch(function () {
      box.innerHTML = '<h2 class="disp">We couldn’t check your payment</h2><p>If you paid, you’ll get a receipt by email. If not, message us on WhatsApp and we’ll sort it out.</p><button class="ck-go" type="button" data-close>OK</button>';
    })
    .then(function () { var b = d.querySelector('[data-close]'); if (b) { b.addEventListener('click', function () { d.close(); }); b.focus(); } });
})();
