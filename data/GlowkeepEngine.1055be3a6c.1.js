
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
  'S': {k: 'stall',  walk: 1, build: true, stall: true},     // 🛒 market stall (ch 6): a wall that may MOVE once; its home square is grass after
  'G': {k: 'nest',   walk: 1, why: 'nest'}                   // 🌫️ where the Grumblers come from
};                                                           // '1'…'9' = stations in walking order (the last = 🔔 Gate Bell at the keep)
const SAY = {
  seal: '❌ Grumblers need a way through!', taken: 'A tower is already here', station: 'Stations stay open', nest: 'The nest stays open',
  rock: 'A rock is already a wall', water: 'No building on water', bridge: 'The bridge stays open', drift: 'Too deep to build in the snow',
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
      rows: ['...G...',
             '.......',
             '.1.....',
             '.......',
             '.......',
             '.....2.',
             '.......',
             '.......',
             '.......',
             '.......',
             '...3...']},
  2: {n: 2, title: 'Rocks in the Way', clan: '🌬️ Gusty', boss: 'Whirl Grumbler', problem: 'rocks are free walls', route: '↔️ Quarry zig-zag',
      teach: '🪨 join your stairs to the rocks',
      stations: ['rope', 'woodpile', 'bell'],
      rows: ['....R...',
             'G.......',
             '..R...R.',
             '.....R1.',
             '.RR.....',
             '....R...',
             '.2....R.',
             '...R....',
             '......R.',
             '..R.....',
             '.....R..',
             '......3.']},
  3: {n: 3, title: 'The Dragon on the Hill', clan: '💧 Drizzle', boss: 'Frost Moth Mother', problem: 'a stream with ONE bridge', route: '↩️ Out-and-back over one bridge',
      teach: '🌉 make the road cross the bridge, then zig-zag on both banks',
      stations: ['laundry', 'dragon', 'well', 'bell'],
      rows: ['.........',
             '.......2.',
             '.1.......',
             '.........',
             '...R.....',
             '.........',
             '~~~~=~~~~',
             '.........',
             '.........',
             '......3..',
             '..R......',
             '.........',
             'G.......4']},
  4: {n: 4, title: 'Bubble Trouble', clan: '🪨 Roller', boss: 'Granny Steamtop', problem: 'snowdrifts slow everyone', route: '⭕ Ring round the pond',
      teach: '❄️ send the road THROUGH the drifts twice',
      stations: ['laundry', 'woodpile', 'rope', 'bell'],
      rows: ['.........',
             '.1.......',
             '..**...2.',
             '..**.....',
             '....**...',
             '...~~~...',
             '...~~~**.',
             '...~~~**.',
             '...~~~...',
             '....G....',
             '**.......',
             '**.....3.',
             '.........',
             '.4.......']},
  5: {n: 5, title: 'The Clock Strikes Thirteen', clan: '🔥 Soot', boss: 'Chimney Sweep Grumbler', problem: 'a narrow mountain pass', route: '⏳ Through the pass and back',
      teach: '⛰️ few squares: stair BOTH sides of the pass',
      stations: ['well', 'clock', 'laundry', 'woodpile', 'bell'],
      rows: ['G.........',
             '........4.',
             '..3.......',
             '..........',
             '........5.',
             'RR......RR',
             'RRR....RRR',
             'RRRR..RRRR',
             'RRR....RRR',
             'RR......RR',
             '..........',
             '..1.......',
             '..........',
             '.......2..',
             '..........']},
  6: {n: 6, title: 'The Longest Night', clan: '🫘 Puffball', boss: 'Old Shiver', problem: 'market stalls you may move once', route: '🌀 Spiral out from the centre',
      teach: '🛒 move stalls first, then build',
      stations: ['bun', 'chili', 'yarn', 'lamp', 'bell'],
      rows: ['...........',
             '..S.....S..',
             '....4......',
             '...........',
             '.S...S...S.',
             '........3..',
             '...S.......',
             '....1......',
             '.....G..S..',
             '......2....',
             '..S........',
             '......S....',
             '.S.......S.',
             '...........',
             '....S......',
             '.....5.....']}
};
for(const k in CHAPTERS){ const C = CHAPTERS[k]; C.h = C.rows.length; C.w = C.rows[0].length;
  const a = C.w * C.h; C.budgets = C.n === 1 ? [8, 14, 22] : [0.104, 0.182, 0.286].map(f => Math.round(a * f)); }

/* 🧱 a board from rows */
function map(src){
  const C = typeof src === 'object' ? src : CHAPTERS[src]; const rows = C.rows, h = rows.length, w = rows[0].length;
  const M = {w, h, n: w * h, ground: [], stops: [], nest: -1, stalls: [], cells: [], ch: C.n || 0};
  const st = [];
  for(let r = 0; r < h; r++) for(let c = 0; c < w; c++){
    const ch = rows[r][c], i = r * w + c;
    if(ch >= '1' && ch <= '9'){ M.ground[i] = 'station'; st.push([+ch, i]); continue; }
    const d = CELL[ch]; if(!d) throw new Error('GlowkeepEngine.map: bad square ' + JSON.stringify(ch) + ' at ' + c + ',' + r);
    M.ground[i] = d.k; if(d.k === 'nest') M.nest = i; if(d.stall) M.stalls.push(i); if(d.k === 'grass') M.cells.push(i);
  }
  st.sort((a, b) => a[0] - b[0]); M.stops = [M.nest].concat(st.map(s => s[1]));
  M.stations = (C.stations || []).map((id, k) => Object.assign({id, i: st[k] && st[k][1]}, STATIONS[id]));
  if(M.nest < 0 || st.length < 1) throw new Error('GlowkeepEngine.map: needs a nest G and stations 1…');
  return M;
}
const idx = (M, c, r) => r * M.w + c, at = (M, i) => [i % M.w, (i / M.w) | 0];
const walkOf = g => g === 'station' ? 1 : g === 'stall' ? 1 : (CELL[{grass: '.', rock: 'R', water: '~', bridge: '=', drift: '*', nest: 'G'}[g]] || {}).walk || 0;
function wallsOf(M, towers, stalls){
  const W = new Set(towers || []); (stalls || M.stalls).forEach(i => W.add(i)); return W;
}
const asSet = w => w instanceof Set ? w : new Set(w || []);

/* 🛣️ the road: shortest 4-way walk through every stop in order (BFS per leg; fixed order up · right · down · left so the same walls = the same road) */
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function leg(M, W, a, b, prev){
  prev.fill(-2); prev[a] = -1; const q = [a]; let h = 0;
  while(h < q.length){ const p = q[h++]; if(p === b) break; const pc = p % M.w, pr = (p / M.w) | 0;
    for(const d of DIRS){ const c = pc + d[0], r = pr + d[1]; if(c < 0 || r < 0 || c >= M.w || r >= M.h) continue;
      const n = r * M.w + c; if(prev[n] !== -2 || W.has(n) || !walkOf(M.ground[n])) continue; prev[n] = p; q.push(n); } }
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
  const okCell = i => i >= 0 && (M.ground[i] === 'grass' || M.ground[i] === 'stall');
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
    {n:8,steps:50,time:50,towers:[2,9,16,22,30,38,46,54]},
    {n:14,steps:82,time:82,towers:[2,10,16,22,29,31,36,39,44,47,52,55,60,68]},
    {n:22,steps:104,time:104,towers:[2,9,12,17,19,23,26,29,32,37,39,41,43,46,47,50,52,57,61,65,66,67]}
  ],
  2: [
    {n:10,steps:86,time:86,towers:[13,27,37,41,50,53,56,57,62,78]},
    {n:17,steps:128,time:128,towers:[10,13,27,37,41,46,50,57,62,64,68,78,81,83,84]},
    {n:27,steps:128,time:128,towers:[10,13,27,37,41,46,50,57,62,64,68,78,81,83,84]}
  ],
  3: [
    {n:12,steps:96,time:96,towers:[66,73,76,78,82,86,88,93,97,103,104,105]},
    {n:21,steps:126,time:126,towers:[7,10,15,20,25,30,33,40,43,50,66,76,77,78,82,85,88,96,102,103,104]},
    {n:33,steps:144,time:144,towers:[10,12,13,14,15,20,25,26,28,31,32,37,42,43,48,66,73,76,77,78,82,88,93,94,96,100,104,111,115]}
  ],
  4: [
    {n:13,steps:89,time:108,towers:[4,12,16,22,24,31,34,42,84,92,101,109,119]},
    {n:23,steps:135,time:155,towers:[2,11,16,19,24,28,33,37,42,46,55,64,73,82,84,93,97,98,101,105,109,115,119]},
    {n:36,steps:163,time:191,towers:[1,11,14,15,16,19,22,28,31,33,37,39,43,46,52,55,62,64,73,78,79,82,84,86,93,97,98,101,104,105,109,112,115,119]}
  ],
  5: [
    {n:16,steps:126,time:126,towers:[4,13,17,21,23,28,32,37,43,46,55,64,102,113,122,131]},
    {n:27,steps:166,time:166,towers:[4,12,14,17,21,25,28,32,34,37,43,46,55,64,85,94,104,106,111,113,117,122,127,132,136,138,145]},
    {n:43,steps:170,time:170,towers:[5,12,13,15,17,21,25,28,32,34,37,43,46,55,64,85,94,104,106,111,114,117,121,123,126,128,132,136,138,145]}
  ],
  6: [
    {n:18,steps:259,time:259,towers:[15,16,25,45,57,64,69,74,82,86,95,103,107,119,120,127,151,163],stalls:[28,80,83,48,60,139,40,71,35,92,115,52]},
    {n:32,steps:321,time:321,towers:[15,25,27,42,45,52,56,59,62,65,71,74,80,82,83,86,88,95,100,104,107,113,116,120,125,133,145,150,151,157,158,163],stalls:[35,28,148,49,40,68,138,112,127,92,172,108]},
    {n:50,steps:359,time:359,towers:[6,14,15,20,27,28,35,40,43,47,49,51,58,60,62,64,67,69,74,77,80,82,83,90,92,95,98,100,106,113,115,121,122,123,126,127,129,136,140,142,146,151,155,156,159,160,169],stalls:[42,19,128,71,97,29,96,163,24,104,34,119]}
  ]
};
// 💡 PLANS END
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

window.GlowkeepEngine = {version: 'gk-r0', CELL, SAY, STATIONS, LEVELS, CHAPTERS, PLANS, map, idx, at, road, canBuild, preview, waveBuild, waveSell, moveStall, wallsOf, solve, plan, hint, roadStars, rng, hash};
})();
