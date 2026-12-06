var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
var MENU = { 'Jollof rice & chicken': 4500, 'Ofada rice & ayamase': 5000, 'Amala, ewedu & gbegiri': 3800, 'Pounded yam & egusi': 5200, 'Small chops (10 pcs)': 3000, 'Zobo 50cl': 800 };
window.AGENT = {
  industry: 'Restaurant',
  title: 'Restaurant ordering assistant',
  lede: 'Shares the menu, takes orders, works out delivery fees by area, sends a payment link and pushes the order straight to the kitchen, even during the lunch rush.',
  business: { name: 'Buka Express', place: 'Ikeja, Lagos', initials: 'BE', color: '#C2410C', staff: 'the kitchen manager' },
  record: {
    title: 'Kitchen ticket', where: 'Printed in the kitchen and saved to the day\'s sales sheet.',
    fields: [{ key: 'name', label: 'Customer' }, { key: 'order', label: 'Order' }, { key: 'area', label: 'Area' }, { key: 'fee', label: 'Delivery fee' },
      { key: 'total', label: 'Total' }, { key: 'pay', label: 'Payment' }, { key: 'ready', label: 'Ready in' }, { key: 'ticket', label: 'Ticket' }]
  },
  how: 'The menu and prices live in a sheet the manager edits. The assistant takes the order, n8n adds it up and creates a Paystack link, and once paid the ticket goes to the kitchen printer and the rider app.',
  stack: ['WhatsApp + Instagram DMs', 'n8n', 'AI model', 'Menu sheet', 'Paystack', 'Kitchen printer'],
  tips: ['Ask <code>do you have zobo?</code>', 'Type <code>agent</code> to reach the manager', 'Menu prices are sample prices'],
  opening: 'Hello, are you open? What\'s on the menu today?',
  start: 'menu',
  intents: [{ match: 'zobo|drink', next: 'zobo' }],
  steps: {
    menu: { bot: ['Yes, we\'re open till 9pm! 😋 Here\'s today\'s menu:', { title: 'Today at Buka Express', items: Object.keys(MENU).map(function (k) { return [k, N(MENU[k])]; }) }, 'What would you like?'],
      log: [['Sent today\'s menu', 'From the menu sheet, sold-out items hidden']], status: ['Browsing menu'],
      replies: [{ label: '2 jollof + 1 small chops', set: { order: '2 × Jollof & chicken, 1 × Small chops' }, next: 'area', say: '2 jollof rice and chicken, plus small chops' },
        { label: '1 ofada + 2 zobo', set: { order: '1 × Ofada & ayamase, 2 × Zobo' }, next: 'area' }, { label: '1 amala combo', set: { order: '1 × Amala, ewedu & gbegiri' }, next: 'area' }] },
    zobo: { bot: ['We do! Zobo 50cl is ' + N(800) + ', chilled. Add it to an order?'], replies: [{ label: '1 ofada + 2 zobo', set: { order: '1 × Ofada & ayamase, 2 × Zobo' }, next: 'area' }] },
    area: { bot: ['Nice choice! Delivery or pick-up? If delivery, which area?'],
      replies: [{ label: 'Deliver to Ikeja GRA', set: { area: 'Ikeja GRA', fee: N(1000) }, next: 'name' }, { label: 'Deliver to Maryland', set: { area: 'Maryland', fee: N(1800) }, next: 'name' }, { label: 'I\'ll pick up', set: { area: 'Pick-up', fee: N(0) }, next: 'name' }] },
    name: { bot: ['And your name, please?'], input: { key: 'name', placeholder: 'Your name', next: 'sum' } },
    sum: {
      before: function (r, set) {
        var o = r.order, sub = 0;
        if (o.indexOf('2 × Jollof') > -1) sub = 2 * 4500 + 3000; else if (o.indexOf('Ofada') > -1) sub = 5000 + 1600; else sub = 3800;
        var fee = parseInt(r.fee.replace(/\D/g, ''), 10) || 0; r._sub = sub;
        set('total', N(sub + fee + 200)); set('pay', 'Link sent'); set('ticket', '#' + (310 + Math.floor(Math.random() * 60)));
      },
      bot: function (r) { return [{ title: 'Order for ' + r.name, items: [['Food', r.order], ['Packs and nylon', N(200)], ['Delivery · ' + r.area, r.fee]], total: ['Total', r.total], button: 'Pay ' + r.total },
        'Pay with the link and your order goes straight to the kitchen. 👩🏽‍🍳']; },
      log: [['Order added up', 'Food + packs + delivery fee for {area}'], ['Payment link created', '{total}']], status: ['Awaiting payment', 'warn'],
      replies: [{ label: 'Paid ✅', next: 'paid' }] },
    paid: { set: { pay: 'Paid ✓', ready: '25 minutes' },
      bot: function (r) { return ['Payment received, thank you ' + r.name + '! 🙌', 'Ticket **' + r.ticket + '** is in the kitchen. Food ready in about 25 minutes' + (r.area === 'Pick-up' ? '. We\'ll message you when it\'s packed.' : ', rider should reach you in about 45 minutes. I\'ll send his number when he leaves.')]; },
      log: [['Ticket printed in the kitchen', '{ticket} · {order}'], ['Rider booked', 'Pickup at 25 minutes'], ['Sale added to today\'s sheet', 'For the 9pm summary to the owner']], status: ['In the kitchen', 'ok'],
      replies: [{ label: 'Thank you!', next: 'bye' }] },
    bye: { bot: ['Enjoy your meal! 😋'], replies: [{ label: 'Start again', next: 'menu' }] }
  }
};
