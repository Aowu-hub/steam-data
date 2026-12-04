
/* ================= 🌧️ the 3D view ================= */
window.DBV = window.DBV || {};
DBV.rain = (function(){
'use strict';
const AX = 1, FALL = 0.55, H0 = 8.5;
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const N = S.N, CELL = S.CELL, half = S.HALF;
  /* 🟫 the plaza: a raised stone square with a chequer of party tiles + a low rail */
  const stage = P.merge([[P.geoOf(b => { b.add(G.box, '#B9A390', M(0, 0.12, 0, 0, 0, 0, half * 2 + 1.4, 0.36, half * 2 + 1.4), 0.03);
      for(let r = 0; r < N; r++) for(let c = 0; c < N; c++) b.add(G.box, (c + r) % 2 ? '#F3E6D6' : '#E8D5C0', M((c - N / 2 + 0.5) * CELL, 0.31, (r - N / 2 + 0.5) * CELL, 0, 0, 0, CELL - 0.06, 0.04, CELL - 0.06));
      for(let s = 0; s < 4; s++) for(let k2 = 0; k2 <= N; k2++){ const a = (k2 - N / 2) * CELL, e = half + 0.55, x = s < 2 ? a : (s === 2 ? -e : e), z = s < 2 ? (s ? e : -e) : a;
        b.add(G.cyl8, k2 % 2 ? '#FF7A45' : '#FFC93C', M(x, 0.55, z, 0, 0, 0, 0.18, 0.5, 0.18)); } }), at(0, 0, 0)],
    [P.flagG('#FF5DA2'), at(-half - 0.6, 0.3, -half - 0.6)], [P.flagG('#39C6E8'), at(half + 0.6, 0.3, -half - 0.6)], [P.flagG('#FFC93C'), at(-half - 0.6, 0.3, half + 0.6)], [P.flagG('#7B5FE0'), at(half + 0.6, 0.3, half + 0.6)]]);
  root.add(stage);
  /* ☁️ the party cloud (one merged mesh) */
  const cloud = P.merge([[P.geoOf(b => { for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2, r = 2.2 + (i % 3) * 1.1; b.add(G.ico1, i % 2 ? '#F4F7FB' : '#E3E9F2', M(Math.cos(a) * r, (i % 4) * 0.25, Math.sin(a) * r * 0.85, 0, 0, 0, 2.4 - (i % 3) * 0.3, 1.5, 2.1)); }
      b.add(G.ico1, '#FFFFFF', M(0, 0.6, 0, 0, 0, 0, 4.2, 2.2, 3.8)); b.add(G.ico1, '#2B3550', M(-0.8, 0.3, -2.1, 0, 0, 0, 0.3)); b.add(G.ico1, '#2B3550', M(0.8, 0.3, -2.1, 0, 0, 0, 0.3)); b.add(G.box, '#FF8FC8', M(0, -0.25, -2.05, 0, 0, 0, 0.6, 0.12, 0.1)); }), at(0, 0, 0)]]);
  cloud.position.set(0, H0 + 1.4, 0.6); root.add(cloud);
  /* 🛏️ 🍎 ❄️ drop items = ONE instanced layer of the run's kind */
  const kind = S.kind, ig = P.geoOf(b => {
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
  V.cloud.position.x = Math.sin(t * 0.4) * 1.2; V.cloud.position.y = H0 + 1.4 + Math.sin(t * 1.3) * 0.15; V.cloud.rotation.y = Math.sin(t * 0.3) * 0.1;
  for(const d of S.drops){ const left = d.land - S.t;
    if(!d.landed){ const w = 1 - Math.max(0, left) / (d.land - d.warnT), pulse = 0.55 + 0.1 * Math.sin(t * 10 + d.id);
      V.rings.put(nr++, d.x, 0.36, d.z, pulse * (0.7 + 0.3 * w), w > 0.7 ? '#FF4D4D' : w > 0.4 ? '#FF9F1C' : '#FFD93B');
      if(left < FALL){ const u = 1 - left / FALL, y = H0 - (H0 - 0.6) * u * u; V.items.setMatrixAt(ni, mat(T, d.x, y, d.z, d.spin + t * 3, d.spin, 1)); V.items.setColorAt(ni, _C.set(TINT[S.kind][d.tint])); ni++;
        V.blobs.put(nb++, d.x, 0.33, d.z, 0.9 * (0.4 + 0.6 * u), u); } }
    else { const u = (S.t - d.landT) / 0.7, sq = Math.max(0.05, 1 - u); V.items.setMatrixAt(ni, mat(T, d.x, 0.45 - u * 0.2, d.z, 0, d.spin, 1 + u * 0.6, 0.5 * sq)); V.items.setColorAt(ni, _C.set(TINT[S.kind][d.tint])); ni++; } }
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
