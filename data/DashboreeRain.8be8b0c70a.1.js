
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
D.station('rain', {solidR: 0.3, N, CELL, HALF, KIND, DUR, WARN, REACH, setup, input, tick, bot, auto, done, result, cx, cellOf, danger});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ---- 3D view — the same script block since db-r0b1 (a 📏 lazy part = ONE script) ---- */
/* ================= 🌧️ the 3D view ================= */
window.DBV = window.DBV || {};
DBV.rain = (function(){
'use strict';
const AX = 1, FALL = 0.55, H0 = 8.5;
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const N = S.N, CELL = S.CELL, half = S.HALF;
  /* 📖 db-r1a6 story (Story > origin > time > Why / How / When, then design) — ☁️ NIMBUS' PICNIC:
     every year the islanders hold a cloud-watching picnic; Nimbus, the friendly party cloud, floats down to join, gets too excited and drops what it
     scooped up on the way (pillows from its cloud-bed · fruit from the orchard · snowballs from Snow Cap). The blanket = Grandma's old patchwork quilt
     (its 8 × 8 patches ARE the grid · loved + mended with big cross-stitches) on the lawn · a soft fence of fat picnic cushions · baskets, a lemonade
     table and a teapot at the corners. Warning = real physics: a falling thing's SHADOW grows + darkens as it comes closer (a red ring only at the end). */
  const FAB = ['#FFC2D6', '#BDEBD6', '#FFE7A3', '#A8D8FF', '#D9C8FF', '#FFD3B8'], mended = new Set([9, 30, 45, 52]);
  const stage = P.merge([[P.geoOf(b => { b.add(G.box, '#7FC46A', M(0, 0.1, 0, 0, 0, 0, half * 2 + 3.2, 0.32, half * 2 + 3.2), 0.03);           /* the lawn */
      b.add(G.box, '#F6EEDF', M(0, 0.28, 0, 0, 0, 0, half * 2 + 0.5, 0.04, half * 2 + 0.5));                                                   /* quilt backing + border */
      b.add(G.box, '#E86A8F', M(0, 0.282, 0, 0, 0, 0, half * 2 + 0.3, 0.04, half * 2 + 0.3));
      for(let r = 0; r < N; r++) for(let c = 0; c < N; c++){ const x = (c - N / 2 + 0.5) * CELL, z = (r - N / 2 + 0.5) * CELL, id = r * N + c, col = FAB[(r * 3 + c * 2 + ((r + c) % 2) * 3) % FAB.length];
        b.add(G.box, col, M(x, 0.31, z, 0, 0, 0, CELL - 0.05, 0.04, CELL - 0.05), 0.02);
        const pat = (r * 5 + c * 7) % 4;
        if(pat === 1) for(let q = 0; q < 4; q++) b.add(new T.CylinderGeometry(0.07, 0.07, 0.012, 10), '#FFFFFF', M(x + (q % 2 - 0.5) * CELL * 0.45, 0.334, z + ((q >> 1) - 0.5) * CELL * 0.45));   /* polka dots */
        if(pat === 2) for(let q = 0; q < 3; q++) b.add(G.box, '#FFFFFF', M(x, 0.334, z + (q - 1) * CELL * 0.28, 0, 0, 0, CELL * 0.8, 0.01, 0.05));                                     /* stripes */
        if(pat === 3){ b.add(G.box, '#FFFFFF', M(x, 0.334, z, 0, Math.PI / 4, 0, 0.22, 0.01, 0.22)); }                                                                            /* a little diamond */
        if(mended.has(id)){ const mx = x + CELL * 0.27, mz = z + CELL * 0.27; b.add(G.box, '#B98AE0', M(mx, 0.336, mz, 0, 0.12, 0, 0.36, 0.014, 0.36)); for(const [ox, oz, w, d] of [[0, 0.2, 0.4, 0.03], [0, -0.2, 0.4, 0.03], [0.2, 0, 0.03, 0.4], [-0.2, 0, 0.03, 0.4]]) b.add(G.box, '#FFFFFF', M(mx + ox, 0.34, mz + oz, 0, 0.12, 0, w, 0.01, d)); }   /* 🧵 a mended corner patch (kept off the middle: nothing on the quilt may look like a warning) */
        for(let q = 0; q < 3; q++){ b.add(G.box, '#FFFFFF', M(x + CELL / 2 - 0.02, 0.333, z + (q - 1) * CELL * 0.3, 0, 0, 0, 0.025, 0.01, 0.14)); b.add(G.box, '#FFFFFF', M(x + (q - 1) * CELL * 0.3, 0.333, z + CELL / 2 - 0.02, 0, 0, 0, 0.14, 0.01, 0.025)); } }   /* running stitches */
      const e = half + 0.75, CC = ['#FF8FB1', '#7FD6C2', '#FFD36E', '#9CC8FF', '#C8A8FF'];
      for(let s2 = 0; s2 < 4; s2++) for(let k2 = 0; k2 < N; k2++){ const a = (k2 - N / 2 + 0.5) * CELL, x = s2 < 2 ? a : (s2 === 2 ? -e : e), z = s2 < 2 ? (s2 ? e : -e) : a, rot = s2 < 2 ? 0 : Math.PI / 2;   /* 🛋️ fat cushion fence */
        b.add(new T.SphereGeometry(0.5, 14, 8), CC[(k2 + s2) % CC.length], M(x, 0.5, z, 0, rot, 0, CELL * 0.9, 0.42, 0.7));
        b.add(new T.SphereGeometry(0.07, 8, 6), '#FFFFFF', M(x, 0.7, z, 0, rot, 0, 1, 0.6, 1)); }
      const basket = (x, z, ry) => { b.add(new T.CylinderGeometry(0.42, 0.34, 0.42, 12), '#C98A4B', M(x, 0.48, z, 0, ry, 0, 1.2, 1, 0.85)); b.add(new T.CylinderGeometry(0.4, 0.4, 0.05, 12), '#E85A5A', M(x, 0.7, z, 0, ry, 0, 1.2, 1, 0.85));
        b.add(new T.TorusGeometry(0.34, 0.04, 6, 14, Math.PI), '#8A5A35', M(x, 0.72, z, 0, ry, 0)); for(const [dx, cl] of [[-0.15, '#FF4D4D'], [0.12, '#FFD93B']]) b.add(new T.SphereGeometry(0.1, 8, 6), cl, M(x + dx, 0.78, z)); };
      basket(-e - 0.2, -e - 0.2, 0.6); basket(e + 0.2, e + 0.2, -0.4);
      const tx = e + 0.3, tz = -e - 0.3;                                                                                                  /* 🍋 lemonade table + jug + cups */
      b.add(new T.CylinderGeometry(0.55, 0.55, 0.06, 16), '#FFFFFF', M(tx, 0.85, tz)); b.add(G.cyl6, '#C98A4B', M(tx, 0.55, tz, 0, 0, 0, 0.12, 0.6, 0.12));
      b.add(new T.CylinderGeometry(0.13, 0.15, 0.32, 12), '#FFF2A6', M(tx - 0.12, 1.04, tz)); b.add(new T.SphereGeometry(0.05, 8, 6), '#FFD23F', M(tx - 0.12, 1.24, tz));
      for(const [dx, dz] of [[0.25, 0.1], [0.15, -0.28]]) b.add(new T.CylinderGeometry(0.06, 0.05, 0.12, 10), '#FF8FB1', M(tx + dx, 0.94, tz + dz));
      const px = -e - 0.25, pz = e + 0.25;                                                                                                /* 🫖 teapot on a cushion */
      b.add(new T.SphereGeometry(0.24, 14, 10), '#8FD3E8', M(px, 0.78, pz, 0, 0, 0, 1, 0.85, 1)); b.add(new T.CylinderGeometry(0.03, 0.05, 0.25, 6), '#8FD3E8', M(px + 0.25, 0.82, pz, 0, 0, -0.9));
      b.add(new T.TorusGeometry(0.11, 0.03, 4, 10), '#8FD3E8', M(px - 0.24, 0.8, pz)); b.add(new T.SphereGeometry(0.05, 8, 6), '#FFFFFF', M(px, 1.0, pz)); }), at(0, 0, 0)],
    [P.flagG('#FF5DA2'), at(-half - 1.3, 0.3, -half - 1.3)], [P.flagG('#39C6E8'), at(half + 1.3, 0.3, -half - 1.3)], [P.flagG('#FFC93C'), at(-half - 1.3, 0.3, half + 1.3)], [P.flagG('#7B5FE0'), at(half + 1.3, 0.3, half + 1.3)]]);
  root.add(stage);
  /* ☁️ the party cloud (one merged mesh) */
  const cloud = P.merge([[P.geoOf(b => { for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = 2.2 + (i % 3) * 1.1; b.add(G.ico1, i % 2 ? '#F4F7FB' : '#E3E9F2', M(Math.cos(a) * r, (i % 4) * 0.25, Math.sin(a) * r * 0.85, 0, 0, 0, 2.4 - (i % 3) * 0.3, 1.5, 2.1)); }
      b.add(G.ico1, '#FFFFFF', M(0, 0.6, 0, 0, 0, 0, 4.2, 2.2, 3.8)); b.add(G.ico1, '#2B3550', M(-0.8, 0.3, -2.1, 0, 0, 0, 0.3)); b.add(G.ico1, '#2B3550', M(0.8, 0.3, -2.1, 0, 0, 0, 0.3)); b.add(G.box, '#FF8FC8', M(0, -0.25, -2.05, 0, 0, 0, 0.6, 0.12, 0.1)); }), at(0, 0, 0)]]);
  cloud.position.set(0, H0 + 1.4, 0.6); root.add(cloud);
  /* 🛏️ 🍎 ❄️ drop items = ONE instanced layer of the run's kind */
  const kind = S.kind, pm = kind === 'pillow' && P.mg ? P.mg('props/pillow_a', 0.42) : null, ig = pm ? pm.clone().translate(0, -0.21, 0) : P.geoOf(b => {   /* 🗃️ db-r1a: the 3d-s1 pillow model (a centred copy — the view disposes its own geometries) */
    if(kind === 'pillow'){ b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.95, 0.38, 0.7)); for(const s of [-1, 1]) for(const t of [-1, 1]) b.add(G.cone4, '#F2F2F8', M(s * 0.45, 0, t * 0.32, 0, 0, s * Math.PI / 2, 0.16, 0.2, 0.16)); b.add(G.box, '#FFB3C7', M(0, 0.17, 0, 0, 0, 0, 0.5, 0.02, 0.3)); }
    else if(kind === 'fruit'){ b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.72)); b.add(G.cyl6, '#6B4A2E', M(0, 0.4, 0, 0, 0, 0.2, 0.05, 0.18, 0.05)); b.add(G.cone4, '#4CC25C', M(0.12, 0.42, 0, 0, 0, -0.9, 0.12, 0.26, 0.06)); }
    else { b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.7)); for(let i = 0; i < 5; i++) b.add(G.ico0, '#EAF4FF', M(Math.cos(i * 1.3) * 0.28, Math.sin(i * 2.1) * 0.22, Math.sin(i * 1.3) * 0.28, i, i, 0, 0.22)); } });
  const items = K.instanced(ig, K.TOON, 80); root.add(items);
  const rings = P.rings(80); root.add(rings.mesh);
  const blobs = P.blobs(90, root); if(blobs.mesh.parent !== root) root.add(blobs.mesh);
  const fx = P.fx(300); root.add(fx.mesh);
  return {k, root, stage, cloud, items, rings, blobs, fx, S}; }
let _M = null, _q, _v, _s, _C, _e;
function mat(T, x, y, z, rx, ry, sx, sy){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _C = new T.Color(); _e = new T.Euler(); }
  _q.setFromEuler(_e.set(rx || 0, ry || 0, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(sx, sy == null ? sx : sy, sx)); }
const TINT = {pillow: ['#FFFFFF', '#FFE3EE', '#E3F1FF'], fruit: ['#FF4D4D', '#FF9F1C', '#FFD93B'], snow: ['#FFFFFF', '#F4FAFF', '#EAF4FF']};
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T; let ni = 0, nr = 0, nb = 0;
  const soon = S.drops.some(d => !d.landed && d.land - S.t < FALL + 0.25 && d.land - S.t > FALL - 0.05), pf = V.puff = Math.max(soon ? 1 : 0, (V.puff || 0) - dt * 3);   /* ☁️ Nimbus puffs up just before it drops */
  V.cloud.scale.set(1 + pf * 0.08, 1 - pf * 0.06, 1 + pf * 0.08);
  V.cloud.position.x = Math.sin(t * 0.4) * 1.2; V.cloud.position.y = H0 + 1.4 + Math.sin(t * 1.3) * 0.15; V.cloud.rotation.y = Math.sin(t * 0.3) * 0.1;
  for(const d of S.drops){ const left = d.land - S.t;
    if(!d.landed){ const w = 1 - Math.max(0, left) / (d.land - d.warnT), pulse = 0.55 + 0.1 * Math.sin(t * 10 + d.id);
      V.blobs.put(nb++, d.x, 0.35, d.z, 0.5 + 0.7 * w, 0.4 + 0.6 * w); V.blobs.put(nb++, d.x, 0.351, d.z, 0.3 + 0.45 * w, 0.3 + 0.7 * w);   /* 🌑 the shadow grows + darkens as it falls closer (a soft rim + a darker core) */
      if(w > 0.3) V.rings.put(nr++, d.x, 0.36, d.z, pulse * (0.7 + 0.3 * w), w > 0.75 ? '#FF4D4D' : w > 0.5 ? '#FF9F1C' : '#FFD93B');   /* the ring joins in and turns red at the end */
      if(left < FALL){ const u = 1 - left / FALL, y = H0 - (H0 - 0.6) * u * u; V.items.setMatrixAt(ni, mat(T, d.x, y, d.z, d.spin + t * 3, d.spin, 1)); V.items.setColorAt(ni, _C.set(TINT[S.kind][d.tint])); ni++;
      } }
    else { const u = (S.t - d.landT) / 0.7, k = u < 0.12 ? u / 0.12 : 1, sy = u < 0.12 ? 1 - 0.35 * k : 0.65 + 0.3 * Math.min(1, (u - 0.12) / 0.2), shr = u > 0.6 ? Math.max(0.02, 1 - (u - 0.6) / 0.4) : 1;   /* 🛏️ a soft flump: squish, settle, then shrink away */
      V.items.setMatrixAt(ni, mat(T, d.x, 0.36 + 0.2 * sy * shr, d.z, 0, d.spin, (1 + (1 - sy) * 0.5) * shr, sy * shr)); V.items.setColorAt(ni, _C.set(TINT[S.kind][d.tint])); ni++; } }
  K.setCount(V.items, ni); V.items.instanceMatrix.needsUpdate = true; V.items.instanceColor.needsUpdate = true; V.rings.done(nr); V.blobs.done(nb); V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], o = {x: AX + P.x, y: 0.33, z: P.z, yaw: P.yaw, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.jt >= 0){ const u = P.jt / 0.55; o.air = u; o.y += Math.sin(u * Math.PI) * 0.45; }
  if(P.stun > 0){ const u = 1 - P.stun / 0.85; o.pose = 'bend'; o.tx = Math.sin(u * Math.PI) * 0.45; o.sq = 1 - Math.sin(u * Math.PI) * 0.18; o.emo = '💫'; }
  if(P.sl > 0){ o.pose = 'sit'; o.lie = 0.6; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; }
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx;
  if(e.type === 'land'){ const cols = {pillow: ['#FFFFFF', '#F4F4FA', '#FFE3EE'], fruit: ['#FF4D4D', '#FF9F1C', '#FFD93B', '#7BE05A'], snow: ['#FFFFFF', '#EAF4FF']}[S.kind];
    fx.burst(e.x, 0.5, e.z, cols, S.kind === 'pillow' ? 8 : 10, {up: S.kind === 'pillow' ? 1.5 : 2.6, spread: 1.4, life: S.kind === 'pillow' ? 1.1 : 0.6, size: S.kind === 'pillow' ? 0.16 : 0.09, g: S.kind === 'pillow' ? 1.2 : 9, puff: S.kind !== 'fruit'}); }
  if(e.type === 'hit'){ const P = S.run[e.i]; fx.burst(P.x, 1.3, P.z, ['#FFE45C', '#FFFFFF'], 10, {up: 2, spread: 1, life: 0.6, size: 0.1, g: 2}); } }
function trapFx(){}
/* 🎥 tilted top-down behind the runner, leading where it runs; upright phones pull back to keep the whole plaza */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.8 ? 1.35 : 1, lx = Math.sin(P.yaw) * (P.moving ? 0.9 : 0), lz = Math.cos(P.yaw) * (P.moving ? 0.9 : 0);
  return {pos: [AX + P.x * 0.55, 9.2 * up, P.z * 0.5 - 8.2 * up], look: [AX + P.x * 0.6 + lx, 0, P.z * 0.6 + 0.6 + lz], fov: aspect < 0.8 ? 60 : 50}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, 0.33, P.z]; }
function exit(S){ return [AX, 0.33, S.HALF + 1.2]; }
function dispose(V){ if(V.blobs && V.blobs.remove) V.blobs.remove(); if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX};
})();
if(window.GameParts) GameParts.loaded('DashboreeRain', 'db-r1a6');   /* 📏 db-r0b1: a lazy part of DashboreeParts (GameParts.need when a run needs it) */
