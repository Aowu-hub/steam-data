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
});
// 🗂️ FAMILY gd END
