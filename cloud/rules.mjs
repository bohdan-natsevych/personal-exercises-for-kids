// The save rules live in save-rules.txt. The long words of the private link and of the test page's link are added only on the owner's side, never here.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const settings = JSON.parse(readFileSync(new URL('settings.json', import.meta.url), 'utf8'));
const text = readFileSync(new URL('save-rules.txt', import.meta.url), 'utf8');
export const mark = createHash('sha256').update(text).digest('hex').slice(0, 20); // changes with every change of the rules

export function rulesFor(key, trial) {
  if (![key, trial].every((w) => /^[a-z0-9]{20,40}$/.test(w)) || key === trial) throw new Error('No private words, so no rules');
  return text.replaceAll('__KEY__', key).replaceAll('__TRIAL__', trial).replace('__MARK__', mark);
}
export const address = 'https://' + settings.site + '.web.app', testAddress = 'https://' + settings.editorSite + '.web.app';

const docs = 'https://firestore.googleapis.com/v1/projects/' + settings.project + '/databases/(default)/documents/';
// The page's public settings. Firebase serves them on every site, also on previews.
export async function pageSettings() {
  const r = await fetch(address + '/__/firebase/init.json');
  if (!r.ok) throw new Error('Firebase did not give the page settings (' + r.status + ')');
  const { projectId, apiKey, appId } = await r.json();
  if (projectId !== settings.project || !apiKey || !appId) throw new Error('Firebase gave page settings that do not fit this project');
  return { projectId, apiKey, appId };
}
const status = async (path, apiKey) => { try { return (await fetch(docs + path + (path.includes('?') ? '&' : '?') + 'key=' + apiKey)).status; } catch { return 0; } };
// 404: open but empty, so these rules are in use. 403: closed, so older rules are in use. Anything else: no answer.
export const rulesInUse = async (apiKey) => ({ 404: 'yes', 403: 'no' })[await status('rules/' + mark, apiKey)] || 'unknown';
export const opens = async (path, apiKey) => ({ 200: 'yes', 403: 'no' })[await status(path + '?pageSize=1', apiKey)] || 'unknown';
// Everything saved in one part of the private link, by name, exactly as the database gives it. Only reads.
export async function saved(key, apiKey, part = 'saved') {
  const all = {}; let next = '';
  do {
    const r = await fetch(docs + 'family/' + key + '/' + part + '?pageSize=300&key=' + apiKey + (next && '&pageToken=' + encodeURIComponent(next)));
    if (!r.ok) throw new Error('The saved entries could not be read (' + r.status + ')');
    const page = await r.json(); for (const d of page.documents || []) all[d.name.split('/').pop()] = d.fields || {};
    next = page.nextPageToken || '';
  } while (next);
  return all;
}
