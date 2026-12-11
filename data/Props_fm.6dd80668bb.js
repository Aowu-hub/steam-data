// 🗂️ FAMILY fm START — 🌱 farm: crops × 5 stages · raised beds + ditches · watering can · fishing rod, float + snakehead (Avateer farm journey, Island 1: Grandma's river garden สวนยกร่อง · from 🧳 av-farm1c, Aowu OK 2026-12-11)
window.ThreeProps.family('fm', P => {
  const T = P.T, M = (...a) => P.M0(...a), V = (x, y, z) => new T.Vector3(x, y, z), tone = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();   /* farm tone = × brightness */
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const G = P.G;
  const A = P.frame;
  const STAGES = ['seed', 'sprout', 'young', 'flower', 'ripe'], CROP = {chili: {tag: '#C8402E'}, corn: {tag: '#D9AE3A'}, melon: {tag: '#4E9A48'}};
  const BED_W = 0.74, BED_H = 0.17, DITCH_W = 0.34, HOLE = 0.82, CHILI_H = 0.46, CORN_H = 1.3, MELON_R = 0.2;
  const SOIL = '#6A4630', SOIL_TOP = '#7A5236', SOIL_DK = '#4E3222', WATER = '#5F7E55', WATER_LIP = '#5E5036', BAMBOO = '#C9B46E', BAMBOO_DK = '#A38E48', ROPE = '#B89A62';
  const LEAF = ['#4E9E3C', '#5AAA44', '#468F36'], STEM = '#5C8A34';
  const smooth = (pts, n) => { const out = []; for(let i = 0; i < pts.length - 1; i++){ const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];   /* Catmull-Rom = no straight lines between keys */
      for(let k = 0; k < n; k++){ const t = k / n, t2 = t * t, t3 = t2 * t; out.push(new T.Vector2(...[0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)))); } }
    const l = pts[pts.length - 1]; out.push(new T.Vector2(Math.max(0, l[0]), l[1])); out.forEach(v => v.x = Math.max(0.0005, v.x)); return out; };
  const lathe = (prof, seg, n) => new T.LatheGeometry(smooth(prof, n || 3), seg || 24);
  const tube = (pts, r, seg) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), Math.max(4, pts.length * 3), r, seg || 6, false);
  /* a leaf blade: pointed ellipse, folded on the midrib, drooping along its length, top + under faces (seen from both sides) · grows along +x from (0,0,0) */
  function leafGeo(L, W, droop, fold, shape){ const nl = 9, pos = [], idx = [];
    for(let i = 0; i <= nl; i++){ const u = i / nl, w = W * (shape === 'strap' ? Math.min(1, u * 6) * (1 - u * u * 0.85) : Math.sin(Math.PI * Math.pow(u, 0.8)) * (1 - 0.15 * u)), x = L * u, y = -droop * L * u * u;
      for(const s of [-1, 0, 1]) pos.push(x, y + (s ? -fold * w : 0), s * w / 2); }
    for(let i = 0; i < nl; i++) for(let s = 0; s < 2; s++){ const a = i * 3 + s, b = a + 1, c = a + 3, d = a + 4; idx.push(a, c, b, b, c, d); }
    const top = new T.BufferGeometry(); top.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); top.setIndex(idx);
    const under = top.clone(); under.translate(0, -0.005, 0); under.setIndex(idx.slice().reverse());   /* reversed winding = the back face */
    return [top, under]; }
  const addLeaf = (b, col, x, y, z, ang, tilt, L, W, droop, fold, shape) => { for(const g of leafGeo(L, W, droop, fold, shape)) b.add(g, col, M(x, y, z, 0, -ang, tilt)); };
  /* a 5-petal flower (flat shape, both faces) — cheaper and rounder than 5 balls */
  function flowerGeo(r){ const sh = new T.Shape(); for(let p = 0; p < 5; p++){ const a0 = p / 5 * 6.283, a1 = (p + 0.5) / 5 * 6.283, a2 = (p + 1) / 5 * 6.283;
      if(!p) sh.moveTo(Math.cos(a0) * r * 0.3, Math.sin(a0) * r * 0.3); sh.quadraticCurveTo(Math.cos(a1) * r * 1.5, Math.sin(a1) * r * 1.5, Math.cos(a2) * r * 0.3, Math.sin(a2) * r * 0.3); }
    const g = new T.ShapeGeometry(sh, 4); g.rotateX(-Math.PI / 2); const u = g.clone(); u.translate(0, -0.003, 0); u.setIndex(Array.from(g.index.array).reverse()); return [g, u]; }
  const addFlower = (b, col, eye, x, y, z, r, tilt) => { for(const g of flowerGeo(r)) b.add(g, col, M(x, y, z, tilt || 0, 0, 0)); b.add(G.ico0, eye, M(x, y + 0.004, z, 0, 0, 0, r * 0.35)); };
  /* bend a y-up geometry around z (chili curl) */
  const bend = (g, k) => { const p = g.attributes.position; for(let i = 0; i < p.count; i++){ const y = p.getY(i), x = p.getX(i); p.setX(i, x + k * y * y); } p.needsUpdate = true; return g; };
  /* soil mound (rule 21): a squashed smooth dome, half sunk */
  const mound = (b, x, y0, z, r, h, col) => b.add(lathe([[r, -h * 0.4], [r * 0.85, h * 0.15], [r * 0.5, h * 0.48], [0, h * 0.55]], 16, 2), col || SOIL_TOP, M(x, y0, z), 0.04);
  /* bamboo pole: tube with node rings (nothing identical: tone + lean per pole) */
  function bambooPole(b, a, c, r, R, rs){ const tn = 0.9 + R() * 0.18, col = tone(BAMBOO, tn);
    b.add(tube([a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.004, (a[2] + c[2]) / 2], c], r, rs || (r > 0.02 ? 8 : 6)), col);
    const L = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(1, Math.floor(L / 0.32));
    for(let k = 1; k <= n; k++){ const u = k / (n + 1) + (R() - 0.5) * 0.04, q = [0, 1, 2].map(j => a[j] + (c[j] - a[j]) * u), d = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
      const m = new T.Matrix4().compose(V(...q), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(r * 2.25, 0.018, r * 2.25)); b.add(G.ring, tone(BAMBOO_DK, tn), m); } }
  const lash = (b, x, y, z, ry, r) => { for(let k = 0; k < 2; k++) b.add(new T.TorusGeometry(r, 0.009, 3, 8), tone(ROPE, 0.92 + k * 0.06), M(x + (k - 0.5) * 0.02, y, z, 0, ry + Math.PI / 2, 0)); };
  function plant(b, crop, st, y0, R){ const s = STAGES.indexOf(st), lc = () => LEAF[Math.floor(R() * 3)];
    mound(b, 0, y0, 0, 0.17 + R() * 0.03, 0.06);
    if(s === 0){   /* 🌰 seed in a little dip + Grandma's bamboo marker with the seed packet */
      b.add(lathe([[0.03, 0], [0.034, 0.02], [0.02, 0.035], [0, 0.04]], 10, 2), crop === 'melon' ? '#2E2620' : crop === 'corn' ? '#E9C45A' : '#EFDDB0', M(0.01, y0 + 0.04, 0.01, 0.5, 0, 0.3, 1.3, 1.3, 1.3));
      bambooPole(b, [0.13, y0 - 0.05, -0.07], [0.13 + (R() - 0.5) * 0.03, y0 + 0.42, -0.07], 0.016, R);
      b.add(G.box, '#EDE2C2', M(0.13, y0 + 0.34, -0.05, 0, 0.25, 0, 0.19, 0.16, 0.01)); b.add(G.box, CROP[crop].tag, M(0.13, y0 + 0.34, -0.044, 0, 0.25, 0, 0.13, 0.1, 0.01)); return; }
    if(s === 1){   /* 🌱 a curved stem + two round seed-leaves */
      b.add(tube([[0, y0, 0], [0.015, y0 + 0.09, 0], [0, y0 + 0.19, 0.005]], 0.016, 6), STEM);
      for(const sd of [-1, 1]) addLeaf(b, '#79C24C', 0, y0 + 0.19, 0, sd > 0 ? 0 : Math.PI, 0.25, 0.14, 0.11, 0.4, 0.15);
      return; }
    if(crop === 'chili'){   /* 🌶️ พริก: woody stem, a round bush of pointed leaves · flower = small white stars · ripe = curled red pods (a few still green) */
      const h = s === 2 ? CHILI_H * 0.5 : CHILI_H * (0.92 + R() * 0.12), nb = s === 2 ? 3 : 5;
      b.add(tube([[0, y0, 0], [0.01, y0 + h * 0.4, 0], [-0.005, y0 + h * 0.75, 0.01]], 0.016, 6), '#6E7A3A');
      for(let k = 0; k < nb; k++){ const a = k / nb * 6.283 + R() * 0.5, yb = y0 + h * (0.35 + 0.4 * k / nb), bx = Math.cos(a) * h * 0.32, bz = Math.sin(a) * h * 0.32;
        b.add(tube([[0, yb - 0.04, 0], [bx * 0.5, yb + 0.02, bz * 0.5], [bx, yb + 0.07, bz]], 0.008, 5), STEM);
        for(let l = 0; l < 4; l++){ const la = a + (l - 1.5) * 0.9 + R() * 0.3; addLeaf(b, lc(), bx, yb + 0.07, bz, la, 0.25 + R() * 0.3, 0.12 + R() * 0.03, 0.05, 0.35, 0.18); } }
      for(let l = 0; l < 5; l++){ const la = l / 5 * 6.283; addLeaf(b, lc(), 0, y0 + h * 0.92, 0, la, 0.6, 0.11, 0.05, 0.3, 0.18); }
      if(s === 3) for(let k = 0; k < 7; k++){ const a = k * 0.9 + R(), r = h * (0.2 + R() * 0.16), fy = y0 + h * (0.55 + R() * 0.35), fx = Math.cos(a) * r, fz = Math.sin(a) * r;
        addFlower(b, '#F2ECDC', '#D9C46A', fx, fy, fz, 0.02, (R() - 0.5) * 0.6); b.add(tube([[fx, fy - 0.005, fz], [fx * 0.6, fy - 0.04, fz * 0.6], [fx * 0.25, fy - 0.07, fz * 0.25]], 0.004, 4), STEM); }   /* 3d-pr3: stalk to the stem */
      if(s === 4) for(let k = 0; k < 9; k++){ const a = k * 0.72 + R() * 0.3, r = h * (0.22 + R() * 0.15), py = y0 + h * (0.5 + R() * 0.3), px = Math.cos(a) * r, pz = Math.sin(a) * r, red = k % 4 !== 2, L = 0.11 + R() * 0.03;
        const pod = bend(lathe([[0, -L], [0.012, -L * 0.8], [0.022, -L * 0.4], [0.025, -0.01], [0.012, 0.004], [0, 0.006]], 6, 2), 1.2 + R());
        b.add(pod, red ? (R() > 0.5 ? '#D42A1E' : '#C21E18') : '#5A9A30', M(px, py, pz, (R() - 0.5) * 0.4, a, 0.25));
        b.add(lathe([[0.018, 0], [0.02, 0.008], [0.006, 0.016], [0, 0.02]], 7, 2), '#4D7A2A', M(px, py, pz, 0, a, 0)); b.add(tube([[px, py + 0.015, pz], [px * 0.9, py + 0.04, pz * 0.9]], 0.004, 4), '#4D7A2A'); }
      return; }
    if(crop === 'corn'){   /* 🌽 ข้าวโพด: tapered stalk with nodes, long strap leaves that arch + droop, tassel on top, 2 ears in husks with brown silk */
      const h = s === 2 ? CORN_H * 0.38 : CORN_H * (0.94 + R() * 0.1);
      b.add(lathe([[0.034, 0], [0.03, h * 0.3], [0.024, h * 0.7], [0.012, h]], 9, 2), '#78A83E', M(0, y0, 0));
      for(let k = 1; k < 5; k++) b.add(lathe([[0.034 - k * 0.004, -0.012], [0.04 - k * 0.004, 0], [0.034 - k * 0.004, 0.012]], 9, 1), '#6A9636', M(0, y0 + h * k / 5.5, 0));
      const nl = s === 2 ? 4 : 9; for(let k = 0; k < nl; k++){ const a = k * 2.4 + R() * 0.4, yy = y0 + h * (0.1 + 0.75 * k / nl), L = (s === 2 ? 0.34 : 0.62) * (1.05 - 0.4 * k / nl);
        addLeaf(b, lc(), Math.cos(a) * 0.02, yy, Math.sin(a) * 0.02, a, 0.85 - k * 0.03, L, 0.11, 1.0, 0.12, 'strap'); }
      if(s >= 3){ for(let k = 0; k < 9; k++){ const a = k / 9 * 6.283 + R() * 0.3, up = k === 0;
          b.add(tube(up ? [[0, y0 + h - 0.02, 0], [0, y0 + h + 0.14, 0], [0.01, y0 + h + 0.26, 0]] : [[0, y0 + h, 0], [Math.cos(a) * 0.05, y0 + h + 0.1, Math.sin(a) * 0.05], [Math.cos(a) * 0.12, y0 + h + 0.09, Math.sin(a) * 0.12]], 0.006, 4), '#C9A24E'); } }
      if(s === 4) for(const [a, yy] of [[0.5, 0.46], [3.5, 0.6]]){ const ex = Math.cos(a) * 0.05, ez = Math.sin(a) * 0.05, ey = y0 + h * yy, tl = 0.45;
        b.add(lathe([[0, 0], [0.04, 0.03], [0.048, 0.1], [0.04, 0.17], [0.018, 0.21], [0, 0.22]], 14, 3), '#86B850', M(ex, ey, ez, Math.sin(a) * tl, 0, -Math.cos(a) * tl));
        for(let l = 0; l < 3; l++) addLeaf(b, '#9CC462', ex, ey + 0.02, ez, a + (l - 1) * 0.8, -1.15, 0.17, 0.05, -0.4, 0.2);   /* husk flaps wrap up the ear */
        const tip = [ex + Math.cos(a) * 0.09, ey + 0.2, ez + Math.sin(a) * 0.09]; b.add(lathe([[0.022, 0], [0.026, 0.03], [0.014, 0.06], [0, 0.065]], 10, 2), '#E0C04E', M(tip[0] - Math.cos(a) * 0.02, tip[1] - 0.04, tip[2] - Math.sin(a) * 0.02, Math.sin(a) * tl, 0, -Math.cos(a) * tl));
        for(let k = 0; k < 4; k++) b.add(tube([tip, [tip[0] + Math.cos(a + k) * 0.04, tip[1] + 0.05, tip[2] + Math.sin(a + k) * 0.04], [tip[0] + Math.cos(a + k) * 0.08, tip[1] + 0.03, tip[2] + Math.sin(a + k) * 0.08]], 0.004, 4), '#8A5A2E'); }
      return; }
    /* 🍉 แตงโม: a curling vine on the bed, 3-lobed leaves · flower = yellow 5-petal · ripe = a big striped melon on a rice-straw pad */
    const dir = R() > 0.5 ? 1 : -1, n = s === 2 ? 3 : 6, pts = [[0, y0 + 0.03, 0]];
    for(let k = 1; k <= n; k++) pts.push([dir * k * 0.085, y0 + 0.035, Math.sin(k * 1.4 + R()) * 0.09]);
    b.add(tube(pts, 0.011, 6), STEM);
    for(let k = 1; k <= n; k++){ const [vx, , vz] = pts[k], la = R() * 6.283; for(let l = -1; l <= 1; l++) addLeaf(b, lc(), vx, y0 + 0.05, vz, la + l * 0.75, -0.2, 0.1 - Math.abs(l) * 0.02, 0.07, 0.25, 0.12); }
    if(s === 3) for(const k of [2, 5]){ const [fx, , fz] = pts[Math.min(k, n)]; addFlower(b, '#E8C640', '#D08A2A', fx, y0 + 0.12, fz, 0.03, 0.3); b.add(tube([[fx, y0 + 0.035, fz], [fx + 0.01, y0 + 0.08, fz], [fx, y0 + 0.115, fz]], 0.005, 4), STEM); }   /* 3d-pr3: flower stalk off the vine */
    if(s === 4){ const mx = dir * 0.2, mz = 0.02, R0 = MELON_R * (0.95 + R() * 0.1);
      for(let k = 0; k < 14; k++){ const a = R() * 6.283, rr = R() * 0.2; b.add(G.box, '#D8C27A', M(mx + Math.cos(a) * rr, y0 + 0.012, mz + Math.sin(a) * rr * 0.75, 0, R() * 3, 0, 0.16, 0.008, 0.012)); }   /* straw pad keeps it off wet soil */
      const mel = lathe([[0, -R0 * 0.8], [R0 * 0.55, -R0 * 0.68], [R0 * 0.82, -R0 * 0.3], [R0 * 0.86, 0.1 * R0], [R0 * 0.7, R0 * 0.55], [R0 * 0.35, R0 * 0.78], [0, R0 * 0.82]], 28, 3);
      mel.rotateZ(Math.PI / 2); const cA = new T.Color('#2F6A2C'), cB = new T.Color('#7DBE5E');
      b.paint(mel, (f, g) => { const q = g.attributes.position.array, i = f * 9, cy = (q[i + 1] + q[i + 4] + q[i + 7]) / 3, cz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3, cx = (q[i] + q[i + 3] + q[i + 6]) / 3;
        const ang = Math.atan2(cz, cy), wav = Math.sin(cx * 38) * 0.12; return (Math.sin((ang + wav) * 7) > 0.1) ? cA : cB; }, M(mx, y0 + R0 * 0.74, mz, 0, 0.3, 0.06));   /* real watermelon: wavy dark stripes end to end */
      b.add(tube([[mx - R0 * 0.85, y0 + R0 * 0.8, mz], [mx - R0 * 1.0, y0 + R0 * 0.95, mz + 0.02], [mx - R0 * 1.15, y0 + R0 * 0.85, mz + 0.05]], 0.009, 5), '#6B7A2E'); }
  }

  P.blade = leafGeo; P.flower5 = flowerGeo; P.bend = bend; P.STAGES = STAGES;   /* 🧰 shared: 2-sided leaf blade (+ 'strap' = corn / grass) · 2-sided 5-petal flower · bend a y-up geometry around z */
  const stageOf = o => { const s = o.stage == null ? 4 : typeof o.stage === 'number' ? o.stage : STAGES.indexOf(o.stage); return STAGES[Math.max(0, Math.min(4, s < 0 ? 4 : s))]; };
  const crop = (code, c, name, tags, size, kind) => P.add(code, {name: name + ' (stage 0–4)', tags: tags + ' crop plant stage farm island1', kind, size, story: 'seed packet marker → harvest', by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => { plant(A(x), c, stageOf(x.o), 0, rnd(101 + (x.o.seed || 1) * 17)); return {stage: stageOf(x.o)}; });
  crop('fm-chili1', 'chili', 'chili bush พริก, red pods', 'chili pepper prik bush', [0.55, 0.57, 0.48], 'hero');
  crop('fm-corn1', 'corn', 'corn stalk ข้าวโพด, 2 ears', 'corn maize stalk tassel', [1.65, 1.61, 1.59], 'hero');
  crop('fm-melon1', 'melon', 'watermelon vine แตงโม', 'watermelon melon vine fruit', [0.69, 0.36, 0.34], 'hero');
  /* 🟫 raised beds: one crop per bed, 5 planting holes each (info.holes[bed][k] = [x, z] on the bed top, y = info.top), still green-brown ditch water between + bamboo edging on lashed stakes */
  P.add('fm-bed1', {name: 'raised beds ×3 + ditches, bamboo edging (info.holes)', tags: 'bed raised soil ditch water bamboo farm garden thai island1', kind: 'set', size: [4.56, 3.61, 0.33], story: "Grandma's river garden", by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => {
    const b = A(x), LB = x.o.len || 4.2, P2 = BED_W + DITCH_W, nB = x.o.beds || 3, R = rnd(4242 + (x.o.seed || 1) * 31);
    const sec = new T.Shape(); sec.moveTo(-BED_W / 2 - 0.04, -0.06); sec.lineTo(-BED_W / 2 - 0.02, BED_H * 0.55); sec.quadraticCurveTo(-BED_W / 2 + 0.02, BED_H, -BED_W / 2 + 0.12, BED_H);
    sec.lineTo(BED_W / 2 - 0.12, BED_H); sec.quadraticCurveTo(BED_W / 2 - 0.02, BED_H, BED_W / 2 + 0.02, BED_H * 0.55); sec.lineTo(BED_W / 2 + 0.04, -0.06); sec.lineTo(-BED_W / 2 - 0.04, -0.06);
    for(let d = 0; d <= nB; d++){ const z = (d - nB / 2) * P2, w = d === 0 || d === nB ? DITCH_W * 0.8 : DITCH_W;   /* 💧 ditch: muddy lip + still water + duckweed */
      b.add(G.box, WATER_LIP, M(0, 0.003, z, 0, 0, 0, LB + 0.36, 0.012, w + 0.1), 0.03); b.add(G.box, '#8A9A68', M(0, 0.01, z, 0, 0, 0, LB + 0.3, 0.008, w)); b.add(G.box, WATER, M(0, 0.013, z, 0, 0, 0, LB + 0.24, 0.008, w - 0.08));
      if(x.on('duckweed')) for(let k = 0; k < 9; k++) b.add(G.pad, k % 2 ? '#7FA846' : '#9BBE52', M((R() - 0.5) * LB, 0.0175, z + (R() - 0.5) * (w - 0.1), 0, 0, 0, 0.03 + R() * 0.03, 0.002, 0.03 + R() * 0.03)); }
    for(let i = 0; i < nB; i++){ const z = (i - (nB - 1) / 2) * P2, body = new T.ExtrudeGeometry(sec, {depth: LB, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 6});
      body.rotateY(Math.PI / 2); body.translate(-LB / 2, 0, 0); b.add(body, tone(SOIL, 0.94 + R() * 0.1), M(0, 0, z), 0.05);
      for(const tz of [-0.24, 0.24]) b.add(lathe([[0.02, -LB / 2], [0.024, 0], [0.02, LB / 2]], 6, 2), SOIL_DK, M(0, BED_H + 0.003, z + tz * BED_W, 0, 0, Math.PI / 2, 1, 1, 0.5));   /* two hoe lines */
      for(let k = 0; k < 10; k++) b.add(G.ico0, tone(SOIL_TOP, 0.9 + R() * 0.25), M((R() - 0.5) * (LB - 0.3), BED_H + 0.01, z + (R() - 0.5) * (BED_W - 0.25), R() * 3, R() * 3, 0, 0.035 + R() * 0.03, 0.02, 0.035 + R() * 0.03));   /* clods */
      if(x.on('edging')) for(const sd of [-1, 1]){ const ez = z + sd * (BED_W / 2 + 0.05), dy = (R() - 0.5) * 0.02;   /* 🎋 bamboo edging, sunk stakes + rope lashings */
        bambooPole(b, [-LB / 2 - 0.08, 0.1 + dy, ez], [LB / 2 + 0.08, 0.1 - dy, ez + (R() - 0.5) * 0.02], 0.036, R);
        for(const sx of [-0.45, 0, 0.45]){ const kx = sx * LB + (R() - 0.5) * 0.15; bambooPole(b, [kx, -0.08, ez + sd * 0.035], [kx + (R() - 0.5) * 0.02, 0.2, ez + sd * 0.035], 0.02, R, 5); lash(b, kx, 0.1, ez + sd * 0.02, 0, 0.04); } } }
    const holes = []; for(let i = 0; i < nB; i++){ const z = (i - (nB - 1) / 2) * P2; holes.push([0, 1, 2, 3, 4].map(k => [(k - 2) * HOLE * LB / 4.2, z])); }
    return {holes, top: BED_H - 0.005, pitch: P2}; });
  /* 🪣 watering can · 🎣 bamboo rod · float · 🐟 snakehead (ปลาช่อน) */
  P.add('fm-can1', {name: 'watering can (green tin, long spout)', tags: 'watering can water tool garden farm island1', kind: 'small', size: [0.18, 0.43, 0.28], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0, 0], [0.085, 0], [0.092, 0.05], [0.088, 0.15], [0.07, 0.19], [0, 0.2]], 14, 2), '#5E9A6E'); b.add(lathe([[0.09, 0.07], [0.094, 0.08], [0.09, 0.09]], 14, 1), '#47785A');
    b.add(tube([[0, 0.05, 0.07], [0, 0.14, 0.17], [0, 0.22, 0.27]], 0.016, 7), '#5E9A6E'); b.add(lathe([[0.018, 0], [0.04, 0.03], [0.042, 0.036], [0, 0.04]], 12, 2), '#47785A', M(0, 0.22, 0.27, 0.9, 0, 0));
    if(x.on('handle')) b.add(new T.TorusGeometry(0.075, 0.012, 6, 16, Math.PI), '#47785A', M(0, 0.18, -0.02, 0, Math.PI / 2, 0)); return {spout: [0, 0.24, 0.29]}; });
  P.add('fm-rod1', {name: 'bamboo fishing rod, rope grip (stands up, tip = +y)', tags: 'fishing rod bamboo pole tool fish island1', kind: 'small', size: [0.06, 0.06, 1.9], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0.022, 0], [0.018, 0.9], [0.008, 1.9]], 8, 2), '#C9B46E'); for(let k = 0; k < 6; k++){ const y = 0.22 + k * 0.3; b.add(G.cyl8, '#A38E48', M(0, y, 0, 0, 0, 0, 0.048 - y * 0.014, 0.018, 0.048 - y * 0.014)); }
    for(let k = 0; k < 3; k++) b.add(new T.TorusGeometry(0.026, 0.006, 5, 12), ROPE, M(0, 0.12 + k * 0.025, 0, Math.PI / 2, 0, 0)); return {tip: [0, 1.9, 0]}; });
  P.add('fm-float1', {name: 'fishing float (cream + red), sits on the water', tags: 'float bobber fishing fish water island1', kind: 'small', size: [0.08, 0.08, 0.17], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0, -0.05], [0.03, -0.035], [0.042, 0], [0.032, 0.03], [0, 0.045]], 16, 3), '#EDE6D6', M(0, 0.05, 0)); b.add(lathe([[0.042, 0], [0.034, 0.03], [0.012, 0.045], [0.008, 0.11], [0, 0.12]], 16, 2), '#D8322A', M(0, 0.05, 0)); return {waterline: 0.05}; });
  P.add('fm-fish1', {name: 'snakehead fish ปลาช่อน, lies along +z', tags: 'fish snakehead catch pond animal island1', kind: 'small', size: [0.12, 0.59, 0.18], story: 'the pond catch', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => {
    const b = A(x), L = 0.5, body = lathe([[0, 0], [0.05, 0.03], [0.07, 0.12], [0.072, 0.25], [0.058, 0.38], [0.036, 0.46], [0.03, 0.5]], 14, 3), Y = 0.065;
    body.rotateX(-Math.PI / 2); body.scale(0.85, 1, 1); const cBelly = new T.Color('#E3DCB8'), cDark = new T.Color('#33331E'), cBack = new T.Color('#6E6C3E');
    b.paint(body, (f, g) => { const q = g.attributes.position.array, i = f * 9, cy = (q[i + 1] + q[i + 4] + q[i + 7]) / 3 - Y, cz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3; if(cy < -0.025) return cBelly; return (Math.sin(-cz * 40) > 0.55 && cy > 0) ? cDark : cBack; }, M(0, Y, L / 2));
    for(const sd of [-1, 1]) b.add(G.ico1, '#1C1C14', M(sd * 0.04, Y + 0.02, L / 2 - 0.06, 0, 0, 0, 0.012));
    for(const [top, z0, z1, hh] of [[1, 0.2, -0.2, 0.05], [-1, 0.05, -0.2, 0.04]]){ const sh = new T.Shape(); sh.moveTo(z0, 0); sh.quadraticCurveTo((z0 + z1) / 2, hh * 1.4, z1, hh * 0.6); sh.lineTo(z1, 0); sh.lineTo(z0, 0);
      const fg = new T.ShapeGeometry(sh, 6); fg.rotateY(-Math.PI / 2); if(top < 0) fg.scale(1, -1, 1); b.add(fg, '#4E4C2C', M(0.002, Y + top * 0.05, 0)); const fg2 = fg.clone(); fg2.scale(-1, 1, 1); b.add(fg2, '#4E4C2C', M(-0.002, Y + top * 0.05, 0)); }
    const ts = new T.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(-0.08, 0.07, -0.1, 0); ts.quadraticCurveTo(-0.08, -0.07, 0, 0); const tg = new T.ShapeGeometry(ts, 8); tg.rotateY(-Math.PI / 2);
    b.add(tg, '#4E4C2C', M(0.002, Y, -L / 2 + 0.01)); const tg2 = tg.clone(); tg2.scale(-1, 1, 1); b.add(tg2, '#4E4C2C', M(-0.002, Y, -L / 2 + 0.01)); });
  /* 🏺 the dragon water jar (โอ่งมังกร, Ratchaburi) on a flat stone, coconut-shell ladle on the lid */
  P.add('fm-jar1', {name: 'dragon jar โอ่งมังกร on a stone, lid + ladle', tags: 'jar ong dragon water lid ladle clay farm thai island1', kind: 'hero', size: [0.76, 0.76, 0.9], story: 'rain water by the beds', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0.32, 0], [0.34, 0.04], [0.33, 0.07], [0, 0.07]], 14, 2), '#8C8578', M(0, -0.03, 0), 0.05);
    b.add(lathe([[0.18, 0], [0.3, 0.12], [0.37, 0.32], [0.35, 0.5], [0.26, 0.64], [0.2, 0.7], [0.21, 0.73], [0, 0.73]], 24, 3), '#7A4A30', M(0, 0.04, 0), 0.03);
    b.add(lathe([[0.372, 0.3], [0.38, 0.34], [0.372, 0.38]], 24, 1), '#B5913E', M(0, 0.04, 0)); b.add(lathe([[0.31, 0.5], [0.318, 0.53], [0.3, 0.56]], 24, 1), '#B5913E', M(0, 0.04, 0));
    if(x.on('lid')){ b.add(lathe([[0.24, 0], [0.25, 0.02], [0.18, 0.05], [0, 0.06]], 24, 2), '#6E5A3E', M(0, 0.77, 0));
      if(x.on('ladle')){ b.add(lathe([[0.07, 0], [0.065, 0.035], [0.03, 0.05], [0, 0.052]], 14, 2), '#5A3E26', M(0.05, 0.83, 0.03, Math.PI, 0, 0)); b.add(tube([[0.05, 0.83, 0.03], [0.17, 0.85, -0.04], [0.26, 0.86, -0.09]], 0.008, 5), '#8A6A44'); } } });
  /* 🧺🪧⛏️ 3d-pr9 farm extras (Aowu go 2026-12-12 00:17 local): Grandma's rattan basket · hoe · bed sign · scarecrow · clay stove — island 1 Thai garden, chibi, painted grime per vertex */
  const L9 = P.lathe, TB = P.tube, BV = P.bev, BB = P.bamboo, WR = P.wear, LS = P.lash, MD = P.mound, PT = P.tone, C9 = h => new T.Color(h);
  const IRON = '#4A4440', IRON_HI = '#9C978C', RUST = '#7A4E34', STRAW = '#D2B46A', STRAW_DK = '#B39450', INDIGO = '#3F4F6C', TIN = '#8E9294';
  /* rattan weave: rows of over-under (per vertex, two tones) + damp foot + sun top */
  const weave = (hex, o) => { const w = WR(hex, o), dk = C9(PT(hex, -0.1)), c = C9('#000'); o = o || {};
    return (px, py, pz, nx, ny, nz) => { c.copy(w(px, py, pz, nx, ny, nz)); const a = Math.atan2(pz - (o.cz || 0), px - (o.cx || 0)), row = Math.floor((py - (o.y0 || 0)) / (o.row || 0.028));
      if((Math.floor((a + Math.PI) / 6.283 * (o.n || 18)) + row) % 2) c.lerp(dk, 1); return c; }; };
  /* 🧺 ตะกร้าหวาย rattan basket: closed wall (lip rolls over, inner floor) · rim roll · stake ribs · arched handle lashed to the rim · fill = what you picked */
  P.add('fm-basket1', {name: 'rattan basket ตะกร้า, arched handle (fill: chili|corn|fish|mix|none, info.mouth)', tags: 'basket rattan woven harvest pick carry fish crop farm thai island1', kind: 'hero', size: [0.44, 0.44, 0.53], story: 'pick into the basket', by: '3dkit 3d-pr9'}, x => {
    const {b, pal, V} = x, H = 0.3, RIM = 0.198, fill = x.o.fill === undefined ? 'mix' : x.o.fill, body = PT(pal.mat2, V.tone() * 0.4);
    b.paintV(L9([[0, 0], [0.14, 0], [0.165, 0.02], [0.195, 0.1], [0.21, 0.2], [0.202, 0.28], [0.205, H], [0.19, H + 0.004], [0.184, 0.28], [0.19, 0.2], [0.172, 0.1], [0.13, 0.04], [0, 0.04]], 26, 3), weave(body, {foot: 0.12, top: 0.12, n: 22}), x.M());
    b.paintV(new T.TorusGeometry(RIM, 0.017, 6, 30), WR(PT(pal.mat2, -0.06), {foot: 0, top: 0.2}), x.M(0, H, 0, Math.PI / 2, 0, 0));
    b.add(new T.TorusGeometry(0.15, 0.013, 5, 22), PT(pal.mat2, -0.1), x.M(0, 0.012, 0, Math.PI / 2, 0, 0));
    for(const [y, r] of [[0.1, 0.197], [0.205, 0.212]]) b.add(new T.TorusGeometry(r, 0.008, 4, 28), PT(pal.wood, 0.02), x.M(0, y, 0, Math.PI / 2, 0, 0));   /* dark cane bands */
    const hz = 0.004; b.paintV(TB([[-RIM + 0.01, H - 0.01, hz], [-0.17, H + 0.13, hz], [0, H + 0.215, hz], [0.17, H + 0.13, hz], [RIM - 0.01, H - 0.01, hz]], 0.015, 20, 6), WR(PT(pal.mat2, 0.02), {foot: 0, top: 0.25}), x.M());
    for(const s of [-1, 1]) for(let k = 0; k < 3; k++) b.add(new T.TorusGeometry(0.021, 0.006, 3, 8), PT(pal.rope, -0.04 * k), x.M(s * (RIM - 0.012), H + 0.012 + k * 0.016, hz, Math.PI / 2, 0, 0));   /* handle wraps */
    const R = V.r; if(fill === 'chili' || fill === 'mix') for(let k = 0; k < (fill === 'mix' ? 7 : 12); k++){ const a = k * 2.3 + R(), r = 0.05 + R() * 0.1, L = 0.1 + R() * 0.02;
      b.add(P.bend(L9([[0, -L], [0.013, -L * 0.8], [0.022, -L * 0.4], [0.024, -0.01], [0, 0.006]], 6, 2), 1.4), k % 4 === 3 ? '#5A9A30' : (k % 2 ? '#B8281C' : '#A82218'), x.M(Math.cos(a) * r, H - 0.025 + R() * 0.02, Math.sin(a) * r, 1.3 + R() * 0.4, a, 0.2)); }
    if(fill === 'corn' || fill === 'mix') for(let k = 0; k < (fill === 'mix' ? 2 : 4); k++){ const a = k * (fill === 'mix' ? 3.1 : 1.57) + 0.6, ex = Math.cos(a) * 0.07, ez = Math.sin(a) * 0.07;
      b.add(L9([[0, 0], [0.034, 0.025], [0.04, 0.09], [0.032, 0.15], [0.012, 0.18], [0, 0.185]], 12, 2), '#D9B848', x.M(ex, H - 0.09, ez, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5));
      for(let l = 0; l < 2; l++) for(const g of P.blade(0.13, 0.05, -0.2, 0.15)) b.add(g, '#8EB85A', x.M(ex, H - 0.07, ez, 0, -(a + (l - 0.5) * 1.1), 0.9)); }
    if(fill === 'fish') for(const [fx, fz, a, s] of [[0.03, -0.02, 0.5, 0.62], [-0.04, 0.03, 2.2, 0.55]]) x.use('fm-fish1', x.M(fx, H - 0.075, fz, -0.25, a, 0.1, s, s, s), {seed: 3});
    if(fill === 'fish' || fill === 'mix') for(let k = 0; k < 5; k++) for(const g of P.blade(0.12, 0.08, 0.3, 0.1)) b.add(g, k % 2 ? '#5E9440' : '#4E8436', x.M(Math.cos(k * 1.26) * 0.08, H - 0.05, Math.sin(k * 1.26) * 0.08, 0, -k * 1.26, 0.35));   /* banana-leaf liner */
    return {mouth: [0, H, 0], r: 0.185, handle: [0, H + 0.215, hz]}; });
  /* ⛏️ จอบ hoe: stands up (grip = +y), worn iron blade flat on the ground in front (+z), iron eye collar + wedge, rope grip wrap */
  P.add('fm-hoe1', {name: 'hoe จอบ, wood handle + iron blade (stands up, blade flat in front, info.grip)', tags: 'hoe jop dig tool iron farm garden soil island1', kind: 'small', size: [0.21, 0.23, 1.13], story: 'dig + sow', by: '3dkit 3d-pr9'}, x => {
    const {b, pal, V} = x, edge = C9(IRON_HI), rust = C9(RUST), ink = C9(IRON), c = C9('#000');
    const iron = (px, py, pz) => { c.copy(ink); const z = pz - x.M().elements[14]; if(z > 0.17) c.lerp(edge, Math.min(1, (z - 0.17) / 0.04)); else if(Math.sin(px * 91 + py * 57 + pz * 73) > 0.88) c.lerp(rust, 0.5); return c; };
    const bl = BV(0.2, 0.014, 0.17, 0.006), p = bl.attributes.position; for(let i = 0; i < p.count; i++){ const z = p.getZ(i); p.setX(i, p.getX(i) * (0.8 + 0.25 * (z + 0.085) / 0.17)); }   /* flares to the cutting edge */
    b.paintV(bl, iron, x.M(0, 0.007, 0.115));
    b.paintV(TB([[0, 0.012, 0.04], [0, 0.03, 0.012], [0, 0.07, 0.0]], 0.016, 6, 6), iron, x.M());   /* neck */
    b.paintV(L9([[0.026, 0.05], [0.03, 0.06], [0.03, 0.12], [0.026, 0.13]], 10, 1), iron, x.M());   /* eye collar */
    b.paintV(P.rod(1.06, 0.018, 8, 0.86), WR(PT(pal.woodDry, V.tone() * 0.4), {foot: 0.02, top: 0.1, speck: 0.08}), x.M(0, 0.07, 0, V.lean(), 0, V.lean()));
    b.add(LS(0.019, 3, 0.006), pal.rope, x.M(0, 0.9, 0)); b.add(G.ico0, IRON, x.M(0, 0.135, 0.022, 0, 0, 0, 0.018, 0.022, 0.014));   /* wedge */
    return {grip: [0, 0.9, 0], blade: [0, 0.007, 0.2]}; });
  /* 🪧 bed sign: bamboo stake in a soil mound, sun-bleached board lashed on, a chunky crop picture on its face (crop: chili | corn | melon | fish | none) */
  P.add('fm-sign1', {name: 'garden sign on a bamboo stake, crop picture (crop: chili|corn|melon|fish|none)', tags: 'sign board stake label bed crop picture garden farm bamboo thai island1', kind: 'hero', size: [0.42, 0.19, 0.94], story: "Grandma's bed labels", by: '3dkit 3d-pr9'}, x => {
    const {b, pal, V} = x, crop = x.o.crop || 'chili', FZ = 0.055, BY = 0.6, R = V.r;
    b.paintV(BB(0.94, 0.024, {gap: 0.3}), WR(PT(pal.bamboo, V.tone() * 0.5), {foot: 0.25, top: 0.15, story: x.story === undefined ? 'moss' : x.story, storyH: 0.22}), x.M(0, -0.08, 0, V.lean(), 0, V.lean()));
    b.paintV(MD(0.1, 0.045, 10), WR(pal.soil, {foot: 0, top: 0.1}), x.M(0, 0, 0));
    b.paintV(BV(0.42, 0.26, 0.03, 0.012), WR(PT(pal.woodDry, V.tone() * 0.4), {foot: 0, top: 0.3, bands: [[BY - 0.13, BY - 0.115, PT(pal.woodDark, 0.04)]]}), x.M(0, BY, 0.04, 0, 0, (R() - 0.5) * 0.06));
    for(const y of [BY + 0.08, BY - 0.08]) b.add(LS(0.026, 2, 0.007), PT(pal.rope, -0.03), x.M(0, y, 0.004));
    b.add(BV(0.36, 0.2, 0.006, 0.004), pal.cream, x.M(0, BY, FZ + 0.0, 0, 0, 0));   /* painted panel */
    const Z = FZ + 0.004;
    if(crop === 'chili') for(const [px, a, col] of [[-0.05, 0.5, '#B8281C'], [0.055, -0.35, '#C23A1E']]){ b.add(P.bend(L9([[0, -0.13], [0.016, -0.1], [0.03, -0.05], [0.032, -0.01], [0, 0.008]], 8, 2), 2.2), col, x.M(px, BY + 0.06, Z, 0, 0, a, 1, 1, 0.45));
      b.add(L9([[0.026, 0], [0.028, 0.012], [0.008, 0.02], [0, 0.024]], 8, 2), '#4D7A2A', x.M(px, BY + 0.065, Z + 0.004, 0, 0, a, 1, 1, 0.5)); }
    if(crop === 'corn'){ b.add(L9([[0, 0], [0.034, 0.025], [0.04, 0.08], [0.032, 0.14], [0.012, 0.17], [0, 0.175]], 12, 2), '#D9B848', x.M(0.01, BY - 0.085, Z, 0, 0, -0.35, 1, 1, 0.5));
      for(const s of [-1, 1]) for(const g of P.blade(0.13, 0.05, 0.1, 0.1)) b.add(g, '#6EA848', x.mm(x.M(0.0, BY - 0.075, Z + 0.004, 0, 0, Math.PI / 2 + s * 0.6 - 0.35), P.M0(0, 0, 0, Math.PI / 2, 0, 0))); }
    if(crop === 'melon'){ b.add(new T.CylinderGeometry(0.09, 0.09, 0.016, 18, 1, false, 0, Math.PI), '#3E7A34', x.M(0, BY - 0.04, Z + 0.004, Math.PI / 2, Math.PI / 2, 0));
      b.add(new T.CylinderGeometry(0.075, 0.075, 0.016, 18, 1, false, 0, Math.PI), '#D8E0B0', x.M(0, BY - 0.036, Z + 0.008, Math.PI / 2, Math.PI / 2, 0));
      b.add(new T.CylinderGeometry(0.066, 0.066, 0.016, 18, 1, false, 0, Math.PI), '#C9423A', x.M(0, BY - 0.034, Z + 0.012, Math.PI / 2, Math.PI / 2, 0));
      for(let k = 0; k < 5; k++){ const a = 0.4 + k * 0.58; b.add(G.ico0, '#2A2220', x.M(Math.cos(a) * 0.04, BY - 0.034 + Math.sin(a) * 0.035, Z + 0.021, 0, 0, a, 0.012, 0.007, 0.006)); } }
    if(crop === 'fish') x.use('fm-fish1', x.M(0.0, BY - 0.03, Z + 0.012, 0, Math.PI / 2, 0, 0.25, 0.5, 0.5), {seed: 4});
    return {face: [0, BY, FZ]}; });
  /* 🧍 หุ่นไล่กา scarecrow (Monkeynip keeps off the fruit): bamboo cross, Grandma's faded indigo farm shirt stuffed with straw, burlap head + stitched smile, งอบ palm-leaf hat, tin-can rattle, red cloth flag */
  P.add('fm-scarecrow1', {name: 'scarecrow หุ่นไล่กา: indigo shirt, ngob hat, tin-can rattle', tags: 'scarecrow straw hat ngob shirt bamboo monkey birds garden farm thai island1', kind: 'hero', size: [1.24, 0.6, 1.67], story: 'keeps Monkeynip off the fruit', by: '3dkit 3d-pr9'}, x => {
    const {b, pal, V} = x, AY = 1.12, R = V.r, st = x.story === undefined ? 'moss' : x.story;
    b.paintV(BB(1.48, 0.032, {gap: 0.36}), WR(PT(pal.bamboo, -0.02), {foot: 0.2, top: 0.12, story: st, storyH: 0.2}), x.M(0, -0.12, 0, V.lean(), 0, V.lean()));
    b.paintV(MD(0.16, 0.06, 10), WR(pal.soil, {foot: 0, top: 0.1}), x.M());
    b.paintV(BB(1.08, 0.024, {gap: 0.36}), WR(pal.bamboo, {foot: 0, top: 0.2}), x.M(-0.54, AY, -0.04, 0, 0, -Math.PI / 2));
    for(const s of [1, -1]) b.add(new T.TorusGeometry(0.05, 0.011, 3, 10), pal.rope, x.mm(x.M(0, AY, -0.035, 0, 0, 0), P.M0(0, 0, 0, 0, 0, s * Math.PI / 4, 1, 1, 0.6)));
    const shirt = WR(PT(INDIGO, V.tone() * 0.3), {foot: 0, top: 0.32, speck: 0.08});
    b.paintV(L9([[0, 0.6], [0.2, 0.62], [0.215, 0.66], [0.19, 0.8], [0.18, 0.95], [0.2, 1.08], [0.16, 1.17], [0.06, 1.2], [0, 1.2]], 16, 2), shirt, x.M(0, 0, 0, 0, 0, 0, 1, 1, 0.72));
    for(const s of [-1, 1]){ b.paintV(L9([[0, 0], [0.075, 0.01], [0.072, 0.2], [0.085, 0.36], [0.07, 0.38], [0, 0.38]], 10, 2), shirt, x.M(s * 0.12, AY - 0.005, -0.03, 0, 0, -s * Math.PI / 2 * 1.02, 1, 1, 0.85));
      for(let k = 0; k < 6; k++){ const a = k * 1.05 + R(); b.add(G.cone4, k % 2 ? STRAW : STRAW_DK, x.M(s * (0.52 + 0.035 + R() * 0.02), AY - 0.005 + Math.sin(a) * 0.035, -0.03 + Math.cos(a) * 0.03, Math.cos(a) * 0.5, 0, -s * (Math.PI / 2 - Math.sin(a) * 0.4), 0.022, 0.1, 0.022)); } }
    for(let k = 0; k < 9; k++){ const a = k / 9 * 6.283 + R() * 0.3; b.add(G.cone4, k % 2 ? STRAW : STRAW_DK, x.M(Math.cos(a) * 0.17, 0.585, Math.sin(a) * 0.125, Math.PI + Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35, 0.024, 0.11, 0.024)); }   /* straw out of the hem */
    b.paintV(new T.TorusGeometry(0.19, 0.03, 5, 18), (px, py, pz) => { const a = Math.atan2(pz, px); return C9((Math.floor((a + 3.2) * 5) % 2) ? pal.red : pal.cream); }, x.M(0, 0.9, 0, Math.PI / 2, 0, 0, 1, 0.72, 1));   /* ผ้าขาวม้า check sash */
    const HY = 1.36; b.paintV(L9([[0, -0.13], [0.09, -0.115], [0.135, -0.04], [0.13, 0.05], [0.09, 0.115], [0, 0.135]], 14, 3), WR('#B89A6A', {foot: 0, top: 0.2, speck: 0.12}), x.M(0, HY, 0));
    b.add(LS(0.055, 2, 0.01), pal.rope, x.M(0, HY - 0.13, 0)); for(let k = 0; k < 5; k++) b.add(G.cone4, STRAW, x.M(Math.cos(k * 1.3) * 0.06, HY - 0.16, Math.sin(k * 1.3) * 0.06 + 0.02, Math.PI + Math.sin(k * 1.3) * 0.5, 0, Math.cos(k * 1.3) * 0.5, 0.018, 0.07, 0.018));
    for(const s of [-1, 1]) for(const t of [1, -1]) b.add(G.box, '#2E2620', x.M(s * 0.045, HY + 0.025, 0.125, 0, 0, t * Math.PI / 4, 0.042, 0.01, 0.01));   /* stitched ✕ eyes */
    b.add(TB([[-0.05, HY - 0.035, 0.118], [0, HY - 0.06, 0.128], [0.05, HY - 0.035, 0.118]], 0.006, 8, 4), '#2E2620');
    for(let k = 0; k < 4; k++) b.add(G.box, '#2E2620', x.M(-0.036 + k * 0.024, HY - 0.05 + (Math.abs(k - 1.5) > 1 ? 0.008 : 0), 0.126, 0, 0, Math.PI / 2, 0.02, 0.005, 0.005));
    b.paintV(L9([[0.3, -0.004], [0.31, 0.006], [0.25, 0.04], [0.17, 0.085], [0.09, 0.13], [0.03, 0.165], [0, 0.17], [0.0, 0.15], [0.06, 0.13], [0.15, 0.07], [0.26, 0.02], [0.29, 0.0]], 22, 2),
      weave('#C9AE72', {foot: 0, top: 0.18, n: 30, row: 0.022, y0: HY + 0.09}), x.M(0, HY + 0.09, 0, -0.12, 0, 0.08));   /* งอบ ngob */
    b.add(new T.TorusGeometry(0.11, 0.012, 4, 16), PT(pal.wood, 0.02), x.M(0, HY + 0.1, 0.01, Math.PI / 2 - 0.12, 0, 0.08));
    const rx = 0.48; b.add(TB([[rx, AY - 0.02, -0.03], [rx + 0.005, AY - 0.15, -0.02], [rx, AY - 0.28, -0.03]], 0.004, 6, 3), pal.rope);   /* tin-can rattle */
    for(const [dx, dy, a] of [[-0.03, -0.33, 0.25], [0.035, -0.37, -0.3]]){ b.paintV(L9([[0, 0], [0.034, 0], [0.036, 0.004], [0.036, 0.08], [0.033, 0.084], [0.03, 0.084], [0.03, 0.01], [0, 0.01]], 12, 1), WR(TIN, {foot: 0, top: 0.15, story: 'soot', storyH: 0.03}), x.M(rx + dx, AY + dy, -0.03, 0, 0, a)); }
    b.add(TB([[rx - 0.03, AY - 0.25, -0.03], [rx, AY - 0.28, -0.03], [rx + 0.035, AY - 0.29, -0.03]], 0.004, 6, 3), pal.rope);
    for(const g of P.blade(0.26, 0.12, 0.25, 0.05, 'strap')) b.add(g, PT(pal.cloth, 0.08), x.mm(x.M(-0.42, AY - 0.015, 0.0, 0, 0, -1.35), P.M0(0, 0, 0, Math.PI / 2 - 0.4, 0, 0)));   /* red cloth flag */
    return {hat: [0, HY + 0.26, 0], rattle: [rx, AY - 0.33, -0.03]}; });
  /* 🔥 เตาอั้งโล่ clay bucket stove (cook at Grandma's): clay inside a tin bucket, soot round the mouth, 3 pot rests, draft door in front (+z), embers glow · pot: clay pot + lid on top */
  P.add('fm-stove1', {name: 'clay bucket stove อั้งโล่, embers + clay pot (parts pot)', tags: 'stove ang lo clay charcoal cook fire pot kitchen farm thai island1', kind: 'hero', size: [0.42, 0.42, 0.6], story: 'cook at the clay stove', by: '3dkit 3d-pr9'}, x => {
    const {b, pal, V} = x, H = 0.3;
    b.paintV(L9([[0, 0], [0.16, 0], [0.17, 0.02], [0.18, 0.15], [0.2, H - 0.02], [0.205, H], [0.15, H + 0.01], [0.13, H - 0.04], [0.09, H - 0.07], [0, H - 0.07]], 22, 3), WR(PT(TIN, -0.04), {foot: 0.1, top: 0, story: 'soottop', storyH: 0.24, speck: 0.08}), x.M());
    b.paintV(L9([[0.205, H - 0.005], [0.2, H + 0.015], [0.17, H + 0.03], [0.13, H + 0.01], [0.11, H - 0.04], [0, H - 0.05]], 22, 2), WR(pal.clay, {foot: 0, top: 0, story: 'soottop', storyH: 0.29}), x.M());
    for(const y of [0.07, H - 0.035]) b.add(new T.TorusGeometry(y < 0.1 ? 0.174 : 0.2, 0.008, 4, 26), '#5E5E5A', x.M(0, y, 0, Math.PI / 2, 0, 0));
    for(const s of [-1, 1]) b.add(new T.TorusGeometry(0.035, 0.007, 4, 10, Math.PI), '#5E5E5A', x.M(s * 0.205, H - 0.05, 0, 0, Math.PI / 2, -s * Math.PI / 2));
    b.paintV(BV(0.13, 0.085, 0.03, 0.012), WR('#2A2522', {foot: 0, top: 0}), x.M(0, 0.1, 0.168, -0.1, 0, 0));   /* draft hole */
    b.add(BV(0.075, 0.075, 0.008, 0.004), PT(TIN, -0.1), x.M(0.07, 0.1, 0.188, -0.1, 0, 0.12)); b.add(G.ico0, '#3A3634', x.M(0.09, 0.1, 0.194, 0, 0, 0, 0.014));
    for(let k = 0; k < 3; k++){ const a = k / 3 * 6.283 + 0.5; b.paintV(L9([[0, 0], [0.03, 0.0], [0.026, 0.03], [0.012, 0.045], [0, 0.046]], 8, 2), WR(pal.clay, {foot: 0, top: 0.1, story: 'soot', storyH: 0.33}), x.M(Math.cos(a) * 0.15, H + 0.005, Math.sin(a) * 0.15)); }
    const R = V.r; for(let k = 0; k < 9; k++){ const a = R() * 6.283, r = R() * 0.08; b.add(G.ico0, k % 3 ? '#3A2E28' : '#4A3A30', x.M(Math.cos(a) * r, H - 0.045, Math.sin(a) * r, R() * 3, R() * 3, 0, 0.04, 0.025, 0.035)); }
    for(let k = 0; k < 4; k++){ const a = k * 1.6 + 0.3; x.extra(new T.Mesh(G.ico0, x.GLOW), x.M(Math.cos(a) * 0.045, H - 0.035, Math.sin(a) * 0.045, k, k * 2, 0, 0.03, 0.016, 0.028)); }   /* embers */
    if(x.on('pot')){ const py = H + 0.05; b.paintV(L9([[0, 0], [0.09, 0.005], [0.15, 0.06], [0.16, 0.12], [0.13, 0.17], [0.135, 0.185], [0.12, 0.19], [0.115, 0.17], [0.13, 0.12], [0.12, 0.06], [0, 0.02]], 20, 2), WR(pal.clayDark, {foot: 0.3, top: 0.1, story: 'soot', storyH: 0.1, y0: py}), x.M(0, py - 0.002, 0));
      b.paintV(L9([[0.125, 0], [0.13, 0.008], [0.09, 0.035], [0.03, 0.045], [0.02, 0.06], [0.03, 0.07], [0, 0.075]], 18, 2), WR(PT(pal.clay, -0.04), {foot: 0, top: 0.2}), x.M(0, py + 0.172, 0)); }
    return {top: [0, H + 0.05, 0]}; });
});
// 🗂️ FAMILY fm END
