/* The parent area. The PIN only keeps a child from tapping here. */
let unlocked = 0, newPin = false, parentWeek = 0; // unlocked: until when, in ms
const OPEN_FOR = 180000, isOpen = () => unlocked > Date.now(), dateOf = (iso) => new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
const gate = () => !canMark() ? 'off' : !store.pin || (newPin && isOpen()) ? 'new' : isOpen() ? 'open' : 'ask';
main.addEventListener('pointerdown', () => { if (isOpen()) unlocked = Date.now() + OPEN_FOR; });
setInterval(() => { if (unlocked && !isOpen()) { unlocked = 0; newPin = false; if (!week) store.change(); } }, 5000);
function goParent() {
  const from = week || currentWeek(store.marks); week = 0; day = -1; live = []; clearPlayers();
  const box = el('div'); let shown = '';
  main.replaceChildren(push('btn', 'Back to week ' + from, () => { unlocked = 0; newPin = false; go(from, -1, true); }), el('h2', 'gap', 'For parents'), box, collectionPart());
  onMarks(() => { const g = gate(); if (g !== shown) { shown = g; live = live.slice(0, 1); box.replaceChildren(...PARTS[g]()); } });
  paintTop(); scrollTo(0, main.offsetTop);
}
const pinField = () => { const i = el('input', 'pin'); i.id = 'pin-box'; i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 4; i.setAttribute('aria-label', '4 numbers'); return i; };
const form = (...parts) => { const f = el('form', 'finish'); f.append(...parts); return f; }, submit = (text) => { const b = el('button', 'btn main', text); b.type = 'submit'; return b; };
const PARTS = {
  off: () => [el('p', 'lead', SAVE_NOTE[store.mode])],
  new: () => {
    const i = pinField(), say = el('p', 'quiet'), f = form(i, submit('Save PIN')); say.setAttribute('role', 'status');
    f.addEventListener('submit', async (e) => { e.preventDefault(); const pin = i.value; if (!/^\d{4}$/.test(pin)) { say.textContent = 'Type 4 numbers.'; return; } const salt = Math.random().toString(36).slice(2, 12), hash = await pinHash(pin, salt); unlocked = Date.now() + OPEN_FOR; newPin = false; if (!await save('pin', { salt, hash })) say.textContent = 'Not saved. Try again.'; else store.change(); });
    return [el('p', 'lead', 'Choose a PIN of 4 numbers. It only keeps a child from tapping here. It is not real security, so do not use the PIN of your phone or bank card.'), f, say];
  },
  ask: () => {
    const i = pinField(), say = el('p', 'quiet'), f = form(i, submit('Open')); i.classList.add('hide'); say.setAttribute('role', 'status');
    f.addEventListener('submit', async (e) => { e.preventDefault(); const p = store.pin, ok = p && await pinHash(i.value, p.salt) === p.hash; i.value = ''; if (ok) { unlocked = Date.now() + OPEN_FOR; store.change(); } else say.textContent = 'That is not the PIN.'; });
    return [el('p', 'lead', 'Type your PIN.'), f, say, el('p', 'quiet gap', 'Forgot it? Open your project on the Firebase website, then Firestore, and delete the entry named pin. After that you choose a new one here.')];
  },
  open: () => { parentWeek = parentWeek || currentWeek(store.marks); return [payPart(), waitPart(), weekPart(), ratePart()]; }
};
const collectionPart = () => panel('Exercises', el('p', 'lead', Object.keys(CARDS).length + ' exercises, grouped by what they train.'), form(push('btn', 'See all exercises', goCollection)));
const panel = (title, ...parts) => { const p = el('section', 'panel'); p.append(el('h3', '', title), ...parts); return p; };
function payPart() {
  const sum = el('p', 'sum'), what = el('p', 'lead'), pay = push('btn main', '', () => { const items = now; if (!items.length || !isOpen()) return; const stars = starsOf(items); save(payId(items), { at: new Date().toISOString(), items, stars, cents: centsOf(stars, store.rate) }); }), row = el('div', 'finish'), list = el('ul', 'rows'); let now = [];
  row.append(pay);
  onMarks(() => {
    now = toPay(store.marks, store.payments); const stars = starsOf(now), c = money(centsOf(stars, store.rate)), n = (x) => now.filter((i) => i[0] === x).length;
    sum.textContent = c; what.textContent = now.length ? stars + ' stars: ' + n('s') + (n('s') === 1 ? ' session' : ' sessions') + (n('b') ? ', ' + n('b') + ' full ' + (n('b') === 1 ? 'week' : 'weeks') : '') + (n('t') ? ', ' + n('t') + ' test ' + (n('t') === 1 ? 'week' : 'weeks') : '') + '.' : 'Nothing to pay right now.';
    pay.textContent = 'Paid ' + c; pay.hidden = !now.length;
    list.replaceChildren(...store.payments.slice(0, 6).map((p) => { const li = el('li'); li.append(el('span', '', 'Paid ' + money(p.cents) + ' on ' + dateOf(p.at) + ' (' + p.stars + ' stars)'), push('btn slim', 'Undo', () => { if (isOpen()) save(p.id); })); return li; }));
  });
  return panel('To pay', sum, what, row, list);
}
const testLine = (w, d) => { if (!isTest(w)) return ''; const t = testsOf(d), y = t.filter((id) => mark(testKey(w, id)) === 'yes').length, n = t.filter((id) => mark(testKey(w, id)) === 'no').length; return ' Tests: ' + y + ' passed, ' + n + ' not yet.'; };
const parentRow = (text, sub, ...buttons) => { const li = el('li'), t = el('span'); t.append(el('b', '', text), el('small', '', sub)); const r = el('span', 'acts'); r.append(...buttons); li.append(t, r); return li; };
function waitPart() {
  const list = el('ul', 'rows'), none = el('p', 'lead', 'Nothing is waiting for you.');
  onMarks(() => {
    const rows = []; for (let w = 1; w <= WEEKS; w++) for (const d of HOME) if (sessionState(w, d, store.marks) === 'wait') rows.push(parentRow('Week ' + w + ', ' + d.name, 'All ' + d.list.length + ' exercises done.' + testLine(w, d), push('btn main slim', 'Confirm', () => { if (isOpen()) setMark('ok-' + sid(w, d), 'yes'); }), push('btn slim', 'Send back', () => { if (isOpen()) setMark('done-' + sid(w, d), 'back'); })));
    list.replaceChildren(...rows); none.hidden = !!rows.length;
  });
  return panel('Waiting for you', none, list);
}
function weekPart() {
  const head = el('div', 'finish'), name = el('p', 'big'), list = el('ul', 'rows'), step = (n) => () => { parentWeek = Math.min(WEEKS, Math.max(1, parentWeek + n)); paint(); }, back = push('btn slim', 'Earlier', step(-1)), next = push('btn slim', 'Later', step(1));
  const WORD = { open: 'Not done yet', back: 'Sent back', wait: 'Waiting for you', ok: 'Confirmed', rest: 'Excused' };
  const paint = () => {
    const w = parentWeek, paid = new Set(store.payments.flatMap((p) => p.items)); name.textContent = 'Week ' + w; back.disabled = w === 1; next.disabled = w === WEEKS;
    list.replaceChildren(...HOME.map((d) => { const s = sessionState(w, d, store.marks), k = 'ok-' + sid(w, d); return parentRow(d.name, WORD[s] + (paid.has('s-' + sid(w, d)) ? ', paid' : '') + '.' + (s === 'ok' || s === 'wait' ? testLine(w, d) : ''), ...(s === 'ok' || s === 'rest' ? [push('btn slim', 'Undo', () => { if (isOpen()) setMark(k); })] : s === 'wait' ? [] : [push('btn slim', 'Excuse', () => { if (isOpen()) setMark(k, 'excused'); })])); }));
  };
  head.append(back, name, next); onMarks(paint);
  return panel('Sessions by week', el('p', 'lead', 'Excuse a session she missed because she was sick, hurt or told to rest. It earns nothing, but the full week bonus stays possible.'), head, list);
}
function ratePart() {
  const i = el('input', 'pin'), say = el('p', 'quiet'), lab = el('label', 'label', '10 stars are worth C$'), f = form(lab, i, submit('Save')); i.id = 'rate-box'; i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; lab.htmlFor = i.id; i.value = (store.rate / 100).toFixed(2); say.setAttribute('role', 'status');
  f.addEventListener('submit', async (e) => { e.preventDefault(); const c = Math.round(parseFloat(i.value.replace(',', '.')) * 100); if (!(c >= 1 && c <= 10000)) { say.textContent = 'Type an amount from 0.01 to 100.'; return; } say.textContent = isOpen() && await save('rate', { cents: c }) ? 'Saved. Stars that are not paid yet use the new amount.' : 'Not saved. Try again.'; });
  const row = el('div', 'finish gap'); row.append(push('btn', 'Change PIN', () => { newPin = true; store.change(); }), push('btn', 'Lock', () => { unlocked = 0; store.change(); }));
  return panel('Settings', f, say, row);
}
go(1, -1); openStore();
