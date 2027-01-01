// A test copy of the published folder with a made-up private link, for Firebase's test server. It uses the real firebase.json and the real save rules.
const fs = require('fs'), path = require('path');
(async () => {
  const { rulesFor } = await import('../cloud/rules.mjs'), { KEY, TRIAL } = require('./dev.js'), here = path.join(__dirname, 'run'), top = path.join(__dirname, '..');
  fs.rmSync(here, { recursive: true, force: true });
  fs.cpSync(path.join(top, 'site'), path.join(here, 'site'), { recursive: true });
  fs.writeFileSync(path.join(here, 'firestore.rules'), rulesFor(KEY, TRIAL));
  fs.writeFileSync(path.join(here, 'site/config.js'), 'window.GYM_CONFIG = {};\n'); // dev.js gives each stand-in phone its own settings
  const { hosting } = JSON.parse(fs.readFileSync(path.join(top, 'firebase.json'), 'utf8')); delete hosting.site;
  fs.writeFileSync(path.join(here, 'firebase.json'), JSON.stringify({ hosting, firestore: { rules: 'firestore.rules' },
    emulators: { firestore: { port: 8080, host: '127.0.0.1' }, hosting: { port: 5000, host: '127.0.0.1' }, ui: { enabled: false }, hub: { port: 4400 }, logging: { port: 4500 } } }, null, 1));
})();
