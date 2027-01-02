let live = [], place = '', week = 0, day = '', user = null, plan = null; // live: what to refresh on the page when something saved changes. place: what the page shows: plan, choose, parent, browse or edit
const onMarks = (fn) => { live.push(fn); fn(); };
const more = (title, make) => { const d = el('details'); d.append(el('summary', '', title)); let done = false; d.addEventListener('toggle', () => { if (d.open && !done) { done = true; d.append(...make()); } }); return d; };
const many = (n, one, other) => n + ' ' + (n === 1 ? one : other || one + 's'), and = (list) => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list.at(-1), capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const memo = { get: (k) => { try { return localStorage.getItem('gym-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('gym-' + k, v); } catch { /* then this device asks again next time */ } } };
const STAR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.5 9.5l6.6-.8z" fill="var(--ball)" stroke="var(--ball)" stroke-width="1.5" stroke-linejoin="round"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 12.5l3.5 3.5L17 9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* Whose plan the page shows. With one user and one plan nobody has to choose. With more of them this device remembers the last choice. */
const daysNow = () => (plan && store.days[plan.id]) || {}, recNow = (w, d) => recOf(daysNow(), w, d), stateNow = (w, d) => stateOf(recNow(w, d));
const oneOf = (list, key) => list.length === 1 ? list[0] : list.find((x) => x.id === memo.get(key)) || null;
function pick(stay) { // stay: a plan that is open stays open, also when a parent adds another one meanwhile
  const one = (list, now, key) => (stay && now && list.find((x) => x.id === now.id)) || oneOf(list, key); user = one(here(store.users), user, 'user'); plan = user ? one(plansOf(user.id), plan, 'plan-' + user.id) : null;
}
let shown = ''; const sign = () => JSON.stringify([user && user.id, plan]); // what the page was built for
function home() { pick(); shown = sign(); buildWeeks(); if (!user) chooseUser(); else if (!plan) choosePlan(); else go(currentWeek(plan, daysNow()), ''); }
function choose(title, lead, list) { // one big button each
  place = 'choose'; week = 0; day = ''; live = []; clearPlayers(); const box = el('div', 'choose');
  for (const [name, sub, run] of list) { const b = push('', undefined, () => { run(); home(); scrollTo(0, 0); }); b.append(el('b', '', name), el('span', '', sub)); box.append(b); }
  main.replaceChildren(el('h2', '', title), ...(lead ? [el('p', 'lead', lead)] : []), box); paintTop();
}
const chooseUser = () => { user = plan = null; buildWeeks(); choose('Who is training?', '', here(store.users).map((u) => [u.name, many(starsOf(leftFor(u.id)), 'star'), () => memo.set('user', u.id)])); };
function choosePlan() {
  const list = plansOf(user.id); plan = null; buildWeeks();
  choose(list.length ? 'Pick a plan' : 'No plan yet', list.length ? '' : 'A parent can make one. Tap the gear at the top right.', list.map((p) => [p.name, many(p.weeks, 'week') + ', now week ' + currentWeek(p, store.days[p.id] || {}), () => memo.set('plan-' + user.id, p.id)]));
}

/* the top: the choice, the stars and the weeks */
let weekButtons = [];
function buildWeeks() {
  weekButtons = plan ? everyWeek(plan).map((w) => { const b = push('', undefined, () => go(w, '', true)), s = el('span'); b.append(el('b', '', String(w)), s); b.id = 'pick-' + w; return [b, s, w]; }) : [];
  weeksBox.replaceChildren(...weekButtons.map(([b]) => b)); weeksBox.hidden = !plan;
}
document.getElementById('star').innerHTML = STAR;
document.getElementById('parents').addEventListener('click', () => goParent());
const giveOf = (p, w, d) => { const days = store.days[p.id] || {}; return giveFor(p, dayOf(p, days, w, d), recOf(days, w, d), w); };
const waitingIn = (p) => Object.keys(store.days[p.id] || {}).filter((k) => stateOf(store.days[p.id][k]) === 'wait').map((k) => k.split('-')).map(([w, d]) => [+w, d]).sort((a, b) => a[0] - b[0] || WEEK.indexOf(a[1]) - WEEK.indexOf(b[1]));
function paintTop() {
  const days = daysNow(); weeksBox.hidden = place !== 'plan'; // the weeks are for the plan on the page, not for the parent area
  for (const [b, s, w] of weekButtons) {
    const st = weekOf(plan, days, w), n = st.list.length, test = isTest(plan, w); b.classList.toggle('done', st.settled);
    s.textContent = st.settled ? 'Done' : st.sent ? st.sent + ' of ' + n : test ? 'Test' : ''; s.hidden = !s.textContent;
    if (w === week && place === 'plan') b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    b.setAttribute('aria-label', 'Week ' + w + (st.settled ? ', done' : st.sent ? ', ' + st.sent + ' of ' + many(n, 'session') : '') + (test ? ', test week' : ''));
  }
  const several = here(store.users).length > 1, plans = user ? plansOf(user.id).length > 1 : false, names = [several && user && user.name, plans && plan && plan.name].filter(Boolean); whoBox.hidden = !names.length;
  whoBox.replaceChildren(el('b', '', names.join(', ')), ...(several && user ? [push('', 'Change user', chooseUser)] : []), ...(plans && plan ? [push('', 'Change plan', choosePlan)] : []));
  const stars = user ? starsOf(leftFor(user.id)) : 0, more = user ? plansOf(user.id).reduce((a, p) => a + waitingIn(p).reduce((b, [w, d]) => b + dayStars(giveOf(p, w, d)), 0), 0) : 0;
  scoreBox.textContent = many(stars, 'star') + ' = ' + money(centsOf(stars, store.rate));
  waitBox.textContent = more ? more + ' more when a parent confirms' : ''; waitBox.hidden = !more;
  waitBox.parentElement.hidden = !canMark() || !user;
  saveBox.textContent = noteText();
}

/* A drawing that moves. An exercise without one has a place for it, or a link to its video. */
const isLink = (s) => /^https?:\/\/[^\s]+$/.test(s || '');
function videoLink(c) { const a = el('a', 'btn', 'Watch the video'); a.href = c.video; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
function picture(mv, c, small, name) { if (M[mv]) return player(mv, name || c.name, small); const box = el('div', 'stage none'); box.append(isLink(c.video) ? videoLink(c) : c.own ? '' : 'Drawing to come'); if (c.own && !box.textContent) box.hidden = true; return box; }

/* one test: goal, how, passed or not yet, and the number for who wants to save it */
const locked = (w, d) => !canMark() || !['open', 'back'].includes(stateNow(w, d)); // a session that was sent or confirmed stays as it is
function bestBefore(id, w, goal) { // only from tests of the same kind: seconds and repeats are not compared
  const kind = (g) => (g && g.text || '').replace(/\d+/g, '#'), same = (r) => { const m = r.copy && r.copy.list.find((x) => x.id === id); return m && kind(m.goal) === kind(goal); };
  const all = Object.entries(daysNow()).filter(([k, r]) => +k.split('-')[0] < w && same(r)).map(([, r]) => marksOf(r, id).n).filter(num); return all.length ? (goal.less ? Math.min : Math.max)(...all) : null;
}
function testBox(id, w, d, now) {
  const e = cardOf(id), box = el('div', 'test'), goal = el('p', 'dose'), two = el('div', 'two'), say = el('p', 'quiet'), how = el('p'), set = (v) => markDay(plan, w, d, { moves: { [id]: v } }), is = () => marksOf(recNow(w, d), id);
  const tap = (v) => () => { if (!locked(w, d)) set({ t: is().t === v ? null : v, n: null }); }, yes = push('yes', 'Passed', tap('yes')), no = push('no', 'Not yet', tap('no'));
  const got = el('label', 'got', 'Your number (optional)'), i = el('input', 'pin'), best = el('span', 'quiet'); i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 4; got.append(i); i.setAttribute('aria-label', 'Your number, ' + e.name);
  i.addEventListener('change', () => { const n = parseInt(i.value, 10), g = now().goal; if (locked(w, d) || !(n >= 0)) { i.value = is().n === undefined ? '' : is().n; if (!locked(w, d)) set({ n: null }); return; } set({ n, t: (g.less ? n <= g.n : n >= g.n) ? 'yes' : 'no' }); });
  say.setAttribute('role', 'status'); two.append(yes, no); box.append(el('p', 'label', 'Test'), goal, how, two, got, best, say);
  onMarks(() => {
    const g = now().goal || {}, r = is(), m = r.t, off = locked(w, d), tests = testsOf(plan, id), last = tests.at(-1) === w, b = bestBefore(id, w, g);
    goal.textContent = g.text; how.textContent = now().how || e.how || ''; how.hidden = !how.textContent; yes.setAttribute('aria-pressed', m === 'yes'); no.setAttribute('aria-pressed', m === 'no'); yes.disabled = no.disabled = i.disabled = off; if (document.activeElement !== i) i.value = r.n === undefined ? '' : r.n;
    best.textContent = b === null ? '' : 'Best before: ' + b; best.hidden = b === null;
    say.textContent = m === 'yes' ? (last ? 'Well done!' : now().no ? 'Good start!' : 'You move up a step.') : m === 'no' ? (now().no ? 'That is fine. You start with easier numbers.' : last || !plan.hold ? 'That is fine. Keep practicing this one.' : 'That is fine. Your numbers stay the same until the next test.') : now().again ? 'The same goal as last time.' : '';
  });
  return box;
}

/* the Done button of an exercise. It holds a checkmark for every round, and each tap colours the next one. With all of them the whole card looks done.
   With a test it waits for the answer to the test, which has its own buttons. Undo takes the last round off again. */
const TICK = '<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M3.5 10.5l6 6L20.5 4" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PAUSE = 800; // ms: a quick double tap is one tap
function roundsRow(id, w, d, li, now) {
  const box = el('div', 'rounds'), list = Array.from({ length: roundsOf(now(0), now()) }, (_, i) => i + 1), is = (r) => !!(marksOf(recNow(w, d), id).r || {})[r], testFirst = () => !!now().goal && !marksOf(recNow(w, d), id).t, set = (r, v) => markDay(plan, w, d, { moves: { [id]: { r: { [r]: v } } } });
  let last = 0; const early = () => { const t = Date.now(), soon = t - last < PAUSE; if (!soon) last = t; return soon; };
  const checks = () => { const s = el('span', 'checks'); s.innerHTML = TICK.repeat(list.length); return s; }, text = el('span'), marks = checks();
  const done = push('tick', undefined, () => { const r = list.find((x) => !is(x)); if (locked(w, d) || !r || testFirst() || early()) return; set(r, true); });
  const undo = push('undo', 'Undo', () => { const r = list.filter(is).pop(); if (locked(w, d) || !r || early()) return; set(r, null); }), full = el('p', 'big', 'All done!'), say = el('p', 'sr');
  undo.setAttribute('aria-label', 'Undo the last round'); say.setAttribute('role', 'status'); done.append(text, marks); if (list.length) full.append(checks()); box.append(done, full, undo, say);
  onMarks(() => {
    const n = list.filter(is).length, ready = moveDone(now(0), recNow(w, d), now()), wait = testFirst(), off = locked(w, d);
    [...marks.children].forEach((s, i) => s.classList.toggle('on', i < n)); say.textContent = n + ' of ' + many(list.length, 'round') + ' done';
    li.classList.toggle('done', ready); full.hidden = !ready; done.hidden = ready; text.textContent = wait ? 'First tap Passed or Not yet' : 'Done'; done.classList.toggle('first', wait); done.disabled = off || wait; undo.hidden = off || !n;
  });
  return box;
}

/* one exercise card. now() is the exercise as it is for this day, now(0) the day */
function card(id, i, w, d, now) {
  const e = cardOf(id), li = el('li', 'move'), body = el('div', 'body'), test = !!now().goal, tip = (t, x) => { const p = el('p', 'tip'); p.append(el('b', '', t + ' '), x); return p; };
  const top = el('div'), next = el('div', 'next'), dose = el('p', 'dose'), same = el('p', 'quiet', 'The same as before, until your next test.'), words = el('div'), start = el('span'), other = el('span'), otherTip = tip('Start:', other), rounds = roundsRow(id, w, d, li, now), after = now(0).rounds;
  let shown = '', extra = '';
  body.append(el('h4', '', (i + 1) + '. ' + e.name)); if (new Set(now(0).list.map((m) => m.stars)).size > 1) { const s = el('p', 'worth'); s.innerHTML = STAR; s.append(many(now().stars || 0, 'star')); body.append(s); } // only when the exercises of the day give different stars
  if (test) { words.append(el('p', 'label', many(after, 'round')), dose, otherTip); if (after) next.append(words); body.append(testBox(id, w, d, now), next); } else body.append(dose, same);
  onMarks(() => {
    const m = now(), a = m.no && marksOf(recNow(w, d), id).t === 'no' ? m.no : m.round, mv = test ? m.goal.mv : a.mv, second = test && after && a.mv !== mv ? a.mv : '';
    dose.textContent = a.text; same.hidden = test || !m.held;
    start.textContent = !test && a.start || e.start; other.textContent = a.start || ''; otherTip.hidden = !a.start; // the test is always the full version, the round after it can start another way
    if (mv !== shown) { if (shown) drop(top.firstChild); top.replaceChildren(picture(mv, e)); shown = mv; }
    if (second !== extra) { if (extra) { drop(next.lastChild); next.lastChild.remove(); } if (second) { const p = picture(second, e, true, e.name + ', after the test'); p.classList.add('small'); next.append(p); } next.classList.toggle('pic', !!second); extra = second; }
  });
  for (const [t, x] of [['Start:', e.start && start], ['Do it right:', e.cue], ['Watch out:', e.miss]]) if (x) body.append(tip(t, x));
  if (e.db && now().db) body.append(more('With a dumbbell (optional)', () => [el('p', '', e.db[1] + ' Start after 15 clean ones on each leg without it.'), player(e.db[0], e.name + ' with a dumbbell', true)].map((x) => { if (x.classList.contains('stage')) x.classList.add('small'); return x; })));
  const note = [e.note, now().note].filter(Boolean), extras = [].concat(e.why ? el('p', '', 'Trains: ' + e.why) : [], note.map((x) => el('p', 'tip', x)), test && e.src ? el('p', 'tip', 'The goal: ' + e.src) : []);
  if (extras.length) body.append(more('More', () => extras)); body.append(rounds);
  li.append(top, body); return li;
}

/* the end of a session: count, I'm done, waiting, confirmed */
const SAID = { back: 'Your parent sent it back. Check your checkmarks, then tap I\'m done again.', wait: (n) => 'Sent to your parent. You get ' + many(n, 'star') + ' when they confirm.', ok: (n) => 'Confirmed! You earned ' + many(n, 'star') + '.', rest: 'You rested this time. That is right when you are sick or hurt.' };
function sessionBox(w, d, now) {
  const box = el('section', 'end'), say = el('p', 'big'), row = el('div', 'finish'), all = now(0).list.length; let sure = false; // sure: she was asked about the missing ones
  const count = () => now(0).list.filter((m) => moveDone(now(0), recNow(w, d), m)).length, paint = () => {
    const s = stateNow(w, d), open = s === 'open' || s === 'back', n = count(), part = n && n < all, g = open ? null : s === 'ok' ? recNow(w, d).gave : giveOf(plan, w, d); if (!open || !part) sure = false;
    say.textContent = open ? (s === 'back' ? SAID.back + ' ' : '') + n + ' of ' + many(all, 'exercise') + ' done.' + (sure ? ' Send it like this? You get stars for what you did.' : '') : s === 'rest' ? SAID.rest : SAID[s](dayStars(g)); box.classList.toggle('yay', s === 'ok');
    send.hidden = !open; send.disabled = !canMark() || !n; send.textContent = sure ? 'Yes, send it' : 'I\'m done'; keep.hidden = !sure; undo.hidden = s !== 'wait'; undo.disabled = !canMark(); const k = weekOf(plan, daysNow(), w); on.hidden = w === plan.weeks || !k.list.length || k.sent !== k.list.length;
  };
  const send = push('btn main', 'I\'m done', () => { const n = count(); if (locked(w, d) || !n) return; if (n < all && !sure) { sure = true; paint(); return; } const sent = markDay(plan, w, d, { sent: 'waiting' }); if (n === all) fireworks.start(sent); }), keep = push('btn', 'Keep going', () => { sure = false; paint(); });
  const undo = push('btn', 'Not done yet', () => { if (stateNow(w, d) === 'wait') { fireworks.stop(); markDay(plan, w, d, { sent: null }); } }), on = push('btn main', 'Go to week ' + (w + 1), () => go(w + 1, '', true));
  say.setAttribute('role', 'status'); row.append(send, keep, undo, on); box.append(say, row); onMarks(paint);
  return box;
}

const todo = (list) => { const ul = el('ul', 'todo'); for (const [big, rest] of list) { const li = el('li'); li.append(el('b', '', big)); if (rest) li.append(' ', el('span', '', rest)); ul.append(li); } return ul; }; // how to do the session: the rounds and the rest
function dayView(d, w) {
  const out = [], kind = kindOf(plan, d, w), started = touched(recNow(w, d));
  if (!homeIn(plan, d, w) && !started) { out.push(el('h3', '', DAYS[d] + (kind === 'club' ? ': club day' : kind === 'home' ? '' : ': day off')), el('p', 'lead', kind === 'club' ? 'Nothing to do at home today.' : kind === 'home' ? 'No exercises are planned for this day.' : 'No club and no home session. Your muscles get stronger when they rest.')); return out; }
  let cur = dayOf(plan, daysNow(), w, d); const form = (x) => JSON.stringify([x.rounds, x.list.map((m) => [m.id, !!m.goal])]), drawn = form(cur), now = (id) => id === 0 ? cur : cur.list.find((m) => m.id === id);
  live.push(() => { cur = dayOf(plan, daysNow(), w, d); if (form(cur) !== drawn) { showDay(d); paintTop(); return true; } }); // another device started this day with other exercises
  const test = cur.list.some((m) => m.goal), need = gearOf(cur), rest = 'Rest ' + cur.rest + ' seconds';
  out.push(el('h3', '', DAYS[d] + (cur.title ? ': ' + cur.title : '')), el('p', 'meta', 'About ' + minutesOf(cur) + ' minutes.' + (need.length ? ' You need: ' + need.join(', ') + '.' : '')));
  if (cur.warm && cur.warm.list.length) {
    const ul = el('ul', 'warm'), n = cur.warm.rounds;
    for (const { id, text } of cur.warm.list) { const li = el('li'), b = el('div', 'body'); b.append(el('h4', '', WARM[id]), el('p', 'dose', text)); li.append(player(id, WARM[id], true), b); ul.append(li); }
    out.push(el('h3', 'part first', 'Warm-up'), todo([[many(n, 'round')], [many(cur.warm.minutes, 'minute'), n === 1 ? '' : n === 2 ? 'for both rounds' : 'for all rounds']]), ul);
  }
  const ol = el('ol', 'moves'); cur.list.forEach((m, i) => ol.append(card(m.id, i, w, d, (x) => now(x === 0 ? 0 : m.id))));
  const most = cur.list.reduce((a, m) => Math.max(a, roundsOf(cur, m)), 1);
  out.push(el('h3', 'part', test ? 'Test and exercises' : 'Exercises'), todo(test
    ? [['Test', 'Rest 1 minute after each']].concat(cur.rounds || cur.list.some((m) => !m.goal) ? [['Then ' + many(most, 'round'), rest + ' after each']] : [])
    : [[many(most, 'round')], [rest, 'after each exercise']]), ol, sessionBox(w, d, now));
  return out;
}

/* all tests of a test week, with goals */
const goalsIn = (w) => homeDays(plan, w).map((d) => [d, dayOf(plan, daysNow(), w, d).list.filter((m) => m.goal)]).filter(([, l]) => l.length);
function testList(w, goals) {
  const box = el('div', 'all'), d0 = el('details'); let n = 0;
  for (const [d, list] of goals) {
    const part = el('div'), ul = el('ul'); part.append(el('h4', '', DAYS[d]), ul);
    for (const m of list) { n++; const li = el('li'), i = el('i'); li.append(el('span', '', cardOf(m.id).name + ': ' + m.goal.text), i); ul.append(li); onMarks(() => { const r = marksOf(recNow(w, d), m.id), t = r.t; i.textContent = (r.n === undefined ? '' : r.n + ', ') + (t === 'yes' ? 'Passed' : t === 'no' ? 'Not yet' : t ? 'Done' : 'To do'); if (r.n !== undefined) i.textContent = capital(i.textContent.toLowerCase()); i.className = t || ''; }); }
    box.append(part);
  }
  d0.append(el('summary', '', n === 1 ? 'See the test' : 'See all ' + n + ' tests'), box); return d0;
}
function weekStars(w) { // the stars of this week: how many of how many, a bar with one part for every day and every bonus, and what gives them
  const box = el('section', 'earned'), head = el('p', 'count'), star = el('span'), say = el('span'), bar = el('div', 'bar'), list = el('ul'); star.innerHTML = STAR; head.append(star, say); for (const [k, v] of Object.entries({ role: 'progressbar', 'aria-label': 'Stars this week', 'aria-valuemin': 0 })) bar.setAttribute(k, v);
  const line = (n, what) => { const li = el('li'); li.append(el('b', '', String(n)), ' ' + what); return li; }, span = (a) => { const lo = Math.min(...a), hi = Math.max(...a); return lo === hi ? String(lo) : lo + ' to ' + hi; };
  onMarks(() => {
    const days = daysNow(), s = weekOf(plan, days, w), most = mostIn(plan, days, w), each = homeDays(plan, w).flatMap((d) => dayOf(plan, days, w, d).list.map((m) => m.stars || 0)), full = homeDays(plan, w).some((d) => dayOf(plan, days, w, d).full);
    const parts = [...s.list.map((d, i) => [stateOf(recOf(days, w, d)) === 'ok' ? dayStars(recOf(days, w, d).gave) : 0, most.list[i]]), [s.week, most.week], [s.tests, most.tests]].map(([a, b]) => [a, Math.max(a, b)]).filter(([, b]) => b), n = parts.reduce((a, p) => a + p[0], 0), all = parts.reduce((a, p) => a + p[1], 0), text = n + ' of ' + many(all, 'star');
    say.textContent = text + ' this week'; bar.setAttribute('aria-valuenow', n); bar.setAttribute('aria-valuemax', all); bar.setAttribute('aria-valuetext', text); box.hidden = !all;
    bar.replaceChildren(...parts.map(([a, b]) => { const i = el('i', a ? 'on' : ''); i.style.flexGrow = b; i.style.setProperty('--full', Math.round(100 * a / b) + '%'); return i; }));
    list.replaceChildren(...[].concat(each.some(Boolean) ? line(span(each), 'each exercise') : [], full ? line(span(most.list), 'a whole day') : [], plan.bonus.passed && most.tests !== undefined && isTest(plan, w) ? line('+' + plan.bonus.passed, 'each passed test') : [], most.week ? line('+' + most.week, 'all ' + many(s.list.length, 'session')) : [], most.tests ? line('+' + most.tests, 'every test done') : []));
  });
  box.append(head, bar, list); return box;
}

const dayBox = el('div', 'day');
let dayButtons = [], liveWeek = [];
const clearPlayers = () => { for (const P of players) watch.unobserve(P.box); players = []; };
function showDay(d, byUser) {
  day = d; clearPlayers(); live = liveWeek.slice();
  dayBox.replaceChildren(...dayView(d, week));
  dayButtons.forEach((b, k) => { if (WEEK[k] === d) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  if (byUser) { const y = dayBox.offsetTop - 90; if (scrollY > y) scrollTo(0, y); }
}
function bestDay(w) { // today's session if it is still to do, else the next one
  const t = (new Date().getDay() + 6) % 7, open = homeDays(plan, w).filter((d) => ['open', 'back'].includes(stateNow(w, d)));
  return WEEK.map((_, k) => WEEK[(t + k) % 7]).find((d) => open.includes(d)) || homeDays(plan, w)[0] || 'mon';
}
const DAY_WORD = { ok: 'Done', rest: 'Rest', wait: 'Sent', back: 'Back' };
const startList = () => { const gear = [...new Set(everyWeek(plan).flatMap((w) => homeDays(plan, w).flatMap((d) => gearOf(dayFor(plan, d, w, () => {})))))]; return [
  ['You need', capital(and([...gear, 'timer'])) + '.'], ['Warm up first', 'Every time. It is at the top of each home day.'], ['Good shape first', 'When you lose the shape in the drawing, stop that exercise.'],
  ['Stop if it hurts', 'Tell a parent and your coach. Tired muscles are fine. Pain is not.'], ['Have fun!']]; };
function go(w, d, byUser) {
  place = 'plan'; week = w; live = []; dayBox.replaceChildren(); const homes = homeDays(plan, w), goals = isTest(plan, w) ? goalsIn(w) : [], out = [el('h2', '', 'Week ' + w), el('p', 'meta', homes.length ? many(homes.length, 'home session') + ': ' + and(homes.map((x) => DAYS[x])) : 'No home sessions this week'), weekStars(w)];
  if (w === 1) { const p = el('section', 'panel'); const ul = el('ul', 'points'); for (const [t, x] of startList()) { const li = el('li'); li.append(el('b', '', t)); if (x) li.append(x); ul.append(li); } p.append(el('h3', '', 'Before you start'), ul); out.push(p); }
  if (goals.length) {
    const p = el('section', 'panel'), say = el('p', 'lead'), all = goals.flatMap(([x, l]) => l.map((m) => [x, m.id])), after = new Set(goals.map(([x]) => dayOf(plan, daysNow(), w, x).rounds)), n = after.size === 1 ? [...after][0] : 0; p.append(el('h3', '', w === Math.min(...plan.tests) ? 'Start test this week' : 'Test this week'), say, testList(w, goals)); out.push(p);
    onMarks(() => { const t = all.map(([x, id]) => marksOf(recNow(w, x), id).t), yes = t.filter((v) => v === 'yes').length, no = t.filter((v) => v === 'no').length; say.textContent = yes + no ? yes + ' passed, ' + no + ' not yet, ' + t.filter((v) => !v).length + ' to do.' : 'You test each exercise once, on its own day.' + (n ? ' Then you do ' + many(n, 'round') + '.' : ''); });
  }
  const nav = el('nav', 'days'); nav.setAttribute('aria-label', 'Days');
  dayButtons = WEEK.map((x) => {
    const at = homes.includes(x) || touched(recNow(w, x)), kind = at ? 'home' : kindOf(plan, x, w) === 'club' ? 'club' : 'off', b = push(kind, undefined, () => showDay(x, true)), s = el('span'), test = goals.some(([g]) => g === x); b.append(tabOf(x), s); nav.append(b);
    onMarks(() => { const word = kind === 'club' ? 'Club' : kind === 'off' ? 'Off' : DAY_WORD[stateNow(w, x)] || (test ? 'Test' : 'Home'); const ok = word === 'Done'; if (ok) s.innerHTML = CHECK; else s.textContent = word; b.classList.toggle('ok', ok); b.setAttribute('aria-label', DAYS[x] + ': ' + (kind === 'club' ? 'club day' : kind === 'off' ? 'day off' : 'home session, ' + word)); });
    return b;
  });
  main.replaceChildren(...out, nav, dayBox); liveWeek = live;
  showDay(d || bestDay(w)); paintTop();
  if (byUser) scrollTo(0, main.offsetTop);
}
store.change = () => {
  if (!place && (store.mode === 'wait' || store.mode === 'slow')) return paintTop(); // nobody knows yet whose plan it is
  if (!place) return home(); if (place === 'choose') return user ? choosePlan() : chooseUser();
  const before = plan && plan.id, was = [week, day]; pick(true);
  if (sign() !== shown) { shown = sign(); buildWeeks(); if (place === 'plan') return plan && plan.id === before && was[0] <= plan.weeks ? go(...was) : home(); } // the plan was changed, here or on another device
  for (const fn of live.slice()) if (fn() === true) return;
  paintTop();
};
still.addEventListener('change', () => { for (const P of players) { P.on = !still.matches; P.t = 0; P.show(); } run(); });
