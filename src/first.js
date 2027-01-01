// ---- The first plan: 12 weeks for core, legs and balance. ----
// A plan is only data. Every plan that a parent makes has the same form, see plans.js.
const FIRST = {
  name: 'Core, legs and balance', weeks: 12, tests: [1, 4, 8, 12], hold: true,
  week: { mon: 'club', tue: 'home', wed: 'club', thu: 'club', fri: 'home', sat: 'off', sun: 'home' },
  bonus: { week: 10, tests: 10, passed: 0 },
  days: {
    tue: { title: 'strong core', rounds: { 1: 3 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 2,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'armcircles', text: '10 each way' }, { id: 'catcow', text: '8 slow' }, { id: 'rocks', text: '10 slow' }] },
      items: [{ id: 'hollow' }, { id: 'vups' }, { id: 'arch' }, { id: 'pushups' }, { id: 'sideplank' }, { id: 'taps' }, { id: 'bridge' }, { id: 'plank' }] },
    fri: { title: 'strong legs and feet', rounds: { 1: 2 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 3,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'swings', text: '10 each leg' }, { id: 'easysquat', text: '8' }, { id: 'smalljumps', text: '10' }] },
      items: [{ id: 'onerise' }, { id: 'lunge' }, { id: 'lean' }, { id: 'leglifts' }, { id: 'squatjump' }, { id: 'hopfreeze' }, { id: 'wallsit' }] },
    sun: { title: 'steady balance', rounds: { 1: 3 }, testRounds: 1, rest: { 1: 30, 5: 25, 9: 20 }, full: 3,
      warm: { rounds: 2, minutes: 5, list: [{ id: 'jog', text: '1 minute' }, { id: 'armcircles', text: '10 each way' }, { id: 'hipopen', text: '5 each leg' }, { id: 'rises', text: '10 slow' }] },
      items: [{ id: 'passetoe' }, { id: 'arabesque' }, { id: 'halfturn' }, { id: 'throwcatch' }, { id: 'eyes' }, { id: 'tiptoe' }, { id: 'vsit' }] }
  },
  moves: {
    hollow: { n: [15, 15, 18, 18, 18, 20, 22, 22, 22, 25, 28, 28], easy: 15, test: { 1: 20, 4: 30, 8: 40, 12: 50 }, stars: 1 },
    vups: { n: [6, 7, 8, 8, 8, 9, 10, 10, 10, 11, 12, 12], easy: 5, test: { 1: 6, 4: 8, 8: 9, 12: 10 }, stars: 1 },
    arch: { n: [20, 20, 22, 22, 25, 25, 28, 28, 30, 30, 35, 35], easy: 12, test: { 1: 25, 4: 35, 8: 45, 12: 60 }, stars: 1 },
    pushups: { n: [5, 5, 6, 6, 6, 7, 8, 8, 8, 9, 10, 10], easy: 5, test: { 1: 6, 4: 9, 8: 12, 12: 16 }, stars: 1 },
    sideplank: { n: [15, 18, 20, 20, 22, 25, 28, 28, 12, 15, 18, 18], f: { 9: 'hard' }, easy: 15, test: { 1: 25, 4: 40, 8: 55, 12: 75 }, stars: 1 },
    taps: { n: [8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14], easy: 5, test: { 1: 12, 4: 16, 8: 20, 12: 24 }, stars: 1 },
    bridge: { n: [8, 9, 10, 10, 10, 11, 12, 12, 12, 13, 14, 14], easy: 6, test: { 1: 12, 4: 15, 8: 20, 12: 25 }, stars: 1 },
    plank: { n: [30, 30, 35, 35, 35, 40, 40, 40, 45, 45, 50, 50], easy: 20, test: { 1: 45, 4: 62, 8: 75, 12: 93 }, stars: 1 },
    onerise: { n: [12, 13, 14, 14, 15, 16, 17, 17, 18, 19, 20, 20], easy: 8, test: { 1: 15, 4: 21, 8: 28, 12: 36 }, stars: 1, db: true },
    lunge: { n: [10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15], easy: 6, test: { 1: 12, 4: 15, 8: 18, 12: 20 }, stars: 1, db: true },
    lean: { n: [8, 8, 9, 9, 9, 10, 10, 10, 10, 11, 12, 12], easy: 5, test: { 1: 10, 4: 12, 8: 14, 12: 16 }, stars: 1, db: true },
    leglifts: { n: [5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 7], easy: 4, test: { 1: 6, 4: 8, 8: 9, 12: 10 }, stars: 1 },
    squatjump: { n: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3], f: { 9: 'hard' }, easy: 2, test: { 1: 3, 4: 4, 8: 5, 12: 5 }, tf: { 12: 'hard' }, stars: 1 },
    hopfreeze: { n: [3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5], f: { 9: 'hard' }, easy: 2, test: { 1: 3, 4: 4, 8: 5, 12: 5 }, tf: { 12: 'hard' }, stars: 1 },
    wallsit: { n: [25, 28, 30, 30, 35, 38, 40, 40, 45, 50, 55, 55], easy: 15, test: { 1: 35, 4: 45, 8: 60, 12: 75 }, stars: 1 },
    passetoe: { n: [5, 6, 6, 6, 7, 8, 8, 8, 9, 10, 12, 12], easy: 3, test: { 1: 5, 4: 8, 8: 11, 12: 17 }, stars: 1 },
    arabesque: { n: [15, 15, 18, 18, 18, 20, 22, 22, 22, 25, 25, 25], easy: 10, test: { 1: 20, 4: 30, 8: 40, 12: 45 }, stars: 1 },
    halfturn: { n: [2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3], f: { 9: 'hard' }, easy: 1, test: { 1: 2, 4: 3, 8: 4, 12: 5 }, stars: 1 },
    throwcatch: { n: [12, 14, 15, 15, 15, 16, 18, 18, 18, 20, 22, 22], easy: 8, test: { 1: 10, 4: 20, 8: 30, 12: 40 }, stars: 1 },
    eyes: { n: [10, 12, 14, 14, 15, 16, 18, 18, 20, 22, 25, 25], easy: 5, test: { 1: 10, 4: 15, 8: 20, 12: 30 }, stars: 1 },
    tiptoe: { n: [12, 13, 14, 14, 15, 16, 18, 18, 18, 20, 22, 22], easy: 8, test: { 1: 15, 4: 20, 8: 25, 12: 30 }, stars: 1 },
    vsit: { n: [10, 12, 14, 14, 15, 18, 20, 20, 10, 12, 15, 15], f: { 9: 'hard' }, easy: 8, test: { 1: 15, 4: 20, 8: 30, 12: 20 }, tf: { 12: 'hard' }, stars: 1 }
  }
};
