// The wedding shop's own pages: the categories (wedding-category.html), the design lists
// (wedding-designs.html) and each design (wedding-design.html). weddings.html links into them.
// To add a design, add a line to WEDDING_DESIGNS. To add a type inside a category, add it to that
// category's subs. Prices are in assets/prices.js, one per category (priceKey); a design can have its
// own priceKey instead. While a price is null, the design shows "Price coming soon" and can't be paid for.
// netlify/lib/orders.mjs reads WEDDING_DESIGNS from this file to check every order, so keep the format:
// one design per line, inside the [ ... ] and ending with '];' on its own line.

// The six looks of the year. Each design belongs to one, so a couple can match every piece.
var WEDDING_THEMES = [
  { id: 'owambe-gold', name: 'Owambe gold', colour: 'Gold', img: '' },
  { id: 'garden-party', name: 'Garden party', colour: 'Green', img: '' },
  { id: 'old-school-glamour', name: 'Old-school glamour', colour: 'Black', img: '' },
  { id: 'bold-and-graphic', name: 'Bold and graphic', colour: 'Violet', img: '' },
  { id: 'hibiscus-bloom', name: 'Hibiscus bloom', colour: 'Pink', img: '' },
  { id: 'beach-vows', name: 'Beach vows', colour: 'Blue', img: '' }
];

// Each category: its page, the types inside it (subs) and the rows of tiles on its page.
// studio: where the tile goes when Studio has designs people can edit themselves. Without it, the tile opens the list of designs below.
// sections: 'subs' shows a tile per type, 'themes' a tile per look. img is the tile photo ('' shows Photo coming soon).
var WEDDING_CATEGORIES = [
  { id: 'save-the-dates', name: 'Save the dates', priceKey: 'weddingSaveTheDate', img: 'images/weddings/studio/save-the-dates.jpg',
    intro: 'Tell your guests to keep the day free. Every save the date is designed with your names and date, then sent to you by email, ready to print or share.',
    subs: [
      { id: 'full-photo', name: 'Full photo save the dates', img: '' },
      { id: 'one-photo', name: 'One photo save the dates', img: 'images/weddings/studio/save-photo.jpg', studio: 'studio.html?type=save-the-dates&photo=With your photo' },
      { id: 'photos', name: 'Two or more photos', img: '' },
      { id: 'no-photo', name: 'No photo save the dates', img: 'images/weddings/studio/save-no-photo.jpg', studio: 'studio.html?type=save-the-dates&photo=No photo' }
    ],
    sections: [
      { title: 'Save the dates', note: 'Pick a style, then a design.', tiles: 'subs' }
    ] },
  { id: 'invitation-suites', name: 'Invitation suites', priceKey: 'weddingInvitationSuite', img: 'images/weddings/studio/invitation-suites.jpg',
    intro: 'The invitation and every card that goes with it, in one matching design: RSVP, details and enclosure cards.',
    subs: [
      { id: 'full-suite', name: 'Full invitation suites', img: '' },
      { id: 'invitation', name: 'Invitations', img: 'images/weddings/studio/invitation.jpg', studio: 'studio.html?kind=wedding-invitation' },
      { id: 'rsvp', name: 'RSVP cards', img: 'images/weddings/studio/rsvp.jpg', studio: 'studio.html?kind=details-and-rsvp-card' },
      { id: 'details', name: 'Details cards', img: 'images/weddings/studio/details.jpg', studio: 'studio.html?kind=details-and-rsvp-card' }
    ],
    sections: [
      { title: 'Top invitation suites for 2027', note: 'Six looks for the year, each one drawn by our team.', tiles: 'themes' },
      { title: 'Pieces of the suite', note: 'Need just one piece? Start here.', tiles: 'subs' }
    ] },
  { id: 'ceremony-and-reception', name: 'Ceremony and reception essentials', priceKey: 'weddingDayOf', img: 'images/weddings/studio/ceremony.jpg',
    intro: 'From the programme to the napkins, the small touches that make the whole day look planned.',
    subs: [
      { id: 'programmes', name: 'Ceremony programmes', img: '' },
      { id: 'place-cards', name: 'Place cards', img: 'images/weddings/studio/place-cards.jpg', studio: 'studio.html?kind=place-card' },
      { id: 'menu-cards', name: 'Menu cards', img: 'images/weddings/studio/menu-cards.jpg', studio: 'studio.html?kind=menu-card' },
      { id: 'itinerary-cards', name: 'Itinerary cards', img: 'images/weddings/studio/itinerary-cards.jpg', studio: 'studio.html?kind=order-of-events-card' },
      { id: 'table-numbers', name: 'Table numbers', img: 'images/weddings/studio/table-numbers.jpg', studio: 'studio.html?kind=table-number' },
      { id: 'napkins', name: 'Napkins', img: '' },
      { id: 'coasters', name: 'Coasters', img: '' },
      { id: 'drink-labels', name: 'Drink labels', img: '' },
      { id: 'favour-bags', name: 'Favour bags', img: '' },
      { id: 'party-cups', name: 'Party cups', img: '' }
    ],
    sections: [
      { title: 'Day-of details', note: 'Matching pieces for the ceremony and the party.', tiles: 'subs' }
    ] },
  { id: 'wedding-signs', name: 'Wedding signs', priceKey: 'weddingSign', img: 'images/weddings/studio/signs.jpg',
    intro: 'Welcome guests and show them where to go, all in the look of your invitation.',
    subs: [
      { id: 'welcome-signs', name: 'Welcome signs', img: 'images/weddings/studio/welcome-signs.jpg', studio: 'studio.html?kind=welcome-sign' },
      { id: 'seating-charts', name: 'Seating charts', img: 'images/weddings/studio/seating-charts.jpg', studio: 'studio.html?kind=seating-chart' },
      { id: 'direction-signs', name: 'Direction signs', img: '' },
      { id: 'bar-signs', name: 'Bar and menu signs', img: 'images/weddings/studio/bar-signs.jpg', studio: 'studio.html?kind=bar-menu' }
    ],
    sections: [
      { title: 'Welcome signs and seating charts', note: 'Big signs for the door, the tables and the bar.', tiles: 'subs' }
    ] },
  { id: 'parties-and-showers', name: 'Parties and showers', priceKey: 'weddingParty', img: 'images/weddings/studio/parties.jpg',
    intro: 'Invitations and games for everything before the big day.',
    subs: [
      { id: 'engagement', name: 'Engagement party invites', img: 'images/weddings/studio/engagement.jpg', studio: 'studio.html?kind=engagement-party-invitation' },
      { id: 'introduction', name: 'Introduction ceremony invites', img: '' },
      { id: 'bridal-shower', name: 'Bridal shower invites', img: 'images/weddings/studio/bridal-shower.jpg', studio: 'studio.html?kind=bridal-shower-invitation' },
      { id: 'shower-games', name: 'Bridal shower games', img: '' },
      { id: 'bachelorette', name: 'Bachelorette invites', img: '' },
      { id: 'rehearsal-dinner', name: 'Rehearsal dinner invites', img: '' }
    ],
    sections: [
      { title: 'Invites for pre-wedding events', note: 'Get the party started with invitations and games.', tiles: 'subs' }
    ] },
  { id: 'thank-you-cards', name: 'Thank you cards', priceKey: 'weddingThankYou', img: 'images/weddings/studio/thank-you.jpg',
    intro: 'Say thank you in the same look as the rest of your wedding.',
    subs: [
      { id: 'photo', name: 'Photo thank you cards', img: '' },
      { id: 'no-photo', name: 'No photo thank you cards', img: 'images/weddings/studio/thank-you.jpg', studio: 'studio.html?kind=wedding-thank-you-card' },
      { id: 'tags', name: 'Thank you tags', img: '' }
    ],
    sections: [
      { title: 'Thank you cards', note: 'With a photo from the day or without.', tiles: 'subs' }
    ] },
  { id: 'keepsakes', name: 'Keepsakes', priceKey: 'weddingKeepsake', img: 'images/weddings/studio/keepsakes.jpg',
    intro: 'Things to keep long after the day: guest books, prints of your vows and a drawing of the two of you.',
    subs: [
      { id: 'guest-books', name: 'Guest books', img: '' },
      { id: 'vow-prints', name: 'Vow prints', img: '' },
      { id: 'couple-portraits', name: 'Couple portraits', img: '' },
      { id: 'monogram-prints', name: 'Monogram prints', img: 'images/weddings/studio/monogram.jpg', studio: 'studio.html?kind=monogram-sign' }
    ],
    sections: [
      { title: 'Keepsakes', note: 'Made for the two of you to keep.', tiles: 'subs' }
    ] }
];

// Every design. id is used in links and orders, so don't change it once a design is live.
// img: the main photo; imgs: more photos for the design page. text: a line about it on its page.
// isNew: true shows a New flag. These placeholders are here so the pages can be checked before the real designs arrive.
var WEDDING_DESIGNS = [
  { id: 'save-owambe-gold-full-photo', name: 'Owambe gold', cat: 'save-the-dates', sub: 'full-photo', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'save-garden-party-one-photo', name: 'Garden party', cat: 'save-the-dates', sub: 'one-photo', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'save-old-school-glamour-photos', name: 'Old-school glamour', cat: 'save-the-dates', sub: 'photos', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'save-bold-and-graphic-no-photo', name: 'Bold and graphic', cat: 'save-the-dates', sub: 'no-photo', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'save-hibiscus-bloom-full-photo', name: 'Hibiscus bloom', cat: 'save-the-dates', sub: 'full-photo', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'save-beach-vows-one-photo', name: 'Beach vows', cat: 'save-the-dates', sub: 'one-photo', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'invi-owambe-gold-full-suite', name: 'Owambe gold', cat: 'invitation-suites', sub: 'full-suite', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'invi-garden-party-invitation', name: 'Garden party', cat: 'invitation-suites', sub: 'invitation', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'invi-old-school-glamour-rsvp', name: 'Old-school glamour', cat: 'invitation-suites', sub: 'rsvp', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'invi-bold-and-graphic-details', name: 'Bold and graphic', cat: 'invitation-suites', sub: 'details', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'invi-hibiscus-bloom-full-suite', name: 'Hibiscus bloom', cat: 'invitation-suites', sub: 'full-suite', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'invi-beach-vows-invitation', name: 'Beach vows', cat: 'invitation-suites', sub: 'invitation', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'cere-owambe-gold-programmes', name: 'Owambe gold', cat: 'ceremony-and-reception', sub: 'programmes', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'cere-garden-party-place-cards', name: 'Garden party', cat: 'ceremony-and-reception', sub: 'place-cards', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'cere-old-school-glamour-menu-cards', name: 'Old-school glamour', cat: 'ceremony-and-reception', sub: 'menu-cards', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'cere-bold-and-graphic-itinerary-cards', name: 'Bold and graphic', cat: 'ceremony-and-reception', sub: 'itinerary-cards', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'cere-hibiscus-bloom-table-numbers', name: 'Hibiscus bloom', cat: 'ceremony-and-reception', sub: 'table-numbers', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'cere-beach-vows-napkins', name: 'Beach vows', cat: 'ceremony-and-reception', sub: 'napkins', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'cere-owambe-gold-coasters', name: 'Owambe gold', cat: 'ceremony-and-reception', sub: 'coasters', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'cere-garden-party-drink-labels', name: 'Garden party', cat: 'ceremony-and-reception', sub: 'drink-labels', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'cere-old-school-glamour-favour-bags', name: 'Old-school glamour', cat: 'ceremony-and-reception', sub: 'favour-bags', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'cere-bold-and-graphic-party-cups', name: 'Bold and graphic', cat: 'ceremony-and-reception', sub: 'party-cups', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'wedd-owambe-gold-welcome-signs', name: 'Owambe gold', cat: 'wedding-signs', sub: 'welcome-signs', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'wedd-garden-party-seating-charts', name: 'Garden party', cat: 'wedding-signs', sub: 'seating-charts', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'wedd-old-school-glamour-direction-signs', name: 'Old-school glamour', cat: 'wedding-signs', sub: 'direction-signs', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'wedd-bold-and-graphic-bar-signs', name: 'Bold and graphic', cat: 'wedding-signs', sub: 'bar-signs', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'wedd-hibiscus-bloom-welcome-signs', name: 'Hibiscus bloom', cat: 'wedding-signs', sub: 'welcome-signs', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'wedd-beach-vows-seating-charts', name: 'Beach vows', cat: 'wedding-signs', sub: 'seating-charts', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'part-owambe-gold-engagement', name: 'Owambe gold', cat: 'parties-and-showers', sub: 'engagement', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'part-garden-party-introduction', name: 'Garden party', cat: 'parties-and-showers', sub: 'introduction', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'part-old-school-glamour-bridal-shower', name: 'Old-school glamour', cat: 'parties-and-showers', sub: 'bridal-shower', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'part-bold-and-graphic-shower-games', name: 'Bold and graphic', cat: 'parties-and-showers', sub: 'shower-games', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'part-hibiscus-bloom-bachelorette', name: 'Hibiscus bloom', cat: 'parties-and-showers', sub: 'bachelorette', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'part-beach-vows-rehearsal-dinner', name: 'Beach vows', cat: 'parties-and-showers', sub: 'rehearsal-dinner', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'than-owambe-gold-photo', name: 'Owambe gold', cat: 'thank-you-cards', sub: 'photo', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'than-garden-party-no-photo', name: 'Garden party', cat: 'thank-you-cards', sub: 'no-photo', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'than-old-school-glamour-tags', name: 'Old-school glamour', cat: 'thank-you-cards', sub: 'tags', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'than-bold-and-graphic-photo', name: 'Bold and graphic', cat: 'thank-you-cards', sub: 'photo', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'than-hibiscus-bloom-no-photo', name: 'Hibiscus bloom', cat: 'thank-you-cards', sub: 'no-photo', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'than-beach-vows-tags', name: 'Beach vows', cat: 'thank-you-cards', sub: 'tags', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' },
  { id: 'keep-owambe-gold-guest-books', name: 'Owambe gold', cat: 'keepsakes', sub: 'guest-books', theme: 'owambe-gold', colour: 'Gold', img: '', imgs: [], text: '' },
  { id: 'keep-garden-party-vow-prints', name: 'Garden party', cat: 'keepsakes', sub: 'vow-prints', theme: 'garden-party', colour: 'Green', img: '', imgs: [], text: '' },
  { id: 'keep-old-school-glamour-couple-portraits', name: 'Old-school glamour', cat: 'keepsakes', sub: 'couple-portraits', theme: 'old-school-glamour', colour: 'Black', img: '', imgs: [], text: '' },
  { id: 'keep-bold-and-graphic-monogram-prints', name: 'Bold and graphic', cat: 'keepsakes', sub: 'monogram-prints', theme: 'bold-and-graphic', colour: 'Violet', img: '', imgs: [], text: '' },
  { id: 'keep-hibiscus-bloom-guest-books', name: 'Hibiscus bloom', cat: 'keepsakes', sub: 'guest-books', theme: 'hibiscus-bloom', colour: 'Pink', img: '', imgs: [], text: '' },
  { id: 'keep-beach-vows-vow-prints', name: 'Beach vows', cat: 'keepsakes', sub: 'vow-prints', theme: 'beach-vows', colour: 'Blue', img: '', imgs: [], text: '' }
];
