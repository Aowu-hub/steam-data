
(function(root){
'use strict';
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const FACES = [   // cube faces: n = outward normal, u / v = the face's own right / up (box space; +z = the front the camera sees first)
  {k: 'front', n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], glyph: '●'}, {k: 'right', n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0], glyph: '▲'},
  {k: 'back', n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], glyph: '■'}, {k: 'left', n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0], glyph: '◆'},
  {k: 'top', n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1], glyph: '⬟'}, {k: 'bottom', n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], glyph: '✚'}];
const GEMS = ['#E5484D', '#3E8EF7', '#3FBF6F', '#FFC845', '#A66BFF', '#FF8A3D'];   // dial gems: red · blue · green · yellow · purple · orange
const GEM_NAMES = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
const GEM_ICONS = ['🟥', '🟦', '🟩', '🟨', '🟪', '🟧'];
// recipes by the number of moves (every one ends in a pose the parts can really reach) · 3rd item = the first level (tier 0 🌱 … 5 💀) it may show up on
// R1a (pb-r1a): ✊ plate (hold → a pin pops) · ✌️ twin buttons (both at once → a knob rises) · 🧰 secret drawer (knock → pull → a button inside) · 🎚️ lever row (flip the levers under the lit lamps, any order)
const KINDS = {
  1: [['button', ['press']], ['switch', ['flip']], ['slider', ['slide']], ['dial', ['turn*']], ['knob', ['turn']], ['plate', ['hold']], ['twin', ['twin'], 1], ['levers', ['lever*'], 2]],
  2: [['safe', ['turn*', 'press']], ['bolt', ['pull', 'slide']], ['knob', ['pull', 'turn']], ['plate', ['hold', 'pull']], ['twin', ['twin', 'pull'], 1], ['drawer', ['knock', 'pull'], 1], ['levers', ['lever*', 'lever*'], 2]],
  3: [['knob', ['pull', 'turn', 'push']], ['safe', ['turn*', 'turn*', 'press']], ['bolt', ['pull', 'slide', 'push']], ['drawer', ['knock', 'pull', 'press'], 1], ['twin', ['twin', 'pull', 'turn'], 1], ['plate', ['hold', 'pull', 'turn']], ['levers', ['lever*', 'lever*', 'lever*'], 2]],
  4: [['safe', ['press', 'turn*', 'turn*', 'press']], ['bolt', ['pull', 'turn', 'slide', 'push']], ['twin', ['twin', 'pull', 'turn', 'push'], 1], ['plate', ['hold', 'pull', 'turn', 'push']]],
  5: [['safe', ['press', 'turn*', 'turn*', 'turn*', 'press']], ['bolt', ['pull', 'turn', 'slide', 'push', 'turn']]]};
// R1b (pb-r1b): 🌀 tilt maze (turn the whole box → the marble rolls into the hole → a knob rises) · ⚙️ gear train (crank → the big gear's arrow to each gem in turn) ·
//   🎵 chime keys (tap the tune you heard) · 🔦 light lock (turn the mirrors until the beam hits the crystal eye; 🌋 + press the lit eye)
[[1, 'tilt', ['tilt'], 2], [2, 'tilt', ['tilt', 'pull'], 2], [3, 'tilt', ['tilt', 'pull', 'turn'], 2], [4, 'tilt', ['tilt', 'pull', 'turn', 'push'], 2],
 [1, 'gears', ['crank*'], 2], [2, 'gears', ['crank*', 'crank*'], 2], [3, 'gears', ['crank*', 'crank*', 'crank*'], 2], [4, 'gears', ['crank*', 'crank*', 'crank*', 'crank*'], 2],
 [2, 'chime', ['chime*', 'chime*'], 3], [3, 'chime', ['chime*', 'chime*', 'chime*'], 3], [4, 'chime', ['chime*', 'chime*', 'chime*', 'chime*'], 3], [5, 'chime', ['chime*', 'chime*', 'chime*', 'chime*', 'chime*'], 3],
 [2, 'light', ['mirror*', 'mirror*'], 3], [3, 'light', ['mirror*', 'mirror*', 'mirror*'], 3], [4, 'light', ['mirror*', 'mirror*', 'mirror*', 'press'], 3],
// pb-r1d-a 🔬 Secret Sight (Aowu 17:41: "also make use of ultraviolet light, laser infrared, thermo"): 🟣 UV torch → invisible-ink numbers · 🔴 IR laser → 🥽 goggles show the beams, press the safe button ·
//   🌡️ thermo → the heat camera shows which keys a thief pressed — the coolest was pressed FIRST
 [2, 'uv', ['shine', 'ink*'], 1], [3, 'uv', ['shine', 'ink*', 'ink*'], 1], [4, 'uv', ['shine', 'ink*', 'ink*', 'ink*'], 1], [5, 'uv', ['shine', 'ink*', 'ink*', 'ink*', 'ink*'], 1],
 [2, 'laser', ['goggles', 'gap*'], 2], [3, 'laser', ['goggles', 'gap*', 'gap*'], 2], [4, 'laser', ['goggles', 'gap*', 'gap*', 'gap*'], 2], [5, 'laser', ['goggles', 'gap*', 'gap*', 'gap*', 'gap*'], 2],
 [3, 'thermo', ['heat', 'warm*', 'warm*'], 3], [4, 'thermo', ['heat', 'warm*', 'warm*', 'warm*'], 3], [5, 'thermo', ['heat', 'warm*', 'warm*', 'warm*', 'warm*'], 3],
// pb-r1e ✋ 2-finger locks (Aowu 18:30 "expand hand gesture for mobile and tablet, like 2 finger pinch out"; built in BoxsteryParts): 🤏 clamp = PINCH OUT (spread the jaws) · 🤏 spring catch = PINCH IN (squeeze) ·
//   🔄 jar lid = 2-finger TWIST · ✌️ heavy panel = 2-finger DRAG (one finger is too weak) — each frees a pin knob (pull · turn · push after) · 💻 Shift / Alt + drag · Q / E · ⚙️ one-finger fallback
 [1, 'clamp', ['spread'], 1], [2, 'clamp', ['spread', 'pull'], 1], [3, 'clamp', ['spread', 'pull', 'turn'], 1], [4, 'clamp', ['spread', 'pull', 'turn', 'push'], 1],
 [1, 'spring', ['squeeze'], 1], [2, 'spring', ['squeeze', 'pull'], 1], [3, 'spring', ['squeeze', 'pull', 'turn'], 1],
 [1, 'jar', ['twist'], 2], [2, 'jar', ['twist', 'pull'], 2], [3, 'jar', ['twist', 'pull', 'turn'], 2], [4, 'jar', ['twist', 'pull', 'turn', 'push'], 2],
 [1, 'panel', ['heave'], 2], [2, 'panel', ['heave', 'pull'], 2], [3, 'panel', ['heave', 'pull', 'turn'], 2], [4, 'panel', ['heave', 'pull', 'turn', 'push'], 2]].forEach(([n, m, st, t]) => KINDS[n].push([m, st, t]));
const G2 = {clamp: 'spread', spring: 'squeeze', jar: 'twist', panel: 'heave'};   // ✋ pb-r1e: the 2-finger move each lock starts with
// 🦓 pb-zoo1 Puzzle Zoo batch 1 (pitch §9e, Aowu "go" 2026-12-05; built in BoxsteryZoo): each Zoo lock = ONE puzzle move, solved ON the lock (trying is free — no wrong moves) + a freed pin (pull · turn · push) ·
//   🧩 tiles (slide a 3×3 picture) · 🔄 rings (turn 2–3 rings till the drawing lines up · ✌️ twist too) · 💡 lamps (lights-out: ALL on → a firefly) · 🕰️ clock (set the card's time → cuckoo!) ·
//   ⚖️ scale (weights on the pan till it is level · 🧠 weigh-it) · 🧲 magnet (find the hidden pin under the wood, drag it to the hole)
const ZOO = {tiles: 2, rings: 1, lamps: 3, clock: 2, scale: 2, magnet: 1};   // the first tier each one shows up on
Object.keys(ZOO).forEach(m => { const top = m === 'tiles' || m === 'lamps' ? 5 : 4;
  for(let n = 1; n <= top; n++) KINDS[n].push([m, [m, 'pull', 'turn', 'push', 'turn'].slice(0, n), ZOO[m]]); });
// 🧠 pb-r1e think locks (Aowu 18:30 "a mini puzzle on some of the order, so it needs time to think"): a little puzzle on the lock's card decides WHICH gem / lever / key / tile / stud —
//   🔢 sum (dial · safe: the answer = the number on the dial) · 🧩 next (lever row: what comes next in the pattern → the levers with those signs; the lamps stay dark) ·
//   🕵️ logic (🔴 laser: TWO buttons have no beam — a clue card says which) · 👀 odd (🧰 drawer: 4 tiles, one is mirrored → knock THAT one) · 🗺️ map (a hidden button: the map sits on the lock BEFORE it)
const THINK_N = [0, 1, 2, 3, 4, 5];   // think locks per box: 🌱 none · 🐣 1 · 🔦 2 · ⚡ 3 · 🌋 4 · 💀 5
const THINK_KINDS = ['sum', 'next', 'logic', 'odd', 'map', 'weigh'];   // 🦓 pb-zoo1 ⚖️ weigh-it
const LOGIC_ABC = ['A', 'B', 'C', 'D'];   // 🔴 the laser buttons, left → right
const SIGHT_KEYS = 4;   // 🔬 every Secret Sight lock has 4 keys (🟣 ★ ☾ ♥ ◆ symbols · 🔴 4 buttons in a row · 🌡️ a 2 × 2 keypad)
const CHIME_NOTES = ['C6', 'D6', 'E6', 'G6', 'A6'];   // 🎵 5 bars, pentatonic (never an ugly tune) · low → high, left → right
const ANY_ORDER = {lever: 1, mirror: 1};
// 🌀 a perfect maze (every cell reachable, one way between any two) · walls: r[x][y] = wall right of (x,y) · u[x][y] = wall above (x,y) · y goes UP
function makeMaze(n, R){ const r = [], u = [], seen = []; for(let x = 0; x < n; x++){ r.push(Array(n).fill(1)); u.push(Array(n).fill(1)); seen.push(Array(n).fill(0)); }
  const st = [[0, n - 1]]; seen[0][n - 1] = 1;
  while(st.length){ const [x, y] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const a = x + dx, b = y + dy; return a >= 0 && b >= 0 && a < n && b < n && !seen[a][b]; });
    if(!nb.length){ st.pop(); continue; } const [dx, dy] = nb[Math.floor(R() * nb.length)], a = x + dx, b = y + dy;
    if(dx === 1) r[x][y] = 0; else if(dx === -1) r[a][b] = 0; else if(dy === 1) u[x][y] = 0; else u[a][b] = 0; seen[a][b] = 1; st.push([a, b]); }
  const M = {n, r, u, start: [0, n - 1]}, d = mazeDist(M, 0, n - 1); let best = null;   // the hole = the farthest cell (never next to the start)
  for(let x = 0; x < n; x++) for(let y = 0; y < n; y++) if(!best || d[x][y] > d[best[0]][best[1]]) best = [x, y];
  M.hole = best; return M; }
function mazeOpen(M, x, y, dx, dy){ const a = x + dx, b = y + dy; if(a < 0 || b < 0 || a >= M.n || b >= M.n) return false;
  return dx === 1 ? !M.r[x][y] : dx === -1 ? !M.r[a][b] : dy === 1 ? !M.u[x][y] : !M.u[a][b]; }
function mazeDist(M, x0, y0){ const d = []; for(let x = 0; x < M.n; x++) d.push(Array(M.n).fill(1e9)); d[x0][y0] = 0; const q = [[x0, y0]];
  while(q.length){ const [x, y] = q.shift(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if(mazeOpen(M, x, y, dx, dy) && d[x + dx][y + dy] > d[x][y] + 1){ d[x + dx][y + dy] = d[x][y] + 1; q.push([x + dx, y + dy]); } }); }
  return d; }
function mazeStep(M, x, y){ const d = mazeDist(M, M.hole[0], M.hole[1]); let best = null;   // the next way to roll (a [dx, dy]) — hints + tests
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if(mazeOpen(M, x, y, dx, dy) && d[x + dx][y + dy] < d[x][y] && !best) best = [dx, dy]; }); return best; }
// 🔦 the light lock: n×n cells, a lamp on the left edge shines right along row ly; mirrors '/' (t 0) or '\' (t 1) bend it; the crystal eye sits where the right path leaves
function bend(t, dx, dy){ return t === 0 ? [dy, dx] : [-dy, -dx]; }
function makeLight(n, m, decoys, R){
  const paths = []; for(let ly = 0; ly < n; ly++){ const walk = (x, y, dx, dy, cells, mirs) => {   // every path with ≤ 3 mirrors that leaves the grid (never the lamp's own edge)
      if(x < 0 || y < 0 || x >= n || y >= n){ if(mirs.length === m && !(dx === -1 && y === ly)) paths.push({ly, mirs: mirs.slice(), out: [x - dx, y - dy, dx, dy], cells: cells.slice()}); return; }
      if(cells.some(c => c[0] === x && c[1] === y)) return; cells.push([x, y]);
      walk(x + dx, y + dy, dx, dy, cells, mirs);
      if(mirs.length < m) [0, 1].forEach(t => { const [ex, ey] = bend(t, dx, dy); mirs.push({x, y, t}); walk(x + ex, y + ey, ex, ey, cells, mirs); mirs.pop(); });
      cells.pop(); };
    walk(0, ly, 1, 0, [], []); }
  const P = paths[Math.floor(R() * paths.length)], used = P.cells.map(c => c[0] + ',' + c[1]), mirrors = P.mirs.map(q => ({x: q.x, y: q.y, t: q.t, want: 1}));
  for(let i = 0; i < decoys; i++){ const free = []; for(let x = 0; x < n; x++) for(let y = 0; y < n; y++) if(!used.includes(x + ',' + y)) free.push([x, y]);
    if(!free.length) break; const f = free[Math.floor(R() * free.length)]; used.push(f[0] + ',' + f[1]); mirrors.push({x: f[0], y: f[1], t: R() < 0.5 ? 0 : 1, want: 0}); }
  return {n, ly: P.ly, mirrors, eye: P.out}; }
function beam(lk, mask){ const L = lk.light, pts = [[-0.5, L.ly]]; let x = 0, y = L.ly, dx = 1, dy = 0, g = 0;   // mask = the mirrors turned so far (bit j) · a wanted mirror starts the WRONG way
  while(x >= 0 && y >= 0 && x < L.n && y < L.n && g++ < 40){ const j = L.mirrors.findIndex(q => q.x === x && q.y === y);
    if(j >= 0){ const q = L.mirrors[j], on = (mask >> j) & 1, t = q.want ? (on ? q.t : 1 - q.t) : (on ? 1 - q.t : q.t); [dx, dy] = bend(t, dx, dy); pts.push([x, y]); }
    x += dx; y += dy; }
  const e = L.eye, hit = x - dx === e[0] && y - dy === e[1] && dx === e[2] && dy === e[3]; pts.push([x - dx * 0.5, y - dy * 0.5]); return {pts, hit, out: [x - dx, y - dy, dx, dy]}; }
const LEVERS = 4;   // 🎚️ a lever row has 4 levers; 1–3 of them are wanted (their lamps glow)
const TIER_OF = [5, 7, 10, 12, 15, 20];   // locks per level → tier (when L.tier is not given)
const MOVE_ICON = {press: '👆', flip: '🎚️', slide: '↔️', turn: '🔄', pull: '⬆️', push: '⬇️', hold: '✊', twin: '✌️', knock: '🤜', lever: '🎚️', tilt: '🌀', crank: '⚙️', chime: '🎵', mirror: '🔦',
  shine: '🟣', ink: '🔢', goggles: '🥽', gap: '🔴', heat: '🌡️', warm: '🔥', spread: '🤏', squeeze: '🤏', twist: '🔄', heave: '✌️',
  tiles: '🧩', rings: '🔄', lamps: '💡', clock: '🕰️', scale: '⚖️', magnet: '🧲'};   // 🦓 pb-zoo1
const MOVE_WORD = {press: 'Press it', flip: 'Flip the switch', slide: 'Slide the bolt across', turn: 'Turn it', pull: 'Pull it out', push: 'Push it back in',
  hold: 'Hold the plate down', twin: 'Press BOTH buttons together', knock: 'Knock on the odd tile', lever: 'Flip a lever under a glowing lamp',
  tilt: 'Turn the whole box — roll the marble into the hole', crank: 'Turn the crank till the big arrow points at the gem', chime: 'Tap the bars in the tune you heard', mirror: 'Turn a mirror so the light reaches the crystal eye',
  shine: 'Sweep the UV torch over the dark panel — secret ink glows', ink: 'Press the keys in the order of the glowing numbers', goggles: 'Put on the 🥽 goggles to see the hidden laser beams',
  gap: 'Press the ONE button no red beam crosses', heat: 'Switch on the 🌡️ heat camera — warm keys glow', warm: 'Press the keys from the COOLEST glow to the hottest (the coolest was pressed first)',
  spread: 'Pinch OUT — put two fingers on the clamp and spread them apart', squeeze: 'Pinch IN — squeeze two fingers together on the spring catch',
  twist: 'Twist two fingers on the jar lid to unscrew it', heave: 'Drag the heavy panel with TWO fingers (one is too weak)',
  tiles: 'Slide the tiles into the gap until the picture is whole', rings: 'Turn the rings until the drawing lines up', lamps: 'Turn ALL the lamps on — each tap flips its neighbours too',
  clock: 'Set the clock hands to the time on the card', scale: 'Put weights on the pan until the scale is level', magnet: 'Sweep the magnet over the wood to find the hidden pin — then drag it to the hole'};

// 🦓 pb-zoo1 the Zoo puzzles (pure: the page plays them, the node tests prove every one can be solved, the 💡 hint follows the same helpers)
const NB3 = [[1, 3], [0, 2, 4], [1, 5], [0, 4, 6], [1, 3, 5, 7], [2, 4, 8], [3, 7], [4, 6, 8], [5, 7]];   // 3 × 3 neighbours (index = row * 3 + col, row 0 = top)
const TILES_DONE = '1,2,3,4,5,6,7,8,0', TILE_MIX = [0, 0, 6, 10, 14, 18];   // 🧩 the blank sits bottom-right when the picture is whole · scramble moves per tier
function tilesDone(s){ return s.join() === TILES_DONE; }
function tilesTap(s, i){ const b = s.indexOf(0); if(!NB3[b].includes(i)) return null; const t = s.slice(); t[b] = t[i]; t[i] = 0; return t; }   // a tile next to the gap slides in (else null)
function tilesMan(s){ let d = 0; s.forEach((v, i) => { if(v){ const g = v - 1; d += Math.abs((g / 3 | 0) - (i / 3 | 0)) + Math.abs(g % 3 - i % 3); } }); return d; }
function tilesHint(s){ if(tilesDone(s)) return -1; const t = s.slice(); let first = -1, bound = tilesMan(t);   // 🧩 IDA* (Manhattan): the tile to tap first on a shortest way home (any 3 × 3 in a few ms)
  const dfs = (g, b0, prev, f0) => { const h = tilesMan(t), f = g + h; if(f > bound) return f; if(!h) return -1; let min = 1e9;
    for(const i of NB3[b0]){ if(i === prev) continue; t[b0] = t[i]; t[i] = 0; const r = dfs(g + 1, i, b0, f0 < 0 ? i : f0); t[i] = t[b0]; t[b0] = 0; if(r === -1){ if(f0 < 0) first = i; return -1; } if(r < min) min = r; } return min; };
  for(let k = 0; k < 40; k++){ const r = dfs(0, t.indexOf(0), -1, -1); if(r === -1) return first; bound = r; } return NB3[s.indexOf(0)][0]; }
function tilesDist(s){ if(tilesDone(s)) return 0; const t = s.slice(); let bound = tilesMan(t), found = -1;   // 🧩 pb-zoo2a the length of the shortest way home (IDA*)
  const dfs = (g, b0, prev) => { const h = tilesMan(t), f = g + h; if(f > bound) return f; if(!h){ found = g; return -1; } let min = 1e9;
    for(const i of NB3[b0]){ if(i === prev) continue; t[b0] = t[i]; t[i] = 0; const r = dfs(g + 1, i, b0); t[i] = t[b0]; t[b0] = 0; if(r === -1) return -1; if(r < min) min = r; } return min; };
  for(let k = 0; k < 60; k++){ const r = dfs(0, t.indexOf(0), -1); if(r === -1) return found; bound = r; } return 99; }
const TILE_PAR = [[3, 3], [3, 4], [3, 4], [4, 6], [5, 7], [6, 8]];   // 🧩 pb-zoo2a "fewer taps, harder thought": the shortest way is EXACTLY this long (🔦 3–4 · ⚡ 4–6 · 🌋 5–7 · 💀 6–8 slides)
function tilesMix(tier, R){ const pr = TILE_PAR[tier] || [4, 6]; let s, d = 0;
  for(let g = 0; g < 400; g++){ s = TILES_DONE.split(',').map(Number); let last = -1; const L = pr[0] + Math.floor(R() * (pr[1] - pr[0] + 1 + (g > 200 ? 4 : 0)));   // a walk of about the wanted length (no step straight back) — kept only when its SHORTEST way is in range
    for(let j = 0; j < L; j++){ const b = s.indexOf(0), nb = NB3[b].filter(x => x !== last); s = tilesTap(s, nb[Math.floor(R() * nb.length)]); last = b; }
    d = tilesDist(s); if(d >= pr[0] && d <= pr[1]) return s; }
  return s; }
function ringTurn(z, off, j, d){ const o = off.slice(); o[j] = (o[j] + d + 8) % 8; if(z.link && j + 1 < o.length) o[j + 1] = (o[j + 1] + d + 8) % 8; return o; }   // 🔄 8 clicks a turn · 🌋 💀 a ring drags the one inside it
function ringsHint(z, off){ const j = off.findIndex(x => x); return j < 0 ? null : {j, d: off[j] <= 4 ? -1 : 1}; }   // outer first (the linked rings need that order)
let LAMP_FX = null;
function lampPressB(on, i, b){ if(i === b) return on; const m = lampPress(on, i); return b >= 0 ? m & ~(1 << b) : m; }   // 💡 pb-zoo2a a BROKEN lamp (b) never lights + can't be pressed — its neighbours still flip
function lampGoal(b){ return b >= 0 ? 511 & ~(1 << b) : 511; }
function lampPress(on, i){ let m = on ^ (1 << i); NB3[i].forEach(j => { m ^= 1 << j; }); return m; }   // 💡 a lamp flips itself + its 4 neighbours
function lampsHint(on, b){ if(b >= 0){ const goal = lampGoal(b); let best = -1, bn = 99;   // 💡 with a broken lamp: the fewest presses (of the 8 good lamps) that light every good lamp
    for(let x = 0; x < 512; x++){ if(x >> b & 1) continue; let n = 0; for(let i = 0; i < 9; i++) if(x >> i & 1) n++; if(n >= bn) continue; if(((on ^ lampFx(x)) & goal) === goal) { best = x; bn = n; } }
    if(best <= 0) return {i: -1, n: 0}; for(let i = 0; i < 9; i++) if(best >> i & 1) return {i, n: bn}; }
  if(!LAMP_FX){ LAMP_FX = new Map(); for(let x = 0; x < 512; x++) LAMP_FX.set(lampFx(x), x); }   // the board's fix = the presses whose effect is (all on) XOR (now)
  const x = LAMP_FX.get(511 ^ on); if(!x) return {i: -1, n: 0}; let n = 0; for(let i = 0; i < 9; i++) if(x >> i & 1) n++; for(let i = 0; i < 9; i++) if(x >> i & 1) return {i, n}; }
function lampFx(x){ let e = 0; for(let i = 0; i < 9; i++) if(x >> i & 1) e = lampPress(e, i); return e; }   // what pressing the set x does to an all-off board (3 × 3 lights-out: every pattern has ONE answer)
const CLOCK_SNAP = [30, 30, 30, 15, 5, 5];   // 🕰️ 🔦 o'clock + half past · ⚡ quarters · 🌋 💀 five minutes (💀 the card says it in words)
function clockSay(T, words){ T = ((T % 720) + 720) % 720; const h = Math.floor(T / 60) || 12, m = T % 60, NUM = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  if(!words) return h + ':' + String(m).padStart(2, '0'); const nh = h % 12 + 1, MW = {5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half'};
  return m === 0 ? NUM[h] + " o'clock" : m <= 30 ? MW[m] + ' past ' + NUM[h] : MW[60 - m] + ' to ' + NUM[nh]; }
function clockHint(z, T){ T = ((T % 720) + 720) % 720; if(T === z.want) return null; return T % 60 !== z.want % 60 ? {hand: 'min', to: z.want % 60} : {hand: 'hr', to: Math.floor(z.want / 60) || 12}; }
function scaleSum(z, mask){ return z.w.reduce((a, w, j) => a + (mask >> j & 1 ? w : 0), 0); }
function scaleHint(z, mask){ let best = -1, bd = 99; for(let s = 1; s < 1 << z.w.length; s++) if(scaleSum(z, s) === z.load){ let d = 0; for(let j = 0; j < z.w.length; j++) if((s ^ mask) >> j & 1) d++; if(d < bd){ bd = d; best = s; } }
  if(best < 0 || best === mask) return null; for(let j = 0; j < z.w.length; j++) if((best ^ mask) >> j & 1) return {j, on: !!(best >> j & 1)}; }   // ⚖️ the weight to put on (or take off) — closest answer to what is on the pan now
function makeZoo(m, tier, R){ const rnd = (a, b) => a + Math.floor(R() * (b - a + 1));
  if(m === 'tiles'){ const pic = rnd(0, 3), start = tilesMix(tier, R); return {pic, start, par: tilesDist(start)}; }
  if(m === 'rings'){ const n = tier <= 1 ? 2 : 3, off = []; for(let j = 0; j < n; j++) off.push(rnd(1, 7)); return {pic: rnd(0, 3), n, link: tier >= 3, start: off}; }   // 🧠 pb-zoo2a: ⚡+ a ring drags the one inside it (was 🌋)
  if(m === 'lamps'){ const k = [3, 3, 3, 3, 4, 5][tier], b = tier >= 3 ? [0, 2, 6, 8, 1, 3, 5, 7][rnd(0, 7)] : -1, goal = lampGoal(b);   // 💡 pb-zoo2a ⚡+ one lamp is BROKEN (never the middle) — think round it
    for(let g = 0; g < 50; g++){ const c = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => i !== b); let on = goal; for(let j = 0; j < k; j++){ const i = c.splice(Math.floor(R() * c.length), 1)[0]; on = lampPressB(on, i, b); }
      const n = lampsHint(on, b).n; if(on !== goal && n >= Math.min(k, 2)) return {start: on, broken: b, goal}; }
    return {start: lampPressB(goal, 4, b), broken: b, goal}; }
  if(m === 'clock'){ const sn = CLOCK_SNAP[tier], want = rnd(0, 11) * 60 + rnd(0, 60 / sn - 1) * sn; let st = want; while(Math.min(Math.abs(st - want), 720 - Math.abs(st - want)) < 120) st = rnd(0, 11) * 60 + (tier >= 3 ? rnd(0, 3) * 15 : 0);   // the hands start ≥ 2 hours away
    return {want, start: st, snap: sn, words: tier >= 5}; }
  if(m === 'scale'){ const k = tier <= 2 ? 2 : tier === 3 ? 2 : 3, nw = tier <= 2 ? 3 : tier === 3 ? 4 : 5; let a = 0, b = 0, load = 0, parts = null;
    for(let g = 0; g < 200 && !parts; g++){ if(tier >= 3){ a = rnd(2, 3); b = rnd(2, tier >= 4 ? 4 : 3); load = a * b; } else { a = 0; load = rnd(3, 8); }
      const p = []; while(p.length < k - 1){ const v = rnd(1, 9); if(!p.includes(v)) p.push(v); } const last = load - p.reduce((x, y) => x + y, 0); if(last >= 1 && last <= 9 && !p.includes(last)){ p.push(last); parts = p; } }
    const w = parts.slice(); while(w.length < nw){ const v = rnd(1, 9); if(!w.includes(v) && v !== load) w.push(v); }   // a decoy is never the answer on its own for(let j = w.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [w[j], w[x]] = [w[x], w[j]]; }
    return {load, a, b: a ? b : 0, w}; }
  if(m === 'magnet'){ const sx = R() < 0.5 ? -1 : 1, up = R() < 0.5 ? 1 : -1;   // 🔦+ a wood ridge between the pin + the hole (go round its end) · ⚡+ too fast = the pin drops off
    return {pin: [sx * (0.38 + R() * 0.28), (R() - 0.5) * 1.1], hole: [-sx * (0.4 + R() * 0.25), (R() - 0.5) * 1.1], wall: tier >= 2 ? {x: 0, y0: up > 0 ? -0.3 : -0.9, y1: up > 0 ? 0.9 : 0.3} : null, slow: tier >= 3}; }
  return null; }

// 📖 pb-zoo2a the MAKERS (pitch §9h A): long ago Toymaker Tock built toys with the animals of the Clockwork Wood — each friend made ONE kind of lock in its own style (= the 🦓 Puzzle Zoo).
//   a · n (EN) · th (TH) · fin = how ITS lock ends ('auto' = it opens by itself) · how (the finisher said out loud) · line / lineTh = its card line · pic = its portrait (ZPIC)
const MAKERS = {
  tiles: {a: '🐱', n: 'Mitten', th: 'มิทเทน', fin: 'auto', pic: 0, how: 'The little door slides open by itself', howTh: 'ประตูเล็ก ๆ เลื่อนเปิดเอง', line: 'Every piece has a home!', lineTh: 'ทุกชิ้นมีบ้านของมันนะ!'},
  rings: {a: '🐌', n: 'Swirl', th: 'สเวิร์ล', fin: 'auto', pic: 8, how: 'Pop! The spring lid jumps open', howTh: 'ป๊อป! ฝาสปริงเด้งเปิด', line: 'Round and round… then POP!', lineTh: 'หมุนวน ๆ ไป… แล้วก็ ป๊อป!'},
  lamps: {a: '🪲', n: 'Lumi', th: 'ลูมิ', fin: 'press', pic: 5, how: 'Lumi flies into the keyhole — tap her glow!', howTh: 'ลูมิบินเข้ารูกุญแจ — แตะแสงของเธอ!', line: 'Light them all — I know where the keyhole is!', lineTh: 'เปิดไฟให้ครบ แล้วฉันจะพาไปหารูกุญแจ!'},
  clock: {a: '🐦', n: 'Coo', th: 'คู', fin: 'turn', pic: 6, how: 'Coo drops a key — turn it!', howTh: 'คูทิ้งกุญแจลงมา — หมุนเลย!', line: 'Right on time — here is your key!', lineTh: 'ตรงเวลาเป๊ะ — นี่กุญแจของเธอ!'},
  scale: {a: '🐘', n: 'Ellie', th: 'เอลลี่', fin: 'pull', pic: 4, how: 'The heavy pan pushes a pin out — pull it!', howTh: 'จานหนักดันหมุดออกมา — ดึงเลย!', line: 'Heavy thinking makes light work!', lineTh: 'คิดหนัก ๆ งานก็เบาลง!'},
  magnet: {a: '🦔', n: 'Magna', th: 'แม็กนา', fin: 'auto', pic: 7, how: 'Plunk! The pin drops in — open!', howTh: 'ตุ๊บ! หมุดลงรู — เปิดแล้ว!', line: 'Shh… listen for the click!', lineTh: 'ชู่ว… ฟังเสียงคลิกนะ!'},
  tock: {a: '🧓', n: 'Toymaker Tock', th: 'ช่างต็อก', fin: null, pic: -1, line: 'Patience and thinking open anything.', lineTh: 'ความอดทนกับการคิด เปิดได้ทุกอย่าง'}};
function makerOf(mod){ return MAKERS[mod] || MAKERS.tock; }
const ZPIC = ['🐱 Mitten', '🚀 rocket', '🐟 fish', '🏠 house', '🐘 Ellie', '🪲 Lumi', '🐦 Coo', '🦔 Magna', '🐌 Swirl', '🐭 Pip'];   // 🖼️ the tile + ring pictures (drawn in BoxsteryZoo) — 7 friends first, then 3 things
const ZPIC_ANIMALS = [0, 4, 5, 6, 7, 8, 9], ZPIC_THINGS = [1, 2, 3];
const FIN = ['pull', 'turn', 'press', 'slide'];   // 🔁 the finisher pool: ⬆️ pull the pin · 🔑 turn the key · 💎 press the gem · 🔩 slide the bolt
const FIN_ICON = {pull: '⬆️', turn: '🔑', press: '💎', slide: '🔩'};
const PIN_MODS = {tilt: 1, plate: 1, twin: 1, clamp: 1, spring: 1, jar: 1, panel: 1};   // the older locks whose pin pops (they draw from the same pool)
function finishers(locks, tier, R){ let gave = false, last = '', k = R ? Math.floor(R() * FIN.length) : 0;   // 🔁 pb-zoo2a (Aowu: "the pull-out pin was applied almost 8 times, quite repetitive")
  locks.forEach(l => { if(!ZOO[l.mod] && !PIN_MODS[l.mod]) return; const first = l.steps[0], mk = MAKERS[l.mod];
    if(mk && mk.fin === 'auto'){ l.steps = [first]; l.fin = 'auto'; gave = false; return; }   // 🧩🔄🧲 it opens by itself
    if(tier <= 1 || gave){ l.steps = [first]; l.fin = null; gave = false; return; }   // 🌱 🐣 the puzzle is the whole lock · 🔦+ every other one
    let f = mk ? mk.fin : FIN[k++ % FIN.length]; while(f === last) f = FIN[k++ % FIN.length];   // the pool takes turns (Tock's pin locks) · a maker keeps its own unless it was the last one
    l.steps = [first, {v: f}]; l.fin = f; l.own = !!mk && f === mk.fin; last = f; gave = true; }); }
function slotsFor(n){   // where locks may sit on a face (face units −1…1)
  if(n <= 6) return [[0, 0, 0.44]];
  if(n <= 12) return [[-0.47, 0, 0.36], [0.47, 0, 0.36]];
  return [[-0.47, 0.47, 0.33], [0.47, 0.47, 0.33], [-0.47, -0.47, 0.33], [0.47, -0.47, 0.33]];
}
function newBox(o){
  const L = o.L, R = rng(o.seed || 1), n = L.locks, per = slotsFor(n), all = [];
  FACES.forEach((f, fi) => per.forEach((s, si) => all.push({face: fi, si, u: s[0], v: s[1], r: s[2]})));
  // order: lock 1 on the front; then never two in a row on the same face if it can be helped (you must TURN the box)
  const left = all.slice(), order = []; let pick = left.findIndex(s => s.face === 0); order.push(left.splice(pick, 1)[0]);
  while(order.length < n){ const last = order[order.length - 1].face, cnt = {};   // the face with the most slots left goes next (random among ties) → never the same face twice in a row
    left.forEach(s => { if(s.face !== last) cnt[s.face] = (cnt[s.face] || 0) + 1; }); const fs = Object.keys(cnt).map(Number);
    const top = Math.max(...fs.map(f => cnt[f])), best = fs.filter(f => cnt[f] === top), f = best[Math.floor(R() * best.length)];
    const pool = left.filter(s => s.face === f), s = pool[Math.floor(R() * pool.length)]; left.splice(left.indexOf(s), 1); order.push(s); }
  const two = L.twoOne ? 1 + Math.floor(R() * (n - 1)) : -1;   // 🐣 Junior: ONE lock (never the first) needs 2 moves
  let lastMod = ''; const used = {}, tier = L.tier != null ? L.tier : Math.max(0, TIER_OF.indexOf(L.locks)), only = o.only && o.only.length ? o.only : null;
  const locks = order.map((s, i) => { let k = L.steps[0] + Math.floor(R() * (L.steps[1] - L.steps[0] + 1)); if(i === two) k = 2; if(i === 0) k = Math.min(k, L.steps[0]);
    const fit = KINDS[k].filter(x => (x[2] || 0) <= tier), want = only ? fit.filter(x => only.includes(x[0])) : [], base = want.length ? want : fit;   // `only` (test / 🧪 lab): just these modules when they fit
    // 🎲 pb-r1e variety rule (Aowu 2026-12-05 00:01 "a random box didn't use too much of the same puzzle"): never the same kind twice in a row AND only the LEAST-used kinds that fit may come next → every kind shows up about as often
    const pool = base.filter(x => x[0] !== lastMod), pl = pool.length ? pool : base, lo = Math.min(...pl.map(x => used[x[0]] || 0)), fair = pl.filter(x => (used[x[0]] || 0) === lo);
    const pk = fair[Math.floor(R() * fair.length)]; lastMod = pk[0]; used[pk[0]] = (used[pk[0]] || 0) + 1;
    const levs = []; for(let j = 0; j < LEVERS; j++) levs.push(j); for(let j = levs.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [levs[j], levs[x]] = [levs[x], levs[j]]; }
    const sk = [0, 1, 2, 3]; for(let j = 3; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [sk[j], sk[x]] = [sk[x], sk[j]]; } let si = 0;
    let gem = 0, lv = 0, q = 0, nb = -1, mi = 0; const qs = [1, 2, 3]; for(let j = 2; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [qs[j], qs[x]] = [qs[x], qs[j]]; } qs.push(0);   // ⚙️ 4 different quarters (the first never the start)
    const ext = {}, nMir = pk[1].filter(v => v === 'mirror*').length;
    if(pk[0] === 'tilt') ext.maze = makeMaze(tier >= 4 ? 4 : 3, R);
    if(pk[0] === 'light') ext.light = makeLight(3, nMir, tier >= 4 ? 1 : 0, R);
    if(ZOO[pk[0]]) ext.zp = makeZoo(pk[0], tier, R);   // 🦓 pb-zoo1 the puzzle (its start + its answer)
    const steps = pk[1].map(v => { if(v === 'lever*') return {v: 'lever', k: levs[lv++]};   // a lever row: which levers (lamps) are wanted — any order
      if(v === 'crank*') return {v: 'crank', k: qs[q++]};
      if(v === 'ink*' || v === 'warm*') return {v: v.slice(0, -1), k: sk[si++]};   // 🟣 🌡️ each key once (a shuffled 4)
      if(v === 'gap*'){ let b = nb; while(b === nb) b = Math.floor(R() * SIGHT_KEYS); nb = b; return {v: 'gap', k: b}; }   // 🔴 the safe button moves every time
      if(v === 'chime*'){ let b = nb; while(b === nb) b = Math.floor(R() * CHIME_NOTES.length); nb = b; return {v: 'chime', k: b}; }   // never the same bar twice in a row
      if(v === 'mirror*'){ while(!ext.light.mirrors[mi].want) mi++; return {v: 'mirror', k: mi++}; }
      if(v !== 'turn*') return {v};   // a dial / safe turn: a NEW gem each time (never the one already at the top)
      let g = gem; while(g === gem) g = Math.floor(R() * GEMS.length); gem = g; return {v: 'turn', k: g}; });
    if(ext.light) for(let j = steps.length - 1; j > 0; j--) if(steps[j].v === 'mirror' && steps[j - 1].v === 'mirror' && R() < 0.5){ const t = steps[j]; steps[j] = steps[j - 1]; steps[j - 1] = t; }
    return Object.assign({id: i, face: s.face, u: s.u, v: s.v, r: s.r, mod: pk[0], steps, step: 0, open: false}, ext); });
  finishers(locks, tier, R);   // 🔁 pb-zoo2a (before the think locks: they look at the steps)
  // 🧠 pb-r1e: think locks (after every lock is made, so the boxes before pb-r1e keep their seeds) · o.think = ['sum', …] (tests · look tests) = every lock that fits gets one
  const tw = o.think && o.think.length ? o.think : null, tn = tw ? 99 : L.think === 0 ? 0 : THINK_N[tier] || 0;
  if(tn){ const cand = locks.filter((l, i) => { const k = thinkKind(l, i); return k && (!tw || tw.includes(k)); });
    for(let j = cand.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [cand[j], cand[x]] = [cand[x], cand[j]]; }
    const tk = {}, pickT = []; while(pickT.length < tn && cand.length){ let bi = 0; cand.forEach((l, j) => { if((tk[thinkKind(l, l.id)] || 0) < (tk[thinkKind(cand[bi], cand[bi].id)] || 0)) bi = j; });   // 🎲 the puzzle kinds take turns too
      const l = cand.splice(bi, 1)[0]; tk[thinkKind(l, l.id)] = (tk[thinkKind(l, l.id)] || 0) + 1; pickT.push(l); }
    pickT.forEach(l => makeThink(l, thinkKind(l, l.id), R, tier, locks)); }
  const sh = a => { for(let j = a.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [a[j], a[x]] = [a[x], a[j]]; } return a; }, pics = sh(ZPIC_ANIMALS.slice()).concat(sh(ZPIC_THINGS.slice()));
  locks.filter(l => l.zp && (l.mod === 'tiles' || l.mod === 'rings')).forEach((l, j) => { l.zp.pic = pics[j % pics.length]; });   // 🖼️ pb-zoo2a never the same picture twice in a box (friends first)
  return {L, seed: o.seed, shape: o.shape || 'cube', locks, active: 0, t: 0, clock: L.clock ? L.clock * n : 0, wrong: 0, hints: 0, moves: 0, jams: 0, relocks: 0, over: false, cleared: false, ev: []};
}
function thinkKind(l, i){ const m = l.mod;
  if((m === 'dial' || m === 'safe') && l.steps.some(s => s.v === 'turn' && s.k !== undefined)) return 'sum';
  if(m === 'levers') return 'next'; if(m === 'laser') return 'logic'; if(m === 'drawer') return 'odd'; if(m === 'button' && i > 0) return 'map'; if(m === 'scale') return 'weigh'; return null; }
const LOGIC_TEST = {left: (k, j) => k < j, right: (k, j) => k > j, next: (k, j) => Math.abs(k - j) === 1, end: k => k === 0 || k === 3, mid: k => k === 1 || k === 2, not: (k, j) => k !== j};
function makeThink(l, kind, R, tier, locks){ const st = l.steps, T = {kind, at: []};
  if(kind === 'sum'){ const i = st.findIndex(s => s.v === 'turn' && s.k !== undefined), A = st[i].k + 1; T.at = [i]; T.A = A;   // the dial shows 1 … 6 beside its gems
    if(tier <= 2) T.q = A >= 2 ? (x => ({op: '+', a: x, b: A - x, pic: 1}))(1 + Math.floor(R() * (A - 1))) : {op: '−', a: 2, b: 1, pic: 1};   // 🍎🍎 + 🍎 (pictures to count)
    else if(tier === 3) T.q = A === 4 || A === 6 ? {op: '×', a: 2, b: A / 2} : A >= 2 ? (x => ({op: '+', a: x, b: A - x}))(1 + Math.floor(R() * (A - 1))) : {op: '−', a: 3, b: 2};
    else { const y = 2 + Math.floor(R() * 8); T.q = {op: '−', a: A + y, b: y}; } }
  else if(kind === 'next'){ const at = st.map((s, i) => s.v === 'lever' ? i : -1).filter(i => i >= 0), n = at.length, p = Math.max(2, n), sh = a => { for(let j = a.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [a[j], a[x]] = [a[x], a[j]]; } return a; };
    const sym = sh([0, 1, 2, 3]), pat = sh([0, 1, 2, 3]).slice(0, p), Ln = p === 2 ? 5 : 6, seq = [], ans = [];   // sym[j] = the sign on lever j · the pattern repeats; the ? are the next n signs
    for(let j = 0; j < Ln; j++) seq.push(pat[j % p]); for(let j = 0; j < n; j++) ans.push(pat[(Ln + j) % p]);
    at.forEach((i, j) => { st[i].k = sym.indexOf(ans[j]); }); Object.assign(T, {at, sym, seq, n}); }
  else if(kind === 'logic'){ const i = st.findIndex(s => s.v === 'gap'), k = st[i].k; let d = k; while(d === k) d = Math.floor(R() * 4); T.at = [i]; T.decoy = d;   // 2 buttons have no beam — the clue picks the right one
    const c = []; ['left', 'right', 'next'].forEach(t => [0, 1, 2, 3].forEach(j => { if(j !== k && j !== d && LOGIC_TEST[t](k, j) && !LOGIC_TEST[t](d, j)) c.push([t, j]); }));
    ['end', 'mid'].forEach(t => { if(LOGIC_TEST[t](k) && !LOGIC_TEST[t](d)) c.push([t]); });
    T.clue = c.length ? c[Math.floor(R() * c.length)] : ['not', d]; }
  else if(kind === 'odd'){ const i = st.findIndex(s => s.v === 'knock'); st[i].k = Math.floor(R() * 4); T.at = [i]; T.pat = Math.floor(R() * 3); }   // 4 mosaic tiles, ONE is mirrored
  else if(kind === 'weigh'){ const i = st.findIndex(s => s.v === 'scale'), L = l.zp.load, n = L >= 6 && R() < 0.5 ? 3 : 2, w = Math.max(1, Math.floor(L / n)), c = L - n * w;   // ⚖️ 🐘 = 🐒🐒(🐒) + 🍎… · 🐒 = w — how heavy is the 🐘?
    T.at = [i]; T.q = {n, w, c, big: Math.floor(R() * 3)}; }
  else if(kind === 'map'){ st[0].k = Math.floor(R() * 4); T.at = [0]; locks[l.id - 1].mapFor = {lock: l.id, k: st[0].k}; }   // 4 wood studs, one hides the button — the map is on the lock before
  l.think = T; }
function logicOk(T, k){ return LOGIC_TEST[T.clue[0]](k, T.clue[1]); }   // does key k fit the clue?
function thinking(lk){ return !!(lk && lk.think && lk.think.at.includes(lk.step) && (lk.th || 0) < 2); }   // the answer is still a secret (no 2nd 💡 yet) — tips + the hand must not tell it
function emit(M, e){ e.t = M.t; M.ev.push(e); }
function takeEvents(M){ const e = M.ev; M.ev = []; return e; }
function same(want, mv){ return want.v === mv.v && (want.k === undefined || want.k === mv.k); }   // a dial gem / a lever: the k must match too
function input(M, id, mv){
  if(M.over) return false; const lk = M.locks[id]; if(!lk) return false;
  if(lk.open){ return false; }
  if(id !== M.active){ M.jams++; emit(M, {type: 'jam', lock: id}); return false; }   // a covered lock: bonk (never a penalty — it tells you the order)
  M.moves++; let want = lk.steps[lk.step];
  if(ANY_ORDER[want.v] && mv.v === want.v && want.k !== mv.k){   // 🎚️ 🔦 the wanted levers / mirrors may go in any order: swap a later wanted one forward
    for(let j = lk.step + 1; j < lk.steps.length && lk.steps[j].v === want.v; j++) if(lk.steps[j].k === mv.k){ const t = lk.steps[j]; lk.steps[j] = want; lk.steps[lk.step] = t; want = t; break; } }
  if(same(want, mv)){ lk.step++; emit(M, {type: 'step', lock: id, i: lk.step, of: lk.steps.length, v: mv.v, k: mv.k});
    if(lk.step >= lk.steps.length){ lk.open = true; M.active++; emit(M, {type: 'open', lock: id, next: M.active < M.locks.length ? M.active : -1});
      if(M.active >= M.locks.length){ M.over = true; M.cleared = true; emit(M, {type: 'done'}); } }
    return true; }
  M.wrong++; const mode = M.L.wrong || 'soft';
  if(mode === 'soft'){ emit(M, {type: 'nope', lock: id, v: mv.v, k: mv.k}); return false; }
  lk.step = 0; emit(M, {type: 'reset', lock: id, v: mv.v, k: mv.k});
  if(mode === 'relock' && id > 0){ const pv = M.locks[id - 1]; pv.open = false; pv.step = 0; M.active = id - 1; M.relocks++; emit(M, {type: 'relock', lock: pv.id, cover: id}); }
  return false;
}
function tick(M, dt){ if(M.over) return; M.t += dt; if(M.clock && M.t >= M.clock){ M.over = true; M.cleared = false; emit(M, {type: 'timeout'}); } }
function next(M){ const lk = M.locks[M.active]; if(!lk || M.over) return null; const w = lk.steps[lk.step]; return {lock: lk.id, v: w.v, k: w.k, i: lk.step, of: lk.steps.length}; }
function hint(M){ const h = next(M); if(h){ M.hints++; const lk = M.locks[h.lock];   // 🧠 a think step: the 1st 💡 says what kind of puzzle · the 2nd gives the answer
    if(lk.think && lk.think.at.includes(lk.step)){ if(!lk.th){ lk.th = 1; h.think = lk.think.kind; } else lk.th = 2; }
    emit(M, {type: 'hint', lock: h.lock, v: h.v, k: h.k, think: h.think}); } return h; }
function pose(lk){   // the parts after the moves done: out (knob / pin / drawer pulled) · rot (quarter turns) · gem (dial gem at the top) · slid · flipped · held (plate) · twin · knocked · lev (bit mask of levers down)
  //   pb-r1b: tilted (the marble is in) · gear (the big gear's quarter) · notes (bars of the tune played) · mir (bit mask of mirrors turned)
  //   pb-r1d-a: shone · gog · heat (the sight is on) · keys (bit mask of keys pressed right) · nk (how many) · pb-r1e: g2 (the 2-finger move is done)
  const P = {zz: 0, g2: 0, out: 0, rot: 0, gem: 0, slid: 0, flipped: 0, held: 0, twin: 0, knocked: 0, lev: 0, pressed: 0, tilted: 0, gear: 0, notes: 0, mir: 0, shone: 0, gog: 0, heat: 0, keys: 0, nk: 0};
  lk.steps.slice(0, lk.step).forEach(s => { if(s.v === 'pull') P.out = 1; else if(s.v === 'push') P.out = 0; else if(s.v === 'turn'){ if(s.k !== undefined) P.gem = s.k; else P.rot++; }
    else if(s.v === 'slide') P.slid = 1; else if(s.v === 'flip') P.flipped = 1; else if(s.v === 'hold') P.held = 1; else if(s.v === 'twin') P.twin = 1;
    else if(s.v === 'knock') P.knocked = 1; else if(s.v === 'lever') P.lev |= 1 << s.k; else if(s.v === 'press') P.pressed = 1;
    else if(s.v === 'tilt') P.tilted = 1; else if(s.v === 'crank') P.gear = s.k; else if(s.v === 'chime') P.notes++; else if(s.v === 'mirror') P.mir |= 1 << s.k;
    else if(s.v === 'shine') P.shone = 1; else if(s.v === 'goggles') P.gog = 1; else if(s.v === 'heat') P.heat = 1; else if(s.v === 'ink' || s.v === 'warm' || s.v === 'gap'){ P.keys |= 1 << s.k; P.nk++; } else if(G2[lk.mod] === s.v) P.g2 = 1; else if(ZOO[s.v]) P.zz = 1; });   // 🦓 zz = the Zoo puzzle is solved
  return P;
}
// 🔴 which buttons a laser beam crosses right now (all but the safe one) · 🌡️ how warm each key glows (0 cold … 1 hottest = pressed last by the thief)
function beamed(lk){ const g = lk.steps.slice(lk.step).find(x => x.v === 'gap') || lk.steps.filter(x => x.v === 'gap').pop(), k = g ? g.k : -1, T = lk.think;
  const two = T && T.kind === 'logic' && lk.steps.indexOf(g) === T.at[0] ? T.decoy : -1;   // 🕵️ pb-r1e: the clue step — TWO buttons have no beam
  return [0, 1, 2, 3].map(j => j !== k && j !== two); }
function heatOf(lk){ const w = lk.steps.filter(x => x.v === 'warm').map(x => x.k), h = [0, 0, 0, 0]; w.forEach((k, i) => { h[k] = 0.35 + 0.65 * (i + 1) / w.length; }); return h; }
function inkOf(lk){ const w = lk.steps.filter(x => x.v === 'ink').map(x => x.k), n = [0, 0, 0, 0]; w.forEach((k, i) => { n[k] = i + 1; }); return n; }   // 🟣 the hidden number on each key (0 = none)
function wantLevers(lk){ return lk.steps.reduce((a, s) => s.v === 'lever' ? a | (1 << s.k) : a, 0); }   // 🎚️ the lamps that glow
function par(M){ return M.locks.reduce((a, l) => a + 8 + l.steps.length * 6 + (l.think ? 20 : 0), 0); }   // 🧠 + 20 s per think lock
function stars(M){ if(!M.cleared) return 0; return M.hints === 0 && M.wrong <= 3 && M.t <= par(M) ? 3 : (M.hints <= 1 && M.wrong <= 8) ? 2 : 1; }
function score(M){ const steps = M.locks.reduce((a, l) => a + (l.open ? l.steps.length : l.step), 0), opened = M.locks.filter(l => l.open).length;
  const fast = M.cleared ? Math.max(0, Math.round((par(M) - M.t) * 4)) : 0;
  return Math.max(0, Math.round((opened * 100 + steps * 40 + fast - M.hints * 30 - M.wrong * 5) * (M.L.mult || 1) * (M.L.sizeMult || 1))); }
// 🤖 node test: solve with the right moves; `slips` = how often a wrong move comes first (checks every wrong-move rule ends)
function simulate(L, seed, slips, only, think){
  const M = newBox({L, seed, only, think}), R = rng((seed || 1) * 31 + 7); let guard = 0;
  while(!M.over && guard++ < 5000){ const h = next(M); M.t += 1.5;
    if(R() < (slips || 0)){ const L0 = M.locks[h.lock], left = L0.steps.slice(L0.step).filter(s => s.v === h.v).map(s => s.k);
      const bad = h.v === 'lever' ? {v: 'lever', k: [0, 1, 2, 3].find(j => !(wantLevers(L0) >> j & 1))} : h.v === 'mirror' && L0.light.mirrors.some((q, j) => !left.includes(j)) ? {v: 'mirror', k: L0.light.mirrors.findIndex((q, j) => !left.includes(j))}
        : (h.v === 'ink' || h.v === 'gap' || h.v === 'warm' || (h.k !== undefined && (h.v === 'knock' || h.v === 'press'))) ? {v: h.v, k: (h.k + 1 + Math.floor(R() * 3)) % SIGHT_KEYS}
        : h.v === 'chime' ? {v: 'chime', k: (h.k + 1) % CHIME_NOTES.length} : h.v === 'crank' ? {v: 'crank', k: (h.k + 1) % 4} : h.v === 'press' ? {v: 'flip'} : {v: 'press'}; input(M, h.lock, bad); if(R() < 0.2) input(M, (h.lock + 1) % M.locks.length, {v: 'press'}); }
    else input(M, h.lock, {v: h.v, k: h.k}); tick(M, 0); takeEvents(M); }
  return M;
}
const BXE = {MAKERS, makerOf, ZPIC, FIN, FIN_ICON, PIN_MODS, finishers, tilesDist, TILE_PAR, lampPressB, lampGoal, ZOO, NB3, tilesDone, tilesTap, tilesHint, ringTurn, ringsHint, lampPress, lampsHint, clockSay, clockHint, scaleSum, scaleHint, makeZoo, G2, THINK_N, THINK_KINDS, LOGIC_ABC, thinkKind, logicOk, thinking, FACES, GEMS, GEM_NAMES, GEM_ICONS, KINDS, LEVERS, wantLevers, SIGHT_KEYS, beamed, heatOf, inkOf, CHIME_NOTES, ANY_ORDER, makeMaze, mazeOpen, mazeStep, makeLight, beam, bend, MOVE_ICON, MOVE_WORD, rng, slotsFor, newBox, input, tick, next, hint, pose, par, stars, score, takeEvents, simulate};
root.BXE = BXE; if(typeof module !== 'undefined' && module.exports) module.exports = BXE;
})(typeof window !== 'undefined' ? window : globalThis);
