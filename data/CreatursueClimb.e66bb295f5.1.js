
(function(){
'use strict';
if(window.CreatursueClimb) return;
const STEP = 0.3, REACH = 2.75, HOP = 0.62, GRAV = 9.8, V0 = 3.5, ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
function make(o){
  const {T, W, S} = o, H = W.half - 2.2, ray = new T.Raycaster(), from = new T.Vector3(), down = new T.Vector3(0, -1, 0), hits = [];
  /* every stone and log of the map as a hidden mesh with a round border; a ray from above finds its real skin */
  const L = (W.tops ? W.tops() : []).map(q => { const m = new T.Mesh(q.geo); m.matrixAutoUpdate = false; m.matrix.copy(q.m); m.matrixWorld.copy(q.m); if(!q.geo.boundingSphere) q.geo.computeBoundingSphere(); const s = q.geo.boundingSphere.clone().applyMatrix4(q.m); if(q.on) m.material.side = T.DoubleSide; return {m, x: s.center.x, z: s.center.z, r: s.radius, on: q.on}; });
  const grid = new Map(); L.forEach(q => { for(let i = Math.floor((q.x - q.r) / 4); i <= Math.floor((q.x + q.r) / 4); i++) for(let j = Math.floor((q.z - q.r) / 4); j <= Math.floor((q.z + q.r) / 4); j++){ const k = i + '|' + j; if(!grid.has(k)) grid.set(k, []); grid.get(k).push(q); } });
  function top(x, z, y){ let b = -1e9; const c = grid.get(Math.floor(x / 4) + '|' + Math.floor(z / 4)); if(!c) return b; from.set(x, y, z); ray.set(from, down); ray.far = 6;
    for(const q of c){ const dx = q.x - x, dz = q.z - z; if(dx * dx + dz * dz > q.r * q.r || (q.on && !q.on())) continue; hits.length = 0; ray.intersectObject(q.m, false, hits); if(hits.length && hits[0].point.y > b) b = hits[0].point.y; } return b; }
  const flat = (x, z, y) => { let b = -1e9; if(S) for(const s of S.near(x, z, x, z)){ if(s.tag !== 'camp' || s.y1 > y || s.y1 < b) continue; const ex = x - s.x, ez = z - s.z, u = ex * s.c - ez * s.s, v = ex * s.s + ez * s.c; if(s.r != null ? ex * ex + ez * ez < s.r * s.r : Math.abs(u) < s.hx && Math.abs(v) < s.hz) b = s.y1; } return b; };
  const foot = (x, z, y) => Math.max(W.h(x, z, y + STEP), top(x, z, y + STEP), flat(x, z, y + STEP));
  /* 🪜 cs-care1: a ladder (W.climbs: a = its foot, b = its top, out = where you step off, fx fz = the way it faces): up from below, down from the top */
  const ladder = (me, fx, fz) => { for(const q of W.climbs || []){ const lo = Math.hypot(me.x - q.a.x, me.z - q.a.z), hi = Math.hypot(me.x - q.out.x, me.z - q.out.z); if(lo < 0.9 && Math.abs(me.y - q.a.y) < 0.7 && fx * q.fx + fz * q.fz > 0.3) return {lad: q, down: false, rise: q.b.y - me.y, x: q.out.x, z: q.out.z, y: q.out.y, face: 0.3, hop: false}; if(hi < 0.8 && Math.abs(me.y - q.out.y) < 0.5) return {lad: q, down: true, rise: 0, x: q.a.x, z: q.a.z, y: q.a.y, face: 0.3, hop: false}; } return null; };
  function up(me, fx, fz){ const lad = ladder(me, fx, fz); if(lad) return lad; const g = me.y; let face = 0, best = null; if(top(me.x, me.z, g + REACH + 0.3) > g + 0.36) return null;   /* a stone hangs over its head */
    for(let d = 0.1; d < 2.2; d += 0.1){ const x = me.x + fx * d, z = me.z + fz * d; if(Math.abs(x) > H || Math.abs(z) > H) break; const y = Math.max(W.h(x, z, g + REACH + 0.3), top(x, z, g + REACH + 0.3));
      if(!face){ if(d > 1.05) return null; if(y > g + 0.36) face = d; else continue; } if(d > face + 1.1) break; if(!best || y > best.y + 0.015) best = {x, z, y, d}; }
    if(!best || best.y - g > REACH || best.y - g < 0.36) return null; if(S && S.depth(best.x, best.z, 0.16, {y: best.y - 0.02, h: 1.1}) > 0.05) return null;
    if(W.open && !W.open(me.x, g, me.z, best.x, best.y, best.z)) return null;   /* cs-m9a: rock between you and that ledge */
    const rise = best.y - g; return {rise, x: best.x, z: best.z, y: best.y, face, hop: rise <= HOP}; }
  /* the way up lies on the real skin of the stone: points every 5 cm along the nose, by length, with the slope around each (the body leans on it) */
  function skin(p, u){ const D = Math.hypot(u.x - p.x, u.z - p.z), n = Math.max(8, Math.ceil(D / 0.05)), P = [{d: 0, y: p.y}]; let y = p.y, len = 0; for(let i = 0; i <= n; i++){ const d = D * i / n, x = p.x + p.fx * d, z = p.z + p.fz * d; y = i === n ? u.y : Math.min(u.y, Math.max(y, W.h(x, z, p.y + REACH + 0.3), top(x, z, p.y + REACH + 0.3))); const a = P[P.length - 1]; if(a && y - a.y > 0.08){ const m = Math.ceil((y - a.y) / 0.08), ay = a.y; for(let q = 1; q < m; q++) P.push({d: a.d, y: ay + (y - ay) * q / m}); } P.push({d, y}); }
    P.forEach((q, i) => { if(i) len += Math.hypot(q.d - P[i - 1].d, q.y - P[i - 1].y); q.s = len; }); const at = (s, o2) => { s = Math.max(0, Math.min(len, s)); let i = 1; while(i < P.length - 1 && P[i].s < s) i++; const a = P[i - 1], b = P[i], k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 1; o2.d = lerp(a.d, b.d, k); o2.y = lerp(a.y, b.y, k); return o2; }; return {len, at}; }
  const A0 = {d: 0, y: 0}, A1 = {d: 0, y: 0};
  function begin(me, fx, fz){ if(me.fly || me.ride) return null; const u = up(me, fx, fz), p = {x: me.x, y: me.y, z: me.z, fx, fz, t: 0, tilt: 0};
    if(!u) me.fly = Object.assign(p, {kind: 'jump', vy: V0, wind: 0.12, T: 0.12 + 2 * V0 / GRAV});
    else if(u.lad) me.fly = Object.assign(p, {kind: 'ladder', u, fx: u.lad.fx, fz: u.lad.fz, T: 0.9 + Math.abs(u.lad.b.y - u.lad.a.y) / 1.05});
    else if(u.hop) me.fly = Object.assign(p, {kind: 'hop', u, wind: 0.12, T: 0.12 + 0.6});
    else { const w = skin(p, u); me.fly = Object.assign(p, {kind: 'climb', u, w, s0: Math.max(0, u.face - 0.32), T: 0.5 + (w.len - Math.max(0, u.face - 0.32)) * 0.62}); }
    me.landT = 9; return me.fly; }
  function fall(me){ me.fly = {kind: 'fall', x: me.x, y: me.y, z: me.z, t: 0, vy: 0, wind: 0, T: 9, tilt: 0}; me.landT = 9; }
  function land(me){ me.fly = null; me.landT = 0; }
  /* off the ground: jump and fall keep the walking speed (vx vz) and slide along walls; hop and climb follow their own way */
  function tick(me, dt, vx, vz){ const f = me.fly; if(me.landT != null) me.landT += dt; if(!f) return false; f.t += dt;
    if(f.kind === 'ladder'){ const q = f.u.lad, t0 = 0.4, t1 = f.T - 0.5, go = f.u.down, k = Math.min(1, Math.max(0, (f.t - t0) / (t1 - t0))), e0 = Math.min(1, f.t / t0), e1 = Math.min(1, Math.max(0, (f.t - t1) / 0.5)), A = go ? q.b : q.a, B = go ? q.a : q.b; f.k = k; { const n = Math.max(1, Math.round(Math.abs(q.b.y - q.a.y) / 0.6)), c = k * n, v = (c % 1) * 1.4, S = (a, b, y) => { const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); }; f.n = n; f.r = Math.min(1, (Math.floor(c) * 2 + S(0.3, 0.62, v) + S(1, 1.32, v)) / (2 * n)); f.beat = Math.floor(c * 2); }   /* hand over hand: the body rises on each pull (MotionFarm travel.climb) */
      if(f.t < t0){ me.x = lerp(f.x, A.x, ease(e0)); me.z = lerp(f.z, A.z, ease(e0)); me.y = lerp(f.y, A.y, ease(e0)); } else if(e1 <= 0){ me.x = lerp(A.x, B.x, f.r); me.z = lerp(A.z, B.z, f.r); me.y = lerp(A.y, B.y, f.r); } else { me.x = lerp(B.x, f.u.x, ease(e1)); me.z = lerp(B.z, f.u.z, ease(e1)); me.y = lerp(B.y, f.u.y, ease(e1)); } if(f.t >= f.T){ me.x = f.u.x; me.z = f.u.z; me.y = f.u.y; land(me); } return true; }
    if(f.kind === 'hop'){ const k = Math.max(0, (f.t - f.wind) / (f.T - f.wind)), e = Math.min(1, k), top1 = f.u.rise + 0.24; me.x = lerp(f.x, f.u.x, ease(e)); me.z = lerp(f.z, f.u.z, ease(e)); me.y = e < 0.5 ? f.y + top1 * (1 - (1 - 2 * e) * (1 - 2 * e)) : f.u.y + 0.24 * (1 - (2 * e - 1) * (2 * e - 1)); if(k >= 1){ me.y = f.u.y; land(me); } return true; }
    if(f.kind === 'climb'){ const k = Math.min(1, f.t / f.T), q = lerp(f.s0 * Math.min(1, f.t / 0.2), f.w.len, k * 0.75 + ease(k) * 0.25); f.w.at(q - 0.1, A0); f.w.at(q + 0.5, A1); const want = Math.min(1.2, Math.atan2(A1.y - A0.y, Math.max(0.02, A1.d - A0.d))) * Math.min(1, (1 - k) * 4); f.tilt += (want - f.tilt) * Math.min(1, dt * 9); f.w.at(q, A0);
      const d = A0.d + 0.04 * Math.sin(f.tilt); me.x = f.x + f.fx * d; me.z = f.z + f.fz * d; me.y = A0.y; f.k = k; if(k >= 1){ me.x = f.u.x; me.z = f.u.z; me.y = f.u.y; land(me); } return true; }
    if(f.t < f.wind) return true; const y0 = me.y; f.vy -= GRAV * dt; me.y += f.vy * dt; let nx = me.x + vx * dt, nz = me.z + vz * dt; nx = Math.max(-H, Math.min(H, nx)); nz = Math.max(-H, Math.min(H, nz));
    if(S){ S.move(me, nx, nz); } else { me.x = nx; me.z = nz; }
    if(f.vy <= 0){ const g = foot(me.x, me.z, Math.max(me.y, y0) - STEP + 0.02); if(me.y <= g){ me.y = g; land(me); } } return true; }
  /* on the ground: feet follow the ground and the stones; a drop of more than a step = it falls */
  function stand(me, dt){ const g = foot(me.x, me.z, me.y); if(g < me.y - 0.34){ fall(me); return; } me.y += (g - me.y) * Math.min(1, dt * 16); if(Math.abs(g - me.y) < 0.004) me.y = g; }
  return {foot, top, up, begin, tick, stand, count: L.length};
}
window.CreatursueClimb = {version: 'cs-r10', STEP, REACH, HOP, make};
})();
