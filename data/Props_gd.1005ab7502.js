// 🗂️ FAMILY gd START — 🎋 garden + fences (Avateer Island 1: Grandma's raised beds, สวนยกร่อง)
window.ThreeProps.family('gd', P => {
  const {bamboo, mound, wear, tone, bev, leaf, rod} = P;
  P.add('gd-bush1', {name: 'flowering bush (bougainvillea-ish)', tags: 'bush shrub flower plant garden island1', kind: 'small', size: [0.44, 0.4, 0.3], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, V = x.V; for(let i = 0; i < 5; i++){ const an = i * 1.3, r = i ? 0.13 : 0;
      b.paintV(new x.T.SphereGeometry(0.16 * (i ? 0.85 : 1), 8, 5), wear(tone(i % 2 ? pal.leaf : pal.leafDark, V.tone() * 0.5), {foot: 0.08, top: 0.18, speck: 0.08}), x.M(Math.cos(an) * r, 0.12 + (i ? 0 : 0.06), Math.sin(an) * r * 0.6, 0, 0, 0, 1, 0.8, 1)); }
    if(x.on('flowers')) for(let i = 0; i < 6; i++){ const an = i * 1.05 + 0.3; b.add(new x.T.SphereGeometry(0.035, 6, 4), i % 2 ? pal.flower : pal.flower2, x.M(Math.cos(an) * 0.17, 0.2 + (i % 3) * 0.03, Math.sin(an) * 0.12 + 0.05)); } });
  P.add('gd-banana1', {name: 'young banana plant', tags: 'banana plant tree young garden thai island1', kind: 'small', size: [0.96, 0.9, 0.74], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b} = x; b.paintV(rod(0.5, 0.055, 8, 0.75), wear('#7C8A48', {foot: 0.12, top: 0.1}), x.M());
    for(let i = 0; i < 4; i++){ const an = i * 1.7 + 0.4; b.add(leaf(0.62, 0.56, 0.32), tone('#6E9A45', (i % 2) * 0.04), x.M(Math.cos(an) * 0.02, 0.46, Math.sin(an) * 0.02, -0.7, an, 0)); }
    b.paintV(mound(0.12, 0.04, 8), wear(x.pal.soil, {foot: 0, top: 0.1}), x.M()); });
  P.add('gd-fence1', {name: 'bamboo fence 3 m, rope X-lashings (+ bushes, banana, grass, raised bed)', tags: 'fence bamboo garden bed rail lashing plants farm thai island1', kind: 'set', size: [3.3, 2.09, 1.34], story: "Grandma's raised-bed garden edge", by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x, PR = 0.065, RR = 0.045, RZ = PR + RR, xs = [-1.5, -0.5, 0.48, 1.5].map(v => v + (V.r() - 0.5) * 0.06);
    xs.forEach(px => { const h = 1.12 + (V.r() - 0.5) * 0.1; b.paintV(bamboo(h + 0.06, PR, {gap: 0.36}), wear(tone(pal.bamboo, V.tone() * 0.5), {foot: 0.22, top: 0.15, story: x.story === undefined ? 'moss' : x.story, storyH: 0.2}), x.M(px, -0.06, 0, V.lean(), 0, V.lean()));
      b.paintV(mound(0.15, 0.05, 10), wear(pal.soil, {foot: 0, top: 0.1}), x.M(px, 0, 0)); });
    for(const y of [0.42, 0.86]){ b.paintV(bamboo(3.3, RR, {gap: 0.55, seg: 8}), wear(tone(pal.bamboo, 0.02), {foot: 0, top: 0.2}), x.M(-1.65, y, RZ, 0, 0, -Math.PI / 2));
      xs.forEach(px => { for(const s of [1, -1]) b.add(new x.T.TorusGeometry(0.1, 0.016, 3, 10), pal.rope, x.mm(x.M(px, y, RZ * 0.45, 0, Math.PI / 2, 0), P.M0(0, 0, 0, s * Math.PI / 4, 0, 0, 1, 1, 0.66))); }); }
    for(let k = 0; k < 3; k++){ const x0 = xs[k] + 0.2, x1 = xs[k + 1] - 0.2; for(let i = 0; i < 3; i++){ const h = 0.78 + V.r() * 0.2;
      b.paintV(bamboo(h + 0.04, 0.034, {gap: 0.32, seg: 7}), wear(tone(i % 2 ? pal.bamboo : pal.bambooGreen, V.tone() * 0.5), {foot: 0.18, top: 0.15}), x.M(x0 + (x1 - x0) * i / 2, -0.04, RZ - RR - 0.033, V.lean(), 0, V.lean())); } }
    if(x.on('bed')){ b.paintV(bev(3.0, 0.22, 0.7, 0.08), wear(pal.soil, {foot: 0.08, top: 0.08, speck: 0.1}), x.M(0, 0.06, -0.7));
      for(let i = 0; i < 7; i++) for(const s of [-1, 1]) b.add(leaf(0.15, 0.09, 0.25), tone(pal.leaf, (i % 2) * 0.05), x.M(-1.2 + i * 0.4, 0.16, -0.7, -0.7, s > 0 ? 0 : Math.PI, 0)); }
    if(x.on('plants')){ x.use('gd-bush1', x.M(-1.0, 0, 0.42), {seed: 5}); x.use('gd-bush1', x.M(1.05, 0, 0.4, 0, 0, 0, 0.85, 0.85, 0.85), {seed: 9}); x.use('gd-banana1', x.M(0.05, 0, 0.45));
      for(let i = 0; i < 6; i++){ const gx = -1.45 + i * 0.55 + (V.r() - 0.5) * 0.1, gz = 0.25 + V.r() * 0.35; for(let k = 0; k < 3; k++) b.add(leaf(0.17, 0.05, 0.12), tone(pal.leafPale, V.tone() * 0.5), x.M(gx, 0, gz, -1.15, k * 1.6 + i, 0)); } }
    return {foot: [[-1.65, -0.1, 1.65, Math.round((RZ + RR + 0.02) * 100) / 100]]};   /* 📐 3d-ft1: only the fence line blocks — the raised bed, bushes, banana + grass are walk-through garden (Avateer av-farm4p §2b) */ });
  /* 🌸 3d-il2a Island 2 trees (Cherry Mountain, Avateer av-farm6p §9): tapered limbs + lumpy canopy puffs (corners pushed by a seeded hash, shared corners move together) */
  const T2 = P.T, hsh2 = (a, b2, c) => { const v = Math.sin(a * 127.1 + b2 * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  const puff = (s0, amt, det) => { const g = new T2.IcosahedronGeometry(0.5, det == null ? 1 : det), p = g.attributes.position; amt = amt == null ? 0.14 : amt;
    for(let i = 0; i < p.count; i++){ const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), k = 1 + (hsh2(Math.round(vx * 40) + s0, Math.round(vy * 40), Math.round(vz * 40)) - 0.5) * 2 * amt; p.setXYZ(i, vx * k, vy * k * (vy < 0 ? 0.8 : 1), vz * k); }
    g.computeVertexNormals(); return g; };
  /* limb(points, r0 → r1): a tapered tube along a smooth curve (rings of rad sides, seg steps) */
  const limb = (pts, r0, r1, seg, rad) => { seg = seg || 6; rad = rad || 6; const cv = new T2.CatmullRomCurve3(pts.map(p => new T2.Vector3(p[0], p[1], p[2]))), fr = cv.computeFrenetFrames(seg, false), pos = [], idx = [];
    for(let i = 0; i <= seg; i++){ const u = i / seg, c = cv.getPointAt(u), r = r0 + (r1 - r0) * u, N = fr.normals[i], B = fr.binormals[i];
      for(let j = 0; j < rad; j++){ const a = j / rad * Math.PI * 2; pos.push(c.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x), c.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y), c.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z)); } }
    for(let i = 0; i < seg; i++) for(let j = 0; j < rad; j++){ const a = i * rad + j, b2 = i * rad + (j + 1) % rad, c = a + rad, d = b2 + rad; idx.push(a, c, b2, b2, c, d); }
    const e = cv.getPointAt(1); pos.push(e.x, e.y, e.z); const tip = pos.length / 3 - 1; for(let j = 0; j < rad; j++) idx.push(seg * rad + j, tip, seg * rad + (j + 1) % rad);   /* closed tip */
    const g = new T2.BufferGeometry(); g.setAttribute('position', new T2.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const rnd2 = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* 🌸 gd-cherry1 — a chibi yamazakura: short banded trunk → 4 curving limbs → blossom puffs. bloom 0 = shut buds (bare twigs, dark-pink dots) · 1 = first flowers · 2 = full bloom · 3 = falling (thinner, first green leaves, petals on the ground)
     + ONE petal Points draw (extra 'petals', no ink, userData.fall = {top, r}: drift them down + respawn at the top in the game) for bloom ≥ 2 (parts {petals: false} drops it) */
  P.add('gd-cherry1', {name: 'cherry tree {bloom 0-3} + petal Points', tags: 'cherry sakura blossom pink petals hanami spring island2', kind: 'hero', size: [3.69, 3.66, 3.03], story: 'Cherry Mountain: every job done = a step of spring, full bloom = Hanami', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, bl = Math.max(0, Math.min(3, o.bloom == null ? 2 : o.bloom)), R = rnd2(19 + (o.seed || 1) * 23), BARK = '#7A5650', BAND = '#5E423C';
    const bark = (vx, vy, vz) => { const c = new T2.Color(Math.floor(vy * 9 + hsh2(Math.round(vx * 6), 0, Math.round(vz * 6)) * 0.6) % 3 === 0 ? BAND : BARK); c.offsetHSL(0, 0, (hsh2(Math.round(vx * 20), Math.round(vy * 20), Math.round(vz * 20)) - 0.5) * 0.05); if(vy < 0.25) c.lerp(new T2.Color('#3E3226'), 0.3 * (1 - vy / 0.25)); return c; };
    x.b.paintV(limb([[0, -0.02, 0], [0.03, 0.5, 0.02], [-0.02, 0.95, 0]], 0.2, 0.15, 5, 8), bark, x.M());   /* trunk */
    x.b.paintV(P.mound(0.32, 0.08, 10), P.wear('#6E5440', {foot: 0, top: 0.1}), x.M());   /* root flare */
    const ends = [], segs = [];   /* segs = [from, to] of each limb end + twig: buds sit ON them (Model Check mc-11: buds off their twigs floated) */
    for(let i = 0; i < 4; i++){ const an = i * 1.57 + 0.4 + (R() - 0.5) * 0.4, L = 1.05 + R() * 0.3, up = 0.9 + R() * 0.35, ex = Math.cos(an) * L, ez = Math.sin(an) * L;
      x.b.paintV(limb([[0, 0.9, 0], [ex * 0.35, 1.35, ez * 0.35], [ex * 0.8, 0.9 + up * 0.85, ez * 0.8], [ex, 0.9 + up, ez]], 0.12, 0.035, 6, 6), bark, x.M()); ends.push([ex, 0.9 + up, ez]); segs.push([[ex * 0.8, 0.9 + up * 0.85, ez * 0.8], [ex, 0.9 + up, ez]]);
      for(const s of [-1, 1]){ const tw = [ex * 0.7 + Math.cos(an + s * 1.2) * 0.35, 0.9 + up * 0.75 + 0.25, ez * 0.7 + Math.sin(an + s * 1.2) * 0.35];   /* twigs */
        x.b.paintV(limb([[ex * 0.6, 0.9 + up * 0.65, ez * 0.6], [tw[0], tw[1], tw[2]]], 0.04, 0.015, 2, 5), bark, x.M()); ends.push(tw); segs.push([[ex * 0.6, 0.9 + up * 0.65, ez * 0.6], tw]); } }
    ends.push([0.1, 2.35, -0.05]); segs.push([[0.05, 1.6, 0], [0.1, 2.35, -0.05]]); x.b.paintV(limb([[0, 0.9, 0], [0.05, 1.6, 0], [0.1, 2.35, -0.05]], 0.1, 0.03, 4, 6), bark, x.M());   /* leader */
    const PK = ['#F3CDD8', '#EDB3C4', '#F6DCE3'], BUD = '#B4506E', LEAF = '#86A84E';
    const onSeg = (n, u0) => segs.forEach(([a, c]) => { for(let k = 0; k < n; k++){ const u = u0 + (1 - u0) * (k + 0.5) / n; x.b.add(new T2.IcosahedronGeometry(0.035, 0), BUD, x.M(a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u + 0.025, a[2] + (c[2] - a[2]) * u)); } });
    if(bl === 0) onSeg(3, 0.4);
    else { const sz = [0, 0.55, 0.95, 0.78][bl], n = [0, 1, 3, 2][bl];
      ends.forEach((e, i) => { for(let k = 0; k < n; k++){ const s = sz * (0.75 + R() * 0.45), ox = k ? (R() - 0.5) * 0.6 : 0, oz = k ? (R() - 0.5) * 0.6 : 0, oy = k ? (R() - 0.3) * 0.3 : 0.05;
        x.b.paintV(puff(i * 7 + k, 0.16), (vx, vy, vz, nx, ny) => { const c = new T2.Color(PK[(i + k) % 3]); if(ny < -0.2) c.lerp(new T2.Color('#C98CA0'), 0.45); else if(ny > 0.5) c.lerp(new T2.Color('#FBEFF2'), 0.35 * (ny - 0.5) * 2);
          if(bl === 3 && hsh2(Math.round(vx * 9), Math.round(vy * 9), Math.round(vz * 9)) < 0.3) c.set(LEAF); return c; }, x.M(e[0] + ox, e[1] + oy, e[2] + oz, R(), R(), 0, s * 1.15, s * 0.8, s * 1.15)); } });
      if(bl === 1) onSeg(2, 0.2); }
    if(bl === 3){ const g = new T2.CircleGeometry(1.5, 18); g.rotateX(-Math.PI / 2); x.b.paint(g, f => new T2.Color(hsh2(f, 1, 2) < 0.55 ? '#EDB3C4' : '#E2C9A6'), x.M(0, 0.006, 0)); }   /* petals carpet the ground */
    let pts = null;
    if(bl >= 2 && x.on('petals')){ const n = bl === 3 ? 160 : 70, P3 = new Float32Array(n * 3); for(let i = 0; i < n; i++){ const a = R() * 6.283, r = Math.sqrt(R()) * 1.9; P3[i * 3] = Math.cos(a) * r; P3[i * 3 + 1] = 0.3 + R() * 2.4; P3[i * 3 + 2] = Math.sin(a) * r; }
      const g = new T2.BufferGeometry(); g.setAttribute('position', new T2.BufferAttribute(P3, 3));
      pts = new T2.Points(g, new T2.PointsMaterial({color: '#F2C2CF', size: 0.07, sizeAttenuation: true})); P.K.ink(pts, false); pts.name = 'petals'; pts.userData.noFoot = true; pts.userData.fall = {top: 2.7, r: 1.9, floor: 0.02}; x.extra(pts, x.M()); }
    const r2 = v => Math.round(v * 100) / 100; return {bloom: bl, crown: [0, 2.0, 0], r: 1.8, petals: pts ? pts.geometry.attributes.position.count : 0, foot: [[-0.25, -0.25, 0.25, 0.25]]}; });
  /* 🌲 gd-cedar1 — sugi: a tall straight red-brown trunk + 4 lumpy dark cone tiers (instance it: one mesh) */
  P.add('gd-cedar1', {name: 'Japanese cedar (sugi), tall spire', tags: 'cedar sugi tree conifer forest tall evergreen boat wood island2 cherry', kind: 'small', size: [1.75, 1.85, 4.74], solid: true, story: 'Cedar Slip: the boat wood · the forest round the Summit', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const R = rnd2(7 + (x.o.seed || 1) * 29), DK = ['#3E5E3A', '#47683F', '#365334'];
    x.b.paintV(P.rod(2.2, 0.15, 7, 0.55), P.wear('#8A5840', {foot: 0.15, top: 0, speck: 0.08}), x.M());
    for(let i = 0; i < 7; i++){ const u = i / 6, r = 0.86 - u * 0.6, y = 1.5 + u * 2.6, an = R() * 6;   /* rounded clumps stacked up the spire (sugi reads as a column of soft lumps, not a Christmas tree) */
      x.b.paintV(puff(i * 3 + (x.o.seed || 1) * 11, 0.2), (vx, vy, vz, nx, ny) => { const c = new T2.Color(DK[i % 3]); if(ny < -0.2) c.offsetHSL(0, 0, -0.07); else c.offsetHSL(0, 0, ny * 0.06); return c; },
        x.M(Math.cos(an) * 0.06, y, Math.sin(an) * 0.06, 0, an, 0, r * 2, r * 1.8, r * 2)); }
    x.b.paintV(new T2.ConeGeometry(0.16, 0.55, 6), P.wear(DK[0], {foot: 0, top: 0.1}), x.M(0, 4.47, 0));
    return {foot: [[-0.15, -0.15, 0.15, 0.15]], top: 4.74}; });
  /* 🍁 gd-maple1 — momiji: a low twisting trunk + flat layered canopy clouds. leaf bare | buds (red tips) | green (spring) | red (autumn) */
  P.add('gd-maple1', {name: 'Japanese maple (momiji) {leaf bare|buds|green|red}', tags: 'maple momiji tree spring autumn red green bare buds gorge island2 cherry', kind: 'hero', size: [3.26, 3.33, 2.53], solid: true, story: 'Maple Gorge: bare when you come, green when spring wakes', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const leaf = x.o.leaf || 'green', R = rnd2(13 + (x.o.seed || 1) * 37), BARK = '#8C7664', bark = P.wear(BARK, {foot: 0.2, top: 0.12, speck: 0.08});
    x.b.paintV(limb([[0, -0.02, 0], [0.12, 0.45, 0.05], [-0.05, 0.85, 0.02], [0.05, 1.15, -0.04]], 0.15, 0.09, 6, 7), bark, x.M());
    const ends = [];
    for(let i = 0; i < 5; i++){ const an = i * 1.256 + (R() - 0.5) * 0.5, L = 0.9 + R() * 0.45, ex = Math.cos(an) * L, ez = Math.sin(an) * L, ey = 1.6 + R() * 0.55;
      x.b.paintV(limb([[0, 1.0, 0], [ex * 0.4, 1.3, ez * 0.4], [ex * 0.8, ey - 0.15, ez * 0.8], [ex, ey, ez]], 0.08, 0.025, 5, 5), bark, x.M()); ends.push([ex, ey, ez]); }
    ends.push([0, 2.3, 0]); x.b.paintV(limb([[0, 1.0, 0], [0.05, 1.7, 0], [0, 2.3, 0]], 0.07, 0.025, 3, 5), bark, x.M());
    if(leaf === 'bare' || leaf === 'buds') ends.forEach(e => { for(let k = 0; k < 3; k++){ const tx = e[0] + (R() - 0.5) * 0.5, tz = e[2] + (R() - 0.5) * 0.5, ty = e[1] + 0.15 + R() * 0.2;
      x.b.paintV(limb([e, [tx, ty, tz]], 0.022, 0.008, 2, 4), bark, x.M()); if(leaf === 'buds') x.b.add(new T2.IcosahedronGeometry(0.03, 0), '#B4423A', x.M(tx, ty, tz)); } });
    else { const COL = leaf === 'red' ? ['#C24A36', '#D2643E', '#A83C30'] : ['#7FAE4C', '#92BE58', '#6E9C44'];
      ends.forEach((e, i) => { for(let k = 0; k < 5; k++){ const s = 0.42 + R() * 0.16, a = k * 1.26 + R(), rr = k ? 0.32 : 0; x.b.paintV(puff(i * 5 + k + 40, 0.22), (vx, vy, vz, nx, ny) => { const c = new T2.Color(COL[(i + k) % 3]); if(ny < -0.2) c.offsetHSL(0, 0, -0.1); else if(ny > 0.5) c.offsetHSL(0, 0, 0.05); return c; },
        x.M(e[0] + Math.cos(a) * rr, e[1] + (k ? -0.06 - (k % 2) * 0.08 : 0.05), e[2] + Math.sin(a) * rr, 0, R() * 3, 0, s * 1.3, s * 0.42, s * 1.3)); } }); }   /* 🍁 lobed tiers: one cluster on the limb end + 4 smaller drooping round it (mc-11: 2 flat pads read as acacia) */
    return {foot: [[-0.2, -0.2, 0.2, 0.2]], crown: [0, 1.9, 0], r: 1.4}; });
});
// 🗂️ FAMILY gd END
