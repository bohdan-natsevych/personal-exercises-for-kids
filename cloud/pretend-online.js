// Takes the place of site/online.js on a preview page. It never reaches the database: taps stay in the open page and are gone when it closes.
// It opens only at /f/pretendpretendpretend, so a private link shows nothing on a preview. It starts with one confirmed session, saved the way the first version of the page did it.
window.connectOnline = (config, key) => {
  const docs = { 'done-1-tue': { value: 'waiting' }, 'ok-1-tue': { value: 'yes' } }; let tell = () => {};
  for (const id of ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank']) { docs['tick-1-tue-' + id] = { value: 'yes' }; docs['test-1-' + id] = { value: 'yes' }; }
  const say = () => tell(Object.assign({}, docs), true, false);
  return {
    watch: (next, error) => setTimeout(() => { if (key !== 'pretendpretendpretend') return error({ code: 'permission-denied' }); tell = next; say(); }),
    set: async (id, value) => { docs[id] = value; say(); },
    remove: async (id) => { delete docs[id]; say(); }
  };
};
