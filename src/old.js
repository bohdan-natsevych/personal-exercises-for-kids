/* What was saved before there were plans: one small entry for every tick, answer and confirmation. These entries are only read, never changed.
   Here they become records of days, as if they had been made with the first plan. A day that gets a new mark is saved as a new record from then on. */
const OLD = { rate: 100, weeks: 12, tests: [1, 4, 8, 12], rounds: { tue: 3, fri: 2, sun: 3 }, was: { fri: { wallsit: 'passetoe' } }, // was: this exercise took the place of another one, and what was marked for that one counts
  list: { tue: ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank'], fri: ['onerise', 'lunge', 'lean', 'leglifts', 'squatjump', 'hopfreeze', 'wallsit'], sun: ['passetoe', 'arabesque', 'halfturn', 'throwcatch', 'eyes', 'tiptoe', 'vsit'] } };
const OLD_DAY = '(tue|fri|sun)', OLD_KINDS = [
  [/^test-\d+-[a-z]+$/, (v) => v.value === 'yes' || v.value === 'no'], [new RegExp('^tick-\\d+-' + OLD_DAY + '-[a-z]+\\d?$'), (v) => v.value === 'yes'],
  [new RegExp('^done-\\d+-' + OLD_DAY + '$'), (v) => v.value === 'waiting' || v.value === 'back'], [new RegExp('^ok-\\d+-' + OLD_DAY + '$'), (v) => v.value === 'yes' || v.value === 'excused'],
  [/^paid-[a-z0-9]+$/, (v) => Array.isArray(v.items) && v.items.every((i) => typeof i === 'string') && num(v.cents) && num(v.stars) && typeof v.at === 'string'],
  [/^rate$/, (v) => num(v.cents) && v.cents > 0], [/^pin$/, (v) => typeof v.salt === 'string' && typeof v.hash === 'string']];
function oldDays(marks) {
  const out = {};
  for (let w = 1; w <= OLD.weeks; w++) for (const d of Object.keys(OLD.list)) {
    const rec = { moves: {} }, test = OLD.tests.includes(w), key = w + '-' + d, ok = marks['ok-' + key], sent = marks['done-' + key]; let tested = true;
    for (const id of OLD.list[d]) {
      const before = (OLD.was[d] || {})[id], ticked = (n) => [id, before].some((x) => x && (marks['tick-' + key + '-' + x] || marks['tick-' + key + '-' + x + n])), m = {}, r = {}; // a tick without a number means all rounds
      if (test) { if (ticked(2)) r[1] = true; } else for (let n = 1; n <= OLD.rounds[d]; n++) if (ticked(n)) r[n] = true; // in a test week the round had number 2
      const t = test && marks['test-' + w + '-' + id]; if (t) m.t = t; else if (test && before && (marks['tick-' + key + '-' + before] || marks['tick-' + key + '-' + before + 1])) m.t = 'done'; // the exercise before had no test
      if (test && !t && !before) tested = false;
      if (Object.keys(r).length) m.r = r; if (m.r || m.t) rec.moves[id] = m;
    }
    if (ok === 'yes' || ok === 'excused') rec.ok = ok; if (sent === 'waiting' || sent === 'back') rec.sent = sent;
    if (rec.ok === 'yes') rec.gave = { moves: 0, passed: 0, day: 10, week: 10, tests: test ? 10 : 0, tested, days: Object.keys(OLD.list) };
    if (rec.ok || rec.sent || Object.keys(rec.moves).length) out[key] = rec;
  }
  const answer = answersIn(out); for (const k in out) { const [w, d] = k.split('-'); out[k].copy = dayFor(FIRST, d, +w, answer); }
  return out;
}
const oldPayment = (p) => ({ ...p, items: Object.fromEntries(p.items.map((k) => [k, 10])) }); // each thing was 10 stars
