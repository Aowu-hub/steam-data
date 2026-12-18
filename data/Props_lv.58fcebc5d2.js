// 🗂️ FAMILY lv START — 🦕 Lost Valley (Pinball 3D "The Hatching Moon"): T-rex guardian (sleep | awake) · dino eggs · fossil skeleton · phoenix chick/adult · night crow (code, 3d-lv1d) — painted to sit beside Aowu's Tripo creatures (Ridger · Phuwi · Splashell …)
//   ⚠️ sizes are TABLE CENTIMETRES (1 unit = 1 cm, Pinball 3D's world) — PR.make('lv-rex1') goes on the table at scale 1; other games pass {size}. Front +z, standing on y 0.
window.ThreeProps.family('lv', P => {
  const T = P.T, M = (...a) => P.M0(...a), PI = Math.PI, TAU = PI * 2, C = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z);
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ss = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hs = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
  /* 🧵 loft through rings [x, y, z, a, b] (a = half width, b = half height) + Catmull-Rom smoothing (k per span) — the 3d-cs1b technique, curved silhouettes */
  function loft(R, n, o){ o = o || {}; const N = R.length, pos = [], idx = []; let nrm = V(...(o.up || [0, 1, 0]));
    const tan = i => V(R[Math.min(i + 1, N - 1)][0] - R[Math.max(i - 1, 0)][0], R[Math.min(i + 1, N - 1)][1] - R[Math.max(i - 1, 0)][1], R[Math.min(i + 1, N - 1)][2] - R[Math.max(i - 1, 0)][2]).normalize();
    for(let i = 0; i < N; i++){ const t = tan(i); nrm.addScaledVector(t, -nrm.dot(t)); if(nrm.lengthSq() < 1e-8){ nrm = Math.abs(t.y) < 0.9 ? V(0, 1, 0) : V(0, 0, 1); nrm.addScaledVector(t, -nrm.dot(t)); } nrm.normalize();
      const bin = new T.Vector3().crossVectors(t, nrm).normalize(), r = R[i];
      for(let k = 0; k < n; k++){ const th = TAU * k / n, m = o.shape ? o.shape(th) : 1, ca = Math.cos(th) * r[3] * m, sb = Math.sin(th) * r[4] * m; pos.push(r[0] + bin.x * ca + nrm.x * sb, r[1] + bin.y * ca + nrm.y * sb, r[2] + bin.z * ca + nrm.z * sb); } }
    for(let i = 0; i < N - 1; i++) for(let k = 0; k < n; k++){ const a = i * n + k, b = i * n + (k + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
    const cap = (i, s) => { const r = R[i], ci = pos.length / 3; pos.push(r[0], r[1], r[2]); for(let k = 0; k < n; k++){ const a = i * n + k, b = i * n + (k + 1) % n; if(s) idx.push(ci, a, b); else idx.push(ci, b, a); } };
    cap(0, 1); cap(N - 1, 0);
    const Pp = j => V(pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2]), A = Pp(idx[0]), B = Pp(idx[1]), Cc = Pp(idx[2]), nn = new T.Vector3().crossVectors(B.clone().sub(A), Cc.clone().sub(A));
    if(nn.dot(A.clone().sub(V(R[0][0], R[0][1], R[0][2]))) < 0) for(let j = 0; j < idx.length; j += 3){ const s = idx[j + 1]; idx[j + 1] = idx[j + 2]; idx[j + 2] = s; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  const sm = (R, k) => { const out = [], N = R.length, Q = i => R[Math.max(0, Math.min(N - 1, i))];
    for(let i = 0; i < N - 1; i++) for(let j = 0; j < k; j++){ const t = j / k, t2 = t * t, t3 = t2 * t, a = Q(i - 1), b = Q(i), c = Q(i + 1), d = Q(i + 2);
      out.push(b.map((_, n) => 0.5 * (2 * b[n] + (-a[n] + c[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (-a[n] + 3 * b[n] - 3 * c[n] + d[n]) * t3))); }
    out.push(R[N - 1]); return out; };
  const sq = p => th => { const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th)); return Math.pow(Math.pow(c, p) + Math.pow(s, p), -1 / p); };
  const BALL = new T.SphereGeometry(1, 12, 8), BALLs = new T.SphereGeometry(1, 9, 6), CONE = new T.ConeGeometry(1, 1, 6), BONE = new T.SphereGeometry(1, 7, 5);
  const tubeR = (pts, r0, r1, seg, rad) => { const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), R = []; for(let i = 0; i <= seg; i++){ const t = i / seg, p = c.getPoint(t), r = r0 + (r1 - r0) * t; R.push([p.x, p.y, p.z, r, r]); } return loft(R, rad || 8); };
  /* 🎨 painted toy skin (like Ridger's Tripo paint): main colour · darker stripes across the back · cream belly + throat · a soft speckle */
  const skin = (o) => { const base = C(o.base), dark = C(o.stripe), belly = C(o.belly), c = new T.Color();
    return (x, y, z, nx, ny, nz) => { c.copy(base); const back = ss(-0.15, 0.35, ny); if(o.f && back > 0){ const w = Math.sin(o.f(x, y, z)); if(w > 0.2) c.lerp(dark, 0.85 * back * ss(0.2, 0.45, w)); }
      const bel = o.belly0 != null ? ss(o.belly0, o.belly0 - 0.4, ny) : 0; if(bel > 0) c.lerp(belly, bel);
      c.offsetHSL(0, 0, (hs(Math.round(x * 6), Math.round(y * 6), Math.round(z * 6)) - 0.5) * 0.05); return c; }; };
  const flat = h => () => C(h);

  /* ================= 🦖 T-rex guardian ================= */
  const REX = {base: '#62A04A', stripe: '#2F5E2A', belly: '#E6D9A8', tuft: '#E8A64E', claw: '#5A4A3A', eye: '#E0A030', mouth: '#8E3A3E', tooth: '#F0E6C8'};
  P.add('lv-rex1', {name: 'Rexy the Valley Guardian, young T-rex {pose sleep|awake} (table cm)', tags: 'trex t-rex dinosaur dino guardian sleep roar lost-valley pinball', kind: 'hero', size: [5.17, 6.45, 2.54], story: 'sleeps by the geode; wakes with a happy roar when the valley needs her', by: '🎯 Pinball 3D c3-pb3 → 3dkit 3d-lv1'}, x => {
    const b = x.b, awake = x.o.pose === 'awake', sk = skin({base: REX.base, stripe: REX.stripe, belly: REX.belly, belly0: -0.15, f: (px, py, pz) => pz * 2.4 + Math.abs(px) * 0.9});
    /* body: tail tip → neck (path changes with the pose) */
    const BODY = awake
      ? [[0, 2.2, -4.0, 0.05, 0.05], [0, 2.3, -3.3, 0.26, 0.26], [0, 2.45, -2.4, 0.52, 0.55], [0, 2.65, -1.4, 0.88, 0.92], [0, 2.85, -0.4, 1.18, 1.25], [0, 3.05, 0.45, 1.1, 1.18], [0, 3.45, 1.1, 0.8, 0.85], [0, 3.95, 1.5, 0.66, 0.7]]
      : [[-2.1, 0.32, 1.0, 0.06, 0.06], [-2.45, 0.34, 0.2, 0.24, 0.24], [-2.3, 0.45, -0.9, 0.45, 0.43], [-1.6, 0.7, -1.8, 0.7, 0.68], [-0.6, 1.05, -1.55, 0.95, 0.98], [0, 1.25, -0.6, 1.18, 1.22], [0.1, 1.3, 0.35, 1.08, 1.12], [0.35, 1.15, 1.1, 0.78, 0.78], [0.75, 0.95, 1.65, 0.64, 0.64]];
    b.paintV(loft(sm(BODY, 3), 14, {shape: sq(2.3)}), sk, x.M());
    /* legs: thigh · shin · foot · 3 toes */
    [-1, 1].forEach(s => { const X = s * (awake ? 0.85 : 1.0);
      if(awake){ b.paintV(BALL, sk, x.M(X, 2.35, -0.35, -0.2, 0, 0, 0.55, 0.95, 0.85)); b.paintV(tubeR([[X * 1.08, 1.75, -0.25], [X * 1.1, 1.1, -0.45], [X * 1.1, 0.55, -0.6]], 0.42, 0.28, 6), sk, x.M());
        b.paintV(tubeR([[X * 1.1, 0.6, -0.62], [X * 1.1, 0.3, -0.25], [X * 1.1, 0.16, 0.15]], 0.22, 0.2, 5), sk, x.M()); toes(X * 1.1, 0.09, 0.2, 0); }
      else { b.paintV(BALL, sk, x.M(X, 1.05, -0.5, 0.2, 0, 0, 0.55, 0.85, 0.95)); b.paintV(tubeR([[X * 1.06, 0.55, -0.95], [X * 1.08, 0.3, -0.4], [X * 1.08, 0.22, 0.25]], 0.3, 0.2, 5), sk, x.M()); toes(X * 1.08, 0.09, 0.35, 0); } });
    function toes(X, y, z, ry){ [-0.3, 0, 0.3].forEach((a, i) => { const L = i === 1 ? 0.55 : 0.42, ex = X + Math.sin(a) * L, ez = z + Math.cos(a) * L;
      b.paintV(tubeR([[X, y + 0.04, z - 0.05], [ex, y, ez]], 0.14, 0.09, 2, 6), sk, x.M()); b.paintV(CONE, flat(REX.claw), x.M(ex + Math.sin(a) * 0.08, y - 0.02, ez + Math.cos(a) * 0.08, PI / 2, a, 0, 0.07, 0.2, 0.07)); }); }
    /* little arms with 2 claws */
    [-1, 1].forEach(s => { const pts = awake ? [[s * 0.72, 2.95, 0.95], [s * 0.95, 2.55, 1.4], [s * 0.88, 2.65, 1.75]] : [[s * 0.65, 1.0, 1.1], [s * 0.85, 0.45, 1.45], [s * 0.75, 0.3, 1.8]];
      b.paintV(tubeR(pts, 0.17, 0.11, 4, 6), sk, x.M()); const e = pts[2]; [-0.25, 0.25].forEach(a => b.paintV(CONE, flat(REX.claw), x.M(e[0] + a * 0.15, e[1] - 0.02, e[2] + 0.12, PI / 2 - 0.3, a, 0, 0.05, 0.16, 0.05))); });
    /* head in its own frame (origin = neck joint), then placed */
    const H = awake ? x.M(0, 3.95, 1.5, -0.28, 0, 0, 1.15, 1.15, 1.15) : x.M(0.8, 0.98, 1.72, 0.26, 0.55, -0.2, 1.15, 1.15, 1.15), hm = (...a) => x.mm(H, M(...a));
    const UP = [[0, 0.3, -0.2, 0.72, 0.76], [0, 0.42, 0.4, 0.86, 0.84], [0, 0.38, 1.0, 0.78, 0.7], [0, 0.26, 1.5, 0.6, 0.52], [0, 0.16, 1.85, 0.42, 0.36], [0, 0.13, 2.0, 0.12, 0.1]];
    b.paintV(loft(sm(UP, 4), 16, {shape: sq(2.4)}), (px, py, pz, nx, ny, nz) => { const c = sk(px, py, pz, nx, ny, nz); return c; }, H);
    const open = awake ? 0.5 : 0.05, J = x.mm(H, M(0, -0.08, 0.3, open, 0, 0)), jm = (...a) => x.mm(J, M(...a));
    const JAW = [[0, -0.1, -0.15, 0.64, 0.34], [0, -0.17, 0.5, 0.6, 0.3], [0, -0.14, 1.1, 0.48, 0.23], [0, -0.07, 1.5, 0.3, 0.15], [0, -0.04, 1.68, 0.07, 0.06]];
    b.paintV(loft(sm(JAW, 3), 14, {shape: sq(2.2)}), (px, py, pz, nx, ny, nz) => ny > 0.55 ? C(REX.mouth) : C(REX.belly), J);
    if(awake){ b.paintV(BALL, flat('#6E2A30'), hm(0, 0.02, 0.9, 0, 0, 0, 0.5, 0.2, 0.85)); b.paintV(BALLs, flat('#C2606A'), jm(0, 0.05, 0.75, 0, 0, 0, 0.3, 0.1, 0.45)); }   /* mouth inside + tongue */
    /* teeth: a few small friendly ones */
    [0.75, 1.1, 1.45, 1.75].forEach((z, i) => [-1, 1].forEach(s => { const w = 0.62 - z * 0.2; b.paintV(CONE, flat(REX.tooth), hm(s * w, -0.12, z, PI, 0, 0, 0.06, 0.16, 0.06)); if(i < 3) b.paintV(CONE, flat(REX.tooth), jm(s * (w - 0.05), 0.12, z - 0.2, 0, 0, 0, 0.05, 0.12, 0.05)); }));
    /* eyes (open amber | closed sleepy lid) · brows · nostrils */
    [-1, 1].forEach(s => { const E = [s * 0.6, 0.7, 0.5];
      if(awake){ b.paintV(BALL, flat('#F6EEDA'), hm(E[0], E[1], E[2], 0, 0, 0, 0.3, 0.32, 0.3)); b.paintV(BALL, flat(REX.eye), hm(E[0] + s * 0.1, E[1], E[2] + 0.1, 0, 0, 0, 0.22, 0.25, 0.22)); b.paintV(BALLs, flat('#2A1A12'), hm(E[0] + s * 0.17, E[1], E[2] + 0.17, 0, 0, 0, 0.13, 0.17, 0.13)); b.paintV(BALLs, flat('#FBF4E2'), hm(E[0] + s * 0.24, E[1] + 0.09, E[2] + 0.22, 0, 0, 0, 0.06, 0.06, 0.06)); }
      else { b.paintV(BALL, sk, hm(E[0], E[1], E[2], 0, 0, 0, 0.28, 0.28, 0.28)); b.paintV(new T.TorusGeometry(0.19, 0.045, 4, 12, PI), flat('#22381E'), hm(E[0] + s * 0.25, E[1] + 0.02, E[2] + 0.05, PI, s * PI / 2, 0)); }
      b.paintV(BALL, sk, hm(s * 0.52, 0.98, 0.45, 0, 0, s * 0.3, 0.3, 0.12, 0.32)); b.paintV(BALLs, flat('#2A3A22'), hm(s * 0.14, 0.38, 2.0, 0, 0, 0, 0.05, 0.04, 0.06)); });
    /* warm feather tufts on the head + neck (Ridger's crest) */
    [[0, 1.05, 0.2, -0.5, 0.7], [0.22, 0.98, -0.05, -0.85, 0.6], [-0.22, 0.98, -0.05, -0.85, 0.6], [0, 0.85, -0.35, -1.15, 0.65], [0, 0.5, -0.65, -1.5, 0.55]].forEach(([tx, ty, tz, a, L]) => b.paintV(CONE, (px, py, pz) => C('#C9733E').lerp(C(REX.tuft), 0.6), hm(tx, ty, tz, a, 0, tx * 1.2, 0.16, L, 0.16)));
    return {pose: awake ? 'awake' : 'sleep', head: awake ? [0, 4.6, 2.6] : [1.6, 0.9, 2.6]}; });

  /* ================= 🥚 dino egg {col} ================= */
  const EGG = {cream: ['#EADFC2', '#9C7B5C'], mint: ['#BFDCC2', '#4F7A5A'], peach: ['#F0C8A8', '#A8604A'], sky: ['#BCD2E4', '#4E6E8E'], lilac: ['#D2C4E2', '#6E5A8E'], gold: ['#E8CF7A', '#9A6E2A'], fire: ['#E89A5A', '#8E2A1E']};
  P.add('lv-egg1', {name: 'dino egg, speckled {col cream|mint|peach|sky|lilac|gold|fire} (table cm)', tags: 'egg dinosaur dino nest speckled hatch lost-valley pinball', kind: 'small', size: [1.0, 1.0, 1.5], story: 'the valley nests; the Hatching Moon cracks them open', by: '🎯 Pinball 3D c3-pb3 → 3dkit 3d-lv1'}, x => {
    const [base, dot] = EGG[x.o.col] || EGG.cream, cb = C(base), cd = C(dot), c = new T.Color();
    const g = P.lathe([[0, 0], [0.3, 0.02], [0.46, 0.25], [0.5, 0.6], [0.44, 0.98], [0.3, 1.3], [0.12, 1.47], [0, 1.5]], 16, 3);
    x.b.paint(g, (f, gl) => { const q = gl.attributes.position.array, i = Math.round(f) * 9, px = (q[i] + q[i + 3] + q[i + 6]) / 3, py = (q[i + 1] + q[i + 4] + q[i + 7]) / 3, pz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3;
      c.copy(cb).offsetHSL(0, 0, (py - 0.75) * 0.05); return hs(Math.round(px * 7 + 0.3), Math.round(py * 6), Math.round(pz * 7 - 0.2)) > 0.8 ? c.lerp(cd, 0.8) : c; }, x.M());
    return {top: [0, 1.5, 0]}; });

  /* ================= 🦴 fossil skeleton {parts 1 skull · 2 + body · 3 + tail} on a museum plinth ================= */
  P.add('lv-skel1', {name: 'fossil T-rex skeleton on a plinth {parts 1 skull | 2 +ribs + legs | 3 +tail} (table cm)', tags: 'fossil skeleton bones trex dinosaur museum dig lost-valley pinball', kind: 'set', size: [2.4, 6.2, 3.3], story: 'the backbox museum: dig up each piece to rebuild her', by: '🎯 Pinball 3D c3-pb3 → 3dkit 3d-lv1'}, x => {
    const b = x.b, n = cl(Math.round(x.o.parts || 3), 1, 3), bone = (px, py, pz, nx, ny, nz) => C('#E6D6B0').lerp(C('#A88A62'), ss(0.25, 0.85, hs(Math.round(px * 3), Math.round(py * 3), Math.round(pz * 3))) * 0.45 + ss(0.2, -0.6, ny) * 0.2);
    /* plinth: a low wooden block with a stone top (always there, so every part stands on it) */
    b.paintV(P.bev(2.4, 0.35, 6.2, 0.08), (px, py) => py > 0.1 ? C('#9A8E7E') : C('#8A6448'), x.M(0, 0.175, 0));
    const TOP = 0.35;
    /* skull (rests on its jaw on the plinth when alone, else on the neck) */
    const sk = n === 1 ? x.M(0, TOP + 0.35, 1.2, 0, 0, 0) : x.M(0, TOP + 2.35, 2.05, -0.2, 0, 0), sm1 = (...a) => x.mm(sk, M(...a));
    b.paintV(loft(sm([[0, 0.2, -0.45, 0.45, 0.45], [0, 0.22, 0.1, 0.5, 0.45], [0, 0.12, 0.7, 0.36, 0.3], [0, 0.05, 1.05, 0.2, 0.18], [0, 0.02, 1.15, 0.03, 0.03]], 3), 12, {shape: sq(2.2)}), bone, sk);
    b.paintV(loft([[0, -0.2, -0.35, 0.4, 0.14], [0, -0.22, 0.5, 0.28, 0.1], [0, -0.15, 1.05, 0.06, 0.06]], 10), bone, sk);
    [-1, 1].forEach(s => { b.paintV(BALL, flat('#4A3A2C'), sm1(s * 0.42, 0.3, 0.05, 0, s * 0.3, 0, 0.1, 0.17, 0.17)); b.paintV(BALLs, flat('#4A3A2C'), sm1(s * 0.12, 0.17, 0.95, 0, 0, 0, 0.06, 0.05, 0.08)); });            /* eye holes */
    [0.3, 0.55, 0.8].forEach(z => [-1, 1].forEach(s => b.paintV(CONE, bone, sm1(s * (0.36 - z * 0.12), -0.05, z, PI, 0, 0, 0.05, 0.14, 0.05))));
    if(n === 1) b.paintV(BALL, bone, x.M(0, TOP + 0.05, 1.2, 0, 0, 0, 0.35, 0.12, 0.5));                                   /* a rest under the lone skull */
    if(n >= 2){ /* spine: neck + back vertebrae · ribs · legs · tiny arms */
      const SP = [[0, TOP + 2.2, 1.8], [0, TOP + 2.25, 1.2], [0, TOP + 2.2, 0.5], [0, TOP + 2.15, -0.3], [0, TOP + 2.1, -1.0]];
      new T.CatmullRomCurve3(SP.map(p => V(...p))).getPoints(9).forEach(p => b.paintV(BONE, bone, x.M(p.x, p.y, p.z, 0, 0, 0, 0.17, 0.2, 0.15)));
      [1.0, 0.65, 0.3, -0.05, -0.4].forEach((z, i) => { const r = 0.55 - Math.abs(i - 1.5) * 0.06; b.paintV(new T.TorusGeometry(r, 0.05, 4, 12, PI * 1.15), bone, x.M(0, TOP + 2.2 - r * 0.15, z, 0, PI / 2, PI / 2 - 0.08)); });
      b.paintV(BALL, bone, x.M(0, TOP + 1.95, -0.8, 0, 0, 0, 0.5, 0.25, 0.45));                                              /* hips */
      [-1, 1].forEach(s => { b.paintV(tubeR([[s * 0.45, TOP + 1.95, -0.8], [s * 0.5, TOP + 1.0, -0.55], [s * 0.5, TOP + 0.15, -0.85]], 0.11, 0.08, 6, 6), bone, x.M());
        b.paintV(BALL, bone, x.M(s * 0.5, TOP + 1.0, -0.55, 0, 0, 0, 0.14, 0.14, 0.14));
        [-0.3, 0, 0.3].forEach(a => b.paintV(tubeR([[s * 0.5, TOP + 0.08, -0.85], [s * 0.5 + Math.sin(a) * 0.4, TOP + 0.04, -0.85 + Math.cos(a) * 0.4]], 0.06, 0.04, 1, 5), bone, x.M()));
        b.paintV(tubeR([[s * 0.1, TOP + 2.1, 1.0], [s * 0.45, TOP + 1.6, 1.25], [s * 0.4, TOP + 1.55, 1.45]], 0.05, 0.04, 3, 5), bone, x.M()); }); }
    if(n >= 3){ const TL = [[0, TOP + 2.1, -1.0], [0, TOP + 1.85, -1.8], [0, TOP + 1.3, -2.4], [0, TOP + 0.6, -2.75], [0.2, TOP + 0.12, -3.0]];
      new T.CatmullRomCurve3(TL.map(p => V(...p))).getPoints(16).forEach((p, i) => { const r = 0.15 - i * 0.005; b.paintV(BONE, bone, x.M(p.x, p.y, p.z, 0, 0, 0, r, r * 1.1, r * 0.95)); }); }
    return {parts: n}; });

  /* ================= 🔥 birds (3d-lv1d, Aowu 12-19 03:07 "New code birds in limits"): own Lost Valley shapes — no round-chick / bird-fighter look (Model Check mc-3 MC-ALIKE) ================= */
  /* feather blade: unit length along +y from its root, width 1 along x, thin along z; place with x.M(px, py, pz, rx, ry, rz, width, length, 1) */
  const FEATH = loft([[0, 0, 0, 0.16, 0.05], [0, 0.3, 0, 0.5, 0.06], [0, 0.72, 0, 0.36, 0.05], [0, 1, 0, 0.03, 0.02]], 6, {up: [0, 0, 1]});
  const FLAME = P.lathe([[0, 0], [0.42, 0.1], [0.55, 0.32], [0.4, 0.6], [0.18, 0.84], [0, 1]], 8, 1);
  const grad = (root, len, a, b, c) => { const A = C(a), B2 = C(b), Cc = c ? C(c) : null, o = new T.Color(); return (px, py, pz) => { const t = cl(Math.hypot(px - root[0], py - root[1], pz - root[2]) / len, 0, 1); o.copy(A).lerp(B2, Cc ? Math.min(1, t * 1.6) : t); if(Cc) o.lerp(Cc, Math.max(0, t * 1.6 - 0.6) / 1); return o; }; };
  const fireUp = (y0, y1) => { const o = new T.Color(); return (px, py) => { const t = cl((py - y0) / (y1 - y0), 0, 1); return o.copy(C('#C8321E')).lerp(C('#F27A22'), Math.min(1, t * 1.7)).lerp(C('#FFD45A'), Math.max(0, t * 1.7 - 0.7)); }; };
  /* a wing = arm tube shoulder → wrist + a fan of feathers along it; F = [[t along arm 0..1, out angle (rad, from straight up, + = away from body), back tilt, length, width]] */
  function wing(x, s, sh, wr, F, cols, r){ const b = x.b; b.paintV(tubeR([sh, [(sh[0] + wr[0]) / 2, (sh[1] + wr[1]) / 2 + 0.15, (sh[2] + wr[2]) / 2], wr], r || 0.16, (r || 0.16) * 0.6, 4, 6), flat(cols[0]), x.M());
    F.forEach(([t, a, bk, L, w]) => { const p = [sh[0] + (wr[0] - sh[0]) * t, sh[1] + (wr[1] - sh[1]) * t, sh[2] + (wr[2] - sh[2]) * t];
      b.paintV(FEATH, grad(p, L, cols[0], cols[1], cols[2]), x.M(p[0], p[1], p[2], bk, 0, -s * a, w, L, 1)); }); }

  P.add('lv-phoenix1', {name: 'Hatching Moon phoenix {stage chick|adult} (table cm)', tags: 'phoenix firebird bird chick hatchling flame wings lost-valley pinball', kind: 'hero', size: [7.66, 7.48, 4.57], story: 'hatches under the Hatching Moon; grows four flame wings as the valley wakes', by: '🎯 Pinball 3D c3-pb3 → 3dkit 3d-lv1d'}, x => {
    const b = x.b, chick = x.o.stage === 'chick';
    if(chick){
      /* 🥚 cracked shell it still stands in */
      b.paintV(P.lathe([[0, 0], [0.5, 0.02], [0.78, 0.25], [0.86, 0.6], [0.8, 0.6], [0.72, 0.28], [0.46, 0.08], [0, 0.08]], 12, 1), (px, py, pz) => hs(Math.round(px * 6), Math.round(py * 6), Math.round(pz * 6)) > 0.78 ? C('#8E2A1E') : C('#E89A5A'), x.M());
      for(let i = 0; i < 7; i++){ const a = i / 7 * TAU + 0.3; b.paintV(new T.ConeGeometry(1, 1, 3), flat('#E89A5A'), x.M(Math.sin(a) * 0.82, 0.68 + (i % 2) * 0.05, Math.cos(a) * 0.82, 0, a, 0, 0.16, 0.22 + (i % 3) * 0.05, 0.05)); }
      /* egg-shaped ivory body, long neck, small head (no head crest) */
      const ivory = (px, py, pz, nx, ny) => C('#F7C98E').lerp(C('#EE8A4A'), ss(0.1, -0.6, ny) * 0.7).lerp(C('#FBE2B0'), ss(0.4, 0.95, ny) * 0.5).offsetHSL(0, 0, (hs(Math.round(px * 9), Math.round(py * 9), Math.round(pz * 9)) - 0.5) * 0.04).lerp(C('#F08A4A'), hs(Math.round(px * 7 + 0.4), Math.round(py * 7), Math.round(pz * 7)) > 0.9 ? 0.7 : 0);   /* ember freckles */
      b.paintV(P.lathe([[0, 0], [0.42, 0.06], [0.58, 0.4], [0.56, 0.8], [0.42, 1.12], [0.2, 1.3], [0, 1.34]], 12, 1), ivory, x.M(0, 0.12, -0.05, 0.18, 0, 0));
      b.paintV(tubeR([[0, 1.2, 0.12], [0, 1.6, 0.3], [0, 1.95, 0.22], [0, 2.12, 0.34]], 0.21, 0.16, 6, 8), ivory, x.M());
      b.paintV(BALL, ivory, x.M(0, 2.2, 0.42, 0.2, 0, 0, 0.25, 0.23, 0.29));
      b.paintV(CONE, flat('#3A2A22'), x.M(0, 2.17, 0.74, PI / 2 + 0.25, 0, 0, 0.07, 0.2, 0.06));                                                      /* small dark beak */
      [-1, 1].forEach(s => { b.paintV(BALLs, flat('#1E1410'), x.M(s * 0.15, 2.26, 0.56, 0, 0, 0, 0.045, 0.055, 0.04)); b.paintV(BALLs, flat('#FFF6E4'), x.M(s * 0.165, 2.28, 0.59, 0, 0, 0, 0.015, 0.015, 0.012));
        b.paintV(BALLs, flat('#F07A3A'), x.M(s * 0.12, 2.3, 0.5, 0, 0, 0, 0.05, 0.02, 0.07));                                                         /* ember eyebrow */
        wing(x, s, [s * 0.48, 1.05, 0.0], [s * 0.6, 0.95, -0.25], [[0.4, 2.55, -0.5, 0.42, 0.24], [0.8, 2.75, -0.7, 0.5, 0.26], [1, 2.95, -0.9, 0.42, 0.22]], ['#F4E4C6', '#F2A35A', '#E0562A'], 0.1); });
      /* 🔥 the ember: one big tail flame (+ 2 small) */
      b.paintV(FLAME, fireUp(0.75, 2.0), x.M(0, 0.75, -0.55, -0.75, 0, 0, 0.42, 1.3, 0.36));
      [-1, 1].forEach(s => b.paintV(FLAME, fireUp(0.7, 1.5), x.M(s * 0.22, 0.72, -0.5, -0.95, 0, s * 0.35, 0.2, 0.75, 0.18)));
      return {stage: 'chick', head: [0, 2.2, 0.42], flame: [0, 1.9, -1.3]}; }
    /* 🔥 grown phoenix: long neck, four flame wings, three tail streamers — a bird, not a fighter */
    const crim = (px, py, pz, nx, ny, nz) => C('#B8302A').lerp(C('#E9852E'), cl(ss(0.2, -0.7, ny) * 0.7 + ss(0.3, 0.9, nz) * 0.3, 0, 1));
    [-1, 1].forEach(s => { b.paintV(tubeR([[s * 0.32, 1.75, -0.15], [s * 0.4, 1.0, -0.05], [s * 0.42, 0.12, 0.12]], 0.1, 0.07, 4, 6), flat('#D9A03A'), x.M());
      [[-0.35, 0.42], [0, 0.5], [0.35, 0.42], [PI, 0.28]].forEach(([a, L]) => b.paintV(tubeR([[s * 0.42, 0.1, 0.12], [s * 0.42 + Math.sin(a) * L, 0.06, 0.12 + Math.cos(a) * L]], 0.07, 0.05, 1, 5), flat('#D9A03A'), x.M())); });
    b.paintV(loft(sm([[0, 1.5, -1.25, 0.28, 0.28], [0, 1.8, -0.75, 0.75, 0.72], [0, 2.15, -0.05, 0.95, 0.92], [0, 2.55, 0.45, 0.75, 0.72], [0, 2.95, 0.68, 0.46, 0.46]], 2), 12, {shape: sq(2.1)}), crim, x.M());
    b.paintV(tubeR([[0, 2.8, 0.62], [0, 3.35, 0.82], [0, 3.8, 0.62], [0, 4.05, 0.76]], 0.4, 0.26, 7, 8), (px, py, pz, nx, ny, nz) => nz > 0.3 ? C('#F2A33A') : C('#B8302A'), x.M());
    b.paintV(BALL, (px, py, pz, nx, ny, nz) => C('#B8302A').lerp(C('#E9852E'), ss(0.1, -0.8, ny) * 0.8), x.M(0, 4.2, 0.88, 0, 0, 0, 0.34, 0.32, 0.42));
    b.paintV(CONE, flat('#3A2A22'), x.M(0, 4.12, 1.4, PI / 2 + 0.3, 0, 0, 0.085, 0.38, 0.075));
    [-1, 1].forEach(s => { b.paintV(BALLs, flat('#F7E6C4'), x.M(s * 0.25, 4.27, 1.05, 0, s * 0.5, 0, 0.075, 0.07, 0.1)); b.paintV(BALLs, flat('#1E1410'), x.M(s * 0.28, 4.27, 1.08, 0, s * 0.5, 0, 0.04, 0.05, 0.06));
      [[0.08, 1.0, 0.95], [0.2, 1.25, 0.75]].forEach(([dx, bk, L]) => b.paintV(FEATH, grad([s * dx, 4.45, 0.7], L, '#E9852E', '#F27A22', '#FFD45A'), x.M(s * dx, 4.42, 0.72, -bk - 0.6, 0, -s * 0.25, 0.3, L, 1)));   /* swept-back flame plumes (lie on the neck, not a crest) */
      /* upper wings: up + out + back */
      wing(x, s, [s * 0.55, 2.6, 0.25], [s * 1.5, 3.7, -0.3], [[0.15, 0.55, -0.3, 1.4, 0.62], [0.35, 0.7, -0.33, 1.75, 0.66], [0.55, 0.85, -0.36, 2.05, 0.68], [0.75, 1.0, -0.4, 2.3, 0.68], [0.9, 1.15, -0.45, 2.45, 0.66], [1, 1.32, -0.5, 2.4, 0.62], [1, 1.52, -0.58, 2.0, 0.56]], ['#B8302A', '#F27A22', '#FFD45A'], 0.22);
      /* lower wings: out + down + back, smaller */
      wing(x, s, [s * 0.6, 1.95, -0.5], [s * 1.3, 1.85, -1.05], [[0.3, 1.6, -0.5, 1.05, 0.5], [0.6, 1.8, -0.55, 1.25, 0.54], [0.85, 2.0, -0.6, 1.4, 0.54], [1, 2.25, -0.7, 1.25, 0.5]], ['#B8302A', '#E9852E', '#F7C04A'], 0.16); });
    /* three tail streamers, each with a flame eye at the tip */
    [-1, 0, 1].forEach(s => { const L = s ? 3.2 : 3.8, pts = [[0, 1.6, -1.1], [s * 0.4, 1.3, -2.0], [s * 0.8, 0.8, -1.1 - L * 0.75], [s * 1.0, 0.45, -1.1 - L]];
      b.paintV(tubeR(pts, 0.16, 0.08, 8, 6), grad(pts[0], L + 0.5, '#B8302A', '#F2A33A'), x.M()); const e = pts[3];
      [[0.35, 1.2], [0.7, 1.0]].forEach(([t, Lf]) => { const q = [pts[1][0] + (e[0] - pts[1][0]) * t, pts[1][1] + (e[1] - pts[1][1]) * t, pts[1][2] + (e[2] - pts[1][2]) * t]; b.paintV(FEATH, grad(q, Lf, '#C2362A', '#F27A22', '#FFD45A'), x.M(q[0], q[1], q[2], -PI / 2 - 0.15, -s * 0.25, 0, 0.55, Lf, 1)); });
      b.paintV(FEATH, grad(e, 1.0, '#F2A33A', '#FFD45A', '#C8321E'), x.M(e[0], e[1], e[2], -PI / 2 - 0.05, -s * 0.25, 0, 0.75, 1.0, 1)); });
    return {stage: 'adult', head: [0, 4.55, 0.85]}; });

  P.add('lv-crow1', {name: 'Moonbeak, Lost Valley night crow {wings folded|open} (table cm)', tags: 'crow raven bird night moon visitor wings lost-valley pinball', kind: 'hero', size: [1.35, 2.91, 2.57], story: 'comes out under the moon to steal shiny pinballs', by: '🎯 Pinball 3D c3-pb3 → 3dkit 3d-lv1d'}, x => {
    const b = x.b, open = x.o.wings === 'open', ind = (px, py, pz, nx, ny, nz) => C('#2B3266').lerp(C('#4A5490'), ss(0.2, 0.8, nz) * ss(0.2, -0.5, ny) * 0.7);
    [-1, 1].forEach(s => { b.paintV(tubeR([[s * 0.2, 0.85, -0.05], [s * 0.24, 0.45, 0.02], [s * 0.25, 0.12, 0.1]], 0.08, 0.055, 3, 5), flat('#3A3A48'), x.M());
      [[-0.4, 0.3], [0, 0.36], [0.4, 0.3], [PI, 0.22]].forEach(([a, L]) => b.paintV(tubeR([[s * 0.25, 0.06, 0.1], [s * 0.25 + Math.sin(a) * L, 0.045, 0.1 + Math.cos(a) * L]], 0.05, 0.035, 1, 5), flat('#3A3A48'), x.M())); });
    b.paintV(loft(sm([[0, 0.8, -0.85, 0.18, 0.18], [0, 0.92, -0.5, 0.5, 0.48], [0, 1.2, 0.0, 0.64, 0.64], [0, 1.55, 0.28, 0.52, 0.52], [0, 1.8, 0.36, 0.36, 0.36]], 2), 12, {shape: sq(2.1)}), ind, x.M());
    b.paintV(BALL, ind, x.M(0, 2.1, 0.42, 0, 0, 0, 0.44, 0.42, 0.46));
    b.paintV(CONE, (px, py, pz, nx, ny) => C('#4A4E62').lerp(C('#8A90A8'), ss(0, 0.8, ny) * 0.6), x.M(0, 2.02, 1.02, PI / 2 + 0.12, 0, 0, 0.15, 0.55, 0.12));
    [-1, 1].forEach(s => { const E = x.M(s * 0.3, 2.18, 0.7, 0, s * 0.6, 0), em = (...a) => x.mm(E, M(...a));   /* eyes sit on the SIDES of the head (a crow, not an owl) */
      b.paintV(BALL, flat('#FFF4D6'), em(0, 0, 0, 0, 0, 0, 0.12, 0.13, 0.07)); b.paintV(BALLs, flat('#F4C640'), em(0, 0, 0.04, 0, 0, 0, 0.085, 0.095, 0.04));
      b.paintV(BALLs, flat('#141020'), em(0, 0, 0.065, 0, 0, 0, 0.045, 0.065, 0.025)); b.paintV(BALLs, flat('#FFFFFF'), em(-s * 0.02, 0.035, 0.085, 0, 0, 0, 0.018, 0.018, 0.01));
      if(open) wing(x, s, [s * 0.44, 1.45, 0.05], [s * 1.0, 1.8, -0.2], [[0.3, 1.0, -0.2, 0.75, 0.3], [0.55, 1.2, -0.25, 0.9, 0.32], [0.8, 1.4, -0.3, 1.0, 0.32], [1, 1.6, -0.35, 1.05, 0.3], [1, 1.85, -0.45, 0.85, 0.26]], ['#2B3266', '#1F2550', '#5664A8'], 0.11);
      else { b.paintV(loft(sm([[s * 0.47, 1.5, 0.15, 0.08, 0.2], [s * 0.57, 1.25, -0.25, 0.1, 0.32], [s * 0.47, 0.95, -0.75, 0.08, 0.22], [s * 0.3, 0.75, -1.05, 0.03, 0.06]], 2), 8), grad([s * 0.47, 1.5, 0.15], 1.4, '#2B3266', '#1F2550', '#5664A8'), x.M()); } });
    b.paintV(new T.TorusGeometry(0.17, 0.045, 4, 12, PI * 1.25), flat('#F2E9C2'), x.M(0, 1.3, 0.8, -0.3, 0, -0.6, 1.2, 1.2, 1.2));
    [[0, 0.32, -0.5], [0.13, 0.25, -0.75], [-0.13, 0.25, -0.75]].forEach(([dx, dy, bk]) => b.paintV(FEATH, flat('#1E2448'), x.M(dx, 2.38 + dy * 0.3, 0.3, bk - 0.9, 0, -dx * 2, 0.22, 0.55, 1)));   /* swept-back crown feathers */                                 /* crescent moon on the chest */
    [-0.35, 0, 0.35].forEach(a => b.paintV(FEATH, grad([0, 0.85, -0.8], 1.0, '#2B3266', '#1F2550', '#5664A8'), x.M(a * 0.3, 0.85, -0.8, -PI / 2 - 0.55, 0, a, 0.32, 0.95, 1)));   /* tail fan */
    return {wings: open ? 'open' : 'folded', head: [0, 2.3, 0.42]}; });
});
// 🗂️ FAMILY lv END
