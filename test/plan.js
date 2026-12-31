// The plan as the page reads it, so the tests follow it when exercises change.
const fs = require('fs'), path = require('path'), vm = require('vm'), src = (f) => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8');
const P = vm.runInNewContext(src('plan.js') + src('logic.js') + ';({ TEST_WEEKS, WEEKS, DAYS, HOME, EX, STARS, testsOf })');
const list = (day) => P.DAYS.find((d) => d.tab === day).list.length;
module.exports = { ...P, list, tests: P.TEST_WEEKS.length * P.HOME.flatMap(P.testsOf).length, all: (P.WEEKS * P.HOME.length + P.WEEKS + P.TEST_WEEKS.length) * P.STARS };
