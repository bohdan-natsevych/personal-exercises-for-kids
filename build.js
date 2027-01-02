// Joins src/ into site/, the folder that gets published: npm run build
const fs = require('fs'), path = require('path'), esbuild = require('esbuild');
const src = (f) => fs.readFileSync(path.join(__dirname, 'src', f), 'utf8'), site = path.join(__dirname, 'site');
fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(site);
let page = src('template.html');
for (const part of ['rig', 'moves', 'cards', 'first', 'plans', 'old', 'store', 'fireworks', 'app', 'browse', 'edit', 'parent']) {
  const place = '/*' + part.toUpperCase() + '*/';
  if (!page.includes(place)) throw new Error('template.html has no place for ' + part + '.js');
  page = page.replace(place, () => src(part + '.js'));
}
fs.writeFileSync(path.join(site, 'index.html'), page);
fs.copyFileSync(path.join(__dirname, 'src/icon.png'), path.join(site, 'icon.png'));
esbuild.buildSync({ entryPoints: [path.join(__dirname, 'src/online.js')], bundle: true, minify: true, format: 'iife', target: 'es2020', platform: 'browser', outfile: path.join(site, 'online.js'), legalComments: 'none' });
for (const f of fs.readdirSync(site)) console.log('site/' + f, fs.statSync(path.join(site, f)).size, 'bytes');
