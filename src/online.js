// The only part that uses Firebase: bundled to site/online.js by build.js
import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, deleteDoc, deleteField, getDocs, query, where, connectFirestoreEmulator } from 'firebase/firestore';
const part = (v) => { // only what changes: null takes a field away. An empty part would wipe what is there, so it is left out
  const o = {}; for (const [k, x] of Object.entries(v)) { const y = x === null ? deleteField() : x && typeof x === 'object' && !Array.isArray(x) ? part(x) : x; if (y !== undefined) o[k] = y; }
  return Object.keys(o).length ? o : undefined;
};
// key: the long word in the private link. Everything of the family is under family/<key>, and what the test page saves is under trial/<its own word>. There book is what the page saves, versions are plans as they were before a change, saved is what an older version of the page saved. That part is only read.
window.connectOnline = (config, key) => {
  const db = initializeFirestore(initializeApp(config), { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (config.emulator) connectFirestoreEmulator(db, '127.0.0.1', config.emulator);
  const at = (name) => collection(db, config.place || 'family', key, name), book = at('book');
  return {
    // next(both parts with their documents by name, seen by the server?, own taps still on the way?, is the book closed?). With the save rules from before there were plans the book is closed, and what was saved then can still be read
    watch: (next, error) => {
      const got = {}, tell = () => { const a = got.saved, b = got.book; if (a && b) next({ saved: a.docs, book: b.docs }, a.server && b.server, a.pending || b.pending, !!b.closed); };
      for (const name of ['saved', 'book']) onSnapshot(at(name), { includeMetadataChanges: true }, (snap) => { const o = {}; for (const d of snap.docs) o[d.id] = d.data(); got[name] = { docs: o, server: !snap.metadata.fromCache, pending: snap.metadata.hasPendingWrites }; tell(); }, (e) => { if (name === 'saved' || e.code !== 'permission-denied') return error(e); got.book = { docs: {}, server: true, closed: true }; tell(); });
    },
    set: (id, value) => setDoc(doc(book, id), value), // all three settle only when the server has answered
    amend: (id, change) => setDoc(doc(book, id), part(change) || {}, { merge: true }),
    remove: (id) => deleteDoc(doc(book, id)),
    keep: (id, value) => setDoc(doc(at('versions'), id), value),
    kept: async (plan) => (await getDocs(query(at('versions'), where('plan', '==', plan)))).docs.map((d) => d.data()) // asked for only when a parent wants to see them
  };
};
