// The staff portal's Clients, Invoices, Proposals and Ideas tools. portal.html calls STCOffice(h) once, with the helpers
// it shares with its other tools, and opens each tool with the functions this gives back.
// Pages: #clients, #clients/new, #clients/<id>, #clients/<id>/edit, and the same for #invoices and #proposals;
// #invoices/bank is the bank details and #proposals/wording is the words new proposals start with.
window.STCOffice = function (h) {
  var $ = h.$, esc = h.esc, DB = {}, sent = {};
  var STAGE = [['lead', 'New lead'], ['talking', 'Talking'], ['client', 'Client'], ['past', 'Past client']];
  var IV = { draft: ['Draft', ''], sent: ['Waiting for payment', 'no'], part: ['Part paid', 'no'], overdue: ['Overdue', 'bad'], paid: ['Paid', 'ok'], cancelled: ['Cancelled', ''] };
  var PR = { draft: ['Draft', ''], sent: ['Sent', 'no'], accepted: ['Accepted', 'ok'], declined: ['Declined', ''] };
  var COVERS = [['tote', 'Patched tote', 'home/hero-tote-patches.webp', 1], ['kids', 'Kids’ tote', 'junior/patched-tote.webp', 1], ['lagos', 'Lagos scene', 'story-kits/danfo-days-scene.webp'], ['kit', 'Story Kit', 'story-kits/danfo-days-flatlay.webp']];
  function money(n, cur) { var e = cur === 'EUR', d = e || n % 1 ? 2 : 0; return (n < 0 ? '−' : '') + (e ? '€' : '₦') + Math.abs(n || 0).toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function sums(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return money(o[k], k); }).join(' + '); }
  function num(v) { var n = Number(String(v == null ? '' : v).replace(/[,₦€\s]/g, '')); return isFinite(n) ? n : 0; }
  function tag(l, cls) { return '<span class="' + (cls || 'of-tag') + ' ' + l[1] + '">' + l[0] + '</span>'; }
  function label(list, id) { return (list.filter(function (x) { return x[0] === id; })[0] || ['', ''])[1]; }
  function who(c) { return c.name || c.company; }
  function find(list, id) { return (list || []).filter(function (x) { return x.id === id; })[0]; }
  function wa(p) { return String(p || '').replace(/[^0-9]/g, '').replace(/^00/, '').replace(/^0(?=\d{10}$)/, '234'); }
  function parts() { return location.hash.slice(1).split('/'); }
  function day(d) { return h.date(d); }
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return h.day(d); }
  function options(list, on) { return list.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === on ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
  function field(name, text, val, o) {
    o = o || {}; var id = 'of-' + name, a = ' id="' + id + '" name="' + name + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.hint ? ' placeholder="' + esc(o.hint) + '"' : '') + ' autocomplete="off"';
    return '<div class="pt-field' + (o.wide ? ' of-wide' : '') + '"><label for="' + id + '">' + text + (o.opt ? ' <span class="opt">(optional)</span>' : '') + '</label>'
      + (o.area ? '<textarea' + a + (o.tall ? ' class="is-tall"' : '') + '>' + esc(val) + '</textarea>' : o.options ? '<select' + a + '>' + options(o.options, val) + '</select>' : '<input type="' + (o.type || 'text') + '"' + a + (o.money ? ' inputmode="decimal"' : '') + ' value="' + esc(val == null ? '' : val) + '">') + '</div>';
  }

  // ---------- Loading and saving ----------
  // Each tool shows what it has straight away, then again once the newest has arrived (but never over a form being filled in).
  var SHOWN = {}, typed = {};
  function draw(tool) { SHOWN[tool] = location.hash; typed[tool] = false; DRAW[tool](); }
  function open(tool) {
    var box = $('pt-tool-' + tool); $('of-err-' + tool).textContent = '';
    if (!DB[tool]) { SHOWN[tool] = ''; $('of-' + tool).innerHTML = '<p class="pt-empty">Loading…</p>'; } else draw(tool);
    if (tool === 'invoices' || tool === 'proposals') { if (!DB.clients) load('clients'); if (tool === 'invoices' && !DB.proposals) load('proposals'); }
    load(tool, function () {
      if (box.hidden || (SHOWN[tool] === location.hash && typed[tool] && box.querySelector('.of-form, .of-cols'))) return;
      var on = document.activeElement, id = on && box.contains(on) && on.id; draw(tool);
      if (id && $(id)) { $(id).focus({ preventScroll: true }); if ($(id).type === 'search') $(id).setSelectionRange(999, 999); }
    });
  }
  function load(tool, done) {
    var n = sent[tool] = (sent[tool] || 0) + 1;
    h.api('/api/portal/' + tool).then(function (d) {
      if (n !== sent[tool] || h.signedOut(d)) return;
      if (!d.ok) throw 0;
      take(tool, d); if (done) done();
    }).catch(function () { if (n === sent[tool] && done) { if (!DB[tool]) $('of-' + tool).innerHTML = ''; $('of-err-' + tool).textContent = 'This couldn’t be loaded. Check your connection and refresh the page.'; } });
  }
  function take(tool, d) {
    DB[tool] = d;
    if (tool === 'clients') $('of-people').innerHTML = d.clients.map(function (c) { return '<option value="' + esc(pickName(c)) + '">'; }).join('');
    if (tool === 'invoices') DB.clients = null; // what clients owe has changed too
  }
  function send(tool, body, btn, err, done) {
    err.textContent = ''; if (btn) btn.disabled = true; sent[tool] = (sent[tool] || 0) + 1; // an older load mustn't undo this
    h.api('/api/portal/' + tool, { method: 'POST', body: body }).then(function (d) {
      if (btn) btn.disabled = false;
      if (h.signedOut(d)) return;
      if (!d.ok) {
        err.textContent = d.error && d._status < 500 ? d.error : 'That didn’t save. Please try again.';
        var f = err.closest('form'), bad = f && d.field && (f.elements[d.field] || f.querySelector('[data-lines=' + d.field + '] input')); if (bad && bad.focus) bad.focus(); return;
      }
      take(tool, d); done(d); h.changed();
    }).catch(function () { if (btn) btn.disabled = false; err.textContent = 'That didn’t save. Check your connection and try again.'; });
  }
  function go(hash) { if (location.hash === hash) { var t = parts()[0]; draw(t); } else location.hash = hash; }
  function head(title, blurb, up, upText) { $('ps-title').textContent = title; $('ps-blurb').textContent = blurb; $('ps-up').href = up; $('ps-up').textContent = '← ' + upText; $('ps-up').hidden = false; document.querySelectorAll('#ps-head .ps-acts').forEach(function (a) { a.hidden = true; }); }
  function lost(tool, what) { history.replaceState(null, '', '#' + tool); $('of-err-' + tool).textContent = 'That ' + what + ' wasn’t found. It may have been deleted.'; h.route(); }
  function table(heads, rows) { return '<table class="ps-table"><thead><tr>' + heads.map(function (x) { return '<th' + (x[1] ? ' class="num"' : '') + '>' + x[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table>'; }
  // A list with tabs and a search. o: { tool, tabs: [[id, name, test]], words: what the search looks in, row, heads, none }
  var TAB = {}, FIND = {};
  function listing(o, all) {
    var t = TAB[o.tool] = TAB[o.tool] || o.tabs[0][0];
    $('of-' + o.tool).innerHTML = (o.before || '') + '<div class="ps-tabs" role="radiogroup" aria-label="Show">' + o.tabs.map(function (x) { return '<label><input type="radio" name="of-tab-' + o.tool + '" value="' + x[0] + '"' + (x[0] === t ? ' checked' : '') + '><span>' + x[1] + ' (<b>' + all.filter(x[2]).length + '</b>)</span></label>'; }).join('') + '</div>'
      + '<div class="ps-tools"><label for="of-q-' + o.tool + '" style="position:absolute;left:-9999px">' + o.find + '</label><input id="of-q-' + o.tool + '" type="search" placeholder="' + o.find + '" autocomplete="off" value="' + esc(FIND[o.tool] || '') + '"></div><div data-rows></div>';
    var rows = function () {
      var q = (FIND[o.tool] || '').trim().toLowerCase(), test = o.tabs.filter(function (x) { return x[0] === TAB[o.tool]; })[0][2];
      var l = all.filter(test).filter(function (x) { return !q || o.words(x).join('\n').toLowerCase().indexOf(q) >= 0; });
      $('of-' + o.tool).querySelector('[data-rows]').innerHTML = !all.length ? '<p class="pt-empty">' + o.none + '</p>' : !l.length ? '<p class="pt-empty">' + (q ? 'Nothing matches.' : 'Nothing here.') + '</p>' : table(o.heads, l.map(o.row));
    };
    rows();
    $('of-q-' + o.tool).addEventListener('input', function () { FIND[o.tool] = this.value; rows(); });
    document.querySelectorAll('input[name=of-tab-' + o.tool + ']').forEach(function (r) { r.addEventListener('change', function () { TAB[o.tool] = this.value; rows(); }); });
  }

  // ---------- Parts used by both invoices and proposals ----------
  function pickName(c) { return c.name && c.company ? c.name + ', ' + c.company : who(c); }
  function clientFields(x) {
    var c = x.client || {};
    return '<fieldset><legend>Who it’s for</legend><p class="of-hint">Start typing to pick someone from Clients, or add someone new.</p><div class="pt-add-grid">'
      + field('name', 'Name', c.name, { max: 170, list: 'of-people' }) + field('company', 'Company', c.company, { max: 100, opt: 1 }) + field('email', 'Email', c.email, { type: 'email', max: 200, opt: 1 }) + field('phone', 'WhatsApp or phone', c.phone, { type: 'tel', max: 30, opt: 1 }) + field('address', 'Address', c.address, { max: 200, opt: 1, wide: 1 }) + '</div></fieldset>';
  }
  function wireClient(f, x) { // picking a name fills in the rest
    var st = { id: x.clientId || '', name: (x.client || {}).name || '' };
    f.elements.name.addEventListener('input', function () {
      var v = this.value, c = ((DB.clients || {}).clients || []).filter(function (c) { return pickName(c) === v; })[0];
      if (c) { ['name', 'company', 'email', 'phone', 'address'].forEach(function (k) { f.elements[k].value = c[k] || ''; }); st = { id: c.auto ? '' : c.id, name: c.name }; }
      else if (v !== st.name) st = { id: '', name: v };
    });
    return function () { return st.id; };
  }
  function currencyField(cur) { return '<div class="pt-field"><span class="pt-legend">Currency</span><div class="pt-seg" role="radiogroup" aria-label="Currency">' + [['NGN', '₦ Naira'], ['EUR', '€ Euros']].map(function (c) { return '<label><input type="radio" name="currency" value="' + c[0] + '"' + (c[0] === cur ? ' checked' : '') + '><span>' + c[1] + '</span></label>'; }).join('') + '</div></div>'; }
  // The priced lines. Picking one of our products fills in its price.
  function linesField(items, title, hint, delivery) {
    return '<fieldset data-lines="items"><legend>' + title + '</legend>' + (hint ? '<p class="of-hint">' + hint + '</p>' : '') + '<div class="pt-items"><div class="pt-row pt-row-head" aria-hidden="true"><span>What it’s for</span><span>Qty</span><span>Price each</span><span></span></div><div class="pt-items" data-rows-in></div><button type="button" class="pt-add" data-more>+ Add a line</button></div></fieldset>'
      + '<fieldset><div class="pt-add-grid">' + (delivery == null ? '' : field('delivery', 'Delivery', delivery || '', { money: 1, opt: 1 })) + field('discount', 'Discount', items.discount || '', { money: 1, opt: 1 }) + '</div></fieldset>';
  }
  function wireLines(f, items) {
    var box = f.querySelector('[data-rows-in]'), cur = function () { return f.elements.currency.value; };
    var add = function (x) {
      var r = document.createElement('div'); r.className = 'pt-row';
      r.innerHTML = '<input type="text" list="pt-products" maxlength="200" aria-label="What it’s for" data-k="product" placeholder="e.g. Live patch bar for 80 guests"><input type="number" min="1" step="1" inputmode="numeric" aria-label="Quantity" data-k="qty"><input type="text" inputmode="decimal" aria-label="Price each" data-k="price" placeholder="Price each"><button class="pt-x" type="button" aria-label="Remove this line">×</button><span class="line"></span>';
      var i = r.querySelectorAll('input'); i[0].value = x ? x.what : ''; i[1].value = x ? x.qty : 1; i[2].value = x ? x.price : ''; box.appendChild(r); return i[0];
    };
    var get = function () { return [].map.call(box.children, function (r) { var i = r.querySelectorAll('input'); return { what: i[0].value.trim(), qty: num(i[1].value), price: i[2].value.trim() }; }).filter(function (x) { return x.what || x.price; }); };
    var total = function () {
      var t = 0; [].forEach.call(box.children, function (r) { var i = r.querySelectorAll('input'), v = num(i[1].value) * num(i[2].value); t += v; r.querySelector('.line').textContent = v ? money(v, cur()) : ''; });
      t += (f.elements.delivery ? num(f.elements.delivery.value) : 0) - num(f.elements.discount.value);
      f.querySelector('[data-total]').textContent = 'Total ' + money(t, cur());
    };
    (items.length ? items : [null]).forEach(add); total();
    f.querySelector('[data-more]').addEventListener('click', function () { add().focus(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('.pt-x'); if (!b) return; b.parentNode.remove(); if (!box.children.length) add(); total(); });
    box.addEventListener('input', function (e) { if (e.target.getAttribute('data-k') === 'product') { var p = h.price(e.target.value, cur()), i = e.target.parentNode.querySelectorAll('input'); if (p != null) i[2].value = p; } });
    f.addEventListener('input', total); f.addEventListener('change', total);
    return get;
  }
  function values(f, names) { var o = {}; names.forEach(function (n) { o[n] = f.elements[n].value.trim(); }); return o; }
  var CLIENT = ['name', 'company', 'email', 'phone', 'address'];
  function priced(v) {
    var line = function (a, n, big) { return '<div' + (big ? ' class="big"' : '') + '><span>' + a + '</span><span>' + n + '</span></div>'; };
    return v.items.map(function (r) { return '<div class="of-line"><span>' + esc(r.what) + '<small>' + r.qty.toLocaleString('en-GB') + ' × ' + money(r.price, v.currency) + '</small></span><b>' + money(r.total, v.currency) + '</b></div>'; }).join('')
      + '<div class="of-sum">' + (v.delivery || v.discount ? line('Subtotal', money(v.subtotal, v.currency)) : '') + (v.delivery ? line('Delivery', money(v.delivery, v.currency)) : '') + (v.discount ? line('Discount', money(-v.discount, v.currency)) : '') + line('Total', money(v.total, v.currency), 1) + '</div>';
  }
  function personLine(v) { return [v.client.name && v.client.company ? v.client.company : '', v.client.email, v.client.phone].filter(Boolean).map(esc).join(', '); }

  // ---------- PDFs ----------
  function pdfOf(tool, x) { return tool === 'invoices' ? window.STCPdf.invoice(x, { bank: DB.invoices.bank[x.currency], online: DB.invoices.online, link: invoiceLink(x) }) : window.STCPdf.proposal(x); }
  function fileName(tool, x) { return (tool === 'invoices' ? 'Show and Tell invoice ' + x.number : 'Show and Tell proposal ' + x.title).replace(/[^\p{L}\p{N} _-]/gu, '') + '.pdf'; }
  function base64(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result.split(',')[1]); }; r.onerror = no; r.readAsDataURL(blob); }); }
  var NOPDF = 'The PDF couldn’t be made. Check your connection and try again.';
  function download(tool, x, btn, err) {
    btn.disabled = true; err.textContent = '';
    pdfOf(tool, x).then(function (b) { var a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = fileName(tool, x); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); btn.disabled = false; })
      .catch(function () { btn.disabled = false; err.textContent = NOPDF; });
  }
  function look(tool, x, err) { // the tab has to open during the click, or browsers block it
    var w = window.open('', '_blank'); err.textContent = '';
    pdfOf(tool, x).then(function (b) { var u = URL.createObjectURL(b); if (w) w.location = u; else location.href = u; }).catch(function () { if (w) w.close(); err.textContent = NOPDF; });
  }
  // Sends it by email with the PDF attached.
  function email(tool, x, f, done) {
    var btn = f.querySelector('.pt-go'), err = f.querySelector('[data-error]'), msg = f.elements.message.value.trim(); err.textContent = '';
    if (!msg) { err.textContent = 'Add a message.'; f.elements.message.focus(); return; }
    btn.disabled = true;
    pdfOf(tool, x).then(base64).then(function (b) { send(tool, { action: 'email', id: x.id, message: msg, pdf: b }, btn, err, done); }).catch(function () { btn.disabled = false; err.textContent = NOPDF; });
  }
  function emailForm(x, message, again) {
    return '<form data-email novalidate>' + (x.client.email ? '<div class="pt-field"><label for="of-message">Message</label><textarea id="of-message" name="message" maxlength="3000">' + esc(message) + '</textarea></div><button class="btn pt-go" type="submit">' + (again ? 'Email it again' : 'Email it') + ' to ' + esc(x.client.email) + '</button>' : '<p>Add an email address to send this by email.</p>') + '<p class="pt-error" data-error role="alert"></p></form>';
  }
  function hi(x) { return 'Hi ' + who(x.client).split(' ')[0] + ',\n\n'; }

  // ---------- Clients ----------
  function team() { return h.team((DB.clients || {}).clients || []); }
  function lateFollow(c) { return !!c.followUp && c.followUp <= h.day(new Date()); }
  function owes(c) { var o = {}; c.activity.forEach(function (a) { if (a.kind === 'invoice' && a.balance > 0 && a.status !== 'draft' && a.status !== 'cancelled') o[a.currency] = (o[a.currency] || 0) + a.balance; }); return o; }
  function drawClients() {
    var p = parts(), all = DB.clients.clients, c = find(all, p[1]);
    if (p[1] === 'new') return clientForm(null);
    if (p[1] && !c) return lost('clients', 'client');
    if (c) return p[2] === 'edit' ? clientForm(c) : clientPage(c);
    listing({ tool: 'clients', find: 'Find a client', none: 'No clients yet. They’ll appear here when someone orders, or press “+ Add a client”.',
      tabs: [['all', 'Everyone', function () { return true; }], ['lead', 'New leads', function (x) { return x.stage === 'lead'; }], ['talking', 'Talking', function (x) { return x.stage === 'talking'; }], ['client', 'Clients', function (x) { return x.stage === 'client'; }], ['past', 'Past clients', function (x) { return x.stage === 'past'; }], ['follow', 'To follow up', lateFollow]],
      words: function (x) { return [x.name, x.company, x.email, x.phone, x.type].concat(x.who, x.notes.map(function (n) { return n.text; })); },
      heads: [['Client'], ['Contact'], ['Stage'], ['Looked after by'], ['Spent', 1], ['Last contact']],
      row: function (x) {
        var o = sums(owes(x)), t = '#clients/' + esc(x.id);
        return '<tr data-go="clients/' + esc(x.id) + '"><td><a href="' + t + '">' + esc(who(x)) + '</a>' + (x.name && x.company ? '<small>' + esc(x.company) + '</small>' : '') + (x.type ? '<span class="tag">' + esc(x.type) + '</span>' : '') + '</td><td' + (x.email || x.phone ? ' data-l="Contact"><div>' + [x.email, x.phone].filter(Boolean).map(esc).join('<br>') + '</div>' : '>') + '</td><td data-l="Stage"><div>' + label(STAGE, x.stage) + (x.followUp ? '<small' + (lateFollow(x) ? ' class="of-late"' : '') + '>Follow up ' + day(x.followUp) + '</small>' : '') + '</div></td><td' + (x.who.length ? ' data-l="With">' + esc(x.who.join(', ')) : '>') + '</td><td class="num" data-l="Spent"><div>' + (sums(x.spent) || '–') + (o ? '<small>Owes ' + o + '</small>' : '') + '</div></td><td data-l="Last">' + day(x.last) + '</td></tr>';
      } }, all);
  }
  function clientForm(c) {
    var x = c || { stage: 'lead', who: [] }, types = h.types();
    head(c ? 'Edit ' + who(c) : 'Add a client', 'Only people with the staff code can see this.', c ? '#clients/' + c.id : '#clients', c ? who(c) : 'All clients');
    $('of-clients').innerHTML = '<form class="of-form" novalidate><fieldset><div class="pt-add-grid">' + field('name', 'Name', x.name, { max: 80 }) + field('company', 'Company', x.company, { max: 100, opt: 1 }) + field('email', 'Email', x.email, { type: 'email', max: 200, opt: 1 }) + field('phone', 'WhatsApp or phone', x.phone, { type: 'tel', max: 30, opt: 1 }) + field('address', 'Address', x.address, { max: 200, opt: 1, wide: 1 }) + '</div></fieldset>'
      + '<fieldset><legend>Where things are</legend><div class="pt-add-grid">' + field('stage', 'Stage', x.stage, { options: STAGE }) + field('type', 'Type of customer', x.type, { max: 60, opt: 1, list: 'of-types' }) + field('followUp', 'Follow up on', x.followUp, { type: 'date', opt: 1 })
      + '<div class="pt-field of-wide"><span class="pt-legend">Who looks after them <span class="opt">(optional)</span></span><div class="tk-people" id="of-people-people"></div><div class="tk-new" style="display:flex;gap:8px;margin-top:8px"><input id="of-people-person" type="text" maxlength="60" autocomplete="off" aria-label="Add a name" placeholder="Add a name"><button type="button" class="pt-add" id="of-people-person-add">Add</button></div></div></div></fieldset><datalist id="of-types">' + types.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist>'
      + '<div class="of-foot"><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Save client</button><a class="pt-cancel" href="' + (c ? '#clients/' + esc(c.id) : '#clients') + '">Cancel</a>' + (c ? '<button type="button" class="pt-ord-del" data-del style="margin-left:auto">Take off the list</button>' : '') + '</div></form>';
    var f = $('of-clients').querySelector('form'), names = h.names('of-people'); names.set(team(), x.who); f.elements.name.focus({ preventScroll: true });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = values(f, CLIENT.concat('stage', 'type', 'followUp')); b.action = 'save'; b.who = names.take(); if (c) b.id = c.id;
      send('clients', b, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function (d) { go('#clients/' + d.id); });
    });
    if (c) f.querySelector('[data-del]').addEventListener('click', function () {
      if (confirm('Take ' + who(c) + ' off the list? Their details and notes are deleted, and this can’t be undone. Their orders, receipts and invoices stay where they are.')) send('clients', { action: 'delete', id: c.id }, this, f.querySelector('[data-error]'), function () { go('#clients'); });
    });
  }
  var KIND = { order: ['Order', 'orders'], receipt: ['Receipt', 'receipts'], invoice: ['Invoice', 'invoices'], proposal: ['Proposal', 'proposals'] };
  function clientPage(c) {
    $('ps-head').hidden = true;
    var phone = wa(c.phone), o = sums(owes(c)), fact = function (a, b) { return b ? '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>' : ''; };
    $('of-clients').innerHTML = '<div class="of-top"><div><a class="ps-up" href="#clients">← All clients</a><h2>' + esc(who(c)) + '</h2><p>' + (c.name && c.company ? esc(c.company) + '. ' : '') + label(STAGE, c.stage) + '</p></div><div class="of-btns"><a class="pt-ord-edit" href="#clients/' + esc(c.id) + '/edit">Edit</a><a class="pt-ord-edit" href="#proposals/new/' + esc(c.id) + '">New proposal</a><a class="pt-ord-add" href="#invoices/new/' + esc(c.id) + '">New invoice</a></div></div>'
      + '<div class="of-cols"><div><section><h3>Notes</h3><form data-note novalidate><div class="pt-field"><label for="of-text">What was said, or what to remember</label><textarea id="of-text" name="text" maxlength="4000"></textarea></div><p class="pt-error" data-error role="alert"></p><div class="pt-confirm-btns"><button class="btn pt-go" type="submit">Add note</button></div></form><div style="margin-top:18px">'
      + c.notes.map(function (n) { return '<div class="of-note"><p>' + esc(n.text) + '</p><small>' + day(n.at) + '<button type="button" data-unnote="' + esc(n.id) + '">Delete</button></small></div>'; }).join('') + '</div></section>'
      + '<section><h3>What they’ve done with us</h3>' + (c.activity.length ? c.activity.map(function (a) {
        var k = KIND[a.kind], st = a.kind === 'invoice' ? IV[a.status][0] : a.kind === 'proposal' ? PR[a.status][0] : a.status, to = '#' + k[1] + (a.kind === 'invoice' || a.kind === 'proposal' ? '/' + a.id : '');
        return '<div class="of-line"><span><a href="' + esc(to) + '">' + k[0] + (a.kind === 'order' && a.title === 'Order' ? '' : ' ' + esc(a.title)) + '</a><small>' + day(a.at) + '</small></span><b>' + money(a.amount, a.currency) + '<small>' + esc(st) + '</small></b></div>';
      }).join('') : '<p class="pt-empty">Nothing yet.</p>') + '</section></div>'
      + '<div><section><h3>Details</h3><dl class="of-facts">' + fact('Spent', sums(c.spent) || 'Nothing yet') + fact('Owes', o && '<span class="of-late">' + o + '</span>') + fact('WhatsApp', c.phone && (phone ? '<a href="https://wa.me/' + phone + '" target="_blank" rel="noopener">' + esc(c.phone) + '</a>' : esc(c.phone))) + fact('Email', c.email && '<a href="mailto:' + esc(encodeURI(c.email)) + '">' + esc(c.email) + '</a>') + fact('Address', esc(c.address)) + fact('Type', esc(c.type)) + fact('With', esc(c.who.join(', '))) + fact('Follow up', c.followUp && '<span' + (lateFollow(c) ? ' class="of-late"' : '') + '>' + day(c.followUp) + '</span>') + '</dl></section></div></div>';
    var box = $('of-clients'), f = box.querySelector('[data-note]');
    f.addEventListener('submit', function (e) { e.preventDefault(); send('clients', { action: 'note', id: c.id, text: f.elements.text.value }, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function (d) { go('#clients/' + d.id); }); });
    box.querySelectorAll('[data-unnote]').forEach(function (b) { b.addEventListener('click', function () { if (confirm('Delete this note? This can’t be undone.')) send('clients', { action: 'note-delete', id: c.id, entry: b.getAttribute('data-unnote') }, b, $('of-err-clients'), function () { draw('clients'); }); }); });
  }
  // ---------- Client logo briefs ----------
  function briefLink(x) { return location.origin + '/logo-brief.html?token=' + encodeURIComponent(x.token); }
  function drawForms() {
    var all = (DB.forms || {}).forms || [], box = $('of-forms');
    box.innerHTML = '<section class="pt-card of-brief-create"><h2>Send a logo brief</h2><p class="of-hint">Create a private link for a client to share what they need in a new logo. Copy it or open WhatsApp to send it yourself.</p>'
      + '<form class="of-form" data-form-create novalidate><div class="pt-add-grid">'
      + field('clientName', 'Client name', '', { max: 100 })
      + field('company', 'Business or company', '', { max: 120, opt: 1 })
      + field('email', 'Email', '', { type: 'email', max: 200, opt: 1 })
      + field('phone', 'WhatsApp or phone', '', { type: 'tel', max: 40, opt: 1 })
      + '</div><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Create logo brief link</button></form></section>'
      + '<section class="of-brief-list"><h2>Logo briefs</h2>' + (!all.length ? '<p class="pt-empty">No logo briefs yet. Create one above to get a link for a client.</p>' : all.map(function (x) {
        var link = briefLink(x), sub = x.submission, label = sub ? 'Submitted' : 'Waiting for client', cls = sub ? 'ok' : '';
        var answers = sub ? [['Business', sub.business], ['Audience', sub.audience], ['Logo wording', sub.logoText], ['Tagline', sub.tagline], ['Personality and style', sub.personality], ['Colors', sub.colors], ['Avoid', sub.avoid], ['Where it will be used', sub.useCases], ['Inspiration', sub.inspiration], ['More notes', sub.notes]] : [];
        return '<article class="of-brief"><div class="of-brief-top"><div><h3>' + esc(x.clientName) + '</h3><p>' + [x.company, x.email, x.phone].filter(Boolean).map(esc).join(' · ') + '</p></div><span class="of-tag ' + cls + '">' + label + '</span></div>'
          + (sub ? '<p class="of-brief-meta">Sent ' + day(sub.submittedAt) + (sub.email ? ' by ' + esc(sub.email) : '') + '</p><details><summary>Read the answers</summary><dl class="of-facts">' + answers.filter(function (a) { return a[1]; }).map(function (a) { return '<div><dt>' + a[0] + '</dt><dd>' + esc(a[1]).replace(/\n/g, '<br>') + '</dd></div>'; }).join('') + '</dl></details>'
          : '<p class="of-brief-meta">Created ' + day(x.createdAt) + '</p><div class="of-btns"><button class="pt-ord-edit" type="button" data-copy-brief="' + esc(x.id) + '">Copy link</button><a class="pt-ord-edit" href="' + esc(link) + '" target="_blank" rel="noopener">Preview form</a>'
            + (x.email ? '<a class="pt-ord-edit" href="mailto:' + encodeURIComponent(x.email) + '?subject=' + encodeURIComponent('Logo design brief') + '&body=' + encodeURIComponent('Hi ' + x.clientName + ',\n\nPlease fill out this logo brief so we can get started:\n' + link) + '">Send by email</a>' : '')
            + (x.phone && wa(x.phone) ? '<a class="pt-ord-add" href="https://wa.me/' + esc(wa(x.phone)) + '?text=' + encodeURIComponent('Hi ' + x.clientName + ', please fill out this logo brief so we can get started: ' + link) + '" target="_blank" rel="noopener">Send on WhatsApp</a>' : '') + '</div>')
          + '</article>';
      }).join('')) + '</section>';
    var f = box.querySelector('[data-form-create]'), err = f.querySelector('[data-error]'), btn = f.querySelector('.pt-go');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var b = values(f, ['clientName', 'company', 'email', 'phone']);
      b.action = 'create';
      send('forms', b, btn, err, function () { drawForms(); box.querySelector('[data-form-create] input').focus(); });
    });
    box.querySelectorAll('[data-copy-brief]').forEach(function (b) {
      b.addEventListener('click', function () {
        var x = all.filter(function (v) { return v.id === b.getAttribute('data-copy-brief'); })[0];
        if (!x) return;
        var link = briefLink(x);
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function () { b.textContent = 'Copied'; }, function () { prompt('Copy this logo brief link:', link); });
        else prompt('Copy this logo brief link:', link);
      });
    });
  }
  // What a new invoice or proposal starts with: #invoices/new/<client id>, or #invoices/new/from/<proposal id>
  function starter(p) { var c = p[2] && p[2] !== 'from' && find((DB.clients || {}).clients, p[2]); return c ? { client: c, clientId: c.auto ? '' : c.id } : {}; }
  function waitFor(tool, need) { if (DB[need]) return false; $('of-' + tool).innerHTML = '<p class="pt-empty">Loading…</p>'; SHOWN[tool] = ''; load(need, function () { if (!$('pt-tool-' + tool).hidden) draw(tool); }); return true; }

  // ---------- Invoices ----------
  function invoiceLink(v) { return DB.invoices.site + '/invoice.html?id=' + v.id; }
  function drawInvoices() {
    var p = parts(), all = DB.invoices.invoices, v = find(all, p[1]);
    if (p[1] === 'bank') return bankForm();
    if (p[1] === 'new') { if (p[2] && waitFor('invoices', p[2] === 'from' ? 'proposals' : 'clients')) return; return invoiceForm(null, p); }
    if (p[1] && !v) return lost('invoices', 'invoice');
    if (v) return p[2] === 'edit' ? invoiceForm(v, p) : invoicePage(v);
    var owed = {}, late = {}, month = h.day(new Date()).slice(0, 7), got = {}, add = function (o, x, n) { o[x.currency] = (o[x.currency] || 0) + n; };
    all.forEach(function (x) { if (['sent', 'part', 'overdue'].indexOf(x.status) >= 0) add(owed, x, x.balance); if (x.status === 'overdue') add(late, x, x.balance); x.payments.forEach(function (y) { if (y.date.slice(0, 7) === month) add(got, x, y.amount); }); });
    var stat = function (a, o, small) { return '<div class="pt-stat"><span class="lbl">' + a + '</span><b>' + (sums(o) || money(0, 'NGN')) + '</b><small>' + small + '</small></div>'; }, nobank = !DB.invoices.bank.NGN && !DB.invoices.bank.EUR;
    listing({ tool: 'invoices', find: 'Find an invoice', none: 'No invoices yet. Press “+ New invoice” to make your first one.',
      before: (nobank ? '<p class="pt-done is-warn" style="margin-bottom:18px !important">Invoices don’t show any bank details yet. <a href="#invoices/bank" style="font-weight:600;text-decoration:underline">Add your bank details</a></p>' : '') + '<div class="pt-stats" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' + stat('Waiting for', owed, 'On all sent invoices') + stat('Overdue', late, 'Past the date it was due') + stat('Paid this month', got, 'Towards invoices') + '</div>',
      tabs: [['all', 'All', function () { return true; }], ['wait', 'Waiting', function (x) { return x.status === 'sent' || x.status === 'part' || x.status === 'overdue'; }], ['late', 'Overdue', function (x) { return x.status === 'overdue'; }], ['paid', 'Paid', function (x) { return x.status === 'paid'; }], ['draft', 'Drafts', function (x) { return x.status === 'draft'; }]],
      words: function (x) { return [x.number, x.client.name, x.client.company, x.client.email, x.note].concat(x.items.map(function (i) { return i.what; })); },
      heads: [['Number'], ['For'], ['Date'], ['Due'], ['Total', 1], ['Status']],
      row: function (x) { return '<tr data-go="invoices/' + esc(x.id) + '"><td><a href="#invoices/' + esc(x.id) + '">' + esc(x.number) + '</a></td><td data-l="For"><div>' + esc(who(x.client)) + (x.client.name && x.client.company ? '<small>' + esc(x.client.company) + '</small>' : '') + '</div></td><td data-l="Date">' + day(x.date) + '</td><td' + (x.due ? ' data-l="Due">' + day(x.due) : '>') + '</td><td class="num" data-l="Total"><div>' + money(x.total, x.currency) + (x.paid && x.balance > 0 ? '<small>' + money(x.balance, x.currency) + ' left</small>' : '') + '</div></td><td data-l="Status"><div>' + tag(IV[x.status], 'tag') + '</div></td></tr>'; }
    }, all);
  }
  function invoiceForm(v, p) {
    var pro = p[2] === 'from' && find(DB.proposals.proposals, p[3]), x = v || (pro ? { client: pro.client, clientId: pro.clientId, currency: pro.currency, items: pro.items, discount: pro.discount, proposal: pro.id } : starter(p));
    var items = (x.items || []).slice(); items.discount = x.discount;
    head(v ? 'Edit ' + v.number : 'New invoice', v && v.sentAt ? 'They’ll see the changes when they open the link. Email it again to send a new PDF.' : 'Save it first, then send it.', v ? '#invoices/' + v.id : '#invoices', v ? v.number : 'All invoices');
    $('of-invoices').innerHTML = '<form class="of-form" novalidate>' + clientFields(x) + '<fieldset><legend>Dates and currency</legend><div class="of-3">' + field('date', 'Invoice date', x.date || h.day(new Date()), { type: 'date' }) + field('due', 'Due', v ? x.due : plus(14), { type: 'date', opt: 1 }) + currencyField(x.currency || 'NGN') + '</div></fieldset>'
      + linesField(items, 'What they’re paying for', '', x.delivery || 0) + '<fieldset>' + field('note', 'Note on the invoice', x.note, { area: 1, max: 1500, opt: 1, hint: 'e.g. This is the 50% deposit for your event.' }) + '</fieldset>'
      + '<div class="of-foot"><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Save invoice</button><a class="pt-cancel" href="' + (v ? '#invoices/' + esc(v.id) : '#invoices') + '">Cancel</a><b data-total aria-live="polite"></b></div></form>';
    var f = $('of-invoices').querySelector('form'), cid = wireClient(f, x), get = wireLines(f, items);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = values(f, CLIENT.concat('date', 'due', 'delivery', 'discount', 'note')); b.action = 'save'; b.currency = f.elements.currency.value; b.items = get(); b.clientId = cid(); if (v) b.id = v.id; if (x.proposal) b.proposal = x.proposal;
      send('invoices', b, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function (d) { go('#invoices/' + d.id); });
    });
  }
  function invoicePage(v) {
    $('ps-head').hidden = true;
    var live = v.status !== 'cancelled', owing = v.balance > 0 && live, link = invoiceLink(v), phone = wa(v.client.phone), site = 'invoices';
    var message = hi(v) + (v.balance > 0 ? 'Here’s your invoice from Show and Tell Co for ' + money(v.balance, v.currency) + (v.due ? ', due on ' + day(v.due) : '') + '.\n\nThank you!' : 'Here’s your invoice from Show and Tell Co, paid in full.\n\nThank you!');
    $('of-invoices').innerHTML = '<div class="of-top"><div><a class="ps-up" href="#invoices">← All invoices</a><h2>' + esc(v.number) + ' for ' + esc(who(v.client)) + '</h2><p>' + tag(IV[v.status]) + ' ' + personLine(v) + '</p></div><div class="of-btns">' + (live ? '<a class="pt-ord-edit" href="#invoices/' + esc(v.id) + '/edit">Edit</a>' : '') + '<button type="button" class="pt-ord-edit" data-look>See the PDF</button><button type="button" class="pt-ord-edit" data-down>Download</button>'
      + (v.status === 'draft' ? '<button type="button" class="pt-ord-del" data-do="delete">Delete</button>' : live && !v.paid ? '<button type="button" class="pt-ord-del" data-do="cancel">Cancel invoice</button>' : '') + '</div></div><div class="of-cols"><div><section>' + priced(v) + (v.note ? '<p class="id-notes">' + esc(v.note) + '</p>' : '') + '</section>'
      + '<section><h3>Payments</h3>' + v.payments.map(function (y) { return '<div class="of-line"><span>' + (y.online ? 'Paid online' : esc(y.method)) + '<small>' + day(y.date) + '</small></span><b>' + money(y.amount, v.currency) + (y.online ? '' : '<small><button type="button" data-unpay="' + esc(y.id) + '">Remove</button></small>') + '</b></div>'; }).join('')
      + (v.balance <= 0 ? '<p class="pt-done" style="margin-top:14px !important">Paid in full.</p>' : live ? '<p style="margin:12px 0 !important;font-size:17px;color:#1A0B45"><b>' + money(v.balance, v.currency) + '</b> left to pay' + (v.due ? ', due ' + day(v.due) : '') + '. Online payments are added here by themselves.</p><form data-pay novalidate><div class="of-pay">' + field('amount', 'They paid', '', { money: 1 }) + field('date', 'On', h.day(new Date()), { type: 'date' }) + field('method', 'By', 'Bank transfer', { options: DB.invoices.methods.map(function (m) { return [m, m]; }) }) + '<button class="pt-ord-add" type="submit">Add payment</button></div><p class="pt-error" data-error role="alert"></p></form>' : '') + '</section></div>'
      + (live ? '<div><section class="of-send"><h3>' + (v.sentAt ? 'Send it again' : 'Send it') + '</h3>' + emailForm(v, message, v.emailedAt) + '<p class="of-said" role="status">' + (v.emailedAt ? 'Emailed on ' + day(v.emailedAt) + '.' : v.sentAt ? 'Shared on ' + day(v.sentAt) + '.' : '') + '</p><p class="of-or">Or share the link</p><div class="of-btns"><a class="pt-ord-edit" data-share target="_blank" rel="noopener" href="https://wa.me/' + phone + '?text=' + encodeURIComponent(message + '\n\n' + link) + '">WhatsApp</a><button type="button" class="pt-ord-edit" data-copy>Copy the link</button></div><p style="margin-top:14px;font-size:15px;line-height:1.45;color:#4A3F6B">' + (owing ? (DB.invoices.online ? 'They can pay online from the link' : 'They can see the invoice from the link') + (DB.invoices.bank[v.currency] ? (DB.invoices.online ? ', or by bank transfer.' : ' and pay by bank transfer.') : '. <a href="#invoices/bank" style="font-weight:600;color:#5D1AFA">Add bank details</a> to take transfers too.') : '') + '</p></section></div>' : '') + '</div>';
    var box = $('of-invoices'), err = $('of-err-invoices'), again = function () { draw('invoices'); };
    box.querySelector('[data-look]').addEventListener('click', function () { look('invoices', v, err); });
    box.querySelector('[data-down]').addEventListener('click', function () { download('invoices', v, this, err); });
    var ef = box.querySelector('[data-email]'), pf = box.querySelector('[data-pay]'), x = box.querySelector('[data-do]'), copy = box.querySelector('[data-copy]'), share = box.querySelector('[data-share]');
    var shared = function () { if (!v.sentAt) send('invoices', { action: 'sent', id: v.id }, null, err, again); };
    if (ef) ef.addEventListener('submit', function (e) { e.preventDefault(); email('invoices', v, ef, again); });
    if (share) share.addEventListener('click', function () { setTimeout(shared, 0); });
    if (copy) copy.addEventListener('click', function () { navigator.clipboard.writeText(link).then(function () { copy.textContent = 'Copied'; shared(); }, function () { prompt('Copy this link:', link); shared(); }); });
    if (pf) pf.addEventListener('submit', function (e) { e.preventDefault(); var b = values(pf, ['amount', 'date', 'method']); b.action = 'payment'; b.id = v.id; send('invoices', b, pf.querySelector('[type=submit]'), pf.querySelector('[data-error]'), again); });
    if (x) x.addEventListener('click', function () { var del = x.getAttribute('data-do') === 'delete'; if (confirm(del ? 'Delete ' + v.number + '? This can’t be undone.' : 'Cancel ' + v.number + '? They won’t be able to pay it any more, and this can’t be undone.')) send('invoices', { action: del ? 'delete' : 'cancel', id: v.id }, x, err, del ? function () { go('#invoices'); } : again); });
    box.querySelectorAll('[data-unpay]').forEach(function (b) { b.addEventListener('click', function () { if (confirm('Remove this payment from the invoice?')) send('invoices', { action: 'payment-delete', id: v.id, entry: b.getAttribute('data-unpay') }, b, err, again); }); });
  }
  function bankForm() {
    var b = DB.invoices.bank;
    head('Bank details', 'Shown on every invoice, exactly as you type them here. Only add an account you’re happy for customers to see.', '#invoices', 'All invoices');
    $('of-invoices').innerHTML = '<form class="of-form" novalidate><fieldset><div class="pt-add-grid">' + field('NGN', 'For invoices in naira', b.NGN, { area: 1, tall: 1, max: 600, hint: 'Bank\nAccount name\nAccount number' }) + field('EUR', 'For invoices in euros', b.EUR, { area: 1, tall: 1, max: 600, hint: 'Account name\nIBAN\nBIC' }) + '</div>' + (b.updatedAt ? '<p class="of-hint" style="margin-top:12px !important">Last changed on ' + day(b.updatedAt) + '.</p>' : '') + '</fieldset><div class="of-foot"><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Save bank details</button><a class="pt-cancel" href="#invoices">Cancel</a></div></form>';
    var f = $('of-invoices').querySelector('form');
    f.addEventListener('submit', function (e) { e.preventDefault(); send('invoices', { action: 'bank', NGN: f.elements.NGN.value, EUR: f.elements.EUR.value }, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function () { go('#invoices'); }); });
  }

  // ---------- Proposals ----------
  function drawProposals() {
    var p = parts(), all = DB.proposals.proposals, x = find(all, p[1]);
    if (p[1] === 'wording') return wordingForm();
    if (p[1] === 'new') { if (p[2] && waitFor('proposals', 'clients')) return; return proposalForm(null, p); }
    if (p[1] && !x) return lost('proposals', 'proposal');
    if (x) return p[2] === 'edit' ? proposalForm(x, p) : proposalPage(x);
    var is = function (s) { return function (y) { return y.status === s; }; };
    listing({ tool: 'proposals', find: 'Find a proposal', none: 'No proposals yet. Press “+ New proposal” to write your first one.',
      tabs: [['all', 'All', function () { return true; }], ['sent', 'Waiting for an answer', is('sent')], ['accepted', 'Accepted', is('accepted')], ['declined', 'Declined', is('declined')], ['draft', 'Drafts', is('draft')]],
      words: function (y) { return [y.number, y.title, y.client.name, y.client.company, y.client.email]; }, heads: [['Proposal'], ['For'], ['Date'], ['Total', 1], ['Status']],
      row: function (y) { return '<tr data-go="proposals/' + esc(y.id) + '"><td><a href="#proposals/' + esc(y.id) + '">' + esc(y.title) + '</a><small>' + esc(y.number) + '</small></td><td data-l="For"><div>' + esc(who(y.client)) + (y.client.name && y.client.company ? '<small>' + esc(y.client.company) + '</small>' : '') + '</div></td><td data-l="Date">' + day(y.date) + '</td><td class="num"' + (y.items.length ? ' data-l="Total">' + money(y.total, y.currency) : '>') + '</td><td data-l="Status"><div>' + tag(PR[y.status], 'tag') + '</div></td></tr>'; }
    }, all);
  }
  // Pairs of boxes, like "Two weeks before" and what happens then
  function pairsField(key, title, hint, more) { return '<fieldset data-lines="' + key + '"><legend>' + title + '</legend><p class="of-hint">' + hint + '</p><div class="pt-items"><div class="pt-items" data-pairs="' + key + '"></div><button type="button" class="pt-add" data-more-pair="' + key + '">' + more + '</button></div></fieldset>'; }
  function wirePairs(f, key, a, b, words, list) {
    var box = f.querySelector('[data-pairs=' + key + ']'), add = function (x) {
      var r = document.createElement('div'); r.className = 'of-pair';
      r.innerHTML = '<input type="text" maxlength="140" autocomplete="off"><textarea rows="2" maxlength="1500"></textarea><button class="pt-x" type="button" aria-label="Remove this">×</button>';
      [0, 1].forEach(function (i) { r.children[i].setAttribute('aria-label', words[i][0]); r.children[i].placeholder = words[i][1]; r.children[i].value = x ? x[[a, b][i]] : ''; }); box.appendChild(r); return r.children[0];
    };
    (list && list.length ? list : [null]).forEach(add);
    f.querySelector('[data-more-pair=' + key + ']').addEventListener('click', function () { add().focus(); });
    box.addEventListener('click', function (e) { var x = e.target.closest('.pt-x'); if (x) { x.parentNode.remove(); if (!box.children.length) add(); } });
    return function () { return [].map.call(box.children, function (r) { var o = {}; o[a] = r.children[0].value.trim(); o[b] = r.children[1].value.trim(); return o; }); };
  }
  function proposalForm(v, p) {
    var x = v || Object.assign({ about: DB.proposals.wording.about, terms: DB.proposals.wording.terms, accept: DB.proposals.wording.accept, until: plus(30), from: h.me() }, starter(p)), items = (x.items || []).slice(); items.discount = x.discount;
    head(v ? 'Edit proposal' : 'New proposal', 'Fill in what’s different each time. The design, About us and terms are already there.', v ? '#proposals/' + v.id : '#proposals', v ? v.title : 'All proposals');
    $('of-proposals').innerHTML = '<form class="of-form" novalidate><fieldset><legend>The cover</legend>' + field('title', 'Title', x.title, { max: 100, hint: 'e.g. A live patch bar for your team day' }) + '<div class="of-covers" role="radiogroup" aria-label="Cover picture" style="margin-top:16px">' + COVERS.map(function (c) { return '<label><input type="radio" name="cover" value="' + c[0] + '"' + ((x.cover || 'tote') === c[0] ? ' checked' : '') + '><img' + (c[3] ? ' class="is-cut"' : '') + ' src="images/' + c[2] + '" alt="" loading="lazy">' + c[1] + '</label>'; }).join('') + '</div></fieldset>'
      + clientFields(x) + '<fieldset><legend>Your message to them</legend><p class="of-hint">A few lines about what they asked for and what you’re suggesting.</p>' + field('intro', 'Message', x.intro, { area: 1, tall: 1, max: 4000, opt: 1 }) + '</fieldset>'
      + pairsField('work', 'What we’ll do', 'Each part of the job, and what’s included in it.', '+ Add another part') + '<fieldset><div class="of-3">' + field('date', 'Date', x.date || h.day(new Date()), { type: 'date' }) + field('until', 'Valid until', x.until, { type: 'date', opt: 1 }) + currencyField(x.currency || 'NGN') + '</div></fieldset>' + linesField(items, 'The price', 'Leave this empty if you’re not giving a price yet.') + pairsField('steps', 'Timeline', 'When each thing happens. Leave it empty to skip it.', '+ Add a step')
      + '<fieldset><legend>The same every time</legend><p class="of-hint">Change these for this proposal only. To change them for all new ones, go to <a href="#proposals/wording" style="font-weight:600;color:#5D1AFA">Usual wording</a>.</p><div class="pt-form">' + field('about', 'About us', x.about, { area: 1, max: 3000 }) + field('terms', 'Terms, one on each line', x.terms, { area: 1, tall: 1, max: 5000 }) + field('accept', 'How to go ahead', x.accept, { area: 1, max: 1500 }) + field('from', 'Who it’s from', x.from, { max: 80, opt: 1 }) + '</div></fieldset>'
      + '<div class="of-foot"><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Save proposal</button><a class="pt-cancel" href="' + (v ? '#proposals/' + esc(v.id) : '#proposals') + '">Cancel</a><b data-total aria-live="polite"></b></div></form>';
    var f = $('of-proposals').querySelector('form'), cid = wireClient(f, x), get = wireLines(f, items);
    var work = wirePairs(f, 'work', 'what', 'detail', [['Part of the job', 'e.g. A patch with your logo'], ['Details', 'What’s included']], x.work), steps = wirePairs(f, 'steps', 'when', 'what', [['When', 'e.g. Two weeks before'], ['What happens', 'e.g. You approve the patch']], x.steps);
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = values(f, CLIENT.concat('title', 'date', 'until', 'discount', 'intro', 'about', 'terms', 'accept', 'from')); b.action = 'save'; b.currency = f.elements.currency.value; b.cover = f.elements.cover.value; b.items = get(); b.work = work(); b.steps = steps(); b.clientId = cid(); if (v) b.id = v.id;
      send('proposals', b, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function (d) { DB.clients = null; go('#proposals/' + d.id); });
    });
  }
  function proposalPage(v) {
    $('ps-head').hidden = true;
    var message = hi(v) + 'Here’s our proposal for you. Have a look, and reply to this email if you have any questions or want to go ahead.\n\nThank you!', other = { draft: ['sent'], sent: ['accepted', 'declined'], accepted: ['sent'], declined: ['sent'] }[v.status];
    $('of-proposals').innerHTML = '<div class="of-top"><div><a class="ps-up" href="#proposals">← All proposals</a><h2>' + esc(v.title) + '</h2><p>' + tag(PR[v.status]) + ' For ' + esc(who(v.client)) + (personLine(v) ? ', ' + personLine(v) : '') + '</p></div><div class="of-btns"><a class="pt-ord-edit" href="#proposals/' + esc(v.id) + '/edit">Edit</a><button type="button" class="pt-ord-edit" data-look>See the PDF</button><button type="button" class="pt-ord-edit" data-down>Download</button><button type="button" class="pt-ord-del" data-del>Delete</button></div></div>'
      + '<div class="of-cols"><div><section><h3>The answer</h3><p style="font-size:16px;color:#1A0B45">' + { draft: 'Not sent yet.', sent: 'Waiting to hear back' + (v.until ? '. It’s valid until ' + day(v.until) + '.' : '.'), accepted: 'They said yes.', declined: 'They said no this time.' }[v.status] + '</p><div class="of-btns" style="margin-top:12px">' + (v.status === 'accepted' ? '<a class="pt-ord-add" href="#invoices/new/from/' + esc(v.id) + '">Make an invoice from this</a>' : '') + other.map(function (s) { return '<button type="button" class="pt-ord-edit" data-status="' + s + '">' + { sent: v.status === 'draft' ? 'I’ve sent it myself' : 'Back to waiting', accepted: 'They said yes', declined: 'They said no' }[s] + '</button>'; }).join('') + '</div></section>'
      + (v.work.length ? '<section><h3>What we’ll do</h3>' + v.work.map(function (w) { return '<div class="of-note"><p><b>' + esc(w.what) + '</b></p><p>' + esc(w.detail) + '</p></div>'; }).join('') + '</section>' : '') + (v.items.length ? '<section><h3>The price</h3>' + priced(v) + '</section>' : '') + '</div><div><section class="of-send"><h3>' + (v.emailedAt ? 'Send it again' : 'Send it') + '</h3>' + emailForm(v, message, v.emailedAt) + '<p class="of-said" role="status">' + (v.emailedAt ? 'Emailed on ' + day(v.emailedAt) + '.' : '') + '</p><p class="of-or">Or on WhatsApp</p><p style="font-size:15px;line-height:1.45;color:#4A3F6B">Download the PDF, then attach it to your chat.</p></section></div></div>';
    var box = $('of-proposals'), err = $('of-err-proposals'), again = function () { DB.clients = null; draw('proposals'); }, ef = box.querySelector('[data-email]');
    box.querySelector('[data-look]').addEventListener('click', function () { look('proposals', v, err); });
    box.querySelector('[data-down]').addEventListener('click', function () { download('proposals', v, this, err); });
    ef.addEventListener('submit', function (e) { e.preventDefault(); email('proposals', v, ef, again); });
    box.querySelectorAll('[data-status]').forEach(function (b) { b.addEventListener('click', function () { send('proposals', { action: 'status', id: v.id, status: b.getAttribute('data-status') }, b, err, again); }); });
    box.querySelector('[data-del]').addEventListener('click', function () { if (confirm('Delete “' + v.title + '”? This can’t be undone.')) send('proposals', { action: 'delete', id: v.id }, this, err, function () { DB.clients = null; go('#proposals'); }); });
  }
  function wordingForm() {
    var w = DB.proposals.wording;
    head('Usual wording', 'What new proposals start with. Proposals you’ve already made stay as they are.', '#proposals', 'All proposals');
    $('of-proposals').innerHTML = '<form class="of-form" novalidate><fieldset><div class="pt-form">' + field('about', 'About us', w.about, { area: 1, tall: 1, max: 3000 }) + field('terms', 'Terms, one on each line', w.terms, { area: 1, tall: 1, max: 5000 }) + field('accept', 'How to go ahead', w.accept, { area: 1, max: 1500 }) + '</div></fieldset><div class="of-foot"><p class="pt-error" data-error role="alert"></p><button class="btn pt-go" type="submit">Save wording</button><a class="pt-cancel" href="#proposals">Cancel</a></div></form>';
    var f = $('of-proposals').querySelector('form');
    f.addEventListener('submit', function (e) { e.preventDefault(); var b = values(f, ['about', 'terms', 'accept']); b.action = 'wording'; send('proposals', b, f.querySelector('.pt-go'), f.querySelector('[data-error]'), function () { go('#proposals'); }); });
  }

  // ---------- Ideas ----------
  var PICS = {}, idFilter = { q: '', topic: '', sort: 'new' }, idShown = null;
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return u; } }
  function picInto(img, name) { // pictures need the staff code, so they're fetched rather than linked
    PICS[name] = PICS[name] || h.picture('/api/portal/ideas?pic=' + encodeURIComponent(name)).catch(function (e) { delete PICS[name]; throw e; });
    PICS[name].then(function (u) { img.src = u; }).catch(function () { img.alt = 'This picture couldn’t be loaded.'; });
  }
  function fillPics(box) { box.querySelectorAll('img[data-pic]').forEach(function (i) { picInto(i, i.getAttribute('data-pic')); }); }
  function drawIdeas() {
    var all = DB.ideas.ideas, topics = [], seen = {}; all.forEach(function (x) { var k = x.topic.toLowerCase(); if (k && !seen[k]) { seen[k] = 1; topics.push(x.topic); } }); topics.sort();
    if (idFilter.topic && topics.indexOf(idFilter.topic) < 0) idFilter.topic = '';
    $('of-ideas').innerHTML = '<div class="ps-tools"><label for="id-q" style="position:absolute;left:-9999px">Find an idea</label><input id="id-q" type="search" placeholder="Find an idea" autocomplete="off" value="' + esc(idFilter.q) + '"><select id="id-topic" aria-label="Topic">' + options([['', 'All topics']].concat(topics.map(function (t) { return [t, t]; })), idFilter.topic) + '</select><select id="id-sort" aria-label="Order" style="margin-left:0">' + options([['new', 'Newest first'], ['liked', 'Most liked first']], idFilter.sort) + '</select><label class="id-me">I’m <input id="id-me" type="text" list="id-team" maxlength="60" autocomplete="off" placeholder="Your name" value="' + esc(h.me()) + '"></label></div><datalist id="id-topics">' + topics.map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist><datalist id="id-team">' + team().map(function (t) { return '<option value="' + esc(t) + '">'; }).join('') + '</datalist><div id="id-wall"></div>';
    wall();
    $('id-q').addEventListener('input', function () { idFilter.q = this.value; wall(); }); $('id-topic').addEventListener('change', function () { idFilter.topic = this.value; wall(); }); $('id-sort').addEventListener('change', function () { idFilter.sort = this.value; wall(); });
    $('id-me').addEventListener('change', function () { h.me(this.value.trim()); });
  }
  function count(n, one, more) { return n + ' ' + (n === 1 ? one : more); }
  function wall() {
    var q = idFilter.q.trim().toLowerCase(), all = DB.ideas.ideas, l = all.filter(function (x) { return (!idFilter.topic || x.topic === idFilter.topic) && (!q || [x.title, x.notes, x.topic, x.by].concat(x.links).join('\n').toLowerCase().indexOf(q) >= 0); });
    if (idFilter.sort === 'liked') l = l.slice().sort(function (a, b) { return b.likes.length - a.likes.length; });
    $('id-wall').innerHTML = !all.length ? '<p class="pt-empty">No ideas yet. Press “+ Add an idea” to drop in a thought, a link or a screenshot.</p>' : !l.length ? '<p class="pt-empty">No ideas match.</p>' : '<div class="id-wall">' + l.map(function (x) {
      var facts = [x.links.length ? count(x.links.length, 'link', 'links') : '', x.likes.length ? count(x.likes.length, 'like', 'likes') : '', x.comments.length ? count(x.comments.length, 'comment', 'comments') : ''].filter(Boolean).join(', ');
      return '<button type="button" class="id-card' + (x.pics.length ? '' : ' no-pic') + '" data-idea="' + esc(x.id) + '">' + (x.pics.length ? '<img data-pic="' + esc(x.pics[0]) + '" alt="">' : '') + '<span><b>' + esc(x.title) + '</b>' + (x.notes ? '<em>' + esc(x.notes) + '</em>' : '') + (x.topic || facts ? '<small>' + [esc(x.topic), facts].filter(Boolean).join('<br>') + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
    fillPics($('id-wall'));
  }
  function idea() { return find(DB.ideas && DB.ideas.ideas, idShown); }
  function mine() { var n = ($('id-who') || $('id-me')).value.trim(); if (n) { h.me(n); $('id-me').value = n; } return n; }
  function showIdea(id) {
    idShown = id; var x = idea(), d = $('id-dialog'); if (!x) return;
    var me = h.me(), liked = !!me && h.has(x.likes, me);
    d.innerHTML = (x.pics.length ? '<div class="id-pics">' + x.pics.map(function (p) { return '<img data-pic="' + esc(p) + '" alt="">'; }).join('') + '</div>' : '') + '<h3 id="id-title">' + esc(x.title) + '</h3><p class="id-by">' + (x.by ? 'From ' + esc(x.by) + ', ' : 'Added ') + day(x.createdAt) + (x.topic ? ', in ' + esc(x.topic) : '') + '</p>' + (x.notes ? '<p class="id-notes">' + esc(x.notes) + '</p>' : '')
      + (x.links.length ? '<div class="id-links">' + x.links.map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" title="' + esc(u) + '">' + esc(host(u)) + '</a>'; }).join('') + '</div>' : '')
      + '<div class="id-acts of-btns"><button type="button" class="pt-ord-edit id-like" aria-pressed="' + liked + '">' + (liked ? 'Liked' : 'Like') + (x.likes.length ? ' (' + x.likes.length + ')' : '') + '</button>' + (x.likes.length ? '<span class="id-by">' + esc(x.likes.join(', ')) + '</span>' : '') + '<button type="button" class="pt-ord-edit" data-edit style="margin-left:auto">Edit</button><button type="button" class="pt-ord-edit" data-close>Close</button></div>'
      + x.comments.map(function (c) { return '<div class="of-note"><p>' + esc(c.text) + '</p><small><span>' + esc(c.by) + ', ' + day(c.at) + '</span><button type="button" data-uncomment="' + esc(c.id) + '">Delete</button></small></div>'; }).join('')
      + '<form class="id-say" novalidate><div class="pt-field"><label for="id-text">Comment</label><textarea id="id-text" name="text" maxlength="2000"></textarea></div><div class="pt-field" style="width:150px"><label for="id-who">Your name</label><input id="id-who" name="by" type="text" list="id-team" maxlength="60" autocomplete="off" value="' + esc(me) + '"></div><button class="pt-ord-add" type="submit" style="justify-self:start">Add comment</button></form><p class="pt-error" data-error role="alert"></p>';
    fillPics(d); if (!d.open) d.showModal();
    var err = d.querySelector('[data-error]'), again = function () { wall(); showIdea(id); }, named = function () { var n = mine(); if (!n) { err.textContent = 'Add your name first.'; $('id-who').focus(); } return n; }, f = d.querySelector('form');
    d.querySelector('.id-like').addEventListener('click', function () { var n = named(); if (n) send('ideas', { action: 'like', id: id, by: n, on: !h.has(x.likes, n) }, this, err, again); });
    f.addEventListener('submit', function (e) { e.preventDefault(); var n = named(); if (n) send('ideas', { action: 'comment', id: id, by: n, text: f.elements.text.value }, f.querySelector('[type=submit]'), err, again); });
    d.querySelectorAll('[data-uncomment]').forEach(function (b) { b.addEventListener('click', function () { if (confirm('Delete this comment? This can’t be undone.')) send('ideas', { action: 'comment-delete', id: id, entry: b.getAttribute('data-uncomment') }, b, err, again); }); });
    d.querySelector('[data-close]').addEventListener('click', function () { d.close(); }); d.querySelector('[data-edit]').addEventListener('click', function () { ideaForm(x); });
  }
  function shrink(file) { // a phone photo becomes a sensible size before it's sent
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), img = new Image(); img.onerror = function () { URL.revokeObjectURL(u); no(); };
      img.onload = function () { var k = Math.min(1, 1300 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k)); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.8)); };
      img.src = u;
    });
  }
  function ideaForm(x) {
    var d = $('id-dialog'), keep = x ? x.pics.slice() : [], fresh = []; idShown = null;
    d.innerHTML = '<h3 id="id-title">' + (x ? 'Edit idea' : 'Add an idea') + '</h3><form class="pt-form" novalidate style="margin-top:18px">' + field('title', 'What’s the idea?', x && x.title, { max: 140 }) + field('notes', 'More about it', x && x.notes, { area: 1, max: 5000, opt: 1 }) + field('links', 'Links, one on each line', x && x.links.join('\n'), { area: 1, opt: 1, hint: 'Paste from Instagram, Pinterest, TikTok or any website' })
      + '<div class="pt-field"><label for="of-pics">Pictures <span class="opt">(optional, up to 6)</span></label><input id="of-pics" name="pics" type="file" accept="image/*" multiple><div class="id-new"></div></div><div class="pt-two">' + field('topic', 'Topic', x ? x.topic : idFilter.topic, { max: 40, opt: 1, list: 'id-topics', hint: 'e.g. Weddings' }) + field('by', 'From', x ? x.by : h.me(), { max: 60, opt: 1, list: 'id-team' }) + '</div><p class="pt-error" data-error role="alert"></p><div class="pt-confirm-btns"><button class="btn pt-go" type="submit">Save idea</button><button class="pt-cancel" type="button" data-close>Cancel</button>' + (x ? '<button class="pt-ord-del" type="button" data-del>Delete idea</button>' : '') + '</div></form>';
    var f = d.querySelector('form'), err = f.querySelector('[data-error]'), box = f.querySelector('.id-new'), btn = f.querySelector('.pt-go');
    var show = function () { box.innerHTML = keep.map(function (p, i) { return '<span><img data-pic="' + esc(p) + '" alt=""><button type="button" data-k="' + i + '" aria-label="Remove this picture">×</button></span>'; }).concat(fresh.map(function (p, i) { return '<span><img src="' + p + '" alt=""><button type="button" data-f="' + i + '" aria-label="Remove this picture">×</button></span>'; })).join(''); fillPics(box); };
    var addFiles = function (files) {
      files = [].filter.call(files, function (y) { return /^image\//.test(y.type); }); if (!files.length) return; err.textContent = '';
      if (keep.length + fresh.length + files.length > 6) { err.textContent = 'An idea can have up to 6 pictures.'; return; }
      btn.disabled = true;
      Promise.all(files.map(function (y) { return shrink(y).catch(function () { return null; }); })).then(function (l) { btn.disabled = false; if (l.indexOf(null) >= 0) err.textContent = 'One of those pictures couldn’t be opened. Try a JPG or PNG.'; fresh = fresh.concat(l.filter(Boolean)); show(); });
    };
    show(); if (!d.open) d.showModal(); f.elements.title.focus();
    f.elements.pics.addEventListener('change', function () { addFiles(this.files); this.value = ''; });
    f.addEventListener('paste', function (e) { if (e.clipboardData && e.clipboardData.files.length) { e.preventDefault(); addFiles(e.clipboardData.files); } });
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-k')) keep.splice(+b.getAttribute('data-k'), 1); else fresh.splice(+b.getAttribute('data-f'), 1); show(); });
    d.querySelector('[data-close]').addEventListener('click', function () { if (x) showIdea(x.id); else d.close(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = values(f, ['title', 'notes', 'topic', 'by']); b.action = 'save'; b.links = f.elements.links.value.split(/\s+/).filter(Boolean); b.keep = keep; b.pics = fresh.map(function (p) { return p.split(',')[1]; }); if (x) b.id = x.id;
      send('ideas', b, btn, err, function () { d.close(); draw('ideas'); });
    });
    if (x) d.querySelector('[data-del]').addEventListener('click', function () { if (confirm('Delete “' + x.title + '”? This can’t be undone.')) send('ideas', { action: 'delete', id: x.id }, this, err, function () { d.close(); draw('ideas'); }); });
  }

  // ---------- Setting up ----------
  var DRAW = { clients: drawClients, forms: drawForms, invoices: drawInvoices, proposals: drawProposals, ideas: drawIdeas };
  Object.keys(DRAW).forEach(function (t) { $('pt-tool-' + t).innerHTML = '<p class="pt-error" id="of-err-' + t + '" role="alert" style="padding-bottom:14px"></p><div id="of-' + t + '"></div>';
    $('of-' + t).addEventListener('input', function () { typed[t] = true; });
    $('of-' + t).addEventListener('click', function (e) { var r = e.target.closest('tr[data-go]'); if (r && !e.target.closest('a') && !String(getSelection())) location.hash = r.getAttribute('data-go'); });
  });
  $('pt-tool-clients').insertAdjacentHTML('afterend', '<datalist id="of-people"></datalist>');
  $('pt-tool-ideas').insertAdjacentHTML('beforeend', '<dialog class="tk-dialog id-dialog" id="id-dialog" aria-labelledby="id-title"></dialog>');
  $('pt-tool-ideas').addEventListener('click', function (e) { var c = e.target.closest('[data-idea]'); if (c) showIdea(c.getAttribute('data-idea')); });
  $('id-add').addEventListener('click', function () { if (DB.ideas) ideaForm(null); });
  return {
    open: open, ready: function (tool) { return !!DB[tool]; }, late: lateFollow, who: who, sums: sums,
    clear: function () { DB = {}; SHOWN = {}; TAB = {}; FIND = {}; Object.keys(sent).forEach(function (k) { sent[k]++; }); Object.keys(PICS).forEach(function (k) { PICS[k].then(URL.revokeObjectURL, function () {}); }); PICS = {}; if ($('id-dialog').open) $('id-dialog').close(); $('id-dialog').innerHTML = ''; $('of-people').innerHTML = ''; Object.keys(DRAW).forEach(function (t) { $('of-' + t).innerHTML = ''; }); }
  };
};
