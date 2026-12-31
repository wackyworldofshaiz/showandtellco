// Makes PDFs in the browser, with nothing to install: STCPdf.invoice(...) and STCPdf.proposal(...) each give back a Blob.
// Used by the staff portal and the invoice page customers open. The words in the PDFs are real text in our own
// font (Jost, in assets/fonts/pdf), so they can be searched and copied.
// Measurements are in points (an A4 page is 595 by 842), counted from the top left of the page.
(function () {
  var W = 595.28, H = 841.89, VIOLET = '#5D1AFA', INK = '#1A0B45', LIME = '#E4EE3F', PALE = '#F4F0FF', LINE = '#CFC6F2', SOFT = '#5A5170', WHITE = '#FFFFFF';
  var here = (document.currentScript && document.currentScript.src || 'assets/pdf.js').replace(/pdf\.js.*$/, '');
  var COVERS = { tote: 'home/hero-tote-patches.webp', kids: 'junior/patched-tote.webp', lagos: 'story-kits/danfo-days-scene.webp', kit: 'story-kits/danfo-days-flatlay.webp' };

  // ---------- Fonts ----------
  // Each weight is two files: everyday letters, then the rest. Jost has no ₦ and no dotted letters like ẹ, ọ and ṣ, so
  // those are drawn here: an N with two bars, and the plain letter with a dot under it. See runs() and text().
  var fonts = {};
  function readFont(buf) {
    var d = new DataView(buf), t = {}, i, j;
    for (i = 0; i < d.getUint16(4); i++) { var p = 12 + i * 16, tag = ''; for (j = 0; j < 4; j++) tag += String.fromCharCode(d.getUint8(p + j)); t[tag] = d.getUint32(p + 8); }
    var em = d.getUint16(t.head + 18), n = d.getUint16(t.hhea + 34), glyphs = d.getUint16(t.maxp + 4), widths = [], map = {};
    for (i = 0; i < glyphs; i++) widths.push(d.getUint16(t.hmtx + Math.min(i, n - 1) * 4) * 1000 / em);
    for (i = 0; i < d.getUint16(t.cmap + 2); i++) {
      var c = t.cmap + d.getUint32(t.cmap + 4 + i * 8 + 4);
      if (d.getUint16(c) !== 4) continue;
      var segs = d.getUint16(c + 6) / 2, ends = c + 14, starts = ends + segs * 2 + 2, deltas = starts + segs * 2, offs = deltas + segs * 2;
      for (j = 0; j < segs; j++) {
        var a = d.getUint16(starts + j * 2), b = d.getUint16(ends + j * 2), delta = d.getUint16(deltas + j * 2), off = d.getUint16(offs + j * 2);
        for (var ch = a; ch <= b && ch < 0xFFFF; ch++) {
          var g = off ? d.getUint16(offs + j * 2 + off + (ch - a) * 2) : ch;
          if (g || !off) g = (g + delta) & 0xFFFF;
          if (g && !map[ch]) map[ch] = g;
        }
      }
    }
    var s = function (o) { return d.getInt16(o) * 1000 / em; };
    return { bytes: new Uint8Array(buf), widths: widths, map: map, up: s(t.hhea + 4), down: s(t.hhea + 6), box: [36, 38, 40, 42].map(function (o) { return Math.round(s(t.head + o)); }) };
  }
  function loadFonts() {
    return Promise.all([400, 600, 800].map(function (w) {
      return fonts[w] || (fonts[w] = Promise.all(['latin', 'latin-ext'].map(function (x) {
        return fetch(here + 'fonts/pdf/jost-' + x + '-' + w + '.ttf').then(function (r) { if (!r.ok) throw new Error('font'); return r.arrayBuffer(); }).then(readFont);
      })).catch(function (e) { delete fonts[w]; throw e; }));
    })).then(function (l) { return { 400: l[0], 600: l[1], 800: l[2] }; });
  }

  // ---------- Pictures ----------
  // Drawn on a plain colour and saved as a JPEG. tint: recolour the whole picture (for the logo).
  function picture(src, wide, back, tint) {
    return new Promise(function (ok, no) {
      var img = new Image(); img.onerror = no;
      img.onload = function () {
        var w = Math.min(wide, img.naturalWidth), h = Math.round(w * img.naturalHeight / img.naturalWidth), c = document.createElement('canvas'), g = c.getContext('2d');
        c.width = w; c.height = h; g.drawImage(img, 0, 0, w, h);
        if (tint) { g.globalCompositeOperation = 'source-in'; g.fillStyle = tint; g.fillRect(0, 0, w, h); }
        g.globalCompositeOperation = 'destination-over'; g.fillStyle = back; g.fillRect(0, 0, w, h);
        c.toBlob(function (b) { if (!b) return no(new Error('picture')); b.arrayBuffer().then(function (a) { ok({ bytes: new Uint8Array(a), w: w, h: h }); }, no); }, 'image/jpeg', 0.9);
      };
      img.src = here.replace(/assets\/$/, 'images/') + src;
    });
  }

  // ---------- The document ----------
  function rgb(c) { return [1, 3, 5].map(function (i) { return (parseInt(c.substr(i, 2), 16) / 255).toFixed(3); }).join(' '); }
  function n(v) { return String(Math.round(v * 100) / 100); }
  function Doc(F, title) { this.F = F; this.title = title; this.pages = []; this.pics = []; this.used = {}; this.add(); }
  Doc.prototype = {
    add: function () { this.page = { ops: [], links: [] }; this.pages.push(this.page); },
    // Splits words into runs, one per font file. A drawn letter is a run of its own: say is the letter to copy, draw is
    // what to add to it. Emoji, and anything else that can't be written in this font, are left out.
    runs: function (str, w) {
      var out = [], F = this.F[w], last = null, find = function (c) { return F[0].map[c] ? 0 : F[1].map[c] ? 1 : -1; };
      function put(c, say, draw) {
        var k = find(c); if (k < 0) return;
        if (!last || last.k !== k || say || last.say) out.push(last = { k: k, g: [], c: [], say: say, draw: draw });
        last.g.push(F[k].map[c]); last.c.push(c);
      }
      Array.from(String(str).normalize('NFC').replace(/\s/g, ' ')).forEach(function (ch) {
        var c = ch.codePointAt(0);
        if (find(c) >= 0) return put(c);
        if (ch === '₦') return put(78, ch, 'bars');
        var parts = Array.from(ch.normalize('NFD')), dot = parts.indexOf('\u0323') > 0;
        if (parts.length < 2) return;
        put(parts[0].codePointAt(0), dot ? (parts[0] + '\u0323').normalize('NFC') : '', dot ? 'dot' : '');
        parts.slice(1).forEach(function (m) { if (m !== '\u0323') put(m.codePointAt(0)); });
      });
      return out;
    },
    width: function (str, size, w, tight) {
      var F = this.F[w || 400], t = 0;
      this.runs(str, w || 400).forEach(function (r) { r.g.forEach(function (g) { t += F[r.k].widths[g] * size / 1000 + (tight || 0); }); });
      return t;
    },
    // y is the line the letters stand on. o: { size, w, color, right: x is the right-hand end, tight: space between letters }
    text: function (x, y, str, o) {
      o = o || {}; var self = this, size = o.size || 11, w = o.w || 400, tight = o.tight || 0;
      if (o.right) x -= this.width(str, size, w, tight);
      var s = 'BT ' + rgb(o.color || INK) + ' rg ' + n(tight) + ' Tc 1 0 0 1 ' + n(x) + ' ' + n(H - y) + ' Tm', extra = [];
      this.runs(str, w).forEach(function (r) {
        var f = self.F[w][r.k], id = 'F' + w + r.k, u = self.used[id] = self.used[id] || { f: f, g: {} }, wide = 0;
        r.g.forEach(function (g) { wide += f.widths[g] * size / 1000 + tight; });
        if (r.say) s += ' /Span << /ActualText <FEFF' + r.say.split('').map(function (c) { return ('000' + c.charCodeAt(0).toString(16)).slice(-4); }).join('') + '> >> BDC';
        s += ' /' + id + ' ' + n(size) + ' Tf <' + r.g.map(function (g, i) { u.g[g] = r.c[i]; return ('000' + g.toString(16)).slice(-4); }).join('') + '> Tj' + (r.say ? ' EMC' : '');
        if (r.draw === 'bars') [0.27, 0.42].forEach(function (up) { var thick = size * (w === 400 ? 0.05 : w === 600 ? 0.066 : 0.08); extra.push([x - size * 0.01, y - size * up - thick / 2, wide - tight + size * 0.02, thick, 0]); });
        if (r.draw === 'dot') { var c = size * (w === 400 ? 0.1 : w === 600 ? 0.125 : 0.155); extra.push([x + (wide - tight - c) / 2, y + size * 0.1, c, c, c / 2]); }
        x += wide;
      });
      this.page.ops.push(s + ' ET');
      extra.forEach(function (e) { self.box(e[0], e[1], e[2], e[3], o.color || INK, e[4]); });
    },
    wrap: function (str, max, size, w, tight) {
      var self = this, out = [];
      // Emoji can't be written in this font, so take the space before one too. Phone numbers stay on one line.
      str = String(str == null ? '' : str).replace(/ ?(?![©®™])\p{Extended_Pictographic}[\uFE0F\u200D\p{Emoji_Modifier}\p{Extended_Pictographic}]*/gu, '').replace(/\+\d[\d ]{7,16}\d/g, function (m) { return m.replace(/ /g, '\u00A0'); });
      str.split('\n').forEach(function (para) {
        var row = '';
        para.split(/[ \t]+/).filter(Boolean).forEach(function (word) {
          if (row && self.width(row + ' ' + word, size, w, tight) > max) { out.push(row); row = ''; }
          while (self.width(word, size, w, tight) > max) { // one very long word, like a web address
            var i = word.length; while (i > 1 && self.width(word.slice(0, i), size, w, tight) > max) i--;
            out.push(word.slice(0, i)); word = word.slice(i);
          }
          row = row ? row + ' ' + word : word;
        });
        out.push(row);
      });
      return out;
    },
    box: function (x, y, w, h, color, r) {
      var b = H - y - h, k = (r = r || 0) * 0.4477, p = function () { return [].map.call(arguments, n).join(' '); };
      this.page.ops.push(rgb(color) + ' rg ' + (!r ? p(x, b, w, h) + ' re f' : p(x + r, b) + ' m ' + p(x + w - r, b) + ' l ' + p(x + w - k, b, x + w, b + k, x + w, b + r) + ' c ' + p(x + w, b + h - r) + ' l ' + p(x + w, b + h - k, x + w - k, b + h, x + w - r, b + h) + ' c '
        + p(x + r, b + h) + ' l ' + p(x + k, b + h, x, b + h - k, x, b + h - r) + ' c ' + p(x, b + r) + ' l ' + p(x, b + k, x + k, b, x + r, b) + ' c f'));
    },
    line: function (x, y, x2, color, thick) { this.page.ops.push(rgb(color || LINE) + ' RG ' + n(thick || 0.75) + ' w ' + n(x) + ' ' + n(H - y) + ' m ' + n(x2) + ' ' + n(H - y) + ' l S'); },
    pic: function (p, x, y, w, h) { // h: crop to this height, keeping the middle
      var full = w * p.h / p.w, i = this.pics.indexOf(p); if (i < 0) i = this.pics.push(p) - 1;
      this.page.ops.push('q ' + (h ? n(x) + ' ' + n(H - y - h) + ' ' + n(w) + ' ' + n(h) + ' re W n ' : '') + n(w) + ' 0 0 ' + n(full) + ' ' + n(x) + ' ' + n(H - y - (h ? h + (full - h) / 2 : full)) + ' cm /P' + i + ' Do Q');
    },
    link: function (x, y, w, h, url) { this.page.links.push([x, H - y - h, x + w, H - y, url]); },
    save: function () {
      var self = this, objs = [null], bytes = function (s) { var a = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a; };
      var obj = function (head, body) { objs.push({ head: head, body: body }); return objs.length - 1; };
      var utf = function (s) { var h = 'FEFF'; for (var i = 0; i < s.length; i++) h += ('000' + s.charCodeAt(i).toString(16)).slice(-4); return '<' + h + '>'; };
      var pack = function (b, extra) {
        if (typeof CompressionStream === 'undefined') return Promise.resolve(obj('<< ' + extra + ' /Length ' + b.length + ' >>', b));
        return new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function (z) { return obj('<< ' + extra + ' /Filter /FlateDecode /Length ' + z.byteLength + ' >>', new Uint8Array(z)); });
      };
      var res = '/Font <<', job = Promise.resolve();
      Object.keys(self.used).forEach(function (id) {
        var u = self.used[id], f = u.f, gids = Object.keys(u.g).map(Number).sort(function (a, b) { return a - b; }), hex = function (v) { return ('000' + v.toString(16)).slice(-4); }, file, name = '/STJost' + id;
        job = job.then(function () { return pack(f.bytes, '/Length1 ' + f.bytes.length); }).then(function (o) {
          file = o; var cm = '/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /STC def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n';
          for (var i = 0; i < gids.length; i += 90) { var part = gids.slice(i, i + 90); cm += part.length + ' beginbfchar\n' + part.map(function (g) { return '<' + hex(g) + '> <' + hex(u.g[g]) + '>'; }).join('\n') + '\nendbfchar\n'; }
          return pack(bytes(cm + 'endcmap CMapName currentdict /CMap defineresource pop end end'), '');
        }).then(function (uni) {
          var desc = obj('<< /Type /FontDescriptor /FontName ' + name + ' /Flags 32 /FontBBox [' + f.box.join(' ') + '] /ItalicAngle 0 /Ascent ' + Math.round(f.up) + ' /Descent ' + Math.round(f.down) + ' /CapHeight 700 /StemV 80 /FontFile2 ' + file + ' 0 R >>');
          var cid = obj('<< /Type /Font /Subtype /CIDFontType2 /BaseFont ' + name + ' /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ' + desc + ' 0 R /CIDToGIDMap /Identity /DW 500 /W [' + gids.map(function (g) { return g + ' [' + n(f.widths[g]) + ']'; }).join(' ') + '] >>');
          res += ' /' + id + ' ' + obj('<< /Type /Font /Subtype /Type0 /BaseFont ' + name + ' /Encoding /Identity-H /DescendantFonts [' + cid + ' 0 R] /ToUnicode ' + uni + ' 0 R >>') + ' 0 R';
        });
      });
      return job.then(function () {
        res += ' >> /XObject <<' + self.pics.map(function (p, i) { return ' /P' + i + ' ' + obj('<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.bytes.length + ' >>', p.bytes) + ' 0 R'; }).join('') + ' >>';
        return Promise.all(self.pages.map(function (p) { return pack(bytes(p.ops.join('\n')), ''); }));
      }).then(function (streams) {
        var tree = objs.length + streams.length, kids = streams.map(function (st, i) {
          var a = self.pages[i].links.map(function (l) { return '<< /Type /Annot /Subtype /Link /Border [0 0 0] /Rect [' + l.slice(0, 4).map(n).join(' ') + '] /A << /S /URI /URI (' + l[4].replace(/[\\()]/g, '\\$&') + ') >> >>'; }).join(' ');
          return obj('<< /Type /Page /Parent ' + tree + ' 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << ' + res + ' >> /Contents ' + st + ' 0 R' + (a ? ' /Annots [' + a + ']' : '') + ' >>');
        });
        obj('<< /Type /Pages /Count ' + kids.length + ' /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] >>');
        var root = obj('<< /Type /Catalog /Pages ' + tree + ' 0 R /Lang (en-GB) /ViewerPreferences << /DisplayDocTitle true >> >>'), info = obj('<< /Title ' + utf(self.title) + ' /Author ' + utf('Show and Tell Co') + ' >>');
        var parts = [bytes('%PDF-1.7\n%\xE2\xE3\xCF\xD3\n')], at = parts[0].length, where = [], push = function (b) { parts.push(b); at += b.length; };
        for (var i = 1; i < objs.length; i++) { where[i] = at; push(bytes(i + ' 0 obj\n' + objs[i].head + '\n')); if (objs[i].body) { push(bytes('stream\n')); push(objs[i].body); push(bytes('\nendstream\n')); } push(bytes('endobj\n')); }
        var x = at; push(bytes('xref\n0 ' + objs.length + '\n0000000000 65535 f \n' + where.slice(1).map(function (o) { return ('0000000000' + o).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<< /Size ' + objs.length + ' /Root ' + root + ' 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + x + '\n%%EOF'));
        return new Blob(parts, { type: 'application/pdf' });
      });
    }
  };

  function money(v, cur) { var e = cur === 'EUR'; return (e ? '€' : '₦') + Number(v || 0).toLocaleString('en-GB', { minimumFractionDigits: e || v % 1 ? 2 : 0, maximumFractionDigits: e || v % 1 ? 2 : 0 }); }
  function day(d) { return new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function whole(c) { return [c.name, c.company].filter(Boolean); }
  // "Show and Tell Co, showandtellco.shop" and the page number at the bottom of each page. skip: how many pages to leave alone (a cover).
  function feet(d, label, skip) {
    d.pages.forEach(function (p, i) {
      if (i < skip) return; d.page = p;
      d.line(44, H - 46, W - 44); d.text(44, H - 28, 'Show and Tell Co, showandtellco.shop', { size: 9, color: SOFT });
      d.text(W - 44, H - 28, label + ', page ' + (i + 1) + ' of ' + d.pages.length, { size: 9, color: SOFT, right: true });
    });
  }
  // A flowing page: at.y moves down as things are added, and room(h) starts a new page when h won't fit.
  function flow(d, x, right, top) {
    var at = { y: top, room: function (h) { if (at.y + h > H - 66) { d.add(); at.y = 62; if (at.onPage) at.onPage(); return true; } return false; },
      words: function (str, o) {
        o = o || {}; var size = o.size || 11, lead = o.lead || size * 1.5;
        d.wrap(str, right - (o.x || x), size, o.w).forEach(function (row) { if (!row) { at.y += lead * 0.55; return; } at.room(lead); at.y += lead; d.text(o.x || x, at.y - lead * 0.28, row, Object.assign({}, o, { size: size })); });
      } };
    return at;
  }
  // The priced lines and their totals, on an invoice or a proposal
  function prices(d, at, v, x, right, extra) {
    var cols = [right - 158, right - 78, right], size = 10.5, max = cols[0] - 40 - x - 8;
    var most = v.items.reduce(function (m, r) { return Math.max(m, d.width(money(r.total, v.currency), size, 600)); }, 60) + 14; cols[1] = right - most;
    most = v.items.reduce(function (m, r) { return Math.max(m, d.width(money(r.price, v.currency), size)); }, 40) + 16; cols[0] = cols[1] - most; max = cols[0] - 34 - x;
    var head = function () {
      d.text(x, at.y + 11, 'What it’s for', { size: 9.5, w: 600, color: SOFT }); d.text(cols[0], at.y + 11, 'Qty', { size: 9.5, w: 600, color: SOFT, right: true }); d.text(cols[1], at.y + 11, 'Each', { size: 9.5, w: 600, color: SOFT, right: true }); d.text(right, at.y + 11, 'Total', { size: 9.5, w: 600, color: SOFT, right: true });
      at.y += 19; d.line(x, at.y, right, INK, 1);
    };
    at.room(70); head(); at.onPage = head;
    v.items.forEach(function (r) {
      var rows = d.wrap(r.what, max, size), h = rows.length * 15 + 13;
      at.room(h); rows.forEach(function (row, i) { d.text(x, at.y + 19 + i * 15, row, { size: size }); });
      d.text(cols[0], at.y + 19, r.qty.toLocaleString('en-GB'), { size: size, right: true }); d.text(cols[1], at.y + 19, money(r.price, v.currency), { size: size, right: true }); d.text(right, at.y + 19, money(r.total, v.currency), { size: size, w: 600, right: true });
      at.y += h; d.line(x, at.y, right);
    });
    at.onPage = null;
    var sums = [].concat(v.delivery || v.discount ? [['Subtotal', v.subtotal]] : [], v.delivery ? [['Delivery', v.delivery]] : [], v.discount ? [['Discount', -v.discount]] : []), left = Math.max(x, right - 230);
    at.room(sums.length * 19 + 44); at.y += 8;
    sums.forEach(function (r) { at.y += 19; d.text(left, at.y, r[0], { size: size }); d.text(right, at.y, (r[1] < 0 ? '−' : '') + money(Math.abs(r[1]), v.currency), { size: size, right: true }); });
    at.y += 26; d.text(left, at.y, 'Total', { size: 15, w: 800 }); d.text(right, at.y, money(v.total, v.currency), { size: 15, w: 800, right: true });
    (extra || []).forEach(function (r) { at.room(19); at.y += 19; d.text(left, at.y, r[0], { size: size, color: SOFT }); d.text(right, at.y, r[1], { size: size, color: SOFT, right: true }); });
    at.y += 10;
  }

  // ---------- An invoice ----------
  // o: { bank: the bank details, online: can they pay on the website?, link: the invoice's own page }
  function invoice(v, o) {
    o = o || {};
    return Promise.all([loadFonts(), picture('brand/logo-horizontal-violet.png', 640, WHITE)]).then(function (got) {
      var d = new Doc(got[0], 'Invoice ' + v.number + ' from Show and Tell Co'), x = 44, right = W - 44, done = v.balance <= 0, dead = v.status === 'cancelled';
      d.pic(got[1], x, 46, 156);
      d.text(right, 62, v.number, { size: 12, w: 600, right: true });
      d.text(x - 1, 138, 'Invoice', { size: 44, w: 800, color: VIOLET, tight: -0.9 });
      // Who it's for and when, beside what's owed
      var y = 176, col = 330;
      d.text(x, y, 'For', { size: 9.5, w: 600, color: SOFT });
      var who = whole(v.client).concat(v.client.address || [], v.client.email || []);
      var yy = y + 18; who.forEach(function (row, i) { d.wrap(row, 165, 11, i ? 400 : 600).forEach(function (r) { d.text(x, yy, r, { size: 11, w: i ? 400 : 600 }); yy += 16; }); });
      d.text(232, y, 'Date', { size: 9.5, w: 600, color: SOFT }); d.text(232, y + 18, day(v.date), { size: 11 });
      if (v.due) { d.text(232, y + 46, 'Due', { size: 9.5, w: 600, color: SOFT }); d.text(232, y + 64, day(v.due), { size: 11, w: 600 }); }
      var bx = 366, bw = right - bx, say = dead ? 'Cancelled' : done ? 'Paid in full' : v.paid ? 'Left to pay' : 'To pay', big = money(dead ? v.total : done ? v.paid : v.balance, v.currency), bs = 25;
      while (d.width(big, bs, 800) > bw - 36) bs -= 1;
      d.box(bx, y - 14, bw, 88, dead ? PALE : done ? LIME : VIOLET, 10);
      d.text(bx + 18, y + 14, say, { size: 11, w: 600, color: dead || done ? INK : LIME }); d.text(bx + 18, y + 50, big, { size: bs, w: 800, color: dead || done ? INK : WHITE });
      var at = flow(d, x, right, Math.max(yy + 14, y + 104));
      prices(d, at, v, x, right, v.payments.map(function (p) { return ['Paid ' + day(p.date), '−' + money(p.amount, v.currency)]; }).concat(v.paid ? [['Left to pay', money(Math.max(0, v.balance), v.currency)]] : []));
      if (!done && !dead && (o.bank || o.online)) {
        var rows = o.bank ? d.wrap(o.bank, 250, 11) : [], tall = Math.max(rows.length * 16 + 54, o.online ? 104 : 0);
        at.y += 18; at.room(tall + 6); var top = at.y; d.box(x, top, right - x, tall, PALE, 10);
        if (o.bank) { d.text(x + 18, top + 27, 'Pay by bank transfer', { size: 13, w: 800 }); rows.forEach(function (r, i) { d.text(x + 18, top + 49 + i * 16, r, { size: 11 }); }); }
        if (o.online) {
          var px = o.bank ? col + 12 : x + 18; d.text(px, top + 27, o.bank ? 'Or pay online' : 'Pay online', { size: 13, w: 800 });
          d.box(px, top + 42, 150, 34, VIOLET, 8); d.text(px + 75 - d.width('Pay this invoice', 12, 600) / 2, top + 63.5, 'Pay this invoice', { size: 12, w: 600, color: WHITE }); d.link(px, top + 42, 150, 34, o.link);
        }
        at.y = top + tall;
        if (o.bank) { at.y += 4; at.words('Please use ' + v.number + ' as the reference, so we know the transfer is yours.', { size: 10, color: SOFT }); }
      }
      if (v.note) { at.y += 20; at.words(v.note, { size: 11 }); }
      feet(d, v.number, 0);
      return d.save();
    });
  }

  // ---------- A proposal ----------
  function proposal(p) {
    var cover = COVERS[p.cover] ? p.cover : 'tote', cut = cover === 'tote' || cover === 'kids';
    return Promise.all([loadFonts(), picture('brand/logo-horizontal-violet.png', 640, VIOLET, WHITE), picture(COVERS[cover], 1100, cut ? VIOLET : WHITE)]).then(function (got) {
      var d = new Doc(got[0], p.title + ': a proposal from Show and Tell Co'), x = 44, body = 186, right = W - 44, pic = got[2];
      // The cover
      d.box(-3, -3, W + 6, H + 6, VIOLET); d.pic(got[1], x, 46, 156);
      var size = 58, rows; do { size -= 2; rows = d.wrap(p.title, right - x, size, 800, -size * 0.02); } while (size > 26 && (rows.length > 3 || rows.some(function (r) { return r.length > 3 && p.title.split(/\s+/).indexOf(r) < 0 && r.indexOf(' ') < 0; })));
      var y = 128 + size * 0.75; rows.slice(0, 6).forEach(function (r) { d.text(x - 2, y, r, { size: size, w: 800, color: WHITE, tight: -size * 0.02 }); y += size * 1.02; });
      y += 30 - size * 0.4; d.text(x, y, 'A proposal for', { size: 14, color: WHITE }); 
      whole(p.client).forEach(function (r, i) { d.wrap(r, right - x, 18, i ? 400 : 600).forEach(function (q) { y += 24; d.text(x, y, q, { size: 18, w: i ? 400 : 600, color: i ? WHITE : LIME }); }); });
      var foot = H - 74, space = foot - y - 26;
      if (cut) { var tall = Math.min(space + 6, 430), wide = tall * pic.w / pic.h; if (tall > 140) d.pic(pic, W - wide - 40, foot - tall + (cover === 'tote' ? 2 : 0), wide); }
      else if (space > 120) d.pic(pic, 0, foot - Math.min(space, 420), W, Math.min(space, 420));
      d.box(-3, foot, W + 6, 80, LIME);
      d.text(x, foot + 44, day(p.date), { size: 13, w: 600 }); if (p.until) d.text(right, foot + 44, 'Valid until ' + day(p.until), { size: 13, w: 600, right: true });
      // The pages: headings on the left, words on the right
      d.add(); var at = flow(d, body, right, 62), first = true;
      function part(title, need) {
        if (!first) { at.y += 26; if (!at.room(need || 70)) { d.line(x, at.y, right, INK, 1); at.y += 24; } }
        first = false; d.wrap(title, body - x - 18, 17, 800).forEach(function (r, i) { d.text(x, at.y + 14 + i * 20, r, { size: 17, w: 800, color: VIOLET }); });
      }
      var hello = p.client.name ? 'Hello ' + p.client.name.split(' ')[0] : 'Hello';
      if (p.intro) { part(hello); at.words(p.intro); }
      if (p.about) { part('About us'); at.words(p.about); }
      if (p.work.length) { part('What we’ll do'); p.work.forEach(function (r, i) { if (i) at.y += 10; at.room(34); if (r.what) at.words(r.what, { w: 600, size: 12 }); if (r.detail) at.words(r.detail); }); }
      if (p.items.length) { part('The price', 110); prices(d, at, p, body, right); }
      if (p.steps.length) {
        part('Timeline'); p.steps.forEach(function (r, i) {
          var a = d.wrap(r.when, 100, 11, 600), b = d.wrap(r.what, right - body - 116, 11), h = Math.max(a.length, b.length) * 16.5;
          if (i) at.y += 8; at.room(h); a.forEach(function (q, k) { d.text(body, at.y + 12 + k * 16.5, q, { w: 600 }); }); b.forEach(function (q, k) { d.text(body + 116, at.y + 12 + k * 16.5, q); }); at.y += h;
        });
      }
      if (p.terms) { part('Terms'); p.terms.split('\n').filter(function (t) { return t.trim(); }).forEach(function (t, i) { if (i) at.y += 7; at.words(t); }); }
      part('To go ahead', 215); if (p.accept) at.words(p.accept);
      at.y += 22; at.room(120); var half = (right - body - 24) / 2, top = at.y;
      [[whole(p.client)[1] || whole(p.client)[0], ''], ['Show and Tell Co', p.from]].forEach(function (who, i) {
        var sx = body + i * (half + 24); d.text(sx, top + 10, d.wrap('For ' + who[0], half, 11, 600)[0], { w: 600 });
        ['Name', 'Signature', 'Date'].forEach(function (l, k) { var ly = top + 42 + k * 30; d.text(sx, ly, l, { size: 9.5, color: SOFT }); if (!k && who[1]) d.text(sx + 48, ly, d.wrap(who[1], half - 48, 11)[0]); d.line(sx + 48, ly + 4, sx + half, SOFT, 0.6); });
      });
      feet(d, p.number || 'Proposal', 1);
      return d.save();
    });
  }
  window.STCPdf = { invoice: invoice, proposal: proposal, COVERS: COVERS };
})();
