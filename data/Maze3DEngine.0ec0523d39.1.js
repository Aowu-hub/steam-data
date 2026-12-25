
(function(){
'use strict';
const LEVELS = [   /* 🧭 the 2D Maze table (keys · spikes · gates · blocks · 🚩 flags), word for word; waves + traps by level join in c3-mz3 / c3-mz4 */
  {name: 'Basic', emoji: '🌱', size: 7, braid: 0.08, stars: 0, keys: 0, spikes: 0, gates: 0, blocks: 0, checkpoints: 0, blurb: 'A calm first walk · one tower'},
  {name: 'Junior', emoji: '🐣', size: 11, braid: 0.12, stars: 3, keys: 0, spikes: 0, gates: 0, blocks: 0, checkpoints: 0, blurb: 'Twisty hedges · 3 stars to grab'},
  {name: 'Intermediate', emoji: '🔦', size: 15, braid: 0.15, stars: 3, keys: 2, spikes: 0, gates: 0, blocks: 0, checkpoints: 0, blurb: 'Keys and doors · 🌊 gentle weather waves'},
  {name: 'Hard', emoji: '⚡', size: 19, braid: 0.22, stars: 3, keys: 1, spikes: 12, gates: 5, blocks: 9, checkpoints: 2, blurb: 'Spikes, gates, rocks · 🌊 storms'},
  {name: 'Extreme', emoji: '🌋', size: 23, braid: 0.25, stars: 3, keys: 2, spikes: 16, gates: 7, blocks: 11, checkpoints: 3, blurb: 'More traps · 🌊 two waves at once'},
  {name: 'Hardcore', emoji: '💀', size: 25, braid: 0.25, stars: 3, keys: 2, spikes: 18, gates: 8, blocks: 12, checkpoints: 0, hardcore: true, blurb: 'One trap or wave ends it · no flags'}];
const SIZES = [{k: 'auto', icon: '🎚️', name: 'Level size'}, {k: 's', icon: '🟩', name: 'Small', n: 9}, {k: 'm', icon: '🟨', name: 'Medium', n: 13},
  {k: 'l', icon: '🟧', name: 'Large', n: 17}, {k: 'xl', icon: '🟥', name: 'Huge', n: 21}, {k: 'xxl', icon: '🟪', name: 'Giant', n: 25}];
/* 🎨 each theme = a different ink of Keeper Tam's map (pitch §1b Origin). c3-mz1 = 🐾 jungle hedges · c3-mz4 (pick ③) = 🚀 star-chart ink (the Moon Dock) + 🐠 sea-chart ink (the Low-Tide Reef) */
const THEMES3D = {jungle: {name: 'Jungle hedges', icon: '🐾', ready: true}, space: {name: 'Moon Dock', icon: '🚀', ready: true}, ocean: {name: 'Low-Tide Reef', icon: '🐠', ready: true}};
const DIRS = [{dx: 0, dy: -1, b: 1, o: 4}, {dx: 1, dy: 0, b: 2, o: 8}, {dx: 0, dy: 1, b: 4, o: 1}, {dx: -1, dy: 0, b: 8, o: 2}];
const CELL_SEC = 1.0;
/* ⏱️ timed traps, in seconds (2D: spikes up 45 % of 2.4 s, gates shut 40 % of 3.2 s — stretched for a 3 m cell you cross in ≈ 0.7 s at a run, same share up / shut) */
const SPIKE = {cycle: 3.2, up: 1.3, warn: 0.6}, GATE = {cycle: 4.0, shut: 1.6, warn: 0.6};
const KEY_COLORS = [{name: 'red', fill: '#E5484D', dark: '#8E2226'}, {name: 'blue', fill: '#3B82F6', dark: '#1C4A9A'}, {name: 'green', fill: '#22A55E', dark: '#11602F'}];   /* par: ≈ 1 s a 3 m cell at a kid's jog, turns included (2D = 0.33 s a square) */

function rng(seed){ let a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sizeMult = n => n <= 9 ? 1 : n <= 13 ? 1.25 : n <= 17 ? 1.5 : n <= 21 ? 1.75 : 2;
function towersFor(n){ return Math.max(1, Math.min(5, Math.round((n - 5) / 4))); }   /* 7 → 1 · 9 → 1 · 11 → 2 · 13 → 2 · 17 → 3 · 21 → 4 · 25 → 5 */
/* a level on the picked map size: the SAME traps per square as the 2D game (a small maze not crowded, a big one not empty) */
function levelFor(i, k){ const D = LEVELS[Math.max(0, Math.min(5, i | 0))], z = SIZES.find(s => s.k === k) || SIZES[0], n = z.n || D.size;
  const a = (n * n) / (D.size * D.size), r = n / D.size, sc = (v, f) => v ? Math.max(1, Math.round(v * f)) : 0, same = n === D.size;
  return Object.assign({}, D, {size: n, towers: towersFor(n), mult: sizeMult(n), sizeKey: z.k, std: same},
    same ? {} : {spikes: sc(D.spikes, a), gates: sc(D.gates, a), blocks: sc(D.blocks, a), checkpoints: sc(D.checkpoints, r)}); }

function openCount(walls, c){ let k = 0; for(const d of DIRS) if(!(walls[c] & d.b)) k++; return k; }
function stepFrom(n, c, dir){ const x = c % n + DIRS[dir].dx, y = ((c / n) | 0) + DIRS[dir].dy; return (x < 0 || y < 0 || x >= n || y >= n) ? -1 : y * n + x; }
function carve(n, braid, rnd){
  const N = n * n, walls = new Uint8Array(N).fill(15), seen = new Uint8Array(N), pk = a => a[Math.floor(rnd() * a.length)];
  const stack = [Math.floor(rnd() * N)]; seen[stack[0]] = 1;
  while(stack.length){ const c = stack[stack.length - 1], x = c % n, y = (c / n) | 0, opts = [];
    DIRS.forEach((d, i) => { const nx = x + d.dx, ny = y + d.dy; if(nx >= 0 && ny >= 0 && nx < n && ny < n && !seen[ny * n + nx]) opts.push(i); });
    if(!opts.length){ stack.pop(); continue; }
    const d = DIRS[pk(opts)], nc = (y + d.dy) * n + (x + d.dx); walls[c] &= ~d.b; walls[nc] &= ~d.o; seen[nc] = 1; stack.push(nc); }
  for(let c = 0; c < N; c++){ if(openCount(walls, c) !== 1 || rnd() >= braid) continue;
    const x = c % n, y = (c / n) | 0, closed = [0, 1, 2, 3].filter(i => { const d = DIRS[i], nx = x + d.dx, ny = y + d.dy; return (walls[c] & d.b) && nx >= 0 && ny >= 0 && nx < n && ny < n; });
    if(!closed.length) continue; const d = DIRS[pk(closed)], nc = (y + d.dy) * n + (x + d.dx); walls[c] &= ~d.b; walls[nc] &= ~d.o; }
  return walls;
}
function bfs(n, walls, from, blocked){
  const dist = new Int32Array(n * n).fill(-1), prev = new Int32Array(n * n).fill(-1), q = [from]; dist[from] = 0;
  for(let h = 0; h < q.length; h++){ const c = q[h];
    for(let i = 0; i < 4; i++){ if(walls[c] & DIRS[i].b) continue; const nc = stepFrom(n, c, i); if(nc < 0 || dist[nc] !== -1 || (blocked && blocked.has(nc))) continue; dist[nc] = dist[c] + 1; prev[nc] = c; q.push(nc); } }
  return {dist, prev};
}
function pathTo(prev, goal){ const p = []; for(let c = goal; c !== -1; c = prev[c]) p.unshift(c); return p; }

/* one walk = the 2D buildLevel, step for step, on a seeded random + Keeper Tam's 🗼 towers:
   maze → start (a corner) + goal (the farthest cell) → 🪨 fallen rocks (never cutting start → goal) → 🗼 towers ON the route → 🚩 flags along the route
   → 🚪 coloured doors on the route, each key reachable with only the earlier doors open → ⭐ stars in dead ends → ⚔️ spikes + 🚧 gates (they open again: never unfair) */
function build(i, o){
  o = o || {}; const L = levelFor(i, o.size), n = L.size, N = n * n, seed = (o.seed >>> 0) || 1, rnd = rng(seed), pk = a => a[Math.floor(rnd() * a.length)];
  const shuffle = a => { for(let k = a.length - 1; k > 0; k--){ const j = Math.floor(rnd() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
  const walls = carve(n, L.braid, rnd), start = pk([0, n - 1, n * (n - 1), N - 1]);
  let r = bfs(n, walls, start), goal = 0; for(let c = 0; c < N; c++) if(r.dist[c] > r.dist[goal]) goal = c;
  const special = new Set([start, goal]), blocks = new Set(), cells = shuffle(Array.from({length: N}, (_, c) => c).filter(c => !special.has(c)));
  /* 1. 🪨 fallen rocks: anywhere, as long as start → goal still goes */
  for(const c of cells){ if(blocks.size >= L.blocks) break; blocks.add(c); if(bfs(n, walls, start, blocks).dist[goal] === -1) blocks.delete(c); }
  r = bfs(n, walls, start, blocks);
  const path = pathTo(r.prev, goal), onPath = new Set(path);
  /* 2. 🗼 towers spread along the route (k of them at (j+1)/(k+1)), never on the start / goal or right next to another tower */
  /* 🌊 c3-mz3: on a wave level with keys the towers slide a little towards the start (f 0.6), so one always stands before the first 🚪 door (a wave never finds you with no tower in reach) */
  const tf = WAVE_LV[i | 0] && L.keys ? 0.6 : 1;
  const towers = []; for(let j = 0; j < L.towers; j++){ let at = Math.round(path.length * (j + tf) / (L.towers + tf)); at = Math.max(2, Math.min(path.length - 3, at));
    const c = path[at]; if(!special.has(c) && !towers.some(t => Math.abs(path.indexOf(t) - at) < 3)){ towers.push(c); special.add(c); } }
  /* 3. 🚩 checkpoint flags spaced along the route (one step on if a tower stands there) */
  const flags = []; for(let k = 1; k <= L.checkpoints; k++){ let at = Math.floor(path.length * k / (L.checkpoints + 1)); while(at < path.length - 1 && special.has(path[at])) at++;
    if(!special.has(path[at])){ flags.push(path[at]); special.add(path[at]); } }
  /* 4. 🚪 locked doors on the route, each with its OWN coloured key; key j is reachable with doors 0..j-1 open and door j and later still shut */
  const doorCells = []; for(let k = 1; k <= L.keys; k++){ let at = Math.floor(path.length * (0.3 + 0.55 * k / (L.keys + 1))); while(at < path.length - 2 && special.has(path[at])) at++;   /* one step on past a tower / flag */
    const c = path[at]; if(!special.has(c) && !blocks.has(c)){ doorCells.push(c); special.add(c); } }
  const doors = [], keys = [];
  doorCells.forEach((door, j) => { const later = new Set(blocks); doorCells.slice(j).forEach(d => later.add(d)); const reach = bfs(n, walls, start, later).dist;
    let pool = []; for(let c = 0; c < N; c++) if(reach[c] > 2 && !special.has(c) && !blocks.has(c)) pool.push(c);
    const offPath = pool.filter(c => !onPath.has(c)); if(offPath.length) pool = offPath;
    if(pool.length){ const c = pk(pool), k = doors.length; keys.push({c, k}); doors.push({c: door, k}); special.add(c); } else special.delete(door); });   /* nowhere fair for its key: no door */
  /* 5. ⭐ stars: dead ends off the route first, the farther from the route the better (a real detour), then any free cell */
  const free = c => !special.has(c) && !blocks.has(c) && r.dist[c] > 0, stars = [];
  const off = c => { let d = 0, x = c; while(x !== -1 && !onPath.has(x)){ d++; x = r.prev[x]; } return d; };
  const all = Array.from({length: N}, (_, c) => c), dead = all.filter(c => free(c) && !onPath.has(c) && openCount(walls, c) === 1).map(c => [c, off(c) + rnd() * 2]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  const rest = shuffle(all.filter(c => free(c) && !dead.includes(c)));
  for(const c of dead.concat(rest)){ if(stars.length >= L.stars) break; if(!stars.some(s => near(n, s, c) < 3)){ stars.push(c); special.add(c); } }
  /* 6. ⚔️ spikes + 🚧 gates (timed: they open up again, so they never make it unsolvable). Gates stand in STRAIGHT corridors (a gate across a corner has no side to stand on in 3D) */
  const nearStart = c => r.dist[c] >= 0 && r.dist[c] < 3, spikes = [], gates = [], used = new Set();
  for(const c of shuffle(all.slice())){ if(spikes.length >= L.spikes) break; if(free(c) && !nearStart(c)){ spikes.push({c, ph: rnd() * SPIKE.cycle}); used.add(c); } }
  const straight = c => { const w = walls[c]; return (w & 10) === 10 && !(w & 5) ? 'ns' : (w & 5) === 5 && !(w & 10) ? 'ew' : ''; };
  for(const c of shuffle(all.filter(c => free(c) && !used.has(c) && !nearStart(c) && straight(c)))){ if(gates.length >= L.gates) break; gates.push({c, ph: rnd() * GATE.cycle, ns: straight(c) === 'ns'}); used.add(c); }
  /* 7. 🌿 c3-mz3t: Keeper Tam's covered hedge tunnels (wave levels): straight runs of 2–4 cells under a leafy roof — a shelter from 🌬️ / 🪶 / 🙃 (a roof to push on).
     Drawn LAST from the same random, so every earlier thing stays where it was. Never on a kept / trap cell, never touching another tunnel. */
  const tunnels = [];
  if(WAVE_LV[i | 0]){ const want = n <= 15 ? 2 : n <= 21 ? 3 : 4, kept = new Set([...special, ...used]), taken = new Set();
    const runs = []; for(const dir of ['ns', 'ew']){ const step = dir === 'ns' ? n : 1;
      for(let c = 0; c < N; c++){ if(straight(c) !== dir || kept.has(c) || blocks.has(c)) continue; const prevC = c - step;
        if(prevC >= 0 && (dir === 'ew' ? c % n > 0 : true) && straight(prevC) === dir && !kept.has(prevC) && !blocks.has(prevC)) continue;   /* not the start of a run */
        const run = [c]; let x = c; while(run.length < 4){ const nx = x + step; if(nx >= N || (dir === 'ew' && nx % n === 0) || straight(nx) !== dir || kept.has(nx) || blocks.has(nx)) break; run.push(nx); x = nx; }
        if(run.length >= 2) runs.push({cells: run, ns: dir === 'ns'}); } }
    for(const t of shuffle(runs)){ if(tunnels.length >= want) break; if(t.cells.some(c => [c, c - 1, c + 1, c - n, c + n].some(x => taken.has(x)))) continue; tunnels.push(t); t.cells.forEach(c => taken.add(c)); } }
  /* 8. 🧩 c3-mz3b: Toymaker Tock's lesson boxes (dead ends off the route, under a 🔔 bell) + 🪵 brooks (a hedge line where a plank would save ≥ 6 steps).
     Drawn after the tunnels from the same random: every earlier thing stays where it was. A brook never touches a door / tower / start / goal / key / star / trap /
     tunnel / box cell and never joins two sides of a 🚪 door (a plank is a shortcut, never a way round a lock). */
  const BL = BOX_LV[i | 0], boxes = [], brooks = [], tunCells = new Set(tunnels.flatMap(t => t.cells)), boxKept = new Set([...special, ...used, ...tunCells]);
  if(BL){ const dist = r.dist, boxFree = c => !boxKept.has(c) && !blocks.has(c) && dist[c] > 2 && !onPath.has(c);
    const ends = all.filter(c => boxFree(c) && openCount(walls, c) === 1).map(c => [c, off(c) + rnd() * 2]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
    const pool2 = ends.concat(shuffle(all.filter(c => boxFree(c) && !ends.includes(c)))), all0 = shuffle(boxKindsFor(i | 0)), have = new Set(o.have || []), kinds = all0.filter(k => !have.has(k)).concat(all0.filter(k => have.has(k)));   /* 🕰️ c3-mz11: o.have = clock pieces you own, boxes you never opened come first */
    for(const c of pool2){ if(boxes.length >= BL.boxes) break; if([...stars, ...boxes.map(b => b.c)].some(s => near(n, s, c) < 3)) continue;
      boxes.push(boxPuzzle(kinds[boxes.length % kinds.length], c, i | 0, n, goal, rnd)); boxKept.add(c); }
    /* brooks: the hedge edges that cut the most off the start → goal walk */
    const dS = bfs(n, walls, start, blocks).dist, dG = bfs(n, walls, goal, blocks).dist, region = new Int32Array(N).fill(-1), noDoor = new Set([...blocks, ...doorCells]);
    let rg = 0; for(let c = 0; c < N; c++){ if(region[c] >= 0 || noDoor.has(c)) continue; const st = [c]; region[c] = rg;
      while(st.length){ const x = st.pop(); for(let d = 0; d < 4; d++){ if(walls[x] & DIRS[d].b) continue; const y = stepFrom(n, x, d); if(y < 0 || region[y] >= 0 || noDoor.has(y)) continue; region[y] = rg; st.push(y); } } rg++; }
    const nope = new Set([...boxKept, ...boxes.map(b => b.c)]), cand = [];
    for(let c = 0; c < N; c++) for(const d of [1, 2]){ const b = stepFrom(n, c, d); if(b < 0 || !(walls[c] & DIRS[d].b)) continue;
      if(nope.has(c) || nope.has(b) || blocks.has(c) || blocks.has(b) || dS[c] < 0 || dS[b] < 0 || region[c] < 0 || region[c] !== region[b]) continue;
      const via = Math.min(dS[c] + 1 + dG[b], dS[b] + 1 + dG[c]), save = (path.length - 1) - via; if(save >= BROOK_SAVE) cand.push({a: c, b, d, save: save + rnd() * 0.5}); }
    cand.sort((x, y) => y.save - x.save);
    for(const k of cand){ if(brooks.length >= BL.brooks) break; if(brooks.some(o => [o.a, o.b].some(x => near(n, x, k.a) < 3 || near(n, x, k.b) < 3))) continue;
      const side = dS[k.a] <= dS[k.b] ? k.a : k.b; brooks.push({a: k.a, b: k.b, ns: k.d === 2, save: Math.floor(k.save), plankAt: (i | 0) >= 3 ? side : -1}); }
    boxes.forEach((b, j) => { b.plank = j < brooks.length; }); }
  const lv = {lvlIdx: i | 0, L, n, walls, start, goal, path, pathLen: path.length, stars, towers, flags, doors, keys, blocks: [...blocks], spikes, gates, tunnels, boxes, brooks,
    theme: THEMES3D[o.theme] && THEMES3D[o.theme].ready ? o.theme : 'jungle', seed};
  moves(lv, r.dist, straight, new Set([...boxKept, ...boxes.map(b => b.c), ...brooks.flatMap(b => [b.a, b.b])]), used, shuffle);
  lv.par = par(lv); return lv;
}
/* 9. 🤸 c3-mz9 (Aowu 2026-12-25 14:26 "add jump over a log, add crawl under a tunnel, some wall climbing where you can only see a little up ahead, but cannot climb over"):
   lv.logs [{c, ns}] = a trunk across a straight path (jump it) · lv.crawls [{c, ns}] = a low hollow trunk along a straight path (crawl through) ·
   lv.peeks [{c, d, over, sees: [cells]}] = climbing holds on the wall on side d of cell c: from the top you see the few cells behind it, never the maze, and thorns keep you from climbing over.
   Drawn LAST from the same random, so every earlier thing stays where it was. None ever closes a path. Never on a kept / trap / tunnel / box / brook cell, on the start or the goal or right beside them,
   nor next to each other; a crawl never ends in front of a trap (you would stand up into it). Half of the logs and crawls (rounded up) lie on the route itself, so every walk has some. */
const MOVE_LV = [{logs: 1, crawls: 1, peeks: 1}, {logs: 2, crawls: 1, peeks: 2}, {logs: 3, crawls: 2, peeks: 2}, {logs: 3, crawls: 3, peeks: 3}, {logs: 4, crawls: 3, peeks: 3}, {logs: 5, crawls: 4, peeks: 4}];
const MOVE_SEC = {log: 1, crawl: 2};   /* what one costs more than walking the same cell (par, wave warnings) */
function moves(lv, dist, straight, kept, traps, shuffle){ const {n, walls, start, goal, path} = lv, N = n * n, f = Math.max(1, Math.min(2, n / LEVELS[lv.lvlIdx].size)), M = MOVE_LV[lv.lvlIdx], on = new Set(path), B = new Set(lv.blocks), taken = new Set();
  const nb = c => [0, 1, 2, 3].map(d => walls[c] & DIRS[d].b ? -1 : stepFrom(n, c, d)).filter(x => x >= 0), ok = c => dist[c] > 0 && !kept.has(c) && !B.has(c) && !taken.has(c) && !nb(c).some(x => x === start || x === goal || taken.has(x));
  const all = Array.from({length: N}, (_, c) => c); lv.logs = []; lv.crawls = []; lv.peeks = [];
  const put = (list, want, fit) => { const pool = shuffle(all.filter(c => straight(c))); for(const route of [true, false]) for(const c of pool){ if(list.length >= (route ? Math.ceil(want / 2) : want)) break; if((!route || on.has(c)) && ok(c) && fit(c)){ list.push({c, ns: straight(c) === 'ns'}); taken.add(c); } } };
  put(lv.crawls, Math.round(M.crawls * f), c => !nb(c).some(x => traps.has(x) || B.has(x)));
  put(lv.logs, Math.round(M.logs * f), c => !nb(c).some(x => B.has(x)));
  /* 🧗 where a peek helps: a wall with a piece of the coming route behind it, near your own route */
  const at = new Map(path.map((c, i) => [c, i])), cand = [];
  for(const c of shuffle(all.slice())){ if(!ok(c)) continue; for(let d = 0; d < 4; d++){ const over = stepFrom(n, c, d); if(over < 0 || !(walls[c] & DIRS[d].b) || B.has(over) || dist[over] < 0) continue;
    const sees = peekCells(n, c, d), ahead = sees.filter(x => at.has(x) && at.get(x) > (at.has(c) ? at.get(c) + 2 : 0)).length; cand.push({c, d, over, sees, w: ahead + (on.has(c) ? 2.5 : 0)}); } }
  cand.sort((a, b) => b.w - a.w);
  for(const p of cand){ if(lv.peeks.length >= Math.round(M.peeks * f)) break; if(taken.has(p.c) || !ok(p.c) || lv.peeks.some(q => near(n, q.c, p.c) < 4)) continue; lv.peeks.push({c: p.c, d: p.d, over: p.over, sees: p.sees}); taken.add(p.c); } }
/* the cells you see from the top: 3 wide, 2 deep behind the wall */
function peekCells(n, c, d){ const D = DIRS[d], x = c % n, y = (c / n) | 0, o = []; for(let k = 1; k <= 2; k++) for(let s = -1; s <= 1; s++){ const a = x + D.dx * k + (D.dx ? 0 : s), b = y + D.dy * k + (D.dy ? 0 : s); if(a >= 0 && b >= 0 && a < n && b < n) o.push(b * n + a); } return o; }
/* seconds the logs + crawls between a cell and the nearest shelter add (the wave warning must be fair for them too): the worst of those near the way = all within `steps` */
function moveCost(lv, cell, steps){ if(!(steps > 0) || !lv.logs) return 0; const d = bfs(lv.n, lv.walls, cell, new Set(lv.blocks || [])).dist, k = L => L.filter(m => d[m.c] >= 0 && d[m.c] <= steps).length; return Math.min(steps, k(lv.logs) * MOVE_SEC.log + k(lv.crawls) * MOVE_SEC.crawl); }

/* ================= 🌊 c3-mz3: Keeper Tam's Weather Wheel — 12 science waves (pitch §2) =================
   One wave = ⚠️ warning (siren · sky tint · the watch ring drains) → 🌊 the wave (5 s) → 🌤 it drains away (2.5 s) → Keeper Tam's 💡 Why card.
   Safe = on (or at the foot of) a 🗼 tower. Caught = back to your last tower (💀 Hardcore: the walk ends). Waves from 🔦 Intermediate.
   FAIR (tests): the warning is never shorter than the walk to the nearest tower you can reach × the level's factor (+ 3.5 s to react);
   no tower in reach (behind a door you can't open yet) → the wheel waits 8 s and asks again. */
const WAVES = [
  {id: 'air', tun: 'In the tunnel the hedges and the roof keep the rushing air off you: you just lean into the wind.', icon: '🌬️', name: 'Air rush', sky: '#A9CBE3', tint: '#DDF0FF', gentle: 1, caught: 'up', warn: 'The air is rushing! Hold on to a tower!',
    why: 'Air always rushes from where it is squeezed (high pressure) to where there is less (low pressure). That rush of air is WIND.', th: 'อากาศไหลจากที่ความกดอากาศสูงไปที่ต่ำ นั่นคือลม'},
  {id: 'float', tun: 'In the tunnel the roof stops you floating away. Bonk! Up and down, like an astronaut in a spaceship.', icon: '🪶', name: 'Low gravity', sky: '#C7B9EE', tint: '#EFE6FF', gentle: 1, caught: 'up', warn: 'Gravity is getting weak! Grab a tower!',
    why: 'Gravity is the pull that keeps your feet on the ground. On the Moon it is 6 times weaker: you could jump over a house!', th: 'แรงโน้มถ่วงบนดวงจันทร์น้อยกว่าโลก 6 เท่า'},
  {id: 'eclipse', lens: 'Night goggles collect the tiny bit of light that is left and make it about 1000 times brighter. That is why the world looks green and grainy.', icon: '🌑', name: 'Eclipse', sky: '#343B5C', tint: '#7A86C2', gentle: 1, caught: 'trip', dark: 0.28, warn: 'The Moon is covering the Sun! Find a tower lamp!',
    why: 'In an eclipse the Moon slides right in front of the Sun, and its shadow falls on the Earth. Day turns dark for a few minutes.', th: 'สุริยุปราคา คือดวงจันทร์บังดวงอาทิตย์'},
  {id: 'fog', lens: 'Everything warm glows with invisible INFRARED light. Thermal goggles turn it into colours, and infrared gets through fog better than the light our eyes see.', icon: '🌫️', name: 'Echo fog', sky: '#D9DEE0', tint: '#F2F4F5', gentle: 1, caught: 'trip', warn: 'Thick fog is rolling in! Get to a tower!',
    why: 'Fog is a cloud lying on the ground: tiny drops of water in the air. Sound bounces off the hedges and comes back: that is an echo.', th: 'หมอกคือเมฆที่อยู่ติดพื้น เสียงสะท้อนกลับมาเรียกว่าเสียงก้อง'},
  {id: 'thunder', icon: '⚡', name: 'Thunderstorm', sky: '#4E5770', tint: '#9AA6C8', caught: 'zap', dark: 0.5, warn: 'A thunderstorm! Run to a tower with a lightning rod!',
    why: 'Lightning jumps to the tallest point. The rod on top of a tower catches it and carries it safely down into the ground.', th: 'ฟ้าผ่าลงจุดที่สูงที่สุด สายล่อฟ้าพามันลงดินอย่างปลอดภัย'},
  {id: 'quake', icon: '🌍', name: 'Earthquake', sky: '#CDAE80', tint: '#F2DDB8', caught: 'trip', warn: 'The ground is rumbling! Get to a tower!',
    why: 'The ground is made of giant rock plates. When two plates slip, the ground shakes. Drop, cover and hold on!', th: 'แผ่นเปลือกโลกเลื่อนตัว พื้นจึงสั่น ให้หมอบ ป้องกันศีรษะ และจับไว้'},
  {id: 'freeze', icon: '❄️', name: 'Big freeze', sky: '#BFDDF0', tint: '#F4FBFF', caught: 'ice', warn: 'It is getting freezing cold! Climb a tower!',
    why: 'Water turns to ice at 0 °C. Ice is slippery because a thin wet layer sits on top of it.', th: 'น้ำกลายเป็นน้ำแข็งที่ 0 องศา'},
  {id: 'magnet', icon: '🧲', name: 'Magnet storm', sky: '#E2A9A9', tint: '#FFE1E1', caught: 'zap', warn: 'A giant magnet is waking up! Get to a tower!',
    why: 'Magnets pull iron. The whole Earth is a giant magnet too: that is why a compass needle always points north.', th: 'แม่เหล็กดูดเหล็ก โลกก็เป็นแม่เหล็กยักษ์ เข็มทิศจึงชี้ทิศเหนือ'},
  {id: 'tsunami', icon: '🌊', name: 'Tsunami', sky: '#5E9CBF', tint: '#CFEFFF', caught: 'wash', warn: 'The sea is pulling back! Run to high ground: a tower!',
    why: 'A quake under the sea pushes up a giant wave. If the sea pulls back fast, run to high ground!', th: 'แผ่นดินไหวใต้ทะเลทำให้เกิดคลื่นยักษ์ ถ้าน้ำทะเลลดลงเร็ว ให้หนีขึ้นที่สูง'},
  {id: 'lava', icon: '🌋', name: 'Lava flow', sky: '#B5553C', tint: '#FFD2A8', caught: 'hop', warn: 'Lava is coming! Get up high on a tower!',
    why: 'Lava is rock so hot it melts. It comes up from deep inside the Earth and always flows downhill.', th: 'ลาวาคือหินที่ร้อนจนละลาย มาจากใต้โลกลึก และไหลลงที่ต่ำเสมอ'},
  {id: 'meteor', from: 3, icon: '☄️', name: 'Meteor shower', sky: '#2E2A4F', tint: '#B9A8FF', caught: 'trip', dark: 0.55, warn: 'Shooting stars are falling! Take cover at a tower!',
    why: 'Meteors are space rocks. Most burn up in the air as shooting stars and never reach the ground.', th: 'ดาวตกคือหินจากอวกาศ ส่วนใหญ่เผาไหม้หมดในอากาศ'},
  {id: 'flip', tun: 'In the tunnel you fell UP onto the roof and walked on it, head down, until gravity came back.', icon: '🙃', name: 'Gravity flip', sky: '#D9B3EA', tint: '#FBE9FF', caught: 'up', warn: 'Up is turning into down! Hold on to a tower!',
    why: 'On Earth gravity always pulls towards the middle of the planet. In space there is no up or down at all: astronauts float.', th: 'แรงโน้มถ่วงดึงเข้าหาใจกลางโลก ในอวกาศไม่มีบนหรือล่าง'},
  /* 🚀🐠 c3-mz5 (Aowu 2026-12-19 00:29 Bangkok card "All ⭐ (swap 2 each)"): each new ink's own weather (pitch project classic3d/c3-mz5) */
  {id: 'flare', ink: 'space', from: 2, icon: '☀️', name: 'Solar flare', sky: '#FFE7A8', tint: '#FFF6D8', gentle: 1, caught: 'zap', warn: 'The Sun is flaring! Hide under a tower’s shield lid!',
    why: 'Sometimes the Sun burps out a giant blast of energy. Astronauts hide behind thick walls until it passes. On Earth our air protects us, and the blast paints the Northern Lights.', th: 'ดวงอาทิตย์ปล่อยพลังงานมหาศาลออกมา นักบินอวกาศต้องหลบหลังกำแพงหนา บนโลกอากาศช่วยปกป้องเรา และเกิดเป็นแสงเหนือ'},
  {id: 'king', ink: 'ocean', from: 2, icon: '🌕', name: 'King tide', sky: '#7FB3CF', tint: '#DDF2FB', gentle: 1, caught: 'wash', warn: 'A king tide is rising! Climb to high ground: a tower!',
    why: 'The Moon’s pull lifts the sea into tides. When the Moon and the Sun pull in a line (full Moon or new Moon), the tide rises extra high: a king tide.', th: 'แรงดึงดูดของดวงจันทร์ทำให้เกิดน้ำขึ้นน้ำลง เมื่อดวงจันทร์และดวงอาทิตย์อยู่ในแนวเดียวกัน น้ำจะขึ้นสูงมาก'},
  {id: 'rip', ink: 'ocean', from: 3, icon: '🌀', name: 'Rip current', sky: '#86CBDA', tint: '#E3F7FB', caught: 'wash', warn: 'A rip current! Step SIDEWAYS out of the foam, or climb a tower!',
    why: 'A rip current is a narrow river of water rushing back out to sea. Don’t fight it: swim SIDEWAYS, along the beach, out of the river, then come back in.', th: 'กระแสน้ำย้อนกลับคือสายน้ำแคบๆ ที่ไหลออกสู่ทะเล อย่าว่ายสวน ให้ว่ายขนานชายหาดออกไปด้านข้าง'},
  /* 🌙🪸 c3-mz8 (Aowu 2026-12-24 02:04 "go"): the rest of each ink's own weather. sky3: 1 = drawn by Maze3DSky */
  {id: 'dust', sky3: 1, ink: 'space', from: 2, icon: '✨', name: 'Dust rise', sky: '#3A3F58', tint: '#C9CED8', gentle: 1, caught: 'trip', dark: 0.72, warn: 'Moon dust is hopping up! Climb a tower, above the dust!',
    why: 'Sunlight gives Moon dust an electric charge, like a balloon you rub on your hair. Scientists think that makes tiny grains hop up. The dust is sharp and sticks to everything, so astronauts brush it off their suits.', th: 'แสงอาทิตย์ทำให้ฝุ่นดวงจันทร์มีประจุไฟฟ้า เหมือนลูกโป่งที่ถูกับผม เม็ดฝุ่นเล็กๆ จึงกระโดดขึ้นมา และเกาะติดชุดนักบินอวกาศ'},
  {id: 'night', sky3: 1, ink: 'space', from: 3, icon: '🥶', name: 'Long night', sky: '#0A0E22', tint: '#8EA2E0', caught: 'ice', dark: 0.24, warn: 'The Sun is going down! Get to a warm tower lamp!',
    why: 'One night on the Moon lasts about 14 Earth days! There is no air to keep the warmth in like a blanket, so it drops to about −170 °C. Moon robots need heaters to live through it.', th: 'หนึ่งคืนบนดวงจันทร์นานประมาณ 14 วันของโลก ไม่มีอากาศช่วยเก็บความร้อน จึงหนาวถึงประมาณ −170 องศา'},
  {id: 'jelly', sky3: 1, ink: 'ocean', from: 2, icon: '🪼', name: 'Jellyfish bloom', sky: '#2F7FA0', tint: '#BDEBF5', gentle: 1, caught: 'zap', dark: 0.8, warn: 'Jellyfish are drifting down! Climb up above them!',
    why: 'Jellyfish are weak swimmers, so the sea carries them along together: that is a bloom. Their long arms can sting. Look, but don’t touch! If one stings you, tell a grown-up.', th: 'แมงกะพรุนว่ายน้ำไม่เก่ง กระแสน้ำจึงพัดมารวมกันเป็นฝูง หนวดของมันมีพิษ ดูได้แต่อย่าจับ ถ้าโดนให้บอกผู้ใหญ่'},
  {id: 'spout', sky3: 1, ink: 'ocean', from: 3, icon: '🌪️', name: 'Waterspout', sky: '#5B7488', tint: '#C9DCE6', caught: 'up', dark: 0.7, warn: 'A waterspout! Step SIDEWAYS out of its path, or climb a tower!',
    why: 'A waterspout is a spinning column of air and tiny water drops between a cloud and the sea. Sailors never race it. They turn and go SIDEWAYS, out of its path.', th: 'พายุงวงช้างคือเสาอากาศหมุนที่มีละอองน้ำ เชื่อมระหว่างเมฆกับทะเล ชาวเรือไม่แล่นหนีตรงๆ แต่จะหลบออกด้านข้าง'}];
/* ☄️ on the 🚀 Moon Dock the meteors leave craters: the Why card + book page tell the Moon side */
const WAVE_INK = {
  meteor: {space: {why: 'The Moon has no air to burn meteors up, so even tiny space rocks crash into the ground. That is why the Moon is covered in craters!', th: 'ดวงจันทร์ไม่มีอากาศเผาดาวตก หินเล็กๆ จึงชนพื้นจนเป็นหลุมอุกกาบาตเต็มไปหมด'}},
  /* c3-mz8: weather both places share, told from where you stand */
  eclipse: {space: {name: 'Earth eclipse', sky: '#5A2620', warn: 'The Earth is covering the Sun! Find a tower lamp!', why: 'From the Moon you see the EARTH slide in front of the Sun. Light bends through Earth’s air and turns red, like every sunset at once. It paints the whole Moon copper red.', th: 'เมื่อมองจากดวงจันทร์ โลกจะบังดวงอาทิตย์ แสงที่ผ่านอากาศของโลกเป็นสีแดง ดวงจันทร์จึงกลายเป็นสีแดงอิฐ'}},
  quake: {space: {name: 'Moonquake', sky: '#4A4E60', why: 'The Moon shakes too! Astronauts left machines there that felt moonquakes. The Moon is dry and stiff, so some go on shaking for more than 10 minutes.', th: 'ดวงจันทร์ก็สั่นได้ เครื่องวัดที่นักบินอวกาศวางไว้จับแผ่นดินไหวบนดวงจันทร์ได้ บางครั้งสั่นนานกว่า 10 นาที'}},
  magnet: {space: {why: 'Magnets pull iron. The Earth is one giant magnet, but the Moon is not any more: a compass would not know where north is up here!', th: 'แม่เหล็กดูดเหล็ก โลกเป็นแม่เหล็กยักษ์ แต่ดวงจันทร์ไม่ใช่แล้ว เข็มทิศจึงหาทิศเหนือบนดวงจันทร์ไม่ได้'},
    ocean: {why: 'Magnets pull iron, and the whole Earth is a giant magnet. Baby sea turtles can feel it, and it helps them find their way across the ocean.', th: 'แม่เหล็กดูดเหล็ก และโลกคือแม่เหล็กยักษ์ ลูกเต่าทะเลรับรู้ได้ จึงหาทางข้ามมหาสมุทรถูก'}},
  fog: {ocean: {name: 'Sea fog', why: 'When warm, wet air drifts over cool sea water, it turns into tiny drops: sea fog. Ships sound a deep horn in fog, so others can hear where they are.', th: 'อากาศอุ่นชื้นลอยผ่านน้ำทะเลที่เย็น จะกลายเป็นหยดน้ำเล็กๆ คือหมอกทะเล เรือจึงเปิดหวูดให้ลำอื่นได้ยิน'}}};
const waveFor = (id, theme) => { const w = WAVE_BY[id], x = WAVE_INK[id] && WAVE_INK[id][theme]; return x ? Object.assign({}, w, x) : w; };
/* 🔁 each ink swaps 2 waves that can't happen there for its own (no air on the Moon: no wind, no thunder · no ice or lava on a warm reef) */
/* c3-mz8: + no fog, frost, sea wave or lava on the dry, airless Moon · the reef's wind is the waterspout */
const INK_SWAP = {space: {out: ['air', 'thunder', 'fog', 'freeze', 'tsunami', 'lava'], add: ['flare', 'meteor', 'dust', 'night']}, ocean: {out: ['freeze', 'lava', 'air'], add: ['king', 'rip', 'jelly', 'spout']}};
/* 🌀🌪️ waves that run down ONE lane: stepping sideways out of it is as safe as a tower */
const LANE_WAVES = ['rip', 'spout'], laneOut = ids => !!(ids && ids.length === 1 && LANE_WAVES.includes(ids[0]));
function inkPool(lvlIdx, theme){ const W = WAVE_LV[lvlIdx]; if(!W) return []; const sw = INK_SWAP[theme];
  if(!sw) return W.pool.slice();
  const out = W.pool.filter(id => !sw.out.includes(id));
  sw.add.forEach(id => { const w = WAVE_BY[id]; if(!out.includes(id) && lvlIdx >= (w.from != null ? w.from : 4)) out.push(id); });
  return out; }
/* 🌀 the rip runs down the row or column you stand in (the way your corridor goes); every cell outside it is safe → step sideways */
function ripLane(lv, cell){ const n = lv.n, x = cell % n, y = (cell / n) | 0, ns = !(lv.walls[cell] & 1) || !(lv.walls[cell] & 4), cells = [];
  for(let k = 0; k < n; k++) cells.push(ns ? k * n + x : y * n + k);
  return {ns, i: ns ? x : y, cells}; }
const WAVE_BY = {}; WAVES.forEach((w, i) => { w.i = i; WAVE_BY[w.id] = w; });
/* by level: none on 🌱 / 🐣 (calm walks) · 🔦 the 4 gentle ones · ⚡ + 4 more · 🌋 all 12, sometimes two mixed · 💀 all, more mixes, caught = out */
const WAVE_LV = [null, null,
  {first: 24, gap: 50, pool: ['air', 'float', 'eclipse', 'fog'], mix: 0, factor: 2.0},
  {first: 22, gap: 44, pool: ['air', 'float', 'eclipse', 'fog', 'thunder', 'quake', 'freeze', 'magnet'], mix: 0, factor: 1.6},
  {first: 20, gap: 40, pool: WAVES.filter(w => !w.ink).map(w => w.id), mix: 0.4, factor: 1.35},
  {first: 18, gap: 36, pool: WAVES.filter(w => !w.ink).map(w => w.id), mix: 0.55, factor: 1.2}];
const WAVE_T = {active: 5, drain: 2.5, react: 3.5, retry: 8, min: 6};
/* 🌿 c3-mz3t (Aowu 2026-12-18 14:45 "gravity flip / low gravity better in closed tunnel?"): the waves a leafy roof shelters you from */
const TUNNEL_WAVES = ['air', 'float', 'flip'];
const tunnelSafe = ids => !!(ids && ids.length && ids.every(id => TUNNEL_WAVES.includes(id)));
const wavesOn = lv => !!WAVE_LV[lv.lvlIdx];
/* the wheel's order for one walk (seeded: same maze = same waves): every wave of the pool once before any repeats; Extreme / Hardcore sometimes spin two at once */
function wavePlan(lv, count){ const W = WAVE_LV[lv.lvlIdx]; if(!W) return []; const pool = inkPool(lv.lvlIdx, lv.theme);
  const rnd = rng((lv.seed ^ 0x5eed) >>> 0), out = []; let bag = [];
  const draw = () => { if(!bag.length){ bag = pool.slice(); for(let k = bag.length - 1; k > 0; k--){ const j = Math.floor(rnd() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } } return bag.pop(); };
  for(let k = 0; k < (count || 12); k++){ const a = draw(), ids = [a]; if(k > 0 && rnd() < W.mix){ let b = draw(); if(b === a) b = draw(); if(b && b !== a) ids.push(b); } out.push(ids); }
  return out; }
/* 🗼 steps from a cell to the nearest tower you can reach now (rocks + still-locked doors block the way) · -1 = none in reach */
function shelterDist(lv, cell, closedDoors, ids, lane){ const B = new Set(lv.blocks || []); (closedDoors || (lv.doors || []).map(d => d.c)).forEach(c => B.add(c)); B.delete(cell);
  const d = bfs(lv.n, lv.walls, cell, B).dist; let best = -1; let goals = tunnelSafe(ids) ? lv.towers.concat(...(lv.tunnels || []).map(t => t.cells)) : lv.towers;
  if(laneOut(ids)){ const L = new Set((lane || ripLane(lv, cell)).cells); goals = goals.slice(); for(let c = 0; c < lv.n * lv.n; c++) if(!L.has(c)) goals.push(c); }   /* 🌀 step out of the rip */
  goals.forEach(t => { if(d[t] >= 0 && (best < 0 || d[t] < best)) best = d[t]; }); return best; }
/* ⚠️ warning seconds for a kid standing `steps` from a tower: enough to WALK there (1 s a cell, never a run) × the level's factor + time to react */
function warnFor(lv, steps){ const W = WAVE_LV[lv.lvlIdx] || WAVE_LV[2]; return Math.max(WAVE_T.min, Math.round((WAVE_T.react + Math.max(0, steps) * CELL_SEC * W.factor) * 10) / 10); }
/* ⏱️ the traps at time t (s): ⚔️ up · about to rise (the warning) · 🚧 shut · about to drop */
const spikeUp = (sp, t) => ((t + sp.ph) % SPIKE.cycle) < SPIKE.up;
const spikeSoon = (sp, t) => ((t + sp.ph) % SPIKE.cycle) > SPIKE.cycle - SPIKE.warn;
const gateShut = (g, t) => ((t + g.ph) % GATE.cycle) < GATE.shut;
const gateSoon = (g, t) => ((t + g.ph) % GATE.cycle) > GATE.cycle - GATE.warn;
const near = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0));
function par(lv){ return Math.round(lv.pathLen * CELL_SEC + 8 + lv.stars.length * 4 + (lv.doors || []).length * 10 + (lv.gates || []).length * 1.5
  + (lv.logs || []).filter(m => lv.path.includes(m.c)).length * MOVE_SEC.log + (lv.crawls || []).filter(m => lv.path.includes(m.c)).length * MOVE_SEC.crawl); }   /* a key = a detour (2D: +10 a door) */
function rating(lv, secs){ const p = par(lv); return secs <= p ? 3 : secs <= p * 1.8 ? 2 : 1; }
/* 🏆 the 2D formula (level + stars + time under par, × 💀 3, × the size), on the 3D par */
/* 🏆 c3-mz3: + 120 a wave survived (secs = walking time: the time you sat out a wave on a tower is not counted) */
function score(lv, o){ const L = lv.L, p = par(lv); return Math.round((200 * (lv.lvlIdx + 1) + (o.stars | 0) * 150 + (o.waves | 0) * 120 + (o.boxes | 0) * BOX_PTS.box + (o.clever | 0) * BOX_PTS.clever + (o.shortcuts | 0) * BOX_PTS.shortcut + Math.max(0, p * 1.8 - (o.secs || 0)) * 5) * (L.hardcore ? 3 : 1) * (L.mult || 1)); }
/* 🧪 fairness (tests + a guard before a walk): goal, every tower, star and flag reachable round the rocks; towers + flags + doors on the route; key j reachable with
   only doors 0..j-1 open; nothing sits on a rock; no trap on the start, goal, a tower, a flag, a key or a door */
/* ================= 🧩 c3-mz3b: Toymaker Tock's lesson boxes + 🪵 brook shortcuts (pitch c3-mz3p) =================
   By level (pitch §1): 🌱 1 easy box · 🐣 1 box + 1 brook · 🔦 2 + 1 · ⚡ 2 + 2 · 🌋 3 + 2 · 💀 3 + 3. Boxes are a bonus: never needed to finish a walk.
   Each box = one lock (BOX_KINDS; c3-mz3b look test = 🧭 compass + ⚖️ scale, the rest after Aowu's OK). Points: +150 a box · +50 no hint · +100 a shortcut built AND crossed. */
const BOX_LV = [{boxes: 1, brooks: 0}, {boxes: 1, brooks: 1}, {boxes: 2, brooks: 1}, {boxes: 2, brooks: 2}, {boxes: 3, brooks: 2}, {boxes: 3, brooks: 3}];
const BOX_KINDS = {
  compass: {icon: '🧭', name: 'Compass box', ask: 'Turn the needle to point at the 🚩 goal', why: 'A compass needle is a tiny magnet: the Earth pulls it to point NORTH. Explorers turn their map so north is up, then they know which way to go.'},
  scale: {icon: '⚖️', name: 'Scale box', ask: 'Put stones on the pan until the scale balances', why: 'Gravity pulls heavier things down harder. When both pans hold the same weight, the pulls are equal and the beam stays level.'},
  /* c3-mz3c: kinds 3–6 (list project classic3d/c3-mz3b "Maze 3D — 20 lesson boxes list.md") */
  gears: {icon: '⚙️', name: 'Gear box', ask: 'Fill every gap with gears so the lid gear turns ⟳ like the crank', tint: '#B8862E',
    why: 'When two gears touch, the second one turns the OTHER way. So gear 1 turns ⟲, gear 2 turns ⟳, gear 3 turns ⟲… Count the gears and you know which way the last one spins!'},
  rod: {icon: '⚡', name: 'Lightning rod box', ask: 'Turn the wire tiles so the rod on top reaches the ground', tint: '#5A7FB0',
    why: 'Lightning wants the easiest way down to the ground. A metal rod on a roof gives it a safe wire path, so the house stays safe. Metal carries electricity; wood and air do not.'},
  mirrors: {icon: '🌈', name: 'Mirror box', ask: 'Tap the mirrors so the sunbeam lands on the 💎 crystal', tint: '#7FC7E0',
    why: 'Light travels in straight lines until it hits something. A mirror bounces it: the beam leaves at the same angle it came in. Periscopes and lighthouses use this!'},
  order: {icon: '🔢', name: 'Weather order box', ask: 'Watch the chalkboard, then press the weather signs in the same order', tint: '#2F4A36',
    why: 'Your brain keeps a short list for a few seconds (working memory). Saying the list in your head or making a little story (sun, then rain, then rainbow!) helps it stay longer.'},
  /* c3-mz3d: kinds 7–13 */
  thermo: {icon: '🌡️', name: 'Thermometer box', ask: 'Line up the cups from the HOTTEST to the COLDEST', tint: '#C8352B',
    why: 'Heat makes the liquid in a thermometer grow, so the red line climbs. Boiling water is 100 °C, ice melts at 0 °C. Your body is about 37 °C!'},
  moon: {icon: '🌙', name: 'Moon box', ask: 'Put the Moon’s shapes in order: from NEW Moon to FULL Moon', tint: '#3B4A7A',
    why: 'The Moon does not make light: the Sun lights half of it. As the Moon goes round the Earth we see more of its lit half each night, from a dark new Moon to a round full Moon in about 2 weeks.'},
  chimes: {icon: '🎐', name: 'Wind chime box', ask: 'Tap the tubes from the HIGHEST note to the LOWEST', tint: '#8FA0A8',
    why: 'A short tube shakes fast and makes a HIGH note. A long tube shakes slowly and makes a LOW note. Guitars and xylophones work the same way!'},
  magnet: {icon: '🧲', name: 'Magnet box', ask: 'Tap every thing the magnet will pull, then press Try', tint: '#C8352B',
    why: 'Magnets pull iron and steel: nails, paper clips, tin cans. Wood, plastic, cloth, glass and food do not stick at all.'},
  life: {icon: '🌱', name: 'Life cycle box', ask: 'Put the life cycle in order, from the start', tint: '#4F8A3A',
    why: 'Every living thing grows in steps: a seed sprouts and flowers, an egg hatches and grows up. Then it makes new seeds or eggs, and the circle starts again.'},
  shapes: {icon: '🔷', name: 'Shape box', ask: 'Turn each wooden piece so it fits the hole next to it', tint: '#A86B3A',
    why: 'A shape stays the same shape when you turn it: only the way it faces changes. Builders and puzzle makers turn shapes in their heads to see where they fit.'},
  jugs: {icon: '💧', name: 'Jug box', ask: 'Fill, pour and empty the two jugs until one holds exactly the asked water', tint: '#3E8FC4',
    why: 'You can measure with jugs that have no marks: pour from one into the other until it is full, and what stays behind is the difference. Cooks and scientists measure like this!'},
  /* c3-mz3e: kinds 14–20 */
  sundial: {icon: '☀️', name: 'Sundial box', ask: 'Move the Sun so the shadow points at the asked hour', tint: '#E9A93A',
    why: 'A shadow always falls on the side AWAY from the Sun. The Sun climbs in the east, is highest at noon (shortest shadow!) and sets in the west, so the shadow turns round like a clock hand.'},
  rings: {icon: '🔤', name: 'Word ring box', ask: 'Turn the letter rings to spell the weather word', tint: '#7A5A9A',
    why: 'Words are built from sounds, and letters write the sounds down. Many weather words are short: sun, rain, wind. In Thai, rain is ฝน (fǒn) and sun is แดด (dàet).'},
  tracks: {icon: '🐾', name: 'Tracks box', ask: 'Tap under each footprint to pick the animal that made it', tint: '#6B4E2E',
    why: 'Animals leave clues in mud and snow. Birds have thin toes, ducks have webbed feet, cats hide their claws but dogs don’t, and horses walk on one big hoof. Trackers read these clues!'},
  paint: {icon: '🎨', name: 'Paint box', ask: 'Pick the two paints that mix into the asked colour', tint: '#C8352B',
    why: 'Red, yellow and blue are the paint primary colours. Mix two of them and you get a new one: red + yellow = orange, yellow + blue = green, red + blue = purple. White makes a colour lighter.'},
  pattern: {icon: '🔁', name: 'Pattern box', ask: 'Finish the pattern: which signs come next?', tint: '#4F8A3A',
    why: 'A pattern is a part that repeats. Find the part (sun, sun, cloud…) and you can guess what comes next. Seasons, days and music all repeat in patterns.'},
  grid: {icon: '🗺️', name: 'Grid map box', ask: 'Tap the square from Tam’s map note', tint: '#3E8FC4',
    why: 'A grid gives every square a name: a letter for the column (across) and a number for the row (down). B3 means column B, row 3. Pilots and sailors find places the same way with latitude and longitude.'},
  tally: {icon: '🔢', name: 'Tally box', ask: 'Count the tally marks and set the dials to the number', tint: '#5A3A1E',
    why: 'Tally marks are counted in fives: four lines and a fifth one across. Count the bundles in fives (5, 10, 15…) and then the loose lines. People counted like this for thousands of years!'}};
const BOX_READY = ['compass', 'scale', 'gears', 'rod', 'mirrors', 'order', 'thermo', 'moon', 'chimes', 'magnet', 'life', 'shapes', 'jugs', 'sundial', 'rings', 'tracks', 'paint', 'pattern', 'grid', 'tally'];
/* which kinds a level may draw (list "By level"): 🌱🐣 easy kinds · 🔦 + the middle ones · ⚡ and up every ready kind */
const BOX_EASY = ['compass', 'scale', 'order', 'moon', 'life', 'tracks', 'paint', 'pattern'], BOX_MID = ['gears', 'rod', 'thermo', 'chimes', 'magnet', 'shapes', 'sundial', 'grid', 'tally'];
function boxKindsFor(lvl){ return BOX_READY.filter(k => lvl >= 3 || BOX_EASY.includes(k) || (lvl >= 2 && BOX_MID.includes(k))); }
const WEATHER6 = ['☀️', '🌧️', '⛈️', '❄️', '🌈', '🌬️'];
/* ⚡ rod tiles: 's' straight (rot 0 = N–S) · 'c' corner (rot 0 = N–E), each quarter turn clockwise. Sides 0 N · 1 E · 2 S · 3 W */
function tileSides(t, r){ return (t === 's' ? [0, 2] : [0, 1]).map(x => (x + r) % 4); }
const SDX = [0, 1, 0, -1], SDY = [-1, 0, 1, 0];
/* the rod's wire from the top of column b.sc: does it reach the bottom row and go out the bottom (into the ground)? → the cells it lit */
function rodTrace(b, rot){ const W = b.w, H = b.h, lit = []; let x = b.sc, y = 0, from = 0;
  for(let k = 0; k <= W * H; k++){ if(x < 0 || y < 0 || x >= W || y >= H) return {ok: false, lit}; const i = y * W + x, sd = tileSides(b.tiles[i], rot[i]); if(!sd.includes(from)) return {ok: false, lit};
    lit.push(i); const out = sd[0] === from ? sd[1] : sd[0]; if(out === 2 && y === H - 1) return {ok: true, lit}; x += SDX[out]; y += SDY[out]; from = (out + 2) % 4; }
  return {ok: false, lit}; }
/* 🌈 mirrors: '/' (0) or '\\' (1) on a cell. The sun shines east into row b.sy from the left edge → the cells the beam crosses + did it end on the crystal */
function beamTrace(b, flip){ const W = b.w, H = b.h, at = {}; b.mirrors.forEach((m, k) => { at[m] = k; }); const path = []; let x = 0, y = b.sy, d = 1;
  for(let k = 0; k < W * H * 4; k++){ if(x < 0 || y < 0 || x >= W || y >= H) return {ok: false, path, d}; const i = y * W + x; path.push(i); if(i === b.gem) return {ok: true, path, d};
    if(at[i] != null){ const m = flip[at[i]] ? 1 : 0; d = m === 0 ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d]; }
    x += SDX[d]; y += SDY[d]; }
  return {ok: false, path, d}; }
/* ⚙️ gears: gaps between the crank and the lid gear; each gap takes ONE big gear or TWO small ones. Crank turns ⟳; the lid turns ⟳ when the gears in between are odd */
/* c3-mz3d data: 🌡️ cups (°C) · 🌙 phases · 🌱 cycles · 🧲 things (iron or not) · 🔷 four-square pieces */
const THERMO = [{e: '🌋', n: 'lava', t: 1000}, {e: '🫖', n: 'boiling kettle', t: 100}, {e: '☕', n: 'hot tea', t: 70}, {e: '🛁', n: 'warm bath', t: 40}, {e: '🧑', n: 'your body', t: 37}, {e: '🏖️', n: 'sea water', t: 26},
  {e: '🌧️', n: 'rain', t: 12}, {e: '🥛', n: 'fridge milk', t: 4}, {e: '🧊', n: 'ice', t: 0}, {e: '🍦', n: 'ice cream', t: -12}, {e: '🐧', n: 'South Pole', t: -40}];
const MOON5 = ['🌑', '🌒', '🌓', '🌔', '🌕'];
const LIFE = [{n: 'plant', s: ['🫘', '🌱', '🌿', '🌻'], w: ['seed', 'sprout', 'plant', 'flower']}, {n: 'chicken', s: ['🥚', '🐣', '🐥', '🐔'], w: ['egg', 'hatch', 'chick', 'hen']},
  {n: 'butterfly', s: ['🥚', '🐛', '🫛', '🦋'], w: ['egg', 'caterpillar', 'chrysalis', 'butterfly']}, {n: 'apple tree', s: ['🌱', '🌳', '🌸', '🍎'], w: ['seedling', 'tree', 'blossom', 'apple']}];
const MAGNET = [{e: '🔩', n: 'bolt', fe: 1}, {e: '📎', n: 'paper clip', fe: 1}, {e: '🧷', n: 'safety pin', fe: 1}, {e: '🥫', n: 'tin can', fe: 1}, {e: '🪝', n: 'hook', fe: 1},
  {e: '🪵', n: 'wood', fe: 0}, {e: '🧸', n: 'teddy', fe: 0}, {e: '🍎', n: 'apple', fe: 0}, {e: '🧽', n: 'sponge', fe: 0}, {e: '🥤', n: 'plastic cup', fe: 0}, {e: '🧦', n: 'sock', fe: 0}, {e: '🎈', n: 'balloon', fe: 0}, {e: '🖍️', n: 'crayon', fe: 0}];
const PIECES = {L: [[0, 0], [0, 1], [0, 2], [1, 2]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], U: [[0, 0], [2, 0], [0, 1], [1, 1], [2, 1]]};
function pieceCells(p, r){ let c = PIECES[p].map(a => a.slice()); for(let k = 0; k < (r & 3); k++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map(a => a[0])), my = Math.min(...c.map(a => a[1]));
  return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); }
const sameCells = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* 💧 jugs: moves 'fa' 'fb' (fill) · 'ea' 'eb' (empty) · 'ab' 'ba' (pour) → [a, b] after them */
function jugsRun(cap, moves){ let a = 0, b = 0; for(const m of moves || []){ if(m === 'fa') a = cap[0]; else if(m === 'fb') b = cap[1]; else if(m === 'ea') a = 0; else if(m === 'eb') b = 0;
  else if(m === 'ab'){ const k = Math.min(a, cap[1] - b); a -= k; b += k; } else if(m === 'ba'){ const k = Math.min(b, cap[0] - a); b -= k; a += k; } } return [a, b]; }
/* the fewest moves to have `goal` in a jug (tests + the 💡 hint) */
function jugsSolve(cap, goal){ const seen = new Map([['0,0', []]]), q = [[0, 0]];
  while(q.length){ const [a, b] = q.shift(), path = seen.get(a + ',' + b); if(a === goal || b === goal) return path;
    for(const m of ['fa', 'fb', 'ea', 'eb', 'ab', 'ba']){ const n = jugsRun(cap, path.concat(m)), k = n.join(); if(!seen.has(k)){ seen.set(k, path.concat(m)); q.push(n); } } } return null; }
/* c3-mz3e data */
const WORDS = [{w: 'SUN', th: 'แดด', e: '☀️'}, {w: 'RAIN', th: 'ฝน', e: '🌧️'}, {w: 'WIND', th: 'ลม', e: '🌬️'}, {w: 'SNOW', th: 'หิมะ', e: '❄️'}, {w: 'FOG', th: 'หมอก', e: '🌫️'}, {w: 'HAIL', th: 'ลูกเห็บ', e: '🧊'},
  {w: 'CLOUD', th: 'เมฆ', e: '☁️'}, {w: 'STORM', th: 'พายุ', e: '⛈️'}, {w: 'FROST', th: 'น้ำค้างแข็ง', e: '🥶'}, {w: 'RAINBOW', th: 'รุ้ง', e: '🌈'}];
const TRACKS = [{a: '🐦', n: 'bird'}, {a: '🦆', n: 'duck'}, {a: '🐈', n: 'cat'}, {a: '🐕', n: 'dog'}, {a: '🐎', n: 'horse'}, {a: '🦌', n: 'deer'}, {a: '🐇', n: 'rabbit'}];
const PAINTS = [{n: 'red', c: '#D8342B'}, {n: 'yellow', c: '#F4CC2A'}, {n: 'blue', c: '#2F6FD0'}, {n: 'white', c: '#FFFFFF'}, {n: 'black', c: '#222222'}];
const MIXES = [{n: 'orange', c: '#F08A24', p: [0, 1]}, {n: 'green', c: '#3EA046', p: [1, 2]}, {n: 'purple', c: '#7E3FA8', p: [0, 2]}, {n: 'pink', c: '#F4A0B4', p: [0, 3]}, {n: 'grey', c: '#8C8C8C', p: [3, 4]}, {n: 'sky blue', c: '#8EC3F2', p: [2, 3]}];
const SIGNS = ['☀️', '☁️', '🌧️', '❄️', '⭐', '🌙'];
function gearsCount(a){ return (a || []).reduce((s, v) => s + (v === 1 ? 1 : v === 2 ? 2 : 0), 0); }
const BOX_PTS = {box: 150, clever: 50, shortcut: 100}, BROOK_SAVE = 6;
const COMPASS8 = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/* the way from cell c to cell g on Tam's map (north = up), in eighths of a turn: 0 N · 2 E · 4 S · 6 W */
function dirTo(n, c, g){ const dx = g % n - c % n, dy = ((g / n) | 0) - ((c / n) | 0); return ((Math.round(Math.atan2(dx, -dy) / (Math.PI / 4)) % 8) + 8) % 8; }
const near8 = (a, b) => { const d = Math.abs(a - b) % 8; return Math.min(d, 8 - d) <= 1; };
/* stones on the scale: 🌱🐣 1·2·3 (one or two stones) · 🔦⚡ 1·2·3·5 · 🌋💀 1·2·3·5·7 (three stones) */
function boxPuzzle(kind, c, lvl, n, goal, rnd){
  if(kind === 'compass'){ const dx = goal % n - c % n, dy = ((goal / n) | 0) - ((c / n) | 0); return {c, kind, ans: dirTo(n, c, goal), deg: Math.round(((Math.atan2(dx, -dy) * 180 / Math.PI) + 360) % 360)}; }
  if(kind === 'gears'){ /* 🔦 2 gaps · ⚡ 3 · 🌋💀 4; the tray holds just enough of each size for at least one way (and never every way) */
    const gaps = lvl < 3 ? 2 : lvl < 4 ? 3 : 4; let sol; do { sol = Array.from({length: gaps}, () => rnd() < 0.5 ? 1 : 2); } while(gearsCount(sol) % 2 === 0);
    const big = sol.filter(v => v === 1).length + (lvl < 4 ? 1 : 0), small = 2 * sol.filter(v => v === 2).length + (lvl < 3 ? 2 : 0); return {c, kind, gaps, big, small, sol}; }
  if(kind === 'rod'){ /* 🔦 3×3 · ⚡ 3×4 · 🌋💀 4×4: a wire path down (sideways runs, never up), other cells random, every tile turned */
    const w = lvl < 4 ? 3 : 4, h = lvl < 3 ? 3 : 4, tiles = Array(w * h).fill(''), sol = Array(w * h).fill(0), sc = Math.floor(rnd() * w); let x = sc, from = 0;
    for(let y = 0; y < h; y++){ const tx = Math.floor(rnd() * w), path = []; let cx = x; path.push(cx); while(cx !== tx){ cx += tx > cx ? 1 : -1; path.push(cx); }
      path.forEach((px, k) => { const out = k < path.length - 1 ? (path[k + 1] > px ? 1 : 3) : 2, i = y * w + px, t = (from + 2) % 4 === out ? 's' : 'c'; tiles[i] = t;
        sol[i] = [0, 1, 2, 3].find(r => { const sd = tileSides(t, r); return sd.includes(from) && sd.includes(out); }); from = (out + 2) % 4; });
      x = tx; from = 0; }
    for(let i = 0; i < w * h; i++) if(!tiles[i]){ tiles[i] = rnd() < 0.5 ? 's' : 'c'; sol[i] = Math.floor(rnd() * 4); }
    const b = {c, kind, w, h, sc, tiles, sol}; let rot; do { rot = sol.map(r => (r + Math.floor(rnd() * 4)) % 4); } while(rodTrace(b, rot).ok); b.rot = rot; return b; }
  if(kind === 'mirrors'){ /* ⚡ 4×4 · 2 mirrors · 🌋💀 5×5 · 3 mirrors + a spare: the beam path is made first, then every mirror is set at random (never already right) */
    const w = lvl < 4 ? 4 : 5, h = w, need = lvl < 4 ? 2 : 3;
    for(let tries = 0; tries < 400; tries++){ const sy = Math.floor(rnd() * h), seen = new Set(), mirrors = [], sol = []; let x = 0, y = sy, d = 1, ok = true;
      for(let m = 0; m <= need && ok; m++){ const run = 1 + Math.floor(rnd() * (w - 1)); for(let k = 0; k < run; k++){ if(k){ x += SDX[d]; y += SDY[d]; } if(x < 0 || y < 0 || x >= w || y >= h || seen.has(y * w + x)){ ok = false; break; } seen.add(y * w + x); }
        if(!ok) break; if(m === need) break; const turn = rnd() < 0.5 ? 1 : 3, nd = (d + turn) % 4; sol.push([1, 0, 3, 2][d] === nd ? 0 : 1); mirrors.push(y * w + x); d = nd; x += SDX[d]; y += SDY[d];
        if(x < 0 || y < 0 || x >= w || y >= h || seen.has(y * w + x)){ ok = false; break; } }
      if(!ok || mirrors.length !== need) continue; const gem = y * w + x; if(mirrors.includes(gem)) continue;
      if(lvl >= 4){ const free = []; for(let i = 0; i < w * h; i++) if(!seen.has(i) && i !== gem) free.push(i); if(free.length){ mirrors.push(free[Math.floor(rnd() * free.length)]); sol.push(rnd() < 0.5 ? 0 : 1); } }
      const b = {c, kind, w, h, sy, gem, mirrors, sol}; if(!beamTrace(b, sol).ok) continue; let flip, n2 = 0; do { flip = sol.map(() => rnd() < 0.5 ? 1 : 0); n2++; } while(beamTrace(b, flip).ok && n2 < 50);
      if(beamTrace(b, flip).ok) continue; b.flip = flip; return b; }
    return {c, kind: 'order', seq: [0, 4, 1]}; }
  const mix = (arr) => { const a = arr.slice(); do { for(let k = a.length - 1; k > 0; k--){ const j = Math.floor(rnd() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } } while(a.length > 1 && a.every((v, k) => v === arr[k])); return a; };
  const cnt = lvl < 2 ? 3 : lvl < 4 ? 4 : 5;
  if(kind === 'thermo'){ /* cups far apart in heat on easy levels, closer later */ const ids = []; const pool = THERMO.map((x, k) => k); while(ids.length < cnt){ const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
      if(ids.every(j => Math.abs(THERMO[j].t - THERMO[k].t) >= (lvl < 4 ? 8 : 3))) ids.push(k); if(!pool.length) break; }
    const seq = ids.slice().sort((a, b) => THERMO[b].t - THERMO[a].t); return {c, kind, seq, mix: mix(seq)}; }
  if(kind === 'moon'){ const ids = cnt >= 5 ? [0, 1, 2, 3, 4] : cnt === 4 ? (d => [0, 1, 2, 3, 4].filter(k => k !== d))(1 + Math.floor(rnd() * 3)) : [0, 2, 4]; return {c, kind, seq: ids, mix: mix(ids)}; }
  if(kind === 'life'){ const cy = Math.floor(rnd() * LIFE.length), seq = cnt >= 4 ? [0, 1, 2, 3] : (d => [0, 1, 2, 3].filter(k => k !== d))(1 + Math.floor(rnd() * 2)); return {c, kind, cy, seq, mix: mix(seq)}; }
  if(kind === 'chimes'){ /* tube lengths 1..9 (short = high); the closer the lengths, the harder */ const gap = lvl < 4 ? 2 : 1; let L = []; while(L.length < cnt){ L = []; for(let t2 = 0; t2 < 40 && L.length < cnt; t2++){ const v = 2 + Math.floor(rnd() * 9); if(L.every(x => Math.abs(x - v) >= gap)) L.push(v); } }
    const seq = L.map((v, k) => k).sort((a, b) => L[a] - L[b]); return {c, kind, len: L, seq, mix: L.map((v, k) => k)}; }
  if(kind === 'magnet'){ const fe = MAGNET.map((x, k) => k).filter(k => MAGNET[k].fe), no = MAGNET.map((x, k) => k).filter(k => !MAGNET[k].fe), nFe = lvl < 3 ? 2 : 3, nNo = lvl < 3 ? 4 : 5;
    const pickN = (a, n) => { const b = a.slice(), o = []; while(o.length < n) o.push(b.splice(Math.floor(rnd() * b.length), 1)[0]); return o; };
    const iron = pickN(fe, nFe), items = mix(iron.concat(pickN(no, nNo))); return {c, kind, items, sol: iron.slice().sort((a, b) => a - b)}; }
  if(kind === 'shapes'){ const names = Object.keys(PIECES), n2 = lvl < 3 ? 2 : 3, ps = []; while(ps.length < n2){ const p = names[Math.floor(rnd() * names.length)]; if(!ps.includes(p)) ps.push(p); }
    const sol = ps.map(() => Math.floor(rnd() * 4)), rot = ps.map((p, k) => { let r; do { r = Math.floor(rnd() * 4); } while(sameCells(pieceCells(p, r), pieceCells(p, sol[k]))); return r; }); return {c, kind, ps, sol, rot}; }
  if(kind === 'jugs'){ const pairs = lvl < 4 ? [[3, 5, 4], [3, 5, 1], [2, 5, 1], [3, 4, 2]] : [[3, 5, 4], [4, 7, 2], [3, 7, 5], [5, 8, 2], [4, 9, 6]], q = pairs[Math.floor(rnd() * pairs.length)];
    const cap = [q[0], q[1]]; return {c, kind, cap, goal: q[2], sol: jugsSolve(cap, q[2])}; }
  if(kind === 'sundial'){ const hours = lvl < 3 ? [8, 10, 12, 14, 16] : [6, 8, 10, 12, 14, 16, 18], hour = hours[Math.floor(rnd() * hours.length)], sol = (hour - 6) / 2; let pos0; do { pos0 = Math.floor(rnd() * 7); } while(pos0 === sol);
    return {c, kind, hour, sol, pos0}; }
  if(kind === 'rings'){ const pool = WORDS.filter(x => lvl < 4 ? x.w.length <= 4 : x.w.length >= 4 && x.w.length <= 5), wd = pool[Math.floor(rnd() * pool.length)], AZ = 'ABCDEFGHIJKLMNOPRSTUW';
    const rings = wd.w.split('').map(ch => { const o = [ch]; while(o.length < 4){ const x = AZ[Math.floor(rnd() * AZ.length)]; if(!o.includes(x)) o.push(x); } return mix(o); });
    const sol = rings.map((r, k) => r.indexOf(wd.w[k])); let rot; do { rot = rings.map(() => Math.floor(rnd() * 4)); } while(rot.every((v, k) => v === sol[k])); return {c, kind, word: WORDS.indexOf(wd), rings, sol, rot}; }
  if(kind === 'tracks'){ const n2 = lvl < 2 ? 3 : 4, ids = []; while(ids.length < n2){ const k = Math.floor(rnd() * TRACKS.length); if(!ids.includes(k)) ids.push(k); } return {c, kind, ids, opts: mix(ids), sol: ids.slice()}; }
  if(kind === 'paint'){ const pots = lvl < 2 ? [0, 1, 2] : lvl < 4 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4], can = MIXES.filter(m => m.p.every(p => pots.includes(p))), mx = can[Math.floor(rnd() * can.length)];
    return {c, kind, mixI: MIXES.indexOf(mx), pots, sol: mx.p.slice()}; }
  if(kind === 'pattern'){ const units = lvl < 2 ? ['AB', 'AAB'] : lvl < 4 ? ['AB', 'AAB', 'ABB', 'ABC'] : ['ABC', 'AABB', 'ABCB', 'AABC'], u = units[Math.floor(rnd() * units.length)], sg = mix(SIGNS).slice(0, 4);
    const len = Math.max(6, u.length * 2 + 2), blanks = lvl < 2 ? 1 : 2, full = Array.from({length: len + blanks}, (x, k) => sg['ABCD'.indexOf(u[k % u.length])]);
    return {c, kind, shown: full.slice(0, len), sol: full.slice(len), opts: sg}; }
  if(kind === 'grid'){ const g = lvl < 3 ? 4 : 5, cell = Math.floor(rnd() * g * g); if(lvl < 4) return {c, kind, g, sol: cell, note: 'ABCDE'[cell % g] + (((cell / g) | 0) + 1)};
    let from, dx, dy; do { from = Math.floor(rnd() * g * g); dx = (cell % g) - (from % g); dy = ((cell / g) | 0) - ((from / g) | 0); } while((dx === 0 && dy === 0) || Math.abs(dx) + Math.abs(dy) > 4);
    return {c, kind, g, sol: cell, note: 'ABCDE'[from % g] + (((from / g) | 0) + 1), dx, dy}; }
  if(kind === 'tally'){ const a = lvl < 3 ? 6 + Math.floor(rnd() * 14) : 11 + Math.floor(rnd() * 29), b2 = lvl >= 4 ? 4 + Math.floor(rnd() * 16) : 0; return {c, kind, a, b: b2, sol: a + b2}; }
  if(kind === 'order'){ const len = lvl < 2 ? 3 : lvl < 4 ? 4 : 5, seq = []; while(seq.length < len){ const v = Math.floor(rnd() * 6); if(v !== seq[seq.length - 1]) seq.push(v); } return {c, kind, seq}; }
  const stones = lvl < 2 ? [1, 2, 3] : lvl < 4 ? [1, 2, 3, 5] : [1, 2, 3, 5, 7], need = lvl < 2 ? 1 + (rnd() < 0.6 ? 1 : 0) : lvl < 4 ? 2 : 3;
  const pick = stones.slice(); for(let k = pick.length - 1; k > 0; k--){ const j = Math.floor(rnd() * (k + 1)); [pick[k], pick[j]] = [pick[j], pick[k]]; }
  const w = pick.slice(0, need).reduce((a, b) => a + b, 0); return {c, kind, w, stones};
}
/* can these stones balance w? (tests + the page's 💡 hint) → one answer or null */
function scaleSolve(stones, w){ for(let m = 1; m < (1 << stones.length); m++){ let s = 0; for(let k = 0; k < stones.length; k++) if(m & (1 << k)) s += stones[k]; if(s === w) return stones.filter((x, k) => m & (1 << k)); } return null; }
/* compass: the needle's eighth is right when it is the nearest eighth, or within 30° of the true way (a goal right between two eighths takes either) */
function boxOpens(b, a){ return b.kind === 'compass' ? a === b.ans || (a >= 0 && Math.abs(((a * 45 - (b.deg == null ? b.ans * 45 : b.deg)) % 360 + 540) % 360 - 180) <= 30) : b.kind === 'scale' ? (a || []).reduce((x, y) => x + y, 0) === b.w
  : b.kind === 'gears' ? !!a && a.length === b.gaps && a.every(v => v === 1 || v === 2) && a.filter(v => v === 1).length <= b.big && 2 * a.filter(v => v === 2).length <= b.small && gearsCount(a) % 2 === 1
  : b.kind === 'rod' ? !!a && rodTrace(b, a).ok
  : b.kind === 'mirrors' ? !!a && beamTrace(b, a).ok
  : ['order', 'thermo', 'moon', 'life', 'chimes'].includes(b.kind) ? !!a && a.length === b.seq.length && a.every((v, k) => v === b.seq[k])
  : b.kind === 'magnet' ? !!a && a.slice().sort((x, y) => x - y).join() === b.sol.join()
  : b.kind === 'shapes' ? !!a && a.length === b.ps.length && b.ps.every((p, k) => sameCells(pieceCells(p, a[k]), pieceCells(p, b.sol[k])))
  : b.kind === 'jugs' ? !!a && jugsRun(b.cap, a).includes(b.goal)
  : b.kind === 'sundial' || b.kind === 'grid' || b.kind === 'tally' ? a === b.sol
  : b.kind === 'rings' || b.kind === 'tracks' || b.kind === 'pattern' ? !!a && a.length === b.sol.length && a.every((v, k) => v === b.sol[k])
  : b.kind === 'paint' ? !!a && a.length === 2 && a.slice().sort().join() === b.sol.slice().sort().join() : false; }
/* the lock's starting answer (the page sets it when a card opens) */
function boxStart(b){ return b.kind === 'compass' ? 0 : b.kind === 'gears' ? Array(b.gaps).fill(0) : b.kind === 'rod' ? b.rot.slice() : b.kind === 'mirrors' ? b.flip.slice() : b.kind === 'shapes' ? b.rot.slice() : b.kind === 'sundial' ? b.pos0 : b.kind === 'rings' ? b.rot.slice() : b.kind === 'tracks' ? b.ids.map(() => -1)
  : b.kind === 'grid' ? -1 : b.kind === 'tally' ? 0 : []; }
/* a brook edge as a key ('a-b', a < b) — the view leaves the hedge out there and lays water instead */
const brookKey = (a, b) => Math.min(a, b) + '-' + Math.max(a, b);
/* with planks over some brooks: the walk start → goal in steps (the shortcut's 'saved N s' on the stamp) */
function walkWith(lv, laid){ const w = lv.walls.slice(), n = lv.n; (laid || []).forEach(j => { const b = lv.brooks[j]; if(!b) return; for(let d = 0; d < 4; d++) if(stepFrom(n, b.a, d) === b.b){ w[b.a] &= ~DIRS[d].b; w[b.b] &= ~DIRS[d].o; } });
  return bfs(n, w, lv.start, new Set(lv.blocks || [])).dist[lv.goal]; }

function check(lv){ const pr = [], n = lv.n, B = new Set(lv.blocks || []), r = bfs(n, lv.walls, lv.start, B), on = c => lv.path.includes(c);
  if(r.dist[lv.goal] < 0) pr.push('goal not reachable');
  lv.towers.forEach(t => { if(r.dist[t] < 0) pr.push('tower ' + t + ' not reachable'); if(!on(t)) pr.push('tower ' + t + ' off the route'); });
  lv.stars.forEach(s => { if(r.dist[s] < 0) pr.push('star ' + s + ' not reachable'); });
  (lv.flags || []).forEach(f => { if(!on(f)) pr.push('flag ' + f + ' off the route'); });
  (lv.doors || []).forEach((d, j) => { if(!on(d.c)) pr.push('door ' + j + ' off the route'); const key = lv.keys.find(k => k.k === d.k); if(!key){ pr.push('door ' + j + ' has no key'); return; }
    const later = new Set(B); lv.doors.slice(j).forEach(x => later.add(x.c)); if(bfs(n, lv.walls, lv.start, later).dist[key.c] < 0) pr.push('key ' + j + ' behind its own door'); });
  const keep = new Set([lv.start, lv.goal, ...lv.towers, ...(lv.flags || []), ...(lv.keys || []).map(k => k.c), ...(lv.doors || []).map(d => d.c), ...lv.stars]);
  [...lv.towers, ...lv.stars, ...(lv.flags || []), lv.goal, lv.start].forEach(c => { if(B.has(c)) pr.push('cell ' + c + ' under a rock'); });
  (lv.spikes || []).concat(lv.gates || []).forEach(x => { if(keep.has(x.c) || B.has(x.c)) pr.push('trap on a kept cell ' + x.c); });
  (lv.boxes || []).forEach(b => { if(r.dist[b.c] < 0) pr.push('box ' + b.c + ' not reachable'); if(keep.has(b.c) || B.has(b.c)) pr.push('box on a kept cell ' + b.c); });
  (lv.brooks || []).forEach(b => { if(keep.has(b.a) || keep.has(b.b)) pr.push('brook on a kept cell'); });
  const tr = new Set((lv.spikes || []).concat(lv.gates || []).map(x => x.c)), mv = (lv.logs || []).concat(lv.crawls || [], lv.peeks || []), mc = new Set();   /* 🤸 c3-mz9 */
  mv.forEach(m => { if(keep.has(m.c) || B.has(m.c) || tr.has(m.c) || mc.has(m.c)) pr.push('move on a kept cell ' + m.c); mc.add(m.c); if(r.dist[m.c] < 0) pr.push('move ' + m.c + ' not reachable'); });
  (lv.logs || []).concat(lv.crawls || []).forEach(m => { const w = lv.walls[m.c] & 15; if(w !== (m.ns ? 10 : 5)) pr.push('log or crawl not in a straight path ' + m.c); });
  (lv.peeks || []).forEach(p => { if(!(lv.walls[p.c] & DIRS[p.d].b) || stepFrom(n, p.c, p.d) !== p.over) pr.push('peek without a wall ' + p.c); });
  if(lv.towers.length < 1) pr.push('no tower');
  return pr; }

window.Maze3DEngine = {version: 'c3-mz9', MOVE_LV, MOVE_SEC, peekCells, moveCost, LANE_WAVES, laneOut, WAVE_INK, waveFor, INK_SWAP, inkPool, ripLane, BOX_LV, BOX_KINDS, BOX_READY, boxKindsFor, boxStart, WEATHER6, THERMO, MOON5, LIFE, MAGNET, PIECES, WORDS, TRACKS, PAINTS, MIXES, SIGNS, pieceCells, jugsRun, jugsSolve, tileSides, rodTrace, beamTrace, gearsCount, BOX_PTS, BROOK_SAVE, COMPASS8, dirTo, near8, boxPuzzle, scaleSolve, boxOpens, brookKey, walkWith, TUNNEL_WAVES, tunnelSafe, WAVES, WAVE_BY, WAVE_LV, WAVE_T, wavesOn, wavePlan, shelterDist, warnFor, LEVELS, SIZES, THEMES3D, DIRS, CELL_SEC, SPIKE, GATE, KEY_COLORS, spikeUp, spikeSoon, gateShut, gateSoon, rng, sizeMult, towersFor, levelFor, carve, bfs, pathTo, openCount, stepFrom, build, par, rating, score, check};
})();
