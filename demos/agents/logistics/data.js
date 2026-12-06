var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'Freight and logistics',
  title: 'Shipment tracking and quote assistant',
  lede: 'Answers "where is my cargo?" from the tracking system in seconds and gives instant shipping estimates, so the operations team can focus on moving goods.',
  business: { name: 'Harbour Freight', place: 'Apapa, Lagos', initials: 'HF', color: '#0E7490', staff: 'Kunle (operations)' },
  record: {
    title: 'Customer request', where: 'Tracking is read from the shipments sheet; new quote requests are saved for the sales team.',
    fields: [{ key: 'type', label: 'Request' }, { key: 'ref', label: 'Shipment no.' }, { key: 'status', label: 'Status' }, { key: 'from', label: 'Ship from' },
      { key: 'weight', label: 'Weight' }, { key: 'goods', label: 'Goods' }, { key: 'estimate', label: 'Estimate' }, { key: 'stage', label: 'Next step' }]
  },
  how: 'The assistant looks up the shipment number in the tracking sheet (or the forwarder\'s system through its API) and replies with the latest stage. Quotes use the company\'s own rate card in plain code. Anything unusual goes to a person.',
  stack: ['WhatsApp Business API', 'n8n', 'Tracking sheet / API', 'Rate card', 'AI model'],
  tips: ['Try another number, e.g. <code>HF-20977</code>', 'Ask for a quote with a weight, e.g. <code>35</code> kg', 'Type <code>agent</code> to reach operations'],
  opening: 'Good afternoon, where is my shipment? HF-20931',
  start: 'track',
  intents: [{ match: 'hf ?\\d+', next: 'track2' }, { match: 'quote|price|how much|ship', next: 'qfrom' }],
  steps: {
    track: { set: { type: 'Tracking', ref: 'HF-20931', status: 'Customs clearance' },
      bot: ['Good afternoon! Here is the latest on **HF-20931** (3 cartons, phone accessories):',
        { title: 'HF-20931 · Guangzhou → Lagos (air)', items: [['Picked up, Guangzhou', '28 Nov ✓'], ['Departed China', '30 Nov ✓'], ['Arrived Lagos airport', '4 Dec ✓'], ['Customs clearance', 'In progress'], ['Delivery to you', 'Est. 9 Dec']] },
        'Clearance usually takes 2 to 3 working days. I\'ll message you here the moment it\'s cleared.'],
      log: [['Looked up HF-20931', 'Found in the shipments tracker'], ['Subscribed customer to updates', 'Auto-message when status changes']], status: ['Answered in seconds', 'ok'],
      replies: [{ label: 'Can I change the delivery address?', next: 'addr' }, { label: 'I want a quote for a new shipment', next: 'qfrom' }, { label: 'Thanks!', next: 'bye' }] },
    track2: { set: { type: 'Tracking', ref: 'HF-20977', status: 'Out for delivery' },
      bot: ['**HF-20977** is out for delivery today with our rider. Expected between 2pm and 5pm. 🚚'], log: [['Looked up HF-20977', 'Out for delivery']],
      replies: [{ label: 'I want a quote for a new shipment', next: 'qfrom' }, { label: 'Thanks!', next: 'bye' }] },
    addr: { bot: ['Yes, that\'s possible before dispatch. Please send the new address and a phone number for the rider.'], input: { key: 'stage', placeholder: 'New address', next: 'addr2', clean: function (v) { return 'Change address: ' + v; } } },
    addr2: { bot: ['Done ✅ Kunle in operations has the new address and will confirm before dispatch.'], log: [['Address change sent to operations', 'Needs a person to approve', true]],
      replies: [{ label: 'I want a quote for a new shipment', next: 'qfrom' }, { label: 'Thanks!', next: 'bye' }] },
    qfrom: { set: { type: 'New quote' }, bot: ['Sure! Where are you shipping from?'],
      replies: [{ label: 'China', set: { from: 'China (air)' }, next: 'qkg' }, { label: 'UK', set: { from: 'UK (air)' }, next: 'qkg' }, { label: 'USA', set: { from: 'USA (air)' }, next: 'qkg' }] },
    qkg: { bot: ['About how many kilograms? A rough number is fine.'],
      input: { key: 'weight', placeholder: 'e.g. 35', next: 'qgoods', check: function (v) { return /\d/.test(v); }, error: 'Please send the weight as a number, e.g. **35**.', clean: function (v) { return parseFloat(v.replace(/[^\d.]/g, '')) + ' kg'; } } },
    qgoods: { bot: ['And what kind of goods?'],
      replies: [{ label: 'Clothes and shoes', set: { goods: 'Clothes and shoes' }, next: 'quote' }, { label: 'Phones and electronics', set: { goods: 'Electronics' }, next: 'quote' }, { label: 'Hair and cosmetics', set: { goods: 'Hair and cosmetics' }, next: 'quote' }] },
    quote: {
      before: function (r, set) { var kg = parseFloat(r.weight); var rate = { 'China (air)': 9800, 'UK (air)': 11500, 'USA (air)': 12500 }[r.from]; if (r.goods === 'Electronics') rate += 1500; r._rate = rate; set('estimate', N(kg * rate)); set('stage', 'Quote sent'); },
      bot: function (r) { return [{ title: 'Estimate · ' + r.from + ' → Lagos', items: [['Weight', r.weight], ['Goods', r.goods], ['Rate', N(r._rate) + ' per kg'], ['Customs clearance', 'Included'], ['Delivery in Lagos', 'Included']], total: ['Estimated total', r.estimate] },
        'Final price is confirmed when we weigh at our warehouse. Shall I send you the warehouse address to drop off?']; },
      log: [['Calculated estimate from the rate card', '{weight} × ' + '{goods}'], ['Quote saved for sales follow-up', 'Reminder in 2 days if no reply']], status: ['Quote sent', 'ok'],
      replies: [{ label: 'Yes, send the address', next: 'wh' }, { label: 'Talk to a person', next: '_human' }] },
    wh: { bot: function (r) { return ['Here you go: our ' + r.from.split(' ')[0] + ' partner warehouse address, opening hours and your customer code **HF-C-4471** have been sent. Write the code on every carton. 📦']; },
      log: [['Sent warehouse address and customer code', 'Customer code HF-C-4471 created']], set: { stage: 'Dropping off goods' }, replies: [{ label: 'Thanks!', next: 'bye' }] },
    bye: { bot: ['Anytime! 🙌'], replies: [{ label: 'Start again', next: 'track' }] }
  }
};
