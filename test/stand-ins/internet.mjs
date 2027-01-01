// Stand-in for Google on the internet, from the same file $CLOUD, and no waiting between tries
import { readFileSync, writeFileSync } from 'node:fs';
import { settings } from '../../cloud/rules.mjs';
const real = globalThis.setTimeout, load = () => JSON.parse(readFileSync(process.env.CLOUD, 'utf8')), keep = (c) => writeFileSync(process.env.CLOUD, JSON.stringify(c));
globalThis.setTimeout = (f, ms, ...x) => real(f, ms >= 1000 ? 5 : ms, ...x);
const named = (rules, re) => [...rules.matchAll(re)].map((m) => m[1]); // the places and the marks that the rules open
globalThis.fetch = async (u, o = {}) => {
  const c = load(), say = (status, body = {}) => ({ status, ok: status === 200, json: async () => body }), url = new URL(String(u)), path = url.pathname, how = o.method || 'GET';
  if (c.offline) throw new Error('no internet');
  if (path === '/__/firebase/init.json') return c.settings === false ? say(404) : say(200, { projectId: settings.project, apiKey: 'KEY123', appId: '1:2:web:3' });
  if (url.host.endsWith('.web.app')) { // a published site shows the files of the folder it was published from
    const file = { '/': 'index.html', '/f/check': 'index.html' }[path] || path.slice(1); return (c.shown || []).includes(url.host.slice(0, -8)) ? { status: 200, ok: true, arrayBuffer: async () => readFileSync('site/' + file) } : say(404);
  }
  if (url.host === 'firebaserules.googleapis.com') {
    if (o.headers.authorization !== 'Bearer owner-pass') return say(401, { error: { message: 'who are you' } });
    c.log.push(how + ' ' + path); keep(c);
    if (c.noRules) return say(403, { error: { message: 'The caller does not have permission' } });
    if (path.endsWith('/releases/cloud.firestore') && how === 'GET') return say(200, { rulesetName: c.release });
    if (path.endsWith('/releases/cloud.firestore') && how === 'PATCH') { c.release = JSON.parse(o.body).release.rulesetName; if (c.eats && c.release !== 'projects/p/rulesets/old') delete c.docs[c.eats]; keep(c); return say(200, {}); }
    if (path.endsWith('/rulesets') && how === 'POST') { if (c.refuse) return say(400, { error: { message: 'Line 3: Unexpected' } }); const n = 'projects/p/rulesets/new' + Object.keys(c.rulesets).length; c.rulesets[n] = JSON.parse(o.body).source.files[0].content; keep(c); return say(200, { name: n }); }
    const set = c.rulesets['projects/p/rulesets/' + path.split('/').pop()]; return set ? say(200, { source: { files: [{ content: set }] } }) : say(404);
  }
  if (how !== 'GET') { c.log.push('WRITE ' + how + ' ' + path); keep(c); return say(200); } // nothing may ever get here
  const rules = c.rulesets?.[c.release] || '', works = !(c.broken && c.release !== 'projects/p/rulesets/old'), place = path.split('/documents/')[1];
  if (place.startsWith('rules/')) return say(named(rules, /match \/rules\/(\w+) /g).includes(place.slice(6)) ? 404 : 403);
  if (!works || !named(rules, /match \/((?:family|trial)\/\w+\/\w+)\//g).includes(place)) return say(403);
  const docs = place.startsWith('trial/') ? {} : c[{ saved: 'docs' }[place.split('/')[2]] || place.split('/')[2]] || {}, names = Object.keys(docs).sort(), from = +(url.searchParams.get('pageToken') || 0), size = Math.min(+url.searchParams.get('pageSize'), 7);
  return say(200, { documents: names.slice(from, from + size).map((n) => ({ name: 'x/saved/' + n, fields: docs[n] })), ...(from + size < names.length && { nextPageToken: String(from + size) }) });
};
