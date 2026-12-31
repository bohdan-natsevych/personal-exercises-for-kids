/* What to do in a week, worked out from the marks. A mark is 'yes', 'no' or nothing; nothing counts as on plan. */
const testKey = (week, id) => 'test-' + week + '-' + id;
const fill = (a, p) => ({ text: a.s.replaceAll('#', a.n[p]), n: a.n[p], mv: a.mv, start: a.start });
function amountFor(id, week, marks) {
  const e = EX[id]; let step = 0, held = null, now = null;
  for (let b = 0; b < 3; b++) {
    if (marks[testKey(TEST_WEEKS[b], id)] === 'no') held = b ? now : fill(e.easy, 0); else { step++; held = null; }
    for (let p = 0; p < 3; p++) {
      const w = TEST_WEEKS[b] + p + (b ? 1 : 0);
      now = held || fill(e.b[step - 1], p);
      if (w === week || (p === 2 && week === TEST_WEEKS[b + 1])) return Object.assign({ held: !!held }, now, { mv: now.mv || e.mv || id });
    }
  }
}
function goalFor(id, week, marks) {
  const e = EX[id], i = TEST_WEEKS.indexOf(week); let step = 0;
  for (let k = 0; k < i; k++) if (marks[testKey(TEST_WEEKS[k], id)] !== 'no') step++;
  return { text: e.t[step], mv: (e.tmv && e.tmv[step]) || e.mv || id, again: i > 0 && marks[testKey(TEST_WEEKS[i - 1], id)] === 'no' };
}
const isTest = (w) => TEST_WEEKS.includes(w), testsOf = (d) => d.list || []; // in a test week every exercise of the day has a test
const allTests = () => DAYS.flatMap(testsOf);

/* Stars. Nothing is counted up and saved: what she earned comes from the confirmed sessions, what is paid from the payments. */
const HOME = DAYS.filter((d) => d.kind === 'home'), sid = (w, d) => w + '-' + d.tab.toLowerCase();
/* What makes an exercise done: its rounds, and in a test week the test and then one round. The test is marked by its answer. A round has its own mark, the name of the exercise with the number of the round behind it.
   The round of a test week has number 2, because the test was counted as round 1 before: what is saved from then still counts.
   A mark without a number means all rounds. The page saved only that one before every round had its own mark, so it always counts. */
const tickKey = (w, d, id) => 'tick-' + sid(w, d) + '-' + id;
const roundsOf = (w, d) => isTest(w) ? [2] : Array.from({ length: d.rounds }, (_, i) => i + 1); // their numbers
const oldKey = (w, d, id) => d.was && d.was[id] ? tickKey(w, d, d.was[id]) : ''; // the marks of the exercise that stood here before
const ticked = (k, r, marks) => !!(k && (marks[k] || marks[k + r]));
const roundDone = (w, d, id, r, marks) => ticked(tickKey(w, d, id), r, marks) || ticked(oldKey(w, d, id), r, marks);
const testDone = (w, d, id, marks) => !!marks[testKey(w, id)] || ticked(oldKey(w, d, id), 1, marks); // the exercise before a swap had no test, so its round 1 stands for it
const moveDone = (w, d, id, marks) => (!isTest(w) || testDone(w, d, id, marks)) && roundsOf(w, d).every((r) => roundDone(w, d, id, r, marks));

function sessionState(w, d, marks) { // open, back (sent back), wait (for a parent), ok (confirmed), rest (excused)
  const ok = marks['ok-' + sid(w, d)], done = marks['done-' + sid(w, d)];
  return ok === 'yes' ? 'ok' : ok === 'excused' ? 'rest' : done === 'waiting' ? 'wait' : done === 'back' ? 'back' : 'open';
}
const testsDone = (w, d, marks) => testsOf(d).every((id) => marks[testKey(w, id)] || (d.was && d.was[id])); // a session from before a swap has no answer for the new exercise. A newer one can't be sent without it
function weekState(w, marks) {
  const st = HOME.map((d) => sessionState(w, d, marks)), n = (x) => st.filter((s) => s === x).length, settled = n('ok') + n('rest') === 3, bonus = settled && n('ok') > 0;
  return { st, ok: n('ok'), wait: n('wait'), sent: n('ok') + n('rest') + n('wait'), settled, bonus, tests: bonus && isTest(w) && HOME.every((d, i) => st[i] !== 'ok' || testsDone(w, d, marks)) };
}
function earnedItems(marks) { // each item is worth STARS: s = session, b = full week, t = every test
  const out = [];
  for (let w = 1; w <= WEEKS; w++) { const s = weekState(w, marks); HOME.forEach((d, i) => { if (s.st[i] === 'ok') out.push('s-' + sid(w, d)); }); if (s.bonus) out.push('b-' + w); if (s.tests) out.push('t-' + w); }
  return out;
}
function toPay(marks, payments) { const paid = new Set(payments.flatMap((p) => p.items)); return earnedItems(marks).filter((i) => !paid.has(i)); } // a payment covers its items, so a double tap changes nothing
const starsOf = (items) => items.length * STARS, centsOf = (stars, rate) => Math.round(stars * rate / 10), money = (cents) => 'C$' + (cents / 100).toFixed(2);
function currentWeek(marks) { let last = 0; for (let w = 1; w <= WEEKS; w++) if (weekState(w, marks).st.some((s) => s !== 'open') || Object.keys(marks).some((k) => k.startsWith('tick-' + w + '-'))) last = w; return !last ? 1 : weekState(last, marks).sent === 3 ? Math.min(last + 1, WEEKS) : last; }
const payId = (items) => { let a = 2166136261, b = 5381; for (const c of items.slice().sort().join()) { a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; b = (Math.imul(b, 33) + c.charCodeAt(0)) >>> 0; } return 'paid-' + a.toString(36) + b.toString(36); }; // the same sessions give the same payment
