// Before publishing from GitHub: adds the page's public settings to site/ and checks that the save rules fit.
// A preview gets pretend-online.js in place of the database, so it cannot show or change what is saved, not even with the private link.
import { appendFileSync, copyFileSync, writeFileSync } from 'node:fs';
import { mark, pageSettings, rulesInUse, settings } from './rules.mjs';

const preview = !!process.env.PREVIEW, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HOW = 'The owner runs node cloud/connect.mjs in Google Cloud Shell, from a fresh copy of this repository, then re-runs this job.';
let page; try { page = await pageSettings(); } catch (e) { console.log('::error title=Not published::' + e.message + '. ' + HOW); process.exit(1); }
writeFileSync('site/config.js', 'window.GYM_CONFIG = ' + (preview ? '{ preview: true };' : JSON.stringify(page) + ';') + '\n');
if (preview) {
  copyFileSync(new URL('pretend-online.js', import.meta.url), 'site/online.js');
  writeFileSync('site/phone.html', '<!DOCTYPE html><title>The preview as wide as a phone, light and dark</title>' + ['light', 'dark'].map((c) => '<iframe title="Phone, ' + c + '" src="/f/pretendpretendpretend" width="390" height="900" style="color-scheme:' + c + '"></iframe>').join('') + '\n'); // for browsers that cannot be made this narrow or dark
}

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
