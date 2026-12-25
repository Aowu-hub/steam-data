
UISound.need && UISound.need(['wood', 'body', 'bow']);
(function(){
'use strict';
const PAL = {wood: 0xB07A45, woodD: 0x7A4E28, woodL: 0xD9A866, rope: 0xD8C08A, iron: 0x4A5560, green: 0x2FA562, gold: 0xFFD23F, navy: 0x1C2F5E, red: 0xE0533D, hay: 0xF2CF63, hayD: 0xD9AE3D,
  pumpkin: 0xF08A24, stone: 0x9AA0A6, grass: 0x7CC46A, sand: 0xE7D4A0, sky: 0xFFD9A8, dusk: 0x6B5BA8};
function parts(T){
  const mat = {}, M = (c, o) => mat[c + (o ? JSON.stringify(o) : '')] || (mat[c + (o ? JSON.stringify(o) : '')] = new T.MeshLambertMaterial(Object.assign({color: c}, o || {})));
  const box = (w, h, d, c, x, y, z, g) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x || 0, y || 0, z || 0); if(g) g.add(m); return m; };
  const cyl = (r1, r2, h, c, x, y, z, g, seg) => { const m = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 10), M(c)); m.position.set(x || 0, y || 0, z || 0); if(g) g.add(m); return m; };
  const ball = (r, c, x, y, z, g) => { const m = new T.Mesh(new T.SphereGeometry(r, 14, 10), M(c)); m.position.set(x || 0, y || 0, z || 0); if(g) g.add(m); return m; };
  const beam = (a, b, t, c, g) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), m = box(t, L, t, c); m.position.copy(A).add(B).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); g.add(m); return m; };
  const wheel = (r, x, y, z, g) => { const w = cyl(r, r, 0.22, PAL.woodD, x, y, z, g, 12); w.rotation.z = Math.PI / 2; const hub = cyl(r * 0.3, r * 0.3, 0.26, PAL.gold, x, y, z, g, 8); hub.rotation.z = Math.PI / 2; return w; };
  const pennant = (x, y, z, col, g, s) => { s = s || 1; const p = new T.Mesh(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, 0), new T.Vector3(0, -0.5 * s, 0), new T.Vector3(0.8 * s, -0.25 * s, 0)]), new T.MeshBasicMaterial({color: col, side: T.DoubleSide}));
    p.geometry.computeVertexNormals(); p.position.set(x, y, z); g.add(p); return p; };
  const flagPole = (x, y, z, h, col, g) => { cyl(0.05, 0.05, h, PAL.woodD, x, y + h / 2, z, g, 6); pennant(x, y + h, z, col, g, 1.2); };
  function ammo(kind, g, x, y, z){ if(kind === 'pumpkin'){ const p = ball(0.32, PAL.pumpkin, x, y, z, g); p.scale.y = 0.8; cyl(0.04, 0.05, 0.14, 0x3E7A2A, x, y + 0.28, z, g, 6); return p; }
    if(kind === 'hay') return cyl(0.28, 0.28, 0.4, PAL.hay, x, y, z, g, 8); if(kind === 'balloon'){ const b = ball(0.3, 0x5BC0EB, x, y, z, g); b.scale.y = 1.15; return b; } return ball(0.26, PAL.stone, x, y, z, g); }
  /* 🏰 trebuchet — o.M counterweight kg (box size), o.arm 0..1 (0 = cocked, arm down at the back · 1 = after the throw) · o.ammo */
  function trebuchet(o){ o = o || {}; const g = new T.Group(), H = 4.2;
    [-0.9, 0.9].forEach(x => { beam([x, 0.3, 1.6], [x, H, 0], 0.22, PAL.wood, g); beam([x, 0.3, -1.6], [x, H, 0], 0.22, PAL.wood, g); box(0.24, 0.24, 3.6, PAL.woodD, x, 0.3, 0, g); });
    box(2.0, 0.2, 0.2, PAL.woodD, 0, 0.32, 1.6, g); box(2.0, 0.2, 0.2, PAL.woodD, 0, 0.32, -1.6, g); [-1.1, 1.1].forEach(x => [-1.3, 1.3].forEach(z => wheel(0.38, x, 0.38, z, g)));
    cyl(0.12, 0.12, 2.1, PAL.iron, 0, H, 0, g, 8).rotation.z = Math.PI / 2;
    const arm = new T.Group(); arm.position.set(0, H, 0); g.add(arm); const a = o.arm != null ? o.arm : 0; arm.rotation.x = -1.05 + a * 2.0;
    box(0.2, 0.2, 6.4, PAL.woodL, 0, 0, -1.6, arm); box(0.26, 0.26, 0.5, PAL.gold, 0, 0, 1.5, arm);
    const cw = new T.Group(); cw.position.set(0, 0, 1.5); arm.add(cw); const s = 0.7 + 0.5 * Math.cbrt((o.M || 200) / 200); cw.rotation.x = -arm.rotation.x;
    beam([0, 0, 0], [0, -0.9, 0], 0.08, PAL.iron, cw); const bx = box(1.1 * s, 0.9 * s, 0.9 * s, PAL.navy, 0, -0.9 - 0.45 * s, 0, cw); box(1.14 * s, 0.14, 0.94 * s, PAL.gold, 0, -0.9 - 0.2 * s, 0, cw);
    const tip = new T.Vector3(0, 0, -4.8); if(a < 0.5){ const L = o.L || 2, sling = new T.Group(); sling.position.copy(tip); arm.add(sling); sling.rotation.x = -arm.rotation.x;
      beam([0, 0, 0], [0, -0.2, L * 0.55], 0.04, PAL.rope, sling); const pouch = new T.Group(); pouch.position.set(0, -0.25, L * 0.55); sling.add(pouch); ammo(o.ammo || 'stone', pouch, 0, 0, 0); }
    flagPole(0, H + 0.2, 0, 1.4, PAL.green, g); pennant(-0.9, H - 0.4, 0, PAL.gold, g); pennant(0.9, H - 0.4, 0, PAL.navy, g);
    g.userData = {arm, tip, H}; return g; }
  /* 🪨 catapult — spring arm (bent wood) · o.bend 0..1 */
  function catapult(o){ o = o || {}; const g = new T.Group(); box(1.6, 0.3, 3.0, PAL.wood, 0, 0.6, 0, g); [-0.9, 0.9].forEach(x => [-1.1, 1.1].forEach(z => wheel(0.45, x, 0.45, z, g)));
    beam([-0.7, 0.7, -0.6], [-0.7, 2.0, -0.6], 0.2, PAL.woodD, g); beam([0.7, 0.7, -0.6], [0.7, 2.0, -0.6], 0.2, PAL.woodD, g); box(1.6, 0.2, 0.22, PAL.red, 0, 2.0, -0.6, g);
    const arm = new T.Group(); arm.position.set(0, 0.85, 1.0); g.add(arm); arm.rotation.x = 1.0 - (o.bend != null ? o.bend : 0.8) * 0.5; box(0.2, 0.2, 2.4, PAL.woodL, 0, 0, -1.2, arm);
    const cup = cyl(0.36, 0.22, 0.24, PAL.woodD, 0, 0.12, -2.4, arm, 10); ammo(o.ammo || 'pumpkin', arm, 0, 0.42, -2.4);
    const spring = cyl(0.3, 0.3, 1.2, PAL.rope, 0, 0.85, 1.0, g, 10); spring.rotation.z = Math.PI / 2; pennant(0.8, 2.6, -0.6, PAL.gold, g); flagPole(-0.8, 2.1, -0.6, 0.8, PAL.green, g); return g; }
  /* 🪢 mangonel — a team pulls ropes */
  function mangonel(o){ o = o || {}; const g = new T.Group(), n = o.n || 6; box(2.2, 0.3, 3.2, PAL.wood, 0, 0.5, 0, g); [-1.2, 1.2].forEach(x => [-1.2, 1.2].forEach(z => wheel(0.42, x, 0.42, z, g)));
    beam([-0.8, 0.6, 0], [-0.8, 3.2, 0], 0.22, PAL.woodD, g); beam([0.8, 0.6, 0], [0.8, 3.2, 0], 0.22, PAL.woodD, g); cyl(0.1, 0.1, 1.8, PAL.iron, 0, 3.2, 0, g).rotation.z = Math.PI / 2;
    const arm = new T.Group(); arm.position.set(0, 3.2, 0); g.add(arm); arm.rotation.x = -0.5; box(0.2, 0.2, 5.0, PAL.woodL, 0, 0, -1.2, arm); ammo(o.ammo || 'hay', arm, 0, 0.3, -3.6);
    for(let i = 0; i < n; i++){ const x = -1.4 + (i % 3) * 1.4, z = 2.4 + Math.floor(i / 3) * 0.9; beam([0, 2.3, 1.3], [x, 0.9, z], 0.04, PAL.rope, g); const r = robot(i % 2 ? PAL.green : PAL.navy, 'pull'); r.position.set(x, 0, z + 0.3); g.add(r); }
    pennant(0, 3.6, 0, PAL.red, g); return g; }
  /* 🏹 ballista — the giant bow on a stand */
  function ballista(o){ o = o || {}; const g = new T.Group(); beam([0, 0, 0.8], [0, 1.4, 0], 0.18, PAL.woodD, g); beam([-0.7, 0, -0.6], [0, 1.4, 0], 0.18, PAL.woodD, g); beam([0.7, 0, -0.6], [0, 1.4, 0], 0.18, PAL.woodD, g);
    const top = new T.Group(); top.position.set(0, 1.55, 0); g.add(top); top.rotation.x = 0.08; box(0.3, 0.22, 2.6, PAL.wood, 0, 0, 0, top);
    const curve = new T.CatmullRomCurve3([new T.Vector3(-1.7, 0, 0.1), new T.Vector3(-0.8, 0, -0.75), new T.Vector3(0, 0, -0.95), new T.Vector3(0.8, 0, -0.75), new T.Vector3(1.7, 0, 0.1)]);
    top.add(new T.Mesh(new T.TubeGeometry(curve, 20, 0.09, 6), M(PAL.woodL))); const dr = o.draw != null ? o.draw : 0.9, back = -0.95 + 0.95 + dr * 0.9;
    beam([-1.7, 0, 0.1], [0, 0, back], 0.03, 0xF4F1E8, top); beam([1.7, 0, 0.1], [0, 0, back], 0.03, 0xF4F1E8, top);
    const spear = box(0.07, 0.07, 2.2, PAL.woodD, 0, 0.15, back - 1.1, top); cyl(0.0, 0.1, 0.3, PAL.iron, 0, 0.15, back - 2.3, top, 6).rotation.x = -Math.PI / 2;
    const crank = cyl(0.2, 0.2, 0.1, PAL.gold, 0.25, 0, 1.2, top, 8); crank.rotation.z = Math.PI / 2; flagPole(0, 1.7, 1.2, 0.7, PAL.gold, g); return g; }
  /* 🐏 ram — a roofed shed on wheels, a toy dragon-head log on ropes */
  function ram(o){ o = o || {}; const g = new T.Group(); [-0.9, 0.9].forEach(x => { beam([x, 0.4, 1.4], [x, 2.2, 1.4], 0.18, PAL.woodD, g); beam([x, 0.4, -1.4], [x, 2.2, -1.4], 0.18, PAL.woodD, g); box(0.2, 0.2, 3.2, PAL.woodD, x, 0.45, 0, g); wheel(0.42, x * 1.15, 0.42, 1.0, g); wheel(0.42, x * 1.15, 0.42, -1.0, g); });
    const roof = new T.Mesh(new T.CylinderGeometry(1.4, 1.4, 3.4, 3, 1), M(o.team || PAL.red)); roof.rotation.x = Math.PI / 2; roof.rotation.z = Math.PI / 6 + Math.PI; roof.position.y = 2.75; roof.scale.y = 1; g.add(roof);
    const log = new T.Group(); log.position.set(0, 2.1, 0); g.add(log); log.rotation.x = o.swing || 0.15; beam([0, 0, 0.8], [0, -0.8, 0.8], 0.03, PAL.rope, log); beam([0, 0, -0.8], [0, -0.8, -0.8], 0.03, PAL.rope, log);
    const L = cyl(0.26, 0.26, 3.6, PAL.woodL, 0, -0.85, -0.2, log, 10); L.rotation.x = Math.PI / 2; const head = ball(0.36, PAL.green, 0, -0.85, -2.1, log); head.scale.z = 1.3; ball(0.07, 0xffffff, 0.16, -0.72, -2.4, log); ball(0.07, 0xffffff, -0.16, -0.72, -2.4, log);
    return g; }
  /* 🗼 siege tower — wide base, tapers, drawbridge flap at the top */
  function tower(o){ o = o || {}; const g = new T.Group(), h = o.h || 6.5, col = o.team || PAL.navy;
    for(let i = 0; i < 4; i++){ const w = 2.8 - i * 0.3, y = 0.7 + i * (h / 4); box(w, h / 4 - 0.08, w, i % 2 ? PAL.wood : PAL.woodL, 0, y + h / 8, 0, g); box(w + 0.06, 0.14, w + 0.06, col, 0, y + h / 4 - 0.1, 0, g); }
    [-1.3, 1.3].forEach(x => [-1.2, 1.2].forEach(z => wheel(0.5, x, 0.5, z, g))); const flap = box(1.6, 1.8, 0.14, PAL.woodD, 0, h + 0.1, -1.25, g); flap.rotation.x = 0.25;
    flagPole(0, h + 0.6, 0.6, 1.2, o.flag || PAL.red, g); return g; }
  /* 🛡️ mantlet — rolling plank shield */
  function mantlet(o){ o = o || {}; const g = new T.Group(); for(let i = 0; i < 6; i++) box(0.42, 2.0, 0.16, i % 2 ? PAL.wood : PAL.woodL, -1.05 + i * 0.42, 1.4, 0, g); box(2.6, 0.18, 0.2, o.team || PAL.gold, 0, 2.2, -0.02, g); box(2.6, 0.18, 0.2, PAL.woodD, 0, 0.7, -0.02, g);
    beam([0, 1.2, 0.1], [0, 0.4, 1.0], 0.12, PAL.woodD, g); wheel(0.32, -1.0, 0.32, 0.1, g); wheel(0.32, 1.0, 0.32, 0.1, g); return g; }
  /* 🌉 bridge cart — folded planks on a cart */
  function bridge(o){ o = o || {}; const g = new T.Group(); box(1.8, 0.24, 3.0, PAL.wood, 0, 0.6, 0, g); [-1.0, 1.0].forEach(x => [-1.0, 1.0].forEach(z => wheel(0.4, x, 0.4, z, g)));
    for(let i = 0; i < 3; i++) box(1.5, 0.14, 2.8, i % 2 ? PAL.woodL : PAL.wood, 0, 0.82 + i * 0.16, 0, g); const deck = box(1.5, 0.14, 2.6, PAL.woodL, 0, 1.6, -0.8, g); deck.rotation.x = -0.6; pennant(0.7, 2.2, 1.2, PAL.green, g); return g; }
  /* 🤖 toy robot crew (team colour) · pose 'stand' | 'wave' | 'pull' | 'push' */
  function robot(col, pose){ const g = new T.Group(); box(0.42, 0.5, 0.3, col, 0, 0.62, 0, g); const hd = box(0.36, 0.3, 0.3, 0xE8ECF0, 0, 1.05, 0, g); ball(0.045, 0x0E1E42, -0.08, 1.07, -0.16, g); ball(0.045, 0x0E1E42, 0.08, 1.07, -0.16, g);
    cyl(0.015, 0.015, 0.2, PAL.iron, 0, 1.3, 0, g, 4); ball(0.05, PAL.red, 0, 1.42, 0, g); box(0.12, 0.36, 0.12, PAL.iron, -0.11, 0.2, 0, g); box(0.12, 0.36, 0.12, PAL.iron, 0.11, 0.2, 0, g);
    const ar = (sx, rx, rz) => { const a = box(0.1, 0.4, 0.1, PAL.iron, sx * 0.27, 0.62, 0, g); a.geometry.translate(0, -0.15, 0); a.position.y = 0.8; a.rotation.set(rx, 0, rz); };
    if(pose === 'wave'){ ar(-1, 0, 0.2); ar(1, 0, -2.6); } else if(pose === 'pull'){ ar(-1, -1.1, 0); ar(1, -1.1, 0); g.rotation.x = 0.15; } else if(pose === 'push'){ ar(-1, -1.5, 0); ar(1, -1.5, 0); g.rotation.x = -0.25; } else { ar(-1, 0, 0.12); ar(1, 0, -0.12); }
    return g; }
  /* 🌾 hay-bale wall (Dame Bastia's castle) — n bales long, rows high, a gate in the middle */
  function hayWall(o){ o = o || {}; const g = new T.Group(), n = o.n || 14, rows = o.rows || 3, gate = o.gate !== false;
    for(let r = 0; r < rows; r++) for(let i = 0; i < n; i++){ const x = (i - (n - 1) / 2) * 1.25 + (r % 2 ? 0.62 : 0); if(gate && Math.abs(x) < 1.3 && r < 2) continue; const b = box(1.2, 0.7, 0.8, (i + r) % 3 ? PAL.hay : PAL.hayD, x, 0.35 + r * 0.7, 0, g);
      box(1.22, 0.06, 0.82, 0xC79A2E, x, 0.35 + r * 0.7 + 0.12, 0, g); }
    if(gate){ box(2.2, 1.4, 0.16, PAL.woodD, 0, 0.7, 0.1, g); box(2.3, 0.14, 0.2, PAL.gold, 0, 1.3, 0.12, g); }
    for(let i = -2; i <= 2; i++) if(i) flagPole(i * 3.6, rows * 0.7, 0, 1.0, [PAL.green, PAL.gold, PAL.navy, PAL.red][(i + 2) % 4], g); return g; }
  /* 🏯 Dame Bastia's hay tower with the flag to knock off (Lab target) */
  function bastiaTower(o){ o = o || {}; const g = new T.Group(), h = o.h || 6; for(let r = 0; r < h / 0.7; r++) for(let k = 0; k < 4; k++){ const a = k * Math.PI / 2 + (r % 2) * Math.PI / 4, b = box(1.2, 0.68, 0.8, (r + k) % 3 ? PAL.hay : PAL.hayD, Math.sin(a) * 0.9, 0.35 + r * 0.7, Math.cos(a) * 0.9, g); b.rotation.y = a; }
    const top = Math.floor(h / 0.7) * 0.7; cyl(1.6, 1.6, 0.2, PAL.woodD, 0, top + 0.1, 0, g, 12); cyl(0.07, 0.07, 3, PAL.woodD, 0, top + 1.5, 0, g, 6);
    const fl = new T.Mesh(new T.PlaneGeometry(1.6, 1.0), new T.MeshLambertMaterial({color: PAL.red, side: T.DoubleSide})); fl.position.set(0.8, top + 2.5, 0); g.add(fl);
    ball(0.22, PAL.gold, 0, top + 3.1, 0, g); g.userData = {top: top + 2.5}; return g; }
  /* the yard: grass, a sand range strip with a rope tape every 20 m, festival pennant strings, hills, the Fair castle far back */
  function yard(o){ o = o || {}; const g = new T.Group(), len = o.len || 170;
    const gr = new T.Mesh(new T.PlaneGeometry(600, 600), M(PAL.grass)); gr.rotation.x = -Math.PI / 2; g.add(gr);
    const strip = new T.Mesh(new T.PlaneGeometry(o.w || 16, len), M(PAL.sand)); strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.01, -len / 2 + 6); g.add(strip);
    /* 🎯 fl-fix1: far sand / grass flickered (two flat grounds 1 cm apart) → the sand draws first by depth offset, the grass sits a little lower */
    strip.material = strip.material.clone(); Object.assign(strip.material, {polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4}); gr.position.y = -0.04; strip.renderOrder = 1;
    if(o.tape !== false) for(let m = 20; m <= len - 10; m += 20){ box(o.w || 16, 0.03, 0.12, 0xFFFFFF, 0, 0.03, -m, g); cyl(0.08, 0.08, 1.2, PAL.woodD, -(o.w || 16) / 2 - 0.4, 0.6, -m, g, 6); box(1.0, 0.5, 0.08, 0xFFF6DA, -(o.w || 16) / 2 - 0.4, 1.3, -m, g); }
    for(let i = 0; i < 30; i++){ const a = i / 30 * Math.PI * 2, R = 230 + (i % 3) * 20, hl = new T.Mesh(new T.SphereGeometry(40 + (i % 4) * 10, 12, 8), M(i % 2 ? 0x8DCB78 : 0x9BD486)); hl.scale.y = 0.35; hl.position.set(Math.cos(a) * R, -6, Math.sin(a) * R); g.add(hl); }
    for(let s = -1; s <= 1; s += 2){ const pts = []; for(let k = 0; k <= 40; k++) pts.push(new T.Vector3(s * ((o.w || 16) / 2 + 3), 4 - Math.sin(k / 40 * Math.PI * 6) * 0.3, -k * 4));
      g.add(new T.Line(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({color: 0x5A4A2A}))); for(let k = 1; k < 40; k += 1) pennant(s * ((o.w || 16) / 2 + 3), 3.95, -k * 4, [PAL.green, PAL.gold, PAL.navy][k % 3], g, 0.6); }
    return g; }
  return {trebuchet, catapult, mangonel, ballista, ram, tower, mantlet, bridge, robot, hayWall, bastiaTower, yard, ammo, PAL};
}

/* ---------- look test (fl-s0) — the same parts + the real ThrowKit.SIEGE numbers ---------- */
const toW = (T, x, y, z) => new T.Vector3(y, z, -x);
function sceneOf(T, root, opt){ const W = root.clientWidth, H = root.clientHeight, r = new T.WebGLRenderer({antialias: true, preserveDrawingBuffer: true}); r.setPixelRatio(opt.dpr || 1); r.setSize(W, H); root.appendChild(r.domElement);
  const sc = new T.Scene(), dusk = !!opt.dusk; sc.background = new T.Color(dusk ? 0xF0A07A : 0xA8DBF5); sc.fog = new T.Fog(sc.background, 120, 420);
  sc.add(new T.HemisphereLight(dusk ? 0xFFE0C0 : 0xFFFFFF, dusk ? 0x5A4A80 : 0x6A8A50, dusk ? 1.15 : 1.15)); const sun = new T.DirectionalLight(dusk ? 0xFFB07A : 0xFFF1D6, dusk ? 1.2 : 1.4); sun.position.set(-40, 60, 30); sc.add(sun);
  const cam = new T.PerspectiveCamera(opt.fov || 50, W / H, 0.1, 900); return {r, sc, cam, W, H}; }
function project(T, S, v){ const p = v.clone().project(S.cam); return {x: (p.x + 1) / 2 * S.W, y: (1 - p.y) / 2 * S.H, on: p.z < 1}; }
function tag(ui, cls, html, p){ const d = document.createElement('div'); d.className = cls; d.innerHTML = html; d.style.left = Math.max(110, Math.min(ui.clientWidth - 110 || 1e4, p.x)) + 'px'; d.style.top = p.y + 'px'; ui.appendChild(d); return d; }
function arcDots(T, pts, col, r){ const g = new T.Group(), m = new T.MeshBasicMaterial({color: col}), geo = new T.SphereGeometry(r || 0.35, 8, 6); for(let i = 2; i < pts.length; i += 2){ const s = new T.Mesh(geo, m); s.position.copy(toW(T, pts[i].x, pts[i].y, pts[i].z)); g.add(s); } return g; }
function arcLine(T, pts, col, dashed){ const v = pts.map(p => toW(T, p.x, p.y, p.z)), g = new T.BufferGeometry().setFromPoints(v), m = dashed ? new T.LineDashedMaterial({color: col, dashSize: 1.2, gapSize: 0.9}) : new T.LineBasicMaterial({color: col}); const L = new T.Line(g, m); if(dashed) L.computeLineDistances(); return L; }
function look(T, root, view, opt){ opt = opt || {}; const P = parts(T), TK = window.ThrowKit, SG = TK.SIEGE, port = root.clientHeight > root.clientWidth;
  const ui = document.createElement('div'); ui.className = 'fs-ui'; root.style.position = 'relative';
  if(view === 'line'){ const S = sceneOf(T, root, {fov: 30}), cols = port ? 2 : 4, rows = Math.ceil(8 / cols), top = 64, W = S.W, Hh = S.H - top - 8, cw = W / cols, chh = Hh / rows;
    S.sc.background = new T.Color(0x0E1E42); S.r.setScissorTest(true); S.r.autoClear = false;
    const L = [[P.trebuchet({M: 200}), '🏰 Trebuchet', 'a heavy weight falls'], [P.catapult({}), '🪨 Catapult', 'bent wood springs back'], [P.mangonel({n: 6}), '🪢 Mangonel', 'pull together!'], [P.ballista({}), '🏹 Ballista', 'a giant bow · flat + fast'],
      [P.ram({}), '🐏 Ram', 'a swing = a pendulum'], [P.tower({h: 6}), '🗼 Tower', 'wide base = no tipping'], [P.mantlet({}), '🛡️ Mantlet', 'a rolling shield'], [P.bridge({}), '🌉 Bridge cart', 'longer than the moat']];
    const gnd = new T.Mesh(new T.CircleGeometry(5.5, 32), new T.MeshLambertMaterial({color: PAL.grass})); gnd.rotation.x = -Math.PI / 2; S.sc.add(gnd);
    const sand = new T.Mesh(new T.CircleGeometry(4.2, 32), new T.MeshLambertMaterial({color: PAL.sand})); sand.rotation.x = -Math.PI / 2; sand.position.y = 0.01; S.sc.add(sand); root.appendChild(ui);
    L.forEach((e, i) => { const c = i % cols, rw = Math.floor(i / cols), x0 = c * cw, y0 = top + rw * chh; S.sc.add(e[0]); e[0].rotation.y = -0.65;
      const bb = new T.Box3().setFromObject(e[0]), sz = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3()), R = Math.max(sz.x, sz.y, sz.z) * 0.62, asp = cw / chh;
      const cam = new T.PerspectiveCamera(30, asp, 0.1, 200), d = R / Math.tan(15 * Math.PI / 180) / Math.min(1, asp) * 1.05; cam.position.set(ctr.x + d * 0.45, ctr.y + d * 0.42, ctr.z + d * 0.79); cam.lookAt(ctr.x, ctr.y - sz.y * 0.08, ctr.z);
      S.r.setViewport(x0 + 3, S.H - y0 - chh + 3, cw - 6, chh - 6); S.r.setScissor(x0 + 3, S.H - y0 - chh + 3, cw - 6, chh - 6); S.r.setClearColor(i % 2 ? 0xBFE4F7 : 0xCBEAF8); S.r.clear(); S.r.render(S.sc, cam); S.sc.remove(e[0]);
      tag(ui, 'fs-label', e[1] + '<small>' + e[2] + '</small>', {x: x0 + cw / 2, y: y0 + chh - 44}); });
    const b = document.createElement('div'); b.className = 'fs-job'; b.innerHTML = '<b>🏰 Siege Yard</b> — the Rope Day machines<small>Tinker Quill keeps them painted for the Fair · 4 + 4 machines</small>'; ui.appendChild(b); return S; }
  if(view === 'lab' || view === 'calc'){ const S = sceneOf(T, root, {fov: port ? 58 : 44}); const Mk = view === 'calc' ? 165 : 200, R = SG.trebuchet({M: Mk, H: 3, L: 2, ang: 42, ammo: 'stone'}), F = SG.fly(R, {wind: {x: 0, y: 0}}), X = 120, guess = opt.guess || (view === 'calc' ? 110 : 120);
    S.sc.add(P.yard({len: 175})); const tb = P.trebuchet({M: Mk, arm: view === 'calc' ? 1 : 0, ammo: 'stone', L: 2}); S.sc.add(tb); const bt = P.bastiaTower({h: 5.6}); bt.position.copy(toW(T, X, 0, 0)); S.sc.add(bt);
    const hw = P.hayWall({n: 10, rows: 2, gate: false}); hw.position.copy(toW(T, X + 10, 0, 0)); S.sc.add(hw);
    const ch = new T.Group(); P.ammo('stone', ch, 0, 0, 0); const flag = new T.Group(); flag.add(new T.Mesh(new T.ConeGeometry(0.5, 1.6, 4), new T.MeshLambertMaterial({color: 0xFFFFFF}))); flag.position.copy(toW(T, guess, 0, 0.8)); S.sc.add(flag);
    for(let r = 0; r < 4; r++){ const rb = P.robot(r % 2 ? PAL.green : PAL.navy, view === 'calc' ? 'wave' : (r < 2 ? 'stand' : 'push')); rb.position.set(-2.4 + r * 1.6, 0, 2.6 + (r % 2) * 0.6); rb.rotation.y = Math.PI; S.sc.add(rb); }
    if(view === 'lab' && (opt.lv || 'basic') === 'basic'){ S.sc.add(arcDots(T, F.pts, 0x43C57A, 0.4)); }
    if(view === 'calc'){ S.sc.add(arcDots(T, F.pts, 0xFFD23F, 0.4)); const st = new T.Group(); P.ammo('stone', st, 0, 0, 0); st.position.copy(toW(T, F.land.x, F.land.y, 0.3)); S.sc.add(st); }
    if(port){ S.cam.position.set(2.6, 4.2, 15); S.cam.lookAt(0.6, 7.2, -25); } else { S.cam.position.set(7, 4, 15); S.cam.lookAt(-6, 13, -45); }
    S.r.render(S.sc, S.cam); root.appendChild(ui);
    const job = document.createElement('div'); job.className = 'fs-job'; job.innerHTML = '<b>Knock the flag off Dame Bastia\'s tower</b> · 120 m<small>Turn the dials, guess where it lands, then pull the pin!</small>'; ui.appendChild(job);
    const rv = document.createElement('div'); rv.className = 'fs-rival'; rv.innerHTML = '<div class="bub">' + (view === 'calc' ? 'Hmm… show me the numbers!' : 'No stone reaches MY tower!') + '</div><div class="face"></div>'; ui.appendChild(rv);
    tag(ui, 'fs-tag chalk', '🚩 your guess ' + guess + ' m', project(T, S, toW(T, guess, 0, 2.2))); tag(ui, 'fs-tag', '🏯 120 m', project(T, S, toW(T, X, 0, 9.5)));
    if(view === 'lab'){ const d = document.createElement('div'); d.className = 'fs-dials';
      const dial = (ic, v, n, f) => '<div class="fs-dial"><div class="ic">' + ic + '</div><div class="v">' + v + '</div><div class="n">' + n + '</div><div class="knob"><i style="width:' + Math.round(f * 100) + '%"></i></div></div>';
      d.innerHTML = '<div class="row">' + dial('🧱', Mk + ' kg', 'counterweight', Mk / 400) + dial('⬇️', '3 m', 'drop height', 0.5) + dial('🪢', '2 m', 'sling', 0.4) + dial('📐', '42°', 'release pin', 0.47) + '</div>' +
        '<div class="fs-ammo"><span class="on">🪨 Stone 5 kg</span><span>🎃 4 kg</span><span>🌾 2 kg</span><span>💧 1.5 kg</span></div><div class="fs-go"><div class="fs-btn chalk">🚩 Guess</div><div class="fs-btn">🔓 Pull the pin!</div></div>';
      ui.appendChild(d); }
    else { const land = F.land.x, gapM = Math.round(land - guess), c = document.createElement('div'); c.className = 'fs-calc';
      c.innerHTML = '<div class="tq">🔧</div><h3>🧮 Tinker\'s chalkboard <span style="font-size:.8rem;color:#fff">🪨 landed ' + Math.round(land) + ' m</span><em>EN · ไทย</em></h3><div class="f">' + R.formula + '</div><ol>' + R.steps.map(s => '<li>' + s.replace(/= ([\d.]+ (m\/s|J))$/, '= <b>$1</b>') + '</li>').join('') +
        '<li>range ≈ v² × sin(2 × 42°) ÷ 9.81 + the drop from ' + R.z0 + ' m − air = <b>' + Math.round(land) + ' m</b></li></ol>' +
        '<div class="th">น้ำหนักถ่วงตกลงมา → กลายเป็นความเร็วของก้อนหิน</div><div class="res"><span class="stars">' + (Math.abs(gapM) <= land * 0.05 ? '★★★' : Math.abs(gapM) <= land * 0.15 ? '★★☆' : '★☆☆') + '</span><span class="gap">' + (Math.abs(land - X) < 4 ? '🚩 The flag fell! ' : '') + 'Your guess ' + guess + ' m was ' + (gapM >= 0 ? gapM + ' m short' : -gapM + ' m long') + '.</span></div>';
      ui.appendChild(c); }
    return {S, R, F}; }
  if(view === 'wall'){ const S = sceneOf(T, root, {fov: port ? 62 : 48, dusk: true}); S.sc.add(P.yard({len: 120, w: 30, tape: false})); const lanes = opt.lanes || 3, lw = 9;
    const hw = P.hayWall({n: 22, rows: 3}); hw.position.set(0, 0, 2); S.sc.add(hw);
    for(let i = 0; i < lanes; i++){ const x = (i - (lanes - 1) / 2) * lw; const ln = new T.Mesh(new T.PlaneGeometry(3.2, 110), new T.MeshLambertMaterial({color: 0xC9B27A})); ln.rotation.x = -Math.PI / 2; ln.position.set(x, 0.02, -55); S.sc.add(ln);
      for(let k = 1; k < 8; k++){ const lt = new T.PointLight(0xFFC070, 3, 10); lt.position.set(x + 2.3, 1.6, -k * 14); S.sc.add(lt); const post = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 1.6, 6), new T.MeshLambertMaterial({color: PAL.woodD})); post.position.set(x + 2.3, 0.8, -k * 14); S.sc.add(post);
        const lamp = new T.Mesh(new T.SphereGeometry(0.18, 8, 6), new T.MeshBasicMaterial({color: 0xFFD27A})); lamp.position.set(x + 2.3, 1.7, -k * 14); S.sc.add(lamp); } }
    const units = [['tower', P.tower({h: 6, team: PAL.red}), 0, 34, '🗼 1.0 m/s'], ['ram', P.ram({team: PAL.navy}), 1, 20, '🐏 0.8 m/s'], ['mantlet', P.mantlet({team: PAL.green}), 2 % lanes, 46, '🛡️ 0.6 m/s']];
    units.forEach(u => { const x = (u[2] - (lanes - 1) / 2) * lw; u[1].position.set(x, 0, -u[3]); S.sc.add(u[1]); for(let r = 0; r < 2; r++){ const rb = P.robot(r ? PAL.green : PAL.navy, 'push'); rb.position.set(x - 0.8 + r * 1.6, 0, -u[3] + 2.4); S.sc.add(rb); } u.pos = new T.Vector3(x, u[0] === 'tower' ? 8.6 : 3.8, -u[3]); });
    const t0 = units[0], tx = (t0[2] - (lanes - 1) / 2) * lw, lead = 6; const ring = new T.Mesh(new T.RingGeometry(1.2, 1.6, 32), new T.MeshBasicMaterial({color: 0x43C57A, transparent: true, opacity: 0.85, side: T.DoubleSide}));
    ring.rotation.x = -Math.PI / 2; ring.position.set(tx, 0.06, -t0[3] + lead); S.sc.add(ring);
    const cp = P.catapult({bend: 0.9}); cp.position.set(-3, 2.1, 6.5); cp.rotation.y = 0.05; S.sc.add(cp); const myr = P.robot(PAL.gold, 'stand'); myr.position.set(-4.6, 2.1, 7.6); S.sc.add(myr);
    const deck = new T.Mesh(new T.BoxGeometry(40, 0.3, 6), new T.MeshLambertMaterial({color: PAL.woodD})); deck.position.set(0, 1.95, 6.5); S.sc.add(deck);
    const R = SG.catapult({}), pts = []; const tgt = SG.lead({x: t0[3] + 6.5, y: tx + 3, vx: -1.0, vy: 0}, 45, 'pumpkin', {wind: {x: 0, y: 0}}, {x: 0, y: 0, z: 0});
    if(port){ S.cam.position.set(-1, 11, 17); S.cam.lookAt(0, 0, -22); } else { S.cam.position.set(-2, 9, 16); S.cam.lookAt(0, 1, -26); }
    S.r.render(S.sc, S.cam); root.appendChild(ui);
    const hud = document.createElement('div'); hud.className = 'fs-wallhud'; hud.innerHTML = '<span class="hp">❤️❤️❤️❤️🤍</span><span>🌊 Wave 2 / 6</span><span class="bell">🔔 ' + lanes + ' lanes</span>'; ui.appendChild(hud);
    units.forEach(u => tag(ui, 'fs-tag', u[4], project(T, S, u.pos))); tag(ui, 'fs-tag gold', '🎯 aim here · it rolls ' + lead + ' m while you fly', project(T, S, new T.Vector3(tx, 0.8, -t0[3] + lead)));
    const rv = document.createElement('div'); rv.className = 'fs-rival'; rv.style.top = 'calc(52px + env(safe-area-inset-top))'; rv.innerHTML = '<div class="bub">Hold my wall till the lantern bell!</div><div class="face"></div>'; ui.appendChild(rv);
    const cr = document.createElement('div'); cr.className = 'fs-crank'; cr.innerHTML = '<div class="tool on">🪨<small>catapult</small></div><div class="tool">🏹<small>ballista</small></div><div class="tool">💧<small>mud bucket</small></div><div class="tool">🪵<small>roll a log</small></div>'; ui.appendChild(cr);
    return {S, lead: tgt}; }
}
/* ---------- 🧪 fl-s1b SIEGE LAB play — made by FlingdomField: FlingdomSiege.make(ctx) → {run(C, PS, ok), frame(dt), fov(), show(on), peek(lv, i, view, o), state} ---------- */
function make(ctx){ const {T, E0, TK, GK, UIK, scene, cam, wrap, chip, wait, esc} = ctx, P = parts(T), SGK = TK.SIEGE, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const W = (x, y, z) => new T.Vector3(y, z, -x), G = new T.Group(); G.visible = false; scene.add(G);
  /* 🧊 fl-mod1: the Siege Yard from the 3D pool (3DKit 3d-fl5/fl6) — throwers face +z, the yard shoots to −z → turned π · ?oldyard=1 = the old box parts */
  const PR = ctx.PR && new URLSearchParams(location.search).get('oldyard') !== '1' ? ctx.PR : null, hex = c => typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c, rot = g => { g.rotation.y = Math.PI; return g; };
  const AMY = {pumpkin: 0.241, hay: 0.2, balloon: 0.35, stone: 0.25}, ammoIn = (k, g) => { if(!PR) return P.ammo(k, g, 0, 0, 0); const a = PR.make('fl-ammo1', {kind: k}); a.position.y = -(AMY[k] || 0.25); g.add(a); return a; };
  const bot = (col, pose) => PR ? PR.make('fl-robot1', {col: hex(col), pose}) : P.robot(col, pose);
  const YARD = P.yard({len: 200}); G.add(YARD); const MACH = {trebuchet: null, catapult: PR ? rot(PR.make('fl-cata1', {bend: 0.8, ammo: false})) : P.catapult({}), ballista: PR ? rot(PR.make('fl-ball1', {draw: 0.9})) : P.ballista({})}; G.add(MACH.catapult, MACH.ballista);
  const TGT = new T.Group(); G.add(TGT); const ARC = new T.Group(); G.add(ARC); const SHOTM = new T.Group(); G.add(SHOTM); const FLAG = new T.Group(); G.add(FLAG);
  const flagM = new T.Mesh(new T.ConeGeometry(0.45, 1.5, 4), new T.MeshLambertMaterial({color: 0xFFFFFF})); FLAG.add(flagM); FLAG.visible = false;
  const CREW = []; for(let i = 0; i < 3; i++){ const r = bot(i % 2 ? PAL.green : PAL.navy, 'stand'); r.position.set(-2.6 + i * 1.3, 0, 3.4); r.rotation.y = PR ? 0 : Math.PI; G.add(r); CREW.push(r); }
  const ST = {on: false, J: null, D: null, ammo: 'stone', view: 'tune', fly: null, tb: null, arm: 0, saved: null, PS: [], p: null, flagFall: null, bales: [], camP: new T.Vector3(8, 6, 14), camL: new T.Vector3(0, 5, -40), snap: true, fov: 52};
  /* 🐏🗼 fl-s2: these machines go to the wall themselves (FlingdomRoll.html) */
  const AU = GK.AU || {}, ROLL = PR && window.FlingdomRoll ? FlingdomRoll.make({T, K: ctx.K, PR, G, TK, E0, FX: ctx.FX, applyPose: ctx.applyPose, standPose: ctx.standPose, speed: ctx.speed, snd: (c, o) => snd(c, '', o || {}), thump: (f, d, v) => AU.thump && AU.thump(f, d, v), kick: (a, b, c) => ctx.J && ctx.J.kick && ctx.J.kick(a, b, c), hit: (n, s, left) => knocked(n, s, left), bar: (t, u) => bar(t, u)}) : null;
  if(!ROLL) E0.SIEGE.order = E0.SIEGE.order.filter(m => !E0.SIEGE.ROLL[m]);
  /* the DOM: job scroll · rival · wind · dial board · guess rope · big word · Calc card */
  const ui = document.createElement('div'); ui.className = 'fs-play fs-hide'; wrap.appendChild(ui);
  ui.innerHTML = '<div class="fs-job"><span class="t"></span><small class="s"></small><span class="tries"></span></div><div class="fs-rival"><div class="bub"></div><div class="face"></div></div><div class="fs-wind" hidden></div>' +
    '<div class="fs-dials" hidden><div class="fs-tip" hidden></div><div class="row"></div><div class="fs-ammo"></div><div class="fs-go"><div class="fs-btn chalk g" data-sound="pop">🚩 Guess</div><div class="fs-btn go" data-sound="none">🔓 Pull the pin!</div></div></div>' +
    '<div class="fs-guess" hidden><div><span class="q">🚩 Where will it land?</span> <b class="v">80 m</b></div><input type="range" min="0" max="200" step="1" value="80"><div class="row"><div class="fs-btn chalk back">◀ Dials</div><div class="fs-btn ok">✔ Plant the flag</div></div></div>' +
    '<div class="fs-hp" hidden><b></b><i><u></u></i></div><div class="fs-big"></div><div class="fs-calc" hidden></div>';
  const $ = q => ui.querySelector(q), DIALS = $('.fs-dials'), GUESS = $('.fs-guess'), BIG = $('.fs-big'), CALC = $('.fs-calc');
  const FF = () => window.FlingdomFair || null;
  const mini = on => { clearTimeout(ST.miniT); $('.fs-job').classList.toggle('mini', !!on); $('.fs-rival').classList.toggle('mini', !!on); if(!on) ST.miniT = setTimeout(() => mini(true), 4500); };
  const tip = t => { const e = $('.fs-tip'); clearTimeout(ST.tipT); e.hidden = !t; e.textContent = t || ''; if(t) ST.tipT = setTimeout(() => { e.hidden = true; }, 9000); };
  $('.fs-job').onclick = () => mini(!$('.fs-job').classList.contains('mini')); $('.fs-rival .face').onclick = () => mini(false);
  function rival(line){ $('.fs-rival .bub').textContent = line; const F = FF(), f = $('.fs-rival .face'); if(F && F.face && F.PEOPLE && F.PEOPLE.bastia && !f.dataset.ff){ f.dataset.ff = '1'; f.style.background = 'none'; f.style.border = 'none'; f.innerHTML = F.face('bastia', 44); } }
  /* ---- the target of a job ---- */
  function clearT(){ while(TGT.children.length) TGT.remove(TGT.children[0]); ST.bales = []; ST.flagFall = null; }
  function buildT(J){ clearT(); if(ROLL){ ROLL.show(!!J.roll); if(J.roll){ ROLL.build(J, ST.D); return; } } const at = W(J.X, 0, 0);
    if(J.m === 'trebuchet' && PR){ const h = Math.ceil(J.top / 0.7) * 0.7 + 0.01, t = PR.make('fl-haytower1', {h, part: 'tower'}), fl = PR.make('fl-haytower1', {h, part: 'flag'}), fa = t.userData.info.flagAt; t.position.copy(at); fl.position.set(fa[0] - 0.8, fa[1], fa[2]); t.add(fl); TGT.add(t); ST.flagObj = fl;
      const hw = PR.make('fl-haywall1', {n: 8, rows: 2, gate: false}); hw.position.copy(W(J.X + 9, 0, 0)); TGT.add(hw); }
    else if(J.m === 'catapult' && PR){ const top = [0, 1, 2, 3, 4, 5].map(i => [2, i]), hw = PR.make('fl-haywall1', {n: 6, rows: 3, gate: false, skip: top}); hw.position.copy(at); TGT.add(hw);
      ST.bales = hw.userData.info.bales.filter(b => b[0] === 2).map((b, i) => { const g = new T.Group(), k = PR.make('fl-bale1', {seed: 62 + i}); k.position.y = -0.36; g.add(k); g.position.set(at.x + b[2], b[3] + 0.01, at.z); TGT.add(g); return g; }); }
    else if(J.m === 'trebuchet'){ const t = P.bastiaTower({h: J.top}); t.position.copy(at); TGT.add(t); ST.flagObj = t.children.find(c => c.geometry && c.geometry.type === 'PlaneGeometry'); const hw = P.hayWall({n: 8, rows: 2, gate: false}); hw.position.copy(W(J.X + 9, 0, 0)); TGT.add(hw); }
    else if(J.m === 'catapult'){ const hw = P.hayWall({n: 6, rows: 3, gate: false}); hw.position.copy(at); TGT.add(hw); ST.bales = hw.children.filter(c => c.position.y > 1.6 && c.geometry && c.geometry.type === 'BoxGeometry'); }
    else if(PR){ const rows = 9, skip = [], hole = (r, i) => { const x = (i - 3) * 1.25 + (r % 2 ? 0.62 : 0), y = 0.35 + r * 0.7; return Math.abs(x) < 1.3 && Math.abs(y - J.winZ) < (J.hi - J.lo) / 2 + 0.2; };
      for(let r = 0; r < rows; r++) for(let i = 0; i < 7; i++) if(hole(r, i)) skip.push([r, i]);
      const g = PR.make('fl-haywall1', {n: 7, rows, gate: false, skip}); g.position.copy(at); g.position.x += 0.31; TGT.add(g);
      const fr = new T.Mesh(new T.TorusGeometry(1.25, 0.09, 6, 24), new T.MeshBasicMaterial({color: PAL.gold})); fr.position.set(-0.31, J.winZ, 0.45); fr.scale.y = (J.hi - J.lo) / 2.5; g.add(fr); }
    else { const g = new T.Group(); g.position.copy(at); TGT.add(g); const rows = 9;
      for(let r = 0; r < rows; r++) for(let i = 0; i < 7; i++){ const x = (i - 3) * 1.25 + (r % 2 ? 0.62 : 0), y = 0.35 + r * 0.7; if(Math.abs(x) < 1.3 && Math.abs(y - J.winZ) < (J.hi - J.lo) / 2 + 0.2) continue;
        const b = new T.Mesh(new T.BoxGeometry(1.2, 0.68, 0.8), new T.MeshLambertMaterial({color: (i + r) % 3 ? PAL.hay : PAL.hayD})); b.position.set(x, y, 0); g.add(b); }
      const fr = new T.Mesh(new T.TorusGeometry(1.25, 0.09, 6, 24), new T.MeshBasicMaterial({color: PAL.gold})); fr.position.set(0, J.winZ, 0.45); fr.scale.y = (J.hi - J.lo) / 2.5; g.add(fr); }
    const mk = new T.Mesh(new T.BoxGeometry(1.4, 0.6, 0.1), new T.MeshLambertMaterial({color: 0xFFF6DA})); mk.position.copy(W(J.X - 3, 9, 1.2)); TGT.add(mk); }
  function showMachine(m, armU){ CREW.forEach(r => { r.visible = !(ST.J && ST.J.roll); }); if(ST.tb) G.remove(ST.tb); ST.tb = null; MACH.catapult.visible = m === 'catapult'; MACH.ballista.visible = m === 'ballista';
    if(m === 'trebuchet'){ ST.tb = PR ? rot(PR.make('fl-treb1', {kg: ST.D ? ST.D.M : 200, sling: ST.D ? ST.D.L : 2, arm: armU || 0, ammo: ST.ammo})) : P.trebuchet({M: ST.D ? ST.D.M : 200, L: ST.D ? ST.D.L : 2, arm: armU || 0, ammo: ST.ammo}); G.add(ST.tb); } }
  /* ---- the arc (🌱 live · 🐣 after the guess) ---- */
  function arc(on){ while(ARC.children.length) ARC.remove(ARC.children[0]); if(ST.J && ST.J.roll) on = false; if(ctx.FX && (!on || !ST.J)) ctx.FX.aim(null); if(!on || !ST.J) return; const s = E0.siegeShot(ST.J, ST.D, ST.ammo);
    if(ctx.FX && ctx.FX.aim(s.P.pts.filter(q => q.x <= ST.J.face + 0.3).map(q => W(q.x, q.y, Math.max(0, q.z))))) return;   /* 🎪 fl-fx1 one flowing line, not 60 balls */
    const m = new T.MeshBasicMaterial({color: 0x43C57A}), geo = new T.SphereGeometry(0.32, 8, 6);
    for(let i = 2; i < s.P.pts.length; i += 2){ const q = s.P.pts[i]; if(q.x > ST.J.face + 0.3) break; const b = new T.Mesh(geo, m); b.position.copy(W(q.x, q.y, q.z)); ARC.add(b); } }
  /* ---- the dial board ---- */
  const fmt = (d, v) => d.pct ? Math.round(v * 100) + ' %' : (Math.round(v * 100) / 100) + ' ' + d.u;
  const seen = () => E0.SIEGE.arc[ST.lv] === 'live' || (E0.SIEGE.arc[ST.lv] === 'after' && ST.guess != null);
  function dials(J, kidOn){ const DD = E0.SIEGE.DIALS[J.m], row = $('.fs-dials .row'); row.style.setProperty('--n', DD.length);
    row.innerHTML = DD.map(d => '<div class="fs-dial" data-k="' + d.k + '"><div class="ic">' + d.icon + '</div><div class="v">' + fmt(d, ST.D[d.k]) + '</div><div class="n">' + d.name + '</div><div class="knob"><i style="width:' + Math.round((ST.D[d.k] - d.min) / (d.max - d.min) * 100) + '%"></i></div>' +
      (kidOn ? '<div class="pm"><button data-d="-1" data-sound="key">−</button><button data-d="1" data-sound="key">+</button></div>' : '') + '</div>').join('');
    const am = E0.SIEGE.AMMO[J.m] || [], A = SGK.AMMO; if(J.roll) $('.fs-ammo').innerHTML = (seen() && J.m !== 'ram' ? [] : E0.rollFacts(J)).map(f => '<span class="fact">' + f[0] + ' ' + f[1] + '</span>').join('') + (seen() ? E0.rollRead(J, ST.D).map(f => '<span class="' + (f[2] ? 'yes' : 'no') + '">' + f[0] + ' ' + f[1] + (f[3] ? ' <b>' + f[3] + '</b>' : f[2] ? ' ✓' : ' ✗') + '</span>').join('') : ''); else $('.fs-ammo').innerHTML = am.length > 1 ? am.map(a => '<button class="' + (a === ST.ammo ? 'on' : '') + '" data-a="' + a + '" data-sound="pop"' + (kidOn ? '' : ' disabled') + '>' + A[a].icon + ' ' + A[a].m + ' kg</button>').join('') : '<span>🏹 spear 3 kg</span>';
    if(kidOn){ row.querySelectorAll('.pm button').forEach(b => b.onclick = () => { mini(true); tip(''); const k = b.closest('.fs-dial').dataset.k, d = DD.find(x => x.k === k); ST.D[k] = clamp(+(ST.D[k] + (+b.dataset.d) * d.step).toFixed(2), d.min, d.max); GK.AU && GK.AU.tick && GK.AU.tick(); refresh(); });
      $('.fs-ammo').querySelectorAll('button').forEach(b => b.onclick = () => { ST.ammo = b.dataset.a; refresh(); }); } }
  function refresh(){ const J = ST.J; if(!J) return; dials(J, ST.kidOn); showMachine(J.m, 0); if(J.roll) ROLL.tune(ST.D); arc(seen()); goBtn(); }
  /* what each machine that goes there itself calls things: u = unit of the guess · go = the button · verb = the card · ask + r = the guess (min, max, step, start) · need = the number of the job · head = the chalkboard */
  const RT = {ram: {u: '', go: '🐏 Swing it!', verb: 'swing!', ask: '🚩 How hard is one hit?', r: [1, 15, 0.2, 5], fix: 1, need: J => J.n + ' hits', lab: J => 'gate ' + J.S, head: s => '💥 ' + s.per.toFixed(1)},
    tower: {u: '°', go: '🗼 Heave-ho!', verb: 'pull!', ask: '🚩 How steep a hill can it stand on?', r: [5, 45, 1, 15], fix: 0, need: J => J.deg + '° hill', lab: J => J.deg + '° hill', head: s => '📐 ' + s.at.toFixed(0) + '°'},
    shield: {u: ' s', go: '🛡️ Push!', verb: 'push!', ask: '🚩 How long will the walk take?', r: [2, 20, 0.2, 5], fix: 1, need: J => J.T + ' s of sand', lab: J => J.ball + ' kg mud', head: s => '⏳ ' + s.at.toFixed(1) + ' s'},
    bridge: {u: ' kg', go: '🌉 Lift it!', verb: 'lift!', ask: '🚩 How much can it hold?', r: [50, 1200, 10, 200], fix: 0, need: J => J.gap + ' m moat', lab: J => J.gap + ' m moat', head: s => '🛒 ' + s.at + ' kg'}};
  const gu = J => RT[J.m] ? RT[J.m].u : ' m';
  function goBtn(){ const need = ST.J.guess && ST.guess == null, g = $('.fs-go .g'), go = $('.fs-go .go'); g.hidden = !ST.J.guess; g.textContent = ST.guess == null ? '🚩 Guess' : '🚩 ' + ST.guess + gu(ST.J); go.classList.toggle('off', need); go.textContent = need ? '🚩 Guess first' : RT[ST.J.m] ? RT[ST.J.m].go : ST.J.m === 'ballista' ? '🔓 Loose!' : '🔓 Pull the pin!'; }
  /* 🚩 the guess of a rolling machine: 🐏 how hard is one hit · 🗼 how steep a hill can it stand on */
  function rollGuess(){ mini(true); const J = ST.J, inp = GUESS.querySelector('input'), Q = RT[J.m], v = GUESS.querySelector('.v'), q = GUESS.querySelector('.q'), put = () => { v.textContent = (+inp.value).toFixed(Q.fix) + Q.u; }; inp.min = Q.r[0]; inp.max = Q.r[1]; inp.step = Q.r[2]; inp.value = ST.guess != null ? ST.guess : Q.r[3]; q.textContent = Q.ask; put();
    DIALS.hidden = true; GUESS.hidden = false; inp.oninput = put; GUESS.querySelector('.back').onclick = () => { GUESS.hidden = true; DIALS.hidden = false; }; GUESS.querySelector('.ok').onclick = () => { ST.guess = +inp.value; GUESS.hidden = true; DIALS.hidden = false; refresh(); }; }
  function openGuess(){ if(ST.J.roll) return rollGuess(); GUESS.querySelector('.q').textContent = '🚩 Where will it land?'; GUESS.querySelector('input').min = 0; GUESS.querySelector('input').step = 1; const J = ST.J, f = E0.SIEGE.far[J.m].hardcore, mx = Math.round(f[1] * 1.6), inp = GUESS.querySelector('input'); inp.max = mx; inp.value = ST.guess != null ? ST.guess : J.X; GUESS.querySelector('.v').textContent = inp.value + ' m';
    DIALS.hidden = true; GUESS.hidden = false; FLAG.visible = true; FLAG.position.copy(W(+inp.value, 0, 0.75)); ST.view = 'guess';
    inp.oninput = () => { GUESS.querySelector('.v').textContent = inp.value + ' m'; FLAG.position.copy(W(+inp.value, 0, 0.75)); };
    GUESS.querySelector('.back').onclick = () => { GUESS.hidden = true; DIALS.hidden = false; ST.view = 'tune'; FLAG.visible = ST.guess != null; if(ST.guess != null) FLAG.position.copy(W(ST.guess, 0, 0.75)); };
    GUESS.querySelector('.ok').onclick = () => { ST.guess = +inp.value; GUESS.hidden = true; DIALS.hidden = false; ST.view = 'tune'; refresh(); }; }
  /* ---- the launch: arm swings (🏰) · flight at kid speed · hit effects ---- */
  function hp(on, left, of){ const e = $('.fs-hp'); e.hidden = !on; if(on){ e.querySelector('b').textContent = '🚪 ' + (Math.round(left * 10) / 10) + ' of ' + of; e.querySelector('u').style.width = Math.round(left / of * 100) + '%'; } }
  function bar(t, u){ const e = $('.fs-hp'); e.hidden = t == null; if(t != null){ e.querySelector('b').textContent = t; const w = e.querySelector('u'); w.style.width = Math.round(u * 100) + '%'; w.style.background = '#FFC83D'; } }
  function knocked(n, s, left){ hp(true, left, ST.J.S); big('💥 ' + s.per.toFixed(1) + (s.n > 1 ? '  ·  hit ' + n : ''), s.why === 'pies' ? 'miss' : 'hit'); clearTimeout(ST.bigT); wait(520).then(() => { if(ROLL.state.ev) BIG.className = 'fs-big'; }); }
  async function rollLaunch(ok){ const J = ST.J, s = E0.siegeShot(J, ST.D); J.D = Object.assign({}, ST.D); DIALS.hidden = true; GUESS.hidden = true; tip(''); mini(true); ST.view = 'fly'; if(J.m === 'ram') hp(true, J.S, J.S); await ROLL.play(J, s); if(!ok()) return null; ST.view = 'land'; hp(false); if(s.hit){ ctx.crowd && ctx.crowd(0.8); AU.chime && AU.chime(4); } return s; }
  async function launch(ok){ if(ST.J.roll) return rollLaunch(ok); const J = ST.J, s = E0.siegeShot(J, ST.D, ST.ammo); DIALS.hidden = true; GUESS.hidden = true; arc(false);
    if(J.m === 'trebuchet'){ for(let u = 0; u <= 1; u += 0.08){ showMachine('trebuchet', u * 0.6); await wait(16); if(!ok()) return null; } }
    if(!snd(J.m === 'ballista' ? 'bow.shot' : 'wood.big', '', {v: .8})) GK.AU && GK.AU.whoosh && GK.AU.whoosh(0.8, 0.3); while(SHOTM.children.length) SHOTM.remove(SHOTM.children[0]); const am = new T.Group(); SHOTM.add(am);
    if(J.m === 'ballista'){ const sp = new T.Mesh(new T.BoxGeometry(0.08, 0.08, 2.2), new T.MeshLambertMaterial({color: PAL.woodD})); am.add(sp); } else ammoIn(ST.ammo, am);
    let end = s.hit ? (s.c ? s.c.t : s.P.land.t) : s.c && s.c.z >= 0 ? s.c.t : s.P.land ? s.P.land.t : 3; if(J.m === 'catapult' && s.hit && !(s.c && s.c.z >= 0)) end = s.P.land.t;
    ST.fly = {s, t: 0, end, am, sp: J.m === 'ballista' ? 0.45 : 1.6}; ST.view = 'fly'; if(ctx.FX){ const p0 = s.P.pts[0]; ctx.FX.launch(W(p0.x, p0.y, Math.max(0.5, p0.z))); ST.fly.fx = ctx.FX.fly(s.P.pts.filter(q => q.t <= end + 0.05), {map: q => W(q.x, q.y, Math.max(0, q.z)), w: J.m === 'ballista' ? 0.35 : 0.8, style: 'stone', cols: ['#FFF3D6', '#D9A35C', '#FFF3D6'], life: 0.9, seed: 0.05}); }
    if(J.m === 'trebuchet') (async () => { for(let u = 0.6; u <= 1.001; u += 0.1){ showMachine('trebuchet', u); await wait(16); } })();
    await new Promise(r => { ST.fly.res = r; }); if(!ok()) return null; ST.view = 'land'; if(ctx.FX) ctx.FX.boom(ST.fly.am.position, s.hit);
    if(s.hit){ if(J.m === 'trebuchet' && ST.flagObj) ST.flagFall = {o: ST.flagObj, t: 0}; if(J.m === 'catapult') ST.bales.forEach((b, i) => { b.userData.fall = {t: -i * 0.04, vx: (Math.random() - 0.5) * 2, vz: -2 - Math.random() * 2, vy: 2 + Math.random()}; });
      snd(J.m === 'ballista' ? 'arrow.hit' : 'land.big', '', {v: .9}); ctx.crowd && ctx.crowd(0.8); GK.AU && GK.AU.chime && GK.AU.chime(4); }
    else { if(!snd('land.big')) GK.AU && GK.AU.thud && GK.AU.thud(0.5); }
    return s; }
  /* ---- per frame: flight, falling flag / bales, crew, camera ---- */
  function frame(dt){ if(!ST.on) return; const J = ST.J, F = ST.fly;
    if(F && F.res){ F.t += dt * F.sp * (ctx.speed ? Math.min(3, ctx.speed()) : 1); const q = TK.at(F.s.P.pts, Math.min(F.t, F.end)); F.am.position.copy(W(q.x, q.y, Math.max(0, q.z))); F.am.rotation.x += dt * 6; if(F.fx) ctx.FX.head(F.fx, F.t);
      if(J && J.m === 'ballista'){ const q2 = TK.at(F.s.P.pts, Math.min(F.t + 0.02, F.end)); F.am.lookAt(W(q2.x, q2.y, q2.z)); }
      if(F.t >= F.end){ const r = F.res; F.res = null; r(); } }
    if(ST.flagFall){ const f = ST.flagFall; f.t += dt; f.o.position.y -= dt * (1 + f.t * 6); f.o.rotation.z += dt * 3; f.o.position.x += dt * 1.2; if(f.o.position.y < 0.3) ST.flagFall = null; }
    ST.bales.forEach(b => { const u = b.userData.fall; if(!u) return; u.t += dt; if(u.t < 0) return; b.position.x += u.vx * dt; b.position.z += u.vz * dt; b.position.y = Math.max(0.35, b.position.y + u.vy * dt); u.vy -= 9.8 * dt; b.rotation.x += dt * 2; if(b.position.y <= 0.35 && u.vy < 0){ u.vx *= 0.9; u.vz *= 0.9; } });
    CREW.forEach((r, i) => { const yay = ST.view === 'land' && ST.lastHit; if(r.userData.act){ r.userData.act(yay ? 'cheer' : 'stand', performance.now() / 1000 + i * 0.37); return; } r.position.y = yay ? Math.abs(Math.sin(performance.now() / 160 + i)) * 0.3 : 0; });
    if(ROLL && J && J.roll){ ROLL.kid(ST.p); ROLL.frame(dt); }
    const p = J && J.roll ? null : ST.p && ST.p.A; if(p && ctx.applyPose && ctx.standPose) ctx.applyPose(p, ctx.standPose(), dt, 8);
    (ST.PS || []).forEach(q => { if(q !== ST.p && q.A && ctx.applyPose && ctx.standPose){ ctx.applyPose(q.A, ctx.standPose(), dt, 8); if(J && J.m === 'bridge'){ q.A.root.position.y += 1.17; q.A.root.updateMatrixWorld(true); } } });
    camera(dt); }
  function camera(dt){ const port = wrap.clientHeight > wrap.clientWidth, J = ST.J, X = J ? J.X : 100; let P0, L0; if(J && J.roll && ROLL){ const V = ROLL.view(ST.view, port); if(!V) return; const k = ST.snap ? 1 : 1 - Math.exp(-dt * 3.4); ST.snap = false; ST.camP.lerp(V.p, k); ST.camL.lerp(V.l, k); ST.fov += (V.fov - ST.fov) * k; cam.position.copy(ST.camP); cam.lookAt(ST.camL); return; }
    if(ST.view === 'fly' && ST.fly){ const a = ST.fly.am.position; P0 = a.clone().add(new T.Vector3(port ? 7 : 9, 3, 14)); L0 = a.clone().add(new T.Vector3(0, 0, -10)); }
    else if(ST.view === 'land' || ST.view === 'calc'){ const at = W(X, 0, 0); P0 = at.clone().add(new T.Vector3(port ? 10 : 14, port ? 7 : 6, port ? 26 : 20)); L0 = at.clone().add(new T.Vector3(0, (J && J.top || 4) * 0.5, 0)); }
    else if(ST.view === 'guess'){ if(port){ P0 = new T.Vector3(6, 16 + X * 0.12, 24); L0 = W(X * 0.62, 0, 2); } else { P0 = W(X * 0.5, 14 + X * 0.62, 10 + X * 0.16); L0 = W(X * 0.5, 0, 3); } }
    else if(J && J.m === 'catapult'){ P0 = new T.Vector3(port ? 4 : 6, port ? 5 : 4, port ? 11 : 9); L0 = W(X * 0.6, 0, 1.5); }
    else if(J && J.m === 'ballista'){ P0 = new T.Vector3(port ? 2.6 : 4, 3.2, port ? 8 : 7); L0 = W(X, 0, J.winZ || 3); }
    else { P0 = port ? new T.Vector3(4, 5, 22) : new T.Vector3(9, 6, 19); L0 = port ? new T.Vector3(-1, 1, -30) : new T.Vector3(-6, 9, -45); }
    const k = ST.snap ? 1 : 1 - Math.exp(-dt * (ST.view === 'fly' ? 6 : 3)); ST.snap = false; ST.camP.lerp(P0, k); ST.camL.lerp(L0, k); cam.position.copy(ST.camP); cam.lookAt(ST.camL); ST.fov = port ? 58 : 46; }
  /* ---- show / hide the yard (the Field's stadium hides while we are in the Siege Yard) ---- */
  function show(on){ on = !!on; if(on === ST.on) return; ST.on = on; G.visible = on; ui.classList.toggle('fs-hide', !on);
    if(on){ ST.saved = {bg: scene.background, fog: scene.fog, kids: scene.children.filter(c => c !== G && !c.isLight).map(c => [c, c.visible])}; ST.saved.kids.forEach(([c]) => { c.visible = false; });
      scene.background = new T.Color(0xA8DBF5); scene.fog = new T.Fog(0xA8DBF5, 160, 460); ST.snap = true; }
    else if(ST.saved){ ST.saved.kids.forEach(([c, v]) => { c.visible = v; }); scene.background = ST.saved.bg; scene.fog = ST.saved.fog; ST.saved = null; ST.fly = null; clearT(); arc(false); FLAG.visible = false; ROLL && ROLL.show(false); hp(false); (ST.PS || []).forEach(q => { if(q.A) q.A.root.visible = false; }); } }
  function standCrew(PS, p, roll){ let w = 0; PS.forEach((q, i) => { if(!q.A) return; q.A.root.visible = true; if(q === p){ q.A.root.position.set(2.4, 0, 1.2); q.A.root.rotation.y = Math.PI * 0.85; } else if(roll){ if(roll === 'bridge') q.A.root.position.set(3.7, 0, 3.2 + w++ * 1.1); /* on the bank */ else q.A.root.position.set(3.3 + w++ * 1.0, 0, 1.6); q.A.root.rotation.y = Math.PI * 1.2; }   /* 🐏🗼 the ones who wait stand beside the machine, in the picture */ else { q.A.root.position.set(4.2 + i * 1.1, 0, 3.6); q.A.root.rotation.y = Math.PI * 1.1; } }); }
  const WHAT = {shield: ['Walk the crew through the mud to the gold line', 'Nobody walks through MY mud!', '🏁 Safe and clean!', '🏁 The whole crew made it!'], bridge: ['Get the pumpkin cart over the moat', 'Good luck jumping THAT!', '🎃 Safe across!', '🎃 The pumpkins are across!'],
    trebuchet: ['Knock the flag off Dame Bastia\'s tower', 'No stone reaches MY tower!', '🚩 The flag fell!', '🚩 The flag fell!'], catapult: ['Knock the top bales off the hay wall', 'My wall stands forever!', '🌾 Down they come!', '🌾 The bales tumbled!'], ballista: ['Shoot a spear through the gold window', 'Nobody fits a spear through THAT!', '🎯 Through!', '🎯 Through the window!'],
    ram: ['Open the gate, but keep the pies up there', 'My gate stands every knock! And mind my pies!', '🚪 The gate is open!', '🚪 The gate is open!'], tower: ['Roll the tower up the hill to the wall', 'Nothing rolls up MY hill!', '🏁 Over the wall!', '🏁 The flag is on the wall!']};
  function setJob(J, lv, p){ if(ROLL) ROLL.kid(p); ST.J = J; ST.lv = lv; ST.D = E0.siegeDials(J.m); ST.ammo = J.ammo; ST.guess = null; ST.view = 'tune'; ST.snap = true; ST.lastHit = false; FLAG.visible = false; buildT(J); showMachine(J.m, 0);
    const name = E0.SIEGE.NAME[J.m], what = WHAT[J.m][0], need = RT[J.m] ? RT[J.m].need(J) : J.X + ' m', go = RT[J.m] ? RT[J.m].verb : 'pull the pin!';
    $('.fs-job .t').innerHTML = '<b><span class="n">' + name + '</span><span class="w"> · ' + esc(what) + '</span></b><span class="d"> · </span>' + need; mini(false); $('.fs-job .s').textContent = (J.guess ? 'Turn the dials, plant your 🚩 guess, then ' + go : 'Turn the dials, then ' + go);
    const w = $('.fs-wind'); w.hidden = !J.ws; if(J.ws) w.textContent = '🌬️ ' + (lv === 'hardcore' ? '?' : J.ws.toFixed(1) + ' m/s') + ' ' + (J.wind.x < -0.3 ? '⬅ head wind' : J.wind.x > 0.3 ? '➡ tail wind' : '↕ side');
    rival(WHAT[J.m][1]); }
  function tries(n, of){ $('.fs-job .tries').textContent = '🎯'.repeat(Math.max(0, of - n)) + '·'.repeat(Math.max(0, n)); }
  function big(t, cls){ BIG.textContent = t; BIG.className = 'fs-big on ' + (cls || ''); }
  async function calcCard(J, s, rec, last, ok){ const C = E0.siegeCalc(J, s, ST.lv), A = s.hit ? WHAT[J.m][3] : E0.siegeWhy[s.why] || 'Missed!';
    const gl = ST.guess != null ? (() => { const d = Math.round(s.at - ST.guess); if(J.roll) return 'Your 🚩 ' + ST.guess + gu(J) + ' was ' + (Math.abs(s.at - ST.guess) <= s.at * 0.05 ? 'spot on! ⭐⭐⭐' : (Math.abs(s.at - ST.guess)).toFixed(J.m === 'bridge' ? 0 : 1) + gu(J) + (s.at > ST.guess ? ' too low' : ' too high')) + '.'; return 'Your 🚩 ' + ST.guess + ' m was ' + (Math.abs(d) <= Math.max(1, s.at * 0.05) ? 'spot on! ⭐⭐⭐' : d > 0 ? d + ' m short' : -d + ' m long') + '.'; })() : '';
    CALC.innerHTML = '<div class="tq">🔧</div><h3>🧮 Tinker\'s chalkboard <span style="font-size:.8rem;color:#fff">' + (RT[J.m] ? RT[J.m].head(s) : J.m === 'ballista' ? '🏹 ' + (s.cz == null ? '—' : s.cz.toFixed(1) + ' m high') : '📏 ' + Math.round(s.at) + ' m') + '</span><em>EN · ไทย</em></h3><div class="f">' + C.formula + '</div><ol>' +
      C.lines.map(l => '<li>' + esc(l).replace(/= ([\d.]+ (m\/s|J|m))/g, '= <b>$1</b>') + '</li>').join('') + '</ol><div class="th">' + C.th + '</div><div class="res"><span class="stars">' + (rec ? '★'.repeat(rec.stars) + '☆'.repeat(3 - rec.stars) : '') + '</span><span class="gap">' + A + ' ' + gl + '</span></div>' +
      '<span class="tap">' + (last ? '👆 tap to go on' : '👆 tap to try again') + '</span>';
    CALC.hidden = false; ST.view = 'calc'; await new Promise(r => { let d = false; const go = () => { if(d) return; d = true; CALC.onclick = null; r(); }; CALC.onclick = go; wait(window.FL_AUTO ? 700 : ST.p && ST.p.bot ? 2600 : 60000).then(go); }); CALC.hidden = true; }
  /* ---- one player's job ---- */
  const lab = J => RT[J.m] ? RT[J.m].lab(J) : J.X + ' m';
  async function playJob(J, p, ok){ const kid = !p.bot && !window.FL_AUTO, shots = []; let guess = null; ST.p = p; standCrew(ST.PS, p, J.roll && J.m); setJob(J, ST.lv, p);
    for(let t = 0; t < J.tries; t++){ if(!ok()) return null; tries(t, J.tries); ST.view = 'tune'; ST.snap = t === 0; ST.kidOn = kid; if(t && !J.roll){ FLAG.visible = ST.guess != null; } refresh(); DIALS.hidden = false; BIG.className = 'fs-big';
      if(kid){ tip(t === 0 ? (E0.siegeLesson[J.m] || '') : ''); const g = $('.fs-go .g'), go = $('.fs-go .go'); g.onclick = () => openGuess();
        await new Promise(r => { go.onclick = () => { if(ST.J.guess && ST.guess == null){ openGuess(); return; } r(); }; }); tip(''); mini(true); }
      else { const B = E0.siegeBot(J, ST.lv, p.seed || 7, t); const DD = E0.SIEGE.DIALS[J.m]; for(const d of DD){ ST.D[d.k] = B.D[d.k]; refresh(); await wait(window.FL_AUTO ? 60 : 380); if(!ok()) return null; }
        if(J.guess && t === 0){ ST.guess = B.guess; FLAG.visible = !J.roll; FLAG.position.copy(W(ST.guess, 0, 0.75)); refresh(); await wait(window.FL_AUTO ? 60 : 500); } }
      if(t === 0) guess = ST.guess; const s = await launch(ok); if(!s) return null; shots.push(s); ST.lastHit = s.hit; ctx.on && ctx.on('launch', {p, J, s});
      big(s.hit ? WHAT[J.m][2] : (E0.siegeWhy[s.why] || 'Missed!'), s.hit ? 'hit' : 'miss'); await wait(1100); if(!ok()) return null; BIG.className = 'fs-big';
      const last = s.hit || t === J.tries - 1, rec = last ? E0.siegeRec(J, shots, guess) : null; await calcCard(J, s, rec, last, ok); if(!ok()) return null;
      if(s.hit) break; if(!J.roll) buildT(J); while(SHOTM.children.length) SHOTM.remove(SHOTM.children[0]); }
    tries(shots.length, J.tries); return E0.siegeRec(J, shots, guess); }
  /* ---- the run: n jobs, every player does each job in turn ---- */
  async function run(C, PS, ok){ ST.PS = PS; ST.lv = C.level; show(true); const n = C.size || 3, base = (C.seed || 5) | 0; PS.forEach(p => { p.jobs = []; });
    for(let i = 0; i < n; i++){ const wk = Math.floor((C.day || 0) / 7), J = C.day ? E0.siegeJob(C.level, i, wk + 3, E0.SIEGE.order[wk % E0.SIEGE.order.length]) : E0.siegeJob(C.level, i, base + 3);   /* 🌟 fl-d1: every Sunday the next machine, the same for the whole family */  for(const p of PS){ if(!ok()) return false; C.on('turn', {p, n: i, k: 'siegelab'}); ctx.strip && ctx.strip();
        const sub = '🧪 job ' + (i + 1) + ' of ' + n + ' · ' + E0.SIEGE.NAME[J.m] + ' · ' + lab(J); if(ctx.turnCard) ctx.turnCard(p, 'steps up to the machine!', sub);
        const rec = await playJob(J, p, ok); if(!rec) return false; p.jobs.push(rec); C.on('job', {p, r: rec, n: i}); ctx.strip && ctx.strip(); } }
    return true; }
  /* 🧪 pictures: job i on level lv · view 'tune' | 'guess' | 'fly' | 'calc' */
  function peek(lv, i, view, o){ o = o || {}; show(true); ST.lv = lv; const J = E0.siegeJob(lv, i || 0, o.seed || 8, o.m || ['trebuchet', 'catapult', 'ballista'][(i || 0) % 3]), p = {name: 'Mia', em: '🧒', A: o.A || null}; ST.PS = o.A ? [p] : []; ST.p = p; if(o.A) standCrew([p], p); setJob(J, lv, p); ST.kidOn = true;
    if(o.D) Object.assign(ST.D, o.D); if(o.guess != null) ST.guess = o.guess; refresh(); DIALS.hidden = view === 'guess' || view === 'calc' || view === 'fly'; tries(0, J.tries); CALC.hidden = true; BIG.className = 'fs-big';
    GUESS.hidden = true; tip(view === 'tune' ? E0.siegeLesson[J.m] : ''); if(view === 'guess') openGuess();
    if(J.roll){ if(view === 'fly') rollLaunch(() => true); return {J, D: ST.D}; }
    if(view === 'fly' || view === 'calc'){ const s = E0.siegeShot(J, ST.D, ST.ammo); while(SHOTM.children.length) SHOTM.remove(SHOTM.children[0]); const am = new T.Group(); SHOTM.add(am); ammoIn(ST.ammo, am);
      const tt = view === 'fly' ? (s.c ? s.c.t : s.P.land.t) * 0.55 : (s.c ? s.c.t : s.P.land.t), q = TK.at(s.P.pts, tt); am.position.copy(W(q.x, q.y, Math.max(0, q.z))); ST.fly = {am, s, t: tt, end: tt}; arc(false); showMachine(J.m, 1);
      ST.view = view === 'fly' ? 'fly' : 'land'; ST.lastHit = s.hit; if(view === 'calc'){ calcCard(J, s, E0.siegeRec(J, [s], ST.guess), true, () => true); ST.view = 'calc'; } }
    ST.snap = true; return {J, D: ST.D}; }
  return {run, frame, show, peek, roll: ROLL, fov: () => ST.fov, get state(){ return ST; }, get on(){ return ST.on; }}; }
const api = {parts, look, make, PAL, version: 'fl-s1b'};
if(typeof window !== 'undefined') window.FlingdomSiege = api;
})();
