
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const KINDS = {
  bubble:   {icon: '🫧', name: 'Bubble burst',    sec: 2.0, back: true,  sound: 'pop'},
  slime:    {icon: '🟢', name: 'Sticky slime',    sec: 2.0},
  stinky:   {icon: '🤢', name: 'Stinky cloud',    sec: 2.3},
  trapdoor: {icon: '🕳️', name: 'Trapdoor',        sec: 2.0, back: true},
  banana:   {icon: '🍌', name: 'Banana skin',     sec: 1.6, slide: 2},
  spring:   {icon: '🌀', name: 'Spring',          sec: 1.7, back: true},
  ice:      {icon: '🧊', name: 'Ice tile',        sec: 1.6},
  whoopee:  {icon: '💨', name: 'Whoopee cushion', sec: 1.6},
  confetti: {icon: '🎊', name: 'Confetti pop',    sec: 2.0},
  tickle:   {icon: '🐙', name: "Wobbles' tickle", sec: 2.0}};
const ROWS = [6, 6, 8, 8, 10, 10], CAP = [80, 70, 65, 60, 60, 55], HOP = 0.42, LANES = 4;
function setup(c){ const R = D.rng(c.seed), L = c.lvl, rows = ROWS[L], two = L === 0, kinds = c.kinds || D.shuffle(Object.keys(KINDS), R).slice(0, 4);
  const tiles = []; let prev = -1;
  for(let r = 0; r < rows; r++){ let a = Math.floor(R() * LANES); if(a === prev && R() < 0.6) a = (a + 1 + Math.floor(R() * 3)) % LANES; prev = a;
    let b = -1; if(two){ b = (a + 1 + Math.floor(R() * 3)) % LANES; }
    tiles.push(Array.from({length: LANES}, (_, l) => ({real: l === a || l === b, kind: null, mark: 0}))); }
  tiles.forEach(row => row.forEach(T => { if(!T.real) T.kind = kinds[Math.floor(R() * kinds.length)]; }));
  const run = Array.from({length: c.n}, (_, i) => ({row: -1, lane: i % LANES, aim: i % LANES, st: 'idle', t0: 0, until: 0, from: null, to: null, trap: null, done: false, fin: null, best: -1, bestT: 0, fakes: 0, hops: 0, think: 0.6 + i * 0.25, ghost: false}));
  return {t: 0, L, R, rows, lanes: LANES, tiles, kinds, run, cap: CAP[L], back: L >= 2, events: [], hop: HOP, humans: c.bots.map(b => !b), lastHuman: null}; }
function realLanes(S, r){ return S.tiles[r].map((T, l) => T.real ? l : -1).filter(l => l >= 0); }
function input(S, i, o){ const P = S.run[i]; if(!P || P.done) return;
  if('aim' in o) P.aim = D.clamp(o.aim | 0, 0, LANES - 1);
  if(o.hop && P.st === 'idle'){ const to = {row: P.row + 1, lane: P.aim}; P.st = 'hop'; P.t0 = S.t; P.from = {row: P.row, lane: P.lane}; P.to = to; P.hops++;
    S.events.push({type: 'hop', i, from: P.from, to, land: S.t + HOP}); } }
function land(S, i){ const P = S.run[i], to = P.to;
  if(to.row >= S.rows){ P.row = S.rows; P.lane = to.lane; P.st = 'done'; P.done = true; P.fin = S.t; P.best = S.rows; P.bestT = S.t; S.events.push({type: 'finish', i, t: S.t}); if(S.humans[i]) S.lastHuman = S.t; return; }
  const Tl = S.tiles[to.row][to.lane];
  if(Tl.real){ P.row = to.row; P.lane = to.lane; P.st = 'idle'; if(!P.ghost && Tl.mark !== 1){ Tl.mark = 1; S.events.push({type: 'mark', row: to.row, lane: to.lane, real: true}); }
    if(P.row > P.best){ P.best = P.row; P.bestT = S.t; } S.events.push({type: 'land', i, row: to.row, lane: to.lane, real: true}); return; }
  const K = KINDS[Tl.kind], back = !!K.back && S.back; P.fakes++;
  if(!P.ghost && Tl.mark !== -1){ Tl.mark = -1; S.events.push({type: 'mark', row: to.row, lane: to.lane, real: false, kind: Tl.kind}); }
  let ret = P.from; if(back) ret = {row: -1, lane: i % LANES};
  else if(K.slide){ const r = P.from.row - (K.slide - 1); ret = r < 0 ? {row: -1, lane: P.from.lane} : {row: r, lane: realLanes(S, r)[0]}; }
  P.st = 'trap'; P.trap = {kind: Tl.kind, t0: S.t, until: S.t + K.sec, back, at: {row: to.row, lane: to.lane}, ret};
  S.events.push({type: 'trap', i, kind: Tl.kind, back, row: to.row, lane: to.lane}); }
function tick(S, dt){ S.t += dt;
  S.run.forEach((P, i) => { if(P.st === 'hop' && S.t >= P.t0 + HOP) land(S, i);
    else if(P.st === 'trap' && S.t >= P.trap.until){ P.row = P.trap.ret.row; P.lane = P.trap.ret.lane; P.aim = P.lane; P.st = 'idle'; P.trap = null; S.events.push({type: 'recover', i}); } }); }
/* 🤖 bot: known ✅ in the next row → take it (unless it slips) · else a tile nobody has tried · watches a hopping runner first sometimes */
function bot(S, i, dt){ const P = S.run[i], B = S.L !== undefined ? D.LEVELS[S.L].bot : {think: 0.8, slip: 0.2}; if(P.done || P.st !== 'idle') return;
  P.think -= dt; if(P.think > 0) return; P.think = B.think * (0.7 + S.R() * 0.6);
  const r = P.row + 1; if(r >= S.rows){ input(S, i, {aim: P.lane, hop: true}); return; }
  const row = S.tiles[r], known = row.map((T, l) => T.mark === 1 ? l : -1).filter(l => l >= 0), fresh = row.map((T, l) => T.mark === 0 ? l : -1).filter(l => l >= 0);
  if(!known.length && S.R() < 0.35 && S.run.some((Q, j) => j !== i && Q.st === 'hop' && Q.to && Q.to.row === r)){ P.think = 0.35; return; }   /* 👀 wait and watch */
  let lane; const slip = S.R() < B.slip;
  if(known.length && !slip) lane = known[Math.floor(S.R() * known.length)];
  else if(fresh.length && !slip) lane = fresh[Math.floor(S.R() * fresh.length)];
  else lane = Math.floor(S.R() * LANES);
  input(S, i, {aim: lane, hop: true}); }
/* 🧪 careful auto-player (tests): uses the marks, then the truth one try in 3 (so it still meets traps) */
function auto(S, i){ const P = S.run[i]; if(P.done || P.st !== 'idle') return; const r = P.row + 1; if(r >= S.rows){ input(S, i, {aim: P.lane, hop: true}); return; }
  const row = S.tiles[r]; let lane = row.findIndex(T => T.mark === 1); if(lane < 0){ const fresh = row.map((T, l) => T.mark === 0 ? l : -1).filter(l => l >= 0); lane = S.R() < 0.34 ? row.findIndex(T => T.real) : fresh[Math.floor(S.R() * fresh.length)]; }
  input(S, i, {aim: lane, hop: true}); }
function done(S){ if(S.t >= S.cap) return true; if(S.run.every(P => P.done)) return true;
  const hum = S.run.filter((P, i) => S.humans[i]); if(hum.length && hum.every(P => P.done) && S.t - S.lastHuman > 6) return true; return false; }
function result(S){ const idx = S.run.map((P, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin),
    rest = idx.filter(i => !S.run[i].done).sort((a, b) => S.run[b].best - S.run[a].best || S.run[a].bestT - S.run[b].bestT);
  const places = []; fin.forEach(i => places.push([i]));
  rest.forEach(i => { const g = places[places.length - 1], j = g && g[0]; if(g && !S.run[j].done && S.run[j].best === S.run[i].best && Math.abs(S.run[j].bestT - S.run[i].bestT) < 1e-6) g.push(i); else places.push([i]); });
  return {places, falls: S.run.map(P => P.fakes), perfect: S.run.map(P => P.done && P.fakes === 0)}; }
D.station('tiles', {KINDS, ROWS, CAP, HOP, LANES, setup, input, tick, bot, auto, done, result, realLanes});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
