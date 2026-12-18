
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
/* 🎨 each theme = a different ink of Keeper Tam's map (pitch §1b Origin). c3-mz1 = 🐾 jungle hedges only; 🚀 space + 🐠 ocean come in c3-mz2 (pick ③) */
const THEMES3D = {jungle: {name: 'Jungle hedges', icon: '🐾', ready: true}, space: {name: 'Space station', icon: '🚀', ready: false}, ocean: {name: 'Coral reef', icon: '🐠', ready: false}};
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
  const lv = {lvlIdx: i | 0, L, n, walls, start, goal, path, pathLen: path.length, stars, towers, flags, doors, keys, blocks: [...blocks], spikes, gates,
    theme: THEMES3D[o.theme] && THEMES3D[o.theme].ready ? o.theme : 'jungle', seed};
  lv.par = par(lv); return lv;
}
/* ================= 🌊 c3-mz3: Keeper Tam's Weather Wheel — 12 science waves (pitch §2) =================
   One wave = ⚠️ warning (siren · sky tint · the watch ring drains) → 🌊 the wave (5 s) → 🌤 it drains away (2.5 s) → Keeper Tam's 💡 Why card.
   Safe = on (or at the foot of) a 🗼 tower. Caught = back to your last tower (💀 Hardcore: the walk ends). Waves from 🔦 Intermediate.
   FAIR (tests): the warning is never shorter than the walk to the nearest tower you can reach × the level's factor (+ 3.5 s to react);
   no tower in reach (behind a door you can't open yet) → the wheel waits 8 s and asks again. */
const WAVES = [
  {id: 'air', icon: '🌬️', name: 'Air rush', sky: '#A9CBE3', tint: '#DDF0FF', gentle: 1, caught: 'up', warn: 'The air is rushing! Hold on to a tower!',
    why: 'Air always rushes from where it is squeezed (high pressure) to where there is less (low pressure). That rush of air is WIND.', th: 'อากาศไหลจากที่ความกดอากาศสูงไปที่ต่ำ นั่นคือลม'},
  {id: 'float', icon: '🪶', name: 'Low gravity', sky: '#C7B9EE', tint: '#EFE6FF', gentle: 1, caught: 'up', warn: 'Gravity is getting weak! Grab a tower!',
    why: 'Gravity is the pull that keeps your feet on the ground. On the Moon it is 6 times weaker: you could jump over a house!', th: 'แรงโน้มถ่วงบนดวงจันทร์น้อยกว่าโลก 6 เท่า'},
  {id: 'eclipse', icon: '🌑', name: 'Eclipse', sky: '#343B5C', tint: '#7A86C2', gentle: 1, caught: 'trip', dark: 0.28, warn: 'The Moon is covering the Sun! Find a tower lamp!',
    why: 'In an eclipse the Moon slides right in front of the Sun, and its shadow falls on the Earth. Day turns dark for a few minutes.', th: 'สุริยุปราคา คือดวงจันทร์บังดวงอาทิตย์'},
  {id: 'fog', icon: '🌫️', name: 'Echo fog', sky: '#D9DEE0', tint: '#F2F4F5', gentle: 1, caught: 'trip', warn: 'Thick fog is rolling in! Get to a tower!',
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
  {id: 'meteor', icon: '☄️', name: 'Meteor shower', sky: '#2E2A4F', tint: '#B9A8FF', caught: 'trip', dark: 0.55, warn: 'Shooting stars are falling! Take cover at a tower!',
    why: 'Meteors are space rocks. Most burn up in the air as shooting stars and never reach the ground.', th: 'ดาวตกคือหินจากอวกาศ ส่วนใหญ่เผาไหม้หมดในอากาศ'},
  {id: 'flip', icon: '🙃', name: 'Gravity flip', sky: '#D9B3EA', tint: '#FBE9FF', caught: 'up', warn: 'Up is turning into down! Hold on to a tower!',
    why: 'On Earth gravity always pulls towards the middle of the planet. In space there is no up or down at all: astronauts float.', th: 'แรงโน้มถ่วงดึงเข้าหาใจกลางโลก ในอวกาศไม่มีบนหรือล่าง'}];
const WAVE_BY = {}; WAVES.forEach((w, i) => { w.i = i; WAVE_BY[w.id] = w; });
/* by level: none on 🌱 / 🐣 (calm walks) · 🔦 the 4 gentle ones · ⚡ + 4 more · 🌋 all 12, sometimes two mixed · 💀 all, more mixes, caught = out */
const WAVE_LV = [null, null,
  {first: 24, gap: 50, pool: ['air', 'float', 'eclipse', 'fog'], mix: 0, factor: 2.0},
  {first: 22, gap: 44, pool: ['air', 'float', 'eclipse', 'fog', 'thunder', 'quake', 'freeze', 'magnet'], mix: 0, factor: 1.6},
  {first: 20, gap: 40, pool: WAVES.map(w => w.id), mix: 0.4, factor: 1.35},
  {first: 18, gap: 36, pool: WAVES.map(w => w.id), mix: 0.55, factor: 1.2}];
const WAVE_T = {active: 5, drain: 2.5, react: 3.5, retry: 8, min: 6};
const wavesOn = lv => !!WAVE_LV[lv.lvlIdx];
/* the wheel's order for one walk (seeded: same maze = same waves): every wave of the pool once before any repeats; Extreme / Hardcore sometimes spin two at once */
function wavePlan(lv, count){ const W = WAVE_LV[lv.lvlIdx]; if(!W) return [];
  const rnd = rng((lv.seed ^ 0x5eed) >>> 0), out = []; let bag = [];
  const draw = () => { if(!bag.length){ bag = W.pool.slice(); for(let k = bag.length - 1; k > 0; k--){ const j = Math.floor(rnd() * (k + 1)); [bag[k], bag[j]] = [bag[j], bag[k]]; } } return bag.pop(); };
  for(let k = 0; k < (count || 12); k++){ const a = draw(), ids = [a]; if(k > 0 && rnd() < W.mix){ let b = draw(); if(b === a) b = draw(); if(b && b !== a) ids.push(b); } out.push(ids); }
  return out; }
/* 🗼 steps from a cell to the nearest tower you can reach now (rocks + still-locked doors block the way) · -1 = none in reach */
function shelterDist(lv, cell, closedDoors){ const B = new Set(lv.blocks || []); (closedDoors || (lv.doors || []).map(d => d.c)).forEach(c => B.add(c)); B.delete(cell);
  const d = bfs(lv.n, lv.walls, cell, B).dist; let best = -1; lv.towers.forEach(t => { if(d[t] >= 0 && (best < 0 || d[t] < best)) best = d[t]; }); return best; }
/* ⚠️ warning seconds for a kid standing `steps` from a tower: enough to WALK there (1 s a cell, never a run) × the level's factor + time to react */
function warnFor(lv, steps){ const W = WAVE_LV[lv.lvlIdx] || WAVE_LV[2]; return Math.max(WAVE_T.min, Math.round((WAVE_T.react + Math.max(0, steps) * CELL_SEC * W.factor) * 10) / 10); }
/* ⏱️ the traps at time t (s): ⚔️ up · about to rise (the warning) · 🚧 shut · about to drop */
const spikeUp = (sp, t) => ((t + sp.ph) % SPIKE.cycle) < SPIKE.up;
const spikeSoon = (sp, t) => ((t + sp.ph) % SPIKE.cycle) > SPIKE.cycle - SPIKE.warn;
const gateShut = (g, t) => ((t + g.ph) % GATE.cycle) < GATE.shut;
const gateSoon = (g, t) => ((t + g.ph) % GATE.cycle) > GATE.cycle - GATE.warn;
const near = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0));
function par(lv){ return Math.round(lv.pathLen * CELL_SEC + 8 + lv.stars.length * 4 + (lv.doors || []).length * 10 + (lv.gates || []).length * 1.5); }   /* a key = a detour (2D: +10 a door) */
function rating(lv, secs){ const p = par(lv); return secs <= p ? 3 : secs <= p * 1.8 ? 2 : 1; }
/* 🏆 the 2D formula (level + stars + time under par, × 💀 3, × the size), on the 3D par */
/* 🏆 c3-mz3: + 120 a wave survived (secs = walking time: the time you sat out a wave on a tower is not counted) */
function score(lv, o){ const L = lv.L, p = par(lv); return Math.round((200 * (lv.lvlIdx + 1) + (o.stars | 0) * 150 + (o.waves | 0) * 120 + Math.max(0, p * 1.8 - (o.secs || 0)) * 5) * (L.hardcore ? 3 : 1) * (L.mult || 1)); }
/* 🧪 fairness (tests + a guard before a walk): goal, every tower, star and flag reachable round the rocks; towers + flags + doors on the route; key j reachable with
   only doors 0..j-1 open; nothing sits on a rock; no trap on the start, goal, a tower, a flag, a key or a door */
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
  if(lv.towers.length < 1) pr.push('no tower');
  return pr; }

window.Maze3DEngine = {version: 'c3-mz3', WAVES, WAVE_BY, WAVE_LV, WAVE_T, wavesOn, wavePlan, shelterDist, warnFor, LEVELS, SIZES, THEMES3D, DIRS, CELL_SEC, SPIKE, GATE, KEY_COLORS, spikeUp, spikeSoon, gateShut, gateSoon, rng, sizeMult, towersFor, levelFor, carve, bfs, pathTo, openCount, stepFrom, build, par, rating, score, check};
})();
