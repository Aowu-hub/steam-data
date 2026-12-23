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

  /* 🧰 3d-ds2 (Aowu 2026-12-23 "make the rest"): smoother city friends — loft (one skin through rings [x, y, z, half width, half height]) · patch (a rounded plate that hugs an egg-shaped head: visor, rim, eyes, badge) · rivets */
  const loft = (R, n, k) => { const Q = [], N0 = R.length, q = i => R[Math.max(0, Math.min(N0 - 1, i))], pos = [], idx = []; k = k || 3; n = n || 12;
    for(let i = 0; i < N0 - 1; i++) for(let j = 0; j < k; j++){ const t = j / k, a = q(i - 1), b = q(i), c = q(i + 1), d = q(i + 2); Q.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
    Q.push(R[N0 - 1]); const N = Q.length, V = (...v) => new T.Vector3(...v); let u = V(0, 1, 0);
    for(let i = 0; i < N; i++){ const A = Q[Math.max(0, i - 1)], B = Q[Math.min(N - 1, i + 1)], t = V(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(); u.addScaledVector(t, -u.dot(t)); if(u.lengthSq() < 1e-6) u = V(0, 0, 1).addScaledVector(t, -t.z); u.normalize(); const s = u.clone().cross(t);
      for(let m = 0; m < n; m++){ const h = TAU * m / n, ca = Math.cos(h) * Math.max(0.002, Q[i][3]), sb = Math.sin(h) * Math.max(0.002, Q[i][4]); pos.push(Q[i][0] + s.x * ca + u.x * sb, Q[i][1] + s.y * ca + u.y * sb, Q[i][2] + s.z * ca + u.z * sb); } }
    for(let i = 0; i < N - 1; i++) for(let m = 0; m < n; m++){ const a = i * n + m, b = i * n + (m + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
    for(const [i, f] of [[0, 1], [N - 1, 0]]){ const c = pos.length / 3; pos.push(Q[i][0], Q[i][1], Q[i][2]); for(let m = 0; m < n; m++){ const a = i * n + m, b = i * n + (m + 1) % n; if(f) idx.push(c, b, a); else idx.push(c, a, b); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const patch = (e, az, el, hw, hh, up, o) => { o = o || {}; const [cy, a, b, c] = e, n = o.n || 28, NR = o.r || 4, p = o.p || 3, pos = [], idx = [], put = (px, py, l) => { const A = az + hw * px, E = el + hh * py + (o.bend || 0) * px * px, k = 1 + l; pos.push(a * k * Math.cos(E) * Math.sin(A), cy + b * k * Math.sin(E), c * k * Math.cos(E) * Math.cos(A)); };
    put(0, 0, up); for(let i = 1; i <= NR + 1; i++) for(let m = 0; m < n; m++){ const h = TAU * m / n, s = Math.pow(Math.pow(Math.abs(Math.cos(h)), p) + Math.pow(Math.abs(Math.sin(h)), p), -1 / p), f = Math.min(1, i / NR) * (i > NR ? 1.06 : 1); put(Math.cos(h) * s * f, Math.sin(h) * s * f, i > NR ? -0.02 : i === NR ? up * 0.8 : up); }
    for(let m = 0; m < n; m++) idx.push(0, 1 + m, 1 + (m + 1) % n); for(let i = 0; i < NR; i++) for(let m = 0; m < n; m++){ const q = 1 + i * n + m, r = 1 + i * n + (m + 1) % n; idx.push(q, q + n, r, r, q + n, r + n); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const tor = (r, t, n) => new T.TorusGeometry(r, t, 6, n || 28), cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 20), sph = (r, n) => new T.SphereGeometry(r, n || 16, Math.round((n || 16) * 0.6));
  /* a soft edged round button: r wide, d thick, front = +y */
  const knob = (r, d, n) => P.lathe([[0, 0], [r, 0], [r, d * 0.6], [r * 0.86, d], [0, d]], n || 16, 1);
  /* a hose with rings: points, radius, rings */
  const hose = (a, pts, r, n, col, base) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))); a.paintV(P.tube(pts, r * 0.8, 6, 7), flat(RC.dark), base || M()); for(let i = 0; i < n; i++){ const p = c.getPoint((i + 0.5) / n), d = c.getTangent((i + 0.5) / n), m = new T.Matrix4().compose(p, new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), d), new T.Vector3(1, 1, 1)); a.paintV(new T.TorusGeometry(r * 0.72, r * 0.36, 4, 9), flat(col), base ? base.clone().multiply(m) : m); } };

  /* ================= 🔋 Bolt the charging robot ================= */
  P.add('rc-bolt1', {name: 'Bolt the charging robot {sleep} (table cm)', tags: 'robot bolt charge battery plug bulb rust city pinball', kind: 'hero', max: 7600, size: [2.82, 1.86, 3.46], solid: false,
    story: 'naps on his charging pad; his bulb glows when Grandma Pell\'s ball wakes the city', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    play: (g, clip, t) => { rest(g); const h = by(g, 'head'), aL = by(g, 'armL'), aR = by(g, 'armR'), e = by(g, 'eyes'), bu = by(g, 'bulb');
      if(clip === 'sleepy'){ turn(h, 0.38, 0, 0.08); if(e) e.scale.y = 0.15; if(bu) bu.material.color.multiplyScalar(0.35 + 0.15 * Math.sin(t * 1.6)); turn(aL, 0, 0, 0.12); turn(aR, 0, 0, -0.12); lift(g, 0.02 * (1 + Math.sin(t * 1.6))); return; }
      if(clip === 'wave'){ turn(aR, 0, 0, 2.35 + 0.35 * Math.sin(t * 9)); turn(h, 0, 0, -0.12); lift(g, 0.05 * Math.abs(Math.sin(t * 4.5))); return; }
      if(clip === 'cheer'){ const k = Math.abs(Math.sin(t * 6)); turn(aR, 0, 0, 2.6 + 0.2 * k); turn(aL, 0, 0, -2.6 - 0.2 * k); lift(g, 0.55 * k); turn(h, -0.1 * k, 0, 0); if(e) e.scale.y = 0.75; return; }
      /* idle: a slow bob (up only: feet never sink) + arm sway + a blink every 3.2 s */ lift(g, 0.1 * (0.5 - 0.5 * Math.cos(t * 2.2))); turn(aL, 0, 0, -0.1 * Math.sin(t * 2.2)); turn(aR, 0, 0, 0.1 * Math.sin(t * 2.2 + 0.5)); turn(h, 0, 0.18 * Math.sin(t * 0.7), 0); if(e && t % 3.2 < 0.12) e.scale.y = 0.15; }}, x => {
    const b = x.b, sleep = !!x.o.sleep, body = rust('#EEF0F0', {k: 2.2, amt: 0.35, foot: 0.5}), HE = [0.56, 0.8, 0.68, 0.76];
    /* feet: round boots with a dark sole */
    [-1, 1].forEach(s => { b.paintV(P.lathe([[0, 0], [0.34, 0], [0.37, 0.05], [0.37, 0.1], [0.33, 0.12]], 14, 1), flat(RC.dark), x.M(s * 0.38, 0, 0.07, 0, 0, 0, 1, 1, 1.25)); b.paintV(P.lathe([[0.34, 0.09], [0.34, 0.2], [0.26, 0.36], [0.14, 0.42], [0, 0.42]], 14, 2), rust(RC.teal, {k: 3, amt: 0.25}), x.M(s * 0.38, 0, 0.07, 0, 0, 0, 1, 1, 1.25)); });
    /* barrel body (a battery): dark underside · cream shell · yellow belt with rivets · teal collar */
    b.paintV(P.lathe([[0, 0.24], [0.5, 0.25], [0.7, 0.36], [0.74, 0.42]], 24, 1), flat(RC.steel), x.M());
    b.paintV(P.lathe([[0.7, 0.38], [0.8, 0.46], [0.86, 0.72], [0.875, 1.0], [0.84, 1.36], [0.7, 1.64], [0.44, 1.79], [0, 1.82]], 24, 2), body, x.M());
    b.paintV(P.lathe([[0.84, 0.56], [0.895, 0.575], [0.915, 0.67], [0.905, 0.77], [0.85, 0.79]], 24, 1), rust(RC.yel, {k: 3, amt: 0.3}), x.M());
    for(let i = 0; i < 10; i++){ const a = (i + 0.5) / 10 * TAU; b.add(new T.SphereGeometry(0.034, 6, 4), RC.chrome, x.M(Math.sin(a) * 0.912, 0.68, Math.cos(a) * 0.912)); }
    b.finish('gloss'); const BE = [0.98, 0.88, 1.7, 0.88]; b.paintV(patch(BE, 0, 0.12, 0.42, 0.15, 0.035, {p: 4}), flat(RC.teal), x.M()); b.paintV(patch(BE, 0, 0.12, 0.36, 0.118, 0.05, {p: 4}), flat('#20333E'), x.M()); b.finish('satin');
    b.add(BOLTG, RC.yel, x.M(0, 1.18, 0.925, 0, 0, 0, 0.62, 0.5, 0.6));                                                         /* ⚡ in its window */
    [0, 1, 2].forEach(i => b.add(G.box, RC.steel, x.M(0, 1.02 + i * 0.12, -0.86 + 0.01 * i, 0, 0, 0, 0.3, 0.045, 0.05)));                 /* vents on the back */
    b.paintV(P.lathe([[0.42, 1.72], [0.42, 1.8], [0.36, 1.84], [0.3, 1.94], [0.3, 1.98], [0, 1.98]], 18, 1), flat(RC.teal), x.M());
    /* arms = plug hands (two prongs) on a ringed hose · pivot at the shoulder */
    [-1, 1].forEach(s => { b.paintV(sph(0.2, 12), rust(RC.teal, {k: 3, amt: 0.2}), x.M(s * 0.78, 1.38, 0, 0, 0, 0, 1, 1.05, 1.05)); part(x, s < 0 ? 'armL' : 'armR', x.M(s * 0.78, 1.38, 0), a => {
      hose(a, [[s * 0.06, -0.03, 0], [s * 0.24, -0.27, 0.05], [s * 0.36, -0.56, 0.1]], 0.12, 5, RC.steel);
      a.paintV(P.lathe([[0, -0.2], [0.19, -0.18], [0.225, -0.06], [0.2, 0.08], [0.13, 0.18], [0, 0.19]], 14, 1), rust(RC.yel, {k: 4, amt: 0.2}), M(s * 0.4, -0.7, 0.12)); a.paintV(tor(0.2, 0.03, 18), flat(RC.dark), M(s * 0.4, -0.76, 0.12, PI / 2, 0, 0));
      [-1, 1].forEach(p => a.add(G.box, RC.chrome, M(s * 0.4 + p * 0.085, -0.95, 0.12, 0, 0, 0, 0.06, 0.26, 0.11))); }); });
    /* head (pivot at the neck): round shell · inset visor with a rim · teal ears · cheeks · antenna + the bulb (lit, name 'bulb') · eye lights + smile (lit, name 'eyes') */
    const head = part(x, 'head', x.M(0, 1.9, 0), h => {
      h.paintV(sph(1, 24), (px, py, pz, nx, ny, nz) => body(px, py + 1.9, pz, nx, ny, nz), M(0, 0.56, 0, 0, 0, 0, 0.8, 0.68, 0.76));
      h.paintV(patch(HE, 0, 0.02, 0.86, 0.5, 0.032, {n: 24, r: 3}), flat(RC.teal), M()); h.finish('gloss'); h.paintV(patch(HE, 0, 0.02, 0.76, 0.41, 0.045, {n: 24}), (px, py) => C('#14202E').lerp(C('#2E4C66'), ss(0.45, 0.95, py) * 0.8), M()); h.finish('satin');
      [-1, 1].forEach(s => { h.paintV(patch(HE, s * 1.02, -0.36, 0.13, 0.1, 0.024, {n: 14, r: 1, p: 2}), flat('#F2A08A'), M());
        h.paintV(knob(0.25, 0.13), rust(RC.teal, {k: 3, amt: 0.2}), M(s * 0.755, 0.56, 0, 0, 0, -s * PI / 2)); h.paintV(knob(0.15, 0.07), flat(RC.yel), M(s * 0.87, 0.56, 0, 0, 0, -s * PI / 2)); h.paintV(sph(0.055, 8), flat(RC.chrome), M(s * 0.945, 0.56, 0)); });
      h.paintV(P.lathe([[0.2, 1.2], [0.18, 1.26], [0.07, 1.3], [0.05, 1.36], [0.05, 1.46], [0.15, 1.48], [0.16, 1.53], [0.13, 1.56], [0, 1.56]], 16, 1), flat(RC.steel), M()); h.paintV(tor(0.15, 0.03, 16), flat(RC.yel), M(0, 1.52, 0, PI / 2, 0, 0)); });
    const eyes = lit(merge([-1, 1].map(s => patch(HE, s * 0.34, 0.09, 0.115, 0.185, 0.066, {n: 20, r: 2, p: 2.4})).concat([patch(HE, 0, -0.235, 0.17, 0.026, 0.066, {n: 18, r: 1, bend: 0.075})])), RC.eye, 'eyes');
    glue(head, eyes, M()); eyes.geometry.translate(0, -0.6, 0); eyes.position.y += 0.6;                                       /* eyes squash round their own middle */
    glue(head, lit(P.lathe([[0, -0.13], [0.09, -0.12], [0.18, 0], [0.175, 0.1], [0.1, 0.18], [0, 0.2]], 14, 2), RC.bulb, 'bulb'), M(0, 1.66, 0));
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
  P.add('rc-pigeon1', {name: 'city pigeon {pose stand|peck} (table cm, a flock of 3–5 uses it)', tags: 'pigeon dove bird flock city peck flap rust pinball', kind: 'small', max: 4000, size: [0.95, 2.08, 1.44], solid: false,
    story: 'they nap on the tram wires and flap off when the ball rolls by', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1',
    play: (g, clip, t) => { rest(g); const h = by(g, 'head'), wl = by(g, 'wingL'), wr = by(g, 'wingR');
      if(clip === 'flap'){ const a = 0.25 + 1.15 * Math.abs(Math.sin(t * 14)); turn(wl, 0, 0, a); turn(wr, 0, 0, -a); lift(g, 0.25 + 0.15 * Math.sin(t * 14)); turn(h, -0.25, 0, 0); return; }
      if(clip === 'peck'){ const k = Math.pow(Math.max(0, Math.sin(t * 5)), 2); turn(h, 1.0 * k, 0, 0); return; }
      turn(h, 0, 0.5 * Math.sin(t * 1.3) * (Math.sin(t * 0.37) > 0 ? 1 : 0), 0); }}, x => {
    const b = x.b, grey = '#AEB6CA', pale = '#E3E7F0', dark = '#4A5068', pink = '#E8806E';
    /* one smooth skin: tail root → round belly → breast → neck stump */
    b.paintV(loft([[0, 0.66, -0.7, 0.06, 0.05], [0, 0.63, -0.5, 0.2, 0.15], [0, 0.57, -0.2, 0.36, 0.32], [0, 0.56, 0.12, 0.41, 0.39], [0, 0.64, 0.38, 0.33, 0.33], [0, 0.8, 0.5, 0.22, 0.22], [0, 0.92, 0.5, 0.12, 0.12]], 16, 2), (px, py, pz, nx, ny) => C(grey).lerp(C(pale), ss(0.1, -0.7, ny) * 0.8).lerp(C('#C9A6C4'), ss(0.2, 0.42, pz) * ss(0.45, 0.7, py) * 0.55), x.M());
    /* tail: five feathers with a dark band */
    for(let i = -2; i <= 2; i++) b.paintV(loft([[i * 0.02, 0.655 - Math.abs(i) * 0.012, -0.5, 0.05, 0.02], [i * 0.07, 0.665 - Math.abs(i) * 0.012, -0.78, 0.09, 0.018], [i * 0.115, 0.675 - Math.abs(i) * 0.012, -1.0, 0.075, 0.014], [i * 0.125, 0.68 - Math.abs(i) * 0.012, -1.07, 0.02, 0.008]], 5, 1), (px, py, pz) => C(grey).lerp(C(dark), ss(-0.82, -0.88, pz)), x.M());
    /* legs: round thighs, thin legs, three toes + one behind */
    [-1, 1].forEach(s => { b.paintV(sph(0.12, 10), flat(pale), x.M(s * 0.15, 0.27, 0.05, 0, 0, 0, 0.9, 1, 1.1)); b.paintV(loft([[s * 0.15, 0.24, 0.05, 0.035, 0.035], [s * 0.15, 0.05, 0.06, 0.032, 0.032]], 7, 2), flat(pink), x.M());
      [-0.55, 0, 0.55, PI].forEach(a => { const L = a === PI ? 0.12 : 0.2, q = (k, y) => [s * 0.15 + Math.sin(a) * L * k, y, 0.06 + Math.cos(a) * L * k]; b.paintV(loft([[...q(0, 0.04), 0.034, 0.034], [...q(0.6, 0.032), 0.032, 0.03], [...q(1, 0.018), 0.012, 0.012]], 5, 1), flat(pink), x.M()); }); });
    /* head (pivot at the neck): shimmering green → violet collar, round head, big orange eyes */
    const head = part(x, 'head', x.M(0, 0.82, 0.42), h => {
      h.paintV(loft([[0, -0.16, -0.02, 0.25, 0.26], [0, 0, 0.03, 0.235, 0.24], [0, 0.16, 0.08, 0.2, 0.2], [0, 0.26, 0.1, 0.19, 0.2]], 14, 2), (px, py, pz) => { const w = 0.5 + 0.5 * Math.sin(Math.atan2(px, pz + 0.2) * 3 + py * 16); return C('#3FA88C').lerp(C('#8E6AB8'), ss(0.35, 0.65, w)).lerp(C(grey), ss(0.12, 0.2, py + 0.02 * Math.sin(px * 40))); }, M());
      h.paintV(sph(0.27, 16), (px, py, pz, nx, ny) => C(grey).lerp(C(pale), ss(0.2, -0.6, ny) * 0.5), M(0, 0.36, 0.12, 0, 0, 0, 1, 0.97, 1.05));
      h.paintV(loft([[0, 0.33, 0.36, 0.075, 0.06], [0, 0.32, 0.46, 0.055, 0.045], [0, 0.285, 0.56, 0.02, 0.022], [0, 0.265, 0.585, 0.004, 0.005]], 9, 3), flat('#4A4650'), M()); h.paintV(sph(0.05, 10), flat('#FFF8EC'), M(0, 0.375, 0.405, 0.3, 0, 0, 1.35, 0.75, 1));
      const E = [0.36, 0.27, 0.262, 0.2835], put = (az, el, hw, hh, up, c) => h.paintV(patch(E, az, el, hw, hh, up, {n: 14, r: 1, p: 2}), flat(c), M(0, 0, 0.12)); h.finish('gloss');
      [-1, 1].forEach(s => { put(s * 0.86, 0.1, 0.34, 0.31, 0.02, '#FFF3DC'); put(s * 0.85, 0.1, 0.28, 0.255, 0.045, '#F0872E'); put(s * 0.83, 0.1, 0.18, 0.17, 0.07, '#1B1418'); put(s * 0.83 - 0.07, 0.19, 0.06, 0.055, 0.09, '#FFFFFF'); }); h.finish('satin'); });
    /* wings: a smooth folded wing with two dark bars and four long tips */
    [-1, 1].forEach(s => part(x, s < 0 ? 'wingL' : 'wingR', x.M(s * 0.3, 0.74, 0.12), w => {
      w.paintV(loft([[s * 0.03, -0.06, 0.16, 0.03, 0.06], [s * 0.09, -0.07, 0.06, 0.055, 0.17], [s * 0.115, -0.08, -0.16, 0.06, 0.2], [s * 0.09, -0.06, -0.4, 0.045, 0.15], [s * 0.05, -0.04, -0.6, 0.02, 0.05]], 12, 6), (px, py, pz) => { const q = pz, bar = v => Math.abs(q - v) < 0.035; return bar(-0.2) || bar(-0.36) ? C(dark) : C(pale).lerp(C(grey), ss(0.1, -0.5, pz)); }, M());
      for(let i = 0; i < 4; i++) w.paintV(loft([[s * 0.07, -0.02 - i * 0.045, -0.38, 0.018, 0.04], [s * 0.06, -0.02 - i * 0.05, -0.62 + i * 0.03, 0.016, 0.045], [s * 0.03, -0.01 - i * 0.045, -0.84 + i * 0.07, 0.006, 0.01]], 5, 1), (px, py, pz) => C(grey).lerp(C(dark), ss(-0.45, -0.6, pz)), M()); }));
    if(x.o.pose === 'peck') head.rotation.x = 1.0;
    return {head: 'head', wings: ['wingL', 'wingR'], clips: ['idle', 'peck', 'flap']}; });

  /* ================= 🤖 12 sleepy helper bots (one shared body + a simple machine each) ================= */
  const BOTS = {lever: ['Levvy', '#C8703A'], pulley: ['Pully', '#5E8FC8'], wheel: ['Rolly', '#D8452E'], gear: ['Cogsworth', '#6FA856'], screw: ['Twisty', '#9A7AC8'], wedge: ['Splitz', '#E89A3A'],
    spring: ['Boing', '#A8C83A'], magnet: ['Clinky', '#C8484E'], solar: ['Sunny', '#E8C23A'], wind: ['Whirly', '#7FC4F0'], battery: ['Sparky', '#3E8C8A'], worm: ['Wiggles', '#B8806A']};
  const BOT_KEYS = Object.keys(BOTS);   /* = Pinball3DTable_rust HATCH order: n 1–12 */
  const botPlay = (g, clip, t) => { rest(g); const h = by(g, 'head'), e = by(g, 'eyes'), cap = by(g, 'cap'), tool = by(g, 'tool'), ant = by(g, 'ant'), spin = (g.userData.info || {}).spin;
    if(clip === 'sleep'){ if(cap) cap.visible = true; if(ant) ant.visible = false; if(e) e.scale.y = 0.12; turn(h, 0.32, 0, 0.18); const br = 1 + 0.03 * Math.sin(t * 1.5); g.children.forEach(o => { if(o.name !== 'head') o.scale.y *= br; }); return; }
    if(spin && tool) turn(tool, spin[0] * t * (clip === 'hop' ? 9 : 3), spin[1] * t * (clip === 'hop' ? 9 : 3), spin[2] * t * (clip === 'hop' ? 9 : 3));
    if(clip === 'wake'){ const k = t < 0.6 ? Math.sin(PI * t / 0.6) : 0; if(cap) cap.visible = t < 0.25; if(ant) ant.visible = t >= 0.25; lift(g, 0.45 * k); turn(h, -0.2 * k, 0, 0); if(e) e.scale.y = t < 0.2 ? 0.12 : 1 + 0.3 * k; return; }
    if(clip === 'hop'){ const k = Math.abs(Math.sin(t * 6.5)); lift(g, 0.5 * k); turn(h, 0, 0, 0.1 * Math.sin(t * 6.5)); return; }
    lift(g, 0.04 * (0.5 - 0.5 * Math.cos(t * 2))); turn(h, 0, 0.25 * Math.sin(t * 0.8), 0); if(e && t % 3.6 < 0.12) e.scale.y = 0.12; };
  P.add('rc-bot1', {name: 'sleepy helper bot {tool lever…worm | n 1–12} {sleep} (table cm)', tags: 'robot bot helper simple machine lever pulley gear magnet nightcap pinball', kind: 'hero', max: 8700, size: [2.08, 1.88, 2.02], solid: false,
    story: 'nap in nightcaps; the dome breaks, one joins your album', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1', play: botPlay}, x => {
    const b = x.b, key = x.o.n ? BOT_KEYS[(Math.round(x.o.n) - 1 + 12) % 12] : BOTS[x.o.tool] ? x.o.tool : 'lever', [, col] = BOTS[key], sleep = !!x.o.sleep, DK = '#' + C(col).multiplyScalar(0.55).getHexString();
    const paint = rust(col, {k: 3, amt: 0.16, foot: 0.25}), cream = rust(RC.cream, {k: 4, amt: 0.2}), steel = rust(RC.steel, {k: 4, amt: 0.25}), legs = key !== 'wheel', HE = [0.4, 0.57, 0.48, 0.54], BE = [0.66, 0.635, 0.62, 0.635];
    /* boots · dark underside · bright shell · cream belt with rivets · collar */
    if(legs) [-1, 1].forEach(s => { b.paintV(P.lathe([[0, 0], [0.24, 0], [0.265, 0.04], [0.265, 0.08], [0.23, 0.1]], 12, 1), flat(RC.dark), x.M(s * 0.28, 0, 0.06, 0, 0, 0, 1, 1, 1.28)); b.paintV(P.lathe([[0.24, 0.07], [0.24, 0.15], [0.17, 0.27], [0, 0.31]], 12, 2), steel, x.M(s * 0.28, 0, 0.06, 0, 0, 0, 1, 1, 1.28)); });
    b.paintV(P.lathe([[0, 0.17], [0.4, 0.18], [0.54, 0.28], [0.57, 0.34]], 20, 1), flat(RC.steel), x.M());
    b.paintV(P.lathe([[0.54, 0.3], [0.6, 0.35], [0.635, 0.52], [0.64, 0.76], [0.6, 0.98], [0.48, 1.13], [0.3, 1.18], [0, 1.19]], 20, 2), paint, x.M());
    b.paintV(P.lathe([[0.6, 0.9], [0.645, 0.905], [0.65, 0.95], [0.63, 0.99], [0.575, 1.0]], 20, 1), cream, x.M()); for(let i = 0; i < 10; i++){ const a = (i + 0.5) / 10 * TAU; b.add(new T.SphereGeometry(0.024, 5, 3), RC.steel, x.M(Math.sin(a) * 0.65, 0.945, Math.cos(a) * 0.65)); }
    b.paintV(P.lathe([[0.36, 1.12], [0.36, 1.2], [0.31, 1.24], [0, 1.24]], 20, 1), flat(RC.steel), x.M());
    /* belly dial: cream rim, coloured face, a needle */
    b.paintV(patch(BE, 0, -0.04, 0.34, 0.33, 0.045, {n: 22, r: 2, p: 2}), cream, x.M()); b.paintV(patch(BE, 0, -0.04, 0.25, 0.245, 0.062, {n: 20, r: 2, p: 2}), flat(DK), x.M()); b.add(P.bev(0.03, 0.16, 0.025, 0.01), RC.yel, x.M(0.03, 0.66, 0.685, 0, 0, -0.6)); b.add(new T.SphereGeometry(0.035, 8, 5), RC.yel, x.M(0, 0.63, 0.68));
    /* arms: shoulder ball, ringed hose, round mitten with a thumb */
    [-1, 1].forEach(s => { b.paintV(sph(0.13, 12), flat(DK), x.M(s * 0.6, 0.88, 0)); const H = legs ? [0.76, 0.54, 0.24] : [0.88, 1.16, 0.14];   /* the wheel bot holds his hands up, clear of the tyres */
      hose(b, legs ? [[s * 0.62, 0.87, 0], [s * 0.77, 0.74, 0.09], [s * 0.77, 0.6, 0.2]] : [[s * 0.62, 0.89, 0], [s * 0.8, 0.96, 0.06], [s * 0.87, 1.1, 0.12]], 0.085, 3, RC.steel, x.M());
      b.paintV(sph(0.145, 12), cream, x.M(s * H[0], H[1], H[2], 0, 0, 0, 1, 0.92, 1.08)); b.paintV(sph(0.06, 8), cream, x.M(s * (H[0] - 0.11), H[1] + 0.05, H[2] + 0.07)); });
    /* head (pivot on the body top): round dome, inset visor with a rim, ear knobs, cheeks, antenna · eyes + smile (lit, 'eyes') · nightcap 'cap' */
    const head = part(x, 'head', x.M(0, 1.14, 0), h => {
      h.paintV(sph(1, 20), (px, py, pz, nx, ny, nz) => paint(px, py + 1.4, pz, nx, ny, nz), M(0, 0.4, 0, 0, 0, 0, 0.57, 0.48, 0.54));
      h.paintV(patch(HE, 0, 0.04, 0.88, 0.47, 0.022, {n: 22, r: 3}), cream, M()); h.finish('gloss'); h.paintV(patch(HE, 0, 0.04, 0.77, 0.37, 0.04, {n: 22, r: 4}), (px, py) => C('#14202E').lerp(C('#2E4C66'), ss(0.35, 0.65, py) * 0.8), M()); h.finish('satin');
      [-1, 1].forEach(s => { h.paintV(knob(0.16, 0.09, 16), cream, M(s * 0.54, 0.4, 0, 0, 0, -s * PI / 2)); h.paintV(knob(0.09, 0.05, 12), flat(DK), M(s * 0.62, 0.4, 0, 0, 0, -s * PI / 2)); h.paintV(patch(HE, s * 0.98, -0.4, 0.12, 0.09, 0.02, {n: 12, r: 1, p: 2}), flat('#F2907E'), M()); });
    });
    /* what stands on the head is its own piece ('ant'): it steps aside while the nightcap is on */
    const topB = bld(); (h => {
      if(key === 'spring'){ const pts = []; for(let i = 0; i <= 48; i++){ const a = i / 48 * TAU * 4.5; pts.push([Math.cos(a) * 0.17, 0.92 + i / 48 * 0.45, Math.sin(a) * 0.17]); }
        h.paintV(P.tube(pts, 0.04, 48, 5), flat(RC.chrome), M()); h.paintV(sph(0.17, 14), flat('#E8504A'), M(0, 1.5, 0)); h.paintV(knob(0.23, 0.08), flat(RC.steel), M(0, 0.84, 0)); h.paintV(knob(0.2, 0.05), flat(RC.steel), M(0, 1.33, 0)); }
      else { h.paintV(P.lathe([[0.1, 0], [0.09, 0.05], [0.045, 0.07], [0.035, 0.2], [0, 0.2]], 12, 1), flat(RC.steel), M(0.2, 0.82, -0.05, 0, 0, -0.3)); h.paintV(sph(0.075, 12), flat(RC.yel), M(0.27, 1.04, -0.05)); } })(topB); const ant = topB.mesh(); ant.name = 'ant'; glue(head, ant, M()); ant.visible = !sleep;
    const eyes = lit(merge([-1, 1].map(s => patch(HE, s * 0.36, 0.08, 0.13, 0.19, 0.065, {n: 18, r: 2, p: 2.4})).concat([patch(HE, 0, -0.17, 0.13, 0.024, 0.065, {n: 14, r: 1, bend: 0.07})])), RC.eye, 'eyes');
    glue(head, eyes, M()); eyes.geometry.translate(0, -0.42, 0); eyes.position.y += 0.42;
    /* 🌙 nightcap: a soft bent cone that flops to the side, a fluffy roll, a pompom */
    const cb = bld(); cb.paintV(loft([[0, 0.0, 0, 0.45, 0.45], [0, 0.16, 0, 0.42, 0.42], [0.02, 0.38, 0, 0.3, 0.3], [0.1, 0.6, 0, 0.19, 0.19], [0.26, 0.74, 0, 0.11, 0.11], [0.42, 0.72, 0, 0.06, 0.06]], 14, 7), (px, py) => Math.floor((py + Math.max(0, px - 0.06) * 1.1) * 6.5) % 2 ? C('#F2ECDC') : C('#4A6AB8'), M());
    cb.paintV(tor(0.43, 0.085, 22), flat('#F2ECDC'), M(0, 0.02, 0, PI / 2, 0, 0)); cb.paintV(sph(0.125, 12), flat('#F2ECDC'), M(0.47, 0.66, 0));
    const cap = cb.mesh(); cap.name = 'cap'; glue(head, cap, M(-0.05, 0.68, -0.06, -0.16, 0, 0.3)); cap.visible = sleep;
    /* 🧰 the machine each bot carries */
    let tool = null, spin = null; const tp = (at2, fn) => { tool = part(x, 'tool', at2, fn); };
    const RH = [0.76, 0.54, 0.24], wood = (px, py, pz) => C('#B8864E').lerp(C('#8A5C30'), 0.5 + 0.5 * Math.sin(py * 60 + Math.sin(px * 4) * 2 + pz * 30));
    if(key === 'lever'){ const z = 1.02; b.paintV(P.lathe([[0.3, 0], [0.3, 0.05], [0.2, 0.1], [0.07, 0.5], [0, 0.54]], 4, 1), flat('#D8452E'), x.M(0, 0, z, 0, PI / 4, 0)); b.paintV(P.bev(2.1, 0.11, 0.34, 0.04), wood, x.M(0, 0.62, z, 0, 0, -0.2)); b.paintV(cyl(0.07, 0.07, 0.4, 14), flat(RC.chrome), x.M(0, 0.55, z, PI / 2, 0, 0));
      b.paintV(P.bev(0.38, 0.34, 0.36, 0.07), steel, x.M(0.84, 0.68, z, 0, 0, -0.2)); b.paintV(tor(0.09, 0.028, 14), flat(RC.chrome), x.M(0.88, 0.89, z, 0, 0, -0.2)); b.paintV(sph(0.13, 12), flat(RC.yel), x.M(-0.9, 0.98, z)); }
    if(key === 'pulley'){ b.paintV(P.bev(0.12, 2.1, 0.12, 0.03), steel, x.M(0.42, 1.55, -0.68)); b.paintV(P.bev(0.6, 0.1, 0.1, 0.03), steel, x.M(0.64, 2.58, -0.68)); [0.62, 1.0].forEach(y => b.paintV(P.bev(0.2, 0.09, 0.34, 0.025), flat(RC.yel), x.M(0.42, y, -0.6)));
      tp(x.M(0.82, 2.36, -0.68), t => { t.paintV(tor(0.2, 0.05, 24), flat(RC.yel), M()); t.paintV(cyl(0.17, 0.17, 0.06), flat(RC.steel), M(0, 0, 0, PI / 2, 0, 0)); for(let i = 0; i < 5; i++){ const a = i / 5 * TAU; t.paintV(cyl(0.035, 0.035, 0.08, 8), flat(RC.dark), M(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0, PI / 2, 0, 0)); } t.paintV(sph(0.05, 8), flat(RC.chrome), M(0, 0, 0.05)); }); spin = [0, 0, 1];
      b.paintV(cyl(0.018, 0.018, 1.42, 8), flat('#D8BE92'), x.M(1.03, 1.64, -0.68)); b.paintV(P.lathe([[0, 0], [0.16, 0], [0.21, 0.26], [0.225, 0.28], [0.2, 0.29], [0.18, 0.25], [0, 0.23]], 16, 1), flat('#D8452E'), x.M(1.03, 0.58, -0.68)); b.paintV(new T.TorusGeometry(0.19, 0.016, 5, 14, PI), flat(RC.chrome), x.M(1.03, 0.85, -0.68, 0, 0, 0, 1, 0.55, 1)); }
    if(key === 'wheel') tp(x.M(0, 0.42, 0), t => { t.paintV(cyl(0.06, 0.06, 1.5, 12), flat(RC.steel), M(0, 0, 0, 0, 0, PI / 2));
      [-1, 1].forEach(s => { t.paintV(new T.TorusGeometry(0.32, 0.105, 8, 22), flat(RC.dark), M(s * 0.72, 0, 0, 0, PI / 2, 0)); t.paintV(cyl(0.25, 0.25, 0.09, 24), flat(RC.yel), M(s * 0.72, 0, 0, 0, 0, PI / 2)); t.paintV(knob(0.1, 0.09, 16), flat(RC.chrome), M(s * 0.74, 0, 0, 0, 0, -s * PI / 2));
        for(let k = 0; k < 5; k++){ const a = k / 5 * TAU; t.paintV(cyl(0.04, 0.04, 0.1, 10), flat(RC.dark), M(s * 0.72, Math.cos(a) * 0.165, Math.sin(a) * 0.165, 0, 0, PI / 2)); }
        for(let k = 0; k < 14; k++){ const a = k / 14 * TAU; t.add(G.box, '#454B58', M(s * 0.72, Math.cos(a) * 0.408, Math.sin(a) * 0.408, a, 0, 0, 0.2, 0.024, 0.06)); } }); });
    if(key === 'wheel') spin = [1, 0, 0];
    if(key === 'gear'){ const gearG = (r, n, d) => { const s = new T.Shape(); for(let i = 0; i < n; i++){ const a = i / n * TAU, w = TAU / n; [[r, 0], [r, 0.42 * w], [r * 1.24, 0.54 * w], [r * 1.24, 0.88 * w]].forEach(([q, o], k) => { const X = Math.cos(a + o) * q, Y = Math.sin(a + o) * q; i || k ? s.lineTo(X, Y) : s.moveTo(X, Y); }); } s.closePath(); for(let k = 0; k < 4; k++){ const a = k / 4 * TAU + 0.4, h = new T.Path(); h.absarc(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58, r * 0.2, 0, TAU, true); s.holes.push(h); } const g = new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.015, bevelSegments: 1, curveSegments: 7}); g.translate(0, 0, -d / 2); return g; };
      b.paintV(P.bev(0.7, 0.18, 0.08, 0.03), steel, x.M(0, 0.95, -0.66)); [[-0.3, 1.2, 0.62], [0.36, 1.12, 0.46]].forEach(([px, py, h]) => b.paintV(P.bev(0.14, h, 0.07, 0.025), steel, x.M(px, py, -0.67))); b.paintV(cyl(0.06, 0.06, 0.2, 12), flat(RC.steel), x.M(-0.3, 1.45, -0.74, PI / 2, 0, 0)); tp(x.M(-0.3, 1.45, -0.82), t => { t.paintV(gearG(0.42, 10, 0.1), flat(RC.yel), M()); t.paintV(sph(0.09, 10), flat(RC.chrome), M(0, 0, -0.08)); }); spin = [0, 0, 1];
      b.paintV(gearG(0.2, 8, 0.1), flat(RC.chrome), x.M(0.42, 1.28, -0.82, 0, 0, 0.12)); b.paintV(cyl(0.05, 0.05, 0.2, 10), flat(RC.steel), x.M(0.42, 1.28, -0.74, PI / 2, 0, 0)); }
    if(key === 'screw'){ const S = x.M(RH[0], RH[1], RH[2] + 0.12, 0.25, 0, 0, 1.4, 1.4, 1.4), hp = []; for(let i = 0; i <= 64; i++){ const k = i / 64, a = k * TAU * 5, r = 0.115 * (1 - k * 0.82); hp.push([Math.cos(a) * r, Math.sin(a) * r, 0.1 + k * 0.78]); }
      b.paintV(P.lathe([[0, 0], [0.19, 0], [0.21, 0.04], [0.17, 0.1], [0, 0.12]], 18, 1), flat(RC.chrome), x.mm(S, M(0, 0, 0.09, -PI / 2, 0, 0))); b.paintV(new T.ConeGeometry(0.1, 0.92, 16), flat(RC.chrome), x.mm(S, M(0, 0, 0.5, PI / 2, 0, 0))); b.paintV(P.tube(hp, 0.024, 64, 5), flat(RC.steel), S); }
    if(key === 'wedge'){ const S = x.M(RH[0], RH[1], RH[2], 0, 0, -0.1, 1.5, 1.5, 1.5); b.paintV(P.rod(0.95, 0.045, 12), wood, x.mm(S, M(0, -0.25, 0))); b.paintV(knob(0.06, 0.05, 12), flat('#D8452E'), x.mm(S, M(0, -0.27, 0)));
      { const s = new T.Shape(); [[-0.12, -0.1], [-0.12, 0.1], [0.1, 0.13], [0.34, 0.2], [0.34, -0.2], [0.1, -0.13]].forEach(([px, py], i) => i ? s.lineTo(px, py) : s.moveTo(px, py)); const g = new T.ExtrudeGeometry(s, {depth: 0.13, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1}); g.translate(0, 0, -0.065); const p = g.attributes.position; for(let i = 0; i < p.count; i++){ const k = ss(0.06, 0.34, p.getX(i)); p.setZ(i, p.getZ(i) * (1 - 0.88 * k)); } g.computeVertexNormals(); b.paintV(g, px => C('#D8452E').lerp(C('#EEF2F6'), 1), x.mm(S, M(0, 0.6, 0.0, 0, -PI / 2, 0))); } }
    if(key === 'magnet'){ const c = [RH[0], RH[1] + 0.02, RH[2] + 0.42], r = 0.34; b.paintV(new T.TorusGeometry(r, 0.105, 12, 24, PI), px => C(px > RH[0] ? '#E0444A' : '#3F6CC8'), x.M(c[0], c[1], c[2], -PI / 2, 0, 0)); [-1, 1].forEach(q => { b.paintV(cyl(0.105, 0.105, 0.16, 18), flat(q > 0 ? '#E0444A' : '#3F6CC8'), x.M(c[0] + q * r, c[1], c[2] + 0.08, PI / 2, 0, 0)); b.paintV(cyl(0.112, 0.112, 0.16, 18), flat('#E8ECF0'), x.M(c[0] + q * r, c[1], c[2] + 0.23, PI / 2, 0, 0)); });
      b.paintV(cyl(0.12, 0.12, 0.07, 6), flat(RC.steel), x.M(c[0] + r, c[1], c[2] + 0.35, PI / 2, 0, 0)); }
    if(key === 'solar'){ b.paintV(P.bev(0.12, 1.94, 0.12, 0.03), steel, x.M(0, 1.66, -0.76)); [0.78, 1.02].forEach(y => b.paintV(P.bev(0.34, 0.1, 0.3, 0.025), cream, x.M(0, y, -0.67))); const S = x.M(0, 2.66, -0.88, 0.6, 0, 0); b.paintV(P.bev(1.5, 0.08, 1.0, 0.03), flat('#D9DEE4'), S); b.finish('gloss');
      for(let i = 0; i < 4; i++) for(let j = 0; j < 3; j++) b.paintV(G.box, (px, py, pz) => C('#1E3F8A').lerp(C('#5E94E0'), ss(-0.2, 0.2, px + pz)), x.mm(S, M(-0.51 + i * 0.34, 0.045, -0.3 + j * 0.3, 0, 0, 0, 0.32, 0.04, 0.28))); b.finish('satin'); }
    if(key === 'wind'){ b.paintV(P.rod(1.85, 0.05, 12), steel, x.M(-0.62, 0.2, -0.8)); b.paintV(P.bev(0.2, 0.1, 0.5, 0.025), flat(RC.yel), x.M(-0.5, 0.8, -0.62, 0, 0.6, 0)); b.paintV(cyl(0.04, 0.04, 0.24, 10), flat(RC.steel), x.M(-0.62, 2.0, -0.72, PI / 2, 0, 0));
      tp(x.M(-0.62, 2.0, -0.62), t => { t.paintV(sph(0.1, 12), flat(RC.yel), M(0, 0, 0.05)); ['#E0503A', '#F2C230', '#4A78D0', '#6FB856'].forEach((c, k) => t.paintV(loft([[0.05, 0, 0, 0.03, 0.03], [0.2, 0.05, 0.03, 0.13, 0.02], [0.42, 0.09, 0.05, 0.19, 0.018], [0.6, 0.06, 0.03, 0.12, 0.014], [0.67, 0.02, 0.01, 0.02, 0.008]].map(q => [q[0], q[1], q[2], q[4], q[3]]), 10, 3), (px, py) => C(c).lerp(C('#FFFFFF'), 0.25 * ss(0.3, 0.6, Math.hypot(px, py))), M(0, 0, 0, 0, 0, k * TAU / 4))); }); spin = [0, 0, 1]; }
    if(key === 'battery'){ const S = x.M(0, 1.05, -0.92, 0, 0, 0, 1.4, 1.25, 1.4); b.finish('gloss'); b.paintV(P.lathe([[0, -0.56], [0.25, -0.56], [0.28, -0.53], [0.28, 0.24]], 22, 1), flat(RC.dark), S); b.paintV(P.lathe([[0.28, 0.24], [0.288, 0.25], [0.288, 0.5], [0.25, 0.55], [0, 0.55]], 22, 1), flat('#E0903A'), S); b.finish('satin'); b.paintV(knob(0.1, 0.1, 14), flat(RC.chrome), x.mm(S, M(0, 0.54, 0)));
      b.add(BOLTG, RC.yel, x.mm(S, M(0, -0.12, -0.28, 0, PI, 0, 0.7, 0.7, 1))); [0.62, 0.98].forEach(y => b.paintV(P.bev(0.3, 0.1, 0.12, 0.03), steel, x.M(0, y, -0.6))); }
    if(key === 'worm'){ const S = x.M(0, 0.55, 0.98); b.paintV(P.lathe([[0, 0], [0.2, 0], [0.22, 0.03], [0.28, 0.27], [0.33, 0.28], [0.34, 0.38], [0.29, 0.39], [0.28, 0.33], [0, 0.32]], 20, 1), rust('#D0683A', {k: 5, amt: 0.3}), S); b.paintV(sph(0.27, 14), (px, py, pz) => C('#5A3E2A').lerp(C('#7A5636'), hs(Math.round(px * 20), Math.round(py * 20), Math.round(pz * 20))), x.mm(S, M(0, 0.3, 0, 0, 0, 0, 1, 0.28, 1)));
      const wp = [[0, 0.28, 0], [0.06, 0.48, 0.05], [-0.06, 0.66, 0.08], [0.0, 0.8, 0.14]]; b.paintV(loft(wp.map((p, i) => [...p, 0.075 - i * 0.002, 0.075 - i * 0.002]), 12, 6), (px, py) => C('#F08FA0').lerp(C('#D86A80'), Math.sin(py * 70) > 0.6 ? 1 : 0), S); b.paintV(sph(0.1, 14), flat('#F5A0AE'), x.mm(S, M(0.0, 0.84, 0.16)));
      [-1, 1].forEach(s => { b.paintV(sph(0.032, 8), flat('#FFFFFF'), x.mm(S, M(s * 0.045, 0.87, 0.24))); b.paintV(sph(0.018, 6), flat(RC.dark), x.mm(S, M(s * 0.045, 0.87, 0.267))); }); b.add(P.tube([[-0.035, 0, 0], [0, -0.018, 0.006], [0.035, 0, 0]], 0.009, 6, 5), '#8A3A4A', x.mm(S, M(0, 0.815, 0.255))); [-1, 1].forEach(s => b.paintV(loft([[s * 0.12, 0.33, 0.1, 0.02, 0.012], [s * 0.16, 0.44, 0.12, 0.06, 0.012], [s * 0.2, 0.54, 0.13, 0.006, 0.006]], 6, 3), flat('#7CC04A'), S)); }
    if(sleep){ head.rotation.x = 0.32; head.rotation.z = 0.18; eyes.scale.y = 0.12; }
    return {tool: key, name: BOTS[key][0], head: 'head', eyes: 'eyes', cap: 'cap', part: tool ? 'tool' : null, spin, clips: ['idle', 'sleep', 'wake', 'hop']}; });

  /* ================= ⛑️ hard hat for the Avatar (head space, ONE piece list → pool prop + ThreeChibi HEAD gear) ================= */
  const HAT = () => [[new T.SphereGeometry(0.34, 16, 6, 0, TAU, 0, PI / 2), RC.yel, [0, 0, 0], null, [1.0, 0.86, 1.08], 'gloss'],
    [new T.TorusGeometry(0.335, 0.03, 4, 12, PI), '#E0AE1E', [0, 0, 0], [0, PI / 2, 0], [1, 0.87, 1.08], 'gloss'],
    [new T.CylinderGeometry(0.4, 0.42, 0.03, 16), RC.yel, [0, 0.005, 0.05], null, [1, 1, 1.12], 'gloss'],
    [new T.CylinderGeometry(0.07, 0.07, 0.02, 10), '#4FA86A', [0, 0.17, 0.33], [1.15, 0, 0], null, null]];
  const chibi = {name: '⛑️ Hard hat', buns: 'low', tuck: {p: [0, 0.18, -0.02], r: [-0.14, 0, 0], y: -0.03, in: [0.32, 0.272, 0.347]}, build(g, add){ const h = new T.Group(); h.position.set(0, 0.18, -0.02); h.rotation.set(-0.14, 0, 0); g.add(h); HAT().forEach(([geo, c, p, r, s, k]) => add(h, geo, c, p, r, s, k)); }};
  P.add('rc-hat1', {name: 'hard hat for the Avatar (head space m) = ThreeChibi HEAD gear hardhat', tags: 'hard hat helmet builder construction safety avatar wear rust pinball', kind: 'small', max: 400, size: [0.84, 0.94, 0.33], solid: false,
    story: 'the helper bots hand you one when you join the Rust City crew', by: '🎯 Pinball 3D c3-pb6b → 3dkit 3d-rc1', chibi, wear: CH => { if(CH && CH.SLOTS && CH.SLOTS.head) CH.SLOTS.head.hardhat = chibi; return 'hardhat'; }}, x => {
    HAT().forEach(([geo, c, p, r, s]) => x.b.add(geo, c, x.M(p[0], p[1], p[2], ...(r || [0, 0, 0]), ...(s || [1, 1, 1]))));
    return {slot: 'head', key: 'hardhat'}; });
});
// 🗂️ FAMILY rc END
