// The stars in saved entries, counted with the page's own code. entries: what is in saved, book: what is in book
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const page = runInNewContext(['cards', 'first', 'plans', 'old', 'store'].map((f) => src(f + '.js')).join('\n') + ';({ take, store, earnedBy, leftFor, starsOf })');
const plain = (v) => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : 'mapValue' in v ? all(v.mapValue.fields) : null;
const all = (fields) => Object.fromEntries(Object.entries(fields || {}).map(([k, v]) => [k, plain(v)])), docs = (entries) => Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, all(v)]));
export function starsIn(entries, book = {}) { // all: every star so far. now: the stars on the page, without the paid ones
  page.take({ saved: docs(entries), book: docs(book) }); const sum = (f) => page.store.users.reduce((a, u) => a + page.starsOf(f(u.id)), 0);
  return { all: sum(page.earnedBy), now: sum(page.leftFor) };
}
