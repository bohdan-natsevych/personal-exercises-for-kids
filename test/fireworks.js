// The fireworks on a made-up screen with a made-up clock: how long they take, that the words come last and fit, and that nothing is left behind.
const fs = require('fs'), path = require('path'), vm = require('vm'), code = fs.readFileSync(path.join(__dirname, '../src/fireworks.js'), 'utf8');
let n = 0, bad = 0; const check = (what, ok, more = '') => { n++; if (!ok) { bad++; console.log('FAIL ' + what + ' ' + more); } };
function screen(W, H, { calm = false, paper = 'rgb(255, 255, 255)', font = Promise.resolve() } = {}) {
  const S = { now: 0, boxes: [], frames: [], timers: [], listens: new Set(), put: 0, drawn: [], odd: 0, asked: [] }; let id = 0;
  const pen = (box) => { let arc = null; const c = { canvas: box, measureText: (x) => ({ width: x.length * .47 * parseFloat(/[\d.]+px/.exec(c.font)) }), getImageData: (x, y, w, h) => ({ data: new Uint8Array(w * h * 4).fill(255) }) };
    for (const f of ['setTransform', 'clearRect', 'beginPath', 'moveTo', 'lineTo', 'fillText']) c[f] = (...a) => { if (a.some((v) => typeof v === 'number' && !isFinite(v))) S.odd++; if (f === 'clearRect') S.drawn = []; };
    c.arc = (x, y, r) => { if (![x, y, r].every(isFinite) || r < 0) S.odd++; arc = [x, y, r]; }; c.fill = () => S.drawn.push({ x: arc[0], y: arc[1], colour: c.fillStyle, see: c.globalAlpha }); c.stroke = () => S.drawn.push({ line: true, colour: c.strokeStyle }); return c; };
  const el = (tag, cls) => { const box = { cls, clientWidth: W, clientHeight: H, setAttribute() {}, remove() { S.boxes = S.boxes.filter((b) => b !== box); } }, c = pen(box); box.getContext = () => c; return box; };
  const world = { el, still: { matches: calm }, devicePixelRatio: 2, Math, Promise, document: { body: { append: (b) => { S.boxes.push(b); S.put++; } }, fonts: { load: (...a) => { S.asked.push(a); return font; } } }, getComputedStyle: () => ({ backgroundColor: paper }),
    requestAnimationFrame: (f) => { S.frames.push([++id, f]); return id; }, cancelAnimationFrame: (i) => { S.frames = S.frames.filter((x) => x[0] !== i); }, setTimeout: (f, ms) => { S.timers.push([++id, f, S.now + ms]); return id; }, clearTimeout: (i) => { S.timers = S.timers.filter((x) => x[0] !== i); },
    addEventListener: (k, f) => S.listens.add(f), removeEventListener: (k, f) => S.listens.delete(f) };
  S.show = vm.runInNewContext(code + ';fireworks', world); S.letters = (all) => S.drawn.filter((d) => !d.line && all.includes(d.colour) && d.see > .9);
  S.pass = (ms, each = () => {}) => { const end = S.now + ms; while (S.now < end) { S.now += 1000 / 60; for (const x of S.timers.filter((x) => x[2] <= S.now)) { S.timers = S.timers.filter((y) => y !== x); x[1](); } const list = S.frames; S.frames = []; for (const [, f] of list) f(S.now); each(S.now); } };
  S.turnTo = (w, h) => { W = w; H = h; for (const b of S.boxes) { b.clientWidth = w; b.clientHeight = h; } for (const f of [...S.listens]) f(); };
  return S;
}
const soon = () => new Promise((r) => setTimeout(r)), LIGHT = ['#f5a300', '#ff4b33', '#0a8f96', '#1d9a4c', '#7a45d6', '#e5307f'], DARK = ['#ffca4f', '#ff8a75', '#4fe0e2', '#6aec97', '#bda3ff', '#ff86bd'], clean = (S) => !S.boxes.length && !S.frames.length && !S.listens.size;
(async () => {
  for (const [name, W, H, paper, all] of [['phone', 390, 844, 'rgb(255, 255, 255)', LIGHT], ['phone on its side', 844, 390, 'rgb(255, 255, 255)', LIGHT], ['wide', 1440, 900, 'rgb(255, 255, 255)', LIGHT], ['phone, dark', 390, 844, 'rgb(11, 33, 38)', DARK]]) {
    const S = screen(W, H, { paper }); S.show.start(Promise.resolve(true)); await soon(); check(name + ': one sheet over the page', S.boxes.length === 1 && S.boxes[0].cls === 'fireworks'); check(name + ': asks for the font of the words', /^600 .*Fredoka/.test(S.asked[0][0]) && S.asked[0][1] === 'Well done!');
    let first = 0, end = 0, out = 0, seen = new Set(), edge = false; S.pass(12000, (now) => { const paperDots = S.drawn.some((d) => d.colour === paper); if (paperDots && !first) first = now; if (!S.boxes.length && !end) end = now; if (first && now > first + 1000 && now < first + 2900) { edge = edge || paperDots; for (const d of S.letters(all)) { seen.add(d.colour); if (d.x < 4 || d.x > W - 4 || d.y < 0 || d.y > H) out++; } } });
    check(name + ': about 9 seconds', end > 8000 && end < 10000, end); check(name + ': the words come last', first > 4000 && first < 5000, first); check(name + ': every letter in its colour, with an edge', seen.size === 6 && edge, [...seen].join()); check(name + ': the words fit', !out, out); check(name + ': nothing is left behind', clean(S) && S.put === 1); check(name + ': no broken number', !S.odd, S.odd);
  }
  { const S = screen(390, 844, { calm: true }); S.show.start(); await soon(); check('less motion: only the words, at once', S.letters(LIGHT).length > 200 && !S.drawn.some((d) => d.line) && !S.frames.length); S.pass(2900); check('they stay', S.boxes.length === 1); S.pass(300); check('and go', clean(S)); }
  { const S = screen(390, 844); S.show.start(Promise.resolve(true)); await soon(); S.pass(3000); S.show.stop(); check('stopped in the middle', clean(S)); S.show.start(); S.show.start(); await soon(); check('two taps: one show', S.boxes.length === 1 && S.frames.length === 1); S.pass(12000); check('and it ends', clean(S)); }
  { const S = screen(390, 844); S.show.start(); S.show.stop(); await soon(); check('stopped before the font was there: nothing comes', !S.put); }
  { let no; const S = screen(390, 844); S.show.start(new Promise((r) => { no = r; })); await soon(); S.pass(500); no(false); await soon(); check('a day that was not saved: it stops', clean(S)); }
  { let no; const S = screen(390, 844); S.show.start(new Promise((r) => { no = r; })); await soon(); S.show.start(Promise.resolve(true)); await soon(); no(false); await soon(); check('an old answer does not stop a new show', S.boxes.length === 1); }
  { const S = screen(390, 844, { font: new Promise(() => {}) }); S.show.start(); await soon(); check('waits for the font', !S.put); S.pass(800); await soon(); check('but not for ever', S.boxes.length === 1); }
  { const S = screen(390, 844, { font: Promise.reject(new Error('no internet')) }); S.show.start(); await soon(); check('no font: it plays all the same', S.boxes.length === 1); }
  { const S = screen(844, 390); S.show.start(); await soon(); S.pass(6000); S.turnTo(390, 844); S.pass(100); check('the phone is turned: the words fit again', S.letters(LIGHT).length > 200 && S.letters(LIGHT).every((d) => d.x > 4 && d.x < 386)); S.pass(9000); check('and it ends then too', clean(S)); }
  console.log('fireworks checks', n, 'failed', bad); process.exit(bad ? 1 : 0);
})();
