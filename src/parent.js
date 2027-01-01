/* The parent area. The PIN only keeps a child from tapping here. */
let unlocked = 0, newPin = false, skipped = false, parentUser = '', parentPlan = '', parentWeek = 0; // unlocked: until when, in ms. The others: what a parent looks at
const OPEN_FOR = 300000, isOpen = () => unlocked > Date.now(), dateOf = (iso) => new Date(iso).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' });
const testPage = () => !!(window.GYM_CONFIG && window.GYM_CONFIG.preview); // there the PIN can wait, nobody has to keep a child away from made-up stars
const gate = () => !canMark() ? 'off' : (!store.pin && !(skipped && isOpen())) || (newPin && isOpen()) ? 'new' : isOpen() ? 'open' : 'ask';
const leave = () => { unlocked = 0; newPin = false; home(); scrollTo(0, 0); }; // back to the plan, and the PIN is needed again
for (const what of ['pointerdown', 'keydown']) main.addEventListener(what, () => { if (isOpen()) unlocked = Date.now() + OPEN_FOR; });
setInterval(() => { if (unlocked && !isOpen()) { unlocked = 0; newPin = false; if (place === 'parent' || place === 'edit') store.change(); } }, 5000);
function goParent() {
  if (user) { parentUser = user.id; if (plan) parentPlan = plan.id; } place = 'parent'; week = 0; day = ''; live = []; clearPlayers();
  const box = el('div'); let shown = '';
  main.replaceChildren(push('btn', 'Back', leave), el('h2', 'gap', 'For parents'), box, collectionPart());
  onMarks(() => { const g = gate(); if (g !== shown) { shown = g; live = live.slice(0, 1); box.replaceChildren(...PARTS[g]()); } });
  paintTop(); scrollTo(0, main.offsetTop);
}
const pinField = () => { const i = el('input', 'pin'); i.id = 'pin-box'; i.type = 'text'; i.inputMode = 'numeric'; i.autocomplete = 'off'; i.maxLength = 4; i.setAttribute('aria-label', '4 numbers'); return i; };
const form = (...parts) => { const f = el('form', 'finish'); f.append(...parts); return f; }, submit = (text, slim) => { const b = el('button', 'btn main' + (slim ? ' slim' : ''), text); b.type = 'submit'; return b; };
const PARTS = {
  off: () => [el('p', 'lead', SAVE_NOTE[store.mode])],
  new: () => {
    const i = pinField(), say = el('p', 'quiet'), f = form(i, submit('Save PIN')); say.setAttribute('role', 'status');
    f.addEventListener('submit', async (e) => { e.preventDefault(); const pin = i.value; if (!/^\d{4}$/.test(pin)) { say.textContent = 'Type 4 numbers.'; return; } const salt = Math.random().toString(36).slice(2, 12), hash = await pinHash(pin, salt); unlocked = Date.now() + OPEN_FOR; newPin = false; if (!await save('pin', { salt, hash })) say.textContent = 'Not saved. Try again.'; else store.change(); });
    return [el('p', 'lead', 'Choose a PIN of 4 numbers. It only keeps a child from tapping here. It is not real security, so do not use the PIN of your phone or bank card.'), f, say, ...(testPage() && !store.pin ? [form(push('btn', 'Skip it on this test page', () => { skipped = true; unlocked = Date.now() + OPEN_FOR; store.change(); }))] : [])];
  },
  ask: () => {
    const i = pinField(), say = el('p', 'quiet'), f = form(i, submit('Open')); i.classList.add('hide'); say.setAttribute('role', 'status');
    f.addEventListener('submit', async (e) => { e.preventDefault(); const p = store.pin, ok = p && await pinHash(i.value, p.salt) === p.hash; i.value = ''; if (ok) { unlocked = Date.now() + OPEN_FOR; store.change(); } else say.textContent = 'That is not the PIN.'; });
    return [el('p', 'lead', 'Type your PIN.'), f, say, el('p', 'quiet gap', 'Forgot it? Open your project on the Firebase website, then Firestore, and delete every entry named pin. After that you choose a new one here.')];
  },
  open: () => [waitPart(), payPart(), peoplePart(), weekPart(), ratePart()]
};
const panel = (title, ...parts) => { const p = el('section', 'panel'); p.append(el('h3', '', title), ...parts); return p; };
const collectionPart = () => panel('Exercises', el('p', 'lead', Object.keys(CARDS).length + ' exercises, grouped by what they train.'), form(push('btn', 'See all exercises', goCollection)));
const people = () => here(store.users), several = () => people().length > 1, planName = (p) => (several() ? userOf(p.user).name + ', ' : '') + (plansOf(p.user).length > 1 ? p.name + ', ' : ''); // in front of a day, when it could be from another user or plan
const openPlans = () => people().flatMap((u) => plansOf(u.id)), testWords = (day, rec) => { const l = day.list.filter((m) => m.goal), t = (v) => l.filter((m) => marksOf(rec, m.id).t === v).length; return l.length ? ' Tests: ' + t('yes') + ' passed, ' + t('no') + ' not yet.' : ''; };
const parentRow = (text, sub, ...buttons) => { const li = el('li'), t = el('span'); t.append(el('b', '', text), el('small', '', sub)); const r = el('span', 'acts'); r.append(...buttons); li.append(t, r); return li; };
function options(list, now, name, change) { const s = el('select'); s.setAttribute('aria-label', name); for (const [v, t] of list) { const o = el('option', '', t); o.value = v; s.append(o); } s.value = now; s.addEventListener('change', () => change(s.value)); return s; }
function sureButton(text, ask, run, cls) { // a second tap says yes
  const box = el('span', 'acts'), start = push(cls || 'btn slim', text, () => { box.replaceChildren(el('b', '', ask), push('btn main slim', 'Yes', () => { box.replaceChildren(start); if (isOpen()) run(); }), push('btn slim', 'No', () => box.replaceChildren(start))); }); box.append(start); return box;
}

function payPart() {
  const box = el('div');
  onMarks(() => {
    box.replaceChildren(...people().map((u) => {
      const left = leftFor(u.id), names = Object.keys(left), stars = starsOf(left), c = money(centsOf(stars, store.rate)), n = (x) => names.filter((k) => k.split(':').pop().startsWith(x + '-')).length, out = el('div', 'payer'), row = el('div', 'finish'), list = el('ul', 'rows');
      if (several()) out.append(el('h4', '', u.name));
      out.append(el('p', 'sum', c), el('p', 'lead', stars ? many(stars, 'star') + ': ' + [[n('s'), 'session'], [n('b'), 'full week'], [n('t'), 'test week']].filter(([k]) => k).map(([k, t]) => many(k, t)).join(', ') + '.' : 'Nothing to pay right now.'));
      if (stars) { row.append(push('btn main', 'Paid ' + c, () => { if (isOpen()) save(payId(left), { at: new Date().toISOString(), user: u.id, items: left, stars, cents: centsOf(stars, store.rate) }); })); out.append(row); }
      list.append(...store.payments.filter((p) => p.user === u.id).slice(0, 6).map((p) => { const li = el('li'); li.append(el('span', '', 'Paid ' + money(p.cents) + ' on ' + dateOf(p.at) + ' (' + many(p.stars, 'star') + ')'), ...(p.old ? [] : [push('btn slim', 'Undo', () => { if (isOpen()) save(p.id); })])); return li; }));
      out.append(list); return out;
    }));
  });
  return panel('To pay', box);
}
function confirmDay(p, w, d) { const days = store.days[p.id] || {}, rec = recOf(days, w, d), day = dayOf(p, days, w, d); return markDay(p, w, d, { ok: 'yes', at: new Date().toISOString(), gave: giveFor(p, day, rec, w) }); }
const mark = (p, w, d, part) => () => { if (isOpen()) markDay(p, w, d, part); };
function waitPart() {
  const list = el('ul', 'rows'), none = el('p', 'lead', 'Nothing is waiting for you.');
  onMarks(() => {
    const rows = openPlans().flatMap((p) => waitingIn(p).map(([w, d]) => {
      const days = store.days[p.id], rec = recOf(days, w, d), day = dayOf(p, days, w, d), missing = day.list.filter((m) => !moveDone(day, rec, m));
      return parentRow(planName(p) + 'Week ' + w + ', ' + DAYS[d], (missing.length ? day.list.length - missing.length + ' of ' + many(day.list.length, 'exercise') + ' done. Not done: ' + missing.map((m) => cardOf(m.id).name).join(', ') + '.' : 'All ' + day.list.length + ' exercises done.') + testWords(day, rec) + ' ' + many(dayStars(giveOf(p, w, d)), 'star') + '.',
        push('btn main slim', 'Confirm', () => { if (isOpen()) confirmDay(p, w, d); }), push('btn slim', 'Send back', mark(p, w, d, { sent: 'back' })));
    }));
    list.replaceChildren(...rows); none.hidden = !!rows.length;
  });
  return panel('Waiting for you', none, list);
}
function weekPart() {
  const which = el('div', 'finish'), head = el('div', 'finish'), name = el('p', 'big'), list = el('ul', 'rows'), WORD = { open: 'Not done yet', back: 'Sent back', wait: 'Waiting for you', ok: 'Confirmed', rest: 'Excused' };
  let p = null; const step = (n) => () => { parentWeek = Math.min(p.weeks, Math.max(1, parentWeek + n)); paint(); }, back = push('btn slim', 'Earlier', step(-1)), next = push('btn slim', 'Later', step(1));
  const paint = () => {
    const all = openPlans(), was = parentPlan; p = all.find((x) => x.id === parentPlan) || all[0]; head.hidden = !p; which.hidden = all.length < 2; if (!p) { list.replaceChildren(); return; } parentPlan = p.id;
    const days = store.days[p.id] || {}; if (was !== p.id || !parentWeek || parentWeek > p.weeks) parentWeek = currentWeek(p, days); const w = parentWeek, left = leftFor(p.user), earned = earnedIn(p, days), paid = (d) => { const k = (p.id === 'first' ? '' : p.id + ':') + 's-' + w + '-' + d; return earned[k] && !left[k]; };
    which.replaceChildren(options(all.map((x) => [x.id, (several() ? userOf(x.user).name + ': ' : '') + x.name]), p.id, 'Plan', (v) => { parentPlan = v; parentWeek = 0; paint(); }));
    name.textContent = 'Week ' + w; back.disabled = w === 1; next.disabled = w === p.weeks; const at = [...new Set([...homeDays(p, w), ...WEEK.filter((d) => touched(recOf(days, w, d)))])].sort((a, b) => WEEK.indexOf(a) - WEEK.indexOf(b));
    list.replaceChildren(...at.map((d) => { const rec = recOf(days, w, d), s = stateOf(rec); return parentRow(DAYS[d], WORD[s] + (s === 'ok' ? ', ' + many(dayStars(rec.gave), 'star') : '') + (paid(d) ? ', paid' : '') + '.' + (s === 'ok' || s === 'wait' ? testWords(dayOf(p, days, w, d), rec) : ''),
      ...(s === 'ok' || s === 'rest' ? [push('btn slim', 'Undo', mark(p, w, d, { ok: null, gave: null, at: null }))] : s === 'wait' ? [] : [push('btn slim', 'Excuse', mark(p, w, d, { ok: 'excused' }))])); }));
  };
  head.append(back, name, next); onMarks(() => { paint(); });
  return panel('Sessions by week', el('p', 'lead', 'Excuse a session that was missed because of sickness, a hurt or a rest the coach asked for. It earns nothing, but the full week bonus stays possible.'), which, head, list);
}

/* users and their plans */
const textField = (value, name) => { const i = el('input', 'line'); i.type = 'text'; i.autocomplete = 'off'; i.maxLength = 40; i.value = value; i.setAttribute('aria-label', name); return i; };
const typing = (box) => document.activeElement instanceof HTMLInputElement && box.contains(document.activeElement); // a change from another device must not take away what is being typed
const plain = (o) => { const { id, ...rest } = o; return JSON.parse(JSON.stringify(rest)); }; // as it is saved: without its name and without anything empty
const saveUser = (u, part) => save('user-' + u.id, { ...plain(u), at: u.at || (u.id === 'first' ? '' : new Date().toISOString()), ...part }), savePlan = (p, part) => save('plan-' + p.id, { ...plain(p), at: p.at || (p.id === 'first' ? '' : new Date().toISOString()), ...part });
function naming(box, value, name, done) { const i = textField(value, name), f = form(i, submit('Save', true), push('btn slim', 'Cancel', () => { i.blur(); store.change(); })); f.addEventListener('submit', (e) => { e.preventDefault(); const t = i.value.trim(); if (t && isOpen()) { i.blur(); done(t); } }); box.replaceChildren(f); i.focus(); }
function peoplePart() {
  const box = el('div'), add = el('div', 'finish gap');
  onMarks(() => {
    if (typing(box) || typing(add)) return;
    const userBox = (u) => {
      const out = el('section', 'user'), head = el('div', 'finish'), list = el('ul', 'rows');
      head.append(el('h4', '', u.name), push('btn slim', 'Rename', () => naming(head, u.name, 'Name of the user', (t) => saveUser(u, { name: t }))), ...(several() ? [sureButton('Remove', 'Remove ' + u.name + '?', () => saveUser(u, { gone: true }))] : []));
      list.append(...plansOf(u.id).map((p) => { const row = parentRow(p.name, many(p.weeks, 'week') + ', ' + many(homeDays(p).length, 'day') + ' a week', push('btn main slim', 'Change', () => { if (isOpen()) goEdit(p); }), push('btn slim', 'Copy', () => naming(row, p.name + ' (copy)', 'Name of the copy', (t) => savePlan({ ...p, id: newId(), at: '' }, { name: t }))), ...(plansOf(u.id).length > 1 ? [sureButton('Remove', 'Remove it?', () => savePlan(p, { gone: true }))] : [])); return row; }));
      if (!list.children.length) list.append(el('li', '', 'No plan yet.'));
      const from = openPlans().filter((p) => p.user !== u.id), fresh = push('btn slim', 'New plan', () => { if (isOpen()) goEdit(newPlan(u.id), true); }); list.append(parentRow('Another plan', from.length ? 'Empty, or a copy from another user' : 'Starts empty', fresh, ...(from.length ? [options([['', 'Copy from'], ...from.map((p) => [p.id, userOf(p.user).name + ': ' + p.name])], '', 'Plan to copy', (v) => { const p = store.plans.find((x) => x.id === v); if (p && isOpen()) savePlan({ ...p, id: newId(), at: '' }, { user: u.id }); })] : [])));
      out.append(head, list); return out;
    };
    const gone = [...store.users.filter((u) => u.gone).map((u) => [u.name, () => saveUser(u, { gone: false })]), ...store.plans.filter((p) => p.gone && people().some((u) => u.id === p.user)).map((p) => [userOf(p.user).name + ': ' + p.name, () => savePlan(p, { gone: false })])];
    box.replaceChildren(...people().map(userBox), ...(gone.length ? [more('Removed', () => { const ul = el('ul', 'rows'); ul.append(...gone.map(([t, run]) => parentRow(t, '', push('btn slim', 'Bring back', () => { if (isOpen()) run(); })))); return [ul]; })] : []));
    add.replaceChildren(push('btn', 'Add a user', () => naming(add, '', 'Name of the new user', (t) => saveUser({ id: newId() }, { name: t }))));
  });
  return panel('Users and plans', box, add);
}
function ratePart() {
  const i = el('input', 'pin'), say = el('p', 'quiet'), lab = el('label', 'label', '10 stars are worth C$'), f = form(lab, i, submit('Save')); i.id = 'rate-box'; i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off'; lab.htmlFor = i.id; i.value = (store.rate / 100).toFixed(2); say.setAttribute('role', 'status');
  f.addEventListener('submit', async (e) => { e.preventDefault(); const c = Math.round(parseFloat(i.value.replace(',', '.')) * 100); if (!(c >= 1 && c <= 10000)) { say.textContent = 'Type an amount from 0.01 to 100.'; return; } say.textContent = isOpen() && await save('rate', { cents: c }) ? 'Saved. Stars that are not paid yet use the new amount.' : 'Not saved. Try again.'; });
  const row = el('div', 'finish gap'); row.append(push('btn', 'Change PIN', () => { newPin = true; store.change(); }), push('btn', 'Lock', () => { unlocked = 0; store.change(); }));
  return panel('Settings', f, say, row);
}
openStore();
