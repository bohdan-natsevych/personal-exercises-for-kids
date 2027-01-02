/* A small jointed figure: x = forward, y = up, z = the figure's right side. */
const RAD = Math.PI / 180;
const LEN = { th: 42, sh: 40, ft: 15, pel: 22, ch: 24, head: 20.5, ua: 23, fa: 23, hw: 6.5, sw: 11 };
const HEAD_R = 12.5, BALL_R = 11;
const v3 = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
};
function basis(p) {
  if (p.phi !== undefined) { // lying or propped on the left side, front to the viewer
    const c = Math.cos(p.phi * RAD), s = Math.sin(p.phi * RAD);
    return { F: [0, 0, 1], U: [c, s, 0], R: [-s, c, 0] };
  }
  const y = (p.yaw || 0) * RAD, c = Math.cos(y), s = Math.sin(y);
  return { F: [c, 0, -s], U: [0, 1, 0], R: [s, 0, c] };
}
const turnBy = (B, u, deg) => { // the same directions, turned round u
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), one = (a) => v3.add(v3.add(v3.mul(a, c), v3.mul([u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]], s)), v3.mul(u, v3.dot(u, a) * (1 - c)));
  return { F: one(B.F), U: one(B.U), R: one(B.R) };
};
const toWorld = (B, l) => v3.add(v3.add(v3.mul(B.F, l[0]), v3.mul(B.U, l[1])), v3.mul(B.R, l[2]));
function dir(B, a, ab, side) {
  const ca = Math.cos(a * RAD), sa = Math.sin(a * RAD), cb = Math.cos(ab * RAD), sb = Math.sin(ab * RAD);
  return toWorld(B, [ca * cb, sa * cb, side * sb]);
}
function bend(a, target, l1, l2, pole) {
  let d = v3.sub(target, a), D = v3.len(d);
  D = Math.min(Math.max(D, 1), l1 + l2 - 0.01);
  const e = v3.norm(d), x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const q = v3.norm(v3.sub(pole, v3.mul(e, v3.dot(pole, e))));
  return { mid: v3.add(v3.add(a, v3.mul(e, x)), v3.mul(q, h)), end: v3.add(a, v3.mul(e, D)) };
}
// A pose with everything it leaves out: the head in line with the trunk, feet flat, limbs straight ahead. Two poses are mixed only like this, or a part that one of them leaves out would stand still and then jump.
const LEG = { ab: 0, f: -13.5, fa: 0, fp: 0, pole: [1, 0, 0] }, ARM = { ab: 0, pole: [-1, -1, 0] };
function whole(p) {
  const q = Object.assign({ hd: p.tc }, p);
  for (const S of ['L', 'R']) for (const [k, base] of [['l' + S, LEG], ['a' + S, ARM]]) q[k] = Object.assign({}, base, { ab2: p[k].ab || 0 }, p[k]);
  return q;
}
function solve(pose) {
  const p = whole(pose);
  const B = basis(p), J = {}, C = p.hip || [0, 88, 0];
  const place = (shift) => {
    const hip = v3.add(C, shift);
    J.hip = hip;
    // tw: the chest turns to one side. sl: the trunk leans to the right, or to the left with a minus
    const LB = p.sl ? turnBy(B, dir(B, p.tp - 90, 0, 1), p.sl * .45) : B, CL = p.sl ? turnBy(B, dir(B, p.tc - 90, 0, 1), p.sl) : B, CB = p.tw ? turnBy(CL, dir(CL, p.tc, 0, 1), p.tw) : CL;
    J.waist = v3.add(hip, v3.mul(dir(LB, p.tp, 0, 1), LEN.pel));
    J.neck = v3.add(J.waist, v3.mul(dir(CL, p.tc, 0, 1), LEN.ch));
    J.head = v3.add(J.neck, v3.mul(dir(CL, p.hd, 0, 1), LEN.head));
    const HB = J.HB = p.hy ? basis({ yaw: (p.yaw || 0) + p.hy }) : CB; // hy: the head turns by itself, like when the eyes stay on one spot
    J.up = dir(HB, p.hd, 0, 1); J.face = dir(HB, p.hd - 90, 0, 1);
    J.pn = dir(B, p.tp - 90, 0, 1); J.cn = dir(CB, p.tc - 90, 0, 1); J.B = B;
    for (const S of ['L', 'R']) {
      const s = S === 'R' ? 1 : -1, leg = p['l' + S], arm = p['a' + S];
      const h = J['hip' + S] = v3.add(hip, v3.mul(B.R, s * LEN.hw));
      const sh = J['sh' + S] = v3.add(J.neck, v3.mul(CB.R, s * LEN.sw));
      const ends = (t) => t.rel ? v3.add(hip, toWorld(B, t.rel)) : t.at;
      if (leg.rel || leg.at) {
        const r = bend(h, ends(leg), LEN.th, LEN.sh, toWorld(B, leg.pole));
        J['knee' + S] = r.mid; J['ank' + S] = r.end;
      } else {
        J['knee' + S] = v3.add(h, v3.mul(dir(B, leg.t, leg.ab, s), LEN.th));
        J['ank' + S] = v3.add(J['knee' + S], v3.mul(dir(B, leg.s, leg.ab2, s), LEN.sh));
      }
      const flat = dir(B, leg.f, leg.fa, s);
      const point = v3.norm(v3.sub(J['ank' + S], J['knee' + S])), k = leg.fp;
      J['toe' + S] = v3.add(J['ank' + S], v3.mul(v3.norm(v3.add(v3.mul(flat, 1 - k), v3.mul(point, k))), LEN.ft));
      if (arm.rel || arm.at) {
        const r = bend(sh, ends(arm), LEN.ua, LEN.fa, toWorld(CB, arm.pole));
        J['elb' + S] = r.mid; J['hand' + S] = r.end;
      } else {
        J['elb' + S] = v3.add(sh, v3.mul(dir(CB, arm.u, arm.ab, s), LEN.ua));
        J['hand' + S] = v3.add(J['elb' + S], v3.mul(dir(CB, arm.l, arm.ab2, s), LEN.fa));
      }
    }
  };
  place([0, 0, 0]);
  if (p.pin) place(v3.sub(p.pin.at, J[p.pin.j]));
  if (p.ball) J.ball = p.ball;
  if (p.ballOn) J.ball = v3.add(J['hand' + p.ballOn], [0, BALL_R + 2.5, 0]);
  if (p.roll !== undefined) { // the ball rolls along the arms and over the chest: 0 is the right hand, 1 the left one
    const line = ['handR', 'elbR', 'shR', 'neck', 'shL', 'elbL', 'handL'].map((j) => v3.add(J[j], j === 'neck' ? v3.add(v3.mul(J.cn, BALL_R + 9), [0, -4, 0]) : v3.add(v3.mul(J.cn, j.startsWith('sh') ? 9 : 2), [0, BALL_R + 4, 0]))), lens = line.slice(1).map((q, i) => v3.len(v3.sub(q, line[i]))); let at = p.roll * lens.reduce((a, b) => a + b, 0), i = 0;
    while (i < lens.length - 1 && at > lens[i]) at -= lens[i++]; J.ball = v3.add(line[i], v3.mul(v3.sub(line[i + 1], line[i]), at / lens[i]));
  }
  return J;
}
function mix(a, b, e) {
  if (typeof a === 'number') return a + ((b === undefined ? a : b) - a) * e;
  if (Array.isArray(a)) return a.map((x, i) => mix(x, b[i], e));
  if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = b && k in b ? mix(a[k], b[k], e) : a[k]; return o; }
  return a;
}
function between(a, b, e) { // a pose on the way from a to b
  const p = mix(whole(a), whole(b), e), z = Object.keys(Object.assign({}, a.zfix, b.zfix));
  if (z.length) p.zfix = Object.fromEntries(z.map((k) => { const u = (a.zfix || {})[k] || 0; return [k, u + (((b.zfix || {})[k] || 0) - u) * e]; })); // what is drawn in front
  return p;
}
const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const total = (m) => m.keys.reduce((s, k) => s + k.hold + k.move, 0);
function poseAt(m, time) { // part: 0 while she stays at the first key, 1 on the way to the next one, and so on
  const T = total(m); let t = ((time % T) + T) % T;
  for (let i = 0; i < m.keys.length; i++) {
    const k = m.keys[i], n = m.keys[(i + 1) % m.keys.length];
    if (t < k.hold) return { p: k.p, i, part: 2 * i };
    t -= k.hold;
    if (t < k.move) {
      const x = t / k.move, e = k.lin ? x : ease(x);
      const p = between(k.p, k.to || n.p, e);
      for (const path in k.arc || {}) {
        const q = path.split('.'); let o = p; while (q.length > 1) o = o[q.shift()];
        o[q[0]] = v3.add(o[q[0]], v3.mul(k.arc[path], 4 * x * (1 - x)));
      }
      return { p, i, part: 2 * i + 1 };
    }
    t -= k.move;
  }
  return { p: m.keys[0].p, i: 0, part: 0 };
}
function camera(m, p) {
  const a = (p.cam === undefined ? (m.view || 14) : p.cam) * RAD, b = (m.tilt === undefined ? 9 : m.tilt) * RAD;
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), dx = m.dx || 0;
  return {
    pt: (q) => { const u = q[0] * ca - q[2] * sa, lie = q[0] * sa * sa * sa + q[2] * ca, v = q[0] * sa + q[2] * ca; return [u + dx, -q[1] * cb + lie * sb, v + q[1] * 0.02]; },
    toward: (d) => (d[0] * sa + d[2] * ca) * cb + d[1] * sb,
  };
}
const n1 = (x) => Math.round(x * 10) / 10;
const pathOf = (pts) => 'M' + pts.map((q) => n1(q[0]) + ' ' + n1(q[1])).join('L');
function box(P, [x, y, z], [l, h, w], halo) { // a yoga block: the middle of its underside, and its length, height and width
  const c = (a, b, d) => P([x + a * l / 2, y + (b ? h : 0), z + d * w / 2]), face = (q, f) => `<path d="${pathOf(q)}Z" fill="var(--${f})" stroke="var(--${f})" stroke-width="2" stroke-linejoin="round"/>`;
  const right = c(1, 0, 1)[0] - c(1, 0, -1)[0] < 0 ? 1 : -1, side = [c(right, 0, 1), c(right, 0, -1), c(right, 1, -1), c(right, 1, 1)], front = [c(-1, 0, 1), c(1, 0, 1), c(1, 1, 1), c(-1, 1, 1)], top = [c(-1, 1, 1), c(1, 1, 1), c(1, 1, -1), c(-1, 1, -1)];
  return (halo ? `<path d="${pathOf(front)}Z" fill="${halo}" stroke="${halo}" stroke-width="6" stroke-linejoin="round"/>` : '') + face(side, 'block-side') + face(front, 'block-side') + face(top, 'block');
}
function figure(m, p, ghost) {
  const J = solve(p), cam = camera(m, p), P = (j) => cam.pt(typeof j === 'string' ? J[j] : j);
  const items = [], halo = 'var(--stage)', on = new Set(ghost ? [] : (p.on || m.on || []));
  const stroke = (pts, w, c, x) => `<path d="${pathOf(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x || ''}/>`;
  const limb = (S, kind) => {
    const far = m.far === S, c = far ? 'var(--fig-far)' : 'var(--fig)';
    const names = kind === 'leg' ? ['hip', 'knee', 'ank', 'toe'] : ['sh', 'elb', 'hand'];
    const q = names.map((n) => P(n + S)), w = kind === 'leg' ? [13, 10.5, 7] : [9, 8];
    let s = '';
    for (let i = 0; i < w.length; i++) s += stroke([q[i], q[i + 1]], w[i] + 4, halo);
    for (let i = 0; i < w.length; i++) s += stroke([q[i], q[i + 1]], w[i], c);
    if (kind === 'arm') s += `<circle cx="${n1(q[2][0])}" cy="${n1(q[2][1])}" r="4.6" fill="${c}"/>`;
    const lit = (a, b, w2) => { const A = P(a + S), Z = P(b + S), f = (k) => [A[0] + (Z[0] - A[0]) * k, A[1] + (Z[1] - A[1]) * k]; s += stroke([f(0.2), f(0.82)], w2, 'var(--work)'); };
    if (kind === 'leg') { if (on.has('thigh' + S)) lit('hip', 'knee', 5.5); if (on.has('calf' + S)) lit('knee', 'ank', 4.5); if (on.has('foot' + S)) lit('ank', 'toe', 3); }
    else if (on.has('arm' + S)) { lit('sh', 'elb', 4); }
    const d = names.reduce((t, n) => t + P(n + S)[2], 0) / names.length;
    items.push([d + ((p.zfix || m.zfix || {})[kind + S] || 0), s]);
  };
  limb('L', 'leg'); limb('R', 'leg'); limb('L', 'arm'); limb('R', 'arm');
  { // torso
    const wide = Math.abs(P('shR')[0] - P('shL')[0]) / 2, w = 17 - Math.min(5, wide * 0.5);
    const mid = (a, b, k) => v3.add(v3.mul(a, 1 - k), v3.mul(b, k));
    const wl = v3.add(J.waist, v3.mul(J.B.R, -LEN.hw)), wr = v3.add(J.waist, v3.mul(J.B.R, LEN.hw));
    const pts = [P('hipL'), P(wl), P('shL'), P('shR'), P(wr), P('hipR')];
    const d = pathOf(pts) + 'Z';
    let s = `<path d="${d}" fill="${halo}" stroke="${halo}" stroke-width="${n1(w + 3.4)}" stroke-linejoin="round"/>`;
    s += stroke([P('neck'), P(mid(J.neck, J.head, 0.5))], 7.5, 'var(--fig)');
    s += `<path d="${d}" fill="var(--suit)" stroke="var(--suit)" stroke-width="${n1(w)}" stroke-linejoin="round"/>`;
    const strip = (sg, off) => {
      const a = v3.add(mid(J.hip, J.waist, 0.1), v3.mul(J.pn, sg * off)), b = v3.add(J.waist, v3.mul(v3.norm(v3.add(J.pn, J.cn)), sg * off)), c = v3.add(mid(J.waist, J.neck, 0.7), v3.mul(J.cn, sg * off));
      return stroke([P(a), P(b), P(c)], 5, 'var(--work)');
    };
    if (on.has('abs')) s += strip(1, 5);
    if (on.has('back')) s += strip(-1, 5);
    if (on.has('sideL')) { const o = v3.mul(J.B.R, -8.5); s += stroke([P(v3.add(mid(J.hip, J.waist, 0.2), o)), P(v3.add(J.waist, o)), P(v3.add(mid(J.waist, J.neck, 0.6), o))], 5, 'var(--work)'); }
    for (const S of ['L', 'R']) if (on.has('glute' + S)) { const q = P(v3.add(J['hip' + S], v3.mul(J.pn, -4))); s += `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="5" fill="var(--work)"/>`; }
    items.push([P('waist')[2] + 0.01, s]);
  }
  { // head
    const h = P('head'), bun = P(v3.add(J.head, v3.add(v3.mul(J.up, 8.5), v3.mul(J.face, -8.5)))), f = P(v3.add(J.head, v3.add(v3.mul(J.face, 4), v3.mul(J.up, -1.2))));
    const t = cam.toward(J.face), side = J.HB.R;
    let s = `<circle cx="${n1(h[0])}" cy="${n1(h[1])}" r="${HEAD_R + 1.8}" fill="${halo}"/><circle cx="${n1(bun[0])}" cy="${n1(bun[1])}" r="5.6" fill="var(--hair)"/><circle cx="${n1(h[0])}" cy="${n1(h[1])}" r="${HEAD_R}" fill="var(--hair)"/>`;
    if (t < -0.1) s += `<circle cx="${n1(bun[0])}" cy="${n1(bun[1])}" r="7" fill="${halo}" opacity=".55"/><circle cx="${n1(bun[0])}" cy="${n1(bun[1])}" r="5.6" fill="var(--hair)"/>`;
    if (t > -0.35) {
      s += `<circle cx="${n1(f[0])}" cy="${n1(f[1])}" r="8.4" fill="var(--face)"/>`;
      for (const sg of [-1, 1]) {
        const e = v3.norm(v3.add(J.face, v3.mul(side, sg * 0.44)));
        if (cam.toward(e) > (m.eyesShut ? 0.3 : 0.12)) {
          const q = P(v3.add(J.head, v3.add(v3.mul(e, 9.2), v3.mul(J.up, -0.4))));
          s += m.eyesShut ? stroke([[q[0] - 1.8, q[1] - 0.2], [q[0], q[1] + 1.1], [q[0] + 1.8, q[1] - 0.2]], 1.2, 'var(--eye)') : `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="1.35" fill="var(--eye)"/>`;
        }
      }
    }
    items.push([h[2] + 1.5 + ((p.zfix || m.zfix || {}).head || 0), s]);
  }
  for (const S of m.db || []) { // dumbbell: handle runs front to back through the hand
    const h = J['hand' + S], a = P(v3.add(h, v3.mul(J.B.F, -8))), b = P(v3.add(h, v3.mul(J.B.F, 8))), far = m.far === S;
    let g = stroke([a, b], 7.5, halo) + stroke([a, b], 4, 'var(--metal)');
    for (const q of [a, b]) g += stroke([[q[0], q[1] - 3.6], [q[0], q[1] + 3.6]], 9.5, halo) + stroke([[q[0], q[1] - 3.6], [q[0], q[1] + 3.6]], 6.5, far ? 'var(--metal)' : 'var(--ball)');
    items.push([P('hand' + S)[2] + 3 + (m.dbUp || 0), g]);
  }
  if (m.bar) { // dumbbells with another direction. hands: L, R or both for one that two hands hold, way: along x, y or z of her own directions
    for (const S of m.bar.hands) {
      const c = S === 'both' ? v3.mul(v3.add(J.handL, J.handR), .5) : J['hand' + S], u = J.B[m.bar.way], e1 = J.B[m.bar.way === 'F' ? 'U' : 'F'], e2 = J.B[m.bar.way === 'R' ? 'U' : 'R'], at = (k) => v3.add(c, v3.mul(u, k)), plate = (k) => Array.from({ length: 13 }, (_, i) => { const t = Math.PI * i / 6; return P(v3.add(at(k), v3.add(v3.mul(e1, 5 * Math.cos(t)), v3.mul(e2, 5 * Math.sin(t))))); });
      const ends = [-8, 8].sort((a, b) => P(at(a))[2] - P(at(b))[2]), disc = (k) => `<path d="${pathOf(plate(k))}Z" fill="var(--ball)" stroke="${halo}" stroke-width="7" stroke-linejoin="round"/><path d="${pathOf(plate(k))}Z" fill="var(--ball)" stroke="var(--ball)" stroke-width="3.4" stroke-linejoin="round"/>`;
      items.push([P(c)[2] + 3 + (m.bar.up || 0), disc(ends[0]) + stroke([P(at(-8)), P(at(8))], 7.5, halo) + stroke([P(at(-8)), P(at(8))], 4, 'var(--metal)') + disc(ends[1])]);
    }
  }
  if (J.ball) { const b = P(J.ball); items.push([b[2] + ((m.zfix || {}).ball || 0), `<circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="${BALL_R + 1.6}" fill="${halo}"/><circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="${BALL_R}" fill="var(--ball)"/><path d="M${n1(b[0] - 6)} ${n1(b[1] - 3.5)}q2-4.4 6-5" fill="none" stroke="var(--shine)" stroke-width="2.2" stroke-linecap="round"/>`]); }
  const ring = (pts, w, c, d, cut) => { const q = pts.map((x) => P(x)), in1 = cut && q.length > 4 ? q.slice(1, -1) : q; items.push([d, stroke(in1, w + 3.4, halo) + stroke(q, w, c)]); }; // cut: no edge at its ends, where it meets the other part
  if (p.hoop) { // c: its middle, a and b: two directions in its plane
    const { c, a, b, r } = p.hoop, N = 36, pts = Array.from({ length: N + 1 }, (_, i) => { const t = 2 * Math.PI * i / N; return v3.add(c, v3.add(v3.mul(a, r * Math.cos(t)), v3.mul(b, r * Math.sin(t)))); });
    if (!m.hoopRound) ring(pts, 4.5, 'var(--ball)', P('waist')[2] + (m.hoopUp || 0));
    else for (const near of [false, true]) { // she is inside: one part of it is behind her and the other in front
      const d = pts.map((q) => cam.toward(v3.sub(q, [J.waist[0], q[1], J.waist[2]])) > 0), runs = []; pts.slice(0, N).forEach((_, i) => { if ((d[i] || d[i + 1]) === near) { if (runs.length && runs.at(-1).at(-1) === i) runs.at(-1).push(i + 1); else runs.push([i, i + 1]); } });
      for (const run of runs) ring(run.map((i) => pts[i]), 4.5, 'var(--ball)', P('waist')[2] + (near ? 50 : -50), true);
    }
  }
  if (p.tail !== undefined) { // a folded rope in one hand: its angle, seen from the side
    const h = J['hand' + m.tail[0]], L = m.tail[1], lag = m.tail[2] || 0, pts = Array.from({ length: 13 }, (_, i) => { const x = i / 12, t = (p.tail - lag * x * x) * RAD; return v3.add(h, [L * x * Math.cos(t), L * x * Math.sin(t), 0]); });
    for (const z of [-1.6, 1.6]) ring(pts.map((q) => v3.add(q, [0, z * .9, z])), 2.8, 'var(--ball)', P(h)[2] + (m.tail[3] || 0));
  }
  if (p.kneeblock !== undefined) { // a yoga block between the knees
    const k = v3.mul(v3.add(J.kneeL, J.kneeR), .5); items.push([P(k)[2] + .2, box(P, [k[0], k[1] - 7, k[2]], [20, 14, Math.max(4, Math.abs(J.kneeR[2] - J.kneeL[2]) - 4)], halo)]);
  }
  for (const b of m.blocks || []) if (b.length > 2) items.push([P([b[0][0], b[0][1], b[0][2]])[2] + b[2], box(P, b[0], b[1], halo)]);
  if (p.rope !== undefined) { // it hangs between the hands and goes round them: 0 is under the feet, 180 over the head
    const t = p.rope * RAD, L = J.handL, R = J.handR, mid = v3.mul(v3.add(L, R), .5), deep = Math.cos(t) > 0 ? mid[1] - 2 : 196 - mid[1], way = [-Math.sin(t) * 74, -Math.cos(t) * deep, 0], pts = [];
    for (let i = 0; i <= 24; i++) { const x = i / 24, k = Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2)); pts.push(v3.add(v3.add(v3.mul(L, 1 - x), v3.mul(R, x)), v3.mul(way, k ** .8))); }
    const half = pts.length >> 1; ring(pts.slice(0, half + 1), 3, 'var(--ball)', P('waist')[2] - 50); ring(pts.slice(half), 3, 'var(--ball)', P('waist')[2] + 50);
  }
  items.sort((a, b) => a[0] - b[0]);
  return { svg: items.map((i) => i[1]).join(''), J, cam };
}
function floor(m, p) {
  const cam = camera(m, p), P = cam.pt;
  let s = m.above ? '<rect x="-170" y="-215" width="340" height="300" fill="var(--floor)"/>' : `<rect x="-160" y="0" width="320" height="40" fill="var(--floor)"/>`; // above: seen from high up, so there is floor all around
  const quad = (x0, x1, z0, z1, c) => `<path d="${pathOf([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]].map((q) => P(q)))}Z" fill="${c}"/>`;
  if (m.mat) s += quad(m.mat[0], m.mat[1], -(m.matZ || 30), m.matZ || 30, 'var(--mat)');
  if (m.wall !== undefined) { const a = P([m.wall, 0, -26]), b = P([m.wall, 0, 26]); s = `<path d="M${n1(b[0])} ${n1(b[1])}V-210H160V${n1(b[1])}Z" fill="var(--wall)"/><path d="M${n1(b[0])} ${n1(b[1])}V-210" stroke="var(--fig-far)" stroke-width="2" fill="none"/>` + s; }
  if (m.back) s = `<rect x="-170" y="-215" width="340" height="215" fill="var(--wall)"/>` + s; // a wall right behind her
  for (const [x0, z0, x1, z1] of m.lines || []) s += `<path d="${pathOf([P([x0, 0, z0]), P([x1, 0, z1])])}" stroke="var(--dot)" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  for (const b of m.blocks || []) if (b.length < 3) s += box(P, b[0], b[1]); // yoga blocks under her feet
  if (m.bike) { // an exercise bike: everything behind her legs. The pedals follow the crank, p.crank in degrees
    const C = m.bike, c = (p.crank || 0) * RAD, line = (a, b, w, c2) => `<path d="${pathOf([P(a), P(b)])}" stroke="${c2 || 'var(--fig-far)'}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`, o = P([C[0], C[1], 0]), wh = P([C[0] + 34, 25, 0]);
    s += line([C[0] - 46, 3, 0], [C[0] + 56, 3, 0], 7) + `<circle cx="${n1(wh[0])}" cy="${n1(wh[1])}" r="21" fill="none" stroke="var(--fig-far)" stroke-width="6"/>` + line([C[0], C[1], 0], [C[0] - 21, C[3], 0], 7) + line([C[0], C[1], 0], [C[0] + 34, 25, 0], 7) + line([C[0] + 34, 25, 0], [C[0] + 36, C[4], 0], 7) + line([C[0] + 36, C[4], 0], [C[0] + 24, C[4] + 5, 0], 6) + line([C[0] - 32, C[3] + 2, 0], [C[0] - 10, C[3] + 2, 0], 9, 'var(--hair)');
    for (const k of [1, -1]) { const e = [C[0] + k * C[2] * Math.cos(c), C[1] + k * C[2] * Math.sin(c), k * 7]; s += line([C[0], C[1], k * 4], e, 4, 'var(--metal)') + line([e[0] - 7, e[1], e[2]], [e[0] + 7, e[1], e[2]], 4, 'var(--metal)'); } s += `<circle cx="${n1(o[0])}" cy="${n1(o[1])}" r="5" fill="var(--metal)"/>`;
  }
  if (m.seams) { // plain lines across the floor that slide back as she walks
    const off = ((p.fl || 0) % m.seams + m.seams) % m.seams;
    for (let x = -m.seams * 3; x <= m.seams * 4; x += m.seams) s += `<path d="${pathOf([P([x - off, 0, 0]), P([x - off, 0, 130])])}" stroke="var(--mat)" stroke-width="2" fill="none"/>`;
  }
  if (m.dots) {
    const off = ((p.fl || 0) % m.dots + m.dots) % m.dots;
    for (let x = -m.dots * 4; x <= m.dots * 4; x += m.dots) { const q = P([x - off + (m.dotX || 0), 0, m.dotZ || 0]); s += `<ellipse cx="${n1(q[0])}" cy="${n1(q[1])}" rx="${m.dotR || 9}" ry="${(m.dotR || 9) / 3.4}" fill="var(--dot)"/>`; }
  }
  return s;
}
function shade(m, J, cam) {
  const pts = ['ankL', 'ankR', 'kneeL', 'kneeR', 'hip', 'neck'].map((j) => J[j]).filter((q) => q[1] < 40);
  if (!pts.length) return '';
  return '';
}
function guides(m, p, J, cam) {
  let s = '';
  for (const g of m.guide || []) {
    const a = cam.pt(typeof g[0] === 'string' ? J[g[0]] : g[0]), b = cam.pt(typeof g[1] === 'string' ? J[g[1]] : g[1]), k = g[2] || 0.12;
    const dx = b[0] - a[0], dy = b[1] - a[1], off = g[3] || 0, l = Math.hypot(dx, dy) || 1, ox = -dy / l * off, oy = dx / l * off;
    s += `<path d="${pathOf([[a[0] - dx * k + ox, a[1] - dy * k + oy], [b[0] + dx * k + ox, b[1] + dy * k + oy]])}" fill="none" stroke="var(--guide)" stroke-width="2.2" stroke-dasharray="2 6" stroke-linecap="round"/>`;
  }
  return s;
}
function trace(m) {
  let s = '';
  for (const t of m.trace || []) { // [joint, key index, start fraction, end fraction]
    const k = m.keys[t[1]]; let t0 = 0; for (let i = 0; i < t[1]; i++) t0 += m.keys[i].hold + m.keys[i].move; t0 += k.hold;
    const pts = []; for (let i = 0; i <= 14; i++) { const x = (t[2] || 0) + ((t[3] === undefined ? 1 : t[3]) - (t[2] || 0)) * i / 14; const q = poseAt(m, t0 + k.move * x * 0.9999); const J = solve(q.p); const c = camera(m, q.p).pt(J[t[0]]); pts.push([c[0] + (t[4] || 0), c[1] + (t[5] || 0)]); }
    const a = pts[14]; let i = 13; while (i > 0 && Math.hypot(pts[i][0] - a[0], pts[i][1] - a[1]) < 5) i--;
    const an = Math.atan2(a[1] - pts[i][1], a[0] - pts[i][0]), w = (r) => [a[0] - 8 * Math.cos(an + r), a[1] - 8 * Math.sin(an + r)];
    s += `<path d="${pathOf(pts)}" fill="none" stroke="var(--guide)" stroke-width="2.4" stroke-dasharray="1 5.5" stroke-linecap="round"/><path d="${pathOf([w(0.5), a, w(-0.5)])}" fill="none" stroke="var(--guide)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return s + arrows(m, (r) => !r[2]);
}
function arrows(m, which) { // [from, to, parts]: with parts an arrow shows only then, like down while she bends and up while she rises
  const c0 = camera(m, m.keys[0].p).pt; let s = '';
  for (const r of (m.arrows || []).filter(which)) { const a = c0(r[0]), b = c0(r[1]), an = Math.atan2(b[1] - a[1], b[0] - a[0]), w = (q) => [b[0] - 7 * Math.cos(an + q), b[1] - 7 * Math.sin(an + q)]; s += `<path d="${pathOf([a, b])}" fill="none" stroke="var(--guide)" stroke-width="2.6" stroke-linecap="round"/><path d="${pathOf([w(0.6), b, w(-0.6)])}" fill="none" stroke="var(--guide)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`; }
  return s;
}
function draw(m, time) {
  const q = poseAt(m, time), f = figure(m, q.p);
  return { svg: floor(m, q.p) + (m.traceSvg === undefined ? (m.traceSvg = trace(m)) : m.traceSvg) + arrows(m, (r) => r[2] && r[2].includes(q.part)) + (m.under ? guides(m, q.p, f.J, f.cam) : '') + f.svg + (m.under ? '' : guides(m, q.p, f.J, f.cam)), part: q.part };
}
const TIGHT = '-100 -205 200 219', VIEW = '-145 -201 290 219', LOW = '-130 -108 260 126';
const boxOf = (m) => m.box || (m.low ? LOW : VIEW);
