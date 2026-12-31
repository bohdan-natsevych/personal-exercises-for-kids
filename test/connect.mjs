// The owner's setup and the check before publishing, with stand-ins for the Firebase and Google Cloud tools and for the internet
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mark, settings } from '../cloud/rules.mjs';

const here = fileURLToPath(new URL('.', import.meta.url)), top = join(here, '..'), KEY = 'abcdefghjkmnpqrstuvwxyz234', LINK = 'https://' + settings.site + '.web.app/f/' + KEY;
let bad = 0, n = 0; const eq = (t, a, b = true) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL ' + t + '\n   got  ' + JSON.stringify(a) + '\n   want ' + JSON.stringify(b)); } };
const oldPage = () => ({ sites: [{ name: 'projects/x/sites/' + settings.site, type: 'DEFAULT_SITE' }], apps: [{ appId: '1:2:web:3', displayName: 'Home gymnastics' }], rules: { key: KEY, mark: 'older' }, made: [], log: [], slow: 0 });
function place(cloud, note) { const home = mkdtempSync(join(tmpdir(), 'home-')), file = join(home, 'cloud.json'); writeFileSync(file, JSON.stringify(cloud)); if (note) writeFileSync(join(home, '.home-gymnastics.json'), JSON.stringify(note)); return { home, file, read: () => JSON.parse(readFileSync(file, 'utf8')) }; }
function go(at, script, { answers = [], env = {}, cwd = top } = {}) {
  return new Promise((done) => {
    const p = spawn(process.execPath, ['--import', pathToFileURL(join(here, 'stand-ins/internet.mjs')).href, join(top, 'cloud', script)], { cwd, env: { PATH: join(here, 'stand-ins') + delimiter + process.env.PATH, HOME: at.home, USERPROFILE: at.home, CLOUD: at.file, ...env } });
    let out = '', asked = 0; const hear = (d) => { out += d; while (out.split('Private link: ').length - 1 > asked) p.stdin.write((answers[asked++] ?? '') + '\n'); };
    p.stdout.on('data', hear); p.stderr.on('data', hear); p.on('close', (code) => done({ out, code, asked }));
  });
}
const made = (c) => c.made.map((m) => m.split(' ').slice(-1)[0]).sort(), did = (c, re) => c.log.filter((l) => re.test(l)).length;

{ // the page is already online and this computer knows the link
  const at = place({ ...oldPage(), slow: 2 }, { project: settings.project, key: KEY }); let r = await go(at, 'connect.mjs'), c = at.read();
  eq('set up without a question', [r.code, r.asked, r.out.includes('DONE'), r.out.includes(LINK)], [0, 0, true, true]);
  eq('new rules, same private link', [c.rules.key, c.rules.mark], [KEY, mark]);
  eq('only the rules were published, not the page', [did(c, /^firebase deploy --only firestore:rules /), did(c, /^firebase deploy/), c.page], [1, 1, undefined]);
  eq('the folder with the private link is gone', [existsSync(c.rules.folder), c.rules.folder.startsWith(top)], [false, false]);
  eq('made in Google Cloud', made(c), [settings.provider, settings.pool, settings.account + '@' + settings.project + '.iam.gserviceaccount.com'].sort());
  const gate = c.log.find((l) => /create-oidc/.test(l)); eq('only this repository gets in', gate.includes("assertion.repository_id=='" + settings.repoId + "' && assertion.repository_owner_id=='" + settings.ownerId + "'"));
  eq('and only as the publisher of Hosting', c.log.filter((l) => /--role=/.test(l)).map((l) => /--role=(\S+)/.exec(l)[1]).filter((x, i, a) => a.indexOf(x) === i), ['roles/firebasehosting.admin', 'roles/iam.workloadIdentityUser']);
  eq('the private link is in no command', c.log.some((l) => l.includes(KEY)), false);
  r = await go(at, 'connect.mjs'); c = at.read(); eq('run again: nothing made twice, same link', [r.code, made(c).length, c.rules.key, did(c, /update-oidc/)], [0, 3, KEY, 1]);
}
{ // another computer: it asks for the link and refuses a wrong one
  const at = place(oldPage()), r = await go(at, 'connect.mjs', { answers: ['hello', LINK.replace('abc', 'xyz'), LINK] }), c = at.read();
  eq('asks until the link opens the stars', [r.code, r.asked, c.rules.key], [0, 3, KEY]);
}
{ // a wrong link in the note must never go into the rules
  const at = place(oldPage(), { project: settings.project, key: 'z'.repeat(26) }), r = await go(at, 'connect.mjs', { answers: [KEY] }), c = at.read(); eq('a stale note is not trusted', [r.code, r.asked, c.rules.key], [0, 1, KEY]);
}
{ // a new project
  const at = place({ sites: [], apps: [], made: [], log: [], slow: 0 }), r = await go(at, 'connect.mjs'), c = at.read();
  eq('a new project gets its own link', [r.code, r.asked, /^[a-z2-9]{26}$/.test(c.rules.key), r.out.includes('/f/' + c.rules.key), c.sites.length, c.apps.length, /Almost ready/.test(c.page)], [0, 0, true, true, 1, 1, true]);
}
for (const [name, trouble, want, rules] of [['not authorized', { denied: true }, 'Failed to authenticate', 'older'], ['rules refused', { failDeploy: true }, 'does not have permission', 'older'], ['no internet', { offline: true }, 'could not check the private link', 'older'], ['Google Cloud refuses', { noServices: true }, 'GitHub is not connected yet', mark]]) {
  const at = place({ ...oldPage(), ...trouble }, { project: settings.project, key: KEY }), r = await go(at, 'connect.mjs'), c = at.read();
  eq(name + ': stops and says so', [r.code, r.out.includes('STOPPED'), r.out.includes(want), r.out.includes('DONE'), c.rules.key, c.rules.mark], [1, true, true, false, KEY, rules]);
}
// the check before publishing
const folder = mkdtempSync(join(tmpdir(), 'site-')); mkdirSync(join(folder, 'site'));
for (const [name, cloud, pull, code, words] of [['fits', { rules: { key: KEY, mark } }, '', 0, 'in use: yes'], ['other rules, main', {}, '', 1, '::error title=Not published::This version needs its own save rules'], ['other rules, pull request', {}, '7', 0, '::warning title=Not ready for main::'], ['no settings', { settings: false }, '', 1, 'Firebase did not give the page settings'], ['no internet', { offline: true }, '', 1, '::error title=Not published::']]) {
  const at = place({ ...oldPage(), ...cloud }), out = join(at.home, 'out'); writeFileSync(out, ''); const r = await go(at, 'ready.mjs', { cwd: folder, env: { PULL_REQUEST: pull, GITHUB_OUTPUT: out } });
  eq('before publishing, ' + name, [r.code, r.out.includes(words), r.out.includes(KEY)], [code, true, false]);
  if (!code) eq('  and hands over the way in', readFileSync(out, 'utf8').split('\n').slice(0, 2).map((l) => l.split('=')[0]), ['provider', 'account']);
}
eq('the page settings are written', readFileSync(join(folder, 'site/config.js'), 'utf8'), 'window.GYM_CONFIG = {"projectId":"' + settings.project + '","apiKey":"KEY123","appId":"1:2:web:3"};\n');
console.log('setup checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
