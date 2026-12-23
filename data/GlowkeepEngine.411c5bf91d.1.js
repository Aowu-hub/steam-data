
(function(){
'use strict';
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(str){ let h = 2166136261; for(const c of String(str)){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* 🗺️ ground legend (one character a square; rows top → bottom = far → near the keep) */
const CELL = {
  '.': {k: 'grass',  walk: 1, build: true},
  'R': {k: 'rock',   walk: 0, why: 'rock'},                  // 🪨 free wall (ch 2) / mountain (ch 5 pass)
  '~': {k: 'water',  walk: 0, why: 'water'},                 // 💧 stream / pond: no walking, no building
  '=': {k: 'bridge', walk: 1, why: 'bridge'},                // 🌉 the ONE bridge (ch 3): walk, never build
  '*': {k: 'drift',  walk: 2, why: 'drift'},                 // ❄️ snowdrift (ch 4): walk at half speed (time 2), no building
  'I': {k: 'ice',    walk: 1, why: 'ice'},                   // ⛸️ frozen pond (ch 7): walk + slide, never build
  'F': {k: 'grass',  walk: 1, build: true, fog: true},       // 🌫️ fog bank (ch 8): grass, but nobody in it can be aimed at until a ✨ tower lights it
  'H': {k: 'home',   walk: 0, why: 'home'},                  // 🏠 the Hollow's house in the middle of the map (ch 7)
  'S': {k: 'stall',  walk: 1, build: true, stall: true},     // 🛒 market stall (ch 6): a wall that may MOVE once; its home square is grass after
  'G': {k: 'nest',   walk: 1, why: 'nest'}                   // 🌫️ where the Grumblers come from
};                                                           // '1'…'9' = stations in walking order (the last = 🔔 Gate Bell at the keep)
const SAY = {
  seal: '❌ Grumblers need a way through!', taken: 'A tower is already here', station: 'Stations stay open', nest: 'The nest stays open',
  rock: 'A rock is already a wall', water: 'No building on water', bridge: 'The bridge stays open', drift: 'Too deep to build in the snow', ice: 'Too slippery to build on', home: 'Somebody lives here', ramp: 'Keep the ramp free',
  stall: 'Move the stall first', outside: 'Off the board', wave: 'Not during a wave: that would change the road'
};
const STATIONS = {
  woodpile: {em: '🪵', name: 'Woodpile', item: '🛷', itemName: 'sled'},
  well:     {em: '💧', name: 'Well', item: '🫖', itemName: 'kettle'},
  laundry:  {em: '🧺', name: 'Laundry Line', item: '🧣', itemName: 'blanket'},
  rope:     {em: '⛏️', name: 'Rope Shed', item: '🪢', itemName: 'rope'},
  dragon:   {em: '🐉', name: "Dragon's Hill", item: '', itemName: 'a peek'},
  clock:    {em: '🕰️', name: 'Clock Square', item: '🗝️', itemName: 'clock key'},
  bun:      {em: '🥐', name: 'Bun Stall', item: '🥐', itemName: 'bun'},
  chili:    {em: '🌶️', name: 'Chili Stall', item: '🌶️', itemName: 'chili'},
  yarn:     {em: '🧶', name: 'Yarn Stall', item: '🧣', itemName: 'scarf'},
  lamp:     {em: '🏮', name: 'Lamp Stall', item: '🪔', itemName: 'little lamp'},
  skate:    {em: '⛸️', name: 'Skate Shed', item: '⛸️', itemName: 'pair of skates'},
  song:     {em: '🎼', name: 'Song Stone', item: '🎼', itemName: 'song sheet'},
  shrine:   {em: '⛩️', name: 'Hill Shrine', item: '', itemName: 'a wish'},
  bellmoon: {em: '🌙', name: 'Moon Bell', item: '', itemName: 'ding'},
  bellstar: {em: '⭐', name: 'Star Bell', item: '', itemName: 'dong'},
  bellsun:  {em: '☀️', name: 'Sun Bell', item: '', itemName: 'ding'},
  bellwind: {em: '🎐', name: 'Wind Bell', item: '', itemName: 'dong'},
  hollow:   {em: '🏮', name: 'Hollow Lantern', item: '', itemName: 'reach the lantern'},
  bell:     {em: '🔔', name: 'Gate Bell', item: '', itemName: 'ring the bell'}
};
/* 🎚️ 6 levels (pitch §1 · plan §4: levels only make Grumblers tougher) — hint = how Old Moss's 💡 shows (§0b) */
const LEVELS = [
  {k: 'basic',   em: '🌱', name: 'Basic',        hint: 'ghost'},
  {k: 'junior',  em: '🐣', name: 'Junior',       hint: 'ghost'},
  {k: 'inter',   em: '🔦', name: 'Intermediate', hint: 'next'},
  {k: 'hard',    em: '⚡', name: 'Hard',         hint: 'next'},
  {k: 'extreme', em: '🌋', name: 'Extreme',      hint: 'target'},
  {k: 'hardcore',em: '💀', name: 'Hardcore',     hint: 'none'}
];
/* 📖 Part 1 "The Bell Road" (plan §5 + §5a). ch 1 = the td3-l board Aowu OK'd (11:32). ch 2–6 = gk-r0 draft grounds, tuned in gk-r2…r4.
   budgets = towers you can afford by night (≈ 10 / 18 / 29 % of the board, ch 1 = 8 · 14 · 22 from sheet td3-l3) */
const CHAPTERS = {
  1: {n: 1, title: 'The First Frost', clan: '🌿 Moss', boss: 'Big Moss', problem: 'open grass: a longer road = more time', route: '⬇️ Valley',
      teach: '🪜 diagonal staircase: corners make a wall',
      stations: ['woodpile', 'well', 'bell'],
      rows: ['....G....',
             '.........',
             '.........',
             '.1.......',
             '.........',
             '.........',
             '.........',
             '.......2.',
             '.........',
             '.........',
             '.........',
             '.........',
             '.........',
             '....3....']},
  2: {n: 2, title: 'The Quarry Road', clan: '🌬️ Gusty', boss: 'Whirl Grumbler', problem: 'a wide open quarry: every wall is yours', route: '↔️ Quarry zig-zag',
      teach: '🪜 two staircases that face each other',
      stations: ['rope', 'woodpile', 'bell'],
      rows: ['.G........',
             '..........',
             '..........',
             '........1.',
             '..........',
             '..........',
             '..........',
             '.2........',
             '..........',
             '..........',
             '..........',
             '..........',
             '..........',
             '..........',
             '........3.']},
  3: {n: 3, title: 'The Dragon on the Hill', clan: '💧 Drizzle', boss: 'Frost Moth Mother', problem: 'a stream with ONE bridge', route: '↩️ Out-and-back over one bridge',
      teach: '🌉 make the road cross the bridge, then zig-zag on both banks',
      stations: ['laundry', 'dragon', 'well', 'bell'],
      rows: ['..........',
             '........2.',
             '.1........',
             '..........',
             '..........',
             '..........',
             '..........',
             '~~~~~=~~~~',
             '..........',
             '..........',
             '..........',
             '.......3..',
             '..........',
             '..........',
             '..........',
             'G........4']},
  4: {n: 4, title: 'Bubble Trouble', clan: '🪨 Roller', boss: 'Granny Steamtop', problem: 'snowdrifts slow everyone', route: '⭕ Ring round the pond',
      teach: '❄️ send the road THROUGH the drifts twice',
      stations: ['laundry', 'woodpile', 'rope', 'bell'],
      rows: ['...........',
             '.1.........',
             '........2..',
             '..**.......',
             '..**..**...',
             '......**...',
             '....~~~....',
             '....~~~.**.',
             '....~~~.**.',
             '....~~~....',
             '.....G.....',
             '.**........',
             '.**......3.',
             '...........',
             '...........',
             '.4.........']},
  5: {n: 5, title: 'The Clock Strikes Thirteen', clan: '🔥 Soot', boss: 'Chimney Sweep Grumbler', problem: 'a narrow mountain pass', route: '⛰️ Through the pass and back',
      teach: '⛰️ few squares: stair BOTH sides of the pass',
      stations: ['well', 'clock', 'laundry', 'woodpile', 'bell'],
      rows: ['G..........',
             '.........4.',
             '...........',
             '..3........',
             '...........',
             '.........5.',
             'RR.......RR',
             'RRR.....RRR',
             'RRRR...RRRR',
             'RRR.....RRR',
             'RR.......RR',
             '...........',
             '..1........',
             '...........',
             '...........',
             '........2..',
             '...........']},
  6: {n: 6, title: 'The Longest Night', clan: '🫘 Puffball', boss: 'Old Shiver', problem: 'market stalls you may move once', route: '🌀 Spiral out from the centre',
      teach: '🛒 move stalls first, then build',
      stations: ['bun', 'chili', 'yarn', 'lamp', 'bell'],
      rows: ['............',
             '..S......S..',
             '.....4......',
             '............',
             '.S....S...S.',
             '.........3..',
             '...S........',
             '....1.......',
             '......G..S..',
             '............',
             '.......2....',
             '..S.........',
             '.......S....',
             '.S........S.',
             '............',
             '....S.......',
             '......5.....']},
  /* 📖 Part 2 "The Hollow Lantern" (plan §5): the Grumblers are friends now; the wild Frost Sprites want the Hollow's new lantern */
  7: {n: 7, title: 'Into Shiver Hollow', clan: '⛸️ Skater', boss: 'Sprite Skater', problem: 'ice: they slide fast, and nobody can build on it', route: '❄️ Back and forth past the frozen ponds, then the middle',
      teach: '⛸️ keep the road off the ice, or guard it well',
      stations: ['skate', 'woodpile', 'rope', 'laundry', 'hollow'],
      rows: ['G..........',
             '...........',
             '.........1.',
             '...II......',
             '..IIII.....',
             '...III...3.',
             '...........',
             '....HHH....',
             '....HHH.II.',
             '....H5H.II.',
             '........II.',
             '........I..',
             '........4..',
             '.2.........',
             '...III.....',
             '....III....',
             '...........']},
  8: {n: 8, title: 'Fog Night', clan: '🌫️ Wisp', boss: 'Fog Weaver', problem: 'fog hides them until a ✨ tower lights it', route: '♾️ Figure eight round two fog banks',
      teach: '🏮 light the fog, and guard the crossing twice',
      stations: ['lamp', 'song', 'yarn', 'well', 'hollow'],
      rows: ['............',
             '....FFFF....',
             '...FFFFFF...',
             '.2.FFFFFF.1.',
             '...FFFFFF...',
             '....FFFF....',
             '............',
             '............',
             '.....G......',
             '............',
             '............',
             '....FFFF....',
             '...FFFFFF...',
             '.4.FFFFFF.3.',
             '...FFFFFF...',
             '....FFFF....',
             '......5.....']},
  /* 🪜 hi = the height of every square: 0 valley · 1 · 2 terraces · / = a ramp up to the row above it. A tower on a terrace reaches further (RULES.high a step) */
  9: {n: 9, title: 'The Switchback Hill', clan: '🏂 Avalanche', boss: 'Avalanche Sprite', problem: 'three terraces: only the ramps go up', route: '🪜 Switchback up the hill',
      teach: '⛰️ towers up high reach further',
      stations: ['rope', 'woodpile', 'shrine', 'laundry', 'bell'],
      rows: ['......5.....',
             '............',
             '.4..........',
             '............',
             '............',
             '............',
             '............',
             '..........3.',
             '............',
             '.2..........',
             '............',
             '............',
             '............',
             '............',
             '..........1.',
             '............',
             'G...........'],
      hi:   ['222222222222',
             '222222222222',
             '222222222222',
             '222222222222',
             '222222222222',
             '11111111//11',
             '111111111111',
             '111111111111',
             '111111111111',
             '111111111111',
             '111111111111',
             '00//00000000',
             '000000000000',
             '000000000000',
             '000000000000',
             '000000000000',
             '000000000000']},
  /* 🔔 flip = from that night on the four bells hang the other way round (4 → 3 → 2 → 1 → Gate Bell): the kid plans the maze again */
  10: {n: 10, title: 'The Bells Change', clan: '👑 Sprite court', boss: 'Sprite Queen', problem: 'halfway the bells change their order', route: '🔁 Round, then the other way round', flip: 16,
      teach: '🔔 plan the road twice',
      stations: ['bellmoon', 'bellstar', 'bellsun', 'bellwind', 'bell'],
      rows: ['G...........',
             '............',
             '.........1..',
             '............',
             '..III.......',
             '..III..FFF..',
             '.2.....FFF..',
             '.......FFF..',
             '............',
             '....**......',
             '....**....3.',
             '............',
             '.4......II..',
             '........II..',
             '............',
             '............',
             '......5.....']}
};
for(const k in CHAPTERS){ const C = CHAPTERS[k]; C.h = C.rows.length; C.w = C.rows[0].length;
  const a = C.w * C.h; C.budgets = [0.104, 0.182, 0.286].map(f => Math.round(a * f)); }

/* 🧱 a board from rows */
function map(src){   /* 10.5 = chapter 10 after the bells have changed */
  const C = typeof src === 'object' ? src : CHAPTERS[Math.floor(src)]; const rows = C.rows, h = rows.length, w = rows[0].length;
  const M = {w, h, n: w * h, ground: [], stops: [], nest: -1, stalls: [], cells: [], fog: new Set(), ch: C.n || 0};
  const st = [];
  for(let r = 0; r < h; r++) for(let c = 0; c < w; c++){
    const ch = rows[r][c], i = r * w + c;
    if(ch >= '1' && ch <= '9'){ M.ground[i] = 'station'; st.push([+ch, i]); continue; }
    const d = CELL[ch]; if(!d) throw new Error('GlowkeepEngine.map: bad square ' + JSON.stringify(ch) + ' at ' + c + ',' + r);
    M.ground[i] = d.k; if(d.k === 'nest') M.nest = i; if(d.stall) M.stalls.push(i); if(d.fog) M.fog.add(i); if(d.k === 'grass') M.cells.push(i);
  }
  st.sort((a, b) => a[0] - b[0]); let ids = C.stations || []; if(typeof src === 'number' && src % 1){ M.flipped = true; const turn = a => a.slice(0, -1).reverse().concat(a.slice(-1)); st.splice(0, st.length, ...turn(st)); ids = turn(ids); }
  M.stops = [M.nest].concat(st.map(s => s[1]));
  if(C.hi) M.hi = C.hi.flatMap(row => [...row].map((q, c) => q === '/' ? +C.hi[C.hi.indexOf(row) - 1][c] - 0.5 : +q));
  M.stations = ids.map((id, k) => Object.assign({id, i: st[k] && st[k][1]}, STATIONS[id]));
  if(M.nest < 0 || st.length < 1) throw new Error('GlowkeepEngine.map: needs a nest G and stations 1…');
  return M;
}
const idx = (M, c, r) => r * M.w + c, at = (M, i) => [i % M.w, (i / M.w) | 0];
const walkOf = g => g === 'station' ? 1 : g === 'stall' ? 1 : (CELL[{grass: '.', rock: 'R', water: '~', bridge: '=', drift: '*', nest: 'G', ice: 'I', home: 'H'}[g]] || {}).walk || 0;
function wallsOf(M, towers, stalls){
  const W = new Set(towers || []); (stalls || M.stalls).forEach(i => W.add(i)); return W;
}
const asSet = w => w instanceof Set ? w : new Set(w || []);

/* 🛣️ the road: shortest 4-way walk through every stop in order (BFS per leg; fixed order up · right · down · left so the same walls = the same road) */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
/* 🪜 two squares join when they are level; a ramp joins only up and down, never sideways */
const isRamp = (M, i) => !!M.hi && M.hi[i] % 1 !== 0;
const climb = (M, a, b) => { const x = M.hi[a], y = M.hi[b]; return x === y ? !(x % 1) : Math.abs(x - y) === 0.5 && Math.abs(a - b) === M.w; };
function leg(M, W, a, b, prev){
  prev.fill(-2); prev[a] = -1; const q = [a]; let h = 0;
  while(h < q.length){ const p = q[h++]; if(p === b) break; const pc = p % M.w, pr = (p / M.w) | 0;
    for(const d of DIRS){ const c = pc + d[0], r = pr + d[1]; if(c < 0 || r < 0 || c >= M.w || r >= M.h) continue;
      const n = r * M.w + c; if(prev[n] !== -2 || W.has(n) || !walkOf(M.ground[n]) || (M.hi && !climb(M, p, n))) continue; prev[n] = p; q.push(n); } }
  if(prev[b] === -2) return null;
  const out = []; for(let p = b; p !== a; p = prev[p]) out.push(p); return out.reverse();
}
function road(M, walls){
  const W = asSet(walls), prev = new Int32Array(M.n), path = [M.stops[0]], legs = []; let time = 0;
  for(let k = 0; k + 1 < M.stops.length; k++){ const L = leg(M, W, M.stops[k], M.stops[k + 1], prev); if(!L) return null;
    legs.push(L.length); for(const i of L){ path.push(i); time += walkOf(M.ground[i]); } }
  return {steps: path.length - 1, time, path, legs};
}
/* ✋ can this square take a tower? */
function canBuild(M, walls, i){
  if(!(i >= 0 && i < M.n)) return {ok: false, why: 'outside', say: SAY.outside};
  const W = asSet(walls), g = M.ground[i];
  if(W.has(i)) return {ok: false, why: 'taken', say: SAY.taken};
  if(g === 'station' || g === 'nest') return {ok: false, why: g, say: SAY[g]};
  if(g !== 'grass' && g !== 'stall') return {ok: false, why: g, say: SAY[g]};
  if(isRamp(M, i)) return {ok: false, why: 'ramp', say: SAY.ramp};
  const before = road(M, W), W2 = new Set(W); W2.add(i); const after = road(M, W2);
  if(!after) return {ok: false, why: 'seal', say: SAY.seal};
  return {ok: true, road: after, delta: before ? after.time - before.time : 0, steps: after.steps};
}
const preview = canBuild;
/* 🌙 during a wave the road is frozen (a walking Grumbler keeps its way) */
function waveBuild(M, walls, frozen, i){
  const r = canBuild(M, walls, i); if(!r.ok) return r;
  if(frozen && frozen.path.includes(i)) return {ok: false, why: 'wave', say: SAY.wave};
  return {ok: true, road: frozen};
}
function waveSell(M, walls, frozen, i){
  const W = new Set(asSet(walls)); if(!W.has(i)) return {ok: false, why: 'outside', say: SAY.outside};
  W.delete(i); const r = road(M, W);
  if(frozen && r && r.time < frozen.time) return {ok: false, why: 'wave', say: SAY.wave};
  return {ok: true};
}
/* 🛒 ch 6: each stall may move ONCE (home → any empty grass square), never sealing the road */
function moveStall(M, stalls, k, to, towers){
  const S = stalls.slice(); if(S[k] !== M.stalls[k]) return {ok: false, why: 'moved', say: 'Each stall moves only once'};
  const W = wallsOf(M, towers, S); W.delete(S[k]);
  if(M.ground[to] !== 'grass' || W.has(to)) return {ok: false, why: M.ground[to] === 'grass' ? 'taken' : M.ground[to], say: SAY[M.ground[to]] || SAY.taken};
  W.add(to); if(!road(M, W)) return {ok: false, why: 'seal', say: SAY.seal};
  S[k] = to; return {ok: true, stalls: S};
}

/* 💡 Old Moss's solver (§0b): hill-climb, the same shortest-way rule as the game. Seeded = the same plan every time.
   Objective = road time (drifts count 2). Ch 6 may also move each stall once. Used offline (tools/glowkeep-plans.mjs) + by 📅 Daily Road once a day. */
function solve(M, n, o){
  o = o || {}; const R = rng(o.seed || hash('moss' + M.w + 'x' + M.h + ':' + n)), trials = o.trials || 24, its = o.its || 4000;
  const cells = M.cells.concat(M.stalls), useStalls = o.stalls !== false && M.stalls.length > 0;
  const near = T => { // 🪜 most good walls touch another wall (side or corner): try those squares first
    const base = T.length && R() < (o.near == null ? 0.6 : o.near) ? T[(R() * T.length) | 0] : -1; if(base < 0) return cells[(R() * cells.length) | 0];
    const c = base % M.w + ((R() * 3) | 0) - 1, r = ((base / M.w) | 0) + ((R() * 3) | 0) - 1;
    return c < 0 || r < 0 || c >= M.w || r >= M.h ? -1 : r * M.w + c; };
  const okCell = i => i >= 0 && !isRamp(M, i) && (M.ground[i] === 'grass' || M.ground[i] === 'stall');
  const score = (T, S) => { for(const i of T) if(S.includes(i)) return -1; const r = road(M, wallsOf(M, T, S)); return r ? r.time : -1; };
  let best = {time: -1, towers: []};
  for(let t = 0; t < trials; t++){
    let T = t === 0 && o.start ? o.start.slice(0, n) : [], S = t === 0 && o.startStalls ? o.startStalls.slice() : M.stalls.slice(), L = score(T, S);
    if(L < 0){ T = []; S = M.stalls.slice(); L = score(T, S); }
    let bT = T, bS = S, bL = L;
    for(let it = 0; it < its; it++){
      const T2 = T.slice(); let S2 = S; const x = R(), heat = (o.heat || 4) * (1 - it / its);
      if(useStalls && x < 0.15){ const k = (R() * S.length) | 0; S2 = S.slice(); S2[k] = R() < 0.25 ? M.stalls[k] : M.cells[(R() * M.cells.length) | 0];
        if(new Set(S2).size < S2.length) continue; }
      else if(T2.length < n && x < 0.6){ const i = near(T2); if(!okCell(i) || T2.includes(i)) continue; T2.push(i); }
      else if(T2.length){ T2.splice((R() * T2.length) | 0, 1); const i = near(T2); if(!okCell(i) || T2.includes(i)) continue; T2.push(i); }
      else continue;
      const l = score(T2, S2); if(l < 0) continue;
      if(l >= L || R() < Math.exp((l - L) / (heat + 0.01))){ T = T2; S = S2; L = l; if(L > bL){ bT = T; bS = S; bL = L; } }
    }
    T = bT; S = bS; L = bL;
    // tidy: drop towers that add nothing (keeps the plan readable for 🌱 ghosts)
    for(let k = T.length - 1; k >= 0; k--){ const T2 = T.slice(); T2.splice(k, 1); if(score(T2, S) >= L) T = T2; }
    if(L > best.time || (L === best.time && T.length < best.towers.length)) best = {time: L, towers: T.slice().sort((a, b) => a - b), stalls: useStalls ? S.slice() : undefined};
  }
  const r = road(M, wallsOf(M, best.towers, best.stalls)); best.steps = r.steps; best.time = r.time;
  return best;
}

/* 📒 shipped plans (tools/glowkeep-plans.mjs writes between the markers) */
// 💡 PLANS START
const PLANS = {
  1: [
    {n:13,steps:75,time:75,towers:[9,19,29,38,46,56,66,76,86,96,105,115,122]},
    {n:23,steps:135,time:135,towers:[12,18,19,22,29,31,37,41,46,51,56,61,65,69,75,79,80,85,95,105,112,115,122]},
    {n:36,steps:169,time:169,towers:[9,12,19,22,23,29,33,36,39,43,46,49,50,52,57,61,65,68,69,73,76,79,83,89,90,93,94,95,101,105,109,112,115,122]}
  ],
  2: [
    {n:16,steps:105,time:105,towers:[28,29,37,46,54,56,63,66,72,75,81,84,90,93,102,111]},
    {n:27,steps:163,time:163,towers:[2,11,16,19,25,28,34,37,43,48,52,58,61,67,72,76,81,85,90,94,103,113,122,127,131,138,147]},
    {n:43,steps:211,time:211,towers:[3,11,13,16,19,21,25,28,32,34,37,40,43,48,52,57,61,66,72,75,78,79,80,81,84,86,93,97,102,105,108,111,114,115,118,122,126,128,133,134,136,147]}
  ],
  3: [
    {n:17,steps:123,time:123,towers:[84,92,95,96,103,107,114,118,123,125,127,132,136,141,144,147,153]},
    {n:29,steps:161,time:161,towers:[7,11,17,22,26,33,37,44,47,55,58,66,84,92,95,103,106,107,112,114,118,121,125,127,133,136,142,145,153]},
    {n:46,steps:197,time:197,towers:[5,11,14,17,19,22,25,28,30,32,36,42,43,44,47,51,55,58,63,66,84,86,91,94,98,102,105,107,110,113,116,118,122,124,128,131,135,137,141,143,146,154,158]}
  ],
  4: [
    {n:18,steps:115,time:136,towers:[19,29,31,39,42,48,49,53,63,73,98,108,113,124,135,145,155,167]},
    {n:32,steps:179,time:202,towers:[3,13,18,19,24,28,31,34,38,41,45,48,56,58,67,79,89,100,111,113,125,128,130,135,138,140,142,145,148,155,158,167]},
    {n:50,steps:223,time:257,towers:[2,13,16,17,18,19,24,26,31,34,37,39,40,45,48,52,53,54,56,58,63,67,74,79,87,88,90,95,101,107,108,111,114,116,125,130,131,135,140,145,148,149,150,151,155,158,163,167,172]}
  ],
  5: [
    {n:19,steps:146,time:146,towers:[6,15,17,19,24,25,28,31,34,38,41,46,48,51,58,61,71,81,105]},
    {n:34,steps:182,time:182,towers:[3,13,16,17,25,29,31,34,36,38,41,46,48,51,58,61,71,81,105,114,115,123,135,140,147,150,157,159,162,167,172,174,183],pick:1},
    {n:53,steps:262,time:262,towers:[15,17,18,19,22,23,24,27,31,32,36,38,40,45,46,49,52,53,58,62,70,72,82,93,104,114,116,124,128,133,135,137,140,141,145,149,157,161,162,169,170,172,174,183]}
  ],
  6: [
    {n:21,steps:274,time:274,towers:[17,18,28,31,42,50,53,70,74,78,80,93,103,106,113,116,126,128,139,177,190],stalls:[67,39,45,89,58,100,152,87,44,119,61,165]},
    {n:37,steps:354,time:354,towers:[8,17,22,28,30,33,45,51,56,59,61,62,68,70,80,100,101,103,106,109,110,112,116,120,124,129,137,146,150,160,163,170,173,176,183,189,197],stalls:[186,142,93,135,90,75,43,87,39,157,190,143]},
    {n:58,steps:416,time:416,towers:[3,7,17,22,26,28,30,31,33,39,44,47,48,51,62,67,70,73,76,80,82,90,94,97,99,103,105,109,112,116,123,126,128,137,142,145,148,152,162,165,170,172,175,178,181,185,187,190,195,200],stalls:[85,13,144,54,65,101,131,134,159,87,57,139]}
  ],
  7: [
    {n:19,steps:166,time:166,towers:[4,15,26,29,38,41,50,53,61,63,71,75,76,116,126,138,150,162,174]},
    {n:34,steps:256,time:256,towers:[1,6,12,15,20,23,25,27,30,34,39,40,45,52,57,63,69,75,87,88,116,127,136,137,139,146,151,156,160,163,166,172,174,182]},
    {n:53,steps:298,time:298,towers:[1,6,12,14,17,20,23,26,30,34,38,39,40,45,51,53,54,57,62,69,74,76,78,86,90,100,112,116,121,124,125,126,127,130,134,139,141,145,147,148,151,155,160,163,167,168,172,174,182]}
  ],
  8: [
    {n:21,steps:177,time:177,towers:[14,25,27,40,53,66,79,92,105,118,130,132,141,145,153,158,164,171,175,186,197]},
    {n:37,steps:313,time:313,towers:[15,24,25,28,38,41,49,54,62,67,75,80,88,89,92,102,105,109,110,111,115,118,120,126,129,136,137,141,147,152,158,163,169,174,182,185,196]},
    {n:58,steps:397,time:397,towers:[7,15,19,22,25,28,29,33,36,38,42,44,51,55,58,61,64,68,71,74,77,81,87,90,91,93,96,97,100,102,105,110,113,116,123,125,127,129,133,137,141,146,150,151,154,156,159,161,165,171,172,175,176,181,182,186,197]}
  ],
  9: [
    {n:21,steps:134,time:134,towers:[78,81,88,89,92,97,99,103,110,113,114,122,148,154,159,165,170,176,181,187,198]},
    {n:37,steps:182,time:182,towers:[0,13,26,34,37,45,56,76,77,78,82,86,87,91,93,97,101,105,110,112,114,115,116,118,121,147,152,158,163,166,167,169,175,177,187,190,200]},
    {n:58,steps:214,time:214,towers:[1,5,14,18,20,22,26,28,31,34,37,40,42,45,51,56,76,77,78,82,85,87,91,93,98,101,105,106,110,112,114,115,116,121,147,150,151,152,158,161,166,167,169,171,173,175,176,177,183,185,190,193,198]}
  ],
  10: [
    {n:21,steps:186,time:188,towers:[21,32,34,43,46,54,58,65,69,76,80,87,91,98,102,110,121,134,146,157,168]},
    {n:37,steps:314,time:329,towers:[7,14,20,22,25,27,32,34,40,45,53,55,58,66,68,70,77,82,89,93,100,104,108,111,115,122,126,133,137,146,148,156,157,160,171,181,182]},
    {n:58,steps:432,time:447,towers:[4,8,13,14,18,20,22,27,29,32,34,40,43,45,53,58,61,65,68,70,72,74,75,78,79,82,86,89,93,97,100,104,111,115,122,126,129,131,133,137,140,142,146,150,156,157,161,163,171,172,176,178,181,182,186,189,197]}
  ],
  10.5: [
    {n:21,steps:208,time:214,towers:[14,25,27,40,53,60,61,66,74,79,87,92,100,101,105,114,118,127,129,142,143]},
    {n:37,steps:328,time:343,towers:[13,26,27,40,48,53,61,66,74,79,87,92,97,100,101,105,110,114,118,122,126,129,135,138,142,147,150,155,160,163,173,176,186,189,190,199]},
    {n:58,steps:444,time:454,towers:[4,14,17,20,21,25,27,31,34,40,42,45,48,53,57,59,61,66,74,75,77,79,80,81,85,89,94,97,99,100,104,106,109,115,118,122,126,129,132,135,136,137,140,142,146,150,155,157,160,163,170,173,176,178,183,186,189,199]}
  ]
};
// 💡 PLANS END
const planOf = (G, n) => plan(G.M.flipped ? G.ch + 0.5 : G.ch, n);
function plan(ch, n){
  const L = PLANS[ch] || []; let p = null; for(const q of L) if(q.n <= n && (!p || q.n > p.n)) p = q; return p;
}
/* 💡 hint by level: 🌱🐣 ghost squares of the whole plan · 🔦⚡ the next best square (+ steps) · 🌋 the target only · 💀 nothing */
function hint(M, towers, P, level){
  const L = LEVELS.find(l => l.k === level) || LEVELS[0]; if(!P || L.hint === 'none') return {kind: 'none'};
  if(L.hint === 'target') return {kind: 'target', steps: P.time};
  const T = asSet(towers), S = P.stalls || M.stalls, todo = P.towers.filter(i => !T.has(i));
  if(L.hint === 'ghost') return {kind: 'ghost', cells: todo, target: P.time};
  const base = road(M, wallsOf(M, [...T], S)); let best = null;
  for(const i of todo){ const r = canBuild(M, wallsOf(M, [...T], S), i); if(!r.ok) continue; const d = r.road.time - (base ? base.time : 0);
    if(!best || d > best.delta) best = {kind: 'next', cell: i, delta: d, target: P.time}; }
  return best || {kind: 'target', steps: P.time};
}
/* ⭐ road stars: yours / Old Moss → ⭐ 60 % · ⭐⭐ 80 % · ⭐⭐⭐ 100 % · beat him = 🏅 Moss's student */
function roadStars(yours, moss){
  const f = moss > 0 ? yours / moss : 0;
  return {stars: f >= 1 ? 3 : f >= 0.8 ? 2 : f >= 0.6 ? 1 : 0, student: yours > moss, pct: Math.round(f * 100)};
}

/* ═════════ 🌙 gk-r1 — waves · warmth · Weather Wheel · armour · station items · 6 levels (plan §2 · §3 · §4 · §5a · pitch §2 levels) ═════════
   Story: towers never hurt a Grumbler, they WARM it — at full warmth it turns pink, giggles, floats home as a friend and drops 🕯️ wax.
   A Grumbler that walks the whole road to the 🔔 Gate Bell carries lantern flames away (🔥 = lives). Win = 10 waves with ≥ 1 flame. */
const ELEMENTS = {   // 🌦️ the Weather Wheel: "rain puts out fire, fire dries leaves, leaves stop wind, wind blows rain away"
  water: {em: '💧', name: 'Water', beats: 'heat'}, heat: {em: '🔥', name: 'Heat', beats: 'leaf'},
  leaf:  {em: '🌿', name: 'Leaf',  beats: 'wind'}, wind: {em: '🌬️', name: 'Wind', beats: 'water'},
  light: {em: '✨', name: 'Light', neutral: true},  sound: {em: '🔔', name: 'Sound', neutral: true}
};
/* ×1.5 strong (it beats them) · ×0.5 resisted (their own element, or theirs beats it) · ×1 otherwise · ✨🔔 always ×1.
   Bosses wear TWO: resisted if EITHER resists, else strong if either is beaten. */
function mult(tel, els){
  els = [].concat(els); const T = ELEMENTS[tel]; if(!T || T.neutral) return 1;
  let strong = false;
  for(const e of els){ const G = ELEMENTS[e]; if(!G || G.neutral) continue; if(e === tel || G.beats === tel) return 0.5; if(T.beats === e) strong = true; }
  return strong ? 1.5 : 1;
}
function weakTo(els){ els = [].concat(els); return Object.keys(ELEMENTS).filter(k => mult(k, els) === 1.5); }
function resists(els){ els = [].concat(els); return Object.keys(ELEMENTS).filter(k => mult(k, els) === 0.5); }

/* 🏗️ Part 1 towers (plan §3 #1–10). hit kinds: single · splash · beam · row · chain · dot · lock · push · bubble · slow.
   splash / beam / row ignore HALF the armour; any hit ≤ armour bounces (a grey "tink"). tiers = T1 · T2 · T3 (branch at T3 comes with the looks, gk-r2+). */
const TOWERS = {
  hedge:    {n: 1,  em: '🌿', name: 'Hedge',        who: 'Old Moss',        job: '🧱 wall',          el: 'leaf',  ch: 1, cost: [1, 2, 3],   hit: 'single',
             tiers: [{warm: 0}, {warm: 2, range: 1.1, rate: 1.0}, {warm: 4, range: 1.5, rate: 0.8}]},          // T1 = a plain wall, thorns from T2
  oven:     {n: 2,  em: '🥐', name: 'Bun Oven',     who: 'Baker Puffa',     job: '💥 splash + 🐌',   el: 'heat',  ch: 1, cost: [5, 5, 8],   hit: 'splash', split: true,   // 🏷️ split = at tier 2 the kid picks its kitchen: plain · water · heat · leaf · wind
             tiers: [{warm: 6, range: 2.5, rate: 1.4, area: 1.0, slow: 0.7, slowT: 1.5}, {warm: 10, range: 2.7, rate: 1.3, area: 1.1, slow: 0.65, slowT: 1.8}, {warm: 16, range: 3, rate: 1.2, area: 1.3, slow: 0.6, slowT: 2}]},
  loom:     {n: 3,  em: '🧶', name: 'Loom',         who: 'Nana Tet',        job: '🪢 lock',          el: 'leaf',  ch: 1, cost: [4, 4, 7],   hit: 'lock', split: true, plain: 0.85, kind: 0.88,
             tiers: [{warm: 9, range: 2, rate: 2.4, hold: 1.2}, {warm: 15, range: 2.3, rate: 2.2, hold: 1.5}, {warm: 26, range: 2.7, rate: 2, hold: 2}]},
  kite:     {n: 4,  em: '🪁', name: 'Kite Post',    who: 'Zip',             job: '💨 push back',     el: 'wind',  ch: 2, cost: [5, 5, 8],   hit: 'push', split: true,
             tiers: [{warm: 10, range: 2.2, rate: 2.6, push: 2}, {warm: 16, range: 2.5, rate: 2.4, push: 2}, {warm: 26, range: 2.8, rate: 2.2, push: 3}]},
  star:     {n: 5,  em: '🔭', name: 'Star Tower',   who: 'Orin',            job: '🎯 single + 👁️',   el: 'light', ch: 3, cost: [7, 6, 10], hit: 'beam', reveal: true, split: true, plain: 1, kind: 1.12,
             tiers: [{warm: 11, range: 3.5, rate: 1.7}, {warm: 18, range: 3.8, rate: 1.6}, {warm: 28, range: 4.2, rate: 1.5}]},
  dragon:   {n: 6,  em: '🐉', name: "Dragon's Rest", who: 'Dragon + Princess-Sage', job: '🔗 row + ✨ shield', el: 'heat', ch: 3, cost: [14, 10, 14], hit: 'row', one: true, split: true,
             tiers: [{warm: 8, range: 3, rate: 2.5, shield: 1}, {warm: 13, range: 3.5, rate: 2.3, shield: 1}, {warm: 20, range: 4, rate: 2, shield: 2}]},   // 1 per map · shield saves flames each wave
  bath:     {n: 7,  em: '🫧', name: 'Bath-house',   who: 'Auntie Suds',     job: '🪢 + 💨 bubble',   el: 'water', ch: 4, cost: [6, 6, 9],   hit: 'bubble', split: true, grip: true,
             tiers: [{warm: 3, range: 2, rate: 6}, {warm: 5, range: 2.3, rate: 5}, {warm: 8, range: 2.6, rate: 4}]},         // floats 1 back to the last station it passed
  clock:    {n: 8,  em: '⏰', name: 'Clock Tower',  who: 'Tock',            job: '🐌 slow ring',     el: 'sound', ch: 5, cost: [8, 6, 10], hit: 'slow', split: true, plain: 1, grip: true,
             tiers: [{warm: 1, range: 2, rate: 10, slow: 0.5, slowT: 3}, {warm: 2, range: 2.4, rate: 9, slow: 0.45, slowT: 3.5}, {warm: 3, range: 2.8, rate: 8, slow: 0.4, slowT: 4}]},
  fountain: {n: 9,  em: '⛲', name: 'Fountain Well', who: 'Mayor Pim',      job: '🔗 chain',         el: 'water', ch: 6, cost: [8, 7, 11], hit: 'chain', split: true,
             tiers: [{warm: 7, range: 2.5, rate: 1.5, jumps: 3}, {warm: 11, range: 2.7, rate: 1.4, jumps: 3}, {warm: 17, range: 3, rate: 1.3, jumps: 4}]},
  pepper:   {n: 10, em: '🌶️', name: 'Pepper Kitchen', who: 'Cook Chili',    job: '🌶️ over time',     el: 'heat',  ch: 6, cost: [7, 6, 10], hit: 'dot', split: true, plain: 0.75, kind: 0.8,
             tiers: [{warm: 2, range: 2.2, rate: 2, dot: 2.5, dotT: 4}, {warm: 3, range: 2.4, rate: 1.8, dot: 4, dotT: 4}, {warm: 5, range: 2.7, rate: 1.6, dot: 6, dotT: 4}]},
  /* 🏮 Part 2. New hit kinds: pull = everyone near it goes a step back · magnet = one armoured one back + its armour cracks · dance = three step back, bubbles pop · glow = warms all it lights
     light: true = it lights the fog · far = towers touching it reach that much further */
  windmill: {n: 11, em: '🌾', name: 'Windmill',     who: 'Miller Bo',       job: '🧲 pull back all', el: 'wind',  ch: 7, cost: [7, 6, 10], hit: 'pull', split: true, grip: true,
             tiers: [{warm: 6, range: 2, rate: 4, pull: 1}, {warm: 10, range: 2.3, rate: 3.8, pull: 1.3}, {warm: 16, range: 2.6, rate: 3.6, pull: 1.6}]},
  magnet:   {n: 12, em: '🧲', name: 'Forge Magnet', who: 'Smith Iron Ida',  job: '🛡️ cracks armour', el: 'sound', ch: 7, cost: [7, 6, 10], hit: 'magnet', split: true, plain: 1,
             tiers: [{warm: 12, range: 2.6, rate: 2.2, pull: 1.5, crack: 0.5}, {warm: 19, range: 2.9, rate: 2.1, pull: 2, crack: 0.65}, {warm: 30, range: 3.2, rate: 2, pull: 2.5, crack: 0.8}]},
  music:    {n: 13, em: '🎵', name: 'Music Box',    who: 'Little Nell',     job: '🪢 they dance back', el: 'sound', ch: 8, cost: [8, 7, 11], hit: 'dance', split: true, plain: 1, grip: true,
             tiers: [{warm: 8, range: 2.2, rate: 3.6, back: 2, n: 3, hold: 0.6}, {warm: 13, range: 2.5, rate: 3.4, back: 2, n: 3, hold: 0.8}, {warm: 20, range: 2.8, rate: 3.2, back: 2, n: 4, hold: 1}]},
  lantern:  {n: 14, em: '🏮', name: 'Lantern Post', who: "the Lamplighter's apprentice", job: '👁️ + ✨ helper', el: 'light', ch: 8, cost: [6, 5, 8], hit: 'glow', reveal: true, split: true, plain: 1,
             tiers: [{warm: 2, range: 2.8, rate: 2, far: 1.2}, {warm: 3.5, range: 3.2, rate: 1.9, far: 1.25}, {warm: 6, range: 3.7, rate: 1.8, far: 1.3}]},
  /* mirror = a beam, + RULES.link for every other light tower near it (3 at most) · slide = back down, twice as far on a ramp or on ice · tea = warms all near it, no cold tea for a while · cone = everyone in front of the horn, cracks a bit */
  mirror:   {n: 15, em: '🪞', name: 'Mirror Shop',  who: 'Glazier Lux',     job: '🔗 linked beams',  el: 'light', ch: 9, cost: [8, 7, 11], hit: 'mirror', split: true, plain: 0.9,
             tiers: [{warm: 10, range: 3, rate: 1.6, near: 3}, {warm: 16, range: 3.3, rate: 1.5, near: 3.3}, {warm: 25, range: 3.6, rate: 1.4, near: 3.6}]},
  sled:     {n: 16, em: '🛷', name: 'Sled Ramp',    who: 'Kid Toboggan Tam', job: '💨 slide back',   el: 'water', ch: 9, cost: [7, 6, 10], hit: 'slide', split: true, grip: true,
             tiers: [{warm: 10, range: 2, rate: 3.2, slide: 2}, {warm: 16.5, range: 2.3, rate: 3, slide: 2.5}, {warm: 26, range: 2.6, rate: 2.8, slide: 3}]},
  tea:      {n: 17, em: '🍵', name: 'Tea House',    who: 'Grandma Ume',     job: '🌶️ warm all round', el: 'heat', ch: 10, cost: [8, 7, 11], hit: 'tea', split: true,
             tiers: [{warm: 3.2, range: 2, rate: 1.6, cozy: 3}, {warm: 5.4, range: 2.3, rate: 1.5, cozy: 4}, {warm: 8.6, range: 2.6, rate: 1.4, cozy: 5}]},
  steam:    {n: 18, em: '🚂', name: 'Steam Engine', who: 'Engineer Gus',    job: '💥 cone + 🛡️',    el: 'wind',  ch: 10, cost: [9, 8, 12], hit: 'cone', split: true,
             tiers: [{warm: 6.5, range: 2.6, rate: 2.2, crack: 0.2, wide: 38}, {warm: 11, range: 2.9, rate: 2.1, crack: 0.3, wide: 40}, {warm: 17.5, range: 3.2, rate: 2, crack: 0.4, wide: 42}]}
};
const BELL_BOOST = 1.2;   // 🔔 a tower touching a station (side or corner) warms ×1.2 — "the bell's song helps" (pitch §2)

/* ⚖️ sm-1 RULES — every balance number that is not a tower / Grumbler / level / chapter row (⚖️ Stress Master owns them: change one = run tools/tdsim).
   Why (Aowu 2026-12-20 "only splash in front of the spawn point defeats every creep, it defeats the maze building purpose"):
     gate   🌫️ the first squares out of the nest are fog: nothing can be aimed at there, so a pile of towers at the nest starts late
     full   😋 "full of buns": the same KIND of tower warms the same Grumbler less each time (× f, never under min); it gets hungry again, one step every rec s.
            → ten ovens on one spot waste buns; ovens spread along a long road, or mixed kinds, don't
            mix = how much the other kinds count too (a full tummy is a full tummy)
     steady 🦶 after a lock / push / bubble it keeps its feet for a while (no endless juggling at one spot) · slows never stack, and work half on the big ones
     back   🫧 one night can carry a Grumbler back this many squares in all, then it has learned the trick (a lone Roller was bubbled round and round for 15 minutes)
     splashMax 💥 one bun feeds at most this many: the one it lands on gets it all, its neighbours × splashSide
     plain  🏷️ a split tower's plain branch: ×1 on every clan, its warmth × this */
const RULES = {
  nights: 30, gate: 4, full: {f: 0.8, min: 0.2, rec: 1.3, mix: 0.3}, steady: 4, back: 16, splashMax: 5, splashSide: 0.55, plain: 0.95, high: 0.12, link: 0.2, grip: {strong: 1.5, weak: 0.7}, bigSlow: 0.5,
  ice: {all: 1.15, skater: 1.8, skates: 1.35},     // ⛸️ on the ice everyone slides a bit, a Skater flies, a pair of skates helps
  stageEvery: 6,                                   // 🌱→🌳 5 evolution stages: nights 1–6 · 7–12 · 13–18 · 19–24 · 25–30
  warm: {b0: 30, lin: 2.7, pow: 1.13, gentle: 3},   // all the warmth one night needs = b0 × (1 + lin × (w − 1)^pow) × chapter (NIGHTS warm) × level (× kind) · the first `gentle` nights ask 30 % less
  purse: {b0: 9, lin: 0.3},                        // 🕯️ all the wax one night can give (shared out over its Grumblers) — never grows with the head count
  dawn: 3                                          // 🕯️ for getting through the night
};
/* 🎭 skills (Aowu 2026-12-20 "creep need skills with cooldown"): cd = seconds between two uses · wind = the tell before it (kids can see it coming) ·
   Events: {e:'skill', g, k, on: 'wind' | true | false, …}. Passive ones have no cd. A Grumbler carries g.skills [ids]; the stage they wake up at is in GRUMBLERS. */
const SKILLS = {
  haste: {em: '💨', name: 'Zoomies',      say: 'runs fast for a moment',                 cd: 8,  wind: 0.5, dur: 2.5, f: 1.9},
  blink: {em: '🐇', name: 'Snow hop',     say: 'hops ahead along the road',              cd: 9,  wind: 0.6, hop: 3},
  hide:  {em: '🌫️', name: 'Fog cloak',    say: 'fades: only a 👁️ tower can aim at it',   cd: 9,  wind: 0.4, dur: 3},
  shell: {em: '🔮', name: 'Snow bubble',  say: 'a bubble soaks up warmth until it pops', cd: 12, wind: 0.5, pct: 0.2, dur: 6},
  heal:  {em: '🍵', name: 'Cold tea',     say: 'cools its friends down again',           cd: 6,  wind: 0.6, pct: 0.1, r: 1.6},
  call:  {em: '📣', name: 'Come here!',   say: 'calls little ones to walk with it',      cd: 14, wind: 1.0, n: 2, pct: 0.05},
  sneeze:{em: '🤧', name: 'Snow sneeze',  say: 'towers close by fall asleep for a bit',  cd: 11, wind: 1.0, dur: 3, r: 2.2, max: 4},
  tank:  {em: '🪨', name: 'Thick coat',   say: 'small hits bounce, never pushed back',   passive: true},
  guard: {em: '🧥', name: 'Big blanket',  say: 'friends beside it feel less warmth',     passive: true},
  split: {em: '🫘', name: 'Three in one', say: 'pops into three little ones',            passive: true}
};
/* ❄️ Grumbler types (plan §4): w = share of the night's warmth (1 = a Puff) · speed = squares / s · arm = share of an average hit that bounces off (see armOf) ·
   flames carried · skills = [[id, from stage]…] */
const GRUMBLERS = {
  puff:    {em: '☁️', name: 'Puff',           w: 1,    speed: 1.0, arm: 0, flames: 1, skills: [['shell', 3]]},
  dasher:  {em: '💨', name: 'Dasher',         w: 0.6,  speed: 1.6, arm: 0, flames: 1, skills: [['haste', 2]]},
  hopper:  {em: '🐇', name: 'Hopper',         w: 0.85, speed: 1.0, arm: 0, flames: 1, skills: [['blink', 1]]},
  wisp:    {em: '🌫️', name: 'Wisp',           w: 0.8,  speed: 1.2, arm: 0, flames: 1, skills: [['hide', 1]]},
  roller:  {em: '🪨', name: 'Roller',         w: 1.7,  speed: 0.8, arm: 1, flames: 2, skills: [['tank', 1], ['sneeze', 3]]},
  granny:  {em: '🍵', name: 'Kettle Granny',  w: 1.3,  speed: 0.9, arm: 0, flames: 1, skills: [['heal', 1]]},
  bearer:  {em: '🧥', name: 'Blanket Bearer', w: 1.4,  speed: 0.9, arm: 0, flames: 1, skills: [['guard', 1]], guard: 0.7},
  puffball:{em: '🫘', name: 'Puffball',       w: 1.2,  speed: 0.9, arm: 0, flames: 1, skills: [['split', 1]], split: 3},
  little:  {em: '🫧', name: 'Little Puff',    w: 0.3,  speed: 1.3, arm: 0, flames: 1},
  skater:  {em: '⛸️', name: 'Skater',         w: 0.9,  speed: 1.3, arm: 0, flames: 1, skates: true, skills: [['haste', 3]]},
  elder:   {em: '🎩', name: 'Elder Grumbler', w: 4,    speed: 0.75, arm: 0.5, flames: 3, skills: [['sneeze', 1], ['shell', 3]], big: true},
  boss:    {em: '👑', name: 'Boss',           w: 9,    speed: 0.6, arm: 0.5, flames: 5, skills: [['sneeze', 1], ['call', 2], ['shell', 4]], big: true}
};
/* 🎒 station items (plan §5a, Aowu 10:17 ⭐): a Grumbler that REACHES a station takes its item and wears it. Warm it before = it never gets it. */
const ITEMS = {
  '🛷': {name: 'sled',    speed: 1.25, drift: true},   // faster, and snow drifts don't slow it
  '🫖': {name: 'kettle',  heal: 2},                    // cools friends within 1.5 by 2 % every 2 s
  '🧣': {name: 'blanket', guard: 0.75},                // takes ×0.75 warmth
  '🪢': {name: 'rope',    flames: 1},                  // can carry one more flame away
  '🗝️': {name: 'clock key', speed: 1.1},
  '🥐': {name: 'bun',     cool: 0.3},                  // eats it: 30 % of its warmth goes away (once)
  '⛸️': {name: 'skates',  ice: true},                   // slides faster on ice
  '🎼': {name: 'song',    speed: 1.1},
  '🌶️': {name: 'chili',   speed: 1.2},
  '🪔': {name: 'little lamp', flames: 1}
};
/* 🎚️ levels only make Grumblers tougher (pitch §2): warmth × · lanterns (flames) · armour added from ⚡ Hard · new clan from wave 1 (⚡+) or 3 */
const TOUGH = {
  basic:    {warm: 0.58,  flames: 20, arm: 0, cd: 1.6, waits: true},
  junior:   {warm: 0.74,  flames: 16, arm: 0, cd: 1.3},
  inter:    {warm: 0.92,  flames: 12, arm: 0, cd: 1},
  hard:     {warm: 1.0, flames: 10, arm: 1, cd: 1,   early: 3},
  extreme:  {warm: 1.1,  flames: 8,  arm: 1, cd: 0.85, early: 3},
  hardcore: {warm: 1.2,  flames: 5,  arm: 2, cd: 0.75, early: 3}
};
LEVELS.forEach(L => Object.assign(L, TOUGH[L.k]));
/* 🌙 each chapter's nights: warm = how much its map + towers can take (measured) · els = [clan, first night] · types = [type, first night] (something new every few nights; from ⚡ Hard everyone comes 3 nights sooner) · boss = its elements · big = boss nights × · soft = a slow start · wax = start */
const NIGHTS = {
  1: {warm: 0.89, els: [['leaf', 1], ['wind', 4]], types: [['puff', 1], ['dasher', 3], ['roller', 7], ['hopper', 11], ['granny', 16], ['wisp', 21]], boss: ['leaf'], wax: 14},
  2: {warm: 1.05, els: [['leaf', 1], ['wind', 3], ['water', 9]], types: [['puff', 1], ['dasher', 2], ['hopper', 6], ['roller', 8], ['wisp', 12], ['granny', 16], ['bearer', 21]], boss: ['wind'], wax: 16},
  3: {warm: 1.57, els: [['leaf', 1], ['wind', 1], ['water', 4]], types: [['puff', 1], ['dasher', 2], ['wisp', 4], ['roller', 7], ['hopper', 11], ['granny', 14], ['bearer', 18], ['puffball', 22]], boss: ['water', 'leaf'], wax: 20},
  4: {warm: 1.35, soft: [0.8, 12], big: 0.95, els: [['leaf', 1], ['wind', 1], ['water', 2], ['heat', 8]], types: [['puff', 1], ['dasher', 1], ['roller', 3], ['granny', 6], ['wisp', 9], ['hopper', 12], ['bearer', 16], ['puffball', 20]], boss: ['water', 'heat'], wax: 22},
  5: {warm: 1.36, els: [['leaf', 1], ['wind', 1], ['water', 1], ['heat', 4]], types: [['puff', 1], ['dasher', 1], ['roller', 2], ['bearer', 4], ['granny', 7], ['wisp', 9], ['hopper', 11], ['puffball', 16]], boss: ['heat', 'wind'], wax: 24},
  6: {warm: 2.6, soft: [0.5, 22], big: 0.8, els: [['leaf', 1], ['wind', 1], ['water', 1], ['heat', 1]], types: [['puff', 1], ['dasher', 1], ['puffball', 2], ['roller', 4], ['granny', 6], ['bearer', 8], ['wisp', 10], ['hopper', 12]], boss: ['water', 'wind'], wax: 26},
  7: {warm: 2.4, soft: [0.5, 16], big: 0.92, els: [['water', 1], ['wind', 1], ['leaf', 1], ['heat', 6]], types: [['puff', 1], ['skater', 1], ['dasher', 2], ['roller', 3], ['hopper', 6], ['bearer', 9], ['granny', 12], ['wisp', 15], ['puffball', 19]], boss: ['water', 'wind'], wax: 28},
  8: {warm: 2.55, soft: [0.45, 20], ease: {basic: 0.9}, els: [['wind', 1], ['water', 1], ['leaf', 1], ['heat', 3]], types: [['puff', 1], ['wisp', 1], ['dasher', 2], ['skater', 4], ['hopper', 6], ['roller', 8], ['granny', 10], ['bearer', 13], ['puffball', 17]], boss: ['leaf', 'wind'], wax: 30},
  9: {warm: 3.2, soft: [0.6, 16], big: 0.85, els: [['water', 1], ['leaf', 1], ['wind', 1], ['heat', 2]], types: [['puff', 1], ['dasher', 1], ['roller', 2], ['hopper', 4], ['skater', 6], ['bearer', 8], ['granny', 10], ['wisp', 13], ['puffball', 16]], boss: ['water', 'leaf'], wax: 32},
  10: {warm: 3.8, soft: [0.55, 18], big: 0.85, ease: {basic: 0.72, junior: 0.85}, els: [['wind', 1], ['leaf', 1], ['water', 1], ['heat', 1]], types: [['puff', 1], ['skater', 1], ['granny', 2], ['roller', 3], ['hopper', 5], ['wisp', 7], ['bearer', 9], ['puffball', 12], ['dasher', 14]], boss: ['wind', 'leaf'], wax: 34}
};
const WAVES = RULES.nights, DT = 0.1, WAVE_CAP = 900;   // sim step 0.1 s · a wave never runs past 900 s (every level ends)
/* 🎪 night kinds, by turn, so no two nights ask the same question: 🚶 walk · 🏃 rush (many, small, fast) · 🪨 sturdy (few, big) · 🎭 tricky (skills) · 🎩 elder (every 5th) · 👑 boss (10 · 20 · 30) */
const KINDS = {
  walk:   {em: '🚶', name: 'Evening walk',  n: 8,  more: 0.3,  pick: ['puff'], pot: 1.15, share: 0.5},
  rush:   {em: '🏃', name: 'Rush',          n: 11, more: 0.45, pick: ['dasher', 'puffball'], pot: 1.7, share: 0.75},
  sturdy: {em: '🪨', name: 'Sturdy night',  n: 5,  more: 0.2,  pick: ['roller', 'bearer'], pot: 1.05, share: 0.7},
  tricky: {em: '🎭', name: 'Tricky night',  n: 7,  more: 0.3,  pick: ['hopper', 'wisp', 'granny'], pot: 1.05, share: 0.8},
  elder:  {em: '🎩', name: 'Elder night',   n: 6,  more: 0.2,  pick: ['puff', 'dasher'], pot: 0.85, share: 0.5},
  boss:   {em: '👑', name: 'Boss night',    n: 6,  more: 0.2,  pick: ['roller', 'granny'], pot: 0.88, share: 0.5}
};
const kindOf = w => w % 10 === 0 ? 'boss' : w % 5 === 0 ? 'elder' : ['walk', 'rush', 'sturdy', 'tricky'][(w - 1 - Math.floor(w / 5)) % 4];
const stageOf = w => Math.min(5, 1 + Math.floor((w - 1) / RULES.stageEvery));
/* ease = a chapter's nights a bit softer on the levels little kids play (ch 10: they rarely plan the maze again when the bells change) */
/* a big map starts slowly: soft [share, night] = night 1 asks only this share, growing to all of it by that night */
const softOf = (ch, w) => { const s = (NIGHTS[ch] || NIGHTS[1]).soft; return s && w < s[1] ? s[0] + (1 - s[0]) * (w - 1) / (s[1] - 1) : 1; };
/* all the warmth night w asks for (before the level) — one curve, checked by the simulator */
const nightWarmth = (ch, w) => RULES.warm.b0 * (1 + RULES.warm.lin * Math.pow(w - 1, RULES.warm.pow)) * (NIGHTS[ch] || NIGHTS[1]).warm * (w <= RULES.warm.gentle ? 0.7 : 1) * softOf(ch, w) * (w % 10 === 0 ? (NIGHTS[ch] || NIGHTS[1]).big || 1 : 1);
const nightWax = (ch, w) => Math.round(RULES.purse.b0 + RULES.purse.lin * w + 0.5 * (ch - 1));

/* 🌙 the wave list for (ch, wave, level): the same for every player (seeded) — the fog gate shows its icons at dusk.
   The night has ONE pot of warmth and ONE purse of wax; the kind decides who shares them (a rush = many small, a sturdy night = few big). */
function waveList(ch, w, level, seed){
  const N = NIGHTS[ch] || NIGHTS[1], L = LEVELS.find(l => l.k === level) || LEVELS[0], R = rng(hash('gk:' + ch + ':' + w + ':' + (seed || 0)));
  const kind = kindOf(w), K = KINDS[kind], stage = stageOf(w), early = L.early || 0, open = N.types.filter(t => t[1] - early <= w).map(t => t[0]);
  const els = N.els.filter(t => t[1] - early <= w).map(t => t[0]), main = els[(w - 1) % els.length], hot = K.pick.filter(t => open.includes(t)), fresh = N.types.find(t => t[1] - early === w);
  const n = Math.round(K.n + K.more * w), gap = Math.max(0.55, (kind === 'rush' ? 0.8 : kind === 'sturdy' ? 1.6 : 1.15) - 0.01 * w), out = [];
  for(let k = 0; k < n; k++){
    let type = hot.length && R() < K.share ? hot[(R() * hot.length) | 0] : open[(R() * open.length) | 0];
    if(fresh && k % 4 === 1) type = fresh[0];                                                    // someone new = always seen on its first night
    const el = R() < 0.6 ? main : els[(R() * els.length) | 0];
    out.push({type, els: [el], at: Math.round(k * gap * 10) / 10});
  }
  if(kind === 'elder') out.push({type: 'elder', els: [main], at: Math.round((n * 0.5) * gap * 10) / 10});
  if(kind === 'boss'){ const C = CHAPTERS[ch] || {}, last = w === WAVES; out.push({type: 'boss', name: last ? C.boss : 'Little ' + (C.boss || 'Boss'), els: last ? N.boss.slice() : N.boss.slice(0, 1), at: Math.round((n * gap + 2) * 10) / 10}); }
  out.sort((a, b) => a.at - b.at);
  const pot = nightWarmth(ch, w) * L.warm * (((NIGHTS[ch] || NIGHTS[1]).ease || {})[level] || 1) * K.pot, sum = out.reduce((s, g) => s + GRUMBLERS[g.type].w, 0);
  const purse = nightWax(ch, w); let paid = 0, acc = 0;
  out.forEach(g => { const D = GRUMBLERS[g.type]; g.stage = stage; g.need = Math.round(pot * D.w / sum * 10) / 10; g.arm = armOf(w, D.arm, L.arm);
    acc += D.w; const to = Math.round(purse * acc / sum); g.wax = to - paid; paid = to; });
  return out;
}
/* 🛡️ armour grows with the stages (towers' hits grow with their tiers): a T1 hit half bounces off a stage-5 Roller, a T3 hit hardly */
const armOf = (w, share, lvl) => Math.round((share * (1.5 + 0.9 * (stageOf(w) - 1)) + lvl * 0.4 * stageOf(w) / 2) * 10) / 10;
const waveIcons = list => list.map(g => g.els.map(e => ELEMENTS[e].em).join('') + (GRUMBLERS[g.type].em));

/* 🎮 a game: newGame → (build / upgrade / sell at dusk) → startWave → step(dt) … → dawn → … 10 waves */
function newGame(o){
  o = o || {}; const ch = o.ch || 1, L = LEVELS.find(l => l.k === o.level) || LEVELS[0];
  const M = map(o.rows ? {rows: o.rows, stations: o.stations} : ch);
  return {own: !!o.rows, ch, level: L.k, L, M, seed: o.seed || 0, towers: [], stalls: M.stalls.slice(), wax: o.wax != null ? o.wax : (NIGHTS[ch] || NIGHTS[1]).wax,
          flames: L.flames, flamesMax: L.flames, wave: 0, state: 'dusk', run: null, stats: {warmed: 0, flamesLost: 0, items: 0, bestRoad: 0, bellsGuarded: 0}};
}
const unlocked = G => Object.keys(TOWERS).filter(id => TOWERS[id].ch <= G.ch);
const towerWalls = G => wallsOf(G.M, G.towers.map(t => t.i), G.stalls);
/* 🔔 chapter 10: from night `flip` on the bells hang the other way round → true when they just changed */
function rehang(G){ const f = (CHAPTERS[G.ch] || {}).flip; if(!f || G.M.flipped || G.wave + 1 < f || G.own) return false; G.M = map(G.ch + 0.5); return true; }
function build(G, i, id){
  const T = TOWERS[id]; if(!T) return {ok: false, why: 'tower'};
  if(T.ch > G.ch) return {ok: false, why: 'locked', say: 'Joins in chapter ' + T.ch};
  if(T.one && G.towers.some(t => t.id === id)) return {ok: false, why: 'one', say: 'Only one ' + T.name + ' a map'};
  if(G.wax < T.cost[0]) return {ok: false, why: 'wax', say: 'Not enough 🕯️ wax'};
  if(G.state === 'over') return {ok: false, why: 'over'};
  const W = towerWalls(G), r = G.state === 'night' ? waveBuild(G.M, W, G.run.road, i) : canBuild(G.M, W, i); if(!r.ok) return r;
  G.wax -= T.cost[0]; const t = {i, id, tier: 1, cd: 0, paid: T.cost[0]}; G.towers.push(t);
  reach(G);
  if(G.state !== 'night'){ const rd = road(G.M, towerWalls(G)); if(rd) G.stats.bestRoad = Math.max(G.stats.bestRoad, rd.time); }
  return {ok: true, tower: t, delta: r.delta};
}
/* el (tier 2 only, behind E.unlockSplit): the branch — water · heat · leaf · wind · plain */
function upgrade(G, k, el){
  const t = G.towers[k]; if(!t) return {ok: false, why: 'none'}; const T = TOWERS[t.id];
  if(t.tier >= 3) return {ok: false, why: 'top', say: 'Top tier'}; const c = T.cost[t.tier];
  if(G.wax < c) return {ok: false, why: 'wax', say: 'Not enough 🕯️ wax'};
  G.wax -= c; t.paid += c; t.tier++; if(el && t.tier === 2 && window.GlowkeepEngine.unlockSplit && T.split && (el === 'plain' || (ELEMENTS[el] && !ELEMENTS[el].neutral))) t.el = el;
  reach(G);
  return {ok: true, tower: t};
}
/* 🛒 ch 6: move a market stall once (dusk only, free) */
function move(G, k, to){
  if(G.state !== 'dusk') return {ok: false, why: 'wave', say: SAY.wave};
  const r = moveStall(G.M, G.stalls, k, to, G.towers.map(t => t.i)); if(r.ok) G.stalls = r.stalls; return r;
}
/* "move it back to wax": all of it at dusk, half during a wave (only where the frozen road stays as long) */
function sell(G, k){
  const t = G.towers[k]; if(!t) return {ok: false, why: 'none'};
  if(G.state === 'night'){ const r = waveSell(G.M, towerWalls(G), G.run.road, t.i); if(!r.ok) return r; }
  G.towers.splice(k, 1); reach(G); const back = G.state === 'night' ? Math.floor(t.paid / 2) : t.paid; G.wax += back; return {ok: true, wax: back};
}
/* 🏮 a Lantern Post beside a tower (side or corner) lets it reach further: t.far = the best one, kept up to date by build / upgrade / sell / startWave */
function reach(G){ const L = G.towers.filter(t => TOWERS[t.id].tiers[t.tier - 1].far);
  for(const t of G.towers){ t.far = 1; t.up = G.M.hi ? 1 + RULES.high * G.M.hi[t.i] : 1; if(TOWERS[t.id].tiers[t.tier - 1].far) continue; const a = at(G.M, t.i); for(const l of L){ const b = at(G.M, l.i); if(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1) t.far = Math.max(t.far, TOWERS[l.id].tiers[l.tier - 1].far); } } }
const rangeOf = (t, tier) => ((TOWERS[t.id].tiers[(tier || t.tier) - 1] || {}).range || 0) * (t.far || 1) * (t.up || 1);
/* how far a new tower would reach on square i */
const rangeAt = (G, i, id) => { const a = at(G.M, i); let f = 1; if(!TOWERS[id].tiers[0].far) for(const l of G.towers){ const q = TOWERS[l.id].tiers[l.tier - 1].far, b = at(G.M, l.i); if(q && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1) f = Math.max(f, q); } return (TOWERS[id].tiers[0].range || 0) * f * (G.M.hi ? 1 + RULES.high * G.M.hi[i] : 1); };
/* 🌫️ which fog squares a ✨ light reaches right now */
const lit = G => { const L = G.towers.filter(t => TOWERS[t.id].reveal); return new Set([...G.M.fog].filter(i => L.some(t => dist(cxy(G.M, t.i), cxy(G.M, i)) <= rangeOf(t)))); };
const hides = type => (GRUMBLERS[type].skills || []).some(k => k[0] === 'hide');
/* ⭐ 🌱 Basic help: the tower that answers the next wave best (strong vs most of it · 👁️ when Wisps come · wall-only hedge never) */
function suggest(G, list){
  list = list || waveList(G.ch, G.wave + 1, G.level, G.seed); let best = null;
  const wisps = G.M.fog.size > 0 || list.some(g => hides(g.type)), seer = G.towers.some(t => TOWERS[t.id].reveal);
  for(const id of unlocked(G)){ const T = TOWERS[id]; if(id === 'hedge' || (T.one && G.towers.some(t => t.id === id))) continue;
    let s = 0; for(const g of list) s += mult(T.el, g.els) * (hides(g.type) && !T.reveal ? 0.7 : 1) * g.need;
    s *= T.tiers[0].warm / T.cost[0] + (T.hit === 'splash' || T.hit === 'chain' || T.hit === 'row' || ['pull', 'dance', 'tea', 'cone'].includes(T.hit) ? 0.6 : 0);
    s /= 1 + 0.6 * G.towers.filter(t => t.id === id).length;      // 😋 they get full of one kind: mix
    if(wisps && !seer && T.reveal) s *= 3;
    if(!best || s > best.score) best = {id, score: s, el: T.el}; }
  return best && best.id;
}

/* 🛣️ a Grumbler on the frozen road: pos = how far along road.path (squares) */
const cxy = (M, i) => [i % M.w + 0.5, ((i / M.w) | 0) + 0.5];
function gxy(G, g){ if(g._p === g.pos) return g._c; g._p = g.pos; return g._c = gxy0(G, g); }
function gxy0(G, g){ const P = G.run.road.path, a = Math.min(P.length - 1, Math.floor(g.pos)), b = Math.min(P.length - 1, a + 1), f = g.pos - a, A = cxy(G.M, P[a]), B = cxy(G.M, P[b]); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; }
function startWave(G){
  if(G.state !== 'dusk') return {ok: false, why: G.state};
  const rd = road(G.M, towerWalls(G)); if(!rd) return {ok: false, why: 'seal'};
  const stopAt = [0]; rd.legs.forEach(n => stopAt.push(stopAt[stopAt.length - 1] + n));
  G.wave++; G.state = 'night'; G.stats.bestRoad = Math.max(G.stats.bestRoad, rd.time);
  const list = waveList(G.ch, G.wave, G.level, G.seed);
  G.run = {road: rd, stopAt, t: 0, shots: [], queue: list.map((g, k) => Object.assign({id: k}, g)), live: [], nextId: list.length, shield: 0, events: [], lost: 0, warmed: 0};
  G.run.shield = G.towers.filter(t => t.id === 'dragon').reduce((s, t) => s + TOWERS.dragon.tiers[t.tier - 1].shield, 0);
  reach(G); G.towers.forEach(t => { t.cd = 0; t.pulse = 0; t.nap = 0; });
  return {ok: true, list, road: rd};
}
function spawn(G, q, pos){
  const D = GRUMBLERS[q.type];
  const g = {id: q.id, type: q.type, name: q.name || D.name, els: q.els, need: q.need, arm: q.arm, warm: 0, pos: pos || 0, speed: D.speed, flames: D.flames, wax: q.wax || 0, big: !!D.big,
             evo: q.stage || 1, race: q.race || 'fog', skills: (D.skills || []).filter(k => (q.stage || 1) >= k[1]).map(k => k[0]), sk: {}, hidden: false, hiddenT: 0, hasteT: 0, shellHp: 0, shellT: 0,
             items: [], station: 0, slowT: 0, slowF: 1, holdT: 0, steady: 0, back: 0, full: {}, fullAll: 0, dot: [], healT: 2, state: 'walk'};
  g.skills.forEach((k, j) => { const K = SKILLS[k]; if(!K.passive) g.sk[k] = {cd: K.cd * (G.L.cd || 1) * (0.4 + 0.1 * ((g.id + 2 * j) % 5)), tell: false}; });   // first use = a bit earlier, not all at once
  G.run.live.push(g); return g;
}
/* 🏷️ a tower's element: its own, or the branch picked at tier 2 (water · heat · leaf · wind · 'plain' = ×1 on everyone) */
const elOf = t => t.el || TOWERS[t.id].el;
/* how well a tower's kind warms this Grumbler: ×1.5 it beats them · ×0.5 they shrug it off · plain = the same on everyone (the tower's own `plain`, else RULES.plain) · kind = a small × for a picked element: ✨ Star a bit more (else plain is always better), 🧶 Loom and 🌶️ Pepper less (else a pile of only them wins ch 1–2 / ch 6) */
const kindF = (t, g) => { const T = TOWERS[t.id]; return t.el === 'plain' ? T.plain || RULES.plain : mult(elOf(t), g.els) * (t.el && T.kind || 1); };
/* 🫧⏰ towers that hardly warm (grip: true): the picked kind holds, floats and slows the clan it beats for longer, and the clan that shrugs it off for shorter */
const gripF = (t, g) => { if(!TOWERS[t.id].grip || !t.el || t.el === 'plain') return 1; const m = mult(t.el, g.els); return m > 1 ? RULES.grip.strong : m < 1 ? RULES.grip.weak : 1; };
/* the warmth one hit gives: element × bell song × tier, minus armour (splash/beam/row ignore half), blanket / bearer guard */
const hungry = (g, t) => Math.max(RULES.full.min, Math.pow(RULES.full.f, (g.full[t.id] || 0) * (1 - RULES.full.mix) + g.fullAll * RULES.full.mix));   // 1 = hungry … min = full
function warmth(G, t, g, base){
  const T = TOWERS[t.id]; let m = kindF(t, g) * base;
  if(G.M.stops.slice(1).some(s => { const a = at(G.M, s), b = at(G.M, t.i); return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1; })) m *= BELL_BOOST;
  const arm = ['splash', 'beam', 'row', 'glow', 'mirror', 'tea', 'cone'].includes(T.hit) ? g.arm / 2 : g.arm; m = m - arm; if(m <= 0) return 0;
  if(g.items.includes('🧣')) m *= ITEMS['🧣'].guard;
  m *= hungry(g, t);   // 😋 full of the same thing
  for(const o of G.run.live) if(o !== g && o.state === 'walk' && GRUMBLERS[o.type].guard && dist(gxy(G, o), gxy(G, g)) <= 1.5){ m *= GRUMBLERS[o.type].guard; break; }
  return m;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function addWarm(G, g, w, ev, t){
  if(g.state !== 'walk') return; const m = t ? (t.el === 'plain' ? 1 : mult(elOf(t), g.els)) : 1;
  if(w <= 0){ ev.push({e: 'warm', g: g.id, n: 0, m}); return; }                      // tink: it bounced off the coat
  const full = t ? hungry(g, t) < 0.6 : false;
  if(t){ g.full[t.id] = (g.full[t.id] || 0) + 1; g.fullAll++; }
  ev.push({e: 'warm', g: g.id, n: Math.round(w * 10) / 10, m, id: t && t.id, full});       // 🔢 the number over its head
  if(g.shellHp > 0){ const s = Math.min(g.shellHp, w); g.shellHp -= s; w -= s; if(g.shellHp <= 0){ g.shellT = 0; ev.push({e: 'skill', g: g.id, k: 'shell', on: false}); } }
  g.warm += w;
  if(g.warm >= g.need){ g.state = 'friend'; G.wax += g.wax; G.stats.warmed++; G.run.warmed++; ev.push({e: 'friend', g: g.id, type: g.type, wax: g.wax});
    const sp = GRUMBLERS[g.type].split; if(sp) for(let k = 0; k < sp; k++){ const q = {id: G.run.nextId++, type: 'little', els: g.els, need: Math.round(g.need * GRUMBLERS.little.w / GRUMBLERS.puffball.w * 10) / 10, arm: 0, stage: g.evo}; spawn(G, q, Math.max(0, g.pos - k * 0.3)).station = g.station; ev.push({e: 'split', g: q.id}); } }
}
function canSee(G, t, g){ if(g.pos < RULES.gate) return false; if(!g.hidden && !inFog(G, g)) return true; return G.towers.some(s => TOWERS[s.id].reveal && !(s.nap > 0) && dist(cxy(G.M, s.i), gxy(G, g)) <= rangeOf(s)); }
/* 🌫️ ch 8: standing in a fog bank = nobody can aim at it, unless a ✨ light reaches it */
const inFog = (G, g) => { if(!G.M.fog.size) return false; const P = G.run.road.path; return G.M.fog.has(P[Math.min(P.length - 1, Math.round(g.pos))]); };
function fire(G, t, ev){
  const T = TOWERS[t.id], S = T.tiers[t.tier - 1]; if(!S.range || t.nap > 0) return;
  const me = cxy(G.M, t.i), inR = G.run.live.filter(g => g.state === 'walk' && dist(me, gxy(G, g)) <= rangeOf(t) && canSee(G, t, g));
  if(T.hit === 'slow'){ t.pulse = (t.pulse || 0) - DT; if(t.pulse > 0 || !inR.length) return; t.pulse = S.rate;
    inR.forEach(g => { slowIt(g, S, gripF(t, g)); addWarm(G, g, warmth(G, t, g, S.warm), ev, t); }); ev.push({e: 'ring', t: t.i, n: inR.length}); return; }
  if(t.cd > 0 || !inR.length) return; t.cd = S.rate;
  inR.sort((a, b) => b.pos - a.pos); const g = T.hit === 'magnet' && inR.filter(o => o.arm > 0).sort((a, b) => b.arm - a.arm)[0] || inR[0];   // the one furthest along the road (🧲 the thickest armour first)
  const H = {e: 'hit', t: t.i, id: t.id, g: g.id, m: mult(elOf(t), g.els)}; if(T.hit === 'mirror') H.links = links(G, t, S); ev.push(H);
  const fly = FLY[t.id] || 0; if(fly > 0){ G.run.shots.push({at: G.run.t + fly - 1e-6, t, S, g}); return; }   // 🎬 gk-r2: it scores when the shot LANDS (house rule: score on contact)
  land(G, t, S, g, ev);
}
/* 🎬 gk-r2 acts on contact: seconds from the 'hit' (wind-up + flight) to the 'land' — GlowkeepScene's beats use the same numbers (BEAT wind + fly).
   Towers without a 3D act yet (gk-r3+) still land at once. */
const FLY = {hedge: 0.2, oven: 0.7, loom: 0.4, kite: 0.4, star: 0.35, dragon: 0.6, bath: 0.8, fountain: 0.4, pepper: 0.5, windmill: 0.4, magnet: 0.35, music: 0.35, lantern: 0.2, mirror: 0.35, sled: 0.5, tea: 0.3, steam: 0.4};
const AREA = new Set(['splash', 'pull', 'dance', 'glow', 'tea', 'cone']);   // these still work when the one they aimed at is already gone
/* 🪞 the other light towers the beam bounces between (nearest 3) */
const LIGHT = new Set(['star', 'lantern', 'mirror']), links = (G, t, S) => G.towers.filter(o => o !== t && LIGHT.has(o.id)).map(o => [dist(cxy(G.M, o.i), cxy(G.M, t.i)), o.i]).filter(q => q[0] <= S.near).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]);
function slowIt(g, S, k){ const f = g.big ? 1 - (1 - S.slow) * RULES.bigSlow : S.slow; g.slowT = Math.max(g.slowT, S.slowT * (k || 1)); g.slowF = Math.min(g.slowF, f); }
/* 🎭 skills: tell ({k, on: 'wind'}) → do it ({on: true}) → ends ({on: false}, only haste · hide · shell) → cooldown. Nothing in the fog or while it is caught. */
function skills(G, g, d, ev){
  const R = G.run, off = k => ev.push({e: 'skill', g: g.id, k, on: false});
  if(g.hasteT > 0 && (g.hasteT -= d) <= 0){ g.hasteT = 0; off('haste'); }
  if(g.hiddenT > 0 && (g.hiddenT -= d) <= 0){ g.hiddenT = 0; g.hidden = false; off('hide'); }
  if(g.shellT > 0 && (g.shellT -= d) <= 0){ g.shellT = g.shellHp = 0; off('shell'); }
  if(g.pos < RULES.gate || g.holdT > 0) return;
  for(const k in g.sk){
    const q = g.sk[k], K = SKILLS[k]; if((k === 'haste' && g.hasteT > 0) || (k === 'hide' && g.hiddenT > 0) || (k === 'shell' && g.shellHp > 0)) continue;
    q.cd -= d; if(q.cd > K.wind) continue;
    if(!q.tell){ q.tell = true; ev.push({e: 'skill', g: g.id, k, on: 'wind'}); }
    if(k === 'heal' && g.cozy > 0 && q.cd <= 0){ q.tell = false; q.cd = K.cd * (G.L.cd || 1); ev.push({e: 'cozy', g: g.id}); continue; }   // 🍵 its cold tea got warm
    if(q.cd > 0) continue;
    q.tell = false; q.cd = K.cd * (G.L.cd || 1); const c = gxy(G, g), E1 = {e: 'skill', g: g.id, k, on: true}, end = R.road.path.length - 1;
    if(k === 'haste') g.hasteT = K.dur;
    if(k === 'hide'){ g.hiddenT = K.dur; g.hidden = true; }
    if(k === 'shell'){ g.shellHp = K.pct * g.need; g.shellT = K.dur; }
    if(k === 'blink'){ const next = R.stopAt[g.station + 1]; E1.from = g.pos; g.pos = Math.min(end - 0.5, next == null ? end : next, g.pos + K.hop); }     // along the road, never over a wall, never past a station
    if(k === 'heal') E1.to = R.live.filter(o => o.state === 'walk' && o !== g && dist(c, gxy(G, o)) <= K.r).map(o => { if(!(o.tea > R.t)){ o.warm = Math.max(0, o.warm - K.pct * o.need); o.tea = R.t + 4; } return o.id; });
    if(k === 'call') for(let j = 0; j < K.n; j++){ const o = spawn(G, {id: R.nextId++, type: 'little', els: g.els, need: Math.round(K.pct * g.need * 10) / 10, arm: 0, stage: g.evo, race: g.race}, Math.max(0, g.pos - 0.5 - 0.5 * j)); o.station = g.station; ev.push({e: 'split', g: o.id}); }
    if(k === 'sneeze') E1.t = G.towers.filter(t => TOWERS[t.id].tiers[t.tier - 1].range).map(t => [dist(c, cxy(G.M, t.i)), t]).filter(x => x[0] <= K.r).sort((a, b) => a[0] - b[0]).slice(0, K.max).map(x => { x[1].nap = K.dur; return x[1].i; });
    ev.push(E1);
  }
}
const crack = (g, S, ev) => { if(!(g.arm > 0)) return false; g.arm = Math.round(g.arm * (1 - S.crack) * 10) / 10; if(g.arm < 0.3) g.arm = 0; ev.push({e: 'crack', g: g.id, arm: g.arm}); return true; };
function land(G, t, S, g, ev){
  const T = TOWERS[t.id], me = cxy(G.M, t.i);
  if(FLY[t.id]){ ev.push({e: 'land', t: t.i, id: t.id, g: g.id}); if(g.state !== 'walk' && !AREA.has(T.hit)) return; }   // warmed / home before it landed = a miss (a splash still lands where it was)
  const inR = () => G.run.live.filter(o => o.state === 'walk' && dist(me, gxy(G, o)) <= rangeOf(t) && canSee(G, t, o));
  const carry = (g, n, floor) => { const to = Math.max(Math.min(g.pos, RULES.gate), floor, g.pos - Math.min(n, RULES.back - g.back)); g.back += g.pos - to; g.pos = to; };
  const firm = o => o.steady > 0 || o.big || o.back >= RULES.back;   // 🦶 it keeps its feet
  if(T.hit === 'splash'){ const c = gxy(G, g); G.run.live.filter(o => o.state === 'walk' && dist(c, gxy(G, o)) <= S.area && canSee(G, t, o)).sort((a, b) => dist(c, gxy(G, a)) - dist(c, gxy(G, b))).slice(0, RULES.splashMax)
    .forEach(o => { slowIt(o, S); addWarm(G, o, warmth(G, t, o, S.warm * (o === g ? 1 : RULES.splashSide)), ev, t); }); return; }
  if(T.hit === 'row'){ const [x, y] = gxy(G, g), byRow = Math.abs(y - me[1]) < Math.abs(x - me[0]);
    inR().filter(o => byRow ? Math.abs(gxy(G, o)[1] - y) < 0.75 : Math.abs(gxy(G, o)[0] - x) < 0.75).forEach(o => addWarm(G, o, warmth(G, t, o, S.warm), ev, t)); return; }
  if(T.hit === 'chain'){ let cur = g; const done = new Set(); for(let j = 0; j <= S.jumps && cur; j++){ done.add(cur); addWarm(G, cur, warmth(G, t, cur, S.warm * Math.pow(0.8, j)), ev, t);
      const c = gxy(G, cur); cur = G.run.live.filter(o => o.state === 'walk' && !done.has(o) && canSee(G, t, o) && dist(c, gxy(G, o)) <= 1.8).sort((a, b) => dist(c, gxy(G, a)) - dist(c, gxy(G, b)))[0]; } return; }
  if(T.hit === 'glow'){ inR().forEach(o => addWarm(G, o, warmth(G, t, o, S.warm), ev, t)); return; }
  if(T.hit === 'pull' || T.hit === 'dance'){   // 🌾 everyone near it · 🎵 the first n
    for(const o of inR().sort((a, b) => b.pos - a.pos).slice(0, S.n || RULES.splashMax)){
      if(T.hit === 'dance' && o.shellHp > 0){ o.shellHp = o.shellT = 0; ev.push({e: 'skill', g: o.id, k: 'shell', on: false}); }
      addWarm(G, o, warmth(G, t, o, S.warm), ev, t); if(o.state !== 'walk' || firm(o) || (T.hit === 'pull' && o.skills.includes('tank'))) continue;
      const k = gripF(t, o); carry(o, (S.pull || S.back) * k, 0); o.steady = RULES.steady; if(S.hold){ o.holdT = Math.max(o.holdT, S.hold * k); o.steady += o.holdT; } ev.push({e: T.hit, g: o.id}); }
    return; }
  if(T.hit === 'tea'){ inR().forEach(o => { o.cozy = Math.max(o.cozy || 0, S.cozy); addWarm(G, o, warmth(G, t, o, S.warm), ev, t); }); return; }
  if(T.hit === 'cone'){ const c = gxy(G, g), a0 = Math.atan2(c[1] - me[1], c[0] - me[0]), w = S.wide * Math.PI / 180;
    inR().filter(o => { const q = gxy(G, o); let d = Math.atan2(q[1] - me[1], q[0] - me[0]) - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) <= w; }).slice(0, RULES.splashMax).forEach(o => { addWarm(G, o, warmth(G, t, o, S.warm), ev, t); if(o.state === 'walk') crack(o, S, ev); }); return; }
  addWarm(G, g, warmth(G, t, g, S.warm * (T.hit === 'mirror' ? 1 + RULES.link * links(G, t, S).length : 1)), ev, t);
  if(g.state !== 'walk') return;
  if(T.hit === 'slide'){ if(!firm(g) && !g.skills.includes('tank')){ const P = G.run.road.path, sq = P[Math.min(P.length - 1, Math.round(g.pos))], k = gripF(t, g) * (isRamp(G.M, sq) || G.M.ground[sq] === 'ice' ? 2 : 1); carry(g, S.slide * k, 0); g.steady = RULES.steady; ev.push({e: 'slide', g: g.id}); } return; }
  if(T.hit === 'magnet'){ if(crack(g, S, ev)){ if(!firm(g)){ carry(g, S.pull, 0); g.steady = RULES.steady; ev.push({e: 'pull', g: g.id}); } } return; }
  if(['lock', 'push', 'bubble'].includes(T.hit)){   // 🦶 steady: one catch at a time, then it keeps its feet for a while
    if(g.steady > 0){ ev.push({e: 'steady', g: g.id}); return; }
    if(T.hit === 'lock'){ g.holdT = Math.max(g.holdT, S.hold * (g.big ? RULES.bigSlow : 1)); g.steady = g.holdT + RULES.steady; }
    if(T.hit !== 'lock' && g.back >= RULES.back){ ev.push({e: 'steady', g: g.id}); return; }
    if(T.hit === 'push' && !g.big && !g.skills.includes('tank')){ carry(g, S.push, 0); g.steady = RULES.steady; ev.push({e: 'push', g: g.id}); }
    if(T.hit === 'bubble' && !g.big){ const k = gripF(t, g); carry(g, (S.back || 8) * k, G.run.stopAt[g.station] || 0); g.holdT = Math.max(g.holdT, k); g.steady = RULES.steady * 2; ev.push({e: 'bubble', g: g.id}); }
  }
  if(T.hit === 'dot') g.dot.push({w: S.dot * kindF(t, g), left: S.dotT, t});
}
/* ⏱️ one step (dt ≤ 0.1 s is exact; bigger dt is cut into 0.1 s steps) → events [{e: spawn · friend · split · item · station · flame · shield · hit · land (gk-r2: the shot arrives) · push · bubble · ring · dawn · win · lose}] */
function step(G, dt){
  const ev = []; if(G.state !== 'night') return ev;
  let left = dt == null ? DT : dt;
  while(left > 1e-9 && G.state === 'night'){ const d = Math.min(DT, left); left -= d; tick(G, d, ev); }
  return ev;
}
function tick(G, d, ev){
  const R = G.run, P = R.road.path, end = P.length - 1; R.t += d;
  while(R.queue.length && R.queue[0].at <= R.t){ const g = spawn(G, R.queue.shift()); ev.push({e: 'spawn', g: g.id, type: g.type}); }
  for(const t of G.towers){ if(t.nap > 0) t.nap -= d; else t.cd = Math.max(0, t.cd - d); fire(G, t, ev); }
  if(R.shots.length){ const due = R.shots.filter(s => s.at <= R.t); if(due.length){ R.shots = R.shots.filter(s => s.at > R.t); for(const s of due) land(G, s.t, s.S, s.g, ev); } }
  for(const g of R.live){ if(g.state !== 'walk') continue;
    for(const o of g.dot){ if(o.left <= 0) continue; const w = Math.min(o.left, d) * o.w; o.left -= d; g.dotSum = (g.dotSum || 0) + w; if((g.dotT = (g.dotT || 0) + d) >= 0.5 || o.left <= 0){ const n = g.dotSum; g.dotSum = g.dotT = 0; addWarm(G, g, n, ev); } }
    if(g.state !== 'walk') continue;
    if((g.hungry = (g.hungry || 0) + d) >= RULES.full.rec){ g.hungry = 0; for(const k in g.full) if(g.full[k] > 0){ g.full[k]--; g.fullAll--; } }
    if(g.steady > 0) g.steady -= d; if(g.cozy > 0) g.cozy -= d;
    if(g.skills.length) skills(G, g, d, ev);
    const heal = (g.items.includes('🫖') ? ITEMS['🫖'].heal : 0);
    if(heal && !(g.cozy > 0) && (g.healT -= d) <= 0){ g.healT = 2; const c = gxy(G, g); R.live.forEach(o => { if(o.state === 'walk' && dist(c, gxy(G, o)) <= 1.5) o.warm = Math.max(0, o.warm - heal * 0.01 * o.need); }); ev.push({e: 'heal', g: g.id}); }
    if(g.holdT > 0){ g.holdT -= d; continue; }
    if(g.slowT > 0){ g.slowT -= d; if(g.slowT <= 0) g.slowF = 1; }
    const sq = G.M.ground[P[Math.min(end, Math.floor(g.pos) + 1)]];
    let v = g.speed * g.slowF * (g.hasteT > 0 ? SKILLS.haste.f : 1); for(const it of g.items) if(ITEMS[it] && ITEMS[it].speed) v *= ITEMS[it].speed;
    if(sq === 'drift' && !g.items.includes('🛷')) v /= 2;
    if(sq === 'ice') v *= g.type === 'skater' ? RULES.ice.skater : g.items.includes('⛸️') ? RULES.ice.skates : RULES.ice.all;
    g.pos = Math.min(end, g.pos + v * d);
    while(g.station + 1 < R.stopAt.length - 1 && g.pos >= R.stopAt[g.station + 1]){   // 🎒 reached a station (not the last: that is the 🔔 Gate Bell)
      g.station++; const S = G.M.stations[g.station - 1] || {}; ev.push({e: 'station', g: g.id, k: g.station});
      if(S.item && ITEMS[S.item] && !g.items.includes(S.item) && !g.big){ g.items.push(S.item); G.stats.items++; ev.push({e: 'item', g: g.id, item: S.item});
        if(ITEMS[S.item].cool) g.warm *= 1 - ITEMS[S.item].cool; } }
    if(g.pos >= end){ g.state = 'home'; let f = g.flames; for(const it of g.items) f += (ITEMS[it] && ITEMS[it].flames) || 0;
      const save = Math.min(R.shield, f); R.shield -= save; f -= save; if(save) ev.push({e: 'shield', n: save});
      G.flames = Math.max(0, G.flames - f); G.stats.flamesLost += f; R.lost += f; ev.push({e: 'flame', g: g.id, n: f});
      if(G.flames <= 0){ G.state = 'over'; G.result = 'lose'; ev.push({e: 'lose'}); return; } }
  }
  R.live = R.live.filter(g => g.state === 'walk');
  if(!R.queue.length && !R.live.length){ const bonus = RULES.dawn; G.wax += bonus; ev.push({e: 'dawn', wave: G.wave, wax: bonus, lost: R.lost, warmed: R.warmed});
    if(G.wave >= WAVES){ G.state = 'over'; G.result = 'win'; G.stars = stars(G); ev.push({e: 'win', stars: G.stars}); } else { G.state = 'dusk'; if(rehang(G)) ev.push({e: 'flip'}); } }
  else if(R.t > WAVE_CAP){ G.state = 'over'; G.result = 'lose'; ev.push({e: 'lose', cap: true}); }
}
/* ⭐ chapter stars: win · ⭐⭐ ≤ a quarter of the flames lost · ⭐⭐⭐ no flame lost (pitch §2) */
function stars(G){ if(G.result !== 'win') return 0; return G.stats.flamesLost === 0 ? 3 : G.stats.flamesLost <= G.flamesMax / 4 ? 2 : 1; }
function runWave(G){ const s = startWave(G); if(!s.ok) return s; const ev = []; while(G.state === 'night') ev.push(...step(G, 1)); return {ok: true, events: ev, state: G.state}; }

/* 🤖 Kid bot (tests + win-rate tuning): Old Moss's hedges + the suggested tower next to the road, upgrades with spare wax.
   o.hedges (0–1 share of the plan), o.attack (towers per wave), o.smart (false = picks towers at random) */
function bot(G, o){
  o = o || {}; const R = rng(hash('bot' + G.ch + G.level + (o.seed || 0) + ':' + G.wave)), P = planOf(G, (CHAPTERS[G.ch] || {budgets: [8]}).budgets[0]);
  const plannedHedges = P ? P.towers.slice(0, Math.round(P.towers.length * (o.hedges == null ? 1 : o.hedges))) : [];
  const list = waveList(G.ch, G.wave + 1, G.level, G.seed);
  if(P && P.stalls && G.wave === 0) P.stalls.forEach((to, k) => { if(to !== G.stalls[k]) move(G, k, to); });
  const near = id => { const T = TOWERS[id], r = T.tiers[0].range || 1.5, rd = road(G.M, towerWalls(G)); if(!rd) return -1; let best = -1, bs = -1;
    for(const i of G.M.cells.concat(G.stalls)){ if(plannedHedges.includes(i) || G.towers.some(t => t.i === i) || G.stalls.includes(i)) continue;
      const c = cxy(G.M, i); let s = 0; for(const p of rd.path) if(dist(c, cxy(G.M, p)) <= r) s++; if(s <= bs) continue;
      if(canBuild(G.M, towerWalls(G), i).ok){ best = i; bs = s; } } return best; };
  for(let guard = 0; guard < 80; guard++){
    const attackers = G.towers.filter(t => t.id !== 'hedge').length, want = 2 + Math.floor(G.wave * (o.attack == null ? 0.6 : o.attack));
    const pick = o.smart === false ? unlocked(G).filter(id => id !== 'hedge')[(R() * (unlocked(G).length - 1)) | 0] : suggest(G, list);
    const todo = plannedHedges.filter(i => !G.towers.some(t => t.i === i));
    const keep = attackers < 1 && pick ? TOWERS[pick].cost[0] : 0;   // the first night: one warm tower, then the hedges, then more warm towers
    if(todo.length && G.wax - 1 >= keep){ let done = false; for(const i of todo) if(build(G, i, 'hedge').ok){ done = true; break; } if(done) continue; }
    if(attackers < want && pick && G.wax >= TOWERS[pick].cost[0]){ const i = near(pick); if(i >= 0 && build(G, i, pick).ok) continue; }
    const up = G.towers.map((t, k) => [t, k]).filter(([t]) => t.id !== 'hedge' && t.tier < 3 && G.wax >= TOWERS[t.id].cost[t.tier]).sort((a, b) => a[0].tier - b[0].tier)[0];
    if(up && attackers >= want){ upgrade(G, up[1]); continue; }
    break;
  }
}
function playChapter(o){ const G = newGame(o); while(G.state !== 'over'){ if(!o.idle) bot(G, o); const r = runWave(G); if(!r.ok) break; } return G; }

window.GlowkeepEngine = {version: 'sm-5', unlockSplit: true, elOf, CELL, SAY, STATIONS, LEVELS, CHAPTERS, PLANS, map, idx, at, road, canBuild, preview, waveBuild, waveSell, moveStall, wallsOf, solve, plan, planOf, rehang, isRamp, hint, roadStars, rng, hash,
  ELEMENTS, mult, weakTo, resists, TOWERS, FLY, rangeOf, rangeAt, reach, lit, BELL_BOOST, GRUMBLERS, ITEMS, NIGHTS, RULES, SKILLS, KINDS, kindOf, stageOf, nightWarmth, nightWax, WAVES, DT, waveList, waveIcons, newGame, unlocked, build, upgrade, sell, move, suggest, startWave, step, runWave, stars, bot, playChapter};
})();
