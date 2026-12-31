// The only part that uses Firebase: bundled to site/online.js by build.js
import { initializeApp } from 'firebase/app';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, deleteDoc, connectFirestoreEmulator } from 'firebase/firestore';
// key: the long word in the private link. Everything of the family is under family/<key>/saved.
window.connectOnline = (config, key) => {
  const db = initializeFirestore(initializeApp(config), { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (config.emulator) connectFirestoreEmulator(db, '127.0.0.1', config.emulator);
  const saved = collection(db, 'family', key, 'saved');
  return {
    // next(documents by name, seen by the server?, own taps still on the way?)
    watch: (next, error) => onSnapshot(saved, { includeMetadataChanges: true }, (snap) => { const o = {}; for (const d of snap.docs) o[d.id] = d.data(); next(o, !snap.metadata.fromCache, snap.metadata.hasPendingWrites); }, error),
    set: (id, value) => setDoc(doc(saved, id), value), // both settle only when the server has answered
    remove: (id) => deleteDoc(doc(saved, id))
  };
};
