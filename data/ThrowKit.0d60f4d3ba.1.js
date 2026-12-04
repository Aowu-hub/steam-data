
(function(){
'use strict';
const D2R = Math.PI / 180, G = 9.81;
const BODIES = {
  ball:    {k: 0.0048, cl: 0.0032},   /* golf ball: k = ½ρCdA/m · cl = backspin lift per (spin · speed) */
  javelin: {k: 0.0011, cl: 0},
  lance:   {k: 0.0013, cl: 0},
  shot:    {k: 0.0004, cl: 0},
  disc:    {k: 0.0016, cl: 0.0018},
  arrow:   {k: 0.0009, cl: 0},
  blob:    {k: 0.0035, cl: 0},
  none:    {k: 0, cl: 0}};
const SURF = {green: {e: 0.25, drag: 0.55}, fairway: {e: 0.35, drag: 1.2}, rough: {e: 0.2, drag: 3.5}, sand: {e: 0.05, drag: 9}, stick: {e: 0, drag: 99}};
const LEVELS = {basic: 0, beginner: 1, intermediate: 2, hard: 4, hardcore: 6};
function acc(s, env){ const b = BODIES[s.kind] || BODIES.ball, w = (env && env.wind) || {x: 0, y: 0}, f = Math.min(1.3, 0.7 + 0.1 * Math.max(0, s.z));   /* wind grows a little with height */
  const rx = s.vx - w.x * f, ry = s.vy - w.y * f, rz = s.vz, sp = Math.hypot(rx, ry, rz) || 1e-9;
  let ax = -b.k * sp * rx, ay = -b.k * sp * ry, az = -G - b.k * sp * rz;
  if(b.cl && s.spin){ const hs = Math.hypot(rx, ry) || 1e-9, L = b.cl * s.spin * sp; ax += -L * rz * rx / hs; ay += -L * rz * ry / hs; az += L * hs; }
  return [ax, ay, az]; }
function launch(x, y, z, v0, ang, side, kind, spin){ const a = ang * D2R, sd = (side || 0) * D2R;
  return {kind: kind || 'ball', spin: spin || 0, x, y, z, vx: v0 * Math.cos(a) * Math.cos(sd), vy: v0 * Math.cos(a) * Math.sin(sd), vz: v0 * Math.sin(a)}; }
function path(L, env){ const s = Object.assign({}, L), dt = (env && env.dt) || 1 / 240, every = Math.max(1, Math.round(1 / 30 / dt)), pts = [{x: s.x, y: s.y, z: s.z, t: 0}]; let t = 0, n = 0, apex = s.z;
  const m = {kind: s.kind, spin: s.spin};
  while(t < 20){ const [ax, ay, az] = acc(s, env), h = dt / 2;   /* RK2 midpoint: ±1 cm across step sizes */
    m.x = s.x + s.vx * h; m.y = s.y + s.vy * h; m.z = s.z + s.vz * h; m.vx = s.vx + ax * h; m.vy = s.vy + ay * h; m.vz = s.vz + az * h; const [bx, by, bz] = acc(m, env);
    const pz = s.z; s.x += m.vx * dt; s.y += m.vy * dt; s.z += m.vz * dt; s.vx += bx * dt; s.vy += by * dt; s.vz += bz * dt; t += dt; n++; if(s.z > apex) apex = s.z;
    if(s.z <= 0 && s.vz < 0){ const f = pz / ((pz - s.z) || 1e-9), back = dt * (1 - f); const land = {x: s.x - s.vx * back, y: s.y - s.vy * back, z: 0, t: t - back, vx: s.vx, vy: s.vy, vz: s.vz};
      pts.push({x: land.x, y: land.y, z: 0, t: land.t}); return {pts, land, apex}; }
    if(n % every === 0) pts.push({x: s.x, y: s.y, z: s.z, t}); }
  return {pts, land: null, apex}; }
function roll(P, surf, cup){ const pts = P.pts.slice(); if(!P.land) return {pts, stop: null, inCup: false};
  let {x, y, vx, vy, vz} = P.land, z = 0, t = P.land.t, n = 0, inCup = false; const dt = 1 / 240; vz = -vz;
  const S0 = SURF[surf(x, y)] || SURF.fairway; if(S0 === SURF.stick) return {pts, stop: {x, y, t}, inCup: false};
  for(let i = 0; i < 6000; i++){ const S = SURF[surf(x, y)] || SURF.fairway;
    if(z <= 0 && vz <= 0){ vz = -vz * S.e; vx *= 0.72; vy *= 0.72; z = 0; if(vz < 0.6) vz = 0; }
    if(vz === 0 && z === 0){ const sp = Math.hypot(vx, vy); if(sp < 0.03) break; const k = Math.max(0, sp - S.drag * dt) / sp; vx *= k; vy *= k;
      if(cup && Math.hypot(x - cup.x, y - cup.y) < cup.r && sp < cup.cap){ x = cup.x; y = cup.y; z = -0.06; inCup = true; pts.push({x, y, z, t}); break; } }
    else { vz -= G * dt; z = Math.max(0, z + vz * dt); }
    x += vx * dt; y += vy * dt; t += dt; if(++n % 8 === 0) pts.push({x, y, z, t}); }
  pts.push({x, y, z, t}); return {pts, stop: {x, y, t}, inCup}; }
function at(pts, t){ if(t <= pts[0].t) return pts[0]; for(let i = 1; i < pts.length; i++) if(pts[i].t >= t){ const a = pts[i - 1], b = pts[i], f = (t - a.t) / ((b.t - a.t) || 1); return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, t}; } return pts[pts.length - 1]; }
/* solve: launch speed + side angle that land on target (x, y) for a given launch angle */
function solve(target, ang, kind, env, from){ const o = from || {x: 0, y: 0, z: 0}, dx = target.x - o.x, dy = target.y - o.y; let side = Math.atan2(dy, dx) / D2R, lo = 0.5, hi = 120, best = null;
  for(let pass = 0; pass < 3; pass++){ lo = 0.5; hi = 120;
    for(let i = 0; i < 40; i++){ const v = (lo + hi) / 2, P = path(launch(o.x, o.y, o.z, v, ang, side, kind), env); if(!P.land){ hi = v; continue; }
      const d = (P.land.x - o.x) * Math.cos(side * D2R) + (P.land.y - o.y) * Math.sin(side * D2R); if(d < Math.hypot(dx, dy)) lo = v; else hi = v; best = {v0: v, side, land: P.land}; }
    if(!best) break; const err = Math.atan2(best.land.y - o.y, best.land.x - o.x) / D2R - Math.atan2(dy, dx) / D2R; side -= err; }
  return best; }
function rng(seed){ let s = seed | 0; return () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), ((s ^ s >>> 14) >>> 0) / 4294967296); }
function wind(seed, level){ const r = rng(seed), sp = typeof level === 'number' ? level : (LEVELS[level] != null ? LEVELS[level] : 2), dir = r() * 360, ph = r() * 6.28;
  const w = {speed: sp, dirDeg: dir, x: Math.cos(dir * D2R) * sp, y: Math.sin(dir * D2R) * sp};
  w.gust = t => { const g = 1 + 0.25 * Math.sin(t * 0.7 + ph) + 0.1 * Math.sin(t * 2.3); return {x: w.x * g, y: w.y * g, speed: sp * g}; }; return w; }
const api = {launch, path, roll, at, solve, wind, rng, acc, BODIES, SURF, LEVELS, version: 'fl-c1'};
if(typeof window !== 'undefined') window.ThrowKit = api; if(typeof module !== 'undefined') module.exports = api;
})();
