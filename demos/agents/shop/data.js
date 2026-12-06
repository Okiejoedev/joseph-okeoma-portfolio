var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'Retail shop',
  title: 'Shop sales assistant',
  lede: 'Answers price and stock questions in English or Pidgin, takes the order, sends a payment link and updates stock, any time of day.',
  business: { name: "Adanna's Store", place: 'Yaba, Lagos', initials: 'AS', color: '#B54708', staff: 'Adanna' },
  record: {
    title: 'New order', where: 'Saved as a row in the shop\'s Google Sheet and the stock count is reduced.',
    fields: [{ key: 'phone', label: 'WhatsApp number' }, { key: 'name', label: 'Customer' }, { key: 'items', label: 'Items' }, { key: 'delivery', label: 'Delivery' },
      { key: 'address', label: 'Address' }, { key: 'total', label: 'Total' }, { key: 'payment', label: 'Payment' }, { key: 'orderNo', label: 'Order no.' }]
  },
  how: 'Messages arrive through the WhatsApp Business API. An n8n workflow reads prices and stock from the shop\'s sheet, an AI model understands the message (Pidgin included), and payments go through a Paystack link. The maths is plain code, never the AI.',
  stack: ['WhatsApp Business API', 'n8n', 'AI model', 'Google Sheets', 'Paystack'],
  tips: ['Type in Pidgin, e.g. <code>abeg how much be milo</code>', 'Type <code>agent</code> at any point to hand over to a person', 'Watch the order and the actions fill in on the right'],
  opening: 'Good evening, abeg how much be Peak milk and Indomie? 🙏',
  start: 'prices',
  intents: [{ match: 'milo|bournvita|sugar|rice|oil', next: 'other' }, { match: 'open|close|time', next: 'hours' }],
  steps: {
    prices: {
      set: { phone: '+234 803 *** 4417' },
      bot: ['Evening o! Na Adanna\'s Store AI assistant be this. See today\'s price:',
        { title: 'Price list · in stock now', items: [['Peak Milk Tin 160g', N(1150), 'Pack · carton of 48 is ' + N(53000)], ['Indomie Chicken 70g', N(380), 'Pack · carton of 40 is ' + N(14600)]] },
        'You wan buy pack or carton? Tell me how many.'],
      log: [['Checked live prices and stock', 'Read from the shop\'s inventory sheet']],
      status: ['Customer asking prices'],
      replies: [
        { label: '1 carton Indomie + 6 Peak', set: { items: '1 ctn Indomie, 6 Peak Milk' }, next: 'deliv', say: 'Make I take 1 carton Indomie and 6 Peak milk' },
        { label: '2 cartons of Indomie', set: { items: '2 ctn Indomie' }, next: 'deliv' },
        { label: 'Just checking for now', next: 'later' }]
    },
    other: { bot: ['We get am! Milo Refill 400g na ' + N(3600) + ', Dangote Sugar 500g na ' + N(900) + ', Kings Oil 1L na ' + N(3400) + '. Wetin you wan buy?'],
      replies: [{ label: '1 carton Indomie + 6 Peak', set: { items: '1 ctn Indomie, 6 Peak Milk' }, next: 'deliv' }, { label: '2 cartons of Indomie', set: { items: '2 ctn Indomie' }, next: 'deliv' }] },
    hours: { bot: ['We open 8am to 8pm, Monday to Saturday. But I dey here 24/7 to take your order. 😊'], replies: [{ label: '1 carton Indomie + 6 Peak', set: { items: '1 ctn Indomie, 6 Peak Milk' }, next: 'deliv' }] },
    later: { bot: ['No wahala at all. When you ready, just send "order" and I go arrange am sharp sharp. 👍'], log: [['Saved as a warm lead', 'Follow-up reminder set for tomorrow, 10am']], status: ['Lead saved'], replies: [{ label: 'Okay, let me order now', next: 'prices' }] },
    deliv: {
      before: function (r) { r._sub = r.items.indexOf('2 ctn') === 0 ? 29200 : 14600 + 6 * 1150; },
      bot: function (r) { return [{ title: 'Your order', items: r.items.indexOf('2 ctn') === 0 ? [['Indomie Chicken 70g × 2 ctn', N(29200)]] : [['Indomie Chicken 70g × 1 ctn', N(14600)], ['Peak Milk Tin 160g × 6', N(6900)]], total: ['Subtotal', N(r._sub)] },
        'You go pick up for our shop for Yaba, or make we deliver?']; },
      replies: [{ label: 'Deliver to Surulere', set: { delivery: 'Surulere · ' + N(1500) }, next: 'name' }, { label: 'I will pick up today', set: { delivery: 'Pick-up in Yaba' }, next: 'name' }]
    },
    name: { bot: ['Correct! Wetin be your name?'], input: { key: 'name', placeholder: 'Type your name, e.g. Tobi', next: 'addr' } },
    addr: {
      bot: function (r) { return r.delivery.indexOf('Pick') === 0 ? ['Thank you ' + r.name + '. 👍'] : ['Thank you ' + r.name + '. Which address for Surulere?']; },
      before: function (r, set) { if (r.delivery.indexOf('Pick') === 0) set('address', 'Not needed'); },
      next: 'confirm',
      auto: function (r) { return r.delivery.indexOf('Pick') === 0; },
      input: { key: 'address', placeholder: 'e.g. 12 Adeniran Ogunsanya St', next: 'confirm' }
    },
    confirm: {
      before: function (r, set) { var fee = r.delivery.indexOf('Pick') === 0 ? 0 : 1500; set('total', N(r._sub + fee)); set('orderNo', 'AS-' + (1040 + Math.floor(Math.random() * 50))); set('payment', 'Link sent, waiting'); },
      bot: function (r) { return [{ title: 'Order ' + r.orderNo + ' · ' + r.name, items: [['Items', r.items], ['Delivery', r.delivery]], total: ['Total', r.total], button: 'Pay ' + r.total + ' with Paystack' },
        'I don hold the goods for you for 2 hours. Pay with the link (card, transfer or USSD) and I go confirm am immediately.']; },
      log: [['Order saved to the shop sheet', '{orderNo} · {items}'], ['Stock reserved for 2 hours', 'Inventory sheet updated'], ['Paystack payment link created', '{total}']],
      status: ['Awaiting payment', 'warn'],
      replies: [{ label: 'I don pay ✅', next: 'paid' }, { label: 'Can I pay on delivery?', next: 'pod' }]
    },
    pod: { bot: ['For first orders we collect payment before dispatch, so the rider no go waste your time. After your first order, pay on delivery dey available. 🙏'], replies: [{ label: 'Okay, I don pay ✅', next: 'paid' }] },
    paid: {
      set: { payment: 'Paid ✓ (Paystack)' },
      bot: function (r) { return ['Payment received! ✅ ' + r.total + ', thank you ' + r.name + '.', r.delivery.indexOf('Pick') === 0 ? 'Your goods dey ready for pick-up. Show this order number at the counter: **' + r.orderNo + '**' : 'Rider go reach ' + r.address + ' between 4pm and 6pm. I go send you his number once he move.',
        'I don send your receipt. Anytime you need anything, just message here. 🛍️']; },
      log: [['Payment confirmed', 'Paystack webhook matched the order'], ['Stock deducted for good', 'Inventory sheet updated'], ['Receipt sent on WhatsApp', 'PDF receipt with order {orderNo}'], ['Dispatch alert sent to staff', 'Adanna got the order on her phone']],
      status: ['Paid · ready to dispatch', 'ok'],
      replies: [{ label: 'Thank you!', next: 'bye' }]
    },
    bye: { bot: ['You too! Enjoy your evening. 🙌'], replies: [{ label: 'Start again', next: 'prices' }] }
  }
};
