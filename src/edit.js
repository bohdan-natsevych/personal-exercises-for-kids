/* The editor. It changes a copy of the plan, and only Save puts it on the page. What is not saved yet stays in this browser.
   Everything on a day counts from the week that is chosen at the top of the days, so a plan that has begun can change from any week on. */
let draft = null; // plan: the copy, base: the plan as it was, undo: the copies before each change, week and day: what is shown, sub: an open part (numbers of an exercise, or the exercises to add)
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
function setFrom(steps, w, v) { // { 1: 30, 5: 25 } with 20 from week 3 on gives { 1: 30, 3: 20, 5: 25 }
  const all = { ...steps, [w]: v }, out = {}; let last; for (const k of Object.keys(all).map(Number).sort((a, b) => a - b)) if (all[k] !== last) { out[k] = all[k]; last = all[k]; } return out;
}
const spread = (a, b, k) => Array.from({ length: k }, (_, i) => Math.round(k < 2 ? a : a + (b - a) * i / (k - 1)));
function activeWeeks(p, id) { const l = everyWeek(p).filter((w) => daysWith(p, id, w).length); return l.length ? l : everyWeek(p); }
function fillWeeks(p, id, first, last, from, to) { // grows evenly from the first number to the last. A test week has the number of the week before
  const x = p.moves[id], at = activeWeeks(p, id).filter((w) => w >= from && w <= to), grow = at.filter((w, i) => !i || !p.tests.includes(w)), line = spread(first, last, grow.length); x.n = everyWeek(p).map((w) => x.n[Math.min(w, x.n.length) - 1]); let now = first;
  for (const w of at) { const i = grow.indexOf(w); if (i >= 0) now = line[i]; x.n[w - 1] = now; } if (at.at(-1) === activeWeeks(p, id).at(-1)) for (let w = at.at(-1) + 1; w <= p.weeks; w++) x.n[w - 1] = now; // for when it goes on longer later
}
function fillGoals(p, id, first, last) { const at = p.tests.filter((w) => w <= p.weeks && daysWith(p, id, w).length).sort((a, b) => a - b), line = spread(first, last, at.length); p.moves[id].test = Object.fromEntries(at.map((w, i) => [w, line[i]])); }
function newMove(p, id) { // what the collection fills in. All of it can be changed
  const c = cardOf(id), f = c.forms, x = p.moves[id] = { n: [f.full.n[0]], stars: 1 }; if (f.easy) x.easy = f.easy.n; if (c.db) x.db = true;
  fillWeeks(p, id, f.full.n[0], f.full.n.at(-1), 1, p.weeks); if (c.test && p.tests.length) fillGoals(p, id, ...ownGoals(id, x));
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
  if (f.easy) x.easy = t(f.easy.n); if (h > first || !h) fillWeeks(p, id, t(f.full.n[0]), t(f.full.n.at(-1)), 1, h ? h - 1 : p.weeks); if (h) fillWeeks(p, id, t(f.hard.n[0]), t(f.hard.n.at(-1)), h, p.weeks);
}
const hasGoals = (x) => Object.keys(x.test || {}).length > 0;
function countIn(p, id, as) { // a test that is counted like the exercise follows. Another one, like cm to the floor, stays, and both can be changed by themselves
  const x = p.moves[id], c = cardOf(id); if (as) x.as = as; else delete x.as; fillOwn(p, id); if (c.test && unitIn(c.test.full.s) === unitIn(c.forms.full.s)) testIn(p, id, as);
}
function testIn(p, id, as) { const x = p.moves[id]; if (as) x.testAs = as; else delete x.testAs; if (hasGoals(x)) fillGoals(p, id, ...ownGoals(id, x)); }
const newDay = () => ({ title: '', rounds: { 1: 2 }, testRounds: 1, rest: { 1: 30 }, full: 2, warm: { rounds: 2, minutes: 5, list: ['jog', 'armcircles', 'easysquat', 'rises'].map((id) => ({ id, text: WARM_TEXT[id] })) }, items: [] });
const WARM_TEXT = { jog: '1 minute', armcircles: '10 each way', swings: '10 each leg', catcow: '8 slow', easysquat: '8', smalljumps: '10', hipopen: '5 each leg', rocks: '10 slow', rises: '10 slow' };
const newPlan = (userId) => ({ id: newId(), user: userId, name: 'New plan', weeks: 8, tests: [1, 4, 8], hold: true, week: Object.fromEntries(WEEK.map((d) => [d, 'off'])), bonus: { week: 10, tests: 10, passed: 0 }, days: {}, moves: {} });
function setTest(p, w, on) { // a new test week gets goals between the ones beside it. An empty test means that the exercise has none, also in a new test week
  p.tests = p.tests.filter((t) => t !== w).concat(on ? w : []).sort((a, b) => a - b);
  for (const id in p.moves) { const x = p.moves[id], c = cardOf(id); if (!on) { if (x.test) { delete x.test[w]; if (!Object.keys(x.test).length) delete x.test; } continue; } if (!c.test || (x.test && !Object.keys(x.test).length)) continue;
    const t = x.test || {}, at = Object.keys(t).map(Number), a = Math.max(...at.filter((k) => k < w)), b = Math.min(...at.filter((k) => k > w)); x.test = { ...t, [w]: !at.length ? ownGoals(id, x)[0] : !(a in t) ? t[b] : !(b in t) ? t[a] : Math.round(t[a] + (t[b] - t[a]) * (w - a) / (b - a)) }; }
}
function setKind(p, d, w, k) { const now = p.week[d] || 'off', s = setFrom(typeof now === 'string' ? { 1: now } : now, w, k), keys = Object.keys(s); p.week[d] = keys.length === 1 && keys[0] === '1' ? s[1] : s; } // home, club or off from week w on
function addMove(p, d, id, w) {
  const day = p.days[d], later = day.items.find((x) => x.id === id && (x.from || 1) > w); if (later) { if (w === 1) delete later.from; else later.from = w; } else day.items.push(w === 1 ? { id } : { id, from: w }); if (!p.moves[id]) newMove(p, id);
}
function dropMove(p, d, id, w) { const day = p.days[d]; day.items = day.items.filter((x) => x.id !== id || (x.from || 1) < w).map((x) => x.id === id && (x.to || w) >= w ? { ...x, to: w - 1 } : x); }
function tidy(p) { // as it is saved: nothing that is not used
  const used = new Set(Object.values(p.days).flatMap((d) => d.items.map((x) => x.id))), out = copyOf(p); for (const id in out.moves) if (!used.has(id)) delete out.moves[id];
  out.tests = out.tests.filter((w) => w <= out.weeks); for (const d in out.days) if (!out.days[d].items.length && !everyWeek(out).some((w) => kindOf(out, d, w) === 'home')) delete out.days[d]; out.name = out.name.trim() || 'Plan'; return out;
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
const chipRow = (name, ...chips) => { const r = el('div', 'chips wrap-on'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', name); r.append(...chips); return r; };

let paintDraft = () => {}, fresh = []; // fresh: what to refresh when a number changes
const keepDraft = () => memo.set('draft', draft && draft.undo.length ? JSON.stringify({ base: draft.base, plan: draft.plan }) : '');
function edit(change, redraw) { draft.undo.push(JSON.stringify(draft.plan)); if (draft.undo.length > 60) draft.undo.shift(); change(draft.plan); keepDraft(); if (redraw) paintDraft(); else for (const f of fresh) f(); }
const onDraft = (f) => { fresh.push(f); f(); };
function goEdit(p, unsaved) {
  const days = store.days[p.id] || {}, base = JSON.stringify(plain(p)), begun = Object.values(days).some(touched); let kept = null; try { kept = JSON.parse(memo.get('draft') || 'null'); } catch { /* then there is nothing to go on with */ }
  draft = { id: p.id, at: p.at, base, plan: copyOf(p), undo: [], unsaved: !!unsaved, begun, week: begun ? currentWeek(p, days) : 1, day: '', sub: null, asked: kept && kept.plan && (unsaved ? kept.plan.user === p.user && !store.plans.some((x) => x.id === kept.plan.id) : kept.plan.id === p.id && kept.base === base) ? kept.plan : null };
  draft.day = homeDays(p)[0] || 'mon'; place = 'edit'; week = 0; live = []; clearPlayers(); const box = el('div', 'edit'); let shown = '';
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
  return [el('h2', '', draft.unsaved ? 'New plan' : 'Change the plan'), ...ask, weeksPanel(name), daysPanel(), bonusPanel(), ...(draft.unsaved ? [] : [versionsPart()])];
}
const keepVersion = (id, doc) => store.online.keep(id + '-' + Date.now(), { plan: id, at: new Date().toISOString(), doc }).catch(() => {}); // the new plan is saved already, so nothing waits for this
const timeWords = (iso) => new Date(iso).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
function versionsPart() {
  return panel('Earlier versions', more('Show them', () => {
    const list = el('ul', 'rows'), say = el('p', 'quiet', 'Loading'), id = draft.id;
    store.online.kept(id).then((all) => { const l = all.filter((v) => v.doc && okPlan(v.doc)).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 30); say.textContent = l.length ? '' : 'None yet. Each time you save, the plan as it was before is kept here.'; say.hidden = !!l.length;
      list.append(...l.map((v) => parentRow('Until ' + timeWords(v.at), v.doc.name + ': ' + many(v.doc.weeks, 'week') + ', ' + many(Object.keys(v.doc.moves).length, 'exercise'), push('btn slim', 'Bring back', () => { edit((x) => { for (const k in x) if (k !== 'id') delete x[k]; Object.assign(x, copyOf(v.doc)); }, true); scrollTo(0, main.offsetTop); })))); }, () => { say.textContent = 'They could not be loaded. Check the internet.'; });
    return [say, list];
  }));
}
function weeksPanel(name) {
  const p = draft.plan, tests = chipRow('Test weeks', ...everyWeek(p).map((w) => toggle(String(w), p.tests.includes(w), (on) => edit((x) => setTest(x, w, on), true))));
  return panel('The plan', LABEL('Name', name), LABEL('Weeks', numberField(p.weeks, 'Weeks', 1, 52, (n) => edit((x) => { x.weeks = n; draft.week = Math.min(draft.week, n); }, true))), LABEL('Test weeks', tests),
    LABEL('After \u201cNot yet\u201d', chipRow('After Not yet', toggle('Numbers wait until the next test', p.hold, () => edit((x) => { x.hold = true; }, true)), toggle('Numbers go on', !p.hold, () => edit((x) => { x.hold = false; }, true)))));
}
const KIND = { home: 'Home session', club: 'Club', off: 'Off' };
function stepsNote(steps, w, unit) { const l = Object.entries(steps || {}).filter(([k]) => +k > w).map(([k, v]) => 'from week ' + k + ': ' + v + unit); return l.length ? el('span', 'quiet', l.join(', ')) : ''; }
function daysPanel() {
  const p = draft.plan, w = draft.week, d = draft.day, kind = kindOf(p, d, w), day = p.days[d], nav = el('nav', 'days still'); nav.setAttribute('aria-label', 'Days');
  nav.append(...WEEK.map((x) => { const k = kindOf(p, x, w), b = push(k, undefined, () => { draft.day = x; paintDraft(); }); b.append(tabOf(x), el('span', '', k === 'home' ? String(p.days[x] ? p.days[x].items.filter((i) => inWeek(i, w)).length : 0) : k === 'club' ? 'Club' : 'Off')); if (x === d) b.setAttribute('aria-current', 'true'); b.setAttribute('aria-label', DAYS[x] + ', ' + KIND[k]); return b; }));
  const from = options(everyWeek(p).map((k) => [k, k === 1 ? 'Week 1, so in all weeks' : 'Week ' + k]), w, 'Changes count from', (v) => { draft.week = +v; paintDraft(); });
  const kinds = chipRow('Kind of day', ...Object.entries(KIND).map(([k, t]) => toggle(t, k === kind, () => edit((x) => { setKind(x, d, w, k); if (k === 'home' && !x.days[d]) x.days[d] = newDay(); }, true))));
  const out = [LABEL('Changes count from', from, ...(draft.begun ? [el('span', 'quiet', 'A day that was started keeps its exercises.')] : [])), nav, el('h4', 'gap', DAYS[d]), kinds]; if (kind !== 'home' || !day) return panel('Days', ...out);
  const title = textField(day.title || '', 'Name of the day'); title.placeholder = 'like strong core'; title.addEventListener('change', () => edit((x) => { x.days[d].title = title.value.trim(); }));
  const sum = el('p', 'meta'), step = (k, name, min, max, unit, by) => LABEL(name, numberField(since(day[k], w, k === 'rest' ? 30 : 2), name, min, max, (n) => edit((x) => { x.days[d][k] = setFrom(x.days[d][k], w, n); }), by), ...(unit ? [el('span', '', unit)] : []), stepsNote(day[k], w, unit ? ' ' + unit : ''));
  onDraft(() => { const x = dayFor(draft.plan, d, w, () => {}), n = x.list.reduce((a, m) => a + m.stars, 0) + x.full; sum.textContent = x.list.length ? 'Week ' + w + ': about ' + minutesOf(x) + ' minutes, up to ' + many(n, 'star') + '.' : 'No exercises yet.'; });
  const list = el('ol', 'plan-list'), items = day.items.filter((x) => inWeek(x, w)); list.append(...items.map((x, i) => moveRow(d, x, i, items)));
  const later = day.items.filter((x) => (x.from || 1) > w && !items.some((y) => y.id === x.id)); if (later.length) list.append(el('li', 'quiet', 'Later: ' + later.map((x) => cardOf(x.id).name + ' from week ' + x.from).join(', ')));
  const fields = el('div', 'fields'); fields.append(step('rounds', 'Rounds', 1, 10), ...(p.tests.length ? [LABEL('Rounds after a test', numberField(day.testRounds === undefined ? 1 : day.testRounds, 'Rounds after a test', 0, 10, (n) => edit((x) => { x.days[d].testRounds = n; })))] : []), step('rest', 'Rest after each exercise', 0, 300, 'seconds', 5), LABEL('Stars for the whole day', numberField(day.full || 0, 'Stars for the whole day', 0, 100, (n) => edit((x) => { x.days[d].full = n; }))));
  out.push(LABEL('Name of the day', title), fields, warmPart(d),
    el('h4', 'gap', 'Exercises'), sum, list, form(push('btn main', 'Add exercises', () => openSub({ what: 'add' }))),
    LABEL('Copy this day to', options([['', 'Choose a day'], ...WEEK.filter((x) => x !== d).map((x) => [x, DAYS[x] + (homeIn(p, x, w) ? ', in place of its exercises' : '')])], '', 'Copy this day to', (t) => { if (!t) return; draft.day = t; edit((x) => { x.days[t] = copyOf(x.days[d]); setKind(x, t, w, 'home'); }, true); })));
  return panel('Days', ...out);
}
function warmPart(d) {
  return more('Warm-up', () => {
    const box = el('div'), paint = () => { const day = draft.plan.days[d], warm = day.warm, set = (f) => { edit((x) => f(x.days[d])); paint(); };
      box.replaceChildren(chipRow('Warm-up', ...Object.entries(WARM).map(([id, t]) => toggle(t, !!warm && warm.list.some((x) => x.id === id), (on) => set((x) => { const l = x.warm ? x.warm.list.filter((i) => i.id !== id) : []; if (on) l.push({ id, text: WARM_TEXT[id] }); x.warm = l.length ? { rounds: 2, minutes: 5, ...x.warm, list: l } : null; })))),
        ...(warm ? [LABEL('Rounds', numberField(warm.rounds, 'Rounds of the warm-up', 1, 5, (n) => edit((x) => { x.days[d].warm.rounds = n; }))), LABEL('Minutes in all', numberField(warm.minutes, 'Minutes of the warm-up', 1, 30, (n) => edit((x) => { x.days[d].warm.minutes = n; }))),
          ...warm.list.map((i, k) => { const f = textField(i.text, 'How much: ' + WARM[i.id]); f.addEventListener('change', () => edit((x) => { x.days[d].warm.list[k].text = f.value.trim() || WARM_TEXT[i.id]; })); return LABEL(WARM[i.id], f); })] : [el('p', 'quiet', 'No warm-up on this day.')])); };
    paint(); return [box];
  });
}
const doseIn = (p, id, w) => moveFor(p, id, w, () => {}).round.text, starsText = (n) => n ? ', ' + many(n, 'star') : ', no star';
function moveRow(d, item, i, items) {
  const id = item.id, c = cardOf(id), w = draft.week, li = el('li'), sub = el('small'), acts = el('span', 'acts'), swap = (k) => edit((x) => { const l = x.days[d].items, a = l.findIndex((y) => y.id === id && inWeek(y, w)), b = l.findIndex((y) => y.id === items[k].id && inWeek(y, w)); [l[a], l[b]] = [l[b], l[a]]; }, true);
  onDraft(() => { const x = draft.plan.moves[id]; sub.textContent = doseIn(draft.plan, id, w) + starsText(x.stars) + (item.from > 1 && item.from === w ? ', new from this week' : '') + (item.to ? ', until week ' + item.to : ''); });
  const up = push('btn slim', '\u2191', () => swap(i - 1)), down = push('btn slim', '\u2193', () => swap(i + 1)), t = el('span'); up.disabled = !i; down.disabled = i === items.length - 1; up.setAttribute('aria-label', c.name + ' up'); down.setAttribute('aria-label', c.name + ' down');
  const off = push('btn slim', 'Remove', () => edit((x) => dropMove(x, d, id, w), true)); off.setAttribute('aria-label', 'Remove ' + c.name); const nums = push('btn slim', 'Numbers', () => openSub({ what: 'move', id })); nums.setAttribute('aria-label', 'Numbers of ' + c.name);
  t.append(el('b', '', (i + 1) + '. ' + c.name), sub); acts.append(nums, up, down, off, ...(item.to ? [push('btn slim', 'Keep to the end', () => edit((x) => { const y = x.days[d].items.find((z) => z.id === id && inWeek(z, w)); delete y.to; }, true))] : [])); li.append(t, acts); return li;
}
function bonusPanel() {
  const p = draft.plan, f = (k, text) => LABEL(text, numberField(p.bonus[k] || 0, text, 0, 200, (n) => edit((x) => { x.bonus[k] = n; }))), say = el('p', 'lead');
  onDraft(() => { const x = draft.plan, all = everyWeek(x).map((w) => mostIn({ ...x, id: 'draft' }, {}, w).all), one = (l) => [...new Set(l)].sort((a, b) => a - b), t = (l) => { const v = one(l), m = (n) => money(centsOf(n, store.rate)); return v.length > 1 ? v[0] + ' to ' + v.at(-1) + ' stars (' + m(v[0]) + ' to ' + m(v.at(-1)) + ')' : many(v[0], 'star') + ' (' + m(v[0]) + ')'; }, plainWeeks = all.filter((_, i) => !x.tests.includes(i + 1)), testWeeks = all.filter((_, i) => x.tests.includes(i + 1)), sum = all.reduce((a, n) => a + n, 0);
    say.textContent = [plainWeeks.length && 'A normal week gives up to ' + t(plainWeeks), testWeeks.length && 'a test week up to ' + t(testWeeks)].filter(Boolean).map((s, i) => i ? s : capital(s)).join(', ') + '. The whole plan: up to ' + sum + ' stars, ' + money(centsOf(sum, store.rate)) + '.'; });
  const fields = el('div', 'fields'); fields.append(f('week', 'All sessions of a week'), ...(p.tests.length ? [f('tests', 'All tests of a test week'), f('passed', 'Each passed test')] : [])); return panel('Bonus stars', fields, say);
}

const unitList = Object.entries(UNITS).map(([k, [name]]) => [k, name]);
function countedIn(as, text, label, done) { // seconds, repeats, minutes or meters, in all or each side. The way of the collection is first when it is none of these
  const own = unitIn(text), [unit, , side] = (as || own).split(' '), u = options([...(own ? [] : [['', 'As in the collection']]), ...unitList], unit, label, () => pick()), s = options(Object.entries(SIDES), side || '', label + ', in all or each side', () => pick());
  s.hidden = !unit; const pick = () => { const now = u.value && u.value + (s.value ? ' each ' + s.value : ''); done(now === own ? '' : now); }; return LABEL(label, u, s);
}
/* the open parts: numbers of one exercise, and the exercises to add */
const SUBS = {
  move() {
    const p = draft.plan, { id } = draft.sub, c = cardOf(id), x = p.moves[id], f = c.forms, at = activeWeeks(p, id), on = homeDays(p).filter((d) => p.days[d].items.some((i) => i.id === id)), out = [push('btn', 'Back to the days', closeSub), el('h2', 'gap', c.name), el('p', 'meta', on.length > 1 ? 'The same numbers on ' + and(on.map((d) => DAYS[d])) : on.length ? DAYS[on[0]] : '')];
    if (M[drawingOf(id)]) { const s = player(drawingOf(id), c.name, true); s.classList.add('small', 'thumb'); out.push(s); }
    const tools = (a, b, run, word) => { const lo = plainNumber(a, 'First ' + word, 0, 9999, () => {}), hi = plainNumber(b, 'Last ' + word, 0, 9999, () => {}), line = el('div', 'finish'); line.append(el('span', 'label', 'From'), lo, el('span', 'label', 'to'), hi, push('btn slim', 'Fill the weeks', () => run(+lo.value, +hi.value))); return line; };
    const cell = (w, value, text, name, set, tag) => { const box = el('div', 'cell' + (tag ? ' test-week' : '')), t = el('small'); onDraft(() => { t.textContent = text(); }); box.append(el('b', '', 'Week ' + w), plainNumber(value, name + ', week ' + w, 0, 9999, set), t); return box; };
    const numberAt = (w) => x.n[Math.min(w, x.n.length) - 1], hard = +hardFrom(x.f), parts = hard > at[0] && hard <= at.at(-1) ? [[at[0], at.filter((w) => w < hard).at(-1), 'Up to week ' + at.filter((w) => w < hard).at(-1)], [hard, at.at(-1), 'From week ' + hard + ', ' + f.hard.name.toLowerCase()]] : [[at[0], at.at(-1), '']]; // the harder version has numbers of its own
    const grid = el('div', 'grid'); grid.append(...at.map((w) => cell(w, x.n[Math.min(w, x.n.length) - 1], () => dose(id, since(draft.plan.moves[id].f, w, 'full'), draft.plan.moves[id].n[Math.min(w, draft.plan.moves[id].n.length) - 1], x.as).text, 'Number', (n) => edit((q) => { const m = q.moves[id]; m.n = everyWeek(q).map((k) => m.n[Math.min(k, m.n.length) - 1]); m.n[w - 1] = n; }), p.tests.includes(w))));
    const a = options(at.map((w) => [w, String(w)]), at[0], 'From week', () => {}), b = options(at.map((w) => [w, String(w)]), at.at(-1), 'To week', () => {}), v = plainNumber(x.n[0], 'The same number for these weeks', 0, 9999, () => {}), rangeLine = el('div', 'finish');
    rangeLine.append(el('span', 'label', 'Weeks'), a, el('span', 'label', 'to'), b, el('span', 'label', 'number'), v, push('btn slim', 'Set', () => edit((q) => { const m = q.moves[id]; m.n = everyWeek(q).map((k) => k >= +a.value && k <= +b.value ? +v.value : m.n[Math.min(k, m.n.length) - 1]); }, true)));
    out.push(panel('How much', el('p', 'lead', 'Filled in when you add the exercise. You can change all of it.'), countedIn(x.as, f.full.s, 'Counted in', (as) => edit((q) => countIn(q, id, as), true)), ...parts.flatMap(([from, to, name]) => [...(name ? [el('p', 'label gap', name)] : []), tools(numberAt(from), numberAt(to), (n, m) => edit((q) => fillWeeks(q, id, n, m, from, to), true), 'number' + (from > at[0] ? ', harder' : ''))]), rangeLine, grid, ...(f.hard ? [LABEL('Harder: ' + f.hard.name, options([['', 'Never'], ...at.map((w) => [w, 'From week ' + w])], hardFrom(x.f), 'Harder version', (w) => edit((q) => { const m = q.moves[id], t = (n) => turned(id, m.as, n); if (!w) { delete m.f; fillWeeks(q, id, t(f.full.n[0]), t(f.full.n.at(-1)), 1, q.weeks); } else { m.f = { [w]: 'hard' }; if (+w > at[0]) fillWeeks(q, id, m.n[at[0] - 1], t(f.full.n.at(-1)), 1, +w - 1); fillWeeks(q, id, t(f.hard.n[0]), t(f.hard.n.at(-1)), +w, q.weeks); } }, true)))] : [])));
    if (c.test) {
      const tests = p.tests.filter((w) => daysWith(p, id, w).length), has = tests.some((w) => (x.test || {})[w] !== undefined), box = [chipRow('Test', toggle('With a test', has, () => edit((q) => fillGoals(q, id, ...ownGoals(id, q.moves[id])), true)), toggle('No test', !has, () => edit((q) => { q.moves[id].test = {}; }, true)))];
      if (!tests.length) box.splice(0, 1, el('p', 'lead', 'This plan has no test week with this exercise.')); else if (has) { const set = tests.filter((w) => x.test[w] !== undefined), g = el('div', 'grid'); g.append(...set.map((w) => cell(w, x.test[w], () => goalOf(id, since(draft.plan.moves[id].tf, w, 'full'), draft.plan.moves[id].test[w], x.testAs).text, 'Goal', (n) => edit((q) => { q.moves[id].test[w] = n; }), true)));
        const how = el('textarea', 'line'); how.maxLength = 300; how.value = x.how || c.how || ''; how.setAttribute('aria-label', 'How to test'); how.addEventListener('change', () => edit((q) => { const t = how.value.trim(); if (t && t !== c.how) q.moves[id].how = t; else delete q.moves[id].how; }));
        box.push(countedIn(x.testAs, c.test.full.s, 'The test is counted in', (as) => edit((q) => testIn(q, id, as), true)), LABEL('How to test', how), tools(x.test[set[0]], x.test[set.at(-1)], (n, m) => edit((q) => fillGoals(q, id, n, m), true), 'goal'), g, ...(c.test.hard ? [LABEL('Harder test', options([['', 'Never'], ...set.map((w) => [w, 'From week ' + w])], hardFrom(x.tf), 'Harder test', (w) => edit((q) => { const m = q.moves[id]; if (w) m.tf = { [w]: 'hard' }; else delete m.tf; }, true)))] : []), ...(f.easy && p.hold ? [LABEL('After \u201cNot yet\u201d in the first test', plainNumber(x.easy === undefined ? f.easy.n : x.easy, 'Number after Not yet', 0, 9999, (n) => edit((q) => { q.moves[id].easy = n; })), (() => { const t = el('span', 'quiet'); onDraft(() => { t.textContent = dose(id, 'easy', draft.plan.moves[id].easy === undefined ? f.easy.n : draft.plan.moves[id].easy, x.as).text; }); return t; })())] : [])); }
      out.push(panel('Test', ...box));
    }
    out.push(panel('More', LABEL('Stars', numberField(x.stars || 0, 'Stars for this exercise', 0, 100, (n) => edit((q) => { q.moves[id].stars = n; }))), ...(c.db ? [LABEL('With a dumbbell', chipRow('With a dumbbell', toggle('Show it as optional', !!x.db, () => edit((q) => { q.moves[id].db = true; }, true)), toggle('No', !x.db, () => edit((q) => { delete q.moves[id].db; }, true))))] : [])), push('btn main gap', 'Done', closeSub)); return out;
  },
  add() {
    const d = draft.day, w = draft.week, out = collection((id, c, body) => {
      const b = push('btn slim'), paint = () => { const on = draft.plan.days[d].items.some((x) => x.id === id && inWeek(x, w)); b.textContent = on ? 'Added' : 'Add'; b.classList.toggle('main', !on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Take away ' : 'Add ') + c.name); }; b.addEventListener('click', () => { const on = draft.plan.days[d].items.some((x) => x.id === id && inWeek(x, w)); edit((x) => (on ? dropMove : addMove)(x, d, id, w)); paint(); }); paint(); if (!c.own) return b; const two = el('span', 'acts'); two.append(b, push('btn slim', 'Change', () => openSub({ what: 'own', id }))); return two; });
    return [push('btn', 'Back to the days', closeSub), el('h2', 'gap', 'Add to ' + DAYS[d]), el('p', 'meta', w > 1 ? 'From week ' + w + ' on' : ''), form(push('btn', 'Make your own exercise', () => openSub({ what: 'own' }))), out, push('btn main gap', 'Done', closeSub)];
  }
};
/* an exercise of your own: words, numbers and a link to a video. It is saved by itself, so every plan can use it */
SUBS.own = () => {
  const old = draft.sub.id ? store.cards[draft.sub.id] : null, s = old ? old.forms.full.s : '# times', now = { unit: Object.keys(UNITS).find((u) => s.includes(u)) || 'times', side: (/each (side|leg|arm|hand|way)/.exec(s) || ['', ''])[1], group: old ? old.group : browseGroup || 'core' };
  const text = (k, label, hint) => { const i = el(k === 'name' || k === 'video' || k === 'gear' ? 'input' : 'textarea', 'line'); i.maxLength = k === 'name' ? 40 : 300; i.value = old && old[k] || ''; i.placeholder = hint || ''; i.setAttribute('aria-label', label); return [k, i, LABEL(label, i)]; };
  const texts = [text('name', 'Name'), text('start', 'How to start', 'Stand tall, arms down.'), text('cue', 'Do it right'), text('miss', 'Watch out'), text('why', 'What it trains'), text('gear', 'Equipment', 'mat, ball'), text('video', 'Link to a video', 'https://')], n = (v, name) => plainNumber(v, name, 0, 9999, () => {});
  const a = n(old ? old.forms.full.n[0] : 10, 'First number'), b = n(old ? old.forms.full.n.at(-1) : 15, 'Last number'), goal = old && old.test ? old.test.full.n : null, ga = n(goal ? goal[0] : 15, 'First goal'), gb = n(goal ? goal.at(-1) : 25, 'Last goal'), how = text('how', 'How to test', 'Stop when your foot touches down.'), test = options([['', 'No test'], ['yes', 'With a test']], goal ? 'yes' : '', 'Test', () => show()), say = el('p', 'quiet'), tests = el('div'); say.setAttribute('role', 'status');
  const unit = options(unitList, now.unit, 'Counted in', () => {}), side = options(Object.entries(SIDES), now.side, 'In all or each side', () => {}), group = options(Object.entries(GROUPS), now.group, 'Group', () => {}), show = () => { tests.hidden = !test.value; };
  const pair = (label, x, y) => { const l = el('div', 'finish'); l.append(x, el('span', 'label', 'to'), y); return LABEL(label, l); }; tests.append(pair('Goals, from the first test to the last', ga, gb), how[2]); show();
  const back = () => openSub({ what: 'add' }), keep = push('btn main', old ? 'Save exercise' : 'Save and add', async () => {
    const get = Object.fromEntries([...texts, how].map(([k, i]) => [k, i.value.trim()])); if (!get.name) { say.textContent = 'Give it a name.'; return; } if (get.video && !isLink(get.video)) { say.textContent = 'The link has to start with https://'; return; } if (!isOpen()) return store.change();
    const word = unit.value, pace = UNITS[word][1], dose = '# ' + word + (side.value ? ' each ' + side.value : ''), c = { name: get.name, own: true, at: old ? old.at || '' : new Date().toISOString(), group: group.value, gear: get.gear.toLowerCase(), pace: [pace * (side.value ? 2 : 1)], forms: { full: { s: dose, n: [+a.value, +b.value] }, easy: { n: Math.max(1, Math.round(+a.value * .6)) } } };
    if (test.value) { c.test = { full: { s: dose, n: [+ga.value, +gb.value] } }; if (get.how) c.how = get.how; } for (const k of ['start', 'cue', 'miss', 'why', 'video']) if (get[k]) c[k] = get[k]; const id = draft.sub.id || newId();
    if (!await save('move-' + id, c)) { say.textContent = 'Not saved. Try again.'; return; } browseWords = ''; browseGroup = ''; if (!old) edit((x) => addMove(x, draft.day, id, draft.week)); back();
  });
  const row = el('div', 'finish gap'); row.append(keep, push('btn', 'Cancel', back), ...(old ? [sureButton('Remove', 'Take it out of the collection?', async () => { await save('move-' + draft.sub.id, { ...plain(old), gone: true }); back(); }, 'btn')] : []), say);
  return [el('h2', '', old ? 'Change the exercise' : 'Your own exercise'), panel('What it is', texts[0][2], LABEL('Group', group), ...texts.slice(1).map((t) => t[2])), panel('How much', LABEL('Counted in', unit, side), pair('From the first week to the last', a, b), LABEL('Test', test), tests), row];
};
const hardFrom = (steps) => { const e = Object.entries(steps || {}).find(([, v]) => v === 'hard'); return e ? e[0] : ''; };
