
// 🗂️ FAMILY cr START — 🐞 critters: 12 Island 1 bugs at true size, close-up + far LOD (🧳 Avateer av-farm5p bug journal · 🔭 Creatursue reuse) · 🦜 hornbill linked from CreatursueCreatures
window.ThreeProps.family('cr', P => {
  const T = P.T, G = P.G, M = (...a) => P.M0(...a), PI = Math.PI, TAU = PI * 2;
  const V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
  const hs = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
  const fr = v => v - Math.floor(v), cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const SPH = {hi: new T.SphereGeometry(1, 18, 12), md: new T.SphereGeometry(1, 12, 8), lo: new T.SphereGeometry(1, 7, 5)};
  const DOME = new T.SphereGeometry(1, 20, 8, 0, TAU, 0, PI / 2), DOMEhi = new T.SphereGeometry(1, 36, 14, 0, TAU, 0, PI / 2), DOMElo = new T.SphereGeometry(1, 8, 3, 0, TAU, 0, PI / 2);
  /* see-through wings (dragonfly · bee · cicada): vertex colours on one shared material, never inked */
  const WINGM = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false});
  const glowMat = (op) => new T.MeshBasicMaterial({color: '#E4F27C', transparent: true, opacity: op, depthWrite: false});

  /* a mirrored matrix (left wing = right wing × scale x −1) turns faces inside out: flip the winding back so the kit lights + culls them right */
  const flipW = g => { const n = g.index ? g.toNonIndexed() : g.clone(), a = n.attributes.position.array; for(let i = 0; i < a.length; i += 9) for(let k = 0; k < 3; k++){ const t = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = t; } return n; };
  const side = (sd, m) => sd < 0 ? new T.Matrix4().makeScale(-1, 1, 1).multiply(m) : m;   /* the left wing = the right wing's matrix mirrored across the body */
  const fixW = (g, m) => m.determinant() < 0 ? flipW(g) : g;
  /* ---------- 🧰 the bug kit: everything is drawn in BODY UNITS and scaled by s (true size in metres) ---------- */
  function kit(x, s){ const U = x.M(0, 0, 0, 0, 0, 0, s), b = x.b;
    const um = (px, py, pz, rx, ry, rz, sx, sy, sz) => x.mm(U, M(px, py, pz, rx, ry, rz, sx, sy, sz));
    const paintL = (g, fn, m) => { const iv = m.clone().invert(), lv = new T.Vector3(); b.paintV(fixW(g, m), (px, py, pz, nx, ny, nz) => { lv.set(px, py, pz).applyMatrix4(iv); return fn(lv.x, lv.y, lv.z, ny); }, m); };   /* paint in the part's OWN coords (unit sphere / wing plane) */
    const paintF = (g, fn, m) => { const iv = m.clone().invert(), lv = new T.Vector3(); b.paint(fixW(g, m), (f, gl) => { const q = gl.attributes.position.array, i = Math.round(f) * 9; lv.set((q[i] + q[i + 3] + q[i + 6]) / 3, (q[i + 1] + q[i + 4] + q[i + 7]) / 3, (q[i + 2] + q[i + 5] + q[i + 8]) / 3).applyMatrix4(iv); return fn(lv.x, lv.y, lv.z, 1); }, m); };   /* crisp wing patterns: one colour per face, in the part's own coords */
    const addM = (g, col, m) => b.add(fixW(g, m), col, m);
    const ell = (col, p, r, rot, q) => { const m = um(p[0], p[1], p[2], rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0, r[0], r[1], r[2]); if(typeof col === 'function') paintL(SPH[q || 'md'], col, m); else b.add(SPH[q || 'md'], col, m); };
    const segG = (a, c, r0, r1, rad) => { const d = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]), L = Math.max(1e-4, d.length()), g = new T.CylinderGeometry(r1, r0, L, rad || 5, 1);
      g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(a[0], a[1], a[2]); return g; };
    const seg = (a, c, r0, r1, col, rad) => b.add(segG(a, c, r0, r1 == null ? r0 : r1, rad), col, U);
    const knob = (p, r, col) => b.add(G.ico1, col, um(p[0], p[1], p[2], 0, 0, 0, r * 2));
    /* a jointed leg (right side given, mirrored with sd) — pts = hip · knee · ankle · foot, radii taper r0 → r1 */
    const leg = (pts, r0, r1, col, sd) => { const q = pts.map(p => [p[0] * sd, p[1], p[2]]);
      for(let i = 0; i < q.length - 1; i++){ const ra = r0 + (r1 - r0) * i / (q.length - 1), rb = r0 + (r1 - r0) * (i + 1) / (q.length - 1); seg(q[i], q[i + 1], ra, rb, col); if(i) knob(q[i], ra * 1.05, col); } return q; };
    const tube = (pts, r, col, n, rad) => b.add(P.tube(pts, r, n || 10, rad || 4), col, U);
    return {U, um, b, ell, seg, segG, knob, leg, tube, paintL, paintF, addM}; }
  /* a wing as a polar fan from its root (butterflies · moths): angle a from +x (out) toward +z (front), radius R(t) t = 0…1 across the fan · both faces */
  function fan(Rf, a0, a1, na, nr, lift){ const pos = [0, 0, 0], idx = [];
    for(let j = 1; j <= nr; j++) for(let i = 0; i <= na; i++){ const t = i / na, a = a0 + (a1 - a0) * t, r = Rf(t) * j / nr; pos.push(Math.cos(a) * r, (lift || 0) * (j / nr) * (j / nr), Math.sin(a) * r); }
    const v = (j, i) => 1 + (j - 1) * (na + 1) + i;
    for(let i = 0; i < na; i++) idx.push(0, v(1, i + 1), v(1, i));
    for(let j = 1; j < nr; j++) for(let i = 0; i < na; i++){ const a = v(j, i), c = v(j, i + 1), d = v(j + 1, i), e = v(j + 1, i + 1); idx.push(a, c, e, a, e, d); }
    return twoFace(pos, idx); }
  /* a wing as a strip along +x (dragonfly · bee · cicada · lantern bug): span L, front edge zf(u), back edge zb(u) */
  function strip(L, zf, zb, nu, nv){ const pos = [], idx = [];
    for(let i = 0; i <= nu; i++) for(let j = 0; j <= nv; j++){ const u = i / nu, w = j / nv; pos.push(L * u, 0, zb(u) + (zf(u) - zb(u)) * w); }
    for(let i = 0; i < nu; i++) for(let j = 0; j < nv; j++){ const a = i * (nv + 1) + j, c = a + 1, d = a + nv + 1, e = d + 1; idx.push(a, c, e, a, e, d); }
    return twoFace(pos, idx); }
  function twoFace(pos, idx){ const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const u = new T.BufferGeometry(); u.setAttribute('position', new T.Float32BufferAttribute(pos.map((v, i) => i % 3 === 1 ? v - 0.004 : v), 3)); u.setIndex(idx.slice().reverse());
    return P.merge([g, u]); }
  /* a see-through wing mesh: colours per vertex from fn(u, w) (u along the span, w across) */
  function glass(g, fn){ const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(); let x0 = 1e9, x1 = -1e9;
    for(let i = 0; i < p.count; i++){ x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i)); }
    for(let i = 0; i < p.count; i++){ fn((p.getX(i) - x0) / (x1 - x0 || 1), p.getZ(i), c); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); const m = new T.Mesh(g, WINGM); m.userData.ink = false; m.userData.noFoot = true; return m; }
  const lerpR = keys => t => { for(let i = 0; i < keys.length - 1; i++) if(t <= keys[i + 1][0]){ const k = sm(keys[i][0], keys[i + 1][0], t); return keys[i][1] + (keys[i + 1][1] - keys[i][1]) * k; } return keys[keys.length - 1][1]; };
  const info = (s, len, look, eye, lod, more) => Object.assign({len: +(len * s).toFixed(4), look: +look.toFixed(3), eye: eye.map(v => +(v * s).toFixed(4)), lod: lod || 'close'}, more || {});
  const far = x => x.o.lod === 'far';
  const META = (name, tags, size, story) => ({solid: false, fine: true, kind: 'hero', name, tags: tags + ' bug island1', size, story, by: '🧳 av-farm5p → 3dkit 3d-bug1'});

  /* 🐞 เต่าทอง LADYBIRD (Coccinella transversalis, the Thai garden one): shiny red dome, black spots + seam, black shield with two white patches, short clubbed feelers · 7.5 mm */
  P.add('cr-ladybird1', META('ladybird เต่าทอง 7 mm, black spots {lod far}', 'ladybird ladybug beetle aphid garden', [0.0071, 0.0091, 0.0039], 'one ladybird eats many aphids a day'), x => {
    const s = 0.0075, k = kit(x, s), RED = C('#C22A1C'), HI = C('#E86A52'), BLK = C('#1E1A18'), c = new T.Color();
    if(far(x)){ k.b.add(DOMElo, '#C22A1C', k.um(0, 0.06, -0.05, 0, 0, 0, 0.4, 0.42, 0.48)); k.ell('#1E1A18', [0, 0.1, 0.38], [0.2, 0.12, 0.14], 0, 'lo'); return info(s, 1, 0.05, [0, 0.12, 0.5], 'far'); }
    const SP = [[0, 0.82, 0.2], [0.46, 0.42, 0.2], [0.62, -0.18, 0.2], [0.34, -0.66, 0.17]];   /* spot centres on the dome (x, z) + size, mirrored */
    k.paintL(DOMEhi, (lx, ly, lz, ny) => { c.copy(RED); if(Math.abs(lx) < 0.035 && lz < 0.9) return c.copy(BLK).lerp(RED, 0.25);   /* the seam between the wing cases */
      if(ny > 0.75 && lx > 0.05 && lz > 0.1) c.lerp(HI, 0.45 * (ny - 0.75) / 0.25); return c.lerp(BLK, ly < 0.12 ? 0.25 : 0); }, k.um(0, 0.08, -0.07, 0, 0, 0, 0.41, 0.42, 0.47));
    for(const [sx0, sz, r] of SP) for(const sd of sx0 ? [-1, 1] : [1]){ const sx = sx0 * sd, ly = Math.sqrt(Math.max(0, 1 - sx * sx - sz * sz)), n = V(sx / 0.41, ly / 0.42, sz / 0.47).normalize();   /* round black spots sit ON the dome */
      k.b.add(SPH.md, '#1E1A18', x.mm(k.um(sx * 0.41, 0.08 + ly * 0.42, -0.07 + sz * 0.47), new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), n)).multiply(new T.Matrix4().makeScale(r * 0.42, 0.012, r * 0.42)))); }
    k.ell('#2A2220', [0, 0.085, -0.05], [0.39, 0.04, 0.45], 0, 'lo');   /* belly plate closes the dome */
    k.ell((lx, ly, lz) => c.copy(Math.abs(lx) > 0.62 && lz > 0.15 && ly > -0.2 ? C('#E8E2CC') : BLK), [0, 0.15, 0.34], [0.27, 0.13, 0.15], [0.15, 0, 0]);   /* pronotum: the black shield with white side patches */
    k.ell((lx, ly, lz) => c.copy(Math.abs(lx) > 0.5 && Math.abs(lx) < 0.8 && ly > 0.25 && lz > 0.45 ? C('#E0D8C0') : BLK), [0, 0.1, 0.45], [0.17, 0.1, 0.1]);   /* head + the two pale eye marks */
    for(const sd of [-1, 1]){ k.tube([[sd * 0.07, 0.12, 0.53], [sd * 0.14, 0.17, 0.6], [sd * 0.19, 0.17, 0.64]], 0.012, '#2A2220', 6, 3); k.knob([sd * 0.2, 0.17, 0.65], 0.025, '#2A2220');
      for(const z of [0.24, 0.06, -0.12]) k.leg([[0.12, 0.09, z], [0.33, 0.13, z + 0.04], [0.42, 0.02, z + (z > 0.1 ? 0.1 : -0.04)], [0.46, 0, z + (z > 0.1 ? 0.14 : -0.08)]], 0.034, 0.02, '#1E1A18', sd); }
    return info(s, 1, 0.045, [0, 0.12, 0.5]); });

  /* 🙏 ตั๊กแตนตำข้าว PRAYING MANTIS (Hierodula): long neck (prothorax), triangle head with big eyes + dark pupils, folded spiked front legs, leaf-green wing cases · head = own child mesh 'head' (pivot at the neck, TURN IT to look at the kid) · 8 cm */
  P.add('cr-mantis1', META('praying mantis ตั๊กแตนตำข้าว 8 cm, head turns {lod far}', 'mantis praying hunter garden', [0.0543, 0.0915, 0.0478], 'turns its head to look right at you'), x => {
    const s = 0.08, k = kit(x, s), G1 = '#76A646', G2 = '#5C8C38', G3 = '#9CC468', c = new T.Color(), gc = C(G1), gd = C(G2), gl = C(G3);
    if(far(x)){ k.seg([0, 0.2, -0.45], [0, 0.22, 0.1], 0.07, 0.05, G1); k.seg([0, 0.22, 0.1], [0, 0.32, 0.4], 0.03, 0.025, G1); k.ell(G1, [0, 0.34, 0.43], [0.08, 0.05, 0.05], 0, 'lo');
      for(const sd of [-1, 1]){ k.seg([sd * 0.03, 0.2, 0], [sd * 0.3, 0, 0.15], 0.015, 0.012, G2); k.seg([sd * 0.03, 0.2, -0.05], [sd * 0.32, 0, -0.3], 0.015, 0.012, G2); } return info(s, 1, 0.3, [0, 0.34, 0.45], 'far'); }
    k.ell((lx, ly, lz) => c.copy(gc).lerp(gd, fr(lz * 4.5) < 0.18 ? 0.6 : ly < -0.3 ? 0.25 : 0), [0, 0.19, -0.25], [0.075, 0.06, 0.27], [0.12, 0, 0]);   /* abdomen, segment rings */
    k.ell((lx, ly, lz) => { c.copy(gc).lerp(gl, 0.35); if(Math.abs(lx) < 0.06) c.lerp(gd, 0.5); if(Math.hypot(lx - 0.35, lz - 0.45) < 0.12) c.lerp(C('#E8E2B0'), 0.6); return c; }, [0, 0.245, -0.26], [0.09, 0.03, 0.32], [0.1, 0, 0]);   /* tegmina: leaf wing cases with a mid vein + pale stigma */
    k.ell(G1, [0, 0.21, 0.04], [0.05, 0.045, 0.1]); k.seg([0, 0.21, 0.1], [0, 0.31, 0.36], 0.03, 0.022, G1, 7); k.ell(G2, [0, 0.29, 0.31], [0.04, 0.03, 0.05]);   /* thorax + long prothorax "neck" */
    for(const sd of [-1, 1]){   /* raptorial front legs folded like praying hands: coxa down, femur up with spines, tibia folded back */
      const q = k.leg([[0.025, 0.29, 0.32], [0.045, 0.19, 0.42], [0.05, 0.31, 0.49], [0.04, 0.235, 0.45]], 0.024, 0.014, G1, sd);
      for(let i = 1; i <= 3; i++){ const t = i / 4, p = [q[1][0] + (q[2][0] - q[1][0]) * t, q[1][1] + (q[2][1] - q[1][1]) * t, q[1][2] + (q[2][2] - q[1][2]) * t]; k.b.add(new T.ConeGeometry(0.006, 0.03, 4), '#B8C27A', k.um(p[0] - sd * 0.012, p[1], p[2] - 0.012, 0, 0, sd * 1.3)); }
      k.leg([[0.04, 0.2, 0.06], [0.2, 0.3, 0.13], [0.3, 0.03, 0.2], [0.33, 0, 0.24]], 0.014, 0.01, G2, sd);   /* mid leg */
      k.leg([[0.04, 0.19, -0.02], [0.22, 0.3, -0.13], [0.31, 0.03, -0.32], [0.33, 0, -0.37]], 0.014, 0.01, G2, sd); }   /* hind leg */
    /* the head: own mesh, built around its neck pivot */
    const hb = new P.K.Bld(), hm = (px, py, pz, rx, ry, rz, sx, sy, sz) => M(px, py, pz, rx, ry, rz, sx, sy, sz);
    hb.add(SPH.md, G1, hm(0, 0.01, 0.03, 0, 0, 0, 0.07, 0.055, 0.035)); hb.add(new T.ConeGeometry(0.03, 0.06, 6), G2, hm(0, -0.045, 0.045, PI, 0, 0));   /* face + mouth parts */
    for(const sd of [-1, 1]){ const ev = new T.SphereGeometry(1, 10, 8), EYE = C('#B8CC7A'), PUP = C('#2A2A1E'), cc = new T.Color();
      const em = hm(sd * 0.072, 0.03, 0.03, 0, 0, 0, 0.038, 0.048, 0.04), iv = em.clone().invert(), lv = new T.Vector3();
      hb.paintV(ev, (px, py, pz) => { lv.set(px, py, pz).applyMatrix4(iv); return cc.copy(lv.z > 0.78 && Math.abs(lv.y) < 0.45 ? PUP : EYE); }, em);   /* the dark pseudo-pupil that "follows" you */
      hb.add(P.tube([[sd * 0.02, 0.04, 0.05], [sd * 0.1, 0.17, 0.16], [sd * 0.18, 0.26, 0.12]], 0.005, 10, 3), G2); }
    const head = hb.mesh(); head.name = 'head'; x.extra(head, k.um(0, 0.325, 0.4));
    return info(s, 1, 0.24, [0, 0.35, 0.45], 'close', {head: 'head', pivot: [0, +(0.325 * s).toFixed(4), +(0.4 * s).toFixed(4)]}); });

  /* 🦋 ผีเสื้อหางติ่ง LIME BUTTERFLY (Papilio demoleus — the lime swallowtail has NO tails): black-brown wings, yellow spot bands, red + blue eye spot on each hind wing · basks with wings open
     {open 0–1 (1 flat, 0 = closed up)} · {stage: 'egg' 1 mm · 'caterpillar' 4 cm green with a brown-white saddle + false eyes · 'chrysalis' 3 cm green, horned, silk belt (origin = its tail tip, leans up +z) · 'adult'} · wingspan 9 cm */
  const LF = {fwR: lerpR([[0, 0.3], [0.45, 0.43], [0.8, 0.5], [0.92, 0.42], [1, 0.15]]), hwR: lerpR([[0, 0.19], [0.3, 0.33], [0.62, 0.37], [1, 0.28]])};
  function caterpillar(x, L){ const k = kit(x, L), GR = C('#78AC46'), GD = C('#4E7E30'), BR = C('#7A5A3A'), WH = C('#E6E0CC'), c = new T.Color();
    const prof = [[0, -0.5], [0.05, -0.47], [0.08, -0.4], [0.085, -0.2], [0.09, 0.05], [0.11, 0.2], [0.12, 0.3], [0.1, 0.4], [0.07, 0.46], [0, 0.48]].map(([r, y]) => new T.Vector2(r, y));
    const g = new T.LatheGeometry(new T.SplineCurve(prof).getPoints(30), 14); g.rotateX(PI / 2);   /* lathe axis → +z (head front) */
    k.paintL(g, (lx, ly, lz) => { c.copy(GR); const a = Math.atan2(lx, ly);   /* a = 0 on top */
      if(fr((lz + 0.5) * 11) < 0.1) c.lerp(GD, 0.5);   /* segment creases */
      if(Math.abs(lz + 0.02 + 0.25 * Math.abs(a)) < 0.06 && Math.abs(a) < 1.6) c.copy(BR).lerp(WH, Math.abs(a) > 1.1 ? 0.7 : 0);   /* the slanted brown-white saddle */
      if(lz > 0.22 && lz < 0.3 && Math.abs(Math.abs(a) - 0.6) < 0.18) c.copy(C('#1E1A16'));   /* false eye spots on the hump */
      if(ly < -0.06) c.lerp(C('#A8C88A'), 0.4); return c; }, k.um(0, 0.1, 0));
    k.ell('#8A6A3E', [0, 0.07, 0.49], [0.055, 0.05, 0.04]);   /* head */
    for(const sd of [-1, 1]) for(const z of [-0.42, -0.2, -0.12, -0.04, 0.04, 0.32, 0.38, 0.43]) k.ell(z > 0.3 ? '#5A4A30' : '#6E9A40', [sd * 0.055, 0.02, z], [0.022, 0.025, 0.022], 0, 'lo');   /* true legs (dark, front) + prolegs */
    return info(L, 1, 0.12, [0, 0.12, 0.5], 'close', {stage: 'caterpillar'}); }
  function chrysalis(x){ const L = 0.03, k = kit(x, L), GR = C('#7CB050'), GL = C('#A8CC70'), c = new T.Color(), TILT = 0.62;
    const prof = [[0, 0], [0.04, 0.04], [0.1, 0.18], [0.14, 0.4], [0.13, 0.55], [0.09, 0.7], [0.1, 0.8], [0.06, 0.92], [0, 0.95]].map(([r, y]) => new T.Vector2(r, y));
    const g = new T.LatheGeometry(new T.SplineCurve(prof).getPoints(16), 7);   /* 7 sides = the angular pupa */
    k.paintL(g, (lx, ly, lz) => c.copy(GR).lerp(GL, Math.abs(Math.sin(Math.atan2(lx, lz) * 3.5)) < 0.3 ? 0.55 : 0).lerp(C('#C8B860'), ly > 0.5 && ly < 0.56 ? 0.5 : 0), k.um(0, 0, 0, TILT, 0, 0, 1, 1, 0.8));
    const top = [0, 0.95 * Math.cos(TILT), 0.95 * Math.sin(TILT)];
    for(const sd of [-1, 1]) k.b.add(new T.ConeGeometry(0.03, 0.12, 5), '#6E9E44', k.um(sd * 0.04, top[1] - 0.05, top[2] + 0.02, TILT - 0.3, 0, -sd * 0.3));   /* the 2 head horns */
    k.b.add(new T.TorusGeometry(0.15, 0.006, 3, 16), '#D8D0B8', k.um(0, 0.42 * Math.cos(TILT), 0.42 * Math.sin(TILT) - 0.06, TILT + 0.2, 0, 0));   /* the silk belt */
    k.ell('#5A4A30', [0, 0.01, 0], [0.03, 0.02, 0.03], 0, 'lo');   /* cremaster stuck to the twig */
    return info(L, 1, 0.1, top, 'close', {stage: 'chrysalis', top: top.map(v => +(v * L).toFixed(4))}); }
  P.add('cr-limefly1', META('lime butterfly ผีเสื้อหางติ่ง {open, stage, lod}', 'butterfly swallowtail caterpillar chrysalis egg life cycle', [0.0876, 0.0744, 0.0193], 'egg → caterpillar → chrysalis → butterfly'), x => {
    const st = x.o.stage || 'adult';
    if(st === 'egg'){ const k = kit(x, 0.0012); k.ell('#E2CE6A', [0, 0.45, 0], [0.5, 0.45, 0.5], 0, 'md'); return info(0.0012, 1, 0.012, [0, 0.5, 0], 'close', {stage: 'egg'}); }
    if(st === 'caterpillar') return caterpillar(x, 0.042);
    if(st === 'chrysalis') return chrysalis(x);
    const s = 0.105, k = kit(x, s), open = cl(x.o.open == null ? 0.85 : +x.o.open, 0, 1), tilt = (1 - open) * PI * 0.48, DK = C('#3B3128'), YE = C('#E6C65A'), RD = C('#C8442E'), BL = C('#4A6EA8'), c = new T.Color();
    if(far(x)){ for(const sd of [-1, 1]){ k.addM(fan(LF.fwR, -0.25, 1.1, 4, 1), '#4A3E30', k.um(sd * 0.02, 0.07, 0.04, 0, 0, sd * tilt, sd, 1, 1)); k.addM(fan(LF.hwR, -1.65, -0.2, 3, 1), '#A08A3E', k.um(sd * 0.02, 0.068, 0, 0, 0, sd * tilt, sd, 1, 1)); }
      k.seg([0, 0.06, -0.18], [0, 0.065, 0.1], 0.02, 0.025, '#2A2320'); k.seg([0, 0.06, 0.02], [0, 0, 0.02], 0.01, 0.01, '#2A2320'); return info(s, 0.3, 0.2, [0, 0.07, 0.1], 'far', {open}); }
    const FW = (lx, ly, lz) => { const a = Math.atan2(lz, lx), t = (a + 0.26) / 1.34, u = Math.hypot(lx, lz) / Math.max(0.05, LF.fwR(cl(t, 0, 1))); c.copy(DK);
      if(u > 0.95) return c.lerp(C('#5A4C3C'), 0.6);
      if(u < 0.3 && t > 0.15 && t < 0.75 && fr(t * 5) < 0.35) return c.copy(YE).lerp(DK, 0.45);   /* dusky yellow streaks at the base */
      const cell = Math.floor(t * 7), ce = 0.54 + 0.06 * Math.sin(cell * 2.3); if(Math.abs(u - ce) < 0.1 && fr(t * 7) > 0.12 && fr(t * 7) < 0.84 && t < 0.97) return c.copy(YE);   /* the spot band */
      if(u > 0.82 && u < 0.92 && fr(t * 11) > 0.25 && fr(t * 11) < 0.75) return c.copy(YE);   /* edge dots */
      return c; };
    const HW = (lx, ly, lz) => { const a = Math.atan2(lz, lx), t = (a + 1.66) / 1.45, u = Math.hypot(lx, lz) / Math.max(0.05, LF.hwR(cl(t, 0, 1))); c.copy(DK);
      const e = Math.hypot((t - 0.08) * 1.6, u - 0.45); if(e < 0.07) return c.copy(RD); if(e < 0.1) return c.copy(BL);   /* red eye spot + blue ring by the body */
      if(t > 0.86 && u > 0.55 && u < 0.7) return c.copy(BL).lerp(DK, 0.2); if(t > 0.85 && Math.abs(u - 0.42) < 0.06) return c.copy(C('#C8642E'));
      if(u > 0.27 && u < 0.6 && t > 0.18) return fr(t * 9) < 0.08 ? c.lerp(YE, 0.35) : c.copy(YE);   /* the broad yellow band, dark veins */
      if(u > 0.78 && u < 0.9 && fr(t * 8) > 0.2 && fr(t * 8) < 0.8) return c.copy(YE);
      return u > 0.96 ? c.lerp(C('#4A3E30'), 0.5) : c; };
    for(const sd of [-1, 1]){ const scal = t => 1 - 0.05 * Math.abs(Math.sin(t * PI * 6));
      k.paintF(fan(LF.fwR, -0.26, 1.08, 22, 10, 0.02), FW, k.um(sd * 0.022, 0.07, 0.04, 0, 0, sd * tilt, sd, 1, 1));
      k.paintF(fan(t => LF.hwR(t) * scal(t), -1.66, -0.21, 18, 8, 0.015), HW, k.um(sd * 0.02, 0.066, 0.005, 0, 0, sd * tilt, sd, 1, 1));
      k.tube([[sd * 0.012, 0.08, 0.1], [sd * 0.05, 0.11, 0.19], [sd * 0.075, 0.125, 0.27]], 0.004, '#2A2320', 8, 3); k.ell('#2A2320', [sd * 0.077, 0.126, 0.275], [0.012, 0.012, 0.02], 0, 'lo');   /* clubbed feelers */
      for(const [z, fz] of [[0.06, 0.13], [0.035, 0.04], [0.01, -0.06]]) k.leg([[0.012, 0.05, z], [0.05, 0.07, (z + fz) / 2], [0.075, 0, fz]], 0.005, 0.004, '#3A3028', sd); }
    k.ell((lx, ly, lz) => c.copy(DK).lerp(YE, Math.abs(lx) > 0.6 && ly < 0.3 ? 0.6 : 0), [0, 0.065, 0.03], [0.028, 0.03, 0.05]);   /* thorax, pale side lines */
    k.ell((lx, ly) => c.copy(DK).lerp(C('#D8C890'), ly < 0 ? 0.7 : 0), [0, 0.058, -0.09], [0.02, 0.02, 0.105]);   /* abdomen, pale belly */
    k.ell('#2A2320', [0, 0.068, 0.09], [0.024, 0.024, 0.024]); for(const sd of [-1, 1]) k.ell('#5A5040', [sd * 0.017, 0.072, 0.098], [0.012, 0.014, 0.012], 0, 'lo');
    return info(s, 0.3, 0.16, [0, 0.07, 0.1], 'close', {open, stage: 'adult'}); });

  /* 🐝 ชันโรง STINGLESS BEE (Tetragonula): a tiny black bee, big head, elbowed feelers, see-through wings longer than the body with WHITE TIPS, pollen baskets on the hind legs · 4.5 mm */
  P.add('cr-bee1', META('stingless bee ชันโรง 4.5 mm {lod far}', 'bee stingless pollinate melon hive', [0.0027, 0.0061, 0.0024], 'Thai farmers keep them in log hives to pollinate fruit'), x => {
    const s = 0.0045, k = kit(x, s), BK = C('#1E1A18'), FZ = C('#6E6A62'), c = new T.Color();
    if(far(x)){ k.ell('#1E1A18', [0, 0.25, 0.05], [0.15, 0.15, 0.45], 0, 'lo'); k.seg([0, 0.25, 0], [0, 0, 0], 0.05, 0.05, '#2A2420'); return info(s, 1, 0.03, [0, 0.27, 0.4], 'far'); }
    k.ell((lx, ly) => c.copy(BK).lerp(C('#3A2A20'), ly > 0.6 ? 0 : 0.2), [0, 0.27, 0.36], [0.17, 0.16, 0.12]);   /* head */
    for(const sd of [-1, 1]) k.ell('#3A2C22', [sd * 0.13, 0.29, 0.37], [0.05, 0.1, 0.07], 0, 'lo');   /* eyes */
    k.ell((lx, ly, lz) => c.copy(BK).lerp(FZ, Math.abs(lx) > 0.55 && hs(Math.round(lx * 20), Math.round(ly * 20), Math.round(lz * 20)) > 0.4 ? 0.7 : 0), [0, 0.28, 0.13], [0.17, 0.16, 0.18]);   /* fuzzy thorax */
    k.ell((lx, ly, lz) => c.copy(C('#2E241C')).lerp(C('#5A4632'), fr((lz + 1) * 2.5) < 0.2 ? 0.7 : 0), [0, 0.23, -0.2], [0.15, 0.13, 0.22]);   /* abdomen, pale bands */
    for(const sd of [-1, 1]){ k.tube([[sd * 0.05, 0.34, 0.45], [sd * 0.1, 0.46, 0.5]], 0.014, '#2A2018', 4, 3); k.tube([[sd * 0.1, 0.46, 0.5], [sd * 0.16, 0.5, 0.66], [sd * 0.2, 0.46, 0.8]], 0.013, '#2A2018', 8, 3);   /* elbowed feelers */
      k.leg([[0.08, 0.17, 0.2], [0.18, 0.2, 0.27], [0.22, 0, 0.33]], 0.028, 0.018, '#1E1A18', sd); k.leg([[0.09, 0.17, 0.1], [0.21, 0.2, 0.1], [0.26, 0, 0.06]], 0.028, 0.018, '#1E1A18', sd);
      const hq = k.leg([[0.09, 0.17, 0.02], [0.22, 0.22, -0.1], [0.27, 0, -0.28]], 0.03, 0.024, '#1E1A18', sd); k.ell('#C8963C', [(hq[1][0] + hq[2][0]) / 2, (hq[1][1] + hq[2][1]) / 2, (hq[1][2] + hq[2][2]) / 2], [0.04, 0.05, 0.06], 0, 'lo');   /* pollen basket */
      const wg = strip(0.68, u => 0.05 + 0.07 * Math.sin(PI * Math.pow(u, 0.7)), u => -0.03 - 0.06 * Math.sin(PI * u), 8, 3);
      const wm = glass(wg, (u, w, cc) => cc.set(u > 0.82 ? '#F4F4EE' : '#C8D0D4').lerp(C('#4A4038'), w > 0.08 && u < 0.5 ? 0.5 : 0));
      x.extra(wm, x.mm(k.U, side(sd, x.mm(M(0.09, 0.4, 0.14), x.mm(M(0, 0, 0, 0, 0, 0.25), M(0, 0, 0, 0, PI / 2 - 0.15, 0)))))); }
    return info(s, 1, 0.025, [0, 0.3, 0.45]); });

  /* 🐉 แมลงปอ DRAGONFLY (Crocothemis servilia, the scarlet skimmer of Thai ditches): huge eyes meeting on top, red body with a thin black back line, 4 flat see-through wings
     with dark wing spots + amber hind-wing bases · {perch: h m} = sits on a reed tip h above the ground (info.perch) · 4.5 cm body, 7 cm span */
  P.add('cr-dragonfly1', META('scarlet dragonfly แมลงปอ {perch h, lod far}', 'dragonfly skimmer ditch pond clean water', [0.0746, 0.0558, 0.0182], 'its babies live under water, only in clean water'), x => {
    const s = 0.045, k = kit(x, s), RD = C('#B8402E'), RL = C('#D0664A'), BK = C('#2A1E1A'), c = new T.Color(), ph = Math.max(0, +x.o.perch || 0), up = ph / s;
    const Y = (v) => v + up;
    if(ph){ const rh = up - 0.02; k.tube([[0.0, 0, -0.06], [0.02, rh * 0.5, -0.05], [0.0, rh, -0.03]], 0.035, '#8A8A4A', 8, 5); k.ell('#A49A5A', [0, rh, -0.03], [0.045, 0.06, 0.045], 0, 'lo'); }
    if(far(x)){ k.seg([0, Y(0.25), -0.6], [0, Y(0.25), 0.4], 0.035, 0.06, '#B8402E'); k.ell('#9A3A2A', [0, Y(0.3), 0.46], [0.14, 0.1, 0.08], 0, 'lo');
      for(const sd of [-1, 1]) for(const z of [0.36, 0.25]){ const w = strip(0.78, () => 0.06, () => -0.06, 1, 1); x.extra(glass(w, (u, ww, cc) => cc.set('#D8DEDE')), k.um(sd * 0.04, Y(0.3), z, 0, 0, 0, sd, 1, 1)); }
      k.seg([0, Y(0.2), 0.3], [0, Y(0), 0.3], 0.02, 0.02, '#2A1E1A'); return info(s, 1, 0.2, [0, Y(0.3), 0.5], 'far', {perch: ph ? [0, +ph.toFixed(3), 0] : null}); }
    const ab = new T.LatheGeometry(new T.SplineCurve([[0, -0.66], [0.022, -0.6], [0.03, -0.45], [0.034, -0.1], [0.04, 0.08], [0.052, 0.16], [0.045, 0.22], [0, 0.24]].map(([r, y]) => new T.Vector2(r, y))).getPoints(24), 9); ab.rotateX(PI / 2);
    k.paintL(ab, (lx, ly, lz) => { c.copy(RD); if(ly > 0.02 && Math.abs(lx) < 0.009) return c.copy(BK); if(fr((lz + 1) * 9) < 0.08) c.lerp(BK, 0.45); if(ly < -0.01) c.lerp(RL, 0.4); return c; }, k.um(0, Y(0.26), 0.0, 0, 0, 0, 1, 0.85, 1));   /* slim abdomen */
    k.ell((lx, ly) => c.copy(RD).lerp(C('#7A2E22'), ly > 0.4 ? 0.4 : 0), [0, Y(0.25), 0.31], [0.085, 0.1, 0.13], [-0.35, 0, 0]);   /* thorax */
    for(const sd of [-1, 1]) k.ell((lx, ly) => c.copy(C('#A83C2C')).lerp(C('#5A2018'), ly > 0.3 ? 0.55 : 0).lerp(C('#D89070'), ly < -0.5 ? 0.4 : 0), [sd * 0.062, Y(0.3), 0.46], [0.1, 0.1, 0.1], 0, 'hi');   /* the big eyes */
    k.ell('#C8786A', [0, Y(0.25), 0.53], [0.07, 0.06, 0.05]);   /* face */
    const vein = '#5A4038';
    for(const sd of [-1, 1]){
      for(const [z, hind] of [[0.36, false], [0.27, true]]){ const L = hind ? 0.74 : 0.79, zf = u => 0.045 + 0.02 * Math.sin(PI * u) - 0.04 * u * u, zb = hind ? (u => -0.04 - 0.16 * Math.pow(1 - u, 1.6) + 0.03 * u * u) : (u => -0.05 - 0.03 * Math.sin(PI * u) + 0.04 * u * u);
        const g = strip(L, zf, zb, 12, 4), at = k.um(sd * 0.04, Y(0.33), z, 0, 0, sd * -0.04, sd, 1, 1);
        x.extra(glass(g, (u, w, cc) => { cc.set('#DCE4E4'); if(u > 0.8 && u < 0.89 && w > zf(u) - 0.035) return cc.set('#4A2E22'); if(hind && u < 0.2) cc.lerp(C('#D49A46'), 0.8 * (1 - u / 0.2)); return cc; }), at);
        k.b.add(P.tube([0, 0.2, 0.45, 0.7, 0.98].map(u => [u * L, 0.002, zf(u) - 0.004]), 0.006, 10, 3), vein, at);   /* the leading-edge vein (reads as the wing's outline) */
        k.b.add(new T.BoxGeometry(0.08, 0.008, 0.03), '#4A2E22', x.mm(at, M(0.845 * L, 0.003, zf(0.845) - 0.02))); }   /* pterostigma */
      for(const [z, fz] of [[0.38, 0.46], [0.32, 0.3], [0.27, 0.14]]) k.leg([[0.03, Y(0.18), z], [0.12, Y(0.16), (z + fz) / 2], [0.17, Y(0), fz]], 0.014, 0.01, '#2A1E1A', sd); }
    return info(s, 1, 0.18, [0, Y(0.32), 0.5], 'close', {perch: ph ? [0, +ph.toFixed(3), 0] : null}); });

  /* 🛶 จิงโจ้น้ำ WATER STRIDER (Gerridae): slim dark body on 4 long oar legs that only dent the water skin — a bright dimple ring under each foot · origin = the water surface · 1.4 cm body */
  P.add('cr-strider1', META('water strider จิงโจ้น้ำ, dimple rings {lod far}', 'strider pond skater surface tension', [0.0315, 0.0278, 0.0037], 'stands on the water\'s "skin" (surface tension)'), x => {
    const s = 0.014, k = kit(x, s), BK = '#2E2A26', c = new T.Color(), feet = [];
    const ring = (p) => { const g = new T.RingGeometry(0.05, 0.1, 18); g.rotateX(-PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({color: '#F2F6F0', transparent: true, opacity: 0.55, depthWrite: false})); m.userData.ink = false; m.userData.noFoot = true; x.extra(m, k.um(p[0], 0.003, p[2])); feet.push(p); };
    if(far(x)){ k.ell(BK, [0, 0.13, 0], [0.08, 0.05, 0.5], 0, 'lo'); for(const sd of [-1, 1]){ k.seg([sd * 0.05, 0.13, 0.15], [sd * 1.0, 0, 0.35], 0.012, 0.012, BK); k.seg([sd * 0.05, 0.13, 0], [sd * 0.7, 0, -1.05], 0.012, 0.012, BK); }
      return info(s, 1, 0.08, [0, 0.16, 0.55], 'far'); }
    k.ell((lx, ly) => c.copy(C(BK)).lerp(C('#A8A69C'), ly < -0.35 ? 0.7 : 0).lerp(C('#4A4236'), ly > 0.7 ? 0.4 : 0), [0, 0.13, 0], [0.085, 0.06, 0.5]);
    k.ell(BK, [0, 0.145, 0.52], [0.06, 0.05, 0.08]); for(const sd of [-1, 1]) k.ell('#5A4434', [sd * 0.05, 0.165, 0.52], [0.035, 0.04, 0.04], 0, 'lo');
    for(const sd of [-1, 1]){ k.tube([[sd * 0.03, 0.17, 0.58], [sd * 0.07, 0.21, 0.72], [sd * 0.1, 0.2, 0.86]], 0.01, BK, 8, 3);
      k.leg([[0.05, 0.12, 0.38], [0.12, 0.17, 0.52], [0.12, 0.03, 0.64]], 0.018, 0.012, BK, sd);   /* short front legs (grab food) */
      const m = k.leg([[0.06, 0.11, 0.16], [0.36, 0.24, 0.33], [0.78, 0.01, 0.34], [1.12, 0.0, 0.1]], 0.02, 0.01, BK, sd); ring(m[2]); ring([(m[2][0] + m[3][0]) / 2, 0, (m[2][2] + m[3][2]) / 2]);   /* middle "oar" legs */
      const h = k.leg([[0.05, 0.11, 0.04], [0.3, 0.22, -0.15], [0.66, 0.01, -0.86], [0.74, 0, -1.12]], 0.018, 0.01, BK, sd); ring(h[2]); }
    return info(s, 1, 0.07, [0, 0.16, 0.55], 'close', {feet: feet.map(p => p.map(v => +(v * s).toFixed(4)))}); });

  /* 🐜 มดแดง WEAVER ANT (Oecophylla smaragdina) worker: amber-red, long legs, big hooked jaws, elbowed feelers, narrow waist, raised gaster · 9 mm */
  P.add('cr-weaverant1', META('weaver ant มดแดง 9 mm {lod far}', 'ant weaver red mango guard nest', [0.0082, 0.0112, 0.0043], 'farmers let them guard mango trees from pests'), x => {
    const s = 0.009, k = kit(x, s), AM = '#C06A32', AL = '#D08A4A', c = new T.Color();
    if(far(x)){ k.ell(AM, [0, 0.24, 0.32], [0.12, 0.1, 0.12], 0, 'lo'); k.seg([0, 0.25, 0.2], [0, 0.26, -0.1], 0.05, 0.05, AM); k.ell(AL, [0, 0.27, -0.28], [0.11, 0.09, 0.15], 0, 'lo'); for(const sd of [-1, 1]) k.seg([sd * 0.03, 0.22, 0.05], [sd * 0.4, 0, 0.05], 0.02, 0.02, AM);
      return info(s, 1, 0.06, [0, 0.26, 0.42], 'far'); }
    k.ell((lx, ly) => c.copy(C(AM)).lerp(C('#9A4A22'), ly > 0.5 ? 0.3 : 0), [0, 0.24, 0.33], [0.13, 0.11, 0.14]);
    for(const sd of [-1, 1]){ k.ell('#1E1A16', [sd * 0.115, 0.27, 0.37], [0.035, 0.05, 0.05], 0, 'lo');
      k.tube([[sd * 0.05, 0.2, 0.44], [sd * 0.08, 0.2, 0.52], [sd * 0.02, 0.19, 0.6]], 0.02, '#8A3A1E', 8, 4);   /* hooked jaws */
      k.tube([[sd * 0.05, 0.3, 0.44], [sd * 0.16, 0.42, 0.48]], 0.014, AM, 4, 3); k.tube([[sd * 0.16, 0.42, 0.48], [sd * 0.24, 0.45, 0.66], [sd * 0.3, 0.4, 0.8]], 0.013, AM, 8, 3);   /* elbowed feelers */
      for(const [z, fz, ky] of [[0.16, 0.48, 0.36], [0.08, 0.04, 0.38], [0.0, -0.4, 0.38]]) k.leg([[0.04, 0.21, z], [0.3, ky, (z * 2 + fz) / 3], [0.44, 0, fz]], 0.022, 0.014, AM, sd); }
    k.ell(AM, [0, 0.245, 0.17], [0.06, 0.06, 0.09]); k.seg([0, 0.25, 0.12], [0, 0.27, -0.02], 0.05, 0.045, AM, 7); k.ell(AM, [0, 0.26, -0.05], [0.05, 0.05, 0.06]);   /* pronotum · mesosoma · propodeum */
    k.ell(AM, [0, 0.25, -0.12], [0.03, 0.045, 0.03], 0, 'lo');   /* the waist node */
    k.ell((lx, ly, lz) => c.copy(C(AL)).lerp(C('#E0B070'), fr((lz + 1) * 3) < 0.18 ? 0.6 : 0), [0, 0.28, -0.28], [0.12, 0.1, 0.17], [-0.3, 0, 0]);   /* gaster, pale bands */
    return info(s, 1, 0.045, [0, 0.26, 0.42]); });

  /* 🦏 ด้วงกว่าง SIAMESE RHINOCEROS BEETLE (Xylotrupes): glossy mahogany dome; the male's head horn curves UP and the thorax horn reaches FORWARD over it (a pincer), forked tips
     {sex: male | female (no horns, matte)} · {stage: 'grub'} = the fat white C-grub from the compost heap · 5.5 cm */
  P.add('cr-rhinobeetle1', META('rhinoceros beetle ด้วงกว่าง {sex, stage grub, lod}', 'beetle rhinoceros horn compost grub dusk', [0.0613, 0.0645, 0.0251], 'its grub grows in compost piles'), x => {
    if(x.o.stage === 'grub'){ const s = 0.065, k = kit(x, s), CR = C('#E6DAC0'), GY = C('#8E8676'), c = new T.Color(), pts = [];
      for(let i = 0; i <= 16; i++){ const a = -0.2 + i / 16 * 3.6; pts.push([0.0, 0.17 + 0.17 * Math.sin(a - 0.2), 0.2 * Math.cos(a - 0.2) - 0.0]); }   /* a C lying on its side */
      const cv = new T.CatmullRomCurve3(pts.map(p => V(p[0] + 0.0, p[1], p[2]))), g = new T.TubeGeometry(cv, 32, 1, 10, false), p = g.attributes.position, q = new T.Vector3();
      for(let i = 0; i <= 32; i++){ const t = i / 32, r = 0.06 + 0.07 * Math.sin(PI * Math.pow(t, 0.8)); cv.getPointAt(t, q); for(let j = 0; j <= 10; j++){ const n = i * 11 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); } }
      g.computeVertexNormals();
      k.paintL(g, (lx, ly, lz) => { const a = Math.atan2(ly - 0.17, lz); c.copy(CR); if(a < -1.2 && a > -2.8) c.lerp(GY, 0.55); if(fr(a * 3.2) < 0.08) c.lerp(C('#BFB298'), 0.6); if(Math.abs(lx) > 0.07 && fr(a * 3.2) > 0.45 && fr(a * 3.2) < 0.55) c.copy(C('#C87A3A')); return c; }, k.um(0, 0, 0, 0, 0, PI / 2));
      const h0 = new T.Vector3(0, pts[0][1], pts[0][2]).applyAxisAngle(V(0, 0, 1), PI / 2); k.ell('#B4702E', [h0.x, Math.max(0.06, h0.y), h0.z + 0.04], [0.07, 0.065, 0.06]);   /* brown head */
      return info(s, 0.4, 0.2, [h0.x, 0.08, h0.z], 'close', {stage: 'grub'}); }
    const s = 0.05, k = kit(x, s), male = x.o.sex !== 'female', MH = C(male ? '#4E2E20' : '#3E2A20'), GL = C(male ? '#9A6A4C' : '#5A4232'), BK = '#2A1C16', c = new T.Color();
    if(far(x)){ k.ell('#4E2E20', [0, 0.2, -0.1], [0.3, 0.2, 0.42], 0, 'lo'); if(male){ k.seg([0, 0.36, 0.2], [0, 0.42, 0.6], 0.05, 0.02, '#4E2E20'); k.seg([0, 0.18, 0.4], [0, 0.42, 0.72], 0.04, 0.02, '#4E2E20'); }
      for(const sd of [-1, 1]) k.seg([sd * 0.15, 0.15, 0], [sd * 0.5, 0, 0], 0.03, 0.03, BK); return info(s, 1.1, 0.3, [0, 0.2, 0.42], 'far', {sex: male ? 'male' : 'female'}); }
    const gloss = (lx, ly, lz, ny) => { c.copy(MH); if(Math.abs(lx) < 0.03 && lz < 0.95) c.lerp(C('#1E140E'), 0.6); if(ny > 0.7 && lx > -0.1 && lx < 0.5) c.lerp(GL, male ? (ny - 0.7) * 2.2 : 0.3); if(ly < 0.05) c.lerp(C('#2A1C16'), 0.4); return c; };
    k.paintL(DOME, gloss, k.um(0, 0.12, -0.17, 0, 0, 0, 0.3, 0.26, 0.38));   /* wing cases */
    k.ell(BK, [0, 0.11, -0.05], [0.27, 0.05, 0.43], 0, 'lo');   /* underside */
    k.paintL(SPH.hi, gloss, k.um(0, 0.22, 0.17, 0, 0, 0, 0.27, 0.19, 0.2));   /* pronotum */
    k.ell(BK, [0, 0.14, 0.36], [0.12, 0.08, 0.1]);   /* head */
    if(male){ const horn = (pts, r0, r1, col) => { const cv = new T.CatmullRomCurve3(pts.map(p => V(...p))), g = new T.TubeGeometry(cv, 14, 1, 7, false), p = g.attributes.position, q = new T.Vector3();
        for(let i = 0; i <= 14; i++){ const r = r0 + (r1 - r0) * i / 14; cv.getPointAt(i / 14, q); for(let j = 0; j <= 7; j++){ const n = i * 8 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); } }
        g.computeVertexNormals(); k.b.add(g, col, k.U); const e = pts[pts.length - 1], d = V(e[0] - pts[pts.length - 2][0], e[1] - pts[pts.length - 2][1], e[2] - pts[pts.length - 2][2]).normalize();
        for(const sd of [-1, 1]) k.b.add(new T.ConeGeometry(r1 * 0.9, 0.07, 5), col, x.mm(k.um(e[0] + sd * 0.025, e[1], e[2]), new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().add(V(sd * 0.6, 0, 0)).normalize())))); };   /* forked tip */
      horn([[0, 0.34, 0.2], [0, 0.42, 0.34], [0, 0.44, 0.5], [0, 0.41, 0.6]], 0.075, 0.025, '#4E2E20');   /* thorax horn: forward, over the head horn */
      horn([[0, 0.15, 0.42], [0, 0.17, 0.55], [0, 0.26, 0.68], [0, 0.38, 0.72]], 0.055, 0.022, '#4A2A1C'); }   /* head horn: up */
    for(const sd of [-1, 1]){ k.tube([[sd * 0.08, 0.14, 0.44], [sd * 0.14, 0.15, 0.5]], 0.012, BK, 4, 3); k.ell('#5A3A26', [sd * 0.15, 0.15, 0.51], [0.025, 0.02, 0.03], 0, 'lo');   /* clubbed feelers */
      for(const [hp, kn, ft, ft2] of [[[0.14, 0.11, 0.28], [0.36, 0.2, 0.42], [0.43, 0.02, 0.58], [0.45, 0, 0.66]], [[0.17, 0.1, 0.02], [0.43, 0.21, 0.06], [0.55, 0.02, 0.02], [0.6, 0, -0.03]], [[0.16, 0.1, -0.12], [0.4, 0.21, -0.25], [0.53, 0.02, -0.43], [0.56, 0, -0.5]]]){
        const q = k.leg([hp, kn, ft, ft2], 0.04, 0.02, BK, sd); for(let i = 1; i <= 2; i++){ const t = 0.3 + i * 0.25, pp = [q[1][0] + (q[2][0] - q[1][0]) * t, q[1][1] + (q[2][1] - q[1][1]) * t, q[1][2] + (q[2][2] - q[1][2]) * t]; k.b.add(new T.ConeGeometry(0.012, 0.05, 4), BK, k.um(pp[0] + sd * 0.02, pp[1], pp[2], 0, 0, -sd * 1.2)); } } }   /* spiny digging legs */
    return info(s, 1.1, 0.25, [0, 0.18, 0.44], 'close', {sex: male ? 'male' : 'female'}); });

  /* 🎶 จักจั่น CICADA: wide head with eyes far apart + a striped face bulge, stout body, CLEAR veined wings held like a roof past the tail, 3 red ocelli · 4.5 cm body */
  P.add('cr-cicada1', META('cicada จักจั่น, clear roof wings {lod far}', 'cicada singing summer tree', [0.0337, 0.0623, 0.02], 'lives years underground, sings a few weeks'), x => {
    const s = 0.045, k = kit(x, s), OL = C('#6E7448'), BR = C('#5A4A34'), c = new T.Color();
    if(far(x)){ k.ell('#5A4A34', [0, 0.24, 0.05], [0.16, 0.14, 0.4], 0, 'lo'); k.ell('#6E7448', [0, 0.27, 0.42], [0.2, 0.08, 0.08], 0, 'lo'); for(const sd of [-1, 1]){ const w = strip(1.0, () => 0.08, () => -0.08, 1, 1); x.extra(glass(w, (u, ww, cc) => cc.set('#D4DCD4')), x.mm(k.U, side(sd, x.mm(M(0.05, 0.36, 0.25, 0, 0, -0.42), M(0, 0, 0, 0, PI / 2 - 0.1, 0))))); }
      k.seg([0, 0.2, 0.2], [0, 0, 0.2], 0.03, 0.03, '#3A3022'); return info(s, 1.4, 0.2, [0, 0.29, 0.48], 'far'); }
    k.ell(OL, [0, 0.27, 0.43], [0.17, 0.08, 0.08]); for(const sd of [-1, 1]) k.ell((lx, ly) => c.copy(C('#7A3A2A')).lerp(C('#3A1E16'), ly > 0.3 ? 0.4 : 0), [sd * 0.17, 0.28, 0.42], [0.06, 0.065, 0.065], 0, 'md');
    k.ell((lx, ly) => c.copy(C('#4A3E2A')).lerp(C('#8A7A50'), fr((ly + 1) * 4) < 0.45 ? 0.7 : 0), [0, 0.22, 0.5], [0.065, 0.065, 0.055]);   /* striped face bulge (the pump of its song muscles) */
    for(const [ox, oz] of [[0, 0.44], [-0.035, 0.41], [0.035, 0.41]]) k.ell('#C84A3A', [ox, 0.345, oz], [0.012, 0.01, 0.012], 0, 'lo');   /* 3 ocelli */
    k.ell((lx, ly, lz) => c.copy(OL).lerp(BR, Math.abs(lx) < 0.25 || fr(lx * 3) < 0.2 ? 0.5 : 0), [0, 0.3, 0.32], [0.2, 0.1, 0.12]);   /* pronotum */
    k.ell((lx, ly, lz) => c.copy(OL).lerp(C('#C8BE88'), lz < -0.55 && Math.abs(Math.abs(lx) - (lz + 1) * 0.8) < 0.12 ? 0.8 : 0).lerp(BR, Math.abs(lx) < 0.2 && lz > -0.2 ? 0.5 : 0), [0, 0.31, 0.15], [0.17, 0.1, 0.15]);   /* mesonotum, the pale X at its back */
    k.ell((lx, ly, lz) => c.copy(BR).lerp(C('#8A7454'), fr((lz + 1) * 3.5) < 0.2 ? 0.6 : 0), [0, 0.22, -0.12], [0.16, 0.14, 0.27]);   /* stout abdomen */
    for(const sd of [-1, 1]){ k.tube([[sd * 0.13, 0.3, 0.47], [sd * 0.17, 0.32, 0.5]], 0.008, '#3A3022', 4, 3);
      for(const [z, fz, kx] of [[0.32, 0.5, 0.2], [0.18, 0.14, 0.26], [0.06, -0.1, 0.28]]) k.leg([[0.08, 0.17, z], [kx, 0.18, (z + fz) / 2], [kx + 0.08, 0, fz]], z > 0.3 ? 0.035 : 0.025, 0.016, '#4A3E2A', sd);
      const L = 1.08, zf = u => 0.08 + 0.09 * Math.sin(PI * Math.pow(u, 0.7)) - 0.12 * u * u, zb = u => -0.06 - 0.08 * Math.sin(PI * u);
      const at = x.mm(k.U, side(sd, x.mm(M(0.06, 0.38, 0.26), x.mm(M(0, 0, 0, 0, 0, -0.42), M(0, 0, 0, 0, PI / 2 - 0.1, 0)))));   /* forewing: back along the body, rolled down like a roof */
      x.extra(glass(strip(L, zf, zb, 10, 3), (u, w, cc) => cc.set('#D8E2DC').lerp(C('#8A7A5A'), u < 0.12 ? 0.6 : 0)), at);
      for(const [w0, w1] of [[1, 1], [0.55, 0.2], [0.2, -0.2]]) k.b.add(P.tube([0, 0.3, 0.6, 0.85, 0.99].map(u => [u * L, 0.002, zb(u) + (zf(u) - zb(u)) * (w0 + (w1 - w0) * u)]), 0.006, 10, 3), '#5A4A34', at); }   /* veins */
    return info(s, 1.4, 0.2, [0, 0.29, 0.48]); });

  /* 🏮 จักจั่นงวง LANTERN BUG (Pyrops candelaria, on longan trees): long upturned RED "nose" with white specks, green fore wings with cream spots folded like a roof ·
     {open: true} = wings spread, orange hind wings with black tips show · 4 cm */
  P.add('cr-lanternbug1', META('lantern bug จักจั่นงวง, red snout {open, lod far}', 'lantern fulgorid snout longan rare', [0.0145, 0.0483, 0.0183], 'long "nose", lives on longan trees'), x => {
    const s = 0.04, k = kit(x, s), RD = C('#B4382C'), GR = C('#5A7E46'), CRM = C('#E0D08A'), c = new T.Color(), open = !!x.o.open;
    const snout = [[0, 0.2, 0.22], [0, 0.24, 0.4], [0, 0.31, 0.56], [0, 0.4, 0.67]];
    if(far(x)){ k.tube(snout, 0.035, '#B4382C', 8, 4); k.ell('#5A7E46', [0, 0.2, -0.12], [0.1, 0.07, 0.32], 0, 'lo'); k.seg([0, 0.15, 0], [0, 0, 0], 0.03, 0.03, '#3A2A1E'); return info(s, 1, 0.16, [0, 0.22, 0.24], 'far', {open}); }
    { const cv = new T.CatmullRomCurve3(snout.map(p => V(...p))), g = new T.TubeGeometry(cv, 14, 1, 7, false), p = g.attributes.position, q = new T.Vector3();
      for(let i = 0; i <= 14; i++){ const r = 0.048 - 0.012 * i / 14; cv.getPointAt(i / 14, q); for(let j = 0; j <= 7; j++){ const n = i * 8 + j; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); } } g.computeVertexNormals();
      k.paintL(g, (lx, ly, lz) => c.copy(RD).lerp(C('#E8DCC8'), hs(Math.round(lx * 60), Math.round(ly * 60), Math.round(lz * 60)) > 0.8 ? 0.8 : 0), k.U); }
    k.ell((lx, ly, lz) => c.copy(RD).lerp(C('#E8DCC8'), hs(Math.round(lx * 9), Math.round(ly * 9), Math.round(lz * 9)) > 0.75 ? 0.7 : 0), [0, 0.41, 0.675], [0.04, 0.042, 0.04]);   /* snout tip */
    k.ell('#7A4A30', [0, 0.19, 0.19], [0.07, 0.06, 0.06]); for(const sd of [-1, 1]) k.ell('#3A2A22', [sd * 0.068, 0.205, 0.2], [0.03, 0.035, 0.035], 0, 'lo');
    k.ell((lx, ly) => c.copy(GR).lerp(C('#8A9A58'), ly > 0.4 ? 0.3 : 0), [0, 0.22, 0.11], [0.1, 0.07, 0.08]);   /* pronotum */
    k.ell((lx, ly, lz) => c.copy(C('#D89A3A')).lerp(C('#2A2420'), fr((lz + 1) * 4) < 0.15 ? 0.6 : 0), [0, 0.17, -0.12], [0.07, 0.06, 0.2]);   /* abdomen */
    const FWc = (lx, ly, lz) => { const u = lx / 0.62, w = (lz + 0.07) / 0.15; c.copy(GR); if(fr(u * 5) < 0.06 || fr(w * 3) < 0.06) return c.lerp(C('#A8B880'), 0.5);   /* pale lattice veins */
      const cx = Math.round(u * 5 - 0.5) + 0.5, cz = Math.round(w * 3 - 0.5) + 0.5; return Math.hypot(u * 5 - cx, (w * 3 - cz) * 1.3) < 0.28 && hs(cx, cz, 3) > 0.25 ? c.copy(CRM) : c; };   /* cream spots */
    const fw = strip(0.62, u => 0.07 + 0.01 * Math.sin(PI * u) - 0.04 * u * u * u, u => -0.08 + 0.02 * u * u, 10, 4);
    for(const sd of [-1, 1]){
      if(open){ const hw = fan(lerpR([[0, 0.2], [0.5, 0.33], [1, 0.26]]), -1.9, -0.2, 10, 5, 0);
        k.paintL(hw, (lx, ly, lz) => { const u = Math.hypot(lx, lz) / 0.33; return c.copy(C('#D89A3A')).lerp(C('#2A2420'), u > 0.72 ? 1 : 0); }, k.um(sd * 0.05, 0.25, 0.04, 0, 0, sd * 0.1, sd, 1, 1));   /* orange hind wing, black tip */
        k.paintL(fw, FWc, k.um(sd * 0.05, 0.26, 0.12, 0, -sd * 0.25, sd * 0.1, sd, 1, 1)); }
      else k.paintL(fw, FWc, x.mm(k.U, side(sd, x.mm(M(0.035, 0.28, 0.13), x.mm(M(0, 0, 0, 0, 0, -0.42), M(0, 0, 0, 0, PI / 2 - 0.06, 0))))));   /* folded roof */
      for(const [z, fz] of [[0.16, 0.26], [0.08, 0.07], [0.0, -0.14]]) { const q = k.leg([[0.05, 0.14, z], [0.13, 0.13, (z + fz) / 2], [0.17, 0, fz]], 0.016, 0.012, '#6A3A28', sd); k.knob(q[1], 0.026, '#2A2420'); } }
    return info(s, 1, 0.16, [0, 0.22, 0.24], 'close', {open}); });

  /* 🦋 ผีเสื้อหนอนใบกระท้อน ATLAS MOTH (Attacus atlas): huge rust wings resting flat, a see-through triangle window in each wing, white wavy line, ochre edge, forewing tips hooked like
     a snake's head (with an eye) · feathery feelers, fuzzy body with white bands · 25 cm span (one of the biggest moths in the world) */
  const AT = {fw: lerpR([[0, 0.31], [0.45, 0.4], [0.78, 0.49], [0.9, 0.47], [1, 0.12]]), hw: lerpR([[0, 0.24], [0.4, 0.36], [0.8, 0.38], [1, 0.29]])};
  P.add('cr-atlasmoth1', META('atlas moth 25 cm, snake-head tips {lod far}', 'moth atlas giant night rare', [0.2512, 0.2122, 0.0195], 'one of the biggest moths in the world'), x => {
    const s = 0.29, k = kit(x, s), RU = C('#8A3A22'), DKR = C('#6A2A18'), LR = C('#A84E2C'), WH = C('#E6D2C2'), OC = C('#C8A050'), BK = C('#3A2418'), c = new T.Color();
    const PAT = (t, u, hind) => { c.copy(u < 0.45 + 0.035 * Math.sin(t * 22) ? DKR : LR);
      if(Math.abs(u - 0.45 - 0.035 * Math.sin(t * 22)) < 0.025) return c.copy(WH);   /* the white wavy line */
      const dw = Math.abs(t - 0.5) / (hind ? 0.11 : 0.13) + Math.abs(u - 0.36) / (hind ? 0.08 : 0.1); if(dw < 1) return c.copy(C('#E8DCB4')); if(dw < 1.3) return c.copy(BK);   /* the window */
      if(u > 0.86) return c.copy(OC).lerp(BK, hind && fr(t * 12) > 0.45 && fr(t * 12) < 0.6 && u < 0.93 ? 0.85 : 0);   /* ochre edge (hind: black dots) */
      if(!hind && t > 0.72 && t < 0.97 && u > 0.62){ c.copy(C('#B88A86')); const e = Math.hypot((t - 0.87) * 1.5, u - 0.76); if(e < 0.035) return c.copy(BK); if(e < 0.05) return c.copy(C('#D8B850')); }   /* snake head tip + its eye */
      return c; };
    if(far(x)){ for(const sd of [-1, 1]){ k.addM(fan(AT.fw, -0.35, 0.96, 5, 1), '#8A3A22', k.um(sd * 0.03, 0.04, 0.04, 0, 0, 0, sd, 1, 1)); k.addM(fan(AT.hw, -1.75, -0.26, 4, 1), '#8A3A22', k.um(sd * 0.025, 0.038, -0.02, 0, 0, 0, sd, 1, 1)); }
      k.ell('#9A4A2A', [0, 0.03, -0.02], [0.03, 0.03, 0.1], 0, 'lo'); return info(s, 0.25, 0.6, [0, 0.04, 0.09], 'far'); }
    for(const sd of [-1, 1]){
      k.paintF(fan(AT.fw, -0.35, 0.96, 24, 11, 0), (lx, ly, lz) => { const t = (Math.atan2(lz, lx) + 0.35) / 1.31; return PAT(cl(t, 0, 1), Math.hypot(lx, lz) / Math.max(0.05, AT.fw(cl(t, 0, 1))), false); }, k.um(sd * 0.03, 0.042, 0.04, 0, 0, 0, sd, 1, 1));
      k.paintF(fan(AT.hw, -1.75, -0.26, 20, 9, 0), (lx, ly, lz) => { const t = (Math.atan2(lz, lx) + 1.75) / 1.49; return PAT(cl(t, 0, 1), Math.hypot(lx, lz) / Math.max(0.05, AT.hw(cl(t, 0, 1))), true); }, k.um(sd * 0.025, 0.038, -0.02, 0, 0, 0, sd, 1, 1));
      k.b.add(SPH.lo, '#A86A3A', k.um(sd * 0.03, 0.05, 0.115, 0, sd * 0.45, 0, 0.018, 0.003, 0.045));   /* feathery feeler (flat comb) */
      for(const [z, fz] of [[0.05, 0.08], [0.03, 0.03], [0.0, -0.03]]) k.leg([[0.012, 0.025, z], [0.035, 0.03, (z + fz) / 2], [0.05, 0, fz]], 0.005, 0.004, '#6A3A22', sd); }
    k.ell((lx, ly) => c.copy(C('#9A4A2A')).lerp(C('#C87A4A'), ly > 0.4 ? 0.35 : 0), [0, 0.035, 0.03], [0.035, 0.03, 0.045]);   /* fuzzy thorax */
    k.ell((lx, ly, lz) => c.copy(C('#A85A32')).lerp(WH, fr((lz + 1) * 2.5) < 0.18 ? 0.8 : 0), [0, 0.032, -0.07], [0.03, 0.026, 0.085]);   /* banded abdomen */
    k.ell((lx, ly, lz) => c.copy(C('#9A4A2A')).lerp(WH, lz < -0.4 ? 0.8 : 0), [0, 0.036, 0.08], [0.02, 0.02, 0.02]);   /* head + white collar */
    return info(s, 0.25, 0.45, [0, 0.04, 0.09]); });

  /* ✨ หิ่งห้อย FIREFLY (Pteroptyx, the Amphawa river fireflies): orange-tan shield hiding the head, tan wing cases with dark tips, a pale lantern under the tail that GLOWS
     {lit, default true} (info.glow = its material: pulse .opacity together — they flash in sync) · {lod: 'swarm', n, r, h} = n glowing dots for a riverside tree · 7 mm */
  P.add('cr-firefly1', META('firefly หิ่งห้อย 7 mm {lit, lod far|swarm}', 'firefly glow night river mangrove sync', [0.0047, 0.0107, 0.0028], 'Thai fireflies flash together in riverside trees (Amphawa)'), x => {
    const s = 0.007, k = kit(x, s), lit = x.o.lit !== false, c = new T.Color(), gm = glowMat(0.9);
    if(x.o.lod === 'swarm'){ const n = Math.max(1, Math.min(300, Math.round(+x.o.n || 40))), R = +x.o.r || 1.5, H = +x.o.h || 2.4, rr = x.V.r, gs = [], pts = [];
      for(let i = 0; i < n; i++){ const a = rr() * TAU, d = Math.sqrt(rr()) * R, y = 0.3 + rr() * (H - 0.3), g = new T.IcosahedronGeometry(0.012 + rr() * 0.008, 0); g.translate(Math.cos(a) * d, y, Math.sin(a) * d); gs.push(g); pts.push([+(Math.cos(a) * d).toFixed(2), +y.toFixed(2), +(Math.sin(a) * d).toFixed(2)]); }
      const m = new T.Mesh(P.merge(gs), gm); m.userData.ink = false; m.userData.noFoot = true; x.extra(m, x.M());
      x.b.add(G.ico0, '#3A3028', x.M(0, 0.005, 0, 0, 0, 0, 0.01));   /* the tree it lives in carries it: a speck at the origin keeps the set on the ground */
      return {lod: 'swarm', n, pts, glow: gm}; }
    if(far(x)){ k.ell('#4E3A28', [0, 0.18, 0], [0.24, 0.12, 0.45], 0, 'lo'); k.seg([0, 0.15, 0], [0, 0, 0], 0.05, 0.05, '#2A2018');
      if(lit){ const g = new T.Mesh(SPH.lo, gm); g.userData.ink = false; x.extra(g, k.um(0, 0.12, -0.42, 0, 0, 0, 0.24, 0.12, 0.18)); } return info(s, 1, 0.04, [0, 0.2, 0.45], 'far', {lit, glow: gm}); }
    k.ell((lx, ly, lz) => c.copy(C('#C8843E')).lerp(C('#7A4A28'), Math.abs(lx) < 0.25 && ly > 0.3 ? 0.4 : 0), [0, 0.21, 0.3], [0.2, 0.07, 0.16]);   /* the shield over the head */
    k.ell('#1E1A16', [0, 0.17, 0.42], [0.12, 0.1, 0.08]); for(const sd of [-1, 1]){ k.ell('#3A3430', [sd * 0.09, 0.18, 0.44], [0.05, 0.065, 0.06], 0, 'lo'); k.tube([[sd * 0.05, 0.2, 0.48], [sd * 0.14, 0.24, 0.62], [sd * 0.2, 0.22, 0.78]], 0.014, '#2A2018', 8, 3); }
    k.paintL(DOME, (lx, ly, lz) => { c.copy(C('#B8925A')); if(lz < -0.7) c.copy(C('#2E241C')); if(Math.abs(lx) < 0.035) c.lerp(C('#5A4630'), 0.6); if(Math.abs(lx) > 0.9) c.lerp(C('#E0C890'), 0.4); return c; }, k.um(0, 0.12, -0.12, 0, 0, 0, 0.21, 0.1, 0.46));   /* wing cases */
    k.ell('#E4D888', [0, 0.11, -0.46], [0.15, 0.06, 0.12]);   /* the lantern segments */
    for(const sd of [-1, 1]) for(const z of [0.22, 0.06, -0.1]) k.leg([[0.08, 0.12, z], [0.25, 0.14, z + 0.03], [0.32, 0, z - 0.02]], 0.022, 0.014, '#2A2018', sd);
    if(lit){ const g1 = new T.Mesh(SPH.md, gm); g1.userData.ink = false; x.extra(g1, k.um(0, 0.105, -0.47, 0, 0, 0, 0.16, 0.065, 0.13)); const halo = new T.Mesh(SPH.md, glowMat(0.12)); halo.userData.ink = false; halo.userData.noFoot = true; x.extra(halo, k.um(0, 0.12, -0.47, 0, 0, 0, 0.3, 0.2, 0.28)); }
    return info(s, 1, 0.035, [0, 0.2, 0.45], 'close', {lit, glow: gm}); });

  /* 🦜 นกเงือก GREAT HORNBILL — the 🔭 Creatursue model, LINKED (no code copied): PR.make('cr-hornbill1') = CreatursueCreatures.make('hornbill') (page needs ThreeKit + CreatursueCreatures_rainforest) */
  P.link('cr-hornbill1', {name: 'great hornbill นกเงือก (Creatursue acts)', tags: 'hornbill bird casque fly creatursue island1', size: [0.5, 0.95, 0.6], story: 'flies over when the garden wakes', kit: 'CreatursueCreatures', world: 'rainforest', file: 'CreatursueCreatures_rainforest', id: 'hornbill', by: '🔭 Creatursue 3d-cs1 (linked, 3d-bug1)'});
});
// 🗂️ FAMILY cr END
