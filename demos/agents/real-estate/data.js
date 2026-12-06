var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'Real estate',
  title: 'Property lead qualifier',
  lede: 'Replies to every property enquiry within seconds, finds out budget, area and timeline, suggests matching listings and books the inspection. Agents only spend time on serious buyers and tenants.',
  business: { name: 'Greenacre Homes', place: 'Lekki, Lagos', initials: 'GH', color: '#15803D', staff: 'Femi (sales agent)' },
  record: {
    title: 'Qualified lead', where: 'Added to the sales sheet with a lead score; the inspection goes on the agent\'s Google Calendar.',
    fields: [{ key: 'name', label: 'Name' }, { key: 'want', label: 'Looking to' }, { key: 'budget', label: 'Budget' }, { key: 'area', label: 'Area' },
      { key: 'when', label: 'Timeline' }, { key: 'listing', label: 'Interested in' }, { key: 'slot', label: 'Inspection' }, { key: 'score', label: 'Lead score' }]
  },
  how: 'Enquiries from Instagram, the website and WhatsApp all land in one assistant. It asks the questions a good agent would, scores the lead, checks the agent\'s calendar for free inspection slots, and sends reminders so fewer people miss inspections.',
  stack: ['Instagram + WhatsApp', 'n8n', 'AI model', 'Listings sheet', 'Google Calendar'],
  tips: ['Choose different budgets to see different listings', 'Type <code>agent</code> to reach Femi directly', 'Listings and prices are made up'],
  opening: 'Hello, I saw your 2-bedroom flat in Lekki on Instagram. Is it still available?',
  start: 'hi',
  steps: {
    hi: { set: { area: 'Lekki' }, bot: ['Hi! Thanks for reaching out to Greenacre Homes. 🏡 Yes, we still have 2-bedroom units in Lekki.', 'So I can show you the right options: are you looking to rent or to buy?'],
      log: [['New enquiry from Instagram ad', 'Lead created in the sales sheet']], status: ['New enquiry'],
      replies: [{ label: 'Rent', set: { want: 'Rent' }, next: 'budgetR' }, { label: 'Buy', set: { want: 'Buy' }, next: 'budgetB' }] },
    budgetR: { bot: ['What yearly budget are you working with?'],
      replies: [{ label: 'Up to ₦4m a year', set: { budget: 'Up to ₦4m / yr' }, next: 'when' }, { label: '₦4m to ₦7m a year', set: { budget: '₦4m to ₦7m / yr' }, next: 'when' }, { label: 'Above ₦7m', set: { budget: 'Above ₦7m / yr' }, next: 'when' }] },
    budgetB: { bot: ['What budget are you working with?'],
      replies: [{ label: 'Up to ₦80m', set: { budget: 'Up to ₦80m' }, next: 'when' }, { label: '₦80m to ₦150m', set: { budget: '₦80m to ₦150m' }, next: 'when' }, { label: 'Above ₦150m', set: { budget: 'Above ₦150m' }, next: 'when' }] },
    when: { bot: ['And when would you like to move in?'],
      replies: [{ label: 'Within a month', set: { when: 'Within a month', score: 'Hot 🔥' }, next: 'match' }, { label: 'In 2 to 3 months', set: { when: '2 to 3 months', score: 'Warm' }, next: 'match' }, { label: 'Just looking for now', set: { when: 'Not decided', score: 'Cold' }, next: 'match' }] },
    match: {
      bot: function (r) {
        var rent = r.want === 'Rent';
        var items = rent ? [['2-bed flat, Ikate', '₦3.8m / yr', 'Serviced · 24h power · pool'], ['2-bed flat, Agungi', '₦4.5m / yr', 'New build · gated estate'], ['3-bed terrace, Chevron', '₦6.5m / yr', 'BQ · fitted kitchen']]
                         : [['2-bed apartment, Ikate', '₦78m', 'C of O · completed 2025'], ['3-bed terrace, Orchid', '₦120m', 'Governor\'s consent'], ['4-bed semi-detached, Ikota', '₦165m', 'C of O · BQ']];
        return ['Great. Here are 3 listings that match:', { title: 'Matches · ' + r.budget, items: items }, 'Would you like to see any of them in person? Inspection is free.'];
      },
      log: [['Lead scored: {score}', 'Based on budget and timeline'], ['Matched 3 listings', 'From the listings sheet']], status: ['Qualified · {score}', 'ok'],
      replies: [{ label: 'Yes, the first one', set: { listing: 'Listing 1' }, next: 'slot' }, { label: 'Yes, the second one', set: { listing: 'Listing 2' }, next: 'slot' }, { label: 'Send me more photos first', next: 'photos' }] },
    photos: { bot: ['Sent! 📸 You now have the photo album and a 60-second video walkthrough of each one. Which would you like to inspect?'], log: [['Sent photo albums and video tours', '3 listings']],
      replies: [{ label: 'The first one', set: { listing: 'Listing 1' }, next: 'slot' }, { label: 'The second one', set: { listing: 'Listing 2' }, next: 'slot' }] },
    slot: { bot: ['Here are Femi\'s free inspection times this week:'],
      replies: [{ label: 'Sat 10:00am', set: { slot: 'Sat, 10:00am' }, next: 'name' }, { label: 'Sat 1:00pm', set: { slot: 'Sat, 1:00pm' }, next: 'name' }, { label: 'Mon 4:00pm', set: { slot: 'Mon, 4:00pm' }, next: 'name' }] },
    name: { bot: ['Lovely. What name should I book it under?'], input: { key: 'name', placeholder: 'Your name', next: 'booked' } },
    booked: { bot: function (r) { return [{ title: 'Inspection booked ✓', items: [['Name', r.name], ['Property', r.listing + ' · ' + r.area], ['When', r.slot], ['Agent', 'Femi · 0803 *** 2290']] },
        'You\'ll get the exact location pin and Femi\'s number the evening before, and a reminder 2 hours before. See you then! 🙌']; },
      log: [['Inspection added to Femi\'s calendar', '{slot}'], ['Femi alerted on WhatsApp', 'With budget, timeline and chosen listing'], ['Reminders scheduled', 'Evening before + 2 hours before']], status: ['Inspection booked', 'ok'],
      replies: [{ label: 'Thank you!', next: 'bye' }, { label: 'Can I reschedule later?', next: 'resch' }] },
    resch: { bot: ['Of course. Just message "reschedule" here any time and I\'ll show you new times.'], replies: [{ label: 'Thank you!', next: 'bye' }] },
    bye: { bot: ['You\'re welcome! 🏡'], replies: [{ label: 'Start again', next: 'hi' }] }
  }
};
