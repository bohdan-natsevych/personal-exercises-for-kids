// The plan and the rules of the page as they were online until the plan editor came (commit e73234c). Never change this file: tests compare the new page with it, so that nothing that was earned or saved with it gets lost.
// ---- The plan. Change numbers here. ----
// b: amounts for weeks 1-3, 5-7 and 9-11 (one number a week, put in place of #). easy: used when the start test is "not yet".
// t: goals for the tests in weeks 1, 4, 8 and 12. mv: another drawing for that step. src: the study or program behind a goal.
// start: the start position, as in the first moment of the drawing. A step that starts another way has its own one, last in A().
const TEST_WEEKS = [1, 4, 8, 12], WEEKS = 12, STARS = 10, RATE = 100; // STARS: for a session, a full week and a full test week. RATE: cents for 10 stars until a parent changes it
const A = (n, s, mv, start) => ({ n, s, mv, start });
const EX = {
  hollow: { name: 'Hollow hold', mv: 'hollowlong', b: [A([15, 15, 18], '# seconds'), A([18, 20, 22], '# seconds'), A([22, 25, 28], '# seconds')], easy: A([15, 15, 15], '# seconds, knees bent', 'hollow'), t: ['20 seconds', '30 seconds', '40 seconds', '50 seconds'],
    start: 'Lie on your back, arms by your sides. Knees bent over your hips, like on a chair.',
    how: 'Stop when your low back lifts off the mat.', cue: 'Low back on the mat, shoulders just off it.', miss: 'Pulling with your neck.', why: 'The front of the core, for a tight body in jumps and turns.' },
  vups: { name: 'V-ups', b: [A([6, 7, 8], '# V-ups'), A([8, 9, 10], '# V-ups'), A([10, 11, 12], '# V-ups')], easy: A([5, 5, 5], '# V-ups with bent knees'), t: ['6 in 15 seconds', '8 in 15 seconds', '9 in 15 seconds', '10 in 15 seconds'],
    start: 'Lie on your back, legs long, arms long past your head.',
    how: 'Someone watches the clock. Count each time your hands reach your feet.', cue: 'Straight legs and straight arms. Go down slowly.', miss: 'Dropping the legs on the way down.', why: 'Fast, strong tummy muscles for leaps.', src: 'A Canadian provincial program for rhythmic gymnasts, open to level 2B, gives its top score from 10 in 15 seconds.' },
  arch: { name: 'Arch hold', b: [A([20, 20, 22], '# seconds'), A([25, 25, 28], '# seconds'), A([30, 30, 35], '# seconds')], easy: A([12, 12, 12], '# seconds'), t: ['25 seconds', '35 seconds', '45 seconds', '60 seconds'],
    start: 'Lie on your tummy, legs long, arms long past your head.',
    how: 'Stop when an arm or a leg touches down.', cue: 'Reach long, not high. Look at the mat.', miss: 'The head goes back and only the low back bends.', why: 'The back muscles that hold your arabesque.' },
  pushups: { name: 'Push-ups', b: [A([5, 5, 6], '# push-ups'), A([6, 7, 8], '# push-ups'), A([8, 9, 10], '# push-ups')], easy: A([5, 5, 5], '# push-ups with knees on the mat', undefined, 'Hands under your shoulders, arms straight. Knees on the mat, one line from head to knees.'), t: ['6 in a row', '9 in a row', '12 in a row', '16 in a row'],
    start: 'Hands under your shoulders, arms straight. Legs long, toes on the mat, body in one line.',
    how: 'Count the ones where your nose comes close to the mat and your body stays in one line.', cue: 'Elbows go back, close to your body.', miss: 'The tummy sags. Then put the knees down.', why: 'Strong arms and shoulders for the ball, with a tight middle.', src: 'Rhythmic gymnasts around age 10 did about 16 in one minute in a study.' },
  sideplank: { name: 'Side plank', mv: 'sideplankfeet', b: [A([15, 18, 20], '# seconds each side'), A([22, 25, 28], '# seconds each side'), A([12, 15, 18], '# seconds each side, top leg up', 'sideplankleg')], easy: A([15, 15, 15], '# seconds each side, from the knees', 'sideplank', 'Lie on your side, elbow under your shoulder, top hand on your hip. Knees bent, one leg on the other.'), t: ['25 seconds each side', '40 seconds each side', '55 seconds each side', '75 seconds each side'],
    start: 'Lie on your side, elbow under your shoulder, top hand on your hip. Legs long, one foot on the other.',
    how: 'From the feet. Stop when your hips sag.', cue: 'Elbow under the shoulder, hips forward and up.', miss: 'The hips sag or roll back.', why: 'The side of the body, which stops sideways wobbles.', src: 'Girls aged 9 averaged about 80 seconds in a study, with a very wide spread.' },
  taps: { name: 'Shoulder taps', b: [A([8, 9, 10], '# each side'), A([10, 11, 12], '# each side'), A([12, 13, 14], '# each side')], easy: A([5, 5, 5], '# each side'), t: ['12 each side', '16 each side', '20 each side', '24 each side'],
    start: 'Hands under your shoulders, arms straight. Legs long, toes on the mat, feet wide.',
    how: 'Stop when your hips start to rock.', cue: 'Feet wide. Tap slowly.', miss: 'The hips rock from side to side.', why: 'Keeps your body from twisting while the arms move.' },
  bridge: { name: 'One-leg bridge', b: [A([8, 9, 10], '# each leg'), A([10, 11, 12], '# each leg'), A([12, 13, 14], '# each leg')], easy: A([6, 6, 6], '# each leg'), t: ['12 each leg', '15 each leg', '20 each leg', '25 each leg'],
    start: 'Lie on your back, arms by your sides. One knee bent, foot flat. Other leg straight, thighs side by side.',
    how: 'Count while your hips stay level.', cue: 'Press through the heel. Thighs side by side.', miss: 'The hip of the straight leg drops.', why: 'The bottom muscle that steadies passé and arabesque.' },
  plank: { name: 'Forearm plank', b: [A([30, 30, 35], '# seconds'), A([35, 40, 40], '# seconds'), A([45, 45, 50], '# seconds')], easy: A([20, 20, 20], '# seconds'), t: ['45 seconds', '62 seconds', '75 seconds', '93 seconds'],
    start: 'Elbows under your shoulders, forearms on the mat. Knees and toes on the mat.',
    how: 'Stop the clock the second time the straight line breaks.', cue: 'Squeeze tummy and bottom, and keep breathing.', miss: 'The hips sag or stick up.', why: 'The whole front of the core.', src: 'In a Canadian fitness test, girls aged 9 reach the expected level at 62 seconds and the top level above 92.' },
  passetoe: { name: 'Passé on toes', b: [A([5, 6, 6], '2 holds of # seconds each leg'), A([7, 8, 8], '2 holds of # seconds each leg'), A([9, 10, 12], '2 holds of # seconds each leg')], easy: A([3, 3, 3], '2 holds of # seconds each leg'), t: ['5 seconds each leg', '8 seconds each leg', '11 seconds each leg', '17 seconds each leg'],
    start: 'Stand on one flat foot, arms out to the sides. Other knee out to the side, toes at the standing knee.',
    how: 'No wall. Start the clock when your hand lets go. Best of 3 tries.', cue: 'Make the standing leg straight first, then rise.', miss: 'The heel sinks. Stop there and start a new try.', why: 'The balance itself, as in both routines.', src: 'Rhythmic gymnasts around age 10 held about 11 seconds in a study, and those who qualified for nationals about 17. They trained about 24 hours a week.', note: 'If your coach teaches the knee to the front, do it that way.' },
  onerise: { name: 'One-foot rises', b: [A([12, 13, 14], '# each leg'), A([15, 16, 17], '# each leg'), A([18, 19, 20], '# each leg')], easy: A([8, 8, 8], '# each leg'), t: ['15 each leg', '21 each leg', '28 each leg', '36 each leg'],
    start: 'Face the wall, fingertips on it at chest height. One foot flat, other foot lifted behind you.',
    how: 'Fingertips on the wall, full height, knee straight.', cue: 'Only fingertips on the wall. Go to full height every time.', miss: 'Bending the knee or leaning on the wall.', why: 'Calf and foot strength to stay on toes.', src: 'Children averaged about 21 in one study (ages 8 to 12) and 36 in another (ages 7 to 9).', db: ['onerisedb', 'Hold it on the side of the working foot, arm straight down. The other hand stays on the wall.'] },
  lunge: { name: 'Backward lunge', b: [A([10, 10, 11], '# each leg'), A([12, 12, 13], '# each leg'), A([14, 14, 15], '# each leg')], easy: A([6, 6, 6], '# each leg'), t: ['12 each leg', '15 each leg', '18 each leg', '20 each leg'],
    start: 'Stand tall, feet under your hips, hands on your hips.',
    how: 'No dumbbells. Count while the front knee stays over the toes.', cue: 'Weight on the front heel. The back knee stops just above the floor.', miss: 'The front knee falls inward.', why: 'Thigh and hip strength, one leg at a time.', db: ['lungedb', 'One in each hand, arms straight down, palms facing the legs.'] },
  lean: { name: 'One-leg forward lean', b: [A([8, 8, 9], '# each leg'), A([9, 10, 10], '# each leg'), A([10, 11, 12], '# each leg')], easy: A([5, 5, 5], '# each leg'), t: ['10 each leg', '12 each leg', '14 each leg', '16 each leg'],
    start: 'Stand tall, feet side by side, arms down. Put your weight on one foot, knee soft.',
    how: 'No dumbbells. Stop when the other foot touches down.', cue: 'Head to heel tips over as one straight piece.', miss: 'The back rounds or the hip opens.', why: 'The back of the leg, the hip and the ankle.', db: ['leandb', 'Only one, in the hand on the side of the leg that lifts. It hangs straight down.'] },
  leglifts: { name: 'Slow leg lifts', b: [A([5, 5, 5], '# front, # side, # back, each leg'), A([6, 6, 6], '# front, # side, # back, each leg'), A([6, 7, 7], '# front, # side, # back, each leg')], easy: A([4, 4, 4], '# front, # side, # back, each leg'), t: ['6 each way, each leg', '8 each way, each leg', '9 each way, each leg', '10 each way, each leg'],
    start: 'Stand tall, feet side by side, arms out to the sides. Put your weight on one foot.',
    how: 'Without holding on. Count while both knees stay straight.', cue: 'Go down slower than you go up.', miss: 'Leaning away to get the leg higher.', why: 'Holding a leg up without a hand.' },
  squatjump: { name: 'Squat jump, soft landing', b: [A([2, 2, 2], '5 jumps, hold each landing # seconds'), A([3, 3, 3], '5 jumps, hold each landing # seconds'), A([3, 3, 3], '5 jumps as high as you can, hold each landing # seconds')], easy: A([2, 2, 2], '3 small jumps, hold each landing # seconds'), t: ['3 of 5 landings quiet, held 2 seconds', '4 of 5 landings quiet, held 2 seconds', '5 of 5 landings quiet, held 2 seconds', '5 of 5 landings quiet, held 3 seconds'],
    start: 'Stand on the gym mat, feet under your hips, arms down.',
    how: 'Do 5 jumps. Count the landings that are quiet and still.', cue: 'Jump on the gym mat. Land without a sound.', miss: 'Knees fall inward, or the legs land straight.', why: 'Power for jumps, and soft landings.', note: 'It stays at 5 a round. A Canadian guide for children sets 10 as the limit for one jump exercise.' },
  hopfreeze: { name: 'Hop and freeze', b: [A([3, 3, 4], '5 each leg, freeze # seconds'), A([4, 4, 5], '5 each leg, freeze # seconds'), A([5, 5, 5], '5 bigger hops each leg, freeze # seconds')], easy: A([2, 2, 2], '5 each leg, freeze # seconds'), t: ['3 of 5 each leg, still for 3 seconds', '4 of 5 each leg, still for 3 seconds', '5 of 5 each leg, still for 3 seconds', '5 of 5 each leg, still for 5 seconds'],
    start: 'Stand on one foot, knee soft. Other knee up in front, foot off the floor, arms out to the sides.',
    how: 'Do 5 on each leg. Count the ones that stay still.', cue: 'Land on the same foot with a soft knee.', miss: 'Extra little hops. Then make the hop shorter.', why: 'Stopping still on one leg, the way a jump ends.' },
  wallsit: { name: 'Wall sit', b: [A([25, 28, 30], '# seconds'), A([35, 38, 40], '# seconds'), A([45, 50, 55], '# seconds')], easy: A([15, 15, 15], '# seconds'), t: ['35 seconds', '45 seconds', '60 seconds', '75 seconds'],
    start: 'Back flat on the wall, arms down. Feet as wide as your hips, about two of your foot lengths from the wall.',
    how: 'Stop when your back leaves the wall, your hips rise or a hand pushes on a leg.', cue: 'Thighs level, knees over the heels. Keep breathing.', miss: 'Hands pushing on the thighs.', why: 'Thigh strength for jumps and soft landings.', src: 'Children aged 9 to 11 averaged about 33 seconds in a study.' },
  arabesque: { name: 'Low arabesque', b: [A([15, 15, 18], '# seconds each leg'), A([18, 20, 22], '# seconds each leg'), A([22, 25, 25], '# seconds each leg')], easy: A([10, 10, 10], '# seconds each leg'), t: ['20 seconds each leg', '30 seconds each leg', '40 seconds each leg', '45 seconds each leg'],
    start: 'Stand tall, feet side by side, arms down. Put your weight on one foot.',
    how: 'Stop when your chest drops or a knee bends.', cue: 'Lift the leg only as high as your chest can stay up.', miss: 'The hip opens to get the leg higher.', why: 'The back and bottom muscles that hold a leg behind you.' },
  halfturn: { name: 'Half turn on toes', b: [A([2, 2, 2], '5 each leg, freeze # seconds'), A([3, 3, 3], '5 each leg, freeze # seconds'), A([3, 3, 3], '5 each leg, freeze # seconds on toes')], easy: A([1, 1, 1], '3 each leg, freeze # second'), t: ['2 of 5 each leg end still', '3 of 5 each leg end still', '4 of 5 each leg end still', '5 of 5 each leg end still'],
    start: 'Stand on one flat foot, arms round in front. Other knee out to the side, toes at the standing knee.',
    how: 'Do 5 on each leg. Count the ones that end still on toes for 2 seconds.', cue: 'Rise first, then turn. Freeze at the end.', miss: 'Turning before you are balanced on your toes.', why: 'One tight shape while you turn.', note: 'Socks or half shoes, on a smooth floor. If your coach turns the other way, do that.' },
  throwcatch: { name: 'One-leg throw and catch', b: [A([12, 14, 15], '# catches each leg'), A([15, 16, 18], '# catches each leg'), A([18, 20, 22], '# catches each leg')], easy: A([8, 8, 8], '# catches each leg'), t: ['10 in a row each leg', '20 in a row each leg', '30 in a row each leg', '40 in a row each leg'],
    start: 'Stand on one flat foot. Other knee up in front, toes pointed and off the floor. Hold the ball with both hands in front of your tummy.',
    how: 'Start again from 1 if the standing foot moves or the ball drops.', cue: 'Throw just above your head. Watch the ball all the way.', miss: 'Hopping after the ball. Then throw lower.', why: 'Standing still while the hands are busy with the ball.' },
  eyes: { name: 'One-leg stand, eyes closed', b: [A([10, 12, 14], 'Up to # seconds each leg'), A([15, 16, 18], 'Up to # seconds each leg'), A([20, 22, 25], 'Up to # seconds each leg')], easy: A([5, 5, 5], 'Up to # seconds each leg'), t: ['10 seconds each leg', '15 seconds each leg', '20 seconds each leg', '30 seconds each leg'],
    start: 'Stand on one flat foot next to a wall, hands on your hips. Other knee as high as your hip. Then close your eyes.',
    how: 'Next to a wall. Stop when a foot moves or your eyes open. Best of 3 tries.', cue: 'Press the big toe, little toe and heel into the floor.', miss: 'The lifted leg leans on the standing leg.', why: 'Balance for the moments when your eyes follow the ball.' },
  tiptoe: { name: 'Tiptoe walk with the ball', b: [A([12, 13, 14], '# steps with each hand'), A([15, 16, 18], '# steps with each hand'), A([18, 20, 22], '# steps with each hand')], easy: A([8, 8, 8], '# steps with each hand'), t: ['15 steps with each hand', '20 steps with each hand', '25 steps with each hand', '30 steps with each hand'],
    start: 'Stand high on your toes. Ball on one open palm in front of you, other arm out to the side.',
    how: 'Stop when a heel drops or the ball rolls off.', cue: 'High heels, small quiet steps. The ball rests on your open palm.', miss: 'Squeezing the ball with the fingers.', why: 'Strong ankles and soft hands.' },
  vsit: { name: 'V-sit hold', b: [A([10, 12, 14], '# seconds, knees bent'), A([15, 18, 20], '# seconds, knees bent'), A([10, 12, 15], '# seconds, legs straight', 'vsitlong')], easy: A([8, 8, 8], '# seconds, toes on the floor'), t: ['15 seconds, knees bent', '20 seconds, knees bent', '30 seconds, knees bent', '20 seconds, legs straight'], tmv: [0, 0, 0, 'vsitlong'],
    start: 'Sit tall on the mat, knees bent, feet flat, arms straight in front.',
    how: 'Stop when your back rounds.', cue: 'Long back, open chest.', miss: 'The back rounds. Then put the toes on the floor.', why: 'Tummy and hip muscles that lift a leg in front.' }
};
const WARM = { jog: 'Easy jog on the spot', armcircles: 'Arm circles', swings: 'Leg swings', catcow: 'Cat and cow', easysquat: 'Easy squats', smalljumps: 'Small jumps', hipopen: 'Hip openers', rocks: 'Rocking over the hands', rises: 'Slow rises' };
const REST = [30, 25, 20]; // seconds between exercises, by block of weeks
// kind: club, home or off. rounds: in a normal week, a test week has the test and 1 round. mins: weeks that differ from 30 minutes.
// was: an exercise that took the place of an older one, after children had begun. What they marked for the old one counts for the new one.
const DAYS = [
  { tab: 'Mon', name: 'Monday', kind: 'club' },
  { tab: 'Tue', name: 'Tuesday', kind: 'home', title: 'strong core', need: 'the mat', rounds: 3, mins: { 1: 25, 12: 35 },
    warm: [['jog', '1 minute'], ['armcircles', '10 each way'], ['catcow', '8 slow'], ['rocks', '10 slow']],
    list: ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank'] },
  { tab: 'Wed', name: 'Wednesday', kind: 'club' },
  { tab: 'Thu', name: 'Thursday', kind: 'club' },
  { tab: 'Fri', name: 'Friday', kind: 'home', title: 'strong legs and feet', need: 'the gym mat and a wall', rounds: 2, mins: { 4: 35, 8: 35, 12: 40 }, db: true, was: { wallsit: 'passetoe' },
    warm: [['jog', '1 minute'], ['swings', '10 each leg'], ['easysquat', '8'], ['smalljumps', '10']],
    list: ['onerise', 'lunge', 'lean', 'leglifts', 'squatjump', 'hopfreeze', 'wallsit'] },
  { tab: 'Sat', name: 'Saturday', kind: 'off' },
  { tab: 'Sun', name: 'Sunday', kind: 'home', title: 'steady balance', need: 'your ball, the mat and a wall', rounds: 3, mins: { 1: 25, 4: 25 },
    warm: [['jog', '1 minute'], ['armcircles', '10 each way'], ['hipopen', '5 each leg'], ['rises', '10 slow']],
    list: ['passetoe', 'arabesque', 'halfturn', 'throwcatch', 'eyes', 'tiptoe', 'vsit'] }
];
const START = [
  ['You need', 'The mats, your ball, a wall and a timer.'],
  ['Warm up first', 'Every time. It is at the top of each home day.'],
  ['Good shape first', 'When you lose the shape in the drawing, stop that exercise.'],
  ['Stop if it hurts', 'Tell a parent and your coach. Tired muscles are fine. Pain is not.'],
  ['Have fun!']
];
/* What to do in a week, worked out from the marks. A mark is 'yes', 'no' or nothing; nothing counts as on plan. */
const testKey = (week, id) => 'test-' + week + '-' + id;
const fill = (a, p) => ({ text: a.s.replaceAll('#', a.n[p]), n: a.n[p], mv: a.mv, start: a.start });
function amountFor(id, week, marks) {
  const e = EX[id]; let step = 0, held = null, now = null;
  for (let b = 0; b < 3; b++) {
    if (marks[testKey(TEST_WEEKS[b], id)] === 'no') held = b ? now : fill(e.easy, 0); else { step++; held = null; }
    for (let p = 0; p < 3; p++) {
      const w = TEST_WEEKS[b] + p + (b ? 1 : 0);
      now = held || fill(e.b[step - 1], p);
      if (w === week || (p === 2 && week === TEST_WEEKS[b + 1])) return Object.assign({ held: !!held }, now, { mv: now.mv || e.mv || id });
    }
  }
}
function goalFor(id, week, marks) {
  const e = EX[id], i = TEST_WEEKS.indexOf(week); let step = 0;
  for (let k = 0; k < i; k++) if (marks[testKey(TEST_WEEKS[k], id)] !== 'no') step++;
  return { text: e.t[step], mv: (e.tmv && e.tmv[step]) || e.mv || id, again: i > 0 && marks[testKey(TEST_WEEKS[i - 1], id)] === 'no' };
}
const isTest = (w) => TEST_WEEKS.includes(w), testsOf = (d) => d.list || []; // in a test week every exercise of the day has a test
const allTests = () => DAYS.flatMap(testsOf);

/* Stars. Nothing is counted up and saved: what she earned comes from the confirmed sessions, what is paid from the payments. */
const HOME = DAYS.filter((d) => d.kind === 'home'), sid = (w, d) => w + '-' + d.tab.toLowerCase();
/* What makes an exercise done: its rounds, and in a test week the test and then one round. The test is marked by its answer. A round has its own mark, the name of the exercise with the number of the round behind it.
   The round of a test week has number 2, because the test was counted as round 1 before: what is saved from then still counts.
   A mark without a number means all rounds. The page saved only that one before every round had its own mark, so it always counts. */
const tickKey = (w, d, id) => 'tick-' + sid(w, d) + '-' + id;
const roundsOf = (w, d) => isTest(w) ? [2] : Array.from({ length: d.rounds }, (_, i) => i + 1); // their numbers
const oldKey = (w, d, id) => d.was && d.was[id] ? tickKey(w, d, d.was[id]) : ''; // the marks of the exercise that stood here before
const ticked = (k, r, marks) => !!(k && (marks[k] || marks[k + r]));
const roundDone = (w, d, id, r, marks) => ticked(tickKey(w, d, id), r, marks) || ticked(oldKey(w, d, id), r, marks);
const testDone = (w, d, id, marks) => !!marks[testKey(w, id)] || ticked(oldKey(w, d, id), 1, marks); // the exercise before a swap had no test, so its round 1 stands for it
const moveDone = (w, d, id, marks) => (!isTest(w) || testDone(w, d, id, marks)) && roundsOf(w, d).every((r) => roundDone(w, d, id, r, marks));

function sessionState(w, d, marks) { // open, back (sent back), wait (for a parent), ok (confirmed), rest (excused)
  const ok = marks['ok-' + sid(w, d)], done = marks['done-' + sid(w, d)];
  return ok === 'yes' ? 'ok' : ok === 'excused' ? 'rest' : done === 'waiting' ? 'wait' : done === 'back' ? 'back' : 'open';
}
const testsDone = (w, d, marks) => testsOf(d).every((id) => marks[testKey(w, id)] || (d.was && d.was[id])); // a session from before a swap has no answer for the new exercise. A newer one can't be sent without it
function weekState(w, marks) {
  const st = HOME.map((d) => sessionState(w, d, marks)), n = (x) => st.filter((s) => s === x).length, settled = n('ok') + n('rest') === 3, bonus = settled && n('ok') > 0;
  return { st, ok: n('ok'), wait: n('wait'), sent: n('ok') + n('rest') + n('wait'), settled, bonus, tests: bonus && isTest(w) && HOME.every((d, i) => st[i] !== 'ok' || testsDone(w, d, marks)) };
}
function earnedItems(marks) { // each item is worth STARS: s = session, b = full week, t = every test
  const out = [];
  for (let w = 1; w <= WEEKS; w++) { const s = weekState(w, marks); HOME.forEach((d, i) => { if (s.st[i] === 'ok') out.push('s-' + sid(w, d)); }); if (s.bonus) out.push('b-' + w); if (s.tests) out.push('t-' + w); }
  return out;
}
function toPay(marks, payments) { const paid = new Set(payments.flatMap((p) => p.items)); return earnedItems(marks).filter((i) => !paid.has(i)); } // a payment covers its items, so a double tap changes nothing
const starsOf = (items) => items.length * STARS, centsOf = (stars, rate) => Math.round(stars * rate / 10), money = (cents) => 'C$' + (cents / 100).toFixed(2);
function currentWeek(marks) { let last = 0; for (let w = 1; w <= WEEKS; w++) if (weekState(w, marks).st.some((s) => s !== 'open') || Object.keys(marks).some((k) => k.startsWith('tick-' + w + '-'))) last = w; return !last ? 1 : weekState(last, marks).sent === 3 ? Math.min(last + 1, WEEKS) : last; }
const payId = (items) => { let a = 2166136261, b = 5381; for (const c of items.slice().sort().join()) { a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; b = (Math.imul(b, 33) + c.charCodeAt(0)) >>> 0; } return 'paid-' + a.toString(36) + b.toString(36); }; // the same sessions give the same payment
