
/* ================= 🫧 the 3D view (reads the engine state S, never changes it) ================= */
window.DBV = window.DBV || {};
DBV.tiles = (function(){
'use strict';
const TW = 1.22, TD = 1.15, GAPZ = 1.38, TY = 0.42, Z0 = -6.4;   /* tile size · row step · tile height · first row z (island-local, arena centre x = 1) */
const AX = 1;
const laneX = l => AX + (1.5 - l) * (TW + 0.22), rowZ = r => r < 0 ? Z0 - 2.3 : Z0 + r * GAPZ;
function pos(S, row, lane){ if(row < 0) return [AX + (1.5 - lane) * 1.1, 0.42, rowZ(-1)]; if(row >= S.rows) return [AX + (1.5 - lane) * 0.9, 0.62, rowZ(S.rows - 1) + 2.6]; return [laneX(lane), TY + 0.09, rowZ(row)]; }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); I.root.add(root);
  const len = (S.rows - 1) * GAPZ, zEnd = rowZ(S.rows - 1);
  /* 🏞️ lagoon under the bridge · start + goal platforms · rails of bunting */
  const parts = [[P.geoOf(b => {
      b.add(G.box, '#31B5D3', M(AX, 0.02, (Z0 + zEnd) / 2, 0, 0, 0, 7.2, 0.14, len + 3.2));                               /* the lagoon */
      b.add(G.box, '#2496B8', M(AX, 0.05, (Z0 + zEnd) / 2, 0, 0, 0, 6.0, 0.14, len + 2.2));
      for(const s of [-1, 1]){ for(let r = -1; r <= S.rows; r++){ b.add(G.ico0, r % 2 ? '#C7B193' : '#B39C7E', M(AX + s * 3.8, 0.05, rowZ(Math.max(0, r)) + (r < 0 ? -1.4 : r >= S.rows ? 1.3 : 0), 0.4, r, 0, 0.9, 0.45, 1.1), 0.06); } }
      b.add(new T.CylinderGeometry(2.9, 3.1, 0.5, 20), '#FFD7A8', M(AX, 0.18, rowZ(-1)));                                  /* start platform */
      b.add(new T.CylinderGeometry(2.6, 2.6, 0.06, 20), '#FFFFFF', M(AX, 0.45, rowZ(-1)));
      b.add(new T.CylinderGeometry(2.9, 3.1, 0.6, 20), '#FFE07A', M(AX, 0.25, zEnd + 2.6));                                  /* goal platform */
      b.add(new T.CylinderGeometry(2.4, 2.4, 0.06, 20), '#FFFFFF', M(AX, 0.56, zEnd + 2.6));
      for(let s = 0; s < 8; s++){ const a = s / 8 * Math.PI * 2; b.add(G.box, s % 2 ? '#FF5DA2' : '#39C6E8', M(AX + Math.cos(a) * 2.55, 0.6, zEnd + 2.6 + Math.sin(a) * 2.55, 0, -a, 0, 0.5, 0.08, 0.3)); }
      for(let r = 0; r < S.rows; r++) for(const s of [-1, 1]){ const x = AX + s * 2.95; b.add(G.cyl6, '#F4F1EA', M(x, 0.55, rowZ(r), 0, 0, 0, 0.07, 1.1, 0.07)); } }), at(0, 0, 0)],
    [P.archG('#FF5DA2', '#39C6E8'), M(AX, 0.5, zEnd + 4.4, 0, 0, 0, 0.95)], [P.flagG('#FFD23F'), at(AX + 2.3, 0.55, zEnd + 3.2)], [P.flagG('#7B5FE0'), at(AX - 2.3, 0.55, zEnd + 3.2)]];
  const stage = P.merge(parts); root.add(stage);
  /* 🧱 tiles = ONE instanced layer (each tile its own colour: plain · ✅ green · ❌ red · glowing aim) */
  const tg = P.geoOf(b => { b.add(G.box, '#FFFFFF', M(0, 0, 0, 0, 0, 0, TW, 0.22, TD)); b.add(G.box, '#E6EEF6', M(0, -0.14, 0, 0, 0, 0, TW * 0.9, 0.08, TD * 0.9)); });
  const tiles = K.instanced(tg, K.TOON, S.rows * S.lanes); root.add(tiles);
  /* ✅ / ❌ marks on top (one instanced layer of flat discs) */
  const mg = P.geoOf(b => b.add(new T.CylinderGeometry(0.34, 0.34, 0.04, 14), '#FFFFFF', M(0, 0, 0)));
  const marks = K.instanced(mg, K.TOON, S.rows * S.lanes, false); root.add(marks);
  /* 🎯 your aim ring + 👆 next-row glow */
  const rings = P.rings(8); root.add(rings.mesh);
  /* 🫧 trap props (each ONE mesh, shown only while its trap plays) */
  const props = trapProps(C, root);
  const blobs = P.blobs(8, root); if(blobs.mesh.parent !== root) root.add(blobs.mesh);
  const fx = P.fx(260); root.add(fx.mesh);
  const V = {k, root, stage, tiles, marks, rings, props, blobs, fx, S, look: [], drop: {}, cover: 0};
  return V; }
function trapProps(C, root){ const {K, P} = C, T = K.T, G = K.G, M = K.M, out = {};
  const add = (k, g, mat) => { const m = new T.Mesh(g, mat || K.TOON); if(!mat) m.add(new T.Mesh(g, K.outFor(K.TOON))); m.visible = false; root.add(m); out[k] = m; return m; };
  add('bubble', new T.SphereGeometry(0.85, 24, 16), new T.MeshBasicMaterial({color: 0xBFEFFF, transparent: true, opacity: 0.36, depthWrite: false}));
  add('slime', P.geoOf(b => { b.add(G.ico1, '#7BE05A', M(0, 0.05, 0, 0, 0, 0, 1.25, 0.14, 1.1)); for(let i = 0; i < 6; i++) b.add(G.ico1, '#5CC93F', M(Math.cos(i) * 0.5, 0.12, Math.sin(i * 1.3) * 0.4, 0, 0, 0, 0.26, 0.16, 0.26)); }));
  add('stinky', P.geoOf(b => { for(let i = 0; i < 7; i++) b.add(G.ico1, i % 2 ? '#A8D86A' : '#8CC24E', M(Math.cos(i * 0.9) * 0.6, 0.9 + (i % 3) * 0.35, Math.sin(i * 0.9) * 0.5, 0, 0, 0, 0.55)); }));
  add('flapL', P.geoOf(b => b.add(G.box, '#FFFFFF', M(0.3, 0, 0, 0, 0, 0, 0.6, 0.18, 1.1))));
  add('flapR', P.geoOf(b => b.add(G.box, '#FFFFFF', M(-0.3, 0, 0, 0, 0, 0, 0.6, 0.18, 1.1))));
  add('banana', P.geoOf(b => { for(let i = 0; i < 5; i++){ const a = -0.8 + i * 0.4; b.add(G.ico1, '#FFD93B', M(Math.sin(a) * 0.35, 0.06, Math.cos(a) * 0.35 - 0.2, 0, a, 0, 0.18, 0.1, 0.28)); } b.add(G.box, '#7A5A20', M(-0.28, 0.08, 0.1, 0, 0.5, 0, 0.06, 0.06, 0.12)); }));
  add('spring', P.geoOf(b => { for(let i = 0; i < 7; i++) b.add(new T.TorusGeometry(0.3, 0.05, 6, 16), i % 2 ? '#C9CED6' : '#E6EAF0', M(0, 0.08 + i * 0.11, 0, Math.PI / 2, 0, 0)); b.add(G.cyl8, '#FF5DA2', M(0, 0.86, 0, 0, 0, 0, 0.8, 0.08, 0.8)); }));
  add('ice', P.geoOf(b => { b.add(G.box, '#BFEFFF', M(0, 0, 0, 0, 0, 0, 1.24, 0.24, 1.17)); for(let i = 0; i < 4; i++) b.add(G.box, '#FFFFFF', M(-0.3 + i * 0.2, 0.13, -0.2 + i * 0.13, 0, i, 0, 0.3, 0.02, 0.04)); }));
  add('whoopee', P.geoOf(b => { b.add(G.ico1, '#FF8FC8', M(0, 0.12, 0, 0, 0, 0, 0.9, 0.24, 0.8)); b.add(G.cyl8, '#E0559C', M(0, 0.12, 0.45, Math.PI / 2, 0, 0, 0.16, 0.25, 0.16)); }));
  add('tickle', P.geoOf(b => { for(let i = 0; i < 9; i++){ const t = i / 8; b.add(G.ico1, i % 2 ? '#9B5DE5' : '#B57BF0', M(Math.sin(t * 3) * 0.3, t * 2.0, 0, 0, 0, 0, 0.34 - t * 0.2)); } b.add(G.ico1, '#FFD0F0', M(Math.sin(3) * 0.3 + 0.1, 2.0, 0.1, 0, 0, 0, 0.12)); }));
  return out; }
const COL = {plain: '#F3F7FB', aim: '#FFF3A6', real: '#7EE08A', fake: '#FF8A8A', two: '#FFFFFF'};
let _M = null, _C = null, _q = null, _v = null, _s = null;
function mat(T, x, y, z, rx, sc){ if(!_M){ _M = new T.Matrix4(); _C = new T.Color(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); }
  _q.setFromAxisAngle(_v.set(1, 0, 0), rx || 0); return _M.compose(_v.set(x, y, z), _q, _s.set(sc || 1, sc || 1, sc || 1)); }
/* every frame: tiles · marks · aim · runners · trap props · FX */
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, M = K.M;
  const im = V.tiles, mk = V.marks; let n = 0, nm = 0;
  const P0 = S.run[me], aimRow = P0 && !P0.done ? P0.row + 1 : -9;
  for(let r = 0; r < S.rows; r++) for(let l = 0; l < S.lanes; l++){ const Tl = S.tiles[r][l]; let y = TY, rx = 0, sc = 1, hide = false;
    const tr = S.run.find(Q => Q.trap && Q.trap.at.row === r && Q.trap.at.lane === l);   /* a tile playing its trap */
    if(tr && tr.trap.kind === 'trapdoor') hide = true;
    if(tr && tr.trap.kind === 'spring'){ const u = (S.t - tr.trap.t0) / 0.3; y += u < 1 ? Math.sin(u * Math.PI) * 0.12 : 0; }
    if(!hide){ im.setMatrixAt(n, mat(T, laneX(l), y, rowZ(r), rx, sc));
      const c = Tl.mark === 1 ? COL.real : Tl.mark === -1 ? COL.fake : (r === aimRow && l === (P0 && P0.aim) && P0.st === 'idle') ? COL.aim : COL.plain;
      im.setColorAt(n, _C.set(c)); n++; }
    if(Tl.mark && !hide){ mk.setMatrixAt(nm, mat(T, laneX(l), y + 0.13, rowZ(r))); mk.setColorAt(nm, _C.set(Tl.mark === 1 ? '#2FBF4A' : '#F0444F')); nm++; } }
  K.setCount(im, n); im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true;
  K.setCount(mk, nm); mk.instanceMatrix.needsUpdate = true; mk.instanceColor.needsUpdate = true;
  /* 🎯 aim ring on the next row (yours) + faint rings on the 🌱 tiles nobody tried */
  let nr = 0; if(P0 && !P0.done && P0.st === 'idle' && aimRow < S.rows){ const pulse = 0.5 + 0.08 * Math.sin(t * 6); V.rings.put(nr++, laneX(P0.aim), TY + 0.14, rowZ(aimRow), pulse, '#FFB800'); }
  else if(P0 && !P0.done && P0.st === 'idle' && aimRow >= S.rows){ V.rings.put(nr++, AX, 0.66, rowZ(S.rows - 1) + 2.6, 1.3 + 0.1 * Math.sin(t * 5), '#FFB800'); }
  V.rings.done(nr); }
/* the runner's place this frame (hop arcs · trap motions) — returns {x, y, z, yaw, pose, air, lie, sq, shake, spin, show} */
function runnerAt(V, S, i, t){ const P = S.run[i], o = {yaw: 0, pose: 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  const p = pos(S, P.row, P.lane); [o.x, o.y, o.z] = p;
  if(P.st === 'hop'){ const u = Math.min(1, (S.t - P.t0) / S.hop), a = pos(S, P.from.row, P.from.lane), b = pos(S, P.to.row, P.to.lane);
    o.x = a[0] + (b[0] - a[0]) * u; o.z = a[2] + (b[2] - a[2]) * u; o.y = a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 0.75; o.air = u; o.yaw = Math.atan2(b[0] - a[0], b[2] - a[2]) * 0.5; }
  else if(P.st === 'trap'){ const tr = P.trap, k = tr.kind, u = (S.t - tr.t0), L = tr.until - tr.t0, f = Math.min(1, u / L), at = pos(S, tr.at.row, tr.at.lane), ret = pos(S, tr.ret.row, tr.ret.lane);
    const back = (s0) => { const w = Math.max(0, (f - s0) / (1 - s0)), e = w * w * (3 - 2 * w); return [at[0] + (ret[0] - at[0]) * e, at[1] + (ret[1] - at[1]) * e, at[2] + (ret[2] - at[2]) * e, w]; };
    [o.x, o.y, o.z] = at;
    if(k === 'bubble'){ const [x, y, z, w] = back(0.35); o.x = x; o.z = z; o.y = y + Math.min(1, f / 0.3) * 1.6 * (1 - w) + Math.sin(u * 4) * 0.1 * (1 - w); o.pose = 'jump'; o.air = 0.5; o.spin = u * 1.5; o.emo = '🫧'; }
    else if(k === 'trapdoor'){ if(f < 0.4){ o.y = at[1] - (f / 0.4) * (f / 0.4) * 1.9; o.pose = 'jump'; o.air = 0.5; o.emo = '😲'; } else { const [x, y, z, w] = back(0.4); o.x = x; o.z = z; o.y = y + Math.sin(w * Math.PI) * 2.4 - (1 - w) * 0.2; o.air = w; o.emo = '💦'; } }
    else if(k === 'spring'){ const [x, y, z, w] = back(0.12); o.x = x; o.z = z; o.y = y + Math.sin(w * Math.PI) * 4.2; o.air = Math.min(0.99, w); o.spin = w * Math.PI * 2; o.emo = '🌀'; }
    else if(k === 'banana'){ const [x, y, z, w] = back(0.15); o.x = x; o.z = z; o.y = y; o.lie = Math.min(1, f * 4) * (1 - Math.max(0, (f - 0.85) / 0.15)) * 0.9; o.pose = 'sit'; o.spin = Math.sin(u * 10) * 0.4 * (1 - f); o.emo = '🍌'; }
    else if(k === 'ice'){ const s = Math.sin(Math.min(1, f / 0.5) * Math.PI) * 0.9 * (P.lane < 2 ? 1 : -1); const [x, y, z] = back(0.55); o.x = (f < 0.55 ? at[0] + s : x); o.z = z; o.y = y; o.pose = 'tpose'; o.tz = s * 0.2; o.emo = '🧊'; }
    else if(k === 'slime'){ const [x, y, z] = back(0.85); o.x = x; o.y = y - (f < 0.85 ? 0.12 : 0); o.z = z; o.pose = 'crouch'; o.shake = f < 0.85 ? 1 : 0; o.emo = '🟢'; }
    else if(k === 'stinky'){ const [x, y, z] = back(0.85); o.x = x; o.y = y; o.z = z; o.lie = f < 0.15 ? f / 0.15 : f < 0.8 ? 1 : 1 - (f - 0.8) / 0.05; o.lie = Math.max(0, Math.min(1, o.lie)); o.pose = f < 0.85 ? 'sit' : 'idle'; o.emo = f < 0.8 ? '💫' : '😆'; }
    else if(k === 'whoopee'){ const [x, y, z] = back(0.85); o.x = x; o.y = y; o.z = z; o.pose = 'crouch'; o.shake = f < 0.85 ? 0.7 : 0; o.sq = 1 + Math.sin(u * 30) * 0.03; o.emo = '😂'; }
    else if(k === 'confetti'){ const [x, y, z] = back(0.85); o.x = x; o.y = y; o.z = z; o.pose = 'wave'; o.emo = '🎊'; }
    else if(k === 'tickle'){ const [x, y, z] = back(0.85); o.x = x; o.y = y; o.z = z; o.pose = 'wave'; o.shake = f < 0.85 ? 1.2 : 0; o.emo = '🤣'; } }
  else if(P.done){ o.pose = 'wave'; o.yaw = Math.PI; }
  else if(P.st === 'idle'){ const nl = P.aim; o.yaw = (nl - P.lane) * 0.25; }
  return o; }
function trapFx(V, S, C, t){ const {K} = C, M = K.M; Object.values(V.props).forEach(m => { m.visible = false; });
  S.run.forEach((P, i) => { if(P.st !== 'trap') return; const tr = P.trap, k = tr.kind, at = pos(S, tr.at.row, tr.at.lane), f = (S.t - tr.t0) / (tr.until - tr.t0), pr = V.props;
    const show = (m, x, y, z, s, ry, rx) => { if(!m || m.visible) return; m.visible = true; m.position.set(x, y, z); m.scale.setScalar(s || 1); m.rotation.set(rx || 0, ry || 0, 0); };
    if(k === 'bubble' && f < 0.92){ const o = runnerAt(V, S, i, t); show(pr.bubble, o.x, o.y + 0.7, o.z, f > 0.85 ? 1 + (f - 0.85) * 4 : 1); }
    if(k === 'slime') show(pr.slime, at[0], 0.52, at[2], Math.min(1, f * 5));
    if(k === 'stinky' && f < 0.85) show(pr.stinky, at[0], 0.42 + f * 0.6, at[2], 0.6 + f * 0.8, t);
    if(k === 'trapdoor'){ const a = Math.min(1, f * 6) * 1.6 * (f > 0.85 ? (1 - f) / 0.15 : 1); show(pr.flapL, at[0] - TW / 2, TY, at[2], 1, 0, 0); pr.flapL.rotation.z = -a; show(pr.flapR, at[0] + TW / 2, TY, at[2], 1, 0, 0); pr.flapR.rotation.z = a; }
    if(k === 'banana' && f < 0.6) show(pr.banana, at[0], TY + 0.12, at[2], 1, t * 3);
    if(k === 'spring' && f < 0.5){ const s = f < 0.12 ? 0.4 + f / 0.12 * 0.9 : 1.3 - (f - 0.12); show(pr.spring, at[0], TY + 0.1, at[2], 1); pr.spring.scale.set(1, Math.max(0.3, s), 1); }
    if(k === 'ice') show(pr.ice, at[0], TY + 0.01, at[2], 1.02);
    if(k === 'whoopee' && f < 0.85) show(pr.whoopee, at[0], TY + 0.12, at[2], 1 - Math.max(0, Math.sin(t * 20)) * 0.15 * (1 - f));
    if(k === 'tickle' && f < 0.85){ const up = Math.min(1, f * 5) * (f > 0.7 ? (0.85 - f) / 0.15 : 1); show(pr.tickle, at[0] + 0.9, -1.6 + up * 1.7, at[2], 1); pr.tickle.rotation.z = Math.sin(t * 9) * 0.35; } }); }
function onEvent(V, S, C, e, t){ const fx = V.fx;
  if(e.type === 'mark' || e.type === 'land' && e.real){ const x = laneX(e.lane), z = rowZ(e.row); if(e.type === 'mark' && e.real) fx.burst(x, TY + 0.2, z, ['#7EE08A', '#FFFFFF', '#2FBF4A'], 10, {up: 2.2, spread: 1.2, life: 0.5, size: 0.08}); }
  if(e.type === 'trap'){ const x = laneX(e.lane), z = rowZ(e.row);
    const cols = {bubble: ['#BFEFFF', '#FFFFFF'], slime: ['#7BE05A', '#5CC93F'], stinky: ['#A8D86A', '#8CC24E'], trapdoor: ['#FFFFFF', '#31B5D3'], banana: ['#FFD93B'], spring: ['#FF5DA2', '#C9CED6'], ice: ['#BFEFFF', '#FFFFFF'], whoopee: ['#FF8FC8'], confetti: ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0', '#2EC4B6'], tickle: ['#B57BF0', '#FFD0F0']}[e.kind] || ['#FFFFFF'];
    fx.burst(x, TY + 0.4, z, cols, e.kind === 'confetti' ? 60 : 18, {up: e.kind === 'confetti' ? 6 : 3, spread: e.kind === 'confetti' ? 3 : 1.6, life: e.kind === 'confetti' ? 1.6 : 0.8, size: 0.1, puff: e.kind === 'stinky' || e.kind === 'whoopee'}); }
  if(e.type === 'finish'){ const g = pos(S, S.rows, 0); fx.burst(g[0], g[1] + 0.6, g[2], ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0', '#FFFFFF'], 40, {up: 6, spread: 2.4, life: 1.4, size: 0.1}); } }
/* 🎥 behind-high chase cam: looks ahead up the bridge (pitch ② framing) */
function cam(V, S, me, aspect, t){ const P = S.run[me], o = runnerAt(V, S, me, t), up = aspect < 0.8 ? 1.25 : 1, lead = 3.2;
  return {pos: [AX + (o.x - AX) * 0.35, 6.2 * up + 1.0, o.z - 7.0 * up], look: [AX + (o.x - AX) * 0.3, 0.2, o.z + lead], fov: aspect < 0.8 ? 58 : 50}; }
function start(S, i){ return pos(S, -1, i % 4); }
function exit(S){ return pos(S, S.rows, 0); }
function dispose(V){ if(V.blobs && V.blobs.remove) V.blobs.remove(); if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry && !o.userData.keep) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, pos, laneX, rowZ, TY, AX};
})();
