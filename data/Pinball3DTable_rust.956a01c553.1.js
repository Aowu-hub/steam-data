
(function(){
'use strict';
const E = window.Pinball3DEngine, K = E.kit, {R, FLIP, LEVELS, clamp, poly, post, quad, ramp, wall, rng, pickN} = K;

/* ---------- 🤖 Rust City — the main table (c3-pb6b). Field x −26…26, z −52.5…52.5 (same cabinet as Lost Valley) ---------- */
const RUST = {
  W: 52, L: 105, XC: -2.7, FZ: 41, LANE: 20.0, ARC: {c: [0, -26.5], r: 26},
  turbines: [[-1, -11.5, 'turb1'], [7, -16.5, 'turb2'], [4.5, -4, 'turb3']], plant: [[7, -30], [12, -27.5]],
  crane: [15.4, -36.2, 2.2], scoop: [16.8, -29.4], sunLanes: [-5, 0, 5, 10], sun: [[-2.5, -43], [2.5, -43], [7.5, -43]], dome: [[-3.6, -26], [0.4, -26]],
  barr: [[-19.2, -14], [-19.2, -10.8], [-19.2, -7.6], [-19.2, -4.4], [-19.2, -1.2]], vault: [[-21.7, -6.2], [-21.7, -0.6]], orbitGuide: [[-22.2, -31], [-22.2, -7]],
  // 🌱 the seed ramp: Lost Valley's vine line (its flipper shot is tuned), drawn as 2 chrome wires · 🚏 the tram-stop roof at the top (catches the ball) · the return wire drops it on the left inlane
  wire: [[-10.6, 0, 0], [-10.6, -6, 1.2], [-10.6, -14, 3.9], [-10.6, -22, 7.0], [-10.6, -27, 9.3], [-10.6, -30.5, 11.0], [-10.6, -33, 12.2], [-10.6, -35, 12.85], [-10.6, -36.6, 13.02]],
  DECK: {x0: -14.6, x1: -6.6, z0: -43.4, z1: -36.6, y: 13}, stop: [-10.6, -40.2], wireOut: [-23.8, 17.5], wireBack: [[-10.6, 14.2, -40.2], [-16, 15.4, -44], [-24.6, 13, -40], [-25.2, 9, -20], [-24.6, 5, 0], [-23.8, 1.6, 17.5]],
  // 🔋 the centre: Bolt's charging pad (fat round target) + 2 solar posts
  bolt: [-2.7, 13.5, 1.5], solar: [[-15.5, 9, 'solarL'], [11.5, 9, 'solarR']],
  // 🟤 the rust puddle (grows a step each drain, slows the ball; 🌿 Green Hour washes it away) — in front of the seed-ramp mouth
  puddle: [-8.4, 2.6],
  // 🏃 movers: the 🚋 tram runs the orbit lane (Catch the Tram) · 🐈 the stray cat crosses the street (visitor)
  movers: [{id: 'tram', path: [[-24.1, -28], [-24.1, -8]], speed: 13, r: 1.0, y: [0, 4]}, {id: 'cat', path: [[-17, 6], [9.5, 6]], speed: 8, r: 1.1, y: [0, 2.6]}],
  // 🔢 3-hit gimmicks
  COUNTS: {plant: 3, dome: 3, crane: 3, tramwall: 3, slingL: 3, slingR: 3, boltpad: 3, solarL: 3, solarR: 3, cranelane: 3},
  // 🏗️ the crane hook's swing (table cm, at y CRANE_Y): over turbine 2 → turbine 3 → turbine 1 → barricade 3 and back
  hook: [[7, -16.5], [4.5, -4], [-1, -11.5], [-19.2, -7.6]], CRANE_Y: 9.5,
  /* 🛣️ c3-pb6c1 the Roundabout = floor 2 of the tower of streets, at the tram-stop roof's height (13): an oval street over the back of the table. The 🚏 stop roof is its tram stop:
     the stop sends your spark over the 🌉 bridge onto it (2 locks first, Rush Hour + Green Hour still drop it down the return wire). 🌀 Way up from the street = the neon tube (the 🍂 compost bin
     lifts you, lit by ⚡ the power plant ×3 or a chapter done). Way down = between its own flippers: a 🪂 fall one floor to the street (a show, never a lost ball).
     Inside: 🏝️ the island (a big bumper with a turbine) · 🚧 3 traffic cones (drop targets) · 🚋 the little Roundabout tram on the right rim. */
  RB: {cx: 5, cz: -20, rx: 12, rz: 20, y: 13, fz: -4.2, gap: 3.4, sc: 0.7, out: [5, 3.6], bridge: {x1: 3, z0: -42.6, z1: -37.0, z2: -33.0},
    island: [5.8, -23.5, 3.0], cones: [[-2.6, -27.6], [-2.8, -24.2], [-2.6, -20.8]], tubeTo: [12.4, -27.5], tubeV: [-34, 0, 18]}
};
/* 🛣️ the Roundabout oval: rim point at angle a (0 = +x, a > 0 → +z, toward the player) */
const rbAt = a => [RUST.RB.cx + Math.cos(a) * RUST.RB.rx, RUST.RB.cz + Math.sin(a) * RUST.RB.rz];
const rbHalf = z => { const B = RUST.RB, d = (z - B.cz) / B.rz; return Math.abs(d) >= 1 ? 0 : B.rx * Math.sqrt(1 - d * d); };
function rust(lvl){
  const L = LEVELS[clamp(lvl | 0, 0, 5)], V = RUST, XC = V.XC, FZ = V.FZ, P = [], add = a => { Array.isArray(a) ? P.push(...a) : P.push(a); };
  const Lc = FLIP.len - FLIP.r0 - FLIP.r1, px = L.gap / 2 + FLIP.r1 + Lc * Math.cos(FLIP.rest);
  // ---------- the bones (Lost Valley's, word for word: the flipper shots are tuned) ----------
  add(quad([-26, 0, -52.5], [26, 0, -52.5], [26, 0, 56], [-26, 0, 56], {id: 'field', e: 0.2}));
  add(wall([-26.5, -26.5], [-26.5, 56], {r: 0.5, y: [0, 6]})); add(wall([26.5, -26.5], [26.5, 56], {r: 0.5, y: [0, 6]}));
  const arc = []; for(let i = 0; i <= 28; i++){ const a = Math.PI + i / 28 * Math.PI; arc.push([V.ARC.c[0] + Math.cos(a) * (V.ARC.r + 0.5), V.ARC.c[1] + Math.sin(a) * (V.ARC.r + 0.5)]); }
  add(poly(arc, {r: 0.5, y: [0, 6], id: 'arc', e: 0.25}));
  add(wall([V.LANE, -20], [V.LANE, 56], {r: 0.6, y: [0, 4], id: 'lanewall'}));
  add(wall([V.LANE + 0.6, 50.6], [26, 50.6], {r: 0.3, y: [0, 3], id: 'plunger', e: 0.1}));
  add(wall([V.LANE + 0.6, -20.5], [26, -23], {r: 0.4, y: [0, 3.2], id: 'lanegate', e: 0.3, ow: [-0.42, -0.91]}));
  // ☀️ the sun flap (Lost Valley's egg flap): a soft plunge drops into the solar lanes (skill shot), a hard one runs the whole tram loop
  add(wall([8.5, -50.9], [5.0, -46.5], {r: 0.4, y: [0, 3.2], id: 'sunflap', e: 0.02, fr: 0, ow: [0.796, 0.605], vPass: 250}));
  // 🚋 the tram loop: the orbit's inner guide (a tram platform) + the orbit trigger + the parking-meter spinner in the crane lane
  add(wall(V.orbitGuide[0], V.orbitGuide[1], {r: 0.6, y: [0, 3.2], id: 'tramwall'}));
  add(wall([-26, -14], [-22.8, -14], {k: 'trig', id: 'orbitL'})); add(wall([14.1, -21], [V.LANE - 0.6, -21], {k: 'trig', id: 'spinner', spin: 1}));
  add(wall([-26.2, 7], [-22.6, 15.5], {r: 0.5, y: [0, 3], id: 'lip', e: 0.3, ow: [0.92, -0.39]}));
  [-1, 1].forEach(s => {
    const X = x => XC + s * x, gEnd = [X(px + 1.0), FZ - 1.6], gTop = [s < 0 ? -26.2 : V.LANE + 0.2, 20];
    const bend = [gEnd[0] - s * Math.cos(FLIP.rest) * 4.2 * -1, gEnd[1] - Math.sin(FLIP.rest) * 4.2];
    add(wall(gTop, bend, {r: 0.4, y: [0, 2.8], id: s < 0 ? 'inlaneL' : 'inlaneR'})); add(wall(bend, gEnd, {r: 0.4, y: [0, 2.8]}));
    const A = [X(13), 18], B = [X(13), 27], C = [X(9.5), 32];
    add(wall(A, C, {k: 'wall', sling: 1, kick: 58, r: 0.45, e: 0.45, y: [0, 2.6], id: s < 0 ? 'slingL' : 'slingR'}));
    add(wall(A, B, {r: 0.45, y: [0, 2.6]})); add(wall(B, C, {r: 0.45, y: [0, 2.6]}));
    add(wall([X(16.6), 30], [X(10.6), 30], {k: 'trig', id: s < 0 ? 'inL' : 'inR'}));
  });
  const flips = [{side: 1, key: 'L', piv: [XC - px, FZ], y: 0, sc: 1, id: 'flipL'}, {side: -1, key: 'R', piv: [XC + px, FZ], y: 0, sc: 1, id: 'flipR'}];
  add(post([XC, FZ + 5.2], 1.1, {id: 'magicpost', magic: 1, y: [0, 3.4], e: 0.4}));   // 🔩 the bolt post between the flippers (🌱)
  // ---------- 🔋 G: Bolt's charging pad + 2 solar posts ----------
  add(post([V.bolt[0], V.bolt[1]], V.bolt[2], {id: 'boltpad', kind: 'target', y: [0, 3.6], e: 0.45}));
  V.solar.forEach(([x, z, id]) => add(post([x, z], 1.1, {id, kind: 'target', y: [0, 3], e: 0.45})));
  // ---------- 🌀 C: 3 turbine pop bumpers + ⚡ the power plant (a long hard block you can hit) ----------
  V.turbines.forEach(([x, z, id]) => add(post([x, z], 2.9, {kind: 'bump', kick: 72, e: 0.45, id, y: [0, 4]})));
  add(wall(V.plant[0], V.plant[1], {r: 2.6, y: [0, 5], id: 'plant', e: 0.45, hitEv: 1}));
  // ---------- 🏗️ E: the crane tower (a fat post) + 🍂 the compost bin (scoop) in front of it, fed through the meter lane ----------
  add(post([V.crane[0], V.crane[1]], V.crane[2], {id: 'crane', y: [0, 12], e: 0.4}));
  add(wall([13.6, -12.5], [13.6, -27.6], {r: 0.5, y: [0, 3.2], id: 'cranelane'}));
  add({k: 'sink', c: [V.scoop[0], 0, V.scoop[1]], r: 1.7, id: 'compost', hold: 0.9, out: [-150, 0, 165], vmax: 260, to: [V.RB.tubeTo[0], V.RB.y + R + 0.1, V.RB.tubeTo[1]], toV: V.RB.tubeV, liftHold: 1.6});   // 🌀 c3-pb6c1: W.lift('compost', true) = the neon tube spins it up to the Roundabout
  // ---------- ☀️ H: the solar lanes (3 rollovers between 4 lamp posts) ----------
  V.sunLanes.forEach(x => add(wall([x, -46.5], [x, -40], {r: 0.6, y: [0, 3]})));
  V.sun.forEach(([x, z], i) => add(wall([x - 1.9, z], [x + 1.9, z], {k: 'trig', id: 'sun' + (i + 1)})));
  // ---------- 🪟 D: the greenhouse dome (window target, faces the flippers; its back is a ^ roof) ----------
  add(wall(V.dome[0], V.dome[1], {r: 0.7, y: [0, 4], id: 'dome', kind: 'target', e: 0.45, hitEv: 1}));
  const dTop = [(V.dome[0][0] + V.dome[1][0]) / 2, V.dome[0][1] - 2.6];
  add(wall(V.dome[0], dTop, {r: 0.7, y: [0, 4]})); add(wall(dTop, V.dome[1], {r: 0.7, y: [0, 4]}));
  // ---------- 🚧 F: 5 barricades (drop targets facing the right flipper) + 🔐 the vault door behind them ----------
  V.barr.forEach(([x, z], i) => add(wall([x, z - 1.3], [x, z + 1.3], {r: 0.5, y: [0, 3], id: 'barr' + (i + 1), kind: 'target', drop: 1, group: 'barr', e: 0.3})));
  add(wall(V.vault[0], V.vault[1], {r: 0.5, y: [0, 3.4], id: 'vault', kind: 'target', e: 0.4, hitEv: 1}));
  // ---------- 🌱 B: the seed ramp (2 chrome wires) → 🚏 the tram-stop roof (13 cm up) → the return wire ----------
  add(ramp(V.wire, 4.6, {id: 'wire', rail: 3.4, under: true}));
  add(wall([-12.6, -2.2], [-8.6, -2.2], {k: 'trig', id: 'seedIn', y: [0, 3]})); add(wall([-12.9, -36.9], [-8.3, -36.9], {k: 'trig', id: 'stopIn', y: [12, 17]}));
  const DK = V.DECK, dy = DK.y, DH = [dy - 0.5, dy + 7], r0 = P.length;
  add(quad([DK.x0, dy, DK.z0], [DK.x1, dy, DK.z0], [DK.x1, dy, DK.z1], [DK.x0, dy, DK.z1], {id: 'roof', e: 0.2}));
  const BR = V.RB.bridge;   // 🌉 c3-pb6c1: the roof's right wall opens onto the bridge to the Roundabout
  add(wall([DK.x0, DK.z0], [DK.x1, DK.z0], {y: DH, id: 'roofwall'})); add(wall([DK.x0, DK.z0], [DK.x0, DK.z1], {y: DH})); add(wall([DK.x1, DK.z0], [DK.x1, BR.z0], {y: DH})); add(wall([DK.x1, BR.z1], [DK.x1, DK.z1], {y: DH}));
  add(wall([DK.x0, DK.z1], [-13.1, DK.z1], {y: [dy - 0.5, dy + 3.2], r: 0.35})); add(wall([-8.1, DK.z1], [DK.x1, DK.z1], {y: [dy - 0.5, dy + 3.2], r: 0.35}));   // the roof's front lip beside the ramp mouth
  // the stop: catches the ball (vmax high: a hard shot bounces off the back wall and drops in) · lift = the return wire (W.lift on: always) · W.lock('stop') = 🚋 Rush Hour lock
  add({k: 'sink', c: [V.stop[0], dy, V.stop[1]], r: 2.1, id: 'stop', hold: 0.6, out: [125, 0, -10], vmax: 420, to: [V.wireOut[0], R + 0.1, V.wireOut[1]], toV: [6, 0, 55], liftHold: 1.5, liftOn: true});   // c3-pb6c1: lift off (W.lift) = out → over the bridge
  P.slice(r0).forEach(p => { p.roof = 1; });
  // ---------- 🛣️ c3-pb6c1 the Roundabout (floor 2, y 13) — every piece p.rb = 1 (the view draws it as its own glass-fading floor) ----------
  { const B = V.RB, y = B.y, r1 = P.length, N = 48, ring = []; for(let i = 0; i <= N; i++) ring.push(rbAt(-Math.PI / 2 + i / N * Math.PI * 2));
    // the floor = ONE fan from the oval's middle over the oval + the 🌉 bridge (no overlapping floors: a ball resting near another floor's edge gets nudged by it and can stick)
    const zF = x => BR.z1 + (BR.z2 - BR.z1) * (x - DK.x1) / (BR.x1 - DK.x1), inBr = q => q[0] < BR.x1 + 0.3 && q[1] > BR.z0 - 0.3 && q[1] < zF(q[0]) + 0.3;
    const gap = []; for(let i = 0; i < N; i++) gap.push(inBr([(ring[i][0] + ring[i + 1][0]) / 2, (ring[i][1] + ring[i + 1][1]) / 2]));
    const i0 = gap.indexOf(true), i1 = gap.lastIndexOf(true), gA = ring[i0], gB = ring[i1 + 1];   // the gap is one run at the back-left (ring: back tip → right → front → left → back)
    const outline = ring.slice(0, i0 + 1).concat([[DK.x1, BR.z1], [DK.x1, BR.z0]], ring.slice(i1 + 1));
    add(K.plate(outline.slice(0, -1), y, [B.cx, B.cz], {id: 'rbfloor', e: 0.2}));
    for(let i = 0; i < N; i++){ if(gap[i]) continue; const a = ring[i], b = ring[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      add(wall(a, b, {y: [y - 0.5, y + (m[1] < B.fz - 3 ? 7 : 3.2)], r: 0.45, e: 0.35, id: m[1] < B.fz - 3 ? 'rbglass' : 'rbrim'})); }   // a glass wall all round (a hard bump never flies off the floor), a low kerb only behind the flippers
    add(wall([DK.x1, BR.z1], gA, {y: [y - 0.5, y + 3.2], r: 0.4, id: 'bridgewall'})); add(wall([DK.x1, BR.z0], gB, {y: [y - 0.5, y + 3.2], r: 0.4, id: 'bridgewall'}));   // the bridge's 2 kerbs
    { const mx = (gA[0] + gB[0]) / 2, mz = (gA[1] + gB[1]) / 2, nl = Math.hypot(B.cx - mx, B.cz - mz), ow = [(B.cx - mx) / nl, (B.cz - mz) / nl], back = (a, k) => [a[0] - ow[0] * k, a[1] - ow[1] * k];
      add(wall(back(gA, 1.2), back(gB, 1.2), {k: 'trig', id: 'rbIn', y: [y - 1, y + 4]}));
      add(wall(gA, gB, {y: [y - 0.5, y + 3.2], r: 0.3, e: 0.3, ow, owv: 1, id: 'rbgate'})); }   // a one-way gate right across the gap, end to end: in from the bridge, a Roundabout ball never rolls back to the stop
    // its own flippers (70 %) + 2 guides from the rim to the bats + the 🪂 drop hole between them (a fall one floor = back to the street, in front of turbine 3)
    const sc = B.sc, Lc2 = (FLIP.len - FLIP.r0 - FLIP.r1) * sc, fpx = B.gap / 2 + FLIP.r1 * sc + Lc2 * Math.cos(FLIP.rest), fX = B.cx, fZ = B.fz;
    flips.push({side: 1, key: 'L', piv: [fX - fpx, fZ], y, sc, id: 'rbL'}, {side: -1, key: 'R', piv: [fX + fpx, fZ], y, sc, id: 'rbR'});
    const gz = fZ - 4.4; add(wall([fX - rbHalf(gz) - 0.6, gz - 0.6], [fX - fpx - 0.2, fZ - 0.6], {y: [y - 0.5, y + 3.2], r: 0.35, id: 'rbguideL'})); add(wall([fX + rbHalf(gz) + 0.6, gz - 0.6], [fX + fpx + 0.2, fZ - 0.6], {y: [y - 0.5, y + 3.2], r: 0.35, id: 'rbguideR'}));   // each guide starts THROUGH the rim: no pocket a ball can sit in
    add({k: 'sink', c: [fX, y, B.cz + B.rz - 1.5], r: 1.9, id: 'rbOut', hold: 0.5, out: [0, 0, 40], vmax: 9999, to: [B.out[0], R + 0.1, B.out[1]], toV: [0, 0, 30], liftHold: 0.9, liftOn: true});
    // 🏝️ the island (a big bumper: a wind turbine stands on it) · 🚧 3 traffic cones (drop targets, all 3 = road clear) · 🚋 the Roundabout tram (rides the right rim, always on)
    add(post([B.island[0], B.island[1]], B.island[2], {kind: 'bump', kick: 60, e: 0.45, id: 'island', y: [y, y + 4]}));
    B.cones.forEach(([x, z], k) => add(wall([x, z - 1.1], [x, z + 1.1], {r: 0.5, y: [y, y + 3], id: 'cone' + (k + 1), kind: 'target', drop: 1, group: 'cones', e: 0.3})));
    const tp = []; for(let k = 0; k <= 6; k++){ const a = -0.8 + k / 6 * 1.25; tp.push([B.cx + Math.cos(a) * (B.rx - 1.85), B.cz + Math.sin(a) * (B.rz - 1.85)]); } B.tram = tp;   // hugs the rim: no ball fits behind it
    add(post(tp[0], 1.0, {id: 'tram2', kind: 'target', y: [y, y + 4], e: 0.45, hitEv: 1, path: tp, speed: 7}));
    P.slice(r1).forEach(p => { p.rb = 1; }); }
  // ---------- 🟤 the rust puddle (starts dry: an empty box) ----------
  add({k: 'zone', x0: V.puddle[0], x1: V.puddle[0], z0: V.puddle[1], z1: V.puddle[1], y: [0, 3], flow: [0, 0], drag: 0, id: 'puddle'});
  V.movers.forEach(m => add(post(m.path[0], m.r, {id: m.id, kind: 'target', y: m.y, e: 0.45, hitEv: 1, path: m.path, speed: m.speed, off: true})));
  P.forEach(p => { if(p.id && V.COUNTS[p.id]) p.cnt = V.COUNTS[p.id]; });
  return {name: 'rust', lvl: L, prims: P, flips, V, gap: L.gap, px, lane: {x: (V.LANE + 26.5) / 2 + 0.05, z: 49.0}};
}

/* 🏗️ where the crane hook is, t s after it grabbed the ball (ping-pong along RUST.hook at the level's speed) → [x, z] */
const CRANE_V = [10, 11, 13, 15, 17, 19], CRANE_T = [6, 6, 5, 4.5, 4, 3.5];   // hook speed cm/s · it lets go by itself after CRANE_T s
const hookLen = (() => { let L = 0; const H = RUST.hook; for(let i = 0; i < H.length - 1; i++) L += Math.hypot(H[i + 1][0] - H[i][0], H[i + 1][1] - H[i][1]); return L; })();
function craneAt(lvl, t){ const H = RUST.hook, v = CRANE_V[clamp(lvl | 0, 0, 5)], u = ((Math.max(0, t) * v) % (2 * hookLen)); let d = u < hookLen ? u : 2 * hookLen - u;
  for(let i = 0; i < H.length - 1; i++){ const l = Math.hypot(H[i + 1][0] - H[i][0], H[i + 1][1] - H[i][1]); if(d <= l || i === H.length - 2){ const k = l ? Math.min(1, d / l) : 0; return [H[i][0] + (H[i + 1][0] - H[i][0]) * k, H[i][1] + (H[i + 1][1] - H[i][1]) * k]; } d -= l; }
  return H[0].slice(); }

/* ================= 🎯 the rules of one Rust City game — same coins, lives + saver as Lost Valley (pure + seeded, node-tested) ================= */
const RULES = [
  {lives: 3, saves: 'ball', goal: 15000, mult: 1},
  {lives: 3, saves: 'game', goal: 25000, mult: 1},
  {lives: 3, saves: 0, goal: 35000, mult: 1},
  {lives: 2, saves: 0, goal: 30000, mult: 1},
  {lives: 1, saves: 0, goal: 15000, mult: 1},
  {lives: 1, saves: 0, goal: 45000, mult: 3, hardcore: true}];
const PTS = {bump: 100, sling: 10, target: 250, spin: 25, kick: 50},
  HIT = {dome: 500, plant: 150, vault: 1500, tram2: 500}, TRIG = {seedIn: 300, stopIn: 750, orbitL: 400, sun1: 150, sun2: 150, sun3: 150, inL: 50, inR: 50, rbIn: 500}, SINK = {compost: 1000, stop: 1500}, BARR_SET = 1500, CRANE_HIT = 1000,
  TUBE_UP = 1000, CONE_SET = 1000;   // 🛣️ c3-pb6c1
const DONE = {plant: [750, '⚡ 3 knocks on the power plant: it hums! +750'], dome: [750, '🪟 The greenhouse rang 3 times! +750'], crane: [500, '🏗️ The crane creaks awake +500'],
  tramwall: [500, '🚋 Ding ding! The tram platform ×3 +500'], slingL: [300, '🚧 Traffic cone ×3! +300'], slingR: [300, '🚧 Traffic cone ×3! +300'], boltpad: [1000, '🔋 Bolt’s pad is charged +1,000'],
  solarL: [500, '☀️ Solar post ×3! +500'], solarR: [500, '☀️ Solar post ×3! +500'], cranelane: [400, '🅿️ Meter lane ×3! +400']};
const SAVE_SECS = 8;
const SHOTS = {A: {e: '🚋', name: 'Tram loop', col: '#FFB020'}, B: {e: '🌱', name: 'Seed ramp', col: '#3ED17A'}, C: {e: '🌀', name: 'Turbines', col: '#5CC8FF'}, D: {e: '🪟', name: 'Greenhouse dome', col: '#B48CFF'},
  E: {e: '🏗️', name: 'Crane + compost', col: '#FF7A2E'}, F: {e: '🚧', name: 'Barricades', col: '#FFE04A'}, G: {e: '🔋', name: 'Bolt’s pad', col: '#7FE3FF'}, H: {e: '☀️', name: 'Solar lanes', col: '#FFD35C'}};
const shotOf = e => { const t = e.t, id = String(e.id);
  if(t === 'trig' && id === 'orbitL') return 'A'; if(t === 'trig' && id === 'seedIn') return 'B';
  if(t === 'bump' && id.indexOf('turb') === 0 || t === 'hit' && id === 'plant') return 'C'; if(t === 'hit' && id === 'dome') return 'D';
  if(t === 'sink' && id === 'compost') return 'E'; if(t === 'target' && id.indexOf('barr') === 0 || t === 'hit' && id === 'vault') return 'F';
  if((t === 'count' || t === 'done') && /^(solarL|solarR|boltpad)$/.test(id)) return 'G'; if(t === 'trig' && /^sun\d$/.test(id)) return 'H'; return null; };
const MAJOR = 'ABDE';
/* 📖 the 8 chapters (pitch §3): lo = 🌱 🐣 (no clock) · hi = 🚦 and up */
const CHAPTERS = {
  turbines: {e: '🌀', name: 'Spin the Turbines', play: 'Hit the turbines until all 3 are full', how: 'charge', lo: 3, hi: 3, full: [2, 2, 3, 3, 3, 4], shots: 'C', fact: 'Wind turns a turbine; the turbine turns a generator that makes electricity.'},
  barricades: {e: '🚧', name: 'Break the Barricades', play: 'Knock down all 5, then the vault behind', how: 'clear', lo: 6, hi: 6, shots: 'F', fact: 'Rust = iron + water + air. Paint keeps the air and water off.'},
  sleep: {e: '😴', name: 'Wake the Sleepwalkers', play: 'Each seed-ramp shot wakes a robot', how: 'climb', lo: 3, hi: 3, shots: 'B', fact: 'Seeds hold a baby plant and its first food.'},
  tram: {e: '🚋', name: 'Catch the Tram', play: 'Beat the tram round the loop', how: 'race', lo: 2, hi: 3, shots: 'A', fact: 'A tram runs on electricity from a wire above it.'},
  crane: {e: '🏗️', name: 'Crane Drop', play: 'The crane swings: tap to drop on the lit spot', how: 'aim', lo: 2, hi: 3, shots: 'E', fact: 'A crane uses pulleys: more rope loops = easier to lift.'},
  sunrise: {e: '☀️', name: 'Sunrise Panels', play: 'Light the 3 solar lanes (flippers move them)', how: 'control', lo: 3, hi: 3, shots: 'H', fact: 'Solar panels turn sunlight into electricity.'},
  blackout: {e: '🌑', name: 'Blackout', play: 'Only one shot glows: hit it before the value falls', how: 'hurry', lo: 1, hi: 1, shots: '', fact: 'Our eyes need light bouncing off things to see them.'},
  compost: {e: '🍂', name: 'Compost Feast', play: 'Sink the compost bin: a green patch grows', how: 'grow', lo: 2, hi: 3, shots: 'E', fact: 'Worms and tiny living things turn old food into rich soil.'}};
const CH_IDS = Object.keys(CHAPTERS);
const TIMER = [0, 0, 60, 45, 35, 30], LAP = [99, 99, 17, 15, 13, 12], FALL = [60, 80, 150, 200, 260, 300];
const TWISTS = {
  windy:  {e: '💨', name: 'Windy night', say: 'Windy night: every turbine bump counts ×2'},
  rain:   {e: '🌧️', name: 'Rainy night', say: 'Rainy night: the rust puddle starts wet, solar posts ×3'},
  neon:   {e: '🌃', name: 'Neon night', say: 'Neon night: the arrows glow only when the ball is near'},
  market: {e: '🏮', name: 'Night market', say: 'Night market: every barricade ×3'},
  star:   {e: '🌠', name: 'Star night', say: 'Star night: every 5th big shot is a shooting star ×3'},
  shift:  {e: '🦺', name: 'Night shift', say: 'Night shift: the crane is warmed up, crane drops ×2'}};
const TW_IDS = Object.keys(TWISTS);
const VISITORS = {
  pigeons: {e: '🐦', say: 'A flock of pigeons lands on {s} ×2!', mult: 2},
  cat:     {e: '🐈', say: 'A stray cat crosses the street: Bolt’s pad ×3, pat it +1,000!', mult: 3, shot: 'G'},
  rain:    {e: '🌧️', say: 'A rain cloud drifts over the turbines ×4!', mult: 4, shot: 'C'},
  drone:   {e: '📦', say: 'A delivery drone drops a parcel on {s}: hit it for +1,500!', bonus: 1500}};
const VIS_IDS = Object.keys(VISITORS);
/* 📚 the 12 helper bots (album, pitch §5 ⭐): each one a simple machine — [emoji, name, STEAM card fact, 3D pool model (null = Bolt's code stand-in)] */
const HATCH = [['🪵', 'Levvy the Lever Bot', 'A lever is a bar on a pivot: push one end down and the other end lifts a heavy load.', null],
  ['🪝', 'Pully the Pulley Bot', 'A pulley is a wheel with a rope: pull down and the load goes up.', null],
  ['🛞', 'Rolly the Wheel Bot', 'A wheel on an axle makes things easy to roll instead of drag.', null],
  ['⚙️', 'Cogsworth the Gear Bot', 'Gears are toothed wheels: a small gear turning a big one makes it slower but stronger.', null],
  ['🔩', 'Twisty the Screw Bot', 'A screw is a ramp wrapped round a pole: every turn pulls it in a little.', null],
  ['🔺', 'Splitz the Wedge Bot', 'A wedge is two ramps back to back: it pushes things apart, like an axe.', null],
  ['🌀', 'Boing the Spring Bot', 'A spring stores energy when you squash it and gives it back when you let go.', null],
  ['🧲', 'Clinky the Magnet Bot', 'A magnet pulls on iron and steel without touching them.', null],
  ['☀️', 'Sunny the Solar Bot', 'A solar cell turns sunlight straight into electricity.', null],
  ['💨', 'Whirly the Wind Bot', 'A wind turbine catches moving air and turns it into electricity.', null],
  ['🔋', 'Sparky the Battery Bot', 'A battery stores electricity as chemical energy until you need it.', null],
  ['🪱', 'Wiggles the Worm Bot', 'Worms eat old leaves and food scraps and leave rich soil behind.', null]].map((h, i) => { h[3] = 'prop:rc-bot1:' + (i + 1); return h; });   // 🤖 c3-pb6c1: album pictures = the real 3DKit bot (rc-bot1 n = HATCH order)
const COMBO_NAMES = {AB: '🚋→🌱 Tram Hop', BE: '🌱→🏗️ Seed Lift', AAA: '🚋🚋🚋 Rush Lap', EA: '🏗️→🚋 Crane Swing', DB: '🪟→🌱 Glass Garden'};
const MOON = 'ABCDEF', MOON_COL = ['#FF4F4F', '#FF9A2E', '#FFE04A', '#4FD36A', '#4FA8FF', '#A070FF'];
/* 🟤 the rust puddle's box at a size step n (0 = dry) */
const PUDDLE_MAX = 4;
const puddleRect = n => { const [cx, cz] = RUST.puddle; n = clamp(n | 0, 0, PUDDLE_MAX); const hx = n ? 1.6 + 1.2 * n : 0, hz = n ? 1.2 + 0.7 * n : 0; return {x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, drag: n ? 2 + 0.8 * n : 0}; };
const CRANE_SPOTS = ['turb2', 'turb3', 'turb1', 'barr3'];   // the 4 things the hook passes over (Crane Drop lights one)

/* rules(lvl, {seed, twist, last}) — the same shape as Lost Valley's (G.tick / feed / lit / need / pick / laneChange / launched / ballsNow / drain / sync / stars / cleared) */
function rules(lvl, o){ o = o || {};
  const i = clamp(lvl | 0, 0, 5), RL = RULES[i], L = LEVELS[i], lo = i < 2, R2 = rng(o.seed == null ? 1 + Math.floor(Math.random() * 2e9) : o.seed);
  const deal = last => { let d; for(let k = 0; k < 20; k++){ d = pickN(CH_IDS, 4, R2); if(!last || d.slice().sort().join() !== last.slice().sort().join()) break; } return d; };
  const G2 = {map: 'rust', lvl: i, L, RL, score: 0, ball: 1, left: RL.lives, saves: RL.saves === 'ball' || RL.saves === 'game' ? 1 : 0, saved: 0, over: false, launchAt: 0, live: false, time: 0,
    deck: deal(o.last), done: {}, mode: null, offer: null, offerAt: 0, cracks: 0, shatterLit: false, moon: null, night: 1, album: [],
    twist: TWISTS[o.twist] ? o.twist : TW_IDS[Math.floor(R2() * TW_IDS.length)], visitor: null, visitAt: 34 + R2() * 12,
    path: null, skill: 1, skillUntil: 0, combo: {n: 0, at: -9, seq: ''}, locks: 0, stampede: false, balls: 1, majors: 0, barrs: 0, eggs: {}, puddle: 0, crane: null, drop: null, power: {}, awake: 0, green: 0,
    tube: false, coneN: 0, stats: {tubes: 0, rbs: 0, rbFalls: 0, coneSets: 0, bumps: 0, ramps: 0, stops: 0, composts: 0, cranes: 0, craneHits: 0, barrSets: 0, vaults: 0, cracks: 0, chapters: 0, saves: 0, dones: 0, combos: 0, paths: 0, skills: 0, visitors: 0, stampedes: 0, moons: 0, puddles: 0}};
  const G = G2; if(G.twist === 'rain') G.puddle = 1;
  G.first = G.deck.slice();
  const say = (out, kind, s, x) => out.push(Object.assign({kind, say: s}, x || {}));
  const ch = () => G.mode && CHAPTERS[G.mode.id];
  const newPath = () => { G.path = {list: pickN('ABDEFH'.split(''), 3, R2), n: 0}; };
  const newSkill = () => { G.skill = 1 + Math.floor(R2() * 3); };
  newPath(); newSkill();
  G.left4 = () => G.deck.filter(c => !G.done[c]);
  /* 🍂 the compost bin starts a chapter when nothing else runs (else the 🏗️ crane grabs the ball) */
  G.startLit = () => !G.mode && !G.moon && !G.offer && !G.shatterLit && !G.stampede && G.left4().length > 0;
  const offer = (out, time) => { const left = G.left4(); if(!left.length) return; G.offer = pickN(left, Math.min(2, left.length), R2); G.offerAt = time;
    say(out, 'offer', '📖 Pick a chapter: tap left or right', {cards: G.offer.map(c => ({id: c, e: CHAPTERS[c].e, name: CHAPTERS[c].name, play: CHAPTERS[c].play}))}); };
  const start = (id, out, time) => { const C = CHAPTERS[id], need = lo ? C.lo : C.hi;
    G.mode = {id, need, got: 0, t0: time, limit: lo ? 0 : id === 'tram' ? LAP[i] * need : id === 'blackout' ? 4500 / FALL[i] : TIMER[i], val: 5000, lit: null, shot: null, seq: []};
    if(id === 'turbines') G.power = {};
    if(id === 'barricades') G.barrReset = true;
    if(id === 'sunrise') G.eggs = {};
    if(id === 'crane') G.mode.lit = CRANE_SPOTS[Math.floor(R2() * CRANE_SPOTS.length)];
    if(id === 'blackout') G.mode.shot = MAJOR[Math.floor(R2() * MAJOR.length)];
    if(id === 'sleep') G.awake = 0;
    say(out, 'start', C.e + ' ' + C.name + ': ' + C.play + (G.mode.limit ? ' (' + Math.round(G.mode.limit) + ' s)' : ''), {id}); };
  G.pick = (k, time) => { const out = []; if(!G.offer) return out; const id = G.offer[clamp(k | 0, 0, G.offer.length - 1)]; G.offer = null; start(id, out, time == null ? G.time : time); return out; };
  const clear = (out, time) => { const id = G.mode.id, C = CHAPTERS[id]; let p = 3000 + (id === 'blackout' ? Math.round(G.mode.val) : 0);
    G.done[id] = 1; G.mode = null; G.stats.chapters++; G.cracks = Math.min(3, G.cracks + 1); G.stats.cracks++; G.green = Object.keys(G.done).length;
    say(out, 'chapter', C.e + ' ' + C.name + ' done! ' + (G.cracks === 3 ? '🪟 The greenhouse glass is cracked all over: hit the 🪟 dome!' : '🪟 Crack ' + G.cracks + ' of 3'), {id, n: G.cracks, fact: C.fact});
    if(G.cracks === 3) G.shatterLit = true; if(!G.tube){ G.tube = true; say(out, 'tube', '🌀 The neon tube lights up: the 🍂 compost bin sends you up to the Roundabout!'); } return p; };
  const fail = out => { const C = ch(); say(out, 'fail', '⏳ ' + C.e + ' ' + C.name + ' ran out of time: it goes back in the deck', {id: G.mode.id}); G.mode = null; };
  G.tick = time => { const out = []; G.time = time;
    if(G.offer && time - G.offerAt > 4) out.push(...G.pick(0, time));
    const m = G.mode;
    if(m){ if(m.id === 'blackout') m.val = Math.max(500, 5000 - FALL[i] * (time - m.t0));
      if(m.limit && time - m.t0 > m.limit) fail(out); }
    if(G.moon && time - G.moon.t0 > 60){ say(out, 'moonEnd', '🌿 The Green Hour fades… ' + G.moon.hit.length + ' of 6 colours'); G.moon = null; }
    if(G.visitor && time > G.visitor.until){ G.visitor = null; out.push({kind: 'visitorEnd'}); }
    if(G.live && !G.moon && !G.visitor && time > G.visitAt){ const k = VIS_IDS[Math.floor(R2() * VIS_IDS.length)], V = VISITORS[k], s = V.shot || MAJOR[Math.floor(R2() * MAJOR.length)];
      G.visitor = {k, shot: s, mult: V.mult || 1, bonus: V.bonus || 0, until: time + 10}; G.visitAt = time + 32 + R2() * 16; G.stats.visitors++;
      say(out, 'visitor', V.e + ' ' + V.say.replace('{s}', SHOTS[s].e + ' ' + SHOTS[s].name), {id: k, shot: s}); }
    return out; };
  /* ☀️ flippers swap the lit solar lanes (and the skill-shot lane) */
  G.laneChange = dir => { G.skill = ((G.skill - 1 + (dir < 0 ? 2 : 1)) % 3) + 1; const e = [1, 2, 3].map(n => G.eggs['sun' + n] ? 1 : 0); const r = dir < 0 ? e.slice(1).concat(e[0]) : [e[2]].concat(e.slice(0, 2));
    G.eggs = {}; r.forEach((v, n) => { if(v) G.eggs['sun' + (n + 1)] = 1; }); };
  G.lit = () => { const l = {}; const m = G.mode;
    if(G.moon){ MOON.split('').forEach((s, n) => { if(!G.moon.hit.includes(s)) l[s] = MOON_COL[n]; }); return {shots: l, start: false, path: null, moon: true, green: G.green, puddle: G.puddle, tube: G.tube}; }
    if(m){ const C = CHAPTERS[m.id]; for(const s of C.shots) l[s] = SHOTS[s].col; if(m.id === 'blackout') l[m.shot] = '#FFFFFF'; }
    if(G.shatterLit || G.stampede && G.jack) l.D = '#FFFFFF'; if(G.stampede && !G.jack) l.B = '#FF66CC'; if(G.locks >= 2 && !G.stampede) l.B = '#FF66CC'; if(G.visitor) l[G.visitor.shot] = l[G.visitor.shot] || SHOTS[G.visitor.shot].col;
    return {shots: l, start: G.startLit(), path: G.path && G.path.n < 3 ? G.path.list[G.path.n] : null, moon: false, skill: G.skill, eggs: Object.assign({}, G.eggs),
      dark: !!(m && m.id === 'blackout'), power: Object.assign({}, G.power), full: CHAPTERS.turbines.full[i], awake: G.awake, craneLit: m && m.id === 'crane' ? m.lit : null, crane: !!G.crane, green: G.green, puddle: G.puddle, locks: G.locks, compost: m && m.id === 'compost' ? m.got : 0, tube: G.tube}; };
  G.need = () => { const m = G.mode; if(!m) return null; const C = CHAPTERS[m.id];
    return {id: m.id, e: C.e, name: C.name, play: C.play, got: m.id === 'sunrise' ? Object.keys(G.eggs).length : m.got, need: m.id === 'sunrise' ? 3 : m.need,
      left: m.limit ? Math.max(0, m.limit - (G.time - m.t0)) : 0, raptor: m.id === 'tram' ? (G.time - m.t0) / LAP[i] : 0, val: m.id === 'blackout' ? Math.round(m.val) : 0}; };
  G.feed = (ev, time) => { const out = []; time = time == null ? G.time : time; G.time = time;
    for(const e of ev){ let p = 0; const s = shotOf(e), m = G.mode;
      if(PTS[e.t]) p = PTS[e.t]; if(e.t === 'hit') p = HIT[e.id] || 0; if(e.t === 'trig') p = TRIG[e.id] || 0; if(e.t === 'sink') p = SINK[e.id] || 0; if(e.t === 'count') p = 20;
      if(e.t === 'bump'){ G.stats.bumps++; if(G.twist === 'windy' && String(e.id).indexOf('turb') === 0) p *= 2; }
      if(e.t === 'target' && String(e.id).indexOf('barr') === 0 && G.twist === 'market') p *= 3;
      if(e.t === 'done' && DONE[e.id]){ p = DONE[e.id][0]; G.stats.dones++; say(out, 'done', DONE[e.id][1], {id: e.id}); }
      if(e.t === 'trig' && e.id === 'seedIn'){ G.stats.ramps++; out.push({kind: 'ramp'}); }
      if(e.t === 'trig' && e.id === 'stopIn'){ G.stats.stops++; say(out, 'deck', G.stampede || G.moon ? '🚏 Up to the tram stop! The wire brings you back down' : G.locks < 2 ? '🚏 Up to the tram stop!' : '🚏 Up to the tram stop: over the 🌉 bridge to the 🛣️ Roundabout!'); }
      /* 🛣️ c3-pb6c1 the Roundabout: in over the bridge · 🌀 the neon tube (the compost bin lifts you, once per light) · 🪂 the fall back to the street · 🚧 3 cones · 🚋 its tram */
      if(e.t === 'done' && e.id === 'plant' && !G.tube){ G.tube = true; say(out, 'tube', '🌀 The power plant lights the neon tube: the 🍂 compost bin sends you up to the Roundabout!'); }
      if(e.t === 'lift' && e.id === 'compost'){ G.tube = false; G.stats.tubes++; p += TUBE_UP; say(out, 'tubeUp', '🌀 WHOOSH! The neon tube spins you up to the 🛣️ Roundabout! +1,000'); }
      if(e.t === 'trig' && e.id === 'rbIn'){ G.stats.rbs++; if(time - (G.rbSaid || -99) > 12){ G.rbSaid = time; say(out, 'rbIn', '🛣️ The Roundabout! Bolt’s street on the 2nd floor: knock the 🚧 cones, dodge the 🚋 tram'); } }
      if(e.t === 'lift' && e.id === 'rbOut'){ G.stats.rbFalls++; say(out, 'rbFall', '🪂 Wheee! You drop off the Roundabout back to the street'); }
      if(e.t === 'hit' && e.id === 'tram2') say(out, 'bonk', '🚋 Ding ding! The Roundabout tram +500', {id: 'tram2'});
      if(e.t === 'target' && /^cone\d$/.test(e.id)){ G.coneN++; if(G.coneN % 3 === 0){ G.stats.coneSets++; G.coneSet = time; G.coneReset = true; p += CONE_SET; if(!G.tube){ G.tube = true; say(out, 'coneSet', '🚧 Road clear! All 3 cones down +1,000 · the 🌀 neon tube lights up'); } else say(out, 'coneSet', '🚧 Road clear! All 3 cones down +1,000'); } }
      if(e.t === 'sink' && e.id === 'compost') G.stats.composts++;
      /* 🚧 all 5 barricades down = a set (+1,500, they pop back up) */
      if(e.t === 'target' && String(e.id).indexOf('barr') === 0){ G.barrs++; if(G.barrs % 5 === 0){ G.stats.barrSets++; G.barrSet = time; if(!(m && m.id === 'barricades')){ p += BARR_SET; say(out, 'barrSet', '🚧 All 5 barricades down! +1,500 · the 🔐 vault is open'); G.barrReset = true; } } }
      if(e.t === 'hit' && e.id === 'vault'){ G.stats.vaults++; }
      /* 🎯 skill shot: the glowing solar lane within 4 s of the launch */
      if(e.t === 'trig' && /^sun\d$/.test(e.id) && time - G.launchAt < 4 && G.skillUntil > time){ G.skillUntil = 0; if(e.id === 'sun' + G.skill){ p += 2000; G.stats.skills++; say(out, 'skill', '🎯 Skill shot! +2,000'); } }
      if(e.t === 'trig' && /^sun\d$/.test(e.id) && !m) G.eggs[e.id] = 1;
      /* 🏗️ the crane: a ball the compost bin holds (no chapter to start) → the hook lifts it and swings; a drop that lands on something = a crane hit */
      if(e.t === 'sink' && e.id === 'compost' && !G.startLit() && !G.offer && !G.crane){ G.crane = {t0: time}; G.stats.cranes++;
        say(out, 'crane', m && m.id === 'crane' ? '🏗️ The crane has you! Tap a flipper over the lit ' + spotName(m.lit) : '🏗️ The crane grabs your spark! Tap a flipper to drop it', {lit: m && m.id === 'crane' ? m.lit : null}); }
      if(G.drop && time - G.drop.t < 2.2 && (e.t === 'bump' && String(e.id).indexOf('turb') === 0 || e.t === 'target' && String(e.id).indexOf('barr') === 0)){ const d = G.drop; G.drop = null;
        let q = CRANE_HIT * (G.twist === 'shift' ? 2 : 1); G.stats.craneHits++;
        if(m && m.id === 'crane'){ if(lo || e.id === m.lit){ m.got++; q += 1000; say(out, 'step', '🏗️ Bullseye on the ' + spotName(e.id) + '! (' + m.got + '/' + m.need + ')', {id: 'crane', got: m.got, need: m.need}); m.lit = CRANE_SPOTS[(CRANE_SPOTS.indexOf(m.lit) + 1 + Math.floor(R2() * 3)) % 4]; }
          else say(out, 'hint', '🏗️ Close! The lit one is the ' + spotName(m.lit)); }
        else say(out, 'craneHit', '🏗️ Crane drop on the ' + spotName(e.id) + '! +' + q.toLocaleString('en'));
        p += q; void d; }
      if(s === 'E' && G.startLit() && e.t === 'sink') offer(out, time);
      /* 🪟 the dome shatters → 🌿 Green Hour */
      if(s === 'D' && G.shatterLit){ G.shatterLit = false; p += 5000; G.moon = {t0: time, hit: []}; G.stats.moons++; G.puddle = 0;
        say(out, 'shatter', '🌿 The greenhouse dome SHATTERED! Green Hour: seeds fly everywhere, hit all 6 colours!', {n: 3}); }
      /* the running chapter */
      if(m && (s || e.t === 'trig')){ const id = m.id;
        if(id === 'turbines' && e.t === 'bump' && String(e.id).indexOf('turb') === 0){ const F = CHAPTERS.turbines.full[i]; if((G.power[e.id] || 0) < F){ G.power[e.id] = (G.power[e.id] || 0) + 1;
            if(G.power[e.id] === F){ m.got++; say(out, 'step', '🌀 Turbine ' + e.id.slice(4) + ' is full: a street light comes on! (' + m.got + '/3)', {id, got: m.got, need: 3}); } else out.push({kind: 'power', id: e.id, n: G.power[e.id], of: F}); } }
        if(id === 'barricades' && s === 'F'){ if(e.t === 'target'){ m.got = Math.min(5, m.got + 1); out.push({kind: 'step', id, got: m.got, need: m.need}); if(m.got === 5) say(out, 'hint', '🔐 The vault door is open: shoot behind the barricades!'); }
          else if(e.id === 'vault' && m.got >= 5){ m.got = 6; } }
        if(id === 'sleep' && s === 'B'){ m.got++; G.awake = m.got; say(out, 'step', '😴→🤖 A sleepwalker wakes up and waves! (' + m.got + '/' + m.need + ')', {id, got: m.got, need: m.need}); }
        if(id === 'tram' && s === 'A'){ m.got++; out.push({kind: 'step', id, got: m.got, need: m.need}); }
        if(id === 'sunrise' && s === 'H'){ G.eggs[e.id] = 1; out.push({kind: 'step', id, got: Object.keys(G.eggs).length, need: 3}); if(Object.keys(G.eggs).length >= 3) m.got = m.need = 3; }
        if(id === 'blackout' && s === m.shot){ m.got = 1; }
        if(id === 'compost' && e.t === 'sink' && e.id === 'compost'){ m.got++; p += 1500; say(out, 'step', '🍂 Munch! A green patch grows (' + m.got + '/' + m.need + ')', {id, got: m.got, need: m.need}); } }
      /* 🚋 bump the racing tram = it brakes (2 s back on its lap) · 🐈 pat the stray cat */
      if(e.t === 'hit' && e.id === 'tram' && m && m.id === 'tram' && time - (m.bonkAt || -9) > 1.5){ m.bonkAt = time; m.t0 += 2; p += 500; say(out, 'bonk', '🚋 You bumped the tram! It brakes: 2 s back · +500', {id: 'tram'}); }
      if(e.t === 'hit' && e.id === 'cat' && G.visitor && G.visitor.k === 'cat' && time - (G.catAt || -9) > 1.5){ G.catAt = time; p += 1000; say(out, 'bonk', '🐈 Purr! The stray cat gives you +1,000', {id: 'cat'}); }
      if(m && G.mode === m && m.got >= m.need) p += clear(out, time);
      /* 🚏 the stop = a lock · 2 locks + the seed ramp = 🚋 Rush Hour */
      if(e.t === 'sink' && e.id === 'stop'){ if(G.locks < 2 && !G.stampede && !G.moon){ G.locks++; say(out, 'lock', '🚏 Ball ' + G.locks + ' waits at the tram stop' + (G.locks === 2 ? ': now the 🌱 seed ramp for RUSH HOUR!' : ''), {n: G.locks}); } }
      if(s === 'B' && G.locks >= 2 && !G.stampede){ G.locks = 0; G.stampede = true; G.jack = true; G.stats.stampedes++; say(out, 'multiball', '🚋 RUSH HOUR! 3 balls · every shot ×2 · 🪟 dome = jackpot', {add: 2}); }
      if(s === 'D' && G.stampede && G.jack){ p += 10000; G.jack = false; say(out, 'jackpot', '🪟 JACKPOT! +10,000 · the 🌱 seed ramp lights it again'); }
      else if(s === 'B' && G.stampede && !G.jack){ G.jack = true; say(out, 'relight', '🪟 Jackpot lit again: hit the dome!'); }
      /* 🌿 Green Hour: 6 rainbow shots → a helper bot joins the album */
      if(G.moon && s && MOON.includes(s) && !G.moon.hit.includes(s) && !(s === 'D' && time === G.moon.t0)){ G.moon.hit.push(s); p += 1000 * G.moon.hit.length; out.push({kind: 'moonHit', shot: s, n: G.moon.hit.length});
        if(G.moon.hit.length === 6){ p += 15000; const d = HATCH[Math.floor(R2() * HATCH.length)]; G.album.push(d[1]); G.moon = null;
          say(out, 'hatch', '🌅 Sunrise! The city is green again and ' + d[1] + ' ' + d[0] + ' rolls out to help! +15,000', {dino: d});
          G.cracks = 0; G.done = {}; G.green = 0; G.night++; G.deck = deal(G.deck); say(out, 'night', '🌙 Night ' + G.night + ': 4 new chapters in the deck'); } }
      /* 🔗 combos · 🗺️ Bolt's errand list · 🌠 star night · visitors */
      if(s){ let mult = 1;
        if(MAJOR.includes(s)){ G.majors++;
          const c = G.combo; if(time - c.at < 4){ c.n++; c.seq = (c.seq + s).slice(-3); } else { c.n = 1; c.seq = s; } c.at = time;
          if(c.n >= 2){ const nm = COMBO_NAMES[c.seq] || COMBO_NAMES[c.seq.slice(-2)]; p += 500 * (c.n - 1); G.stats.combos++; say(out, 'combo', '🔗 ' + (nm || 'Combo') + ' ×' + c.n + '! +' + (500 * (c.n - 1)).toLocaleString('en'), {n: c.n}); }
          if(G.twist === 'star' && G.majors % 5 === 0){ mult *= 3; say(out, 'star', '🌠 Shooting star ×3!'); } }
        if(G.path && G.path.n < 3 && G.path.list[G.path.n] === s){ G.path.n++; if(G.path.n === 3){ p += 3000; G.stats.paths++; say(out, 'path', '🗺️ Bolt’s errand list done! +3,000' + (i === 0 ? ' and a 🛟 save' : '')); if(i === 0) G.saves = Math.max(G.saves, 1); } else out.push({kind: 'pathStep', n: G.path.n}); }
        if(G.visitor && G.visitor.shot === s){ mult *= G.visitor.mult; if(G.visitor.bonus){ p += G.visitor.bonus; say(out, 'visitorHit', '📦 Parcel delivered! +1,500'); G.visitor = null; } }
        if(G.twist === 'rain' && s === 'G') mult *= 3;
        if(G.stampede) mult *= 2;
        p *= mult; }
      if(p){ p = Math.round(p * RL.mult); G.score += p; out.push({kind: 'pts', pts: p, t: e.t, id: e.id, shot: s}); } }
    return out; };
  G.launched = time => { G.launchAt = time; G.live = true; G.skillUntil = time + 4; const out = []; if(G.startLit() && G.ball === 1 && !G.stats.chapters && !G.offer) offer(out, time); return out; };
  G.ballsNow = n => { G.balls = n; if(n <= 1 && G.stampede){ G.stampede = false; return [{kind: 'stampedeEnd', say: '🚋 Rush Hour is over'}]; } return []; };
  G.drain = (time, others) => { if(others > 0) return 'multi'; G.live = false; G.stampede = false; G.crane = null;
    if(G.saves > 0 && time - G.launchAt < SAVE_SECS){ G.saves--; G.saved++; G.stats.saves++; return 'saved'; }
    if(G.moon && time - G.moon.t0 < 20){ G.saved++; G.stats.saves++; return 'saved'; }
    if(G.puddle < PUDDLE_MAX){ G.puddle++; G.stats.puddles++; }   // 🟤 every lost ball: the rust puddle spreads a step
    G.left--; if(G.left <= 0){ G.over = true; return 'over'; }
    G.ball++; if(RL.saves === 'ball') G.saves = 1; if(G.mode && G.mode.limit) G.mode.t0 = time; newPath(); newSkill(); return 'next'; };
  /* 🏗️ let go of the crane's ball (a flipper tap, or by itself after CRANE_T s): it drops from the hook onto the table below */
  G.craneDrop = W => { const out = []; if(!G.crane) return out; const t = W.time - G.crane.t0, at = craneAt(i, t); G.crane = null;
    W.place('compost', [at[0], RUST.CRANE_Y, at[1]], [0, 0, 0]); G.drop = {t: W.time, at}; out.push({kind: 'craneDrop', at}); return out; };
  G.craneAt = time => G.crane ? craneAt(i, time - G.crane.t0) : null;
  /* 🎛️ what the TABLE does for the rules (every frame): 🚏 stop lock · Rush Hour release · 🚋 tram mover · 🐈 cat · 🟤 puddle · 🚧 barricades back up · 🏗️ compost lock + the crane's own timer */
  G.sync = W => { const sy = G.sy || (G.sy = {}), out = [];
    const lk = !G.stampede && !G.moon && G.locks < 2; if(sy.lk !== lk){ sy.lk = lk; W.lock('stop', lk); }
    if(G.stampede){ const n = W.locked('stop'); if(n){ W.release('stop'); out.push({kind: 'unlock', n}); } }
    const tr = !!(G.mode && G.mode.id === 'tram'); if(sy.tr !== tr){ sy.tr = tr; W.mover('tram', tr); }
    const ct = !!(G.visitor && G.visitor.k === 'cat'); if(sy.ct !== ct){ sy.ct = ct; W.mover('cat', ct); }
    if(sy.pd !== G.puddle){ sy.pd = G.puddle; W.zone('puddle', puddleRect(G.puddle)); }
    if(G.barrReset && (!G.barrSet || W.time - G.barrSet > 1.2)){ G.barrReset = false; W.resetTargets('barr'); }
    const cl = !G.startLit() && !G.offer && !G.tube; if(sy.cl !== cl){ sy.cl = cl; W.lock('compost', cl); }
    const tu = !!G.tube; if(sy.tu !== tu){ sy.tu = tu; W.lift('compost', tu); }   // 🌀 c3-pb6c1 the neon tube
    const sw = !!(G.stampede || G.moon); if(sy.sw !== sw){ sy.sw = sw; W.lift('stop', sw); }   // 🚏 the stop: over the bridge to the Roundabout (Rush Hour + Green Hour: down the return wire)
    if(G.coneReset && W.time - (G.coneSet || 0) > 1.2){ G.coneReset = false; W.resetTargets('cones'); }
    if(G.crane && W.time - G.crane.t0 > CRANE_T[i]) out.push(...G.craneDrop(W));
    if(!G.crane && !cl && W.balls.some(b => b.held && b.held.id === 'compost' && b.hold === Infinity)) W.release('compost');   // a chapter can start again: an old crane ball is let go (c3-pb6c1: only a LOCKED one — a ball riding the 🌀 tube keeps its 1.6 s ride)
    return out; };
  G.stars = () => G.score < RL.goal ? 0 : G.score >= RL.goal * 2.2 ? 3 : G.score >= RL.goal * 1.5 ? 2 : 1;
  G.cleared = () => G.score >= RL.goal;
  return G;
}
const spotName = id => /^turb/.test(id) ? '🌀 turbine ' + id.slice(4) : /^barr/.test(id) ? '🚧 barricade' : id;

Object.assign(E, {RUST, rust});
E.TABLES.rust = {id: 'rust', name: '🤖 Rust City', build: rust, V: RUST, rules, peakGame: null, RULES, PTS, DONE, SHOTS, CHAPTERS, TWISTS, VISITORS, HATCH, COMBO_NAMES, MOON, MOON_COL, TIMER, shotOf,
  craneAt, CRANE_T, CRANE_V, CRANE_SPOTS, puddleRect, PUDDLE_MAX, FOG: 'neon',
  HOLO: '#36F0FF',   // 👻 Aowu 12-19 08:17 UTC: a hidden ball shows as a neon-cyan hologram
  NEED: {moon: '🌿', shatter: '🪟 SHATTER the dome!', start: '📖 Shoot the 🍂 compost bin for a chapter', multi: '🚋 RUSH HOUR ×2', window: '🪟'},
  SHATTER_FACT: '🔬 A greenhouse traps the sun’s warmth behind glass, so plants grow even in cold weather.', ALBUM: 'Helper bots', MACHINE: '🤖',
  ALBUM_OF: 'helper bots', ALBUM_ONE: 'helper bot', ALBUM_VERB: 'built', EGG: '🔩', WIN: '🎉 The city woke up!', LOSE: '🌃 The city sleeps again',
  ALBUM_HOW: 'Finish 3 chapters to crack the dome, SHATTER the 🪟 greenhouse dome, then hit all 6 colours of 🌿 Green Hour: a helper bot rolls into this book.'};
})();
