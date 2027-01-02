// Before publishing from GitHub: adds the page's public settings to site/ and checks that the save rules fit.
// A preview gets pretend-online.js in place of the database, so it cannot show or change what is saved, not even with the private link.
// The test page of the branch plan-editor is a preview too. It says on top what it is. Without a link of its own it keeps the taps in the browser. With the link the owner has, it keeps them online, in a place apart from what is saved for the real page.
import { appendFileSync, copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { mark, pageSettings, rulesInUse, settings } from './rules.mjs';

const preview = !!process.env.PREVIEW, editor = process.env.PREVIEW === 'editor', wait = (ms) => new Promise((r) => setTimeout(r, ms));
const HOW = 'The owner runs node cloud/connect.mjs in Google Cloud Shell, from a fresh copy of this repository, then re-runs this job.';
let page; try { page = await pageSettings(); } catch (e) { console.log('::error title=Not published::' + e.message + '. ' + HOW); process.exit(1); }
writeFileSync('site/config.js', 'window.GYM_CONFIG = ' + (editor ? JSON.stringify({ preview: true, keep: true, ...page }) + ';' : preview ? '{ preview: true };' : JSON.stringify(page) + ';') + '\n');
if (preview) {
  const pretend = new URL('pretend-online.js', import.meta.url);
  if (editor) writeFileSync('site/online.js', readFileSync('site/online.js', 'utf8') + ';window.trialOnline = window.connectOnline;\n' + readFileSync(pretend, 'utf8')); else copyFileSync(pretend, 'site/online.js');
  writeFileSync('site/phone.html', "<!DOCTYPE html><title>The preview as wide as a phone, light and dark</title><body><script>for (const c of ['light', 'dark']) { const f = document.createElement('iframe'); f.title = 'Phone, ' + c; f.src = '/f/' + (/^#[a-z]+$/.test(location.hash) ? location.hash.slice(1) : 'pretendpretendpretend'); f.width = 390; f.height = 900; f.style.colorScheme = c; document.body.append(f); }</script>\n"); // for browsers that cannot be made this narrow or dark. phone.html#examplestarsexamplestars shows the example
}

if (editor) {
  let page = readFileSync('site/index.html', 'utf8');
  for (const [from, to] of [['<title>', '<title>Test page: '], ['<body>', '<body>\n<p style="margin:0;padding:10px 16px;background:#ffc22e;color:#3a2a00;font-weight:700;text-align:center">Test page. Nothing here changes the real stars.</p>']]) {
    if (page.split(from).length !== 2) throw new Error('No single place for ' + from);
    page = page.replace(from, () => to);
  }
  writeFileSync('site/index.html', page);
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
