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
/* ---------- the drawings of the collection that came later ---------- */
{ // low lunge: the hips go forward and down, the back knee stays
  const th = (s) => ({ pole: [-.4, -1, .5 * s] }), a = { hip: [0, 47, 0], tp: 90, tc: 90, hd: 90, lL: { at: [52, 7, -6.5], f: -13.5, fp: 0, pole: [1, .3, 0] }, lR: { t: 270, s: 180, fp: 1 }, aL: { at: [37, 62, -5], ...th(-1) }, aR: { at: [35, 62, 5], ...th(1) } };
  const z = w(a, { hip: [25.5, 38.5, 0], tp: 92, tc: 93, lR: { t: 231, s: 180.5 }, aL: { at: [56, 59, -5] }, aR: { at: [54, 59, 5] } });
  M.lowlunge = { view: 14, tilt: 9, far: 'L', dx: -16, mat: [-70, 92], on: ['thighR'], keys: [K(a, .7, 1.8), K(z, 3.2, 1.6)], arrows: [[[-46, 60, 0], [-26, 54, 0]]] };
}
{ // half split and front split
  const H = (x, y, s) => ({ at: [x, y, s * 17], pole: [-1, .2, s * .5] });
  const a = { hip: [0, 46, 0], tp: 12, tc: 6, hd: 14, lL: { t: 270, s: 180, fp: 1 }, lR: { t: -28.4, s: -28.4, f: 62, fp: 0 }, aL: H(48, 4, -1), aR: H(48, 4, 1) };
  const z = w(a, { hip: [-3, 46, 0], tp: -4, tc: -13, hd: -14, lL: { t: 274 }, lR: { t: -28.4, s: -28.4, f: 66 }, aL: H(68, 4, -1), aR: H(68, 4, 1) });
  M.halfsplit = { low: 1, view: 14, tilt: 10, far: 'L', dx: -12, mat: [-60, 100], on: ['thighR'], keys: [K(a, .7, 1.6), K(z, 3.2, 1.5)], arrows: [[[74, 98, 0], [90, 86, 0]]] };
  const b = w(a, { hip: [0, 46, 0] }), m = w(a, { hip: [-2, 30, 0], tp: 33, tc: 30, hd: 40, lL: { t: 213, s: 181 }, lR: { t: -16.3, s: -16.3, f: 68 }, aL: H(38, 4, -1), aR: H(38, 4, 1) }), y = w(a, { hip: [-4, 13, 0], tp: 62, tc: 58, hd: 68, lL: { t: 184, s: 181 }, lR: { t: -4.4, s: -4.4, f: 74 }, aL: H(27, 4, -1), aR: H(27, 4, 1) });
  M.frontsplit = { low: 1, view: 14, tilt: 10, far: 'L', dx: -4, mat: [-108, 104], on: ['thighR', 'thighL'], keys: [K(b, .6, 1.2), K(m, 0, 1.3), K(y, 3, 1.3), K(m, 0, 1.2)], arrows: [[[-30, 66, 0], [-30, 46, 0]]] };
}
{ // straddle sit
  const H = (x, s) => ({ at: [x, 3, s * 9], pole: [-.3, .4, s] }), leg = { t: 0, s: 0, ab: 56, ab2: 56, f: 72, fa: 0, fp: 0 };
  const a = { hip: [-16, 10, 0], tp: 92, tc: 90, hd: 90, lL: leg, lR: leg, aL: H(8, -1), aR: H(8, 1) }, z = w(a, { tp: 52, tc: 36, hd: 40, aL: H(44, -1), aR: H(44, 1) });
  M.straddle = { low: 1, view: 76, tilt: 22, dx: 0, box: '-130 -94 260 126', mat: [-34, 66], matZ: 84, on: ['thighL', 'thighR'], keys: [K(a, .7, 1.6), K(z, 3.2, 1.5)], arrows: [[[-16, 86, 42], [-16, 68, 42]]] };
}
{ // puppy stretch
  const H = (x, s) => ({ at: [x, 2, s * 11], pole: [-.3, .6, s * .5] }), a = { hip: [2, 48, 0], tp: 0, tc: 0, hd: -4, lL: { t: 270, s: 180, fp: 1 }, lR: { t: 270, s: 180, fp: 1 }, aL: H(48, -1), aR: H(48, 1) };
  const z = w(a, { tp: -16, tc: -36, hd: -26, aL: H(85, -1), aR: H(85, 1) });
  M.puppy = { low: 1, view: 14, tilt: 10, far: 'L', dx: -14, mat: [-64, 104], on: ['back', 'armR'], keys: [K(a, .7, 1.7), K(z, 3.2, 1.6)], arrows: [[[42, 100, 0], [42, 82, 0]]] };
}
{ // big kicks, lying
  const a = { hip: [-6, 10, 0], tp: 180, tc: 180, hd: 172, lL: { t: 0, s: 0, fp: 1 }, lR: { t: 0, s: 0, fp: 1 }, aL: { u: 0, l: 0, ab: 84, ab2: 86 }, aR: { u: 0, l: 0, ab: 84, ab2: 86 } }, z = w(a, { lR: { t: 100, s: 101 } });
  M.bigkicks = { low: 1, view: 14, tilt: 12, far: 'L', dx: 4, box: '-130 -122 260 140', mat: [-106, 100], on: ['thighR', 'abs'], keys: [K(a, .55, .8), K(z, .22, 2)], trace: [['ankR', 0]] };
}
{ // wall angels, seen from the front with the wall behind her
  const leg = { t: -90, s: -90, f: -13.5, fa: 10 }, arm = (u, l) => ({ u: -90, l: -90, ab: u, ab2: l }), a = w(up, { hip: [0, 87.5, 0], lL: leg, lR: leg, aL: arm(78, 178), aR: arm(78, 178) }), z = w(a, { aL: arm(150, 168), aR: arm(150, 168) });
  M.wallangels = { view: 90, tilt: 9, back: 1, on: ['armL', 'armR'], keys: [K(a, .7, 2), K(z, .7, 2)], trace: [['handR', 0, .08, 1, -11, 0], ['handL', 0, .08, 1, 11, 0]] };
}
{ // plié and rise: she faces us, one hand on the wall beside her
  const leg = (s, y) => ({ at: [-s * 4, y, 1], pole: [.45, 0, s], f: -13.5, fa: 52, fp: 0 }), b = (hy, ay, f, arm) => w(up, { yaw: -90, hip: [0, hy, 0], lL: { ...leg(-1, ay), f }, lR: { ...leg(1, ay), f }, aL: { at: [42, hy + 24, 4], pole: [0, -1, -.3] }, aR: { u: -90, l: -90, ab: arm, ab2: arm + 6 } });
  const a = b(87.6, 6, -13.5, 26), dn = b(66, 6, -13.5, 52), hi = b(98.4, 16.5, -60, 62);
  M.plierise = { view: 0, tilt: 9, wall: 45, dx: -4, on: ['thighL', 'thighR', 'calfL', 'calfR'], keys: [K(a, .4, 1.5), K(dn, .3, 1.5), K(a, 0, 1.1), K(hi, .9, 1.4)], arrows: [[[-78, 96, 0], [-78, 74, 0], [0, 1, 7]], [[-78, 74, 0], [-78, 96, 0], [2, 3, 4, 5, 6]]] };
}
{ // body wave: from the knees up to the head
  const F = { at: [0, 6, 0], f: -13.5, fp: 0, pole: [1, 0, 0] }, feet = (y, f) => ({ lL: { ...F, at: [0, y, -6.5], f }, lR: { ...F, at: [0, y, 6.5], f } });
  const a = w(up, { hip: [-13, 78, 0], tp: 66, tc: 38, hd: 6, aL: { u: -80, l: -70 }, aR: { u: -80, l: -70 } }, feet(6, -13.5)), k = w(a, { hip: [5, 77, 0], tp: 92, tc: 46, hd: 8, aL: { u: -104, l: -96 }, aR: { u: -104, l: -96 } }), h = w(a, { hip: [15, 82, 0], tp: 118, tc: 82, hd: 40, aL: { u: -128, l: -118 }, aR: { u: -128, l: -118 } }), c = w(a, { hip: [8, 86, 0], tp: 104, tc: 110, hd: 96, aL: { u: -60, l: -40 }, aR: { u: -60, l: -40 } }), z = w(a, { hip: [0, 96.5, 0], tp: 90, tc: 92, hd: 96, aL: { u: 62, l: 74 }, aR: { u: 62, l: 74 } }, feet(16.5, -60));
  M.bodywave = { view: 12, tilt: 9, far: 'L', on: ['back', 'abs'], keys: [K(a, .7, .8), K(k, 0, .7), K(h, 0, .7), K(c, 0, .8), K(z, 1.2, 1.5)], arrows: [[[58, 40, 0], [58, 62, 0]]] };
}
{ // full turn on toes, with the eyes on one spot
  const round = (s) => ({ rel: [26, 34, s * 7], pole: [0, -.25, s] }), free = { rel: [3, -28.5, 11], pole: [0.1, 0, 1], f: -13.5, fa: 25, fp: 1 };
  const t = w(up, { lL: { t: -90, s: -90, f: -62, fa: 0 }, lR: free, aL: round(-1), aR: round(1), yaw: 0, hy: 0, hd: 90, pin: { j: 'toeL', at: [0, 2.5, -4] } });
  const prep = w(t, { lL: { t: -64, s: -108, f: -13.5 }, lR: { rel: [-30, -73.5, 7], pole: [1, 0, .3], f: -40, fa: 10, fp: 0 }, aR: { rel: [4, 34, 40], pole: [0, -.25, 1] } });
  const at = (p, y, hy) => w(p, { yaw: y, hy });
  M.fullturn = { view: 62, tilt: 9, on: ['calfL', 'thighL'], zfix: { legR: 6 }, keys: [K(at(prep, 0, 0), .9, .5), K(at(t, -60, 60), 0, .35, { lin: 1 }), K(at(t, -160, 80), 0, .3, { lin: 1 }), K(at(t, -270, -70), 0, .35, { lin: 1 }), K(at(t, -360, 0), 1.3, .8, { to: at(prep, -360, 0) })] };
}
{ // chaîné turns: small steps along a line, the head turns last and arrives first
  const round = (s) => ({ rel: [25, 30, s * 7], pole: [0, -.25, s] }), legs = (d) => ({ lL: { t: -90, s: -90, ab: d, ab2: d, f: -62, fa: 0 }, lR: { t: -90, s: -90, ab: d, ab2: d, f: -62, fa: 0 } }), p = (y, hy, d, fl) => w(up, { hip: [0, 99, 0], yaw: y, hy, hd: 90, fl, aL: round(-1), aR: round(1) }, legs(d));
  M.chaines = { view: 14, tilt: 9, seams: 56, on: ['calfL', 'calfR'], keys: [K(p(0, 0, 0, 0), .1, .5, { lin: 1 }), K(p(-90, 90, 5, 14), 0, .5, { lin: 1 }), K(p(-180, 120, 0, 28), 0, .5, { lin: 1 }), K(p(-270, -60, 5, 42), 0, .5, { lin: 1, to: p(-360, 0, 0, 56) })] };
}
{ // pointed jumps
  const F = (y, f, fp) => ({ lL: { at: [0, y, -5], f, fp, pole: [1, 0, 0] }, lR: { at: [0, y, 5], f, fp, pole: [1, 0, 0] } }), arm = (u, l) => ({ aL: { u, l, ab: 7 }, aR: { u, l, ab: 7 } });
  const lo = w(up, { hip: [-8, 76, 0], tp: 80, tc: 83, hd: 90 }, F(6, -13.5, 0), arm(-118, -98)), hi = w(up, { hip: [1, 113.4, 0], tp: 90, tc: 90, hd: 92 }, F(31.5, -60, 1), arm(-76, -66));
  M.pointjumps = { view: 15, tilt: 9, far: 'L', mat: [-46, 56], on: ['calfR', 'calfL', 'footR'], keys: [K(lo, .12, .34), K(hi, .06, .34)], arrows: [[[-28, 6, 8], [-28, 28, 8]]] };
}
{ // jumps from side to side over a line
  const p = (x, y, hy, t, f, fp) => w(up, { yaw: -90, hip: [x, hy, 0], tp: t, tc: t + 3, hd: 90, lL: { at: [x + 5, y, 0], f, fp, pole: [1, 0, -.15] }, lR: { at: [x - 5, y, 0], f, fp, pole: [1, 0, .15] }, aL: { u: -76, l: -20, ab: 24, ab2: 20 }, aR: { u: -76, l: -20, ab: 24, ab2: 20 } });
  M.sidejumps = { view: 0, tilt: 12, mat: [-62, 62], lines: [[0, -26, 0, 26]], on: ['calfL', 'calfR'], keys: [K(p(-24, 6, 76, 78, -13.5, 0), .1, .22), K(p(0, 20, 98, 86, -45, .7), 0, .22), K(p(24, 6, 76, 78, -13.5, 0), .1, .22), K(p(0, 20, 98, 86, -45, .7), 0, .22)], arrows: [[[-58, 40, 0], [-78, 40, 0]], [[58, 40, 0], [78, 40, 0]]] };
}
{ // standing long jump: the floor slides by, so she stays in the picture
  const F = (x, y, f, fp) => ({ lL: { at: [x, y, -7], f, fp, pole: [1, 0, 0] }, lR: { at: [x, y, 7], f, fp, pole: [1, 0, 0] } }), arm = (u, l) => ({ aL: { u, l, ab: 7 }, aR: { u, l, ab: 7 } });
  const st = w(up, { hip: [0, 87.5, 0], fl: 0 }, F(0, 6, -13.5, 0), arm(-90, -84)), cr = w(st, { hip: [-18, 58, 0], tp: 52, tc: 54, hd: 66 }, arm(-170, -160)), go = w(st, { hip: [18, 96, 0], tp: 72, tc: 78, hd: 84, fl: 22 }, F(-26, 24, -62, .9), arm(36, 44)), fly = w(st, { hip: [6, 92, 0], tp: 74, tc: 78, hd: 84, fl: 84 }, F(34, 34, 0, .1), arm(20, 26)), ld = w(st, { hip: [-22, 52, 0], tp: 56, tc: 60, hd: 72, fl: 120 }, arm(-6, 4)), s2 = w(st, { fl: 120 });
  M.longjump = { view: 15, tilt: 9, far: 'L', dx: -4, seams: 120, on: ['thighR', 'thighL', 'calfR'], keys: [K(st, .5, .9), K(cr, .25, .3), K(go, 0, .34, { lin: 1 }), K(fly, 0, .26), K(ld, .9, .9, { to: s2 })] };
}
{ // cross-over steps along a line
  const p = (xl, yl, xr, yr, zr, fl) => w(up, { yaw: -90, hip: [(xl + xr) / 2 * .5, 85, 0], fl, hd: 90, lL: { at: [xl, yl, 0], pole: [1, 0, -.1], f: -13.5, fa: 0, fp: 0 }, lR: { at: [xr, yr, zr], pole: [1, 0, .1], f: -13.5, fa: 0, fp: 0 }, aL: armSide, aR: armSide });
  const k = (a, b, which) => K(a, .05, .62, { arc: { [which + '.at']: [0, 12, 0] }, ...(b ? { to: b } : {}) });
  M.crosssteps = { view: 0, tilt: 14, seams: 36, lines: [[-130, 0, 130, 0]], on: ['thighL', 'thighR'], keys: [k(p(18, 6, -18, 6, 0, 0), null, 'lR'), k(p(-18, 6, 18, 6, 13, 36), null, 'lL'), k(p(18, 6, -18, 6, 0, 72), null, 'lR'), k(p(-18, 6, 18, 6, -13, 108), p(18, 6, -18, 6, 0, 144), 'lL')] };
}
{ // jacks in two rhythms: the feet out and in each jump, the arms need two jumps to go up
  const p = (ab, arm) => w(up, { hip: [0, 87.5 - (ab > 10 ? 9 : 0), 0], hd: 90, lL: { t: -90, s: -90, ab, ab2: ab, f: -13.5, fa: ab }, lR: { t: -90, s: -90, ab, ab2: ab, f: -13.5, fa: ab }, aL: { u: -90, l: -90, ab: arm, ab2: arm }, aR: { u: -90, l: -90, ab: arm, ab2: arm } }), j = (a) => K(a, .1, .42, { arc: { hip: [0, 9, 0] } });
  M.jacks = { view: 90, tilt: 9, on: ['calfL', 'calfR'], keys: [j(p(2, 10)), j(p(26, 84)), j(p(2, 164)), j(p(26, 84))] };
}
{ // exercise bike. C: the crank, its length, the height of the seat and of the bars
  const C = [6, 30, 13, 76, 104], foot = (deg, k) => { const c = deg * RAD + (k < 0 ? Math.PI : 0); return { at: [C[0] + C[2] * Math.cos(c) - 9, C[1] + C[2] * Math.sin(c) + 9, k * 7], f: -8, fp: 0, pole: [1, .4, 0] }; };
  const p = (deg) => w(up, { hip: [-16, 86, 0], tp: 74, tc: 66, hd: 82, crank: deg, lL: foot(deg, -1), lR: foot(deg, 1), aL: { at: [31, 111, -9], pole: [0, -1, -.4] }, aR: { at: [31, 111, 9], pole: [0, -1, .4] } });
  const n = 12; M.bike = { view: 10, tilt: 6, far: 'L', dx: -6, bike: C, on: ['thighR', 'calfR'], keys: Array.from({ length: n }, (_, i) => K(p(-30 * i), 0, .11, { lin: 1, to: p(-30 * (i + 1)) })) };
}
{ // fast and slow: quick low steps, then a slow walk on the spot
  const base = { tp: 86, tc: 87, hd: 90 }, foot = (x, y, f, s) => ({ at: [x, y, s * 6.5], f, fp: 0, pole: [1, 0, 0] }), arm = (f, k) => f ? { u: -90 + 28 * k, l: -62 + 80 * k, ab: 4 } : { u: -90 - 38 * k, l: -70 + 30 * k, ab: 4 };
  const q = (r, hy, k, high) => w(base, { hip: [0, hy, 0], lR: r ? foot(-4, high, -40, 1) : foot(0, 6, -13.5, 1), lL: r ? foot(0, 6, -13.5, -1) : foot(-4, high, -40, -1), aR: arm(!r, k), aL: arm(r, k) });
  const fast = Array.from({ length: 10 }, (_, i) => K(q(i % 2, 85, 1, 20), 0, .17, { arc: { hip: [0, 3, 0] } })), slow = Array.from({ length: 4 }, (_, i) => K(q(i % 2, 86.5, .35, 16), .1, .75));
  M.fastslow = { view: 15, tilt: 9, far: 'L', mat: [-46, 56], on: ['calfR', 'thighR'], keys: [...fast, ...slow] };
}
{ // the ball rolls from hand to hand over the arms and the chest
  const leg = { t: -90, s: -90, f: -13.5, fa: 12 }, p = (tilt, roll) => w(up, { hip: [0, 87.5, 0], tp: 90, tc: 91, hd: 95, lL: leg, lR: leg, aR: { u: -90, l: -90, ab: 90 + tilt, ab2: 94 + tilt }, aL: { u: -90, l: -90, ab: 90 - tilt, ab2: 94 - tilt }, roll });
  M.armroll = { view: 90, tilt: 9, dx: 0, zfix: { ball: 40 }, on: ['armR', 'armL', 'back'], keys: [K(p(-4, 0), .6, .6), K(p(9, 0), 0, 1.7), K(p(9, 1), .1, .6), K(p(-4, 1), .5, .6), K(p(-9, 1), 0, 1.7), K(p(-9, 0), .1, .6, { to: p(-4, 0) })] };
}
{ // figure eight with the ball on the open palm
  const H = (x, y, z, px, py, pz) => ({ aR: { at: [x, y, z], pole: [px, py, pz] } }), b = w(up, { hip: [0, 87.5, 0], hd: 90, lL: { t: -90, s: -90, f: -13.5, ab: 5, ab2: 5 }, lR: { t: -90, s: -90, f: -13.5, ab: 5, ab2: 5 }, aL: { u: -90, l: -90, ab: 62, ab2: 74 }, ballOn: 'R' });
  const q = [H(40, 112, 12, 0, -1, .4), H(16, 100, 6, -.4, -1, .8), H(-20, 104, 26, 0, .2, 1), H(-8, 112, 54, .4, -.6, .4), H(34, 128, 34, 0, -1, .6), H(16, 176, 14, .8, 0, 1), H(-22, 172, 24, 0, .3, 1), H(-2, 142, 56, 0, -1, .3)].map((h) => w(b, h));
  M.figure8 = { view: 40, tilt: 9, dx: -4, zfix: { ball: 6 }, on: ['armR', 'back'], keys: q.map((x, i) => K(x, 0, i === 4 || i === 7 ? .7 : .55, { lin: 1 })) };
}
{ // skipping
  const p = (y, hy, rope, f, fp) => w(up, { hip: [0, hy, 0], tp: 87, tc: 88, hd: 90, lL: { at: [0, y, -5], f, fp, pole: [1, 0, 0] }, lR: { at: [0, y, 5], f, fp, pole: [1, 0, 0] }, aL: { at: [13, 96, -25], pole: [-1, -.4, -.3] }, aR: { at: [13, 96, 25], pole: [-1, -.4, .3] }, rope });
  const a = p(6, 84, -130, -13.5, 0), up1 = p(17, 97, 0, -45, .7), b = p(6, 84, 55, -13.5, 0); // it starts with the rope behind the heels
  M.skipping = { view: 58, tilt: 9, far: 'L', mat: [-50, 50], matZ: 52, box: '-145 -212 290 230', on: ['calfR', 'calfL'], keys: [K(b, 0, .55, { lin: 1 }), K(p(6, 84, 290, -13.5, 0), 0, .17, { lin: 1, to: p(17, 97, 360, -45, .7) }), K(up1, 0, .13, { lin: 1 })] };
  const r = (s, rope, y1, y2, hy, fl) => w(a, { hip: [0, hy, 0], tp: 84, tc: 86, rope, fl, lR: s > 0 ? { at: [18, y1, 6.5], f: -13.5, fp: 0 } : { at: [-22, y2, 6.5], f: -60, fp: .3 }, lL: s > 0 ? { at: [-22, y2, -6.5], f: -60, fp: .3 } : { at: [18, y1, -6.5], f: -13.5, fp: 0 } });
  const mid = (s, rope, fl) => w(a, { hip: [0, 95, 0], tp: 84, tc: 86, rope, fl, lR: s > 0 ? { at: [10, 32, 6.5], f: -30, fp: .2 } : { at: [-8, 15, 6.5], f: -50, fp: .6 }, lL: s > 0 ? { at: [-8, 15, -6.5], f: -50, fp: .6 } : { at: [10, 32, -6.5], f: -30, fp: .2 } });
  M.runskips = { view: 40, tilt: 9, far: 'L', seams: 70, box: '-145 -212 290 230', on: ['calfR', 'calfL', 'thighR'], keys: [K(r(1, 120, 6, 22, 85, 26), 0, .36, { lin: 1, to: mid(-1, 360, 70) }), K(mid(-1, 0, 70), 0, .22, { lin: 1 }), K(r(-1, 120, 6, 22, 85, 96), 0, .36, { lin: 1, to: mid(1, 360, 140) }), K(mid(1, 0, 0), 0, .22, { lin: 1 })] };
}
{ // the hoop turns round the hand, upright in front of her
  const R = 33, hand = [43, 130, 9], p = (deg) => { const t = deg * RAD, c = -Math.cos(t), z = Math.sin(t); return w(up, { hip: [0, 87.5, 0], hd: 90, lL: { t: -90, s: -90, f: -13.5, ab: 4, ab2: 4 }, lR: { t: -90, s: -90, f: -13.5, ab: 4, ab2: 4 }, aL: { u: -90, l: -90, ab: 60, ab2: 74 }, aR: { at: [hand[0], hand[1] - 1.5 * c, hand[2] - 1.5 * z], pole: [0, -1, .5] }, hoop: { c: [hand[0], hand[1] + (R - 4) * c, hand[2] + (R - 4) * z], a: [0, 1, 0], b: [0, 0, 1], r: R } }); }, n = 12;
  M.hoopspin = { view: 52, tilt: 9, far: 'L', dx: -22, hoopUp: 45, on: ['armR'], keys: Array.from({ length: n }, (_, i) => K(p(30 * i), 0, .1, { lin: 1, to: p(30 * (i + 1)) })) };
}
{ // the hoop rolls away and comes back
  const R = 36, hoop = (x, y) => ({ hoop: { c: [x, y || R + 2, 22], a: [1, 0, 0], b: [0, 1, 0], r: R } }), b = w(up, { hip: [-2, 84, 0], tp: 80, tc: 78, hd: 86, lL: { at: [20, 6, -6.5], f: -13.5, pole: [1, 0, 0] }, lR: { at: [-24, 7, 6.5], f: -16, pole: [1, 0, 0] }, aL: { u: -86, l: -80, ab: 40, ab2: 50 } });
  const a = w(b, hoop(10), { aR: { at: [12, 80, 22], pole: [-1, -.3, .5] } }), push1 = w(b, hoop(44), { hip: [4, 82, 0], tp: 70, tc: 68, aR: { at: [44, 92, 20], pole: [-.3, -1, .4] } }), far1 = w(b, hoop(92), { aR: { at: [38, 110, 18], pole: [-.3, -1, .4] } });
  M.hooproll = { view: 12, tilt: 9, far: 'L', dx: -42, hoopUp: 13, on: ['armR'], keys: [K(a, .6, .6), K(push1, 0, .9), K(far1, .1, 1.1), K(push1, 0, .7)], arrows: [[[70, 100, 22], [92, 100, 22]]] };
}
{ // the hoop is thrown low and caught with a long arm
  const R = 34, hoop = (x, y) => { return { hoop: { c: [x, y, 20], a: [1, 0, 0], b: [0, 1, 0], r: R } }; }, b = w(up, { hip: [0, 87.5, 0], hd: 90, lL: { t: -90, s: -90, f: -13.5, ab: 4, ab2: 4 }, lR: { t: -90, s: -90, f: -13.5, ab: 4, ab2: 4 }, aL: { u: -88, l: -86, ab: 50, ab2: 62 } }), arm = (x, y) => ({ aR: { at: [x, y, 20], pole: [-.2, -1, .6] } });
  const low = w(b, arm(-6, 90), hoop(-11, 57)), back = w(b, arm(-26, 96), hoop(-45, 69)), rel = w(b, arm(38, 142), hoop(70, 150), { hd: 96 }), top = w(b, arm(33, 150), hoop(74, 192), { hd: 106 });
  M.hooptoss = { view: 12, tilt: 8, far: 'L', dx: -18, box: '-145 -232 290 250', hoopUp: 13, on: ['armR'], keys: [K(low, .6, .5), K(back, 0, .6), K(rel, 0, .5), K(top, 0, .5), K(rel, .5, .8)] };
}
Object.assign(STEPS, {
  lowlunge: { lit: [0, 0, 1, 2], say: ['Bottom under, hips slide forward', 'Hold, body tall, keep breathing', 'Back up slowly'] },
  halfsplit: { lit: [0, 0, 1, 2], say: ['Walk the hands forward, back long', 'Hold, chest goes to the toes', 'Walk the hands back'] },
  frontsplit: { lit: [0, 0, 0, 0, 1, 2, 2, 2], say: ['Slide apart slowly, hands hold you', 'Hold, hips face the front', 'Push up with the hands'] },
  straddle: { lit: [0, 0, 1, 2], say: ['Tip from the hips, back long', 'Hold, kneecaps up', 'Walk the hands back'] },
  puppy: { lit: [0, 0, 1, 2], say: ['Walk the hands forward', 'Hold, chest sinks, arms long', 'Walk the hands back'] },
  bigkicks: { lit: [1, 0, 0, 1], say: ['Kick one straight leg up fast', 'Lower it slowly, other leg still'] },
  wallangels: { lit: [0, 0, 1, 1], say: ['Slide the arms up the wall', 'Slide down, ribs down'] },
  plierise: { lit: [0, 0, 0, 1, 1, 1, 2, 2], say: ['Bend, knees over the toes', 'Straight legs, then rise high', 'Lower the heels slowly'] },
  bodywave: { lit: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2], say: ['Knees go forward, then the hips', 'Chest, then the head comes up', 'Long, then round and down'] },
  fullturn: { lit: [0, 0, 1, 1, 1, 1, 1, 1, 2, 2], say: ['Push off from both feet', 'One full turn, eyes find the spot', 'Hold high, then land softly'] },
  chaines: { tips: true, say: ['Two small steps make one turn', 'Feet close, high on the toes', 'The eyes stay on the spot ahead'] },
  pointjumps: { tips: true, say: ['Push off through the toes', 'Point them in the air', 'Land softly, knees bend'] },
  sidejumps: { tips: true, say: ['Both feet together', 'Small quick jumps over the line', 'Land quietly'] },
  longjump: { lit: [0, 0, 1, 1, 1, 1, 1, 1, 2, 2], say: ['Bend, swing the arms back', 'Swing forward and jump far', 'Soft knees, then stand up'] },
  crosssteps: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Cross in front, step to the side', 'Cross behind, step to the side'] },
  jacks: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Out and in, arms up in two jumps', 'Out and in, arms down in two'] },
  bike: { tips: true, say: ['Sit tall, loose shoulders', 'Round, even pedal strokes', 'You can still talk'] },
  fastslow: { lit: [...Array(20).fill(0), ...Array(8).fill(1)], say: ['Quick, low steps on the spot', 'Slow steps, long breath out'] },
  armroll: { lit: [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1], say: ['It rolls over the arms and chest', 'Tip the arms, it rolls back'] },
  figure8: { lit: [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1], say: ['Under the arm, palm looks up', 'Round over the head, back in front'] },
  skipping: { tips: true, say: ['Turn from the wrists', 'Small quiet jumps, feet together', 'Elbows stay close'] },
  runskips: { tips: true, say: ['One step for every turn', 'Land on the front of the foot', 'Hands stay at the hips'] },
  hoopspin: { tips: true, say: ['Small circles from the wrist', 'Arm straight, hoop flat', 'Fingers together'] },
  hooproll: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Push it away, spin it backward', 'It rolls back, the hand takes it'] },
  hooptoss: { lit: [0, 0, 0, 0, 1, 1, 1, 1, 2, 2], say: ['Swing back', 'Swing up, let go at eye height', 'Catch with a long arm'] }
});
/* ---------- more for the floor, legs and back ---------- */
const sitUp = { hip: [-34, 10, 0], tp: 102, tc: 96, hd: 92, lL: { t: 0, s: 0, f: 84, fp: .1 }, lR: { t: 0, s: 0, f: 84, fp: .1 }, aL: { at: [-64, 4, -15], pole: [-1, .2, -.3] }, aR: { at: [-64, 4, 15], pole: [-1, .2, .3] } };
const soles = (x, y, z, f, fp) => ({ lL: { at: [x, y, -z], f: f === undefined ? -13.5 : f, fp: fp || 0, pole: [1, 0, 0] }, lR: { at: [x, y, z], f: f === undefined ? -13.5 : f, fp: fp || 0, pole: [1, 0, 0] } });
const hangs = { aL: { u: -92, l: -86, ab: 8 }, aR: { u: -92, l: -86, ab: 8 } };
{ // bicycle
  const arm = (s, k) => ({ at: [-47, 34, s * 13], pole: [.2 + k, .5, s] }), leg = (bent) => bent ? { t: 112, s: 14, fp: .7, f: 80 } : { t: 20, s: 17, fp: 1, f: 80 };
  const p = (r) => ({ hip: [12, 10, 0], tp: 176, tc: 150, hd: 138, tw: r ? 24 : -24, lL: leg(!r), lR: leg(r), aL: arm(-1, 0), aR: arm(1, 0) });
  M.bicycle = { low: 1, view: 20, tilt: 12, far: 'L', dx: -6, zfix: { armR: 20 }, mat: [-100, 104], on: ['abs'], keys: [K(p(true), .45, .8), K(p(false), .45, .8)], trace: [] };
}
{ // bear hold
  const H = (s) => ({ at: [48, 3, s * 12], pole: [-1, 0, 0] }), L = (s) => ({ at: [-36, 15.5, s * 6.5], f: -72, fp: 0, pole: [1, -1, 0] }), a = { hip: [2, 46.5, 0], tp: 2, tc: 2, hd: -4, lL: L(-1), lR: L(1), aL: H(-1), aR: H(1) }, z = w(a, { hip: [4, 53, 0], tp: -4, tc: -5, hd: -8 });
  M.bearhold = { low: 1, view: 14, tilt: 10, far: 'L', dx: -4, mat: [-62, 84], on: ['abs', 'thighR', 'armR'], keys: [K(a, .7, 1.1), K(z, 3.4, 1.1)], arrows: [[[24, 5, 0], [24, 21, 0]]] };
}
{ // squat
  const st = w(up, { hip: [0, 87.5, 0] }, soles(0, 6, 8), hangs), dn = w(st, { hip: [-25, 45, 0], tp: 58, tc: 62, hd: 74, aL: { u: -2, l: 6 }, aR: { u: -2, l: 6 } });
  M.squat = { view: 15, tilt: 9, far: 'L', dx: 6, on: ['thighR', 'thighL', 'gluteR'], keys: [K(st, .4, 1.5), K(dn, .5, 1.3)], arrows: [[[-48, 84, 0], [-48, 62, 0]]] };
}
{ // clam
  const leg = { t: -45, s: -135, f: -60, fp: .3, ab: 0 }, a = { phi: 0, hip: [6, 15, 0], tp: 90, tc: 90, hd: 88, lL: leg, lR: { rel: [1.4, -58, 7], f: -60, fp: .3, pole: [1, 0, .05] }, aL: { u: 90, l: 90, ab: 12 }, aR: { at: [46, 5, 26], pole: [0, 1, 0] } }, z = w(a, { lR: { pole: [.62, 0, .8] } });
  M.clam = { low: 1, view: 0, tilt: 17, mat: [-84, 116], on: ['thighR', 'gluteR'], keys: [K(a, .5, 1.3), K(z, .7, 1.6)], trace: [['kneeR', 0]] };
}
{ // crab hold
  const H = (s) => ({ at: [-40, 3, s * 14], pole: [-1, .1, s * .3] }), a = { hip: [4, 12, 0], tp: 133, tc: 131, hd: 112, lL: { at: [46, 6, -8], f: -13.5, fp: 0, pole: [0, 1, 0] }, lR: { at: [46, 6, 8], f: -13.5, fp: 0, pole: [0, 1, 0] }, aL: H(-1), aR: H(1) }, z = w(a, { hip: [6, 46, 0], tp: 180, tc: 178, hd: 158 });
  M.crabhold = { low: 1, view: 14, tilt: 10, far: 'L', dx: -2, mat: [-72, 84], on: ['gluteR', 'armR', 'back'], keys: [K(a, .7, 1.2), K(z, 3.4, 1.2)], arrows: [[[14, 8, 30], [14, 26, 30]]] };
}
{ // slow leg unfold
  const a = w(up, { lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -90, s: -90, f: -13.5, fp: 0 }, aL: { u: -90, l: -90, ab: 62, ab2: 74 }, aR: { u: -90, l: -90, ab: 62, ab2: 74 }, pin: { j: 'ankL', at: [0, 6, -6.5] } }), b = w(a, { lR: { t: 14, s: -117, fp: 1 } }), z = w(a, { tp: 92, lR: { t: 3, s: 2, fp: 1 } });
  M.unfold = { view: 18, tilt: 9, far: 'L', dx: -12, on: ['thighR', 'abs', 'thighL'], keys: [K(a, .5, 1.2), K(b, .3, 1.4), K(z, 1.8, 1.8)], trace: [['toeR', 1, .05, 1]] };
}
{ // pike fold
  const A = (x, y, s) => ({ at: [x, y, s * 9], pole: [.3, -.5, s * .8] }), a = w(sitUp, { tp: 94, tc: 91, hd: 90, lL: { fp: .3 }, lR: { fp: .3 }, aL: A(-28, 101, -1), aR: A(-28, 101, 1) }), z = w(a, { tp: 46, tc: 18, hd: 12, aL: A(47, 19, -1), aR: A(47, 19, 1) });
  M.pike = { low: 1, view: 14, tilt: 10, far: 'L', dx: -4, box: '-130 -118 260 136', mat: [-66, 88], on: ['thighR', 'back'], keys: [K(a, .7, 1.8, { arc: { 'aL.at': [22, 20, 0], 'aR.at': [22, 20, 0] } }), K(z, 3.2, 1.6, { arc: { 'aL.at': [22, 20, 0], 'aR.at': [22, 20, 0] } })] };
}
{ // big kicks, standing beside a wall
  const n = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -90, s: -90, f: -13.5, fp: 0 }, aL: { at: [6, 112, -27], pole: [0, -1, 0] }, aR: { u: -88, l: -86, ab: 62, ab2: 74 }, pin: { j: 'ankL', at: [0, 6, -6.5] } });
  const fr = w(n, { tp: 92, lR: { t: 26, s: 26, fp: 1 } }), bk = w(n, { tp: 79, tc: 87, lR: { t: -146, s: -146, fp: 1 } });
  M.standkicks = { view: 14, tilt: 9, far: 'L', back: 1, on: ['thighR', 'abs', 'gluteR'], keys: [K(n, .35, .5), K(fr, .08, 1.15), K(n, .35, .5), K(bk, .08, 1.15)], trace: [['ankR', 0], ['ankR', 2]] };
}
{ // back bridge
  const H = (s) => ({ at: [-47, 3, s * 13], pole: [0, 1, s * .2] }), F = (s) => ({ at: [40, 6, s * 9], f: -13.5, fp: 0, pole: [0, 1, 0] });
  const a = { hip: [6, 10, 0], tp: 180, tc: 180, hd: 176, lL: F(-1), lR: F(1), aL: H(-1), aR: H(1) }, z = w(a, { hip: [6, 57, 0], tp: 158, tc: 214, hd: 262 });
  M.backbridge = { low: 1, view: 14, tilt: 10, far: 'L', mat: [-84, 84], on: ['back', 'armR', 'gluteR'], keys: [K(a, .8, 1.5), K(z, 2.6, 1.6)], arrows: [[[-8, 84, 0], [-8, 100, 0]]] };
}
{ // kneeling back bend
  const H = (s) => ({ rel: [-7, 3, s * 11], pole: [-1, .1, s * .6] }), a = { hip: [0, 47, 0], tp: 90, tc: 90, hd: 90, lL: { t: 270, s: 180, fp: 1 }, lR: { t: 270, s: 180, fp: 1 }, aL: H(-1), aR: H(1) }, z = w(a, { hip: [7, 46.4, 0], tp: 104, tc: 138, hd: 158, lL: { t: 260.5 }, lR: { t: 260.5 } });
  M.kneelback = { view: 14, tilt: 9, far: 'L', box: '-120 -142 240 160', mat: [-64, 48], on: ['back', 'gluteR', 'thighR'], keys: [K(a, .7, 1.7), K(z, 1.6, 1.7)], trace: [['head', 0, .05, 1, 0, -18]] };
}
{ // Y and T, lying on the tummy
  const leg = { t: 181, s: 181, fp: 1, ab: 3 }, A = (x, y, z, d) => ({ hip: [-10, 9, 0], tp: d ? 3 : 1, tc: d ? 11 : 3, hd: d ? 8 : 2, lL: leg, lR: leg, aL: { at: [x, y, -z], pole: [0, 1, -1] }, aR: { at: [x, y, z], pole: [0, 1, 1] } }), Y = (d) => A(d ? 71 : 73, d ? 25 : 5, d ? 36 : 37, d), T = (d) => A(d ? 33 : 36, d ? 26 : 5, d ? 54 : 56, d);
  M.ytlifts = { low: 1, view: 90, tilt: 50, above: 1, box: '-130 -104 260 180', mat: [-124, 84], matZ: 66, on: ['back', 'armL', 'armR'], keys: [K(Y(0), .4, .8), K(Y(1), .9, .8), K(Y(0), .15, .6), K(T(0), .15, .8), K(T(1), .9, .8), K(T(0), .15, .6)] };
}
/* ---------- more jumps and quick feet ---------- */
{ // tuck jumps
  const lo = w(up, { hip: [-14, 68, 0], tp: 68, tc: 72, hd: 84, aL: { u: -130, l: -112 }, aR: { u: -130, l: -112 } }, soles(0, 6, 7)), hi = w(lo, { hip: [2, 118, 0], tp: 82, tc: 78, hd: 86, aL: { u: -24, l: -28 }, aR: { u: -24, l: -28 } }, soles(13, 77, 6, -50, .9)), st = w(lo, { hip: [0, 87.5, 0], tp: 90, tc: 90, hd: 90, aL: { u: -92, l: -86 }, aR: { u: -92, l: -86 } });
  M.tuckjump = { view: 15, tilt: 9, far: 'L', box: '-145 -212 290 230', mat: [-46, 56], on: ['thighR', 'thighL', 'abs'], keys: [K(st, .25, .55), K(lo, .08, .34), K(hi, .06, .34), K(lo, .35, .6)], arrows: [[[-36, 20, 8], [-36, 50, 8]]] };
}
{ // cat leap: one knee, then the other
  const arms = { aL: { u: -90, l: -90, ab: 62, ab2: 74 }, aR: { u: -90, l: -90, ab: 62, ab2: 74 } }, F = (x, y, s, f, fp) => ({ at: [x, y, s * 6], f: f === undefined ? -13.5 : f, fp: fp || 0, pole: [1, .2, 0] });
  const prep = w(up, { hip: [-6, 78, 0], tp: 84, tc: 86, lL: F(0, 6, -1), lR: F(0, 6, 1) }, arms), one = w(prep, { hip: [3, 100, 0], tp: 88, tc: 88, lR: F(16, 62, 1, -60, .9), lL: F(-4, 21, -1, -60, .9) }), two = w(prep, { hip: [5, 110, 0], tp: 88, tc: 88, lR: F(17, 62, 1, -60, .9), lL: F(17, 74, -1, -60, .9) }), land = w(prep, { hip: [-1, 82, 0], lR: F(0, 6, 1), lL: F(16, 50, -1, -60, .9) });
  M.catjump = { view: 20, tilt: 9, far: 'L', box: '-145 -212 290 230', mat: [-50, 56], on: ['thighR', 'thighL', 'calfR'], keys: [K(prep, .45, .36), K(one, 0, .2), K(two, 0, .34), K(land, .35, .5)] };
}
{ // hand to the other knee
  const A = (x, y, z, s) => ({ rel: [x, y, z * s], pole: [-.2, -1, .8 * s] }), st = w(up, { hip: [0, 87.5, 0], tw: 0, hd: 90, lL: { t: -90, s: -90, f: -13.5, ab: 1, fp: 0 }, lR: { t: -90, s: -90, f: -13.5, ab: 1, fp: 0 }, aL: A(16, 30, 26, -1), aR: A(16, 30, 26, 1) });
  const r = w(st, { tp: 86, tc: 82, hd: 84, tw: -26, lR: { t: 12, s: -96, fp: .7 }, aL: A(43, 19, -6, -1), aR: A(-22, 34, 30, 1) }), l = w(st, { tp: 86, tc: 82, hd: 84, tw: 26, lL: { t: 12, s: -96, fp: .7 }, aR: A(43, 19, -6, 1), aL: A(-22, 34, 30, -1) });
  M.crossknee = { view: 48, tilt: 9, on: ['abs', 'thighR', 'thighL'], zfix: { armL: 14, armR: 14 }, keys: [K(st, .2, .7), K(r, .3, .7), K(st, .2, .7), K(l, .3, .7)] };
}
{ // mountain climbers
  const H = (s) => ({ at: [48, 3, s * 13], pole: [-1, .1, s * .3] }), F = (x, s) => ({ at: [x, 16, s * 7], f: -72, fp: .1, pole: [1, -.5, 0] }), p = (r) => ({ hip: [2, 46, 0], tp: 3, tc: 1, hd: -2, lL: F(r ? -74 : -6, -1), lR: F(r ? -6 : -74, 1), aL: H(-1), aR: H(1) }), up1 = { 'lL.at': [0, 5, 0], 'lR.at': [0, 5, 0] };
  M.climbers = { low: 1, view: 15, tilt: 10, far: 'L', dx: 6, mat: [-92, 84], on: ['abs', 'thighR', 'thighL'], keys: [K(p(true), .06, .42, { arc: up1 }), K(p(false), .06, .42, { arc: up1 })] };
}
{ // burpee
  const A = (x, y, z) => ({ aL: { at: [x, y, -z], pole: [-1, -.2, -.4] }, aR: { at: [x, y, z], pole: [-1, -.2, .4] } });
  const st = w(up, { hip: [-2, 87.5, 0] }, soles(0, 6, 7), A(4, 89, 14)), cr = w(st, { hip: [-16, 37, 0], tp: 34, tc: 26, hd: 30 }, soles(0, 9, 7, -25), A(31, 3, 13)), pl = w(cr, { hip: [-12, 37, 0], tp: 13, tc: 13, hd: 8 }, soles(-91, 16.5, 7, -72), A(31, 3, 13)), air = w(st, { hip: [0, 108, 0], tp: 90, tc: 90, hd: 93 }, soles(0, 26, 6, -60, .9), A(12, 199, 10)), ld = w(st, { hip: [-10, 72, 0], tp: 76, tc: 78, hd: 86 }, soles(0, 6, 7), A(24, 86, 14));
  const back = { 'lL.at': [0, 9, 0], 'lR.at': [0, 9, 0] };
  M.burpee = { view: 15, tilt: 10, far: 'L', dx: 24, box: '-145 -214 290 232', mat: [-112, 60], on: ['abs', 'thighR', 'armR'], keys: [K(st, .3, .7), K(cr, .12, .5, { arc: back }), K(pl, .45, .5, { arc: back }), K(cr, .12, .42, { arc: { 'aL.at': [18, 0, 0], 'aR.at': [18, 0, 0] } }), K(air, .05, .36, { arc: { 'aL.at': [22, 6, 0], 'aR.at': [22, 6, 0] } }), K(ld, .2, .6)] };
}

/* ---------- ball, rope and hoop: more for home ---------- */
{ // ball bounces
  const b = w(up, { hip: [0, 85, 0], tp: 84, tc: 82, hd: 78, aL: { u: -90, l: -88, ab: 46, ab2: 62 } }, soles(0, 6, 9)), at = (hand, ball) => w(b, { aR: { at: [32, hand, 18], pole: [-.6, -.6, .7] }, ball: [34, ball, 18] });
  M.ballbounce = { view: 26, tilt: 9, far: 'L', dx: -10, zfix: { ball: 4 }, on: ['armR'], keys: [K(at(96, 82.5), 0, .2), K(at(86, 72.5), 0, .3, { lin: 1, arc: { ball: [0, 15, 0], 'aR.at': [0, 0, 0] } }), K(at(90, 13.5), 0, .36, { lin: 1, arc: { ball: [0, 17, 0] } })], arrows: [[[56, 66, 18], [56, 40, 18]]] };
}
{ // ball swing from hand to hand
  const b = w(up, { hip: [0, 85, 0], hd: 90 }, soles(0, 6, 12)), p = (x, y, z, lx, ly, lz, rx, ry, rz, lean) => w(b, { hip: [0, 85 - Math.abs(lean) * .0 - (z ? 0 : 3), z * .1], sl: lean, aL: { at: [lx, ly, lz], pole: [-.3, -1, -.6] }, aR: { at: [rx, ry, rz], pole: [-.3, -1, .6] }, ball: [x, y, z] });
  const A = p(12, 138, 51, 6, 132, -52, 10, 125, 50, 5), C = p(32, 88, 0, 29, 77, -5, 29, 77, 5, 0), B = p(12, 138, -51, 10, 125, -50, 6, 132, 52, -5), low = (s) => ({ ball: [6, -18, 0], ['a' + s + '.at']: [6, -18, 0] });
  M.ballswing = { view: 90, tilt: 9, zfix: { ball: 30, armL: 20, armR: 20 }, on: ['armL', 'armR'], keys: [K(A, .35, .6, { arc: low('R') }), K(C, .1, .6, { arc: low('L') }), K(B, .35, .6, { arc: low('L') }), K(C, .1, .6, { arc: low('R') })] };
}
{ // throw with two hands, catch with crossed ones
  const A = (x, y, z) => ({ aL: { at: [x, y, -z], pole: [-.2, -1, -.8] }, aR: { at: [x + (z < 0 ? 4 : 0), y, z], pole: [-.2, -1, .8] } }), b = w(up, { hip: [0, 85, 0], hd: 92 }, soles(0, 6, 9)), low = w(b, { hip: [0, 82, 0], ball: [33, 99, 0] }, A(30, 92, 9)), top = w(b, { hip: [0, 87, 0], hd: 96, ball: [33, 134, 0] }, A(31, 125, 9)), x = w(b, { hip: [0, 86, 0], hd: 96, ball: [34, 131, 0] }, A(30, 118, -10)), dn = w(b, { hip: [0, 83, 0], hd: 84, ball: [34, 103, 0] }, A(31, 90, -10));
  M.ballcross = { view: 68, tilt: 8, dx: -10, box: '-145 -218 290 236', zfix: { ball: 2 }, on: ['armL', 'armR'], keys: [K(low, .65, .4), K(top, 0, 1.02, { lin: 1, to: x, arc: { ball: [0, 56, 0] } }), K(x, 0, .35), K(dn, .6, .6)] };
}
{ // the ball rolls down the legs and back
  const A = (x, y, z, s) => ({ at: [x, y, z * s], pole: [-.6, -.4, .8 * s] }), p = (deg, d, hx, hy, hz, tp) => { const t = deg * RAD, h = [-30, 10]; return w(sitUp, { hip: [h[0], h[1], 0], tp, tc: tp - 4, hd: tp - 14, lL: { t: deg, s: deg, f: deg + 84, fp: .1 }, lR: { t: deg, s: deg, f: deg + 84, fp: .1 }, ball: [h[0] + d * Math.cos(t) - 17.5 * Math.sin(t), h[1] + d * Math.sin(t) + 17.5 * Math.cos(t), 0], aL: A(hx, hy, hz, -1), aR: A(hx, hy, hz, 1) }); };
  M.balllegs = { low: 1, view: 20, tilt: 12, far: 'L', dx: 0, mat: [-66, 88], zfix: { ball: 3 }, on: ['abs', 'thighR'], keys: [K(p(4, 20, -12, 34, 9, 96), .5, .5), K(p(0, 26, -8, 34, 14, 92), 0, 1.3), K(p(0, 66, -6, 32, 17, 92), .15, .7), K(p(15, 66, -8, 36, 17, 104), 0, 1.2, { to: p(15, 22, -11, 42, 10, 104) }), K(p(15, 22, -11, 42, 10, 104), .1, .6)] };
}
{ // skipping on the spot, one foot after the other, and backward
  const F = (x, y, s, f, fp) => ({ at: [x, y, s * 5.5], f, fp, pole: [1, 0, 0] }), base = w(up, { hip: [0, 85, 0], tp: 87, tc: 88, hd: 90, aL: { at: [13, 96, -25], pole: [-1, -.4, -.3] }, aR: { at: [13, 96, 25], pole: [-1, -.4, .3] } });
  const on = (r, rope) => w(base, { rope, lL: r ? F(-10, 30, -1, -60, .3) : F(0, 6, -1, -13.5, 0), lR: r ? F(0, 6, 1, -13.5, 0) : F(-10, 30, 1, -60, .3) }), air = (r, rope) => w(base, { rope, hip: [0, 94, 0], lL: r ? F(0, 17, -1, -40, .5) : F(-3, 15, -1, -50, .7), lR: r ? F(-3, 15, 1, -50, .7) : F(0, 17, 1, -40, .5) });
  const turn = (r) => [K(on(r, 55), 0, .5, { lin: 1 }), K(on(r, 290), 0, .17, { lin: 1, to: air(r, 360) }), K(air(r, 0), 0, .13, { lin: 1 })];
  M.stepskips = { view: 52, tilt: 9, far: 'L', mat: [-50, 50], matZ: 52, box: '-145 -212 290 230', on: ['calfR', 'calfL'], keys: [...turn(true), ...turn(false)] };
  const both = (y, hy, rope, f, fp) => w(base, { hip: [0, hy, 0], rope, lL: F(0, y, -1, f, fp), lR: F(0, y, 1, f, fp) });
  M.backskips = { view: 58, tilt: 9, far: 'L', mat: [-50, 50], matZ: 52, box: '-145 -212 290 230', on: ['calfR', 'calfL'], keys: [K(both(6, 84, 305, -13.5, 0), 0, .6, { lin: 1 }), K(both(6, 84, 70, -13.5, 0), 0, .18, { lin: 1, to: both(17, 97, 0, -45, .7) }), K(both(17, 97, 360, -45, .7), 0, .14, { lin: 1 })], arrows: [[[60, 176, 0], [28, 196, 0]]] };
}
{ // circles with the folded rope: one on the right, one on the left
  const b = w(up, { hip: [0, 87.5, 0], hd: 90, aL: { u: -90, l: -90, ab: 62, ab2: 74 } }, soles(0, 6, 9)), n = 12, p = (i) => { const u = i * 30, side = Math.cos((u + 90) / 2 * RAD), zz = 7 + 33 * Math.sin((u / 2) * RAD + .8); return w(b, { tw: -.5 * (20 - zz), tail: -90 - u, aR: { at: [28, 112 + 3 * Math.cos(u * RAD), zz], pole: [-.2, -1, .5] } }); };
  M.ropefold = { view: 40, tilt: 9, dx: -8, tail: ['R', 62, -22, 6], on: ['armR'], keys: Array.from({ length: 24 }, (_, i) => K(p(i), 0, .075, { lin: 1, to: p(i + 1) })) };
}
{ // the hoop spins on the floor
  const R = 37, b = w(up, { hip: [-2, 83, 0], tp: 72, tc: 66, hd: 68, lL: { at: [14, 6, -7], f: -13.5, fp: 0, pole: [1, 0, 0] }, lR: { at: [-18, 7, 7], f: -16, fp: 0, pole: [1, 0, 0] }, aL: { u: -88, l: -84, ab: 40, ab2: 52 } }), p = (deg, hand, x) => w(b, { hoop: { c: [50, R + 2, 6], a: [0, 1, 0], b: [Math.cos(deg * RAD), 0, Math.sin(deg * RAD)], r: R }, aR: { at: [hand ? 49 : 42, hand ? 81 : 100, hand ? 7 : 12], pole: [-.4, -1, .5] } });
  const steps = []; let a = 90; const go = (d, t, h1, h2) => { steps.push(K(p(a, h1), 0, t, { lin: 1, to: p(a + d, h2) })); a += d; };
  steps.push(K(p(60, true), .8, .12, { lin: 1, to: p(90, true) })); go(30, .08, true, true); go(30, .07, true, false); for (let i = 0; i < 20; i++) go(30, .075 + i * .004, false, false); go(30, .17, false, true); go(30, .24, true, true); // it turns two times round and the hand takes it again
  steps.push(K(p(a, true), .5, .5, { to: p(a % 180 === 60 ? a : a + 30, true) }));
  M.hoopfloor = { view: 14, tilt: 12, far: 'L', dx: -26, hoopUp: 9, on: ['armR'], keys: steps };
}
{ // the hoop goes round the waist
  const R = 50, n = 12, p = (i) => { const t = i * 30 * RAD, c = Math.cos(t), s = Math.sin(t); return w(up, { hip: [-4.5 * c, 86, -4.5 * s], tp: 90 + 3 * c, tc: 90 - 2 * c, hd: 90, sl: -3 * s, aL: { u: -20, l: 40, ab: 66, ab2: 34 }, aR: { u: -20, l: 40, ab: 66, ab2: 34 }, hoop: { c: [(R - 11) * c - 3 * c, 101, (R - 11) * s - 3 * s], a: [1, .13 * c, 0], b: [0, .13 * s, 1], r: R } }, soles(0, 6, 11)); };
  M.hoopwaist = { view: 62, tilt: 15, hoopRound: 1, on: ['abs'], keys: Array.from({ length: n }, (_, i) => K(p(i), 0, .085, { lin: 1, to: p(i + 1) })) };
}
{ // jumps through the hoop, turned like a rope
  const R = 47, W = 20, D = Math.sqrt(R * R - W * W), p = (deg, air) => { const t = deg * RAD, s = -Math.sin(t), c = -Math.cos(t), high = (1 - Math.cos(t)) / 2, m = [17 + 6 * high, 88 + air * 8 + 27 * high, 0]; return w(up, { hip: [0, 84 + air * 20, 0], tp: 86, tc: 88, hd: 90, aL: { at: [m[0], m[1], -W], pole: [-1, -.4, -.5] }, aR: { at: [m[0], m[1], W], pole: [-1, -.4, .5] }, hoop: { c: [m[0] + D * s, m[1] + D * c, 0], a: [0, 0, 1], b: [s, c, 0], r: R } }, soles(0, 6 + air * 19, 5, -13.5 - air * 40, air * .9)); };
  const ks = []; for (let u = 40; u < 320; u += 20) ks.push(K(p(u, 0), 0, .075, { lin: 1, to: p(u + 20, 0) })); for (const [u, v, a, b] of [[320, 340, 0, .75], [340, 360, .75, 1], [0, 20, 1, .75], [20, 40, .75, 0]]) ks.push(K(p(u, a), 0, .085, { lin: 1, to: p(v, b) }));
  M.hoopjump = { view: 46, tilt: 9, box: '-145 -226 290 244', hoopRound: 1, mat: [-50, 50], matZ: 52, on: ['calfL', 'calfR'], keys: ks };
}

/* ---------- yoga blocks ---------- */
{ // rises with the heels on a block
  const a = w(up, { hd: 90, lL: { t: -90, s: -90, f: -42 }, lR: { t: -90, s: -90, f: -42 }, aL: { u: -96, l: -88, ab: 8 }, aR: { u: -96, l: -88, ab: 8 }, pin: { j: 'toeR', at: [12, 2.5, 6.5] } }), z = w(a, { lL: { f: -80 }, lR: { f: -80 } });
  M.blockrises = { view: 15, tilt: 10, far: 'L', blocks: [[[-10, 0, 0], [24, 6.4, 32]]], on: ['calfL', 'calfR', 'footR'], keys: [K(a, .5, 1.3), K(z, 1.4, 2.2)], arrows: [[[-32, 6, 0], [-32, 28, 0]]] };
}
{ // half squat with the heels on blocks
  const F = (s) => ({ at: [0, 12.6, s * 8], f: -42, fp: 0, pole: [1, 0, 0] }), st = w(up, { hip: [0, 93.5, 0], lL: F(-1), lR: F(1) }, hangs), dn = w(st, { hip: [-9, 66, 0], tp: 80, tc: 82, hd: 88, aL: { u: -2, l: 4 }, aR: { u: -2, l: 4 } });
  M.blocksquat = { view: 18, tilt: 10, far: 'L', blocks: [[[-6, 0, -8], [22, 6.6, 13]], [[-6, 0, 8], [22, 6.6, 13]]], on: ['thighL', 'thighR', 'calfR'], keys: [K(st, .5, 1.6), K(dn, 1.6, 1.4)], arrows: [[[-44, 88, 0], [-44, 68, 0]]] };
}
const lift = (q, h) => Object.assign({}, q, { p: Object.assign({}, q.p, { pin: Object.assign({}, q.p.pin, { at: v3.add(q.p.pin.at, [0, h, 0]) }) }) });
{ // one-leg balance on a block
  const P0 = M.passe; M.blockpasse = Object.assign({}, P0, { blocks: [[[5, 0, -10], [30, 7, 20]]], keys: P0.keys.map((q, i) => i ? lift(q, 7) : K(w(lift(q, 7).p, { lR: { rel: [1, -78, 7], fp: .2 } }), q.hold, q.move)), traceSvg: undefined });
}
{ // one-foot rises at the edge of a block
  const a = w(up, { lR: { t: -90, s: -90, f: 14 }, lL: { t: -84, s: -158, f: -100, fp: .5 }, aL: { at: [37, 122, -9], pole: [-.2, -1, -.6] }, aR: { at: [37, 122, 9], pole: [-.2, -1, .6] }, pin: { j: 'toeR', at: [9, 11.5, 6.5] } }), z = w(a, { lR: { f: -62 }, aL: { at: [37, 130, -9] }, aR: { at: [37, 130, 9] } });
  M.blockdrop = { view: 14, tilt: 9, far: 'L', wall: 45, blocks: [[[17, 0, 4], [20, 9, 30]]], on: ['calfR', 'footR'], keys: [K(z, .7, 2.2), K(a, .4, 1.4)], arrows: [[[-26, 30, 6], [-26, 8, 6]]] };
}
{ // bend and stretch on a block, one leg back
  const a = w(up, { hip: [-2, 94.5, 0], tp: 80, tc: 88, hd: 90, lL: { at: [0, 13, -6.5], f: -13.5, fp: 0, pole: [1, 0, 0] }, lR: { t: -122, s: -122, fp: 1 }, aL: { u: -90, l: -90, ab: 66, ab2: 78 }, aR: { u: -90, l: -90, ab: 66, ab2: 78 } }), z = w(a, { hip: [-9, 73, 0], tp: 76, tc: 86, lR: { t: -134, s: -134 } });
  M.blockbend = { view: 18, tilt: 9, far: 'L', dx: 14, blocks: [[[4, 0, -6.5], [30, 7, 18]]], on: ['thighL', 'gluteL', 'gluteR'], keys: [K(a, .8, 1.7), K(z, .8, 1.7)], arrows: [[[48, 92, 0], [48, 72, 0]]] };
}
{ // bridge with a block between the knees
  const F = (s) => ({ at: [38, 6, s * 9], pole: [0, 1, 0], f: -13.5 }), a = { hip: [0, 10, 0], tp: 182.5, tc: 182.5, hd: 163, lL: F(-1), lR: F(1), aL: { u: -4, l: 0, ab: 22 }, aR: { u: -4, l: 0, ab: 22 }, kneeblock: 1 }, z = w(a, { hip: [-4, 28, 0], tp: 205, tc: 205 });
  M.blockbridge = { low: 1, view: 26, tilt: 12, far: 'L', dx: -6, mat: [-92, 74], on: ['gluteR', 'thighR'], keys: [K(a, .5, 1.3), K(z, 1.8, 1.7)], arrows: [[[-26, 46, 0], [-26, 62, 0]]] };
}
{ // jumps from side to side over a block
  const p = (x, y, hy, t, f, fp) => w(up, { yaw: -90, hip: [x, hy, 0], tp: t, tc: t + 3, hd: 90, lL: { at: [x + 5, y, 0], f, fp, pole: [1, 0, -.15] }, lR: { at: [x - 5, y, 0], f, fp, pole: [1, 0, .15] }, aL: { u: -76, l: -20, ab: 24, ab2: 20 }, aR: { u: -76, l: -20, ab: 24, ab2: 20 } });
  M.blockhops = { view: 0, tilt: 12, mat: [-72, 72], matZ: 40, blocks: [[[0, 0, 0], [17, 8, 30]]], on: ['calfL', 'calfR', 'thighL', 'thighR'], keys: [K(p(-34, 6, 70, 72, -13.5, 0), .4, .28), K(p(0, 34, 112, 86, -45, .7), 0, .28), K(p(34, 6, 70, 72, -13.5, 0), .4, .28), K(p(0, 34, 112, 86, -45, .7), 0, .28)], arrows: [[[-66, 44, 0], [-88, 44, 0]], [[66, 44, 0], [88, 44, 0]]] };
}
{ // front split with the hands on blocks
  const S0 = M.frontsplit, H = (x, s) => ({ at: [x, 20, s * 19], pole: [-1, .2, s * .5] }), up3 = [[62, 56, 64], [54, 50, 58], [76, 76, 84], [54, 50, 58]], b = S0.keys.map((q, i) => K(w(q.p, { tp: up3[i][0], tc: up3[i][1], hd: up3[i][2], aL: H(21, -1), aR: H(21, 1) }), q.hold, q.move));
  M.blocksplit = Object.assign({}, S0, { blocks: [[[22, 0, -19], [15, 16, 13], -8], [[22, 0, 19], [15, 16, 13], 6]], box: '-130 -122 260 140', keys: b, traceSvg: undefined });
}
/* ---------- dumbbells ---------- */
{
  const held = (x, y) => ({ aL: { at: [x, y, -5], pole: [-.3, -1, -.5] }, aR: { at: [x, y, 5], pole: [-.3, -1, .5] } }), st = w(up, { hip: [0, 87.5, 0] }, soles(0, 6, 9), held(17, 119)), dn = w(st, { hip: [-24, 47, 0], tp: 64, tc: 68, hd: 80 }, held(9, 76));
  M.goblet = { view: 20, tilt: 9, far: 'L', dx: 4, bar: { hands: ['both'], way: 'U', up: 8 }, on: ['thighR', 'thighL', 'gluteR'], keys: [K(st, .5, 1.7), K(dn, .5, 1.4)], arrows: [[[-50, 84, 0], [-50, 62, 0]]] };
}
{
  const a = w(up, { hip: [-16, 80, 0], tp: 32, tc: 26, hd: 32, aL: { u: -90, l: -90, ab: 4 }, aR: { u: -90, l: -90, ab: 4 } }, soles(0, 6, 8)), z = w(a, { aL: { u: -165, l: -92, ab: 8 }, aR: { u: -165, l: -92, ab: 8 } });
  M.dbrow = { view: 16, tilt: 9, far: 'L', dx: -2, bar: { hands: ['L', 'R'], way: 'F', up: 9 }, on: ['back', 'armR'], keys: [K(a, .5, 1.1), K(z, .6, 1.8)], arrows: [[[56, 56, 0], [56, 78, 0]]] };
}
{
  const F = (s) => ({ at: [46, 6, s * 8], f: -13.5, fp: 0, pole: [0, 1, 0] }), A = (x, y, zz) => ({ aL: { at: [x, y, -zz], pole: [.5, -1, -1] }, aR: { at: [x, y, zz], pole: [.5, -1, 1] } }), a = { hip: [12, 10, 0], tp: 180, tc: 180, hd: 174, lL: F(-1), lR: F(1), ...A(-26, 36, 29) }, z = w(a, A(-33, 55.5, 12));
  M.dbpress = { low: 1, view: 24, tilt: 12, far: 'L', mat: [-76, 80], bar: { hands: ['L', 'R'], way: 'R', up: 8 }, zfix: { armR: 8 }, on: ['armR', 'armL'], keys: [K(a, .5, 1.2), K(z, .6, 1.8)], arrows: [[[-4, 46, 0], [-4, 66, 0]]] };
}
{
  const A = (x, y, zz) => ({ aL: { at: [x, y, -zz], pole: [.35, -1, -.5] }, aR: { at: [x, y, zz], pole: [.35, -1, .5] } }), a = w(up, { hip: [0, 87.5, 0], hd: 90 }, soles(0, 6, 9), A(8, 138, 21)), z = w(a, A(4, 178, 13));
  M.dboverhead = { view: 62, tilt: 8, bar: { hands: ['L', 'R'], way: 'R', up: 6 }, box: '-145 -208 290 226', zfix: { armL: 6, armR: 6 }, on: ['armR', 'armL'], keys: [K(a, .5, 1.2, { arc: { 'aL.at': [0, 0, -9], 'aR.at': [0, 0, 9] } }), K(z, .6, 1.8, { arc: { 'aL.at': [0, 0, -9], 'aR.at': [0, 0, 9] } })], arrows: [[[0, 150, -52], [0, 172, -52]]] };
}
{
  const a = w(up, { hip: [0, 87.5, 0], aL: { u: -91, l: -84, ab: 9, ab2: 9 }, aR: { u: -91, l: -84, ab: 9, ab2: 9 } }, soles(0, 6, 9)), z = w(a, { aL: { u: -86, l: 58 }, aR: { u: -86, l: 58 } });
  M.dbcurl = { view: 24, tilt: 9, far: 'L', dx: -4, bar: { hands: ['L', 'R'], way: 'R', up: 9 }, on: ['armR', 'armL'], keys: [K(a, .5, 1.2), K(z, .5, 1.9)], trace: [['handR', 0, .1, .95, 14, 0]] };
}
{
  const a = w(up, { hip: [0, 87.5, 0], aL: { u: -84, l: -78, ab: 10, ab2: 10 }, aR: { u: -84, l: -78, ab: 10, ab2: 10 } }, soles(0, 6, 9)), z = w(a, { aL: { ab: 82, ab2: 84 }, aR: { ab: 82, ab2: 84 } });
  M.dbside = { view: 80, tilt: 9, bar: { hands: ['L', 'R'], way: 'F', up: 9 }, on: ['armR', 'armL'], keys: [K(a, .5, 1.4), K(z, .5, 2)], trace: [['handR', 0, .1, .95], ['handL', 0, .1, .95]] };
}
{
  const a = w(up, { hip: [0, 87.3, 0], aL: { u: -86, l: -86, ab: 5 }, aR: { u: -86, l: -86, ab: 5 } }, soles(0, 6, 8)), z = w(a, { hip: [-20, 82, 0], tp: 20, tc: 18, hd: 22, aL: { u: -92, l: -92 }, aR: { u: -92, l: -92 } });
  M.dbhinge = { view: 15, tilt: 9, far: 'L', bar: { hands: ['L', 'R'], way: 'R', up: 9 }, on: ['thighR', 'gluteR', 'back'], keys: [K(a, .5, 1.8), K(z, .5, 1.6)], trace: [['hip', 0, .05, 1, -16, 4]] };
}
{
  const F = (up1, s) => ({ at: [up1 ? 20 : 0, up1 ? 50 : 6, s * 6.5], f: up1 ? -40 : -13.5, fp: 0, pole: [1, .1, 0] }), p = (r) => w(up, { hip: [0, 87.5, 0], hd: 90, lR: F(r, 1), lL: F(!r, -1), aL: { u: -90, l: -90, ab: 50, ab2: 62 }, aR: { u: -90, l: -90, ab: 9, ab2: 7 } }), st = w(p(true), { lR: F(false, 1), lL: F(false, -1) });
  M.dbmarch = { view: 42, tilt: 9, bar: { hands: ['R'], way: 'F', up: 9 }, on: ['abs', 'sideL', 'armR'], keys: [K(p(true), .5, .5), K(st, .05, .5), K(p(false), .5, .5), K(st, .05, .5)] };
}

/* ---------- more warm-ups ---------- */
{
  const arm = (f) => f ? { u: -60, l: 26, ab: 4 } : { u: -124, l: -40, ab: 4 }, F = (x, y, f, s) => ({ at: [x, y, s * 6.5], f, fp: 0, pole: [1, .3, 0] }), p = (r) => ({ hip: [0, 87, 0], tp: 90, tc: 89, hd: 90, lR: r ? F(20, 54, -30, 1) : F(0, 6, -13.5, 1), lL: r ? F(0, 6, -13.5, -1) : F(20, 54, -30, -1), aR: arm(!r), aL: arm(r) });
  M.march = { view: 15, tilt: 9, far: 'L', keys: [K(p(true), .12, .42), K(p(false), .12, .42)] };
  const q = (r) => ({ hip: [0, 85, 0], tp: 84, tc: 85, hd: 90, lR: r ? F(-34, 62, -150, 1) : F(0, 6, -13.5, 1), lL: r ? F(0, 6, -13.5, -1) : F(-34, 62, -150, -1), aR: arm(!r), aL: arm(r) }), hop = (r) => ({ arc: { hip: [0, 5, 0] } });
  for (const k of [true, false]) q(k); M.heelkicks = { view: 15, tilt: 9, far: 'L', keys: [K(q(true), .04, .36, hop()), K(q(false), .04, .36, hop())] };
}
{
  const p = (ab, arm) => w(up, { hip: [0, 87.5 - (ab > 10 ? 9 : 0), 0], hd: 90, lL: { t: -90, s: -90, ab, ab2: ab, f: -13.5, fa: ab }, lR: { t: -90, s: -90, ab, ab2: ab, f: -13.5, fa: ab }, aL: { u: -90, l: -90, ab: arm, ab2: arm }, aR: { u: -90, l: -90, ab: arm, ab2: arm } }), j = (a) => K(a, .08, .4, { arc: { hip: [0, 9, 0] } });
  M.jumpingjacks = { view: 90, tilt: 9, keys: [j(p(2, 8)), j(p(26, 162))] };
}
{ // arms wide, then a hug
  const A = (x, y, zz) => ({ aL: { at: [x, y, -zz], pole: [.3, -.5, -1] }, aR: { at: [x + (zz < 0 ? 5 : 0), y + (zz < 0 ? 5 : 0), zz], pole: [.3, -.5, 1] } }), o = w(up, { hip: [0, 87.5, 0], tc: 92 }, soles(0, 6, 9), A(-9, 134, 55)), x = w(o, { tc: 87 }, A(21, 126, -13));
  M.armswings = { view: 62, tilt: 9, zfix: { armL: 12, armR: 14 }, keys: [K(o, .1, .62, { arc: { 'aL.at': [22, 0, 0], 'aR.at': [22, 0, 0] } }), K(x, .1, .62, { arc: { 'aL.at': [22, 0, 0], 'aR.at': [22, 0, 0] } })] };
}
{ // side bends and trunk twists
  const arm = (ab, ab2) => ({ u: -90, l: -90, ab, ab2 }), c = w(up, { hip: [0, 86.5, 0], hd: 90, sl: 0, aL: arm(12, 10), aR: arm(12, 10) }, soles(0, 6, 15)), r = w(c, { sl: 30, aL: arm(168, 196), aR: arm(-6, -6) }), l = w(c, { sl: -30, aR: arm(168, 196), aL: arm(-6, -6) });
  M.sidebends = { view: 90, tilt: 9, keys: [K(c, .2, 1.2), K(r, .6, 1.2), K(c, .2, 1.2), K(l, .6, 1.2)] };
  const t = (d) => w(c, { tw: d, aL: arm(84, 88), aR: arm(84, 88) }); M.twists = { view: 74, tilt: 14, keys: [K(t(52), .15, 1), K(t(-52), .15, 1)] };
}
{ // roll down and up
  const st = w(up, { hip: [0, 87.5, 0], aL: { u: -90, l: -88, ab: 5 }, aR: { u: -90, l: -88, ab: 5 } }, soles(0, 6, 7)), m = w(st, { hip: [-5, 87, 0], tp: 62, tc: 4, hd: -42 }), z = w(st, { hip: [-9, 86.5, 0], tp: -12, tc: -66, hd: -94, aL: { u: -92, l: -84 }, aR: { u: -92, l: -84 } });
  M.rolldown = { view: 15, tilt: 9, far: 'L', dx: -6, keys: [K(st, .5, 1.4), K(m, 0, 1.3), K(z, .7, 1.4), K(m, 0, 1.3)] };
}
{ // seal
  const H = (s) => ({ at: [44, 3, s * 14], pole: [-1, .3, s * .4] }), leg = { t: 181, s: 181, fp: 1, ab: 2 }, a = { hip: [-8, 9, 0], tp: 1, tc: 4, hd: 10, lL: leg, lR: leg, aL: H(-1), aR: H(1) }, z = w(a, { hip: [-8, 10, 0], tp: 30, tc: 62, hd: 84, lL: { t: 183, s: 182 }, lR: { t: 183, s: 182 } });
  M.seal = { low: 1, view: 14, tilt: 10, far: 'L', dx: 10, mat: [-112, 72], keys: [K(a, .4, 1.4), K(z, 1.4, 1.4)] };
}
{ // hip circles
  const p = (i) => { const t = i * 45 * RAD, c = Math.cos(t), s = Math.sin(t); return w(up, { hip: [9 * c, 84.5, 9 * s], tp: 90 + 10 * c, tc: 90 + 5 * c, hd: 90, sl: -11 * s, aL: onHip(-1), aR: onHip(1) }, soles(0, 6, 15)); };
  M.hipcircles = { view: 62, tilt: 9, keys: Array.from({ length: 8 }, (_, i) => K(p(i), 0, .26, { lin: 1, to: p(i + 1) })) };
}
{ // butterfly
  const p = (k) => w(sitUp, { hip: [-8, 10, 0], tp: 91, tc: 88, hd: 88, lL: { at: [22, 6, -4], pole: [.1, k, -1], f: 0, fa: -8, fp: .2 }, lR: { at: [22, 6, 4], pole: [.1, k, 1], f: 0, fa: -8, fp: .2 }, aL: { at: [26, 11, -7], pole: [-.5, -.1, -1] }, aR: { at: [26, 11, 7], pole: [-.5, -.1, 1] } });
  M.butterfly = { low: 1, view: 78, tilt: 16, mat: [-40, 52], matZ: 62, keys: [K(p(.75), .05, .55), K(p(.12), .05, .55)] };
}
{ // leg swings from side to side
  const a = w(up, { hd: 90, lL: { t: -90, s: -90, f: -13.5 }, lR: { t: -84, s: -84, ab: 48, ab2: 48, f: -13.5, fp: .7 }, aL: { u: -90, l: -90, ab: 66, ab2: 78 }, aR: { u: -90, l: -90, ab: 66, ab2: 78 }, pin: { j: 'ankL', at: [0, 6, -6.5] } }), z = w(a, { lR: { t: -74, s: -74, ab: -30, ab2: -30 } });
  M.sideswings = { view: 90, tilt: 9, zfix: { legR: 14 }, keys: [K(a, .04, .75), K(z, .04, .75)], trace: [['ankR', 1, .08, .95]] };
}
{ // ankles: circles, and point and flex
  const b = w(sitUp, { lL: { fp: 0 }, lR: { fp: 0 } }), c = (i) => { const t = i * 45 * RAD; return w(b, { lL: { f: 62 + 34 * Math.cos(t), fa: 34 * Math.sin(t) }, lR: { f: 62 + 34 * Math.cos(t), fa: 34 * Math.sin(t) } }); };
  M.anklecircles = { low: 1, view: 34, tilt: 14, dx: 0, mat: [-82, 74], keys: Array.from({ length: 8 }, (_, i) => K(c(i), 0, .26, { lin: 1, to: c(i + 1) })) };
  const pf = (f, fp) => w(b, { lL: { f, fp }, lR: { f, fp } });
  M.pointflex = { low: 1, view: 16, tilt: 11, far: 'L', mat: [-82, 74], keys: [K(pf(0, 1), .6, .8), K(pf(104, 0), .6, .8)] };
}
{ // heel walk
  const F = (x, y, f, s) => ({ at: [x, y, s * 6.5], f, fp: 0, pole: [1, 0, 0] }), base = w(up, { hip: [0, 85.5, 0], tp: 88, tc: 89, aL: { u: -88, l: -80, ab: 30, ab2: 36 }, aR: { u: -88, l: -80, ab: 30, ab2: 36 } }), A = w(base, { lR: F(13, 7, 28, 1), lL: F(-13, 7, 22, -1), fl: 0 }), B = w(base, { lR: F(-13, 7, 22, 1), lL: F(13, 7, 28, -1), fl: 26 });
  M.heelwalk = { view: 16, tilt: 9, far: 'L', seams: 52, keys: [K(A, .1, .55, { arc: { 'lL.at': [0, 9, 0] } }), K(B, .1, .55, { arc: { 'lR.at': [0, 9, 0] }, to: w(A, { fl: 52 }) })] };
}
Object.assign(STEPS, {
  bicycle: { tips: true, say: ['One shoulder goes to the other knee', 'The long leg stays low', 'Slowly, keep breathing'] },
  bearhold: { lit: [0, 0, 1, 2], say: ['Lift the knees a little', 'Back flat, keep breathing', 'Knees down softly'] },
  squat: { lit: [1, 0, 0, 1], say: ['Sit back, heels stay down', 'Push up, knees over the toes'] },
  clam: { lit: [1, 0, 0, 1], say: ['Open the top knee, feet together', 'Close slowly'] },
  crabhold: { lit: [0, 0, 1, 2], say: ['Push the hips up', 'Hips level with the knees', 'Sit down slowly'] },
  unfold: { lit: [0, 0, 1, 1, 2, 3], say: ['Toes slide up to the knee', 'Stretch the leg to the front', 'Hold, both knees straight', 'Lower slowly'] },
  pike: { lit: [0, 0, 1, 2], say: ['Tip forward from the hips', 'Hold, knees straight', 'Come up slowly'] },
  standkicks: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Kick to the front, lower slowly', 'Kick to the back, chest stays up'] },
  backbridge: { lit: [0, 0, 1, 2], say: ['Push up, arms long', 'Hold, look at your hands', 'Chin in, come down slowly'] },
  kneelback: { lit: [0, 0, 1, 2], say: ['Hips forward, chest up and back', 'Hold, squeeze the bottom', 'Come up, the head last'] },
  ytlifts: { lit: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0], say: ['Arms like a Y, lift and lower', 'Arms like a T, lift and lower'] },
  tuckjump: { lit: [1, 0, 0, 0, 0, 1, 1, 1], say: ['Bend, jump, knees to the chest', 'Land softly, stand up tall'] },
  catjump: { lit: [0, 0, 0, 0, 0, 1, 1, 1], say: ['Jump, one knee, then the other', 'Land on one foot, knee soft'] },
  crossknee: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Left hand to the right knee', 'Right hand to the left knee'] },
  climbers: { tips: true, say: ['One knee in, then the other', 'Hips low and still', 'Hands under the shoulders'] },
  burpee: { lit: [2, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2], say: ['Hands down, feet jump back', 'One straight line, feet jump in', 'Jump up long, land softly'] },
  ballbounce: { tips: true, say: ['Push with soft fingers', 'The hand waits for the ball', 'Feet stay still'] },
  ballswing: { lit: [0, 0, 0, 0, 1, 1, 1, 1], say: ['Down in front, into the other hand', 'And back again, palms open'] },
  ballcross: { lit: [0, 0, 1, 1, 2, 2, 2, 2], say: ['Throw a little above your head', 'Cross the wrists while it flies', 'Catch softly, the arms give way'] },
  balllegs: { lit: [0, 0, 0, 0, 0, 1, 1, 1, 1, 1], say: ['Let it go down to the feet', 'Lift the legs, it comes back'] },
  stepskips: { tips: true, say: ['One foot for every turn', 'Small, quiet steps on the spot', 'Turn from the wrists'] },
  backskips: { tips: true, say: ['The rope goes back over your head', 'Jump when it comes to your heels', 'Hands stay at the hips'] },
  ropefold: { tips: true, say: ['One time right, one time left', 'The wrist turns, the arm stays low', 'The rope stays tight'] },
  hoopfloor: { lit: [...Array(6).fill(0), ...Array(40).fill(1), ...Array(6).fill(2)], say: ['Twist it with the fingers', 'Hand away, it turns on the spot', 'Take it at the top'] },
  hoopwaist: { tips: true, say: ['Push with the hips, small and even', 'Tall body, arms out of the way', 'Feet stay on the floor'] },
  hoopjump: { tips: true, say: ['It goes over the head to the front', 'Jump when it comes to your toes', 'Both hands hold the edge'] },
  blockrises: { lit: [0, 0, 1, 2], say: ['Go up as high as you can', 'Hold, knees straight', 'Heels back down, slowly'] },
  blocksquat: { lit: [0, 0, 1, 2], say: ['Half way down, back tall', 'Hold, knees over the toes', 'Push up, heels stay on'] },
  blockpasse: { lit: [0, 0, 1, 2], say: ['Slide the toes up to the knee', 'Hold, hips level', 'Slide the toes down slowly'] },
  blockdrop: { lit: [1, 0, 0, 1], say: ['Slowly down, heel below the edge', 'Up as high as you can'] },
  blockbend: { lit: [1, 0, 0, 1], say: ['Bend slowly, back leg long', 'Stretch tall'] },
  blockbridge: { lit: [0, 0, 1, 2], say: ['Squeeze the knees, hips up', 'Hold, one line to the shoulders', 'Lower slowly'] },
  blockhops: { tips: true, say: ['Both feet together', 'Up and over, land softly', 'Stop, then jump back'] },
  blocksplit: { lit: [0, 0, 0, 0, 1, 2, 2, 2], say: ['Slide apart, the hands carry you', 'Hold, hips face the front', 'Push up with the hands'] },
  goblet: { lit: [1, 0, 0, 1], say: ['Sit back, dumbbell close', 'Push up through the heels'] },
  dbrow: { lit: [1, 0, 0, 1], say: ['Elbows go back, back flat', 'Lower slowly'] },
  dbpress: { lit: [1, 0, 0, 1], say: ['Push up over the shoulders', 'Lower until the elbows touch'] },
  dboverhead: { lit: [1, 0, 0, 1], say: ['Push up beside the ears', 'Lower slowly to the shoulders'] },
  dbcurl: { lit: [1, 0, 0, 1], say: ['Bend the elbows, hands come up', 'Lower slowly'] },
  dbside: { lit: [1, 0, 0, 1], say: ['Arms out to shoulder height', 'Lower slowly'] },
  dbhinge: { lit: [1, 0, 0, 1], say: ['Hips go back, back flat', 'Stand up tall, squeeze the bottom'] },
  dbmarch: { tips: true, say: ['Slow, high knees on the spot', 'Shoulders level', 'Change hands after one side'] }
});
