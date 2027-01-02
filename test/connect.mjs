// The owner's setup and the check before publishing, with stand-ins for the Google Cloud tool and for Google on the internet
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runInNewContext } from 'node:vm';
import { mark, rulesFor, settings } from '../cloud/rules.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), top = join(here, '..'), KEY = 'abcdefghjkmnpqrstuvwxyz234', TRIAL = 'zyxwvutsrqpnmkjhgfedcba432', OLD = 'projects/p/rulesets/old';
let bad = 0, n = 0; const eq = (t, a, b = true) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL ' + t + '\n   got  ' + JSON.stringify(a) + '\n   want ' + JSON.stringify(b)); } };
// a child with one confirmed session, so 10 stars, and more entries than fit in one answer
const word = (v) => ({ value: { stringValue: v } }), docs = { pin: { salt: { stringValue: 'abc' }, hash: { stringValue: 'f'.repeat(64) } }, 'ok-1-tue': word('yes'), 'done-1-tue': word('waiting') };
for (const id of ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank']) { docs['tick-1-tue-' + id] = word('yes'); docs['test-1-' + id] = word('yes'); }
const oldRules = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /family/" + KEY + '/saved/{id} {\n      allow read, write: if true;\n    }\n  }\n}\n';
const online = (more) => ({ docs, rulesets: { [OLD]: oldRules }, release: OLD, made: [], log: [], slow: 0, ...more });
function place(cloud) { const home = mkdtempSync(join(tmpdir(), 'home-')), file = join(home, 'cloud.json'); writeFileSync(file, JSON.stringify(cloud)); return { home, file, read: () => JSON.parse(readFileSync(file, 'utf8')), copies: () => readdirSync(home).filter((f) => f.startsWith('home-gymnastics-copy-')) }; }
function go(at, script, { env = {}, cwd = top, args = [], from = top } = {}) {
  return new Promise((done) => {
    const p = spawn(process.execPath, ['--import', pathToFileURL(join(here, 'stand-ins/internet.mjs')).href, join(from, 'cloud', script), ...args], { cwd, stdio: ['ignore', 'pipe', 'pipe'], env: { PATH: join(here, 'stand-ins') + delimiter + process.env.PATH, HOME: at.home, USERPROFILE: at.home, CLOUD: at.file, ...env } });
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => done({ out, code }));
  });
}
{ // whatever was ticked before: the new page shows the same
  const { shownBefore, shownIn, starsBefore, starsIn } = await import('../cloud/stars.mjs'), DAYS = { tue: ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank'], fri: ['onerise', 'lunge', 'lean', 'leglifts', 'squatjump', 'hopfreeze', 'wallsit', 'passetoe'], sun: ['passetoe', 'arabesque', 'halfturn', 'throwcatch', 'eyes', 'tiptoe', 'vsit'] }, TESTS = [1, 4, 8, 12], lost = []; let seed = 3; const r = (k) => (seed = (seed * 1103515245 + 12345) % 2147483648) % k;
  for (let i = 0; i < 300; i++) { const e = {}, often = 1 + r(6); for (let w = 1; w <= 12; w++) for (const d in DAYS) { for (const id of DAYS[d]) { for (const n of TESTS.includes(w) ? ['', '2'] : ['', '1', '2', '3'].slice(0, d === 'fri' ? 3 : 4)) if (!r(often)) e['tick-' + w + '-' + d + '-' + id + n] = word('yes'); if (TESTS.includes(w) && !r(often)) e['test-' + w + '-' + id] = word(r(3) ? 'yes' : 'no'); } if (!r(often)) e['done-' + w + '-' + d] = word(r(4) ? 'waiting' : 'back'); if (!r(often)) e['ok-' + w + '-' + d] = word(r(5) ? 'yes' : 'excused'); }
    if (!Object.keys(e).length) continue; if (!r(3)) e['paid-abc' + i] = { at: { stringValue: 'x' }, items: { arrayValue: { values: starsBefore(e).list.filter(() => r(2)).map((x) => ({ stringValue: x.split(':')[0] })) } }, stars: { integerValue: '0' }, cents: { integerValue: '0' } }; const will = new Set(shownIn(e)); lost.push(...shownBefore(e).filter((x) => !will.has(x))); const a = starsBefore(e), b = starsIn(e); if (JSON.stringify(a) !== JSON.stringify(b)) lost.push('stars ' + JSON.stringify([a.all, a.cents, b.all, b.cents])); }
  eq('300 made-up histories look the same on both pages', lost.slice(0, 6), []);
}
const trialOf = (c) => (/trial\/(\w+)\/book/.exec(c.rulesets[c.release]) || [])[1];
const fetchStatus = (at, m) => new Promise((done) => { const p = spawn(process.execPath, ['--import', pathToFileURL(join(here, 'stand-ins/internet.mjs')).href, '-e', "fetch('https://firestore.googleapis.com/v1/projects/p/databases/(default)/documents/rules/" + m + "').then((r) => console.log(r.status))"], { env: { ...process.env, CLOUD: at.file } }); let out = ''; p.stdout.on('data', (d) => { out += d; }); p.on('close', () => done(+out)); });
const sorted = (o) => Object.entries(o).sort();
const made = (c) => c.made.map((m) => m.split(' ').slice(-1)[0]).sort(), did = (c, re) => c.log.filter((l) => re.test(l)).length, safe = (c) => [did(c, /^WRITE/), JSON.stringify(c.docs) === JSON.stringify(docs)];

{ // the page is online and the child has 10 stars
  const at = place(online({ slow: 2 })); let r = await go(at, 'connect.mjs'), c = at.read();
  eq('done, with the same private link', [r.code, r.out.includes('DONE'), r.out.includes('.web.app/f/' + KEY + '\n')], [0, true, true]);
  eq('says the stars before and after', [r.out.includes('Saved entries: 19 before, 19 after'), r.out.includes('Stars: 10 before, 10 after\n   Reward: C$1.00 before, C$1.00 after')], [true, true]);
  const trial = trialOf(c); eq('new rules for the same private link, and another one for the test page', [/^[a-z0-9]{26}$/.test(trial), trial !== KEY, c.rulesets[c.release] === rulesFor(KEY, trial), r.out.includes('-editor.web.app/f/' + trial + '\n')], [true, true, true, true]);
  eq('the two ways of counting stars are compared', r.out.includes('Counted by the page of today: 10 stars, reward C$1.00. Counted by the new page with plans: 10 stars, reward C$1.00.'));
  eq('the plan and every tick are compared too', r.out.includes('Shown on the page of today: the plan and 300 lines of its days. Missing on the new page: none.'));
  eq('nothing saved was written or changed', safe(c), [0, true]);
  const [file] = at.copies(), copy = JSON.parse(readFileSync(join(at.home, file), 'utf8'));
  eq('the copy holds every entry and the old rules, for the owner only', [sorted(copy.entries), copy.rules, copy.rulesetName, statSync(join(at.home, file)).mode & 0o77], [sorted(docs), oldRules, OLD, 0]);
  eq('the copy came before the change', c.log.findIndex((l) => /^POST/.test(l)) > c.log.findIndex((l) => /^GET .*rulesets/.test(l)));
  eq('made in Google Cloud', made(c), [settings.provider, settings.pool, settings.account + '@' + settings.project + '.iam.gserviceaccount.com'].sort());
  const gate = c.log.find((l) => /create-oidc/.test(l)); eq('only this repository gets in', gate.includes("assertion.repository_id=='" + settings.repoId + "' && assertion.repository_owner_id=='" + settings.ownerId + "'"));
  eq('and only as the publisher of Hosting', c.log.filter((l) => /--role=/.test(l)).map((l) => /--role=(\S+)/.exec(l)[1]).filter((x, i, a) => a.indexOf(x) === i), ['roles/firebasehosting.admin', 'roles/iam.workloadIdentityUser']);
  eq('the private links are in no command', c.log.some((l) => l.includes(KEY) || l.includes(trial)), false);
  const release = c.release; r = await go(at, 'connect.mjs'); c = at.read(); eq('run again: nothing made twice, same rules, same links, same stars', [r.code, made(c).length, c.release === release, trialOf(c) === trial, did(c, /update-oidc/), safe(c), r.out.includes('10 before, 10 after')], [0, 3, true, true, 1, [0, true], true]);
  // the page from before there were plans can still be published while these rules are in use, and there is a way back
  const older = '790ca9ea998ab6627aee', get = (m) => fetchStatus(at, m); eq('the publish check of the older page still passes', [await get(older), await get(mark), await get('0'.repeat(20))], [404, 404, 403]);
  r = await go(at, 'connect.mjs', { args: ['back'] }); c = at.read(); eq('the way back: the rules from before, nothing saved is touched', [r.code, r.out.includes('The older save rules are in use again'), c.release, safe(c)], [0, true, OLD, [0, true]]);
  r = await go(at, 'connect.mjs', { args: ['back'] }); c = at.read(); eq('and forward again with the same word', [r.code, c.rulesets[c.release] === rulesFor(KEY, trial)], [0, true]);
}
{ const at = place(online()), r = await go(at, 'connect.mjs', { args: ['back'] }), c = at.read(); eq('no copy, no way back: changes nothing', [r.code, r.out.includes('There is no copy'), c.release, safe(c)], [1, true, OLD, [0, true]]); }
{ // the 10 stars were paid: they stay, and nothing is left to pay
  const paid = { ...docs, 'paid-abc123': { at: { stringValue: '2026-12-29T04:00:00.000Z' }, items: { arrayValue: { values: [{ stringValue: 's-1-tue' }] } }, stars: { integerValue: '10' }, cents: { integerValue: '100' } }, rate: { cents: { integerValue: '150' } } };
  let at = place(online({ docs: paid })), r = await go(at, 'connect.mjs'); eq('paid: the same stars, and no money', [r.code, r.out.includes('Counted by the page of today: 10 stars, reward C$0.00. Counted by the new page with plans: 10 stars, reward C$0.00.'), r.out.includes('Stars: 10 before, 10 after\n   Reward: C$0.00 before, C$0.00 after')], [0, true, true]);
  delete paid['paid-abc123']; at = place(online({ docs: paid })); r = await go(at, 'connect.mjs'); eq('the amount for 10 stars that a parent chose counts on both pages', [r.code, r.out.includes('Reward: C$1.50 before, C$1.50 after')], [0, true]);
}
{ // the two pages would not count the same: nothing is changed
  const from = mkdtempSync(join(tmpdir(), 'page-')); for (const f of ['cloud', 'src', 'test/old']) cpSync(join(top, f), join(from, f), { recursive: true }); const rules = join(from, 'src/plans.js'), text = readFileSync(rules, 'utf8'), line = 'const dayStars = (g) => '; eq('a new page that counts one star less', text.split(line).length, 2); writeFileSync(rules, text.replace(line, line + '-1 + '));
  const at = place(online()), r = await go(at, 'connect.mjs', { from }), c = at.read(); eq('another count: stops before anything is changed', [r.code, r.out.includes('does not count the same stars. Only today: s-1-tue: 10. Only with the new page: s-1-tue: 9.'), c.release, c.made, did(c, /^(WRITE|PATCH|POST)/)], [1, true, OLD, [], 0]);
}
{ // a new page that would forget the plan: nothing is changed
  const from = mkdtempSync(join(tmpdir(), 'page-')); for (const f of ['cloud', 'src', 'test/old']) cpSync(join(top, f), join(from, f), { recursive: true }); const first = join(from, 'src/first.js'), text = readFileSync(first, 'utf8'); writeFileSync(first, text.replace("'wallsit'] }", "'vups'] }"));
  const at = place(online()), r = await go(at, 'connect.mjs', { from }), c = at.read(); eq('something of the plan would be missing: stops before anything is changed', [r.code, r.out.includes('The new page would not show all of it: 1-fri wallsit: 0 rounds'), c.release, did(c, /^(WRITE|PATCH|POST)/)], [1, true, OLD, 0]);
}
{ // the page with plans is live: what it saved is in the copy too, and counts
  const num = (v) => ({ integerValue: String(v) }), map = (fields) => ({ mapValue: { fields } }), book = { 'day-first-1-fri': { ok: { stringValue: 'yes' }, gave: map({ moves: num(7), full: num(3), days: { arrayValue: { values: [{ stringValue: 'fri' }] } } }) } }, versions = { 'first-1767225600000': { plan: { stringValue: 'first' } } };
  const at = place(online({ release: 'projects/p/rulesets/now', rulesets: { [OLD]: oldRules, 'projects/p/rulesets/now': rulesFor(KEY, TRIAL) }, book, versions })), r = await go(at, 'connect.mjs'), c = at.read(), copy = JSON.parse(readFileSync(join(at.home, at.copies()[0]), 'utf8'));
  eq('with plans: everything is in the copy and nothing changes', [r.code, r.out.includes('Saved entries: 21 before, 21 after'), copy.book, copy.versions, c.release, trialOf(c), safe(c), r.out.includes('page of today')], [0, true, book, versions, 'projects/p/rulesets/now', TRIAL, [0, true], false]);
}
for (const [name, trouble, want] of [ // each of these must stop before anything is changed
  ['not let in', { denied: true }, 'did not let this shell in'], ['no internet', { offline: true }, 'only for a page that is already online'], ['no page online', { settings: false }, 'only for a page that is already online'],
  ['rules cannot be read', { noRules: true }, 'could not be read'], ['rules of something else', { rulesets: { [OLD]: 'service cloud.firestore { }' } }, 'do not name one private link'],
  ['rules with two links', { rulesets: { [OLD]: oldRules + oldRules.replace(KEY, 'z'.repeat(26)) } }, 'do not name one private link'], ['nothing saved', { docs: {} }, 'stars were expected'], ['new rules refused', { refuse: true }, 'The old save rules are still in use']]) {
  const at = place(online(trouble)), r = await go(at, 'connect.mjs'), c = at.read();
  eq(name + ': stops, changes nothing', [r.code, r.out.includes('STOPPED'), r.out.includes(want), r.out.includes('DONE'), c.release, c.made, did(c, /^(WRITE|PATCH)/), c.docs], [1, true, true, false, OLD, [], 0, trouble.docs || docs]);
}
{ // the new rules would shut the stars away
  const at = place(online({ broken: true })), r = await go(at, 'connect.mjs'), c = at.read();
  eq('puts the old rules back by itself', [r.code, r.out.includes('the old ones are back in use'), c.release, c.made, safe(c)], [1, true, OLD, [], [0, true]]);
}
{ // Google Cloud refuses the second half
  const at = place(online({ noServices: true })), r = await go(at, 'connect.mjs'), c = at.read();
  eq('stars open, GitHub not connected, and it says so', [r.code, r.out.includes('GitHub is not connected yet'), c.rulesets[c.release] === rulesFor(KEY, trialOf(c)), safe(c), at.copies().length], [1, true, true, [0, true], 1]);
}
{ // an entry goes missing during the setup, whatever the reason
  const at = place(online({ eats: 'ok-1-tue' })), r = await go(at, 'connect.mjs');
  eq('notices a missing entry', [r.code, r.out.includes('not the same as in the copy: ok-1-tue'), r.out.includes('Stars: 10 before, 0 after'), r.out.includes('DONE')], [1, true, true, false]);
  eq('and the copy still has it', JSON.parse(readFileSync(join(at.home, at.copies()[0]), 'utf8')).entries['ok-1-tue'], word('yes'));
}
// the check before publishing
const folder = mkdtempSync(join(tmpdir(), 'site-')), config = () => readFileSync(join(folder, 'site/config.js'), 'utf8'), fits = { rulesets: { [OLD]: rulesFor(KEY, TRIAL) } }; mkdirSync(join(folder, 'site'));
for (const [name, cloud, pull, code, words] of [['pull request', fits, 'pr-7', 0, 'in use: yes'], ['other rules, pull request', {}, 'pr-7', 0, '::warning title=Not ready for main::'], ['main', fits, '', 0, 'in use: yes'], ['other rules, main', {}, '', 1, '::error title=Not published::This version needs its own save rules'], ['no settings', { settings: false }, '', 1, 'Firebase did not give the page settings'], ['no internet', { offline: true }, '', 1, '::error title=Not published::']]) {
  const at = place(online(cloud)), out = join(at.home, 'out'); writeFileSync(out, ''); const r = await go(at, 'ready.mjs', { cwd: folder, env: { PREVIEW: pull, GITHUB_OUTPUT: out } });
  eq('before publishing, ' + name, [r.code, r.out.includes(words), r.out.includes(KEY), safe(at.read())], [code, true, false, [0, true]]);
  if (!code) eq('  and hands over the way in', readFileSync(out, 'utf8').split('\n').slice(0, 2).map((l) => l.split('=')[0]), ['provider', 'account']);
  if (pull) eq('  a preview has no way to the saved stars', [config(), readFileSync(join(folder, 'site/online.js'), 'utf8')], ['window.GYM_CONFIG = { preview: true };\n', readFileSync(new URL('../cloud/pretend-online.js', import.meta.url), 'utf8')]);
}
eq('the live page gets its settings', config(), 'window.GYM_CONFIG = {"projectId":"' + settings.project + '","apiKey":"KEY123","appId":"1:2:web:3"};\n');
// the test page of the branch plan-editor
{
  const built = '<title>Home gymnastics week</title>\n<body>\n<p>page</p>\n', site = (f) => join(folder, 'site', f), page = () => readFileSync(site('index.html'), 'utf8'), at = place(online(fits)), env = (preview, ref) => ({ cwd: folder, env: { PREVIEW: preview, GITHUB_REF: ref } });
  writeFileSync(site('index.html'), built); writeFileSync(site('online.js'), 'REAL'); writeFileSync(join(folder, 'firebase.json'), readFileSync(join(top, 'firebase.json')));
  let r = await go(at, 'ready.mjs', env('editor', 'refs/heads/plan-editor'));
  eq('test page: it says what it is, and has the real way in beside the made-up one', [r.code, config(), readFileSync(site('online.js'), 'utf8') === 'REAL;window.trialOnline = window.connectOnline;\n' + readFileSync(join(top, 'cloud/pretend-online.js'), 'utf8'), page().includes('Test page. Nothing here changes the real stars.'), page().endsWith('<p>page</p>\n')], [0, 'window.GYM_CONFIG = {"preview":true,"keep":true,"projectId":"' + settings.project + '","apiKey":"KEY123","appId":"1:2:web:3"};\n', true, true, true]);
  const w = { calls: [], connectOnline: (config, key) => { w.calls.push([config.place, key]); return 'real'; } }; w.window = w; w.setTimeout = setTimeout; runInNewContext(readFileSync(site('online.js'), 'utf8').replace('REAL', ''), w); runInNewContext(config(), w);
  const pretend = w.connectOnline({ ...w.GYM_CONFIG, place: 'family' }, 'pretendpretendpretend'), real = w.connectOnline({ ...w.GYM_CONFIG, place: 'family' }, KEY); eq('test page: its first address keeps nothing online, and every other link asks only for a trial place', [typeof pretend.watch, real, w.calls], ['function', 'real', [['trial', KEY]]]);
  const asked = () => at.read().log.filter((l) => /^firebase /.test(l)), editor = settings.editorSite, firsts = ['firebase hosting:sites:list', 'firebase hosting:sites:create ' + editor, 'firebase deploy ' + editor];
  r = await go(at, 'publish.mjs', env('editor', 'refs/heads/plan-editor')); eq('test page: makes its own site once and publishes only there', [r.code, asked(), at.read().shown], [0, firsts, [editor]]);
  r = await go(at, 'publish.mjs', env('editor', 'refs/heads/plan-editor')); eq('test page, published again', [r.code, asked(), at.read().shown.includes(settings.site)], [0, [...firsts, firsts[0], firsts[2]], false]);
  const no = place(online({ ...fits, noSite: true })); r = await go(no, 'publish.mjs', env('editor', 'refs/heads/plan-editor')); eq('no site of its own: publishes nothing', [r.code, r.out.includes('::error title=Not published::'), no.read().shown], [1, true, undefined]);
  for (const [name, preview, ref, code, shown] of [['main', '', 'refs/heads/main', 0, [settings.site]], ['a trial', 'try', 'refs/heads/try/x', 0, [settings.site + '--try']], ['plan-editor without its own page', '', 'refs/heads/plan-editor', 1, undefined]]) { const to = place(online(fits)); r = await go(to, 'publish.mjs', env(preview, ref)); eq('publishing ' + name, [r.code, to.read().shown], [code, shown]); }
}
console.log('setup checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
