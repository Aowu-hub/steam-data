// 🗂️ FAMILY tr START — 🍵 terraces (Island 2 Cherry Mountain, Avateer av-farm6p §3): dry-stone terrace walls · liftable wall stones · rice paddies. Front (+z) = the lower step; walls stand on y 0 at their face.
window.ThreeProps.family('tr', P => {
  const T = P.T, {wear, tone, bev, mound} = P, STONE = ['#9C968C', '#A8A196', '#8E887E'], MOSS = '#7E9150', GRASS = '#8FA65E', GRASS_D = '#71884A', MUD = '#6E5A44', MUD_D = '#5A4836', MUD_DRY = '#9C8160', RICE = '#9CC856', RICE_D = '#7CAE46', WOOD = '#6E5238';
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  let PW0 = null; const PW = () => PW0 || (PW0 = new T.MeshBasicMaterial({color: '#8DB2AE', transparent: true, opacity: 0.62, depthWrite: false}));   /* 💧 paddy water: shallow, sky-pale (the kit WATER is deep river green) */
  const hsh = (a, b2, c) => { const v = Math.sin(a * 127.1 + b2 * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  /* a lumpy stone: ico 1 with its corners pushed in / out by a seeded hash of the corner (shared corners move together = no cracks) + a flatter bottom */
  const lump = (R, amt) => { const g = new T.IcosahedronGeometry(0.5, 1), p = g.attributes.position, s0 = R() * 10; amt = amt == null ? 0.16 : amt;
    for(let i = 0; i < p.count; i++){ const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), k = 1 + (hsh(Math.round(vx * 40) + s0, Math.round(vy * 40), Math.round(vz * 40)) - 0.5) * 2 * amt; p.setXYZ(i, vx * k, vy < -0.3 ? -0.3 - (vy + 0.3) * 0.2 : vy * k, vz * k); }
    g.computeVertexNormals(); return g; };
  /* one rough field stone (lumpy ico, squashed + turned) painted with grime, moss on the top + shady side */
  const stone = (x, R, at, w, h, d, o) => { o = o || {}; const g = lump(R), c = STONE[Math.floor(R() * 3)];
    x.b.paintV(g, wear(o.moss ? tone(c, -0.02) : c, {foot: 0.06, top: 0.16, story: o.moss && x.story !== null ? 'moss' : null, storyH: 2, speck: 0.1}), x.mm(at, P.M0(0, 0, 0, R() * 0.4 - 0.2, R() * 0.8 - 0.4, R() * 0.3 - 0.15, w, h, d))); };
  /* 🪨 tr-wall1 — one dry-stone terrace wall run (Grandpa Ume's rule: big stones low, small on top) */
  P.add('tr-wall1', {name: 'terrace wall {len, h, slump, notch shut|open|none}', tags: 'wall terrace stone ishigaki paddy notch water slump mend island2', kind: 'set', size: [2.0, 1.12, 0.55], story: 'Blossom Terraces: the slumped walls you mend stone by stone', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, L = o.len || 2, H = o.h || 0.5, DP = 1.0, R = rnd(11 + (o.seed || 1) * 17), slump = !!o.slump, notch = o.notch || 'shut', nx = o.notchAt == null ? L * 0.25 : o.notchAt, sl = slump ? [-L * 0.35, L * 0.05] : null;
    /* core: earth bank behind the facing stones, grassy bund on top (the upper paddy's front edge) */
    b.paintV(new T.BoxGeometry(L, H * 0.96, DP - 0.12), wear(MUD, {foot: 0.05, top: 0, speck: 0.08}), x.M(0, H * 0.48, -DP / 2 - 0.02));
    b.paintV(bev(L, 0.08, 0.5, 0.03), wear(GRASS, {foot: 0, top: 0.15, speck: 0.12}), x.M(0, H - 0.01, -0.3));
    const courses = [[0, H * 0.56, 0.5, 0.22], [H * 0.52, H * 0.48, 0.38, 0.17]], hit = (xm, ci) => (ci === 1 && notch !== 'none' && Math.abs(xm - nx) < 0.2) || (slump && ci === 1 && xm > sl[0] && xm < sl[1]);
    courses.forEach(([y0, hh, ww, dd], ci) => { for(let px = -L / 2 + 0.02; px < L / 2 - 0.08;){ const w = Math.min(ww * (0.8 + R() * 0.45), L / 2 - px), xm = px + w / 2; px += w + 0.02; if(w < 0.12 || hit(xm, ci)) continue;
      stone(x, R, x.M(xm, y0 + hh / 2, -dd / 2 + 0.06), w * 1.06, hh * 1.12, dd * 2, {moss: ci === 0 || R() < 0.3}); } });
    if(slump){ for(let n = 0; n < 4; n++){ const xm = sl[0] + (n + 0.5) * (sl[1] - sl[0]) / 4 + (R() - 0.5) * 0.08; stone(x, R, x.M(xm, 0.1, 0.22 + R() * 0.3), 0.32, 0.2, 0.28, {moss: true}); }   /* tumbled at the foot */
      b.paintV(mound(0.35, 0.12, 8), wear(MUD, {foot: 0, top: 0.1}), x.M((sl[0] + sl[1]) / 2, H * 0.55, -0.12, 0, 0, 0, (sl[1] - sl[0]) / 0.75, 1, 0.5)); }   /* earth slid into the gap */
    let spout = null;
    if(notch === 'shut') b.add(new T.BoxGeometry(0.34, H * 0.46, 0.05), WOOD, x.M(nx, H * 0.52 + H * 0.23, 0.04));   /* 💧 the notch gate board (shut) */
    else if(notch === 'open'){ b.add(new T.BoxGeometry(0.3, 0.04, 0.5), WOOD, x.M(nx, H * 0.6, -0.05)); b.add(new T.BoxGeometry(0.03, 0.08, 0.5), WOOD, x.M(nx - 0.15, H * 0.63, -0.05)); b.add(new T.BoxGeometry(0.03, 0.08, 0.5), WOOD, x.M(nx + 0.15, H * 0.63, -0.05));
      const fall = new T.PlaneGeometry(0.22, H * 0.62, 1, 4), p = fall.attributes.position; for(let i = 0; i < p.count; i++){ const t = (H * 0.31 - p.getY(i)) / (H * 0.62); p.setZ(i, 0.2 + t * t * 0.18); }
      fall.computeVertexNormals(); spout = x.extra(new T.Mesh(fall, x.WATER), x.M(nx, H * 0.31, 0)); spout.userData.noFoot = true; spout.name = 'spout'; }   /* water steps down to the next paddy */
    const r2 = v => Math.round(v * 100) / 100;
    return {top: r2(H), face: 0, notch: [r2(nx), r2(H * 0.6), 0], slump: slump ? [r2(sl[0]), r2(sl[1])] : null, foot: [[-L / 2, -DP + 0.04, L / 2, slump ? 0.55 : 0.12].map(r2)]}; });
  /* 🪨 tr-stone1 — a liftable wall stone (s · m · l), flat bottom, two grip spots */
  P.add('tr-stone1', {name: 'wall stone to lift + fit {grade s|m|l}', tags: 'stone rock wall terrace lift carry fit mend heavy island2', kind: 'small', size: [0.38, 0.31, 0.23], story: 'stones Pudding lifts with her trunk, kids fit with two hands', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const k = {s: 0.7, m: 1, l: 1.35}[x.o.grade || 'm'] || 1, R = rnd(5 + (x.o.seed || 1) * 31), w = 0.42 * k, h = 0.25 * k, d = 0.28 * k;
    const g = lump(R, 0.12);   /* flat bottom: it sits + stacks */
    g.translate(0, 0.3, 0); x.b.paintV(g, wear(STONE[Math.floor(R() * 3)], {foot: 0.1, top: 0.2, story: x.story === undefined ? 'moss' : x.story, storyH: 0.08, speck: 0.12}), x.M(0, 0, 0, 0, R() * 0.6, 0, w, h / 0.8, d));
    const r2 = v => Math.round(v * 100) / 100; return {h: r2(h), grip: [[-r2(w / 2), r2(h * 0.5), 0], [r2(w / 2), r2(h * 0.5), 0]], trunk: [0, r2(h), 0], kg: k > 1.2 ? 'pudding' : 'kid'}; });
  /* 🌾 tr-paddy1 — one rice paddy (a flat step): mud floor, earth bunds round it, water 0–1, crop none | nursery | seedlings | half | stubble */
  P.add('tr-paddy1', {name: 'rice paddy step {w, d, water 0-1, crop none|nursery|seedlings|half|stubble}', tags: 'paddy rice field terrace water mud seedling nursery plant crop farm island2 cherry', kind: 'set', size: [4.0, 3.0, 0.46], story: 'Blossom Terraces: water steps down, rice grows', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, w = o.w || 4, d = o.d || 3, wet = o.water == null ? 1 : Math.max(0, Math.min(1, o.water)), crop = o.crop || 'seedlings', R = rnd(3 + (o.seed || 1) * 13), BH = 0.15;
    b.surf('soil').paintV(new T.BoxGeometry(w - 0.3, 0.04, d - 0.3, Math.max(1, Math.round(w)), 1, Math.max(1, Math.round(d))), wear(wet > 0 ? MUD_D : MUD_DRY, {foot: 0, top: 0.05, speck: 0.14}), x.M(0, 0.02, 0));
    for(const [bw, bd, bx, bz] of [[w, 0.3, 0, d / 2 - 0.15], [w, 0.3, 0, -d / 2 + 0.15], [0.3, d - 0.6, w / 2 - 0.15, 0], [0.3, d - 0.6, -w / 2 + 0.15, 0]])   /* bunds (aze) with a grassy top */
      b.paintV(bev(bw, BH, bd, 0.05), (vx, vy, vz, nx, ny) => new P.T.Color(ny > 0.5 ? GRASS : MUD).offsetHSL(0, 0, (Math.sin(vx * 9 + vz * 7) * 0.5) * 0.04), x.M(bx, BH / 2, bz));
    b.surf('auto'); let water = null; if(wet > 0){ const wy = 0.045 + wet * 0.07; water = x.extra(new T.Mesh(new T.BoxGeometry(w - 0.32, 0.01, d - 0.32), PW()), x.M(0, wy, 0)); water.name = 'water'; water.userData.noFoot = true; }
    const blade = new T.ConeGeometry(0.035, 0.42, 3); blade.scale(1, 1, 0.45); blade.translate(0, 0.21, 0), rb = new P.K.Bld();   /* 🌾 the rice = its own mesh with NO ink (a line round every blade turns the field dark) */
    const clump = (px, pz, s, c) => { const a0 = R() * 6; for(let k = 0; k < 4; k++){ const an = a0 + k * 1.57; rb.add(blade, k % 2 ? c : RICE_D, P.M0(px, 0.03, pz, Math.cos(an) * 0.42, an, Math.sin(an) * 0.42, s, s * (0.8 + R() * 0.3), s)); } };
    const iw = w - 0.7, id = d - 0.7, stepX = 0.32, stepZ = 0.3;
    if(crop === 'nursery'){ b.surf('soil').paintV(bev(Math.min(1.2, iw), 0.08, Math.min(0.8, id), 0.03), wear(MUD, {foot: 0, top: 0.05}), x.M(-iw / 2 + 0.6, 0.06, -id / 2 + 0.4)).surf('auto');   /* seedbed (nawashiro) thick with tiny green */
      for(let i = 0; i < 70; i++) rb.add(new T.ConeGeometry(0.018, 0.12, 3), i % 3 ? RICE : RICE_D, P.M0(-iw / 2 + 0.08 + R() * Math.min(1.04, iw), 0.16, -id / 2 + 0.08 + R() * Math.min(0.64, id))); }
    else if(crop === 'seedlings' || crop === 'half'){ for(let px = -iw / 2; px <= iw / 2 + 1e-6; px += stepX) for(let pz = -id / 2; pz <= id / 2 + 1e-6; pz += stepZ){ if(crop === 'half' && px > 0) continue; clump(px + (R() - 0.5) * 0.03, pz, 1, R() < 0.5 ? RICE : tone(RICE, -0.04)); } }
    else if(crop === 'stubble') for(let px = -iw / 2; px <= iw / 2 + 1e-6; px += stepX * 1.3) for(let pz = -id / 2; pz <= id / 2 + 1e-6; pz += stepZ * 1.3) b.add(new T.CylinderGeometry(0.03, 0.04, 0.1, 5), R() < 0.5 ? '#B79A63' : '#C4AE7A', x.M(px, 0.08, pz));
    if(rb.ops.length){ const rm = rb.mesh(); P.K.ink(rm, false); rm.userData.noFoot = true; rm.name = 'rice'; x.extra(rm, x.M()); }
    const r2 = v => Math.round(v * 100) / 100; return {floor: 0.04, water: wet > 0 ? r2(0.045 + wet * 0.07) : 0, inner: [r2(-w / 2 + 0.3), r2(-d / 2 + 0.3), r2(w / 2 - 0.3), r2(d / 2 - 0.3)], rows: crop === 'seedlings' ? [stepX, stepZ] : null, foot: []}; });
});
// 🗂️ FAMILY tr END
