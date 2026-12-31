// ---- The plan. Change numbers here. ----
// b: amounts for weeks 1-3, 5-7 and 9-11 (one number a week, put in place of #). easy: used when the start test is "not yet".
// t: goals for the tests in weeks 1, 4, 8 and 12. mv: another drawing for that step. src: where a goal comes from.
const TEST_WEEKS = [1, 4, 8, 12], WEEKS = 12, STARS = 10, RATE = 100; // STARS: for a session, a full week and a full test week. RATE: cents for 10 stars until a parent changes it
const A = (n, s, mv) => ({ n, s, mv });
const EX = {
  hollow: { name: 'Hollow hold', mv: 'hollowlong', b: [A([15, 15, 18], '# seconds'), A([18, 20, 22], '# seconds'), A([22, 25, 28], '# seconds')], easy: A([15, 15, 15], '# seconds, knees bent', 'hollow'), t: ['20 seconds', '30 seconds', '40 seconds', '50 seconds'],
    how: 'Stop when your low back lifts off the mat.', cue: 'Low back on the mat, shoulders just off it.', miss: 'Pulling with your neck.', why: 'The front of the core, for a tight body in jumps and turns.' },
  vups: { name: 'V-ups', b: [A([6, 7, 8], '# V-ups'), A([8, 9, 10], '# V-ups'), A([10, 11, 12], '# V-ups')], easy: A([5, 5, 5], '# V-ups with bent knees'), t: ['6 in 15 seconds', '8 in 15 seconds', '9 in 15 seconds', '10 in 15 seconds'],
    how: 'Someone watches the clock. Count each time your hands reach your feet.', cue: 'Straight legs and straight arms. Go down slowly.', miss: 'Dropping the legs on the way down.', why: 'Fast, strong tummy muscles for leaps.', src: 'A Canadian provincial program for rhythmic gymnasts, open to level 2B, gives its top score from 10 in 15 seconds.' },
  arch: { name: 'Arch hold', b: [A([20, 20, 22], '# seconds'), A([25, 25, 28], '# seconds'), A([30, 30, 35], '# seconds')], easy: A([12, 12, 12], '# seconds'), t: ['25 seconds', '35 seconds', '45 seconds', '60 seconds'],
    how: 'Stop when an arm or a leg touches down.', cue: 'Reach long, not high. Look at the mat.', miss: 'The head goes back and only the low back bends.', why: 'The back muscles that hold your arabesque.' },
  pushups: { name: 'Push-ups', b: [A([5, 5, 6], '# push-ups'), A([6, 7, 8], '# push-ups'), A([8, 9, 10], '# push-ups')], easy: A([5, 5, 5], '# push-ups with knees on the mat'), t: ['6 in a row', '9 in a row', '12 in a row', '16 in a row'],
    how: 'Count the ones where your nose comes close to the mat and your body stays in one line.', cue: 'Elbows go back, close to your body.', miss: 'The tummy sags. Then put the knees down.', why: 'Strong arms and shoulders for the ball, with a tight middle.', src: 'Rhythmic gymnasts around age 10 did about 16 in one minute in a study.' },
  sideplank: { name: 'Side plank', mv: 'sideplankfeet', b: [A([15, 18, 20], '# seconds each side'), A([22, 25, 28], '# seconds each side'), A([12, 15, 18], '# seconds each side, top leg up', 'sideplankleg')], easy: A([15, 15, 15], '# seconds each side, from the knees', 'sideplank'), t: ['25 seconds each side', '40 seconds each side', '55 seconds each side', '75 seconds each side'],
    how: 'From the feet. Stop when your hips sag.', cue: 'Elbow under the shoulder, hips forward and up.', miss: 'The hips sag or roll back.', why: 'The side of the body, which stops sideways wobbles.', src: 'Girls aged 9 averaged about 80 seconds in a study, with a very wide spread.' },
  taps: { name: 'Shoulder taps', b: [A([8, 9, 10], '# each side'), A([10, 11, 12], '# each side'), A([12, 13, 14], '# each side')], easy: A([5, 5, 5], '# each side'), t: ['12 each side', '16 each side', '20 each side', '24 each side'],
    how: 'Stop when your hips start to rock.', cue: 'Feet wide. Tap slowly.', miss: 'The hips rock from side to side.', why: 'Keeps your body from twisting while the arms move.' },
  bridge: { name: 'One-leg bridge', b: [A([8, 9, 10], '# each leg'), A([10, 11, 12], '# each leg'), A([12, 13, 14], '# each leg')], easy: A([6, 6, 6], '# each leg'), t: ['12 each leg', '15 each leg', '20 each leg', '25 each leg'],
    how: 'Count while your hips stay level.', cue: 'Press through the heel. Thighs side by side.', miss: 'The hip of the straight leg drops.', why: 'The bottom muscle that steadies passé and arabesque.' },
  plank: { name: 'Forearm plank', b: [A([30, 30, 35], '# seconds'), A([35, 40, 40], '# seconds'), A([45, 45, 50], '# seconds')], easy: A([20, 20, 20], '# seconds'), t: ['45 seconds', '62 seconds', '75 seconds', '93 seconds'],
    how: 'Stop the clock the second time the straight line breaks.', cue: 'Squeeze tummy and bottom, and keep breathing.', miss: 'The hips sag or stick up.', why: 'The whole front of the core.', src: 'In a Canadian fitness test, girls aged 9 reach the expected level at 62 seconds and the top level above 92.' },
  passetoe: { name: 'Passé on toes', b: [A([5, 6, 6], '2 holds of # seconds each leg'), A([7, 8, 8], '2 holds of # seconds each leg'), A([9, 10, 12], '2 holds of # seconds each leg')], easy: A([3, 3, 3], '2 holds of # seconds each leg'), t: ['5 seconds each leg', '8 seconds each leg', '11 seconds each leg', '17 seconds each leg'],
    how: 'No wall. Start the clock when your hand lets go. Best of 3 tries.', cue: 'Make the standing leg straight first, then rise.', miss: 'The heel sinks. Stop there and start a new try.', why: 'The balance itself, as in both routines.', src: 'Rhythmic gymnasts around age 10 held about 11 seconds in a study, and those who qualified for nationals about 17. They trained about 24 hours a week.', note: 'If your coach teaches the knee to the front, do it that way.' },
  onerise: { name: 'One-foot rises', b: [A([12, 13, 14], '# each leg'), A([15, 16, 17], '# each leg'), A([18, 19, 20], '# each leg')], easy: A([8, 8, 8], '# each leg'), t: ['15 each leg', '21 each leg', '28 each leg', '36 each leg'],
    how: 'Fingertips on the wall, full height, knee straight.', cue: 'Only fingertips on the wall. Go to full height every time.', miss: 'Bending the knee or leaning on the wall.', why: 'Calf and foot strength to stay on toes.', src: 'Children averaged about 21 in one study (ages 8 to 12) and 36 in another (ages 7 to 9).', db: ['onerisedb', 'Hold it on the side of the working foot, arm straight down. The other hand stays on the wall.'] },
  lunge: { name: 'Backward lunge', b: [A([10, 10, 11], '# each leg'), A([12, 12, 13], '# each leg'), A([14, 14, 15], '# each leg')], easy: A([6, 6, 6], '# each leg'), t: ['12 each leg', '15 each leg', '18 each leg', '20 each leg'],
    how: 'No dumbbells. Count while the front knee stays over the toes.', cue: 'Weight on the front heel. The back knee stops just above the floor.', miss: 'The front knee falls inward.', why: 'Thigh and hip strength, one leg at a time.', db: ['lungedb', 'One in each hand, arms straight down, palms facing the legs.'] },
  lean: { name: 'One-leg forward lean', b: [A([8, 8, 9], '# each leg'), A([9, 10, 10], '# each leg'), A([10, 11, 12], '# each leg')], easy: A([5, 5, 5], '# each leg'), t: ['10 each leg', '12 each leg', '14 each leg', '16 each leg'],
    how: 'No dumbbells. Stop when the other foot touches down.', cue: 'Head to heel tips over as one straight piece.', miss: 'The back rounds or the hip opens.', why: 'The back of the leg, the hip and the ankle.', db: ['leandb', 'Only one, in the hand on the side of the leg that lifts. It hangs straight down.'] },
  leglifts: { name: 'Slow leg lifts', b: [A([5, 5, 5], '# front, # side, # back, each leg'), A([6, 6, 6], '# front, # side, # back, each leg'), A([6, 7, 7], '# front, # side, # back, each leg')], easy: A([4, 4, 4], '# front, # side, # back, each leg'), t: ['6 each way, each leg', '8 each way, each leg', '9 each way, each leg', '10 each way, each leg'],
    how: 'Without holding on. Count while both knees stay straight.', cue: 'Go down slower than you go up.', miss: 'Leaning away to get the leg higher.', why: 'Holding a leg up without a hand.' },
  squatjump: { name: 'Squat jump, soft landing', b: [A([2, 2, 2], '5 jumps, hold each landing # seconds'), A([3, 3, 3], '5 jumps, hold each landing # seconds'), A([3, 3, 3], '5 jumps as high as you can, hold each landing # seconds')], easy: A([2, 2, 2], '3 small jumps, hold each landing # seconds'), t: ['3 of 5 landings quiet, held 2 seconds', '4 of 5 landings quiet, held 2 seconds', '5 of 5 landings quiet, held 2 seconds', '5 of 5 landings quiet, held 3 seconds'],
    how: 'Do 5 jumps. Count the landings that are quiet and still.', cue: 'Jump on the gym mat. Land without a sound.', miss: 'Knees fall inward, or the legs land straight.', why: 'Power for jumps, and soft landings.', note: 'It stays at 5 a round. A Canadian guide for children sets 10 as the limit for one jump exercise.' },
  hopfreeze: { name: 'Hop and freeze', b: [A([3, 3, 4], '5 each leg, freeze # seconds'), A([4, 4, 5], '5 each leg, freeze # seconds'), A([5, 5, 5], '5 bigger hops each leg, freeze # seconds')], easy: A([2, 2, 2], '5 each leg, freeze # seconds'), t: ['3 of 5 each leg, still for 3 seconds', '4 of 5 each leg, still for 3 seconds', '5 of 5 each leg, still for 3 seconds', '5 of 5 each leg, still for 5 seconds'],
    how: 'Do 5 on each leg. Count the ones that stay still.', cue: 'Land on the same foot with a soft knee.', miss: 'Extra little hops. Then make the hop shorter.', why: 'Stopping still on one leg, the way a jump ends.' },
  arabesque: { name: 'Low arabesque', b: [A([15, 15, 18], '# seconds each leg'), A([18, 20, 22], '# seconds each leg'), A([22, 25, 25], '# seconds each leg')], easy: A([10, 10, 10], '# seconds each leg'), t: ['20 seconds each leg', '30 seconds each leg', '40 seconds each leg', '45 seconds each leg'],
    how: 'Stop when your chest drops or a knee bends.', cue: 'Lift the leg only as high as your chest can stay up.', miss: 'The hip opens to get the leg higher.', why: 'The back and bottom muscles that hold a leg behind you.' },
  halfturn: { name: 'Half turn on toes', b: [A([2, 2, 2], '5 each leg, freeze # seconds'), A([3, 3, 3], '5 each leg, freeze # seconds'), A([3, 3, 3], '5 each leg, freeze # seconds on toes')], easy: A([1, 1, 1], '3 each leg, freeze # second'), t: ['2 of 5 each leg end still', '3 of 5 each leg end still', '4 of 5 each leg end still', '5 of 5 each leg end still'],
    how: 'Do 5 on each leg. Count the ones that end still on toes for 2 seconds.', cue: 'Rise first, then turn. Freeze at the end.', miss: 'Turning before you are balanced on your toes.', why: 'One tight shape while you turn.', note: 'Socks or half shoes, on a smooth floor. If your coach turns the other way, do that.' },
  throwcatch: { name: 'One-leg throw and catch', b: [A([12, 14, 15], '# catches each leg'), A([15, 16, 18], '# catches each leg'), A([18, 20, 22], '# catches each leg')], easy: A([8, 8, 8], '# catches each leg'), t: ['10 in a row each leg', '20 in a row each leg', '30 in a row each leg', '40 in a row each leg'],
    how: 'Start again from 1 if the standing foot moves or the ball drops.', cue: 'Throw just above your head. Watch the ball all the way.', miss: 'Hopping after the ball. Then throw lower.', why: 'Standing still while the hands are busy with the ball.' },
  eyes: { name: 'One-leg stand, eyes closed', b: [A([10, 12, 14], 'Up to # seconds each leg'), A([15, 16, 18], 'Up to # seconds each leg'), A([20, 22, 25], 'Up to # seconds each leg')], easy: A([5, 5, 5], 'Up to # seconds each leg'), t: ['10 seconds each leg', '15 seconds each leg', '20 seconds each leg', '30 seconds each leg'],
    how: 'Next to a wall. Stop when a foot moves or your eyes open. Best of 3 tries.', cue: 'Press the big toe, little toe and heel into the floor.', miss: 'The lifted leg leans on the standing leg.', why: 'Balance for the moments when your eyes follow the ball.' },
  tiptoe: { name: 'Tiptoe walk with the ball', b: [A([12, 13, 14], '# steps with each hand'), A([15, 16, 18], '# steps with each hand'), A([18, 20, 22], '# steps with each hand')], easy: A([8, 8, 8], '# steps with each hand'), t: ['15 steps with each hand', '20 steps with each hand', '25 steps with each hand', '30 steps with each hand'],
    how: 'Stop when a heel drops or the ball rolls off.', cue: 'High heels, small quiet steps. The ball rests on your open palm.', miss: 'Squeezing the ball with the fingers.', why: 'Strong ankles and soft hands.' },
  vsit: { name: 'V-sit hold', b: [A([10, 12, 14], '# seconds, knees bent'), A([15, 18, 20], '# seconds, knees bent'), A([10, 12, 15], '# seconds, legs straight', 'vsitlong')], easy: A([8, 8, 8], '# seconds, toes on the floor'), t: ['15 seconds, knees bent', '20 seconds, knees bent', '30 seconds, knees bent', '20 seconds, legs straight'], tmv: [0, 0, 0, 'vsitlong'],
    how: 'Stop when your back rounds.', cue: 'Long back, open chest.', miss: 'The back rounds. Then put the toes on the floor.', why: 'Tummy and hip muscles that lift a leg in front.' }
};
const WARM = { jog: 'Easy jog on the spot', armcircles: 'Arm circles', swings: 'Leg swings', catcow: 'Cat and cow', easysquat: 'Easy squats', smalljumps: 'Small jumps', hipopen: 'Hip openers', rocks: 'Rocking over the hands', rises: 'Slow rises' };
const REST = [30, 25, 20]; // seconds between exercises, by block of weeks
// kind: club, home or off. skip: tested on another day. mins: weeks that differ from 30 minutes. single: test weeks with the test round only.
const DAYS = [
  { tab: 'Mon', name: 'Monday', kind: 'club' },
  { tab: 'Tue', name: 'Tuesday', kind: 'home', title: 'strong core', need: 'the mat', rounds: 3, mins: { 1: 25 },
    warm: [['jog', '1 minute'], ['armcircles', '10 each way'], ['catcow', '8 slow'], ['rocks', '10 slow']],
    list: ['hollow', 'vups', 'arch', 'pushups', 'sideplank', 'taps', 'bridge', 'plank'] },
  { tab: 'Wed', name: 'Wednesday', kind: 'club' },
  { tab: 'Thu', name: 'Thursday', kind: 'club' },
  { tab: 'Fri', name: 'Friday', kind: 'home', title: 'strong legs and feet', need: 'the gym mat and a wall', rounds: 2, mins: { 8: 25 }, single: [8, 12], db: true, skip: ['passetoe'],
    warm: [['jog', '1 minute'], ['swings', '10 each leg'], ['easysquat', '8'], ['smalljumps', '10']],
    list: ['passetoe', 'onerise', 'lunge', 'lean', 'leglifts', 'squatjump', 'hopfreeze'] },
  { tab: 'Sat', name: 'Saturday', kind: 'off' },
  { tab: 'Sun', name: 'Sunday', kind: 'home', title: 'steady balance', need: 'your ball, the mat and a wall', rounds: 3, mins: { 1: 25, 4: 25 },
    warm: [['jog', '1 minute'], ['armcircles', '10 each way'], ['hipopen', '5 each leg'], ['rises', '10 slow']],
    list: ['passetoe', 'arabesque', 'halfturn', 'throwcatch', 'eyes', 'tiptoe', 'vsit'] }
];
const START = [
  ['You need', 'The mats, your ball, a wall and a timer.'],
  ['Warm up first', 'Every time. It is at the top of each home day.'],
  ['Good shape first', 'When you lose the shape in the drawing, stop that exercise.'],
  ['Stop if it hurts', 'Tell a parent and your coach. Tired muscles are fine. Pain is not. Resting when you are sick or hurt never costs your week bonus.'],
  ['Test weeks', 'Weeks 1, 4, 8 and 12. Try each goal and tap Passed or Not yet. Your next numbers change by themselves.'],
  ['Stars', 'Tap Done after each round of an exercise, then I\'m done at the end. When a parent confirms it, you get 10 stars. All 3 sessions in a week give 10 more.']
];
const PARENT = [
  ['Time', 'Three home sessions of about 30 minutes, warm-up included. With 9 hours at the club that makes 10 and a half hours a week.'],
  ['Stars and money', 'Set a PIN under the "For parents" button at the top before your child starts. There you confirm sessions, excuse a missed one and tap Paid when you have paid. 10 stars are worth C$1 until you change it.'],
  ['Private link', 'Open the same private link on every phone or tablet, and all of them show the same stars. Anyone who has the link can see and change them, so keep it in the family.'],
  ['Missed a day', 'Leave it out. Do not add it to a club day or to Saturday.'],
  ['Goals', 'Each goal says under "More" if it comes from a study or a program for gymnasts. The other goals are estimates, so show them to the coach.'],
  ['Dumbbells', 'Optional, on Friday only, with an adult in the room. Start after 15 clean ones on each leg without weight, with about 0.5 to 1 kg each. It is right if 10 clean ones are possible.']
];
