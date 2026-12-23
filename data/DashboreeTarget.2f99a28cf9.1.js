
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const CZ = -4.2, SX = [-5.4, -0.6, 4.2], SR = 1.35, X0 = -9.6, XMAX = 9, SPEED = 4.6, CAP = 45, RELOAD = 1.0, JT = 0.5, NUD = 0.6, MET = 1.5, AFTER = 6;
const KITS = {bow: {icon: '🏹', name: 'Bow', dmin: 3, dmax: 12.5, peak: 0.7, tf: 0.03}, lance: {icon: '🔱', name: 'Lance', dmin: 3, dmax: 11, peak: 2.0, tf: 0.06}, ball: {icon: '⚽', name: 'Ball', dmin: 2.5, dmax: 10.5, peak: 1.1, tf: 0.06},
  disc: {icon: '🥏', name: 'Frisbee', dmin: 3, dmax: 12, peak: 1.3, tf: 0.07}, water: {icon: '💦', name: 'Water balloon', dmin: 2, dmax: 9.5, peak: 2.8, tf: 0.08}}, KK = Object.keys(KITS);
const DIST = [[4.5, 6], [4.5, 7], [5, 8], [5, 8.5], [5.5, 9], [5.5, 9]], TR = [1.25, 1.15, 1.05, 0.95, 0.88, 0.82], MOVE = [0, 0, 0, 1.3, 1.7, 2.0], ANG = 0.6;
/* a target's spot at time t (it slides side to side from ⚡ Hard) */
function tgtAt(S, k, t){ const g = S.tg[k]; return [g.x + (g.amp ? Math.sin(t * g.w + g.ph) * g.amp : 0), g.z]; }
function setup(c){ const R = D.rng(c.seed), L = c.lvl, kits = D.shuffle(KK, R).slice(0, 3);
  const tg = SX.map((sx, k) => { const K = KITS[kits[k]], amp = MOVE[L] ? MOVE[L] * (0.75 + R() * 0.25) : 0, lo = Math.max(DIST[L][0], K.dmin + 1), hi = Math.min(DIST[L][1], K.dmax - 1.4 - amp * 0.6), d = lo + R() * (hi - lo), a = (R() * 2 - 1) * ANG;   /* ⚖️ room for the ring + the slide */
    return {x: sx + Math.sin(a) * d, z: CZ + Math.cos(a) * d, d, amp, w: (1.1 + R() * 0.35) * (kits[k] === 'water' ? 0.75 : 1), ph: R() * 6}; });
  const run = Array.from({length: c.n}, (_, i) => ({x: X0 + (i % 2) * 0.6, z: CZ + (i - (c.n - 1) / 2) * 0.55, ix: 0, iz: 0, sx: 0, sy: 0, yaw: Math.PI / 2, moving: false, jt: -1,
    hits: 0, misses: 0, done: false, fin: null, rl: 0, pull: null, flying: false, thr: 0, think: 0.5 + i * 0.2, plan: null, out: false}));
  return {t: 0, L, R, CZ, SX, SR, kits, tg, run, shots: [], cap: CAP, events: [], hard: L === 5, humans: c.bots.map(b => !b), endT: null}; }
const atSpot = (S, P) => !P.done && Math.hypot(P.x - S.SX[P.hits], P.z - S.CZ) <= SR;
/* auto aim = straight at the target now; the kid's stick steers ± NUD rad · power 0..1 = kit range */
function aimYaw(S, P){ const g = tgtAt(S, P.hits, S.t); return Math.atan2(g[0] - P.x, g[1] - P.z); }
const meter = (S, i) => { const u = ((S.t + i * 0.37) / MET) % 2; return u < 1 ? u : 2 - u; };   /* the swinging power ring (0 → 1 → 0) */
const distOf = (kit, pow) => KITS[kit].dmin + D.clamp(pow, 0, 1) * (KITS[kit].dmax - KITS[kit].dmin), tfOf = (kit, d) => 0.32 + d * KITS[kit].tf;
function land(S, P, pow, nud){ const kit = S.kits[P.hits], d = distOf(kit, pow), y = aimYaw(S, P) + D.clamp(nud, -NUD, NUD); return {x: P.x + Math.sin(y) * d, z: P.z + Math.cos(y) * d, d, yaw: y, tf: tfOf(kit, d)}; }
function shoot(S, i, pow, nud){ const P = S.run[i]; if(!atSpot(S, P) || P.flying || P.rl > 0) return false; const k = P.hits, kit = S.kits[k], L = land(S, P, pow, nud);
  P.flying = true; P.thr = 0.45; P.yaw = L.yaw; S.shots.push({i, k, kit, x0: P.x, z0: P.z, x1: L.x, z1: L.z, t0: S.t, tf: L.tf, peak: KITS[kit].peak + L.d * 0.08, pow});
  S.events.push({type: 'throw', i, kit, pow}); return true; }
function input(S, i, o){ const P = S.run[i]; if(!P || P.done) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if('sy' in o){ const was = P.pull; P.sx = o.sx || 0; P.sy = o.sy || 0;
    if(atSpot(S, P) && !P.flying && P.rl <= 0 && P.sy > 0.3){ P.pull = {pow: D.clamp((P.sy - 0.3) / 0.65, 0, 1), nud: -P.sx * NUD, t: was ? was.t : S.t}; }   /* 🕹️ pull back = power, sideways = steer (slingshot: pull left → aim right) */
    else if(was && P.sy < 0.15){ P.pull = null; if(S.t - was.t >= 0.1) shoot(S, i, was.pow, was.nud); }
    else if(was && !atSpot(S, P)) P.pull = null; }
  if(o.jump || o.act){ if(atSpot(S, P) && !P.flying && P.rl <= 0){ shoot(S, i, meter(S, i), -(P.sx || 0) * NUD); }
    else if(o.jump && P.jt < 0){ P.jt = 0; S.events.push({type: 'jump', i}); } } }
function tick(S, dt){ S.t += dt; const t = S.t;
  for(let s = S.shots.length - 1; s >= 0; s--){ const H = S.shots[s]; if(t < H.t0 + H.tf) continue; S.shots.splice(s, 1); const P = S.run[H.i], g = tgtAt(S, H.k, t), hit = Math.hypot(H.x1 - g[0], H.z1 - g[1]) <= TR[S.L];
    P.flying = false;
    if(hit && P.hits === H.k){ P.hits++; S.events.push({type: 'bull', i: H.i, k: H.k, x: H.x1, z: H.z1}); if(P.hits >= 3){ P.done = true; P.fin = t; S.events.push({type: 'finish', i: H.i}); } else S.events.push({type: 'spot', i: H.i, k: P.hits, kit: S.kits[P.hits]}); }
    else { P.misses++; P.rl = RELOAD * (S.hard ? 1.6 : 1); S.events.push({type: 'miss', i: H.i, x: H.x1, z: H.z1, kit: H.kit}); } }
  S.run.forEach((P, i) => { P.rl = Math.max(0, P.rl - dt); P.thr = Math.max(0, P.thr - dt); if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    if(P.done){ P.moving = false; return; }
    if(P.pull || P.flying || (atSpot(S, P) && P.thr > 0)){ P.moving = false; if(atSpot(S, P)) P.yaw = aimYaw(S, P) + (P.pull ? P.pull.nud : 0); return; }
    let mx = P.ix, mz = P.iz; const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    P.moving = m > 0.08; if(P.moving) P.yaw = Math.atan2(mx, mz);
    P.x = D.clamp(P.x + mx * SPEED * dt, X0 - 0.4, XMAX); P.z = D.clamp(P.z + mz * SPEED * dt, CZ - 1.5, CZ + 1.5);
    if(atSpot(S, P) && !P.moving) P.yaw = aimYaw(S, P); });
  if(S.endT == null){ const hum = S.run.filter((P, i) => S.humans[i]); if(hum.length && hum.every(P => P.done)) S.endT = Math.max(...hum.map(P => P.fin)) + AFTER; } }
/* the exact throw for a target (moving targets: aim where it will be) → {pow, nud} or null (out of reach) */
function solve(S, i){ const P = S.run[i], k = P.hits, kit = S.kits[k]; let best = null;
  for(let it = 0, tl = 0.6; it < 6; it++){ const g = tgtAt(S, k, S.t + tl), d = Math.hypot(g[0] - P.x, g[1] - P.z), pow = (d - KITS[kit].dmin) / (KITS[kit].dmax - KITS[kit].dmin);
    const y = Math.atan2(g[0] - P.x, g[1] - P.z), nud = Math.atan2(Math.sin(y - aimYaw(S, P)), Math.cos(y - aimYaw(S, P))); best = {pow, nud, tl}; tl = tfOf(kit, d); }
  return best && best.pow >= 0 && best.pow <= 1 && Math.abs(best.nud) <= NUD ? best : null; }
function goTo(S, i, x, z){ const P = S.run[i], dx = x - P.x, dz = z - P.z, L = Math.hypot(dx, dz); if(L < 0.1) return input(S, i, {mx: 0, mz: 0}); input(S, i, {mx: dx / L * Math.min(1, L * 3), mz: dz / L * Math.min(1, L * 3)}); }
const spotFor = (S, i) => [S.SX[S.run[i].hits] - 0.25 + ((i % 3) - 1) * 0.35, S.CZ + (i % 2 ? 0.35 : -0.35)];
/* 🤖 bot: runs to the spot, takes a moment, throws with a wobbly hand (worse on easy levels) */
function bot(S, i, dt){ const P = S.run[i], Bt = D.LEVELS[S.L].bot; if(P.done) return;
  if(!atSpot(S, P) || P.flying || P.rl > 0){ P.plan = null; const s = spotFor(S, i); return goTo(S, i, s[0], s[1]); }
  input(S, i, {mx: 0, mz: 0});
  if(!P.plan) P.plan = {at: S.t + 0.35 + Bt.think * (0.6 + S.R() * 0.8)};
  if(S.t < P.plan.at) return; const sv = solve(S, i) || {pow: 0.5, nud: 0}, e = 0.08 + Bt.slip * 0.4;
  shoot(S, i, sv.pow + (S.R() * 2 - 1) * e, sv.nud + (S.R() * 2 - 1) * e * 0.6); P.plan = null; }
/* 🧪 careful auto-player: runs, stops in the ring, then PULLS the stick back exactly right and lets go (the real pull-back path) */
function auto(S, i){ const P = S.run[i]; if(P.done) return;
  if(P.flying || P.rl > 0) return input(S, i, {mx: 0, mz: 0, sx: 0, sy: 0});
  if(Math.hypot(P.x - S.SX[P.hits], P.z - S.CZ) > 0.25 && !P.pull) return goTo(S, i, S.SX[P.hits], S.CZ);
  input(S, i, {mx: 0, mz: 0}); const sv = solve(S, i); if(!sv) return;
  const hold = {sx: -sv.nud / NUD, sy: 0.3 + D.clamp(sv.pow, 0, 1) * 0.65};
  if(P.pull && S.t - P.pull.t >= 0.12){ input(S, i, hold); return input(S, i, {sx: 0, sy: 0}); }   /* let go → throw */
  input(S, i, hold); }
function done(S){ return S.run.every(P => P.done) || S.t >= S.cap || (S.endT != null && S.t >= S.endT); }
function result(S){ const idx = S.run.map((P, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin), rest = idx.filter(i => !S.run[i].done).sort((a, b) => S.run[b].hits - S.run[a].hits);
  const places = fin.map(i => [i]); rest.forEach(i => { const g = places[places.length - 1]; if(g && !S.run[g[0]].done && S.run[g[0]].hits === S.run[i].hits) g.push(i); else places.push([i]); });
  return {places, falls: S.run.map(P => P.misses), perfect: S.run.map(P => P.done && P.misses === 0)}; }
D.station('target', {solidR: 0.3, CZ, SX, SR, X0, CAP, KITS, DIST, TR, MOVE, NUD, RELOAD, setup, input, tick, bot, auto, done, result, tgtAt, aimYaw, land, solve, meter, atSpot, distOf, tfOf, shoot});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🎯 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.target = (function(){
'use strict';
const AX = 0, GY = 0.33, KCOL = {bow: '#C98A4B', lance: '#C9CED6', ball: '#FFFFFF', disc: '#FF5DA2', water: '#39C6E8'};
let _M, _q, _v, _s, _C, _e;
function tmp(T){ if(_M) return; _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _C = new T.Color(); _e = new T.Euler(); }
/* each kit's flying shape (built along +z = the way it flies) */
function kitGeo(P, G, M, T, kit, mono){ return P.geoOf(b0 => { const b = mono ? {add: (g, c, ...r) => b0.add(g, mono(c), ...r)} : b0;   /* mono: a paint-ready copy (light parts white, dark parts grey) → the instance colour shows true */
  if(kit === 'bow'){ b.add(G.cyl6, '#C98A4B', M(0, 0, 0, Math.PI / 2, 0, 0, 0.05, 0.9, 0.05)); b.add(G.cone4, '#C9CED6', M(0, 0, 0.5, Math.PI / 2, 0, 0, 0.09, 0.18, 0.09)); b.add(G.box, '#FF5DA2', M(0, 0, -0.4, 0, 0, 0, 0.2, 0.02, 0.18)); }
  if(kit === 'lance'){ b.add(G.cyl6, '#B07A45', M(0, 0, 0, Math.PI / 2, 0, 0, 0.07, 1.5, 0.07)); b.add(G.cone4, '#E8EDF3', M(0, 0, 0.85, Math.PI / 2, 0, 0, 0.13, 0.32, 0.13)); for(const s of [-1, 1]) b.add(G.cone4, '#E8EDF3', M(s * 0.12, 0, 0.7, Math.PI / 2, 0, 0, 0.05, 0.2, 0.05)); }
  if(kit === 'ball'){ b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.36)); for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; b.add(G.ico0, '#24324A', M(Math.cos(a) * 0.15, 0.14, Math.sin(a) * 0.15, 0, 0, 0, 0.12)); } }
  if(kit === 'disc'){ b.add(new T.CylinderGeometry(0.38, 0.4, 0.08, 16), '#FF5DA2', M(0, 0, 0)); b.add(new T.CylinderGeometry(0.22, 0.22, 0.09, 16), '#FFFFFF', M(0, 0.01, 0)); }
  if(kit === 'water'){ b.add(G.ico1, '#39C6E8', M(0, 0, 0, 0, 0, 0, 0.34, 0.4, 0.34)); b.add(G.ico0, '#FFFFFF', M(0.1, 0.12, 0.08, 0, 0, 0, 0.08)); b.add(G.cone4, '#39C6E8', M(0, 0.25, 0, 0, 0, 0, 0.07, 0.1, 0.07)); } }); }
/* the rack at a spot: a little stand with the kit on it */
function rackG(P, G, M, T, kit, b0){ const geo = kitGeo(P, G, M, T, kit); return [P.geoOf(b => { b.add(G.box, '#9C6A3A', M(0, 0.45, 0, 0, 0, 0, 0.9, 0.08, 0.35)); for(const s of [-1, 1]) b.add(G.box, '#7A4B2A', M(s * 0.4, 0.22, 0, 0, 0, 0, 0.08, 0.45, 0.08)); }), b0, geo]; }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); tmp(T); root.position.set(AX, 0, 0); I.root.add(root);
  const CZ = S.CZ, E = window.DBE.ST.target;
  /* 🛤️ the run path + 3 numbered spot pads + racks + start / finish arches (ONE merged mesh) */
  /* 📖 db-r1a10 story (Story > origin > time > Why / How / When, then design) — 🎯 THE FAIR'S SKILL ALLEY:
     the island fair's evening Skill Alley — a wooden boardwalk past 3 game booths (striped signs, a number each) · each booth hands out today's kit from
     its rack · the targets are painted fair boards with a pennant, out on the field · string lights between posts (evening) · 🐙 Wobbles is the fair host. */
  const parts = [[P.geoOf(b => { const PW = ['#E8C896', '#DDB984', '#F0D3A6'];
      for(let x = E.X0 - 0.6, q = 0; x < 9.6; x += 0.45, q++) b.add(G.box, PW[q % 3], M(x, 0.36, CZ, 0, 0, 0, 0.42, 0.06, 3.0), 0.04);   /* boardwalk planks */
      for(const s of [-1, 1]){ b.add(G.box, '#B07A45', M((E.X0 + 9.0) / 2, 0.34, CZ + s * 1.55, 0, 0, 0, 9.6 - E.X0 + 0.6, 0.1, 0.12));
        const BL = ['#FF5DA2', '#FFD23F', '#39C6E8', '#7BE05A', '#FF9F1C'];
        if(s < 0) for(let x = E.X0 - 0.6, q = 0; x < 9.7; x += 2.4, q++){ b.add(G.cyl6, '#7A5232', M(x, 1.15, CZ + s * 1.62, 0, 0, 0, 0.12, 1.6, 0.12)); b.add(new T.SphereGeometry(0.09, 8, 6), '#FFD23F', M(x, 1.98, CZ + s * 1.62));   /* string-light posts — booth side only (nothing between you and the targets) */
          if(x + 2.4 < 9.7) for(let u = 1; u < 6; u++){ const f = u / 6; b.add(new T.SphereGeometry(0.075, 8, 6), BL[(u + q) % 5], M(x + 2.4 * f, 1.9 - Math.sin(f * Math.PI) * 0.35, CZ + s * 1.62)); } } }
      S.SX.forEach((sx, j) => { b.add(new T.CylinderGeometry(S.SR, S.SR, 0.05, 24), ['#FFD23F', '#39C6E8', '#FF5DA2'][j], M(sx, 0.4, CZ)); b.add(new T.CylinderGeometry(S.SR - 0.18, S.SR - 0.18, 0.06, 24), '#FFFFFF', M(sx, 0.41, CZ));
        for(let d = 0; d <= j; d++) b.add(G.ico1, ['#FFD23F', '#39C6E8', '#FF5DA2'][j], M(sx - 0.25 * j + 0.5 * d, 0.47, CZ - 0.9, 0, 0, 0, 0.13, 0.06, 0.13));   /* 1 · 2 · 3 dots */
        const bz = CZ - 2.55, bc = ['#FFD23F', '#39C6E8', '#FF5DA2'][j];                                                                     /* 🎪 the booth sign behind the rack */
        for(const sx2 of [-1.1, 1.1]) b.add(G.cyl6, '#FFFFFF', M(sx + 0.2 + sx2, 1.1, bz, 0, 0, 0, 0.12, 2.2, 0.12));
        for(let q = 0; q < 6; q++) b.add(G.box, q % 2 ? '#FFFFFF' : bc, M(sx + 0.2 - 1.0 + (q + 0.5) * 2.0 / 6, 2.05, bz, 0, 0, 0, 2.0 / 6, 0.5, 0.08));
        b.add(new T.CylinderGeometry(0.3, 0.3, 0.06, 20), '#FFFFFF', M(sx + 0.2, 2.05, bz + 0.07, Math.PI / 2, 0, 0)); for(let d = 0; d <= j; d++) b.add(new T.SphereGeometry(0.06, 8, 6), '#1E2236', M(sx + 0.2 - 0.09 * j + 0.18 * d, 2.05, bz + 0.11));
        for(let q = 0; q < 7; q++) b.add(new T.ConeGeometry(0.11, 0.22, 3), q % 2 ? '#FFFFFF' : bc, M(sx + 0.2 - 1.05 + q * 0.35, 1.7, bz + 0.02, Math.PI, 0, 0, 1, 1, 0.3)); });   /* bunting under the sign */
    }), at(0, 0, 0)], [P.archG('#FF5DA2', '#FFC93C'), at(E.X0 + 0.4, 0.33, CZ, Math.PI / 2, 0.8)], [P.flagG('#39C6E8'), at(8.6, 0.33, CZ - 1.4)], [P.flagG('#FFC93C'), at(8.6, 0.33, CZ + 1.4)]];
  S.SX.forEach((sx, j) => { const [stand, , kg] = rackG(P, G, M, T, S.kits[j]); parts.push([stand, at(sx + 0.2, 0.33, CZ - 1.9)]); parts.push([kg, M(sx + 0.2, 0.33 + 0.72, CZ - 1.9, 0, Math.PI / 2, 0, 0.9, 0.9, 0.9)]); });
  root.add(P.merge(parts));
  /* 🎯 3 targets (bullseye boards on a post) — solo meshes so they can slide + flip down */
  const tgG = P.geoOf(b => { const r = [1, 0.72, 0.46, 0.22], c = ['#FF4D4D', '#FFFFFF', '#FF4D4D', '#FFD23F']; r.forEach((q, j) => b.add(new T.CylinderGeometry(q, q, 0.08 + j * 0.02, 24), c[j], M(0, 0, 0, Math.PI / 2, 0, 0)));
    b.add(G.cyl6, '#9C6A3A', M(0, -0.9, -0.08, 0, 0, 0, 0.1, 1.2, 0.1)); b.add(G.box, '#7A4B2A', M(0, -1.48, -0.08, 0, 0, 0, 0.7, 0.08, 0.5));
    b.add(new T.TorusGeometry(1.02, 0.07, 6, 28), '#C98A4B', M(0, 0, 0.0)); b.add(G.cyl6, '#7A5232', M(0.9, 1.0, -0.1, 0, 0, 0, 0.05, 0.9, 0.05)); b.add(G.box, '#FFD23F', M(1.12, 1.32, -0.1, 0, 0, 0, 0.42, 0.24, 0.03)); });   /* a fair board: wooden rim + a pennant */
  const TB = P.poolG && P.poolG('db-target1', {}), TS = 1.42;   /* 🧊 db-q3: 3DKit's board, as big as before (r 0.94), its foot on the grass; the landing ring stays the engine's */
  const tgts = S.tg.map(() => { const m = P.solo(TB || tgG); root.add(m); return m; });
  /* 🎯 the flat landing marks (ground discs) under each target */
  const marks = P.rings(18); root.add(marks.mesh);
  /* ✈️ flying kits: one instanced layer per kit kind (≤ 1 per runner) */
  const fly = {}, bfly = {}; S.kits.forEach(kit => { if(fly[kit]) return; const im = K.instanced(kitGeo(P, G, M, T, kit), K.TOON, S.run.length, false); K.setCount(im, 0); root.add(im); fly[kit] = im;
    const bm = K.instanced(kitGeo(P, G, M, T, kit, c => { const q = new T.Color(c); return q.r * 0.3 + q.g * 0.55 + q.b * 0.15 > 0.4 ? '#FFFFFF' : '#9A9A9A'; }), K.TOON, S.run.length, false); K.setCount(bm, 0); root.add(bm); bfly[kit] = bm; });   /* 🎯 db-sel1: the bounce-off copies, painted in each thrower's colour */
  const fx = P.fx(240); root.add(fx.mesh);
  const host = P.octo(false); host.position.set(9.4, 0.33, CZ + 3.2); host.rotation.y = -Math.PI / 2 - 0.6; host.scale.setScalar(0.8); root.add(host);
  return {k, root, TB, TS, tgts, marks, fly, bfly, fx, host, S, flip: S.tg.map(() => -9), bnc: []}; }
const R2 = (S, i, k, t) => window.DBE.ST.target.tgtAt(S, k, t);
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.target, now = S.t; tmp(T);
  const P0 = S.run[me], cur = P0 ? Math.min(2, P0.hits) : 0;
  /* targets: stand up, slide, flip down when YOU hit them (the next one glows) */
  V.tgts.forEach((m, k) => { const g = R2(S, me, k, now), mine = P0 && P0.hits > k, f = mine ? Math.min(1, (now - V.flip[k]) / 0.5) : 0;
    if(V.TB){ const z1 = (k === cur || mine ? 1 : 0.8) * V.TS; m.position.set(g[0], 0.33, g[1]); m.rotation.set(f * Math.PI / 2 * 0.95, 0, k === cur && !mine ? Math.sin(now * 3) * 0.03 : 0); m.scale.setScalar(z1); return; }   /* it falls back from its foot */
    m.position.set(g[0], 1.95 + (k === cur && !mine ? Math.sin(now * 3) * 0.05 : 0), g[1]); m.rotation.set(-f * Math.PI / 2 * 0.95, 0, 0); m.scale.setScalar(k === cur || mine ? 1 : 0.8); });
  let nr = 0;
  S.tg.forEach((g0, k) => { const g = R2(S, me, k, now); V.marks.put(nr++, g[0], 0.36, g[1], E.TR[S.L], P0 && P0.hits > k ? '#7BE05A' : k === cur ? '#FFD23F' : '#FFFFFF'); });
  /* 🟡 where YOUR throw would land (pull = your pull · else the swinging power ring) */
  if(P0 && E.atSpot(S, P0) && !P0.flying && P0.rl <= 0){ const pow = P0.pull ? P0.pull.pow : E.meter(S, me), nud = P0.pull ? P0.pull.nud : -(P0.sx || 0) * E.NUD, L = E.land(S, P0, pow, nud);
    V.marks.put(nr++, L.x, 0.39, L.z, 0.78, P0.pull ? '#FF5DA2' : '#7B5FE0'); V.marks.put(nr++, L.x, 0.4, L.z, 0.36, P0.pull ? '#FF5DA2' : '#7B5FE0');
    for(let j = 1; j < 6; j++){ const u = j / 6; V.marks.put(nr++, P0.x + (L.x - P0.x) * u, 0.38, P0.z + (L.z - P0.z) * u, 0.18, P0.pull ? '#FF5DA2' : '#7B5FE0'); } }   /* 🟣 where it lands: violet = the swinging ring · 🩷 pink = your pull */
  S.run.forEach((P, i) => { if(!P.done && P.hits < 3 && i !== me && nr < 15) V.marks.put(nr++, S.SX[P.hits], 0.42, S.CZ, 0.22, '#FFFFFF'); });
  V.marks.done(nr);
  /* ✈️ the kits in the air */
  const cnt = {}; Object.keys(V.fly).forEach(k => { cnt[k] = 0; });
  S.shots.forEach(H => { const im = V.fly[H.kit]; if(!im) return; const u = Math.min(1, (now - H.t0) / H.tf), x = H.x0 + (H.x1 - H.x0) * u, z = H.z0 + (H.z1 - H.z0) * u, y = 1.1 + (0.4 - 1.1) * u + Math.sin(u * Math.PI) * H.peak, yaw = Math.atan2(H.x1 - H.x0, H.z1 - H.z0);
    const pitch = H.kit === 'bow' || H.kit === 'lance' ? -Math.cos(u * Math.PI) * Math.atan2(H.peak * Math.PI, Math.hypot(H.x1 - H.x0, H.z1 - H.z0)) : H.kit === 'disc' ? 0 : u * 12;
    _q.setFromEuler(_e.set(H.kit === 'disc' ? 0.15 : pitch, yaw, H.kit === 'disc' ? now * 20 % 6.28 * 0 : 0, 'YXZ')); if(H.kit === 'disc'){ _q.multiply(new T.Quaternion().setFromAxisAngle(_v.set(0, 1, 0), now * 18)); }
    _M.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); im.setMatrixAt(cnt[H.kit]++, _M); });
  /* 🎯 db-sel1 (Aowu 14:19 "hit and bounce off with the color of the player"): a hit kit bounces back off the board, painted in the thrower's colour, then drops */
  const bc = {}; Object.keys(V.bfly).forEach(k => { bc[k] = 0; });
  V.bnc = V.bnc.filter(B => now - B.t0 < 1.3); V.bnc.forEach(B => { const im = V.bfly[B.kit]; if(!im) return; const u = now - B.t0, fl = Math.max(0.42, B.y + B.vy * u - 4.9 * u * u), land = fl <= 0.42;
    const tl = land ? (B.vy + Math.sqrt(B.vy * B.vy + 19.6 * (B.y - 0.42))) / 9.8 : u, x = B.x + B.vx * tl, z = B.z + B.vz * tl, sc = u > 1.05 ? Math.max(0.01, (1.3 - u) / 0.25) : 1;
    _q.setFromEuler(_e.set(land ? 0 : Math.sin(tl * 10) * 0.6, B.yaw + tl * 6, land ? 0 : Math.cos(tl * 8) * 0.4, 'YXZ')); _M.compose(_v.set(x, fl, z), _q, _s.set(sc * 0.85, sc * 0.85, sc * 0.85));   /* wobbles face-up (lit side to the sky) */ im.setColorAt(bc[B.kit], _C.set(B.col)); im.setMatrixAt(bc[B.kit]++, _M); });
  Object.keys(V.fly).forEach(k => { const im = V.fly[k]; K.setCount(im, cnt[k]); im.instanceMatrix.needsUpdate = true; });
  Object.keys(V.bfly).forEach(k => { const im = V.bfly[k]; K.setCount(im, bc[k]); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; });
  V.host.position.y = 0.33 + Math.abs(Math.sin(now * 2)) * 0.06; V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.target, o = {x: AX + P.x, y: 0.33 + 0.08, z: P.z, yaw: P.yaw, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.pull){ o.pose = 'crouch'; o.tx = -0.25 * P.pull.pow; o.sq = 1 - P.pull.pow * 0.06; }   /* pull back = wind up */
  else if(P.thr > 0.15){ o.pose = 'wave'; o.tx = 0.2; }                                    /* release + follow-through */
  else if(P.rl > 0){ o.pose = 'bend'; }                                                    /* grab another from the rack */
  if(P.jt >= 0){ const u = P.jt / 0.5; o.air = u; o.y += Math.sin(u * Math.PI) * 0.55; o.pose = 'jump'; }
  if(P.done){ o.pose = 'wave'; o.emo = P.fin && S.t - P.fin < 1.2 ? '🏆' : null; }
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx;
  if(e.type === 'bull'){ const col = (C.col && C.col[e.i]) || '#FFD23F', g = window.DBE.ST.target.tgtAt(S, e.k, S.t), P = S.run[e.i], dx = P.x - g[0], dz = P.z - g[1], L = Math.hypot(dx, dz) || 1;
    fx.burst(g[0], 1.95, g[1], [col, col, '#FFFFFF'], 16, {up: 3.5, spread: 1.4, life: 0.8, size: 0.11, g: 6}); if(e.i === (V.me || 0)) V.flip[e.k] = S.t;
    if(S.kits[e.k] !== 'water' && V.bnc.length < S.run.length) V.bnc.push({kit: S.kits[e.k], col, t0: S.t, x: g[0] + dx / L * 0.25, y: V.TB ? 2.39 : 1.95, z: g[1] + dz / L * 0.25, vx: dx / L * 1.3 + (e.i % 3 - 1) * 0.4, vz: dz / L * 1.3, vy: 2.2, yaw: Math.atan2(dx, dz)}); }   /* 🎯 db-sel1: bounce off in the thrower's colour (💧 water just splashes) */
  if(e.type === 'miss'){ const wet = e.kit === 'water'; fx.burst(e.x, 0.45, e.z, wet ? ['#39C6E8', '#FFFFFF'] : ['#C9B79C', '#FFFFFF'], wet ? 14 : 6, {up: wet ? 2.5 : 1.2, spread: wet ? 1.4 : 0.6, life: 0.6, size: 0.1, g: 6, puff: !wet}); }
  if(e.type === 'throw'){ const P = S.run[e.i]; fx.burst(P.x, 1.1, P.z, ['#FFFFFF'], 4, {up: 0.8, spread: 0.5, life: 0.35, size: 0.07, g: 1, puff: true}); }
  if(e.type === 'finish'){ const P = S.run[e.i]; fx.burst(P.x, 1.6, P.z, ['#FFD23F', '#FF5DA2', '#39C6E8', '#7BE05A'], 18, {up: 4, spread: 1.6, life: 1, size: 0.11, g: 7}); } }
function trapFx(){}
/* 🎥 chase cam on the path → over-the-shoulder at a spot (looking at YOUR target) */
function cam(V, S, me, aspect, t){ V.me = me; const P = S.run[me], E = window.DBE.ST.target, up = aspect < 0.6 ? 1.55 : aspect < 0.8 ? 1.3 : 1, k = Math.min(2, P.hits);
  if(E.atSpot(S, P) || P.done){ const g = E.tgtAt(S, k, S.t), dx = g[0] - P.x, dz = g[1] - P.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
    return {pos: [AX + P.x - ux * 4.2 * up + uz * 0.9, 3.4 * up + 0.6, P.z - uz * 4.2 * up - ux * 0.9], look: [AX + P.x + dx * 0.6, 0.9, P.z + dz * 0.6], fov: aspect < 0.8 ? 62 : 52}; }
  const nx = S.SX[k], lead = Math.max(-1, Math.min(1, (nx - P.x) / 4));
  return {pos: [AX + P.x - 5.8 * up, 4.2 * up, S.CZ - 2.2 * up], look: [AX + P.x + 2.6 + lead, 0.7, S.CZ + 2.4], fov: aspect < 0.8 ? 62 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, 0.33, P.z]; }
function exit(S){ return [AX + 9.4, 0.33, S.CZ + 1.8]; }
/* ✏️ db-sel1: 🎯 your next target board wears the 3DKit selection line (the page draws it · g = boardwalk planks) */
function selPick(V, S, me){ const P0 = S.run[me]; return P0 && !P0.done && P0.hits < 3 && V.tgts[P0.hits] ? {o: V.tgts[P0.hits], g: ['#E8C896', '#DDB984', '#F0D3A6']} : null; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, selPick, AX};
})();
if(window.GameParts) GameParts.loaded('DashboreeTarget', 'db-r1a10');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
