/* Everything saved is one small document each: ticks, tests, sessions, confirmations, payments, the rate and the PIN check.
   They are online under the long word of the private link, so every device that opens the link has the same ones.
   A tap without internet waits in the browser and is sent when the internet is back. */
const store = { docs: {}, marks: {}, payments: [], rate: RATE, pin: null, mode: 'wait', online: null, waiting: false, failed: false, change() {} };
const DAY = '(tue|fri|sun)', num = (x) => typeof x === 'number' && isFinite(x) && x >= 0, KINDS = [
  [/^test-\d+-[a-z]+$/, (v) => v.value === 'yes' || v.value === 'no'], [new RegExp('^tick-\\d+-' + DAY + '-[a-z]+\\d?$'), (v) => v.value === 'yes'],
  [new RegExp('^done-\\d+-' + DAY + '$'), (v) => v.value === 'waiting' || v.value === 'back'], [new RegExp('^ok-\\d+-' + DAY + '$'), (v) => v.value === 'yes' || v.value === 'excused'],
  [/^paid-[a-z0-9]+$/, (v) => Array.isArray(v.items) && v.items.every((i) => typeof i === 'string') && num(v.cents) && num(v.stars) && typeof v.at === 'string'],
  [/^rate$/, (v) => num(v.cents) && v.cents > 0], [/^pin$/, (v) => typeof v.salt === 'string' && typeof v.hash === 'string']];
const okDoc = (k, v) => !!v && KINDS.some(([re, ok]) => re.test(k) && ok(v));
function take(docs) {
  const o = {}; for (const k in docs) if (okDoc(k, docs[k])) o[k] = docs[k];
  store.docs = o; store.marks = {}; for (const k in o) if (typeof o[k].value === 'string') store.marks[k] = o[k].value;
  store.payments = Object.keys(o).filter((k) => k.startsWith('paid-')).map((k) => Object.assign({ id: k }, o[k])).sort((a, b) => b.at.localeCompare(a.at));
  store.rate = o.rate ? o.rate.cents : RATE; store.pin = o.pin || null;
}
let seen = {}; const mine = {}; // seen: the last answer. mine: own taps that are still on the way, which win until the server has answered
const view = (docs) => { if (docs) seen = docs; const o = Object.assign({}, seen); for (const k in mine) if (mine[k].v) o[k] = mine[k].v; else delete o[k]; take(o); };
const familyKey = () => { const m = /^\/f\/([a-z0-9]{20,40})\/?$/.exec(location.pathname); return m ? m[1] : ''; };
function openStore() {
  const key = familyKey(), set = (mode) => { store.mode = mode; store.change(); };
  if (!key || !window.connectOnline || !window.GYM_CONFIG) return set(key ? 'lost' : 'nolink');
  let answered = false, kept = null, late = !navigator.onLine, sending = 0;
  const show = (docs, mode) => { view(docs); set(mode); };
  const patience = setTimeout(() => { late = true; if (!answered && kept) show(kept, 'offline'); }, 2500); // no answer yet: show what this browser has from last time
  const slow = setTimeout(() => { if (!answered && !kept) set('slow'); }, 10000), stopTimers = () => { answered = true; clearTimeout(patience); clearTimeout(slow); };
  const gone = (e) => { stopTimers(); set(e && e.code === 'permission-denied' ? 'badlink' : 'lost'); };
  try {
    store.online = window.connectOnline(window.GYM_CONFIG, key);
    store.online.watch((docs, fromServer, pending) => {
      if (fromServer) stopTimers();
      if (!answered) { if (Object.keys(docs).length) kept = docs; if (!late || !kept) return; } // an empty answer without internet does not mean 0 stars
      if (!pending) { clearTimeout(sending); sending = 0; store.waiting = false; }
      else if (!sending) sending = setTimeout(() => { store.waiting = true; store.change(); }, 2500);
      show(docs, fromServer ? 'saved' : 'offline');
    }, gone);
  } catch (e) { gone(e); }
}
const canMark = () => store.mode === 'saved' || store.mode === 'offline';
async function save(k, v) { // v is the whole document, or nothing to remove it. Answers false when it was refused
  if (!canMark() || (v && !okDoc(k, v))) return false;
  const own = mine[k] = { v }, settle = (ok) => { if (mine[k] === own) delete mine[k]; if (!ok) { store.failed = true; view(); store.change(); } return ok; };
  store.failed = false; view(); store.change();
  const sent = (v ? store.online.set(k, v) : store.online.remove(k)).then(() => settle(true), () => settle(false));
  return Promise.race([sent, new Promise((r) => setTimeout(() => r(true), 4000))]); // no answer yet: it waits for the internet, and the note at the top says so
}
const setMark = (k, v) => save(k, v ? { value: v } : undefined);
async function pinHash(pin, salt) { return [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pin)))].map((b) => b.toString(16).padStart(2, '0')).join(''); }
const SAVE_NOTE = { wait: 'Loading your stars', slow: 'Your stars are still loading. Check the internet.', saved: 'Saved online. Any device that opens this link shows the same.',
  offline: 'No internet right now. Your stars are shown as they were last time.', nolink: 'Open your private link to see your stars. On this page nothing is saved.', badlink: 'This link does not open any stars. Check that you have all of it.', lost: 'Nothing can be saved right now. Check the internet, then open the page again.' };
const noteText = () => store.failed ? 'That tap was not saved. Tap it again.' : store.waiting ? 'Your last taps are not saved online yet. Keep this page open until the internet is back.' : SAVE_NOTE[store.mode];
