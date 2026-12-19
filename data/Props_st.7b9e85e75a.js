// 🗂️ FAMILY st START — ⛩️ structures (Island 2 Cherry Mountain, Avateer av-farm6p): snow-monkey hot spring · harbour pier · Cedar Slip boat slipway. Ground / water line = y 0.
window.ThreeProps.family('st', P => {
  const T = P.T, {wear, tone, bev, lathe, mound} = P, STONE = ['#8E8880', '#9C968C', '#7E786F'], SNOW = '#DCE4E8', WOOD = '#8A6A4E', WOOD_D = '#6A4E38', WOOD_W = '#9C8A72', ROPE = '#C4AE84', BEAM = '#5A3E2C';
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const hsh = (a, b2, c) => { const v = Math.sin(a * 127.1 + b2 * 311.7 + c * 74.7) * 43758.5453; return v - Math.floor(v); };
  const lump = (s0, amt) => { const g = new T.IcosahedronGeometry(0.5, 1), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), k = 1 + (hsh(Math.round(vx * 40) + s0, Math.round(vy * 40), Math.round(vz * 40)) - 0.5) * 2 * amt; p.setXYZ(i, vx * k, vy < -0.3 ? -0.3 : vy * k, vz * k); } g.computeVertexNormals(); return g; };
  let HOT = null; const hot = () => HOT || (HOT = new T.MeshBasicMaterial({color: '#A6D6D8', transparent: true, opacity: 0.78, depthWrite: false}));   /* ♨️ milky hot-spring water */
  let SEA = null; const sea = () => SEA || (SEA = new T.MeshBasicMaterial({color: '#5E8C96', transparent: true, opacity: 0.55, depthWrite: false}));
  /* ♨️ st-onsen1 — a mountain rotenburo: a ring of snow-capped boulders round milky water · a bamboo spout (kakehi) pouring in · a wooden bucket · steam puffs (part steam, no ink) */
  P.add('st-onsen1', {name: 'snow-monkey hot spring (rotenburo) + bamboo spout, steam', tags: 'onsen hot spring rotenburo pool water snow rock monkey steam bath island2 cherry', kind: 'hero', size: [4.94, 4.89, 1.18], story: 'Snow Onsen: the snow monkeys soak + groom (look only)', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, R = rnd(3 + (x.o.seed || 1) * 19), RW = 1.45, RD = 1.25;
    b.paintV(new T.CylinderGeometry(1, 1, 0.08, 20), wear('#6E6258', {foot: 0, top: 0, speck: 0.06}), x.M(0, 0.04, 0, 0, 0, 0, RW, 1, RD));   /* pool floor */
    const w = x.extra(new T.Mesh(new T.CylinderGeometry(1, 1, 0.02, 24), hot()), x.M(0, 0.2, 0, 0, 0, 0, RW * 0.98, 1, RD * 0.98)); w.name = 'water'; w.userData.noFoot = true;
    const n = 13; for(let k = 0; k < n; k++){ const a = k / n * Math.PI * 2 + (R() - 0.5) * 0.2, s = 0.5 + R() * 0.3 + (k % 4 === 0 ? 0.25 : 0), px = Math.cos(a) * (RW + 0.12), pz = Math.sin(a) * (RD + 0.12), h = s * (0.75 + R() * 0.35);
      const c = STONE[Math.floor(R() * 3)]; b.paintV(lump(k * 5 + 1, 0.18), (vx, vy, vz, nx, ny) => { const cc = new T.Color(c); if(ny > 0.55 && vy > h * 0.55) cc.set(SNOW); else if(vy < 0.22) cc.lerp(new T.Color('#4E5A52'), 0.35); cc.offsetHSL(0, 0, (hsh(Math.round(vx * 9), Math.round(vy * 9), Math.round(vz * 9)) - 0.5) * 0.06); return cc; },
        x.M(px, h * 0.32, pz, 0, -a, 0, s * 1.15, h, s * 0.9)); }
    /* snow patches round the outside */
    for(let k = 0; k < 6; k++){ const a = k * 1.05 + 0.5, r = RW + 0.75 + R() * 0.2; b.paintV(mound(0.35 + R() * 0.15, 0.025, 8), wear(SNOW, {foot: 0, top: 0, speck: 0.03}), x.M(Math.cos(a) * r, 0, Math.sin(a) * r * RD / RW)); }
    /* 🎋 kakehi: a bamboo pipe on two X-legs pouring into the pool from the back-left */
    const bx = -0.5, bz = -RD - 0.9, ex = -0.35, ez = -RD + 0.35, ang = Math.atan2(ex - bx, ez - bz), L = Math.hypot(ex - bx, ez - bz) + 0.2;
    b.add(P.bamboo(L, 0.05, {gap: 0.4}), '#9AA060', x.M(bx, 0.95, bz, Math.PI / 2 - 0.12, ang, 0));
    for(const u of [0.15, 0.7]){ const px = bx + (ex - bx) * u, pz = bz + (ez - bz) * u, py = 0.95 - 0.12 * u * L; for(const sd of [-1, 1]) b.add(P.rod(py + 0.05, 0.028, 5), '#8A9050', x.M(px, 0, pz, 0, ang, sd * 0.25)); }
    const sp = x.extra(new T.Mesh(new T.CylinderGeometry(0.03, 0.05, 0.62, 6, 1, true), hot()), x.M(ex + Math.sin(ang) * 0.18, 0.5, ez + Math.cos(ang) * 0.18)); sp.name = 'pour'; sp.userData.noFoot = true;
    /* 🪣 wooden bucket on a rock */
    b.paintV(lathe([[0, 0], [0.13, 0], [0.15, 0.22], [0.14, 0.22], [0.12, 0.03], [0, 0.03]], 12), wear('#A88A62', {foot: 0.05, top: 0.1, bands: [[0.04, 0.06, '#6A5A48'], [0.16, 0.18, '#6A5A48']]}), x.M(RW + 0.75, 0, 0.55));
    let st = null; if(x.on('steam')){ const sb = new P.K.Bld(); for(let k = 0; k < 7; k++){ const a = R() * 6.28, r = R() * 0.9; sb.add(new T.IcosahedronGeometry(0.22 + R() * 0.12, 1), '#F0F2F2', P.M0(Math.cos(a) * r, 0.45 + R() * 0.5, Math.sin(a) * r * 0.8, 0, 0, 0, 1, 0.7, 1)); }
      st = sb.mesh(); st.material = new T.MeshBasicMaterial({color: '#F4F6F6', transparent: true, opacity: 0.32, depthWrite: false}); P.K.ink(st, false); st.name = 'steam'; st.userData.noFoot = true; st.userData.drift = true; x.extra(st, x.M()); }
    return {water: 0.2, centre: [0, 0.2, 0], r: [RW, RD], seats: [[-0.9, 0.2, 0.5], [0.8, 0.2, 0.6], [0.2, 0.2, -0.8]], foot: [[-RW - 0.45, -RD - 0.45, RW + 0.45, RD + 0.45]], under: 'closed'}; });
  /* 🛶 st-pier1 — Petal Harbor pier: plank deck on posts going down into the water, from the shore (origin, y 0) out along +z · {len} · bollards, a rope coil, a lamp post at the far end, a ladder down */
  P.add('st-pier1', {name: 'harbour pier on posts {len} + bollards, lamp, ladder', tags: 'pier jetty dock harbour harbor boat raft moor wood island2 cherry arrive', kind: 'set', size: [1.76, 6.47, 3.51], story: 'Petal Harbor: you land here on Grandma Noi\'s raft', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, L = o.len || 6.4, W = 1.7, DY = 0.06, R = rnd(5 + (o.seed || 1) * 7), n = Math.round(L / 0.36);
    for(let k = 0; k < n; k++) b.paintV(new T.BoxGeometry(W, 0.08, 0.33), wear(tone(k % 3 ? WOOD : WOOD_W, (R() - 0.5) * 0.06), {foot: 0, top: 0.15, speck: 0.1}), x.M((R() - 0.5) * 0.03, DY, 0.18 + k * 0.36, 0, (R() - 0.5) * 0.02, 0));
    for(const sd of [-1, 1]) b.add(new T.BoxGeometry(0.1, 0.12, L), WOOD_D, x.M(sd * (W / 2 - 0.1), DY - 0.1, L / 2));   /* stringers */
    for(let k = 0; k <= 4; k++) for(const sd of [-1, 1]){ const pz = 0.15 + k * (L - 0.3) / 4, hh = 1.4 + (k > 0 ? 0.3 : 0); b.paintV(P.rod(hh, 0.09, 7), wear(WOOD_D, {foot: 0, top: 0.1, story: 'tide', storyH: 1.2, y0: -1.2}), x.M(sd * (W / 2 - 0.06), DY + 0.2 - hh, pz)); }
    for(const sd of [-1, 1]) b.paintV(lathe([[0, 0], [0.1, 0], [0.1, 0.2], [0.13, 0.24], [0.12, 0.3], [0, 0.31]], 10), wear('#5A5048', {foot: 0, top: 0.2}), x.M(sd * (W / 2 - 0.2), DY + 0.04, L - 0.5));   /* bollards */
    b.add(new T.TorusGeometry(0.16, 0.035, 5, 14), ROPE, x.M(W / 2 - 0.35, DY + 0.08, L * 0.55, Math.PI / 2, 0, 0)); b.add(new T.TorusGeometry(0.1, 0.035, 5, 12), ROPE, x.M(W / 2 - 0.35, DY + 0.13, L * 0.55, Math.PI / 2, 0, 0));
    if(x.on('lamp')){ const lx = -W / 2 + 0.2, lz = L - 0.25; b.add(new T.BoxGeometry(0.1, 1.5, 0.1), BEAM, x.M(lx, DY + 0.79, lz)); b.add(new T.BoxGeometry(0.3, 0.05, 0.3), BEAM, x.M(lx, DY + 1.56, lz));
      b.add(new T.BoxGeometry(0.22, 0.26, 0.22), '#F0E4CA', x.M(lx, DY + 1.72, lz)); for(const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(new T.BoxGeometry(0.03, 0.28, 0.03), BEAM, x.M(lx + dx * 0.11, DY + 1.72, lz + dz * 0.11));
      b.add(new T.ConeGeometry(0.24, 0.16, 4), '#4A546B', x.M(lx, DY + 1.93, lz, 0, Math.PI / 4, 0)); }
    if(x.on('ladder')){ const lz = L - 0.02; for(const sd of [-1, 1]) b.add(new T.BoxGeometry(0.06, 1.3, 0.06), WOOD_D, x.M(0.35 + sd * 0.2, DY - 0.55, lz)); for(let k = 0; k < 4; k++) b.add(new T.BoxGeometry(0.4, 0.04, 0.05), WOOD, x.M(0.35, DY - 0.15 - k * 0.28, lz)); }
    const r2 = v => Math.round(v * 100) / 100;
    return {deck: r2(DY + 0.04), len: L, moor: [[r2(-W / 2 - 0.5), 0, r2(L - 1)], [r2(W / 2 + 0.5), 0, r2(L - 1)]], end: [0, r2(DY + 0.04), r2(L - 0.4)], foot: []}; });
  /* 🌲 st-slip1 — Cedar Slip: Old Kanna's slipway. Two greased log rails on sleepers run on posts from the yard end (origin, rails 0.75 m up) down +z to the water line (y 0 at z = len) · a boat cradle on the rails · a trestle with a cedar plank · a stack of cedar boards · mallet */
  P.add('st-slip1', {name: 'Cedar Slip slipway: rails, cradle, half-built hull', tags: 'slipway slip boat build launch cedar rails cradle wood shipwright kanna island2 cherry', kind: 'set', size: [3.33, 5.41, 1.65], story: 'Cedar Slip: build the cedar sail boat, launch at dawn', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, L = o.len || 5.2, TOP = 0.65, R = rnd(11 + (o.seed || 1) * 13), a = Math.atan2(TOP, L), Y = z => TOP * (1 - z / L);   /* rails run from TOP (yard end, z 0) down to the water line (y 0) at z = L */
    for(const sd of [-1, 1]) b.paintV(P.rod(L / Math.cos(a) + 0.1, 0.09, 8), wear('#7A5A3E', {foot: 0, top: 0.2, story: 'tide', storyH: 0.25, y0: 0}), x.M(sd * 0.55, TOP + 0.1, -0.05, Math.PI / 2 + a, 0, 0));   /* greased log rails */
    for(let k = 0; k < 9; k++){ const z = 0.2 + k * (L - 0.3) / 8, y = Y(z); b.paintV(new T.BoxGeometry(1.6, 0.1, 0.18), wear(tone(WOOD_D, (R() - 0.5) * 0.06), {foot: 0, top: 0.1, speck: 0.08}), x.M(0, y, z, a, (R() - 0.5) * 0.05, 0));   /* sleepers on posts */
      if(y > 0.1) for(const sd of [-1, 1]) b.add(new T.BoxGeometry(0.1, y, 0.1), BEAM, x.M(sd * 0.72, y / 2 - 0.04, z)); }
    /* cradle: two V-blocks riding the rails, waiting for the hull */
    for(const z of [1.3, 2.6]){ const y = Y(z) + 0.2; b.add(new T.BoxGeometry(1.3, 0.12, 0.16), WOOD, x.M(0, y, z, a, 0, 0)); for(const sd of [-1, 1]) b.add(new T.BoxGeometry(0.14, 0.36, 0.16), WOOD, x.M(sd * 0.56, y + 0.2, z, a, 0, -sd * 0.4)); }
    /* ⛵ the cedar boat, half built on the cradle: keel, stem post, 5 ribs (it reads as a boatyard, not a track — mc-11) */
    if(x.on('hull')){ const kz0 = 0.9, kz1 = 3.1, ky = z => Y(z) + 0.44; b.add(new T.BoxGeometry(0.12, 0.12, kz1 - kz0), '#B88E62', x.M(0, (ky(kz0) + ky(kz1)) / 2, (kz0 + kz1) / 2, a, 0, 0));
      b.add(P.tube([[0, ky(kz1), kz1], [0, ky(kz1) + 0.35, kz1 + 0.2], [0, ky(kz1) + 0.75, kz1 + 0.28]], 0.05, 8), '#B88E62');
      for(let k = 0; k < 5; k++){ const z = kz0 + 0.2 + k * (kz1 - kz0 - 0.4) / 4, w = 0.5 + Math.sin((k + 0.5) / 5 * Math.PI) * 0.25; b.add(new T.TorusGeometry(w, 0.03, 4, 14, Math.PI), '#C49A6A', x.M(0, ky(z) + w, z, a, 0, Math.PI)); } }
    /* trestle (sawhorse) with a long cedar plank, beside the slip */
    const tx = -1.35, tz = 0.9; for(const dz of [-0.7, 0.7]){ for(const sd of [-1, 1]) b.add(new T.BoxGeometry(0.06, 0.78, 0.06), WOOD_D, x.M(tx + sd * 0.14, 0.37, tz + dz, 0, 0, sd * 0.3)); b.add(new T.BoxGeometry(0.42, 0.08, 0.1), WOOD_D, x.M(tx, 0.74, tz + dz)); }
    b.paintV(new T.BoxGeometry(0.3, 0.06, 2.1), wear('#C49A6A', {foot: 0, top: 0.1, speck: 0.05}), x.M(tx, 0.81, tz));
    b.add(P.rod(0.32, 0.02, 6), WOOD_D, x.M(tx + 0.05, 0.84, tz + 0.5, 0, 0, -Math.PI / 2)); b.add(new T.CylinderGeometry(0.06, 0.06, 0.16, 8), WOOD, x.M(tx - 0.12, 0.84, tz + 0.5, Math.PI / 2, 0, 0));   /* wooden mallet (kizuchi) */
    /* stack of cedar boards on bearers */
    const sx = 1.45, sz = 1.2; for(const dz of [-0.6, 0.6]) b.add(new T.BoxGeometry(0.5, 0.1, 0.1), WOOD_D, x.M(sx, 0.05, sz + dz));
    for(let k = 0; k < 5; k++) b.paintV(new T.BoxGeometry(0.42, 0.06, 1.7), wear(tone('#B88E62', (R() - 0.5) * 0.08), {foot: 0, top: 0.1, speck: 0.05}), x.M(sx + (R() - 0.5) * 0.04, 0.13 + k * 0.065, sz + (R() - 0.5) * 0.06));
    const r2 = v => Math.round(v * 100) / 100;
    return {rails: [[-0.55, r2(TOP + 0.1), 0], [0.55, r2(TOP + 0.1), 0]], end: [0, 0, r2(L)], cradle: [0, r2(Y(1.95) + 0.3), 1.95], slope: r2(a), foot: [[-1.6, 0.1, -1.1, 1.7], [1.2, 0.55, 1.7, 1.85]]}; });
});
// 🗂️ FAMILY st END
