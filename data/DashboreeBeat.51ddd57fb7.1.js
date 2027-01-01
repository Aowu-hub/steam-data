
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const NL = 5, LW = 1.9, DZ = 2.3, Z0 = 0;
const BPM = [90, 100, 110, 120, 130, 140], WIN = [9, 0.2, 0.16, 0.13, 0.12, 0.11], ROWS = [22, 26, 30, 34, 38, 42], GOOD = [3, 3, 2, 2, 2, 2],
  FAKE = [0, 0, 0.35, 0.4, 0.45, 0.5], REST = [0, 0, 0, 0, 8, 6], SPL = 2,
  BERR = [0.05, 0.08, 0.1, 0.1, 0.1, 0.1], BMISS = [0.04, 0.06, 0.08, 0.09, 0.1, 0.1], FOOL = [0, 0, 0.35, 0.3, 0.28, 0.25];
const laneX = l => (l - (NL - 1) / 2) * LW, rowZ = r => Z0 - (r + 1) * DZ;   /* row −1 = the start bank · runners go −z */
function setup(c){ const R = D.rng(c.seed), L = c.lvl, NR = ROWS[L], bl = 60 / BPM[L], T0 = 0.8 + 4 * bl, good = [], fake = [];
  /* 🌸 lit pads: a random walk (the sure way) + extras · then every lit pad gets a lit pad ahead within one step */
  let w = 2; for(let r = 0; r < NR; r++){ w = D.clamp(w + Math.floor(R() * 3) - 1, 0, NL - 1); const g = new Set([w]); while(g.size < GOOD[L]) g.add(Math.floor(R() * NL)); good.push(g); }
  for(let l = 0; l < NL; l++) good[0].add(l);   /* the first row is all open (any start spot works) */
  for(let r = 0; r < NR - 1; r++) good[r].forEach(l => { if(![l - 1, l, l + 1].some(q => good[r + 1].has(q))) good[r + 1].add(l); });
  for(let r = 0; r < NR; r++){ const bad = [...Array(NL).keys()].filter(l => !good[r].has(l)); fake.push(bad.length && R() < FAKE[L] ? bad[Math.floor(R() * bad.length)] : -1); }
  const rest = REST[L] ? (k => k > 3 && k % REST[L] === REST[L] - 1) : (() => false);
  const run = Array.from({length: c.n}, (_, i) => { const l = Math.round(D.clamp((i + 0.5) / c.n * NL - 0.5, 0, NL - 1));
    return {x: laneX(l), z: Z0, r: -1, l, jx: ((i % 3) - 1) * 0.42, jz: (i % 2 ? 0.3 : -0.3), st: 'pad', hop: null, splT: -9, finT: null, out: false, outT: null, notes: 0, splashes: 0, ix: 0, iz: 0, moving: false, plan: null, lastK: -9, yaw: Math.PI}; });
  const cap = T0 + (NR + 1) * bl * 1.9 + 4;
  return {t: 0, L, R, NR, NL, LW, DZ, bl, T0, good, fake, rest, run, cap, kb: -5, finN: 0, events: [], isl: c.isl, hard: L === 5, humans: c.bots.map(b => !b)}; }
const beatT = (S, k) => S.T0 + k * S.bl;
function beatOf(S, t){ return Math.round((t - S.T0) / S.bl); }
function isGood(S, r, l){ return r >= S.NR || (r >= 0 && l >= 0 && l < NL && S.good[r].has(l)); }
function phase(S){ return S.t < S.T0 - 0.05 ? 'count' : 'play'; }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(!(o.jump || o.hop) || P.st !== 'pad' || P.finT != null || S.t < S.T0 - S.bl * 0.5) return;
  const dir = o.dir != null ? o.dir : P.ix > 0.45 ? 1 : P.ix < -0.45 ? -1 : 0, kn = beatOf(S, S.t), on = Math.abs(S.t - beatT(S, kn)) <= (S.L === 0 ? S.bl : WIN[S.L]);
  /* 🌱 the hop waits for the beat: it always lands on the next beat · else ON a beat → lands on the beat after it · off-beat → lands half a beat later (splash) */
  const kN = Math.floor((S.t - S.T0) / S.bl) + 1, kL = S.L === 0 ? (beatT(S, kN) - S.t < S.bl * 0.35 ? kN + 1 : kN) : kn + 1, t1 = on ? beatT(S, kL) : S.t + S.bl * 0.5;
  if(on && kL <= P.lastK) return; P.lastK = kL;
  P.hop = {t0: S.t, t1, on, k: on ? kL : null, fr: P.r, fl: P.l, tr: P.r + 1, tl: D.clamp(P.l + dir, 0, NL - 1)}; P.st = 'hop';
  S.events.push({type: 'hop', i, on, dir}); }
function land(S, i){ const P = S.run[i], h = P.hop, rest = h.on && S.rest(h.k);
  if(h.on && !rest && isGood(S, h.tr, h.tl)){ P.r = h.tr; P.l = h.tl; P.st = 'pad'; P.hop = null; P.notes++; S.events.push({type: 'land', i, r: P.r, l: P.l, k: h.k, t: S.t}, {type: 'note', i, l: P.l});
    if(P.r >= S.NR){ P.st = 'done'; P.finT = S.t; S.events.push({type: 'finish', i, rank: S.finN++}); } return; }
  const why = !h.on ? 'offbeat' : rest ? 'rest' : S.fake[h.tr] === h.tl ? 'fake' : 'bud';
  P.st = 'splash'; P.splT = S.t; P.splashes++; P.sx = h.tl; P.hop = Object.assign({}, h); S.events.push({type: 'splash', i, why, r: h.tr, l: h.tl});
  if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } }
function tick(S, dt){ S.t += dt; const t = S.t, k = Math.floor((t - S.T0) / S.bl + 1e-9);
  while(S.kb < k){ S.kb++; if(S.kb < 0) S.events.push({type: 'count', n: -S.kb, t: beatT(S, S.kb)}); else { S.events.push({type: 'beat', k: S.kb, rest: S.rest(S.kb), t: beatT(S, S.kb)});
      const r0 = Math.min(...S.run.map(P => P.r)) + 1; for(let r = Math.max(0, r0); r < Math.min(S.NR, r0 + 10); r++) if(S.fake[r] >= 0 && S.kb % 2 === r % 2) S.events.push({type: 'fake', r, l: S.fake[r]}); } }
  S.run.forEach((P, i) => { if(P.out) return;
    if(P.st === 'hop' && t >= P.hop.t1 - 1e-9) land(S, i);
    if(P.st === 'splash' && t - P.splT >= SPL * S.bl){ P.st = 'pad'; P.hop = null; P.lastK = beatOf(S, t); }   /* 🐸 paddled back onto the pad you hopped from */
    const h = P.hop, u = h ? D.clamp((t - h.t0) / Math.max(0.01, h.t1 - h.t0), 0, 1) : 0;
    if(P.st === 'hop'){ P.x = laneX(h.fl) + (laneX(h.tl) - laneX(h.fl)) * u; P.z = rowZ(h.fr) + (rowZ(h.tr) - rowZ(h.fr)) * u; }
    else if(P.st === 'splash'){ P.x = laneX(P.sx); P.z = rowZ(h.tr); }
    else { P.x = laneX(P.l); P.z = P.r >= S.NR ? rowZ(S.NR) - 1.2 : rowZ(P.r); }
    P.moving = P.st === 'hop'; }); }
/* 🤖 bot: one press a beat (a little early / late by level · sometimes hesitates · may take Wobbles' fake) */
function bot(S, i, dt){ const P = S.run[i]; if(P.out || P.st !== 'pad' || P.finT != null || S.t < S.T0 - S.bl * 0.4) return;
  const kn = beatOf(S, S.t + S.bl * 0.35);
  if(!P.plan || P.plan.k !== kn){ const nx = P.r + 1, ls = [P.l - 1, P.l, P.l + 1].filter(l => l >= 0 && l < NL), good = ls.filter(l => isGood(S, nx, l)), fk = ls.filter(l => S.fake[nx] === l);
      const pick = fk.length && S.R() < FOOL[S.L] ? fk[0] : good.length ? good[Math.floor(S.R() * good.length)] : ls[Math.floor(S.R() * ls.length)], restNext = S.rest(kn + 1);
      const skip = S.R() < BMISS[S.L] || (restNext && S.R() < 0.85), err = (S.R() * 2 - 1) * (BERR[S.L] + (S.R() < 0.12 ? 0.18 : 0));
      P.plan = {k: kn, at: beatT(S, kn) + err, dir: pick - P.l, skip, done: false}; }
  const pl = P.plan; if(!pl.done && !pl.skip && S.t >= pl.at){ pl.done = true; input(S, i, {hop: true, dir: pl.dir}); } }
/* 🧪 careful auto-player: presses exactly on each beat, toward a lit pad, never lands on a 🤫 rest beat */
function auto(S, i){ const P = S.run[i]; if(P.out || P.st !== 'pad' || P.finT != null) return; const kn = beatOf(S, S.t);
  if(Math.abs(S.t - beatT(S, kn)) > 0.02 || kn < 0 || kn + 1 <= P.lastK || S.rest(kn + 1)) return;
  const nx = P.r + 1, ls = [P.l, P.l - 1, P.l + 1].filter(l => l >= 0 && l < NL && isGood(S, nx, l) && (nx >= S.NR - 1 || [l - 1, l, l + 1].some(q => isGood(S, nx + 1, q))));
  if(ls.length) input(S, i, {hop: true, dir: ls[0] - P.l}); }
function done(S){ return S.t >= S.cap || S.run.every(P => P.out || P.finT != null); }
function result(S){ const sc = P => P.out ? -1e6 + P.r : P.finT != null ? 1e6 - P.finT : P.r * 10 - P.splashes, idx = S.run.map((_, i) => i).sort((a, b) => sc(S.run[b]) - sc(S.run[a]) || a - b), places = [];
  idx.forEach(i => { const g = places[places.length - 1]; if(g && sc(S.run[g[0]]) === sc(S.run[i])) g.push(i); else places.push([i]); });
  return {places, falls: S.run.map(P => P.splashes), perfect: S.run.map(P => P.finT != null && P.splashes === 0)}; }
D.station('beat', {NL, LW, DZ, BPM, WIN, ROWS, GOOD, laneX, rowZ, beatT, beatOf, isGood, setup, input, tick, bot, auto, done, result, phase});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🎵 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.beat = (function(){
'use strict';
const AX = 0, LY = 0.42, TY = 0.16 + LY, ME_Z = -4;   /* LY: the whole lagoon sits a little above the island ground (its grass never pokes through the water) */
let _M = null, _q, _v, _s, _e;
function mat(T, x, y, z, ry, s, sy, rx){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); }
  _q.setFromEuler(_e.set(rx || 0, ry || 0, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(s, sy == null ? s : sy, s)); }
const NW = 11;   /* rows of good lily pads round you */
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, LY, 0); I.root.add(root);
  const E = window.DBE.ST.beat, NR = S.NR, zEnd = E.rowZ(NR), half = (S.NL - 1) / 2 * S.LW + 1.6, len = -zEnd + 14;
  const trk = new T.Group(); root.add(trk);   /* 🏃 the lagoon slides under the runners (V.off), like 👟 Tap Track: the song is long, the islands small */
  /* 🌊 the night lagoon (deep teal, a few lighter ripples) + the hub sea under it */
  if(H.W.sea && H.W.sea.material){ const sea = new T.Mesh(new T.PlaneGeometry(1, 1), H.W.sea.material); sea.rotation.x = -Math.PI / 2; sea.scale.set(60, len + 200, 1); sea.position.set(0, -0.45 - LY, -(len + 200) / 2 + 30); root.add(sea); }
  const wobPos = [];
  const lagoon = P.merge([[P.geoOf(b => {
    b.add(G.box, '#2D7FA3', M(0, -0.12, zEnd / 2 - 2, 0, 0, 0, half * 2 + 1.4, 0.06, -zEnd + 16));
    for(let q = 0; q < 80; q++){ const x = ((q * 0.618) % 1 - 0.5) * (half * 2), z = 3 - ((q * 0.382 + 0.1) % 1) * (len + 2); b.add(G.box, '#5BB3D4', M(x, -0.08, z, 0, q, 0, 1.2 + (q % 3) * 0.5, 0.012, 0.07)); }
    /* 🌿 grassy banks on both sides (the lagoon is a channel between them) with round stones on the water's edge */
    for(const s2 of [-1, 1]){ b.add(G.box, '#5E9E52', M(s2 * (half + 2.2), 0.05, zEnd / 2 - 2, 0, 0, 0, 3.0, 0.4, -zEnd + 16)); b.add(G.box, '#7DBA62', M(s2 * (half + 2.2), 0.26, zEnd / 2 - 2, 0, 0, 0, 2.9, 0.04, -zEnd + 16));
      for(let z = 2; z > zEnd - 8; z -= 1.3) b.add(G.ico1, (Math.round(z) % 3) ? '#8A96A0' : '#A4AEB6', M(s2 * (half + 0.75), 0.02, z, 0, z, 0, 0.42, 0.24, 0.5)); }
    /* 🌿 the start bank: mossy stones + reeds, the frog choir's log */
    b.add(G.box, '#5B8A4A', M(0, 0.0, 2.4, 0, 0, 0, half * 2 + 6, 0.3, 4.2)); b.add(G.box, '#8A6B4A', M(0, 0.18, 1.1, 0, 0, 0, half * 2 + 4, 0.1, 1.4));
    for(let q = 0; q < 16; q++){ const x = (q / 15 - 0.5) * (half * 2 + 5); b.add(G.cyl8, '#6FA35A', M(x, 0.5, 3.6 + (q % 2) * 0.4, 0, 0, (q % 3 - 1) * 0.15, 0.06, 1.0 + (q % 4) * 0.2, 0.06)); b.add(G.cyl8, '#8A5A2E', M(x, 1.05 + (q % 4) * 0.1, 3.6 + (q % 2) * 0.4, 0, 0, 0, 0.1, 0.22, 0.1)); }
    b.add(G.cyl8, '#7A5534', M(-half + 0.4, 0.35, 2.7, 0, 0, Math.PI / 2, 0.4, 3.2, 0.4));
    /* 🏮 lantern strings over the water every 6 rows: two posts + a rope of warm lanterns */
    for(let r = 3; r < NR; r += 6){ const z = E.rowZ(r); for(const s of [-1, 1]){ b.add(G.cyl8, '#8A5A34', M(s * (half + 1.3), 1.4, z, 0, 0, 0, 0.14, 2.6, 0.14)); b.add(G.cone4, '#C8553D', M(s * (half + 1.3), 2.85, z, 0, Math.PI / 4, 0, 0.5, 0.3, 0.5)); b.add(G.ico1, '#FFE08A', M(s * (half + 1.3), 2.55, z, 0, 0, 0, 0.3, 0.36, 0.3)); }
      for(let q = 1; q < 8; q++){ const x = (q / 8 - 0.5) * (half * 2 + 2.6), y = 2.6 - Math.sin(q / 8 * Math.PI) * 0.5; b.add(G.ico1, ['#FF8FB8', '#FFD36B', '#8FE0FF'][q % 3], M(x, y - 0.22, z, 0, 0, 0, 0.26, 0.32, 0.26)); } }
    /* 🎼 the bandstand at the end: a round stage, posts, a striped roof, a big drum */
    const bz = zEnd - 1.6; b.add(G.cyl8, '#E9D3B0', M(0, 0.2, bz, 0, 0, 0, 7.4, 0.5, 5.4)); b.add(G.cyl8, '#C99A5A', M(0, -0.1, bz, 0, 0, 0, 7.8, 0.3, 5.8));
    for(let q = 0; q < 8; q++){ const a = q / 8 * Math.PI * 2; b.add(G.cyl8, '#FFFFFF', M(Math.cos(a) * 3.4, 1.9, bz + Math.sin(a) * 2.4, 0, 0, 0, 0.14, 3.0, 0.14)); }
    for(let q = 0; q < 12; q++){ const a = q / 12 * Math.PI * 2; b.add(G.cone4, q % 2 ? '#FF5DA2' : '#FFFFFF', M(Math.cos(a) * 1.9, 4.0, bz + Math.sin(a) * 1.3, 0, -a, 0, 2.4, 1.4, 0.5)); }
    b.add(G.ico1, '#FFC93C', M(0, 4.9, bz, 0, 0, 0, 0.35)); b.add(G.cyl8, '#E04B3A', M(0, 0.95, bz - 0.8, 0, 0, 0, 1.3, 0.9, 1.3)); b.add(G.cyl8, '#FFF6E0', M(0, 1.42, bz - 0.8, 0, 0, 0, 1.24, 0.04, 1.24));
    /* 🪷 big reeds + rocks on the lagoon sides */
    for(let r = 0; r < NR; r += 2){ const z = E.rowZ(r) - 1; for(const s of [-1, 1]){ b.add(G.cyl8, '#4E8E44', M(s * (half + 2.6 + (r % 3) * 0.3), 0.9, z + 0.8, 0, 0, s * 0.12, 0.07, 1.4, 0.07)); b.add(G.cyl8, '#8A5A2E', M(s * (half + 2.6 + (r % 3) * 0.3), 1.65, z + 0.8, 0, 0, s * 0.12, 0.11, 0.3, 0.11)); } }
  }), at(0, 0, 0)]]); trk.add(lagoon); P.slices(lagoon, 40); if(I.mesh) P.slices(I.mesh);   /* 🪶 db-lite2: only the stretch of lagoon (and of its island) the camera sees is drawn */
  /* 🪷 the lily pads (one instanced pad, all rows) · 🌸 lotus on the lit ones · 🟢 closed buds on the dark ones */
  const padG = P.geoOf(b => { b.add(new T.CylinderGeometry(0.86, 0.86, 0.08, 18, 1, false, 0.25, Math.PI * 2 - 0.5), '#4FA35A', M(0, 0.04, 0)); b.add(new T.CylinderGeometry(0.66, 0.66, 0.085, 18, 1, false, 0.25, Math.PI * 2 - 0.5), '#62B86A', M(0, 0.045, 0));
    for(let q = 0; q < 6; q++) b.add(G.box, '#3E8A48', M(Math.cos(q * 1.05 + 0.5) * 0.4, 0.09, Math.sin(q * 1.05 + 0.5) * 0.4, 0, -q * 1.05 - 0.5, 0, 0.7, 0.01, 0.04)); });
  /* 🧊 db-q3: 3DKit's lily pads, lotus + choir frogs. The good shapes stand on the 11 rows round YOU (a phone draws ~30 pads, not 300); rows further off keep the light old shapes */
  const pg = (code, o) => P.poolG && P.poolG(code, o || {}, 1), padN = pg('db-lily1', {c: '#6CCB72'}), lotN = pg('db-lotus1');
  const pads = K.instanced(padG, K.TOON, NR * S.NL); trk.add(pads); const nearP = padN ? K.instanced(padN, K.TOON, NW * S.NL) : null; if(nearP) trk.add(nearP);
  const darkG = P.geoOf(b => { b.add(new T.CylinderGeometry(0.72, 0.72, 0.07, 16, 1, false, 0.25, Math.PI * 2 - 0.5), '#2F6B3E', M(0, 0.03, 0)); b.add(new T.CylinderGeometry(0.5, 0.5, 0.075, 16, 1, false, 0.25, Math.PI * 2 - 0.5), '#3A7A48', M(0, 0.035, 0)); });
  const dark = K.instanced(darkG, K.TOON, NR * S.NL); trk.add(dark);
  const lotusG = P.geoOf(b => { for(let q = 0; q < 8; q++){ const a = q / 8 * Math.PI * 2; b.add(G.cone4, q % 2 ? (lotN ? '#FF9CC8' : '#FF5DA2') : (lotN ? '#FFD3E6' : '#FFA8CC'), M(Math.cos(a) * 0.3, 0.24, Math.sin(a) * 0.3, Math.sin(a) * 0.75, 0, -Math.cos(a) * 0.75, 0.32, 0.56, 0.16)); }
    for(let q = 0; q < 5; q++){ const a = q / 5 * Math.PI * 2 + 0.3; b.add(G.cone4, '#FFFFFF', M(Math.cos(a) * 0.14, 0.3, Math.sin(a) * 0.14, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4, 0.18, 0.34, 0.1)); }
    b.add(G.ico1, '#FFE45C', M(0, 0.3, 0, 0, 0, 0, 0.15)); });
  const lotus = K.instanced(lotusG, K.TOON, NR * 3 + 6); trk.add(lotus); const nearL = lotN ? K.instanced(lotN, K.TOON, NW * S.NL) : null; if(nearL) trk.add(nearL);
  const budG = P.geoOf(b => { b.add(G.ico1, '#3C7A4A', M(0, 0.22, 0, 0, 0, 0, 0.2, 0.32, 0.2)); b.add(G.cone4, '#5E3A6E', M(0, 0.48, 0, 0, 0, 0, 0.1, 0.18, 0.1)); });
  const buds = K.instanced(budG, K.TOON, NR * S.NL); trk.add(buds); [pads, nearP, dark, lotus, nearL, buds].forEach(im => { if(im) im.userData.shadeCast = false; });   /* 🪶 flat on the water: no cast shadow = 150k fewer triangles at 💀 */
  /* 🐸 the frog choir on the bank (they sing on 2 and 4) */
  const frogG = P.geoOf(b => { b.add(G.ico1, '#6CC24A', M(0, 0.35, 0, 0, 0, 0, 0.5, 0.42, 0.45)); b.add(G.ico1, '#A8E07A', M(0, 0.32, -0.3, 0, 0, 0, 0.34, 0.26, 0.2)); for(const s of [-1, 1]){ b.add(G.ico1, '#FFFFFF', M(s * 0.2, 0.72, -0.12, 0, 0, 0, 0.14)); b.add(G.ico1, '#1E2236', M(s * 0.2, 0.74, -0.24, 0, 0, 0, 0.07)); } b.add(G.box, '#E04B6A', M(0, 0.28, -0.44, 0, 0, 0, 0.26, 0.04, 0.02)); });
  const frogs = K.instanced(pg('db-frog1') || frogG, K.TOON, 5); trk.add(frogs); P.sunCut(frogs, 1, 0.4);
  /* 🐙 Wobbles' little boat + tuba (bobs beside the course, ahead of you) */
  const boat = new T.Group(); trk.add(boat);
  boat.add(P.merge([[P.geoOf(b => { b.add(G.box, '#8A5A34', M(0, 0.2, 0, 0, 0, 0, 1.3, 0.4, 2.4)); b.add(G.box, '#A8744A', M(0, 0.42, 0, 0, 0, 0, 1.4, 0.06, 2.5)); b.add(G.cone4, '#8A5A34', M(0, 0.2, -1.45, Math.PI / 2, Math.PI / 4, 0, 0.9, 0.6, 0.9));
    b.add(new T.TorusGeometry(0.32, 0.09, 6, 14), '#FFC93C', M(0.55, 1.3, 0.3, 0, Math.PI / 2, 0)); b.add(G.cone6, '#FFC93C', M(0.55, 1.8, 0.1, -0.5, 0, 0, 0.36, 0.6, 0.36)); }), at(0, 0, 0)]]));
  const octo = P.octo(); octo.position.set(0, 0.5, 0.2); octo.scale.setScalar(0.7); boat.add(octo);
  const rings = P.rings(36); trk.add(rings.mesh);
  const sel = P.selLayer ? P.selLayer(padN || padG, 1) : null; if(sel){ trk.add(sel.mesh); sel.put(0, mat(T, 0, -40, 0, 0, 1)); sel.done(1); }
  const fx = P.fx(260); trk.add(fx.mesh);
  /* static pads: every row, every lane (the dark ones keep a bud) */
  const fill = (w0, a, b) => { const c = [0, 0, 0, 0], ims = [pads, dark, nearP, buds]; for(let r = a; r < b; r++) for(let l = 0; l < S.NL; l++){ const x = E.laneX(l), z = E.rowZ(r), ry = (r * 7 + l * 3) % 6, g = S.good[r].has(l), k2 = !g ? 1 : padN && r >= w0 && r < w0 + NW ? 2 : 0;
      ims[k2].setMatrixAt(c[k2]++, mat(T, x, g ? 0 : -0.02, z, ry, 1)); if(!g) buds.setMatrixAt(c[3]++, mat(T, x, 0.02, z, ry, 0.85)); }
    ims.forEach((im, q) => { if(!im) return; if(!c[q]) im.setMatrixAt(c[q]++, mat(T, 0, -40, 0, 0, 1)); K.setCount(im, c[q]); im.instanceMatrix.needsUpdate = true; }); }; fill(0, 0, NR);   /* 🪶 db-lite2: rows a … b − 1 = the ones on screen */
  for(let q = 0; q < 5; q++) frogs.setMatrixAt(q, mat(T, -half - 1.2, 0.3, E.rowZ(1 + q * 6), -Math.PI / 2, 0.9)); K.setCount(frogs, 5); frogs.instanceMatrix.needsUpdate = true;
  lotus.setMatrixAt(0, mat(T, 0, -40, 0, 0, 1)); K.setCount(lotus, 1); lotus.instanceMatrix.needsUpdate = true;
  if(nearL){ nearL.setMatrixAt(0, mat(T, 0, -40, 0, 0, 1)); K.setCount(nearL, 1); nearL.instanceMatrix.needsUpdate = true; }
  return {cut: true, k, root, trk, pads, fill, w0: 0, wa: 0, wb: NR, nearL, lotus, buds, frogs, boat, octo, rings, sel, fx, S, off: 0, clk: 0, kLast: -9, pulse: -9, rest: false, fakeT: {}, half}; }
function offOf(V, S, me){ const P = S.run[me]; if(!P) return V.off; return Math.max(V.off, ME_Z - P.z); }
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.beat; V.off = offOf(V, S, me); V.trk.position.z = V.off; V.clk += dt || 0;
  const now = S.t, kf = (now - S.T0) / S.bl, kn = Math.round(kf), ph = Math.abs(kf - kn), beatPulse = now >= S.T0 - 0.05 ? Math.max(0, 1 - ph * 3.2) : 0, restNow = now >= S.T0 && S.rest(kn);
  const Pm = S.run[me], r0 = Pm ? Math.max(0, Pm.r - 2) : 0, r1 = Math.min(S.NR, r0 + 16);
  /* 🌸 lotus on the lit pads (they bloom with each beat; dim + closed on a 🤫 rest beat) */
  const w0 = Math.max(0, Math.min(S.NR - NW, (Pm ? Pm.r : 0) - 2));
  const see = C.see ? C.see(V.trk) : null; let wa = 0, wb = S.NR; if(see){ const row = r => { for(let l = 0; l < S.NL; l++) if(see(E.laneX(l), 0.3, E.rowZ(r), 1)) return true; return false; }; while(wa < wb && !row(wa)) wa++; while(wb > wa && !row(wb - 1)) wb--; }
  if(w0 !== V.w0 || wa !== V.wa || wb !== V.wb){ V.w0 = w0; V.wa = wa; V.wb = wb; V.fill(w0, wa, wb); }   /* 🪶 only the rows on screen (C.see null = all) */
  let nl = 0, nn = 0; for(let r = wa; r < wb; r++) S.good[r].forEach(l => { const nw = V.nearL && r >= w0 && r < w0 + NW; const near = r >= r0 && r < r1, s = (restNow && near ? 0.55 : 1) * (1 + (near ? beatPulse * 0.28 : 0));
    (nw ? V.nearL : V.lotus).setMatrixAt(nw ? nn++ : nl++, mat(T, E.laneX(l), 0.08, E.rowZ(r), r + l, s, restNow && near ? 0.5 : 1)); });
  if(V.nearL){ if(!nn) V.nearL.setMatrixAt(nn++, mat(T, 0, -40, 0, 0, 1)); K.setCount(V.nearL, nn); V.nearL.instanceMatrix.needsUpdate = true; } if(!nl) V.lotus.setMatrixAt(nl++, mat(T, 0, -40, 0, 0, 1));
  K.setCount(V.lotus, nl); V.lotus.instanceMatrix.needsUpdate = true;
  /* ⭕ rings: 🌱🐣 your next lit pads glow · 💜 Wobbles' fake glows OFF the beat · 🎵 each runner's landing ripple */
  let nr = 0; const nx = Pm ? Pm.r + 1 : 0;
  if(Pm && S.L <= 1 && Pm.st === 'pad' && nx < S.NR) [Pm.l - 1, Pm.l, Pm.l + 1].forEach(l => { if(l >= 0 && l < S.NL && S.good[nx].has(l)) V.rings.put(nr++, E.laneX(l), 0.14, E.rowZ(nx), 1.0 + beatPulse * 0.15, '#FFE45C'); });
  for(let r = r0; r < r1 && nr < 30; r++){ const fl = S.fake[r]; if(fl < 0) continue; const off = ph > 0.25 && ph < 0.75 ? 1 : 0; if(off && (kn + r) % 2 === 0) V.rings.put(nr++, E.laneX(fl), 0.15, E.rowZ(r), 1.05, '#A86BFF'); }
  S.run.forEach((P, i) => { if(P.st === 'pad' && P.r >= 0 && P.r < S.NR && P.lastLandT != null){ const a = now - P.lastLandT; if(a < 0.5) V.rings.put(nr++, E.laneX(P.l), 0.13, E.rowZ(P.r), 0.9 + a * 1.4, i === me ? '#FF5DA2' : '#FFFFFF'); } });
  V.rings.done(nr);
  /* ✏️ the pad you stand on wears the thicker selection line (never on a dark pad) */
  if(V.sel){ let ns = 0; if(Pm && Pm.st === 'pad' && Pm.r >= 0 && Pm.r < S.NR){ V.sel.put(ns++, mat(T, E.laneX(Pm.l), 0, E.rowZ(Pm.r), (Pm.r * 7 + Pm.l * 3) % 6, 1)); } V.sel.done(ns);
    if(ns && C.P && C.P.ink && C.P.ink.kit && K.selFor) K.selColor(K.selFor(['#1E4F68', '#4FA35A', '#62B86A', '#FF8FB8'], ['yellow', 'pink', 'cyan', 'lime'])); }
  /* 🐸 frogs puff on 2 and 4 · 🐙 the boat bobs a few rows ahead, the tuba wiggles off the beat */
  const two = now >= S.T0 && (kn % 2 === 1) ? beatPulse : 0; let ng = 0; for(let q = 0; q < 5; q++) if(!see || see(-V.half - 1.2, 0.7, E.rowZ(1 + q * 6), 0.8)) V.frogs.setMatrixAt(ng++, mat(T, -V.half - 1.2, 0.3 + two * 0.12, E.rowZ(1 + q * 6), -Math.PI / 2, 0.9 + two * 0.15, 0.9 - two * 0.08)); K.setCount(V.frogs, ng); V.frogs.instanceMatrix.needsUpdate = true;
  const bz = E.rowZ(Math.min(S.NR - 1, (Pm ? Math.max(0, Pm.r) : 0) + 4)); V.bz = V.bz == null ? bz : V.bz + (bz - V.bz) * Math.min(1, (dt || 0) * 1.5);
  V.boat.position.set(V.half - 0.2, Math.sin(V.clk * 1.7) * 0.08, V.bz); V.boat.rotation.z = Math.sin(V.clk * 1.3) * 0.06; V.octo.rotation.y = -0.9 + Math.sin(now * 4 + 1.5) * 0.15; V.octo.position.y = 0.5 + (S.L >= 2 && ph > 0.3 && ph < 0.7 ? 0.12 : 0);
  V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], off = V.off, o = {x: AX + P.x + (P.st === 'hop' ? 0 : P.jx), y: TY, z: P.z + off + (P.st === 'hop' ? 0 : P.jz), yaw: 0, pose: 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.st === 'hop'){ const h = P.hop, u = Math.max(0, Math.min(1, (S.t - h.t0) / Math.max(0.01, h.t1 - h.t0))); o.air = u; o.y += Math.sin(u * Math.PI) * (0.55 + (h.t1 - h.t0) * 0.6); o.pose = 'jump'; o.yaw = (h.tl - h.fl) * 0.35; }
  else if(P.st === 'splash'){ const a = S.t - P.splT, d = 2 * S.bl; o.pose = 'sit'; o.y = LY + (a < 0.25 ? 0.16 - a * 2.4 : a < d - 0.35 ? -0.45 + Math.sin(a * 9) * 0.04 : -0.45 + (a - (d - 0.35)) / 0.35 * 0.6); o.shake = a > 0.25 && a < d - 0.35 ? 0.25 : 0; o.emo = '💦'; }
  else if(P.finT != null){ const a = S.t - P.finT; o.pose = 'jump'; o.y += Math.abs(Math.sin(a * 6)) * 0.35; o.emo = '🎉'; o.spin = a < 0.6 ? a / 0.6 : 0; }
  else { const kf = (S.t - S.T0) / S.bl, ph = kf - Math.floor(kf); o.sq = S.t > S.T0 ? 1 - Math.max(0, 0.12 - ph * 0.4) : 1; o.y += S.t > S.T0 ? Math.abs(Math.sin(ph * Math.PI)) * 0.05 : 0; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; }
  return o; }
const NOTE = [523.25, 587.33, 659.25, 783.99, 880];   /* 🎵 C D E G A — each lane rings its own note */
function onEvent(V, S, C, e, t){ const fx = V.fx, E = window.DBE.ST.beat;
  if(e.type === 'land'){ const P = S.run[e.i]; P.lastLandT = S.t; fx.burst(E.laneX(e.l), 0.3, E.rowZ(e.r), ['#FFFFFF', '#BDEBFF', '#FFB8D4'], 6, {up: 1.2, spread: 0.5, life: 0.5, size: 0.08, g: 4}); }
  if(e.type === 'splash') fx.burst(E.laneX(e.l), 0.2, E.rowZ(Math.min(S.NR - 1, e.r)), ['#BDEBFF', '#FFFFFF', '#7FC8E8'], 16, {up: 2.6, spread: 0.7, life: 0.7, size: 0.12, g: 9});
  if(e.type === 'finish'){ const bz = E.rowZ(S.NR) - 1.6; fx.burst(0, 5, bz, ['#FF5DA2', '#39C6E8', '#FFC93C', '#7BE05A', '#FFFFFF'], 30, {up: 5, spread: 3, life: 1.4, size: 0.12, g: 3}); }
  if(e.type === 'beat' && e.k % 4 === 0) fx.burst((Math.random() - 0.5) * V.half * 2, 1.5 + Math.random(), E.rowZ(Math.max(0, (S.run.reduce((m, P) => Math.max(m, P.r), 0)) + 3)), ['#FFF6A8', '#D8FF9A'], 3, {up: 0.4, spread: 2.5, life: 1.6, size: 0.06, g: -0.2, puff: true}); }
function trapFx(){}
/* 🎥 behind-high chase up the lagoon (a phone sits a little higher so 3 rows ahead show) */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.6 ? 1.45 : aspect < 0.8 ? 1.2 : 1, z = P.z + V.off; V.cx = V.cx == null ? P.x * 0.4 : V.cx + (P.x * 0.4 - V.cx) * 0.06;
  return {pos: [AX + V.cx, TY + 5.2 * up, z + 6.4 * up], look: [AX + V.cx * 0.6, TY, z - 5.5], fov: aspect < 0.8 ? 60 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x + P.jx, TY, P.z + P.jz]; }
function exit(S){ return [AX + (S.NL / 2) * S.LW + 2.2, 0.33, 2.6]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {noWalk: (S, x, z, y) => y < 0.5 && z < 2.6 && Math.abs(x) < (S.NL - 1) / 2 * S.LW + 2.3, /* 🌊 db-view1: nobody walks on the lagoon */ build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX, NOTE};
})();
if(window.GameParts) GameParts.loaded('DashboreeBeat', 'db-r2b1');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
