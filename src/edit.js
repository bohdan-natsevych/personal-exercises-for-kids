/* The editor. It changes a copy of the plan, and only Save puts it on the page. What is not saved yet stays in this browser.
   Everything on a day counts for the weeks that are chosen at the top of the days: some weeks, and then only these change, or all weeks, which also replaces what single weeks have. */
let draft = null; // plan: the copy, base: the plan as it was, undo: the copies before each change, weeks (the ticked ones, none means all weeks) and day: what is shown, sub: an open part (numbers of an exercise, or the exercises to add)
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
function change(steps, weeks, none, set) { // { 1: 30 } with 20 in week 5 gives { 1: 30, 5: 20, 6: 30 }, and with 20 in all weeks { 1: 20 }
  const out = copyOf(steps || {}), fix = (w) => { if (out[w] === undefined) out[w] = copyOf({ v: since(out, w, none) }).v; }; fix(1); for (const w of weeks) { fix(w); fix(w + 1); }
  for (const k in out) if (!weeks.length || weeks.includes(+k)) out[k] = set(out[k]); return packed(out);
}
const spread = (a, b, k) => Array.from({ length: k }, (_, i) => Math.round(k < 2 ? a : a + (b - a) * i / (k - 1)));
function activeWeeks(p, id) { const l = everyWeek(p).filter((w) => daysWith(p, id, w).length); return l.length ? l : everyWeek(p); }
function fillWeeks(p, id, first, last, weeks) { // grows evenly from the first number to the last. A test week has the number of the week before
  const x = p.moves[id], at = activeWeeks(p, id).filter((w) => weeks.includes(w)), grow = at.filter((w, i) => !i || !p.tests.includes(w)), line = spread(first, last, grow.length); x.n = everyWeek(p).map((w) => x.n[Math.min(w, x.n.length) - 1]); let now = first;
  for (const w of at) { const i = grow.indexOf(w); if (i >= 0) now = line[i]; x.n[w - 1] = now; } if (at.at(-1) === activeWeeks(p, id).at(-1)) for (let w = at.at(-1) + 1; w <= p.weeks; w++) x.n[w - 1] = now; // for when it goes on longer later
}
function fillGoals(p, id, first, last) { // without a test week there is nothing to fill, and then it is not "no test"
  const at = p.tests.filter((w) => w <= p.weeks && daysWith(p, id, w).length).sort((a, b) => a - b), line = spread(first, last, at.length); if (at.length) p.moves[id].test = Object.fromEntries(at.map((w, i) => [w, line[i]])); else delete p.moves[id].test;
}
function newMove(p, id) { // what the collection fills in. All of it can be changed
  const c = cardOf(id), f = c.forms, x = p.moves[id] = { n: [f.full.n[0]], stars: 1 }; if (f.easy) x.easy = f.easy.n; if (c.db) x.db = true;
  fillWeeks(p, id, f.full.n[0], f.full.n.at(-1), everyWeek(p)); if (c.test && p.tests.length) fillGoals(p, id, ...ownGoals(id, x));
}
/* Another unit: the numbers of the collection, turned into the new one by the time they take. They are only a start, like all that is filled in */
function turned(id, as, n) { // 30 seconds are about 10 repeats. Seconds stay as they are when only "each side" is new
  const c = cardOf(id), own = unitIn(c.forms.full.s); if (!as || as.split(' ')[0] === own.split(' ')[0]) return n; return Math.max(1, Math.round(secondsOf(c.pace, n) / paceOf(id, as)[0]));
}
function ownGoals(id, x) { // the first and the last goal
  const c = cardOf(id), f = c.forms, t = c.test.full, own = [t.n[0], t.n.at(-1)]; if (!x.testAs) return own;
  return unitIn(t.s) === unitIn(f.full.s) ? own.map((n) => turned(id, x.testAs, n)) : [f.full.n[0], f.full.n.at(-1)].map((n) => Math.round(turned(id, x.testAs, n) * 1.3)); // a test that is counted in its own way says nothing about the new unit: about a third more than in a round
}
function fillOwn(p, id) { // the numbers of the collection in all weeks, the harder version has its own
  const x = p.moves[id], f = cardOf(id).forms, t = (n) => turned(id, x.as, n), h = +hardFrom(x.f), first = activeWeeks(p, id)[0];
  if (f.easy) x.easy = t(f.easy.n); if (h > first || !h) fillWeeks(p, id, t(f.full.n[0]), t(f.full.n.at(-1)), everyWeek(p).filter((w) => !h || w < h)); if (h) fillWeeks(p, id, t(f.hard.n[0]), t(f.hard.n.at(-1)), everyWeek(p).filter((w) => w >= h));
}
const hasGoals = (x) => Object.keys(x.test || {}).length > 0;
function countIn(p, id, as) { // a test that is counted like the exercise follows. Another one, like cm to the floor, stays, and both can be changed by themselves
  const x = p.moves[id], c = cardOf(id); if (as) x.as = as; else delete x.as; fillOwn(p, id); if (c.test && unitIn(c.test.full.s) === unitIn(c.forms.full.s)) testIn(p, id, as);
}
function testIn(p, id, as) { const x = p.moves[id]; if (as) x.testAs = as; else delete x.testAs; if (hasGoals(x)) fillGoals(p, id, ...ownGoals(id, x)); }
const warmItem = (id) => ({ id, n: cardOf(id).forms.full.n[0] });
const newDay = () => ({ title: {}, rounds: { 1: 2 }, rest: { 1: 30 }, full: { 1: 2 }, warm: {}, list: {} });
const newPlan = (userId) => ({ id: newId(), user: userId, name: 'New plan', weeks: 8, tests: [], hold: true, week: {}, bonus: { week: 10, tests: 10, passed: 0 }, days: {}, moves: {} });
/* Numbers and goals that nobody has changed are filled in again when the weeks or the test weeks change */
function filled(p, id) { const q = { ...p, moves: { ...p.moves, [id]: { ...p.moves[id] } } }, x = q.moves[id]; if (cardOf(id).test && (!x.test || hasGoals(x))) fillGoals(q, id, ...ownGoals(id, x)); fillOwn(q, id); return x; }
function refit(p, what, ids, run) { // what: n for the numbers, test for the goals
  const as = (x, w) => JSON.stringify(w === 'n' ? everyWeek(p).map((k) => x.n[Math.min(k, x.n.length) - 1]) : x.test), own = ids.filter((id) => p.moves[id] && cardOf(id)).map((id) => [id, what.filter((w) => as(p.moves[id], w) === as(filled(p, id), w))]);
  run(); for (const [id, same] of own) { const y = filled(p, id); for (const w of same) if (y[w]) p.moves[id][w] = y[w]; else delete p.moves[id][w]; }
}
function setTest(p, w, on) { // a new test week gets goals between the ones beside it. An empty test means that the exercise has none, also in a new test week
  refit(p, ['test'], Object.keys(p.moves), () => {
    p.tests = p.tests.filter((t) => t !== w).concat(on ? w : []).sort((a, b) => a - b);
    for (const id in p.moves) { const x = p.moves[id], c = cardOf(id); if (!on) { if (x.test) { delete x.test[w]; if (!hasGoals(x)) delete x.test; } continue; } if (!c.test || (x.test && !hasGoals(x))) continue;
      const t = x.test || {}, at = Object.keys(t).map(Number), a = Math.max(...at.filter((k) => k < w)), b = Math.min(...at.filter((k) => k > w)); x.test = { ...t, [w]: !at.length ? ownGoals(id, x)[0] : !(a in t) ? t[b] : !(b in t) ? t[a] : Math.round(t[a] + (t[b] - t[a]) * (w - a) / (b - a)) }; }
  });
}
function setDay(p, d, w, on) { p.week[d] = change(p.week[d], w, 'off', () => on ? 'home' : 'off'); if (on && !p.days[d]) p.days[d] = newDay(); } // a training day or not
const setOn = (p, d, k, w, none, set) => { p.days[d][k] = change(p.days[d][k], w, none, set); };
function addMove(p, d, id, w) { const put = () => setOn(p, d, 'list', w, [], (l) => l.includes(id) ? l : [...l, id]); if (w.length) put(); else refit(p, ['n', 'test'], [id], put); if (!p.moves[id]) newMove(p, id); else if (!p.moves[id].test && cardOf(id).test && p.tests.length) fillGoals(p, id, ...ownGoals(id, p.moves[id])); }
const dropMove = (p, d, id, w) => setOn(p, d, 'list', w, [], (l) => l.filter((x) => x !== id));
const swapIn = (l, a, b) => l.includes(a) && l.includes(b) ? l.map((x) => x === a ? b : x === b ? a : x) : l;
/* the warm-up: its minutes follow from what is on it, until a parent changes them */
const timed = (x) => x.list.length ? { ...x, minutes: clamp(Math.round(x.rounds * x.list.reduce((a, i) => a + secondsOf(paceOf(i.id, i.as), i.n), 0) / 60), 1, 60) } : null, onWarm = (x, id) => x ? x.list.find((i) => i.id === id) : undefined;
const addWarm = (p, d, item, w) => setOn(p, d, 'warm', w, null, (x) => onWarm(x, item.id) ? x : timed({ rounds: 2, ...x, list: [...(x ? x.list : []), item] }));
const dropWarm = (p, d, id, w) => setOn(p, d, 'warm', w, null, (x) => onWarm(x, id) ? timed({ ...x, list: x.list.filter((i) => i.id !== id) }) : x);
const setWarm = (p, d, id, w, item) => setOn(p, d, 'warm', w, null, (x) => onWarm(x, id) ? timed({ ...x, list: x.list.map((i) => i.id === id ? item : i) }) : x);
const swapWarm = (p, d, a, b, w) => setOn(p, d, 'warm', w, null, (x) => x && { ...x, list: swapIn(x.list.map((i) => i.id), a, b).map((id) => onWarm(x, id)) });
const EMPTY = { title: '', rounds: 3, rest: 30, full: 0, warm: null, list: [] }, valueIn = (p, d, k, w) => since(p.days[d] && p.days[d][k], w, EMPTY[k]);
function copyDay(p, d, to, weeks) { // in place of what was on that day
  if (!weeks.length || !p.days[to]) p.days[to] = copyOf(p.days[d]); else for (const k in EMPTY) for (const w of weeks) setOn(p, to, k, [w], EMPTY[k], () => copyOf({ v: valueIn(p, d, k, w) }).v); setDay(p, to, weeks, true);
}
function tidy(p) { // as it is saved: nothing that is not used
  const used = new Set(Object.values(p.days).flatMap((d) => Object.values(d.list || {}).flat())), out = copyOf(p); for (const id in out.moves) if (!used.has(id)) delete out.moves[id];
  out.tests = out.tests.filter((w) => w <= out.weeks); for (const d in out.days) if (!Object.values(out.days[d].list || {}).some((l) => l.length) && !everyWeek(out).some((w) => trains(out, d, w))) delete out.days[d]; out.name = out.name.trim() || 'Plan'; return out;
}

/* fields */
const LABEL = (text, ...fields) => { const l = el('div', 'field'); l.append(el('span', 'label', text), ...fields); return l; };
function numberField(value, name, min, max, done, step) { // - 3 +
  const box = el('span', 'stepper'), i = el('input', 'pin'), put = (n) => { const v = clamp(Math.round(n), min, max); i.value = v; if (v !== now) { now = v; done(v); } }; let now = value; i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 4; i.value = value; i.setAttribute('aria-label', name);
  i.addEventListener('change', () => { const n = parseInt(i.value, 10); if (n >= 0) put(n); else i.value = now; }); const b = (t, s, label) => { const x = push('', t, () => put(now + s * (step || 1))); x.setAttribute('aria-label', label + ', ' + name); return x; };
  box.append(b('\u2212', -1, 'Less'), i, b('+', 1, 'More')); return box;
}
function plainNumber(value, name, min, max, done) { const i = el('input', 'pin slim'); i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 4; i.value = value; i.setAttribute('aria-label', name); let now = value; i.addEventListener('change', () => { const n = parseInt(i.value, 10); if (n >= 0) { const v = clamp(n, min, max); i.value = v; if (v !== now) { now = v; done(v); } } else i.value = now; }); return i; }
function toggle(text, on, done) { const b = push('chip', text, () => done(!on)); b.setAttribute('aria-pressed', on); return b; }
function tickBox(text, on, done) { const l = el('label', 'check'), i = el('input'); i.type = 'checkbox'; i.checked = on; i.addEventListener('change', () => done(i.checked)); l.append(i, el('span', '', text)); return l; }
const chipRow = (name, ...chips) => { const r = el('div', 'chips wrap-on'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name); r.append(...chips); return r; };

let paintDraft = () => {}, fresh = []; // fresh: what to refresh when a number changes
const keepDraft = () => memo.set('draft', draft && draft.undo.length ? JSON.stringify({ base: draft.base, plan: draft.plan }) : '');
function edit(change, redraw) { draft.undo.push(JSON.stringify(draft.plan)); if (draft.undo.length > 60) draft.undo.shift(); change(draft.plan); keepDraft(); if (redraw) paintDraft(); else for (const f of fresh) f(); }
const onDraft = (f) => { fresh.push(f); f(); };
function goEdit(p, unsaved) {
  const days = store.days[p.id] || {}, base = JSON.stringify(plain(p)), begun = Object.values(days).some(touched); let kept = null; try { kept = JSON.parse(memo.get('draft') || 'null'); if (kept && kept.plan) { kept.plan = modern(kept.plan); kept.base = JSON.stringify(modern(JSON.parse(kept.base))); } } catch { /* then there is nothing to go on with */ }
  draft = { id: p.id, at: p.at, base, plan: copyOf(p), undo: [], unsaved: !!unsaved, begun, weeks: [], day: '', sub: null, asked: kept && kept.plan && (unsaved ? kept.plan.user === p.user && !store.plans.some((x) => x.id === kept.plan.id) : kept.plan.id === p.id && kept.base === base) ? kept.plan : null };
  draft.day = WEEK.find((d) => everyWeek(p).some((w) => trains(p, d, w))) || ''; place = 'edit'; week = 0; live = []; clearPlayers(); const box = el('div', 'edit'); let shown = '';
  main.replaceChildren(box); paintDraft = () => { clearPlayers(); fresh = []; box.replaceChildren(...(draft.sub ? SUBS[draft.sub.what]() : editView()), ...(draft.sub ? [] : [saveBar()])); };
  onMarks(() => { const g = gate(); if (g === shown) return; shown = g; if (g === 'open') paintDraft(); else { clearPlayers(); box.replaceChildren(el('h2', '', 'Change the plan'), ...PARTS[g]()); } });
  paintTop(); scrollTo(0, main.offsetTop);
}
const openSub = (sub) => { draft.sub = { ...sub, back: scrollY }; paintDraft(); scrollTo(0, main.offsetTop); }, closeSub = () => { const y = draft.sub.back; draft.sub = null; paintDraft(); scrollTo(0, y); };
const closeEdit = () => { draft = null; fresh = []; memo.set('draft', ''); goParent(); };
function saveBar() {
  const bar = el('div', 'savebar'), say = el('p', 'quiet'), undo = push('btn slim', 'Undo', () => { if (!draft.undo.length) return; draft.plan = JSON.parse(draft.undo.pop()); keepDraft(); paintDraft(); });
  const go = push('btn main', 'Save plan', async () => { if (!isOpen()) return store.change(); const p = tidy(draft.plan), old = draft.unsaved ? null : JSON.parse(draft.base), id = draft.id; if (await savePlan(p, {})) { if (old && JSON.stringify(old) !== JSON.stringify(plain(p))) keepVersion(id, old); closeEdit(); } else say.textContent = 'Not saved. Try again.'; }), dirty = () => draft.unsaved || draft.undo.length > 0;
  const stop = el('span'); say.setAttribute('role', 'status'); bar.append(go, undo, stop, say);
  onDraft(() => { undo.disabled = !draft.undo.length; stop.replaceChildren(dirty() ? sureButton('Cancel', 'Lose the changes?', closeEdit, 'btn slim') : push('btn slim', 'Close', closeEdit)); }); return bar;
}

function editView() {
  const p = draft.plan, name = textField(p.name, 'Name of the plan'); name.addEventListener('change', () => edit((x) => { x.name = name.value.trim() || x.name; }));
  const ask = draft.asked ? [panel('Changes that were not saved', el('p', 'lead', 'You changed this plan before and did not save it.'), form(push('btn main slim', 'Go on with them', () => { const k = draft.asked; draft.asked = null; edit((x) => { for (const q in x) delete x[q]; Object.assign(x, k); }, true); }), push('btn slim', 'Throw them away', () => { draft.asked = null; memo.set('draft', ''); paintDraft(); })))] : [];
  return [el('h2', '', draft.unsaved ? 'New plan' : 'Change the plan'), ...ask, weeksPanel(name), testsPanel(), daysPanel(), ...(hasStars() ? [bonusPanel()] : []), ...(draft.unsaved ? [] : [versionsPart()])];
}
const keepVersion = (id, doc) => store.online.keep(id + '-' + Date.now(), { plan: id, at: new Date().toISOString(), doc }).catch(() => {}); // the new plan is saved already, so nothing waits for this
const timeWords = (iso) => new Date(iso).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
function versionsPart() {
  return panel('Earlier versions', more('Show them', () => {
    const list = el('ul', 'rows'), say = el('p', 'quiet', 'Loading'), id = draft.id;
    store.online.kept(id).then((all) => { const l = all.map((v) => ({ ...v, doc: v.doc && modern(v.doc) })).filter((v) => v.doc && okPlan(v.doc)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30); say.textContent = l.length ? '' : 'None yet. Each time you save, the plan as it was before is kept here.'; say.hidden = !!l.length;
      list.append(...l.map((v) => parentRow('Until ' + timeWords(v.at), v.doc.name + ': ' + many(v.doc.weeks, 'week') + ', ' + many(Object.keys(v.doc.moves).length, 'exercise'), push('btn slim', 'Bring back', () => { edit((x) => { for (const k in x) if (k !== 'id') delete x[k]; Object.assign(x, copyOf(v.doc)); }, true); scrollTo(0, main.offsetTop); })))); }, () => { say.textContent = 'They could not be loaded. Check the internet.'; });
    return [say, list];
  }));
}
function weeksPanel(name) {
  const p = draft.plan; return panel('The plan', LABEL('Name', name), LABEL('Weeks', numberField(p.weeks, 'Weeks', 1, 52, (n) => edit((x) => { const more = () => { x.weeks = n; }; if (draft.begun) more(); else refit(x, ['n', 'test'], Object.keys(x.moves), more); draft.weeks = draft.weeks.filter((w) => w <= n); }, true))));
}
function testsPanel() {
  const p = draft.plan; return panel('Test weeks', chipRow('Test weeks', ...everyWeek(p).map((w) => toggle(String(w), p.tests.includes(w), (on) => edit((x) => setTest(x, w, on), true)))),
    tickBox('One round less in test weeks', !!p.fewer, (on) => edit((x) => { if (on) x.fewer = true; else delete x.fewer; }, true)),
    LABEL('\u201cNot yet\u201d test exercises', chipRow('Not yet test exercises', toggle('Numbers wait until the next test', p.hold, () => edit((x) => { x.hold = true; }, true)), toggle('Numbers go on', !p.hold, () => edit((x) => { x.hold = false; }, true)))));
}
function weekWords(list) { // [1, 2, 3, 5] gives weeks 1 to 3 and 5
  const runs = []; for (const w of list) { const last = runs.at(-1); if (last && last[1] === w - 1) last[1] = w; else runs.push([w, w]); } return (list.length === 1 ? 'week ' : 'weeks ') + and(runs.flatMap(([a, b]) => a === b ? [a] : b === a + 1 ? [a, b] : [a + ' to ' + b]));
}
const ticked = () => draft.weeks.length ? draft.weeks : everyWeek(draft.plan), inAll = (p, list) => list.length === p.weeks;
function byValue(weeks, f) { const m = new Map(); for (const w of weeks) { const k = JSON.stringify(f(w)); m.set(k, [...(m.get(k) || []), w]); } return [...m].map(([k, l]) => [JSON.parse(k), l]).sort((a, b) => b[1].length - a[1].length || a[1][0] - b[1][0]); } // what most weeks have comes first
const onlyIn = (weeks, has) => { const l = weeks.filter(has); return l.length === weeks.length ? '' : 'only ' + weekWords(l); };
function stepped(d, k, name, unit, field) { // a field for the ticked weeks. It shows what most of them have, and says which ones differ
  const all = byValue(ticked(), (w) => valueIn(draft.plan, d, k, w)), now = all[0][0], put = (v, redraw) => edit((x) => setOn(x, d, k, draft.weeks, EMPTY[k], () => v), redraw);
  return LABEL(name, field(now, (v) => put(v, all.length > 1)), ...(unit ? [el('span', '', unit)] : []), ...(all.length > 1 ? [el('span', 'quiet', capital(all.slice(1).map(([v, l]) => weekWords(l) + ': ' + (v === '' ? 'no name' : v)).join(', ')) + '.'), push('btn slim', 'Same in ' + (draft.weeks.length ? 'these' : 'all') + ' weeks', () => put(now, true))] : []));
}
const scopeWords = () => draft.weeks.length ? weekWords(draft.weeks) : 'all weeks';
function weekChips() { // all weeks, or the ticked ones
  const p = draft.plan, pickWeeks = (l) => { draft.weeks = l.length === p.weeks ? [] : l.sort((a, b) => a - b); paintDraft(); };
  return LABEL('Weeks to change', chipRow('Weeks to change', toggle('All weeks', !draft.weeks.length, () => pickWeeks([])), ...everyWeek(p).map((w) => { const on = draft.weeks.includes(w), b = toggle(String(w), on, () => pickWeeks(on ? draft.weeks.filter((x) => x !== w) : [...draft.weeks, w])); b.setAttribute('aria-label', 'Week ' + w); return b; })),
    el('span', 'quiet', (draft.weeks.length ? 'Only ' + weekWords(draft.weeks) + (draft.weeks.length > 1 ? ' change.' : ' changes.') : 'Every week changes, also one that you changed by itself.') + (draft.begun ? ' A day that was started keeps its exercises.' : '')));
}
function daysPanel() {
  const p = draft.plan, weeks = ticked(), on = (x) => weeks.some((w) => trains(p, x, w)), open = WEEK.filter(on), nav = el('nav', 'days still'); if (!open.includes(draft.day)) draft.day = open[0] || ''; const d = draft.day; nav.setAttribute('aria-label', 'Days');
  const out = [weekChips(), LABEL('Training days', chipRow('Training days', ...WEEK.map((x) => { const b = toggle(tabOf(x), on(x), (v) => edit((q) => { setDay(q, x, draft.weeks, v); if (v) draft.day = x; }, true)); b.setAttribute('aria-label', DAYS[x]); return b; })), ...open.map((x) => [x, onlyIn(weeks, (w) => trains(p, x, w))]).filter(([, t]) => t).map(([x, t]) => el('span', 'quiet', DAYS[x] + ': ' + t + '.')))];
  if (!d) return panel('Days', ...out); const idsOn = (x) => [...new Set(weeks.flatMap((w) => idsIn(p, x, w)))];
  nav.append(...open.map((x) => { const b = push('home', undefined, () => { draft.day = x; paintDraft(); }), n = idsOn(x).length; b.append(tabOf(x), el('span', '', String(n))); if (x === d) b.setAttribute('aria-current', 'true'); b.setAttribute('aria-label', DAYS[x] + ', ' + many(n, 'exercise')); return b; }));
  const named = (v, done) => { const i = textField(v, 'Name of the day'); i.placeholder = 'like strong core'; i.addEventListener('change', () => done(i.value.trim())); return i; }, count = (name, min, max, by) => (v, done) => numberField(v, name, min, max, done, by);
  const sum = el('p', 'meta'), one = weeks.find((w) => homeIn(p, d, w)) || weeks[0]; onDraft(() => { const x = dayFor(draft.plan, d, one, () => {}), n = x.list.reduce((a, m) => a + m.stars, 0) + x.full; sum.textContent = x.list.length ? 'Week ' + one + ': about ' + minutesOf(x) + ' minutes' + (hasStars() ? ', up to ' + many(n, 'star') : '') + '.' : 'No exercises yet.'; });
  const ids = idsOn(d), list = el('ol', 'plan-list'); list.append(...ids.map((id, i) => moveRow(d, id, i, ids)));
  const fields = el('div', 'fields'), rounds = stepped(d, 'rounds', 'Rounds', '', count('Rounds', 1, 10)), less = p.fewer ? weeks.filter((w) => isTest(p, w) && valueIn(p, d, 'rounds', w) > 1) : []; if (less.length) rounds.append(el('span', 'quiet', 'One less in ' + weekWords(less) + ', because of the test.'));
  fields.append(rounds, stepped(d, 'rest', 'Rest after each exercise', 'seconds', count('Rest after each exercise', 0, 300, 5)), ...(hasStars() ? [stepped(d, 'full', 'Stars for the whole day', '', count('Stars for the whole day', 0, 100))] : []));
  out.push(nav, el('h4', 'gap', DAYS[d] + ', ' + scopeWords()), stepped(d, 'title', 'Name of the day', '', named), fields, ...warmPart(d),
    el('h4', 'gap', 'Exercises'), sum, list, form(push('btn main', 'Add exercises', () => openSub({ what: 'add' }))),
    LABEL('Copy this day to', options([['', 'Choose a day'], ...WEEK.filter((x) => x !== d).map((x) => [x, DAYS[x] + (on(x) && p.days[x] ? ', in place of its exercises' : '')])], '', 'Copy this day to', (t) => { if (!t) return; draft.day = t; edit((x) => copyDay(x, d, t, draft.weeks), true); })));
  return panel('Days', ...out);
}
const moving = (name, i, n, swap) => { const up = push('btn slim', '\u2191', () => swap(i - 1)), down = push('btn slim', '\u2193', () => swap(i + 1)); up.disabled = !i; down.disabled = i === n - 1; up.setAttribute('aria-label', name + ' up'); down.setAttribute('aria-label', name + ' down'); return [up, down]; };
function warmPart(d) {
  const p = draft.plan, weeks = ticked(), at = (w) => valueIn(p, d, 'warm', w), all = byValue(weeks, at), ids = [...new Set(weeks.flatMap((w) => at(w) ? at(w).list.map((i) => i.id) : []))], list = el('ol', 'plan-list'), fields = el('div', 'fields');
  const field = (k, name, max) => { const v = byValue(weeks.filter(at), (w) => at(w)[k]); return LABEL(name, numberField(v[0][0], name + ' of the warm-up', 1, max, (n) => edit((x) => setOn(x, d, 'warm', draft.weeks, null, (y) => y && (k === 'rounds' ? timed({ ...y, rounds: n }) : { ...y, minutes: n })), true)), ...(v.length > 1 ? [el('span', 'quiet', capital(v.slice(1).map(([n, l]) => weekWords(l) + ': ' + n).join(', ')) + '.')] : [])); };
  list.append(...ids.map((id, i) => {
    const c = cardOf(id), li = el('li'), t = el('span'), acts = el('span', 'acts'), forms = byValue(weeks.filter((w) => onWarm(at(w), id)), (w) => onWarm(at(w), id)), item = forms[0][0], off = push('btn slim', 'Remove', () => edit((x) => dropWarm(x, d, id, draft.weeks), true)); off.setAttribute('aria-label', 'Remove ' + c.name);
    t.append(el('b', '', (i + 1) + '. ' + c.name), el('small', '', [warmText(item), ...forms.slice(1).map(([x, l]) => weekWords(l) + ': ' + warmText(x)), onlyIn(weeks, (w) => onWarm(at(w), id))].filter(Boolean).join(', '))); acts.append(...moving(c.name, i, ids.length, (k) => edit((x) => swapWarm(x, d, id, ids[k], draft.weeks), true)), off); li.append(t, warmNumbers(item, (x) => edit((q) => setWarm(q, d, id, draft.weeks, x), true)), acts); return li;
  }));
  if (ids.length) fields.append(field('rounds', 'Rounds', 5), field('minutes', 'Minutes in all', 60)); return [el('h4', 'gap', 'Warm-up'), ...(ids.length ? [fields, list] : [el('p', 'meta', 'No warm-ups yet.')]), form(push('btn main', 'Add warm-ups', () => openSub({ what: 'add', warm: true })))];
}
function doseText(p, id, weeks) { // like 12 to 16 times each leg
  const x = p.moves[id], forms = byValue(weeks, (w) => since(x.f, w, 'full')).sort((a, b) => a[1][0] - b[1][0]); return forms.map(([form, l]) => { const n = l.map((w) => x.n[Math.min(w, x.n.length) - 1]), a = Math.min(...n), b = Math.max(...n); return dose(id, form, a === b ? a : a + ' to ' + b, x.as).text; }).join(', then ');
}
const starsText = (n) => !hasStars() ? '' : n ? ', ' + many(n, 'star') : ', no star';
function moveRow(d, id, i, ids) {
  const c = cardOf(id), li = el('li'), sub = el('small'), acts = el('span', 'acts'), t = el('span'), weeks = ticked(), has = (w) => idsIn(draft.plan, d, w).includes(id);
  onDraft(() => { const only = onlyIn(weeks, has); sub.textContent = doseText(draft.plan, id, weeks.filter(has)) + starsText(draft.plan.moves[id].stars) + (only && ', ' + only); });
  const off = push('btn slim', 'Remove', () => edit((x) => dropMove(x, d, id, draft.weeks), true)), nums = push('btn slim', 'Numbers', () => openSub({ what: 'move', id })); off.setAttribute('aria-label', 'Remove ' + c.name); nums.setAttribute('aria-label', 'Numbers of ' + c.name);
  t.append(el('b', '', (i + 1) + '. ' + c.name), sub); acts.append(nums, ...moving(c.name, i, ids.length, (k) => edit((x) => setOn(x, d, 'list', draft.weeks, [], (l) => swapIn(l, id, ids[k])), true)), off); li.append(t, acts); return li;
}
function bonusPanel() {
  const p = draft.plan, f = (k, text) => LABEL(text, numberField(p.bonus[k] || 0, text, 0, 200, (n) => edit((x) => { x.bonus[k] = n; }))), say = el('p', 'lead');
  onDraft(() => { const x = draft.plan, all = everyWeek(x).map((w) => mostIn({ ...x, id: 'draft' }, {}, w).all), one = (l) => [...new Set(l)].sort((a, b) => a - b), t = (l) => { const v = one(l), m = (n) => money(centsOf(n, store.rate)), c = (x) => hasMoney() ? ' (' + x + ')' : ''; return v.length > 1 ? v[0] + ' to ' + v.at(-1) + ' stars' + c(m(v[0]) + ' to ' + m(v.at(-1))) : many(v[0], 'star') + c(m(v[0])); }, plainWeeks = all.filter((_, i) => !x.tests.includes(i + 1)), testWeeks = all.filter((_, i) => x.tests.includes(i + 1)), sum = all.reduce((a, n) => a + n, 0);
    say.textContent = [plainWeeks.length && 'A normal week gives up to ' + t(plainWeeks), testWeeks.length && 'a test week up to ' + t(testWeeks)].filter(Boolean).map((s, i) => i ? s : capital(s)).join(', ') + '. The whole plan: up to ' + sum + ' stars' + (hasMoney() ? ', ' + money(centsOf(sum, store.rate)) : '') + '.'; });
  const fields = el('div', 'fields'); fields.append(f('week', 'All sessions of a week'), ...(p.tests.length ? [f('tests', 'All tests of a test week'), f('passed', 'Each passed test')] : [])); return panel('Bonus stars', fields, say);
}

const unitList = Object.entries(UNITS).map(([k, [name]]) => [k, name]);
function unitFields(as, text, label, done) { // seconds, repeats, minutes or meters, in all or each side. The way of the collection is first when it is none of these
  const own = unitIn(text), [unit, , side] = (as || own).split(' '), u = options([...(own ? [] : [['', 'As in the collection']]), ...unitList], unit, label, () => pick()), s = options(Object.entries(SIDES), side || '', label + ', in all or each side', () => pick());
  s.hidden = !unit; const pick = () => { const now = u.value && u.value + (s.value ? ' each ' + s.value : ''); done(now === own ? '' : now); }; return [u, s];
}
const countedIn = (as, text, label, done) => LABEL(label, ...unitFields(as, text, label, done));
function warmNumbers(i, done) { // the number of a warm-up and what it is counted in
  const c = cardOf(i.id), line = el('span', 'nums'), put = (n, as) => done({ id: i.id, n, ...(as ? { as } : {}) });
  line.append(plainNumber(i.n, 'How much: ' + c.name, 1, 9999, (n) => put(n, i.as)), ...unitFields(i.as, c.forms.full.s, 'Counted in: ' + c.name, (as) => put(turned(i.id, as, c.forms.full.n[0]), as))); return line;
}
function moveNumbers(p, id, weeks, change) { // the numbers of an exercise in these weeks, short enough for its card: the first and the last week, the tests and the stars. change(f): f changes a plan
  const c = cardOf(id), x = p.moves[id], hard = +hardFrom(x.f), all = activeWeeks(p, id).filter((w) => weeks.includes(w)), at = all.some((w) => w < hard) ? all.filter((w) => w < hard) : all, n = (w) => x.n[Math.min(w, x.n.length) - 1], tests = at.filter((w) => x.test && x.test[w] !== undefined), box = el('div', 'nums-box');
  const line = (name, l, get, set) => { const row = el('div', 'nums'), first = l[0], last = l.at(-1), a = plainNumber(get(first), name + ', week ' + first + ': ' + c.name, 0, 9999, () => set(+a.value, b ? +b.value : +a.value)), b = l.length > 1 && plainNumber(get(last), name + ', week ' + last + ': ' + c.name, 0, 9999, () => set(+a.value, +b.value)); const pair = (t, i) => { const q = el('span', 'pair'); q.append(el('span', 'label', t), i); return q; }; const label = name === 'Goal' ? 'Test in week ' : 'Week '; row.append(pair(label + first, a), ...(b ? [pair(label + last, b)] : [])); return row; };
  const units = el('div', 'nums'), stars = el('div', 'nums'); units.append(...unitFields(x.as, c.forms.full.s, 'Counted in: ' + c.name, (as) => change((q) => countIn(q, id, as)))); stars.append(el('span', 'label', 'Stars'), plainNumber(x.stars || 0, 'Stars: ' + c.name, 0, 100, (k) => change((q) => { q.moves[id].stars = k; })));
  box.append(line('Number', at, n, (a, b) => change((q) => fillWeeks(q, id, a, b, at))), units, ...(tests.length ? [line('Goal', tests, (w) => x.test[w], (a, b) => change((q) => { const l = spread(a, b, tests.length); tests.forEach((w, i) => { q.moves[id].test[w] = l[i]; }); }))] : []), ...(hasStars() ? [stars] : [])); return box;
}
/* the open parts: numbers of one exercise, and the exercises to add */
const SUBS = {
  move() {
    const p = draft.plan, { id } = draft.sub, c = cardOf(id), x = p.moves[id], f = c.forms, at = activeWeeks(p, id), on = WEEK.filter((d) => everyWeek(p).some((w) => homeIn(p, d, w) && idsIn(p, d, w).includes(id))), out = [push('btn', 'Back to the days', closeSub), el('h2', 'gap', c.name), el('p', 'meta', on.length > 1 ? 'The same numbers on ' + and(on.map((d) => DAYS[d])) : on.length ? DAYS[on[0]] : '')];
    if (M[drawingOf(id)]) { const s = player(drawingOf(id), c.name, true); s.classList.add('small', 'thumb'); out.push(s); }
    const tools = (a, b, run, word) => { const lo = plainNumber(a, 'First ' + word, 0, 9999, () => {}), hi = plainNumber(b, 'Last ' + word, 0, 9999, () => {}), line = el('div', 'finish'); line.append(el('span', 'label', 'From'), lo, el('span', 'label', 'to'), hi, push('btn slim', 'Fill the weeks', () => run(+lo.value, +hi.value))); return line; };
    const cell = (w, value, text, name, set, tag) => { const box = el('div', 'cell' + (tag ? ' test-week' : '')), t = el('small'); onDraft(() => { t.textContent = text(); }); box.append(el('b', '', 'Week ' + w), plainNumber(value, name + ', week ' + w, 0, 9999, set), t); return box; };
    const numberAt = (w) => x.n[Math.min(w, x.n.length) - 1], hard = +hardFrom(x.f), parts = hard > at[0] && hard <= at.at(-1) ? [[at.filter((w) => w < hard), 'Up to week ' + at.filter((w) => w < hard).at(-1)], [at.filter((w) => w >= hard), 'From week ' + hard + ', ' + f.hard.name.toLowerCase()]] : [[at, '']]; // the harder version has numbers of its own
    const grid = el('div', 'grid'); grid.append(...at.map((w) => cell(w, x.n[Math.min(w, x.n.length) - 1], () => dose(id, since(draft.plan.moves[id].f, w, 'full'), draft.plan.moves[id].n[Math.min(w, draft.plan.moves[id].n.length) - 1], x.as).text, 'Number', (n) => edit((q) => { const m = q.moves[id]; m.n = everyWeek(q).map((k) => m.n[Math.min(k, m.n.length) - 1]); m.n[w - 1] = n; }), p.tests.includes(w))));
    const a = options(at.map((w) => [w, String(w)]), at[0], 'From week', () => {}), b = options(at.map((w) => [w, String(w)]), at.at(-1), 'To week', () => {}), v = plainNumber(x.n[0], 'The same number for these weeks', 0, 9999, () => {}), rangeLine = el('div', 'finish');
    rangeLine.append(el('span', 'label', 'Weeks'), a, el('span', 'label', 'to'), b, el('span', 'label', 'number'), v, push('btn slim', 'Set', () => edit((q) => { const m = q.moves[id]; m.n = everyWeek(q).map((k) => k >= +a.value && k <= +b.value ? +v.value : m.n[Math.min(k, m.n.length) - 1]); }, true)));
    out.push(panel('How much', el('p', 'lead', 'Filled in when you add the exercise. You can change all of it.'), countedIn(x.as, f.full.s, 'Counted in', (as) => edit((q) => countIn(q, id, as), true)), ...parts.flatMap(([l, name]) => [...(name ? [el('p', 'label gap', name)] : []), tools(numberAt(l[0]), numberAt(l.at(-1)), (n, m) => edit((q) => fillWeeks(q, id, n, m, l), true), 'number' + (l[0] > at[0] ? ', harder' : ''))]), rangeLine, grid, ...(f.hard ? [LABEL('Harder: ' + f.hard.name, options([['', 'Never'], ...at.map((w) => [w, 'From week ' + w])], hardFrom(x.f), 'Harder version', (w) => edit((q) => { const m = q.moves[id], t = (n) => turned(id, m.as, n); if (!w) { delete m.f; fillWeeks(q, id, t(f.full.n[0]), t(f.full.n.at(-1)), everyWeek(q)); } else { m.f = { [w]: 'hard' }; if (+w > at[0]) fillWeeks(q, id, m.n[at[0] - 1], t(f.full.n.at(-1)), everyWeek(q).filter((k) => k < +w)); fillWeeks(q, id, t(f.hard.n[0]), t(f.hard.n.at(-1)), everyWeek(q).filter((k) => k >= +w)); } }, true)))] : [])));
    if (c.test) {
      const tests = p.tests.filter((w) => daysWith(p, id, w).length), has = tests.some((w) => (x.test || {})[w] !== undefined), box = [chipRow('Test', toggle('With a test', has, () => edit((q) => fillGoals(q, id, ...ownGoals(id, q.moves[id])), true)), toggle('No test', !has, () => edit((q) => { q.moves[id].test = {}; }, true)))];
      if (!tests.length) box.splice(0, 1, el('p', 'lead', 'No test week is ticked yet.')); else if (has) { const set = tests.filter((w) => x.test[w] !== undefined), g = el('div', 'grid'); g.append(...set.map((w) => cell(w, x.test[w], () => goalOf(id, since(draft.plan.moves[id].tf, w, 'full'), draft.plan.moves[id].test[w], x.testAs).text, 'Goal', (n) => edit((q) => { q.moves[id].test[w] = n; }), true)));
        const how = el('textarea', 'line'); how.maxLength = 300; how.value = x.how || c.how || ''; how.setAttribute('aria-label', 'How to test'); how.addEventListener('change', () => edit((q) => { const t = how.value.trim(); if (t && t !== c.how) q.moves[id].how = t; else delete q.moves[id].how; }));
        box.push(countedIn(x.testAs, c.test.full.s, 'The test is counted in', (as) => edit((q) => testIn(q, id, as), true)), LABEL('How to test', how), tools(x.test[set[0]], x.test[set.at(-1)], (n, m) => edit((q) => fillGoals(q, id, n, m), true), 'goal'), g, ...(c.test.hard ? [LABEL('Harder test', options([['', 'Never'], ...set.map((w) => [w, 'From week ' + w])], hardFrom(x.tf), 'Harder test', (w) => edit((q) => { const m = q.moves[id]; if (w) m.tf = { [w]: 'hard' }; else delete m.tf; }, true)))] : []), ...(f.easy && p.hold ? [LABEL('\u201cNot yet\u201d in the first test', plainNumber(x.easy === undefined ? f.easy.n : x.easy, 'Number for Not yet', 0, 9999, (n) => edit((q) => { q.moves[id].easy = n; })), (() => { const t = el('span', 'quiet'); onDraft(() => { t.textContent = dose(id, 'easy', draft.plan.moves[id].easy === undefined ? f.easy.n : draft.plan.moves[id].easy, x.as).text; }); return t; })())] : [])); }
      out.push(panel('Test', ...box));
    }
    const other = [...(hasStars() ? [LABEL('Stars', numberField(x.stars || 0, 'Stars for this exercise', 0, 100, (n) => edit((q) => { q.moves[id].stars = n; })))] : []), ...(c.db ? [LABEL('With a dumbbell', chipRow('With a dumbbell', toggle('Show it as optional', !!x.db, () => edit((q) => { q.moves[id].db = true; }, true)), toggle('No', !x.db, () => edit((q) => { delete q.moves[id].db; }, true))))] : [])]; out.push(...(other.length ? [panel('More', ...other)] : []), push('btn main gap', 'Done', closeSub)); return out;
  },
  add() { // the collection with its numbers on the cards. What is on the day already cannot be added again
    const d = draft.day, warm = !!draft.sub.warm, all = draft.weeks, weeks = ticked(), has = (p, id, w) => warm ? !!onWarm(valueIn(p, d, 'warm', w), id) : idsIn(p, d, w).includes(id), what = warm ? 'warm-ups' : 'exercises';
    const extra = (id, c, dose, li) => {
      const box = el('div', 'adding'); let trial = null, item = null; // what would be added: a plan with it, or the warm-up
      const paint = () => {
        const at = weeks.filter((w) => has(draft.plan, id, w)), on = at.length === weeks.length, row = el('div', 'pick'), name = (b, t) => { b.setAttribute('aria-label', t + ' ' + c.name); return b; }; li.classList.toggle('picked', on);
        const add = name(push('btn slim main', at.length ? 'Add to the other weeks' : 'Add', () => { edit((x) => { if (warm) addWarm(x, d, item, all); else { addMove(x, d, id, all); x.moves[id] = copyOf(trial.moves[id]); } }); paint(); }), 'Add'), added = name(el('button', 'btn slim', 'Added'), 'Added:'); added.type = 'button'; added.disabled = true;
        row.append(on ? added : add, ...(at.length ? [name(push('btn slim', 'Remove', () => { edit((x) => (warm ? dropWarm : dropMove)(x, d, id, all)); paint(); }), 'Remove')] : []), ...(c.own ? [push('btn slim', 'Change', () => openSub({ what: 'own', id, warm }))] : []));
        let fields; if (warm) { item = at.length ? onWarm(valueIn(draft.plan, d, 'warm', at[0]), id) : item || warmItem(id); dose.textContent = warmText(item); fields = warmNumbers(item, (x) => { if (at.length) edit((q) => setWarm(q, d, id, all, x)); else item = x; paint(); }); }
        else { if (!on && !trial) { trial = copyOf(draft.plan); addMove(trial, d, id, all); } const p = on ? draft.plan : trial; dose.textContent = doseText(p, id, weeks.filter((w) => has(p, id, w))); fields = moveNumbers(p, id, weeks, (f) => { if (on) edit(f); else f(trial); paint(); }); if (on) trial = null; }
        const also = warm ? [] : WEEK.filter((x) => x !== d && everyWeek(draft.plan).some((w) => homeIn(draft.plan, x, w) && idsIn(draft.plan, x, w).includes(id))), notes = [at.length && !on ? capital(onlyIn(weeks, (w) => has(draft.plan, id, w))) + '.' : '', also.length ? 'Also on ' + and(also.map((x) => DAYS[x])) + ', with the same numbers.' : ''].filter(Boolean);
        box.replaceChildren(fields, ...notes.map((t) => el('p', 'quiet', t)), row);
      }; paint(); return box;
    };
    return [push('btn', 'Back to the days', closeSub), el('h2', 'gap', capital(what) + ' for ' + DAYS[d]), el('p', 'meta', capital(scopeWords())), form(push('btn', warm ? 'Make your own warm-up' : 'Make your own exercise', () => openSub({ what: 'own', warm }))), collection(extra, warm), push('btn main gap', 'Done', closeSub)];
  }
};
/* an exercise of your own: words, numbers and a link to a video. It is saved by itself, so every plan can use it */
SUBS.own = () => {
  const { warm } = draft.sub, groups = warm ? WARM_GROUPS : GROUPS, old = draft.sub.id ? store.cards[draft.sub.id] : null, s = old ? old.forms.full.s : '# times', now = { unit: Object.keys(UNITS).find((u) => s.includes(u)) || 'times', side: (/each (side|leg|arm|hand|way)/.exec(s) || ['', ''])[1], group: old ? old.group : browseGroup in groups ? browseGroup : Object.keys(groups)[0] };
  const text = (k, label, hint) => { const i = el(k === 'name' || k === 'video' || k === 'gear' ? 'input' : 'textarea', 'line'); i.maxLength = k === 'name' ? 40 : 300; i.value = old && old[k] || ''; i.placeholder = hint || ''; i.setAttribute('aria-label', label); return [k, i, LABEL(label, i)]; };
  const texts = [text('name', 'Name'), text('start', 'How to start', 'Stand tall, arms down.'), text('cue', 'Do it right'), text('miss', 'Watch out'), text('why', 'What it trains'), text('gear', 'Equipment', 'mat, ball'), text('video', 'Link to a video', 'https://')], n = (v, name) => plainNumber(v, name, 0, 9999, () => {});
  const a = n(old ? old.forms.full.n[0] : 10, 'First number'), b = n(old ? old.forms.full.n.at(-1) : 15, 'Last number'), goal = old && old.test ? old.test.full.n : null, ga = n(goal ? goal[0] : 15, 'First goal'), gb = n(goal ? goal.at(-1) : 25, 'Last goal'), how = text('how', 'How to test', 'Stop when your foot touches down.'), test = options([['', 'No test'], ['yes', 'With a test']], goal ? 'yes' : '', 'Test', () => show()), say = el('p', 'quiet'), tests = el('div'); say.setAttribute('role', 'status');
  const unit = options(unitList, now.unit, 'Counted in', () => {}), side = options(Object.entries(SIDES), now.side, 'In all or each side', () => {}), group = options(Object.entries(groups), now.group, 'Group', () => {}), show = () => { tests.hidden = !test.value; };
  const pair = (label, x, y) => { const l = el('div', 'finish'); l.append(x, el('span', 'label', 'to'), y); return LABEL(label, l); }; tests.append(pair('Goals, from the first test to the last', ga, gb), how[2]); show();
  const back = () => openSub({ what: 'add', warm }), keep = push('btn main', old ? 'Save' : 'Save and add', async () => {
    const get = Object.fromEntries([...texts, how].map(([k, i]) => [k, i.value.trim()])); if (!get.name) { say.textContent = 'Give it a name.'; return; } if (get.video && !isLink(get.video)) { say.textContent = 'The link has to start with https://'; return; } if (!isOpen()) return store.change();
    const word = unit.value, pace = UNITS[word][1], dose = '# ' + word + (side.value ? ' each ' + side.value : ''), c = { name: get.name, own: true, at: old ? old.at || '' : new Date().toISOString(), group: group.value, gear: get.gear.toLowerCase(), pace: [pace * (side.value ? 2 : 1)], forms: warm ? { full: { s: dose, n: [+a.value] } } : { full: { s: dose, n: [+a.value, +b.value] }, easy: { n: Math.max(1, Math.round(+a.value * .6)) } } };
    if (!warm && test.value) { c.test = { full: { s: dose, n: [+ga.value, +gb.value] } }; if (get.how) c.how = get.how; } for (const k of ['start', 'cue', 'miss', 'why', 'video']) if (get[k]) c[k] = get[k]; const id = draft.sub.id || newId();
    if (!await save('move-' + id, c)) { say.textContent = 'Not saved. Try again.'; return; } browseWords = ''; browseGroup = ''; if (!old) edit((x) => warm ? addWarm(x, draft.day, warmItem(id), draft.weeks) : addMove(x, draft.day, id, draft.weeks)); back();
  });
  const row = el('div', 'finish gap'); row.append(keep, push('btn', 'Cancel', back), ...(old ? [sureButton('Remove', 'Take it out of the collection?', async () => { await save('move-' + draft.sub.id, { ...plain(old), gone: true }); back(); }, 'btn')] : []), say);
  return [el('h2', '', (old ? 'Change the ' : 'Your own ') + (warm ? 'warm-up' : 'exercise')), panel('What it is', texts[0][2], LABEL('Group', group), ...texts.slice(1).map((t) => t[2])), panel('How much', LABEL('Counted in', unit, side), ...(warm ? [LABEL('How much', a)] : [pair('From the first week to the last', a, b), LABEL('Test', test), tests])), row];
};
const hardFrom = (steps) => { const e = Object.entries(steps || {}).find(([, v]) => v === 'hard'); return e ? e[0] : ''; };
