// Takes the place of site/online.js on a preview page. It never reaches the database: taps stay in the open page and are gone when it closes. With keep they stay in this browser.
// It opens only at /f/pretendpretendpretend, so a private link shows nothing on a preview. It starts with one confirmed session, saved the way the first version of the page did it, and a few rounds of later ones.
window.connectOnline = (config, key) => {
  const docs = { 'done-1-tue': { value: 'waiting' }, 'ok-1-tue': { value: 'yes' } }; let tell = () => {};
  for (const id of ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank']) { docs['tick-1-tue-' + id] = { value: 'yes' }; docs['test-1-' + id] = { value: 'yes' }; }
  for (const id of ['test-1-onerise', 'tick-1-fri-onerise2', 'test-1-lunge', 'tick-2-fri-onerise1', 'tick-2-fri-onerise2', 'tick-2-fri-lunge1', 'tick-2-sun-passetoe1', 'tick-2-sun-passetoe2', 'tick-2-sun-passetoe3', 'tick-2-sun-arabesque1']) docs[id] = { value: 'yes' };
  const KEEP = 'gym-test-page';
  try { const kept = config.keep && localStorage.getItem(KEEP); if (kept) { for (const id in docs) delete docs[id]; Object.assign(docs, JSON.parse(kept)); } } catch { /* a browser that keeps nothing starts from the same place each time */ }
  const say = () => { try { if (config.keep) localStorage.setItem(KEEP, JSON.stringify(docs)); } catch { /* as above */ } tell(Object.assign({}, docs), true, false); };
  return {
    watch: (next, error) => setTimeout(() => { if (key !== 'pretendpretendpretend') return error({ code: 'permission-denied' }); tell = next; say(); }),
    set: async (id, value) => { docs[id] = value; say(); },
    remove: async (id) => { delete docs[id]; say(); }
  };
};
