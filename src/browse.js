/* The collection on the page: every exercise, by group, with search. */
const drawingOf = (id, form) => { const c = cardOf(id), mv = (form && form.mv) || c.forms.full.mv || id; return M[mv] ? mv : ''; }; // empty: not drawn yet
const range = (part) => { const [a, b] = [].concat(part.n), last = b === undefined ? a : b; return part.s.replace(/^Up to #/, '#').replaceAll('#', a === last ? String(a) : a + ' to ' + last); }; // from the first number to the last
function browseCard(id, extra) { // extra: what belongs under the dose, when exercises are added to a day
  const c = cardOf(id), li = el('li', 'move'), body = el('div', 'body'), mv = drawingOf(id), tip = (t, x) => { const p = el('p', 'tip'); p.append(el('b', '', t + ' '), x); return p; }, dose = el('p', 'dose', range(c.forms.full));
  const f = c.forms, also = (k, t) => f[k] ? [tip(t, (f[k].name ? f[k].name + ': ' : '') + range({ s: f[k].s || f.full.s, n: f[k].n }))] : [], goals = c.test ? Object.values(c.test).map(range) : [];
  body.append(el('h4', '', c.name), el('p', 'gearline', c.gear ? 'With: ' + c.gear : 'No equipment'), dose);
  if (c.note) body.append(el('p', 'ask', c.note));
  if (extra) body.append(extra(id, c, dose, li)); if (c.why) body.append(tip('Trains:', c.why));
  body.append(folds([...textsOf(c), ...(c.group in WARM_GROUPS ? [] : [more('Test and versions', () => [
    ...(goals.length ? [tip('Test goals:', goals.join(', then ')), ...(c.how ? [tip('How:', c.how)] : []), ...(c.own ? [] : [tip('Goals from:', c.src || 'an estimate')])] : [tip('Test:', 'none')]), ...also('easy', 'Easier:'), ...also('hard', 'Harder:'), ...(c.db ? [tip('With a dumbbell:', c.db[1])] : [])])])]));
  li.append(picture(mv, c), body); return li;
}
let browseGroup = '', browseWords = '';
const inCollection = (warm) => [...Object.keys(warm ? WARMS : CARDS).filter((id) => !cardOf(id).old), ...Object.keys(store.cards).filter((id) => !store.cards[id].gone && store.cards[id].group in (warm ? WARM_GROUPS : GROUPS))];
function collection(extra, warm) { // the search, the groups and the cards that fit. warm: the warm-ups
  const names = warm ? WARM_GROUPS : GROUPS, box = el('div'), find = el('div', 'find'), input = el('input'), chips = el('div', 'chips'), say = el('p', 'quiet'), list = el('div');
  if (!(browseGroup in names)) browseGroup = '';
  input.type = 'search'; input.placeholder = 'Search'; input.setAttribute('aria-label', warm ? 'Search warm-ups' : 'Search exercises'); input.value = browseWords; say.setAttribute('role', 'status'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Groups');
  const buttons = Object.entries({ '': 'All', ...names }).map(([g, name]) => { const b = push('', name, () => { browseGroup = g; paint(); }); chips.append(b); return [g, b]; });
  const text = (id) => { const c = cardOf(id); return [c.name, names[c.group], c.gear, c.why, c.own ? 'own' : ''].join(' ').toLowerCase(); };
  const paint = () => {
    const words = browseWords.toLowerCase().split(/\s+/).filter(Boolean), fits = inCollection(warm).filter((id) => (!browseGroup || cardOf(id).group === browseGroup) && words.every((w) => text(id).includes(w)));
    for (const [g, b] of buttons) b.setAttribute('aria-pressed', g === browseGroup);
    clearPlayers(); say.textContent = many(fits.length, warm ? 'warm-up' : 'exercise');
    list.replaceChildren(...Object.keys(names).filter((g) => fits.some((id) => cardOf(id).group === g)).map((g) => {
      const part = el('section', 'group'), ul = el('ul', 'moves'); ul.append(...fits.filter((id) => cardOf(id).group === g).map((id) => browseCard(id, extra))); part.append(el('h3', '', names[g]), ul); return part;
    }));
  };
  input.addEventListener('input', () => { browseWords = input.value; paint(); }); find.append(input, chips); box.append(find, say, list); paint(); return box;
}
function goCollection() {
  place = 'browse'; week = 0; live = []; clearPlayers(); const box = el('div'), show = (warm) => { const pick = (t, x) => toggle(t, warm === x, () => show(x)); box.replaceChildren(chipRow('Collection', pick('Exercises', false), pick('Warm-ups', true)), collection(null, warm)); };
  main.replaceChildren(push('btn', 'Back', goParent), el('h2', 'gap', 'Exercises'), box); show(false); paintTop(); scrollTo(0, main.offsetTop);
}
