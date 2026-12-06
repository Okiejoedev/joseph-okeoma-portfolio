/* Automation lab: each workflow is a row of steps you can run, ending in the real output it produces. */
(function () {
  var FAST = new URLSearchParams(location.search).has('fast') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var C = { trig: '#7C3AED', sheet: '#16A34A', code: '#0E7490', ai: '#0D1B4B', wa: '#15803D', mail: '#B42318', pay: '#0068A0', doc: '#B54708', cal: '#1D4ED8', gate: '#8A5A00' };

  var WF = [
    {
      id: 'daily-summary', cat: 'Sales · for shop owners', title: 'The 9pm sales summary on your WhatsApp',
      lede: 'Every night the owner gets one message with the day\'s sales, how money came in, what is running out and who owes. No calling the shop, no waiting for someone to type it up.',
      replaces: 'Calling the shop at night, or waiting for a staff member to add up the notebook.',
      runs: 'Every day at 9pm, Lagos time', tools: 'n8n, Google Sheets or the POS, an AI model, WhatsApp Business API',
      nodes: [['trig', 'Schedule', '9:00pm every day', 'Started 21:00 WAT'], ['sheet', 'Sales sheet / POS', 'Reads every sale recorded today', '73 sales read'], ['code', 'Add up', 'Totals by product, payment type and branch in Naira', '₦842,500 total'], ['ai', 'AI writes it up', 'Turns the numbers into a short, plain message', 'Summary drafted'], ['wa', 'WhatsApp', 'Sends it to the owner (and manager)', 'Delivered 21:00']],
      out: function () {
        return '<h3>What the owner receives</h3><div class="wa"><div class="bub"><div class="from">Shop Bot · Adanna\'s Store</div>' +
          '📊 <b>Today, Sat 6 Dec</b>\nSales: <b>₦842,500</b> (▲ 15% vs last Saturday)\n73 sales · busiest hour 4 to 5pm\n\n' +
          '💳 Transfer ₦430,200 · Cash ₦290,100 · POS ₦122,200\n\n🔝 Top: Indomie (22 ctn), Peak Milk (14 ctn), Milo (36 packs)\n\n' +
          '⚠️ Hypo bleach runs out in about 2 days. Order 10 cartons (≈ ₦132,000).\n💰 2 customers owe ₦207,500. Mama Ifeoma Stores: ₦145,000 (12 days).\n\nReply <b>DETAILS</b> for the full report.</div></div>';
      }
    },
    {
      id: 'invoice-reader', cat: 'Finance · for distributors and buyers', title: 'Supplier invoices and waybills straight into your sheet',
      lede: 'Staff take a photo of an invoice or waybill and send it on WhatsApp. The AI reads every line into the books, checks the maths and flags anything that does not add up.',
      replaces: 'Typing paper invoices into Excel and catching wrong totals by eye.',
      runs: 'Whenever a photo or PDF is sent to the inbox', tools: 'WhatsApp or email, n8n, an AI model that reads documents, Google Sheets',
      nodes: [['wa', 'Photo comes in', 'A staff member snaps the invoice and sends it', 'INV-3381.jpg'], ['ai', 'AI reads it', 'Supplier, date, every line, quantities and prices', '4 lines found'], ['code', 'Check the maths', 'Qty × price, totals and VAT, in plain code', '1 line flagged'], ['sheet', 'Purchases sheet', 'Adds the clean lines to the books', '3 rows added'], ['wa', 'Flag to a person', 'Anything wrong goes to the accountant', 'Sent to Ese']],
      out: function () {
        return '<h3>From paper to rows, with a check</h3><div class="two"><div class="paper"><div class="hd"><span>OBI &amp; SONS DISTRIBUTION</span><span>INV-3381</span></div>' +
          '<div class="l"><span>Date: 04/12/2026</span><span>To: Adanna\'s Store</span></div><br>' +
          '<div class="l"><span>Indomie Chicken 70g ×10 ctn</span><span>142,000</span></div><div class="l"><span>Peak Milk 160g ×6 ctn</span><span>304,800</span></div>' +
          '<div class="l"><span>Kings Oil 1L ×4 ctn</span><span>156,000</span></div><div class="l"><span>Dangote Sugar ×5 ctn</span><span>119,000</span></div><br>' +
          '<div class="l"><b>TOTAL</b><b>721,800</b></div></div>' +
          '<div class="scroll-x"><table class="tbl"><thead><tr><th>Item</th><th class="n">Qty</th><th class="n">Unit</th><th class="n">Line</th></tr></thead><tbody>' +
          '<tr><td>Indomie Chicken 70g</td><td class="n">10</td><td class="n">₦14,200</td><td class="n">₦142,000</td></tr>' +
          '<tr><td>Peak Milk 160g</td><td class="n">6</td><td class="n">₦50,800</td><td class="n">₦304,800</td></tr>' +
          '<tr class="flag"><td>Kings Oil 1L <span class="pill-warn">check</span></td><td class="n">4</td><td class="n">₦36,000</td><td class="n">₦156,000</td></tr>' +
          '<tr><td>Dangote Sugar 500g</td><td class="n">5</td><td class="n">₦23,800</td><td class="n">₦119,000</td></tr></tbody></table>' +
          '<p class="note" style="margin-top:8px">⚠️ Kings Oil: 4 × ₦36,000 is ₦144,000, not ₦156,000. Sent to the accountant before it is paid.</p></div></div>';
      }
    },
    {
      id: 'lead-follow-up', cat: 'Sales · for any business that gets enquiries', title: 'Follow up every lead, automatically',
      lede: 'Most enquiries go cold because nobody follows up. This sends a short, personal message at the right times and stops the moment the person replies, then hands them to sales.',
      replaces: 'Remembering who asked about what, and chasing them one by one.',
      runs: 'When a new enquiry arrives from the website, Instagram or WhatsApp', tools: 'n8n, Google Sheets CRM, an AI model, WhatsApp and Gmail',
      nodes: [['trig', 'New enquiry', 'From the website form, Instagram DM or WhatsApp', 'Ngozi · 2-bed flat'], ['sheet', 'CRM sheet', 'Saves the lead with source and interest', 'Lead #418'], ['ai', 'Personal message', 'Writes a follow-up that mentions what they asked about', 'Draft ready'], ['gate', 'Wait and check', 'Day 1, then day 4. Stops when they reply', 'Reply on day 4'], ['wa', 'Hand to sales', 'Sales gets the lead with the full history', 'Femi notified']],
      out: function () {
        return '<h3>What happened with one lead</h3><ol class="timeline-out">' +
          '<li><b>Day 0 · 7:42pm</b>Ngozi asked about the 2-bed flat in Lekki through the website. Saved as lead #418.</li>' +
          '<li><b>Day 1 · 10:00am</b>"Hi Ngozi, thanks for asking about the 2-bed in Ikate. It\'s still available. Would Saturday work for a quick viewing?"</li>' +
          '<li><b>Day 4 · 10:00am</b>"Hi Ngozi, just checking in. We have two similar units nearby if the first one doesn\'t suit. Happy to send photos."</li>' +
          '<li class="stop"><b>Day 4 · 11:18am · stopped</b>Ngozi replied "Yes please, send photos". Follow-ups stopped and Femi was alerted to take over. <span class="pill-ok">Lead saved</span></li></ol>';
      }
    },
    {
      id: 'review-replies', cat: 'Reputation · for restaurants, hotels, clinics', title: 'Reply to every Google review, in your voice',
      lede: 'New reviews get a thoughtful reply drafted in the business\'s tone. The owner approves it on WhatsApp with one tap, so nothing is posted without a person seeing it.',
      replaces: 'Ignoring reviews, or writing replies late at night.',
      runs: 'Every hour, checking for new reviews', tools: 'Google Business Profile, n8n, an AI model, WhatsApp',
      nodes: [['trig', 'New review', 'Checks Google Business Profile every hour', '1 new review'], ['ai', 'Draft a reply', 'Polite, specific, in the brand\'s voice', 'Reply drafted'], ['wa', 'Owner approves', 'Sent to the owner with Approve / Edit buttons', 'Approved'], ['code', 'Post the reply', 'Published under the business name', 'Posted 14:06']],
      out: function () {
        return '<h3>Review in, reply out, owner in control</h3><div class="two"><div class="review"><div class="who">Kemi A. <span class="stars" aria-label="3 out of 5 stars">★★★☆☆</span></div>' +
          '<p style="margin-top:6px">Food was really good, especially the ofada, but we waited almost 50 minutes for our order on Sunday.</p></div>' +
          '<div class="wa"><div class="bub"><div class="from">Review Bot · Buka Express</div>New 3★ review from Kemi A. Suggested reply:\n\n"Thank you Kemi, we\'re so glad you enjoyed the ofada! You\'re right that Sunday was slower than it should be, and we\'ve added an extra cook for weekend lunch. Next time, mention this review and your zobo is on us."' +
          '<div class="btns"><span>Approve</span><span>Edit</span><span>Skip</span></div></div><div class="bub me">Approve</div></div></div>';
      }
    },
    {
      id: 'reorder', cat: 'Stock · for shops and distributors', title: 'Know what to reorder before it runs out',
      lede: 'Each morning it compares stock with how fast each item sells, works out how many days are left and drafts a purchase order. The owner approves and it goes to the supplier.',
      replaces: 'Finding out a fast-moving item is finished when a customer asks for it.',
      runs: 'Every morning at 7am', tools: 'Stock sheet or POS, n8n, plain code, PDF, WhatsApp and email',
      nodes: [['trig', 'Schedule', '7:00am every day', 'Started 07:00'], ['sheet', 'Stock + sales', 'Current stock and the last 14 days of sales', '15 products'], ['code', 'Days left', 'Stock ÷ average daily sales; suggest cartons', '3 to reorder'], ['doc', 'Draft the order', 'Purchase order PDF with costs', 'PO-0098.pdf'], ['wa', 'Approve and send', 'Owner taps Approve; supplier gets it', 'Sent to supplier']],
      out: function () {
        return '<h3>This morning\'s purchase order draft</h3><div class="scroll-x"><table class="tbl"><thead><tr><th>Product</th><th class="n">In stock</th><th class="n">Sold / day</th><th class="n">Days left</th><th class="n">Order</th><th class="n">Cost</th></tr></thead><tbody>' +
          '<tr class="flag"><td>Hypo Bleach 1L</td><td class="n">38 packs</td><td class="n">9.5</td><td class="n">4</td><td class="n">10 ctn</td><td class="n">₦132,000</td></tr>' +
          '<tr><td>Power Pasta 500g</td><td class="n">96 packs</td><td class="n">18</td><td class="n">5</td><td class="n">12 ctn</td><td class="n">₦228,000</td></tr>' +
          '<tr><td>Mama Gold Rice 5kg</td><td class="n">31 bags</td><td class="n">4.2</td><td class="n">7</td><td class="n">8 ctn</td><td class="n">₦284,800</td></tr>' +
          '<tr><td colspan="5"><b>Total for PO-0098 · Obi &amp; Sons Distribution</b></td><td class="n"><b>₦644,800</b></td></tr></tbody></table></div>' +
          '<div class="wa" style="margin-top:12px"><div class="bub"><div class="from">Stock Bot</div>3 items will run out this week. PO-0098 is ready (₦644,800).<div class="btns"><span>Approve and send</span><span>Edit</span></div></div></div>';
      }
    },
    {
      id: 'debt-reminders', cat: 'Cash flow · for wholesalers and B2B', title: 'Polite reminders for customers who owe',
      lede: 'Every Monday, customers with an unpaid balance get a friendly reminder with their statement and a payment link. The tone gets firmer only after 30 days, and the owner sees a summary.',
      replaces: 'Awkward phone calls and money that quietly never comes back.',
      runs: 'Every Monday at 10am', tools: 'Debtors sheet or POS, n8n, an AI model, WhatsApp, Paystack',
      nodes: [['trig', 'Schedule', 'Mondays, 10:00am', 'Started'], ['sheet', 'Who owes', 'Balances and how many days overdue', '2 customers'], ['ai', 'Write reminders', 'Friendly under 30 days, firmer after', '2 drafted'], ['pay', 'Payment links', 'One link per customer for the exact balance', '2 links'], ['wa', 'Send + summary', 'Customers get reminders; owner gets a summary', 'Sent']],
      out: function () {
        return '<h3>What goes out on Monday</h3><div class="wa"><div class="bub"><div class="from">To: Mama Ifeoma Stores · 12 days</div>Good morning Ma 🙏 Thank you for buying from Adanna\'s Store. Your balance is <b>₦145,000</b> for the order of 24 Nov. You can pay here: pay.example/AS-145K. Thank you!</div>' +
          '<div class="bub"><div class="from">To: Blessed Mini Mart · 34 days</div>Good morning. Your balance of <b>₦62,500</b> is now 34 days old. Kindly pay this week with this link: pay.example/AS-62K, or reply to agree a date. Thank you.</div>' +
          '<div class="bub"><div class="from">To: the owner</div>Reminders sent to 2 customers (₦207,500 owed). I\'ll tell you as soon as anyone pays.</div></div>';
      }
    }
  ];

  var host = document.getElementById('lab');
  var toc = document.getElementById('toc');
  WF.forEach(function (w, i) {
    toc.insertAdjacentHTML('beforeend', '<a href="#' + w.id + '">' + w.title.replace(/,.*$/, '') + '</a>');
    var nodes = w.nodes.map(function (n, k) {
      return '<div class="node"><div class="tool"><span class="ico" style="background:' + C[n[0]] + '" aria-hidden="true">' + (k + 1) + '</span>' + n[1] + '</div><p>' + n[2] + '</p><span class="out">✓ ' + n[3] + '</span></div>';
    }).join('');
    host.insertAdjacentHTML('beforeend',
      '<section class="wf card card-pad" id="' + w.id + '" aria-labelledby="' + w.id + '-h">' +
        '<div class="wf-head"><div><p class="cat">' + w.cat + '</p><h2 id="' + w.id + '-h">' + w.title + '</h2><p>' + w.lede + '</p></div>' +
        '<button class="btn btn-solid run" type="button" data-i="' + i + '">Run this workflow</button></div>' +
        '<div class="nodes" aria-label="Workflow steps">' + nodes + '</div>' +
        '<div class="wf-body"><ul class="facts-list"><li><b>Runs</b>' + w.runs + '</li><li><b>Replaces</b>' + w.replaces + '</li><li><b>Built with</b>' + w.tools + '</li></ul>' +
        '<div class="result" aria-live="polite"><div class="placeholder">Press <strong>&nbsp;Run this workflow&nbsp;</strong> to see what it produces.</div></div></div>' +
      '</section>');
  });

  function runWf(i, btn) {
    var sec = document.getElementById(WF[i].id);
    var ns = sec.querySelectorAll('.node');
    var res = sec.querySelector('.result');
    ns.forEach(function (n) { n.classList.remove('done', 'active'); });
    res.innerHTML = '<div class="placeholder">Running…</div>';
    btn.disabled = true;
    var step = FAST ? 0 : 650;
    ns.forEach(function (n, k) {
      setTimeout(function () { n.classList.add('active'); }, k * step);
      setTimeout(function () { n.classList.remove('active'); n.classList.add('done'); }, k * step + step * 0.8);
    });
    setTimeout(function () {
      res.innerHTML = '<div class="fade-in">' + WF[i].out() + '</div>';
      btn.disabled = false; btn.textContent = 'Run it again';
    }, ns.length * step + 50);
  }
  host.addEventListener('click', function (e) {
    var b = e.target.closest('.run'); if (b) runWf(+b.dataset.i, b);
  });
  window.__lab = { run: function (i) { runWf(i, document.querySelectorAll('.run')[i]); }, ids: WF.map(function (w) { return w.id; }) };
})();
