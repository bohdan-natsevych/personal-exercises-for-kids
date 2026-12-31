// Stand-in for the answers of Firebase on the internet, and no waiting between tries
import { readFileSync } from 'node:fs';
import { settings } from '../../cloud/rules.mjs';
const cloud = () => JSON.parse(readFileSync(process.env.CLOUD, 'utf8')), real = globalThis.setTimeout;
globalThis.setTimeout = (f, ms, ...x) => real(f, ms >= 1000 ? 5 : ms, ...x);
globalThis.fetch = async (u) => {
  const c = cloud(), r = c.rules || {}, say = (status, body) => ({ status, ok: status === 200, json: async () => body });
  if (c.offline) throw new Error('no internet'); u = String(u);
  if (u.endsWith('/__/firebase/init.json')) return c.settings === false ? say(404) : say(200, { projectId: settings.project, apiKey: 'KEY123', appId: '1:2:web:3' });
  if (u.includes('/documents/rules/')) return say(r.mark && u.includes('/rules/' + r.mark + '?') ? 404 : 403);
  return say(r.key && u.includes('/family/' + r.key + '/') ? 200 : 403);
};
