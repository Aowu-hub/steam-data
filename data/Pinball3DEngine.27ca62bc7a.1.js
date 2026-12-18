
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

/* ---------- 🦕 Lost Valley "The Hatching Moon" — c3-pb1 map (Drive "Pinball 3D — Lost Valley map.md"). Field x −26…26, z −52.5…52.5. ---------- */
const VALLEY = {
  W: 52, L: 105, XC: -2.7, FZ: 41, LANE: 20.0, ARC: {c: [0, -26.5], r: 26}, DECK: {x0: -26, x1: -8.2, z0: -54, z1: -35, y: 13},
  bumpers: [[-1, -11.5, 'stomp1'], [7, -16.5, 'stomp2'], [4.5, -4, 'stomp3']], rex: [[7, -30], [12, -27.5]],
  volcano: [15.4, -36.2, 3.2], scoop: [16.8, -29.4], eggLanes: [-5, 0, 5, 10], geode: [[-3.6, -26], [0.4, -26]],
  fossils: [[-19.2, -11.5], [-19.2, -7.5], [-19.2, -3.5]], orbitGuide: [[-22.2, -31], [-22.2, -7]],
  vine: [[-10.6, 0, 0], [-10.6, -6, 1.2], [-10.6, -14, 3.9], [-10.6, -22, 7.0], [-10.6, -27, 9.3], [-10.6, -30.5, 11.0], [-10.6, -33, 12.2], [-10.6, -35, 12.85], [-10.6, -36.6, 13.02]],
  river: [-22, 14, 4, 10], tar: [-7.6, -3.4, -23, -18], nest: [-12.6, -50.4], perch: [-21, -49.5],
  egg: [[-2.5, -43], [2.5, -43], [7.5, -43]],
  // 🌕 the centre (c3-pb1d, Aowu 01:36 "the center has no play"): the Moon Egg (centre, takes about 1 shot in 3) + 2 stepping stones on the river banks, off the cross-shot lines and the vine ramp mouth; all round (no shelf)
  moonEgg: [-2.7, 13.5, 1.5], stones: [[-15.5, 9, 'stoneL'], [11.5, 9, 'stoneR']],
  // 🏃 movers (c3-pb1g, for the c3-pb3 chapters): a post that walks a path back and forth; OFF until the rules call W.mover(id, true)
  movers: [{id: 'raptor', path: [[-24.1, -28], [-24.1, -8]], speed: 14, r: 0.9, y: [0, 4]}, {id: 'turtle', path: [[-19, 6], [9.5, 6]], speed: 9, r: 1.2, y: [0, 2.6]}],
  // 🔢 3-hit gimmicks: id → hits needed (the rules light / score them, c3-pb2)
  COUNTS: {rex: 3, geode: 3, volcano: 3, raptorwall: 3, slingL: 3, slingR: 3, moonegg: 3, stoneL: 3, stoneR: 3, perch: 3, volcanolane: 3}
};
function valley(lvl){
  const L = LEVELS[clamp(lvl | 0, 0, 5)], V = VALLEY, XC = V.XC, FZ = V.FZ, P = [], add = a => { Array.isArray(a) ? P.push(...a) : P.push(a); };
  const Lc = FLIP.len - FLIP.r0 - FLIP.r1, px = L.gap / 2 + FLIP.r1 + Lc * Math.cos(FLIP.rest);
  // playfield floor (one big slab of 2 triangles; the shooter lane is part of it)
  add(quad([-26, 0, -52.5], [26, 0, -52.5], [26, 0, 56], [-26, 0, 56], {id: 'field', e: 0.2}));
  // cabinet sides + the top arc (24 pieces) + shooter-lane wall + plunger stop
  add(wall([-26.5, -26.5], [-26.5, 56], {r: 0.5, y: [0, 6]})); add(wall([26.5, -26.5], [26.5, 56], {r: 0.5, y: [0, 6]}));
  const arc = []; for(let i = 0; i <= 28; i++){ const a = Math.PI + i / 28 * Math.PI; arc.push([V.ARC.c[0] + Math.cos(a) * (V.ARC.r + 0.5), V.ARC.c[1] + Math.sin(a) * (V.ARC.r + 0.5)]); }
  add(poly(arc, {r: 0.5, y: [0, 6], id: 'arc', e: 0.25}));
  add(wall([V.LANE, -20], [V.LANE, 56], {r: 0.6, y: [0, 4], id: 'lanewall'}));
  add(wall([V.LANE + 0.6, 50.6], [26, 50.6], {r: 0.3, y: [0, 3], id: 'plunger', e: 0.1}));
  // ⑭ the lane's top gate (c3-pb1c, Aowu 12-19 01:14 "left to right 90% goes to 14"): a plunged ball leaves the lane, a field ball never falls back into it
  add(wall([V.LANE + 0.6, -20.5], [26, -23], {r: 0.4, y: [0, 3.2], id: 'lanegate', e: 0.3, ow: [-0.42, -0.91]}));
  // 🥚 Egg flap (c3-pb1e, Aowu 12-19 01:50 "a drop from the top is very hard"): a soft-to-medium plunge (pull ≤ ~0.6) is turned down into the egg lanes;
  // a hard plunge (≥ ~0.7, faster than 250 cm/s here) pushes the flap open and runs the whole orbit (skill band). Orbit balls from the left always pass.
  add(wall([8.5, -50.9], [5.0, -46.5], {r: 0.4, y: [0, 3.2], id: 'eggflap', e: 0.02, fr: 0, ow: [0.796, 0.605], vPass: 250}));
  // 🦖 Raptor Run: the left orbit lane (inner guide) — its top end is a rounded stone
  add(wall(V.orbitGuide[0], V.orbitGuide[1], {r: 0.6, y: [0, 3.2], id: 'raptorwall'}));
  add(wall([-26, -14], [-22.8, -14], {k: 'trig', id: 'orbitL'})); add(wall([14.1, -21], [V.LANE - 0.6, -21], {k: 'trig', id: 'spinner', spin: 1}));
  // 🦖 the orbit's exit lip: a ball hugging the left wall is turned into the field
  add(wall([-26.2, 7], [-22.6, 15.5], {r: 0.5, y: [0, 3], id: 'lip', e: 0.3, ow: [0.92, -0.39]}));   // one-way: a ball coming up the side passes it
  // lower field: inlane guides (from the side wall — no outlanes) + slingshots (mossy rock slabs) — mirrored about XC
  [-1, 1].forEach(s => {
    const X = x => XC + s * x, gEnd = [X(px + 1.0), FZ - 1.6], gTop = [s < 0 ? -26.2 : V.LANE + 0.2, 20];   // the guide starts AT the side wall: nothing drains down the side
    const bend = [gEnd[0] - s * Math.cos(FLIP.rest) * 4.2 * -1, gEnd[1] - Math.sin(FLIP.rest) * 4.2];   // the last 4 cm of the inlane = the bat's own slope, so the ball rolls onto the flipper
    add(wall(gTop, bend, {r: 0.4, y: [0, 2.8], id: s < 0 ? 'inlaneL' : 'inlaneR'})); add(wall(bend, gEnd, {r: 0.4, y: [0, 2.8]}));
    const A = [X(13), 18], B = [X(13), 27], C = [X(9.5), 32];
    add(wall(A, C, {k: 'wall', sling: 1, kick: 58, r: 0.45, e: 0.45, y: [0, 2.6], id: s < 0 ? 'slingL' : 'slingR'}));
    add(wall(A, B, {r: 0.45, y: [0, 2.6]})); add(wall(B, C, {r: 0.45, y: [0, 2.6]}));
    add(wall([X(16.6), 30], [X(10.6), 30], {k: 'trig', id: s < 0 ? 'inL' : 'inR'}));
  });
  // flippers
  const flips = [{side: 1, key: 'L', piv: [XC - px, FZ], y: 0, sc: 1, id: 'flipL'}, {side: -1, key: 'R', piv: [XC + px, FZ], y: 0, sc: 1, id: 'flipR'}];
  // 💎 magic post (🌱): a crystal between the flippers
  add(post([XC, FZ + 5.2], 1.1, {id: 'magicpost', magic: 1, y: [0, 3.4], e: 0.4}));
  // 🌕 centre: the Moon Egg (a fat round target) + 2 river stones
  add(post([V.moonEgg[0], V.moonEgg[1]], V.moonEgg[2], {id: 'moonegg', kind: 'target', y: [0, 3.6], e: 0.45}));
  V.stones.forEach(([x, z, id]) => add(post([x, z], 1.1, {id, kind: 'target', y: [0, 3], e: 0.45})));
  // 🦖 Rex Clearing: 3 stomp-stone pop bumpers + the sleeping T-rex (a long rock-hard body you can hit)
  V.bumpers.forEach(([x, z, id]) => add(post([x, z], 2.9, {kind: 'bump', kick: 72, e: 0.45, id, y: [0, 4]})));
  add(wall(V.rex[0], V.rex[1], {r: 2.6, y: [0, 5], id: 'rex', e: 0.45, hitEv: 1}));
  // 🌋 Phoenix Volcano: the cone (a fat post) + the cave scoop in front of it, fed through the feather spinner lane
  add(post([V.volcano[0], V.volcano[1]], V.volcano[2], {id: 'volcano', y: [0, 9], e: 0.4}));
  add(wall([13.6, -12.5], [13.6, -27.6], {r: 0.5, y: [0, 3.2], id: 'volcanolane'}));
  add({k: 'sink', c: [V.scoop[0], 0, V.scoop[1]], r: 1.7, id: 'cave', hold: 0.9, out: [-150, 0, 165], vmax: 260});
  // 🥚 Egg lanes at the top (3 rollovers between 4 standing stones)
  V.eggLanes.forEach(x => add(wall([x, -46.5], [x, -40], {r: 0.6, y: [0, 3]})));
  V.egg.forEach(([x, z], i) => add(wall([x - 1.9, z], [x + 1.9, z], {k: 'trig', id: 'egg' + (i + 1)})));
  // 💎 the Geode (window crack target, faces the flippers)
  add(wall(V.geode[0], V.geode[1], {r: 0.7, y: [0, 4], id: 'geode', kind: 'target', e: 0.45, hitEv: 1}));
  const gap2 = [(V.geode[0][0] + V.geode[1][0]) / 2, V.geode[0][1] - 2.6];   // its back is a roof (^) so a ball from above rolls off, never rests on it
  add(wall(V.geode[0], gap2, {r: 0.7, y: [0, 4]})); add(wall(gap2, V.geode[1], {r: 0.7, y: [0, 4]}));
  // 🦴 Fossil Dig: 3 drop targets facing the right flipper
  V.fossils.forEach(([x, z], i) => add(wall([x, z - 1.5], [x, z + 1.5], {r: 0.5, y: [0, 3], id: 'fossil' + (i + 1), kind: 'target', drop: 1, group: 'fossil', e: 0.3})));
  // 🌿 the Vine Ramp up the world tree → 🌳 Branch Table (an upper deck with 2 mini flippers + the egg nest)
  const VR = ramp(V.vine, 4.6, {id: 'vine', rail: 3.4, under: true});
  add(VR);
  add(wall([-12.6, -2.2], [-8.6, -2.2], {k: 'trig', id: 'vineIn', y: [0, 3]})); add(wall([-12.9, -36.9], [-8.3, -36.9], {k: 'trig', id: 'deckIn', y: [12, 17]}));
  // 🌳 Branch Table (c3-pb1c: 1.7× bigger, Aowu 12-19 01:14 "the small table is too small"): x −26…−8.2, z −54…−35; the vine ramp comes in at its front right
  const DK = V.DECK, dy = DK.y, DY = [dy - 0.5, dy + 3.2];
  add(quad([DK.x0, dy, DK.z0], [DK.x1, dy, DK.z0], [DK.x1, dy, DK.z1], [DK.x0, dy, DK.z1], {id: 'deck', e: 0.2}));
  const DH = [dy - 0.5, dy + 8];   // the deck's back + sides are tall (bark + leaves): a hard ramp shot never flies off
  add(wall([DK.x0, DK.z0], [DK.x1, DK.z0], {y: DH})); add(wall([DK.x0, DK.z0], [DK.x0, DK.z1], {y: DH})); add(wall([DK.x1, DK.z0], [DK.x1, DK.z1], {y: DH}));
  const ms = 0.7, mLc = (FLIP.len - FLIP.r0 - FLIP.r1) * ms, mpx = 1.9 + FLIP.r1 * ms + mLc * Math.cos(FLIP.rest), mX = -19.8, mZ = DK.z1 - 3.0;
  // c3-pb1d (Aowu 01:36 "open the door, don't close"): no gate — the right half of the deck rolls back down the vine ramp, so a ball never lives up here forever
  add(wall([mX + mpx - 0.2, mZ + 0.4], [-13.1, DK.z1], {y: DY, r: 0.35}));   // closes the strip between the right mini pivot and the ramp's left rail
  flips.push({side: 1, key: 'L', piv: [mX - mpx, mZ], y: dy, sc: ms, id: 'miniL'}, {side: -1, key: 'R', piv: [mX + mpx, mZ], y: dy, sc: ms, id: 'miniR'});
  add({k: 'sink', c: [V.nest[0], dy, V.nest[1]], r: 1.6, id: 'nest', hold: 1.1, out: [-70, 0, 90], vmax: 220});
  add(post(V.perch, 1.3, {y: DY, id: 'perch', kind: 'bump', kick: 45, e: 0.4}));
  // 💧 Moon River (a real current toward the right sling) + 🖤 Tar Seep (sticky: slows the ball)
  add({k: 'zone', x0: V.river[0], x1: V.river[1], z0: V.river[2], z1: V.river[3], y: [0, 3], flow: [46, 10], drag: 1.6, id: 'river'});
  add({k: 'zone', x0: V.tar[0], x1: V.tar[1], z0: V.tar[2], z1: V.tar[3], y: [0, 3], flow: [0, 0], drag: 9, id: 'tar'});
  V.movers.forEach(m => add(post(m.path[0], m.r, {id: m.id, kind: 'target', y: m.y, e: 0.45, hitEv: 1, path: m.path, speed: m.speed, off: true})));
  P.forEach(p => { if(p.id && V.COUNTS[p.id]) p.cnt = V.COUNTS[p.id]; });
  return {name: 'valley', lvl: L, prims: P, flips, V, gap: L.gap, px, lane: {x: (V.LANE + 26.5) / 2 + 0.05, z: 49.0}};
}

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
  // 🏃 movers on/off (raptor on the orbit lane, turtle across the river)
  W.mover = (id, on) => prims.forEach(p => { if(p.path && p.id === id){ p.off = !on; if(!on){ p.vel = [0, 0, 0]; } } });
  // 🖤 a zone's size at runtime (Eruption: the tar grows): W.zone('tar', {x0, x1, z0, z1})
  W.zone = (id, r) => zones.forEach(z => { if(z.id === id) Object.assign(z, r); });
  W.resetCounts = id => prims.forEach(p => { if(p.cnt && (!id || p.id === id)) p.hits = 0; });
  W.input = k => { if(k.L != null) W.keys.L = !!k.L; if(k.R != null) W.keys.R = !!k.R; };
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
    if(prim.cnt && -vn > 30 && !(W.time - (b.lastHit[prim.id] || -9) < 0.4)){ b.lastHit[prim.id] = W.time; prim.hits = (prim.hits || 0) + 1;
      W.ev.push({t: 'count', id: prim.id, n: prim.hits, of: prim.cnt, sp: Math.round(-vn), at: Math.round(W.time * 1000) / 1000, p: b.p.map(v => Math.round(v * 10) / 10)});
      if(prim.hits >= prim.cnt){ prim.hits = 0; emit('done', prim.id, -vn, b); } }
    if(prim.drop && !prim.down && -vn > 10){ prim.down = true; emit('target', prim.id, -vn, b); }
    if(prim.k === 'flip' && -vn > 25) emit('flip', prim.id, -vn, b);
    b.v = [sv[0] + tx * keep + nx * out, sv[1] + ty * keep + ny * out, sv[2] + tz * keep + nz * out];
    return true;
  }
  function collide(b){
    const p = b.p;
    for(let i = 0; i < solid.length; i++){
      const s = solid[i]; if(s.off || s.down) continue; const bx = s.bx;
      if(s.k === 'floor'){ if(p[0] < bx[0] || p[0] > bx[1] || p[1] < bx[2] || p[1] > bx[3] || p[2] < bx[4] || p[2] > bx[5]) continue; W.stats.tests++;
        const q = triClosest(p, s.a, s.b, s.c);
        // c3-pb1d: a ball over the OTHER half of a quad belongs to that half — the shared diagonal is not an edge (it used to nudge balls sideways and held one on the branch table)
        if(s.sib){ const q2 = triClosest(p, s.sib[0], s.sib[1], s.sib[2]); if(Math.hypot(p[0] - q2[0], p[1] - q2[1], p[2] - q2[2]) < Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - 1e-6) continue; }
        resolve(b, q, 0, s, null); }
      else { if(s.ow){   // one-way wall: a ball on the open side (ow · d < 0) passes, and keeps passing until it is fully through (c3-pb1c: slow balls no longer bounce off the open side)
          const dd = (p[0] - s.a[0]) * s.ow[0] + (p[2] - s.a[1]) * s.ow[1], pb = b.owp || (b.owp = {});
          if(dd < 0 || (s.vPass && Math.hypot(b.v[0], b.v[2]) > s.vPass)){ pb[i] = 1; continue; }   /* vPass: a fast ball pushes the flap open from either side */ if(pb[i]){ if(dd < R + (s.r || 0) + 0.05) continue; pb[i] = 0; } }
        if(p[0] < bx[0] || p[0] > bx[1] || p[1] < bx[2] || p[1] > bx[3] || p[2] < bx[4] || p[2] > bx[5]) continue; W.stats.tests++;
        const t = segT(p[0], p[2], s.a, s.b), lo = s.ya[0] + (s.yb[0] - s.ya[0]) * t, hi = s.ya[1] + (s.yb[1] - s.ya[1]) * t;
        resolve(b, [s.a[0] + (s.b[0] - s.a[0]) * t, clamp(p[1], lo, hi), s.a[1] + (s.b[1] - s.a[1]) * t], s.r || 0, s, s.vel || null); }
    }
    for(let i = 0; i < flips.length; i++){
      const f = flips[i], ca = Math.cos(f.ang), sa = Math.sin(f.ang), Lc = f.len - f.r0 - f.r1, tip = [f.piv[0] + f.side * ca * Lc, f.piv[1] + sa * Lc];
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
    if(b.held){ b.hold -= dt; if(b.hold <= 0){ const s = b.held; b.held = null; b.v = s.out.slice(); b.p[1] = s.c[1] + R + 0.05; b.noSink = 0.5; emit('eject', s.id, len(b.v), b); } return; }
    if(b.noSink > 0) b.noSink -= dt;
    // gravity: rolling on a floor → 5/7 of the slope pull (a solid rolling sphere), flying → all of it
    let ax = GV[0], ay = GV[1], az = GV[2];
    if(b.ground > 0){ const n = b.gn, gn = ax * n[0] + ay * n[1] + az * n[2]; ax = n[0] * gn + (ax - n[0] * gn) * ROLL; ay = n[1] * gn + (ay - n[1] * gn) * ROLL; az = n[2] * gn + (az - n[2] * gn) * ROLL;
      // rolling resistance + the river / tar zones (only while touching the floor)
      const sp = Math.hypot(b.v[0], b.v[2]); if(sp > 0.01){ const rr = Math.min(sp, 4 * dt) / sp; b.v[0] -= b.v[0] * rr; b.v[2] -= b.v[2] * rr; }
      for(const z of zones){ if(b.p[0] < z.x0 || b.p[0] > z.x1 || b.p[2] < z.z0 || b.p[2] > z.z1 || b.p[1] > z.y[1]) continue;
        const k = Math.min(1, z.drag * dt); b.v[0] += (z.flow[0] - b.v[0]) * k; b.v[2] += (z.flow[1] - b.v[2]) * k; }
      b.ground--; }
    b.v[0] += ax * dt; b.v[1] += ay * dt; b.v[2] += az * dt;
    const prev = b.p.slice(); b.p[0] += b.v[0] * dt; b.p[1] += b.v[1] * dt; b.p[2] += b.v[2] * dt;
    collide(b); collide(b);
    trigCheck(b, prev);
    if(!(b.noSink > 0)) for(const s of sinks){ const dx = b.p[0] - s.c[0], dz = b.p[2] - s.c[2]; if(dx * dx + dz * dz < s.r * s.r && Math.abs(b.p[1] - (s.c[1] + R)) < 1.2 && len(b.v) < s.vmax){
      b.held = s; b.hold = s.lock ? Infinity : s.hold; b.p = [s.c[0], s.c[1] - 0.4, s.c[2]]; b.v = [0, 0, 0]; emit('sink', s.id, 0, b); break; } }
    if(b.p[2] > 54 || b.p[1] < -30){ b.out = true; emit('drain', 'centre', 0, b); }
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
  /* draw smoothly on any screen rate (60 / 120 / 144 Hz): where a ball / bat is between the last two physics steps */
  W.alpha = () => clamp(W.acc / DT, 0, 1);
  W.drawPos = b => { const a = W.alpha(), q = b.pp || b.p; return b.held ? b.p.slice() : [q[0] + (b.p[0] - q[0]) * a, q[1] + (b.p[1] - q[1]) * a, q[2] + (b.p[2] - q[2]) * a]; };
  W.drawAng = f => { const q = f.pang == null ? f.ang : f.pang; return q + (f.ang - q) * W.alpha(); };
  W.flipPose = f => { const ca = Math.cos(f.ang), sa = Math.sin(f.ang); return {x: f.piv[0], z: f.piv[1], y: f.y, yaw: Math.atan2(-sa, f.side * ca), ang: f.ang}; };
  return W;
}

/* ================= 🎯 c3-pb2 core play: the rules of one game (points · balls · 🛟 Ball Saver · goal + stars · simple chapters) — pure, node-tested =================
   Same 6 levels as the 2D Pinball (lives + saver rules kept: 🌱 1 save per ball · 🐣 1 per game · then none; 💀 1 ball, points ×3). Goals: the demo bot (perfect timing) scores 2–5× these on its middle game (c3-pb2 measure: 14 bot games a level) — kid-sized, tune after the 📱 try. */
const RULES = [
  {lives: 3, saves: 'ball', goal: 15000, mult: 1},
  {lives: 3, saves: 'game', goal: 25000, mult: 1},
  {lives: 3, saves: 0, goal: 35000, mult: 1},
  {lives: 2, saves: 0, goal: 30000, mult: 1},
  {lives: 1, saves: 0, goal: 15000, mult: 1},
  {lives: 1, saves: 0, goal: 45000, mult: 3, hardcore: true}];
/* points per event (the story pieces of 🦕 Lost Valley) */
const PTS = {bump: 100, sling: 10, target: 250, spin: 25, kick: 50},
  HIT = {geode: 500, rex: 150}, TRIG = {vineIn: 300, deckIn: 750, orbitL: 400, egg1: 150, egg2: 150, egg3: 150, inL: 50, inR: 50}, SINK = {cave: 1000, nest: 2000}, FOSSIL_SET = 1500;
/* c3-pb1d 3-hit gimmicks (VALLEY.COUNTS): every 3rd knock on a piece = 'done' → a bonus + Grandma Pell's line */
const DONE = {rex: [750, '🦖 3 bonks on the sleeping T-rex! +750'], geode: [750, '💎 The geode rang 3 times! +750'], volcano: [750, '🌋 The volcano rumbles! +750'],
  raptorwall: [500, '🦎 The raptors hop the wall! +500'], slingL: [300, '🪨 Mossy slab ×3! +300'], slingR: [300, '🪨 Mossy slab ×3! +300'], moonegg: [1000, '🌕 The Moon Egg wobbles… +1,000'],
  stoneL: [500, '🪨 Stepping stone ×3! +500'], stoneR: [500, '🪨 Stepping stone ×3! +500'], perch: [1000, '🦅 The griffin wakes on its perch! +1,000'], volcanolane: [400, '🔥 Feather lane ×3! +400']};
const SAVE_SECS = 8;   // 🛟 a ball that drains within 8 s of its launch comes back (while the level still has a save)
/* ================= 📖 c3-pb3a chapters, routes + rules (pitch c3-pb3p, Aowu 12-18 19:02 UTC "Go, all ⭐") — pure + seeded, node-tested =================
   Every coin = a different night: the backbox deals 4 of 8 CHAPTERS (never the same 4 as last coin), sink the 🌋 cave (📖 lit) → pick 1 of 2 cards.
   Each chapter = its own route of lit shots + its own way to play. Clear = 1 window crack; 3 cracks → the 💎 geode = SHATTER → 🌕 Hatching Moon (6 rainbow shots) → a baby dino for the album.
   Plus: 🌙 night twist per coin · 🦇 night visitors (~40 s) · 🗺️ story path per ball · 🎯 moving skill shot · 🔗 combos · 🦕 Stampede multiball (2 nest locks → vine ramp). */
const SHOTS = {A: {e: '🦎', name: 'Raptor orbit', col: '#FF7A2E'}, B: {e: '🌿', name: 'Vine ramp', col: '#3ED17A'}, C: {e: '🦖', name: 'Rex bumpers', col: '#FF4F6A'}, D: {e: '💎', name: 'Geode', col: '#B48CFF'},
  E: {e: '🌋', name: 'Volcano cave', col: '#FFB020'}, F: {e: '🦴', name: 'Fossil dig', col: '#F3EBD6'}, G: {e: '🪨', name: 'Moon Egg + stones', col: '#7FE3FF'}, H: {e: '🥚', name: 'Egg lanes', col: '#FFE45C'}};
/* which shot an engine event is (null = not a shot) */
const shotOf = e => { const t = e.t, id = String(e.id);
  if(t === 'trig' && id === 'orbitL') return 'A'; if(t === 'trig' && id === 'vineIn') return 'B';
  if(t === 'bump' && id.indexOf('stomp') === 0 || t === 'hit' && id === 'rex') return 'C'; if(t === 'hit' && id === 'geode') return 'D';
  if(t === 'sink' && id === 'cave') return 'E'; if(t === 'target' && id.indexOf('fossil') === 0) return 'F';
  if((t === 'count' || t === 'done') && /^(stoneL|stoneR|moonegg)$/.test(id)) return 'G'; if(t === 'trig' && /^egg\d$/.test(id)) return 'H'; return null; };
const MAJOR = 'ABDE';   // shots that make combos + story paths + visitor targets
/* the 8 chapters: lo = 🌱 🐣 (easier, no timer) · hi = 🚦 and up */
const CHAPTERS = {
  rex:    {e: '🦖', name: 'Wake the Rex', play: 'Bump the stomp-stones', how: 'chaos', lo: 12, hi: 16, shots: 'C', fact: 'Big animals shake the ground when they walk: you can feel a T-rex step before you see it.'},
  race:   {e: '🦎', name: 'Raptor Race', play: 'Beat the raptor round the orbit', how: 'race', lo: 2, hi: 3, shots: 'A', fact: 'Raptors ran on two legs and used their stiff tail to turn fast.'},
  phoenix:{e: '🔥', name: 'Feed the Phoenix', play: 'Spin the feathers, then the cave', how: 'charge', lo: 2, hi: 3, heat: 8, shots: 'E', fact: 'Deep under a volcano, rock is so hot it melts into magma.'},
  eggs:   {e: '🥚', name: 'Egg Hunt', play: 'Light 3 egg lanes, then the nest', how: 'control', lo: 3, hi: 3, shots: 'H', fact: 'Many dinosaurs laid eggs in nests and kept them warm, like birds do.'},
  fossil: {e: '🦴', name: 'Fossil Dig', play: 'Hit the glowing bone', how: 'precision', lo: 3, hi: 3, shots: 'F', fact: 'Fossils are bones that slowly turned to stone: they are how we know dinosaurs lived.'},
  river:  {e: '🪨', name: 'River Crossing', play: 'Stones left, right… then the Moon Egg', how: 'rhythm', lo: 3, hi: 4, shots: 'G', fact: 'A river current pushes things downstream: stepping stones let you cross.'},
  erupt:  {e: '🌋', name: 'Eruption!', play: 'Hit the cave before the value falls', how: 'hurry', lo: 1, hi: 1, shots: 'E', fact: 'Lava is melted rock: it flows downhill and cools into new land.'},
  tree:   {e: '🌳', name: 'World Tree', play: 'Climb the vine ramp, then wake the griffin', how: 'climb', lo: 2, hi: 3, shots: 'B', fact: 'One big tree is a home for birds, insects, lizards and more.'}};
const CH_IDS = Object.keys(CHAPTERS);
const TIMER = [0, 0, 60, 45, 30, 30];            // seconds per chapter by level (0 = no clock: 🌱 🐣)
const LAP = [99, 99, 17, 15, 13, 12];             // 🦎 the raptor's lap time by level
const FALL = [60, 80, 150, 200, 260, 300];        // 🌋 hurry-up value falls this much a second
const TWISTS = {
  full:   {e: '🌕', name: 'Full Moon', say: 'Full Moon night: every bump counts ×2'},
  rain:   {e: '🌧️', name: 'Rain night', say: 'Rain night: the river runs fast, stone shots ×3'},
  fog:    {e: '🌫️', name: 'Fog night', say: 'Fog night: the arrows glow only when the ball is near'},
  warm:   {e: '🔥', name: 'Warm night', say: 'Warm night: the phoenix is already a fledgling'},
  cricket:{e: '🦗', name: 'Cricket night', say: 'Cricket night: the mossy slabs chirp ×10'},
  star:   {e: '🌠', name: 'Star night', say: 'Star night: every 5th big shot is a shooting star ×3'}};
const TW_IDS = Object.keys(TWISTS);
const VISITORS = {
  ptero:  {e: '🦜', say: 'Toucanoo the hornbill swoops down: {s} ×2!', mult: 2},   // c3-pb3b: Aowu's Tripo hornbill flies it (no pterosaur model yet)
  turtle: {e: '🐢', say: 'Splashell the turtle crosses the river: stone shots ×3, bonk it +1,000!', mult: 3, shot: 'G'},
  firefly:{e: '✨', say: 'Glowmoth and the fireflies light the egg lanes ×5!', mult: 5, shot: 'H'},
  star:   {e: '🌠', say: 'A falling star lands on {s} ×3!', mult: 3},
  nap:    {e: '💤', say: 'A raptor naps in the orbit: wake it for +1,500!', bonus: 1500, shot: 'A'},
  crow:   {e: '🐦', say: 'Moonbeak the night crow lands on {s} ×4!', mult: 4}};   // c3-pb3b: 3DKit code model lv-crow1
const VIS_IDS = Object.keys(VISITORS);
/* 📚 the 12 album babies: [emoji, name, STEAM card fact, 3D pool model the backbox shows (null = an egg + its emoji)] */
const HATCH = [['🦕', 'Little Longneck', 'Longnecks (sauropods) were the biggest animals that ever walked on land, and they only ate plants.', 'phuwi'],
  ['🦖', 'Tiny Rex', 'T. rex had teeth as long as bananas, but its arms were very short.', null],
  ['🐊', 'Spiky Swimmer', 'Spinosaurus had a tall sail on its back and caught fish in rivers.', null],
  ['🦎', 'Speedy Raptor', 'Velociraptor was about as big as a turkey and was covered in feathers.', 'ridger'],
  ['🐢', 'Shell Back', 'Turtles lived next to the dinosaurs, and they are still here today.', 'splashell'],
  ['🦤', 'Fluffy Runner', 'Some small dinosaurs were covered in fluffy feathers, like baby chicks.', null],
  ['🐉', 'Sky Crest', 'Pterosaurs flew on wings of skin held up by one very long finger. They were cousins of the dinosaurs.', null],
  ['🦏', 'Three Horns', 'Triceratops had three horns and a big bony frill around its neck.', null],
  ['🐲', 'Plate Back', 'Stegosaurus had tall plates on its back and sharp spikes on its tail.', null],
  ['🦜', 'Feather Wing', 'Birds are living dinosaurs: they came from small feathered dinosaurs.', null],
  ['🐸', 'Duck Bill', 'Duck-billed dinosaurs had hundreds of teeth packed together to grind up plants.', null],
  ['🦔', 'Club Tail', 'Ankylosaurus wore armour plates and swung a heavy bony club on its tail.', null]];
/* 🖤 Eruption: the tar seep grows as the value falls (f 0 → 1) — mostly DOWNHILL (+z, toward the flippers), like real lava */
const tarRect = f => { const t = VALLEY.tar; f = clamp(f || 0, 0, 1); return {x0: t[0] - 1.6 * f, x1: t[1] + 1.6 * f, z0: t[2] - 0.8 * f, z1: t[3] + 5 * f}; };
const COMBO_NAMES = {AB: '🦎→🌿 Raptor Leap', BE: '🌿→🌋 Fire Climb', AAA: '🦎🦎🦎 Pack Run', EA: '🌋→🦎 Hot Run', DB: '💎→🌿 Crystal Climb'};
const MOON = 'ABCDEF', MOON_COL = ['#FF4F4F', '#FF9A2E', '#FFE04A', '#4FD36A', '#4FA8FF', '#A070FF'];
const rng = seed => { let s = (Math.imul(seed | 0, 2654435761) >>> 0) % 2147483647 || 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; r(); r(); r(); return r; };   // mixed seed: seeds 1, 2, 3… give different nights
const pickN = (list, n, r) => { const a = list.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); };

/* rules(lvl, {seed, twist, last: [chapter ids of the last coin]}) */
function rules(lvl, o){ o = o || {};
  const i = clamp(lvl | 0, 0, 5), RL = RULES[i], L = LEVELS[i], lo = i < 2, R = rng(o.seed == null ? 1 + Math.floor(Math.random() * 2e9) : o.seed);
  const deal = last => { let d; for(let k = 0; k < 20; k++){ d = pickN(CH_IDS, 4, R); if(!last || d.slice().sort().join() !== last.slice().sort().join()) break; } return d; };
  const G = {lvl: i, L, RL, score: 0, ball: 1, left: RL.lives, saves: RL.saves === 'ball' || RL.saves === 'game' ? 1 : 0, saved: 0, over: false, launchAt: 0, live: false, time: 0,
    deck: deal(o.last), done: {}, mode: null, offer: null, offerAt: 0, cracks: 0, shatterLit: false, moon: null, night: 1, album: [],
    twist: TWISTS[o.twist] ? o.twist : TW_IDS[Math.floor(R() * TW_IDS.length)], visitor: null, visitAt: 34 + R() * 12,
    path: null, skill: 1, skillUntil: 0, combo: {n: 0, at: -9, seq: ''}, locks: 0, stampede: false, balls: 1, majors: 0, fossils: 0, eggs: {},
    stats: {bumps: 0, ramps: 0, decks: 0, caves: 0, nests: 0, fossils: 0, cracks: 0, chapters: 0, saves: 0, dones: 0, combos: 0, paths: 0, skills: 0, visitors: 0, stampedes: 0, moons: 0}};
  G.first = G.deck.slice();
  const say = (out, kind, s, x) => out.push(Object.assign({kind, say: s}, x || {}));
  const ch = () => G.mode && CHAPTERS[G.mode.id];
  const newPath = () => { G.path = {list: pickN('ABDEFH'.split(''), 3, R), n: 0}; };
  const newSkill = () => { G.skill = 1 + Math.floor(R() * 3); };
  newPath(); newSkill();
  G.left4 = () => G.deck.filter(c => !G.done[c]);
  /* the cave starts a chapter when no chapter / Hatching Moon runs */
  G.startLit = () => !G.mode && !G.moon && !G.offer && !G.shatterLit && !G.stampede && G.left4().length > 0;
  const offer = (out, time) => { const left = G.left4(); if(!left.length) return; G.offer = pickN(left, Math.min(2, left.length), R); G.offerAt = time;
    say(out, 'offer', '📖 Pick a chapter: tap left or right', {cards: G.offer.map(c => ({id: c, e: CHAPTERS[c].e, name: CHAPTERS[c].name, play: CHAPTERS[c].play}))}); };
  const start = (id, out, time) => { const C = CHAPTERS[id], need = lo ? C.lo : C.hi;
    G.mode = {id, need, got: 0, t0: time, limit: lo ? 0 : id === 'race' ? LAP[i] * need : id === 'erupt' ? 4500 / FALL[i] : TIMER[i], heat: 0, lit: 0, seq: [], val: 5000, step: 0};
    if(id === 'phoenix' && G.twist === 'warm') G.mode.got = 1;
    if(id === 'fossil') G.mode.lit = Math.floor(R() * 3);
    if(id === 'river') G.mode.seq = need === 3 ? ['stoneL', 'stoneR', 'moonegg'] : ['stoneL', 'stoneR', 'stoneL', 'moonegg'];
    if(id === 'eggs') G.eggs = {};
    say(out, 'start', C.e + ' ' + C.name + ': ' + C.play + (G.mode.limit ? ' (' + Math.round(G.mode.limit) + ' s)' : ''), {id}); };
  G.pick = (k, time) => { const out = []; if(!G.offer) return out; const id = G.offer[clamp(k | 0, 0, G.offer.length - 1)]; G.offer = null; start(id, out, time == null ? G.time : time); return out; };
  const clear = (out, time) => { const id = G.mode.id, C = CHAPTERS[id]; let p = 3000 + (id === 'erupt' ? Math.round(G.mode.val) : 0);
    G.done[id] = 1; G.mode = null; G.stats.chapters++; G.cracks = Math.min(3, G.cracks + 1); G.stats.cracks++;
    say(out, 'chapter', C.e + ' ' + C.name + ' done! ' + (G.cracks === 3 ? '🪟 The window is cracked all over: hit the 💎 geode!' : '🪟 Crack ' + G.cracks + ' of 3'), {id, n: G.cracks, fact: C.fact});
    if(G.cracks === 3) G.shatterLit = true; return p; };
  const fail = out => { const C = ch(); say(out, 'fail', '⏳ ' + C.e + ' ' + C.name + ' ran out of time: it goes back in the deck', {id: G.mode.id}); G.mode = null; };
  /* the moving parts (call every frame with the world time): clocks · hurry-up · card auto-pick · visitors */
  G.tick = time => { const out = []; G.time = time;
    if(G.offer && time - G.offerAt > 4) out.push(...G.pick(0, time));
    const m = G.mode;
    if(m){ if(m.id === 'erupt') m.val = Math.max(500, 5000 - FALL[i] * (time - m.t0));
      if(m.limit && time - m.t0 > m.limit) fail(out); }
    if(G.moon && time - G.moon.t0 > 60){ say(out, 'moonEnd', '🌕 The moon sets… ' + G.moon.hit.length + ' of 6 colours'); G.moon = null; }
    if(G.visitor && time > G.visitor.until){ G.visitor = null; out.push({kind: 'visitorEnd'}); }
    if(G.live && !G.moon && !G.visitor && time > G.visitAt){ const k = VIS_IDS[Math.floor(R() * VIS_IDS.length)], V = VISITORS[k], s = V.shot || MAJOR[Math.floor(R() * MAJOR.length)];
      G.visitor = {k, shot: s, mult: V.mult || 1, bonus: V.bonus || 0, until: time + 10}; G.visitAt = time + 32 + R() * 16; G.stats.visitors++;
      say(out, 'visitor', V.e + ' ' + V.say.replace('{s}', SHOTS[s].e + ' ' + SHOTS[s].name), {id: k, shot: s}); }
    return out; };
  /* 🥚 flippers swap the lit egg lanes (and the skill-shot lane) */
  G.laneChange = dir => { G.skill = ((G.skill - 1 + (dir < 0 ? 2 : 1)) % 3) + 1; const e = [1, 2, 3].map(n => G.eggs['egg' + n] ? 1 : 0); const r = dir < 0 ? e.slice(1).concat(e[0]) : [e[2]].concat(e.slice(0, 2));
    G.eggs = {}; r.forEach((v, n) => { if(v) G.eggs['egg' + (n + 1)] = 1; }); };
  /* what glows on the table: {shot: colour} + the 📖 start + the story-path next shot */
  G.lit = () => { const l = {}; const m = G.mode;
    if(G.moon){ MOON.split('').forEach((s, n) => { if(!G.moon.hit.includes(s)) l[s] = MOON_COL[n]; }); return {shots: l, start: false, path: null, moon: true}; }
    if(m){ const C = CHAPTERS[m.id]; for(const s of C.shots) l[s] = SHOTS[s].col;
      if(m.id === 'eggs' && Object.keys(G.eggs).length >= 3){ delete l.H; l.B = SHOTS.B.col; }
      if(m.id === 'tree' && m.got >= m.need) l.B = '#FFFFFF'; }
    if(G.shatterLit || G.stampede && G.jack) l.D = '#FFFFFF'; if(G.stampede && !G.jack) l.B = '#FF66CC'; if(G.locks >= 2 && !G.stampede) l.B = '#FF66CC'; if(G.visitor) l[G.visitor.shot] = l[G.visitor.shot] || SHOTS[G.visitor.shot].col;
    return {shots: l, start: G.startLit(), path: G.path && G.path.n < 3 ? G.path.list[G.path.n] : null, moon: false, skill: G.skill, eggs: Object.assign({}, G.eggs), fossil: m && m.id === 'fossil' ? m.lit : -1}; };
  G.need = () => { const m = G.mode; if(!m) return null; const C = CHAPTERS[m.id];
    return {id: m.id, e: C.e, name: C.name, play: C.play, got: m.id === 'eggs' ? Object.keys(G.eggs).length : m.got, need: m.id === 'eggs' ? 3 : m.need, heat: m.heat, heatNeed: C.heat || 0,
      left: m.limit ? Math.max(0, m.limit - (G.time - m.t0)) : 0, raptor: m.id === 'race' ? (G.time - m.t0) / LAP[i] : 0, val: m.id === 'erupt' ? Math.round(m.val) : 0}; };
  /* feed the events of one w.step(); returns what happened for the page: [{kind, say, …}] */
  G.feed = (ev, time) => { const out = []; time = time == null ? G.time : time; G.time = time;
    for(const e of ev){ let p = 0; const s = shotOf(e), m = G.mode;
      if(PTS[e.t]) p = PTS[e.t]; if(e.t === 'hit') p = HIT[e.id] || 0; if(e.t === 'trig') p = TRIG[e.id] || 0; if(e.t === 'sink') p = SINK[e.id] || 0; if(e.t === 'count') p = 20;
      if(e.t === 'bump'){ G.stats.bumps++; if(G.twist === 'full') p *= 2; }
      if(e.t === 'sling' && G.twist === 'cricket') p *= 10;
      if(e.t === 'done' && DONE[e.id]){ p = DONE[e.id][0]; G.stats.dones++; say(out, 'done', DONE[e.id][1], {id: e.id}); }
      if(e.t === 'trig' && e.id === 'vineIn'){ G.stats.ramps++; out.push({kind: 'ramp'}); }
      if(e.t === 'trig' && e.id === 'deckIn'){ G.stats.decks++; say(out, 'deck', '🌳 Up the world tree! Mini flippers on the branch'); }
      if(e.t === 'sink' && e.id === 'cave') G.stats.caves++;
      if(e.t === 'target' && String(e.id).indexOf('fossil') === 0){ G.fossils++; if(G.fossils % 3 === 0){ p += FOSSIL_SET; G.stats.fossils++; say(out, 'fossil', '🦴 A whole fossil dug up! +1,500'); } }
      /* 🎯 skill shot: the glowing egg lane within 4 s of the launch */
      if(e.t === 'trig' && /^egg\d$/.test(e.id) && time - G.launchAt < 4 && G.skillUntil > time){ G.skillUntil = 0; if(e.id === 'egg' + G.skill){ p += 2000; G.stats.skills++; say(out, 'skill', '🎯 Skill shot! +2,000'); } }
      if(e.t === 'trig' && /^egg\d$/.test(e.id) && !m) G.eggs[e.id] = 1;
      /* 📖 the cave: start a chapter · 🌕 the geode: shatter */
      if(s === 'E' && G.startLit()) offer(out, time);
      if(s === 'D' && G.shatterLit){ G.shatterLit = false; p += 5000; G.moon = {t0: time, hit: []}; G.stats.moons++;
        say(out, 'shatter', '🌕 The window SHATTERED! Moonlight rainbow: hit all 6 colours!', {n: 3}); }
      /* the running chapter */
      if(m && s){ const id = m.id;
        if(id === 'rex' && s === 'C'){ m.got++; out.push({kind: 'step', id, got: m.got, need: m.need}); }
        if(id === 'race' && s === 'A'){ m.got++; out.push({kind: 'step', id, got: m.got, need: m.need}); }
        if(id === 'phoenix' && s === 'E'){ if(m.heat >= CHAPTERS.phoenix.heat){ m.got++; m.heat = 0; say(out, 'step', ['🐣', '🐥', '🔥'][Math.min(2, m.got - 1)] + ' The phoenix grows! (' + m.got + '/' + m.need + ')', {id, got: m.got, need: m.need}); } else say(out, 'hint', '🪶 Spin the feather spinner first: ' + m.heat + '/' + CHAPTERS.phoenix.heat); }
        if(id === 'eggs' && s === 'H'){ G.eggs[e.id] = 1; out.push({kind: 'step', id, got: Object.keys(G.eggs).length, need: 3}); }
        if(id === 'fossil' && s === 'F'){ const n = +String(e.id).replace('fossil', '') - 1; if(lo || n === m.lit){ m.got++; m.lit = (m.lit + 1 + Math.floor(R() * 2)) % 3; say(out, 'step', ['💀 The skull!', '🦴 The ribs!', '🦕 The tail!'][Math.min(2, m.got - 1)], {id, got: m.got, need: m.need}); } }
        if(id === 'river' && s === 'G'){ if(e.id === m.seq[m.got]){ m.got++; out.push({kind: 'step', id, got: m.got, need: m.need}); } }
        if(id === 'erupt' && s === 'E'){ m.got = 1; }
        if(id === 'tree' && s === 'B' && m.got < m.need){ m.got++; out.push({kind: 'step', id, got: m.got, need: m.need}); } }
      /* 🦎 c3-pb3b: bump the racing raptor = it stumbles (2 s back on its lap) · 🐢 bonk Splashell while it crosses */
      if(e.t === 'hit' && e.id === 'raptor' && m && m.id === 'race' && time - (m.bonkAt || -9) > 1.5){ m.bonkAt = time; m.t0 += 2; p += 500; say(out, 'bonk', '🦎 You bumped the raptor! It stumbles: 2 s back · +500', {id: 'raptor'}); }
      if(e.t === 'hit' && e.id === 'turtle' && G.visitor && G.visitor.k === 'turtle' && time - (G.turtleAt || -9) > 1.5){ G.turtleAt = time; p += 1000; say(out, 'bonk', '🐢 Bonk! Splashell gives you +1,000', {id: 'turtle'}); }
      if(m && m.id === 'phoenix' && e.t === 'spin') m.heat = Math.min(CHAPTERS.phoenix.heat, m.heat + 1);
      if(m && m.id === 'eggs' && e.t === 'sink' && e.id === 'nest' && Object.keys(G.eggs).length >= 3) m.got = m.need = 1, m.eggsHome = 1;
      if(m && m.id === 'tree' && e.t === 'bump' && e.id === 'perch' && m.got >= m.need) m.perch = 1;
      if(m && G.mode === m && (m.id === 'eggs' ? m.eggsHome : m.id === 'tree' ? m.perch : m.got >= m.need)) p += clear(out, time);
      /* 🪺 nest = a lock · 2 locks + the vine ramp = 🦕 Stampede */
      if(e.t === 'sink' && e.id === 'nest'){ G.stats.nests++; if(G.locks < 2 && !G.stampede){ G.locks++; say(out, 'lock', '🪺 Egg ' + G.locks + ' locked in the nest' + (G.locks === 2 ? ': now the 🌿 vine ramp for a STAMPEDE!' : ''), {n: G.locks}); } else say(out, 'nest', '🪺 An egg in the griffin’s nest! +2,000'); }
      if(s === 'B' && G.locks >= 2 && !G.stampede){ G.locks = 0; G.stampede = true; G.jack = true; G.stats.stampedes++; say(out, 'multiball', '🦕 STAMPEDE! 3 balls · every shot ×2 · 💎 geode = jackpot', {add: 2}); }
      if(s === 'D' && G.stampede && G.jack){ p += 10000; G.jack = false; say(out, 'jackpot', '💎 JACKPOT! +10,000 · the 🌿 vine ramp lights it again'); }
      else if(s === 'B' && G.stampede && !G.jack){ G.jack = true; say(out, 'relight', '💎 Jackpot lit again: hit the geode!'); }
      /* 🌕 Hatching Moon: 6 rainbow shots */
      if(G.moon && s && MOON.includes(s) && !G.moon.hit.includes(s) && !(s === 'D' && time === G.moon.t0)){ G.moon.hit.push(s); p += 1000 * G.moon.hit.length; out.push({kind: 'moonHit', shot: s, n: G.moon.hit.length});
        if(G.moon.hit.length === 6){ p += 15000; const d = HATCH[Math.floor(R() * HATCH.length)]; G.album.push(d[1]); G.moon = null;
          say(out, 'hatch', '🥚✨ Every egg hatched! A baby ' + d[1] + ' ' + d[0] + ' joins your album! +15,000', {dino: d});
          G.cracks = 0; G.done = {}; G.night++; G.deck = deal(G.deck); say(out, 'night', '🌙 Night ' + G.night + ': 4 new chapters in the deck'); } }
      /* 🔗 combos · 🗺️ story path · 🌠 star night · 🦇 visitors — only on real shots */
      if(s){ let mult = 1;
        if(MAJOR.includes(s)){ G.majors++;
          const c = G.combo; if(time - c.at < 4){ c.n++; c.seq = (c.seq + s).slice(-3); } else { c.n = 1; c.seq = s; } c.at = time;
          if(c.n >= 2){ const nm = COMBO_NAMES[c.seq] || COMBO_NAMES[c.seq.slice(-2)]; p += 500 * (c.n - 1); G.stats.combos++; say(out, 'combo', '🔗 ' + (nm || 'Combo') + ' ×' + c.n + '! +' + (500 * (c.n - 1)).toLocaleString('en'), {n: c.n}); }
          if(G.twist === 'star' && G.majors % 5 === 0){ mult *= 3; say(out, 'star', '🌠 Shooting star ×3!'); } }
        if(G.path && G.path.n < 3 && G.path.list[G.path.n] === s){ G.path.n++; if(G.path.n === 3){ p += 3000; G.stats.paths++; say(out, 'path', '🗺️ Grandma Pell’s story path done! +3,000' + (i === 0 ? ' and a 🛟 save' : '')); if(i === 0) G.saves = Math.max(G.saves, 1); } else out.push({kind: 'pathStep', n: G.path.n}); }
        if(G.visitor && G.visitor.shot === s){ mult *= G.visitor.mult; if(G.visitor.bonus){ p += G.visitor.bonus; say(out, 'visitorHit', '💤 You woke the napping raptor! +1,500'); G.visitor = null; } }
        if(G.twist === 'rain' && s === 'G') mult *= 3;
        if(G.stampede) mult *= 2;
        p *= mult; }
      if(p){ p = Math.round(p * RL.mult); G.score += p; out.push({kind: 'pts', pts: p, t: e.t, id: e.id, shot: s}); } }
    return out; };
  G.launched = time => { G.launchAt = time; G.live = true; G.skillUntil = time + 4; const out = []; if(G.startLit() && G.ball === 1 && !G.stats.chapters && !G.offer) offer(out, time); return out; };
  /* 🦕 how many balls are on the table (the page tells): back to 1 = the Stampede ends */
  G.ballsNow = n => { G.balls = n; if(n <= 1 && G.stampede){ G.stampede = false; return [{kind: 'stampedeEnd', say: '🦕 The stampede settles'}]; } return []; };
  /* a ball drained: 'multi' (others still on the table) · 'saved' (🛟 it comes back) · 'next' · 'over' */
  G.drain = (time, others) => { if(others > 0) return 'multi'; G.live = false; G.stampede = false;
    if(G.saves > 0 && time - G.launchAt < SAVE_SECS){ G.saves--; G.saved++; G.stats.saves++; return 'saved'; }
    if(G.moon && time - G.moon.t0 < 20){ G.saved++; G.stats.saves++; return 'saved'; }   // 🌕 20 s moon saver
    G.left--; if(G.left <= 0){ G.over = true; return 'over'; }
    G.ball++; if(RL.saves === 'ball') G.saves = 1; if(G.mode && G.mode.limit) G.mode.t0 = time; newPath(); newSkill(); return 'next'; };
  /* 🎛️ c3-pb3b: what the TABLE does for the rules (call every frame): 🥚 nest lock while < 2 eggs · release them for the Stampede · 🦎 raptor mover in Raptor Race · 🐢 turtle mover while it visits · 🖤 the tar grows in Eruption
     returns [{kind: 'unlock', n}] when locked balls are let go (the page tops the table up to 3 balls) */
  G.tarF = () => G.mode && G.mode.id === 'erupt' ? clamp((5000 - G.mode.val) / 4500, 0, 1) : 0;
  G.sync = W => { const sy = G.sy || (G.sy = {}), out = [];
    const lk = !G.stampede && !G.moon && G.locks < 2; if(sy.lk !== lk){ sy.lk = lk; W.lock('nest', lk); }
    if(G.stampede){ const n = W.locked('nest'); if(n){ W.release('nest'); out.push({kind: 'unlock', n}); } }
    const rp = !!(G.mode && G.mode.id === 'race'); if(sy.rp !== rp){ sy.rp = rp; W.mover('raptor', rp); }
    const tu = !!(G.visitor && G.visitor.k === 'turtle'); if(sy.tu !== tu){ sy.tu = tu; W.mover('turtle', tu); }
    const f = Math.round(G.tarF() * 50) / 50; if(sy.f !== f){ sy.f = f; W.zone('tar', tarRect(f)); }
    return out; };
  G.stars = () => G.score < RL.goal ? 0 : G.score >= RL.goal * 2.2 ? 3 : G.score >= RL.goal * 1.5 ? 2 : 1;
  G.cleared = () => G.score >= RL.goal;
  return G;
}
/* 🤖 the demo player (attract mode + tests + goal measuring): flips when the ball sits on a bat, launches with a random pull */
const onBat = (f, b) => { const dx = f.side * Math.cos(FLIP.rest), dz = Math.sin(FLIP.rest), rx = b.p[0] - f.piv[0], rz = b.p[2] - f.piv[1], u = rx * dx + rz * dz, v = rx * f.side * dz - rz * Math.cos(FLIP.rest);
  return Math.abs(b.p[1] - f.y - R) < 1.5 && u > 0.3 && u < f.len && v > -1 && v < 4.2 ? u / f.sc : -1; };
function autoplay(W, rnd){ rnd = rnd || Math.random; const st = {L: 0, R: 0};
  return () => { const b = W.balls.find(x => !x.out && !(x.held && x.hold === Infinity)); if(!b) return {L: false, R: false, launch: 0};
    let L = false, Rr = false, launch = 0; if(!b.held && b.p[0] > W.tb.V.LANE && b.p[2] > 44 && Math.abs(b.v[2]) < 5) launch = 0.6 + 0.4 * rnd();
    for(const f of W.flips){ if(onBat(f, b) > 2.2 + rnd() * 3) f.key === 'L' ? L = true : Rr = true; }
    st.L = L ? 9 : st.L - 1; st.R = Rr ? 9 : st.R - 1; return {L: st.L > 0, R: st.R > 0, launch}; }; }

window.Pinball3DEngine = {version: 'c3-pb3b', tarRect, RULES, PTS, DONE, SAVE_SECS, rules, SHOTS, CHAPTERS, TWISTS, VISITORS, HATCH, COMBO_NAMES, MOON, MOON_COL, TIMER, shotOf, autoplay, onBat, R, G, TILT, DT, ROLL, LEVELS, FLIP, VALLEY, tri, quad, wall, post, poly, ramp, valley, world, triClosest};
})();
