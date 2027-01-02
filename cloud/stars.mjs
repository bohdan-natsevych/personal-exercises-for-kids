// The stars in saved entries, counted with the page's own code. entries: what is in saved, book: what is in book
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const page = runInNewContext(['cards', 'first', 'plans', 'old', 'store'].map((f) => src(f + '.js')).join('\n') + ';({ take, store, earnedBy, leftFor, starsOf, centsOf, here, WEEK, recOf, dayOf, stateOf, roundsDone, marksOf, everyWeek })');
const before = runInNewContext(src('../test/old/page.js') + ';({ earnedItems, toPay, starsOf, centsOf, RATE, HOME, EX, WEEKS, sid, testKey, sessionState, roundsOf, roundDone, testDone, isTest })'); // the page as it was before there were plans
const plain = (v) => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : 'mapValue' in v ? all(v.mapValue.fields) : null;
const all = (fields) => Object.fromEntries(Object.entries(fields || {}).map(([k, v]) => [k, plain(v)])), docs = (entries) => Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, all(v)]));
const listed = (items) => Object.entries(items).filter(([, n]) => n).map(([k, n]) => k + ': ' + n).sort();
export function starsIn(entries, book = {}) { // all: every star so far, which is what the page shows. cents: the money that is not paid yet. list: what gave the stars
  page.take({ saved: docs(entries), book: docs(book) }); const sum = (f) => page.store.users.reduce((a, u) => a + page.starsOf(f(u.id)), 0), left = page.store.users.map((u) => page.leftFor(u.id));
  return { all: sum(page.earnedBy), cents: left.reduce((a, l) => a + page.centsOf(page.starsOf(l), page.store.rate), 0), list: listed(Object.assign({}, ...page.store.users.map((u) => page.earnedBy(u.id)))), left: listed(Object.assign({}, ...left)) };
}
export function starsBefore(entries) { // the same, counted by the page from before there were plans
  const marks = {}, payments = [], saved = docs(entries); for (const [name, d] of Object.entries(saved)) { if (d.value) marks[name] = d.value; if (name.startsWith('paid-') && d.items) payments.push({ items: d.items }); }
  const items = before.earnedItems(marks), left = before.toPay(marks, payments), each = (l) => listed(Object.fromEntries(l.map((i) => [i, before.starsOf([i])]))); return { all: before.starsOf(items), cents: before.centsOf(before.starsOf(left), saved.rate ? saved.rate.cents : before.RATE), list: each(items), left: each(left) };
}
export const sumWords = (s) => s.all + ' stars, reward C$' + (s.cents / 100).toFixed(2);
// Everything a child sees on the page, in words: the plan, and for every day its exercises with the rounds and tests that are ticked. Both pages have to say the same
export function shownIn(entries, book = {}) {
  page.take({ saved: docs(entries), book: docs(book) }); const s = page.store, out = []; for (const u of page.here(s.users)) for (const p of page.here(s.plans).filter((x) => x.user === u.id)) { const days = s.days[p.id] || {}; out.push('plan: ' + p.name + ', ' + p.weeks + ' weeks');
    for (const w of page.everyWeek(p)) for (const d of page.WEEK.filter((x) => p.days[x])) { const rec = page.recOf(days, w, d), day = page.dayOf(p, days, w, d); for (const m of day.list) out.push(w + '-' + d + ' ' + m.id + ': ' + page.roundsDone(day, rec, m) + ' rounds' + (m.goal && page.marksOf(rec, m.id).t ? ', test ' + page.marksOf(rec, m.id).t : '')); if (day.list.length) out.push(w + '-' + d + ': ' + page.stateOf(rec)); } }
  return out;
}
export function shownBefore(entries) {
  const marks = {}, out = ['plan: Core, legs and balance, ' + before.WEEKS + ' weeks']; for (const [name, d] of Object.entries(docs(entries))) if (d.value) marks[name] = d.value;
  for (let w = 1; w <= before.WEEKS; w++) for (const d of before.HOME) { const day = d.tab.toLowerCase(); for (const id of d.list) { const t = before.isTest(w) && (marks[before.testKey(w, id)] || (before.testDone(w, d, id, marks) && 'done')); out.push(w + '-' + day + ' ' + id + ': ' + Array.from(before.roundsOf(w, d)).filter((r) => before.roundDone(w, d, id, r, marks)).length + ' rounds' + (t ? ', test ' + t : '')); } out.push(w + '-' + day + ': ' + before.sessionState(w, d, marks)); }
  return out;
}
