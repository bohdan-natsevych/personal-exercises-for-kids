// The steps under the drawings: there for every exercise, short, without its name, and no light that only flashes.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext(src('rig.js') + src('moves.js') + src('plan.js') + ';({ M, STEPS, EX, draw })'); let n = 0, bad = 0; const check = (what, ok) => { n++; if (!ok) { bad++; console.log('FAIL ' + what); } };
const shown = new Set(); // every drawing that a card can show large, with the names of its exercises
for (const [id, e] of Object.entries(P.EX)) for (const mv of [e.mv || id, ...[...e.b, e.easy].map((a) => a.mv), ...(e.tmv || [])]) if (mv) shown.add(mv + '|' + e.name);
for (const key of shown) {
  const [mv, name] = key.split('|'), s = P.STEPS[mv], m = P.M[mv]; check(mv + ' has steps', !!s); if (!s) continue;
  check(mv + ': 2 to 4 steps', s.say.length >= 2 && s.say.length <= 4); check(mv + ': no step twice', new Set(s.say).size === s.say.length);
  for (const t of s.say) { check(mv + ', too long: ' + t, t.length <= 40); check(mv + ', holds the name of the exercise: ' + t, !t.toLowerCase().includes(name.toLowerCase()) && !/pass[eé]/i.test(t)); }
  check(mv + ': lights up its steps, or has tips without an order', !!s.lit !== !!s.tips); if (!s.lit) continue;
  const parts = m.keys.flatMap((k) => [k.hold, k.move]), runs = []; check(mv + ': a light for every part of the drawing', s.lit.length === parts.length && s.lit.every((i) => i in s.say) && new Set(s.lit).size === s.say.length);
  s.lit.forEach((i, k) => { if (runs.length && runs.at(-1).i === i) runs.at(-1).t += parts[k]; else runs.push({ i, t: parts[k] }); });
  if (runs.length > 1 && runs[0].i === runs.at(-1).i) runs[0].t += runs.pop().t;
  for (const r of runs) check(mv + ', lights up for only ' + r.t.toFixed(2) + ' s: ' + s.say[r.i], r.t >= 0.999);
}
// a start position on every card. A step whose drawing starts another way than the full version needs its own one
for (const [id, e] of Object.entries(P.EX)) {
  const first = (mv) => JSON.stringify(P.M[mv || e.mv || id].keys[0].p);
  for (const [k, a] of [['the full version', e], ...e.b.map((x, i) => ['step ' + (i + 1), x]), ['the easier one', e.easy]]) {
    const text = a.start || e.start || ''; check(id + ', ' + k + ': says how to start', text.length > 20 && text.length <= 140 && text.endsWith('.') && !/pass[eé]/i.test(text));
    if (a !== e) check(id + ', ' + k + ': another drawing at the start, but the same words', first(a.mv) === first() || !!a.start);
  }
}
check('steps without a drawing on the page: ' + Object.keys(P.STEPS).filter((id) => ![...shown].some((k) => k.startsWith(id + '|'))), Object.keys(P.STEPS).every((id) => [...shown].some((k) => k.startsWith(id + '|'))));
console.log('step checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
