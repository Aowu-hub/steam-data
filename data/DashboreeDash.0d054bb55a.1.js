
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const TY = 1.6, ZS = 9, SEG = 3.6, VMAX = 5.4, ACC = 16, JT = 0.62, JH = 1.15, PT = 1.0, PH = 2.0, PV = 6.6, FALLT = 1.3, LANE = 0.95;
const NSEG = [7, 8, 9, 10, 11, 12], GW = [1.1, 1.3, 1.5, 1.7, 1.9, 2.1], CAP = [46, 45, 44, 43, 42, 40], BSPD = [0.7, 0.76, 0.82, 0.86, 0.9, 0.94], PPER = [0, 0, 3.0, 2.6, 2.3, 2.0], AMP = 1.9, ROPE = 2.4;
const laneX = (i, n) => (i - (n - 1) / 2) * LANE;
function setup(c){ const R = D.rng(c.seed), L = c.lvl, obs = [], pool = L >= 2 ? ['gap', 'hurdle', 'pad', 'pillow', 'gap'] : ['gap', 'hurdle', 'pad', 'gap'];
  let s = 4.2, prev = null, pads = 0;
  for(let k = 0; k < NSEG[L]; k++){ let kind = pool[Math.floor(R() * pool.length)];
    if(kind === prev && kind !== 'gap') kind = 'gap'; if(kind === 'pad' && pads >= 2) kind = 'hurdle'; if(k === 0 && kind !== 'gap' && kind !== 'hurdle') kind = 'gap'; prev = kind;
    if(kind === 'gap'){ obs.push({k: 'gap', s0: s + 0.8, s1: s + 0.8 + GW[L] + R() * 0.3}); s += SEG; }
    else if(kind === 'hurdle'){ obs.push({k: 'hurdle', s: s + 1.5}); s += SEG; }
    else if(kind === 'pad'){ pads++; obs.push({k: 'pad', s0: s + 0.4, s1: s + 1.3}); obs.push({k: 'gap', big: true, s0: s + 1.7, s1: s + 1.7 + 3.4 + R() * 0.6}); s += SEG + 6.0; }
    else { obs.push({k: 'pillow', s: s + 1.6, per: PPER[L] * (0.9 + R() * 0.2), ph: R() * Math.PI * 2}); s += SEG; } }
  const sEnd = s + 1.0;
  const run = Array.from({length: c.n}, (_, i) => ({s: -0.6, lx: laneX(i, c.n), iz: 0, vz: 0, jt: -1, pad: false, st: 'run', ft: 0, fs: 0, rs: 0, stun: 0, inv: 0, falls: 0, bonks: 0, done: false, fin: null, out: false, outT: null, moving: false, plan: {}, sl: 0, slcd: 0}));
  return {t: 0, L, R, obs, sEnd, cap: CAP[L], run, TY, ZS, events: [], hard: L === 5, humans: c.bots.map(b => !b), lastHuman: null}; }
const pillowX = (o, t) => AMP * Math.sin(t / o.per * Math.PI * 2 + o.ph);
const jtOf = P => P.pad ? PT : JT;
function height(P){ if(P.jt < 0) return 0; const u = P.jt / jtOf(P); return Math.sin(u * Math.PI) * (P.pad ? PH : JH); }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out || P.done) return;
  if('mz' in o) P.iz = -o.mz;   /* the track runs along −z: stick "towards −z" = forward */
  if('fwd' in o) P.iz = o.fwd;
  if(o.jump && P.jt < 0 && P.st === 'run' && P.stun <= 0){ P.jt = 0; P.pad = false; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0 && P.st === 'run'){ P.sl = 0.35; P.slcd = 1.0; S.events.push({type: 'slide', i}); } }   /* 🛝 = a short burst of speed */
function fall(S, i, P, o){ P.st = 'fall'; P.ft = 0; P.fs = P.s; P.rs = o.s0 - 0.6; P.vz = 0; P.jt = -1; P.falls++; S.events.push({type: 'fall', i});
  if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } }
function tick(S, dt){ S.t += dt; const t = S.t;
  S.run.forEach((P, i) => { P.slcd = Math.max(0, P.slcd - dt);
    if(P.st === 'fall'){ P.ft += dt; if(P.ft >= FALLT){ P.st = 'run'; P.s = P.rs; P.inv = 0.5; } return; }
    if(P.out) return;
    if(P.done){ P.vz = Math.max(0, P.vz - ACC * 0.5 * dt); P.s = Math.min(P.s + P.vz * dt, S.sEnd + 2.4); P.moving = P.vz > 0.4; if(P.jt >= 0){ P.jt += dt; if(P.jt >= jtOf(P)) P.jt = -1; } return; }
    P.stun = Math.max(0, P.stun - dt); P.inv = Math.max(0, P.inv - dt);
    const air = P.jt >= 0, boost = P.sl > 0 ? 1.35 : 1, want = P.stun > 0 ? 0 : D.clamp(P.iz, -0.5, 1) * VMAX * boost, acc = air ? ACC * 0.6 : ACC;
    if(P.sl > 0) P.sl -= dt;
    P.vz += D.clamp(want - P.vz, -acc * dt, acc * dt);
    if(air){ P.jt += dt; if(P.jt >= jtOf(P)){ P.jt = -1; P.pad = false; } }
    const s0 = P.s; P.s = D.clamp(P.s + P.vz * dt, -1.4, S.sEnd + 3); P.moving = Math.abs(P.vz) > 0.4;
    const h = height(P);
    for(const o of S.obs){
      if(o.k === 'hurdle' && s0 < o.s - 0.3 && P.s >= o.s - 0.3 && h < 0.62){ P.s = o.s - 1.05; P.vz = 0; P.stun = 0.45; P.bonks++; S.events.push({type: 'bonk', i, by: 'hurdle'}); }
      if(o.k === 'pillow' && P.inv <= 0 && Math.abs(P.s - o.s) < 0.45 && Math.abs(pillowX(o, t) - P.lx) < 0.62 && h < 1.0){ P.s = o.s - 0.9; P.vz = 0; P.stun = 0.55; P.inv = 0.6; P.bonks++; S.events.push({type: 'bonk', i, by: 'pillow'}); } }
    if(P.jt < 0) for(const o of S.obs){
      if(o.k === 'pad' && P.s >= o.s0 && P.s <= o.s1){ P.jt = 0; P.pad = true; P.vz = Math.max(P.vz, PV); S.events.push({type: 'boing', i}); break; }
      if(o.k === 'gap' && P.s > o.s0 + 0.12 && P.s < o.s1 - 0.12){ fall(S, i, P, o); break; } }
    if(P.st === 'run' && P.s >= S.sEnd){ P.done = true; P.fin = t; S.events.push({type: 'finish', i}); if(S.humans[i]) S.lastHuman = t; } }); }
/* the next obstacle ahead of a runner */
function ahead(S, P){ for(const o of S.obs){ const e = o.k === 'gap' || o.k === 'pad' ? o.s1 : o.s + 0.5; if(e > P.s) return o; } return null; }
function crossT(P, D2, vmax){ const v = Math.max(0, P.vz), ta = Math.max(0, (vmax - v) / ACC), da = v * ta + ACC * ta * ta / 2; return D2 <= da ? (-v + Math.sqrt(v * v + 2 * ACC * D2)) / ACC : ta + (D2 - da) / vmax; }
function pillowSafe(S, o, P, vmax){ const go = crossT(P, o.s + 0.55 - P.s, vmax) * 1.25 + 0.05; for(let k = 0; k <= 10; k++){ const tt = S.t + go * k / 10; if(Math.abs(pillowX(o, tt) - P.lx) < 0.9) return false; } return true; }
/* 🤖 bot: runs at its level's speed, jumps with a timing error by level (a late jump = a fall), waits for the pillows (mostly) */
function think(S, i, err, spd, careful){ const P = S.run[i]; if(P.out || P.done || P.st !== 'run') return; const o = ahead(S, P); let fwd = spd;
  if(o){ const key = S.obs.indexOf(o);
    if(o.k === 'gap'){ const d = o.s0 - P.s; if(P.plan.k !== key){ P.plan = {k: key, at: 0.3 + err()}; } if(d <= P.plan.at && P.jt < 0 && !o.big) input(S, i, {jump: true}); }
    if(o.k === 'hurdle'){ const dc = o.s - 0.3 - P.s; if(P.plan.k !== key){ P.plan = {k: key, e: err() * 1.6}; } if(dc <= Math.max(0.46, P.vz * JT * 0.5) + P.plan.e && dc > -0.05 && P.jt < 0) input(S, i, {jump: true}); }
    if(o.k === 'pillow'){ const d = o.s - P.s; if(P.plan.k !== key) P.plan = {k: key, bold: !careful && S.R() < D.LEVELS[S.L].bot.slip * 0.6}; if(d > 0.5 && d < 1.7 && !P.plan.bold && !pillowSafe(S, o, P, spd * VMAX)) fwd = 0; } }
  input(S, i, {fwd}); }
function bot(S, i, dt){ const B = D.LEVELS[S.L].bot; think(S, i, () => (S.R() - 0.5) * 2 * B.slip * 1.4, BSPD[S.L], false); }
/* 🧪 careful auto-player: full speed, jumps on time, waits for every pillow */
function auto(S, i){ think(S, i, () => 0, 1, true); }
function done(S){ const t = S.t; if(t >= S.cap || S.run.every(P => P.done || P.out)) return true;
  const hs = S.run.filter((P, i) => S.humans[i]); return hs.length > 0 && hs.every(P => P.done || P.out) && t >= Math.max(...hs.map(P => P.fin || P.outT || 0)) + 6; }
function result(S){ const idx = S.run.map((_, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin), on = idx.filter(i => !S.run[i].done && !S.run[i].out).sort((a, b) => S.run[b].s - S.run[a].s),
    out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  return {places: fin.map(i => [i]).concat(on.map(i => [i]), out.map(i => [i])), falls: S.run.map(P => P.falls), perfect: S.run.map(P => P.done && !P.falls && !P.bonks)}; }
D.station('dash', {TY, ZS, SEG, VMAX, JT, JH, PV, PT, GW, NSEG, CAP, AMP, ROPE, setup, input, tick, bot, auto, done, result, laneX, pillowX, height, ahead});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🏃 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.dash = (function(){
'use strict';
const AX = 1, W = 4.4;
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const TY = S.TY, z = s => S.ZS - s, gaps = S.obs.filter(o => o.k === 'gap').map(o => [o.s0, o.s1]).sort((a, b) => a[0] - b[0]);
  /* 📖 db-r1a8 story (Story > origin > time > Why / How / When, then design) — 🏃 THE OLD PIER RACE:
     the fishermen's old pier is closed for repairs (some planks missing) · 🐧 Dash turned it into a race and the repair crew made it safe + bouncy:
     🕳️ a missing-plank gap = broken plank ends + cones, a foam ball pit below · 🚧 hurdle = the crew's striped sawhorse · 🟡 jump pad = the crew's springboard ·
     🛏️ swinging pillows airing on a rope under a repair crane · old sun-bleached planks across the run, pilings with barnacles + seaweed, rope rails + lanterns (morning). */
  /* 🎨 db-sc2 Soft Cel+ dress: the repair crew's yard on the sand at the pier start — spare plank stacks · a striped sawhorse · paint pots · lobster-pot stack ·
     coiled rope · a life ring on a post · 2 buoys (the crew that made the old pier safe + bouncy) · ?sc=0 = without */
  const YARD = []; { const PL = P.poolG && P.poolG('db-planks1', {}), SW = P.poolG && P.poolG('db-saw1', {}), PT = P.poolG && P.poolG('db-pots1', {}), z0 = z(-2.6) - 1.2;   /* 🧊 db-q3: 3DKit's plank stack · sawhorse · paint pots */
    if(PL && SW && PT) for(const sx of [-1, 1]){ const x = sx * (W / 2 + 2.4); YARD.push([PL, P.at(x, 0, z0 + 1.2)], [SW, P.at(x + sx * 1.6, 0, z0 - 0.4, 0.4 * sx)], [PT, P.at(x + sx * 0.2, 0, z0 + 3.1, sx > 0 ? 0 : Math.PI)]); } }
  if(window.DB_SC !== 0) root.add(P.merge([...YARD, [P.geoOf(b => { const z0 = z(-2.6) - 1.2;
    for(const sx of [-1, 1]){ const x = sx * (W / 2 + 2.4);
      if(!YARD.length) for(let q = 0; q < 4; q++) b.add(G.box, ['#E8C896', '#D4AE78', '#F0D3A6', '#DDB984'][q], M(x, 0.1 + q * 0.17, z0 + 1.2, 0, q * 0.06 * sx, 0, 0.9, 0.15, 2.6), 0.04);   /* spare planks */
      if(!YARD.length){ b.add(G.box, '#FFD23F', M(x + sx * 1.6, 0.75, z0 - 0.4, 0, 0.4 * sx, 0, 1.4, 0.16, 0.16)); for(const e of [-0.55, 0.55]) for(const f of [-1, 1]) b.add(G.box, '#3B3B4A', M(x + sx * 1.6 + e * Math.cos(0.4 * sx), 0.36, z0 - 0.4 - e * Math.sin(0.4 * sx) + f * 0.18, f * 0.35, 0.4 * sx, 0, 0.08, 0.78, 0.08));   /* 🚧 sawhorse */
      for(let q = 0; q < 3; q++) b.add(G.cyl8, ['#FF5DA2', '#39C6E8', '#7FD86B'][q], M(x - sx * 0.2 + q * 0.42 * sx, 0.18, z0 + 3.1, 0, 0, 0, 0.34, 0.36, 0.34)); }   /* paint pots */
      b.add(new T.TorusGeometry(0.42, 0.11, 6, 14), '#FFFFFF', M(x + sx * 1.3, 0.11, z0 + 2.6, Math.PI / 2, 0, 0)); b.add(new T.TorusGeometry(0.3, 0.09, 6, 12), '#E8D7AE', M(x + sx * 1.3, 0.28, z0 + 2.6, Math.PI / 2, 0, 0));   /* coiled rope */
      b.add(G.ico1, sx < 0 ? '#FF7A45' : '#FFC93C', M(x + sx * 3.2, 0.35, z0 + 0.6, 0, 0, 0, 0.7)); b.add(G.cyl6, '#FFFFFF', M(x + sx * 3.2, 0.82, z0 + 0.6, 0, 0, 0, 0.12, 0.4, 0.12)); }   /* buoys */
    for(let q = 0; q < 3; q++) for(let r = 0; r <= q % 2; r++) b.add(G.box, '#B07A45', M(-W / 2 - 4.4 + q * 0.95, 0.38 + r * 0.74, z0 + 2.2, 0, 0, 0, 0.82, 0.7, 0.82), 0.04);   /* lobster pots */
    b.add(G.cyl6, '#9A6A3E', M(W / 2 + 4.6, 0.9, z0 + 2.4, 0, 0, 0, 0.16, 1.8, 0.16)); b.add(new T.TorusGeometry(0.38, 0.12, 6, 14), '#FF4D6D', M(W / 2 + 4.6, 1.3, z0 + 2.27, 0, 0, 0)); }), at(0, 0, 0)]]));
  /* 🟫 the course: solid planks between the gaps · posts · rails · hurdles · pads · foam pits · pillow frames · start + finish (ONE merged mesh) */
  const course = P.merge([[P.geoOf(b => { const solids = []; let a = -2.6; gaps.forEach(([g0, g1]) => { solids.push([a, g0]); a = g1; }); solids.push([a, S.sEnd + 3.2]);
      const LC = ['#FFD166', '#FF8FB1', '#7FD8F2', '#B8E986'];
      solids.forEach(([s0, s1]) => { const L = s1 - s0, zc = z((s0 + s1) / 2); b.add(G.box, '#B07A45', M(0, TY - 0.2, zc, 0, 0, 0, W, 0.4, L), 0.03);
        const PW = ['#E8C896', '#DDB984', '#F0D3A6', '#D4AE78']; for(let p = s0 + 0.2, q = 0; p < s1 - 0.15; p += 0.42, q++){ const pl = Math.min(0.38, s1 - 0.05 - p);   /* planks ACROSS the run */
          b.add(G.box, PW[(q * 3 + Math.floor(s0)) % 4], M(((q * 7) % 3 - 1) * 0.04, TY + 0.01, z(p + pl / 2), 0, ((q * 5) % 3 - 1) * 0.01, 0, W - 0.04, 0.04, pl - 0.02), 0.04);
          if(q % 2 === 0) for(const nx of [-W / 2 + 0.25, W / 2 - 0.25]) b.add(G.box, '#6B5A4A', M(nx, TY + 0.033, z(p + pl / 2), 0, 0, 0, 0.05, 0.008, 0.05)); }
        for(const sx of [-1, 1]){ for(let p = s0 + 0.1; p < s1 + 0.01; p += Math.max(0.6, (s1 - s0 - 0.2) / Math.max(1, Math.round((s1 - s0) / 2.2)))){ b.add(G.cyl6, '#9A6A3E', M(sx * (W / 2 + 0.06), TY + 0.38, z(Math.min(p, s1 - 0.1)), 0, 0, 0, 0.11, 0.76, 0.11)); }   /* rope-rail posts */
          b.add(new T.CapsuleGeometry(0.03, Math.max(0.1, L - 0.3), 2, 6), '#E8D7AE', M(sx * (W / 2 + 0.06), TY + 0.66, zc, Math.PI / 2, 0, 0)); b.add(new T.CapsuleGeometry(0.025, Math.max(0.1, L - 0.3), 2, 6), '#E8D7AE', M(sx * (W / 2 + 0.06), TY + 0.36, zc, Math.PI / 2, 0, 0)); }
        for(let p = s0 + 0.4; p < s1 - 0.2; p += 2.4) for(const sx of [-1, 1]){ b.add(G.cyl8, '#8A5530', M(sx * (W / 2 - 0.3), (TY - 0.4) / 2 - 0.6, z(p), 0, 0, 0, 0.3, TY + 0.8, 0.3));
          b.add(G.cyl8, '#4E8A4A', M(sx * (W / 2 - 0.3), 0.35, z(p), 0, 0, 0, 0.34, 0.3, 0.34)); for(let q = 0; q < 3; q++) b.add(G.ico0, '#DAD3C2', M(sx * (W / 2 - 0.3) + Math.cos(q * 2.1) * 0.16, 0.7 + q * 0.18, z(p) + Math.sin(q * 2.1) * 0.16, 0, 0, 0, 0.06)); } });   /* seaweed band + barnacles */
      for(let st = 0; st < 4; st++) b.add(G.box, '#C9925A', M(0, (st + 0.5) * TY / 4 - 0.1, z(-2.6 - 0.45 * (st + 0.5)) + 0, 0, 0, 0, W, TY / 4 * (st + 1) * 0.9, 0.45));   /* 🪜 steps up at the start */
      gaps.forEach(([g0, g1]) => { for(const [se, dir] of [[g0, 1], [g1, -1]]){ for(let q = 0; q < 5; q++){ const len = 0.12 + ((q * 7 + Math.round(se * 3)) % 4) * 0.07; b.add(G.box, '#C9A574', M(-W / 2 + 0.44 + q * (W - 0.88) / 4, TY + 0.01, z(se + dir * len / 2), 0, 0, (q % 2 - 0.5) * 0.15, (W - 0.9) / 5, 0.04, len)); }   /* 🪵 broken plank ends */
          for(const sx of [-1, 1]){ const cz = z(se - dir * 0.3); b.add(new T.ConeGeometry(0.16, 0.42, 10), '#FF7A2F', M(sx * (W / 2 - 0.35), TY + 0.23, cz)); b.add(new T.CylinderGeometry(0.11, 0.13, 0.07, 10), '#FFFFFF', M(sx * (W / 2 - 0.35), TY + 0.25, cz)); b.add(G.box, '#FF7A2F', M(sx * (W / 2 - 0.35), TY + 0.03, cz, 0, 0, 0, 0.36, 0.04, 0.36)); } }   /* 🚧 cones */
        const zc = z((g0 + g1) / 2), L = g1 - g0; for(let q = 0; q < 6; q++) b.add(G.ico1, ['#FF9EC7', '#9FD3F5', '#FFE45C'][q % 3], M(((q % 3) - 1) * 1.4, 0.45, zc + ((q / 3 | 0) - 0.5) * L * 0.45, 0, q, 0, 1.5, 0.55, Math.max(0.9, L * 0.5))); });   /* 🛏️ the foam pit */
      S.obs.forEach(o => {
        if(o.k === 'hurdle'){ const hz = z(o.s); for(const sx of [-1, 1]) for(const lz of [-1, 1]) b.add(G.box, '#B07A45', M(sx * (W / 2 - 0.25), TY + 0.27, hz + lz * 0.12, lz * 0.35, 0, 0, 0.08, 0.6, 0.08));   /* 🚧 the crew's sawhorse: A-legs + a striped board */
          for(let q = 0; q < 8; q++) b.add(G.box, q % 2 ? '#FFFFFF' : '#FF4D4D', M(-W / 2 + 0.1 + (q + 0.5) * (W - 0.2) / 8, TY + 0.56, hz, 0, 0, 0, (W - 0.2) / 8, 0.18, 0.08)); b.add(G.box, '#B07A45', M(0, TY + 0.44, hz, 0, 0, 0, W - 0.4, 0.06, 0.06)); }
        if(o.k === 'pad'){ const zc = z((o.s0 + o.s1) / 2), L = o.s1 - o.s0 + 0.1;   /* 🟡 the crew's springboard: a yellow board on big coil springs, arrows painted on */
          for(const sx of [-0.35, 0.35]) for(const sz of [-0.3, 0.3]) for(let c2 = 0; c2 < 3; c2++) b.add(new T.TorusGeometry(0.11, 0.025, 4, 10), '#C9CED6', M(sx * (W - 0.6), TY + 0.04 + c2 * 0.06, zc + sz * L, Math.PI / 2, 0, 0));
          b.add(G.box, '#FFC93C', M(0, TY + 0.2, zc, 0, 0, 0, W - 0.5, 0.08, L), 0.04); b.add(G.box, '#E8A92B', M(0, TY + 0.15, zc, 0, 0, 0, W - 0.4, 0.04, L + 0.08));
          for(let q = 0; q < 3; q++) b.add(G.cone4, '#FF5A1F', M(0, TY + 0.25, zc + 0.25 - q * 0.25, -Math.PI / 2, Math.PI / 4, 0, 0.5, 0.25, 0.06)); }
        if(o.k === 'pillow'){ const pz = z(o.s); for(const sx of [-1, 1]){ b.add(G.box, '#F2B53A', M(sx * (W / 2 + 0.4), TY + 1.6, pz, 0, 0, 0, 0.18, 3.4, 0.18)); for(let q = 0; q < 5; q++) b.add(G.box, '#D89520', M(sx * (W / 2 + 0.4), TY + 0.3 + q * 0.65, pz, 0, 0, sx * 0.6, 0.04, 0.5, 0.2)); }   /* 🏗️ a repair crane gantry (yellow lattice) */
          b.add(G.box, '#F2B53A', M(0, TY + 3.3, pz, 0, 0, 0, W + 1.0, 0.2, 0.2)); b.add(new T.CylinderGeometry(0.06, 0.06, W + 1.0, 6), '#E8D7AE', M(0, TY + 3.17, pz, 0, 0, Math.PI / 2));
          for(const sx of [-1, 1]) b.add(G.box, '#FF5A1F', M(sx * (W / 2 + 0.4), TY + 3.45, pz, 0, 0, 0, 0.3, 0.1, 0.3)); } });
      b.add(G.box, '#FFFFFF', M(0, TY + 0.012, z(S.sEnd), 0, 0, 0, W, 0.03, 0.5)); for(let q = 0; q < 8; q++) b.add(G.box, '#1E2236', M(-W / 2 + (q + 0.5) * W / 8, TY + 0.02, z(S.sEnd) + (q % 2 ? 0.12 : -0.12), 0, 0, 0, W / 8, 0.03, 0.24));
    }), at(0, 0, 0)],
    [P.archG('#FF5DA2', '#FFC93C'), M(0, TY, z(-0.2), 0, 0, 0, 1.3, 1, 1)], [P.archG('#FFC93C', '#FF5DA2'), M(0, TY, z(S.sEnd), 0, 0, 0, 1.3, 1.1, 1)],
    ...(P.lanternG ? [[P.lanternG(), at(-W / 2 - 0.35, TY, z(-0.6))], [P.lanternG(), at(W / 2 + 0.35, TY, z(-0.6))], [P.lanternG(), at(-W / 2 - 0.35, TY, z(S.sEnd - 0.4))], [P.lanternG(), at(W / 2 + 0.35, TY, z(S.sEnd - 0.4))]] : []),   /* 🏮 pier lanterns */
    [P.flagG('#FF5DA2'), at(-W / 2 - 0.5, TY - 0.2, z(S.sEnd + 1.2))], [P.flagG('#39C6E8'), at(W / 2 + 0.5, TY - 0.2, z(S.sEnd + 1.2))]]);
  root.add(course);
  /* 🛏️ swinging pillows = ONE instanced layer (rope + pillow hang from the frame, origin = the pivot) */
  const pg = P.geoOf(b => { b.add(G.cyl6, '#F4F1EA', M(0, -0.95, 0, 0, 0, 0, 0.05, 1.9, 0.05)); b.add(G.ico1, '#FFFFFF', M(0, -ROPE_V, 0, 0, 0, 0, 1.0, 0.75, 0.5)); for(const s of [-1, 1]) for(const t2 of [-1, 1]) b.add(G.cone4, '#F2F2F8', M(s * 0.46, -ROPE_V + t2 * 0.3, 0, 0, 0, s * Math.PI / 2, 0.16, 0.2, 0.16)); b.add(G.box, '#FFB3C7', M(0, -ROPE_V, -0.26, 0, 0, 0, 0.5, 0.3, 0.02)); });
  const pills = K.instanced(pg, K.TOON, Math.max(1, S.obs.filter(o => o.k === 'pillow').length)); root.add(pills);
  pills.setMatrixAt(0, mat(T, 0, -40, 0, 0)); K.setCount(pills, 1);   /* 🔥 drawn once for K.warm */
  const fx = P.fx(200); root.add(fx.mesh);
  return {k, root, course, pills, fx, S}; }
const ROPE_V = 2.4;
let _M = null, _q, _v, _s, _e;
function mat(T, x, y, z, rz){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); } _q.setFromEuler(_e.set(0, 0, rz || 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); }
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.dash; let n = 0;
  S.obs.forEach(o => { if(o.k !== 'pillow') return; const px = E.pillowX(o, S.t), th = Math.asin(Math.max(-1, Math.min(1, px / ROPE_V))); V.pills.setMatrixAt(n++, mat(T, 0, S.TY + 3.3, S.ZS - o.s, th)); });
  if(n){ K.setCount(V.pills, n); V.pills.instanceMatrix.needsUpdate = true; } else K.setCount(V.pills, 0);
  V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.dash, h = E.height(P), z = s => S.ZS - s;
  const o = {x: AX + P.lx, y: S.TY + h, z: z(P.s), yaw: P.vz < -0.2 ? 0 : Math.PI, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.jt >= 0){ o.air = P.jt / (P.pad ? E.PT : E.JT); if(P.pad) o.spin = o.air * Math.PI * 2; }
  if(P.stun > 0){ o.pose = 'bend'; o.emo = '💫'; o.tx = Math.sin(P.stun * 20) * 0.1; }
  if(P.sl > 0){ o.lie = 0.3; }
  if(P.st === 'fall'){ const u = P.ft / 1.3; if(u < 0.4){ const v = u / 0.4; o.z = z(P.fs); o.y = S.TY - v * v * (S.TY - 0.55); o.pose = 'bend'; } else { const v = (u - 0.4) / 0.6; o.z = z(P.fs + (P.rs - P.fs) * v); o.y = 0.55 + (S.TY - 0.55) * v + Math.sin(v * Math.PI) * 1.8; o.air = v; } o.emo = '🤸'; }
  if(P.done){ o.pose = P.moving ? 'run' : 'wave'; if(t - (P.finT || 0) < 0) o.emo = '🏁'; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; o.y = 0.55; o.z = z(P.fs); }
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, P = S.run[e.i], z = s => S.ZS - s; if(!P) return;
  if(e.type === 'boing') fx.burst(P.lx, S.TY + 0.2, z(P.s), ['#FFC93C', '#FF5A1F', '#FFFFFF'], 10, {up: 3, spread: 0.8, life: 0.6, size: 0.1, g: 6});
  if(e.type === 'bonk') fx.burst(P.lx, S.TY + 1.3, z(P.s), ['#FFE45C', '#FFFFFF'], 8, {up: 1.6, spread: 0.7, life: 0.5, size: 0.09, g: 2});
  if(e.type === 'fall') fx.burst(P.lx, 0.7, z(P.s), ['#FF9EC7', '#9FD3F5', '#FFFFFF'], 10, {up: 2, spread: 1, life: 0.8, size: 0.14, g: 3, puff: true});
  if(e.type === 'finish') fx.burst(P.lx, S.TY + 2.2, z(S.sEnd), ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0'], 18, {up: 3.5, spread: 1.4, life: 1.1, size: 0.1, g: 5}); }
function trapFx(){}
/* 🎥 side-follow from +x (the course runs left → right on screen), high over the island props, leading where you run */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.6 ? 1.6 : aspect < 0.8 ? 1.3 : 1, lead = Math.max(-0.3, Math.min(1, P.vz / 5.4)) * 1.8 + 0.9, zc = S.ZS - (P.st === 'fall' ? P.fs : P.s) - lead;
  return {pos: [AX + 7.8 * up, S.TY + 3.9 * up, zc], look: [AX - 0.4, S.TY + 0.8, zc], fov: aspect < 0.8 ? 62 : 50}; }
function start(S, i){ const P = S.run[i]; return [AX + P.lx, S.TY, S.ZS + 0.6]; }
function exit(S){ return [AX + 4.2, 0.33, -9]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX};
})();
if(window.GameParts) GameParts.loaded('DashboreeDash', 'db-r1a8');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
