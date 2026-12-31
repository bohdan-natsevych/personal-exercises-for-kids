let live = [], week = 0, day = -1, chosen = false; // live: what to refresh on the page when something saved changes
const onMarks = (fn) => { live.push(fn); fn(); };
const mark = (k) => store.marks[k], isTest = (w) => TEST_WEEKS.includes(w);
const pairs = (list) => { const dl = el('dl'); for (const [t, d] of list) { const w = el('div'); w.append(el('dt', '', t), el('dd', '', d)); dl.append(w); } return dl; };
const more = (title, make) => { const d = el('details'); d.append(el('summary', '', title)); let done = false; d.addEventListener('toggle', () => { if (d.open && !done) { done = true; d.append(...make()); } }); return d; };
const STAR = '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7L2.5 9.5l6.6-.8z" fill="var(--ball)" stroke="var(--ball)" stroke-width="1.5" stroke-linejoin="round"/></svg>';

/* the picker and the balance */
const weekButtons = Array.from({ length: WEEKS }, (_, i) => {
  const w = i + 1, b = push('', undefined, () => { chosen = true; go(w, -1, true); }), s = el('span');
  b.append(el('b', '', String(w)), s); b.id = 'pick-' + w; weeksBox.append(b); return [b, s, w];
});
document.getElementById('star').innerHTML = STAR;
document.getElementById('parents').addEventListener('click', () => { chosen = true; goParent(); });
function paintTop() {
  const m = store.marks, items = toPay(m, store.payments), stars = starsOf(items); let waiting = 0;
  for (const [b, s, w] of weekButtons) {
    const st = weekState(w, m), d = st.settled; waiting += st.wait; b.classList.toggle('done', d);
    s.textContent = d ? 'Done' : st.sent ? st.sent + ' of 3' : isTest(w) ? 'Test' : ''; s.hidden = !s.textContent;
    if (w === week) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    b.setAttribute('aria-label', 'Week ' + w + (d ? ', done' : st.sent ? ', ' + st.sent + ' of 3 sessions' : '') + (isTest(w) ? ', test week' : ''));
  }
  scoreBox.textContent = stars + ' stars = ' + money(centsOf(stars, store.rate));
  waitBox.textContent = waiting ? waiting * STARS + ' more when a parent confirms' : ''; waitBox.hidden = !waiting;
  waitBox.parentElement.hidden = !canMark();
  saveBox.textContent = noteText();
}

/* one test: goal, how, passed or not yet */
const locked = (w, d) => !canMark() || !['open', 'back'].includes(sessionState(w, d, store.marks)); // a session that was sent or confirmed stays as it is
const tickKey = (w, d, id) => 'tick-' + sid(w, d) + '-' + id;
function testBox(id, w, d, one) {
  const e = EX[id], k = testKey(w, id), box = el('div', 'test'), goal = el('p', 'dose'), two = el('div', 'two'), say = el('p', 'quiet');
  const tap = (v) => async () => { if (locked(w, d)) return; const off = mark(k) === v; if (off && mark(tickKey(w, d, id))) await setMark(tickKey(w, d, id)); setMark(k, off ? undefined : v); }, yes = push('yes', 'Passed', tap('yes')), no = push('no', 'Not yet', tap('no'));
  say.setAttribute('role', 'status'); two.append(yes, no); box.append(el('p', 'label', one ? 'Test' : 'Round 1: test'), goal, el('p', '', e.how), two, say);
  onMarks(() => {
    const g = goalFor(id, w, store.marks), m = mark(k);
    goal.textContent = g.text; yes.setAttribute('aria-pressed', m === 'yes'); no.setAttribute('aria-pressed', m === 'no'); yes.disabled = no.disabled = locked(w, d);
    say.textContent = m === 'yes' ? (w === 1 ? 'Good start!' : w < 12 ? 'You move up a step.' : 'Well done!') : m === 'no' ? (w === 1 ? 'That is fine. You start with easier numbers.' : w < 12 ? 'That is fine. Your numbers stay the same until the next test.' : 'That is fine. Keep practicing this one.') : g.again ? 'The same goal as last time.' : '';
  });
  return box;
}

/* one exercise card */
function card(id, i, w, d) {
  const e = EX[id], li = el('li', 'move'), body = el('div', 'body'), test = isTest(w) && testsOf(d).includes(id), one = (d.single || []).includes(w);
  const top = el('div'), next = el('div', 'next'), dose = el('p', 'dose'), same = el('p', 'quiet', 'The same as before, until your next test.'), words = el('div'), k = tickKey(w, d, id);
  const tick = push('tick', '', () => { if (!locked(w, d) && !(test && !mark(testKey(w, id)))) setMark(k, mark(k) ? undefined : 'yes'); });
  let shown = '', extra = '';
  body.append(el('h4', '', (i + 1) + '. ' + e.name));
  if (test) { words.append(el('p', 'label', 'Round 2'), dose); next.append(words); body.append(testBox(id, w, d, one)); if (!one) body.append(next); } else { body.append(dose, same); if (isTest(w)) body.append(el('p', 'quiet', 'No test for this one today.')); }
  onMarks(() => {
    const a = amountFor(id, w, store.marks), mv = test ? goalFor(id, w, store.marks).mv : a.mv, second = test && !one && a.mv !== mv ? a.mv : '', on = !!mark(k), first = test && !mark(testKey(w, id));
    dose.textContent = a.text; same.hidden = test || !a.held || w < 4;
    if (mv !== shown) { if (shown) drop(top.firstChild); top.replaceChildren(player(mv, e.name)); shown = mv; }
    if (second !== extra) { if (extra) { drop(next.lastChild); next.lastChild.remove(); } if (second) { const p = player(second, e.name + ', round 2', true); p.classList.add('small'); next.append(p); } next.classList.toggle('pic', !!second); extra = second; }
    tick.textContent = on ? 'Done' : first ? 'First tap Passed or Not yet' : 'Tick when all rounds are done'; tick.setAttribute('aria-pressed', on); tick.disabled = locked(w, d) || (first && !on);
  });
  const tip = (t, x) => { const p = el('p', 'tip'); p.append(el('b', '', t + ' '), x); return p; };
  body.append(tip('Do it right:', e.cue), tip('Watch out:', e.miss));
  if (e.db && d.db && !(test && one)) body.append(more('With a dumbbell, if you want', () => [el('p', '', e.db[1] + ' Start after 15 clean ones on each leg without it.'), player(e.db[0], e.name + ' with a dumbbell', true)].map((x) => { if (x.classList.contains('stage')) x.classList.add('small'); return x; })));
  body.append(more('More', () => [el('p', '', 'Trains: ' + e.why)].concat(e.note ? [el('p', 'tip', e.note)] : [], test ? [el('p', 'tip', e.src ? 'The goal: ' + e.src : 'The goal is an estimate. Your coach may change it.')] : [])), tick);
  li.append(top, body); return li;
}

/* the end of a session: count, I'm done, waiting, confirmed */
const SAID = { back: 'Your parent sent it back. Check your ticks, then tap I\'m done again.', wait: 'Sent to your parent. You get ' + STARS + ' stars when they confirm.', ok: 'Confirmed! You earned ' + STARS + ' stars.', rest: 'You rested this time. That is right when you are sick or hurt.' };
function sessionBox(w, d) {
  const box = el('section', 'end'), say = el('p', 'big'), row = el('div', 'finish'), k = 'done-' + sid(w, d);
  const send = push('btn main', 'I\'m done', () => { if (!locked(w, d) && ready()) setMark(k, 'waiting'); }), undo = push('btn', 'Not done yet', () => { if (sessionState(w, d, store.marks) === 'wait') setMark(k); }), on = push('btn main', 'Go to week ' + (w + 1), () => go(w + 1, -1, true));
  const count = () => d.list.filter((id) => mark(tickKey(w, d, id))).length, ready = () => count() === d.list.length && (!isTest(w) || testsDone(w, d, store.marks));
  say.setAttribute('role', 'status'); row.append(send, undo, on); box.append(say, row);
  onMarks(() => {
    const s = sessionState(w, d, store.marks), open = s === 'open' || s === 'back', n = count();
    say.textContent = open ? (s === 'back' ? SAID.back + ' ' : '') + n + ' of ' + d.list.length + ' ticked.' : SAID[s]; box.classList.toggle('yay', s === 'ok');
    send.hidden = !open; send.disabled = !canMark() || !ready(); undo.hidden = s !== 'wait'; undo.disabled = !canMark(); on.hidden = w === WEEKS || weekState(w, store.marks).sent !== 3;
  });
  return box;
}

function dayView(d, w) {
  const out = [];
  if (d.kind !== 'home') { out.push(el('h3', '', d.name + (d.kind === 'club' ? ': club day' : ': day off')), el('p', 'lead', d.kind === 'club' ? 'Nothing to do at home today.' : 'No club and no home session. Your muscles get stronger when they rest.')); return out; }
  const n = d.list.length, test = isTest(w), block = Math.max(0, TEST_WEEKS.findIndex((t) => w <= t) - 1), rest = REST[block];
  out.push(el('h3', '', d.name + ': ' + d.title), el('p', 'meta', 'About ' + ((d.mins || {})[w] || 30) + ' minutes. You need ' + d.need + '.'));
  const ul = el('ul', 'warm');
  for (const [id, dose] of d.warm) { const li = el('li'), b = el('div', 'body'); b.append(el('h4', '', WARM[id]), el('p', 'dose', dose)); li.append(player(id, WARM[id], true), b); ul.append(li); }
  out.push(el('h3', 'part first', 'Warm-up'), el('p', 'lead', 'Do these 4, then do them once more. It takes 5 minutes.'), ul);
  const ol = el('ol', 'moves'); d.list.forEach((id, i) => ol.append(card(id, i, w, d)));
  out.push(el('h3', 'part', test ? 'Test and exercises' : 'Exercises'), el('p', 'lead', (d.single || []).includes(w)
    ? 'Today you only do the tests, 1 round. Try each goal, tap Passed or Not yet, and rest 1 minute.' : test
    ? 'Round 1 is the test. Try each goal, tap Passed or Not yet, and rest 1 minute. Then do round 2 with the smaller numbers.'
    : 'Do 1 to ' + n + ', then start again. ' + d.rounds + ' rounds in all. Rest ' + rest + ' seconds after each exercise.'), ol, sessionBox(w, d));
  return out;
}

/* all tests of a test week, with goals */
function testList(w) {
  const box = el('div', 'all'), d0 = el('details');
  for (const d of HOME) {
    const part = el('div'), ul = el('ul'); part.append(el('h4', '', d.name), ul);
    for (const id of testsOf(d)) { const li = el('li'), a = el('span'), i = el('i'); li.append(a, i); ul.append(li); onMarks(() => { const m = mark(testKey(w, id)); a.textContent = EX[id].name + ': ' + goalFor(id, w, store.marks).text; i.textContent = m === 'yes' ? 'Passed' : m === 'no' ? 'Not yet' : 'To do'; i.className = m || ''; }); }
    box.append(part);
  }
  d0.append(el('summary', '', 'See all ' + allTests().length + ' tests'), box); return d0;
}
function weekLine(w) { // stars of this week
  const p = el('p', 'lead'), all = (isTest(w) ? 5 : 4) * STARS;
  onMarks(() => { const s = weekState(w, store.marks), got = (s.ok + s.bonus + s.tests) * STARS; p.textContent = (got ? got + ' of ' + all + ' stars this week. ' : all + ' stars this week. ') + STARS + ' for each session, ' + STARS + ' more for all three' + (isTest(w) ? ' and ' + STARS + ' more for doing every test, passed or not.' : '.'); });
  return p;
}

const dayBox = el('div', 'day');
let dayButtons = [], liveWeek = [];
const clearPlayers = () => { for (const P of players) watch.unobserve(P.box); players = []; };
function showDay(i, user) {
  day = i; clearPlayers(); live = liveWeek.slice();
  dayBox.replaceChildren(...dayView(DAYS[i], week));
  dayButtons.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  if (user) { const y = dayBox.offsetTop - 80; if (scrollY > y) scrollTo(0, y); }
}
function bestDay(w) { // today's session if it is still to do, else the next one
  const t = (new Date().getDay() + 6) % 7, open = (i) => DAYS[i].kind === 'home' && ['open', 'back'].includes(sessionState(w, DAYS[i], store.marks));
  for (let k = 0; k < 7; k++) if (open((t + k) % 7)) return (t + k) % 7;
  return 1;
}
const DAY_WORD = { ok: 'Done', rest: 'Rest', wait: 'Sent', back: 'Back' };
function go(w, d, user) {
  week = w; live = []; dayBox.replaceChildren(); const test = isTest(w), out = [el('h2', '', 'Week ' + w), el('p', 'meta', '3 home sessions: Tuesday, Friday and Sunday'), weekLine(w)];
  if (w === 1) { const p = el('section', 'panel'); p.append(el('h3', '', 'Before you start'), pairs(START), more('For parents', () => [pairs(PARENT)])); out.push(p); }
  if (test) {
    const p = el('section', 'panel'), say = el('p', 'lead'); p.append(el('h3', '', w === 1 ? 'Start test this week' : 'Test this week'), say, testList(w)); out.push(p);
    onMarks(() => { const ids = allTests(), yes = ids.filter((id) => mark(testKey(w, id)) === 'yes').length, no = ids.filter((id) => mark(testKey(w, id)) === 'no').length; say.textContent = yes + no ? yes + ' passed, ' + no + ' not yet, ' + (ids.length - yes - no) + ' to do.' : 'You test each exercise once, on its own day. It is round 1 of that day.'; });
  }
  const nav = el('nav', 'days'); nav.setAttribute('aria-label', 'Days');
  dayButtons = DAYS.map((x, i) => {
    const b = push(x.kind, undefined, () => showDay(i, true)), s = el('span'); b.append(x.tab, s); nav.append(b);
    onMarks(() => { const word = x.kind === 'club' ? 'Club' : x.kind === 'off' ? 'Off' : DAY_WORD[sessionState(w, x, store.marks)] || (test ? 'Test' : 'Home'); s.textContent = word; b.classList.toggle('ok', word === 'Done'); b.setAttribute('aria-label', x.name + ': ' + (x.kind === 'club' ? 'club day' : x.kind === 'off' ? 'day off' : 'home session, ' + word)); });
    return b;
  });
  main.replaceChildren(...out, nav, dayBox); liveWeek = live;
  showDay(d < 0 ? bestDay(w) : d); paintTop();
  if (user) scrollTo(0, main.offsetTop);
}
let first = true;
store.change = () => {
  if (first && canMark()) { // what is saved is here: open the week she is in
    first = false; const w = currentWeek(store.marks);
    if (!chosen) go(w, -1);
  }
  for (const fn of live.slice()) fn(); paintTop();
};
still.addEventListener('change', () => { for (const P of players) { P.on = !still.matches; P.t = 0; P.show(); } run(); });
