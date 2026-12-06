var N = function (n) { return '₦' + Math.round(n).toLocaleString('en-NG'); };
window.AGENT = {
  industry: 'School',
  title: 'School admissions assistant',
  lede: 'Answers parents\' questions on fees, entrance exams and payment plans at any hour, books exam slots and school tours, and passes warm leads to the admissions officer.',
  business: { name: 'Brightfield Academy', place: 'Ajah, Lagos', initials: 'BA', color: '#6D28D9', staff: 'Mrs Okon (admissions)' },
  record: {
    title: 'Admission enquiry', where: 'Saved to the admissions sheet; the exam slot is reserved in the school calendar.',
    fields: [{ key: 'parent', label: 'Parent' }, { key: 'child', label: 'Child' }, { key: 'class', label: 'Class' }, { key: 'interest', label: 'Interested in' },
      { key: 'slot', label: 'Exam / tour' }, { key: 'plan', label: 'Payment plan' }, { key: 'stage', label: 'Stage' }, { key: 'follow', label: 'Follow-up' }]
  },
  how: 'The assistant answers from the school\'s own fee schedule and admissions policy, books slots from the admissions calendar, and sends reminders before exam day. Parents can always ask for a person.',
  stack: ['WhatsApp Business API', 'n8n', 'AI model', 'Fee schedule', 'Admissions sheet'],
  tips: ['Ask <code>do you have a bus service?</code>', 'Type <code>agent</code> to reach admissions', 'Fees here are sample figures'],
  opening: 'Good evening, I want to enrol my son in JSS1 next session. How much are the fees?',
  start: 'fees',
  intents: [{ match: 'bus|transport', next: 'bus' }],
  steps: {
    fees: { set: { class: 'JSS1, next session', stage: 'Enquiry' },
      bot: ['Good evening, and thank you for considering Brightfield Academy! 🎓 Here is the JSS1 fee breakdown:',
        { title: 'JSS1 fees · per term', items: [['Tuition', N(350000)], ['Books and materials', N(45000), 'First term only'], ['Uniforms (2 sets + sports)', N(40000), 'First term only'], ['Development levy', N(100000), 'Once, on admission']], total: ['First term total', N(535000)] },
        'After the first term it\'s ' + N(350000) + ' per term. Admission is by entrance exam. What would you like to do next?'],
      log: [['Shared JSS1 fee schedule', 'From the school\'s fee sheet']], status: ['Enquiry'],
      replies: [{ label: 'Book the entrance exam', set: { interest: 'Entrance exam' }, next: 'exam' }, { label: 'Visit the school first', set: { interest: 'School tour' }, next: 'tour' }, { label: 'Do you have a payment plan?', next: 'plan' }] },
    bus: { bot: ['Yes, the school bus covers Ajah, Sangotedo, Abraham Adesanya and Lekki Phase 2, for ' + N(120000) + ' per term.'], replies: [{ label: 'Book the entrance exam', set: { interest: 'Entrance exam' }, next: 'exam' }, { label: 'Visit the school first', set: { interest: 'School tour' }, next: 'tour' }] },
    plan: { set: { plan: 'Monthly (asked)' }, bot: ['Yes. Tuition can be paid in 3 monthly parts each term at no extra cost. The development levy is paid once on admission.'],
      replies: [{ label: 'Book the entrance exam', set: { interest: 'Entrance exam' }, next: 'exam' }, { label: 'Visit the school first', set: { interest: 'School tour' }, next: 'tour' }] },
    exam: { bot: ['The next entrance exams are on these Saturdays, 9am:'],
      replies: [{ label: 'Sat 17 January', set: { slot: 'Exam · Sat 17 Jan, 9am' }, next: 'parent' }, { label: 'Sat 14 February', set: { slot: 'Exam · Sat 14 Feb, 9am' }, next: 'parent' }] },
    tour: { bot: ['We run school tours on weekdays at 10am and 2pm. Which suits you?'],
      replies: [{ label: 'Wednesday 10am', set: { slot: 'Tour · Wed 10am' }, next: 'parent' }, { label: 'Friday 2pm', set: { slot: 'Tour · Fri 2pm' }, next: 'parent' }] },
    parent: { bot: ['Lovely. May I have your name?'], input: { key: 'parent', placeholder: 'Your name', next: 'child' } },
    child: { bot: ['And your son\'s full name?'], input: { key: 'child', placeholder: 'Child\'s name', next: 'done' } },
    done: { set: { stage: 'Booked', follow: 'Reminder 2 days before' },
      bot: function (r) { return [{ title: 'Booked ✓', items: [['Parent', r.parent], ['Child', r.child + ' · ' + r.class], ['Booking', r.slot]] },
        r.interest === 'Entrance exam' ? 'The exam covers English, Maths and General Paper. The ' + N(10000) + ' exam form fee is paid on the day. I\'ve sent past questions to help him prepare. 📚' : 'Our admissions officer, Mrs Okon, will show you round and answer any questions.',
        'I\'ll send a reminder 2 days before. See you soon!']; },
      log: [['Saved to the admissions sheet', '{parent} · {child}'], ['Slot reserved', '{slot}'], ['Admissions officer notified', 'Mrs Okon got the summary on WhatsApp'], ['Reminder scheduled', '2 days before']], status: ['Booked', 'ok'],
      replies: [{ label: 'Thank you!', next: 'bye' }] },
    bye: { bot: ['You\'re welcome! 🎒'], replies: [{ label: 'Start again', next: 'fees' }] }
  }
};
