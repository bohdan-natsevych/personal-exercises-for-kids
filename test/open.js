// the real page with pretend-online.js in place of the database, for tests that need no server
const { JSDOM, VirtualConsole } = require('jsdom'), fs = require('fs'), path = require('path'), { webcrypto } = require('crypto');
const html = fs.readFileSync(path.join(__dirname, '../site/index.html'), 'utf8'), pretend = fs.readFileSync(path.join(__dirname, '../cloud/pretend-online.js'), 'utf8'), sleep = (t) => new Promise((r) => setTimeout(r, t));
const errors = [];
async function open(kept, o = {}) { // kept: what the browser has from before, by name
  const vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Could not load/.test(e.message)) errors.push(e.detail && e.detail.stack || e.message); }); vc.on('error', (...a) => errors.push(a.map(String).join(' ')));
  const dom = new JSDOM(html, { url: 'https://x.test' + (o.path || '/f/pretendpretendpretend'), runScripts: 'dangerously', virtualConsole: vc, pretendToBeVisual: true, beforeParse(w) {
    w.matchMedia = () => ({ matches: true, addEventListener() {} }); w.scrollTo = () => {}; w.IntersectionObserver = class { observe() {} unobserve() {} }; w.TextEncoder = TextEncoder; w.Uint8Array = Uint8Array; Object.defineProperty(w, 'crypto', { value: webcrypto });
    for (const k in kept || {}) w.localStorage.setItem(k, typeof kept[k] === 'string' ? kept[k] : JSON.stringify(kept[k]));
    let skip = 0; const real = Date.now; w.Date.now = () => real() + skip; w.pass = (ms) => { skip += ms; }; // the page waits a moment between two taps, the test does not
    w.GYM_CONFIG = { preview: true, keep: true }; if (!o.noOnline) w.eval(pretend);
  } });
  const w = dom.window, d = w.document, q = (s, r = d) => r.querySelector(s), qa = (s, r = d) => [...r.querySelectorAll(s)], vis = (e) => !e.closest('[hidden]'), text = (e) => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  const P = { w, d, q, qa, text, sleep, btn: (t, r = d) => qa('button', r).find((b) => vis(b) && (text(b) === t || b.getAttribute('aria-label') === t)), has: (t, r = d) => !!P.btn(t, r),
    tap: async (t, r = d) => { const b = typeof t === 'string' ? P.btn(t, r) : t; if (!b) throw new Error('no button ' + t + ' in: ' + text(r === d ? d.body : r).slice(0, 300)); if (b.disabled) throw new Error('the button is off: ' + t); w.pass(900); b.click(); await sleep(3); const odd = /undefined|NaN|\[object|Infinity|[\u2014\u2013]/.exec(d.body.querySelector('header').textContent + q('main').textContent); if (odd) errors.push('a broken text after ' + text(b) + ': ' + odd[0]); },
    write: async (i, v) => { const e = typeof i === 'string' ? qa('input,textarea').find((x) => x.getAttribute('aria-label') === i || x.id === i) : i; if (!e) throw new Error('no field ' + i); e.value = v; for (const t of ['input', 'change']) e.dispatchEvent(new w.Event(t, { bubbles: true })); await sleep(3); return e; },
    choose: async (name, v, r = d) => { const s = qa('select', r).find((x) => vis(x) && x.getAttribute('aria-label') === name); if (!s) throw new Error('no list ' + name); const o = [...s.options].find((x) => x.textContent === v || x.value === v); if (!o) throw new Error('no ' + v + ' in ' + name + ': ' + [...s.options].map((x) => x.textContent)); s.value = o.value; s.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(3); },
    send: async (i, v, t) => { const e = await P.write(i, v), f = e.form; f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(t || 20); },
    panel: (t) => qa('.panel').find((p) => text(q('h3', p)) === t), row: (t, r = d) => qa('.rows li', r).find((l) => vis(l) && text(l).includes(t)), card: (t) => qa('.move').find((c) => text(q('h4', c)).endsWith(t)), week: (n) => P.tap(q('#pick-' + n)), day: (n) => P.tap(qa('.days button')[n]), end: () => text(q('.end .big')), main: () => text(q('main')),
    score: () => vis(q('#score')) ? text(q('#score')) : 'hidden', wait: () => vis(q('#wait')) ? text(q('#wait')) : '', who: () => vis(q('#who')) ? text(q('#who')) : '', kept: () => JSON.parse(w.localStorage.getItem('gym-test-page')), store: () => Object.fromEntries(Array.from({ length: w.localStorage.length }, (_, i) => [w.localStorage.key(i), w.localStorage.getItem(w.localStorage.key(i))])),
    all: async (names) => { for (const c of qa('.move')) { if (names && !names.some((n) => text(q('h4', c)).endsWith(n))) continue; if (P.has('Passed', c) && !qa('.two [aria-pressed=true]', c).length) await P.tap('Passed', c); while (P.has('Done', c)) await P.tap('Done', c); } }, // ticks everything
    parent: async (pin = '2468') => { q('#parents').click(); await sleep(3); const i = q('#pin-box'); if (i) await P.send(i, pin, 40); } };
  await sleep(20); return P;
}
function checks(name) { let n = 0, bad = 0; return { eq: (what, a, b) => { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.log('FAIL ' + what + '\n   got  ' + JSON.stringify(a) + '\n   want ' + JSON.stringify(b)); } }, done: () => { for (const e of errors.slice(0, 5)) console.log('PAGE ERROR ' + e); console.log(name + ' checks', n, 'failed', bad, 'page errors', errors.length); process.exit(bad || errors.length ? 1 : 0); } }; }
module.exports = { open, checks, sleep, errors };
