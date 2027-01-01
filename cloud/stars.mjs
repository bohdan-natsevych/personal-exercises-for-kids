// The stars in saved entries, counted with the page's own code. entries: what is in saved, book: what is in book
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const page = runInNewContext(['cards', 'first', 'plans', 'old', 'store'].map((f) => src(f + '.js')).join('\n') + ';({ take, store, earnedBy, leftFor, starsOf })');
const before = runInNewContext(src('../test/old/page.js') + ';({ earnedItems, toPay, starsOf })'); // the page as it was before there were plans
const plain = (v) => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : 'mapValue' in v ? all(v.mapValue.fields) : null;
const all = (fields) => Object.fromEntries(Object.entries(fields || {}).map(([k, v]) => [k, plain(v)])), docs = (entries) => Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, all(v)]));
const listed = (items) => Object.entries(items).filter(([, n]) => n).map(([k, n]) => k + ': ' + n).sort();
export function starsIn(entries, book = {}) { // all: every star so far. now: the stars on the page, without the paid ones. list: what gave them
  page.take({ saved: docs(entries), book: docs(book) }); const sum = (f) => page.store.users.reduce((a, u) => a + page.starsOf(f(u.id)), 0);
  return { all: sum(page.earnedBy), now: sum(page.leftFor), list: listed(Object.assign({}, ...page.store.users.map((u) => page.earnedBy(u.id)))) };
}
export function starsBefore(entries) { // the same, counted by the page from before there were plans
  const marks = {}, payments = []; for (const [name, d] of Object.entries(docs(entries))) { if (d.value) marks[name] = d.value; if (name.startsWith('paid-') && d.items) payments.push({ items: d.items }); }
  const items = before.earnedItems(marks); return { all: before.starsOf(items), now: before.starsOf(before.toPay(marks, payments)), list: listed(Object.fromEntries(items.map((i) => [i, before.starsOf([i])]))) };
}
