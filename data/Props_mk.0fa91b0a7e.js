// 🗂️ FAMILY mk START — 🛒 market (Avateer Island 1 Landing: the market-boat dock)
window.ThreeProps.family('mk', P => {
  const {bev, rod, lash, wear, tone, tube, lathe, leaf} = P;
  P.add('mk-crate1', {name: 'fruit crate (mango · lime · rambutan)', tags: 'crate box fruit market wood island1', kind: 'small', size: [0.52, 0.44, 0.44], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x, ct = tone('#A9845A', V.tone() * 0.5), F = [[pal.fruitA, 0.075, 1.15], [pal.fruitB, 0.06, 1], [pal.fruitC, 0.065, 1]], k = x.o.fruit || 0;
    b.paintV(bev(0.5, 0.3, 0.4, 0.04), wear(ct, {foot: 0.06, top: 0.2}), x.M(0, 0.15, 0));
    for(const s of [-1, 1]) b.add(bev(0.52, 0.05, 0.04, 0.015), tone(ct, -0.1), x.M(0, 0.27, s * 0.2));
    for(const s of [-1, 1]) b.add(new x.T.SphereGeometry(0.016, 5, 3), pal.nail, x.M(s * 0.2, 0.17, 0.205));
    if(x.on('fruit')){ const [col, r, sy] = F[k % 3]; for(let i = 0; i < 4; i++) b.add(new x.T.SphereGeometry(r, 8, 5), tone(col, V.tone() * 0.6), x.M(-0.15 + (i % 3) * 0.15 + (i < 3 ? 0 : 0.075), 0.31 + (i < 3 ? 0 : 0.03), i < 3 ? -0.07 : 0.08, 0, 0, 0.3, 1, sy, 1));
      const [c2, r2] = F[(k + 1) % 3]; b.add(new x.T.SphereGeometry(r2, 8, 5), c2, x.M(0.12, 0.37, 0)); } });
  P.add('mk-stall1', {name: 'market stall, clay tile roof (fruit, bananas, lantern, sign, stool, jar)', tags: 'stall market shop booth roof tile fruit lantern village dock thai island1', kind: 'building', size: [3.59, 2.32, 2.46], story: 'the Landing dock market (market boats)', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V, D} = x, PX = 1.0, PZ = 0.6, FOOT = 0.14, PLATE = 1.92, a = 26 * D, ta = Math.tan(a);
    [[-PX, -PZ], [PX, -PZ], [-PX, PZ], [PX, PZ]].forEach(([px, pz], i) => { const lx = V.lean(), lz = V.lean();
      b.paintV(bev(0.34, FOOT, 0.34, 0.05), wear(tone(pal.stone, V.tone()), {foot: 0.05, top: 0.15, story: 'moss', storyH: 0.14}), x.M(px, FOOT / 2, pz, 0, i * 0.4, 0));
      b.paintV(rod(PLATE - FOOT + 0.02, 0.085, 10, 0.88), wear(tone(pal.wood, V.tone()), {y0: FOOT, foot: 0.25, top: 0.1}), x.M(px, FOOT - 0.02, pz, lx, 0, lz));
      b.add(lash(0.08, 1, 0.026), pal.rope, x.M(px, 1.74, pz)); });
    for(const z of [-PZ, PZ]) b.paintV(bev(2.42, 0.12, 0.18, 0.045), wear(pal.woodDark, {foot: 0, top: 0.15}), x.M(0, PLATE, z, 0, 0, (z > 0 ? 0.4 : -0.3) * D));
    for(const px of [-PX, PX]) b.paintV(bev(0.17, 0.1, 1.42, 0.04), wear(pal.woodDark, {foot: 0, top: 0.15}), x.M(px, PLATE - 0.01, 0));
    const PT = PLATE + 0.06, L = 1.02 / Math.cos(a), t = 0.1;   /* roof slabs SIT on the plates (eave over-hang 0.4 m) · barrel tiles · ridge roll · king posts */
    for(const sd of [1, -1]){ const uz = 0.51, uy = PT + (PZ - uz) * ta, S = x.M(0, uy + t / 2 * Math.cos(a), sd * (uz + t / 2 * Math.sin(a)), sd * a, 0, 0), ROOF = tone(pal.tile, sd > 0 ? 0 : -0.02);
      b.paintV(bev(2.95, t, L, 0.04), wear(ROOF, {foot: 0, top: 0.18, story: 'moss', storyH: PT + 0.06, dir: [0, sd]}), S);
      for(let i = 0; i < 10; i++) b.paintV(rod(L - 0.02, 0.062, 7), wear(tone(ROOF, (i % 3 - 1) * 0.03), {foot: 0, top: 0.2, speck: 0.03, story: 'moss', storyH: PT + 0.1, dir: [0, sd]}), x.mm(S, P.M0(-1.35 + i * 0.3, t / 2 + 0.01, -sd * (L / 2 - 0.01), sd * Math.PI / 2, 0, 0, 1, 1, 0.75))); }
    b.paintV(rod(3.05, 0.08, 12), wear(tone(pal.tile, -0.07), {foot: 0, top: 0.2}), x.M(-1.525, PT + PZ * ta + t / Math.cos(a) - 0.02, 0, 0, 0, -Math.PI / 2));
    for(const px of [-PX, PX]) b.add(rod(PZ * ta + 0.04, 0.045, 8), pal.woodDark, x.M(px, PLATE + 0.04, 0));
    for(const z of [0.34, 0.68]) b.paintV(bev(2.16, 0.1, 0.12, 0.03), wear(tone(pal.wood, -0.05), {foot: 0, top: 0.1}), x.M(0, 0.78, z));   /* counter: stringers nailed to the posts, planks that vary */
    for(let i = 0; i < 4; i++) b.paintV(bev(2.22, 0.07, 0.135, 0.025), wear(tone(pal.woodDry, V.tone()), {foot: 0, top: 0.25}), x.M((V.r() - 0.5) * 0.04, 0.865, 0.31 + i * 0.13, (V.r() - 0.5) * 1.2 * D, 0, (V.r() - 0.5) * D));
    for(const px of [-0.95, 0.95]) for(const z of [0.34, 0.68]) b.add(new x.T.SphereGeometry(0.018, 6, 4), pal.nail, x.M(px, 0.8, z + 0.065 * (z > 0.5 ? 1 : -1)));
    if(x.on('cloth')) b.paintV(bev(2.06, 0.6, 0.05, 0.025), wear(pal.cloth, {foot: 0.42, top: 0, bands: [[0.3, 0.36, pal.gold]]}), x.M(0, 0.53, 0.775, 2 * D, 0, 0));
    if(x.on('crates')){ x.use('mk-crate1', x.M(-0.5, 0.9, 0.5, 0, -4 * D, 0), {fruit: 0}); x.use('mk-crate1', x.M(0.28, 0.9, 0.46, 0, 5 * D, 0), {fruit: 2}); }
    if(x.on('bananas')){ b.add(tube([[-0.62, 1.87, PZ], [-0.62, 1.72, PZ + 0.02]], 0.012, 4, 4), pal.rope); b.add(rod(0.16, 0.025, 6), '#6B5A3A', x.M(-0.62, 1.56, PZ + 0.02));
      for(let i = 0; i < 6; i++){ const an = i / 6 * Math.PI * 2, y = 1.6 + (i % 2) * 0.06, dx = Math.cos(an), dz = Math.sin(an), c = [-0.62, PZ + 0.02];
        b.paintV(tube([[c[0] + dx * 0.03, y, c[1] + dz * 0.03], [c[0] + dx * 0.11, y - 0.04, c[1] + dz * 0.11], [c[0] + dx * 0.14, y + 0.08, c[1] + dz * 0.14]], 0.026, 6, 5), wear(pal.banana, {foot: 0, top: 0.15, speck: 0.08}), x.M()); } }
    if(x.on('lantern')){ const lz = PZ + 0.02; b.add(tube([[0.62, 1.87, PZ], [0.62, 1.73, lz]], 0.006, 3, 4), '#3A2B2B');
      b.add(lathe([[0, 0], [0.06, 0], [0.07, 0.02], [0, 0.025]], 12, 1), pal.red, x.M(0.62, 1.71, lz)); b.add(lathe([[0, 0], [0.07, 0], [0.06, 0.02], [0, 0.02]], 12, 1), pal.red, x.M(0.62, 1.46, lz));
      b.add(tube([[0.62, 1.46, lz], [0.62, 1.38, lz]], 0.01, 3, 4), pal.gold); b.add(new x.T.TorusGeometry(0.122, 0.007, 4, 16), '#B9873A', x.M(0.62, 1.59, lz, Math.PI / 2, 0, 0));
      x.extra(new x.T.Mesh(lathe([[0, 0], [0.07, 0], [0.13, 0.06], [0.145, 0.12], [0.125, 0.19], [0.07, 0.24], [0, 0.24]], 16, 3), x.GLOW), x.M(0.62, 1.47, lz)); }
    if(x.on('stool')){ b.paintV(bev(0.36, 0.06, 0.32, 0.025), wear(pal.woodDry, {foot: 0, top: 0.25}), x.M(0.3, 0.47, -0.15));
      for(const [px, pz] of [[0.16, -0.27], [0.44, -0.27], [0.16, -0.03], [0.44, -0.03]]) b.paintV(rod(0.45, 0.025, 6), wear(pal.wood, {foot: 0.1, top: 0}), x.M(px, 0, pz, (pz > -0.1 ? 4 : -4) * D, 0, (px > 0.3 ? -4 : 4) * D)); }
    if(x.on('sign')){ for(const s of [1, -1]) b.paintV(bev(0.5, 0.62, 0.04, 0.02), wear(pal.woodDry, {foot: 0.1, top: 0.2}), x.M(-1.55, 0.3, 1.0 + s * 0.11, s * -10 * D, 0.3, 0));
      b.add(bev(0.42, 0.42, 0.02, 0.01), pal.cream, x.M(-1.55, 0.33, 1.135, -10 * D, 0.3, 0)); b.add(new x.T.SphereGeometry(0.09, 12, 8), pal.fruitA, x.M(-1.54, 0.37, 1.16, -10 * D, 0.3, 0, 1, 1.2, 0.25)); b.add(leaf(0.06, 0.04, 0.1), pal.leaf, x.M(-1.52, 0.46, 1.17, -1.4, 0, 0.5)); }
    if(x.on('jar')) x.use('ki-ong1', x.M(1.55, 0, 0.95, 0, 0.7, 0, 0.62, 0.62, 0.62), {parts: {dipper: false}, story: 'none'}); });
  /* 🍱 3d-il2c THE SHARE SHELF わけあい棚 (🧳 av-farm6p T7, Mame + Kuri): a roadside stand of cedar — 3 shelves, a little bark-shingle roof, a hanging name board · the Kitchens leave good leftovers, the Foragers leave wild greens ·
     {fill 0–4} = how many of the 4 share spots hold something (furoshiki bento · fern basket · pickle jar + rice balls · bamboo-leaf parcel) · front +z · info.slots[4] = spot centres (put / take points) */
  P.add('mk-shareshelf1', {solid: true, name: 'Share Shelf roadside stand {fill 0–4} (info.slots)', tags: 'share shelf stand food bento greens leftovers mottainai island2', kind: 'set', max: 6000, size: [1.64,  0.95,  1.79], story: 'leftovers in, wild greens out: no food wasted', by: '🧳 av-farm6p → 3dkit 3d-il2c'}, x => {
    const {b, pal, V} = x, T = x.T, M = P.M0, R = V.r, W = 1.3, D = 0.5, fill = Math.max(0, Math.min(4, x.o.fill == null ? 2 : +x.o.fill)), wd = tone('#8A6A4E', V.tone() * 0.4), c = new T.Color();
    const wood = wear(wd, {foot: 0.12, top: 0.15, story: x.story === undefined ? 'moss' : x.story, storyH: 0.15, speck: 0.08});
    for(const [px, pz, h] of [[-W / 2, D / 2, 1.62], [W / 2, D / 2, 1.62], [-W / 2, -D / 2, 1.72], [W / 2, -D / 2, 1.72]]) b.paintV(bev(0.065, h, 0.065, 0.012), wood, x.M(px, h / 2, pz));   /* back posts taller = the roof slopes to the front */
    const SH = [0.3, 0.72, 1.12];
    for(const y of SH){ b.paintV(bev(W + 0.04, 0.035, D + 0.06, 0.01), wear(tone(wd, 0.03), {foot: 0, top: 0.3}), x.M(0, y, 0)); b.add(P.G.box, tone(wd, -0.08), x.M(0, y + 0.03, D / 2 + 0.02, 0, 0, 0, W, 0.03, 0.015)); }   /* shelves + a lip so nothing rolls off */
    for(let k = 0; k < 5; k++) b.add(P.G.box, tone(wd, (k % 2) * 0.04 - 0.05), x.M((k - 2) * W / 5, 0.85, -D / 2 - 0.01, 0, 0, 0, W / 5 - 0.012, 1.3, 0.02));   /* back boards */
    for(const sd of [-1, 1]) b.add(P.G.box, tone(wd, -0.04), x.M(sd * (W / 2 + 0.01), 0.92, 0, 0, 0, 0, 0.02, 0.5, D));   /* side boards up top */
    const RF = 0.1 / (D + 0.36), roof = new T.BoxGeometry(W + 0.32, 0.05, D + 0.44, 8, 1, 4);
    b.paint(roof, (f, g) => { const q = g.attributes.position.array, i = f * 9, cz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3, cy = (q[i + 1] + q[i + 4] + q[i + 7]) / 3;   /* bark shingles in rows */
      return c.set(cy > 0.02 ? (Math.floor((cz + 1) * 9) % 2 ? '#6A5040' : '#5A4234') : '#4E3A2E'); }, x.M(0, 1.71, 0, Math.atan(RF), 0, 0));
    b.add(P.G.box, '#4A382C', x.M(0, 1.755, -D / 2 - 0.2, 0, 0, 0, W + 0.34, 0.06, 0.06));   /* ridge cap */
    for(const sd of [-1, 1]) b.add(tube([[sd * 0.32, 1.64, D / 2 + 0.06], [sd * 0.3, 1.52, D / 2 + 0.07]], 0.006, 3, 4), pal.rope, x.M());
    b.paintV(bev(0.72, 0.16, 0.025, 0.01), wear('#C8B08A', {foot: 0, top: 0.2}), x.M(0, 1.47, D / 2 + 0.07));   /* the name board わけあい */
    for(let k = 0; k < 4; k++) b.add(P.G.box, '#3A2E26', x.M(-0.24 + k * 0.16, 1.47, D / 2 + 0.084, 0, 0, (k % 2 ? 0.4 : -0.3), 0.07, 0.012, 0.004));   /* brush strokes (read as letters) */
    const slots = [[-0.32, SH[2], 0.04], [0.32, SH[1], 0.04], [-0.3, SH[1], 0.04], [0.3, SH[0], 0.04]], out = [];
    slots.forEach(([sx, sy, sz], i) => { const y = sy + 0.0175; out.push([sx, +y.toFixed(3), sz]); if(i >= fill) return;
      if(i === 0){ b.paintV(bev(0.26, 0.12, 0.18, 0.04), wear('#3E5A7A', {foot: 0, top: 0.25, speck: 0.04}), x.M(sx, y + 0.06, sz));   /* furoshiki-wrapped bento, knot on top */
        for(const s of [-1, 1]) b.add(P.G.ico1, '#3A5270', x.M(sx + s * 0.03, y + 0.14, sz, 0, 0, s * 0.6, 0.05, 0.035, 0.035)); b.add(P.G.ico1, '#46648A', x.M(sx, y + 0.13, sz, 0, 0, 0, 0.03)); }
      if(i === 1){ b.paintV(lathe([[0, 0], [0.1, 0], [0.12, 0.08], [0.125, 0.09], [0.11, 0.09], [0.1, 0.012], [0, 0.012]], 14, 1), wear(pal.mat, {foot: 0, top: 0.2}), x.M(sx, y, sz));   /* a basket of fiddlehead ferns */
        for(let k = 0; k < 7; k++){ const a = k * 0.9, r = 0.05; b.add(tube([[sx + Math.cos(a) * r * 0.5, y + 0.04, sz + Math.sin(a) * r * 0.5], [sx + Math.cos(a) * r, y + 0.14, sz + Math.sin(a) * r], [sx + Math.cos(a) * r * 1.3, y + 0.155, sz + Math.sin(a) * r * 1.3]], 0.008, 4, 4), '#6E9A3A', x.M());
          b.add(new T.TorusGeometry(0.014, 0.007, 4, 8, 4.5), '#5E8A34', x.M(sx + Math.cos(a) * r * 1.3, y + 0.165, sz + Math.sin(a) * r * 1.3, 0, -a, 0)); } }   /* the curl */
      if(i === 2){ b.paintV(lathe([[0, 0], [0.06, 0], [0.07, 0.06], [0.06, 0.12], [0.045, 0.13], [0.05, 0.15], [0, 0.15]], 12, 2), wear('#7A5A44', {foot: 0, top: 0.2}), x.M(sx - 0.07, y, sz));   /* pickle jar */
        b.add(P.G.cyl8, '#C8B48A', x.M(sx - 0.07, y + 0.155, sz, 0, 0, 0, 0.11, 0.015, 0.11));
        for(const k of [0, 1]){ const g = new T.SphereGeometry(0.045, 10, 6); g.scale(1, 0.85, 0.62); b.add(g, '#ECE6D8', x.M(sx + 0.07 + k * 0.05, y + 0.038, sz + k * 0.03, 0, 0.3 * k, 0));   /* onigiri + nori band */
          b.add(P.G.box, '#2E3A30', x.M(sx + 0.07 + k * 0.05, y + 0.024, sz + k * 0.03, 0, 0.3 * k, 0, 0.05, 0.034, 0.06)); } }
      if(i === 3){ for(const k of [0, 1]){ b.paintV(bev(0.16, 0.06, 0.1, 0.03), wear('#5E7E3A', {foot: 0, top: 0.3}), x.M(sx + (k - 0.5) * 0.17, y + 0.03, sz, 0, k * 0.2, 0));   /* bamboo-leaf parcels, string tied */
        b.add(new T.TorusGeometry(0.052, 0.004, 3, 10), pal.rope, x.M(sx + (k - 0.5) * 0.17, y + 0.03, sz, 0, k * 0.2, 0, 1, 1, 0.65)); } } });
    return {fill, slots: out}; });
});
// 🗂️ FAMILY mk END
