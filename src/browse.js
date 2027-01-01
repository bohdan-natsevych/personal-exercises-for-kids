/* The collection on the page: every exercise, by group, with search. */
const drawingOf = (id, form) => { const c = CARDS[id], mv = (form && form.mv) || c.forms.full.mv || id; return M[mv] ? mv : ''; }; // empty: not drawn yet
const range = (part) => { const [a, b] = [].concat(part.n), last = b === undefined ? a : b; return part.s.replaceAll('#', a === last ? String(a) : a + ' to ' + last); }; // from the first number to the last
function browseCard(id, extra) { // extra: a button for the card, when exercises are added to a day
  const c = CARDS[id], li = el('li', 'move'), body = el('div', 'body'), mv = drawingOf(id), tip = (t, x) => { const p = el('p', 'tip'); p.append(el('b', '', t + ' '), x); return p; };
  const f = c.forms, also = (k, t) => f[k] ? [tip(t, (f[k].name ? f[k].name + ': ' : '') + range({ s: f[k].s || f.full.s, n: f[k].n }))] : [], goals = c.test ? Object.values(c.test).map(range) : [];
  body.append(el('h4', '', c.name), el('p', 'gearline', c.gear ? 'With: ' + c.gear : 'No equipment'), el('p', 'dose', range(f.full)));
  if (c.note) body.append(el('p', 'ask', c.note));
  body.append(tip('Trains:', c.why), tip('Start:', c.start), tip('Do it right:', c.cue), tip('Watch out:', c.miss), more('Test and versions', () => [
    ...(goals.length ? [tip('Test goals:', goals.join(', then ')), tip('How:', c.how), tip('Goals from:', c.src || 'an estimate')] : [tip('Test:', 'none')]), ...also('easy', 'Easier:'), ...also('hard', 'Harder:'), ...(c.db ? [tip('With a dumbbell:', c.db[1])] : [])]));
  if (extra) { const row = el('div', 'pick'); row.append(extra(id, c)); body.insertBefore(row, body.children[2].nextSibling); }
  li.append(mv ? player(mv, c.name) : el('div', 'stage none', 'Drawing to come'), body); return li;
}
let browseGroup = '', browseWords = '';
function collection(extra) { // the search, the groups and the cards that fit
  const box = el('div'), find = el('div', 'find'), input = el('input'), chips = el('div', 'chips'), say = el('p', 'quiet'), list = el('div');
  input.type = 'search'; input.placeholder = 'Search'; input.setAttribute('aria-label', 'Search exercises'); input.value = browseWords; say.setAttribute('role', 'status'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Groups');
  const buttons = Object.entries({ '': 'All', ...GROUPS }).map(([g, name]) => { const b = push('', name, () => { browseGroup = g; paint(); }); chips.append(b); return [g, b]; });
  const text = (id) => { const c = CARDS[id]; return [c.name, GROUPS[c.group], c.gear, c.why].join(' ').toLowerCase(); };
  const paint = () => {
    const words = browseWords.toLowerCase().split(/\s+/).filter(Boolean), fits = Object.keys(CARDS).filter((id) => (!browseGroup || CARDS[id].group === browseGroup) && words.every((w) => text(id).includes(w)));
    for (const [g, b] of buttons) b.setAttribute('aria-pressed', g === browseGroup);
    clearPlayers(); say.textContent = fits.length + (fits.length === 1 ? ' exercise' : ' exercises');
    list.replaceChildren(...Object.keys(GROUPS).filter((g) => fits.some((id) => CARDS[id].group === g)).map((g) => {
      const part = el('section', 'group'), ul = el('ul', 'moves'); ul.append(...fits.filter((id) => CARDS[id].group === g).map((id) => browseCard(id, extra))); part.append(el('h3', '', GROUPS[g]), ul); return part;
    }));
  };
  input.addEventListener('input', () => { browseWords = input.value; paint(); }); find.append(input, chips); box.append(find, say, list); paint(); return box;
}
function goCollection() {
  place = 'browse'; week = 0; live = []; clearPlayers(); main.replaceChildren(push('btn', 'Back', goParent), el('h2', 'gap', 'Exercises'), collection()); paintTop(); scrollTo(0, main.offsetTop);
}
