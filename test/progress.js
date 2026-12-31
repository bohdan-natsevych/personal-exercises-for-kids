// Changing the plan or the page must never cost a child stars that are already earned.
// test/online-names.json holds every version of the plan that has been online. Marks made with each of them must be read by the page of today and give at least the same stars.
// When a change fails here, keep the old name, or let a new test count only from a later week. For a new plan, add its names at the end of the file and never change an older entry.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext(src('plan.js') + src('logic.js') + src('store.js') + ';({ WEEKS, TEST_WEEKS, STARS, RATE, HOME, earnedItems, testsOf, okDoc, moveDone, tickKey, roundsOf, weekState, isTest })'), versions = JSON.parse(fs.readFileSync(path.join(__dirname, 'online-names.json'), 'utf8'));
let n = 0, bad = 0; const check = (what, ok) => { n++; if (!ok) { bad++; console.log('FAIL ' + what); } };
for (const v of versions) {
  const days = Object.keys(v.days), marks = {}, before = [];
  for (let w = 1; w <= v.weeks; w++) { // a child who does everything, checked after every week
    for (const d of days) {
      marks['done-' + w + '-' + d] = 'waiting'; marks['ok-' + w + '-' + d] = 'yes'; before.push('s-' + w + '-' + d); if (w === 1) check('online since ' + v.since + ', one confirmed session on ' + d, P.earnedItems({ ['ok-1-' + d]: 'yes' }).length === 1);
      if (v.testWeeks.includes(w)) for (const id of v.days[d]) marks['test-' + w + '-' + id] = 'yes';
    }
    before.push('b-' + w); if (v.testWeeks.includes(w)) before.push('t-' + w);
    const now = Array.from(P.earnedItems(marks)), gone = before.filter((i) => !now.includes(i)); check('online since ' + v.since + ', everything done up to week ' + w + ': these would be gone: ' + gone.join(', '), !gone.length);
  }
  const lost = Object.entries(v.days).flatMap(([d, ids]) => { const day = P.HOME.find((x) => x.tab.toLowerCase() === d); return ids.flatMap((id) => [v.testWeeks[0], v.testWeeks[0] + 1].filter((w) => !P.moveDone(w, day, id, { ['tick-' + w + '-' + d + '-' + id]: 'yes', ['test-' + w + '-' + id]: 'yes' })).map((w) => w + '-' + d + '-' + id)); });
  check('online since ' + v.since + ', a tick from then does not count as all rounds: ' + lost.slice(0, 5).join(', '), !lost.length);
  const hidden = Object.keys(marks).filter((k) => !P.okDoc(k, { value: marks[k] })); check('online since ' + v.since + ', the page would not read: ' + hidden.slice(0, 5).join(', '), !hidden.length);
  check('a session gives fewer stars than before', P.STARS >= v.stars); check('10 stars are worth less than before', P.RATE >= v.rate);
}
const names = [P.WEEKS - 1, P.WEEKS].flatMap((w) => P.HOME.flatMap((d) => d.list.flatMap((id) => Array.from(P.roundsOf(w, d), (r) => P.tickKey(w, d, id) + r)))); check('the page would not read some of its own rounds', names.length > 0 && names.every((k) => P.okDoc(k, { value: 'yes' }) && /^tick-[1-9][0-9]?-[a-z]{3}-[a-z0-9]{2,20}$/.test(k)));
for (const d of P.HOME) for (const [id, old] of Object.entries(d.was || {})) for (const w of [1, 2]) { // an exercise that took the place of another one: what was done before counts, half of it counts as half, and the full test week keeps its stars
  const k = P.tickKey(w, d, old), day = d.tab.toLowerCase(), each = Object.fromEntries(Array.from({ length: d.rounds }, (_, i) => [k + (i + 1), 'yes']));
  check(w + '-' + day + '-' + old + ' does not count for ' + id, P.moveDone(w, d, id, { [k]: 'yes' }) && P.moveDone(w, d, id, each)); check('one round of ' + old + ' counts as all of ' + id, !P.moveDone(w, d, id, { [k + '1']: 'yes' }));
  const marks = {}; for (const x of P.HOME) { marks['ok-' + w + '-' + x.tab.toLowerCase()] = 'yes'; for (const t of P.testsOf(x)) if (!(x.was || {})[t]) marks['test-' + w + '-' + t] = 'yes'; } check('week ' + w + ' done before the swap gives fewer stars', P.weekState(w, marks).tests === P.isTest(w));
}
for (const w of P.TEST_WEEKS) for (const d of P.HOME) for (const id of d.list) { // until Dec 31, 2026 the test was round 1 and the round after it was saved as round 2. An exercise that was done then is still done, and half of it is still half
  const what = w + '-' + d.tab.toLowerCase() + '-' + id, t = 'test-' + w + '-' + id, k = 'tick-' + what, done = (marks) => P.moveDone(w, d, id, marks);
  check(what + ', done when the test was round 1, is not done any more', ['yes', 'no'].every((v) => done({ [t]: v, [k + '2']: 'yes' }) && done({ [t]: v, [k]: 'yes' }))); check(what + ' is done without the test or without the round', !done({ [t]: 'yes' }) && !done({ [k + '2']: 'yes' }) && !done({ [k]: 'yes' }));
}
const last = versions.at(-1), today = { weeks: P.WEEKS, testWeeks: Array.from(P.TEST_WEEKS), days: Object.fromEntries(Array.from(P.HOME).map((d) => [d.tab.toLowerCase(), Array.from(P.testsOf(d))])) };
check('the plan has other names than the last entry in test/online-names.json: add a new entry for it: ' + JSON.stringify(today), JSON.stringify(today) === JSON.stringify({ weeks: last.weeks, testWeeks: last.testWeeks, days: last.days }));
console.log('progress checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
