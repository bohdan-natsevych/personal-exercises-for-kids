// The plan rules as they were before the steps by week, with the first plan in its older form. test/plans.js compares with them: a plan from then shows the same in every week.
/* The rules: what to do on a day, and the stars for it. They hold for every plan.
   A plan: weeks, tests (the test weeks), hold (numbers wait after a "not yet"), week (home, club or off for each day, or from which week on it is what), bonus, days (rounds, rest, warm-up and which exercises) and moves (the numbers of each exercise, the same on all its days).
   An exercise in moves: n, one number for every week of the plan. f: from which week on another version is used. easy: the number of the easier version. test: the goals by test week, a week that is not there has no test. tf: from which week on another kind of test.
   as: what it is counted in, when that is not the way of the collection, like "seconds each leg". testAs: the same for its test. how: how to test, in other words than the collection.
   In a day it can have from and to, its first and last week there.
   A day that was started has a record: moves (r: the rounds that are ticked, t: the answer to the test, n: the number that was reached), sent, ok, copy (what the day was when it was started) and gave (the stars, from when it was confirmed). */
const DAYS = { mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday', sun: 'Sunday' }, WEEK = Object.keys(DAYS), tabOf = (d) => DAYS[d].slice(0, 3);
const WARM = { jog: 'Easy jog on the spot', armcircles: 'Arm circles', swings: 'Leg swings', catcow: 'Cat and cow', easysquat: 'Easy squats', smalljumps: 'Small jumps', hipopen: 'Hip openers', rocks: 'Rocking over the hands', rises: 'Slow rises' };
const WARM_GEAR = { catcow: 'mat', rocks: 'mat', hipopen: 'mat' };
const since = (steps, at, none) => { let v = none, last = -1; for (const k in steps || {}) if (+k <= at && +k > last) { last = +k; v = steps[k]; } return v; }; // { 1: 30, 5: 25 } means 30 from the start and 25 from week 5
const cardOf = (id) => CARDS[id] || store.cards[id];
const isTest = (plan, w) => plan.tests.includes(w), inWeek = (x, w) => (x.from || 1) <= w && w <= (x.to || w);
const kindOf = (plan, d, w) => { const k = plan.week[d] || 'off'; return typeof k === 'string' ? k : since(k, w, 'off'); };
const homeIn = (plan, d, w) => kindOf(plan, d, w) === 'home' && !!plan.days[d] && plan.days[d].items.some((x) => inWeek(x, w)); // something to do on that day of that week
const everyWeek = (plan) => Array.from({ length: plan.weeks }, (_, i) => i + 1);
const homeDays = (plan, w) => WEEK.filter((d) => w ? homeIn(plan, d, w) : everyWeek(plan).some((x) => homeIn(plan, d, x))); // in that week or at all
const daysWith = (plan, id, w) => homeDays(plan, w).filter((d) => plan.days[d].items.some((x) => x.id === id && inWeek(x, w)));
const startOf = (plan, id) => everyWeek(plan).find((w) => daysWith(plan, id, w).length) || 1; // its first week on any day
const testsOf = (plan, id) => !cardOf(id).test ? [] : plan.tests.filter((w) => (plan.moves[id].test || {})[w] !== undefined && daysWith(plan, id, w).length).sort((a, b) => a - b);
const UNITS = { seconds: ['Seconds', 1], times: ['Repeats', 3], minutes: ['Minutes', 60], meters: ['Meters', 1] }, SIDES = { '': 'In all', side: 'Each side', leg: 'Each leg', arm: 'Each arm', hand: 'Each hand', way: 'Each way' }; // what an exercise can be counted in, and about how many seconds one takes
const okAs = (as) => as === undefined || (typeof as === 'string' && new RegExp('^(' + Object.keys(UNITS).join('|') + ')( each (' + Object.keys(SIDES).filter(Boolean).join('|') + '))?$').test(as));
const withNumber = (s, n) => (n === 1 ? s.replace(/^# (second|time|minute|meter)s\b/, '# $1') : s).replaceAll('#', n);
const wordsAs = (c, form, as) => { const name = (c.forms[form] || c.forms.full).name; return '# ' + as + (name && !/^\d/.test(name) ? ', ' + name.charAt(0).toLowerCase() + name.slice(1) : ''); };
function dose(id, form, n, as) { const c = cardOf(id), full = c.forms.full, x = c.forms[form] || full, out = { n, form, text: withNumber(as ? wordsAs(c, form, as) : x.s || full.s, n), mv: x.mv || full.mv || id }; if (x.start) out.start = x.start; return out; }
function goalOf(id, form, n, as) { const c = cardOf(id), full = c.test.full, x = c.test[form] || full; return { n, text: withNumber(as ? wordsAs(c, form, as) : x.s, n), mv: x.mv || c.forms.full.mv || id, less: !as && full.n[0] > full.n[1] }; } // less: a smaller number is better, like cm to the floor
const unitIn = (s) => { const m = /^(?:Up to )?#( seconds| minutes| meters)?(?! of| cm| in)/.exec(s); return m && s.split('#').length === 2 ? (m[1] || ' times').slice(1) + ((/ each (side|leg|arm|hand|way)/.exec(s) || /( with each hand)/.exec(s) ? ' each ' + (/each (\w+)/.exec(s))[1] : '')) : ''; }; // what the collection counts in. Empty: in a way of its own, like 5 jumps with 3 seconds each
const paceAs = (as, own, unit) => !as ? own : as.startsWith('times') && unit.startsWith('times') ? own : [UNITS[as.split(' ')[0]][1] * (as.includes(' each ') ? 2 : 1)];
const paceOf = (id, as) => { const c = cardOf(id); return paceAs(as, c.pace, unitIn(c.forms.full.s)); }, testPaceOf = (id, as) => { const c = cardOf(id); return as ? paceOf(id, as) : c.testPace || c.pace; };

/* One exercise in one week. A test that is "not yet" stops its numbers until the next test, and then they go on from where they stopped. At the start test it gives the easier version until then. No answer counts as on plan. */
function moveFor(plan, id, week, answer) {
  const x = plan.moves[id], first = startOf(plan, id), tests = testsOf(plan, id), easier = x.easy === undefined ? null : dose(id, 'easy', x.easy, x.as), at = (w) => dose(id, since(x.f, w, 'full'), x.n[Math.min(w, x.n.length) - 1], x.as);
  let late = 0, missed = 0, stop = 0, kept = 0; // late: weeks that the numbers are behind. stop: the test that stopped them. kept: the week whose number holds since then
  for (const t of tests) if (t < week) {
    if (plan.hold && answer(t, id) === 'no') { missed++; if (!stop) { stop = t; kept = t === first && easier ? first - 1 : t - late; } } else if (stop) { late = t - kept; stop = 0; }
  }
  const easy = stop && kept < first, round = easy ? easier : at(stop ? kept : week - late), i = tests.indexOf(week); if (i < 0) return { round, held: !!stop && missed > (easy ? 1 : 0) };
  const by = tests[i - missed]; return { round, no: week === first && plan.hold ? easier : null, goal: goalOf(id, since(x.tf, by, 'full'), x.test[by], x.testAs), again: !!stop };
}
/* A whole day: with these names it is also copied into the record of the day */
function dayFor(plan, d, w, answer) {
  const p = plan.days[d], test = isTest(plan, w), list = [];
  for (const id of new Set(p.items.filter((x) => inWeek(x, w)).map((x) => x.id))) {
    const x = plan.moves[id], m = moveFor(plan, id, w, answer); if (daysWith(plan, id, w)[0] !== d) { if (m.no && answer(w, id) === 'no') m.round = m.no; delete m.goal; delete m.no; } // on two days of the week: the test is on the first of them
    const out = { id, stars: x.stars || 0 }; for (const k of ['round', 'no', 'goal', 'again', 'held']) if (m[k]) out[k] = m[k]; if (x.db) out.db = true; if (x.note) out.note = x.note; if (x.as) out.pace = paceOf(id, x.as); if (m.goal) { if (x.testAs) out.testPace = testPaceOf(id, x.testAs); if (x.how) out.how = x.how; } list.push(out);
  }
  return { title: p.title || '', test, rounds: test ? (p.testRounds === undefined ? 1 : p.testRounds) : since(p.rounds, w, 3), rest: since(p.rest, w, 30), full: p.full || 0, warm: p.warm || null, list };
}
const secondsOf = (pace, n) => pace[0] * n + (pace[1] || 0);
function minutesOf(day) { // to the nearest 5
  let t = day.warm ? day.warm.minutes * 60 : 0, round = 0;
  for (const m of day.list) { const c = cardOf(m.id); const s = secondsOf(m.pace || c.pace, m.round.n) + day.rest; round += s; if (roundsOf(day, m) > day.rounds) t += s; if (m.goal) t += secondsOf(m.testPace || c.testPace || c.pace, m.goal.n) + 60; }
  return Math.max(5, Math.round((t + day.rounds * round + 60 * Math.max(0, day.rounds - (day.test ? 0 : 1))) / 300) * 5);
}
const gearOf = (day) => [...new Set([...day.list.map((m) => cardOf(m.id).gear), ...(day.warm ? day.warm.list.map((m) => WARM_GEAR[m.id] || '') : [])].flatMap((g) => g.split(', ')).filter(Boolean))].filter((g, i, all) => g !== 'mat' || !all.includes('gym mat'));

/* The record of a day */
const NONE = { moves: {} }, recOf = (days, w, d) => days[w + '-' + d] || NONE, marksOf = (rec, id) => (rec.moves || {})[id] || {};
const stateOf = (rec) => rec.ok === 'yes' ? 'ok' : rec.ok === 'excused' ? 'rest' : rec.sent === 'waiting' ? 'wait' : rec.sent === 'back' ? 'back' : 'open'; // open, back (sent back), wait (for a parent), ok (confirmed), rest (excused)
const roundsOf = (day, m) => m.goal ? day.rounds : Math.max(1, day.rounds); // after a test there can be none, but an exercise without a test always has one
const roundsDone = (day, rec, m) => { const r = marksOf(rec, m.id).r || {}; let n = 0; for (let i = 1; i <= roundsOf(day, m); i++) if (r[i]) n++; return n; };
const moveDone = (day, rec, m) => (!m.goal || !!marksOf(rec, m.id).t) && roundsDone(day, rec, m) === roundsOf(day, m);
const answersIn = (days) => (w, id) => { for (const d of WEEK) { const t = marksOf(recOf(days, w, d), id).t; if (t) return t; } };
const touched = (rec) => stateOf(rec) !== 'open' || Object.values(rec.moves || {}).some((m) => m.t || Object.values(m.r || {}).some(Boolean));
const dayOf = (plan, days, w, d) => { const rec = recOf(days, w, d); return rec.copy && touched(rec) ? rec.copy : dayFor(plan, d, w, answersIn(days)); }; // a day that was started stays as it was then

/* Stars. Nothing is counted up and saved as a total. A confirmed day keeps the stars it was confirmed with, so a plan that is changed later takes nothing away. */
function giveFor(plan, day, rec, w) { // what a parent gives with a confirmation
  const done = day.list.filter((m) => moveDone(day, rec, m)), tests = day.list.filter((m) => m.goal), sum = (list, f) => list.reduce((a, m) => a + f(m), 0);
  return { moves: sum(done, (m) => m.stars), passed: tests.filter((m) => marksOf(rec, m.id).t === 'yes').length * (plan.bonus.passed || 0), day: done.length === day.list.length ? day.full : 0,
    week: plan.bonus.week || 0, tests: day.test ? plan.bonus.tests || 0 : 0, tested: tests.every((m) => marksOf(rec, m.id).t), days: homeDays(plan, w) };
}
const dayStars = (g) => g.moves + g.passed + g.day;
function weekOf(plan, days, w) { // the week bonus goes by the days of the week as they were at the last confirmation
  const all = WEEK.filter((d) => days[w + '-' + d]), ok = all.filter((d) => stateOf(days[w + '-' + d]) === 'ok').sort((a, b) => String(days[w + '-' + a].at || '').localeCompare(String(days[w + '-' + b].at || ''))), last = ok.length ? days[w + '-' + ok.at(-1)].gave : null;
  const plans = homeDays(plan, w), list = last ? last.days.filter((d) => plans.includes(d) || touched(recOf(days, w, d))) : plans, st = list.map((d) => stateOf(recOf(days, w, d))), n = (...x) => st.filter((s) => x.includes(s)).length, settled = list.length > 0 && n('ok', 'rest') === list.length;
  return { list, st, sent: n('ok', 'rest', 'wait'), wait: n('wait'), settled, ok, week: settled && last ? last.week : 0, tests: settled && last && ok.every((d) => days[w + '-' + d].gave.tested) ? last.tests : 0 };
}
function earnedIn(plan, days) { // what gave stars and how many, by name: s = a day, b = the full week, t = all tests of a test week
  const out = {}, weeks = new Set(Object.keys(days).map((k) => +k.split('-')[0])), put = (k, n) => { if (n > 0) out[(plan.id === 'first' ? '' : plan.id + ':') + k] = n; };
  for (const w of weeks) { const s = weekOf(plan, days, w); for (const d of s.ok) put('s-' + w + '-' + d, dayStars(days[w + '-' + d].gave)); put('b-' + w, s.week); put('t-' + w, s.tests); }
  return out;
}
function unpaid(earned, payments) { const left = {}; for (const k in earned) { const n = earned[k] - payments.reduce((a, p) => a + (p.items[k] || 0), 0); if (n > 0) left[k] = n; } return left; } // a payment covers its things, so a double tap changes nothing
const starsOf = (items) => Object.values(items).reduce((a, n) => a + n, 0), centsOf = (stars, rate) => Math.round(stars * rate / 10), money = (cents) => 'C$' + (cents / 100).toFixed(2);
function mostIn(plan, days, w) { // the most stars that a week can give
  const s = weekOf(plan, days, w), full = (d) => { const day = dayOf(plan, days, w, d); return day.list.reduce((a, m) => a + (m.stars || 0) + (m.goal ? plan.bonus.passed || 0 : 0), 0) + (day.full || 0); };
  const list = s.list.map(full), week = plan.bonus.week || 0, tests = isTest(plan, w) ? plan.bonus.tests || 0 : 0; return { list, week, tests, all: list.reduce((a, n) => a + n, 0) + week + tests };
}
function currentWeek(plan, days) { let last = 0; for (const k in days) if (touched(days[k])) last = Math.max(last, +k.split('-')[0]); if (!last) return 1; const s = weekOf(plan, days, last); return Math.min(plan.weeks, s.sent === s.list.length ? last + 1 : last); }
const payId = (items) => { let a = 2166136261, b = 5381; for (const c of Object.entries(items).sort().join()) { a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; b = (Math.imul(b, 33) + c.charCodeAt(0)) >>> 0; } return 'paid-' + a.toString(36) + b.toString(36); }; // the same things give the same payment
// ---- the first plan in the older form
const FIRST = {
  name: 'Core, legs and balance', weeks: 12, tests: [1, 4, 8, 12], hold: true,
  week: { mon: 'club', tue: 'home', wed: 'club', thu: 'club', fri: 'home', sat: 'off', sun: 'home' },
  bonus: { week: 10, tests: 10, passed: 0 },
  days: {
    tue: { title: 'strong core', rounds: { 1: 3 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 2,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'armcircles', text: '10 each way' }, { id: 'catcow', text: '8 slow' }, { id: 'rocks', text: '10 slow' }] },
      items: [{ id: 'hollow' }, { id: 'vups' }, { id: 'arch' }, { id: 'pushups' }, { id: 'sideplank' }, { id: 'taps' }, { id: 'bridge' }, { id: 'plank' }] },
    fri: { title: 'strong legs and feet', rounds: { 1: 2 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 3,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'swings', text: '10 each leg' }, { id: 'easysquat', text: '8' }, { id: 'smalljumps', text: '10' }] },
      items: [{ id: 'onerise' }, { id: 'lunge' }, { id: 'lean' }, { id: 'leglifts' }, { id: 'squatjump' }, { id: 'hopfreeze' }, { id: 'wallsit' }] },
    sun: { title: 'steady balance', rounds: { 1: 3 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 3,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'armcircles', text: '10 each way' }, { id: 'hipopen', text: '5 each leg' }, { id: 'rises', text: '10 slow' }] },
      items: [{ id: 'passetoe' }, { id: 'arabesque' }, { id: 'halfturn' }, { id: 'throwcatch' }, { id: 'eyes' }, { id: 'tiptoe' }, { id: 'vsit' }] }
  },
  moves: {
    hollow: { n: [15, 15, 18, 18, 18, 20, 22, 22, 22, 25, 28, 28], easy: 15, test: { 1: 20, 4: 30, 8: 40, 12: 50 }, stars: 1 },
    vups: { n: [6, 7, 8, 8, 8, 9, 10, 10, 10, 11, 12, 12], easy: 5, test: { 1: 6, 4: 8, 8: 9, 12: 10 }, stars: 1 },
    arch: { n: [20, 20, 22, 22, 25, 25, 28, 28, 30, 30, 35, 35], easy: 12, test: { 1: 25, 4: 35, 8: 45, 12: 60 }, stars: 1 },
    pushups: { n: [5, 5, 6, 6, 6, 7, 8, 8, 8, 9, 10, 10], easy: 5, test: { 1: 6, 4: 9, 8: 12, 12: 16 }, stars: 1 },
    sideplank: { n: [15, 18, 20, 20, 22, 25, 28, 28, 12, 15, 18, 18], f: { 9: 'hard' }, easy: 15, test: { 1: 25, 4: 40, 8: 55, 12: 75 }, stars: 1 },
    taps: { n: [8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14], easy: 5, test: { 1: 12, 4: 16, 8: 20, 12: 24 }, stars: 1 },
    bridge: { n: [8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14], easy: 6, test: { 1: 12, 4: 15, 8: 20, 12: 25 }, stars: 1 },
    plank: { n: [30, 30, 35, 35, 35, 40, 40, 40, 45, 45, 50, 50], easy: 20, test: { 1: 45, 4: 62, 8: 75, 12: 93 }, stars: 1 },
    onerise: { n: [12, 13, 14, 14, 15, 16, 17, 17, 18, 19, 20, 20], easy: 8, test: { 1: 15, 4: 21, 8: 28, 12: 36 }, stars: 1, db: true },
    lunge: { n: [10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], easy: 6, test: { 1: 12, 4: 15, 8: 18, 12: 20 }, stars: 1, db: true },
    lean: { n: [8, 8, 9, 9, 9, 10, 10, 10, 10, 11, 12, 12], easy: 5, test: { 1: 10, 4: 12, 8: 14, 12: 16 }, stars: 1, db: true },
    leglifts: { n: [5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7], easy: 4, test: { 1: 6, 4: 8, 8: 9, 12: 10 }, stars: 1 },
    squatjump: { n: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3], f: { 9: 'hard' }, easy: 2, test: { 1: 3, 4: 4, 8: 5, 12: 5 }, tf: { 12: 'hard' }, stars: 1 },
    hopfreeze: { n: [3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5], f: { 9: 'hard' }, easy: 2, test: { 1: 3, 4: 4, 8: 5, 12: 5 }, tf: { 12: 'hard' }, stars: 1 },
    wallsit: { n: [25, 28, 30, 30, 35, 38, 40, 40, 45, 50, 55, 55], easy: 15, test: { 1: 35, 4: 45, 8: 60, 12: 75 }, stars: 1 },
    passetoe: { n: [5, 6, 6, 6, 7, 8, 8, 8, 9, 10, 12, 12], easy: 3, test: { 1: 5, 4: 8, 8: 11, 12: 17 }, stars: 1 },
    arabesque: { n: [15, 15, 18, 18, 18, 20, 22, 22, 22, 25, 25, 25], easy: 10, test: { 1: 20, 4: 30, 8: 40, 12: 45 }, stars: 1 },
    halfturn: { n: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3], f: { 9: 'hard' }, easy: 1, test: { 1: 2, 4: 3, 8: 4, 12: 5 }, stars: 1 },
    throwcatch: { n: [12, 14, 15, 15, 15, 16, 18, 18, 18, 20, 22, 22], easy: 8, test: { 1: 10, 4: 20, 8: 30, 12: 40 }, stars: 1 },
    eyes: { n: [10, 12, 14, 14, 15, 16, 18, 18, 20, 22, 25, 25], easy: 5, test: { 1: 10, 4: 15, 8: 20, 12: 30 }, stars: 1 },
    tiptoe: { n: [12, 13, 14, 14, 15, 16, 18, 18, 18, 20, 22, 22], easy: 8, test: { 1: 15, 4: 20, 8: 25, 12: 30 }, stars: 1 },
    vsit: { n: [10, 12, 14, 14, 15, 18, 20, 20, 10, 12, 15, 15], f: { 9: 'hard' }, easy: 8, test: { 1: 15, 4: 20, 8: 30, 12: 20 }, tf: { 12: 'hard' }, stars: 1 }
  }
};
