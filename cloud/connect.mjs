// The owner's one-time setup. Run it in Google Cloud Shell: node cloud/connect.mjs
// 1. It puts the save rules in use, with the long word of the private link, which stays in the owner's own Google project.
// 2. It lets this one GitHub repository publish the page. No password or key is stored on GitHub.
// Safe to run again: the private link and the stars stay the same.
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { address, opens, rulesFor, rulesInUse, settings } from './rules.mjs';

const { project, projectNumber, site, repo, repoId, ownerId, pool, provider } = settings;
const NOTE = join(homedir(), '.home-gymnastics.json'), APP = 'Home gymnastics', LOCATION = 'northamerica-northeast1'; // Montreal
const say = (t = '') => console.log(t), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const ask = async (t) => { const rl = createInterface({ input: process.stdin, output: process.stdout }); try { return await rl.question(t); } finally { rl.close(); } };
const stop = (t) => { say('\nSTOPPED. ' + t + '\nNo stars were changed or removed.'); process.exit(1); };

function run(tool, args, cwd) {
  const r = spawnSync(tool, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  if (r.error) stop('The tool "' + tool + '" is not here. Use Cloud Shell, where it is already installed.');
  return r;
}
function firebase(args, cwd) {
  const r = run('firebase', [...args, '--project', project, '--non-interactive', '--json'], cwd);
  let out; try { out = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch { out = { status: 'error', error: (r.stderr || r.stdout || 'no answer').trim() }; }
  if (out.status !== 'success') stop('Firebase says: ' + (out.error || 'unknown problem'));
  return out.result;
}
const gcloudTry = (args) => { const r = run('gcloud', [...args, '--project=' + project, '--quiet', '--format=json']); return { ok: r.status === 0, error: r.stderr.trim() }; };
const gcloud = (args) => { const r = gcloudTry(args); if (!r.ok) stop('The save rules are in use, but GitHub is not connected yet.\nGoogle Cloud says: ' + r.error); };
function there(args) { // is it there already?
  const r = gcloudTry(args);
  if (!r.ok && !/NOT_FOUND|not found|does not exist/i.test(r.error)) stop('The save rules are in use, but GitHub is not connected yet.\nGoogle Cloud says: ' + r.error);
  return r.ok;
}
const newKey = () => Array.from({ length: 26 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[randomInt(31)]).join(''); // about 128 bits, too long to guess
const keyIn = (t) => (/\/f\/([a-z0-9]{20,40})/.exec(t) || /^([a-z0-9]{20,40})$/.exec(t.trim()) || [])[1];

say('\n1. Looking at your project ' + project);
const sites = firebase(['hosting:sites:list']).sites || [];
if (!sites.some((s) => s.name.endsWith('/' + site))) firebase(['hosting:sites:create', site]);
let app = firebase(['apps:list', 'WEB']).find((a) => a.displayName === APP);
const before = !!app; // the page was set up before
if (!app) app = firebase(['apps:create', 'WEB', APP]);
const { apiKey } = firebase(['apps:sdkconfig', 'WEB', app.appId]).sdkConfig;

const note = existsSync(NOTE) ? JSON.parse(readFileSync(NOTE, 'utf8')) : {};
let key = before ? note.project === project && note.key : newKey();
if (before) { // only the long word that opens the stars now may go into the rules, or they would close
  let asked = false;
  for (;;) {
    const answer = key ? await opens(key, apiKey) : 'no';
    if (answer === 'yes') break;
    if (answer === 'unknown') stop('I could not check the private link. Check the internet and run this again.');
    if (!asked) say('\nThis project already has the page. Paste its private link, so the stars stay where they are.\nLost it? Open the project on console.firebase.google.com, then Firestore, then Rules. The long word after "family" is the end of the link.');
    else say('That link does not open the stars. Check that you have all of it.');
    asked = true; key = keyIn(await ask('Private link: '));
  }
}
writeFileSync(NOTE, JSON.stringify({ project, key }), { mode: 0o600 });

say('2. Putting the save rules in use');
const folder = mkdtempSync(join(tmpdir(), 'rules-')); // outside the repository, so the long word can never be committed
try {
  writeFileSync(join(folder, 'firestore.rules'), rulesFor(key), { mode: 0o600 });
  const config = { firestore: { database: '(default)', location: LOCATION, edition: 'standard', rules: 'firestore.rules' } };
  if (!before) { // a first page, because Firebase serves the page settings only once something is published
    mkdirSync(join(folder, 'first')); writeFileSync(join(folder, 'first/index.html'), '<!DOCTYPE html><title>Almost ready</title><p>Almost ready. GitHub publishes the page next.');
    config.hosting = { site, public: 'first' };
  }
  writeFileSync(join(folder, 'firebase.json'), JSON.stringify(config));
  firebase(['deploy', '--only', before ? 'firestore:rules' : 'firestore,hosting'], folder);
} finally { rmSync(folder, { recursive: true, force: true }); }

say('3. Letting ' + repo + ' on GitHub publish the page');
const account = settings.account + '@' + project + '.iam.gserviceaccount.com', iam = ['iam', 'workload-identity-pools'], place = '--location=global';
gcloud(['services', 'enable', 'iam.googleapis.com', 'iamcredentials.googleapis.com', 'sts.googleapis.com', 'cloudresourcemanager.googleapis.com', 'firebasehosting.googleapis.com']);
if (!there(['iam', 'service-accounts', 'describe', account])) gcloud(['iam', 'service-accounts', 'create', settings.account, '--display-name=Publishes the page from GitHub']);
const role = ['projects', 'add-iam-policy-binding', project, '--member=serviceAccount:' + account, '--role=roles/firebasehosting.admin', '--condition=None'];
for (let i = 0; i < 12 && /does not exist/i.test(gcloudTry(role).error); i++) await wait(5000); // a new account takes a moment to be known everywhere
gcloud(role);
if (!there([...iam, 'describe', pool, place])) gcloud([...iam, 'create', pool, place, '--display-name=GitHub']);
// Only this repository, by its number, so nobody can get in by reusing the name. Pull requests from copies of the repository get no pass from GitHub at all.
const gate = [provider, place, '--workload-identity-pool=' + pool, '--issuer-uri=https://token.actions.githubusercontent.com',
  '--attribute-mapping=google.subject=assertion.sub,attribute.repository_id=assertion.repository_id',
  "--attribute-condition=assertion.repository_id=='" + repoId + "' && assertion.repository_owner_id=='" + ownerId + "' && assertion.event_name in ['push', 'pull_request']"];
gcloud([...iam, 'providers', there([...iam, 'providers', 'describe', provider, place, '--workload-identity-pool=' + pool]) ? 'update-oidc' : 'create-oidc', ...gate]);
gcloud(['iam', 'service-accounts', 'add-iam-policy-binding', account, '--role=roles/iam.workloadIdentityUser',
  '--member=principalSet://iam.googleapis.com/projects/' + projectNumber + '/locations/global/workloadIdentityPools/' + pool + '/attribute.repository_id/' + repoId]);

say('4. Checking it');
let rules, mine, other;
for (let i = 0; i < 24; i++) { if (i) await wait(5000); rules = await rulesInUse(apiKey); mine = await opens(key, apiKey); other = await opens(newKey(), apiKey); if (rules === 'yes' && mine === 'yes' && other === 'no') break; }
const good = rules === 'yes' && mine === 'yes' && other === 'no';
say('   New save rules in use: ' + rules + '\n   Private link opens the stars: ' + mine + '\n   Any other link is refused: ' + ({ no: 'yes', yes: 'NO' }[other] || 'unknown'));
if (!good) stop('The connection is made, but the check above is not right yet. Wait a few minutes and run this again.');
say('\nDONE. GitHub can publish the page now. ' + (before ? 'Your private link is the same as before:' : 'This is your private link. Open it on every phone and tablet, and keep it in the family:') + '\n\n   ' + address + '/f/' + key + '\n');
