
(function(){
'use strict';
if(typeof window === 'undefined' || window.StelloreTales) return;
const D = window.StelloreData;
/* 🗺️ Aowu's floor print S 15 (Drive `Stellore — maps.md`): C Core · P post · S start · T strong tower · 1 2 walls, 1 first. y and x count from 0, the Core is (7, 7) */
const TALES = {
  crater: {n: 1, name: 'Starfall Crater', em: '☄️', mood: 'Worried',
    print: [
      '     .....     ',
      '   ..1..2...   ',
      '  ...1.P2....  ',
      ' ..2.11T1222.. ',
      ' ..2.......... ',
      '...2.......111.',
      '.221.......1...',
      '..PT...C...TP..',
      '...1.......122S',
      '.111.......2...',
      ' ..........2.. ',
      ' ..2221T11.2.. ',
      '  ....2P.1...  ',
      '   ...2..1..   ',
      '     .....     '],
    /* right → bottom → left → top, two laps, then the Core */
    posts: {0: [14, 8], 1: [12, 7], 2: [7, 12], 3: [2, 7], 4: [7, 2]}, way: '0123412347', pace: 0.5, tune: [1.6, 2, 2.6, 3, 2.3, 1.4], laps: 2,
    /* 🔥 where Nova walked the ground is still warm: a rock placed here comes out one step bigger */
    warm: [[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [4, 6], [4, 7], [4, 8], [5, 9], [5, 10], [6, 11], [7, 11], [8, 11], [9, 12], [9, 13]],
    /* the look: rim, stone dark, stone light, light, rock on the cliffs — one crater, four quarters that belong together */
    pet: {1: ['#FF9A5A', '#6A4A5E', '#2C2140', '#FFD9A0', 'oli'], 2: ['#E8705A', '#5E4258', '#281D3A', '#FFC59A', 'oli'], 3: ['#C86A8A', '#54405E', '#241C3C', '#FFC0B0', 'oli'], 4: ['#F0884A', '#64465A', '#2A1F3C', '#FFD09A', 'oli']},
    rim: 'tf-rim1', bits: [['tf-star1', 2], ['tf-glass1', 1]], stone: '#4A3A55', pip: [3, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Flare'], 10: ['🔮', 'Orb Keeper Geyser'], 15: ['🔮', 'Orb Keeper Quake'], 20: ['🪨', 'Big Rubble'], 25: ['🔮', 'Orb Keeper Sprite']}, truth: 'True Rubble', key: 'rubble', school: {20: 'roll'}},
  /* 💨 Aowu's floor print M 21 (the Core is (10, 10)). The wind blows on one side of the canyon and turns every 5 nights */
  canyon: {n: 2, name: 'Canyon Winds', em: '💨', mood: 'Missing someone',
    print: [
      '        .....        ',
      '     ..2.222....     ',
      '    ...2...1.....    ',
      '   ....2...1......   ',
      '  .....2..P1.......  ',
      ' .......1T111....... ',
      ' ................... ',
      ' ...............2222 ',
      '.....1.........1.....',
      '.21111.........T...2.',
      '.2..P1....C....1P..2.',
      '.2...T.........11112S',
      '.....1.........1.....',
      ' 2222............... ',
      ' ................... ',
      ' .......111T1....... ',
      '  .......1P..2.....  ',
      '   ......1...2....   ',
      '    .....1...2...    ',
      '     ....222.2..     ',
      '        .....        '],
    posts: {0: [20, 11], 1: [16, 10], 2: [10, 16], 3: [4, 10], 4: [10, 4]}, way: '0123412347', pace: 0.55, tune: [1.6, 1.7, 1.8, 1.8, 1.4, 1.3], laps: 2,
    /* 0 right, 1 bottom, 2 left, 3 top: who walks on that side is pushed along, f times as fast */
    wind: {every: 5, f: 1.35, turn: [2, 1, 0, 3]},
    pet: {1: ['#E88A6A', '#7A4652', '#3A2246', '#FFD0A8', 'neu'], 2: ['#C878B0', '#66406A', '#30204A', '#F8C0E0', 'neu'], 3: ['#A07CE0', '#544078', '#2A2050', '#D8C4FF', 'neu'], 4: ['#D88088', '#70445E', '#361F48', '#FFC8C0', 'neu']},
    rim: 'tf-rim2', bits: [['tf-wind1', 2], ['tf-star1', 1]], stone: '#6A4058', pip: [9, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Quake'], 10: ['🔮', 'Orb Keeper Sprite'], 15: ['🔮', 'Orb Keeper Flare'], 20: ['🌫️', 'Mama Nebby'], 25: ['🔮', 'Orb Keeper Glint']}, truth: 'True Mama Nebby', key: 'mama', school: {20: 'sister'}},
  /* 🌊 the same print seen in a mirror, so the walkers go round the other way. The ring river carries them along */
  delta: {n: 3, name: 'River Delta', em: '🌊', mood: 'In a hurry, alone',
    print: [
      '        .....        ',
      '     ....222.2..     ',
      '    .....1...2...    ',
      '   ......1...2....   ',
      '  .......1P..2.....  ',
      ' .......111T1....... ',
      ' ................... ',
      ' 2222............... ',
      '.....1.........1.....',
      '.2...T.........11112.',
      '.2..P1....C....1P..2.',
      'S21111.........T...2.',
      '.....1.........1.....',
      ' ...............2222 ',
      ' ................... ',
      ' .......1T111....... ',
      '  .....2..P1.......  ',
      '   ....2...1......   ',
      '    ...2...1.....    ',
      '     ..2.222....     ',
      '        .....        '],
    posts: {0: [0, 11], 1: [4, 10], 2: [10, 16], 3: [16, 10], 4: [10, 4]}, way: '0123412347', pace: 0.55, tune: [1.6, 1.7, 2.1, 2.1, 1.5, 1.4], laps: 2,
    /* ring = how far from the Core (in squares) the river runs, turn = the way it flows (-1 left, bottom, right, top). With the river f times as fast, against it g times. A tower with a water orb within `near` squares of it shines `dmg` stronger */
    river: {ring: 4, turn: -1, f: 1.5, g: 0.7, near: 2, dmg: 0.25},
    pet: {1: ['#5AD0C0', '#2E5A66', '#172C48', '#B8FFF0', 'hyd'], 2: ['#5AA8F0', '#2E4C70', '#18264C', '#C0E4FF', 'hyd'], 3: ['#6CC89A', '#315C5C', '#182E44', '#D0FFE0', 'hyd'], 4: ['#7AB8E8', '#38507A', '#1B2850', '#D0ECFF', 'hyd']},
    rim: 'tf-rim3', fall: [2.1, 3.7], bits: [['tf-shell1', 2], ['tf-glass1', 1]], stone: '#2E4A5C', pip: [11, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Geyser'], 10: ['🔮', 'Orb Keeper Quake'], 15: ['🔮', 'Orb Keeper Redspot'], 20: ['☄️', 'Comet Queen'], 25: ['🔮', 'Orb Keeper Flare']}, truth: 'True Comet Queen', key: 'queen', school: {20: 'trail'}},
  /* ⛈️ st-r26: the first big map, 29 squares (Aowu's pinwheel, grown from his print M 21). A storm cloud stands over one side. When the night starts, lightning goes into the strongest tower on that side and charges it until morning */
  peak: {n: 4, name: 'Storm Peak', em: '⛈️', mood: 'Lonely',
    print: [
      '           .......           ',
      '        ...2.22......        ',
      '      .....2...2.......      ',
      '     ......2...1........     ',
      '    .......2...1.........    ',
      '   ........2..P1..........   ',
      '  ..........11T11..........  ',
      '  .........................  ',
      ' ........................... ',
      ' ........................... ',
      ' ........................... ',
      '.......................22222.',
      '......1...............1......',
      '..21111...............1....2.',
      '.2...PT.......C.......TP...2.',
      '.2....1...............11112.S',
      '......1...............1......',
      '.22222.......................',
      ' ........................... ',
      ' ........................... ',
      ' ........................... ',
      '  .........................  ',
      '  ..........11T11..........  ',
      '   ..........1P..2........   ',
      '    .........1...2.......    ',
      '     ........1...2......     ',
      '      .......2...2.....      ',
      '        ......22.2...        ',
      '           .......           '],
    posts: {0: [28, 15], 1: [23, 14], 2: [14, 23], 3: [5, 14], 4: [14, 5]}, way: '0123412347', pace: 0.72, tune: [1.5, 1.25, 1.3, 1.3, 1.1, 1], laps: 2,
    /* turn = the side the cloud stands on, night by night (0 right, 1 bottom, 2 left, 3 top) · dmg = how much stronger the charged tower shines */
    storm: {turn: [0, 2, 1, 3], dmg: 0.75},
    pet: {1: ['#8FA6D8', '#3E4A72', '#1C2344', '#D8E6FF', 'qua'], 2: ['#A098E0', '#443F74', '#201F48', '#E0DAFF', 'qua'], 3: ['#7FB4D8', '#36506E', '#1A2742', '#CDEBFF', 'qua'], 4: ['#B8A8D8', '#4C4670', '#241F44', '#EEE2FF', 'qua']},
    rim: 'tf-rim4', bits: [['tf-bolt1', 2], ['tf-glass1', 1]], stone: '#3A4260', pip: [15, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Sprite'], 10: ['🔮', 'Orb Keeper Flare'], 15: ['🔮', 'Orb Keeper Geyser'], 20: ['🕳️', 'Hungry Hole'], 25: ['🔮', 'Orb Keeper Quake']}, truth: 'True Hungry Hole', key: 'hole', school: {20: 'swallow'}},
  /* 🧲 every second night the laps go the other way round: `back` is the way they walk then */
  mesa: {n: 5, name: 'Magnet Mesa', em: '🧲', mood: 'Afraid to let go',
    print: [
      '           ..2....           ',
      '        .....2..2....        ',
      '      .......2..2......      ',
      '     ........1..1.......     ',
      '    .........1..1........    ',
      '   ..........1P11222......   ',
      '  ............T............  ',
      '  .........................  ',
      ' ........................... ',
      ' ....2...................... ',
      ' ....2...................... ',
      '.....2.......................',
      '.22111.......................',
      '.....1.................111222',
      '.....PT.......C.......TP.....',
      '222111.................1....S',
      '.......................11122.',
      '.......................2.....',
      ' ......................2.... ',
      ' ......................2.... ',
      ' ........................... ',
      '  .........................  ',
      '  ............T............  ',
      '   ......22211P1..........   ',
      '    ........1..1.........    ',
      '     .......1..1........     ',
      '      ......2..2.......      ',
      '        ....2..2.....        ',
      '           ....2..           '],
    posts: {0: [28, 15], 1: [23, 14], 2: [14, 23], 3: [5, 14], 4: [14, 5]}, way: '0123412347', back: '0143214327', pace: 0.72, tune: [1.3, 1.1, 1.3, 1.3, 0.8, 0.8], laps: 2,
    pet: {1: ['#E0785A', '#74384A', '#341D3C', '#FFC8A8', 'cho'], 2: ['#B06AC0', '#5A3868', '#2C1F48', '#ECC4FF', 'cho'], 3: ['#5A90E0', '#364878', '#1E2450', '#C0DCFF', 'cho'], 4: ['#D8788A', '#6C3A58', '#321E42', '#FFC8D8', 'cho']},
    rim: 'tf-rim5', bits: [['tf-lode1', 2], ['tf-needle1', 1]], stone: '#5A3448', pip: [15, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Glint'], 10: ['🔮', 'Orb Keeper Redspot'], 15: ['🔮', 'Orb Keeper Quake'], 20: ['🧲', 'Magnetar'], 25: ['🔮', 'Orb Keeper Sprite']}, truth: 'True Magnetar', key: 'magnetar', school: {20: 'pull'}},
  /* 🌙 `hop`: the Moon is light, so everybody hops over one thing that stands alone in the way. Two in a row stop them, so walls here are two thick */
  moon: {n: 6, name: 'Moon Base', em: '🌙', mood: 'Hope',
    print: [
      '           .......           ',
      '        ........33...        ',
      '      ...33.....33.....      ',
      '     ....33.....33......     ',
      '    .......333.33........    ',
      '   ........333.33.........   ',
      '  ............3............  ',
      '  ............3............  ',
      ' ........................... ',
      ' ........................44. ',
      ' ........................44. ',
      '.222...................44....',
      '.222.2.................44....',
      '....22.................44....',
      '....2.22......C......44......',
      '....22.................44...S',
      '....22.................44444.',
      '....22...................444.',
      ' .22........................ ',
      ' .22........................ ',
      ' ........................... ',
      '  ............1............  ',
      '  ............1............  ',
      '   .........11.111........   ',
      '    .........11111.......    ',
      '     ......11.....11....     ',
      '      .....11.....11...      ',
      '        ...11........        ',
      '           .......           '],
    posts: {0: [28, 15], 1: [23, 14], 2: [14, 23], 3: [5, 14], 4: [14, 5]}, way: '0123412347', hop: 1, pace: 0.72, tune: [1.1, 1, 1.25, 1.2, 0.85, 0.75], laps: 2,
    pet: {1: ['#C8D0E8', '#5A628A', '#262B4C', '#F4F8FF', 'cho'], 2: ['#A8B4E0', '#48548A', '#20264A', '#DCE6FF', 'cho'], 3: ['#E0CFA8', '#7A6A5A', '#33304A', '#FFF2D0', 'cho'], 4: ['#B8C8D8', '#4E6480', '#222C48', '#E4F2FF', 'cho']},
    rim: 'tf-rim6', bits: [['tf-moon1', 2], ['tf-star1', 1]], stone: '#5A6284', pip: [15, 1], nights: [21, 21, 21, 25, 30, 30], boss: 20, sign: 10,
    bosses: {5: ['🔮', 'Orb Keeper Sprite'], 10: ['🔮', 'Orb Keeper Glint'], 15: ['🔮', 'Orb Keeper Flare'], 20: ['🌟', 'Nova'], 25: ['🔮', 'Orb Keeper Geyser']}, truth: 'True Nova', key: 'nova', school: {20: 'swallow'}}
};
/* 👑 True Forms: the boss as it really is. It keeps the trick it has and gets one new one. Big Rubble: open = how much light counts while it is open, shut = while it rolls, rest = seconds it stays open at a post, calm = its share of the night */
const TRUTHS = {'True Rubble': {of: 'Big Rubble', open: 2, shut: 0.35, rest: 2.6, calm: 0.5, c: ['#FFB45A', '#FFF0C8'], say: 'Its stones stay closed while it rolls. At every post it opens for a moment: then light counts double. Put strong towers near the posts!'},
  /* Mama Nebby: every `each` seconds one baby star flies to a tower (it takes `fly` seconds, so you see it coming) and sleeps on it for `t` seconds, at most `most` at a time. A tap wakes it, and it flies home */
  'True Mama Nebby': {of: 'Mama Nebby', calm: 0.45, baby: {first: 6, each: 7, fly: 1.8, t: 12, most: 3, r: 9}, c: ['#FFC8EC', '#FFF0FA'], say: 'A baby star flies to a tower and falls asleep on it, so the tower rests. Tap the baby, and it flies back to its mother!'},
  /* Comet Queen: her two tails take turns. The bright one makes friends faster (her old trick), the misty one hides her from towers more than `see` squares away, for `t` of every `each` seconds; `tell` = the mist gathers first */
  'True Comet Queen': {of: 'Comet Queen', calm: 0.40, veil: {first: 5, each: 11, tell: 1.2, t: 5, see: 4}, c: ['#A8E0FF', '#F4FCFF'], say: 'Her bright tail makes friends faster. Her misty tail hides her from towers that are far away. Put short-reach towers on the bends!'},
  /* Hungry Hole: its light ring bends space. Every `n`-th shot that comes flying curves past it to the nearest Astroling within `r` squares. If nobody walks there, that shot is lost */
  'True Hungry Hole': {of: 'Hungry Hole', calm: 0.42, bend: {n: 3, r: 4.5}, c: ['#FFB45A', '#FFE9C8'], say: 'Every third shot curves past it and lights up the Astroling behind it. So let its friends walk close to it, and no light is lost!'},
  /* Magnetar: two ribbons take turns. Red shines = towers on the right half count in full, blue = the left half. The other half counts `low`. It changes every `each` seconds, `tell` seconds before that the next ribbon wakes up */
  'True Magnetar': {of: 'Magnetar', calm: 0.36, half: {each: 6, tell: 1.4, low: 0.4}, c: ['#8FB8FF', '#FFE0E0'], say: 'One ribbon shines at a time. Red: towers on the right half count in full. Blue: towers on the left half. Every 6 seconds they change, so build on both sides!'},
  /* Nova: six rings, so bright that little of your light gets in (`k` = what counts with 0 to 6 rings left). At every post a friend takes one (she rests there `rest` seconds). For the last one the towers go dark for `dark` seconds: then she sees Pip */
  'True Nova': {of: 'Nova', calm: 0.42, kind: [1, 1, 1, 0.75, 0.46, 0.46], rings: {k: [1.5, 0.8, 0.7, 0.6, 0.52, 0.46, 0.4], rest: 1.2, dark: 5}, c: ['#FFE27A', '#FFFFFF'], say: 'Six bright rings keep your light out. At every post a friend takes one ring away. For the last ring, dim your towers for a moment. Then Nova can see Pip!'}};
for(const k in TRUTHS){ TRUTHS[k] = D.TRICKS[k] = Object.assign({}, D.TRICKS[TRUTHS[k].of], TRUTHS[k]); D.BOSS_EL[k] = D.BOSS_EL[TRUTHS[k].of]; }

const W = D.MAP.w, H = D.MAP.h, B36 = '0123456789abcdefghijklmnopqrstuvwxyz!?$@*%', HOME = {MAP: D.MAP, ROUNDS: D.ROUNDS, BOSSES: D.BOSSES, PARADE: D.PARADE, SCHOOL: D.SCHOOL};
/* the river's squares, in the order it flows: a square ring with cut corners round the Core */
const ringOf = (T, c) => { const r = T.river.ring, L = []; T.print.forEach((row, y) => [...row].forEach((q, x) => { const a = Math.abs(x - c), b = Math.abs(y - c); if(Math.max(a, b) === r && a + b < r * 2 || a + b === r * 2 - 2 && Math.max(a, b) === r - 1) L.push([x, y]); })); return L.sort((p, q) => T.river.turn * (Math.atan2(p[1] - c, p[0] - c) - Math.atan2(q[1] - c, q[0] - c))); };
/* the print (15, 21 or 29 squares wide) laid into the engine's 38 × 42 squares, the Core in the middle */
const mapOf = T => { if(T.map) return T.map; const mid = (T.print.length - 1) / 2, X0 = 18 - mid, Y0 = 20 - mid, g = Array.from({length: H}, () => Array(W).fill('.')), put = ([x, y], c) => { g[Y0 + y][X0 + x] = c; }, plan = []; T.print.forEach((r, y) => [...r].forEach((c, x) => { if(c !== ' ') put([x, y], '#'); }));
  for(const p of ['T', '1', '2', '3', '4']) T.print.forEach((r, y) => [...r].forEach((c, x) => { if(c === p) plan.push(B36[X0 + x] + B36[Y0 + y]); }));
  for(let y = mid - 1; y < mid + 2; y++) for(let x = mid - 1; x < mid + 2; x++) put([x, y], '7'); for(const n in T.posts) put(T.posts[n], n);
  return T.map = {w: W, h: H, size: T.print.length, rows: g.map(r => r.join('')), stops: [...T.way], fore: [...T.way], back: T.back ? [...T.back] : null, plan: plan.join(''), shut: 1, mid: '7', posts: 4, warm: (T.warm || []).map(([x, y]) => (Y0 + y) * W + X0 + x), pip: (Y0 + T.pip[1]) * W + X0 + T.pip[0], hop: T.hop ? 1 : 0, river: T.river ? ringOf(T, mid).map(([x, y]) => (Y0 + y) * W + X0 + x) : []}; };
/* ⚖️ st-r28: the first Nebbies and Eclipsies (nights 4 to 10) come before a player has strong towers, so a chapter starts softer and ends stronger · KIND = the True Form, by level */
const SOFT = 0.66, LATE = 1.1, KIND = [1, 1, 1, 0.8, 0.6, 0.5], ramp = last => n => n < 4 ? 1 : n <= 10 ? SOFT : SOFT + (LATE - SOFT) * Math.min(1, (n - 10) / (last - 11));
function use(id, level){ const T = TALES[id]; Object.assign(D, HOME, {PACE: 1, PUSH: 1, RAMP: null, KIND: 1, TALE: null}); if(!T) return null; const n = T.nights[level || 0], B = {}; for(const k in T.bosses) if(+k < n) B[k] = T.bosses[k]; B[n] = [TRUTHS[T.truth].em, T.truth];
  Object.assign(D, {MAP: mapOf(T), ROUNDS: n, BOSSES: B, PARADE: {}, SCHOOL: T.school, PACE: T.pace, PUSH: T.tune[level || 0], RAMP: ramp(n), KIND: (TRUTHS[T.truth].kind || KIND)[level || 0], TALE: T}); return T; }
window.StelloreTales = {TALES, TRUTHS, use, version: 'st-r28'};
})();
