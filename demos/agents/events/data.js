var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'Event rentals',
  title: 'Event rentals quote assistant',
  lede: 'Turns "how much for chairs and canopy?" into an instant itemised quote, checks the date is free and collects a deposit to lock it in.',
  business: { name: 'Celebrate Rentals', place: 'Lekki, Lagos', initials: 'CR', color: '#A21CAF', staff: 'Bimpe (bookings)' },
  record: {
    title: 'Event booking', where: 'Saved to the bookings calendar; items are reserved in the rentals stock sheet.',
    fields: [{ key: 'name', label: 'Client' }, { key: 'date', label: 'Event date' }, { key: 'guests', label: 'Guests' }, { key: 'pack', label: 'Package' },
      { key: 'venue', label: 'Venue area' }, { key: 'total', label: 'Quote' }, { key: 'deposit', label: 'Deposit (50%)' }, { key: 'state', label: 'Status' }]
  },
  how: 'Prices per item live in a sheet. The assistant checks the bookings calendar and stock for the date, builds the quote in plain code (no AI maths), and sends a Paystack link for the deposit. Bookings staff get the full brief.',
  stack: ['WhatsApp Business API', 'n8n', 'AI model', 'Stock + bookings calendar', 'Paystack'],
  tips: ['Pick a bigger package to watch the quote change', 'Type <code>agent</code> to reach bookings', 'Prices are sample prices'],
  opening: 'Hi, I need chairs and a canopy for a wedding reception on 24 January',
  start: 'hi',
  steps: {
    hi: { set: { date: 'Sat 24 Jan' }, bot: ['Congratulations on the wedding! 💍 Good news: **24 January is available**.', 'Roughly how many guests?'],
      log: [['Checked the bookings calendar', '24 Jan is free']], status: ['Enquiry'],
      replies: [{ label: '100 guests', set: { guests: '100' }, next: 'pack' }, { label: '200 guests', set: { guests: '200' }, next: 'pack' }, { label: '300 guests', set: { guests: '300' }, next: 'pack' }] },
    pack: { bot: ['Which package do you need?'],
      replies: [{ label: 'Chairs, tables and covers', set: { pack: 'Basic' }, next: 'venue' }, { label: 'Basic + canopies', set: { pack: 'Basic + canopies' }, next: 'venue' }, { label: 'Full set-up with décor', set: { pack: 'Full + décor' }, next: 'venue' }] },
    venue: { bot: ['And where is the venue?'],
      replies: [{ label: 'Lekki / VI / Ikoyi', set: { venue: 'Lekki / VI / Ikoyi' }, next: 'quote' }, { label: 'Lagos Mainland', set: { venue: 'Mainland' }, next: 'quote' }, { label: 'Outside Lagos', set: { venue: 'Outside Lagos' }, next: 'quote' }] },
    quote: {
      before: function (r, set) {
        var g = parseInt(r.guests, 10), tables = Math.ceil(g / 10), items = [];
        items.push(['Chiavari chairs × ' + g, g * 1200]); items.push(['Round tables × ' + tables, tables * 4500]); items.push(['Chair + table covers', g * 400 + tables * 2500]);
        if (r.pack !== 'Basic') { var c = Math.ceil(g / 50); items.push(['Canopies × ' + c, c * 35000]); }
        if (r.pack === 'Full + décor') items.push(['Décor, stage + lighting', 450000]);
        var log = { 'Lekki / VI / Ikoyi': 40000, 'Mainland': 55000, 'Outside Lagos': 120000 }[r.venue]; items.push(['Logistics + set-up crew', log]);
        var t = items.reduce(function (a, x) { return a + x[1]; }, 0); r._items = items;
        set('total', N(t)); set('deposit', N(t / 2)); set('state', 'Quote sent');
      },
      bot: function (r) { return [{ title: 'Quote · ' + r.date + ' · ' + r.guests + ' guests', items: r._items.map(function (x) { return [x[0], N(x[1])]; }), total: ['Total', r.total] },
        'A 50% deposit (' + r.deposit + ') locks the date and items. The balance is due 3 days before the event. Shall I hold it for you?']; },
      log: [['Built the quote from the price sheet', '{total} for {guests} guests'], ['Checked stock for 24 Jan', 'Enough chairs, tables and canopies']], status: ['Quote sent'],
      replies: [{ label: 'Yes, hold it', next: 'name' }, { label: 'Can I get a discount?', next: 'disc' }] },
    disc: { bot: ['For bookings paid in full now we give 5% off, and Bimpe can review bigger packages personally. Shall I hold the date first?'], log: [['Discount question flagged', 'Bimpe will review', true]], replies: [{ label: 'Yes, hold it', next: 'name' }] },
    name: { bot: ['Great! Whose name is the booking under?'], input: { key: 'name', placeholder: 'Your name', next: 'held' } },
    held: { set: { state: 'Held 48 hrs · awaiting deposit' },
      bot: function (r) { return [{ title: 'Date held for 48 hours', items: [['Client', r.name], ['Event', r.date + ' · ' + r.venue], ['Package', r.pack + ' · ' + r.guests + ' guests']], total: ['Deposit due', r.deposit], button: 'Pay deposit ' + r.deposit },
        'Once the deposit is in, you\'ll get a confirmation letter and Bimpe will call to plan the set-up. 🎉']; },
      log: [['Date and items held for 48 hours', 'Released automatically if unpaid'], ['Quote PDF saved', 'Sent with the payment link'], ['Bookings team alerted', 'Bimpe got the full brief']], status: ['Held · awaiting deposit', 'warn'],
      replies: [{ label: 'Deposit paid ✅', next: 'paid' }] },
    paid: { set: { state: 'Confirmed ✓' }, bot: ['Deposit received! Your booking is **confirmed**. 🎊 The confirmation letter is on its way.'],
      log: [['Deposit confirmed', 'Paystack webhook'], ['Booking confirmed in calendar', 'Balance reminder set for 3 days before']], status: ['Confirmed', 'ok'], replies: [{ label: 'Start again', next: 'hi' }] }
  }
};
