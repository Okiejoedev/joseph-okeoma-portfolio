var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'Travel agency',
  title: 'Travel agency assistant',
  lede: 'Gives travellers fare options in minutes, answers visa questions, collects passenger details and holds the booking for a consultant to close.',
  business: { name: 'Skyway Travels', place: 'Ikeja, Lagos', initials: 'ST', color: '#1D4ED8', staff: 'Tolu (senior consultant)' },
  record: {
    title: 'New travel lead', where: 'Saved to the agency CRM sheet with a 24-hour follow-up task for a consultant.',
    fields: [{ key: 'name', label: 'Traveller' }, { key: 'route', label: 'Route' }, { key: 'dates', label: 'Dates' }, { key: 'pax', label: 'Passengers' },
      { key: 'option', label: 'Chosen fare' }, { key: 'visa', label: 'Visa help' }, { key: 'email', label: 'Email' }, { key: 'stage', label: 'Stage' }]
  },
  how: 'The assistant runs on the agency\'s WhatsApp line. n8n pulls fares from the agency\'s booking tool, the AI model handles questions in plain language, and every lead lands in a sheet with a follow-up date so no enquiry is forgotten.',
  stack: ['WhatsApp Business API', 'n8n', 'AI model', 'Fares from booking tool', 'Google Sheets CRM'],
  tips: ['Ask about a visa, e.g. <code>do I need visa for Dubai?</code>', 'Type <code>agent</code> to hand over to a consultant', 'Fares here are sample numbers'],
  opening: 'Hi, I want to travel to Dubai next month. How much is the ticket?',
  start: 'hello',
  intents: [{ match: 'visa', next: 'visaq' }, { match: 'price|cost|how much', next: 'hello' }],
  steps: {
    hello: { set: { route: 'Lagos → Dubai', stage: 'Enquiry' },
      bot: ['Hello and welcome to Skyway Travels! ✈️ I can get you Lagos to Dubai fares right now.', 'What dates are you thinking of?'],
      log: [['New enquiry from WhatsApp', 'Lead created in the CRM sheet']], status: ['New enquiry'],
      replies: [{ label: 'Leave 14 Jan, return 21 Jan', set: { dates: '14 Jan → 21 Jan' }, next: 'pax' }, { label: 'My dates are flexible', set: { dates: 'Flexible, mid-Jan' }, next: 'pax' }] },
    pax: { bot: ['Got it. Who is travelling?'],
      replies: [{ label: 'Just me', set: { pax: '1 adult' }, next: 'fares' }, { label: '2 adults', set: { pax: '2 adults' }, next: 'fares' }, { label: '2 adults, 1 child', set: { pax: '2 adults, 1 child (6)' }, next: 'fares' }] },
    fares: {
      before: function (r) { r._m = r.pax.indexOf('1 child') > -1 ? 2.75 : (r.pax.indexOf('2 adults') === 0 ? 2 : 1); },
      bot: function (r) { return ['Here are the best options I found for ' + r.dates + ' (economy, ' + r.pax + '):',
        { title: 'Lagos → Dubai · return', items: [['Option A · direct', N(1480000 * r._m), '6h 40m · 2 × 23kg bags'], ['Option B · 1 stop', N(1150000 * r._m), '11h 10m · 2 × 23kg bags'], ['Option C · budget, 1 stop', N(965000 * r._m), '15h 35m · 1 × 23kg bag']] },
        'Fares change quickly, so I can hold one for you for 24 hours at no cost. Which one works?']; },
      log: [['Pulled fares for the dates', '3 options sent to the customer']], status: ['Comparing fares'],
      replies: [{ label: 'Option A · direct', set: { option: 'A · direct' }, next: 'visaq' }, { label: 'Option B · 1 stop', set: { option: 'B · 1 stop' }, next: 'visaq' }, { label: 'Option C · budget', set: { option: 'C · budget' }, next: 'visaq' }] },
    visaq: { bot: ['Quick one: do you already have a UAE visa? Nigerian passport holders need one before boarding, and our visa desk can process it for you.'],
      replies: [{ label: 'No, please help with the visa', set: { visa: 'Yes, process UAE visa' }, next: 'name' }, { label: 'I already have a visa', set: { visa: 'Not needed' }, next: 'name' }] },
    name: { bot: ['Perfect. What name is on the passport of the main traveller?'], input: { key: 'name', placeholder: 'Full name as on passport', next: 'email' } },
    email: { bot: function (r) { return ['Thanks, ' + r.name.split(' ')[0] + '. What email should we send the itinerary and visa checklist to?']; },
      input: { key: 'email', placeholder: 'you@example.com', next: 'hold', check: function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }, error: 'That email doesn\'t look right. Please type it again, e.g. **name@gmail.com**.' } },
    hold: { set: { stage: 'On hold · consultant to call' },
      bot: function (r) { return [{ title: 'Booking on hold · 24 hours', items: [['Route', r.route], ['Dates', r.dates], ['Passengers', r.pax], ['Fare', 'Option ' + r.option], ['Visa', r.visa]] },
        'Done! I\'ve held your seats and sent the itinerary to ' + r.email + '.' + (r.visa.indexOf('Yes') === 0 ? ' The visa checklist is in the same email.' : ''),
        'Tolu, our senior consultant, will call you within the hour to confirm and take payment. Anything else?']; },
      log: [['Fare held for 24 hours', 'Hold expires tomorrow, same time'], ['Itinerary emailed', 'Sent to {email}'], ['Consultant assigned', 'Tolu got a WhatsApp alert with the full brief'], ['Follow-up task created', 'If unpaid in 20 hours, the assistant sends a reminder']],
      status: ['Hot lead · on hold', 'ok'],
      replies: [{ label: 'No, that\'s all. Thanks!', next: 'bye' }, { label: 'Can I pay in two parts?', next: 'instal' }] },
    instal: { bot: ['Yes. For trips more than 3 weeks away you can pay 50% now and the rest 14 days before travel. Tolu will set it up on the call. 👍'], log: [['Noted: wants to pay in 2 parts', 'Added to the consultant brief']], replies: [{ label: 'Great, thanks!', next: 'bye' }] },
    bye: { bot: ['You\'re welcome! Have a lovely day. 🌴'], replies: [{ label: 'Start again', next: 'hello' }] }
  }
};
