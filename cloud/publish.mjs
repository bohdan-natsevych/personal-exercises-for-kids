// Publishes site/ from GitHub: the live page from main, the test page of the branch plan-editor, or a preview page for a pull request or a branch that starts with try/. Then checks that the address shows it.
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { address, settings } from './rules.mjs';

const preview = process.env.PREVIEW, editor = preview === 'editor', wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (preview ? !/^(pr-\d+|try|editor)$/.test(preview) : process.env.GITHUB_REF !== 'refs/heads/main') throw new Error('Only main goes live, and a preview is called editor, try or pr- and a number');
function firebase(...what) {
  const r = spawnSync('npx', ['--no-install', 'firebase', ...what, '--project', settings.project, '--non-interactive', '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 26 });
  let out; try { out = JSON.parse(r.stdout.slice(r.stdout.indexOf('{'))); } catch { out = { error: r.stdout.trim() || 'nothing. The tool stopped with code ' + r.status }; }
  if (out.status !== 'success') { console.log('::error title=Not published::Firebase says: ' + String(out.error).replace(/\s+/g, ' ')); process.exit(1); }
  return out.result;
}

let url = address;
if (editor) { // a second site in the same project, so its address stays. The live page is another site and is not touched
  const site = settings.editorSite; url = 'https://' + site + '.web.app';
  if (site === settings.site) throw new Error('The test page needs a site of its own');
  if (!firebase('hosting:sites:list').sites.some((s) => s.name.split('/').pop() === site)) firebase('hosting:sites:create', site);
  const { hosting } = JSON.parse(readFileSync('firebase.json', 'utf8'));
  writeFileSync('firebase.editor.json', JSON.stringify({ hosting: { ...hosting, site, redirects: [{ source: '/', destination: '/f/pretendpretendpretend', type: 302 }] } }, null, 1));
  firebase('deploy', '--only', 'hosting', '--config', 'firebase.editor.json');
} else if (preview) url = firebase('hosting:channel:deploy', preview, '--expires', '7d', '--no-authorized-domains')[settings.site].url;
else firebase('deploy', '--only', 'hosting');

const same = async (path, file) => { try { const a = await fetch(url + path); return a.ok && Buffer.from(await a.arrayBuffer()).equals(readFileSync('site/' + file)); } catch { return false; } };
const pages = [['/', 'index.html'], ['/f/check', 'index.html'], ['/online.js', 'online.js'], ['/config.js', 'config.js']];
let left = pages;
for (let i = 0; i < 20 && left.length; i++) { if (i) await wait(3000); const now = []; for (const p of left) if (!await same(...p)) now.push(p); left = now; }
if (left.length) { console.log('::error title=Check the page::Published, but these addresses do not show the new version: ' + left.map((p) => p[0]).join(', ')); process.exit(1); }
console.log((editor ? 'Test page: ' : preview ? 'Preview: ' : 'Live: ') + url);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'url=' + url + '\n');
