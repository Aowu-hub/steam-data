
/* ================= 🤾 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.dodge = (function(){
'use strict';
const AX = 1, TEAM = ['#FF5DA2', '#39C6E8'];
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const X = S.X, Z = S.Z;
  const stage = P.merge([[P.geoOf(b => {
      b.add(G.box, '#7FBF63', M(0, 0.1, 0, 0, 0, 0, X * 2 + 3.2, 0.3, Z * 2 + 5.2), 0.02);                                   /* the grass pitch */
      b.add(G.box, '#FFD6E8', M(0, 0.26, -Z / 2, 0, 0, 0, X * 2, 0.04, Z));  b.add(G.box, '#D2F1FA', M(0, 0.26, Z / 2, 0, 0, 0, X * 2, 0.04, Z));   /* team halves */
      b.add(G.box, '#FFB067', M(0, 0.26, Z + 1.1, 0, 0, 0, X * 2 + 1.0, 0.045, 1.2)); b.add(G.box, '#FFB067', M(0, 0.26, -Z - 1.1, 0, 0, 0, X * 2 + 1.0, 0.045, 1.2));   /* 🟧 jails */
      for(const [x, z, w, d] of [[0, 0, X * 2, 0.12], [-X, 0, 0.1, Z * 2], [X, 0, 0.1, Z * 2], [0, -Z, X * 2, 0.1], [0, Z, X * 2, 0.1]]) b.add(G.box, '#FFFFFF', M(x, 0.29, z, 0, 0, 0, w, 0.03, d));
      for(let s = 0; s < 2; s++) for(let k2 = 0; k2 <= 10; k2++){ const e = X + 0.8; b.add(G.cyl8, k2 % 2 ? '#FFD23F' : '#FF7A45', M(s ? e : -e, 0.45, -Z - 1.9 + k2 * (Z * 2 + 3.8) / 10, 0, 0, 0, 0.16, 0.4, 0.16)); }
      for(const s of [-1, 1]) for(let k2 = 0; k2 <= 8; k2++) b.add(G.cyl8, k2 % 2 ? '#FFD23F' : '#FF7A45', M(-X - 0.8 + k2 * (X * 2 + 1.6) / 8, 0.45, s * (Z + 1.9), 0, 0, 0, 0.16, 0.4, 0.16));
      b.add(G.box, '#FFFFFF', M(0, 0.32, 0, 0, 0, 0, 0.6, 0.06, 0.6)); }), at(0, 0, 0)],
    [P.flagG(TEAM[0]), at(-X - 1.1, 0.25, -Z - 2.3)], [P.flagG(TEAM[0]), at(X + 1.1, 0.25, -Z - 2.3)], [P.flagG(TEAM[1]), at(-X - 1.1, 0.25, Z + 2.3)], [P.flagG(TEAM[1]), at(X + 1.1, 0.25, Z + 2.3)]]);
  root.add(stage);
  const bg = P.geoOf(b => { b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.48)); b.add(new T.TorusGeometry(0.235, 0.025, 6, 18), '#FFFFFF', M(0, 0, 0, Math.PI / 2, 0, 0)); });
  const balls = K.instanced(bg, K.TOON, 4); root.add(balls); if(K.ink) K.ink(balls, true);   /* the balls are key items → their line stays under softcel */
  const blobs = P.blobs(6, root); if(blobs.mesh.parent !== root) root.add(blobs.mesh);
  const rings = P.rings(4); root.add(rings.mesh);
  const fx = P.fx(200); root.add(fx.mesh);
  return {k, root, stage, balls, blobs, rings, fx, S}; }
let _M = null, _q, _v, _s, _C, _e;
function mat(T, x, y, z, r){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _C = new T.Color(); _e = new T.Euler(); } _q.setFromEuler(_e.set(r, r * 0.7, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); }
function sync(V, S, C, t, dt, me){ const T = C.K.T; let n = 0, nb = 0;
  S.balls.forEach(B => { V.balls.setMatrixAt(n, mat(T, B.x, B.y + 0.04, B.z, B.st === 'held' ? 0 : (B.x + B.z) * 2.5)); V.balls.setColorAt(n, _C.set(B.st === 'fly' ? (B.team === 0 ? '#FF4D8A' : '#2EA8E0') : '#FF5A4D')); n++;
    V.blobs.put(nb++, B.x, 0.27, B.z, 0.55, 1 - Math.min(1, B.y / 3)); });
  C.K.setCount(V.balls, n); V.balls.instanceMatrix.needsUpdate = true; V.balls.instanceColor.needsUpdate = true; V.blobs.done(nb);
  /* your team ring under you + a glow on the ball you could grab next */
  let nr = 0; const P0 = S.run[me]; if(P0){ V.rings.put(nr++, P0.x, 0.3, P0.z, 0.62, TEAM[P0.team]);
    if(P0.hold < 0){ let best = null, bd = 1e9; S.balls.forEach(B => { if(B.st !== 'free') return; const d = Math.hypot(B.x - P0.x, B.z - P0.z); if(d < bd){ bd = d; best = B; } }); if(best) V.rings.put(nr++, best.x, 0.3, best.z, 0.42 + 0.05 * Math.sin(t * 6), '#FFD23F'); } }
  V.rings.done(nr); V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], L = DBE.ST.dodge.lift(P), o = {x: AX + P.x, y: 0.33 + L, z: P.z, yaw: P.yaw, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.jt >= 0) o.air = P.jt / 0.55;
  if(P.sl > 0){ o.pose = 'sit'; o.lie = 0.62; o.y = 0.33; }
  if(P.wind > 0){ o.pose = 'wave'; o.tx = 0.12; }
  if(P.thr > 0){ o.pose = 'wave'; o.tx = -0.15; }
  if(P.stun > 0){ o.pose = 'bend'; o.tx = Math.sin((1 - P.stun / 0.7) * Math.PI) * 0.5; o.emo = '💥'; }
  if(P.out && !P.walk && P.hold < 0 && !P.moving) o.pose = 'wave';
  if(P.walk) o.pose = 'walk';
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx;
  if(e.type === 'hit'){ const P = S.run[e.i]; fx.burst(P.x, 1.1, P.z, ['#FFE45C', '#FFFFFF', '#FF5A4D'], 18, {up: 3, spread: 1.6, life: 0.7, size: 0.1}); }
  if(e.type === 'bounce') fx.burst(e.x, 0.3, e.z, ['#E8F6D8', '#FFFFFF'], 6, {up: 1.4, spread: 0.8, life: 0.4, size: 0.07, puff: true});
  if(e.type === 'back'){ const P = S.run[e.i]; fx.burst(P.x, 1.4, P.z, ['#FF5DA2', '#39C6E8', '#FFC93C', '#FFFFFF'], 30, {up: 5, spread: 2, life: 1.1, size: 0.1}); } }
function trapFx(){}
/* 🎥 behind you, the whole court in view · in jail (behind the other team) the camera turns round so you still throw "up" the screen */
function cam(V, S, me, aspect, t){ const P = S.run[me], flip = (P.team === 0) === !P.out ? 1 : -1, up = aspect < 0.8 ? 1.35 : 1, x = AX + P.x * 0.35;
  return {pos: [x, 9.6 * up, -flip * (S.Z + 6.2 * up)], look: [x, 0, flip * 0.8], fov: aspect < 0.8 ? 62 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, 0.33, P.z]; }
function exit(S){ return [AX, 0.33, S.Z + 2.4]; }
function dispose(V){ if(V.blobs && V.blobs.remove) V.blobs.remove(); if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX, TEAM};
})();
