
(function(){
'use strict';
if(window.CreatursueLongtail) return;
const TAU = 6.28318530718, ang = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; }, cl = (v, a, b) => v < a ? a : v > b ? b : v;
const DRAFT = 0.45, VMAX = 4.4, LEN = 6.3, HULL = [[3.4, 0.1], [2.4, 0.45], [1.2, 0.7], [0, 0.76], [-1.2, 0.72], [-2.1, 0.6], [-2.8, 0.45]];
function make(o){
  const {W, g} = o, p = g.position, B = {g, v: 0, w: 0, t: 0, on: false, why: null, turn: 0, lean: 0, len: LEN, wide: 1.52};
  function fits(x, z, ry){ const s = Math.sin(ry), c = Math.cos(ry); for(const [d, r] of HULL) for(const e of [-r, r]){ const px = x + s * d + c * e, pz = z + c * d - s * e; if(pz < W.Z0 + 1.2) return 'rope'; if(W.top(px, pz, 0) > -DRAFT) return Math.abs(px) > W.X - 1.5 ? 'rock' : 'shallow'; } return null; }
  function step(dt, wish){
    const ry = g.rotation.y, m = wish ? cl(wish.m || 0, 0, 1) : 0; B.t += dt; let turn = 0, push = 0;
    if(B.on && m > 0.05){ const d = ang(Math.atan2(wish.x, wish.z) - ry), back = Math.abs(d) > 2.6 && B.v < 1; if(back){ push = -0.3 * m; turn = cl(ang(d - Math.PI) * 1.2, -0.4, 0.4); } else { push = Math.max(0.12, Math.cos(d)) * m; turn = cl(d * 1.4, -1, 1); } }
    B.turn += (turn - B.turn) * Math.min(1, dt * 5); B.v += push * 2.1 * dt; B.v *= Math.exp(-dt * (0.16 + Math.abs(B.v) * 0.072)); B.v = cl(B.v, -0.9, VMAX); if(!push && Math.abs(B.v) < 0.03) B.v = 0;
    B.w += (turn * (0.25 + 0.45 * Math.min(1, Math.abs(B.v) / 1.6)) - B.w) * Math.min(1, dt * 1.8);
    const nr = ry + B.w * dt, vx = Math.sin(nr) * B.v * dt, vz = Math.cos(nr) * B.v * dt; let stop = null; const ok = (x, z, r) => { const f = fits(x, z, r); if(f && !stop) stop = f; return !f; };
    if(ok(p.x + vx, p.z + vz, nr)){ p.x += vx; p.z += vz; g.rotation.y = nr; }
    else if(ok(p.x + vx, p.z + vz, ry)){ p.x += vx; p.z += vz; B.w = 0; }
    else { let done = false; const L = Math.hypot(vx, vz) * 0.7, q = B.v < 0 ? -1 : 1;   /* slide along what is in the way, the bow comes round with it */
      if(L > 1e-5) for(const a of [0.4, -0.4, 0.8, -0.8, 1.2, -1.2]){ const X = p.x + Math.sin(nr + a) * L * q, Z = p.z + Math.cos(nr + a) * L * q, r = ry + Math.sign(a) * 0.5 * dt; if(!fits(X, Z, r)){ p.x = X; p.z = Z; g.rotation.y = r; B.v *= Math.exp(-dt * 1.4); done = true; break; } }
      if(!done){ if(!fits(p.x, p.z, nr)) g.rotation.y = nr; else { B.w *= 0.5; const f = free(p.x, p.z, ry); if(f && Math.abs(turn) + Math.abs(push) > 0.05){ p.x += (f.x - p.x) * Math.min(1, dt); p.z += (f.z - p.z) * Math.min(1, dt); g.rotation.y += ang(f.ry - ry) * Math.min(1, dt); } } B.v *= Math.exp(-dt * 5); if(Math.abs(B.v) < 0.05) B.v = 0; } }
    const k = Math.abs(B.v) / VMAX; B.lean += (cl(B.w * B.v * 0.045, -0.1, 0.1) - B.lean) * Math.min(1, dt * 3); p.y = Math.sin(B.t * 1.05) * 0.03 + Math.sin(B.t * 1.7 + 1) * 0.014 + k * 0.05; g.rotation.x = Math.sin(B.t * 0.85 + 2) * 0.014 - k * 0.05; g.rotation.z = B.lean + Math.sin(B.t * 0.66) * 0.018; B.why = stop; return {v: B.v, turn: B.turn, stop}; }
  /* the nearest place where it floats with a little room */
  function free(x, z, ry){ for(const d of [0, 0.25, 0.5, 0.9, 1.4, 2, 3, 4]) for(let a = 0; a < (d ? 12 : 1); a++) for(const t of [0, 0.3, -0.3, 0.8, -0.8, 1.57]){ const X = x + Math.sin(a / 12 * TAU) * d, Z = z + Math.cos(a / 12 * TAU) * d; if(!fits(X, Z, ry + t)) return {x: X, z: Z, ry: ry + t}; } return null; }
  const local = q => { const s = Math.sin(g.rotation.y), c = Math.cos(g.rotation.y), dx = q.x - p.x, dz = q.z - p.z; return [dx * c - dz * s, dx * s + dz * c]; };
  function near(q){ const [u, w] = local(q), z = cl(w, -2.8, 3.3); return Math.max(0, Math.hypot(u, w - z) - 0.76 * Math.pow(Math.max(0, 1 - Math.pow(z / (z > 0 ? 3.5 : 4.2), 2)), 0.6)); }
  function side(from){ const s = Math.sin(g.rotation.y), c = Math.cos(g.rotation.y), pick = from ? Math.sign(local(from)[0]) || 1 : 1; for(const r of [1.35, 1.7, 2.2]) for(const d of [0, -1, 1, 2]) for(const e of [pick, -pick]){ const x = p.x + s * d + c * r * e, z = p.z + c * d - s * r * e; if(W.top(x, z, 0) < -0.3 && z > W.Z0 + 1) return {x, z}; } return {x: p.x + c * 1.4, z: p.z - s * 1.4}; }
  function moor(x){ const L = W.L; for(let z = L.Zw - 2; z > L.Zg; z -= 0.25) for(const dx of [0, 1.2, -1.2, 2.6, -2.6, 4, -4]) if(!fits(x + dx, z, Math.PI * 0.86)){ p.x = x + dx; p.z = z; p.y = 0; g.rotation.y = Math.PI * 0.86; B.v = B.w = 0; return true; } return false; }
  return Object.assign(B, {step, fits, near, side, moor, free, noise: () => B.on ? 0.55 + 0.45 * Math.min(1, Math.abs(B.v) / 3) : Math.min(0.12, Math.abs(B.v) * 0.05)});
}
window.CreatursueLongtail = {version: 'cs-m6b', DRAFT, VMAX, LEN, HULL, make};
})();
