// 🗂️ FAMILY rc START — 🤖 Rust City (Pinball 3D's 2nd machine, c3-pb6b → 🧊 3d-rc1): Bolt the charging robot · city tram · tower crane · wind turbine · pigeon · 12 sleepy helper bots · ⛑️ hard hat for the Avatar
//   ⚠️ sizes are TABLE CENTIMETRES (1 unit = 1 cm, like lv) except rc-hat1 (head space: head ball r 0.3 at the origin, = ThreeChibi HEAD gear). Front +z, standing on y 0. Toy look: painted rust (no textures), chrome + yellow + teal.
//   🎬 moving parts = named child meshes (x.extra, flat under the group) · clips: PR.LIB.get(code).play(g, clip, t) (t = seconds; every call starts from the rest pose, so clips never pile up) · crane: PR.LIB.get('rc-crane1').pose(g, {yaw, out, drop})
//   ⛑️ hard hat: CH.SLOTS.head.hardhat = PR.LIB.get('rc-hat1').chibi → load.head = 'hardhat' (chibi + Tripo base: same head gear holder)
window.ThreeProps.family('rc', P => {
  const T = P.T, M = (...a) => P.M0(...a), PI = Math.PI, TAU = PI * 2, C = h => new T.Color(h), G = P.G;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hs = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
  const RC = {yel: '#F2C230', teal: '#3E8C8A', cream: '#EFE6CF', chrome: '#DCE2E8', steel: '#5E6A74', dark: '#2A2E36', glass: '#2C4A6E', rust: '#B8602E', rustD: '#8A3E1E', eye: '#7FF0FF', bulb: '#FFD45A'};
  /* 🎨 painted rust: soft blotches (k = how big, amt 0–1) + drips under a top edge (o.top) + a light speckle — toy paint, never a texture */
  const rust = (hex, o) => { o = o || {}; const base = C(hex), R1 = C(RC.rustD), R2 = C(RC.rust), c = new T.Color(), k = o.k || 1.4, amt = o.amt == null ? 1 : o.amt;
    return (x, y, z, nx, ny, nz) => { c.copy(base); if(o.band && y >= o.band[0] && y <= o.band[1]) c.set(o.band[2]);
      const n = Math.sin(x * k * 1.7 + z * k * 1.1 + 1.3) * Math.sin(y * k * 1.3 - x * k * 0.6 + 0.4) + 0.6 * Math.sin(z * k * 2.9 - y * k * 2.1 + x * 0.7);
      if(amt > 0 && n > 1.15 - 0.4 * amt) c.lerp(n > 1.35 - 0.2 * amt ? R1 : R2, 0.7);
      if(o.top != null && y < o.top && y > o.top - (o.drip || 1.2) && Math.sin(x * 7.3 + z * 6.1) > 0.9) c.lerp(R2, 0.6 * (1 - (o.top - y) / (o.drip || 1.2)));
      if(o.foot && y < o.foot) c.lerp(R1, 0.45 * (1 - y / o.foot));
      c.offsetHSL(0, 0, (hs(Math.round(x * 5), Math.round(y * 5), Math.round(z * 5)) - 0.5) * 0.06); return c; }; };
  const flat = h => () => C(h);
  const bld = () => new P.K.Bld();
  /* a moving part: its own Bld mesh, built round its pivot, hung flat under the group at x.M(pivot) */
  const part = (x, name, at, fn) => { const b = bld(); fn(b); const m = b.mesh(); m.name = name; x.extra(m, at); return m; };
  /* a lit bit (eyes, bulb, lamps): own MeshBasicMaterial per model (a game recolours one bot, not all), no ink */
  const lit = (geo, hex, name) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({color: hex})); m.name = name; m.userData.ink = false; m.userData.base = hex; return m; };
  const glue = (parent, m, at) => { m.applyMatrix4(at); parent.add(m); return m; };
  const merge = gs => { const g = P.merge(gs); g.computeVertexNormals(); return g; };
  const at = (g, ...a) => { const q = g.clone(); q.applyMatrix4(M(...a)); return q; };
  /* ⚡ the bolt mark (Bolt's belly · Sparky's battery) — flat extrude, front = +z */
  const BOLTG = (() => { const s = new T.Shape(); [[-0.1, 0.38], [0.17, 0.38], [0.03, 0.06], [0.2, 0.06], [-0.13, -0.4], [-0.01, -0.07], [-0.19, -0.07]].forEach(([px, py], i) => i ? s.lineTo(px, py) : s.moveTo(px, py));
    const g = new T.ExtrudeGeometry(s, {depth: 0.08, bevelEnabled: false}); g.translate(0, 0, -0.04); return g; })();
  /* 🎬 clips run from the rest pose: rest(g) keeps every named piece's first transform, reset(g) puts it back */
  const rest = g => { if(!g.userData.rest){ const R = g.userData.rest = []; g.traverse(o => { if(o !== g && (o.name || o.parent === g)) R.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]); }); }
    g.userData.rest.forEach(([o, p, q, s, v]) => { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); o.visible = v; if(o.material && o.userData.base) o.material.color.set(o.userData.base); }); return g; };
  const lift = (g, dy) => g.children.forEach(o => { o.position.y += dy; });
  const by = (g, n) => g.getObjectByName(n);
  /* a square bar from p0 to p1 (lattice, ties, arms) */
  const UP = new T.Vector3(0, 1, 0), QQ = new T.Quaternion();
  const strut = (b, p0, p1, r, col, base) => { const d = new T.Vector3(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), L = d.length(); QQ.setFromUnitVectors(UP, d.normalize());
    const m = new T.Matrix4().compose(new T.Vector3((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2), QQ, new T.Vector3(r, L, r)); b.add(G.box, col, base ? base.clone().multiply(m) : m); };
  const turn = (o, rx, ry, rz) => { if(o) o.rotateX(rx || 0), o.rotateY(ry || 0), o.rotateZ(rz || 0); };

  /* ================= 🔋 Bolt the charging robot ================= */
  P.add('rc-bolt1', {name: 'Bolt the charging robot {sleep} (table cm)', tags: 'robot bolt charge battery plug bulb rust city pinball', kind: 'hero', max: 2000, size: [2.79, 1.76, 3.44], solid: false,
    story: 'naps on his charging pad; his bulb glows when Grandma Pell\'s ball wakes the city', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    play: (g, clip, t) => { rest(g); const h = by(g, 'head'), aL = by(g, 'armL'), aR = by(g, 'armR'), e = by(g, 'eyes'), bu = by(g, 'bulb');
      if(clip === 'sleepy'){ turn(h, 0.38, 0, 0.08); if(e) e.scale.y = 0.15; if(bu) bu.material.color.multiplyScalar(0.35 + 0.15 * Math.sin(t * 1.6)); turn(aL, 0, 0, 0.12); turn(aR, 0, 0, -0.12); lift(g, 0.02 * (1 + Math.sin(t * 1.6))); return; }
      if(clip === 'wave'){ turn(aR, 0, 0, 2.35 + 0.35 * Math.sin(t * 9)); turn(h, 0, 0, -0.12); lift(g, 0.05 * Math.abs(Math.sin(t * 4.5))); return; }
      if(clip === 'cheer'){ const k = Math.abs(Math.sin(t * 6)); turn(aR, 0, 0, 2.6 + 0.2 * k); turn(aL, 0, 0, -2.6 - 0.2 * k); lift(g, 0.55 * k); turn(h, -0.1 * k, 0, 0); if(e) e.scale.y = 0.75; return; }
      /* idle: a slow bob (up only: feet never sink) + arm sway + a blink every 3.2 s */ lift(g, 0.1 * (0.5 - 0.5 * Math.cos(t * 2.2))); turn(aL, 0, 0, -0.1 * Math.sin(t * 2.2)); turn(aR, 0, 0, 0.1 * Math.sin(t * 2.2 + 0.5)); turn(h, 0, 0.18 * Math.sin(t * 0.7), 0); if(e && t % 3.2 < 0.12) e.scale.y = 0.15; }}, x => {
    const b = x.b, body = rust(RC.chrome, {k: 2.2, amt: 0.55, foot: 0.6, band: [0.95, 1.2, RC.yel]}), sleep = !!x.o.sleep;
    /* feet: two steel half-domes */
    [-1, 1].forEach(s => b.paintV(new T.SphereGeometry(0.34, 10, 5, 0, TAU, 0, PI / 2), rust(RC.steel, {k: 3, amt: 0.4}), x.M(s * 0.38, 0, 0.06, 0, 0, 0, 1, 1.2, 1.3)));
    /* barrel body (a battery: chrome · yellow band · teal cap) + ⚡ on the belly */
    b.paintV(P.lathe([[0, 0.22], [0.56, 0.24], [0.8, 0.46], [0.86, 0.9], [0.82, 1.4], [0.64, 1.68], [0.3, 1.8], [0, 1.82]], 16, 2), body, x.M());
    b.add(BOLTG, RC.yel, x.M(0, 1.07, 0.84, -0.05, 0, 0, 0.95, 0.95, 1));
    b.paintV(new T.CylinderGeometry(0.26, 0.32, 0.16, 12), flat(RC.teal), x.M(0, 1.86, 0));                                  /* neck ring */
    /* arms = plug hands (two prongs) on a short hose · pivot at the shoulder */
    [-1, 1].forEach(s => part(x, s < 0 ? 'armL' : 'armR', x.M(s * 0.78, 1.38, 0), a => {
      a.paintV(P.tube([[0, 0, 0], [s * 0.2, -0.28, 0.05], [s * 0.36, -0.58, 0.1]], 0.13, 6, 6), flat(RC.steel), M());
      a.paintV(new T.SphereGeometry(0.22, 10, 7), rust(RC.yel, {k: 4, amt: 0.3}), M(s * 0.4, -0.72, 0.12, 0, 0, 0, 1, 0.9, 1));
      [-1, 1].forEach(p => a.add(G.box, RC.chrome, M(s * 0.44 + p * 0.08, -0.95, 0.12, 0, 0, 0, 0.06, 0.24, 0.1))); }));
    /* head (pivot at the neck): round chrome ball · dark visor · teal ears · antenna + the bulb (lit, name 'bulb') · 2 eye lights + smile (lit, name 'eyes') */
    const head = part(x, 'head', x.M(0, 1.9, 0), h => {
      h.paintV(new T.SphereGeometry(0.74, 16, 12), (px, py, pz, nx, ny, nz) => nz > 0.42 && py > 0.22 && py < 0.86 ? C('#1E2A3A') : body(px, py + 1.9, pz, nx, ny, nz), M(0, 0.56, 0, 0, 0, 0, 1.08, 0.9, 1));
      [-1, 1].forEach(s => { h.paintV(new T.CylinderGeometry(0.22, 0.22, 0.14, 12), flat(RC.teal), M(s * 0.8, 0.56, 0, 0, 0, PI / 2)); h.add(new T.CylinderGeometry(0.07, 0.07, 0.1, 6), RC.chrome, M(s * 0.9, 0.56, 0, 0, 0, PI / 2)); });
      h.paintV(P.rod(0.36, 0.05, 6), flat(RC.steel), M(0, 1.16, 0)); h.paintV(new T.TorusGeometry(0.12, 0.045, 4, 10), flat(RC.yel), M(0, 1.5, 0, PI / 2, 0, 0)); });
    const eyes = lit(merge([at(new T.SphereGeometry(0.13, 8, 5), -0.27, 0.62, 0.71, 0, 0, 0, 1, 1.25, 0.35), at(new T.SphereGeometry(0.13, 8, 5), 0.27, 0.62, 0.71, 0, 0, 0, 1, 1.25, 0.35),
      at(new T.TorusGeometry(0.15, 0.025, 3, 8, PI * 0.8), 0, 0.42, 0.66, 0, 0, PI * 1.1, 1, 1, 1)]), RC.eye, 'eyes');
    glue(head, eyes, M()); eyes.geometry.translate(0, -0.6, 0); eyes.position.y += 0.6;                                       /* eyes squash round their own middle */
    glue(head, lit(new T.SphereGeometry(0.19, 8, 5), RC.bulb, 'bulb'), M(0, 1.66, 0));
    if(sleep){ head.rotation.x = 0.38; eyes.scale.y = 0.15; }
    return {head: 'head', arms: ['armL', 'armR'], eyes: 'eyes', bulb: 'bulb', clips: ['idle', 'wave', 'cheer', 'sleepy'], top: [0, 3.44, 0]}; });

  /* ================= 🚋 city tram (1 car, pantograph) ================= */
  P.add('rc-tram1', {name: 'Rust City tram, one car with a pantograph (table cm)', tags: 'tram trolley streetcar train rail city pantograph rust pinball', kind: 'hero', max: 2000, size: [2.28, 6.96, 4.51],
    story: 'the sleepy night tram; it rings round the loop when the city wakes', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1'}, x => {
    const b = x.b, L = 6.6;
    b.paintV(P.bev(2.2, 2.3, L, 0.5), rust(RC.cream, {k: 1.1, amt: 0.6, foot: 0.9, band: [0.3, 1.28, RC.teal], top: 2.6}), x.M(0, 1.55, 0));
    b.paintV(P.bev(2.24, 0.14, L - 0.3, 0.05), flat(RC.yel), x.M(0, 1.33, 0));                                                /* yellow belt line */
    b.add(G.box, RC.glass, x.M(0, 2.05, 0, 0, 0, 0, 2.24, 0.78, L - 1.2));                                                      /* side windows */
    b.add(G.box, RC.glass, x.M(0, 2.05, 0, 0, 0, 0, 1.7, 0.78, L + 0.06));                                                      /* front + back screens */
    for(let i = 0; i < 6; i++){ const z = -2.4 + i * 0.96; b.add(G.box, RC.cream, x.M(0, 2.05, z, 0, 0, 0, 2.28, 0.8, 0.12)); }   /* window posts */
    [-1, 1].forEach(s => b.add(G.box, '#2F6E6C', x.M(s * 1.11, 1.25, 0.3, 0, 0, 0, 0.06, 1.6, 0.9)));                          /* doors */
    b.paintV(P.bev(1.9, 0.26, L - 0.5, 0.1), rust('#7A868E', {k: 1.6, amt: 0.7}), x.M(0, 2.82, 0));                              /* roof */
    b.add(G.box, RC.yel, x.M(0, 2.55, L / 2 + 0.02, 0, 0, 0, 1.0, 0.28, 0.08)); b.add(G.box, RC.dark, x.M(0, 2.55, L / 2 + 0.06, 0, 0, 0, 0.7, 0.14, 0.04));  /* route sign */
    [1, -1].forEach(s => { b.add(new T.SphereGeometry(0.2, 8, 6), s > 0 ? '#FFE08A' : '#E8504A', x.M(0, 1.0, s * (L / 2 + 0.02), 0, 0, 0, 1, 1, 0.5)); b.add(G.box, RC.steel, x.M(0, 0.48, s * (L / 2 + 0.08), 0, 0, 0, 1.9, 0.2, 0.2)); });   /* lamps + bumpers */
    /* 2 bogies, 4 wheels a side */
    [-1, 1].forEach(z => { b.add(G.box, RC.dark, x.M(0, 0.45, z * 2.1, 0, 0, 0, 1.6, 0.4, 1.7)); [-1, 1].forEach(s => [-1, 1].forEach(w => b.add(new T.CylinderGeometry(0.34, 0.34, 0.16, 10), RC.steel, x.M(s * 0.86, 0.33, z * 2.1 + w * 0.5, 0, 0, PI / 2)))); });
    /* pantograph: base · lower + upper arms (a diamond) · the collector bar */
    b.add(G.box, RC.dark, x.M(0, 3.02, 0, 0, 0, 0, 0.9, 0.16, 1.0));
    [-0.25, 0.25].forEach(px => { strut(b, [px, 3.08, 0.45], [px, 3.8, -0.3], 0.07, RC.steel, x.M()); strut(b, [px, 3.8, -0.3], [px, 4.46, 0.05], 0.07, RC.steel, x.M()); });
    b.add(G.box, RC.dark, x.M(0, 4.48, 0.05, 0, 0, 0, 1.5, 0.08, 0.14));
    return {front: [0, 1.0, L / 2], pole: [0, 4.48, 0], wheels: 0.34}; });

  /* ================= 🏗️ tower crane (jib turns · trolley runs out · cable drops · hook) ================= */
  const CR = {top: 23.4, out: 16, drop: 8.4, reach: [2.6, 21.4], hook: 1.85};
  const cranePose = (g, o) => { o = o || {}; rest(g); const yaw = o.yaw || 0, out = cl(o.out == null ? CR.out : o.out, CR.reach[0], CR.reach[1]), drop = cl(o.drop == null ? CR.drop : o.drop, 0.3, CR.top - 0.15 - CR.hook - (o.floor || 0)), sx = Math.sin(yaw), cz = Math.cos(yaw);
    const jib = by(g, 'jib'), tr = by(g, 'trolley'), cb = by(g, 'cable'), hk = by(g, 'hook'); if(!jib) return g;
    const base = jib.position; jib.rotation.y = yaw; [tr, cb, hk].forEach(p => { if(p){ p.position.set(base.x + sx * out, p.position.y, base.z + cz * out); p.rotation.y = yaw; } });
    if(cb) cb.scale.y = Math.max(0.05, drop); if(hk) hk.position.y = CR.top - 0.15 - drop; return g; };
  P.add('rc-crane1', {name: 'tower crane, turning jib + trolley + cable + hook parts (table cm)', tags: 'crane tower jib hook lattice construction city rust pinball', kind: 'set', max: 3000, size: [4.75, 30.0, 28.1],
    story: 'it lifts Grandma Pell\'s spark and drops it where you tap', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    pose: cranePose,   /* {yaw (rad, 0 = jib +z), out (clamped to reach), drop (cable cm, clamped so the hook tip stops at floor: o.floor = a roof height, default ground 0)} */ play: (g, clip, t) => cranePose(g, {yaw: 0.25 * Math.sin(t * 0.4), out: CR.out + 1.2 * Math.sin(t * 0.3), drop: CR.drop + 0.4 * Math.sin(t * 0.8)})}, x => {
    const b = x.b, W = 2.2, Y0 = 1.2, N = 10, H = (CR.top - 0.8 - Y0) / N, rc = (i, j) => hs(i, j, 3) > 0.82 ? RC.rust : RC.yel;
    b.paintV(P.bev(4.6, 1.2, 4.6, 0.2), rust('#9A968C', {k: 0.9, amt: 0.5, band: [1.0, 1.2, RC.yel]}), x.M(0, 0.6, 0));                     /* concrete foot */
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => b.add(G.box, rc(sx, sz), x.M(sx * W / 2, Y0 + N * H / 2, sz * W / 2, 0, 0, 0, 0.24, N * H, 0.24))));   /* 4 corner posts */
    const face = (i, ang) => { const y = Y0 + i * H, R = x.M(0, 0, 0, 0, ang, 0), sg = i % 2 ? 1 : -1;
      strut(b, [-W / 2, y + H, W / 2], [W / 2, y + H, W / 2], 0.14, rc(i, ang), R); strut(b, [-sg * W / 2, y, W / 2], [sg * W / 2, y + H, W / 2], 0.11, rc(i, ang + 1), R); };
    for(let i = 0; i < N; i++) for(let k = 0; k < 4; k++) face(i, k * PI / 2);
    b.paintV(new T.CylinderGeometry(1.4, 1.5, 0.8, 16), rust(RC.dark, {k: 2, amt: 0.4}), x.M(0, CR.top - 0.4, 0));                         /* slewing ring */
    /* jib (pivot = slewing ring top): cab · A-frame · jib out +z (triangle lattice) · counter-jib −z + concrete weights · tie bars */
    part(x, 'jib', x.M(0, CR.top, 0), j => {
      j.paintV(P.bev(1.7, 1.5, 1.6, 0.18), rust(RC.cream, {k: 2, amt: 0.6, band: [0.05, 0.3, RC.yel], top: 1.5}), M(1.55, 0.75, 1.0));   /* cab */
      j.add(G.box, RC.glass, M(1.55, 0.95, 1.82, 0, 0, 0, 1.4, 0.7, 0.06)); j.add(G.box, RC.glass, M(2.42, 0.95, 1.0, 0, 0, 0, 0.06, 0.7, 1.3));
      [-1, 1].forEach(s => j.add(G.box, RC.yel, M(s * 0.55, 2.3, 0, 0, 0, -s * 0.18, 0.2, 4.6, 0.2))); j.add(G.box, RC.yel, M(0, 4.55, 0, 0, 0, 0, 0.6, 0.3, 0.3));   /* A-frame */
      const JL = CR.reach[1] + 0.6, SG = 13, sl = (JL - 1.0) / SG;
      [-1, 1].forEach(s => j.add(G.box, RC.yel, M(s * 0.7, 0.2, 0.9 + JL / 2, 0, 0, 0, 0.16, 0.16, JL)));                                  /* bottom chords (trolley rails) */
      j.add(G.box, RC.yel, M(0, 1.4, 0.9 + JL / 2, 0, 0, 0, 0.16, 0.16, JL));
      for(let i = 0; i <= SG; i++){ const z = 1.0 + i * sl, cr = hs(i, 7, 1) > 0.85 ? RC.rust : RC.yel; j.add(G.box, cr, M(0, 0.2, z, 0, 0, 0, 1.4, 0.11, 0.11));
        if(i < SG) [-1, 1].forEach(s => strut(j, i % 2 ? [s * 0.7, 0.2, z] : [0, 1.4, z], i % 2 ? [0, 1.4, z + sl] : [s * 0.7, 0.2, z + sl], 0.1, cr)); }
      j.add(G.box, RC.yel, M(0, 0.2, -3.4, 0, 0, 0, 1.4, 0.2, 7.0)); j.paintV(P.bev(1.8, 1.3, 1.6, 0.15), rust('#9A968C', {k: 2, amt: 0.6}), M(0, 0.2, -6.3));   /* counter-jib + weights */
      [[14, 1.4], [-6.8, 0.4]].forEach(([z, y]) => [-1, 1].forEach(q => strut(j, [0, 4.5, 0], [q * 0.12, y, z], 0.07, RC.steel))); });
    /* trolley (runs on the bottom chords) · cable (unit length down from its top: scale.y = drop) · hook block */
    part(x, 'trolley', x.M(0, CR.top, CR.out), t => { t.add(G.box, RC.dark, M(0, 0, 0, 0, 0, 0, 1.7, 0.3, 0.9)); [-1, 1].forEach(s => t.add(new T.CylinderGeometry(0.16, 0.16, 0.12, 8), RC.steel, M(s * 0.7, 0.2, 0, 0, 0, PI / 2))); });
    part(x, 'cable', x.M(0, CR.top - 0.15, CR.out, 0, 0, 0, 1, CR.drop, 1), c => [-1, 1].forEach(s => c.add(new T.CylinderGeometry(0.035, 0.035, 1, 4), RC.dark, M(s * 0.14, -0.5, 0))));
    part(x, 'hook', x.M(0, CR.top - 0.15 - CR.drop, CR.out), h => { h.paintV(P.bev(0.8, 0.9, 0.5, 0.12), rust(RC.yel, {k: 3, amt: 0.5, band: [-0.55, -0.35, RC.dark]}), M(0, -0.4, 0));
      h.add(new T.CylinderGeometry(0.08, 0.08, 0.5, 6), RC.steel, M(0, -1.05, 0)); h.paintV(new T.TorusGeometry(0.3, 0.09, 5, 10, PI * 1.35), flat(RC.steel), M(0.02, -1.55, 0, 0, 0, PI * 0.95)); });
    return {jib: 'jib', trolley: 'trolley', cable: 'cable', hook: 'hook', pivot: [0, CR.top, 0], reach: CR.reach, rest: {out: CR.out, drop: CR.drop}, hookTip: 1.85}; });

  /* ================= 🌀 small wind turbine (rotor spins on z) ================= */
  P.add('rc-turb1', {name: 'small wind turbine: pole + nacelle + 3-blade rotor part (table cm)', tags: 'wind turbine windmill rotor blades power energy city rust pinball', kind: 'small', max: 800, size: [4.4, 2.38, 8.7],
    story: 'three on the roofs; hit them and the city gets its power back', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    play: (g, clip, t) => { rest(g); const r = by(g, 'rotor'); if(r) r.rotation.z = -t * (clip === 'fast' ? 14 : clip === 'stop' ? 0 : 3); }}, x => {
    const b = x.b, Y = 6.2;
    b.paintV(new T.CylinderGeometry(0.75, 0.8, 0.3, 10), flat(RC.steel), x.M(0, 0.15, 0));
    b.paintV(P.lathe([[0.34, 0.3], [0.3, 2.5], [0.24, 4.6], [0.19, Y - 0.1]], 8, 2), rust(RC.cream, {k: 1.8, amt: 0.45, top: Y - 0.4, drip: 2.2, foot: 1.2}), x.M());
    b.paintV(P.lathe([[0, 0], [0.3, 0.1], [0.4, 0.5], [0.36, 1.2], [0.22, 1.5], [0, 1.55]], 10, 2), rust(RC.cream, {k: 3, amt: 0.4}), x.M(0, Y, -0.95, PI / 2, 0, 0));
    b.add(G.box, RC.teal, x.M(0, Y + 0.25, -1.05, 0, 0, 0, 0.08, 0.7, 0.7));                                                     /* tail fin */
    part(x, 'rotor', x.M(0, Y, 0.62), r => { r.paintV(new T.SphereGeometry(0.28, 8, 6), flat(RC.yel), M(0, 0, 0, 0, 0, 0, 1, 1, 1.3));
      const s = new T.Shape(); s.moveTo(-0.12, 0.2); s.quadraticCurveTo(0.32, 1.0, 0.12, 2.5); s.lineTo(-0.06, 2.5); s.quadraticCurveTo(-0.24, 1.2, -0.12, 0.2);
      const bl = new T.ExtrudeGeometry(s, {depth: 0.06, bevelEnabled: false, curveSegments: 3});
      for(let k = 0; k < 3; k++) r.paintV(bl, (px, py, pz) => { const d = Math.hypot(px, py); return d > 2.05 ? C('#D8452E') : C(RC.cream).offsetHSL(0, 0, -0.03 * (d / 2)); }, M(0, 0, -0.03, 0, 0.12, k * TAU / 3)); });
    return {rotor: 'rotor', hub: [0, Y, 0.62], axis: 'z'}; });

  /* ================= 🐦 pigeon (head + wings are parts) ================= */
  P.add('rc-pigeon1', {name: 'city pigeon {pose stand|peck} (table cm, a flock of 3–5 uses it)', tags: 'pigeon dove bird flock city peck flap rust pinball', kind: 'small', max: 600, size: [0.9, 2.0, 1.37], solid: false,
    story: 'they nap on the tram wires and flap off when the ball rolls by', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    play: (g, clip, t) => { rest(g); const h = by(g, 'head'), wl = by(g, 'wingL'), wr = by(g, 'wingR');
      if(clip === 'flap'){ const a = 0.25 + 1.15 * Math.abs(Math.sin(t * 14)); turn(wl, 0, 0, a); turn(wr, 0, 0, -a); lift(g, 0.25 + 0.15 * Math.sin(t * 14)); turn(h, -0.25, 0, 0); return; }
      if(clip === 'peck'){ const k = Math.pow(Math.max(0, Math.sin(t * 5)), 2); turn(h, 1.0 * k, 0, 0); return; }
      turn(h, 0, 0.5 * Math.sin(t * 1.3) * (Math.sin(t * 0.37) > 0 ? 1 : 0), 0); }}, x => {
    const b = x.b, grey = '#B4BACA', pale = '#DCE0E8';
    b.paintV(new T.SphereGeometry(0.42, 10, 7), (px, py, pz, nx, ny) => C(grey).lerp(C(pale), ss(-0.2, 0.6, ny) * 0.5), x.M(0, 0.58, 0, -0.25, 0, 0, 1, 0.92, 1.45));
    b.paintV(new T.ConeGeometry(0.3, 0.7, 6), (px, py, pz) => pz < -0.95 ? C('#3A3E4A') : C(grey), x.M(0, 0.62, -0.72, -PI / 2 + 0.25, 0, 0, 1, 1, 0.3));   /* tail fan */
    [-1, 1].forEach(s => { b.add(new T.CylinderGeometry(0.03, 0.03, 0.26, 4), '#D86A5A', x.M(s * 0.13, 0.13, 0.05)); b.add(G.box, '#D86A5A', x.M(s * 0.13, 0.02, 0.13, 0, 0, 0, 0.1, 0.04, 0.24)); });
    const head = part(x, 'head', x.M(0, 0.82, 0.42), h => { h.paintV(new T.SphereGeometry(0.2, 8, 6), (px, py) => py < 0.1 ? C('#5A8A7A').lerp(C('#8A6AA0'), ss(-0.05, 0.08, px)) : C(grey), M(0, 0.08, 0.02, 0, 0, 0, 1, 1.15, 1));
      h.paintV(new T.SphereGeometry(0.23, 8, 6), flat(grey), M(0, 0.32, 0.12)); h.add(new T.ConeGeometry(0.06, 0.2, 4), '#3A3E4A', M(0, 0.3, 0.42, PI / 2, 0, 0)); h.add(new T.SphereGeometry(0.05, 5, 4), '#E8E2D4', M(0, 0.35, 0.33, 0, 0, 0, 1.3, 0.8, 0.8));
      [-1, 1].forEach(s => h.add(new T.SphereGeometry(0.045, 5, 4), '#E86A2A', M(s * 0.15, 0.36, 0.24))); });
    [-1, 1].forEach(s => part(x, s < 0 ? 'wingL' : 'wingR', x.M(s * 0.3, 0.74, 0.12), w => w.paintV(new T.SphereGeometry(0.3, 8, 5), (px, py, pz) => pz < -0.35 || Math.abs(pz + 0.12) < 0.05 || Math.abs(pz - 0.06) < 0.05 ? C('#3A3E4A') : C(pale).lerp(C(grey), ss(0.2, -0.4, pz)), M(s * 0.04, -0.06, -0.28, -0.2, 0, -s * 0.2, 0.35, 0.55, 1.35))));
    if(x.o.pose === 'peck') head.rotation.x = 1.0;
    return {head: 'head', wings: ['wingL', 'wingR'], clips: ['idle', 'peck', 'flap']}; });

  /* ================= 🤖 12 sleepy helper bots (one shared body + a simple machine each) ================= */
  const BOTS = {lever: ['Levvy', '#C8703A'], pulley: ['Pully', '#5E8FC8'], wheel: ['Rolly', '#D8452E'], gear: ['Cogsworth', '#6FA856'], screw: ['Twisty', '#9A7AC8'], wedge: ['Splitz', '#E89A3A'],
    spring: ['Boing', '#A8C83A'], magnet: ['Clinky', '#C8484E'], solar: ['Sunny', '#E8C23A'], wind: ['Whirly', '#7FC4F0'], battery: ['Sparky', '#3E8C8A'], worm: ['Wiggles', '#B8806A']};
  const BOT_KEYS = Object.keys(BOTS);   /* = Pinball3DTable_rust HATCH order: n 1–12 */
  const botPlay = (g, clip, t) => { rest(g); const h = by(g, 'head'), e = by(g, 'eyes'), cap = by(g, 'cap'), tool = by(g, 'tool'), spin = (g.userData.info || {}).spin;
    if(clip === 'sleep'){ if(cap) cap.visible = true; if(e) e.scale.y = 0.12; turn(h, 0.32, 0, 0.18); const br = 1 + 0.03 * Math.sin(t * 1.5); g.children.forEach(o => { if(o.name !== 'head') o.scale.y *= br; }); return; }
    if(spin && tool) turn(tool, spin[0] * t * (clip === 'hop' ? 9 : 3), spin[1] * t * (clip === 'hop' ? 9 : 3), spin[2] * t * (clip === 'hop' ? 9 : 3));
    if(clip === 'wake'){ const k = t < 0.6 ? Math.sin(PI * t / 0.6) : 0; if(cap) cap.visible = t < 0.25; lift(g, 0.45 * k); turn(h, -0.2 * k, 0, 0); if(e) e.scale.y = t < 0.2 ? 0.12 : 1 + 0.3 * k; return; }
    if(clip === 'hop'){ const k = Math.abs(Math.sin(t * 6.5)); lift(g, 0.5 * k); turn(h, 0, 0, 0.1 * Math.sin(t * 6.5)); return; }
    lift(g, 0.04 * (0.5 - 0.5 * Math.cos(t * 2))); turn(h, 0, 0.25 * Math.sin(t * 0.8), 0); if(e && t % 3.6 < 0.12) e.scale.y = 0.12; };
  P.add('rc-bot1', {name: 'sleepy helper bot {tool lever…worm | n 1–12} {sleep} (table cm)', tags: 'robot bot helper simple machine lever pulley gear magnet nightcap pinball', kind: 'hero', max: 1500, size: [2.09, 1.61, 2.15], solid: false,
    story: 'nap in nightcaps; the dome breaks, one joins your album', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1', play: botPlay}, x => {
    const b = x.b, key = x.o.n ? BOT_KEYS[(Math.round(x.o.n) - 1 + 12) % 12] : BOTS[x.o.tool] ? x.o.tool : 'lever', [, col] = BOTS[key], sleep = !!x.o.sleep;
    const paint = rust(col, {k: 3, amt: 0.22, foot: 0.3, band: [0.86, 0.98, RC.cream]}), steel = rust(RC.steel, {k: 4, amt: 0.3});
    const legs = key !== 'wheel';
    if(legs) [-1, 1].forEach(s => b.paintV(new T.SphereGeometry(0.24, 8, 4, 0, TAU, 0, PI / 2), steel, x.M(s * 0.28, 0, 0.05, 0, 0, 0, 1, 1.1, 1.3)));
    b.paintV(P.lathe([[0, 0.18], [0.5, 0.2], [0.62, 0.42], [0.62, 0.95], [0.54, 1.18], [0, 1.2]], 12, 2), paint, x.M());
    b.add(new T.CylinderGeometry(0.2, 0.2, 0.05, 12), RC.cream, x.M(0, 0.66, 0.62, PI / 2, 0, 0)); b.add(new T.CylinderGeometry(0.09, 0.09, 0.05, 8), col, x.M(0, 0.66, 0.65, PI / 2, 0, 0));                                 /* belly badge */
    [-1, 1].forEach(s => { b.paintV(P.tube([[s * 0.58, 0.88, 0], [s * 0.76, 0.7, 0.1], [s * 0.76, 0.58, 0.2]], 0.08, 4, 5), steel, x.M()); b.paintV(new T.SphereGeometry(0.13, 7, 5), flat(RC.cream), x.M(s * 0.76, 0.54, 0.24)); });
    /* head (pivot on the body top): round dome, dark visor, eyes (lit), little antenna nub · nightcap 'cap' */
    const head = part(x, 'head', x.M(0, 1.14, 0), h => {
      h.paintV(new T.SphereGeometry(0.52, 12, 8), (px, py, pz, nx, ny, nz) => nz > 0.5 && py > 0.22 && py < 0.58 ? C('#1E2A3A') : paint(px, py + 1.4, pz, nx, ny, nz), M(0, 0.38, 0, 0, 0, 0, 1.05, 0.88, 1));
      if(key === 'spring'){ const pts = []; for(let i = 0; i <= 36; i++){ const a = i / 36 * TAU * 4.5; pts.push([Math.cos(a) * 0.17, 0.8 + i / 36 * 0.55, Math.sin(a) * 0.17]); }
        h.paintV(P.tube(pts, 0.045, 36, 4), flat(RC.chrome), M()); h.paintV(new T.SphereGeometry(0.16, 8, 6), flat('#E8504A'), M(0, 1.46, 0)); h.add(new T.CylinderGeometry(0.2, 0.22, 0.06, 10), RC.steel, M(0, 0.8, 0)); }
      else { h.add(new T.CylinderGeometry(0.06, 0.08, 0.16, 6), RC.steel, M(0.22, 0.85, -0.05, 0, 0, -0.3)); h.add(new T.SphereGeometry(0.07, 6, 4), RC.yel, M(0.26, 0.94, -0.05)); } });
    const eyes = lit(merge([-1, 1].map(s => at(new T.SphereGeometry(0.09, 7, 4), s * 0.18, 0.42, 0.5, 0, 0, 0, 1, 1.3, 0.35))), RC.eye, 'eyes');
    glue(head, eyes, M()); eyes.geometry.translate(0, -0.42, 0); eyes.position.y += 0.42;
    const cb = bld(), stripe = (px, py) => Math.floor(py * 6) % 2 ? C('#E8E2D4') : C('#4A6AB8');
    cb.paintV(new T.ConeGeometry(0.42, 0.85, 8, 4), stripe, M(0, 0.42, 0)); cb.add(new T.TorusGeometry(0.4, 0.07, 3, 10), '#E8E2D4', M(0, 0.02, 0, PI / 2, 0, 0)); cb.add(new T.SphereGeometry(0.12, 6, 4), '#E8E2D4', M(0.0, 0.86, 0));
    const cap = cb.mesh(); cap.name = 'cap'; glue(head, cap, M(-0.05, 0.62, -0.06, -0.2, 0, 0.55)); cap.visible = sleep;
    /* 🧰 the machine each bot carries */
    let tool = null, spin = null; const tp = (at2, fn) => { tool = part(x, 'tool', at2, fn); };
    const RH = [0.76, 0.54, 0.24];
    if(key === 'lever'){ b.add(G.prism, '#D8452E', x.M(0, 0.5, 0.8, 0, 0, 0, 0.5, 0.42, 0.36)); b.paintV(P.bev(2.1, 0.12, 0.32, 0.04), flat('#B8925A'), x.M(0, 0.98, 0.8, 0, 0, -0.32)); b.add(G.box, RC.steel, x.M(0.86, 0.72, 0.8, 0, 0, -0.32, 0.36, 0.36, 0.36)); }
    if(key === 'pulley'){ b.add(G.box, RC.steel, x.M(0.42, 1.55, -0.5, 0, 0, 0, 0.1, 2.1, 0.1)); b.add(G.box, RC.steel, x.M(0.6, 2.55, -0.5, 0, 0, 0, 0.46, 0.08, 0.08));
      tp(x.M(0.82, 2.4, -0.5), t => { t.add(new T.TorusGeometry(0.2, 0.05, 4, 12), RC.yel, M()); t.add(new T.CylinderGeometry(0.16, 0.16, 0.06, 10), RC.steel, M(0, 0, 0, PI / 2, 0, 0)); }); spin = [0, 0, 1];
      b.add(G.box, '#C8AE84', x.M(1.02, 1.62, -0.5, 0, 0, 0, 0.03, 1.56, 0.03)); b.paintV(P.lathe([[0, 0], [0.16, 0], [0.2, 0.26], [0.18, 0.28], [0, 0.04]], 8, 1), flat(RC.rust), x.M(1.02, 0.6, -0.5)); b.add(G.box, '#C8AE84', x.M(1.02, 0.86, -0.5, 0, 0, 0, 0.03, 0.06, 0.03)); }
    if(key === 'wheel') tp(x.M(0, 0.42, 0), t => { t.add(new T.CylinderGeometry(0.06, 0.06, 1.5, 6), RC.steel, M(0, 0, 0, 0, 0, PI / 2));
      [-1, 1].forEach(s => { t.paintV(new T.TorusGeometry(0.33, 0.1, 6, 14), flat(RC.dark), M(s * 0.72, 0, 0, 0, PI / 2, 0)); t.add(new T.CylinderGeometry(0.25, 0.25, 0.1, 10), RC.yel, M(s * 0.72, 0, 0, 0, 0, PI / 2));
        for(let k = 0; k < 3; k++) t.add(G.box, RC.dark, M(s * 0.78, 0, 0, k * PI / 3, 0, 0, 0.03, 0.42, 0.06)); }); });
    if(key === 'wheel') spin = [1, 0, 0];
    if(key === 'gear'){ const gear = (t, r, n, c) => { t.add(new T.CylinderGeometry(r, r, 0.14, 12), c, M(0, 0, 0, PI / 2, 0, 0)); for(let i = 0; i < n; i++){ const a = i / n * TAU; t.add(G.box, c, M(Math.cos(a) * (r + 0.06), Math.sin(a) * (r + 0.06), 0, 0, 0, a, 0.14, 0.12, 0.14)); } t.add(new T.CylinderGeometry(0.08, 0.08, 0.2, 6), RC.steel, M(0, 0, 0, PI / 2, 0, 0)); };
      tp(x.M(0, 0.9, -0.66), t => gear(t, 0.42, 10, RC.yel)); spin = [0, 0, 1]; b.add(new T.CylinderGeometry(0.2, 0.2, 0.12, 10), RC.chrome, x.M(0.5, 1.42, -0.62, PI / 2, 0, 0)); for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; b.add(G.box, RC.chrome, x.M(0.5 + Math.cos(a) * 0.24, 1.42 + Math.sin(a) * 0.24, -0.62, 0, 0, a, 0.1, 0.1, 0.12)); } }
    if(key === 'screw'){ const S = x.M(RH[0], RH[1], RH[2] + 0.12, 0.25, 0, 0, 1.4, 1.4, 1.4); b.add(new T.CylinderGeometry(0.2, 0.2, 0.1, 10), RC.chrome, x.mm(S, M(0, 0, 0, PI / 2, 0, 0))); b.add(G.box, RC.dark, x.mm(S, M(0, 0, -0.06, 0, 0, 0, 0.3, 0.05, 0.02)));
      b.paintV(new T.ConeGeometry(0.11, 0.9, 8), flat(RC.chrome), x.mm(S, M(0, 0, 0.5, PI / 2, 0, 0))); for(let i = 0; i < 4; i++) b.add(new T.TorusGeometry(0.1 - i * 0.02, 0.025, 3, 10), RC.steel, x.mm(S, M(0, 0, 0.16 + i * 0.16, 0.25, 0, 0))); }
    if(key === 'wedge'){ const S = x.M(RH[0], RH[1], RH[2], 0, 0, 0.1, 1.5, 1.5, 1.5); b.paintV(P.rod(0.95, 0.05, 6), flat('#8A6448'), x.mm(S, M(0, -0.25, 0))); b.add(G.prism, RC.chrome, x.mm(S, M(0, 0.62, 0.17, -PI / 2, 0, 0, 0.36, 0.42, 0.18))); }
    if(key === 'magnet'){ const c = [RH[0], RH[1] + 0.02, RH[2] + 0.4], r = 0.34; b.paintV(new T.TorusGeometry(r, 0.11, 5, 12, PI), (px) => C(px > RH[0] ? '#C8484E' : '#4A6AB8'), x.M(c[0], c[1], c[2], -PI / 2, 0, 0));
      [-1, 1].forEach(s2 => b.add(G.box, RC.chrome, x.M(c[0] + s2 * r, c[1], c[2] + 0.12, 0, 0, 0, 0.22, 0.22, 0.26))); b.add(new T.CylinderGeometry(0.12, 0.12, 0.08, 6), RC.steel, x.M(c[0] + r, c[1], c[2] + 0.3, PI / 2, 0, 0)); }
    if(key === 'solar'){ b.add(G.box, RC.steel, x.M(0, 1.2, -0.68, 0, 0, 0, 0.1, 0.9, 0.1)); const S = x.M(0, 1.7, -0.75, -0.65, 0, 0); b.add(G.box, '#2A4A8E', x.mm(S, M(0, 0, 0, 0, 0, 0, 1.4, 0.06, 0.9)));
      for(let i = -2; i <= 2; i++) b.add(G.box, '#9AB8E8', x.mm(S, M(i * 0.28, 0.04, 0, 0, 0, 0, 0.03, 0.03, 0.9))); [-1, 0, 1].forEach(i => b.add(G.box, '#9AB8E8', x.mm(S, M(0, 0.04, i * 0.3, 0, 0, 0, 1.4, 0.03, 0.03)))); }
    if(key === 'wind'){ b.add(G.box, RC.steel, x.M(-0.48, 1.0, -0.45, 0, 0, 0, 0.08, 1.7, 0.08)); tp(x.M(-0.48, 1.9, -0.36), t => { t.add(new T.SphereGeometry(0.11, 6, 4), RC.yel, M(0, 0, 0.04)); ['#D8452E', '#F2C230', '#4A6AB8', '#6FA856'].forEach((c, k) => t.add(G.prism, c, M(0, 0, 0, 0, 0, k * TAU / 4).multiply(M(0.1, 0, 0, 0, 0.35, 0, 0.42, 0.62, 0.04)))); }); spin = [0, 0, 1]; }
    if(key === 'battery'){ const S = x.M(0, 1.05, -0.8, 0, 0, 0, 1.4, 1.25, 1.4); b.paintV(new T.CylinderGeometry(0.28, 0.28, 1.1, 12), (px, py) => C(py > 0.3 ? '#C8843A' : RC.dark), S); b.add(new T.CylinderGeometry(0.1, 0.1, 0.12, 8), RC.chrome, x.mm(S, M(0, 0.6, 0))); b.add(BOLTG, RC.yel, x.mm(S, M(0, -0.1, -0.28, 0, PI, 0, 0.7, 0.7, 1))); }
    if(key === 'worm'){ const S = x.M(0, 0.6, 0.86); b.paintV(P.lathe([[0, 0], [0.22, 0], [0.3, 0.34], [0.27, 0.36], [0, 0.3]], 10, 1), flat(RC.rust), S); b.add(new T.CylinderGeometry(0.26, 0.26, 0.03, 10), '#5A3E2A', x.mm(S, M(0, 0.32, 0)));
      b.paintV(P.tube([[0, 0.3, 0], [0.05, 0.52, 0.05], [-0.06, 0.7, 0.08], [0.02, 0.82, 0.16]], 0.065, 8, 5), flat('#E88A9A'), S); [-1, 1].forEach(s => b.add(new T.SphereGeometry(0.025, 4, 3), RC.dark, x.mm(S, M(s * 0.03 + 0.02, 0.86, 0.2)))); }
    if(sleep){ head.rotation.x = 0.32; head.rotation.z = 0.18; eyes.scale.y = 0.12; }
    return {tool: key, name: BOTS[key][0], head: 'head', eyes: 'eyes', cap: 'cap', part: tool ? 'tool' : null, spin, clips: ['idle', 'sleep', 'wake', 'hop']}; });

  /* ================= ⛑️ hard hat for the Avatar (head space, ONE piece list → pool prop + ThreeChibi HEAD gear) ================= */
  const HAT = () => [[new T.SphereGeometry(0.34, 16, 6, 0, TAU, 0, PI / 2), RC.yel, [0, 0, 0], null, [1.0, 0.86, 1.08], 'gloss'],
    [new T.TorusGeometry(0.335, 0.03, 4, 12, PI), '#E0AE1E', [0, 0, 0], [0, PI / 2, 0], [1, 0.87, 1.08], 'gloss'],
    [new T.CylinderGeometry(0.4, 0.42, 0.03, 16), RC.yel, [0, 0.005, 0.05], null, [1, 1, 1.12], 'gloss'],
    [new T.CylinderGeometry(0.07, 0.07, 0.02, 10), '#4FA86A', [0, 0.17, 0.33], [1.15, 0, 0], null, null]];
  const chibi = {name: '⛑️ Hard hat', buns: 'low', build(g, add){ const h = new T.Group(); h.position.set(0, 0.18, -0.02); h.rotation.set(-0.14, 0, 0); g.add(h); HAT().forEach(([geo, c, p, r, s, k]) => add(h, geo, c, p, r, s, k)); }};
  P.add('rc-hat1', {name: 'hard hat for the Avatar (head space m) = ThreeChibi HEAD gear hardhat', tags: 'hard hat helmet builder construction safety avatar wear rust pinball', kind: 'small', max: 400, size: [0.84, 0.94, 0.33], solid: false,
    story: 'the helper bots hand you one when you join the Rust City crew', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1', chibi, wear: CH => { if(CH && CH.SLOTS && CH.SLOTS.head) CH.SLOTS.head.hardhat = chibi; return 'hardhat'; }}, x => {
    HAT().forEach(([geo, c, p, r, s]) => x.b.add(geo, c, x.M(p[0], p[1], p[2], ...(r || [0, 0, 0]), ...(s || [1, 1, 1]))));
    return {slot: 'head', key: 'hardhat'}; });
});
// 🗂️ FAMILY rc END
