// The cards of the collection and the steps under the drawings: all words there and short, and no light that only flashes.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext(src('rig.js') + src('moves.js') + src('cards.js') + ';({ M, STEPS, CARDS, GROUPS, draw })'), EX = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'old/page.js'), 'utf8') + ';EX'); let n = 0, bad = 0; const check = (what, ok) => { n++; if (!ok) { bad++; console.log('FAIL ' + what); } };
const shown = new Set(), cards = Object.entries(P.CARDS), mvOf = (id, f) => f.mv || P.CARDS[id].forms.full.mv || id, todo = cards.filter(([id, c]) => !P.M[mvOf(id, c.forms.full)]).map(([id]) => id); // shown: every drawing that a card can show large, with the names of its exercises
for (const [id, c] of cards) for (const f of [...Object.values(c.forms), ...Object.values(c.test || {})]) if (!todo.includes(id)) { check(id + ': a drawing that is not there: ' + f.mv, !!P.M[mvOf(id, f)]); shown.add(mvOf(id, f) + '|' + c.name); }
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
check('steps without a drawing on the page: ' + Object.keys(P.STEPS).filter((id) => ![...shown].some((k) => k.startsWith(id + '|'))), Object.keys(P.STEPS).every((id) => [...shown].some((k) => k.startsWith(id + '|'))));
// every card: complete, its numbers go somewhere, and a start position. A version whose drawing starts another way than the full one needs its own start
const first = (mv) => JSON.stringify(P.M[mv].keys[0].p), whole = (x) => typeof x === 'number' && x >= 0 && x % 1 === 0;
for (const [id, c] of cards) {
  const f = c.forms, say = (ok, what) => check(id + ': ' + what, ok);
  say(/^[a-z0-9]{2,20}$/.test(id), 'a name that can be saved'); say(!!P.GROUPS[c.group], 'a group'); say(c.pace.length < 3 && c.pace[0] > 0, 'a pace'); say(typeof c.gear === 'string', 'the equipment, or empty');
  for (const k of ['name', 'cue', 'miss', 'why', 'start']) say(!!c[k], 'no ' + k); for (const k of ['cue', 'miss', 'why', 'start', 'how', 'src', 'note']) if (c[k]) say(/[.]$/.test(c[k]) && !/[—–#]/.test(c[k]), k + ' is not a plain sentence: ' + c[k]);
  say(Object.keys(f).every((k) => ['full', 'hard', 'easy'].includes(k)) && !!f.full && !!f.easy, 'the usual and the easier version'); say(whole(f.easy.n) && f.easy.n <= f.full.n[0] && f.easy.n > 0, 'the easier version is not easier');
  for (const k of ['full', 'hard']) if (f[k]) { say(f[k].s.includes('#'), k + ' has no place for the number'); say(f[k].n.length === 2 && f[k].n.every(whole) && f[k].n[0] <= f[k].n[1], k + ' does not grow'); } if (f.hard) say(!!f.hard.name && f.hard.s !== f.full.s, 'the harder version has no name or is the same');
  say(!c.test === !c.how, 'a test and how to do it belong together'); for (const t of Object.values(c.test || {})) say(t.s.includes('#') && t.n.length === 2 && t.n.every(whole), 'test goals');
  for (const [k, x] of Object.entries(f)) { const text = x.start || c.start; say(text.length > 20 && text.length <= 140 && !/pass[eé]/i.test(text), k + ', how to start: ' + text); if (!todo.includes(id)) say(first(mvOf(id, x)) === first(mvOf(id, f.full)) || !!x.start, k + ': another drawing at the start, but the same words'); }
  if (c.db) say(!!P.M[c.db[0]], 'no drawing with a dumbbell');
}
check('two cards with the same name', new Set(cards.map(([, c]) => c.name)).size === cards.length); check('a group without cards', Object.keys(P.GROUPS).every((g) => cards.some(([, c]) => c.group === g)));
for (const [id, e] of Object.entries(EX)) { const c = P.CARDS[id]; check(id + ' is not the same in the collection as it was before there were plans', !!c && ['name', 'start', 'how', 'cue', 'miss', 'why', 'src', 'note'].every((k) => (c[k] || '').replace('club coach', 'coach') === (e[k] || '')) && JSON.stringify(c.db) === JSON.stringify(e.db)); }
console.log('step checks', n, 'failed', bad, '| cards', cards.length, 'still to draw', todo.length); process.exit(bad ? 1 : 0);
