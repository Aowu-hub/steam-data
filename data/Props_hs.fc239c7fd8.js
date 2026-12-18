// 🗂️ FAMILY hs START — 🏠 houses: chibi ruean thai on stilts (Avateer farm journey, Island 1 camps + Grandma's home · from 🧳 av-farm1c ruean.js, Aowu OK 2026-12-11)
window.ThreeProps.family('hs', P => {
  const T = P.T, M = (...a) => P.M0(...a);
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* one builder: local floor centre on y 0 … the stone feet sit on the ground · front (steps) = +z · o = {s, roof, wall, home, R} · returns {W, D, F, top, ridge, porchZ, stepsAt} */
  function ruean(x, o){ const base = x.M(), b = {add: (g, c, m, j) => x.b.add(g, c, m ? x.mm(base, m) : base, j)}, s = o.s || 1, R = o.R, home = !!o.home;
  const ROOF = o.roof || '#C8643A', ROOF_DK = shade(ROOF, 0.78), WALL = o.wall || '#C99260', WALL_DK = shade(WALL, 0.72), POST = '#6B4528', DECK = '#9A6A3E', DECK_DK = '#7E5430', GOLD = '#D9AE3A', TRIM = '#5A3820';
  function shade(h, k){ const c = new T.Color(h); c.multiplyScalar(k); return '#' + c.getHexString(); }
  const cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 10), box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const lathe = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 18);
  const tube = (pts, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), Math.max(6, pts.length * 4), r, n || 6, false);
  const W = (home ? 3.0 : 2.3) * s, D = (home ? 2.1 : 1.8) * s, F = (home ? 1.05 : 0.95) * s, WH = 1.15 * s, PORCH = (home ? 1.15 : 0.6) * s;
  /* 🪵 stilts on stone feet (nothing floats: posts go from the stone into the deck) */
  const px = home ? [-W / 2 + 0.12, -W / 6, W / 6, W / 2 - 0.12] : [-W / 2 + 0.12, 0, W / 2 - 0.12], pz = [-D / 2 + 0.12, D / 2 - 0.12, D / 2 + PORCH - 0.1];
  for(const x of px) for(const z of pz){ const jx = (R() - 0.5) * 0.03; b.add(cyl(0.075 * s, 0.09 * s, F + 0.05, 10), shade(POST, 0.92 + R() * 0.14), M(x + jx, F / 2 - 0.02, z));
    b.add(new T.IcosahedronGeometry(1, 1), '#A9A296', M(x + jx, 0.0, z, R(), R(), 0, 0.16 * s, 0.07, 0.16 * s)); }
  /* deck: room floor + porch (chan), plank lines on the porch */
  b.add(box(W + 0.16, 0.1, D + PORCH + 0.1), DECK, M(0, F, PORCH / 2), 0.02);
  for(let k = 1; k < 7; k++) b.add(box(W + 0.17, 0.006, 0.014), DECK_DK, M(0, F + 0.051, D / 2 + (k / 7) * PORCH));
  b.add(box(W + 0.22, 0.05, 0.06), TRIM, M(0, F - 0.06, D / 2 + PORCH + 0.03));   /* fascia */
  /* walls: lean in a little like a real ruean thai (frustum) + panel frames (fa pakon) */
  const lean = 0.94;
  const wall = new T.CylinderGeometry(Math.SQRT1_2 * lean, Math.SQRT1_2, 1, 4, 1); wall.rotateY(Math.PI / 4);
  b.add(wall, WALL, M(0, F + 0.05 + WH / 2, 0, 0, 0, 0, W, WH, D), 0.02);
  const nP = home ? 6 : 4; for(let k = 0; k <= nP; k++){ const x = -W / 2 + 0.06 + k * (W - 0.12) / nP, t = 1 - 0.5 * (1 - lean);
    b.add(box(0.05, WH, 0.03), WALL_DK, M(x * (0.5 + 0.5 * t), F + 0.05 + WH / 2, D / 2 * (0.5 + 0.5 * t) + 0.012, -(1 - lean) * 0.5 * D / WH, 0, 0)); }
  b.add(box(W + 0.02, 0.06, D + 0.02), WALL_DK, M(0, F + 0.09, 0));   /* sill band */
  /* front: door + windows with open shutters (dark inside, so they read at a glance) */
  const fz = D / 2 - 0.01;
  b.add(box(0.5 * s, 0.86 * s, 0.04), '#3A2418', M(home ? -W * 0.12 : 0, F + 0.05 + 0.43 * s, fz + 0.01)); b.add(box(0.6 * s, 0.07, 0.06), TRIM, M(home ? -W * 0.12 : 0, F + 0.05 + 0.9 * s, fz + 0.02));
  const wins = home ? [W * 0.26] : [-W * 0.3, W * 0.3];
  for(const x of wins){ const y = F + 0.05 + 0.62 * s; b.add(box(0.42 * s, 0.4 * s, 0.04), '#3A2418', M(x, y, fz + 0.01)); b.add(box(0.5 * s, 0.05, 0.08), TRIM, M(x, y - 0.23 * s, fz + 0.04));
    for(const sd of [-1, 1]) b.add(box(0.2 * s, 0.4 * s, 0.025), shade(WALL, 0.9), M(x + sd * 0.3 * s, y, fz + 0.1, 0, sd * 0.9, 0)); }
  if(home) b.add(box(0.42 * s, 0.4 * s, 0.04), '#3A2418', M(-W / 2 + 0.01, F + 0.05 + 0.62 * s, 0, 0, Math.PI / 2, 0));
  /* 🏯 steep gable roof, ridge along x, deep eaves · gable triangles · bargeboards curling up into ngao horns */
  const top = F + 0.05 + WH, hR = (home ? 1.25 : 1.1) * s, ez = D / 2 + 0.42 * s, ey = top - 0.22 * s, ov = 0.38 * s;
  const L = Math.hypot(ez, hR + 0.22 * s), a = Math.atan2(hR + 0.22 * s, ez);
  for(const sd of [-1, 1]){ const cz = sd * ez / 2, cy = (ey + top + hR) / 2;
    b.add(box(W + ov * 2, 0.09, L), ROOF, M(0, cy, cz, sd * a, 0, 0), 0.02);
    for(let r = 1; r < 5; r++){ const u = r / 5; b.add(box(W + ov * 2 + 0.01, 0.02, 0.03), ROOF_DK, M(0, ey + (top + hR - ey) * u + 0.055, sd * ez * (1 - u), sd * a, 0, 0)); }   /* tile rows */
    b.add(box(W + ov * 2 + 0.02, 0.06, 0.06), ROOF_DK, M(0, ey - 0.02, sd * (ez + 0.02))); }   /* eave edge */
  b.add(cyl(0.05, 0.05, W + ov * 2 + 0.04, 8), ROOF_DK, M(0, top + hR + 0.06, 0, 0, 0, Math.PI / 2));   /* ridge */
  const tri = new T.Shape(); tri.moveTo(-D / 2 - 0.05, 0); tri.lineTo(D / 2 + 0.05, 0); tri.lineTo(0, hR); tri.lineTo(-D / 2 - 0.05, 0);
  for(const sx of [-1, 1]){ const tg = new T.ExtrudeGeometry(tri, {depth: 0.05, bevelEnabled: false}); tg.rotateY(Math.PI / 2); b.add(tg, shade(WALL, 1.06), M(sx * (W / 2 - 0.03) - 0.025, top, 0));
    b.add(new T.CircleGeometry(0.11 * s, 16), '#3A2418', M(sx * (W / 2 + 0.002), top + hR * 0.38, 0, 0, sx * Math.PI / 2, 0));   /* vent */
    for(const sd of [-1, 1]) b.add(box(0.06, 0.07, L + 0.1), GOLD, M(sx * (W / 2 + ov + 0.02), (ey + top + hR) / 2 + 0.06, sd * ez / 2, sd * a, 0, 0));   /* bargeboard */
    b.add(tube([[sx * (W / 2 + ov + 0.02), top + hR + 0.06, 0], [sx * (W / 2 + ov + 0.06), top + hR + 0.32 * s, 0], [sx * (W / 2 + ov - 0.04), top + hR + 0.5 * s, 0], [sx * (W / 2 + ov - 0.12), top + hR + 0.44 * s, 0]], 0.035 * s, 6), GOLD);   /* ngao horn */
    for(const sd of [-1, 1]) b.add(tube([[sx * (W / 2 + ov + 0.02), ey - 0.02, sd * (ez + 0.02)], [sx * (W / 2 + ov + 0.04), ey + 0.1, sd * (ez + 0.12)], [sx * (W / 2 + ov), ey + 0.18, sd * (ez + 0.08)]], 0.025 * s, 6), GOLD); }   /* hang hong tails */
  /* porch rail (open where the steps come up) */
  const ry = F + 0.05, rz = D / 2 + PORCH - 0.04, gap = 0.36 * s, sx0 = home ? W * 0.22 : 0;
  const railRun = (x0, x1, z0, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.22)); for(let k = 0; k <= n; k++){ const u = k / n; b.add(cyl(0.022, 0.022, 0.34, 6), DECK_DK, M(x0 + (x1 - x0) * u, ry + 0.17, z0 + (z1 - z0) * u)); }
    b.add(box(Math.abs(x1 - x0) + 0.05, 0.05, Math.abs(z1 - z0) + 0.05), DECK, M((x0 + x1) / 2, ry + 0.36, (z0 + z1) / 2)); };
  railRun(-W / 2 - 0.04, sx0 - gap, rz, rz); railRun(sx0 + gap, W / 2 + 0.04, rz, rz);
  for(const sd of [-1, 1]) railRun(sd * (W / 2 + 0.04), sd * (W / 2 + 0.04), D / 2 + 0.05, rz);
  /* steps: stringers + treads down to the yard */
  const nS = 4, run = 0.26 * s; for(let k = 0; k < nS; k++){ const y = F - (k + 1) * F / (nS + 0.6); b.add(box(gap * 2 - 0.08, 0.06, 0.22 * s), shade(DECK, 0.95 + R() * 0.1), M(sx0, y, rz + 0.18 + k * run)); }
  for(const sd of [-1, 1]){ const x = sx0 + sd * (gap - 0.02), z0 = rz + 0.04, z1 = rz + 0.18 + nS * run, len = Math.hypot(z1 - z0, F), an = Math.atan2(F, z1 - z0);
    b.add(box(0.05, 0.12, len), DECK_DK, M(x, F / 2 - 0.02, (z0 + z1) / 2, an, 0, 0)); }
  /* 🏺 life props: rain jar by the steps (every house) */
  const jar = lathe([[0, 0], [0.15, 0.01], [0.21, 0.12], [0.22, 0.24], [0.17, 0.4], [0.12, 0.45], [0.13, 0.48], [0, 0.48]], 20);
  b.add(jar, '#7A4A2A', M(sx0 + gap + 0.35, 0, rz + 0.55, 0, R(), 0, s, s, s)); b.add(cyl(0.135 * s, 0.135 * s, 0.025, 16), '#5A3A22', M(sx0 + gap + 0.35, 0.49 * s, rz + 0.55));
  if(home){   /* 🧺 Grandma's home: hammock under the floor · pots of herbs on the porch · laundry pole · shoes at the steps · lantern · a stool */
    const hx0 = -W / 2 + 0.12, hx1 = -W / 6, hz = D / 2 - 0.12, pts = []; for(let k = 0; k <= 10; k++){ const u = k / 10; pts.push([hx0 + (hx1 - hx0) * u, F - 0.25 - Math.sin(u * Math.PI) * 0.42, hz]); }
    b.add(tube(pts, 0.07, 8), '#3F8FB0'); for(let k = 0; k <= 10; k += 2) b.add(tube([pts[k], [pts[k][0], pts[k][1] - 0.03, pts[k][2] + 0.05]], 0.012, 5), '#D9C24E');
    for(let k = 0; k < 3; k++){ const x = W / 2 - 0.25 - k * 0.32, pz2 = D / 2 + PORCH - 0.2; b.add(lathe([[0, 0], [0.08, 0], [0.1, 0.12], [0.11, 0.14], [0, 0.14]], 14), ['#B5603A', '#A8543A', '#C06A40'][k], M(x, F + 0.05, pz2));
      for(let n = 0; n < 5; n++){ const an = n * 1.26 + k; b.add(new T.IcosahedronGeometry(1, 1), ['#4FAF5A', '#3E9A4C', '#6CC04A'][(n + k) % 3], M(x + Math.cos(an) * 0.05, F + 0.25 + (n % 2) * 0.05, pz2 + Math.sin(an) * 0.05, 0, an, 0, 0.07, 0.09, 0.05)); } }
    const lx = W / 2 + 0.9, lz = D / 2 + 0.4; for(const dz of [-0.7, 0.7]) b.add(cyl(0.035, 0.04, 1.5, 8), POST, M(lx, 0.75, lz + dz));
    b.add(cyl(0.02, 0.02, 1.5, 6), '#B89A62', M(lx, 1.46, lz, Math.PI / 2, 0, 0));
    [['#E2533C', 0.32, 0.3], ['#F7F1E0', 0.28, 0.34], ['#3A8FB7', 0.3, 0.26]].forEach(([c, w, h], k) => b.add(box(0.025, h, w), c, M(lx, 1.44 - h / 2, lz - 0.45 + k * 0.42, 0, 0, (k - 1) * 0.06)));
    for(const sd of [-1, 1]) b.add(lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0, 0.03]], 10), sd > 0 ? '#E2533C' : '#3A8FB7', M(sx0 + sd * 0.12 - 0.5, 0.0, rz + 0.25 + nS * run, 0, 0.4 * sd, 0, 1, 1, 2));
    b.add(tube([[W / 2 - 0.05, F + 0.05 + WH - 0.05, D / 2 + 0.3], [W / 2 - 0.05, F + 0.05 + WH - 0.25, D / 2 + 0.3]], 0.008, 4), '#3A2418');
    b.add(lathe([[0, 0], [0.07, 0.02], [0.09, 0.1], [0.07, 0.2], [0, 0.22]], 14), '#E8553E', M(W / 2 - 0.05, F + 0.05 + WH - 0.48, D / 2 + 0.3)); b.add(cyl(0.035, 0.035, 0.03, 10), GOLD, M(W / 2 - 0.05, F + 0.05 + WH - 0.25, D / 2 + 0.3));
    b.add(cyl(0.16, 0.14, 0.32, 12), '#8A5A36', M(-W / 2 - 0.45, 0.16, D / 2 + 0.6)); b.add(cyl(0.17, 0.17, 0.04, 12), DECK, M(-W / 2 - 0.45, 0.33, D / 2 + 0.6)); }
  /* 📐 3d-ft1 own foot (the deck is ~1 m up, so the generic band would see one slab): under 'closed' (default: a chibi kid can't stand under a 1 m deck) = the deck · 'open' = the stilts
     + the steps + the rain jar either way · hammock, laundry pole, shoes, stool = no foot (Avateer av-farm4p §2b) */
  const under = x.o.under === 'open' ? 'open' : 'closed', r2 = v => Math.round(v * 100) / 100, Rc = (x0, z0, x1, z1) => [r2(x0), r2(z0), r2(x1), r2(z1)], foot = [];
  if(under === 'closed') foot.push(Rc(-(W + 0.16) / 2, -D / 2 - 0.05, (W + 0.16) / 2, D / 2 + PORCH + 0.05)); else for(const px1 of px) for(const pz1 of pz) foot.push(Rc(px1 - 0.16 * s, pz1 - 0.16 * s, px1 + 0.16 * s, pz1 + 0.16 * s));
  foot.push(Rc(sx0 - gap, rz + 0.05, sx0 + gap, rz + 0.3 + (nS - 1) * run), Rc(sx0 + gap + 0.35 - 0.22 * s, rz + 0.55 - 0.22 * s, sx0 + gap + 0.35 + 0.22 * s, rz + 0.55 + 0.22 * s));
  return {W, D, F, top, ridge: top + hR, porchZ: D / 2 + PORCH, stepsAt: [sx0, rz + 0.18 + nS * run + 0.3], foot, under};
}
  P.add('hs-ruean1', {name: 'Thai stilt house เรือนไทย, gold horns, porch, steps, jar', tags: 'house ruean thai stilt roof porch village camp island1', kind: 'building', size: [3.25, 4.18, 3.91], story: 'the camp houses by the river', by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => ruean(x, {s: x.o.s || 1, roof: x.o.roof, wall: x.o.wall, R: rnd(77 + (x.o.seed || 1) * 13)}));
  P.add('hs-home1', {name: "Grandma's home: stilt house + hammock, herbs, laundry", tags: 'house home grandma ruean thai stilt hammock laundry island1', kind: 'building', size: [4.41, 4.92, 3.96], story: "the hero's home by Grandma's garden", by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => ruean(x, {s: x.o.s || 0.95, home: true, roof: x.o.roof || '#B5452E', wall: x.o.wall || '#BF8A57', R: rnd(77 + (x.o.seed || 1) * 13)}));
});
// 🗂️ FAMILY hs END
