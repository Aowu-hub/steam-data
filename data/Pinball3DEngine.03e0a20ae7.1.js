
(function(){
'use strict';
const R = 1.35, G = 981, TILT = 6.5, DT = 1 / 240, ROLL = 5 / 7, D = Math.PI / 180;
/* 🎯 the 2D Pinball's 6 levels; gap = clear space between the two flipper tips at rest (cm). A real machine ≈ 4.5. c3-pb1f (Aowu 12-19 02:00 "centre gap too hard, it's a lucky bouncy game"): Hardcore 5.2, Hard 4.6, the rest lower. No outlanes on any level: the ball only drains between the flippers. */
const LEVELS = [
  {name: 'Basic', emoji: '🌱', gap: 3.0, post: true},
  {name: 'Junior', emoji: '🐣', gap: 3.6, post: false},
  {name: 'Intermediate', emoji: '🚦', gap: 4.1, post: false},
  {name: 'Hard', emoji: '⚡', gap: 4.6, post: false},
  {name: 'Extreme', emoji: '🌋', gap: 4.9, post: false},
  {name: 'Hardcore', emoji: '💀', gap: 5.2, post: false}];
/* c3-pb1b (Aowu 12-19 00:51 "bounce a bit weird": too bouncy off walls / bumpers / flippers) → calmer: walls e 0.32, posts 0.4, bumpers +72, slings +58, bats 37 rad/s, e 0.3 */
const FLIP = {len: 7.6, r0: 1.3, r1: 0.6, rest: 30 * D, up: -22 * D, wUp: 37, wDown: 16, h: 1.9, e: 0.3, fr: 0.06};

/* ---------- tiny vector helpers (arrays, no allocation in the hot path where it matters) ---------- */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const GV = [0, -G * Math.cos(TILT * D), G * Math.sin(TILT * D)];

/* closest point on triangle abc to p (Ericson, Real-Time Collision Detection 5.1.5) */
function triClosest(p, a, b, c){
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
  if(d1 <= 0 && d2 <= 0) return a;
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if(d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2; if(vc <= 0 && d1 >= 0 && d3 <= 0){ const v = d1 / (d1 - d3); return [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if(d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6; if(vb <= 0 && d2 >= 0 && d6 <= 0){ const w = d2 / (d2 - d6); return [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
  const va = d3 * d6 - d5 * d4; if(va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0){ const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
}
let CIDN = 0;
/* 2D point in polygon [[x, z], …] (even-odd) */
const inPoly = (x, z, P) => { let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++){ const a = P[i], b = P[j]; if((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/* 🛣️ c3-pb6c1 a flat floor of any outline (convex, or star-shaped round c): a fan of triangles that all share one plate = one flat plane inside the outline (no inner-edge nudges) */
const plate = (poly, y, c, o) => { const pl = {y, poly: poly.slice()}, out = []; for(let i = 0; i < poly.length; i++){ const a = poly[i], b2 = poly[(i + 1) % poly.length]; if(Math.hypot(a[0] - b2[0], a[1] - b2[1]) < 1e-6) continue;
  out.push(tri([c[0], y, c[1]], [a[0], y, a[1]], [b2[0], y, b2[1]], Object.assign({plate: pl}, o || {}))); } return out; };
/* 📡 c3-pb6c3 a round bowl (a dish): the smooth cup y = y0 + h · (ρ / r)², one curved floor with no edges (a ball rolls round it like a coin in a funnel). at(ρ) = its height · bowlAt = the closest point to p */
const bowl = (c, y, r, h, o) => Object.assign({k: 'floor', bowl: {c, y, r, h}, a: [c[0] - r, y, c[1] - r], b: [c[0] + r, y + h, c[1] - r], c: [c[0] + r, y, c[1] + r], n: [0, 1, 0], e: 0.1}, o || {});
const bowlAt = (p, B) => { const dx = p[0] - B.c[0], dz = p[2] - B.c[1], d = Math.hypot(dx, dz), k = B.h / (B.r * B.r); if(d > B.r + R) return null; let s = Math.min(d, B.r);
  for(let i = 0; i < 4; i++){ const f = (s - d) + 2 * k * s * (B.y + k * s * s - p[1]), g = 1 + 2 * k * (B.y + 3 * k * s * s - p[1]); s = clamp(s - f / (g > 0.2 ? g : 0.2), 0, B.r); }
  const u = d > 1e-6 ? 1 / d : 0, sl = 2 * k * s, l = Math.hypot(1, sl); return {q: [B.c[0] + dx * u * s, B.y + k * s * s, B.c[1] + dz * u * s], n: [-dx * u * sl / l, 1 / l, -dz * u * sl / l]}; };
/* 📶 a climbing path through the points pts [[x, z], …]: n even steps [x, z, y] from height y0 to y1, flat for the first f0 of the way, gentle at both ends (c3-pb6c3, shared since c3-pb6e) */
const smooth = (pts, n, y0, y1, f0) => { const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), fine = [], m = pts.length;
  for(let i = 0; i < m - 1; i++){ const g = k => pts[clamp(k, 0, m - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; for(let k = 0; k < 12; k++) fine.push([0, 1].map(q => cr(a[q], b[q], c[q], d[q], k / 12))); } fine.push(pts[m - 1]);
  const L = [0]; for(let i = 1; i < fine.length; i++) L.push(L[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1])); const T = L[L.length - 1], out = [];
  for(let i = 0, j = 0; i <= n; i++){ const s = T * i / n; while(j < L.length - 2 && L[j + 1] < s) j++; const u = Math.min(1, (s - L[j]) / ((L[j + 1] - L[j]) || 1)), f = Math.max(0, i / n - f0) / (1 - f0), h = f < 0.08 ? f * f / 0.16 : f > 0.92 ? 0.92 - (1 - f) * (1 - f) / 0.16 : f - 0.04;
    out.push([fine[j][0] + (fine[j + 1][0] - fine[j][0]) * u, fine[j][1] + (fine[j + 1][1] - fine[j][1]) * u, y0 + (y1 - y0) * h / 0.92]); } return out; };
/* 2D (x, z) segment param of p on a→b, clamped */
const segT = (px, pz, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz; return L2 < 1e-9 ? 0 : clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / L2, 0, 1); };

/* ---------- primitive makers (the table files use these) ---------- */
const tri = (a, b, c, o) => Object.assign({k: 'floor', a, b, c, e: 0.25, n: (() => { const n = cross(sub(b, a), sub(c, a)), l = (len(n) || 1) * (n[1] < 0 ? -1 : 1); return [n[0] / l, n[1] / l, n[2] / l]; })()}, o || {});
const quad = (a, b, c, d, o) => { const t1 = tri(a, b, c, o), t2 = tri(a, c, d, o); t1.sib = [a, c, d]; t2.sib = [a, b, c]; return [t1, t2]; };   // sib: the other half (c3-pb1d)
/* wall a→b in (x, z); y = [lo, hi] at both ends or ya / yb per end; r = half thickness (a = b → a post / bumper of radius r) */
const wall = (a, b, o) => { o = o || {}; const y = o.y || [0, 3.5]; return Object.assign({k: 'wall', a, b, ya: o.ya || y, yb: o.yb || y, r: 0.5, e: 0.32, fr: 0.05}, o); };
const post = (c, r, o) => wall(c, c, Object.assign({r, e: 0.4}, o || {}));
const poly = (pts, o) => { const out = []; for(let i = 0; i < pts.length - 1; i++) out.push(wall(pts[i], pts[i + 1], o)); return out; };

/* 🌿 a ramp: path = [[x, z, y], …] centre line (y = floor height), w = inside width. Floor quads + two side rails following the slope. */
function ramp(path, w, o){
  o = o || {}; const out = [], hw = w / 2 + (o.r || 0.4), side = [];
  for(let i = 0; i < path.length; i++){
    const p = path[i], q = path[Math.min(i + 1, path.length - 1)], s = path[Math.max(i - 1, 0)];
    let dx = q[0] - s[0], dz = q[1] - s[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    side.push({L: [p[0] + dz * hw, p[1] - dx * hw], Rr: [p[0] - dz * hw, p[1] + dx * hw], y: p[2]});
  }
  const fl = (s, which) => [s[which][0], s.y, s[which][1]];
  for(let i = 0; i < side.length - 1; i++){
    const A = side[i], B = side[i + 1];
    out.push(...quad(fl(A, 'L'), fl(B, 'L'), fl(B, 'Rr'), fl(A, 'Rr'), {e: 0.2, id: o.id, ramp: true}));
    const rh = o.rail || 3.2, lo = A.y < 0.5 ? 0 : (o.lo != null ? o.lo : 0);
    if(!(o.openL && o.openL(i))) out.push(wall(A.L, B.L, {ya: [o.under ? 0 : A.y - 0.5, A.y + rh], yb: [o.under ? 0 : B.y - 0.5, B.y + rh], r: o.r || 0.4, e: 0.35, fr: 0.03, rail: 1, id: o.id}));
    if(!(o.openR && o.openR(i))) out.push(wall(A.Rr, B.Rr, {ya: [o.under ? 0 : A.y - 0.5, A.y + rh], yb: [o.under ? 0 : B.y - 0.5, B.y + rh], r: o.r || 0.4, e: 0.35, fr: 0.03, rail: 1, id: o.id}));
    void lo;
  }
  // close the space under the high end, so no ball can roll in under the ramp from behind
  // c3-pb1c: closed with a ^ roof (not a flat wall): a ball behind the ramp end rolls off it, never balances on a corner
  const E2 = side[side.length - 1], P1 = path[path.length - 1], P0 = path[path.length - 2];
  if(o.under && E2.y > 2 * R + 0.5){ const dl = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1, ap = [P1[0] + (P1[0] - P0[0]) / dl * 2.2, P1[1] + (P1[1] - P0[1]) / dl * 2.2];
    out.push(wall(E2.L, ap, {y: [0, E2.y - 0.8], r: 0.4, id: o.id}), wall(ap, E2.Rr, {y: [0, E2.y - 0.8], r: 0.4, id: o.id})); }
  return out;
}


/* 👥 c3-pb7a a table for two: tb.duo = {z: the ridge, end: [far, near]} → the floor falls away from the ridge to both ends (gravity turns round there) and a ball drains past either end.
   A bat with o: -1 is the same bat turned half way round (the far player's); its key is 'L2' / 'R2'. turn(prim) = any piece turned half way round x = 0, z = 0. */
const turnV = v => v && v.length === 3 ? [-v[0], v[1], -v[2]] : v && [-v[0], -v[1]];
const turn = p => { const q = Object.assign({}, p); ['a', 'b', 'c', 'ow', 'out', 'to', 'toV', 'n', 'flow', 'push'].forEach(k => { if(Array.isArray(p[k])) q[k] = turnV(p[k]); }); if(p.path) q.path = p.path.map(turnV); if(p.sib) q.sib = p.sib.map(turnV); if(p.plate) q.plate = {y: p.plate.y, poly: p.plate.poly.map(turnV)};
  if(p.bowl) q.bowl = Object.assign({}, p.bowl, {c: turnV(p.bowl.c)}); if(p.spin && p.spin.length) q.spin = [-p.spin[0], -p.spin[1], ...p.spin.slice(2)]; if(p.x0 != null) Object.assign(q, {x0: -p.x1, x1: -p.x0, z0: -p.z1, z1: -p.z0}); return q; };

/* ---------- the world: balls, flippers, fixed steps ---------- */
function world(tb, opts){
  opts = opts || {};
  const prims = tb.prims.map(p => Object.assign({}, p));
  // precompute boxes (x, z only + y range) for a quick skip
  prims.forEach(p => {
    if(p.k === 'floor'){ p.bx = [Math.min(p.a[0], p.b[0], p.c[0]) - R, Math.max(p.a[0], p.b[0], p.c[0]) + R, Math.min(p.a[1], p.b[1], p.c[1]) - R, Math.max(p.a[1], p.b[1], p.c[1]) + R, Math.min(p.a[2], p.b[2], p.c[2]) - R, Math.max(p.a[2], p.b[2], p.c[2]) + R]; }
    else if(p.k === 'wall'){ const m = (p.r || 0) + R; p.bx = [Math.min(p.a[0], p.b[0]) - m, Math.max(p.a[0], p.b[0]) + m, Math.min(p.ya[0], p.yb[0]) - m, Math.max(p.ya[1], p.yb[1]) + m, Math.min(p.a[1], p.b[1]) - m, Math.max(p.a[1], p.b[1]) + m]; }
    if(p.magic) p.off = !tb.lvl.post;
  });
  const solid = prims.filter(p => p.k === 'floor' || p.k === 'wall'), trigs = prims.filter(p => p.k === 'trig'), sinks = prims.filter(p => p.k === 'sink'), zones = prims.filter(p => p.k === 'zone');
  const flips = tb.flips.map(f => ({...f, ang: FLIP.rest, w: 0, len: FLIP.len * f.sc, r0: FLIP.r0 * f.sc, r1: FLIP.r1 * f.sc, h: FLIP.h * Math.max(0.8, f.sc)}));
  const W = {tb, prims, flips, balls: [], time: 0, ev: [], keys: {L: false, R: false}, acc: 0, stats: {steps: 0, sub: 0, tests: 0}};
  const ball = (p, v) => ({p: p.slice(), v: (v || [0, 0, 0]).slice(), held: null, hold: 0, out: false, ground: 0, gn: [0, 1, 0], lastHit: {}});
  W.serve = () => { const b = ball([tb.lane.x, R, tb.lane.z]); W.balls.push(b); return b; };
  W.add = (p, v) => { const b = ball(p, v); W.balls.push(b); return b; };
  W.launch = pull => { let ok = false; W.balls.forEach(b => { if(!b.out && !b.held && b.p[0] > tb.V.LANE && b.p[2] > 44 && Math.abs(b.v[2]) < 30){ b.v = [0, 0, -(210 + 260 * clamp(pull, 0, 1))]; ok = true; } }); return ok; };
  W.nudge = (dx, dz) => W.balls.forEach(b => { if(!b.held && !b.out){ b.v[0] += dx; b.v[2] += dz; } });
  W.post = on => prims.forEach(p => { if(p.magic) p.off = !on; });
  W.resetTargets = g => prims.forEach(p => { if(p.drop && (!g || p.group === g)) p.down = false; });
  W.counts = () => { const o = {}; prims.forEach(p => { if(p.cnt) o[p.id] = p.hits || 0; }); return o; };   // 🔢 hits so far on each 3-hit gimmick
  // 🥚 ball lock (c3-pb1g): W.lock(id, true) → a ball that falls in that sink stays until W.release(id); W.locked(id) = how many balls it holds
  W.lock = (id, on) => sinks.forEach(s => { if(s.id === id) s.lock = !!on; });
  W.release = id => W.balls.forEach(b => { if(b.held && b.held.id === id) b.hold = 0; });
  W.locked = id => W.balls.filter(b => b.held && b.held.id === id).length;
  W.place = (id, p, v) => { let n = 0; W.balls.forEach(b => { if(b.held && b.held.id === id){ b.held = null; b.hold = 0; b.p = p.slice(); b.pp = p.slice(); b.v = (v || [0, 0, 0]).slice(); b.noSink = 0.5; n++; } }); return n; };   // 🏔️ c3-pb4b: the griffin sets a held ball down somewhere else (back from the Peak → the egg lanes)
  // 🏃 movers on/off (raptor on the orbit lane, turtle across the river)
  W.mover = (id, on) => prims.forEach(p => { if(p.path && p.id === id){ p.off = !on; if(!on){ p.vel = [0, 0, 0]; } } });
  // 🖤 a zone's size at runtime (Eruption: the tar grows): W.zone('tar', {x0, x1, z0, z1})
  W.zone = (id, r) => zones.forEach(z => { if(z.id === id) Object.assign(z, r); });
  // 🧺 c3-pb4a: W.lift('basket', true) = the basket hauls its ball up to the Nest Crown (false = it pops it back down) · W.wind([x, z]) = the crown's leaf wind push (cm/s²)
  W.lift = (id, on) => sinks.forEach(s => { if(s.id === id) s.liftOn = !!on; });
  W.wind = push => zones.forEach(z => { if(z.id === 'wind') z.push = push ? push.slice() : null; });
  W.resetCounts = id => prims.forEach(p => { if(p.cnt && (!id || p.id === id)) p.hits = 0; });
  W.input = k => { if(k.L2 != null) W.keys.L2 = !!k.L2; if(k.R2 != null) W.keys.R2 = !!k.R2; if(k.L != null) W.keys.L = !!k.L; if(k.R != null) W.keys.R = !!k.R; };
  const emit = (t, id, sp, b) => W.ev.push({t, id, sp: sp == null ? 0 : Math.round(sp), at: Math.round(W.time * 1000) / 1000, p: b ? b.p.map(v => Math.round(v * 10) / 10) : null});

  function moveFlips(dt){
    flips.forEach(f => {
      const want = W.keys[f.key], tgt = want ? FLIP.up : FLIP.rest, sp = want ? FLIP.wUp : FLIP.wDown;
      const d = tgt - f.ang, step = Math.sign(d) * Math.min(Math.abs(d), sp * dt);
      f.w = Math.abs(d) < 1e-6 ? 0 : step / dt; f.ang += step;
    });
  }
  /* contact solve against one shape: q = closest point on the shape's core, rad = core radius, vs = surface velocity */
  function resolve(b, q, rad, prim, vs){
    let nx = b.p[0] - q[0], ny = b.p[1] - q[1], nz = b.p[2] - q[2]; const d = Math.hypot(nx, ny, nz), pen = R + rad - d;
    if(pen <= 0) return false;
    if(d < 1e-6){ nx = 0; ny = 1; nz = 0; } else { nx /= d; ny /= d; nz /= d; }
    if(prim.k === 'floor' && prim.n[1] > 0.2 && ny < 0 && d < R * 0.9){ nx = prim.n[0]; ny = prim.n[1]; nz = prim.n[2]; }   // fell slightly through a slope: push back up, never down
    b.p[0] += nx * pen; b.p[1] += ny * pen; b.p[2] += nz * pen;
    const sv = vs || [0, 0, 0], rx = b.v[0] - sv[0], ry = b.v[1] - sv[1], rz = b.v[2] - sv[2], vn = rx * nx + ry * ny + rz * nz;
    if(ny > 0.55){ b.ground = 3; b.gn = [nx, ny, nz]; }
    if(vn >= 0) return true;
    const tx = rx - vn * nx, ty = ry - vn * ny, tz = rz - vn * nz;
    let e = prim.e != null ? prim.e : 0.4; if(ny > 0.55 && -vn < 18) e = 0;                          // a ball landing softly stays on the floor (no endless micro-bounce)
    // friction like a real contact (Coulomb): it only takes speed in proportion to how hard the ball hits. c3-pb1d fix — before, every touch took fr × the sliding speed,
    // so a ball resting on (or running along) a wall lost ~5 % per substep = glue: balls crept and stuck on the branch table, guides felt dead.
    // Only a real knock (> 15 cm/s into a wall or bat) has friction; a ball resting on or rolling along a shape rolls freely
    const tl = Math.hypot(tx, ty, tz), keep = tl > 1e-9 && ny <= 0.55 && -vn > 15 ? Math.max(0, 1 - 4 * (prim.fr || 0) * (-vn * (1 + e)) / tl) : 1;
    let out = -vn * e;
    if(prim.kick && -vn > 6){ out = Math.max(out, 0) + prim.kick; emit(prim.sling ? 'sling' : prim.kind === 'bump' ? 'bump' : 'kick', prim.id, -vn, b); }
    else if(prim.hitEv && -vn > 12) emit('hit', prim.id, -vn, b);
    // 🔢 count gimmick (c3-pb1d, Aowu 12-19 01:36 "3 hits on each trigger something"): every real knock (> 30 cm/s) counts once (0.4 s apart); at cnt → 'done' + the count starts again
    if(prim.cnt && !b.ghost && -vn > 30 && !(W.time - (b.lastHit[prim.id] || -9) < 0.4)){ b.lastHit[prim.id] = W.time; prim.hits = (prim.hits || 0) + 1;
      W.ev.push({t: 'count', id: prim.id, n: prim.hits, of: prim.cnt, sp: Math.round(-vn), at: Math.round(W.time * 1000) / 1000, p: b.p.map(v => Math.round(v * 10) / 10)});
      if(prim.hits >= prim.cnt){ prim.hits = 0; emit('done', prim.id, -vn, b); } }
    if(prim.drop && !b.ghost && !prim.down && -vn > 10){ prim.down = true; emit('target', prim.id, -vn, b); }
    if(prim.k === 'flip' && -vn > 25) emit('flip', prim.id, -vn, b);
    b.v = [sv[0] + tx * keep + nx * out, sv[1] + ty * keep + ny * out, sv[2] + tz * keep + nz * out];
    return true;
  }
  let cid = 0;
  function collide(b){
    const p = b.p; cid = ++CIDN;   /* one number per collide call, unique across worlds (plates are shared by worlds built from one table) */
    for(let i = 0; i < solid.length; i++){
      const s = solid[i]; if(s.off || s.down) continue; const bx = s.bx;
      if(s.k === 'floor'){ if(p[0] < bx[0] || p[0] > bx[1] || p[1] < bx[2] || p[1] > bx[3] || p[2] < bx[4] || p[2] > bx[5]) continue; W.stats.tests++;
        // 🛣️ c3-pb6c1 a flat floor built as many triangles (kit.plate): inside its outline the ball meets ONE flat plane, so the inner edges never nudge a resting ball (they used to hold one still)
        if(s.plate){ const PL = s.plate; if(PL.cid === cid) continue; if(inPoly(p[0], p[2], PL.poly)){ PL.cid = cid; resolve(b, [p[0], PL.y, p[2]], 0, s, null); continue; } }
        if(s.bowl){ const t = bowlAt(p, s.bowl); if(t){ s.n = t.n; resolve(b, t.q, 0, s, null); } continue; }   // 📡 c3-pb6c3
        const q = triClosest(p, s.a, s.b, s.c);
        // c3-pb1d: a ball over the OTHER half of a quad belongs to that half — the shared diagonal is not an edge (it used to nudge balls sideways and held one on the branch table)
        if(s.sib){ const q2 = triClosest(p, s.sib[0], s.sib[1], s.sib[2]); if(Math.hypot(p[0] - q2[0], p[1] - q2[1], p[2] - q2[2]) < Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - 1e-6) continue; }
        resolve(b, q, 0, s, null); }
      else { if(s.owv){ if(b.v[0] * s.ow[0] + b.v[2] * s.ow[1] > 0) continue; }   // 🛣️ c3-pb6c1 one-way by heading: a ball moving the open way (v · ow > 0) passes, any other ball meets a wall (no pass memory near the gate)
        else if(s.ow){   // one-way wall: a ball on the open side (ow · d < 0) passes, and keeps passing until it is fully through (c3-pb1c: slow balls no longer bounce off the open side)
          const dd = (p[0] - s.a[0]) * s.ow[0] + (p[2] - s.a[1]) * s.ow[1], pb = b.owp || (b.owp = {});
          if(dd < 0 || (s.vPass && Math.hypot(b.v[0], b.v[2]) > s.vPass)){ pb[i] = 1; continue; }   /* vPass: a fast ball pushes the flap open from either side */ if(pb[i]){ if(dd < R + (s.r || 0) + 0.05) continue; pb[i] = 0; } }
        if(p[0] < bx[0] || p[0] > bx[1] || p[1] < bx[2] || p[1] > bx[3] || p[2] < bx[4] || p[2] > bx[5]) continue; W.stats.tests++;
        const t = segT(p[0], p[2], s.a, s.b), lo = s.ya[0] + (s.yb[0] - s.ya[0]) * t, hi = s.ya[1] + (s.yb[1] - s.ya[1]) * t;
        resolve(b, [s.a[0] + (s.b[0] - s.a[0]) * t, clamp(p[1], lo, hi), s.a[1] + (s.b[1] - s.a[1]) * t], s.r || 0, s, s.vel || null); }
    }
    for(let i = 0; i < flips.length; i++){
      const f = flips[i], ca = Math.cos(f.ang), sa = Math.sin(f.ang), Lc = f.len - f.r0 - f.r1, o = f.o || 1, tip = [f.piv[0] + o * f.side * ca * Lc, f.piv[1] + o * sa * Lc];
      if(p[1] < f.y - R || p[1] > f.y + f.h + R) continue;
      if(Math.abs(p[0] - f.piv[0]) > f.len + R + 1 || Math.abs(p[2] - f.piv[1]) > f.len + R + 1) continue; W.stats.tests++;
      const t = segT(p[0], p[2], f.piv, tip), qx = f.piv[0] + (tip[0] - f.piv[0]) * t, qz = f.piv[1] + (tip[1] - f.piv[1]) * t, rad = f.r0 + (f.r1 - f.r0) * t;
      const q = [qx, clamp(p[1], f.y + 0.2, f.y + f.h - 0.2), qz];
      // surface velocity of the bat where the ball touches (ω × r in the table plane)
      let nx = p[0] - qx, nz = p[2] - qz; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl;
      const cx = qx + nx * rad - f.piv[0], cz = qz + nz * rad - f.piv[1];
      resolve(b, q, rad, {k: 'flip', e: FLIP.e, fr: FLIP.fr, id: f.id}, [-f.side * cz * f.w, 0, f.side * cx * f.w]);
    }
  }
  function trigCheck(b, prev){
    for(const t of trigs){
      const ax = t.a[0], az = t.a[1], bx2 = t.b[0], bz = t.b[1], ylo = t.ya[0], yhi = t.ya[1];
      if(b.p[1] < ylo || b.p[1] > yhi + R) continue;
      if(Math.abs(ax - bx2) < 0.05 && Math.abs(az - bz) < 0.05){ // a point trig = "ball passed within 1.6 of it, moving down-table" (inlanes)
        const near = Math.hypot(b.p[0] - ax, b.p[2] - az) < 1.8, was = Math.hypot(prev[0] - ax, prev[2] - az) < 1.8; if(near && !was) emit('trig', t.id, len(b.v), b); continue; }
      const s1 = (bx2 - ax) * (prev[2] - az) - (bz - az) * (prev[0] - ax), s2 = (bx2 - ax) * (b.p[2] - az) - (bz - az) * (b.p[0] - ax);
      if((s1 < 0) === (s2 < 0)) continue;
      const u = segT((prev[0] + b.p[0]) / 2, (prev[2] + b.p[2]) / 2, t.a, t.b); if(u <= 0 || u >= 1) continue;
      const sp = Math.hypot(b.v[0], b.v[2]); emit(t.spin ? 'spin' : 'trig', t.id, sp, b);
    }
  }
  function sub1(b, dt){
    if(b.held){ b.hold -= dt; if(b.hold <= 0){ const s = b.held; b.held = null; b.v = s.out.slice(); b.p[1] = s.c[1] + R + 0.05; b.noSink = 0.5;
      if(s.to && s.liftOn){ b.p = s.to.slice(); b.pp = b.p.slice(); b.v = s.toV.slice(); emit('lift', s.id, 0, b); } else emit('eject', s.id, len(b.v), b); } return; }
    if(b.noSink > 0) b.noSink -= dt;
    // gravity: rolling on a floor → 5/7 of the slope pull (a solid rolling sphere), flying → all of it
    let ax = GV[0], ay = GV[1], az = tb.duo && b.p[2] < tb.duo.z ? -GV[2] : GV[2];
    if(b.ground > 0){ const n = b.gn, gn = ax * n[0] + ay * n[1] + az * n[2]; ax = n[0] * gn + (ax - n[0] * gn) * ROLL; ay = n[1] * gn + (ay - n[1] * gn) * ROLL; az = n[2] * gn + (az - n[2] * gn) * ROLL;
      // rolling resistance + the river / tar zones (only while touching the floor)
      const sp = Math.hypot(b.v[0], b.v[2]); if(sp > 0.01){ const rr = Math.min(sp, 4 * dt) / sp; b.v[0] -= b.v[0] * rr; b.v[2] -= b.v[2] * rr; }
      for(const z of zones){ if(b.p[0] < z.x0 || b.p[0] > z.x1 || b.p[2] < z.z0 || b.p[2] > z.z1 || b.p[1] > z.y[1] || b.p[1] < z.y[0]) continue;
        if(z.puff){ if(W.time % z.puff[0] < z.puff[1]){ b.v[0] += z.puff[2] * dt; b.v[2] += z.puff[3] * dt; } continue; }   // 🔥 c3-pb4a vent = warm puffs (never holds a ball: off most of the time)
        if(z.boost){ const sp = Math.hypot(b.v[0], b.v[2]), fresh = !b.boostAt || b.boostAt.z !== z || W.time - b.boostAt.t > 0.3, want = Math.max(z.boost[0], fresh ? Math.min(sp + (z.boost[1] || 0), Math.max(sp, z.boost[2] || 1e9)) : sp); if(sp > 1 && sp < want){ const k = want / sp; b.v[0] *= k; b.v[2] *= k; b.v[1] *= k; } if(!b.boostAt || b.boostAt.z !== z || W.time - b.boostAt.t > 0.3) emit('boost', z.id, sp, b); b.boostAt = {z, t: W.time}; continue; }   // ⚡ c3-pb6a speed pad boost: [min, add, cap] — the ball leaves it at least min fast, and a ball rolling onto it gets +add once (never past cap), along its own way (car-game pad)
        if(z.spin){ const [scx, scz, sw, sdg, sr] = z.spin, dx = b.p[0] - scx, dz = b.p[2] - scz; if(sw && dx * dx + dz * dz <= sr * sr){ const k = Math.min(1, sdg * dt); b.v[0] += (-sw * dz - b.v[0]) * k; b.v[2] += (sw * dx - b.v[2]) * k; } continue; }   // ⚙️ c3-pb6c2 turning floor: spin [cx, cz, ω rad/s, grip, r] carries the ball round (W.zone(id, {spin}) speeds it up / stops it)
        if(z.push){ b.v[0] += z.push[0] * dt; b.v[2] += z.push[1] * dt; continue; }   // 🌬️ c3-pb4a wind = a steady push (cm/s²), not a current
        const k = Math.min(1, z.drag * dt); b.v[0] += (z.flow[0] - b.v[0]) * k; b.v[2] += (z.flow[1] - b.v[2]) * k; }
      b.ground--; }
    b.v[0] += ax * dt; b.v[1] += ay * dt; b.v[2] += az * dt;
    const prev = b.p.slice(); b.p[0] += b.v[0] * dt; b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt;
    collide(b); collide(b);
    trigCheck(b, prev);
    if(!(b.noSink > 0)) for(const s of sinks){ if(s.onlyLit && !s.liftOn) continue; /* 🌀 c3-pb6c3 a hatch that stays shut until it is lit */ const dx = b.p[0] - s.c[0], dz = b.p[2] - s.c[2]; if(dx * dx + dz * dz < s.r * s.r && Math.abs(b.p[1] - (s.c[1] + R)) < 1.2 && len(b.v) < s.vmax){
      b.held = s; b.hold = s.lock ? Infinity : s.to && s.liftOn ? s.liftHold : s.hold; b.p = [s.c[0], s.c[1] - 0.4, s.c[2]]; b.v = [0, 0, 0]; emit('sink', s.id, 0, b); break; } }
    if(tb.duo ? b.p[2] > tb.duo.end[1] || b.p[2] < tb.duo.end[0] || b.p[1] < -30 : b.p[2] > 54 || b.p[1] < -30){ b.out = true; emit('drain', tb.duo ? (b.p[2] < tb.duo.z ? 'far' : 'near') : 'centre', 0, b); }
  }
  const movers = prims.filter(p => p.path);
  function moveMovers(dt){ for(const m of movers){ if(m.off) continue; const P = m.path, seg = []; let L = 0; for(let i = 0; i < P.length - 1; i++){ const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); seg.push(l); L += l; }
    m.u = ((m.u || 0) + m.speed * dt) % (2 * L); let d = m.u < L ? m.u : 2 * L - m.u, i = 0; const dir = m.u < L ? 1 : -1; while(i < seg.length - 1 && d > seg[i]){ d -= seg[i]; i++; }
    const k = seg[i] ? d / seg[i] : 0, x = P[i][0] + (P[i + 1][0] - P[i][0]) * k, z = P[i][1] + (P[i + 1][1] - P[i][1]) * k, ux = (P[i + 1][0] - P[i][0]) / (seg[i] || 1), uz = (P[i + 1][1] - P[i][1]) / (seg[i] || 1);
    m.a = [x, z]; m.b = [x, z]; m.vel = [ux * m.speed * dir, 0, uz * m.speed * dir]; const r = (m.r || 0) + R; m.bx = [x - r, x + r, m.ya[0] - r, m.ya[1] + r, z - r, z + r]; } }
  W.step1 = () => {
    moveMovers(DT);
    const dt = DT; flips.forEach(f => { f.pang = f.ang; }); W.balls.forEach(b => { b.pp = b.p.slice(); }); moveFlips(dt);
    for(const b of W.balls){ if(b.out) continue;
      const fast = Math.max(len(b.v), ...flips.map(f => Math.abs(f.w) * f.len));
      const n = clamp(Math.ceil(fast * dt / (R * 0.5)), 1, 12); W.stats.sub += n;
      for(let i = 0; i < n && !b.out; i++) sub1(b, dt / n); }
    W.time += dt; W.stats.steps++;
  };
  /* advance real time `sec` in fixed 1/240 steps; returns the events of this call */
  W.step = sec => { W.ev = []; W.acc += sec; let guard = 0; while(W.acc >= DT - 1e-9 && guard++ < 240){ W.step1(); W.acc -= DT; } if(guard >= 240) W.acc = 0; return W.ev; };
  /* ☄️ c3-pb6c4 look ahead: where this ball rolls in the next `sec` seconds if nobody flips → [[x, y, z, t], …] every 1/60 s. A ghost copy of the ball runs the real physics;
     nothing on the table changes (no events, no counts, no targets down). It stops where the ball falls into a hole or drains. */
  W.ahead = (b, sec) => { const out = [[b.p[0], b.p[1], b.p[2], 0]]; if(b.held || b.out) return out;
    const g = Object.assign({}, b, {p: b.p.slice(), v: b.v.slice(), gn: b.gn.slice(), lastHit: Object.assign({}, b.lastHit), owp: b.owp && Object.assign({}, b.owp), ghost: 1}), ev = W.ev, st = W.stats, fw = flips.map(f => f.w); W.ev = []; W.stats = {steps: 0, sub: 0, tests: 0}; flips.forEach(f => { f.w = 0; });
    for(let k = 1; k <= Math.round(sec * 60) && !g.held && !g.out; k++){ for(let j = 0; j < 2 && !g.held && !g.out; j++){ const n = clamp(Math.ceil(len(g.v) / 120 / (R * 0.5)), 1, 12); for(let i = 0; i < n && !g.held && !g.out; i++) sub1(g, 1 / 120 / n); } out.push([g.p[0], g.held ? g.p[1] + 0.4 + R : g.p[1], g.p[2], k / 60]); }
    W.ev = ev; W.stats = st; flips.forEach((f, i) => { f.w = fw[i]; }); return out; };
  /* draw smoothly on any screen rate (60 / 120 / 144 Hz): where a ball / bat is between the last two physics steps */
  W.alpha = () => clamp(W.acc / DT, 0, 1);
  W.drawPos = b => { const a = W.alpha(), q = b.pp || b.p; return b.held ? b.p.slice() : [q[0] + (b.p[0] - q[0]) * a, q[1] + (b.p[1] - q[1]) * a, q[2] + (b.p[2] - q[2]) * a]; };
  W.drawAng = f => { const q = f.pang == null ? f.ang : f.pang; return q + (f.ang - q) * W.alpha(); };
  W.flipPose = f => { const ca = Math.cos(f.ang), sa = Math.sin(f.ang); return {x: f.piv[0], z: f.piv[1], y: f.y, yaw: Math.atan2(-sa, f.side * ca) + (f.o === -1 ? Math.PI : 0), ang: f.ang}; };
  return W;
}


/* 🤖 the demo player (attract mode + tests + goal measuring): flips when the ball sits on a bat, launches with a random pull */
const onBat = (f, b) => { const o = f.o || 1, dx = f.side * Math.cos(FLIP.rest), dz = Math.sin(FLIP.rest), rx = o * (b.p[0] - f.piv[0]), rz = o * (b.p[2] - f.piv[1]), u = rx * dx + rz * dz, v = rx * f.side * dz - rz * Math.cos(FLIP.rest);
  return Math.abs(b.p[1] - f.y - R) < 1.5 && u > 0.3 && u < f.len && v > -1 && v < 4.2 ? u / f.sc : -1; };
function autoplay(W, rnd){ rnd = rnd || Math.random; const st = {L: 0, R: 0};
  return () => { const b = W.balls.find(x => !x.out && !(x.held && x.hold === Infinity)); if(!b) return {L: false, R: false, launch: 0};
    let L = false, Rr = false, launch = 0; if(!b.held && b.p[0] > W.tb.V.LANE && b.p[2] > 44 && Math.abs(b.v[2]) < 5) launch = 0.6 + 0.4 * rnd();
    for(const f of W.flips){ if(onBat(f, b) > 2.2 + rnd() * 3) f.key === 'L' ? L = true : Rr = true; }
    st.L = L ? 9 : st.L - 1; st.R = Rr ? 9 : st.R - 1; return {L: st.L > 0, R: st.R > 0, launch}; }; }

/* 🗺️ c3-pb6a (pitch c3-pb6p, Aowu 12-19 07:52 UTC "Go, all ⭐"): each machine is its own file Pinball3DTable_<map> (load it AFTER this one). It takes the shape builders from E.kit,
   adds its own names onto window.Pinball3DEngine (the 🦕 Lost Valley ones keep their old names: E.valley, E.rules, E.SHOTS …) and registers E.TABLES[id]. */
/* 🎲 c3-pb6b: the rules machine's dice, shared by every table file (same maths as Lost Valley's own copy: a mixed seed, so seeds 1, 2, 3… give different nights) */
const rng = seed => { let s = (Math.imul(seed | 0, 2654435761) >>> 0) % 2147483647 || 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r(); r(); r(); return r; };
const pickN = (list, n, r) => { const a = list.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };
const kit = {R, G, TILT, DT, ROLL, D, GV, LEVELS, FLIP, sub, dot, cross, len, clamp, segT, tri, quad, wall, post, poly, ramp, world, triClosest, rng, pickN, plate, bowl, inPoly, smooth, turn};
window.Pinball3DEngine = {version: 'c3-pb7a', kit, TABLES: {}, autoplay, onBat, R, G, TILT, DT, ROLL, LEVELS, FLIP, tri, quad, wall, post, poly, ramp, world, triClosest};
})();
