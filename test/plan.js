// The first plan as the page reads it, so the tests follow it when exercises change.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext('const store = { cards: {} };' + ['cards', 'first', 'plans'].map((f) => src(f + '.js')).join('\n') + ';({ CARDS, FIRST, everyWeek, homeDays, mostIn })'), plan = { id: 'first', ...P.FIRST };
module.exports = { ...P, plan, WEEKS: plan.weeks, list: (d) => plan.days[d].list[1].length, all: P.everyWeek(plan).reduce((a, w) => a + P.mostIn(plan, {}, w).all, 0) };
