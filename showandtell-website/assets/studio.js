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
  // Party papers for the dinosaur invitation. main: the paper. pop: the name. accent: the date. back: the back of the card.
  var PARTY = [
    { id: 'cream', name: 'Cream and mint', main: '#FFFCF8', on: '#3B3836', pop: '#72BD6E', accent: '#E5813A', back: '#C2E2D6' },
    { id: 'blush', name: 'Blush', main: '#FDEBEC', on: '#3B3836', pop: '#9A6FB5', accent: '#DD6A3C', back: '#F5C6CF' },
    { id: 'sky', name: 'Sky', main: '#E9F4FA', on: '#3B3836', pop: '#3F5BA9', accent: '#E5813A', back: '#B5D6E8' },
    { id: 'butter', name: 'Butter', main: '#FFF4D2', on: '#3B3836', pop: '#E5813A', accent: '#3F8F4A', back: '#FBDD8E' }
  ];
  // vars: the colours used inside a drawing from assets/studio-art.js. small: the small words.
  function sun(id, name, c1, c2, c3, small, cloud, cloud2) {
    return { id: id, name: name, main: '#FFFFFF', on: small, pop: c2, vars: { c1: c1, c2: c2, c3: c3, cloud: cloud, cloud2: cloud2 },
      swatch: 'linear-gradient(120deg,' + c1 + ' 34%,' + c2 + ' 34% 67%,' + c3 + ' 67%)' };
  }
  var SUNNY = [
    sun('sunny', 'Sunny', '#E8BE52', '#9CCAC0', '#E58B80', '#A87A17', '#EAF5F7', '#DDEDEF'),
    sun('berry', 'Berry', '#F3A95F', '#BFA0D6', '#E8709A', '#8F4A8A', '#FBEDF4', '#F3DFEA'),
    sun('ocean', 'Ocean', '#F2C75C', '#7DBBDD', '#4678B0', '#2F5F96', '#E8F3FA', '#D9E9F3'),
    sun('garden', 'Garden', '#EFB944', '#93BE8E', '#4F8C66', '#38704E', '#EDF5E9', '#DFEBDA')
  ];
  // The photo invitation: the front is the customer's photo, so the colour is the striped back.
  function stripe(id, name, a, b) { return { id: id, name: name, main: a, on: '#FFFFFF', pop: b, swatch: 'repeating-linear-gradient(90deg,' + a + ' 0 9px,' + b + ' 9px 18px)' }; }
  var STRIPES = [stripe('stone', 'Stone', '#AFA69E', '#A0968F'), stripe('rose', 'Rose', '#C79089', '#BB827B'), stripe('sage', 'Sage', '#94A088', '#87937B'), stripe('blue', 'Blue', '#8299B0', '#748CA4'), stripe('midnight', 'Midnight', '#2B1D5C', '#1A0B45')];
  // The holiday party: red and pale red stripes on the front, plain red on the back. The lettering is always cream.
  function festive(id, name, a, b) { return { id: id, name: name, main: a, on: '#F8EFE3', pop: b, swatch: 'repeating-linear-gradient(90deg,' + a + ' 0 9px,' + b + ' 9px 18px)' }; }
  var FESTIVE = [festive('red', 'Festive red', '#C95B4A', '#DB9484'), festive('green', 'Evergreen', '#2F5A45', '#6B8B78'), festive('midnight', 'Midnight', '#26335A', '#5F6B8E'), festive('berry', 'Berry', '#7B2F4B', '#A66E84')];
  // The occasions and the products, with the heading each one's page shows.
  var OCCASIONS = { holidays: 'Holiday Shop', weddings: 'Wedding Shop', birthdays: 'Birthday Shop', baby: 'Baby Shop', graduation: 'Graduation Shop' };
  var FOR = OCCASIONS;
  var TYPES = { invitations: 'Invitations', 'save-the-dates': 'Save the dates', stickers: 'Stickers, labels and tags',
    table: 'Menus and table cards', 'thank-you': 'Greeting cards', signs: 'Signs and posters', clothing: 'Clothing and bags', stationery: 'Stationery gifts', 'guest-experience': 'Guest experience',
    'invitation-suites': 'Invitation suites', 'ceremony-and-reception': 'Ceremony and reception', 'parties-and-showers': 'Parties and showers', 'wedding-signs': 'Wedding signs', 'thank-you-cards': 'Wedding thank-you cards' };
  // A type that lists the designs of more than one type
  var BOTH = { stationery: ['note-cards', 'notepads', 'notebooks', 'sticky-notes', 'journals', 'bookmarks'] };

  // The wedding pages: the tiles under 'Just got engaged?' and the menu open these. Each lists these kinds of design (as in ?kind=...)
  var WEDDING_LISTS = {
    'invitation-suites': ['wedding-invitation', 'details-and-rsvp-card', 'aso-ebi-card'],
    'ceremony-and-reception': ['menu-card', 'bar-menu', 'place-card', 'table-number', 'order-of-events-card', 'welcome-sign', 'seating-chart', 'cards-and-gifts-sign', 'monogram-sign'],
    'parties-and-showers': ['engagement-party-invitation', 'bridal-shower-invitation', 'bridesmaid-and-groomsman-card'],
    'wedding-signs': ['welcome-sign', 'seating-chart', 'cards-and-gifts-sign', 'monogram-sign'],
    'thank-you-cards': ['wedding-thank-you-card', 'wedding-day-letter']
  };

  // name: what it says before anyone types. line: the second line, which people can change too.
  // {n} and {l} are where the name and the line go.
  // off: true hides a design everywhere. The business designs are off, since we don't do those any more.
  var DESIGNS = [
    { id: 'loud-invite', type: 'invitations', colour: 'violet', title: 'Loud and proud', kind: 'Wedding invitation', who: 'weddings', name: 'Ada & Tolu', line: '12 June 2027, Abuja', stack: true,
      html: '<div class="n" data-fit>{n}</div><p>are getting married</p><p class="l">{l}</p>' },
    { id: 'round-label', off: true, type: 'stickers', colour: 'red', title: 'Sunburst', kind: 'Sticker', who: 'business', name: 'Mama Nkechi', line: 'Small batch pepper sauce',
      html: '<div class="burst"></div><div class="disc"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'stripe-menu', type: 'table', colour: 'green', title: 'Party stripes', kind: 'Menu card', who: 'weddings', name: 'Ada & Tolu', line: 'Dinner, 12 June 2027',
      html: '<div class="sheet"><b class="script">Menu</b><p>Pepper soup</p><p>Jollof rice and grilled chicken</p><p>Asun</p><p>Small chops</p><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'block-card', off: true, type: 'business-cards', colour: 'ink', title: 'Two halves', kind: 'Business card', who: 'business', name: 'Zuri Okoro', line: 'Hair and make-up, Abuja', wide: true,
      html: '<div class="half"></div><div class="info"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'big-number', type: 'invitations', colour: 'red', title: 'The big one', kind: 'Birthday invitation', who: 'birthdays', name: 'Aunty Bola', line: 'Saturday 20 March, 6pm', extra: { label: 'Age', value: '50' },
      html: '<div class="num">{x}</div><div class="foot"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'thanks-note', type: 'thank-you', colour: 'pink', title: 'Many thanks', kind: 'Thank-you card', who: 'birthdays', name: 'Zara', line: 'For coming to my party', wide: true,
      html: '<b class="script">Thank you</b><div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'arch-invite', type: 'save-the-dates', colour: 'green', title: 'Garden gate', kind: 'Save the date', who: 'weddings', name: 'Ada & Tolu', line: '12 June 2027',
      html: '<div class="arch"><i></i><div class="n script" data-fit>{n}</div></div><p>Save the date</p><p class="l">{l}</p>' },
    // fields: what the customer fills in after the name. Each one shows on the design where its {key} is.
    { id: 'dino-party', type: 'invitations', colour: 'cream', colours: PARTY, title: 'Dinosaur party', kind: 'Children\'s party invitation', who: 'birthdays', find: 'dino dinosaurs kids', name: 'Carter', nameLabel: 'Child\'s name',
      fields: [
        { key: 'date', label: 'Date', kind: 'date', value: '2027-06-08' }, { key: 'time', label: 'Time', value: '3:00PM', max: 16 },
        { key: 'place', label: 'Place', value: 'The Four Seasons', max: 34 }, { key: 'address', label: 'Address', kind: 'lines', rows: 2, value: '1564 Willow Tree Avenue\nSuite 32000', max: 90 },
        { key: 'rsvp', label: 'Who to reply to', kind: 'lines', rows: 3, value: 'RSVP to Rebecca Graham at\n0800 000 0000\nby May 5th', max: 110 }
      ],
      html: '<img class="art" src="images/studio/dino-front.svg" alt=""><div class="w"><div class="j">Join us to celebrate the birthday of</div><div class="n" data-fit>{n}</div><div class="d">{date}</div><div class="t">{time}</div><div class="v" data-fit>{place}</div><div class="a" data-fit>{address}</div><div class="r" data-fit>{rsvp}</div></div>',
      back: '<img class="art" src="images/studio/dino-back.svg" alt="">' },
    // photo: the customer adds their own picture. Until then it shows images/studio/sample-portrait.svg.
    { id: 'photo-party', type: 'invitations', colour: 'stone', colours: STRIPES, photo: true, title: 'Picture this', kind: 'Children\'s party invitation', who: 'birthdays', find: 'photo picture baby kids first', name: 'Marlow Jade', nameLabel: 'Child\'s name',
      fields: [
        { key: 'date', label: 'Date', kind: 'date', value: '2027-08-25' }, { key: 'time', label: 'Time', value: '2:00pm', max: 16 },
        { key: 'address', label: 'Place', value: '101 MLK Boulevard, Palmer, TX', max: 60 },
        { key: 'rsvp', label: 'Who to reply to (on the back)', side: 'back', kind: 'lines', rows: 2, value: 'RSVP to Rebecca Graham\nat 0800 000 0000 by 5 August', max: 90 }
      ],
      html: '<div class="ph">{photo}</div><div class="top"><b>birthday</b><span>Party</span></div><div class="low"><div class="s">celebrating</div><div class="n" data-fit>{n}</div><div class="s" data-fit>{date_long}{time_at}</div><div class="s" data-fit>{address}</div></div>',
      back: '<div class="low"><b>rsvp</b><div class="r" data-fit>{rsvp}</div></div>' },
    { id: 'sunshine', type: 'invitations', colour: 'sunny', colours: SUNNY, wide: true, shape: [5.5, 4.25], title: 'Our little sunshine', kind: 'Children\'s party invitation', who: 'birthdays', find: 'sun clouds kids first', name: 'Kamsi Okafor', nameLabel: 'Child\'s name',
      fields: [
        { key: 'date', label: 'Date', kind: 'date', value: '2027-09-18' }, { key: 'time', label: 'Time', value: '4:00 PM', max: 12 },
        { key: 'place', label: 'Place', value: 'The Garden House', max: 34 }, { key: 'address', label: 'Address', kind: 'lines', dots: true, rows: 2, value: '12 Palm Street\nLekki, Lagos', max: 80 },
        { key: 'more', label: 'More about the party (on the back)', side: 'back', kind: 'lines', rows: 2, value: 'Additional information about the event', max: 120 }
      ],
      html: STUDIO_ART.sunshine + '<div class="w"><div class="j">Join us to celebrate the birthday of</div><div class="n" data-fit>{n}</div><div class="d"><span>{date_month}</span><b>{date_day}</b><span>{time}</span></div><div class="v" data-fit>{place}</div><div class="a" data-fit>{address}</div></div>',
      back: STUDIO_ART.sunshineBack + '<div class="m" data-fit>{more}</div>' },
    // logo: the customer adds their company's logo, which shows in the box on the back. also: a second occasion it's listed under
    { id: 'holiday-party', type: 'invitations', colour: 'red', colours: FESTIVE, logo: true, title: 'Holiday party', kind: 'Holiday party invitation', who: 'holidays', find: 'christmas xmas festive office company corporate end of year stripes warm wishes', name: 'Company Name', nameLabel: 'Company name',
      fields: [
        { key: 'date', label: 'Date', kind: 'date', value: '2027-12-10' }, { key: 'time', label: 'Time', value: '7:00pm', max: 16 },
        { key: 'place', label: 'Location', value: 'The Garden House', max: 34 }, { key: 'address', label: 'Address', value: '12 Palm Street, Lekki, Lagos', max: 60 },
        { key: 'rsvp', label: 'Who to reply to', value: 'RSVP to Ngozi at 0800 000 0000', max: 60 },
        { key: 'wish', label: 'Your message (on the back)', side: 'back', kind: 'lines', rows: 3, value: 'Cheers to a wonderful\nholiday season and a\nbright year ahead', max: 120 }
      ],
      html: '<div class="j">Please join us for a</div><b class="big">Party</b><img class="art" src="images/studio/holiday-word.svg" alt="Holiday"><div class="h" data-fit>Hosted by {n}</div><div class="d" data-fit><span>{date_full}</span><span>{time}</span></div><div class="v" data-fit>{place}</div><div class="a" data-fit>{address}</div><div class="r" data-fit>{rsvp}</div>',
      back: '<img class="art" src="images/studio/holiday-warm.svg" alt="Warm"><b class="big">Wishes</b><div class="m" data-fit>{wish}</div><div class="logo">{logo}</div><div class="c" data-fit>{n}</div>' },
    { id: 'wavy-kids', type: 'invitations', colour: 'violet', title: 'Wobble', kind: 'Children\'s party invitation', who: 'birthdays', name: 'Zara', line: 'Sunday at 2pm, our house', extra: { label: 'Age', value: '6' },
      html: '<div class="blob">{x}</div><div class="n" data-fit>{n}</div><p>is having a party</p><p class="l">{l}</p>' },
    { id: 'bottle-label', type: 'stickers', colour: 'ink', title: 'House pour', kind: 'Drink label', who: 'birthdays', name: 'Bola at 50', line: 'Drink slowly, dance quickly', wide: true,
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'swing-tag', off: true, type: 'stickers', colour: 'pink', title: 'Tag along', kind: 'Swing tag', who: 'business', name: 'Zuri Beauty', line: 'Made in Abuja',
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'loyalty-card', off: true, type: 'business-cards', colour: 'green', title: 'Tenth one free', kind: 'Loyalty card', who: 'business', name: 'Suya Corner', line: 'Buy nine, the tenth is on us', wide: true,
      html: '<div class="n" data-fit>{n}</div><div class="dots">' + new Array(11).join('<i></i>') + '</div><p class="l">{l}</p>' },
    { id: 'open-poster', off: true, type: 'signs', colour: 'violet', title: 'Come in', kind: 'Poster', who: 'business', name: 'Suya Corner', line: 'Every day from 4pm',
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
    { id: 'ring-shower', type: 'invitations', colour: 'pink', title: 'Put a ring on it', kind: 'Bridal shower invitation', who: 'weddings', name: 'Ada', nameLabel: 'Bride\'s name', line: 'Saturday 1 May, 2pm', find: 'hen bride',
      html: '<div class="ring"><i></i><div class="n" data-fit>{n}</div></div><b class="script">Bridal shower</b><p class="l">{l}</p>' },
    // Stationery gifts. start and least: how many the order starts at, and the smallest order, when it isn't START and LEAST.
    { id: 'check-note', type: 'note-cards', colour: 'green', title: 'Quick word', kind: 'Note card', who: 'gifts', name: 'Ngozi Bello', line: 'A note from', wide: true, find: 'stationery gift',
      html: '<div class="in"><p class="l">{l}</p><div class="n" data-fit>{n}</div></div>' },
    { id: 'list-pad', type: 'notepads', colour: 'violet', title: 'On my list', kind: 'Notepad', who: 'gifts', name: 'Ngozi', line: 'Things to do, or not', start: 1, least: 1, find: 'stationery gift list',
      html: '<div class="top"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div><div class="rule"></div>' },
    { id: 'dot-book', type: 'notebooks', colour: 'red', title: 'Full of ideas', kind: 'Notebook', who: 'gifts', name: 'Tobi\'s big ideas', line: 'Volume one', start: 1, least: 1, find: 'stationery gift spiral',
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p><div class="wire"></div>' },
    { id: 'square-note', type: 'sticky-notes', colour: 'violet', title: 'Stuck on you', kind: 'Sticky note pad', who: 'gifts', name: 'Note to self', line: 'From the desk of Kemi', start: 1, least: 1, find: 'stationery gift',
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'initial-journal', type: 'journals', colour: 'green', title: 'First initial', kind: 'Journal', who: 'gifts', name: 'KO', nameLabel: 'Initials', line: 'Kemi Okoro', start: 1, least: 1, find: 'stationery gift diary monogram',
      html: '<div class="n" data-fit>{n}</div><p class="l">{l}</p><i class="band"></i>' },
    { id: 'stop-bookmark', type: 'bookmarks', colour: 'violet', title: 'I stopped here', kind: 'Bookmark', who: 'gifts', name: 'Kemi was here', line: 'Do not lose my page', find: 'stationery gift book reading',
      html: '<div class="hole"></div><div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    // Guests tick which of the couple each question is about. One question on each line; the tick circles follow the lines.
    { id: 'couple-game', type: 'guest-experience', colour: 'pink', title: 'This one or that one', kind: 'Couple\'s game card', who: 'weddings', name: 'Ada', nameLabel: 'First person\'s name', find: 'wedding game quiz trivia guests table reception',
      fields: [
        { key: 'two', label: 'Second person\'s name', value: 'Tolu', max: 26 },
        { key: 'asks', label: 'Questions, one on each line (up to 9)', kind: 'lines', lines: 9, rows: 7, value: 'Who said \u201cI love you\u201d first?\nWho takes longer to get ready?\nWho is the better cook?\nWho starts the dancing?\nWho is always late?\nWho cried at the proposal?\nWho drives like a danfo?', max: 260 }
      ],
      html: '<p class="k">How well do you know us?</p><div class="t" data-fit>{n} or {two}?</div><div class="sheet"><div class="who"><span data-fit>{n}</span><span data-fit>{two}</span></div><div class="q"><div data-fit>{asks}</div></div><p class="you">Your name</p></div>' },
    { id: 'hello-baby', type: 'thank-you', colour: 'pink', title: 'Hello, you', kind: 'Birth announcement', who: 'baby', name: 'Kamsi', line: 'Born 3 March 2027', wide: true, find: 'newborn new',
      html: '<div class="hi">hello</div><div class="low"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' },
    { id: 'cap-invite', type: 'invitations', colour: 'green', title: 'Hats off', kind: 'Graduation invitation', who: 'graduation', name: 'Dami Bello', line: 'Party on 17 July, 4pm', extra: { label: 'Class of', value: '2027', max: 4 },
      html: '<div class="cap"><i></i></div><p>Class of {x}</p><div class="n" data-fit>{n}</div><p class="l">{l}</p>' },
    { id: 'did-it-poster', type: 'signs', colour: 'violet', title: 'We did it', kind: 'Graduation poster', who: 'graduation', name: 'Dami Bello', line: 'Class of 2027',
      html: '<div class="big">We<br>did<br>it!</div><div class="low"><div class="n" data-fit>{n}</div><p class="l">{l}</p></div>' }
  ].concat(STUDIO_WEDDINGS).filter(function (d) { return !d.off; });
  // The matching wedding collections, in assets/studio-weddings.js: studio.html?set=thandi
  var SETS = { thandi: 'The Thandi collection', imani: 'The Imani collection' };
  // ---------- The filter beside a list of designs ----------
  // Colours have their own names in each palette, so the filter groups them. It shows each design in the colour picked.
  var SHADES = { Violet: ['violet'], Pink: ['pink', 'blush', 'berry', 'rose'], Red: ['red', 'burgundy', 'burgundy-white'], Green: ['green', 'garden', 'sage', 'forest', 'forest-white', 'olive-white'], Blue: ['sky', 'ocean', 'blue'], 'Dark blue': ['ink', 'midnight', 'navy', 'navy-white'], Black: ['white-black', 'black-white'], Yellow: ['butter', 'sunny'], Neutral: ['cream', 'stone', 'black-cream'] };
  var DOTS = { Violet: '#5D1AFA', Pink: '#FF8FCF', Red: '#C8102E', Green: '#0B5D3B', Blue: '#7DBBDD', 'Dark blue': '#1A0B45', Black: '#0A0A0A', Yellow: '#F2C75C', Neutral: '#E3DACB' };
  // What each design looks like. A new design needs a line here to show up under Style.
  var STYLES = {
    Bold: ['loud-invite', 'round-label', 'big-number', 'open-poster', 'did-it-poster', 'swing-tag', 'couple-game', 'initial-journal', 'dot-book', 'list-pad'],
    Classic: ['arch-invite', 'place-card', 'table-number', 'thanks-note', 'stripe-menu', 'ring-shower', 'photo-party', 'holiday-party'],
    Playful: ['dino-party', 'sunshine', 'wavy-kids', 'moon-shower', 'cap-invite', 'hello-baby', 'bauble-card', 'ribbon-tag', 'couple-game', 'square-note', 'stop-bookmark'],
    Patterned: ['stripe-menu', 'bottle-label', 'check-note', 'stop-bookmark', 'square-note', 'loyalty-card', 'holiday-party'],
    Simple: ['block-card', 'thanks-note', 'initial-journal', 'loyalty-card', 'list-pad'],
    Modern: ['photo-party']
  };
  STUDIO_WEDDINGS.forEach(function (d) { STYLES[d.set === 'thandi' ? 'Classic' : 'Modern'].push(d.id); });
  // The first colour a design comes in that belongs to that shade
  function inShade(d, shade) { return (d.colours || COLOURS).filter(function (c) { return SHADES[shade].indexOf(c.id) >= 0; })[0]; }
  // Each group: its name, its options in order, and whether a design has that option. Options no design has are left out.
  var GROUPS = [
    { id: 'edge', name: 'Edges', options: ['Straight', 'Rounded', 'Wavy'], has: function (d, o) { return o === 'Straight' || HAS_EDGES.indexOf(d.type) >= 0; } },
    { id: 'style', name: 'Style', options: Object.keys(STYLES), has: function (d, o) { return STYLES[o].indexOf(d.id) >= 0; } },
    { id: 'colour', name: 'Colour', options: Object.keys(SHADES), has: function (d, o) { return !!inShade(d, o); } },
    { id: 'photo', name: 'Photos', options: ['With your photo', 'No photo'], has: function (d, o) { return !!d.photo === (o === 'With your photo'); } },
    { id: 'shape', name: 'Shape', options: ['Tall', 'Wide', 'Square'], has: function (d, o) { return o === (d.wide ? 'Wide' : ['round-label', 'square-note'].indexOf(d.id) >= 0 ? 'Square' : 'Tall'); } },
    { id: 'back', name: 'Back', options: ['Printed', 'Blank'], has: function (d, o) { return !!d.back === (o === 'Printed'); } },
    { id: 'set', name: 'Collection', options: ['Thandi', 'Imani'], has: function (d, o) { return d.set === o.toLowerCase(); } },
    // These two only show when the list has more than one
    { id: 'occasion', name: 'Occasion', many: true, options: ['Weddings', 'Birthdays', 'Baby', 'Graduation', 'Holidays', 'Gifts'], has: function (d, o) { return d.who === o.toLowerCase() || d.also === o.toLowerCase(); } },
    { id: 'kind', name: 'Product', many: true, options: DESIGNS.map(function (d) { return d.kind + 's'; }).filter(function (k, i, all) { return all.indexOf(k) === i; }), has: function (d, o) { return d.kind + 's' === o; } }
  ];
  // Every list starts with this: the request form, with the service and what it's for filled in
  function ownDesign(what, t) {
    var service = t === 'stickers' || t === 'signs' ? 'Prints, patches or stickers' : ['invitations', 'save-the-dates', 'thank-you', 'table', 'business-cards', 'cards-and-signs', 'note-cards'].indexOf(t) >= 0 ? 'Cards and invitations' : 'Something else';
    return '<li><a class="su-own" href="design-services.html?service=' + encodeURIComponent(service) + '&amp;own=' + encodeURIComponent(what) + '#request">'
      + '<span><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5a4.2 4.2 0 0 1 .5 8.4M12 20v-8m-3 3 3-3 3 3"/></svg></span>'
      + '<b>Upload your own design</b><small>Send us your file and we\'ll reply with a price.</small></a></li>';
  }
  function filters(found, own) {
    var picked = {}, box = $('filter-groups');
    GROUPS.forEach(function (g) { picked[g.id] = []; });
    box.innerHTML = GROUPS.map(function (g) {
      var on = g.options.filter(function (o) { return found.some(function (d) { return g.has(d, o); }); });
      if (!on.length || g.many && on.length < 2) return '';
      return '<details><summary>' + g.name + '<b data-picked="' + g.id + '"></b></summary>' + on.map(function (o) {
        return '<label><input type="checkbox" name="' + g.id + '" value="' + esc(o) + '">' + (g.id === 'colour' ? '<i style="background:' + DOTS[o] + '"></i>' : '') + '<span>' + esc(o) + '</span><small>' + found.filter(function (d) { return g.has(d, o); }).length + '</small></label>';
      }).join('') + '</details>';
    }).join('');
    // A link can arrive with a filter on: studio.html?type=save-the-dates&photo=With your photo
    GROUPS.forEach(function (g) {
      box.querySelectorAll('[name="' + g.id + '"]').forEach(function (i) { if (i.value === query.get(g.id)) { i.checked = true; i.closest('details').open = true; } });
    });
    function show() {
      var words = $('filter-q').value.trim().toLowerCase().split(/\s+/).map(function (w) { return w.replace(/s$/, ''); });
      var some = false;
      GROUPS.forEach(function (g) {
        picked[g.id] = [].map.call(box.querySelectorAll('[name="' + g.id + '"]:checked'), function (i) { return i.value; });
        some = some || picked[g.id].length > 0;
        var n = box.querySelector('[data-picked="' + g.id + '"]'); if (n) n.textContent = picked[g.id].length || '';
      });
      var list = found.filter(function (d) {
        return matches(d, words) && GROUPS.every(function (g) { return !picked[g.id].length || picked[g.id].some(function (o) { return g.has(d, o); }); });
      });
      $('grid').innerHTML = own + list.map(function (d) {
        var shade = picked.colour.filter(function (o) { return inShade(d, o); })[0], edge = picked.edge.filter(function (o) { return GROUPS[0].has(d, o); })[0];
        return product(d.id, { colour: shade ? inShade(d, shade).id : '', edge: edge ? edge.toLowerCase() : '' });
      }).join('');
      $('filter-count').textContent = list.length + (list.length === 1 ? ' design' : ' designs');
      $('filter-clear').hidden = !some && !$('filter-q').value;
      $('filter-none').hidden = list.length > 0;
      tilePrices(); drawPage();
    }
    $('filter').onchange = $('filter-q').oninput = show;
    $('filter').onsubmit = function (e) { e.preventDefault(); show(); };
    $('filter-clear').onclick = function () { $('filter').reset(); show(); $('filter-q').focus({ preventScroll: true }); };
    $('filter-open').onclick = function () { this.setAttribute('aria-expanded', $('filter').classList.toggle('is-open')); };
    show();
  }

  // Customers type any amount. It starts at START, and they can order from LEAST to MOST.
  var START = 25, LEAST = 10, MOST = 5000;
  // How the card is cut. Prices are in assets/prices.js (studio and studioEdges).
  var HAS_EDGES = ['invitations', 'save-the-dates', 'thank-you'];
  // The pictures: one corner of a card, tilted
  function corner(path) {
    return '<svg viewBox="0 0 120 92" aria-hidden="true"><path d="' + path + '" transform="translate(-3 4)" fill="#1A0B45" opacity=".35"/><path d="' + path + '" fill="#F3E9D3"/></svg>';
  }
  var EDGES = [
    { id: 'straight', name: 'Straight', pic: corner('M22 34L84-4H130V104H84Z') },
    { id: 'rounded', name: 'Rounded', pic: corner('M31 28L84-4H130V104H84L27 47Q19 36 31 28Z') },
    { id: 'wavy', name: 'Wavy', pic: corner('M20 36C20 22 36 24 46 21C58 18 54 7 66 3C76 0 82 2 88-8H130V104H86C88 92 80 86 70 82C58 77 62 66 54 58C44 49 20 50 20 36Z') }
  ];
  // The wavy edge as a clip-path: whole waves along each side, with a round bump on every corner.
  // w and h are the card's shape, for example 5 by 7.
  function wave(w, h) {
    var amp = Math.min(w, h) * 0.019, r = Math.min(w, h) * 0.075, pts = [], a = w / 2 - amp, b = h / 2 - amp;
    // walk round a rounded rectangle, a quarter turn at a time, starting at the middle of each corner
    [[1, -1, 0], [1, 1, 1], [-1, 1, 2], [-1, -1, 3]].forEach(function (c) {
      var side = c[2] % 2 ? w : h, straight = side - 2 * amp - 2 * r, arc = Math.PI * r / 4, len = straight + 2 * arc, waves = Math.round(side), steps = waves * 14;
      for (var i = 0; i < steps; i++) {
        var s = len * i / steps, turn = c[2] * Math.PI / 2, x, y, ang, cx = c[0] * (a - r), cy = c[1] * (b - r);
        if (s < arc) { ang = turn - Math.PI / 4 + s / r; x = cx + Math.cos(ang) * r; y = cy + Math.sin(ang) * r; }
        else if (s < arc + straight) { ang = turn; x = cx + Math.cos(ang) * r - Math.sin(ang) * (s - arc); y = cy + Math.sin(ang) * r + Math.cos(ang) * (s - arc); }
        else { ang = turn + (s - arc - straight) / r; x = cx + Math.cos(ang) * r - Math.sin(turn) * straight; y = cy + Math.sin(ang) * r + Math.cos(turn) * straight; }
        var out = amp * Math.cos(2 * Math.PI * waves * i / steps);
        pts.push(((x + Math.cos(ang) * out) / w * 100 + 50).toFixed(2) + '% ' + ((y + Math.sin(ang) * out) / h * 100 + 50).toFixed(2) + '%');
      }
    });
    return 'polygon(' + pts.join(',') + ')';
  }
  // The price of one, with its edge. null until it's set in assets/prices.js.
  function edgePrice(edge) { return edge === 'straight' ? 0 : (priceFor('studioEdges') || {})[edge]; }
  function eachPrice(d, qty, edge) {
    var list = (priceFor('studio') || {})[d.type] || {};
    // 60 gets the price for 50. Fewer than the first amount gets the first price.
    var steps = Object.keys(list).map(Number).sort(function (a, b) { return a - b; });
    var step = steps.filter(function (n) { return n <= qty; }).pop() || steps[0];
    var one = list[step], more = edgePrice(edge || 'straight');
    return one == null || more == null ? null : one + more;
  }
  // 'Wedding invitation' -> '25 invitations', or '1 invitation'
  function count(n, d) { return n.toLocaleString('en-GB') + ' ' + (d.kind === 'Save the date' ? 'save the date' : d.kind.toLowerCase().split(' ').pop()) + (n === 1 ? '' : 's'); }

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var byId = function (list, id) { return list.filter(function (x) { return x.id === id; })[0]; };

  var ed = null; // the design open in the editor

  // 2027-06-08 shows as 08 | 06 | 27, and a new line in a long answer stays a new line
  function show(f, value) {
    if (f.kind === 'date') return value.split('-').reverse().map(function (x) { return esc(x.slice(-2)); }).join('<i>|</i>');
    var rows = esc(value).split('\n').filter(function (x) { return x.trim(); });
    // "11:00 Ceremony" becomes a time and what happens
    if (f.plan) return rows.map(function (x) { var p = x.trim().match(/^(\d\S*(?:\s*[ap]\.?m\.?)?)\s+(.*)$/i); return '<b>' + (p ? p[1] : '') + '</b><span>' + (p ? p[2] : x) + '</span>'; }).join('');
    // "Table 1: Ada, Tolu" becomes a heading with the names under it
    if (f.tables) return rows.map(function (x) { var p = x.split(':'); return '<div><b>' + p[0].trim() + '</b>' + p.slice(1).join(':').split(',').map(function (n) { return '<span>' + n.trim() + '</span>'; }).join('') + '</div>'; }).join('');
    if (f.list) return rows.map(function (x) { return '<span>' + x + '</span>'; }).join('');
    return esc(value).replace(/\n+$/, '').replace(/\n/g, f.dots ? ' <i>&bull;</i> ' : '<br>');
  }
  // The other ways a design can use a date or a time: {date_month} Sept. {date_day} 18 {date_long} september 18, 2027 {time_at} at 2:00pm
  function extras(words, f, value) {
    if (f.kind === 'link') words.qr = studioQR(value || f.value);
    if (f.key === 'time') words.time_at = value ? (words.date_long ? ' at ' : '') + esc(value) : '';
    if (f.kind !== 'date') return;
    var d = value ? value.split('-').map(Number) : null, m = d && new Date(d[0], d[1] - 1, d[2]);
    words.date_month = m ? ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'][m.getMonth()] : '';
    words.date_day = m ? d[2] : '';
    words.date_long = m ? m.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).toLowerCase() : '';
    // For the wedding collections: 12.03.2027, 12 March 2027, Friday, 12 March and 12 / Mar / 27
    var say = function (o) { return m ? m.toLocaleDateString('en-GB', o) : ''; };
    words.date_dots = value ? value.split('-').reverse().join('.') : '';
    words.date_full = say({ day: 'numeric', month: 'long', year: 'numeric' });
    words.date_week = say({ weekday: 'long' }) + (m ? ', ' : '') + say({ day: 'numeric', month: 'long' });
    words.date_dd = value.slice(8); words.date_mon = say({ month: 'long' }).slice(0, 3); words.date_yy = value.slice(2, 4);
  }
  // The customer's photo, cropped to fill the card. x and y (0 to 100) say which part shows.
  function photoStyle(p) { return 'object-position:' + p.x + '% ' + p.y + '%;transform-origin:' + p.x + '% ' + p.y + '%;transform:scale(' + p.zoom + ')'; }
  function photoImg(p, sample) { return p ? '<img src="' + p.src + '" alt="" draggable="false" style="' + photoStyle(p) + '">' : '<img src="images/studio/sample-' + sample + '.svg" alt="" draggable="false">'; }
  // The customer's logo, whole. Until there is one, a picture icon shows where it goes.
  function logoImg(p) { return p ? '<img src="' + p.src + '" alt="Your logo">' : '<svg viewBox="0 0 36 40" role="img" aria-label="Your logo goes here"><path fill="currentColor" fill-rule="evenodd" d="M4 6h15.5a9 9 0 0 0 12.5 10V36a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Zm6 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 35h24V31l-7-9-7 9-3-4-7 6ZM27 1a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 2.5-4 4 1.2 1.2 1.9-1.9V12h1.8V6.8l1.9 1.9L31 7.5Z"/></svg>'; }
  function draw(el, d, v) {
    var c = byId(d.colours || COLOURS, v.colour) || (d.colours || COLOURS)[0];
    var name = esc(v.name || d.name);
    // "Ada & Tolu" on three lines, for designs that stack the names.
    if (d.stack) name = name.replace(/ (&amp;|and) /, '<br>$1<br>');
    el.className = el.className.replace(/(^| )pc .*$/, '').trim() + ' pc p-' + d.id + (d.wide ? ' is-wide' : '') + (d.set ? ' is-set is-' + d.set : '') + (v.edge && v.edge !== 'straight' ? ' edge-' + v.edge : '');
    el.style.cssText = '--main:' + c.main + ';--on:' + c.on + ';--pop:' + c.pop + ';--onpop:' + (c.onpop || '#1A0B45') + (c.back ? ';--accent:' + c.accent + ';--back:' + c.back : '')
      + Object.keys(c.vars || {}).map(function (k) { return ';--' + k + ':' + c.vars[k]; }).join('');
    var words = { n: name, l: esc(v.line || d.line || ''), x: esc(v.extra || (d.extra || {}).value || '') };
    (d.fields || []).forEach(function (f) { var value = v[f.key] === undefined ? f.value : v[f.key]; words[f.key] = show(f, value); extras(words, f, value); });
    if (d.photo) words.photo = photoImg(v.photo, d.set ? 'couple' : 'portrait');
    if (d.logo) words.logo = logoImg(v.photo);
    // Initials, for monograms
    if (d.set) { words.i1 = esc((v.name || d.name).trim().charAt(0).toUpperCase()); words.i2 = esc((v.two === undefined ? ((d.fields.filter(function (f) { return f.key === 'two'; })[0] || {}).value || '') : v.two).trim().charAt(0).toUpperCase()); }
    var back = d.back && v.side === 'back';
    el.innerHTML = '<div class="face' + (back ? ' is-back-side' : '') + '">' + (back ? d.back : d.html).replace(/\{(\w+)\}/g, function (m, k) { return words[k]; }) + '</div>';
    // Each monogram needs its own curve for the names, so give it a new id every time it's drawn
    el.querySelectorAll('.seal').forEach(function (s) { var id = 'seal-' + (++draw.seals); s.querySelector('[id]').id = id; s.querySelector('textPath').setAttribute('href', '#' + id); });
    if (v.edge === 'wavy') el.firstChild.style.clipPath = d.shape ? wave(d.shape[0], d.shape[1]) : d.wide ? wave(8, 5.18) : wave(5, 7);
    fit(el);
  }
  draw.seals = 0;
  // Long names shrink until they fit the space the design gives them. Letters always stick out of these
  // tight lines a little, so the height only counts once it's nearly half a line too tall.
  function fit(el) { el.querySelectorAll('[data-fit]').forEach(fitOne); }
  function fitOne(n) {
    if (!n.clientWidth) return;
    n.style.fontSize = '';
    var size = parseFloat(getComputedStyle(n).fontSize), i = 0;
    while ((n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + size * 0.45) && i++ < 60) {
      size *= 0.95; n.style.fontSize = size + 'px';
    }
  }

  function swatches(where, colours, colour, pick) {
    var box = document.querySelector('[data-swatches="' + where + '"]');
    box.innerHTML = colours.map(function (c) {
      return '<label title="' + c.name + '"><input type="radio" name="colour-' + where + '" value="' + c.id + '"' + (c.id === colour ? ' checked' : '') + '><span style="background:' + (c.swatch || (c.back ? 'linear-gradient(135deg,' + c.main + ' 50%,' + c.back + ' 50%)' : c.main)) + '"' + (c.back || c.swatch ? ' class="is-pale"' : '') + '></span><em>' + c.name + '</em></label>';
    }).join('');
    box.onchange = function (e) { pick(e.target.value); };
  }

  // ---------- The homepage ----------
  // A piece on the page: a design, with its own colour and words unless you give others.
  function piece(id, o) {
    o = o || {};
    return '<span class="' + (o.cls || '') + '" data-piece="' + id + '" data-colour="' + (o.colour || '') + '" data-name="' + esc(o.name || '') + '" data-line="' + esc(o.line || '') + '"' + (o.edge ? ' data-edge="' + o.edge + '"' : '') + '></span>';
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
    return '<li><button type="button" class="su-tile" data-open="' + id + '" data-with="' + ((o || {}).colour || '') + '" data-cut="' + ((o || {}).edge || '') + '">' + pic(piece(id, o)) + '<b>' + d.title + '</b><span>' + d.kind + '</span><small data-from="' + id + '"></small></button></li>';
  }
  // An invitation standing up against a coloured wall
  function stand(href, inner, bg, name) { return link(href, '<span class="su-pic is-stand" style="--bg:' + bg + '">' + inner + '</span>', name); }
  // A collection: several of its pieces laid out side by side on one wide tile
  function spread(href, ids, bg, name, text) { return link(href, '<span class="su-pic is-spread" style="--bg:' + bg + '">' + ids.map(function (id) { return piece(id); }).join('') + '</span>', name, text); }
  // A stationery gift: goes to the page with every design of that kind
  function gift(id, bg, name, text) {
    return link('studio.html?kind=' + slug(byId(DESIGNS, id).kind), pic(piece(id), bg), name, text).replace('</a>', '<small data-from="' + id + '"></small></a>');
  }
  // Wrapping, drawn until there are photos of the real thing
  var WRAPS = {
    gift: '<rect x="30" y="82" width="140" height="92" rx="5" fill="#E4EE3F"/><rect x="22" y="58" width="156" height="32" rx="5" fill="#FFC6E6"/><path d="M90 58h20v116H90z" fill="#1A0B45"/><path d="M100 58C70 16 36 40 62 58ZM100 58c30-42 64-18 38 0Z" fill="#FF8FCF"/><circle cx="100" cy="57" r="9" fill="#1A0B45"/>',
    paper: '<g transform="rotate(-24 100 100)"><rect x="24" y="52" width="152" height="34" rx="17" fill="#5D1AFA"/><path d="M52 52v34M84 52v34M116 52v34M148 52v34" stroke="#E4EE3F" stroke-width="9"/><rect x="24" y="100" width="152" height="34" rx="17" fill="#C8102E"/><g fill="#FFF"><circle cx="50" cy="111" r="4"/><circle cx="70" cy="123" r="4"/><circle cx="90" cy="111" r="4"/><circle cx="110" cy="123" r="4"/><circle cx="130" cy="111" r="4"/><circle cx="150" cy="123" r="4"/></g></g>',
    ribbon: '<path d="M94 100 58 172l24-8 10 20 20-80ZM106 100l36 72-24-8-10 20-20-80Z" fill="#C8102E"/><path d="M100 94C62 30 14 62 34 96c12 20 44 16 66-2ZM100 94c38-64 86-32 66 2-12 20-44 16-66-2Z" fill="#E3354F"/><path d="M100 94C76 66 50 68 52 86c2 12 26 14 48 8ZM100 94c24-28 50-26 48-8-2 12-26 14-48 8Z" fill="#9E0C24"/><rect x="86" y="80" width="28" height="28" rx="9" fill="#C8102E"/>',
    bag: '<path d="M74 66V48a26 26 0 0 1 52 0v18" fill="none" stroke="#1A0B45" stroke-width="5"/><path d="M46 62h108l8 116H38Z" fill="#5D1AFA"/><path d="M154 62l8 116h-22l-4-116Z" fill="#4711CC"/><circle cx="90" cy="120" r="25" fill="#E4EE3F"/><path d="m90 104 4.700 10.200 11.100 1.300-8.200 7.600 2.200 11L90 128.600l-9.800 5.500 2.200-11-8.200-7.600 11.100-1.300Z" fill="#1A0B45"/>'
  };
  function wrap(id, bg, name, price, after) {
    return link('gift-wrapping.html', pic('<svg class="su-draw" viewBox="0 0 200 200" aria-hidden="true">' + WRAPS[id] + '</svg>', bg), name).replace('</a>', '<small data-wrap="' + price + '" data-after="' + after + '"></small></a>');
  }
  // 'Gift label' is ?kind=gift-label
  function slug(t) { return t.toLowerCase().replace(/[^a-z]+/g, '-'); }
  var LILAC = '#EFE9FF', LIME = '#E4EE3F', PINK = '#FFC6E6', CREAM = '#F6F1E7';
  var ROWS = {
    invites: [
      stand('studio.html?kind=wedding-invitation', piece('thandi-invite'), '#E9E0CF', 'Wedding invitations'),
      stand('studio.html?kind=holiday-party-invitation', piece('holiday-party'), '#F4D9CF', 'Holiday party invitations'),
      stand('studio.html?kind=graduation-invitation', piece('cap-invite', { colour: 'pink' }), '#0B5D3B', 'Graduation invitations'),
      stand('studio.html?type=save-the-dates', piece('imani-save'), '#FFB3DD', 'Save the dates'),
      stand('studio.html?kind=baby-shower-invitation', piece('moon-shower', { colour: 'ink' }), '#C9BBF5', 'Baby shower invitations'),
      stand('studio.html?kind=children-s-party-invitation', piece('dino-party'), '#F2C25B', 'Children\'s party invitations'),
      stand('studio.html?kind=bridal-shower-invitation', piece('ring-shower', { colour: 'pink' }), '#C8102E', 'Bridal shower invitations'),
      stand('studio.html?kind=birthday-invitation', piece('big-number', { colour: 'green' }), '#5D1AFA', 'Birthday invitations')
    ],
    stationery: [
      gift('check-note', '#FFC6E6', 'Note cards', 'For a thank-you, a hello or a sorry.'),
      gift('list-pad', LIME, 'Notepads', 'For lists, plans and doodles.'),
      gift('dot-book', LILAC, 'Notebooks', 'Their name on the cover, their ideas inside.'),
      gift('square-note', '#0B5D3B', 'Sticky notes', 'For the things they always forget.'),
      gift('initial-journal', CREAM, 'Journals', 'A keepsake with their initials on the front.'),
      gift('stop-bookmark', '#FF8FCF', 'Bookmarks', 'So they never fold a page again.')
    ],
    // The matching wedding collections: one wide tile each, showing a few of the pieces
    sets: [
      spread('studio.html?set=thandi', ['thandi-save', 'thandi-invite', 'thandi-menu', 'thandi-table'], '#E7D9D3', 'The Thandi collection', 'Calligraphy and deep colour, for every piece of the day.'),
      spread('studio.html?set=imani', ['imani-monogram', 'imani-invite', 'imani-save', 'imani-table'], '#D9D6CF', 'The Imani collection', 'Big, simple letters, for every piece of the day.')
    ],
    // Each opens a list of designs. What's in the middle three is in WEDDING_LISTS above
    engaged: [
      link('studio.html?type=save-the-dates', pic(piece('imani-save'), LILAC), 'Save the dates'),
      link('studio.html?type=invitation-suites', pic(piece('thandi-details', { cls: 'is-back' }) + piece('thandi-invite', { cls: 'is-front' }), PINK), 'Invitation suites'),
      link('studio.html?type=ceremony-and-reception', pic(piece('thandi-table', { cls: 'is-back', colour: 'forest' }) + piece('thandi-menu', { cls: 'is-front', colour: 'forest-white' }), LIME), 'Ceremony and reception'),
      link('studio.html?type=parties-and-showers', pic(piece('thandi-shower', { colour: 'navy' }), CREAM), 'Parties and showers'),
      link('studio.html?type=guest-experience', '<span class="su-pic is-game">' + piece('couple-game', { cls: 'is-back', colour: 'green' }) + piece('couple-game', { cls: 'is-front', colour: 'pink' }) + '<i class="pencil"></i></span>', 'Guest experience')
    ],
    categories: [
      link('studio.html?type=invitations', pic(piece('big-number', { cls: 'is-back', colour: 'violet' }) + piece('loud-invite', { cls: 'is-front', colour: 'red' }), LILAC), 'Invitations'),
      // Off for now, like its menu link in assets/header.js. Take away the two slashes to bring it back.
      // link('studio.html?type=clothing', pic(photo('totes/tote-pair-styled.webp', '', false, '1.2 50% 95%')), 'Clothing and bags'),
      link('studio.html?type=table', pic(piece('table-number', { cls: 'is-back', colour: 'violet' }) + piece('stripe-menu', { cls: 'is-front', colour: 'red' }), CREAM), 'Menus and table cards'),
      link('studio.html?type=thank-you', pic(piece('thanks-note', { colour: 'green' }), LILAC), 'Greeting cards'),
      link('studio.html?type=save-the-dates', pic(piece('arch-invite', { colour: 'violet' }), PINK), 'Save the dates'),
      link('design-services.html', '<span class="su-pic" style="--bg:#5D1AFA;color:#fff"><span class="su-word"><i>Just</i>for you</span></span>', 'Design services')
    ],
    collections: [
      link('studio.html?for=holidays', pic(piece('bauble-card', { cls: 'is-back', colour: 'green' }) + piece('holiday-party', { cls: 'is-front' }), PINK), OCCASIONS.holidays),
      link('weddings.html', pic(piece('arch-invite', { cls: 'is-back', colour: 'violet' }) + piece('loud-invite', { cls: 'is-front', colour: 'pink' }), LILAC), OCCASIONS.weddings),
      link('studio.html?for=birthdays', pic(piece('big-number', { cls: 'is-back', colour: 'pink' }) + piece('bottle-label', { cls: 'is-front' }), LIME), OCCASIONS.birthdays),
      link('studio.html?for=baby', pic(piece('moon-shower', { cls: 'is-back' }) + piece('hello-baby', { cls: 'is-front' }), CREAM), OCCASIONS.baby),
      link('studio.html?for=graduation', pic(piece('did-it-poster', { cls: 'is-back' }) + piece('cap-invite', { cls: 'is-front' }), PINK), OCCASIONS.graduation)
    ],
    // The page at studio.html?type=gifts. Only things we already make or offer
    family: [
      link('build-your-tote.html', pic(photo('totes/tote-pair-styled.webp', '', false, '1.2 50% 95%')), 'Totes', 'Pick a bag, then add the patches they\'d love.'),
      link('studio.html?type=stationery', pic(piece('dot-book', { cls: 'is-back' }) + piece('initial-journal', { cls: 'is-front' }), LILAC), 'Personal stationery', 'Notebooks, notepads and journals with their name on.'),
      link('story-kit.html', pic(photo('story-kits/danfo-days-model.webp')), 'Story Kits', 'A tee and iron-on pieces to tell a story.'),
      link('games.html', pic(photo('puzzles/lagos-traffic-coffee-table.webp')), 'Puzzles', 'Lagos scenes to piece together.'),
      link('sketchbooks.html', pic(photo('sketchbooks/tiny-artist-front.jpg')), 'Sketchbooks', 'For the one who\'s always drawing.'),
      link('cards.html', pic(photo('home/card-07.jpg', '', true), CREAM), 'Pun cards', 'A laugh to go with the present.')
    ],
    teams: [
      link('corporate-gifting.html?product=Totes#enquire', pic(photo('totes/white-canvas-bag.webp'), '#EFEDE8'), 'Totes'),
      link('corporate-gifting.html?product=Tees#enquire', pic(photo('products/tee-front.png', '', true)), 'T-shirts'),
      link('studio.html?type=stationery', pic(piece('list-pad', { cls: 'is-back' }) + piece('dot-book', { cls: 'is-front', colour: 'green' }), PINK), 'Notebooks, notepads and journals'),
      link('studio.html?kind=thank-you-card', pic(piece('thanks-note', { colour: 'green' }), LIME), 'Thank-you cards'),
      link('corporate-gifting.html?product=Puzzles#enquire', pic(photo('puzzles/lagos-traffic-box-standing.webp')), 'Puzzles'),
      link('corporate-gifting.html?product=A gift set#enquire', '<span class="su-pic" style="--bg:#1A0B45;color:#E4EE3F"><span class="su-word"><i>Made up</i>gift sets</span></span>', 'Gift sets')
    ],
    // The fourth word is the name of a price in assets/prices.js
    wrapping: [
      wrap('gift', '#5D1AFA', 'Gift wrapping', 'giftWrap', ' a gift'),
      wrap('paper', PINK, 'Wrapping paper', 'giftWrapPaper', ' more'),
      wrap('ribbon', LIME, 'Ribbon', 'giftWrapRibbon', ' more'),
      wrap('bag', LILAC, 'Custom paper bags', 'giftWrapBag', ' more'),
      gift('ribbon-tag', CREAM, 'Gift labels')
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
      draw(el, d, { colour: el.getAttribute('data-colour') || d.colour, name: el.getAttribute('data-name'), line: el.getAttribute('data-line'), edge: el.getAttribute('data-edge') });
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

  // ---------- The sliding banner ----------
  // Moves on by itself every 6 seconds. It waits while someone points at it or tabs into it, and stops for good
  // once they use it or press pause. It never moves by itself for people who ask their device for less motion.
  function banner() {
    var track = $('hero-slides'), slides = [].slice.call(track.children), at = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches, waiting = false;
    var smooth = playing ? 'smooth' : 'auto';
    var PAUSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>', PLAY = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
    $('hero-nav').innerHTML = '<div><button type="button" data-go="-1" aria-label="Previous slide">' + CHEVRON + 'M15 6l-6 6 6 6"/></svg></button>'
      + slides.map(function (s, i) { return '<button type="button" class="is-dot" data-slide="' + i + '" aria-label="Slide ' + (i + 1) + '"></button>'; }).join('')
      + '<button type="button" data-go="1" aria-label="Next slide">' + CHEVRON + 'M9 6l6 6-6 6"/></svg></button><button type="button" data-play></button></div>';
    $('hero-nav').hidden = false;
    var play = $('hero-nav').querySelector('[data-play]');
    var show = function () {
      slides.forEach(function (s, i) { s.inert = i !== at; });
      $('hero-nav').querySelectorAll('.is-dot').forEach(function (b, i) { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      play.innerHTML = playing ? PAUSE : PLAY;
      play.setAttribute('aria-label', playing ? 'Stop the slides moving' : 'Start the slides moving');
    };
    var go = function (i) { track.scrollTo({ left: ((i + slides.length) % slides.length) * track.clientWidth, behavior: smooth }); };
    track.addEventListener('scroll', function () {
      var now = Math.round(track.scrollLeft / track.clientWidth);
      if (now !== at) { at = now; show(); }
    }, { passive: true });
    $('hero-nav').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b === play) playing = !playing;
      else { playing = false; go(b.hasAttribute('data-go') ? at + +b.getAttribute('data-go') : +b.getAttribute('data-slide')); }
      show();
    };
    track.addEventListener('touchstart', function () { playing = false; show(); }, { passive: true });
    var box = $('hero');
    box.addEventListener('mouseenter', function () { waiting = true; });
    box.addEventListener('mouseleave', function () { waiting = false; });
    window.addEventListener('resize', function () { track.scrollTo({ left: at * track.clientWidth, behavior: 'auto' }); });
    setInterval(function () {
      if (playing && !waiting && !document.hidden && !box.contains(document.activeElement) && !$('editor').open && box.getBoundingClientRect().bottom > 0) go(at + 1);
    }, 6000);
    show();
  }

  // ---------- A list of designs: studio.html?kind=gift-label, ?type=stickers, ?for=weddings, ?q=menu or ?all ----------
  var query = new URLSearchParams(location.search);
  var type = query.get('type'), who = query.get('for'), set = SETS[query.get('set')] && !query.get('type') && !query.get('kind') ? query.get('set') : '', q = (query.get('q') || '').trim();
  var ofKind = DESIGNS.filter(function (d) { return slug(d.kind) === query.get('kind'); });
  function matches(d, words) {
    var text = [d.title, d.kind, FOR[d.who], FOR[d.also] || '', TYPES[d.type], d.find || ''].join(' ').toLowerCase();
    return words.every(function (w) { return text.indexOf(w) >= 0; });
  }
  function fillRows(page) {
    page.querySelectorAll('[data-row]').forEach(function (box) {
      box.innerHTML = '<ul>' + ROWS[box.getAttribute('data-row')].join('') + '</ul>';
      slider(box);
    });
  }
  // These types are pages of tiles: the id of the page in studio.html, and its name. ?type=invitations&all lists every invitation
  var LANDINGS = { invitations: ['invites', 'Invitations and stationery'], gifts: ['gifts', 'Gifts'] };
  var landing = !ofKind.length && !query.has('all') && LANDINGS[type];
  if (landing) {
    document.title = landing[1] + ': Show and Tell Studio';
    $('home').hidden = true; $(landing[0]).hidden = false;
    fillRows($(landing[0]));
  } else if (ofKind.length || TYPES[type] || FOR[who] || set || query.has('q') || query.has('all')) {
    var words = q.toLowerCase().split(/\s+/).map(function (w) { return w.replace(/s$/, ''); });
    var found = ofKind.length ? ofKind : DESIGNS.filter(function (d) {
      if (WEDDING_LISTS[type]) return WEDDING_LISTS[type].indexOf(slug(d.kind)) >= 0;
      if (BOTH[type]) return BOTH[type].indexOf(d.type) >= 0;
      if (TYPES[type]) return d.type === type;
      if (FOR[who]) return d.who === who || d.also === who;
      if (set) return d.set === set;
      return matches(d, words);
    });
    var title = (ofKind.length ? ofKind[0].kind + 's' : '') || (type === 'invitations' ? 'All invitations' : TYPES[type]) || FOR[who] || SETS[set] || (q ? 'Results for \u201c' + q + '\u201d' : 'All designs');
    document.title = title + ': Show and Tell Studio';
    $('home').hidden = true; $('list').hidden = false;
    // The way back to the page of tiles
    var first = found[0] || {};
    var underInvites = ['invitations', 'save-the-dates', 'guest-experience', 'table', 'stationery'].concat(BOTH.stationery, Object.keys(WEDDING_LISTS));
    if (SETS[set] || underInvites.indexOf(ofKind.length ? first.type : type) >= 0) $('list-up').innerHTML = '<a href="studio.html?type=invitations">Invitations and stationery</a> / ';
    else if (first.kind === 'Gift label' && ofKind.length) $('list-up').innerHTML = '<a href="studio.html?type=gifts">Gifts</a> / ';
    $('list-title').textContent = title; $('list-here').textContent = title;
    var links = !ofKind.length && type === 'clothing' ? ROWS.clothing : [];
    $('none').hidden = links.length + found.length > 0;
    if (found.length) {
      // A search or an occasion mixes products, so the request form just says "printing"
      var oneThing = ofKind.length || TYPES[type];
      filters(found, ownDesign(oneThing ? title.replace(/^All /, '').toLowerCase() : 'printing', ofKind.length ? first.type : WEDDING_LISTS[type] ? 'invitations' : type));
    } else {
      // The clothing page is links, and a search can find nothing: no filter
      $('filter').hidden = true; document.querySelector('.su-count').hidden = true;
      document.querySelector('.su-browse').classList.add('is-plain');
      $('grid').innerHTML = links.join('');
    }
  } else {
    banner();
    fillRows($('home'));
  }
  function tilePrices() {
    document.querySelectorAll('[data-wrap]').forEach(function (el) { var p = priceFor(el.getAttribute('data-wrap')); el.textContent = money(p) + (p == null ? '' : el.getAttribute('data-after')); });
    document.querySelectorAll('[data-from]').forEach(function (el) {
      var d = byId(DESIGNS, el.getAttribute('data-from')), n = d.start || START, one = eachPrice(d, n);
      el.textContent = one == null ? money(null) : 'From ' + money(one * n) + (n === 1 ? ' each' : ' for ' + n);
    });
  }
  tilePrices();
  drawPage();

  // ---------- The editor ----------
  function drawEditor() { draw($('ed-piece'), ed.d, ed); }
  function least() { return ed.d.least || LEAST; }
  function drawPrices() {
    var one = eachPrice(ed.d, ed.qty, ed.edge);
    $('ed-each').textContent = money(one); $('ed-each-word').hidden = one == null;
    document.querySelector('[data-step="-1"]').disabled = ed.qty <= least();
    $('ed-count').textContent = count(ed.qty, ed.d);
    $('ed-sum').textContent = count(ed.qty, ed.d) + (one == null ? '' : ' at ' + money(one) + ' each');
    $('ed-total').textContent = one == null ? 'Coming soon' : money(one * ed.qty);
    $('ed-send').textContent = one == null ? 'Ask for a price on WhatsApp' : 'Order on WhatsApp';
    $('ed-edges').querySelectorAll('[data-edge-price]').forEach(function (el) {
      var more = edgePrice(el.getAttribute('data-edge-price'));
      el.textContent = more === 0 ? 'Included' : more == null ? money(null) : '+' + money(more) + ' each';
    });
  }
  window.addEventListener('regionchange', function () { tilePrices(); if (ed) drawPrices(); });
  function open(id, colour, edge) {
    var d = byId(DESIGNS, id);
    ed = { d: d, name: d.name, line: d.line, extra: (d.extra || {}).value, colour: colour || d.colour, edge: edge || 'straight', qty: d.start || START };
    $('ed-title').textContent = d.title;
    $('ed-kind').textContent = d.kind;
    var field = function (key, label, value, max) {
      return '<label for="ed-' + key + '">' + label + '</label><input type="text" id="ed-' + key + '" data-key="' + key + '" maxlength="' + max + '" autocomplete="off" value="' + esc(value) + '">';
    };
    var more = function (f) {
      ed[f.key] = f.value;
      if (f.kind === 'lines') return '<div class="is-full"><label for="ed-' + f.key + '">' + f.label + '</label><textarea id="ed-' + f.key + '" data-key="' + f.key + '" rows="' + f.rows + '" maxlength="' + f.max + '">' + esc(f.value) + '</textarea></div>';
      if (f.kind === 'date') return '<div><label for="ed-' + f.key + '">' + f.label + '</label><input type="date" id="ed-' + f.key + '" data-key="' + f.key + '" value="' + f.value + '"></div>';
      if (f.kind === 'colour') return '<div class="is-full su-tone"><label for="ed-' + f.key + '">' + f.label + '</label><input type="color" id="ed-' + f.key + '" data-key="' + f.key + '" value="' + f.value + '"></div>';
      return '<div' + (f.key === 'time' ? '' : ' class="is-full"') + '>' + field(f.key, f.label, f.value, f.max) + '</div>';
    };
    $('ed-side').hidden = !d.back;
    $('ed-side').querySelector('input').checked = true;
    resetPhoto(d);
    $('ed-fields').innerHTML = (d.noName ? '' : field('name', d.nameLabel || (d.who === 'business' ? 'Business or name' : 'Name or names'), ed.name, 26))
      + (d.fields ? '<div class="ed-more">' + d.fields.map(more).join('') + '</div>' : (d.extra ? field('extra', d.extra.label, d.extra.value, d.extra.max || 2) : '') + field('line', 'Second line', ed.line, 34));
    $('ed-qty').value = ed.qty; $('ed-qty').min = least();
    $('ed-least').textContent = least() > 1 ? 'The smallest order is ' + least() + '.' : '';
    $('ed-edge-set').hidden = HAS_EDGES.indexOf(d.type) < 0;
    $('ed-edges').innerHTML = EDGES.map(function (e, i) {
      return '<label><input type="radio" name="edge" value="' + e.id + '"' + (e.id === ed.edge ? ' checked' : '') + '><span>' + e.pic + '<b>' + e.name + '</b><small data-edge-price="' + e.id + '"></small></span></label>';
    }).join('');
    $('ed-delivery').open = false;
    swatches('editor', d.colours || COLOURS, ed.colour, function (c) { ed.colour = c; drawEditor(); });
    $('ed-form').hidden = false; $('ed-done').hidden = true; $('ed-notes').value = '';
    $('editor').showModal();
    drawEditor(); drawPrices();
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('button[data-open]'); if (b) open(b.getAttribute('data-open'), b.getAttribute('data-with'), b.getAttribute('data-cut')); });
  $('ed-edges').onchange = function (e) { ed.edge = e.target.value; drawEditor(); drawPrices(); };
  // While the box is empty or under the smallest order, the last amount stays; leaving it puts a proper number back
  function setQty(n) { ed.qty = Math.min(MOST, Math.max(least(), Math.round(n) || ed.qty)); drawPrices(); }
  $('ed-qty').max = MOST;
  $('ed-qty').oninput = function () { if (+this.value >= least()) setQty(+this.value); };
  $('ed-qty').onblur = function () { if (this.value !== '') setQty(+this.value); this.value = ed.qty; };
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.onclick = function () { setQty(ed.qty + +b.getAttribute('data-step')); $('ed-qty').value = ed.qty; };
  });
  $('ed-side').onchange = function (e) { ed.side = e.target.value; drawEditor(); };
  // Show the side the words are on
  function turnTo(key) {
    var f = (ed.d.fields || []).filter(function (x) { return x.key === key; })[0], side = f && f.side || 'front';
    ed.side = side;
    $('ed-side').querySelector('input[value="' + side + '"]').checked = true;
  }
  // ---------- Adding a photo ----------
  // It stays in the browser for now. When Studio takes orders, the photo has to be sent with the order.
  var ENOUGH = 1000; // dots across the card below which a 5-inch print looks soft
  function resetPhoto(d) {
    if (resetPhoto.src) URL.revokeObjectURL(resetPhoto.src);
    resetPhoto.src = null;
    $('ed-photo').hidden = !d.photo && !d.logo; $('ed-photo-tools').hidden = true; $('ed-file').value = '';
    $('ed-file-label').textContent = d.logo ? 'Add your logo' : 'Add your photo';
    $('ed-photo-note').textContent = d.logo ? 'It goes on the back. A light logo with a see-through background (PNG or SVG) works best. No logo? We\'ll leave the box out.' : 'A tall photo with space above the head works best.';
    $('ed-piece').removeAttribute('tabindex'); $('ed-piece').removeAttribute('aria-label'); $('ed-piece').removeAttribute('role');
  }
  // How far the photo sticks out past the card, across and down
  function spare() {
    var box = $('ed-piece').querySelector('.ph'), p = ed.photo;
    if (!box) return null;
    var k = Math.max(box.clientWidth / p.w, box.clientHeight / p.h) * p.zoom;
    return { x: p.w * k - box.clientWidth, y: p.h * k - box.clientHeight, dots: box.clientWidth / k, share: box.clientWidth / $('ed-piece').clientWidth };
  }
  function movePhoto(dx, dy) {
    var s = spare(), p = ed.photo; if (!s) return;
    if (s.x > 1) p.x = Math.min(100, Math.max(0, p.x - dx / s.x * 100));
    if (s.y > 1) p.y = Math.min(100, Math.max(0, p.y - dy / s.y * 100));
    placePhoto();
  }
  function placePhoto() { var img = $('ed-piece').querySelector('.ph img'); if (img) img.style.cssText = photoStyle(ed.photo); }
  function photoNote() {
    var s = spare(); if (!s) return;
    $('ed-photo-note').textContent = (s.dots < ENOUGH * s.share ? 'This photo may look blurry when it\'s printed. Zoom out, or use a bigger photo if you have one. ' : '') + 'Drag the photo on the card to move it.';
  }
  $('ed-file').onchange = function () {
    var file = this.files[0], d = ed.d; if (!file) return;
    var src = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      if (ed.d !== d || !$('editor').open) { URL.revokeObjectURL(src); return; }
      if (resetPhoto.src) URL.revokeObjectURL(resetPhoto.src);
      resetPhoto.src = src;
      ed.photo = { src: src, w: img.naturalWidth, h: img.naturalHeight, x: 50, y: 50, zoom: 1 };
      if (d.logo) {
        ed.side = 'back'; $('ed-side').querySelector('input[value="back"]').checked = true;
        $('ed-file-label').textContent = 'Change logo'; $('ed-photo-note').textContent = 'Your logo is on the back.' + (/svg/.test(file.type) || Math.max(img.naturalWidth, img.naturalHeight) >= 600 ? '' : ' It\'s quite small, so it may look blurry when it\'s printed. Send us a bigger one if you have it.');
        drawEditor(); return;
      }
      turnTo('name');
      $('ed-zoom').value = 1; $('ed-photo-tools').hidden = false; $('ed-file-label').textContent = 'Change photo';
      $('ed-piece').tabIndex = 0; $('ed-piece').setAttribute('role', 'group'); $('ed-piece').setAttribute('aria-label', 'Your card. Use the arrow keys to move the photo.');
      drawEditor(); photoNote();
    };
    img.onerror = function () { URL.revokeObjectURL(src); $('ed-photo-note').textContent = 'We couldn\'t open that ' + (d.logo ? 'logo' : 'photo') + '. Try a JPG or PNG.'; };
    img.src = src;
  };
  $('ed-zoom').oninput = function () { ed.photo.zoom = +this.value; if (ed.side === 'back') { turnTo('name'); drawEditor(); } placePhoto(); photoNote(); };
  var hold = null;
  $('ed-piece').onpointerdown = function (e) { if (!ed.photo || ed.d.logo || ed.side === 'back') return; hold = [e.clientX, e.clientY]; this.setPointerCapture(e.pointerId); e.preventDefault(); this.focus({ preventScroll: true }); };
  $('ed-piece').onpointermove = function (e) { if (!hold) return; movePhoto(e.clientX - hold[0], e.clientY - hold[1]); hold = [e.clientX, e.clientY]; };
  $('ed-piece').onpointerup = $('ed-piece').onpointercancel = function () { hold = null; };
  $('ed-piece').onkeydown = function (e) {
    var by = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (by && ed.photo && !ed.d.logo && ed.side !== 'back') { e.preventDefault(); movePhoto(by[0], by[1]); }
  };
  $('ed-fields').oninput = function (e) {
    // lines: the most lines that fit on the card
    var f = (ed.d.fields || []).filter(function (x) { return x.key === e.target.getAttribute('data-key'); })[0];
    if (f && f.lines && e.target.value.split('\n').length > f.lines) e.target.value = e.target.value.split('\n').slice(0, f.lines).join('\n');
    turnTo(e.target.getAttribute('data-key')); ed[e.target.getAttribute('data-key')] = e.target.value.trim(); drawEditor();
  };
  // Until Studio has a checkout, the design goes to WhatsApp as a message the customer sends themselves
  function message() {
    var d = ed.d, one = eachPrice(d, ed.qty, ed.edge), c = byId(d.colours || COLOURS, ed.colour) || {};
    var edge = EDGES.filter(function (x) { return x.id === ed.edge; })[0];
    var lines = ['Hi Show and Tell! I\'d like this Studio design' + (one == null ? '. Can you send me a price?' : ':'), '- Design: ' + d.title + ' (' + d.kind + ')'];
    var add = function (label, value) { if (value) lines.push('- ' + label + ': ' + String(value).replace(/\n/g, ' / ')); };
    add('How many', count(ed.qty, d));
    if (!d.noName) add(d.nameLabel || 'Name', ed.name);
    if (d.fields) d.fields.forEach(function (f) { add(f.label.split('. ')[0], ed[f.key]); });
    else { if (d.extra) add(d.extra.label, ed.extra); add('Second line', ed.line); }
    add('Colour', c.name || ed.colour);
    if (HAS_EDGES.indexOf(d.type) >= 0) add('Edges', edge && edge.name);
    if (one != null) add('Total', money(one * ed.qty));
    add('Notes', $('ed-notes').value.trim());
    if (d.photo) lines.push('- I\'ll send my photo in this chat');
    if (d.logo) lines.push(ed.photo ? '- I\'ll send my logo in this chat' : '- No logo added, so please leave the logo box out');
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(lines.join('\n') + regionNote());
  }
  $('ed-form').onsubmit = function (e) {
    e.preventDefault();
    $('ed-wa').href = message();
    window.open($('ed-wa').href, '_blank', 'noopener');
    $('ed-form').hidden = true; $('ed-done').hidden = false;
    $('ed-done').querySelector('h2').focus();
  };
  $('ed-close').onclick = $('ed-back').onclick = function () { $('editor').close(); };
  $('editor').onclick = function (e) { if (e.target === this) this.close(); };

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawPage);
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { drawPage(); if ($('editor').open) drawEditor(); }, 120); });
})();
