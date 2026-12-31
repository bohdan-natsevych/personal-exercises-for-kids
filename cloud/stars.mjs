// The stars in saved entries, counted with the page's own code
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const page = runInNewContext(src('plan.js') + src('logic.js') + ';({ earnedItems, toPay, starsOf })');
const plain = (v) => 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'arrayValue' in v ? (v.arrayValue.values || []).map(plain) : null;
export function starsIn(entries) { // all: every star so far. now: the stars on the page, without the paid ones
  const marks = {}, payments = [];
  for (const [name, fields] of Object.entries(entries)) { if (fields.value) marks[name] = plain(fields.value); if (name.startsWith('paid-') && fields.items) payments.push({ items: plain(fields.items) }); }
  return { all: page.starsOf(page.earnedItems(marks)), now: page.starsOf(page.toPay(marks, payments)) };
}
