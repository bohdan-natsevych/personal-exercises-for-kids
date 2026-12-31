// The owner's setup, for a page that is already online. Run it in Google Cloud Shell: node cloud/connect.mjs
// 1. It makes a copy of everything saved and of the save rules in use.
// 2. It puts the new save rules in use, for the same private link. If the stars did not open with them, it would put the old ones back.
// 3. It lets this one GitHub repository publish the page, and nothing else. No password or key is stored on GitHub.
// It never writes, changes or deletes a saved entry, and never makes a new private link. Safe to run again.
import { spawnSync } from 'node:child_process';
import { randomInt } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { address, opens, pageSettings, rulesFor, rulesInUse, saved, settings } from './rules.mjs';
import { starsIn } from './stars.mjs';

const { project, projectNumber, repo, repoId, ownerId, pool, provider } = settings;
const say = (t = '') => console.log(t), wait = (ms) => new Promise((r) => setTimeout(r, ms));
let state = 'Nothing was changed.';
const stop = (t) => { say('\nSTOPPED. ' + t + '\n' + state); process.exit(1); };

function gcloudTry(args) {
  const r = spawnSync('gcloud', [...args, '--project=' + project, '--quiet', '--format=json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 });
  if (r.error) stop('The Google Cloud tool is not here. Use Cloud Shell, where it is already installed.');
  return { ok: r.status === 0, error: r.stderr.trim() };
}
const gcloud = (args) => { const r = gcloudTry(args); if (!r.ok) stop('GitHub is not connected yet.\nGoogle Cloud says: ' + r.error); };
function there(args) { // is it there already?
  const r = gcloudTry(args);
  if (!r.ok && !/NOT_FOUND|not found|does not exist/i.test(r.error)) stop('GitHub is not connected yet.\nGoogle Cloud says: ' + r.error);
  return r.ok;
}
const pass = () => { const r = spawnSync('gcloud', ['auth', 'print-access-token'], { encoding: 'utf8' }); if (r.error || r.status !== 0 || !r.stdout.trim()) stop('Google Cloud did not let this shell in. If a window asks you to authorize, choose Authorize and run this again.'); return r.stdout.trim(); };
async function rulesApi(path, method = 'GET', body) { // Firebase's own service for save rules
  const r = await fetch('https://firebaserules.googleapis.com/v1/projects/' + project + '/' + path, { method, body: body && JSON.stringify(body), headers: { authorization: 'Bearer ' + token, 'x-goog-user-project': project, 'content-type': 'application/json' } });
  const answer = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(answer.error?.message || 'no answer (' + r.status + ')');
  return answer;
}
const RELEASE = 'releases/cloud.firestore', use = (rulesetName) => rulesApi(RELEASE, 'PATCH', { release: { name: 'projects/' + project + '/' + RELEASE, rulesetName } });
const madeUp = () => Array.from({ length: 26 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[randomInt(31)]).join(''); // only to check that other links are refused

say('\n1. Finding the saved stars in ' + project + ' and making a copy');
const token = pass();
let apiKey, oldName, oldRules;
try { ({ apiKey } = await pageSettings()); } catch (e) { stop(e.message + '. This setup is only for a page that is already online.'); }
try { oldName = (await rulesApi(RELEASE)).rulesetName; oldRules = (await rulesApi(oldName.split('/').slice(-2).join('/'))).source.files[0].content; } catch (e) { stop('The save rules in use could not be read. Firebase says: ' + e.message); }
// The rules in use say which long word opens the stars. Taking it from there means it can never be a wrong or a new one.
const words = [...new Set([...oldRules.matchAll(/match\s+\/family\/([^/\s]+)\/saved\//g)].map((m) => m[1]))], key = words[0];
if (words.length !== 1 || !/^[a-z0-9]{20,40}$/.test(key)) stop('The save rules in use do not name one private link.');
if (await opens(key, apiKey) !== 'yes') stop('The private link in the save rules does not open the stars. Check the internet and run this again.');
let before; try { before = await saved(key, apiKey); } catch (e) { stop(e.message + '.'); }
const count = Object.keys(before).length, stars = starsIn(before);
if (!count) stop('Nothing is saved under the private link, but stars were expected.');
const copy = join(homedir(), 'home-gymnastics-copy-' + new Date().toISOString().slice(0, 23).replace(/\D/g, '-') + '.json');
writeFileSync(copy, JSON.stringify({ project, path: 'family/' + key + '/saved', entries: before, rulesetName: oldName, rules: oldRules }, null, 1), { mode: 0o600, flag: 'wx' });
const again = JSON.parse(readFileSync(copy, 'utf8')); if (Object.keys(again.entries).length !== count || again.rules !== oldRules) stop('The copy could not be written.');
say('   Saved entries: ' + count + '. Stars on the page: ' + stars.now + '.\n   The copy is in this Cloud Shell: ' + copy);

say('2. Putting the new save rules in use, for the same private link');
state = 'No saved entry was changed or removed. The copy is in ' + copy + '.';
if (oldRules !== rulesFor(key)) {
  let fresh; try { fresh = (await rulesApi('rulesets', 'POST', { source: { files: [{ name: 'firestore.rules', content: rulesFor(key) }] } })).name; await use(fresh); } catch (e) { stop('Firebase says: ' + e.message + '\nThe old save rules are still in use.'); }
}
let rules, mine, other;
for (let i = 0; i < 24; i++) { if (i) await wait(5000); rules = await rulesInUse(apiKey); mine = await opens(key, apiKey); other = await opens(madeUp(), apiKey); if (rules === 'yes' && mine === 'yes' && other === 'no') break; }
if (rules !== 'yes' || mine !== 'yes' || other !== 'no') {
  try { await use(oldName); } catch (e) { stop('The new save rules did not work, and the old ones could not be put back. Send Claude this message. Firebase says: ' + e.message); }
  stop('The new save rules did not work as they should, so the old ones are back in use.');
}

say('3. Letting ' + repo + ' on GitHub publish the page');
const account = settings.account + '@' + project + '.iam.gserviceaccount.com', iam = ['iam', 'workload-identity-pools'], place = '--location=global';
gcloud(['services', 'enable', 'iam.googleapis.com', 'iamcredentials.googleapis.com', 'sts.googleapis.com', 'cloudresourcemanager.googleapis.com', 'firebasehosting.googleapis.com']);
if (!there(['iam', 'service-accounts', 'describe', account])) gcloud(['iam', 'service-accounts', 'create', settings.account, '--display-name=Publishes the page from GitHub']);
const role = ['projects', 'add-iam-policy-binding', project, '--member=serviceAccount:' + account, '--role=roles/firebasehosting.admin', '--condition=None']; // the page only: this role cannot read or change the database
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

say('4. Comparing with the copy');
let after; try { after = await saved(key, apiKey); } catch (e) { stop(e.message + '.'); }
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b || {}).sort());
const changed = Object.keys(before).filter((k) => !same(before[k], after[k])), now = starsIn(after);
say('   Saved entries: ' + count + ' before, ' + Object.keys(after).length + ' after\n   Stars on the page: ' + stars.now + ' before, ' + now.now + ' after');
if (changed.length || now.all < stars.all) stop('These entries are not the same as in the copy: ' + (changed.join(', ') || 'none, but there are fewer stars') + '.\nIf nobody used the page in the last minutes, tell Claude before you do anything else.');
say('\nDONE. GitHub can publish the page now. Your private link is the same as before:\n\n   ' + address + '/f/' + key + '\n');
