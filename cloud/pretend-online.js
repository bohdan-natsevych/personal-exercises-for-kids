// Takes the place of site/online.js on a preview page. It never reaches the database: taps stay in the open page and are gone when it closes. With keep they stay in this browser.
// It opens only at two made-up links, so a private link shows nothing on a preview. /f/pretendpretendpretend starts empty, like a new page. /f/examplestarsexamplestars is an example. Only the test page of the branch plan-editor has the database too (trialOnline, see ready.mjs), and there any other link asks for a place that is not the family's. The example starts with one confirmed session, saved the way the first version of the page did it, and a few rounds of later ones.
window.connectOnline = (config, key) => {
  const example = key === 'examplestarsexamplestars', known = example || key === 'pretendpretendpretend'; if (window.trialOnline && !known) return window.trialOnline({ ...config, place: 'trial' }, key);
  const saved = { 'done-1-tue': { value: 'waiting' }, 'ok-1-tue': { value: 'yes' } }, book = {}, versions = {}, KEEP = example ? 'gym-test-page' : 'gym-test-page-new'; let tell = () => {};
  for (const id of ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank']) { saved['tick-1-tue-' + id] = { value: 'yes' }; saved['test-1-' + id] = { value: 'yes' }; }
  for (const id of ['test-1-onerise', 'tick-1-fri-onerise2', 'test-1-lunge', 'tick-2-fri-onerise1', 'tick-2-fri-onerise2', 'tick-2-fri-lunge1', 'tick-2-sun-passetoe1', 'tick-2-sun-passetoe2', 'tick-2-sun-passetoe3', 'tick-2-sun-arabesque1']) saved[id] = { value: 'yes' };
  if (!example) for (const id in saved) delete saved[id];
  const copy = (o) => JSON.parse(JSON.stringify(o)), map = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const amend = (o, part) => { for (const k in part) { const v = part[k]; if (v === null) delete o[k]; else if (map(v)) amend(o[k] = map(o[k]) ? o[k] : {}, v); else o[k] = v; } };
  try { // what this browser kept from last time. Before there were plans it kept only the entries in saved
    const kept = config.keep && JSON.parse(localStorage.getItem(KEEP)); if (kept) { for (const id in saved) delete saved[id]; Object.assign(saved, kept.book ? kept.saved : kept); Object.assign(book, kept.book || {}); Object.assign(versions, kept.versions || {}); }
  } catch { /* a browser that keeps nothing starts from the same place each time */ }
  const say = () => { try { if (config.keep) localStorage.setItem(KEEP, JSON.stringify({ saved, book, versions })); } catch { /* as above */ } tell(copy({ saved, book }), true, false); };
  return {
    watch: (next, error) => setTimeout(() => { if (!known) return error({ code: 'permission-denied' }); tell = next; say(); }),
    set: async (id, value) => { book[id] = copy(value); say(); },
    amend: async (id, part) => { amend(book[id] = book[id] || {}, copy(part)); say(); },
    remove: async (id) => { delete book[id]; say(); },
    keep: async (id, value) => { versions[id] = copy(value); say(); },
    kept: async (plan) => copy(Object.values(versions).filter((v) => v.plan === plan))
  };
};
