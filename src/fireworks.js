/* Fireworks over the page when a whole day is sent, about 9 seconds. The last rocket bursts into "Well done!", made of sparks. The page shows through and works underneath.
   A device that asks for less motion gets only the words, still, for a moment. */
const fireworks = (() => {
  const WORDS = 'Well done!', FONT = 'px Fredoka, Nunito, system-ui, sans-serif', TURN = 2 * Math.PI, LAST = 4.6, STILL = 3; // LAST, STILL: seconds the words stay, with and without motion
  const SHOW = [[0, .24, .3, 'round', 1], [.3, .76, .26, 'star', 0], [.75, .5, .2, 'ring', 2], [1.1, .16, .34, 'round', 3], [1.35, .84, .36, 'round', 4], [1.8, .34, .22, 'star', 0], [2.05, .66, .2, 'willow', 5], [2.45, .14, .26, 'ring', 4], [2.65, .87, .28, 'round', 2], [3.5, .5, .42, 'words', 1]]; // when a rocket starts (seconds), where it bursts (part of the width and of the height), kind, colour
  const LIGHT = { all: ['#f5a300', '#ff4b33', '#0a8f96', '#1d9a4c', '#7a45d6', '#e5307f'], rocket: '#c65a00', tail: '#f08a00' }, DARK = { all: ['#ffca4f', '#ff8a75', '#4fe0e2', '#6aec97', '#bda3ff', '#ff86bd'], rocket: '#ffb27a', tail: '#ffcf70' };
  const any = (a, b) => a + Math.random() * (b - a);
  let box = null, c, W, H, size, colours, paper, rockets, sparks, words, plan, t, before, frame = 0, timer = 0, turn = 0; // size: 1 on a phone, more on a wide screen. paper: the page's own background, for the edge around the letters

  const fit = () => {
    W = box.clientWidth; H = box.clientHeight; const sharp = Math.min(2, devicePixelRatio || 1, Math.sqrt(5e6 / (W * H || 1)));
    box.width = W * sharp; box.height = H * sharp; c.setTransform(sharp, 0, 0, sharp, 0, 0); c.lineCap = 'round'; size = Math.max(1, Math.min(1.8, Math.min(W, H) / 430));
  };
  function spell() { // the letters as dots around the middle of the words, one colour for each letter
    const s = Math.min(W * .185, H * .26, 200), h = Math.ceil(s * 1.3), gap = Math.max(2.6, s / 24), g = el('canvas').getContext('2d', { willReadFrequently: true }), font = () => { g.font = '600 ' + s + FONT; g.textBaseline = 'middle'; }, dots = [];
    font(); const all = g.measureText(WORDS).width; let n = 0;
    [...WORDS].forEach((letter, k) => {
      if (letter === ' ') return;
      const own = g.measureText(letter).width, left = g.measureText(WORDS.slice(0, k + 1)).width - own - all / 2, w = Math.ceil(own) + 4, colour = colours.all[++n % 6];
      g.canvas.width = w; g.canvas.height = h; font(); g.fillText(letter, 2, h / 2); const px = g.getImageData(0, 0, w, h).data;
      for (let i = 0; i < w; i += gap) for (let j = 0; j < h; j += gap) if (px[(Math.floor(j) * w + Math.floor(i)) * 4 + 3] > 120) dots.push({ x: left + i - 2, y: j - h / 2, colour, way: any(.45, .8), leave: any(0, .55), blink: any(0, TURN), drift: any(-30, 30) });
    });
    return { dots, r: gap * .78 };
  }
  const spark = (x, y, angle, speed, colour, life, drag, fall, w) => sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, colour, life, age: 0, drag, fall, w: w * size });
  function burst(x, y, kind, k) {
    const R = Math.min(W, H) * .37, { all } = colours, one = all[k], two = all[(k + 3) % 6], many = (n, f) => { for (let i = 0; i < n; i++) f(i); };
    sparks.push({ x, y, vx: 0, vy: 0, colour: one, life: .25, age: 0, drag: 0, fall: 0, w: R * .16, flash: true });
    if (kind === 'words') { words = { ...spell(), y, age: 0 }; many(110, (i) => spark(x, y, any(0, TURN), any(.6, 1) * R * 3.1, all[i % 6], any(.8, 1.3), 2.6, .16, 3.6)); }
    else if (kind === 'star') {
      const tip = (i) => { const a = -Math.PI / 2 + i * Math.PI / 5, far = i % 2 ? .45 : 1; return [Math.cos(a) * far, Math.sin(a) * far]; };
      many(10, (i) => many(11, (j) => { const [a, b] = [tip(i), tip(i + 1)], f = j / 11, px = a[0] * (1 - f) + b[0] * f, py = a[1] * (1 - f) + b[1] * f; spark(x, y, Math.atan2(py, px), Math.hypot(px, py) * R * 2.6, one, 1.6, 2.6, .1, 4.6); }));
      many(40, (i) => spark(x, y, any(0, TURN), any(.1, 1.2) * R, i % 2 ? all[1] : all[5], 1.2, 2.2, .1, 3));
    } else if (kind === 'ring') { many(60, (i) => spark(x, y, i * TURN / 60, R * 2.6, one, 1.5, 2.5, .12, 4.2)); many(36, (i) => spark(x, y, i * TURN / 36, R * 1.45, two, 1.4, 2.5, .12, 4.2)); }
    else if (kind === 'willow') many(130, (i) => spark(x, y, any(0, TURN), any(.35, 1) * R * 2.3, i % 4 ? one : all[0], any(1.5, 2.2), 2, .4, 3.4));
    else many(150, (i) => spark(x, y, any(0, TURN), Math.sqrt(any(.04, 1)) * R * 2.7, i % 3 ? one : two, any(1, 1.7), 2.5, .16, 4));
  }
  function step(dt) {
    t += dt;
    while (plan.length && plan[0][0] <= t) { const [, px, py, kind, k] = plan.shift(), pull = H * 2.2, to = px * W, v = Math.sqrt(2 * pull * H * (1 - py)); rockets.push({ x: to - any(-.05, .05) * W, to, y: H, vy: -v, pull, top: v / pull, age: 0, kind, k }); }
    rockets = rockets.filter((r) => {
      const last = r.kind === 'words'; r.age += dt; r.vy += r.pull * dt; r.y += r.vy * dt; r.x += (r.to - r.x) * Math.min(1, dt * 3);
      for (let i = 0; i < (last ? 3 : 1); i++) if (Math.random() < dt * 100) sparks.push({ x: r.x + any(-1, 1), y: r.y + 8, vx: any(-10, 10) * (last ? 2 : 1), vy: any(20, 60), colour: last ? colours.all[i * 2] : colours.tail, life: .5, age: 0, drag: 1, fall: .1, w: (last ? 3.4 : 2.4) * size });
      if (r.age < r.top * .94) return true;
      burst(last ? W / 2 : r.x, r.y, r.kind, r.k); return false;
    });
    sparks = sparks.filter((s) => { const slow = Math.exp(-s.drag * dt); s.age += dt; s.vx *= slow; s.vy = s.vy * slow + H * s.fall * dt; s.x += s.vx * dt; s.y += s.vy * dt; return s.age < s.life; });
    if (words && (words.age += dt) > LAST) words = null;
  }
  function place(d) { // where a dot of the words is now: on its way from the burst, in its letter, or falling away
    const a = words.age, f = Math.min(1, a / d.way), near = 1 - (1 - f) ** 3, gone = a - 3 - d.leave, off = gone > 0;
    return { x: W / 2 + d.x * near + (off ? d.drift * gone : 0), y: words.y + d.y * near - Math.sin(f * Math.PI) * H * .05 + (off ? H * .28 * gone * gone : 0), see: off ? Math.max(0, 1 - gone / 1.05) : 1, r: words.r * (f < 1 ? 1 : 1 + .16 * Math.sin(a * 7 + d.blink)), colour: d.colour };
  }
  function paint() {
    const line = (x, y, x2, y2, colour, w, see) => { c.globalAlpha = see; c.strokeStyle = colour; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); }, dot = (x, y, r, colour, see) => { c.globalAlpha = see; c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, TURN); c.fill(); };
    c.clearRect(0, 0, W, H);
    for (const r of rockets) { const last = r.kind === 'words'; line(r.x, r.y, r.x, r.y + (last ? 18 : 13) * size, last ? colours.all[1] : colours.rocket, (last ? 6 : 4) * size, 1); }
    for (const s of sparks) { const left = 1 - s.age / s.life; if (s.flash) dot(s.x, s.y, s.w * (1.3 - left * .5), s.colour, left * .45); else line(s.x, s.y, s.x - s.vx * .11, s.y - s.vy * .11, s.colour, s.w * (.45 + .55 * left), Math.min(1, left * 1.8)); }
    if (words) { const dots = words.dots.map(place); for (const d of dots) dot(d.x, d.y, words.r + 3, paper, d.see); for (const d of dots) dot(d.x, d.y, d.r, d.colour, d.see); }
  }
  const run = (now) => { step(before === undefined ? 0 : Math.min(.05, (now - before) / 1000)); before = now; paint(); if (plan.length || rockets.length || sparks.length || words) frame = requestAnimationFrame(run); else stop(); };
  const resized = () => { const was = W; fit(); if (words && W !== was) Object.assign(words, spell()); paint(); };
  function stop() { turn++; cancelAnimationFrame(frame); clearTimeout(timer); removeEventListener('resize', resized); if (box) box.remove(); box = null; }
  async function start(sent) { // sent: how saving the day goes. A day that was refused is not done
    stop(); const own = turn; if (sent) sent.then((ok) => { if (!ok && own === turn) stop(); });
    await Promise.race([Promise.resolve(document.fonts && document.fonts.load('600 40' + FONT, WORDS)).catch(() => {}), new Promise((r) => setTimeout(r, 700))]); // the letters are measured, so their font has to be there
    if (own !== turn) return;
    box = el('canvas', 'fireworks'); box.setAttribute('aria-hidden', 'true'); document.body.append(box); c = box.getContext('2d'); fit(); if (!W || !H) return stop();
    paper = getComputedStyle(document.body).backgroundColor; colours = (paper.match(/[\d.]+/g) || [765]).slice(0, 3).reduce((a, b) => a + +b, 0) < 384 ? DARK : LIGHT;
    rockets = []; sparks = []; words = null; t = -.15; before = undefined; plan = SHOW.slice(); addEventListener('resize', resized);
    if (still.matches) { words = { ...spell(), y: H * .42, age: 1 }; paint(); timer = setTimeout(stop, STILL * 1000); } else frame = requestAnimationFrame(run);
  }
  return { start, stop };
})();
