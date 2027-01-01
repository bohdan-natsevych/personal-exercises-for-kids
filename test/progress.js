// What was saved before there were plans must keep every star. test/online-names.json holds every version of the page that saved such entries. It is finished: never change an entry there, and never change src/old.js so that something fails here.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext(['cards', 'first', 'plans', 'old', 'store'].map((f) => src(f + '.js')).join('\n') + ';({ FIRST, OLD, oldDays, earnedIn, starsOf, recOf, dayOf, moveDone, okOld, take, store, leftFor })'), versions = JSON.parse(fs.readFileSync(path.join(__dirname, 'online-names.json'), 'utf8')), first = { id: 'first', ...P.FIRST };
let n = 0, bad = 0; const check = (what, ok) => { n++; if (!ok) { bad++; console.log('FAIL ' + what); } };
for (const v of versions) {
  const days = Object.keys(v.days), marks = {}, before = [];
  for (let w = 1; w <= v.weeks; w++) { // a child who does everything, checked after every week
    for (const d of days) {
      marks['done-' + w + '-' + d] = 'waiting'; marks['ok-' + w + '-' + d] = 'yes'; before.push('s-' + w + '-' + d); if (w === 1) check('online since ' + v.since + ', one confirmed session on ' + d, P.starsOf(P.earnedIn(first, P.oldDays({ ['ok-1-' + d]: 'yes' }))) === v.stars);
      if (v.testWeeks.includes(w)) for (const id of v.days[d]) marks['test-' + w + '-' + id] = 'yes';
    }
    before.push('b-' + w); if (v.testWeeks.includes(w)) before.push('t-' + w);
    const now = P.earnedIn(first, P.oldDays(marks)), gone = before.filter((i) => now[i] !== v.stars); check('online since ' + v.since + ', everything done up to week ' + w + ': these would be gone: ' + gone.join(', '), !gone.length);
  }
  const done = (marks, w, d, id) => { const all = P.oldDays(marks), day = P.dayOf(first, all, w, d); return P.moveDone(day, P.recOf(all, w, d), day.list.find((m) => m.id === id)); };
  const lost = Object.entries(v.days).flatMap(([d, ids]) => ids.flatMap((id) => [v.testWeeks[0], v.testWeeks[0] + 1].filter((w) => !done({ ['tick-' + w + '-' + d + '-' + id]: 'yes', ['test-' + w + '-' + id]: 'yes' }, w, d, id)).map((w) => w + '-' + d + '-' + id)));
  check('online since ' + v.since + ', a tick from then does not count as all rounds: ' + lost.slice(0, 5).join(', '), !lost.length);
  const hidden = Object.keys(marks).filter((k) => !P.okOld(k, { value: marks[k] })); check('online since ' + v.since + ', the page would not read: ' + hidden.slice(0, 5).join(', '), !hidden.length);
  const saved = Object.fromEntries(Object.entries(marks).map(([k, x]) => [k, { value: x }])); saved['paid-abc'] = { at: '2026-12-30', items: ['s-1-tue', 'b-1'], stars: 20, cents: 200 }; P.take({ saved, book: {} }); check('a payment from before does not count', P.starsOf(P.leftFor('first')) === before.length * v.stars - 20); check('10 stars are worth less than before', P.store.rate >= v.rate);
}
for (const w of Array.from(P.OLD.tests)) for (const d of Object.keys(P.OLD.list)) for (const id of P.OLD.list[d]) { // until Dec 31, 2026 the test was round 1 and the round after it was saved as round 2. An exercise that was done then is still done, and half of it is still half
  const what = w + '-' + d + '-' + id, t = 'test-' + w + '-' + id, k = 'tick-' + what, is = (marks) => { const all = P.oldDays(marks), day = P.dayOf(first, all, w, d); return P.moveDone(day, P.recOf(all, w, d), day.list.find((m) => m.id === id)); };
  check(what + ', done when the test was round 1, is not done any more', ['yes', 'no'].every((v) => is({ [t]: v, [k + '2']: 'yes' }) && is({ [t]: v, [k]: 'yes' }))); check(what + ' is done without the test or without the round', !is({ [t]: 'yes' }) && !is({ [k + '2']: 'yes' }) && !is({ [k]: 'yes' }));
}
const last = versions.at(-1); check('src/old.js is not the same as the last version in test/online-names.json', JSON.stringify([P.OLD.weeks, P.OLD.tests, P.OLD.list]) === JSON.stringify([last.weeks, last.testWeeks, last.days]));
console.log('progress checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
