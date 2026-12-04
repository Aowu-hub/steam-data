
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
const LEVERS = 4;   // 🎚️ a lever row has 4 levers; 1–3 of them are wanted (their lamps glow)
const TIER_OF = [5, 7, 10, 12, 15, 20];   // locks per level → tier (when L.tier is not given)
const MOVE_ICON = {press: '👆', flip: '🎚️', slide: '↔️', turn: '🔄', pull: '⬆️', push: '⬇️', hold: '✊', twin: '✌️', knock: '🤜', lever: '🎚️'};
const MOVE_WORD = {press: 'Press it', flip: 'Flip the switch', slide: 'Slide the bolt across', turn: 'Turn it', pull: 'Pull it out', push: 'Push it back in',
  hold: 'Hold the plate down', twin: 'Press BOTH buttons together', knock: 'Knock on the odd tile', lever: 'Flip a lever under a glowing lamp'};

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
  let lastMod = ''; const tier = L.tier != null ? L.tier : Math.max(0, TIER_OF.indexOf(L.locks)), only = o.only && o.only.length ? o.only : null;
  const locks = order.map((s, i) => { let k = L.steps[0] + Math.floor(R() * (L.steps[1] - L.steps[0] + 1)); if(i === two) k = 2; if(i === 0) k = Math.min(k, L.steps[0]);
    const fit = KINDS[k].filter(x => (x[2] || 0) <= tier), want = only ? fit.filter(x => only.includes(x[0])) : [], base = want.length ? want : fit;   // `only` (test / 🧪 lab): just these modules when they fit
    const pool = base.filter(x => x[0] !== lastMod), pk = (pool.length ? pool : base)[Math.floor(R() * (pool.length || base.length))]; lastMod = pk[0];
    const levs = []; for(let j = 0; j < LEVERS; j++) levs.push(j); for(let j = levs.length - 1; j > 0; j--){ const x = Math.floor(R() * (j + 1)); [levs[j], levs[x]] = [levs[x], levs[j]]; }
    let gem = 0, lv = 0; const steps = pk[1].map(v => { if(v === 'lever*') return {v: 'lever', k: levs[lv++]};   // a lever row: which levers (lamps) are wanted — any order
      if(v !== 'turn*') return {v};   // a dial / safe turn: a NEW gem each time (never the one already at the top)
      let g = gem; while(g === gem) g = Math.floor(R() * GEMS.length); gem = g; return {v: 'turn', k: g}; });
    return {id: i, face: s.face, u: s.u, v: s.v, r: s.r, mod: pk[0], steps, step: 0, open: false}; });
  return {L, seed: o.seed, shape: o.shape || 'cube', locks, active: 0, t: 0, clock: L.clock ? L.clock * n : 0, wrong: 0, hints: 0, moves: 0, jams: 0, relocks: 0, over: false, cleared: false, ev: []};
}
function emit(M, e){ e.t = M.t; M.ev.push(e); }
function takeEvents(M){ const e = M.ev; M.ev = []; return e; }
function same(want, mv){ return want.v === mv.v && (want.k === undefined || want.k === mv.k); }   // a dial gem / a lever: the k must match too
function input(M, id, mv){
  if(M.over) return false; const lk = M.locks[id]; if(!lk) return false;
  if(lk.open){ return false; }
  if(id !== M.active){ M.jams++; emit(M, {type: 'jam', lock: id}); return false; }   // a covered lock: bonk (never a penalty — it tells you the order)
  M.moves++; let want = lk.steps[lk.step];
  if(want.v === 'lever' && mv.v === 'lever' && want.k !== mv.k){   // 🎚️ the wanted levers may go in any order: swap a later wanted one forward
    for(let j = lk.step + 1; j < lk.steps.length && lk.steps[j].v === 'lever'; j++) if(lk.steps[j].k === mv.k){ const t = lk.steps[j]; lk.steps[j] = want; lk.steps[lk.step] = t; want = t; break; } }
  if(same(want, mv)){ lk.step++; emit(M, {type: 'step', lock: id, i: lk.step, of: lk.steps.length, v: mv.v});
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
function hint(M){ const h = next(M); if(h){ M.hints++; emit(M, {type: 'hint', lock: h.lock, v: h.v, k: h.k}); } return h; }
function pose(lk){   // the parts after the moves done: out (knob / pin / drawer pulled) · rot (quarter turns) · gem (dial gem at the top) · slid · flipped · held (plate) · twin · knocked · lev (bit mask of levers down)
  const P = {out: 0, rot: 0, gem: 0, slid: 0, flipped: 0, held: 0, twin: 0, knocked: 0, lev: 0, pressed: 0};
  lk.steps.slice(0, lk.step).forEach(s => { if(s.v === 'pull') P.out = 1; else if(s.v === 'push') P.out = 0; else if(s.v === 'turn'){ if(s.k !== undefined) P.gem = s.k; else P.rot++; }
    else if(s.v === 'slide') P.slid = 1; else if(s.v === 'flip') P.flipped = 1; else if(s.v === 'hold') P.held = 1; else if(s.v === 'twin') P.twin = 1;
    else if(s.v === 'knock') P.knocked = 1; else if(s.v === 'lever') P.lev |= 1 << s.k; else if(s.v === 'press') P.pressed = 1; });
  return P;
}
function wantLevers(lk){ return lk.steps.reduce((a, s) => s.v === 'lever' ? a | (1 << s.k) : a, 0); }   // 🎚️ the lamps that glow
function par(M){ return M.locks.reduce((a, l) => a + 8 + l.steps.length * 6, 0); }
function stars(M){ if(!M.cleared) return 0; return M.hints === 0 && M.wrong <= 3 && M.t <= par(M) ? 3 : (M.hints <= 1 && M.wrong <= 8) ? 2 : 1; }
function score(M){ const steps = M.locks.reduce((a, l) => a + (l.open ? l.steps.length : l.step), 0), opened = M.locks.filter(l => l.open).length;
  const fast = M.cleared ? Math.max(0, Math.round((par(M) - M.t) * 4)) : 0;
  return Math.max(0, Math.round((opened * 100 + steps * 40 + fast - M.hints * 30 - M.wrong * 5) * (M.L.mult || 1) * (M.L.sizeMult || 1))); }
// 🤖 node test: solve with the right moves; `slips` = how often a wrong move comes first (checks every wrong-move rule ends)
function simulate(L, seed, slips, only){
  const M = newBox({L, seed, only}), R = rng((seed || 1) * 31 + 7); let guard = 0;
  while(!M.over && guard++ < 5000){ const h = next(M); M.t += 1.5;
    if(R() < (slips || 0)){ const bad = h.v === 'lever' ? {v: 'lever', k: [0, 1, 2, 3].find(j => !(wantLevers(M.locks[h.lock]) >> j & 1))} : h.v === 'press' ? {v: 'flip'} : {v: 'press'}; input(M, h.lock, bad); if(R() < 0.2) input(M, (h.lock + 1) % M.locks.length, {v: 'press'}); }
    else input(M, h.lock, {v: h.v, k: h.k}); tick(M, 0); takeEvents(M); }
  return M;
}
const BXE = {FACES, GEMS, GEM_NAMES, GEM_ICONS, KINDS, LEVERS, wantLevers, MOVE_ICON, MOVE_WORD, rng, slotsFor, newBox, input, tick, next, hint, pose, par, stars, score, takeEvents, simulate};
root.BXE = BXE; if(typeof module !== 'undefined' && module.exports) module.exports = BXE;
})(typeof window !== 'undefined' ? window : globalThis);
