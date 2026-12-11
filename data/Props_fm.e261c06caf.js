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
});
// 🗂️ FAMILY fm END
