const up = { tp: 90, tc: 90 };
const legDown = { t: -90, s: -90, f: -13.5 }, armDown = { u: -96, l: -88, ab: 7 };
const armSide = { u: -90, l: -90, ab: 72, ab2: 80 }, onHip = (s) => ({ rel: [2, 9, s * 13], pole: [-0.5, 0, s] });
const K = (p, hold, move, more) => Object.assign({ p, hold, move }, more || {});
const M = {};
const w = (base, ...o) => { const r = Object.assign({}, base); for (const x of o) for (const k in x) r[k] = x[k] && typeof x[k] === 'object' && !Array.isArray(x[k]) && r[k] && !(x[k].at || x[k].rel || r[k].at || r[k].rel) ? Object.assign({}, r[k], x[k]) : (x[k] && typeof x[k] === 'object' && !Array.isArray(x[k]) && r[k] && typeof r[k] === 'object' ? Object.assign({}, r[k], x[k]) : x[k]); return r; };

/* ---------- floor, on the back ---------- */
{
  const b = { hip: [-1, 10, 0], tp: 180, tc: 180, hd: 171, lL: { t: 90, s: 0, fp: .55, f: 80 }, lR: { t: 90, s: 0, fp: .55, f: 80 }, aL: { u: 90, l: 90 }, aR: { u: 90, l: 90 } };
  const one = w(b, { lR: { t: 5, s: 2 }, aL: { u: 171, l: 173 } }), two = w(b, { lL: { t: 5, s: 2 }, aR: { u: 171, l: 173 } });
  M.deadbug = { low: 1, view: 12, tilt: 10, far: 'L', mat: [-112, 112], on: ['abs'], keys: [K(b, .5, 1.7), K(one, .7, 1.3), K(b, .5, 1.7), K(two, .7, 1.3)], trace: [['ankR', 0], ['handL', 0]] };
}
{
  const a = { hip: [12, 10, 0], tp: 180, tc: 180, hd: 171, lL: { t: 98, s: 2, fp: .7, f: 80 }, lR: { t: 98, s: 2, fp: .7, f: 80 }, aL: { u: -6, l: -2, ab: 8 }, aR: { u: -6, l: -2, ab: 8 } };
  const z = w(a, { tc: 158, hd: 146, lL: { t: 106, s: 4 }, lR: { t: 106, s: 4 }, aL: { u: 5, l: 6 }, aR: { u: 5, l: 6 } });
  M.hollow = { low: 1, zfix: { armR: 20 }, view: 12, tilt: 10, far: 'L', mat: [-100, 100], on: ['abs'], keys: [K(a, .7, 1.2), K(z, 3.2, 1.2)], arrows: [[[-46, 46, 0], [-34, 58, 0]]] };
}
{
  const a = { hip: [-1, 9, 0], tp: 0, tc: 0, hd: 12, lL: { t: 182, s: 181, fp: 1, ab: 3 }, lR: { t: 182, s: 181, fp: 1, ab: 3 }, aL: { u: -4, l: -4, ab: 15 }, aR: { u: -4, l: -4, ab: 15 } };
  const z = w(a, { tp: 3, tc: 16, hd: 15, lL: { t: 172, s: 173 }, lR: { t: 172, s: 173 }, aL: { u: 13, l: 12 }, aR: { u: 13, l: 12 } });
  M.arch = { low: 1, view: 14, tilt: 13, far: 'L', mat: [-112, 112], on: ['back', 'gluteR'], keys: [K(a, .7, 1.1), K(z, 3.2, 1.2)], arrows: [[[-88, 20, 0], [-88, 36, 0]], [[84, 32, 0], [84, 48, 0]]] };
}
{
  const b = { hip: [2, 48, 0], tp: 0, tc: 0, hd: -4, lL: { t: 270, s: 180, fp: 1 }, lR: { t: 270, s: 180, fp: 1 }, aL: { u: -90, l: -90 }, aR: { u: -90, l: -90 } };
  const one = w(b, { lR: { t: 180, s: 180 }, aL: { u: 1, l: 1 } }), two = w(b, { lL: { t: 180, s: 180 }, aR: { u: 1, l: 1 } });
  M.birddog = { low: 1, view: 14, tilt: 10, far: 'L', mat: [-70, 90], on: ['back', 'abs'], keys: [K(b, .5, 1.6), K(one, 2, 1.3), K(b, .5, 1.6), K(two, 2, 1.3)], trace: [['ankR', 0], ['handL', 0]] };
}
{
  const foot = { at: [38, 6, 6.5], pole: [0, 1, 0], f: -13.5 };
  const a = { hip: [0, 10, 0], tp: 182.5, tc: 182.5, hd: 163, lR: foot, lL: { t: 56, s: 56, fp: 1 }, aL: { u: -4, l: 0, ab: 16 }, aR: { u: -4, l: 0, ab: 16 } };
  const z = w(a, { hip: [-4, 27, 0], tp: 204, tc: 204, lL: { t: 26.5, s: 26.5 } });
  M.bridge = { low: 1, view: 12, tilt: 10, far: 'L', dx: -10, mat: [-95, 95], on: ['gluteR', 'thighR'], keys: [K(a, .5, 1.3), K(z, 1.6, 1.7)], arrows: [[[-26, 34, 0], [-26, 52, 0]]] };
}
/* ---------- side ---------- */
{
  const z = { phi: 17.4, hip: [4, 24.8, 0], tp: 90, tc: 90, lL: { t: -90, s: 180, f: 180, fp: 1, ab: 0, ab2: 0 }, lR: { t: -90, s: 180, f: 180, fp: 1, ab: 0, ab2: 0 }, aL: { at: [51.2, 5, 23], pole: [-1, -.3, -1] }, aR: { rel: [4, 6, 12], pole: [0, 0, 1] } };
  const a = w(z, { phi: 31, hip: [6, 15.5, 0], lL: { ab: -26 }, lR: { ab: 26 } });
  M.sideplank = { low: 1, view: -28, tilt: 15, mat: [-70, 100], on: ['sideL'], keys: [K(a, .7, 1.2), K(z, 3.4, 1.3)], arrows: [[[8, 0, 34], [8, 15, 34]]] };
}
{
  const a = { phi: 0, hip: [-2, 15, 0], tp: 90, tc: 90, hd: 88, lL: { t: -52, s: -148, f: -148, fp: .6, ab: 3 }, lR: { t: -90, s: -90, ab: 1, f: -10, fp: .35 }, aL: { u: 90, l: 90, ab: 12 }, aR: { at: [38, 5, 26], pole: [0, 1, 0] } };
  const z = w(a, { lR: { ab: 33 } });
  M.sidelift = { low: 1, view: 0, tilt: 17, mat: [-108, 108], on: ['thighR', 'gluteR'], keys: [K(a, .5, 1.5), K(z, .7, 2)], trace: [['ankR', 0]] };
}
/* ---------- planks ---------- */
{
  const arm = { u: -90, l: 0 };
  const a = { hip: [5.5, 16.5, 0], tp: 14.5, tc: 14.5, hd: 8, lL: { t: 194.5, s: 170, f: -80 }, lR: { t: 194.5, s: 170, f: -80 }, aL: arm, aR: arm };
  const z = w(a, { hip: [4.2, 24, 0], tp: 5, tc: 5, hd: 2, lL: { t: 185, s: 185 }, lR: { t: 185, s: 185 } });
  M.plank = { low: 1, view: 13, tilt: 10, far: 'L', mat: [-104, 100], on: ['abs'], keys: [K(a, .7, 1.1), K(z, 3.6, 1)], guide: [['ankR', 'shR', .08, -13]] };
}
{
  const sx = 48, hy = 37.5, H = (s) => ({ at: [sx, 3, s * 13], pole: [-1, 0, 0] });
  const b = { hip: [3.5, hy, 0], tp: 14.5, tc: 14.5, hd: 8, lL: { t: 194.5, s: 194.5, f: -72, ab: 11 }, lR: { t: 194.5, s: 194.5, f: -72, ab: 11 }, aL: H(-1), aR: H(1) };
  const r = w(b, { aR: { at: [sx + 3, 44, -10] } }), l = w(b, { aL: { at: [sx + 4, 47, 15] }, zfix: { armL: 40 } });
  for (const p of [b, r, l]) { p.aL.pole = [-.3, -1, -.6]; p.aR.pole = [-.3, -1, .6]; }
  M.taps = { low: 1, view: 22, tilt: 13, far: 'L', mat: [-92, 78], on: ['abs'], keys: [K(b, .5, .7), K(r, .7, .7), K(b, .5, .7), K(l, .7, .7)] };
}
{
  const a = { hip: [-24, 10, 0], tp: 98, tc: 92, hd: 90, lL: { t: 40, s: -50, f: -13.5, fp: 0 }, lR: { t: 40, s: -50, f: -13.5, fp: 0 }, aL: { u: -22, l: -6, ab: 6 }, aR: { u: -22, l: -6, ab: 6 } };
  const z = w(a, { tp: 118, tc: 112, hd: 102, lL: { t: 52, s: 2, fp: .8 }, lR: { t: 52, s: 2, fp: .8 }, aL: { u: 0, l: 3 }, aR: { u: 0, l: 3 } });
  M.vsit = { low: 1, view: 14, tilt: 10, far: 'L', mat: [-80, 85], on: ['abs', 'thighR'], keys: [K(a, .7, 1.1), K(z, 2.8, 1.1)], trace: [['ankR', 0]] };
}
/* ---------- standing ---------- */
{
  const a = w(up, { lL: legDown, lR: legDown, aL: armDown, aR: armDown, pin: { j: 'toeR', at: [14, 2.5, 6.5] } });
  const z = w(a, { lL: { f: -62 }, lR: { f: -62 } });
  M.rises = { view: 15, tilt: 9, far: 'L', on: ['calfL', 'calfR'], keys: [K(a, .5, 1.3), K(z, 1, 2.2)], arrows: [[[-14, 6, 0], [-14, 28, 0]]] };
}
{
  const free = { rel: [3, -28.5, 11], pole: [0.1, 0, 1], f: -13.5, fa: 25, fp: 1 }, sup = { t: -90, s: -90, f: -13.5, fa: 28 };
  const flat = w(up, { lL: sup, lR: free, aL: armSide, aR: armSide, pin: { j: 'toeL', at: [14, 2.5, -14] } });
  const start = w(flat, { lR: { rel: [0, -81.9, 7], pole: [0.1, 0, 1], f: -13.5, fa: 28, fp: 0 }, aL: { ab: 20, ab2: 14 }, aR: { ab: 20, ab2: 14 } });
  const toe = w(flat, { lL: { f: -62 } });
  M.passe = { zfix: { legR: 12 }, view: 90, tilt: 9, dx: -8, on: ['thighL', 'gluteL'], keys: [K(start, .7, 1.4), K(flat, 3.4, 1.4)], guide: [['hipR', 'hipL', 2.6, 0]], trace: [['toeR', 0]] };
  M.passetoe = { zfix: { legR: 12 }, view: 90, tilt: 9, dx: -8, on: ['calfL', 'thighL'], keys: [K(flat, .8, 1.1), K(toe, 3, 1.4)], guide: [['hipR', 'hipL', 2.6, 0]], arrows: [[[0, 6, -34], [0, 28, -34]]] };
  const round = (s) => ({ rel: [26, 34, s * 7], pole: [0, -.25, s] });
  const f = w(up, { lL: { t: -90, s: -90, f: -62, fa: 0 }, lR: free, aL: round(-1), aR: round(1), yaw: 0, pin: { j: 'toeL', at: [0, 2.5, 0] } });
  const f0 = w(f, { lL: { f: -13.5 } });
  const at = (p, y) => w(p, { yaw: y });
  M.halfturn = { view: 90, tilt: 9, on: ['calfL', 'thighL'], keys: [K(at(f0, 0), .6, .7), K(at(f, 0), .35, 1), K(at(f, -180), 2, .7), K(at(f0, -180), .6, .7), K(at(f, -180), .35, 1), K(at(f, -360), 2, .7, { to: at(f0, -360) })] };
}
{
  const a = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -90, s: -90, fp: 0, f: -13.5 }, aL: { u: -92, l: -86, ab: 14, ab2: 14 }, aR: { u: -92, l: -86, ab: 14, ab2: 14 }, pin: { j: 'ankL', at: [0, 6, -6.5] } });
  const z = w(a, { tp: 80, tc: 88, hd: 90, lR: { t: -135, s: -135, fp: 1 }, aL: { u: 6, l: 6, ab: 4, ab2: 4 }, aR: { u: -142, l: -148, ab: 22, ab2: 26 } });
  const z0 = w(a, { lR: { t: -90, s: -90 } });
  M.arabesque = { view: 16, tilt: 9, far: 'L', dx: 14, on: ['back', 'gluteR', 'thighR'], keys: [K(z0, .7, 1.6), K(z, 3, 1.6)], trace: [['ankR', 0]] };
}
{
  const a = w(up, { lL: { t: -90, s: -90, f: -13.5 }, lR: { t: 0, s: -90, f: -20, fp: 0 }, aL: onHip(-1), aR: onHip(1), pin: { j: 'ankL', at: [0, 6, -6.5] } });
  const s1 = w(a, { tp: 91.3, tc: 91 }), s2 = w(a, { tp: 88.9, tc: 89.2 });
  M.eyes = { view: 42, tilt: 9, eyesShut: true, dx: 0, on: ['calfL', 'thighL'], keys: [K(a, 1, 1.4), K(s1, 0, 1.8), K(s2, 0, 1.4)] };
}
{
  const free = { t: -48, s: -112, fp: .9, f: -20 }, hands = (x, y) => ({ aL: { at: [x, y, -8], pole: [-.3, -1, -.5] }, aR: { at: [x, y, 8], pole: [-.3, -1, .5] } });
  const b = w(up, { lR: { t: -90, s: -90, f: -13.5 }, lL: free, pin: { j: 'ankR', at: [0, 6, 6.5] } }, hands(33, 101));
  const low = w(b, { ball: [35, 107, 0] }), top = w(b, hands(33, 119), { hd: 98, ball: [35, 127, 0] }), look = w(top, { hd: 104 });
  M.throwcatch = { show: 1, view: 18, tilt: 8, far: 'L', dx: -10, zfix: { ball: 0 }, on: ['calfR', 'thighR'], keys: [K(low, .6, .4), K(top, 0, 1.05, { lin: 1, arc: { ball: [0, 57, 0] } }), K(top, 0, .45)] };
}
{
  const S = (x, y, f) => ({ at: [x, y, 0], f, fp: 0 }), hipY = 96.2;
  const base = { hip: [0, hipY, 0], tp: 90, tc: 90, aR: { u: -42, l: 4, ab: 8, ab2: 0 }, aL: { u: -95, l: -90, ab: 66, ab2: 76 }, ballOn: 'R' };
  const A = w(base, { lR: { at: [15, 15.7, 6.5], f: -62, pole: [1, 0, 0] }, lL: { at: [-19, 16.2, -6.5], f: -72, pole: [1, 0, 0] }, fl: 0 });
  const Bp = w(base, { lR: { at: [-19, 16.2, 6.5], f: -72, pole: [1, 0, 0] }, lL: { at: [15, 15.7, -6.5], f: -62, pole: [1, 0, 0] }, fl: 32 });
  const A2 = w(A, { fl: 64 });
  M.tiptoe = { view: 16, tilt: 9, far: 'L', dx: -8, seams: 64, on: ['calfR', 'calfL'], keys: [K(A, .12, .85, { arc: { 'lL.at': [0, 12, 0] } }), K(Bp, .12, .85, { arc: { 'lR.at': [0, 12, 0] }, to: A2 })] };
}
{
  const a = w(up, { lR: { t: -90, s: -90, f: -13.5 }, lL: { t: -84, s: -158, f: -100, fp: .5 }, aL: { at: [37, 118, -9], pole: [-.2, -1, -.6] }, aR: { at: [37, 118, 9], pole: [-.2, -1, .6] }, pin: { j: 'toeR', at: [8, 2.5, 6.5] } });
  const z = w(a, { lR: { f: -62 }, aL: { at: [37, 121, -9] }, aR: { at: [37, 121, 9] } });
  M.onerise = { view: 14, tilt: 9, far: 'L', dx: 0, wall: 45, on: ['calfR', 'footR'], keys: [K(a, .4, 1.2), K(z, .7, 1.9)], arrows: [[[-26, 4, 6], [-26, 26, 6]]] };
}
{
  const hips = { aL: onHip(-1), aR: onHip(1) };
  const a = w(up, { hip: [32, 87.6, 0], lL: { at: [32, 6, -6.5], f: -13.5, pole: [1, 0, 0] }, lR: { at: [32, 6, 6.5], f: -13.5, pole: [1, 0, 0] } }, hips);
  const z = w(a, { hip: [-6, 49, 0], tp: 88, tc: 89, lR: { at: [-54, 15, 6.5], f: -66, pole: [1, -1, 0] } });
  a.lR.pole = [1, -1, 0];
  M.lunge = { view: 13, tilt: 9, far: 'L', dx: 8, on: ['thighL', 'gluteL', 'thighR'], keys: [K(a, .5, 1.5, { arc: { 'lR.at': [0, 10, 0] } }), K(z, .8, 1.5, { arc: { 'lR.at': [0, 10, 0] } })], trace: [['ankR', 0, 0.05, 1]] };
}
{
  const a = w(up, { lR: { t: -88, s: -92, f: -13.5 }, lL: { t: 270, s: 270, f: 347, fp: 0 }, aL: { u: -90, l: -90, ab: 6 }, aR: { u: -90, l: -90, ab: 6 }, pin: { j: 'ankR', at: [-4, 6, 6.5] } });
  const z = w(a, { tp: 12, tc: 10, hd: 6, lR: { t: -78, s: -101 }, lL: { t: 190, s: 190, fp: .4, f: 270 } });
  M.lean = { wide: 1, view: 14, tilt: 9, far: 'L', on: ['thighR', 'gluteR', 'back'], keys: [K(a, .5, 2), K(z, 1, 1.7)], trace: [['ankL', 0, 0.05, 1]] };
}
{
  const F = (y, f, fp) => ({ lL: { at: [0, y, -7], f, fp, pole: [1, 0, 0] }, lR: { at: [0, y, 7], f, fp, pole: [1, 0, 0] } });
  const st = w(up, { hip: [0, 87.5, 0], aL: { u: -90, l: -84, ab: 8 }, aR: { u: -90, l: -84, ab: 8 } }, F(6, -13.5, 0));
  const sq = w(st, { hip: [-22, 53, 0], tp: 62, tc: 64, hd: 74, aL: { u: -140, l: -130 }, aR: { u: -140, l: -130 } });
  const air = w(st, { hip: [2, 106, 0], tp: 90, tc: 88, hd: 92, aL: { u: 40, l: 52 }, aR: { u: 40, l: 52 } }, F(24.5, -40, .85));
  const land = w(st, { hip: [-20, 55, 0], tp: 64, tc: 66, hd: 76, aL: { u: -18, l: 0 }, aR: { u: -18, l: 0 } });
  M.squatjump = { view: 15, tilt: 9, far: 'L', mat: [-46, 56], on: ['thighR', 'thighL', 'calfR'], keys: [K(st, .5, .8), K(sq, .15, .36), K(air, .06, .36), K(land, 1.1, .8)] };
}
{
  const up0 = (y, x) => ({ at: [x || 0, y, 6.5], pole: [1, 0, 0], f: -13.5, fp: 0 });
  const arms = { aL: { u: -80, l: -80, ab: 62, ab2: 72 }, aR: { u: -80, l: -80, ab: 62, ab2: 72 } };
  const fr = w(up, { hip: [-5, 83, 0], tp: 86, tc: 88, hd: 90, lR: up0(6), lL: { t: -28, s: -112, fp: .8, f: -20 }, fl: 0 }, arms);
  const cr = w(fr, { hip: [-14, 68, 0], tp: 70, tc: 74, hd: 82, lL: { t: -40, s: -130 }, aL: { u: -130, l: -120, ab: 30, ab2: 30 }, aR: { u: -130, l: -120, ab: 30, ab2: 30 } });
  const fly = w(fr, { hip: [4, 101, 0], tp: 86, tc: 86, lR: { at: [-3, 24, 6.5], fp: .7 }, lL: { t: -15, s: -100 }, aL: { u: -20, l: -10, ab: 40, ab2: 40 }, aR: { u: -20, l: -10, ab: 40, ab2: 40 }, fl: 35 });
  const ld = w(fr, { hip: [-13, 70, 0], tp: 72, tc: 76, hd: 84, fl: 70, lL: { t: -34, s: -120 } });
  const fr2 = w(fr, { fl: 70 });
  M.hopfreeze = { view: 18, tilt: 9, far: 'L', dots: 70, dotZ: 6.5, dotX: 6, dotR: 13, on: ['thighR', 'calfR'], keys: [K(fr, .4, .6), K(cr, .05, .3, { lin: 1 }), K(fly, 0, .28, { lin: 1 }), K(ld, .25, .5), K(fr2, 2.6, .01, { to: fr2 })] };
}
{
  const arms = { aL: { u: -88, l: -86, ab: 60, ab2: 72 }, aR: { u: -88, l: -86, ab: 60, ab2: 72 } };
  const n = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -90, s: -90, ab: 2, ab2: 2, f: -13.5, fp: 0 }, cam: 14, pin: { j: 'ankL', at: [0, 6, -6.5] } }, arms);
  const fr = w(n, { lR: { t: -32, s: -32, fp: 1 } }), sd = w(n, { cam: 90, lR: { ab: 52, ab2: 52, fp: 1 } }), nf = w(n, { cam: 90 }), bk = w(n, { tp: 82, tc: 88, lR: { t: -132, s: -132, fp: 1 } });
  M.leglifts = { tilt: 9, on: ['thighR', 'gluteR'], keys: [K(n, .4, 1.5), K(fr, .5, 1.5), K(n, .1, .7), K(nf, .1, 1.5), K(sd, .5, 1.5), K(nf, .1, .7), K(n, .1, 1.5), K(bk, .5, 1.5)] };
}

/* ---------- warm-up ---------- */
{
  const base = { hip: [0, 85, 0], tp: 86, tc: 86, hd: 90 };
  const arm = (f) => f ? { u: -62, l: 28, ab: 4 } : { u: -128, l: -36, ab: 4 }, foot = (x, y, f, s) => ({ at: [x, y, s * 6.5], f, fp: 0, pole: [1, 0, 0] });
  const a = w(base, { lR: foot(-7, 38, -70, 1), lL: foot(0, 6, -13.5, -1), aR: arm(0), aL: arm(1) }), b = w(base, { lR: foot(0, 6, -13.5, 1), lL: foot(-7, 38, -70, -1), aR: arm(1), aL: arm(0) });
  M.jog = { view: 15, tilt: 9, far: 'L', keys: [K(a, .03, .36, { arc: { hip: [0, 5, 0] } }), K(b, .03, .36, { arc: { hip: [0, 5, 0] } })] };
}
{
  const at = (u) => w(up, { hip: [0, 88, 0], hd: 90, lL: legDown, lR: legDown, aL: { u, l: u, ab: 6 }, aR: { u, l: u, ab: 6 } });
  M.armcircles = { view: 15, tilt: 9, far: 'L', keys: [K(at(-90), .3, 3.2, { lin: 1, to: at(630) }), K(at(630), .3, 3.2, { lin: 1, to: at(-90) })], trace: [['handR', 0, .03, .44]] };
}
{
  const arms = { aL: { u: -88, l: -86, ab: 60, ab2: 72 }, aR: { u: -88, l: -86, ab: 60, ab2: 72 } };
  const f = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -42, s: -48, fp: .8, f: -13.5 }, pin: { j: 'ankL', at: [0, 6, -6.5] } }, arms), b = w(f, { tp: 85, tc: 88, lR: { t: -122, s: -130 } });
  M.swings = { view: 14, tilt: 9, far: 'L', keys: [K(f, .04, .75), K(b, .04, .75)], trace: [['ankR', 1, .08, .95]] };
}
{
  const H = (s) => ({ at: [46, 2, s * 11], pole: [-1, 0, 0] }), L = { t: 270, s: 180, fp: 1 };
  const cat = { hip: [3, 48, 0], tp: 22, tc: -19, hd: -58, lL: L, lR: L, aL: H(-1), aR: H(1) }, cow = w(cat, { hip: [3, 48, 0], tp: -14, tc: 17, hd: 26 });
  M.catcow = { low: 1, view: 14, tilt: 10, far: 'L', mat: [-70, 90], keys: [K(cat, .5, 1.8), K(cow, .5, 1.8)], arrows: [[[25, 72, 0], [25, 88, 0]]] };
}
{
  const F = { at: [0, 6, 0], f: -13.5, fp: 0, pole: [1, 0, 0] };
  const st = w(up, { hip: [0, 87.5, 0], lL: w({}, F, { at: [0, 6, -8] }), lR: w({}, F, { at: [0, 6, 8] }), aL: { u: -88, l: -84, ab: 6 }, aR: { u: -88, l: -84, ab: 6 } });
  const dn = w(st, { hip: [-21, 54, 0], tp: 64, tc: 67, hd: 78, aL: { u: -14, l: 2 }, aR: { u: -14, l: 2 } });
  M.easysquat = { view: 15, tilt: 9, far: 'L', keys: [K(st, .4, 1.3), K(dn, .4, 1.2)] };
  const lo = w(st, { hip: [-7, 77, 0], tp: 82, tc: 84, hd: 90, aL: { u: -112, l: -96 }, aR: { u: -112, l: -96 } });
  const hi = w(st, { hip: [1, 96.5, 0], tp: 90, tc: 89, hd: 92, lL: { at: [0, 15, -8], f: -40, fp: .8 }, lR: { at: [0, 15, 8], f: -40, fp: .8 }, aL: { u: -76, l: -62 }, aR: { u: -76, l: -62 } });
  M.smalljumps = { view: 15, tilt: 9, far: 'L', keys: [K(lo, .06, .26), K(hi, .02, .26)], arrows: [[[-26, 6, 8], [-26, 24, 8]]] };
}
{
  const st = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5, fa: 12 }, lR: { t: -90, s: -90, ab: 3, ab2: 3, f: -13.5, fa: 12, fp: 0 }, aL: onHip(-1), aR: onHip(1), pin: { j: 'ankL', at: [0, 6, -6.5] } });
  const fr = w(st, { lR: { t: -4, s: -90, ab: 4, ab2: 0, f: -30, fp: .3 } }), sd = w(st, { lR: { t: -8, s: -90, ab: 72, ab2: 4, f: -30, fp: .3 } });
  M.hipopen = { view: 66, tilt: 9, keys: [K(st, .15, .8), K(fr, .1, .9), K(sd, .15, .8)], trace: [['kneeR', 1]] };
}
{
  const H = (s) => ({ at: [48, 1.5, s * 11], pole: [-1, 0, 0] }), z = (hx, t) => ({ hip: [hx, 48, 0], tp: 2, tc: 3, hd: -2, lL: { t, s: 180, fp: 1 }, lR: { t, s: 180, fp: 1 }, aL: H(-1), aR: H(1), pin: { j: 'kneeR', at: [2, 6, 6.5] } });
  M.rocks = { low: 1, view: 14, tilt: 10, far: 'L', mat: [-70, 90], keys: [K(z(0, 278), .15, 1.1), K(z(0, 258), .25, 1.1)], arrows: [[[14, 68, 0], [32, 68, 0]], [[6, 68, 0], [-12, 68, 0]]] };
}
/* ---------- later steps, tests and dumbbells ---------- */
{
  const a = { hip: [12, 10, 0], tp: 180, tc: 180, hd: 171, lL: { t: 98, s: 2, fp: .7, f: 80 }, lR: { t: 98, s: 2, fp: .7, f: 80 }, aL: { u: -6, l: -2, ab: 8 }, aR: { u: -6, l: -2, ab: 8 } };
  const z = w(a, { tc: 158, hd: 146, lL: { t: 46, s: 42, fp: 1 }, lR: { t: 46, s: 42, fp: 1 }, aL: { u: 5, l: 6 }, aR: { u: 5, l: 6 } });
  M.hollowlong = { low: 1, dx: -14, zfix: { armR: 20 }, view: 12, tilt: 10, far: 'L', mat: [-100, 100], on: ['abs'], keys: [K(a, .6, 1.3), K(z, 3.2, 1.3)], arrows: [[[70, 78, 0], [82, 90, 0]]] };
}
{
  const leg = { t: -90, s: -90, f: 0, fp: .35, ab: 0, ab2: 0 }, sx = -5 + 46 * Math.cos(12.3 * RAD) + 11 * Math.sin(12.3 * RAD);
  const z = { phi: 12.3, hip: [-5, 28.8, 0], tp: 90, tc: 90, lL: leg, lR: leg, aL: { at: [sx, 5, 23], pole: [-1, -.3, -1] }, aR: { rel: [4, 6, 12], pole: [0, 0, 1] } };
  const a = w(z, { phi: 26, hip: [-4, 18, 0], lL: { ab: -20, ab2: -20 }, lR: { ab: 20, ab2: 20 } });
  M.sideplankfeet = { low: 1, view: -20, tilt: 15, mat: [-100, 92], on: ['sideL'], keys: [K(a, .7, 1.2), K(z, 3.4, 1.3)], arrows: [[[-6, 0, 34], [-6, 15, 34]]] };
}
M.stand = Object.assign({}, M.eyes, { eyesShut: false });
{
  const hang = { u: -90, l: -90, ab: 10, ab2: 8 }, k = M.lunge.keys.map((q) => Object.assign({}, q, { p: Object.assign({}, q.p, { aL: hang, aR: hang }) }));
  M.lungedb = Object.assign({}, M.lunge, { keys: k, db: ['L', 'R'], dbUp: 12, traceSvg: undefined });
}
{
  const a = w(up, { lL: { t: -88, s: -92, f: -13.5 }, lR: { t: 270, s: 270, f: 347, fp: 0 }, aL: { u: -90, l: -90, ab: 6 }, aR: { u: -90, l: -90, ab: 8 }, pin: { j: 'ankL', at: [-4, 6, -6.5] } });
  const z = w(a, { tp: 12, tc: 10, hd: 6, lL: { t: -78, s: -101 }, lR: { t: 190, s: 190, fp: .4, f: 270 } });
  M.leandb = { view: 14, tilt: 9, far: 'L', db: ['R'], dbUp: 12, on: ['thighL', 'gluteL', 'back'], keys: [K(a, .5, 2), K(z, 1, 1.7)], trace: [['ankR', 0, .05, 1]] };
}
{
  const k = M.onerise.keys.map((q) => Object.assign({}, q, { p: Object.assign({}, q.p, { aR: { u: -90, l: -90, ab: 8 } }) }));
  M.onerisedb = Object.assign({}, M.onerise, { keys: k, db: ['R'], dbUp: 12, traceSvg: undefined });
}

/* ---------- back on the wall: she looks to the left, so her right side is the far one ---------- */
{
  const arm = { u: -92, l: -88, ab: 7, ab2: 4 }, foot = (z) => ({ at: [-42, 6, z], f: -13.5, fp: 0, pole: [1, 0, 0] });
  const st = w(up, { yaw: 180, hip: [0, 76, 0], lL: foot(6.5), lR: foot(-6.5), aL: arm, aR: arm });
  const sit = w(st, { hip: [0, 47, 0] });
  M.wallsit = { view: -18, tilt: 9, far: 'R', dx: 12, wall: 3, on: ['thighL', 'thighR'], keys: [K(st, 1.1, 1.4), K(sit, 3.2, 1.3)], arrows: [[[-30, 118, 0], [-30, 96, 0]]] };
}

/* ---------- harder steps ---------- */
{
  const a = { hip: [-8, 10, 0], tp: 180, tc: 180, hd: 176, lL: { t: 0, s: 0, fp: 1 }, lR: { t: 0, s: 0, fp: 1 }, aL: { u: 180, l: 180, ab: 5 }, aR: { u: 180, l: 180, ab: 5 } };
  const z = w(a, { tp: 108, tc: 72, hd: 70, lL: { t: 62, s: 62 }, lR: { t: 62, s: 62 }, aL: { u: 40, l: 42 }, aR: { u: 40, l: 42 } });
  M.vups = { low: 1, view: 12, tilt: 10, far: 'L', dx: 6, box: '-130 -122 260 140', mat: [-108, 100], on: ['abs', 'thighR'], keys: [K(a, .5, .8), K(z, .45, 1)], trace: [['ankR', 0, .05, .95]] };
}
{
  const sx = 48, H = (s) => ({ at: [sx, 3, s * 15], pole: [-1, .2, s * .7] });
  const b = { hip: [3.5, 37.5, 0], tp: 14.5, tc: 14.5, hd: 8, lL: { t: 194.5, s: 194.5, f: -72, ab: 2 }, lR: { t: 194.5, s: 194.5, f: -72, ab: 2 }, aL: H(-1), aR: H(1) };
  const d = w(b, { hip: [2, 17.5, 0], tp: 1.5, tc: 1.5, hd: -2, lL: { t: 184, s: 184, f: -76 }, lR: { t: 184, s: 184, f: -76 } });
  M.pushups = { low: 1, view: 16, tilt: 11, far: 'L', mat: [-96, 84], on: ['abs', 'armR'], keys: [K(b, .4, 1.1), K(d, .15, .9)], arrows: [[[20, 74, 0], [20, 58, 0]]] };
}
{
  const S0 = M.sideplankfeet, z = S0.keys[1].p, lift = w(z, { lR: { t: -90, s: -90, f: 0, fp: .6, ab: 26, ab2: 26 } });
  M.sideplankleg = Object.assign({}, S0, { on: ['sideL', 'thighR'], keys: [S0.keys[0], K(z, .5, 1), K(lift, 2.8, 1), K(z, .2, 1.2)], arrows: [], traceSvg: undefined });
}
{
  const V = M.vsit, z = w(V.keys[1].p, { tp: 116, tc: 108, lL: { t: 44, s: 42, fp: 1 }, lR: { t: 44, s: 42, fp: 1 }, aL: { u: 4, l: 8 }, aR: { u: 4, l: 8 } });
  M.vsitlong = Object.assign({}, V, { dx: -8, box: '-130 -122 260 140', keys: [V.keys[0], K(z, 2.8, 1.2)], traceSvg: undefined });
}

/* ---------- the steps under each drawing ---------- */
// say: 2 to 4 short steps that all stay on the page. lit: the step that lights up, for every key of the drawing: while she stays, then while she moves.
// A step that lights up for less than a second only flashes, so quick parts share one step. tips: she holds one position or keeps walking, so the lines have no order: no numbers and no light.
const STEPS = {
  deadbug: { lit: [0, 0, 0, 1, 0, 0, 0, 1], say: ['Lower one arm and the other leg', 'Back to the middle, low back down'] },
  birddog: { lit: [0, 0, 1, 2, 0, 0, 1, 2], say: ['Reach out one arm and the other leg', 'Hold, hips level', 'Back to hands and knees'] },
  sidelift: { lit: [0, 0, 0, 1], say: ['Lift the top leg, toes forward', 'Lower slowly'] },
  stand: { tips: true, say: ['Look at one spot', 'Hold still, small wobbles are fine'] },
  passe: { lit: [0, 0, 1, 2], say: ['Slide the toes up to the knee', 'Hold, hips level', 'Slide the toes down slowly'] },
  hollow: { lit: [0, 0, 1, 2], say: ['Curl up, shoulders off the mat', 'Hold, low back on the mat', 'Roll down slowly'] },
  hollowlong: { lit: [0, 0, 1, 2], say: ['Curl up, then make your legs long', 'Hold, low back on the mat', 'Bend the knees, roll down'] },
  vups: { lit: [1, 0, 0, 1], say: ['Fold up, hands to the feet', 'Go down slowly, lie long'] },
  arch: { lit: [0, 0, 1, 2], say: ['Lift your arms and legs a little', 'Hold and look at the mat', 'Lower slowly'] },
  pushups: { lit: [1, 0, 0, 1], say: ['Go down slowly, nose close to the mat', 'Push up, one long line'] },
  sideplank: { lit: [0, 0, 1, 2], say: ['Lift the hips', 'Hold, straight from knees to head', 'Lower slowly'] },
  sideplankfeet: { lit: [0, 0, 1, 2], say: ['Lift the hips', 'Hold, straight from feet to head', 'Lower slowly'] },
  sideplankleg: { lit: [0, 0, 1, 1, 2, 3, 3, 3], say: ['Lift the hips', 'Lift the top leg', 'Hold, top leg up', 'Leg down, then lower slowly'] },
  taps: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['One hand taps the other shoulder', 'Now the other hand, hips stay still'] },
  bridge: { lit: [0, 0, 1, 2], say: ['Press through the heel, hips up', 'Hips level, thighs side by side', 'Lower slowly'] },
  plank: { lit: [0, 0, 1, 2], say: ['Lift the knees', 'Hold one straight line, keep breathing', 'Knees down'] },
  passetoe: { lit: [0, 0, 1, 2], say: ['Knee straight, then rise', 'Hold, hips level', 'Lower the heel slowly'] },
  onerise: { lit: [0, 0, 1, 1], say: ['Go up as high as you can', 'Knee straight, then lower slowly'] },
  lunge: { lit: [0, 0, 1, 1], say: ['Step back and lower', 'Front heel down, then push back up'] },
  lean: { lit: [0, 0, 1, 2], say: ['Tip over as one piece', 'Flat back, hips square', 'Stand up tall'] },
  leglifts: { lit: [0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2], say: ['To the front, lower slowly', 'To the side, seen from the front', 'To the back, seen from the side'] },
  squatjump: { lit: [2, 0, 0, 0, 0, 1, 1, 2], say: ['Bend the knees, jump up long', 'Land quietly, knees over toes', 'Stand up tall'] },
  hopfreeze: { lit: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2], say: ['Bend a little, hop to the next dot', 'Land on the same foot, knee soft', 'Freeze'] },
  wallsit: { lit: [0, 0, 1, 2], say: ['Slide down, thighs level', 'Hold, knees over the heels', 'Push through the heels, slide up'] },
  arabesque: { lit: [0, 0, 1, 2], say: ['Lift one leg back slowly', 'Hold, chest up, both knees straight', 'Lower slowly'] },
  halfturn: { lit: [0, 0, 1, 1, 2, 2, 0, 0, 1, 1, 2, 2], say: ['Rise high on your toes', 'Stay high and turn half way round', 'Freeze, then lower the heel'] },
  throwcatch: { lit: [1, 0, 0, 0, 1, 1], say: ['Push the ball up softly, watch it', 'Catch it quietly, stand still'] },
  eyes: { tips: true, say: ['Stand tall', 'Hold still, small wobbles are fine'] },
  tiptoe: { tips: true, say: ['Small quiet steps', 'Heels stay high', 'The ball rests on the open palm'] },
  vsit: { lit: [0, 0, 1, 2], say: ['Lean back, feet up', 'Hold, long back', 'Feet down'] },
  vsitlong: { lit: [0, 0, 1, 2], say: ['Lean back, make your legs long', 'Hold, long back', 'Bend the knees, feet down'] }
};
