// The Thandi and Imani wedding collections for Studio. assets/studio.js adds these to its list of designs.
// The look of each collection is in assets/studio.css under .is-thandi and .is-imani.
var STUDIO_WEDDINGS = (function () {
  // main: the card. on: the words. edge: the frame on Imani cards.
  function ink(id, name, main, on, edge) { return { id: id, name: name, main: main, on: on, pop: on, vars: { edge: edge || on }, swatch: 'linear-gradient(135deg,' + main + ' 62%,' + on + ' 62%)' }; }
  var THANDI = [ink('burgundy', 'Burgundy', '#541E26', '#FBF6F0'), ink('burgundy-white', 'Burgundy on white', '#F6F4F3', '#541E26'), ink('forest', 'Forest', '#1F3B2D', '#FBF6F0'),
    ink('forest-white', 'Forest on white', '#F5F5F2', '#1F3B2D'), ink('navy', 'Navy', '#1B2745', '#FBF6F0'), ink('navy-white', 'Navy on white', '#F4F5F7', '#1B2745')];
  var IMANI = [ink('black-white', 'Black on white', '#FFFFFF', '#0A0A0A'), ink('white-black', 'White on black', '#0A0A0A', '#FFFFFF', '#0A0A0A'), ink('black-cream', 'Black on cream', '#FBF9F4', '#0A0A0A'), ink('olive-white', 'Olive on white', '#FFFFFF', '#3D4427')];

  // One piece of text. top and size are in hundredths of the card's width; the card is 140 tall.
  // cls: s serif capitals, c calligraphy, b small plain words, h handwriting, m the smaller Imani serif. L or R: lined up left or right. w: may wrap.
  // box: how far from the left and right edges, and how tall. Words shrink to fit it.
  function t(top, cls, size, text, box) {
    box = box || {};
    if (/(^| )c( |$)/.test(cls)) text = text.replace(/&amp;/g, '<em>&amp;</em>');
    text = text.replace(/<i>&amp;<\/i>/g, '<i><em>&amp;</em></i>');
    return '<div class="t ' + cls + '" data-fit style="top:' + top + 'cqw;--s:' + size + 'cqw;left:' + (box.l == null ? 9 : box.l) + 'cqw;right:' + (box.r == null ? 9 : box.r) + 'cqw' + (box.h ? ';height:' + box.h + 'cqw' : '') + '">' + text + '</div>';
  }
  function rule(top, left, width) { return '<i class="rule" style="top:' + top + 'cqw;left:' + left + 'cqw;width:' + width + 'cqw"></i>'; }
  var seals = 0;
  // The two initials in a circle, with the names round the bottom of it
  function seal(top, left, size) {
    var id = 'seal-' + (++seals);
    return '<div class="seal" style="top:' + top + 'cqw;left:' + left + 'cqw;--z:' + size + 'cqw"><b>{i1}</b><b>{i2}</b><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M16 82A47 47 0 1 1 84 82" fill="none" stroke="currentColor" stroke-width=".8"/><path id="' + id + '" d="M7 66A46 46 0 0 0 93 66" fill="none"/><text text-anchor="middle"><textPath href="#' + id + '" startOffset="50%">{n} &amp; {two}</textPath></text></svg></div>';
  }
  function mono(top, right, size) { return '<div class="mono" style="top:' + top + 'cqw;right:' + right + 'cqw;font-size:' + size + 'cqw"><span>{i1}</span><span><i>&amp;</i>{i2}</span></div>'; }
  // The two names stacked, the second one stepped in with a handwritten &
  function names(top, size, box) { return t(top, 's L stack', size, '<span>{n}</span><span class="in"><i>&amp;</i>{two}</span>', box); }

  // ---------- What people fill in ----------
  var two = { key: 'two', label: 'Second person\'s name', value: '', max: 26 };
  function f(key, label, value, max) { return { key: key, label: label, value: value, max: max || 40 }; }
  function lines(key, label, value, rows, max, more) { return Object.assign({ key: key, label: label, kind: 'lines', rows: rows, value: value, max: max }, more); }
  var date = { key: 'date', label: 'Date', kind: 'date', value: '2027-03-12' };
  function when(v) { return { key: 'time', label: 'Time', value: v, max: 16 }; }
  var tag = f('tag', 'Hashtag (optional)', '#LoveInTheHighlands', 34);
  var link = { key: 'link', label: 'Link for the QR code', kind: 'link', value: 'showandtellco.shop', max: 100 };
  function pair(a, b) { return { name: a, nameLabel: 'First person\'s name', two: b }; }
  var EVENTS = '11:00 Ceremony\n12:00 Welcome toast\n13:00 Lunch\n14:00 Cake cutting\n15:00 Cocktail hour\n16:00 First dance\n17:00 Buffet dinner\n18:00 Dance, dance, dance\n19:00 Send off';
  var TABLES = 'Table 1: Marc Curtis, Evelyn Marsh, Bernard Day, Sophie Lambert\nTable 2: Ada Obi, Tolu Bello, Kemi Okoro, Femi Ade\nTable 3: Lillian Carpenter, Wilbur Bishop, Ngozi Eze, Sam Eze\nTable 4: Amara Adeyemi, Kemi Adebayo, Tola Abimbola, Dayo Ojo\nTable 5: Lloyd Watson, Cheryl Reed, Denise Hill, Rick Chandler\nTable 6: Inez Sison, Thomas Sison, Clara Delong, Jubilee Smits';
  function events(max) { return lines('plan', 'The day, one thing on each line (up to ' + max + ')', EVENTS, 9, 360, { lines: max, plan: true }); }
  var tables = lines('tables', 'Tables. One on each line, like this: Table 1: Ada, Tolu, Kemi', TABLES, 8, 1600, { lines: 12, tables: true });
  var wine = lines('wine', 'Wines', 'La Rouge 86, Carlo Rossi,\n4th Street', 2, 90), beer = lines('beer', 'Beers', 'Gulder, Star, Trophy, Hero', 2, 90), spirit = lines('spirit', 'Spirits', 'Vodka, tequila, whisky,\ngin, bourbon', 2, 90), soft = lines('soft', 'Without alcohol', 'Sodas, lemonade,\nsparkling water', 2, 90);
  var starter = lines('starter', 'Starter', 'Suya beef slices with onions\nand spicy sauce', 2, 90), main = lines('main', 'Main', 'Jollof rice with grilled chicken\nPounded yam and egusi soup', 2, 110), pud = lines('pud', 'Dessert', 'Spicy puff puff\nCupcakes and ice cream', 2, 90);
  var spy = lines('asks', 'Pictures to take, one on each line (up to 8)', 'A group photo at your table\nCool dancers\nCute selfies\nChildren dancing\nThe cake being cut\nSomeone making a speech\nSomeone crying\nPeople laughing', 8, 280, { lines: 8, list: true });
  function tone(key, label, value) { return { key: key, label: label, kind: 'colour', value: value }; }
  var aso = [f('w', 'Women wear', 'Forest green and gold', 34), tone('wc', 'Women\'s fabric colour', '#1F5A3C'), f('m', 'Men wear', 'Blue and gold', 34), tone('mc', 'Men\'s fabric colour', '#24345E'), f('g', 'Families wear', 'Pink and gold', 34), tone('gc', 'Families\' fabric colour', '#A63A6B'),
    lines('pay', 'How to pay', 'Transfer ₦00,000 to\nYour bank: 0000000000\nAccount name', 3, 120), lines('msg', 'Who to message', 'Message 0800 000 0000 with your\nreceipt when you\'ve paid.', 2, 110)];
  var LETTER = 'Today is the day. I can\'t believe I get to marry you. Thank you for loving me with patience, for making me feel safe, and for choosing me, again and again.\n\nI\'m so proud of the life we\'re building, and I\'m excited to walk into forever with you.';
  var MISS = lines('miss', 'Your message', 'The wedding just wouldn\'t be\nthe same without you', 2, 100);

  // ---------- The designs ----------
  var list = [];
  function add(set, id, type, title, kind, colour, who, fields, html, more) {
    var c = set === 'thandi' ? ['Chioma', 'Ernest'] : ['Modupe', 'Olamide'], p = pair(c[0], c[1]);
    list.push(Object.assign({ id: set + '-' + id, set: set, type: type, title: title, kind: kind, colour: colour, colours: set === 'thandi' ? THANDI : IMANI, who: 'weddings', name: p.name, nameLabel: p.nameLabel,
      find: 'wedding ' + set + ' collection ' + (set === 'thandi' ? 'calligraphy script burgundy' : 'modern minimal black'),
      fields: (who === 'one' ? [] : [Object.assign({}, two, { value: p.two })]).concat(fields), html: html }, more));
  }
  var one = { start: 1, least: 1 };

  // Save the dates
  add('thandi', 'save', 'save-the-dates', 'Thandi names', 'Save the date', 'burgundy-white', '', [f('last1', 'First person\'s surname', 'Anwuka', 26), f('last2', 'Second person\'s surname', 'Obi', 26), date, f('place', 'Place', 'Umuahia, Nigeria'), tag],
    t(9, 's', 4.4, 'Save the date') + t(15, 'c', 5.6, 'for the wedding of') + t(32, 's big', 17, '{n}') + t(47.5, 'c', 9.5, '{last1}', { l: 34 }) + t(63, 's', 6, 'and') + t(72.5, 's big', 17, '{two}') + t(88, 'c', 9.5, '{last2}', { l: 34 }) + t(110, 's', 4.8, '{date_full}') + t(116, 'c', 6, '{place}') + t(130, 's', 3, '{tag}'));
  add('thandi', 'save-script', 'save-the-dates', 'Thandi script', 'Save the date', 'burgundy', '', [date, f('place', 'Place', 'Port Harcourt, Nigeria')],
    seal(28, 41, 18) + t(50, 'c', 21, 'Save') + t(69, 'c', 21, 'The Date') + t(92, 'b sp', 3.4, '{n} &amp; {two} are getting married') + t(102, 's sp', 5, '{date_dots}') + t(110, 's', 4.4, '{place}'));
  var love = f('tag', 'Hashtag (optional)', '#LoveIsTwo', 34);
  add('imani', 'save', 'save-the-dates', 'Imani big date', 'Save the date', 'black-white', '', [date, love],
    '<i class="frame"></i>' + t(11, 's L', 11.5, 'Save<br>The<br>Date', { l: 11 }) + t(55, 's R num', 31, '{date_dd}<br>{date_mon}<br>{date_yy}', { r: 11 }) + names(121, 4.4, { l: 11, r: 58 }) + t(130.5, 'm L', 2.6, '{tag}', { l: 11, r: 58 }));
  add('imani', 'save-photo', 'save-the-dates', 'Imani with your photo', 'Save the date', 'black-white', '', [date],
    '<i class="frame"></i><div class="ph" style="left:5.4cqw;right:5.4cqw;top:6cqw;height:87cqw">{photo}</div>' + t(101, 'c', 15, 'Save the Date') + t(118, 's', 6.6, '{n} &amp; {two}') + t(127, 'm', 3.8, '{date_dots}'), { photo: true });

  // Wedding invitations
  add('thandi', 'invite', 'invitations', 'Thandi full hearts', 'Wedding invitation', 'burgundy', '', [f('last1', 'First person\'s surname', 'Anwuka', 26), f('last2', 'Second person\'s surname', 'Obi', 26), lines('host', 'Who is inviting', 'The families of Mr & Mrs Anwuka and Dr & Mrs Obi\ninvite you to the wedding of their children', 2, 130), date, f('t1', 'First ceremony and time', 'Traditional | 7am'), lines('v1', 'Where', 'The Anglican Church, Umuahia,\nAbia State, Nigeria', 2, 90), f('t2', 'Second ceremony and time', 'White & Reception | 2pm'), f('v2', 'Where', 'Eagle Hall, Golden Tulip Hotel'), tag],
    t(9, 's', 5.6, 'With full hearts') + t(16.5, 'b', 2.5, '{host}', { h: 8 }) + t(33, 'c', 20, '{n}') + t(50, 's R', 4, '{last1}', { r: 24 }) + t(55.5, 's', 4, 'and') + t(59, 'c', 20, '{two}') + t(76, 's R', 4, '{last2}', { r: 30 }) + t(89, 's', 4.8, '{date_full}') + rule(97, 39, 21) + t(100, 'c', 5.4, '{t1}') + t(107, 'b', 2.7, '{v1}', { h: 7 }) + t(117.5, 'c', 5.4, '{t2}') + t(124.5, 'b', 2.7, '{v2}') + t(131, 's', 3, '{tag}'));
  add('thandi', 'invite-script', 'invitations', 'Thandi joyfully', 'Wedding invitation', 'burgundy-white', '', [f('last1', 'First person\'s surname', 'Anwuka', 26), f('last2', 'Second person\'s surname', 'Obi', 26), lines('place', 'Where', 'The Anglican Church, Umuahia,\nAbia State, Nigeria', 2, 90), date, when('7:00 am'), f('after', 'Reception', 'Golden Tulip Hotel, Eagle Hall')],
    seal(5.5, 43.5, 13) + t(24.5, 'c', 14, '{n} {last1}') + t(41, 's', 3.6, 'and') + t(45.5, 'c', 14, '{two} {last2}') + t(63, 's sp', 4, 'Joyfully invite you to their wedding') + t(79, 'c', 7.4, '{place}', { h: 16 }) + t(101, 'b sp', 5, '{date_dots}') + t(107.5, 'b sp', 3.8, '{time}') + t(117, 's sp', 3, 'Reception to follow') + t(122, 'b', 3.4, '{after}'));
  add('imani', 'invite', 'invitations', 'Imani two ceremonies', 'Wedding invitation', 'black-white', '', [date, love, when('2pm'), lines('v1', 'Traditional wedding: where', 'Lekki Conservation\nGardens, Lagos', 2, 70), f('t2', 'White wedding: time', '4pm', 12), lines('v2', 'White wedding: where', 'Oriental Hotel,\nLekki, Lagos', 2, 70)],
    '<i class="frame"></i>' + t(18.5, 'm', 3.8, 'We are tying the knot!') + t(30, 'm', 3.8, '{date_dots}') + names(49, 14, { l: 14, r: 12 }) + t(80, 'm', 3.4, '{tag}')
    + t(107.5, 'm L', 3.8, '{time}', { l: 13, r: 55 }) + rule(113, 13, 18) + t(114.5, 's L', 4.6, 'Traditional', { l: 13, r: 52 }) + t(121, 'm L', 2.8, '{v1}', { l: 13, r: 52, h: 6.6 }) + t(107.5, 'm R', 3.8, '{t2}', { l: 55, r: 11 }) + rule(113, 71, 18) + t(114.5, 's R', 4.6, 'White', { l: 52, r: 11 }) + t(121, 'm R', 2.8, '{v2}', { l: 52, r: 11, h: 6.6 }) + t(130, 'm', 2.8, 'Reception to follow'));
  add('imani', 'invite-stack', 'invitations', 'Imani stacked', 'Wedding invitation', 'black-white', '', [lines('ask', 'Your invitation line', 'Request the pleasure of your company\nat their wedding celebration', 2, 100), date, lines('place', 'Where', 'Oriental Hotel, Lekki,\nLagos, Nigeria', 2, 80), f('after', 'Last line', 'Reception to follow', 30)],
    '<i class="frame"></i>' + t(38, 's L', 15.5, '{n}', { l: 11 }) + t(50, 'h L', 13, '&amp;', { l: 12 }) + t(62, 's L', 15.5, '{two}', { l: 11 }) + t(82, 'm L sp', 2.8, '{ask}', { l: 11, h: 9 }) + t(97, 'm L sp', 3.8, '{date_dots}', { l: 11 }) + t(103.5, 'm L sp', 2.8, '{place}', { l: 11, h: 9 }) + t(118, 'c L', 7.6, '{after}', { l: 11 }));

  var reply = { key: 'date', label: 'Reply by', kind: 'date', value: '2027-02-01' };
  // Details and RSVP cards. The QR code is drawn from the link, so it works when it's scanned.
  add('thandi', 'details', 'invitations', 'Thandi details', 'Details and RSVP card', 'burgundy-white', 'one', [lines('info', 'What the link is for', 'For the dress code, places to stay\nand RSVP details, please visit\nour wedding website', 3, 130), link, reply, tag],
    t(24, 's L', 7.4, 'The', { l: 26 }) + t(27, 'c', 18, 'Details', { l: 16 }) + t(54, 'b', 2.7, '{info}', { h: 11 }) + t(68, 's', 3.8, '{link}') + t(82, 's', 5, 'Kindly RSVP by') + rule(90.5, 39.5, 21) + t(94, 'b', 2.7, '{date_full}') + '<div class="qr" style="left:39.5cqw;top:103cqw;width:21cqw">{qr}</div>' + t(130.5, 's', 3, '{tag}'), { name: '', noName: true });
  add('imani', 'details', 'invitations', 'Imani details', 'Details and RSVP card', 'black-white', 'one', [f('dress', 'Dress code', 'Black tie', 40), lines('info', 'RSVP message', 'We are delighted to have you at our\nwedding. To help us prepare, kindly\nlet us know by the date below.', 3, 150), reply, link],
    '<i class="frame"></i>' + t(13, 's L', 13, 'Details<br>&amp; RSVP', { l: 11 }) + rule(42, 11, 18) + t(46, 's L', 5, 'Dress code', { l: 11 }) + t(52.5, 'm L', 3.6, '{dress}', { l: 11 }) + t(63, 's L', 5, 'RSVP', { l: 11 }) + t(69.5, 'm L low', 3.4, '{info}', { l: 11, h: 13 }) + t(120, 's L', 5, 'Date', { l: 11, r: 45 }) + t(126, 'm L', 3.8, '{date_dots}', { l: 11, r: 45 }) + '<div class="qr" style="right:11cqw;top:110cqw;width:21cqw">{qr}</div>', { name: '', noName: true });

  // Menus
  add('thandi', 'menu', 'table', 'Thandi menu', 'Menu card', 'burgundy-white', 'one', [starter, main, pud, tag],
    t(18, 's L', 7.4, 'The', { l: 26 }) + t(20, 'c', 19, 'Menu', { l: 16 }) + t(47, 's', 7, 'Starter') + t(55.5, 'b sp', 2.8, '{starter}', { h: 11 }) + t(73.5, 's', 7, 'Main') + t(82, 'b sp', 2.8, '{main}', { h: 11 }) + t(100, 's', 7, 'Dessert') + t(108.5, 'b sp', 2.8, '{pud}', { h: 11 }) + t(130.5, 's', 3, '{tag}'), { name: '', noName: true });
  add('thandi', 'menu-script', 'table', 'Thandi script menu', 'Menu card', 'burgundy', '', [starter, main, pud],
    seal(5, 78, 13) + t(12, 'c', 16, 'The') + t(25, 's', 14.5, 'Menu') + t(46, 'c', 9, 'Starter') + t(57, 'b sp', 2.8, '{starter}', { h: 11 }) + t(72, 'c', 9, 'Main') + t(83, 'b sp', 2.8, '{main}', { h: 11 }) + t(98, 'c', 9, 'Dessert') + t(109, 'b sp', 2.8, '{pud}', { h: 11 }));
  add('imani', 'menu', 'table', 'Imani menu', 'Menu card', 'black-white', '', [starter, main, pud, date],
    '<i class="frame"></i>' + t(11, 's L', 15, 'The<br>Menu', { l: 11 }) + t(48, 's L', 4.4, 'Starter', { l: 11 }) + t(55, 'm L', 3.2, '{starter}', { l: 11, h: 11 }) + t(71, 's L', 4.4, 'Main', { l: 11 }) + t(78, 'm L', 3.2, '{main}', { l: 11, h: 11 }) + t(94, 's L', 4.4, 'Dessert', { l: 11 }) + t(101, 'm L', 3.2, '{pud}', { l: 11, h: 11 }) + t(121, 's', 5, '{n} &amp; {two}') + t(128, 'm', 2.9, '{date_dots}'));
  add('imani', 'menu-side', 'table', 'Imani sideways names', 'Menu card', 'black-cream', '', [starter, main, pud],
    t(14, 's R', 15.5, 'The<br>Menu', { r: 10 }) + rule(48, 72, 18) + '<div class="turn"><div class="s" data-fit>{n} &amp; {two}</div></div>' + t(71, 's R', 4.6, 'Starter', { l: 26, r: 10 }) + t(78, 'm R', 3.2, '{starter}', { l: 26, r: 10, h: 11 }) + t(93, 's R', 4.6, 'Main', { l: 26, r: 10 }) + t(100, 'm R', 3.2, '{main}', { l: 26, r: 10, h: 11 }) + t(114, 's R', 4.6, 'Dessert', { l: 26, r: 10 }) + t(121, 'm R', 3.2, '{pud}', { l: 26, r: 10, h: 11 }));
  add('thandi', 'bar', 'table', 'Thandi bar', 'Bar menu', 'burgundy', '', [wine, beer, spirit, soft],
    seal(13, 78, 13) + t(12, 'c L', 14, 'The Bar', { l: 10, r: 26 }) + t(35.5, 's', 7.4, 'Wines') + t(44, 'b', 3.1, '{wine}', { h: 10 }) + t(60, 's', 7.4, 'Beers') + t(68.5, 'b', 3.1, '{beer}', { h: 10 }) + t(83, 's', 7.4, 'Spirits') + t(91.5, 'b', 3.1, '{spirit}', { h: 10 }) + t(106, 's', 7.4, 'Without alcohol') + t(114.5, 'b', 3.1, '{soft}', { h: 10 }));
  add('imani', 'bar', 'table', 'Imani big bar', 'Bar menu', 'black-white', '', [lines('wine', 'Wines', 'La Rouge 86\nCarlo Rossi\n4th Street', 3, 90, { lines: 3 }), lines('soft', 'Without alcohol', 'Sodas\nLemonade\nSparkling water', 3, 90, { lines: 3 }), lines('juice', 'Juices', 'Orange\nPineapple\nTropical', 3, 90, { lines: 3 }), date],
    '<div class="tower"><span>B</span><span>A</span><span>R</span></div>' + t(13, 's R', 5, 'Wines', { l: 45, r: 10 }) + t(20.5, 'm R air', 3.2, '{wine}', { l: 40, r: 10, h: 17 }) + t(43, 's R', 5, 'Without alcohol', { l: 45, r: 10 }) + t(50.5, 'm R air', 3.2, '{soft}', { l: 40, r: 10, h: 17 }) + t(77, 's R', 5, 'Juices', { l: 45, r: 10 }) + t(84.5, 'm R air', 3.2, '{juice}', { l: 40, r: 10, h: 17 }) + rule(111, 72, 18) + t(116.5, 's R tight', 6.4, '{n} &amp;<br>{two}', { l: 42, r: 10 }) + t(129.5, 'm R', 3.6, '{date_dots}', { l: 45, r: 10 }));

  // Table numbers
  var num = f('num', 'Table', '7', 3), word = f('num', 'Table', 'One', 8);
  add('thandi', 'table', 'table', 'Thandi seven', 'Table number', 'burgundy-white', '', [num], '<div class="down">Table</div>' + t(38, 'c', 66, '{num}', { l: 32, r: 6, h: 66 }) + t(122, 'c', 8, '{n} &amp; {two}'));
  add('thandi', 'table-word', 'table', 'Thandi in words', 'Table number', 'burgundy', '', [word, date], t(9, 's sp', 4.8, 'Let\'s celebrate') + t(43, 'c', 22, 'Table') + t(61, 'b caps', 29, '{num}') + t(115, 's sp', 5, '{n} &amp; {two}') + t(121.5, 'c', 5.8, '{date_full}'));
  add('imani', 'table', 'table', 'Imani table', 'Table number', 'black-white', '', [num, love], t(18, 's L', 25, 'Table', { l: 10 }) + t(47, 'h L', 60, '{num}', { l: 14, h: 60 }) + names(120, 5, { l: 63, r: 10 }) + t(130.5, 'm R', 3, '{tag}', { l: 45, r: 10 }));

  // The day
  add('thandi', 'events', 'table', 'Thandi order of events', 'Order of events card', 'burgundy', '', [events(9), lines('note', 'Last words', 'We are so happy that you are\na part of our celebration.', 2, 90)],
    seal(13, 78, 13) + t(13, 's L tight', 12, 'Order<br>Events', { l: 13, r: 30 }) + t(9.5, 'c L', 13, 'of', { l: 42 }) + t(40, 'plan b L', 2.9, '{plan}', { l: 15, h: 52 }) + t(99, 'c L', 7, '{note}', { l: 14, h: 17 }) + rule(121, 15, 34));
  add('imani', 'events', 'table', 'Imani wedding day', 'Order of events card', 'black-cream', '', [events(9)],
    '<div class="turn is-day"><div class="s">Wedding<br><span>Day</span></div></div><i class="post"></i>' + t(82, 'plan m L', 3.2, '{plan}', { l: 42, r: 6, h: 50 }) + mono(12, 12, 7));

  // Signs. These start at one.
  add('thandi', 'welcome', 'signs', 'Thandi welcome', 'Welcome sign', 'burgundy-white', '', [f('event', 'What it is', 'Wedding reception', 24), f('last2', 'Surname', 'Obi', 26), f('place', 'Where', 'Eagle Hall, Golden Tulip Hotel'), date],
    t(16, 'c', 14, 'Hi') + t(31, 's big', 14, 'Welcome <i>to the</i>') + t(47.5, 's big', 14, '{event}') + t(61, 'c', 13, 'of') + t(73.5, 's big', 14, '{n} <i>&amp;</i> {two}') + t(90, 's big', 14, '{last2}') + t(119, 'b', 3.4, '{place}') + t(124.5, 's', 3.8, '{date_full}'), one);
  add('imani', 'welcome', 'signs', 'Imani just because', 'Welcome sign', 'black-white', '', [date],
    t(12, 'm', 4, 'Welcome to our wedding') + t(39, 'h L', 14, '#', { l: 11, r: 70 }) + t(43.5, 's L tight', 12.6, 'Just<br>Because<br>Two people<br>Fell in', { l: 17, r: 10 }) + t(76, 'h L', 17, 'Love', { l: 53, r: 8 }) + t(121, 's', 6, '{n} &amp; {two}') + t(128.5, 'm', 3.2, '{date_dots}'), one);
  add('thandi', 'seating', 'signs', 'Thandi be our guest', 'Seating chart', 'burgundy-white', '', [tables, tag],
    t(12.5, 'b', 3, 'Seating chart') + t(18, 's sp', 5.4, '{n} &amp; {two}') + t(27.5, 's', 13, 'Be our <i>Guest</i>') + rule(46, 33, 34) + t(52, 'tables is-2', 3, '{tables}', { h: 74 }) + t(131, 's', 3, '{tag}'), one);
  add('imani', 'seating', 'signs', 'Imani seating', 'Seating chart', 'black-cream', '', [tables],
    t(11, 'm R', 3.8, 'Seating arrangement', { r: 10 }) + t(18, 's R tight', 14, '{n} &amp;<br>{two}', { r: 10 }) + t(47, 'm R', 3.8, 'Wedding reception', { r: 10 }) + t(62, 'tables is-3', 3, '{tables}', { l: 9, r: 6, h: 70 }), one);
  add('thandi', 'gifts', 'signs', 'Thandi cards and gifts', 'Cards and gifts sign', 'burgundy-white', '', [tag],
    t(24, 'c L', 9.4, 'Please leave your', { l: 11 }) + t(36, 's L sp', 16, 'Cards <i>and</i>', { l: 11 }) + t(53.5, 's L sp', 16, 'Gifts', { l: 11 }) + t(84, 's L sp', 7.4, 'Thank you', { l: 11 }) + rule(121, 70, 20) + t(123, 's R', 4.6, '{n} &amp; {two}', { r: 9 }) + t(129.5, 's R', 2.8, '{tag}', { r: 9 }), one);
  add('imani', 'gifts', 'signs', 'Imani cards and gifts', 'Cards and gifts sign', 'black-white', '', [date],
    t(26.5, 'm', 5, 'Please leave your') + t(40, 's', 14.5, 'Cards<br>&amp;<br>Gifts') + t(103, 'h', 14, 'for') + t(119, 's', 6, '{n} &amp; {two}') + t(126.5, 'm', 3.8, '{date_dots}'), one);
  add('thandi', 'monogram', 'signs', 'Thandi monogram', 'Monogram sign', 'burgundy-white', '', [tag], seal(46, 27, 46) + t(131, 's', 3, '{tag}'), one);
  add('imani', 'monogram', 'signs', 'Imani monogram', 'Monogram sign', 'white-black', '', [], mono(43, 30, 32), one);

  // Things for guests to do
  add('thandi', 'photos', 'guest-experience', 'Thandi share your photos', 'Photo sharing card', 'burgundy-white', '', [link, tag],
    t(10, 's L', 14.5, 'Share', { l: 14 }) + t(24, 's L', 14.5, '<i>your</i> Photos', { l: 12 }) + '<div class="qr" style="left:12cqw;top:60cqw;width:27cqw">{qr}</div>' + t(61.5, 'b L', 3.6, 'Please scan the<br>code to upload<br>your pictures to<br>our shared guest<br>photo album', { l: 43 }) + rule(122.5, 11, 21) + t(125, 's L', 4.6, '{n} &amp; {two}', { l: 9 }) + t(130.5, 's L', 2.8, '{tag}', { l: 9 }));
  add('imani', 'photos', 'guest-experience', 'Imani pop me in your wallet', 'Photo sharing card', 'black-white', 'one', [link],
    t(11, 's L tight', 14, 'Pop me<br>in your<br>wallet', { l: 10 }) + t(52, 'm L', 3.2, 'We want to see your pictures&hellip;', { l: 10 }) + t(107, 'm L', 4.2, 'Scan the code<br>to upload your<br>pictures to our<br>shared guest<br>photo album', { l: 10, r: 40 }) + '<div class="qr" style="right:12cqw;top:110cqw;width:21cqw">{qr}</div>', { name: '', noName: true });
  add('thandi', 'spy', 'guest-experience', 'Thandi I spy', 'I Spy card', 'burgundy', '', [spy, link],
    seal(9, 78, 13) + t(16, 'c L', 15, 'I Spy&hellip;', { l: 11, r: 26 }) + t(35, 'b L', 2.8, 'Please use your camera to help us get<br>those cute shots of our wedding', { l: 10 }) + t(49, 'list b L', 3.2, '{asks}', { l: 10, h: 54 }) + '<div class="qr" style="left:10cqw;top:114cqw;width:15cqw">{qr}</div>' + t(115, 'b L', 2.7, 'Scan to share your<br>photos with us.', { l: 29 }) + t(122, 'c L', 6.6, 'Thank you', { l: 29 }));
  add('imani', 'spy', 'guest-experience', 'Imani I spy', 'I Spy card', 'black-white', '', [spy, date],
    t(18, 's L', 15, 'I spy&hellip;', { l: 10 }) + t(41, 'list ticks m L', 3.6, '{asks}', { l: 10, h: 60 }) + rule(115, 10, 18) + t(118.5, 's L tight', 5.4, '{n} &amp;<br>{two}', { l: 10 }) + t(130, 'm L', 3.4, '{date_dots}', { l: 10 }));
  add('imani', 'advice', 'guest-experience', 'Imani advice', 'Advice card', 'black-white', '', [],
    '<i class="frame"></i>' + t(16, 's', 14, 'Advice for') + t(25, 'h', 14, '{n} &amp; {two}') + ['Always', 'Never', 'Don\'t forget to', 'I wish you both'].map(function (x, i) { return '<div class="t write m" style="top:' + (49 + i * 7.6) + 'cqw;--s:3.4cqw;left:11cqw;right:11cqw">' + x + '</div>'; }).join('') + [0, 1, 2, 3, 4].map(function (i) { return rule(87 + i * 8, 11, 78); }).join('') + t(124, 'h L', 10, 'with love', { l: 11, r: 62 }) + rule(131.5, 36, 53));

  // Aso ebi. The fabric squares are drawn in the colours people pick.
  var cloth = function (k, top, right) { return '<i class="cloth" style="top:' + top + 'cqw;right:' + right + 'cqw;--c:{' + k + '}"></i>'; };
  add('thandi', 'aso-ebi', 'invitations', 'Thandi aso ebi', 'Aso ebi card', 'burgundy', '', aso,
    t(12, 's L', 11, 'Aso Ebi Details', { l: 7 }) + t(22, 'c L', 9, 'Traditional', { l: 7 }) + t(41, 'c L', 7.4, 'Women', { l: 7, r: 32 }) + t(49, 'b L', 3, '{w}', { l: 7, r: 32 }) + cloth('wc', 40, 11) + t(60, 'c L', 7.4, 'Men', { l: 7, r: 32 }) + t(68, 'b L', 3, '{m}', { l: 7, r: 32 }) + cloth('mc', 59, 11) + t(79, 'c L', 7.4, 'Families', { l: 7, r: 32 }) + t(87, 'b L', 3, '{g}', { l: 7, r: 32 }) + cloth('gc', 78, 11)
    + t(99, 'c L', 7.4, 'Details', { l: 7 }) + t(107.5, 'b L', 2.8, '{pay}', { l: 7, r: 32, h: 13 }) + rule(122.5, 7, 18) + t(125, 'b L low', 2.8, '{msg}', { l: 7, r: 32, h: 8 }) + seal(118, 74, 16));
  add('imani', 'aso-ebi', 'invitations', 'Imani aso ebi', 'Aso ebi card', 'black-white', '', aso,
    '<i class="frame"></i>' + t(12, 's L tight', 12, 'Aso Ebi<br>Details', { l: 10 }) + t(26.5, 'h L', 11, 'traditional', { l: 34 }) + t(46, 's L', 4.4, 'Women', { l: 10, r: 32 }) + t(51.5, 'm L', 3.2, '{w}', { l: 10, r: 32 }) + cloth('wc', 42, 12) + t(64, 's L', 4.4, 'Men', { l: 10, r: 32 }) + t(69.5, 'm L', 3.2, '{m}', { l: 10, r: 32 }) + cloth('mc', 60, 12) + t(82, 's L', 4.4, 'Families', { l: 10, r: 32 }) + t(87.5, 'm L', 3.2, '{g}', { l: 10, r: 32 }) + cloth('gc', 78, 12)
    + t(95, 'h L', 10, 'Details', { l: 10 }) + t(106, 'm L', 3.2, '{pay}', { l: 11, r: 32, h: 13 }) + rule(120, 11, 18) + t(122.5, 'm L low', 3, '{msg}', { l: 11, r: 32, h: 8 }) + mono(115, 12, 7));

  // Parties, the bridal party and thank-yous
  add('thandi', 'shower', 'invitations', 'Thandi bridal shower', 'Bridal shower invitation', 'burgundy', 'one', [f('place', 'Where', 'The Moonlight Lounge, Sky Garden Hotel', 44), date, when('8pm')],
    t(27, 'b sp', 2.8, 'You are invited to') + t(40, 's big', 14, '{n}\'s') + t(50.5, 'c', 17, 'Bridal Shower') + t(76.5, 'b sp', 2.8, 'Let\'s celebrate the bride-to-be at') + t(84, 's sp', 4.6, '{place}') + t(94.5, 'b sp', 3.4, '{date_week}') + t(99.5, 'b sp', 3.4, 'at {time}'), { nameLabel: 'Bride\'s name' });
  add('thandi', 'engagement', 'invitations', 'Thandi engagement party', 'Engagement party invitation', 'burgundy', '', [date, when('8pm'), lines('place', 'Where', 'Sky Garden Hotel, Regent Hall,\nUmuahia, Nigeria', 2, 80)],
    t(8, 'c L', 13, 'The', { l: 9 }) + t(18.5, 's L tight', 14, 'Engagement<br>Party', { l: 10 }) + t(63, 'b L sp', 2.8, 'Please join us for the engagement party of', { l: 10 }) + t(70, 'c L', 14, '{n} &amp; {two}', { l: 10 }) + t(101, 'b L sp', 3.3, '{date_week}<br>at {time}', { l: 10 }) + t(113, 's L sp', 4.4, '{place}', { l: 10, h: 11 }) + rule(127, 11, 18));
  var role = f('role', 'What you\'re asking them to be', 'Bridesmaid', 22), from = f('from', 'Signed', 'Lots of love, Chioma', 34);
  add('thandi', 'ask', 'invitations', 'Thandi will you be my', 'Bridesmaid and groomsman card', 'burgundy-white', 'one', [role, MISS, from, tag],
    '<div class="snap" style="left:29.5cqw;top:14cqw;width:41cqw"><div class="ph">{photo}</div></div>' + t(68, 's big', 13, '{n}') + t(80, 's big', 13, 'Will you be my') + t(91, 'c', 16, '{role}?') + t(107.5, 'b sp', 3.2, '{miss}', { h: 9.5 }) + t(118.5, 'b sp', 3.2, '{from}') + t(131, 's', 3, '{tag}'), { photo: true, name: 'Chinny', nameLabel: 'Who it\'s for', find: 'wedding thandi collection bridal party proposal maid of honour best man' });
  add('imani', 'ask', 'invitations', 'Imani will you be my', 'Bridesmaid and groomsman card', 'black-cream', 'one', [role, f('from', 'Signed', 'With love, Modupe', 34)],
    '<div class="snap" style="left:10cqw;top:10cqw;width:40cqw"><div class="ph">{photo}</div></div>' + t(69, 'h L', 20, '{n}', { l: 12 }) + t(84, 's L tight', 12.6, 'Will you<br>be my<br>{role}?', { l: 12 }) + t(127, 'm L', 4, '{from}', { l: 12 }), { photo: true, name: 'Temilolu', nameLabel: 'Who it\'s for', find: 'wedding imani collection bridal party proposal maid of honour best man' });
  add('thandi', 'thanks', 'thank-you', 'Thandi thank you', 'Wedding thank-you card', 'burgundy', '', [f('to', 'Who it\'s to', 'To our friends and family', 34), lines('note', 'Your message', 'Thank you for celebrating\nwith us on this joyful occasion.\n\nYour presence, love and support\nmean so much to us, and we will\nforever be grateful as we start\nthis new chapter in our lives.', 7, 300)],
    t(11, 'c L', 24, 'Thank', { l: 12 }) + t(29, 'c L', 24, 'you', { l: 27 }) + t(58, 'b', 3.6, '{to}', { l: 30, r: 11 }) + t(71, 'b sp low', 3.1, '{note}', { l: 30, r: 11, h: 34 }) + t(111, 'b', 2.7, 'With all our love,', { l: 30, r: 11 }) + t(115, 'c', 7, '{two} &amp; {n}', { l: 30, r: 11 }));
  add('imani', 'letter', 'thank-you', 'Imani on our wedding day', 'Wedding day letter', 'black-white', '', [f('role', 'Who it\'s to', 'Husband', 20), lines('note', 'Your letter', LETTER, 8, 520)],
    '<i class="frame"></i>' + mono(11, 11, 7.4) + t(41, 's L tight', 7.6, 'To my<br>{role}', { l: 11 }) + t(58, 'm L', 3.2, 'On our wedding day', { l: 11 }) + t(68, 'm L w low', 3.7, '{note}', { l: 11, r: 10, h: 46 }) + t(118, 'm L', 2.8, 'All my love,', { l: 11 }) + t(121, 'h L', 9, '{n}', { l: 11 }), { least: 1, start: 1 });
  return list;
})();

// A QR code as an SVG, for a link of up to 100 letters. It's drawn here so the link never leaves the browser.
function studioQR(text) {
  if (text && !/^[a-z]+:/i.test(text)) text = 'https://' + text;
  var data = unescape(encodeURIComponent(text)).split('').map(function (c) { return c.charCodeAt(0); });
  // Medium error correction, sizes 1 to 6: data bytes, correction bytes in each block, blocks
  var SIZES = [[16, 10, 1], [28, 16, 1], [44, 26, 1], [64, 18, 2], [86, 24, 2], [108, 16, 4]], v = 0;
  while (v < 5 && data.length + 2 > SIZES[v][0]) v++;
  var room = SIZES[v][0], ecc = SIZES[v][1], blocks = SIZES[v][2], size = 21 + v * 4;
  data = data.slice(0, room - 2);
  var bits = '0100' + ('0000000' + data.length.toString(2)).slice(-8) + data.map(function (b) { return ('0000000' + b.toString(2)).slice(-8); }).join('') + '0000', bytes = bits.match(/.{8}/g).map(function (b) { return parseInt(b, 2); });
  for (var pad = 236; bytes.length < room; pad = pad === 236 ? 17 : 236) bytes.push(pad);
  function mul(a, b) { for (var r = 0; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 285 : 0); } return r; }
  var gen = [1], root = 1;
  for (var i = 0; i < ecc; i++) { var next = gen.concat(0); gen.forEach(function (g, k) { next[k + 1] ^= mul(g, root); }); gen = next; root = mul(root, 2); }
  var parts = [], fix = [], each = room / blocks;
  for (i = 0; i < blocks; i++) {
    var part = bytes.slice(i * each, i * each + each), rest = part.concat(new Array(ecc + 1).join('0').split('').map(Number));
    for (var j = 0; j < each; j++) { var lead = rest[j]; gen.forEach(function (g, k) { rest[j + k] ^= mul(g, lead); }); }
    parts.push(part); fix.push(rest.slice(each));
  }
  var out = [];
  for (i = 0; i < each; i++) parts.forEach(function (p) { out.push(p[i]); });
  for (i = 0; i < ecc; i++) fix.forEach(function (p) { out.push(p[i]); });
  var stream = out.map(function (b) { return ('0000000' + b.toString(2)).slice(-8); }).join(''), grid = [], fixed = [];
  for (i = 0; i < size; i++) { grid.push([]); fixed.push([]); }
  function put(x, y, on) { if (x >= 0 && y >= 0 && x < size && y < size) { grid[y][x] = on ? 1 : 0; fixed[y][x] = true; } }
  for (i = 0; i < size; i++) { put(i, 6, i % 2 === 0); put(6, i, i % 2 === 0); }
  [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) { for (var y = -4; y < 5; y++) for (var x = -4; x < 5; x++) { var far = Math.max(Math.abs(x), Math.abs(y)); put(c[0] + x, c[1] + y, far !== 2 && far !== 4); } });
  if (v) for (var y = -2; y < 3; y++) for (var x = -2; x < 3; x++) put(size - 7 + x, size - 7 + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  var format = 21522; // medium correction, pattern 0
  for (i = 0; i < 15; i++) {
    var on = format >> i & 1;
    if (i < 6) put(8, i, on); else if (i < 8) put(8, i + 1, on); else if (i === 8) put(7, 8, on); else put(14 - i, 8, on);
    if (i < 8) put(size - 1 - i, 8, on); else put(8, size - 15 + i, on);
  }
  put(8, size - 8, 1);
  var at = 0, up = true;
  for (var right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (i = 0; i < size; i++) for (j = 0; j < 2; j++) {
      var cx = right - j, cy = up ? size - 1 - i : i;
      if (!fixed[cy][cx]) grid[cy][cx] = (stream.charAt(at++) === '1') !== ((cx + cy) % 2 === 0) ? 1 : 0;
    }
    up = !up;
  }
  var path = '';
  grid.forEach(function (row, y) { row.forEach(function (on, x) { if (on) path += 'M' + (x + 3) + ' ' + (y + 3) + 'h1v1h-1z'; }); });
  return '<svg viewBox="0 0 ' + (size + 6) + ' ' + (size + 6) + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M0 0h' + (size + 6) + 'v' + (size + 6) + 'H0z"/><path fill="#111" d="' + path + '"/></svg>';
}
