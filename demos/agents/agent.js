/*
  Chat engine for the AI agent demos.
  Each page sets window.AGENT (business, steps, record fields) and loads this file.
  The conversation is scripted with branches so it runs offline and costs nothing,
  while showing exactly what a real agent (WhatsApp Business API + n8n + an AI model) does.
*/
(function () {
  var A = window.AGENT;
  var root = document.getElementById('agent-app');
  if (!A || !root) return;

  var params = new URLSearchParams(location.search);
  var FAST = params.has('fast') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rec = {};          // what the business sees
  var logCount = 0;
  var current = null;
  var busy = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fill(s) { return String(s).replace(/\{(\w+)\}/g, function (_, k) { return rec[k] != null ? rec[k] : ''; }); }
  function fmt(s) { return esc(fill(s)).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); }
  function naira(n) { return '₦' + Math.round(n).toLocaleString('en-NG'); }
  function clock(offset) {
    var d = new Date(Date.now() + (offset || 0) * 60000);
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }
  var minute = 0;

  // ---------- page skeleton ----------
  var b = A.business;
  var fields = A.record.fields;
  root.innerHTML =
    '<a class="skip" href="#chat-input">Skip to the chat box</a>' +
    '<header class="demo-top"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb">' +
      '<a href="../../../">Joseph Okeoma</a><span aria-hidden="true">/</span><a href="../../../#agents">AI agents</a></nav>' +
      '<span class="badge">Working demo · sample business</span></div></header>' +
    '<main id="main"><div class="wrap">' +
      '<div class="demo-head"><p class="kicker">' + esc(A.industry) + ' · AI agent on WhatsApp</p>' +
      '<h1>' + esc(A.title) + '</h1><p class="lede">' + esc(A.lede) + '</p></div>' +
      '<div class="agent-grid">' +
        '<section class="phone" aria-label="Chat with ' + esc(b.name) + '">' +
          '<div class="screen">' +
            '<div class="chat-head"><span class="avatar" style="background:' + esc(b.color) + '" aria-hidden="true">' + esc(b.initials) + '</span>' +
              '<div class="who"><strong>' + esc(b.name) + '</strong><span>' + esc(b.place) + ' · replies instantly</span></div>' +
              '<span class="ai-pill">AI assistant</span></div>' +
            '<div class="chat" id="chat" role="log" aria-live="polite" aria-relevant="additions"><span class="day">Today</span></div>' +
            '<div class="composer"><div class="replies" id="replies" aria-label="Suggested replies"></div>' +
              '<form class="type-row" id="type-form"><label class="sr-only" for="chat-input">Type a message</label>' +
              '<input id="chat-input" autocomplete="off" placeholder="Type a message">' +
              '<button type="submit" aria-label="Send"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z"/></svg></button></form></div>' +
          '</div>' +
        '</section>' +
        '<div class="side">' +
          '<section class="card card-pad"><div class="panel-h"><h2>' + esc(A.record.title) + '</h2><span class="status" id="rec-status">Waiting for customer</span></div>' +
            '<dl class="record" id="record">' + fields.map(function (f) {
              return '<div><dt>' + esc(f.label) + '</dt><dd class="empty" data-k="' + esc(f.key) + '">Not yet</dd></div>';
            }).join('') + '</dl>' +
            '<p class="sheet-src">' + esc(A.record.where) + '</p></section>' +
          '<section class="card card-pad"><div class="panel-h"><h2>What the agent did</h2><span class="status" id="log-count">0 actions</span></div>' +
            '<ol class="log" id="log"><li class="empty-log">Actions appear here as you chat.</li></ol></section>' +
          '<section class="card card-pad how"><h2>How it is built</h2><p>' + esc(A.how) + '</p>' +
            '<div class="flowline">' + A.stack.map(function (s, i) { return (i ? '<i aria-hidden="true"></i>' : '') + '<span>' + esc(s) + '</span>'; }).join('') + '</div></section>' +
          '<section class="card card-pad tryit"><h2>Try it</h2><ul>' + A.tips.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>' +
            '<div class="restart-row" style="margin-top:14px"><button class="btn btn-small" type="button" id="restart">Start again</button>' +
            '<a class="btn btn-small" href="../../../#agents">See other agents</a></div></section>' +
        '</div>' +
      '</div>' +
    '</div>' +
    '<section class="demo-cta"><div class="wrap"><h2>Want an assistant like this for your business?</h2>' +
      '<p>I set it up on your own WhatsApp number, trained on your prices, stock and questions, with you or your staff taking over whenever needed.</p>' +
      '<div class="row"><a class="btn btn-solid" href="https://wa.me/2348101892632?text=' + encodeURIComponent('Hi Joseph, I saw the ' + A.title + ' demo. I want one for my business.') + '">Chat with me on WhatsApp</a>' +
      '<a class="btn" href="mailto:josephokeoma07@gmail.com?subject=' + encodeURIComponent('AI agent for my business') + '">Email me</a></div>' +
      '<p class="note" style="color:#C9D3EA">' + esc(b.name) + ' is a made-up business used for this demo. Prices and details are sample data.</p></div></section>' +
    '</main>';

  var chat = document.getElementById('chat');
  var repliesEl = document.getElementById('replies');
  var input = document.getElementById('chat-input');
  var logEl = document.getElementById('log');

  // ---------- rendering ----------
  function scroll() { chat.scrollTop = chat.scrollHeight; }
  function addBubble(who, html) {
    var el = document.createElement('div');
    el.className = 'msg ' + who;
    el.innerHTML = html + '<span class="t">' + clock(minute) + (who === 'me' ? ' ✓✓' : '') + '</span>';
    chat.appendChild(el); scroll();
  }
  function addCard(m) {
    var el = document.createElement('div');
    el.className = 'rc';
    var h = '<div class="rc-h">' + fmt(m.title) + '</div>';
    if (m.items) {
      h += '<ul>' + m.items.map(function (it) {
        return '<li><span>' + fmt(it[0]) + (it[2] ? '<small>' + fmt(it[2]) + '</small>' : '') + '</span><b>' + fmt(it[1]) + '</b></li>';
      }).join('') + '</ul>';
    }
    if (m.total) h += '<div class="tot"><span>' + fmt(m.total[0]) + '</span><span>' + fmt(m.total[1]) + '</span></div>';
    if (m.button) h += '<a class="pay" href="#" onclick="return false" aria-disabled="true">' + fmt(m.button) + '</a>';
    el.innerHTML = h; chat.appendChild(el); scroll();
  }
  function typing(ms) {
    return new Promise(function (res) {
      if (FAST) return res();
      var t = document.createElement('div'); t.className = 'typing'; t.setAttribute('aria-hidden', 'true');
      t.innerHTML = '<i></i><i></i><i></i>'; chat.appendChild(t); scroll();
      setTimeout(function () { t.remove(); res(); }, ms);
    });
  }
  function setField(k, v) {
    rec[k] = v;
    var dd = root.querySelector('dd[data-k="' + k + '"]');
    if (dd) { dd.textContent = v; dd.classList.remove('empty'); dd.classList.remove('flash'); void dd.offsetWidth; dd.classList.add('flash'); }
  }
  function setStatus(s, kind) {
    var el = document.getElementById('rec-status');
    el.textContent = s; el.className = 'status' + (kind ? ' ' + kind : '');
  }
  function addLog(text, sub, hand) {
    if (!logCount) logEl.innerHTML = '';
    logCount++;
    var li = document.createElement('li');
    li.innerHTML = '<span class="ic' + (hand ? ' hand' : '') + '" aria-hidden="true">' + (hand ? '!' : '✓') + '</span><span>' + fmt(text) +
      (sub ? '<br><small>' + fmt(sub) + '</small>' : '') + '</span><small>' + clock(minute) + '</small>';
    logEl.appendChild(li);
    document.getElementById('log-count').textContent = logCount + (logCount === 1 ? ' action' : ' actions');
  }

  // ---------- running steps ----------
  function showReplies(step) {
    repliesEl.innerHTML = '';
    (step.replies || []).forEach(function (r) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.textContent = fill(r.label);
      btn.addEventListener('click', function () { choose(r); });
      repliesEl.appendChild(btn);
    });
    input.placeholder = step.input ? step.input.placeholder : 'Type a message';
  }

  async function run(id) {
    var step = A.steps[id];
    if (!step) return;
    current = id; busy = true;
    repliesEl.innerHTML = '';
    if (step.before) step.before(rec, setField);
    if (step.set) Object.keys(step.set).forEach(function (k) { setField(k, fill(step.set[k])); });
    var msgs = typeof step.bot === 'function' ? step.bot(rec) : (step.bot || []);
    for (var i = 0; i < msgs.length; i++) {
      var m = msgs[i];
      await typing(i === 0 ? 700 : 550);
      if (typeof m === 'string') addBubble('bot', fmt(m));
      else if (m.sys) { var s = document.createElement('div'); s.className = 'msg sys'; s.textContent = fill(m.sys); chat.appendChild(s); scroll(); }
      else addCard(m);
    }
    (step.log || []).forEach(function (l) { addLog(l[0], l[1], l[2]); });
    if (step.status) setStatus(fill(step.status[0]), step.status[1]);
    busy = false;
    if (step.auto && step.auto(rec)) { setTimeout(function () { run(step.next); }, FAST ? 0 : 400); return; }
    showReplies(step);
    if (step.next && !step.replies && !step.input) setTimeout(function () { run(step.next); }, FAST ? 0 : 400);
  }

  function choose(r) {
    if (busy) return;
    minute += 1;
    addBubble('me', fmt(r.say || r.label));
    if (r.set) Object.keys(r.set).forEach(function (k) { setField(k, fill(r.set[k])); });
    run(r.next);
  }

  function norm(s) { return s.toLowerCase().replace(/[^a-z0-9₦ ]/g, ' ').replace(/\s+/g, ' ').trim(); }

  function handleText(text) {
    if (busy || !text.trim()) return;
    var step = A.steps[current] || {};
    var t = norm(text);
    // a person, any time
    if (/\b(human|agent|person|staff|manager|customer care|call me)\b/.test(t)) {
      minute += 1; addBubble('me', esc(text)); run('_human'); return;
    }
    if (step.input) {
      var v = text.trim();
      if (step.input.check && !step.input.check(v)) {
        minute += 1; addBubble('me', esc(text));
        busy = true;
        typing(500).then(function () { addBubble('bot', fmt(step.input.error)); busy = false; showReplies(step); });
        return;
      }
      minute += 1; addBubble('me', esc(text));
      setField(step.input.key, step.input.clean ? step.input.clean(v) : v);
      run(step.input.next); return;
    }
    // match one of the offered replies
    var hit = (step.replies || []).find(function (r) {
      var words = norm(fill(r.label)).split(' ').filter(function (w) { return w.length > 3; });
      return words.some(function (w) { return t.indexOf(w) > -1; }) || (r.match && new RegExp(r.match, 'i').test(t));
    });
    if (hit) { minute += 1; addBubble('me', esc(text)); if (hit.set) Object.keys(hit.set).forEach(function (k) { setField(k, fill(hit.set[k])); }); run(hit.next); return; }
    // global intents
    var g = (A.intents || []).find(function (x) { return new RegExp(x.match, 'i').test(t); });
    minute += 1; addBubble('me', esc(text));
    if (g) { run(g.next); return; }
    busy = true;
    typing(500).then(function () {
      addBubble('bot', fmt(A.fallback || "Sorry, I didn't get that. Tap one of the options below, or type **agent** to talk to a person."));
      busy = false; showReplies(step);
    });
  }

  document.getElementById('type-form').addEventListener('submit', function (e) {
    e.preventDefault(); var v = input.value; input.value = ''; handleText(v);
  });

  // shared hand-over step
  A.steps._human = A.steps._human || {
    bot: ['No problem. I have passed this chat to **' + (b.staff || 'our team') + '**. They can see everything you have told me, so you will not need to repeat yourself.', { sys: (b.staff || 'A staff member') + ' joined the chat' }],
    log: [['Handed the chat to ' + (b.staff || 'staff'), 'Staff alerted on WhatsApp with a summary of the chat', true]],
    status: ['With a person', 'warn'],
    replies: [{ label: 'Start again', next: A.start }]
  };

  document.getElementById('restart').addEventListener('click', function () {
    rec = {}; logCount = 0; minute = 0;
    chat.innerHTML = '<span class="day">Today</span>';
    logEl.innerHTML = '<li class="empty-log">Actions appear here as you chat.</li>';
    document.getElementById('log-count').textContent = '0 actions';
    root.querySelectorAll('#record dd').forEach(function (dd) { dd.textContent = 'Not yet'; dd.className = 'empty'; });
    setStatus('Waiting for customer');
    begin();
  });

  function begin() {
    if (A.opening) {
      minute = 0;
      addBubble('me', fmt(A.opening));
    }
    run(A.start);
  }
  window.__agent = { naira: naira, choose: function (i) { var bt = repliesEl.querySelectorAll('button')[i || 0]; if (bt) bt.click(); }, busy: function () { return busy; } };
  begin();
})();
