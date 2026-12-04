
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const N = 8, CELL = 1.3, HALF = N * CELL / 2, SPEED = 4.1, JT = 0.55, STUN = 0.85, INV = 1.35, REACH = 0.74;
const DUR = [34, 36, 38, 40, 40, 42], WARN = [1.75, 1.5, 1.28, 1.08, 0.92, 0.8], GAP = [[2.5, 1.9], [2.2, 1.55], [1.95, 1.25], [1.75, 1.05], [1.55, 0.9], [1.45, 0.8]],
  FILL = [[0.1, 0.24], [0.12, 0.3], [0.14, 0.36], [0.17, 0.42], [0.2, 0.48], [0.22, 0.52]], KIND = ['pillow', 'fruit', 'snow'];
const cx = c => (c - N / 2 + 0.5) * CELL, cellOf = v => D.clamp(Math.floor(v / CELL + N / 2), 0, N - 1);
function setup(c){ const R = D.rng(c.seed), L = c.lvl, kind = c.kind || KIND[Math.floor(R() * 3)];
  const spots = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.6], [0, 1.6], [-1.6, 0], [1.6, 0]];
  const run = Array.from({length: c.n}, (_, i) => ({x: spots[i % 8][0] * 2.6, z: spots[i % 8][1] * 2.6, ix: 0, iz: 0, jt: -1, sl: 0, slcd: 0, stun: 0, inv: 0, hits: 0, lastHit: -1, out: false, outT: null, think: 0.5 + i * 0.2, tx: null, tz: null, yaw: 0, moving: false}));
  return {t: 0, L, R, kind, N, CELL, HALF, run, drops: [], next: 1.6, id: 1, dur: DUR[L], warn: WARN[L], events: [], hard: L === 5, humans: c.bots.map(b => !b)}; }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.stun <= 0 && P.sl <= 0){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.stun <= 0 && P.jt < 0){ P.sl = 0.45; P.slcd = 0.95; S.events.push({type: 'slide', i}); } }   /* 🛝 slide = a quick dash out of a ring */
const PATTERNS = ['scatter', 'line', 'cross', 'ring', 'aim', 'checker'];
function wave(S){ const R = S.R, p = S.t / S.dur, L = S.L, f = FILL[L][0] + (FILL[L][1] - FILL[L][0]) * p, want = Math.max(2, Math.round(f * N * N)), cells = new Set();
  const busy = new Set(S.drops.filter(d => !d.landed).map(d => d.c + d.r * N)), put = (c, r) => { if(c >= 0 && r >= 0 && c < N && r < N && !busy.has(c + r * N)) cells.add(c + r * N); };
  const pat = S.t < 4 ? 'scatter' : PATTERNS[Math.floor(R() * PATTERNS.length)];
  if(pat === 'line'){ const row = Math.floor(R() * N), byRow = R() < 0.5, gap = Math.floor(R() * N); for(let k = 0; k < N; k++) if(Math.abs(k - gap) > 0) byRow ? put(k, row) : put(row, k); if(S.L >= 3){ const r2 = (row + 3 + Math.floor(R() * 3)) % N; for(let k = 0; k < N; k++) if(k !== (gap + 4) % N) byRow ? put(k, r2) : put(r2, k); } }
  else if(pat === 'cross'){ const a = 1 + Math.floor(R() * (N - 2)), b = 1 + Math.floor(R() * (N - 2)); for(let k = 0; k < N; k++){ if(k !== b) put(a, k); if(k !== a) put(k, b); } }
  else if(pat === 'ring'){ const k0 = Math.floor(R() * 3); for(let k = k0; k < N - k0; k++){ put(k, k0); put(k, N - 1 - k0); put(k0, k); put(N - 1 - k0, k); } }
  else if(pat === 'aim'){ S.run.forEach(P => { if(P.out) return; const c = cellOf(P.x), r = cellOf(P.z); put(c, r); if(R() < 0.5) put(c + (R() < 0.5 ? 1 : -1), r); if(R() < 0.5) put(c, r + (R() < 0.5 ? 1 : -1)); }); }
  else if(pat === 'checker'){ const o = Math.floor(R() * 2); for(let r = 0; r < N; r++) for(let c = 0; c < N; c++) if((c + r + o) % 2 === 0 && R() < 0.75) put(c, r); }
  while(cells.size < want && cells.size < N * N * 0.6){ put(Math.floor(R() * N), Math.floor(R() * N)); if(R() < 0.02) break; }
  /* ⚖️ a way out always exists: never more than 60 % of the plaza at once (pending + new) */
  const cap = Math.floor(N * N * 0.6) - busy.size; let list = [...cells]; if(list.length > cap) list = D.shuffle(list, R).slice(0, Math.max(0, cap));
  list.forEach(k => { const c = k % N, r = (k / N) | 0, d = {id: S.id++, c, r, x: cx(c), z: cx(r), warnT: S.t, land: S.t + S.warn * (0.9 + R() * 0.2), landed: false, spin: R() * 6, tint: Math.floor(R() * 3)};
    S.drops.push(d); S.events.push({type: 'warn', id: d.id, c, r, land: d.land}); });
  const g = GAP[L][0] + (GAP[L][1] - GAP[L][0]) * p; S.next = S.t + g * (0.85 + R() * 0.3); }
function tick(S, dt){ S.t += dt; if(S.t >= S.next && S.t < S.dur - 1.2) wave(S);
  S.run.forEach((P, i) => { if(P.out) return; P.inv = Math.max(0, P.inv - dt); P.stun = Math.max(0, P.stun - dt);
    if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    let mx = P.ix, mz = P.iz, sp = SPEED; const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    P.slcd = Math.max(0, P.slcd - dt); if(P.sl > 0){ P.sl -= dt; mx = Math.sin(P.yaw); mz = Math.cos(P.yaw); sp = SPEED * 1.9; }
    if(P.stun > 0){ mx *= 0.15; mz *= 0.15; }
    P.moving = Math.hypot(mx, mz) > 0.08; if(P.moving && P.sl <= 0) P.yaw = Math.atan2(mx, mz);
    P.x = D.clamp(P.x + mx * sp * dt, -HALF + 0.3, HALF - 0.3); P.z = D.clamp(P.z + mz * sp * dt, -HALF + 0.3, HALF - 0.3); });
  for(const d of S.drops){ if(d.landed || S.t < d.land) continue; d.landed = true; d.landT = S.t; S.events.push({type: 'land', id: d.id, x: d.x, z: d.z, kind: S.kind});
    S.run.forEach((P, i) => { if(P.out || P.inv > 0) return; if(Math.abs(P.x - d.x) < REACH && Math.abs(P.z - d.z) < REACH){ P.hits++; P.lastHit = S.t; P.stun = STUN; P.inv = INV; S.events.push({type: 'hit', i, id: d.id});
      if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } } }); }
  S.drops = S.drops.filter(d => !d.landed || S.t - d.landT < 0.7); }
/* 🤖 bot: sees a ring after `react` s · steps to the nearest free spot (or a silly one when it slips) */
function danger(S, x, z, seen){ return S.drops.some(d => !d.landed && S.t - d.warnT >= seen && Math.abs(x - d.x) < REACH + 0.15 && Math.abs(z - d.z) < REACH + 0.15); }
function bot(S, i, dt){ const P = S.run[i], B = D.LEVELS[S.L].bot; if(P.out) return; P.think -= dt;
  if(P.think <= 0){ P.think = 0.18 + B.think * 0.25 * S.R();
    if(danger(S, P.x, P.z, B.react) || (P.tx === null && S.R() < 0.06)){ let best = null, bd = 1e9;
      if(S.R() < B.slip){ best = [cx(Math.floor(S.R() * N)), cx(Math.floor(S.R() * N))]; }
      else for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){ const x = cx(c), z = cx(r); if(danger(S, x, z, B.react)) continue; const dd = Math.hypot(x - P.x, z - P.z) + S.R() * 0.4; if(dd < bd){ bd = dd; best = [x, z]; } }
      if(best){ P.tx = best[0]; P.tz = best[1]; } }
    if(P.tx !== null && Math.hypot(P.tx - P.x, P.tz - P.z) < 0.15){ P.tx = P.tz = null; } }
  if(P.tx !== null){ const dx = P.tx - P.x, dz = P.tz - P.z, L = Math.hypot(dx, dz) || 1; input(S, i, {mx: dx / L * Math.min(1, L * 2), mz: dz / L * Math.min(1, L * 2)}); } else input(S, i, {mx: 0, mz: 0});
  if(S.R() < 0.002) input(S, i, {jump: true}); }
/* 🧪 careful auto-player = a bot that never slips and sees at once */
function auto(S, i){ const P = S.run[i]; if(P.out) return; if(danger(S, P.x, P.z, 0)){ let best = null, bd = 1e9;
    for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){ const x = cx(c), z = cx(r); if(danger(S, x, z, 0)) continue; const dd = Math.hypot(x - P.x, z - P.z); if(dd < bd){ bd = dd; best = [x, z]; } }
    P.tx = best ? best[0] : null; P.tz = best ? best[1] : null; }
  if(P.tx != null){ const dx = P.tx - P.x, dz = P.tz - P.z, L = Math.hypot(dx, dz); if(L < 0.1){ P.tx = P.tz = null; input(S, i, {mx: 0, mz: 0}); } else input(S, i, {mx: dx / L, mz: dz / L}); } else input(S, i, {mx: 0, mz: 0}); }
function done(S){ return S.t >= S.dur || S.run.every(P => P.out); }
function result(S){ const idx = S.run.map((P, i) => i), alive = idx.filter(i => !S.run[i].out).sort((a, b) => S.run[a].hits - S.run[b].hits), out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  const places = []; alive.forEach(i => { const g = places[places.length - 1]; if(g && S.run[g[0]].hits === S.run[i].hits) g.push(i); else places.push([i]); }); out.forEach(i => places.push([i]));
  return {places, falls: S.run.map(P => P.hits), perfect: S.run.map(P => !P.out && P.hits === 0)}; }
D.station('rain', {N, CELL, HALF, KIND, DUR, WARN, REACH, setup, input, tick, bot, auto, done, result, cx, cellOf, danger});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
