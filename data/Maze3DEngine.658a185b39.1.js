
(function(){
'use strict';
const LEVELS = [
  {name: 'Basic', emoji: '🌱', size: 7, braid: 0.08, stars: 0, blurb: 'A calm first walk · one tower'},
  {name: 'Junior', emoji: '🐣', size: 11, braid: 0.12, stars: 3, blurb: 'Twisty hedges · 3 stars to grab'},
  {name: 'Intermediate', emoji: '🔦', size: 15, braid: 0.15, stars: 3, blurb: 'First weather wave · run for a tower'},
  {name: 'Hard', emoji: '⚡', size: 19, braid: 0.22, stars: 3, blurb: 'Traps and waves'},
  {name: 'Extreme', emoji: '🌋', size: 23, braid: 0.25, stars: 3, blurb: 'Two waves mixed · crumbling towers'},
  {name: 'Hardcore', emoji: '💀', size: 25, braid: 0.25, stars: 3, hardcore: true, blurb: 'One wave on the open path ends it'}];
const SIZES = [{k: 'auto', icon: '🎚️', name: 'Level size'}, {k: 's', icon: '🟩', name: 'Small', n: 9}, {k: 'm', icon: '🟨', name: 'Medium', n: 13},
  {k: 'l', icon: '🟧', name: 'Large', n: 17}, {k: 'xl', icon: '🟥', name: 'Huge', n: 21}, {k: 'xxl', icon: '🟪', name: 'Giant', n: 25}];
/* 🎨 each theme = a different ink of Keeper Tam's map (pitch §1b Origin). c3-mz1 = 🐾 jungle hedges only; 🚀 space + 🐠 ocean come in c3-mz2 (pick ③) */
const THEMES3D = {jungle: {name: 'Jungle hedges', icon: '🐾', ready: true}, space: {name: 'Space station', icon: '🚀', ready: false}, ocean: {name: 'Coral reef', icon: '🐠', ready: false}};
const DIRS = [{dx: 0, dy: -1, b: 1, o: 4}, {dx: 1, dy: 0, b: 2, o: 8}, {dx: 0, dy: 1, b: 4, o: 1}, {dx: -1, dy: 0, b: 8, o: 2}];
const CELL_SEC = 1.0;   /* par: ≈ 1 s a 3 m cell at a kid's jog, turns included (2D = 0.33 s a square) */

function rng(seed){ let a = (seed >>> 0) || 1; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sizeMult = n => n <= 9 ? 1 : n <= 13 ? 1.25 : n <= 17 ? 1.5 : n <= 21 ? 1.75 : 2;
function towersFor(n){ return Math.max(1, Math.min(5, Math.round((n - 5) / 4))); }   /* 7 → 1 · 9 → 1 · 11 → 2 · 13 → 2 · 17 → 3 · 21 → 4 · 25 → 5 */
function levelFor(i, k){ const D = LEVELS[Math.max(0, Math.min(5, i | 0))], z = SIZES.find(s => s.k === k) || SIZES[0], n = z.n || D.size;
  return Object.assign({}, D, {size: n, towers: towersFor(n), mult: sizeMult(n), sizeKey: z.k}); }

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

/* one walk: maze + start (a corner) + goal (the farthest cell) + 🗼 towers ON the route + ⭐ stars in dead ends (worth a detour) */
function build(i, o){
  o = o || {}; const L = levelFor(i, o.size), n = L.size, seed = (o.seed >>> 0) || 1, rnd = rng(seed), pk = a => a[Math.floor(rnd() * a.length)];
  const walls = carve(n, L.braid, rnd), start = pk([0, n - 1, n * (n - 1), n * n - 1]);
  let r = bfs(n, walls, start), goal = 0; for(let c = 0; c < n * n; c++) if(r.dist[c] > r.dist[goal]) goal = c;
  const path = pathTo(r.prev, goal), onPath = new Set(path), special = new Set([start, goal]);
  /* 🗼 towers spread along the route (k of them at (j+1)/(k+1)), never on the start / goal or right next to another tower */
  const towers = []; for(let j = 0; j < L.towers; j++){ let at = Math.round(path.length * (j + 1) / (L.towers + 1)); at = Math.max(2, Math.min(path.length - 3, at));
    const c = path[at]; if(!special.has(c) && !towers.some(t => Math.abs(path.indexOf(t) - at) < 3)){ towers.push(c); special.add(c); } }
  /* ⭐ stars: dead ends off the route first, the farther from the route the better (a real detour), then any free cell */
  const cells = Array.from({length: n * n}, (_, c) => c), free = c => !special.has(c) && r.dist[c] > 0, stars = [];
  const off = c => { let d = 0, x = c; while(x !== -1 && !onPath.has(x)){ d++; x = r.prev[x]; } return d; };
  const dead = cells.filter(c => free(c) && !onPath.has(c) && openCount(walls, c) === 1).map(c => [c, off(c) + rnd() * 2]).sort((a, b) => b[1] - a[1]).map(a => a[0]);
  const rest = cells.filter(c => free(c) && !dead.includes(c)).sort(() => rnd() - 0.5);
  for(const c of dead.concat(rest)){ if(stars.length >= L.stars) break; if(!stars.some(s => near(n, s, c) < 3)){ stars.push(c); special.add(c); } }
  const lv = {lvlIdx: i | 0, L, n, walls, start, goal, path, pathLen: path.length, stars, towers, theme: THEMES3D[o.theme] && THEMES3D[o.theme].ready ? o.theme : 'jungle', seed};
  lv.par = par(lv); return lv;
}
const near = (n, a, b) => Math.abs(a % n - b % n) + Math.abs(((a / n) | 0) - ((b / n) | 0));
function par(lv){ return Math.round(lv.pathLen * CELL_SEC + 8 + lv.stars.length * 4); }
function rating(lv, secs){ const p = par(lv); return secs <= p ? 3 : secs <= p * 1.8 ? 2 : 1; }
/* 🏆 the 2D formula (level + stars + time under par, × 💀 3, × the size), on the 3D par */
function score(lv, o){ const L = lv.L, p = par(lv); return Math.round((200 * (lv.lvlIdx + 1) + (o.stars | 0) * 150 + Math.max(0, p * 1.8 - (o.secs || 0)) * 5) * (L.hardcore ? 3 : 1) * (L.mult || 1)); }
/* 🧪 fairness: goal + every tower + every star reachable from the start, towers on the route */
function check(lv){ const pr = [], r = bfs(lv.n, lv.walls, lv.start);
  if(r.dist[lv.goal] < 0) pr.push('goal not reachable');
  lv.towers.forEach(t => { if(r.dist[t] < 0) pr.push('tower ' + t + ' not reachable'); if(!lv.path.includes(t)) pr.push('tower ' + t + ' off the route'); });
  lv.stars.forEach(s => { if(r.dist[s] < 0) pr.push('star ' + s + ' not reachable'); });
  if(lv.towers.length < 1) pr.push('no tower');
  return pr; }

window.Maze3DEngine = {version: 'c3-mz1', LEVELS, SIZES, THEMES3D, DIRS, CELL_SEC, rng, sizeMult, towersFor, levelFor, carve, bfs, pathTo, openCount, stepFrom, build, par, rating, score, check};
})();
