// 🗂️ FAMILY cs START — 🔭 Creatursue explorer camp (rainforest safari): 🚙 the open safari jeep · true metres, front +z · 3d-cs2
window.ThreeProps.family('cs', P => {
  const {T, tube, rod, wear} = P, PI = Math.PI, C = h => new T.Color(h), c = new T.Color();
  const hs = (a, b, d) => { const s = Math.sin(a * 12.9898 + b * 78.233 + d * 37.719) * 43758.5453; return s - Math.floor(s); };
  /* a box with cut edges: 44 △ (the soft-bevel box is ~150) — the car keeps its rounded toy edge inside 6k */
  const cham = (w, h, d, r) => { const a = [w / 2, h / 2, d / 2], pos = [], v = (s, k) => a.map((q, i) => s[i] * (i === k ? q : q - r)), tri = (...p) => { const [A, B, D] = p, u = B.map((q, i) => q - A[i]), t = D.map((q, i) => q - A[i]), n = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]], m = [0, 1, 2].map(i => A[i] + B[i] + D[i]); (n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0 ? [A, D, B] : p).forEach(q => pos.push(...q)); }, quad = (A, B, D, E) => { tri(A, B, D); tri(A, D, E); }, S = [-1, 1];
    const at = (k, sk, i, si, j, sj) => { const q = [0, 0, 0]; q[k] = sk; q[i] = si; q[j] = sj; return q; };
    for(let k = 0; k < 3; k++){ const i = (k + 1) % 3, j = (k + 2) % 3; for(const sk of S) quad(v(at(k, sk, i, -1, j, -1), k), v(at(k, sk, i, 1, j, -1), k), v(at(k, sk, i, 1, j, 1), k), v(at(k, sk, i, -1, j, 1), k));
      for(const si of S) for(const sj of S) quad(v(at(k, -1, i, si, j, sj), i), v(at(k, 1, i, si, j, sj), i), v(at(k, 1, i, si, j, sj), j), v(at(k, -1, i, si, j, sj), j)); }
    for(const p of S) for(const q of S) for(const t of S) tri(v([p, q, t], 0), v([p, q, t], 1), v([p, q, t], 2));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; };
  /* 🚙 SAFARI JEEP — base-camp green with the amber field-book stripe, no doors, no roof (canvas rolled up on the hoop), windscreen frame without glass, two front seats + a raised spotting bench behind,
     the trail map pinned to the bonnet, spare wheel on the tail, jerry can + rope, mud on the sills · right-hand drive (Thailand: the driver sits on the −x side) ·
     parts for the game: meshes 'wheelFL' 'wheelFR' 'wheelBL' 'wheelBR' (rotation.x = roll, rotation.y = steer the front two; F = front, L = −x) · 'steer' (steering wheel, rotation.z) ·
     points (empty Object3D, facing +z): 'seat' = driver hip · 'seat2' = passenger hip · 'bench' = spotter on the back bench · 'eye' = a camera point at the driver's eyes */
  P.add('cs-jeep1', {name: 'open safari jeep (seat points, 4 rolling wheels, steering wheel)', tags: 'jeep car truck vehicle safari drive creatursue rainforest camp', kind: 'hero', max: 6000, size: [1.95, 3.76, 1.98], story: 'the explorer’s open jeep, trail map pinned to the bonnet', by: '🔭 Creatursue cs-r3 → 3dkit 3d-cs2'}, x => { const b = x.b, M = x.M;
    const GR = '#7E9C5C', DK = '#4A5640', TAN = '#C6A878', IRON = '#5A5C56', AM = '#E0A23C', RB = '#3A3836', hash = (px, py, pz) => hs(Math.round(px * 9), Math.round(py * 9), Math.round(pz * 9));
    const mud = (hex, o) => { const w = wear(hex, Object.assign({foot: 0, top: 0.12}, o)), MU = C('#8A6A48'); return (px, py, pz, ...n) => { const q = w(px, py, pz, ...n), k = 0.72 - py + 0.1 * hash(px, py, pz); if(k > 0) q.lerp(MU, Math.min(0.7, k * 1.5)); return q; }; };
    const pv = (g, f, m) => b.paintV(g, f, m), bx = (w, h, d, f, ...m) => pv(new T.BoxGeometry(w, h, d), f, M(...m)), bv = (w, h, d, f, ...m) => pv(cham(w, h, d, Math.min(0.045, Math.min(w, h, d) * 0.32)), f, M(...m));
    const body = mud(GR), trim = mud(DK), iron = mud(IRON, {top: 0.2}), cloth = (px, py, pz, nx, ny) => { c.set(TAN); if(Math.abs(Math.sin(px * 26)) < 0.16) c.offsetHSL(0, 0, -0.1); if(ny > 0.5) c.offsetHSL(0, 0, 0.04); return c; };
    /* tub: floor, sills, back sides, tailgate */
    bv(1.46, 0.16, 3.2, trim, 0, 0.5, -0.02); bv(1.52, 0.06, 1.9, trim, 0, 0.6, -0.62);
    for(const s of [-1, 1]){ bv(0.09, 0.44, 1.32, body, s * 0.77, 0.82, -1.0); bx(0.012, 0.07, 1.24, () => c.set(AM), s * 0.82, 0.9, -1.0); bx(0.012, 0.07, 0.18, () => c.set(AM), s * 0.82, 0.9, 0.47); bv(0.09, 0.18, 0.78, body, s * 0.77, 0.68, 0.0); bv(0.09, 0.44, 0.26, body, s * 0.77, 0.82, 0.47);
      bv(0.3, 0.07, 1.06, body, s * 0.79, 0.93, 1.12); bx(0.3, 0.05, 0.36, body, s * 0.79, 0.81, 0.5, 0.75); bv(0.26, 0.06, 0.86, body, s * 0.8, 0.95, -1.1);   /* mudguards */
      bx(0.26, 0.04, 0.8, iron, s * 0.84, 0.46, 0.0); }   /* step boards */
    bv(1.5, 0.44, 0.08, body, 0, 0.82, -1.66);
    /* bonnet, nose, lamps, bumper */
    bv(1.22, 0.44, 1.14, body, 0, 0.83, 1.06); bv(1.12, 0.07, 1.06, body, 0, 1.07, 1.04); bv(1.26, 0.42, 0.08, body, 0, 0.82, 1.64);
    for(let i = 0; i < 4; i++) bx(0.56, 0.035, 0.03, trim, 0, 0.7 + i * 0.075, 1.69);
    for(const s of [-1, 1]){ pv(new T.CylinderGeometry(0.125, 0.125, 0.09, 12), iron, M(s * 0.45, 0.84, 1.7, PI / 2)); pv(new T.SphereGeometry(0.1, 10, 4, 0, PI * 2, 0, PI / 2), () => c.set('#F2E6BC'), M(s * 0.45, 0.84, 1.735, PI / 2, 0, 0, 1, 0.45, 1)); bx(0.08, 0.06, 0.04, () => c.set(AM), s * 0.45, 0.66, 1.69); bx(0.1, 0.07, 0.04, () => c.set('#B8453A'), s * 0.62, 0.78, -1.71); }
    bv(1.6, 0.12, 0.1, iron, 0, 0.52, 1.8); for(const s of [-1, 1]) bx(0.09, 0.09, 0.24, iron, s * 0.42, 0.52, 1.68); bv(1.5, 0.1, 0.08, iron, 0, 0.5, -1.67);
    /* 🗺️ the trail map on the bonnet: paper, green patches, the pond, the dotted red trail to an X · brass compass + a pebble hold it down */
    pv(new T.PlaneGeometry(0.66, 0.5, 14, 11).rotateX(-PI / 2), (px, py, pz) => { const u = px / 0.66, v = (pz - 1.06) / 0.5; c.set('#EAD9AE'); if(Math.max(Math.abs(u), Math.abs(v)) > 0.45) return c.set('#CDB27C'); if(Math.hypot(u - 0.24, v + 0.2) < 0.15) return c.set('#6FA6AE'); if(Math.hypot(u + 0.26, v + 0.16) < 0.17 || Math.hypot(u - 0.12, v - 0.3) < 0.13) c.set('#8DAA62');
      const tr = 0.16 * Math.sin(u * 8); if(Math.abs(v - tr) < 0.055 && u > -0.38 && u < 0.28) c.set('#B8453A'); return c; }, M(0, 1.116, 1.06)); bx(0.66, 0.008, 0.5, () => c.set('#CDB27C'), 0, 1.11, 1.06);
    pv(new T.CylinderGeometry(0.05, 0.05, 0.025, 10), (px, py, pz, nx, ny) => c.set(ny > 0.5 ? '#F2E6C8' : '#B08A3A'), M(0.26, 1.13, 0.9)); pv(new T.IcosahedronGeometry(0.045, 0), () => c.set('#8E8C84'), M(-0.27, 1.13, 1.24, 0, 0.6, 0, 1.2, 0.7, 1));
    /* dashboard, windscreen frame (no glass: you look straight out) */
    bv(1.5, 0.2, 0.16, trim, 0, 0.99, 0.5); for(const a of [-0.5, -0.24]) pv(new T.CylinderGeometry(0.05, 0.05, 0.02, 10), (px, py, pz, nx, ny) => c.set('#EDE6D2'), M(a, 1.02, 0.415, PI / 2));
    const fr = (p, r) => pv(tube(p, r || 0.028, 14, 6), iron, M()); const pole = (a, e, r) => { const A = new T.Vector3(...a), d = new T.Vector3(...e).sub(A), L = d.length(); pv(new T.CylinderGeometry(r || 0.026, r || 0.026, L, 6), iron, new T.Matrix4().compose(A.addScaledVector(d, 0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), new T.Vector3(1, 1, 1))); };
    for(const s of [-1, 1]) pole([s * 0.7, 1.04, 0.52], [s * 0.67, 1.56, 0.4]); pole([-0.69, 1.55, 0.4], [0.69, 1.55, 0.4]); pole([-0.7, 1.12, 0.5], [0.7, 1.12, 0.5], 0.02); pole([0, 1.08, 0.51], [0, 1.55, 0.4], 0.016);
    /* roll hoops + rolled canvas */
    for(const z of [-0.44, -1.52]) fr([[-0.72, 0.98, z], [-0.72, 1.6, z], [-0.6, 1.9, z], [0, 1.93, z], [0.6, 1.9, z], [0.72, 1.6, z], [0.72, 0.98, z]], 0.034);
    for(const s of [-1, 1]) pole([s * 0.62, 1.88, -0.44], [s * 0.62, 1.88, -1.52], 0.026);
    pv(new T.CylinderGeometry(0.095, 0.095, 1.16, 9, 6), (px, py, pz, nx) => { if(Math.abs(nx) > 0.7) return c.set('#8F744C'); c.set(TAN); if(Math.abs(Math.abs(px) - 0.37) < 0.06 ) c.set('#7A5634'); return c; }, M(0, 1.875, -1.6, 0, 0, PI / 2));
    /* seats: two in front, the raised spotting bench behind */
    for(const s of [-1, 1]){ bv(0.52, 0.16, 0.5, cloth, s * 0.36, 0.76, 0.0); bv(0.52, 0.56, 0.13, cloth, s * 0.36, 1.06, -0.27, -0.14); bx(0.4, 0.1, 0.4, trim, s * 0.36, 0.66, 0.0); }
    bv(1.28, 0.34, 0.5, trim, 0, 0.78, -0.98); bv(1.3, 0.15, 0.52, cloth, 0, 1.01, -0.98); bv(1.3, 0.44, 0.12, cloth, 0, 1.28, -1.26, -0.14);
    /* jerry can, rope coil, gear stick, camera bag */
    bv(0.13, 0.38, 0.3, () => c.set('#A8463A'), -0.885, 0.92, -0.62); bx(0.05, 0.05, 0.16, iron, -0.885, 1.13, -0.62); bx(0.03, 0.05, 0.34, trim, -0.96, 0.92, -0.62);
    pv(new T.TorusGeometry(0.12, 0.035, 6, 12), (px, py, pz) => c.set('#D2B988').offsetHSL(0, 0, Math.sin((px + py) * 60) * 0.05), M(0.85, 0.9, -0.62, 0, PI / 2)); pv(rod(0.3, 0.016, 5), iron, M(0, 0.6, 0.28, 0.2)); pv(new T.IcosahedronGeometry(0.035, 1), () => c.set('#4A3428'), M(0, 0.9, 0.34));
    bv(0.34, 0.2, 0.22, () => c.set('#8A5E3A'), 0.36, 0.74, -1.44); bx(0.36, 0.04, 0.24, () => c.set('#6E4628'), 0.36, 0.85, -1.44);
    /* 🛞 wheels: chunky tread, steel dish with five holes */
    const wheel = (w, at, name, spare) => { const q = new P.K.Bld(), W = spare ? b : q, m0 = spare || M(), tyre = new T.LatheGeometry([[0.2, -0.1], [0.33, -0.13], [0.39, -0.11], [0.4, 0], [0.39, 0.11], [0.33, 0.13], [0.2, 0.1]].map(p => new T.Vector2(p[0], p[1])), 14); tyre.rotateZ(-PI / 2);
      const add = (g, f, m) => W.paintV(g, f, spare ? m0.clone().multiply(m) : m), I = M(); add(tyre, () => c.set(RB), I);
      for(let i = 0; i < 12; i++){ const a = i / 12 * PI * 2; add(new T.BoxGeometry(0.22, 0.05, 0.1), () => c.set('#4A4642'), M(0, Math.cos(a) * 0.395, Math.sin(a) * 0.395, a, 0, 0)); }
      const s = w; const dish = new T.CylinderGeometry(0.215, 0.215, 0.13, 14); dish.rotateZ(PI / 2); add(dish, (px, py, pz, nx, ny, nz) => c.set(Math.abs(spare ? nz : nx) > 0.6 ? '#B9B8A6' : '#7E7E74'), I);
      for(let i = 0; i < 5; i++){ const a = i / 5 * PI * 2; const h = new T.CircleGeometry(0.038, 6); h.rotateY(s * PI / 2); add(h, () => c.set('#4A4A46'), M(s * 0.068, Math.cos(a) * 0.135, Math.sin(a) * 0.135)); } const hub = new T.CylinderGeometry(0.05, 0.065, 0.05, 7); hub.rotateZ(-PI / 2 * s); add(hub, () => c.set(AM), M(s * 0.085, 0, 0));
      if(!spare){ const m = q.mesh(); m.name = name; x.extra(m, at); } };
    for(const [n, s, z] of [['wheelFL', -1, 1.12], ['wheelFR', 1, 1.12], ['wheelBL', -1, -1.1], ['wheelBR', 1, -1.1]]) wheel(s, M(s * 0.78, 0.42, z), n);
    wheel(1, null, 'spare', M(0, 0.95, -1.8, 0, PI / 2, 0, 0.88, 0.88, 0.88));
    /* steering wheel (its own mesh) */
    const st = new P.K.Bld(); st.paintV(new T.TorusGeometry(0.165, 0.02, 6, 16), () => c.set('#4A3428'), M()); for(let i = 0; i < 3; i++) st.paintV(new T.BoxGeometry(0.025, 0.16, 0.02), () => c.set(IRON), M(Math.sin(i * 2.094) * 0.08, -Math.cos(i * 2.094) * 0.08, 0, 0, 0, i * 2.094)); st.paintV(new T.CylinderGeometry(0.04, 0.04, 0.04, 8), () => c.set(AM), M(0, 0, 0, PI / 2));
    const sm = st.mesh(); sm.name = 'steer'; x.extra(sm, M(-0.36, 1.12, 0.31, 0.55)); pole([-0.36, 1.12, 0.32], [-0.36, 0.98, 0.48], 0.022);
    return {points: {seat: [-0.36, 0.88, -0.02], seat2: [0.36, 0.88, -0.02], bench: [0, 1.13, -0.98], eye: [-0.36, 1.36, 0.04]}, wheelR: 0.42, wheelBase: 2.22, foot: [[-0.9, -1.9, 0.9, 1.82]], look: 0.9}; });
});
// 🗂️ FAMILY cs END
