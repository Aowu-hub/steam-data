
(function(){
'use strict';
/* every pit is deep enough to save up 4 layers and clear them in one hit with the long piece standing up (Aowu 2026-12-23 19:39), so every bag holds an 'I'
   fall = seconds a row (0 = the crane waits for you) · saves = rescues when the pit is full (Infinity on Basic: they cost stars, not the game) */
const LEVELS = [
  {name: 'Basic', emoji: '🌱', w: 4, h: 11, fall: 0, goal: 4, saves: Infinity, lines: true, frame: true, hold: true, bag: ['dot', 'two', 'I3', 'L3', 'L3', 'I3', 'I']},
  {name: 'Junior', emoji: '🐣', w: 4, h: 12, fall: 2.4, goal: 5, saves: 2, lines: true, frame: true, hold: true, bag: ['two', 'I3', 'L3', 'L3', 'O', 'I', 'L']},
  {name: 'Intermediate', emoji: '🔦', w: 5, h: 13, fall: 1.8, goal: 6, saves: 1, lines: true, frame: true, hold: true, bag: ['I3', 'L3', 'two', 'I', 'O', 'T', 'L', 'S']},
  {name: 'Hard', emoji: '⚡', w: 5, h: 13, fall: 1.3, goal: 8, saves: 0, lines: true, frame: true, hold: true, bag: ['L3', 'two', 'I', 'O', 'T', 'L', 'S']},
  {name: 'Extreme', emoji: '🌋', w: 6, h: 15, fall: 0.95, goal: 8, saves: 0, lines: false, frame: true, hold: true, bag: ['L3', 'I', 'O', 'T', 'L', 'S', 'Y', 'R1', 'R2']},
  {name: 'Hardcore', emoji: '💀', w: 6, h: 15, fall: 0.7, goal: 10, saves: 0, lines: false, frame: false, hold: false, hardcore: true, bag: ['I', 'O', 'T', 'L', 'S', 'Y', 'R1', 'R2']}];
/* cells around the pivot [0, 0, 0], lying flat; Y R1 R2 stand up */
const PIECES = {dot: [[0, 0, 0]], two: [[0, 0, 0], [1, 0, 0]], I3: [[-1, 0, 0], [0, 0, 0], [1, 0, 0]], L3: [[0, 0, 0], [1, 0, 0], [0, 0, 1]],
  I: [[-1, 0, 0], [0, 0, 0], [1, 0, 0], [2, 0, 0]], O: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [1, 0, 1]], T: [[-1, 0, 0], [0, 0, 0], [1, 0, 0], [0, 0, 1]], L: [[-1, 0, 0], [0, 0, 0], [1, 0, 0], [-1, 0, 1]],
  S: [[-1, 0, 0], [0, 0, 0], [0, 0, 1], [1, 0, 1]], Y: [[0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]], R1: [[1, 0, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]], R2: [[0, 0, 1], [0, 0, 0], [1, 0, 0], [1, 1, 0]]};
const KEYS = Object.keys(PIECES), JOBS = ['volcano', 'moon', 'ice'], LAYER_PTS = [0, 100, 300, 500, 1200], LOOSE = 0.5, LOOSE_MOON = 1.5, LOOSE_MAX = 4;
/* ---------- turns: whole-number 3 × 3 matrices, row by row ---------- */
const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const mul = (a, b) => { const o = []; for(let r = 0; r < 3; r++) for(let c = 0; c < 3; c++) o.push(a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]); return o; };
const put = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];
const QUARTER = {x: [1, 0, 0, 0, 0, -1, 0, 1, 0], y: [0, 0, 1, 0, 1, 0, -1, 0, 0], z: [0, -1, 0, 1, 0, 0, 0, 0, 1]};
const quarter = (ax, n) => { let m = ID; for(let i = 0; i < ((n % 4) + 4) % 4; i++) m = mul(QUARTER[ax], m); return m; };
const TURNS = (() => { const seen = new Map(), q = [ID]; while(q.length){ const m = q.pop(), k = m.join(); if(seen.has(k)) continue; seen.set(k, m); ['x', 'y', 'z'].forEach(a => q.push(mul(QUARTER[a], m))); } return [...seen.values()].map(m => m.map(v => v + 0)); })();
/* the square-on turn nearest to any free turn (m = 9 numbers) */
const nearest = m => { let best = TURNS[0], top = -9; TURNS.forEach(t => { let s = 0; for(let i = 0; i < 9; i++) s += t[i] * m[i]; if(s > top + 1e-9){ top = s; best = t; } }); return best; };
/* where a turn may slide the piece when a wall or a block is in the way: nearest first, then up */
const KICKS = (() => { const l = []; for(let y = 0; y <= 2; y++) for(let x = -2; x <= 2; x++) for(let z = -2; z <= 2; z++) l.push([x, y, z]); return l.sort((a, b) => (Math.abs(a[0]) + Math.abs(a[2]) + a[1] * 1.5) - (Math.abs(b[0]) + Math.abs(b[2]) + b[1] * 1.5)); })();

function game(o){
  o = o || {}; const lvl = o.lvl || 0, L = LEVELS[lvl], W = L.w, H = L.h, job = JOBS.includes(o.job) ? o.job : 'volcano', own = lvl >= 2;
  let sd = Math.abs(Math.floor(o.seed || 1) * 48271) % 2147483647 || 1; const rnd = () => (sd = sd * 48271 % 2147483647) / 2147483647;
  const G = {lvl, L, W, H, job, vent: own && job === 'volcano' ? [rnd() < 0.5 ? 0 : W - 1, rnd() < 0.5 ? 0 : W - 1] : null, grid: new Map(), cur: null, held: null, usedHold: false, queue: [],
    layers: 0, score: 0, pieces: 0, saves: L.saves, savesUsed: 0, time: 0, fallAcc: 0, loose: 0, looseSum: 0, over: null};
  let ev = [], ids = 0; const say = (t, d) => ev.push(Object.assign({t}, d)), key = (x, y, z) => x + ',' + y + ',' + z;
  const full = W * W - (G.vent ? 1 : 0), looseFor = own && job === 'moon' ? LOOSE_MOON : LOOSE;
  G.at = (x, y, z) => G.grid.get(key(x, y, z)) || null;
  G.isVent = (x, z) => !!G.vent && G.vent[0] === x && G.vent[1] === z;
  const cellsOf = c => PIECES[c.k].map(p => { const q = put(c.R, p); return [q[0] + c.p[0], q[1] + c.p[1], q[2] + c.p[2]]; });
  const fits = c => cellsOf(c).every(([x, y, z]) => x >= 0 && x < W && z >= 0 && z < W && y >= 0 && !G.isVent(x, z) && !G.grid.has(key(x, y, z)));
  G.fits = fits; G.cells = c => cellsOf(c || G.cur);
  G.rowTime = () => !L.fall ? 0 : L.fall * Math.pow(0.9, Math.floor(G.layers / 3)) * (own && job === 'moon' ? 1.25 : 1);
  function next(){ while(G.queue.length < 4){ const b = L.bag.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } G.queue.push(...b); } return G.queue.shift(); }
  function spawn(k){ const c = {k, R: ID, p: [Math.floor((W - 1) / 2), H, Math.floor((W - 1) / 2)], id: ++ids}; if(!fits(c)) KICKS.some(d => { const e = Object.assign({}, c, {p: [c.p[0] + d[0], c.p[1] + d[1], c.p[2] + d[2]]}); if(fits(e)){ c.p = e.p; return true; } return false; });
    G.cur = c; G.fallAcc = 0; G.loose = 0; G.looseSum = 0; say('spawn', {k}); }
  const ready = () => !!G.cur && !G.over;
  G.move = (dx, dz) => { if(!ready()) return false; const c = Object.assign({}, G.cur, {p: [G.cur.p[0] + dx, G.cur.p[1], G.cur.p[2] + dz]}); if(!fits(c)){ say('bump', {dx, dz}); return false; } G.cur = c; G.loose = 0; say('move'); return true; };
  G.tryR = R => { if(!G.cur) return null; for(const d of KICKS){ const c = Object.assign({}, G.cur, {R, p: [G.cur.p[0] + d[0], G.cur.p[1] + d[1], G.cur.p[2] + d[2]]}); if(fits(c)) return c; } return null; };
  G.setR = R => { if(!ready()) return false; const c = G.tryR(R); if(!c){ say('noturn'); return false; } G.cur = c; G.loose = 0; say('turn'); return true; };
  G.turn = (ax, n) => ready() && G.setR(mul(quarter(ax, n), G.cur.R));
  G.ghost = c => { c = Object.assign({}, c || G.cur); c.p = c.p.slice(); for(;;){ const e = Object.assign({}, c, {p: [c.p[0], c.p[1] - 1, c.p[2]]}); if(!fits(e)) return c; c = e; } };
  G.drop = () => { if(!ready()) return false; const g = G.ghost(), d = G.cur.p[1] - g.p[1]; G.score += d * 2; G.cur = g; say('drop', {d}); lock(); return true; };
  G.hold = () => { if(!ready() || !L.hold || G.usedHold) return false; const k = G.cur.k, h = G.held; G.held = k; spawn(h || next()); G.usedHold = true; say('hold'); return true; };
  function count(y){ let n = 0; for(let x = 0; x < W; x++) for(let z = 0; z < W; z++) if(G.grid.has(key(x, y, z))) n++; return n; }
  G.count = count; G.full = full;
  function removeRows(rows){ const out = new Map(); G.grid.forEach((v, k) => { const [x, y, z] = k.split(',').map(Number); if(rows.includes(y)) return; out.set(key(x, y - rows.filter(r => r < y).length, z), v); }); G.grid = out; }
  /* 🧊 the melt water runs into the lowest layer that has a hole open to the sky and freezes there */
  function refreeze(){ for(let y = 0; y < H; y++){ const n = count(y); if(!n || n === full) continue; for(let x = 0; x < W; x++) for(let z = 0; z < W; z++){ if(G.grid.has(key(x, y, z))) continue; let open = true; for(let t = y + 1; t < H + 4; t++) if(G.grid.has(key(x, t, z))) open = false; if(open){ G.grid.set(key(x, y, z), {k: 'ice', id: ++ids}); say('refreeze', {c: [x, y, z]}); return true; } } } return false; }
  function lock(){ const cs = cellsOf(G.cur), c = G.cur; cs.forEach(p => G.grid.set(key(...p), {k: c.k, id: c.id})); G.pieces++; say('lock', {cells: cs, k: c.k}); G.cur = null; G.usedHold = false;
    let done = 0; for(let guard = 0; guard < 12; guard++){ const rows = []; for(let y = 0; y < H + 4; y++) if(count(y) === full) rows.push(y); if(!rows.length) break;
      say('layer', {rows, n: rows.length, grid: new Map(G.grid)}); removeRows(rows); done += rows.length; if(own && job === 'ice') rows.forEach(refreeze); }
    if(done){ G.layers += done; const p = LAYER_PTS[Math.min(4, done)] * (lvl + 1); G.score += p; say('points', {p, done}); if(G.layers >= L.goal){ finish('goal'); return; } }
    let high = false; G.grid.forEach((v, k) => { if(+k.split(',')[1] >= H) high = true; });
    if(high){ if(G.saves > 0){ G.saves--; G.savesUsed++; const n = Math.floor(H / 2), rows = []; for(let y = 0; y < n; y++) rows.push(y); removeRows(rows); say('rescue', {left: G.saves}); } else { finish('full'); return; } }
    spawn(next()); }
  function finish(why){ G.over = why; if(L.hardcore) G.score *= 3; say('over', {why}); }
  /* stars: no rescue = 3 · one or two = 2 · more = 1 · not finished = 0 */
  G.stars = () => G.over !== 'goal' ? 0 : G.savesUsed === 0 ? 3 : G.savesUsed <= 2 ? 2 : 1;
  G.step = dt => { if(!ready()) return; G.time += dt; const row = G.rowTime(); if(!row) return;
    const down = () => { const e = Object.assign({}, G.cur, {p: [G.cur.p[0], G.cur.p[1] - 1, G.cur.p[2]]}); return fits(e) ? e : null; };
    if(!down()){ G.loose += dt; G.looseSum += dt; G.fallAcc = 0; if(G.loose >= looseFor || G.looseSum >= LOOSE_MAX) lock(); return; }
    G.fallAcc += dt; while(G.cur && G.fallAcc >= row){ const e = down(); if(!e) break; G.cur = e; G.fallAcc -= row; say('fall'); } };
  G.events = () => { const e = ev; ev = []; return e; };
  spawn(next()); ev = []; return G; }
window.BlockDrop3DEngine = {LEVELS, PIECES, KEYS, JOBS, TURNS, ID, mul, put, quarter, nearest, game};
})();
