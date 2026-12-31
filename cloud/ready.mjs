// Before publishing from GitHub: adds the page's public settings to site/ and checks that the save rules fit.
// A preview gets no settings, so it cannot show or change what is saved, not even with the private link.
import { appendFileSync, writeFileSync } from 'node:fs';
import { mark, pageSettings, rulesInUse, settings } from './rules.mjs';

const preview = !!process.env.PULL_REQUEST, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HOW = 'The owner runs node cloud/connect.mjs in Google Cloud Shell, from a fresh copy of this repository, then re-runs this job.';
let page; try { page = await pageSettings(); } catch (e) { console.log('::error title=Not published::' + e.message + '. ' + HOW); process.exit(1); }
writeFileSync('site/config.js', 'window.GYM_CONFIG = ' + (preview ? 'null; // a preview never opens the saved stars' : JSON.stringify(page) + ';') + '\n');

let rules = 'unknown';
for (let i = 0; i < 5 && rules === 'unknown'; i++) { if (i) await wait(3000); rules = await rulesInUse(page.apiKey); }
console.log('Save rules ' + mark + ' in use: ' + rules);
if (rules !== 'yes') {
  const text = rules === 'no' ? 'This version needs its own save rules, and the project still uses other ones. ' + HOW : 'The save rules could not be checked. Re-run this job.';
  console.log('::' + (preview ? 'warning title=Not ready for main' : 'error title=Not published') + '::' + text);
  if (!preview) process.exit(1); // published like this, taps on the page could be refused
}
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT,
  'provider=projects/' + settings.projectNumber + '/locations/global/workloadIdentityPools/' + settings.pool + '/providers/' + settings.provider
  + '\naccount=' + settings.account + '@' + settings.project + '.iam.gserviceaccount.com\n');
