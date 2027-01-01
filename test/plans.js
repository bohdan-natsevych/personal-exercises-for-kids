// The new rules against the page as it was online before there were plans (test/old/page.js): the same numbers, goals, drawings and stars. Then the rules for plans of any other form.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const O = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'old/page.js'), 'utf8') + ';({ EX, HOME, DAYS, TEST_WEEKS, WEEKS, REST, amountFor, goalFor, testKey, tickKey, sid, isTest, earnedItems, toPay, starsOf, moveDone, roundDone, testDone, roundsOf, sessionState, weekState, currentWeek })');
const N = vm.runInNewContext('const store = { cards: {} };' + src('cards.js') + src('first.js') + src('plans.js') + src('old.js') + ';({ CARDS, FIRST, store, dayFor, moveFor, moveDone, roundsDone, stateOf, recOf, weekOf, giveFor, dayOf, earnedIn, unpaid, starsOf, oldDays, oldPayment, currentWeek, homeDays, mostIn, minutesOf, WEEK, kindOf, roundsOf })');
let n = 0, bad = 0; const check = (what, ok) => { n++; if (!ok && ++bad < 15) console.log('FAIL ' + what); }, same = (what, a, b) => check(what + '\n   got  ' + JSON.stringify(a) + '\n   want ' + JSON.stringify(b), JSON.stringify(a) === JSON.stringify(b));
const first = { id: 'first', ...N.FIRST }, rest = (w) => O.REST[Math.max(0, O.TEST_WEEKS.findIndex((t) => w <= t) - 1)];

// every exercise, week and way the tests can go
const ANSWERS = ['yes', 'no', undefined];
for (const d of O.HOME) for (const id of d.list) for (let k = 0; k < 81; k++) {
  const marks = {}; O.TEST_WEEKS.forEach((w, i) => { const v = ANSWERS[Math.floor(k / 3 ** i) % 3]; if (v) marks[O.testKey(w, id)] = v; }); const answer = (w, i) => marks[O.testKey(w, i)];
  for (let w = 1; w <= O.WEEKS; w++) {
    const old = O.amountFor(id, w, marks), m = N.moveFor(first, id, w, answer), now = m.no && answer(w, id) === 'no' ? m.no : m.round, where = id + ' in week ' + w + ' after ' + JSON.stringify(marks);
    check(where + ': ' + now.text + ', was ' + old.text, now.text === old.text && now.mv === old.mv && (now.start || '') === (old.start || '') && !!m.held === (!O.isTest(w) && !!old.held && w >= 4));
    if (O.isTest(w)) { const g = O.goalFor(id, w, marks); check(where + ': goal ' + m.goal.text + ', was ' + g.text, m.goal.text === g.text && m.goal.mv === g.mv && !!m.again === g.again); } else check(where + ': a goal without a test', !m.goal);
  }
}
for (const d of O.HOME) for (let w = 1; w <= O.WEEKS; w++) { const day = N.dayFor(first, d.tab.toLowerCase(), w, () => {}); same('the day ' + d.tab + ' ' + w, [day.title, day.list.map((m) => m.id).join(), day.rounds, day.rest, day.warm.list.map((x) => x.id + x.text).join(), day.list.filter((m) => m.db).map((m) => m.id).join()], [d.title, d.list.join(), O.roundsOf(w, d).length, rest(w), d.warm.map((x) => x.join('')).join(), d.list.filter((id) => d.db && O.EX[id].db).join()]); same('stars of a full day', day.list.length + day.full, 10); }

// made-up histories: whatever was saved before gives the same done exercises, days, weeks, stars and money to pay
let seed = 11; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, pick = (a) => a[Math.floor(rnd() * a.length)]; let things = 0;
for (let i = 0; i < 6000; i++) {
  const marks = {}, p = rnd(), until = 1 + Math.floor(rnd() * 12);
  for (let w = 1; w <= until; w++) for (const d of O.HOME) {
    const k = O.sid(w, d); if (rnd() < p) { marks['done-' + k] = pick(['waiting', 'waiting', 'back']); const ok = pick(['yes', 'yes', 'yes', 'excused', undefined]); if (ok) marks['ok-' + k] = ok; }
    for (const id of [...d.list, ...Object.values(d.was || {})]) { if (rnd() < p) marks[O.tickKey(w, d, id) + pick(O.isTest(w) ? d.list.includes(id) ? ['', '2'] : ['', '1', '2'] : ['', '1', '2', '3'].slice(0, d.rounds + 1))] = 'yes'; if (O.isTest(w) && rnd() < .3 + p * .7) marks[O.testKey(w, id)] = pick(['yes', 'no']); }
  }
  const days = N.oldDays(marks), pays = [], all = Array.from(O.earnedItems(marks)); if (rnd() < .6) pays.push({ items: all.filter(() => rnd() < .5) }); things += all.length;
  const got = N.earnedIn(first, days), left = N.unpaid(got, pays.map(N.oldPayment));
  same('what gave stars', Object.keys(got).sort(), all.slice().sort()); check('stars', N.starsOf(got) === O.starsOf(all)); same('still to pay', Object.keys(left).sort(), Array.from(O.toPay(marks, pays)).sort()); check('the week it opens on', N.currentWeek(first, days) === O.currentWeek({ ...marks, ...Object.fromEntries(Object.keys(marks).filter((k) => k.startsWith('test-')).map((k) => ['tick-' + k.split('-')[1] + '-', 'yes'])) })); // an answer to a test counts as a start too
  if (i % 20) continue;
  for (let w = 1; w <= 12; w++) { const a = O.weekState(w, marks), b = N.weekOf(first, days, w); same('week ' + w, [b.st, b.sent, b.settled, !!b.week, !!b.tests], [Array.from(a.st), a.sent, a.settled, a.bonus, a.tests]);
    for (const d of O.HOME) { const t = d.tab.toLowerCase(), rec = N.recOf(days, w, t), day = N.dayOf(first, days, w, t); for (const m of day.list) { check('done: ' + w + t + m.id, N.moveDone(day, rec, m) === O.moveDone(w, d, m.id, marks)); check('rounds: ' + w + t + m.id, N.roundsDone(day, rec, m) === Array.from(O.roundsOf(w, d)).filter((r) => O.roundDone(w, d, m.id, r, marks)).length); } } }
}

// a plan of another form: other weeks, days and tests, an exercise that comes later, one that ends, one without a test, one on two days
const plan = { id: 'p2', name: 'Other', weeks: 6, tests: [3, 6], hold: true, week: { mon: 'home', tue: 'club', wed: 'off', thu: 'home', fri: 'off', sat: 'off', sun: 'off' }, bonus: { week: 5, tests: 4, passed: 2 },
  days: { mon: { title: 'a', rounds: { 1: 1, 4: 2 }, testRounds: 2, rest: { 1: 20 }, full: 3, items: [{ id: 'puppy' }, { id: 'skipping', from: 2 }, { id: 'hoopspin', to: 3 }] }, thu: { title: 'b', rounds: { 1: 3 }, testRounds: 0, rest: { 1: 20 }, full: 0, items: [{ id: 'skipping' }] }, fri: { title: 'not a training day any more', items: [{ id: 'vups' }] } },
  moves: { puppy: { n: [20, 20, 20, 30, 30, 30], stars: 1 }, skipping: { n: [30, 31, 32, 33, 34, 35], easy: 15, test: { 3: 70, 6: 90 }, stars: 2 }, hoopspin: { n: [20, 25, 25, 25, 25, 25], test: { 3: 30, 6: 99 } } } };
const names = (d, w, a = () => {}) => N.dayFor(plan, d, w, a).list.map((m) => m.id + ' ' + m.round.n + (m.goal ? ' goal ' + m.goal.n : '') + (m.held ? ' held' : '')).join(', ');
same('training days', N.homeDays(plan), ['mon', 'thu']); same('every week', [1, 2, 3, 4, 5, 6].map((w) => names('mon', w)), ['puppy 20, hoopspin 20', 'puppy 20, skipping 31, hoopspin 25', 'puppy 20, skipping 32 goal 70, hoopspin 25 goal 30', 'puppy 30, skipping 33', 'puppy 30, skipping 34', 'puppy 30, skipping 35 goal 90']);
const no3 = (w) => w === 3 ? 'no' : undefined; same('the same numbers on both days, and the test on the first of them', [1, 2, 3, 4].map((w) => names('thu', w)), ['skipping 30', 'skipping 31', 'skipping 32', 'skipping 33']); same('"not yet" holds them on both days', [4, 5, 6].map((w) => names('mon', w, no3) + ' | ' + names('thu', w, no3)), ['puppy 30, skipping 32 held | skipping 32 held', 'puppy 30, skipping 32 held | skipping 32 held', 'puppy 30, skipping 32 goal 70 | skipping 32']);
plan.hold = false; same('or they go on, when the plan says so', [names('mon', 5, () => 'no'), names('mon', 6, () => 'no')], ['puppy 30, skipping 34', 'puppy 30, skipping 35 goal 90']); plan.hold = true; same('rounds', [1, 3, 4].map((w) => N.dayFor(plan, 'mon', w, () => {}).rounds), [1, 2, 2]); same('most stars in a test week', N.mostIn(plan, {}, 3), { list: [10, 2], week: 5, tests: 4, all: 21 });
plan.tests = [1, 3, 6]; plan.moves.skipping.test = { 1: 60, 3: 70, 6: 90 }; const no1 = (w) => w === 1 ? 'no' : undefined; same('"not yet" at the start: the easier version until the next test, then from the first number', [1, 2, 3, 4, 5].map((w) => N.moveFor(plan, 'skipping', w, no1)).map((m) => [m.no ? 'no: ' + m.no.n : '', m.round.n, m.goal ? m.goal.n : 0]), [['no: 15', 30, 60], ['', 15, 0], ['', 15, 60], ['', 30, 0], ['', 31, 0]]); plan.tests = [3, 6];
{ // stars: part of a day, a changed plan, a payment in between
  const day = N.dayFor(plan, 'mon', 2, () => {}), rec = { moves: { puppy: { r: { 1: true } }, skipping: { r: {} } }, copy: day, ok: 'yes', at: '1' }; rec.gave = N.giveFor(plan, day, rec, 2); const days = { '2-mon': rec }; same('one of three exercises', N.earnedIn(plan, days), { 'p2:s-2-mon': 1 });
  const paid = [{ items: { 'p2:s-2-mon': 1 } }]; rec.moves.skipping.r[1] = true; rec.moves.hoopspin = { r: { 1: true } }; rec.gave = N.giveFor(plan, day, rec, 2); same('the rest of the day, after a payment', [N.earnedIn(plan, days), N.unpaid(N.earnedIn(plan, days), paid)], [{ 'p2:s-2-mon': 6 }, { 'p2:s-2-mon': 5 }]);
  days['2-thu'] = { moves: {}, ok: 'excused' }; same('full week with one excused', N.earnedIn(plan, days)['p2:b-2'], 5);
  const later = { ...plan, weeks: 1, bonus: { week: 0 }, week: { ...plan.week, mon: 'off', tue: 'home' }, days: { tue: plan.days.thu }, moves: { skipping: plan.moves.skipping } }; same('a plan that is changed later takes nothing away', N.earnedIn(later, days), N.earnedIn(plan, days));
  const t = N.dayFor(plan, 'mon', 3, () => {}), r3 = { moves: { puppy: { r: { 1: true, 2: true } }, skipping: { t: 'yes', n: 80, r: { 1: true, 2: true } }, hoopspin: { t: 'no', r: { 1: true } } }, copy: t }; same('a test week', N.giveFor(plan, t, r3, 3), { moves: 3, passed: 2, day: 0, week: 5, tests: 4, tested: true, days: ['mon', 'thu'] }); }
console.log('plan checks', n, 'failed', bad, '| things that gave stars', things); process.exit(bad ? 1 : 0);
