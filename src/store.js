/* Everything saved is under the long word of the private link, so every device that opens the link has the same.
   book: one small document for every user, plan, day that was started, own exercise and payment, and for the rate and the PIN check.
   saved: the entries from before there were plans. They are only read, see old.js.
   A tap without internet waits in the browser and is sent when the internet is back. */
const store = { marks: {}, book: {}, cards: {}, users: [], plans: [], days: {}, payments: [], rate: OLD.rate, ways: {}, pin: null, mode: 'wait', online: null, waiting: false, failed: false, change() {} };
const STAR_WAYS = { money: 'Stars and rewards', stars: 'Stars only', none: 'None' }, hasStars = () => store.ways.stars !== 'none', hasMoney = () => (store.ways.stars || 'money') === 'money', approves = () => store.ways.approve !== false; // the settings for all plans. They only hide: what was earned stays.
const copyOf = (x) => JSON.parse(JSON.stringify(x)), num = (x) => typeof x === 'number' && isFinite(x) && x >= 0, intIn = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x), DAY_ID = /^day-([a-z0-9]+)-(\d+)-(mon|tue|wed|thu|fri|sat|sun)$/;
const isSteps = (x, ok) => x === undefined || (isMap(x) && Object.entries(x).every(([w, v]) => intIn(+w, 1, 53) && ok(v))), okWarm = (x) => x === null || (isMap(x) && num(x.rounds) && num(x.minutes) && Array.isArray(x.list) && x.list.every((i) => isMap(i) && typeof i.id === 'string' && num(i.n) && okAs(i.as)));
function okPlan(doc) { // a plan that is not whole would break the page, so it is left out
  let p; try { p = modern(doc); } catch { return false; }
  return typeof p.name === 'string' && typeof p.user === 'string' && intIn(p.weeks, 1, 52) && Array.isArray(p.tests) && p.tests.every((w) => intIn(w, 1, 52)) && isMap(p.week) && isMap(p.bonus) && isMap(p.days) && isMap(p.moves) && Object.values(p.week).every((x) => isSteps(x, (v) => typeof v === 'string'))
    && Object.values(p.moves).every((m) => isMap(m) && Array.isArray(m.n) && m.n.length > 0 && m.n.every(num) && (!m.test || Object.values(m.test).every(num)) && okAs(m.as) && okAs(m.testAs))
    && Object.entries(p.days).every(([d, x]) => d in DAYS && isMap(x) && isSteps(x.title, (t) => typeof t === 'string') && ['rounds', 'rest', 'full'].every((k) => isSteps(x[k], num)) && isSteps(x.warm, okWarm) && isSteps(x.list, (l) => Array.isArray(l) && l.every((id) => id in p.moves)));
}
const okCard = (c) => typeof c.name === 'string' && (c.group in GROUPS || c.group in WARM_GROUPS) && Array.isArray(c.pace) && isMap(c.forms) && isMap(c.forms.full) && typeof c.forms.full.s === 'string' && Array.isArray(c.forms.full.n) && (!c.test || (isMap(c.test.full) && typeof c.test.full.s === 'string' && Array.isArray(c.test.full.n)));
const KINDS = [[/^user-[a-z0-9]+$/, (v) => typeof v.name === 'string'], [/^plan-[a-z0-9]+$/, okPlan], [/^move-[a-z0-9]+$/, okCard], [DAY_ID, (v) => (!v.moves || isMap(v.moves)) && (v.ok !== 'yes' || (isMap(v.gave) && Array.isArray(v.gave.days))) && (!v.copy || Array.isArray(v.copy.list))],
  [/^paid-[a-z0-9]+$/, (v) => isMap(v.items) && Object.values(v.items).every(num) && num(v.cents) && num(v.stars) && typeof v.at === 'string'], [/^rate$/, (v) => num(v.cents) && v.cents > 0], [/^settings$/, (v) => ['start', 'cue', 'miss', 'approve'].every((k) => v[k] === undefined || typeof v[k] === 'boolean') && (v.stars === undefined || v.stars in STAR_WAYS)], [/^pin$/, (v) => typeof v.salt === 'string' && typeof v.hash === 'string']];
const okIn = (kinds) => (k, v) => isMap(v) && kinds.some(([re, ok]) => re.test(k) && ok(v)), okDoc = okIn(KINDS), okOld = okIn(OLD_KINDS);
const only = (docs, ok) => Object.fromEntries(Object.entries(docs).filter(([k, v]) => ok(k, v)));
let oldSeen = '', oldRead = {}; // the days from the old entries, worked out again only when one of them changes
function take({ saved, book }) {
  const old = only(saved, okOld), o = only(book, okDoc), named = (kind) => Object.entries(o).filter(([k]) => k.startsWith(kind + '-')).map(([k, v]) => ({ ...v, id: k.slice(kind.length + 1) })), byAge = (a, b) => (a.at || '').localeCompare(b.at || '');
  store.book = o; store.marks = Object.fromEntries(Object.entries(old).filter(([, v]) => typeof v.value === 'string').map(([k, v]) => [k, v.value]));
  store.cards = Object.fromEntries(named('move').map((c) => [c.id, c]));
  const first = { id: 'first', user: 'first', ...FIRST }, without = (steps, f) => steps && Object.fromEntries(Object.entries(steps).map(([w, v]) => [w, f(v)])); // an exercise that is gone is left out
  const known = (p) => ({ ...p, moves: Object.fromEntries(Object.entries(p.moves).filter(([id]) => cardOf(id))), days: Object.fromEntries(Object.entries(p.days).map(([d, x]) => [d, { ...x, list: without(x.list, (l) => l.filter(cardOf)) || {}, warm: without(x.warm, (t) => t && { ...t, list: t.list.filter((i) => cardOf(i.id)) }) || {} }])) });
  // A new page starts with nothing. Who trained with the page before there were plans has the first plan without it being saved: the old ticks and payments say so, or a day, a name or a change that was saved for it later
  const before = Object.keys(store.marks).length > 0 || Object.keys(old).some((k) => k.startsWith('paid-')) || Object.keys(o).some((k) => /^((user|plan)-first$|day-first-)/.test(k)), withFirst = (x, list) => before && !list.some((y) => y.id === x.id) ? [x, ...list] : list;
  store.users = withFirst({ id: 'first', name: ATHLETE.charAt(0).toUpperCase() + ATHLETE.slice(1) }, named('user').sort(byAge)); store.plans = withFirst(first, named('plan').sort(byAge).map(modern).map(known));
  const key = JSON.stringify(store.marks); if (key !== oldSeen) { oldSeen = key; oldRead = oldDays(store.marks); }
  store.days = { first: { ...oldRead } }; for (const k in o) { const m = DAY_ID.exec(k); if (m) (store.days[m[1]] = store.days[m[1]] || {})[m[2] + '-' + m[3]] = o[k]; } // a day that is in the book wins over its old entries
  store.payments = [...Object.entries(old).filter(([k]) => k.startsWith('paid-')).map(([k, v]) => ({ ...oldPayment(v), id: k, user: 'first', old: true })), ...Object.entries(o).filter(([k]) => k.startsWith('paid-')).map(([k, v]) => ({ ...v, id: k }))].sort((a, b) => b.at.localeCompare(a.at));
  store.rate = (o.rate || old.rate || { cents: OLD.rate }).cents; store.ways = o.settings || {}; store.pin = o.pin || old.pin || null;
}
const here = (list) => list.filter((x) => !x.gone), plansOf = (user) => here(store.plans).filter((p) => p.user === user), userOf = (id) => store.users.find((u) => u.id === id);
const earnedBy = (user) => Object.assign({}, ...store.plans.filter((p) => p.user === user).map((p) => earnedIn(p, store.days[p.id] || {}))), leftFor = (user) => unpaid(earnedBy(user), store.payments); // a plan that was removed keeps the stars it gave

/* Own changes that are still on the way win until the server has answered */
const blend = (doc, part) => { const o = { ...doc }; for (const k in part) { const v = part[k]; if (v === null) delete o[k]; else o[k] = isMap(v) ? blend(isMap(o[k]) ? o[k] : {}, v) : v; } return o; }; // only what is in part changes, and null takes it away
let seen = { saved: {}, book: {} }, mine = [];
const view = (docs) => { if (docs) seen = docs; const o = { ...seen.book }; for (const { k, v, part } of mine) { if (part) o[k] = blend(o[k] || {}, part); else if (v) o[k] = v; else delete o[k]; } take({ saved: seen.saved, book: o }); };
const familyKey = () => { const m = /^\/f\/([a-z0-9]{20,40})\/?$/.exec(location.pathname); return m ? m[1] : ''; };
function openStore() {
  const key = familyKey(), set = (mode) => { store.mode = mode; store.change(); };
  take(seen); if (!key || !window.connectOnline || !window.GYM_CONFIG) return set(key ? 'lost' : 'nolink');
  let answered = false, kept = null, late = !navigator.onLine, sending = 0;
  const show = (docs, mode) => { view(docs); set(mode); };
  const patience = setTimeout(() => { late = true; if (!answered && kept) show(kept, 'offline'); }, 2500); // no answer yet: show what this browser has from last time
  const slow = setTimeout(() => { if (!answered && !kept) set('slow'); }, 10000), stopTimers = () => { answered = true; clearTimeout(patience); clearTimeout(slow); };
  const gone = (e) => { stopTimers(); set(e && e.code === 'permission-denied' ? 'badlink' : 'lost'); };
  try {
    store.online = window.connectOnline(window.GYM_CONFIG, key);
    store.online.watch((docs, fromServer, pending, closed) => { // closed: only the entries from before there were plans can be read, and nothing can be saved
      if (fromServer) stopTimers();
      if (!answered) { if (Object.keys(docs.saved).length + Object.keys(docs.book).length) kept = docs; if (!late || !kept) return; } // an empty answer without internet does not mean 0 stars
      if (!pending) { clearTimeout(sending); sending = 0; store.waiting = false; }
      else if (!sending) sending = setTimeout(() => { store.waiting = true; store.change(); }, 2500);
      show(docs, closed ? 'closed' : fromServer ? 'saved' : 'offline');
    }, gone);
  } catch (e) { gone(e); }
}
const canMark = () => store.mode === 'saved' || store.mode === 'offline', canRead = () => canMark() || store.mode === 'closed';
async function send(own, go) { // answers false when it was refused
  mine.push(own); store.failed = false; view(); store.change();
  const settle = (ok) => { mine = mine.filter((x) => x !== own); if (!ok) { store.failed = true; view(); store.change(); } return ok; };
  return Promise.race([Promise.resolve().then(go).then(() => settle(true), () => settle(false)), new Promise((r) => setTimeout(() => r(true), 4000))]); // no answer yet: it waits for the internet, and the note at the top says so
}
const save = async (k, doc) => { const v = doc && copyOf(doc); return canMark() && (!v || okDoc(k, v)) ? send({ k, v }, () => v ? store.online.set(k, v) : store.online.remove(k)) : false; }; // doc is the whole document, or nothing to remove it
const amend = async (k, change) => { const part = copyOf(change); return canMark() && okDoc(k, blend(store.book[k] || {}, part)) ? send({ k, part }, () => store.online.amend(k, part)) : false; }; // only what changes, so two devices can change the same document
function markDay(plan, w, d, part) { // the first mark of a day also saves what the day is, and what was marked on it before there were plans
  const k = 'day-' + plan.id + '-' + w + '-' + d, days = store.days[plan.id] || {}, rec = recOf(days, w, d), copy = touched(rec) && rec.copy ? {} : { copy: dayOf(plan, days, w, d) };
  return amend(k, store.book[k] ? { ...copy, ...part } : blend({ ...rec, ...copy }, part));
}
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
async function pinHash(pin, salt) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)))].map((b) => b.toString(16).padStart(2, '0')).join(''); }
const SAVE_NOTE = { wait: 'Loading', slow: 'Still loading. Check the internet.', saved: '', // all is well: nothing to say
  closed: 'All that is saved is safe, but nothing new can be saved right now.', offline: 'No internet right now. This is how it was last time.', nolink: 'Open your private link to see your plan.', badlink: 'This link does not open a plan. Check that you have all of it.', lost: 'Nothing can be saved right now. Check the internet, then open the page again.' };
const noteText = () => store.failed ? 'That tap was not saved. Tap it again.' : store.waiting ? 'Your last taps are not saved online yet. Keep this page open until the internet is back.' : SAVE_NOTE[store.mode];
