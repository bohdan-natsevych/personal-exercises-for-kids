// The owner's setup and the check before publishing, with stand-ins for the Google Cloud tool and for Google on the internet
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mark, rulesFor, settings } from '../cloud/rules.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), top = join(here, '..'), KEY = 'abcdefghjkmnpqrstuvwxyz234', OLD = 'projects/p/rulesets/old';
let bad = 0, n = 0; const eq = (t, a, b = true) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL ' + t + '\n   got  ' + JSON.stringify(a) + '\n   want ' + JSON.stringify(b)); } };
// a child with one confirmed session, so 10 stars, and more entries than fit in one answer
const word = (v) => ({ value: { stringValue: v } }), docs = { pin: { salt: { stringValue: 'abc' }, hash: { stringValue: 'f'.repeat(64) } }, 'ok-1-tue': word('yes'), 'done-1-tue': word('waiting') };
for (const id of ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank']) { docs['tick-1-tue-' + id] = word('yes'); docs['test-1-' + id] = word('yes'); }
const oldRules = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /family/" + KEY + '/saved/{id} {\n      allow read, write: if true;\n    }\n  }\n}\n';
const online = (more) => ({ docs, rulesets: { [OLD]: oldRules }, release: OLD, made: [], log: [], slow: 0, ...more });
function place(cloud) { const home = mkdtempSync(join(tmpdir(), 'home-')), file = join(home, 'cloud.json'); writeFileSync(file, JSON.stringify(cloud)); return { home, file, read: () => JSON.parse(readFileSync(file, 'utf8')), copies: () => readdirSync(home).filter((f) => f.startsWith('home-gymnastics-copy-')) }; }
function go(at, script, { env = {}, cwd = top } = {}) {
  return new Promise((done) => {
    const p = spawn(process.execPath, ['--import', pathToFileURL(join(here, 'stand-ins/internet.mjs')).href, join(top, 'cloud', script)], { cwd, stdio: ['ignore', 'pipe', 'pipe'], env: { PATH: join(here, 'stand-ins') + delimiter + process.env.PATH, HOME: at.home, USERPROFILE: at.home, CLOUD: at.file, ...env } });
    let out = ''; p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; }); p.on('close', (code) => done({ out, code }));
  });
}
const sorted = (o) => Object.entries(o).sort();
const made = (c) => c.made.map((m) => m.split(' ').slice(-1)[0]).sort(), did = (c, re) => c.log.filter((l) => re.test(l)).length, safe = (c) => [did(c, /^WRITE/), JSON.stringify(c.docs) === JSON.stringify(docs)];

{ // the page is online and the child has 10 stars
  const at = place(online({ slow: 2 })); let r = await go(at, 'connect.mjs'), c = at.read();
  eq('done, with the same private link', [r.code, r.out.includes('DONE'), r.out.includes('.web.app/f/' + KEY + '\n')], [0, true, true]);
  eq('says the stars before and after', [r.out.includes('Saved entries: 19 before, 19 after'), r.out.includes('Stars on the page: 10 before, 10 after')], [true, true]);
  eq('new rules for the same private link', c.rulesets[c.release] === rulesFor(KEY));
  eq('nothing saved was written or changed', safe(c), [0, true]);
  const [file] = at.copies(), copy = JSON.parse(readFileSync(join(at.home, file), 'utf8'));
  eq('the copy holds every entry and the old rules, for the owner only', [sorted(copy.entries), copy.rules, copy.rulesetName, statSync(join(at.home, file)).mode & 0o77], [sorted(docs), oldRules, OLD, 0]);
  eq('the copy came before the change', c.log.findIndex((l) => /^POST/.test(l)) > c.log.findIndex((l) => /^GET .*rulesets/.test(l)));
  eq('made in Google Cloud', made(c), [settings.provider, settings.pool, settings.account + '@' + settings.project + '.iam.gserviceaccount.com'].sort());
  const gate = c.log.find((l) => /create-oidc/.test(l)); eq('only this repository gets in', gate.includes("assertion.repository_id=='" + settings.repoId + "' && assertion.repository_owner_id=='" + settings.ownerId + "'"));
  eq('and only as the publisher of Hosting', c.log.filter((l) => /--role=/.test(l)).map((l) => /--role=(\S+)/.exec(l)[1]).filter((x, i, a) => a.indexOf(x) === i), ['roles/firebasehosting.admin', 'roles/iam.workloadIdentityUser']);
  eq('the private link is in no command', c.log.some((l) => l.includes(KEY)), false);
  const release = c.release; r = await go(at, 'connect.mjs'); c = at.read(); eq('run again: nothing made twice, same rules, same stars', [r.code, made(c).length, c.release === release, did(c, /update-oidc/), safe(c), r.out.includes('10 before, 10 after')], [0, 3, true, 1, [0, true], true]);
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
  eq('stars open, GitHub not connected, and it says so', [r.code, r.out.includes('GitHub is not connected yet'), c.rulesets[c.release] === rulesFor(KEY), safe(c), at.copies().length], [1, true, true, [0, true], 1]);
}
{ // an entry goes missing during the setup, whatever the reason
  const at = place(online({ eats: 'ok-1-tue' })), r = await go(at, 'connect.mjs');
  eq('notices a missing entry', [r.code, r.out.includes('not the same as in the copy: ok-1-tue'), r.out.includes('Stars on the page: 10 before, 0 after'), r.out.includes('DONE')], [1, true, true, false]);
  eq('and the copy still has it', JSON.parse(readFileSync(join(at.home, at.copies()[0]), 'utf8')).entries['ok-1-tue'], word('yes'));
}
// the check before publishing
const folder = mkdtempSync(join(tmpdir(), 'site-')), config = () => readFileSync(join(folder, 'site/config.js'), 'utf8'), fits = { rulesets: { [OLD]: rulesFor(KEY) } }; mkdirSync(join(folder, 'site'));
for (const [name, cloud, pull, code, words] of [['pull request', fits, 'pr-7', 0, 'in use: yes'], ['other rules, pull request', {}, 'pr-7', 0, '::warning title=Not ready for main::'], ['main', fits, '', 0, 'in use: yes'], ['other rules, main', {}, '', 1, '::error title=Not published::This version needs its own save rules'], ['no settings', { settings: false }, '', 1, 'Firebase did not give the page settings'], ['no internet', { offline: true }, '', 1, '::error title=Not published::']]) {
  const at = place(online(cloud)), out = join(at.home, 'out'); writeFileSync(out, ''); const r = await go(at, 'ready.mjs', { cwd: folder, env: { PREVIEW: pull, GITHUB_OUTPUT: out } });
  eq('before publishing, ' + name, [r.code, r.out.includes(words), r.out.includes(KEY), safe(at.read())], [code, true, false, [0, true]]);
  if (!code) eq('  and hands over the way in', readFileSync(out, 'utf8').split('\n').slice(0, 2).map((l) => l.split('=')[0]), ['provider', 'account']);
  if (pull) eq('  a preview has no way to the saved stars', [config(), readFileSync(join(folder, 'site/online.js'), 'utf8')], ['window.GYM_CONFIG = { preview: true };\n', readFileSync(new URL('../cloud/pretend-online.js', import.meta.url), 'utf8')]);
}
eq('the live page gets its settings', config(), 'window.GYM_CONFIG = {"projectId":"' + settings.project + '","apiKey":"KEY123","appId":"1:2:web:3"};\n');
console.log('setup checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
