// Checkout for things paid online with Flutterwave: printed cards (cards.html) and sketchbooks (sketchbook.html).
// openCheckout({ order, title, sub, total }) opens a small form for the buyer's details, then sends them to
// Flutterwave's payment page. order is what the server needs to know: { card, envelope } for a card, or
// { item: 'sketchbook', book, qty, gift } for sketchbooks. When they come back (?paid=<order id>), this
// checks the payment with the site (netlify/functions/order-confirm.mjs) and shows the result.
(function () {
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

  window.openCheckout = function (o) {
    var me = saved();
    var d = dialog(
      '<form novalidate>'
      + '<h2 class="disp">Your details</h2>'
      + '<div class="ck-sum"><span>' + esc(o.title) + '<br><small>' + esc(o.sub) + '</small></span><b>' + esc(o.total) + '</b></div>'
      + '<label>Your name<input type="text" name="name" autocomplete="name" maxlength="80" required value="' + esc(me.name) + '"></label>'
      + '<label>Email<input type="email" name="email" autocomplete="email" maxlength="200" required value="' + esc(me.email) + '"><small>We email your receipt here.</small></label>'
      + '<label>WhatsApp number<input type="tel" name="phone" autocomplete="tel" maxlength="30" required placeholder="With country code, e.g. +234" value="' + esc(me.phone) + '"><small>We message you here about delivery or pickup.</small></label>'
      + '<fieldset><legend>How do you want it?</legend><div class="ck-two">'
      + '<label class="ck-opt"><input type="radio" name="delivery" value="delivery"' + (me.delivery !== 'pickup' ? ' checked' : '') + '> Delivery</label>'
      + '<label class="ck-opt"><input type="radio" name="delivery" value="pickup"' + (me.delivery === 'pickup' ? ' checked' : '') + '> Pickup</label>'
      + '</div><small>Delivery isn’t included in this price. <b>In Abuja</b>, we use local delivery apps: we check the fee on the app, and that’s what you pay. <b>Elsewhere in Nigeria</b>, we send it with our delivery partners and charge what they charge. We’ll message you on WhatsApp with the fee before we send it, or to arrange pickup.</small></fieldset>'
      + '<label data-address>Delivery address<textarea name="address" autocomplete="street-address" maxlength="300">' + esc(me.address) + '</textarea></label>'
      + '<label>Note for us (optional)<textarea name="note" maxlength="300" placeholder="Anything we should know?"></textarea></label>'
      + '<p class="ck-err" role="alert" hidden></p>'
      + '<button class="ck-go" type="submit">Pay ' + esc(o.total) + '</button>'
      + '<small style="text-align:center">You pay on Flutterwave’s secure page, by card, bank transfer or USSD.</small>'
      + '<button class="ck-x" type="button" data-close>Cancel</button>'
      + '</form>');
    var form = d.querySelector('form'), err = d.querySelector('.ck-err'), go = d.querySelector('.ck-go');
    function syncAddress() { d.querySelector('[data-address]').hidden = form.elements.delivery.value === 'pickup'; }
    syncAddress();
    form.addEventListener('change', syncAddress);
    d.querySelector('[data-close]').addEventListener('click', function () { d.close(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.hidden = true;
      var body = Object.assign({}, o.order, {
        region: typeof region === 'function' ? region() : 'ng',
        name: form.elements.name.value, email: form.elements.email.value, phone: form.elements.phone.value,
        delivery: form.elements.delivery.value, address: form.elements.address.value, note: form.elements.note.value
      });
      try { localStorage.setItem(SAVED, JSON.stringify({ name: body.name, email: body.email, phone: body.phone, delivery: body.delivery, address: body.address })); } catch (x) {}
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

  // Kept so older pages still work.
  window.openCardCheckout = function (c) {
    window.openCheckout({ order: { card: c.no, envelope: c.envelope }, title: c.title, sub: c.envelopeName, total: c.total });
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
          + '<p>Your payment went through. We’ve emailed a receipt to ' + esc(res.email) + ' and we’ll message you on WhatsApp at ' + esc(res.phone) + ' about ' + (/^Pickup/.test(res.delivery) ? 'pickup' : 'delivery') + '.</p>'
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
