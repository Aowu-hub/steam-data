
window.Maze3DThings = {version: 'c3-mz6', TOP: {roof: 1.98, lamp: 3.1, tip: 4.2, lid: 3.5}, make({K, T, E, CS, WT, WH, UP, cam}){
  const {Bld, G, M} = K, V3 = (x, y, z) => new T.Vector3(x, y, z), TOP = Maze3DThings.TOP;
  /* 🪵 what things are made of, by map ink */
  const SURF = {jungle: {wood: 'teak', roof: 'rooftile', iron: 'rust', rope: 'rope', stone: 'stone'}, ocean: {wood: 'greywood', roof: 'rooftile', iron: 'bronze', rope: 'rope', stone: 'stone'}, space: {wood: 'enamel', roof: 'enamel', iron: 'enamel', rope: 'none', stone: 'stone'}};
  let L = null, TH = 'jungle', S = SURF.jungle, r = null, MK = null, FX = null, MF = null, mfTry = 0, rings = [], glowT = null, now = 0;   /* now = the walk's own clock: a paused walk pauses its effects */
  const pk = a => a[Math.floor(r(0, 1) * a.length)], tint = (c, k) => new T.Color(c).multiplyScalar(k), POOL = () => K.mzPool || (K.mzPool = ThreeProps.make(K)), prop = (code, o) => POOL().make(code, o);   /* 🐞 c3-lag1: one pool for the page, the same as Maze3DLand's */
  /* a round pole from a to b */
  const _q = new T.Quaternion(), _u = V3(0, 1, 0), pole = (b, a, c, d, col, g) => { const v = V3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), len = v.length(); _q.setFromUnitVectors(_u, v.normalize());
    b.add(g || G.cyl8, col, new T.Matrix4().compose(V3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), _q, V3(d, len, d))); };
  function begin(theme, look, rr){ end(); TH = theme; L = look; S = SURF[theme] || SURF.jungle; r = rr;
    if(window.MarkKit && !MK) MK = MarkKit.three(T, K.scene); if(window.VfxKit && !FX){ try { FX = VfxKit.three(K, {clock: () => now}); } catch(e){ FX = null; } }
    if(!mfTry && window.Maze3DFX && FX){ mfTry = 1; try { MF = Maze3DFX.make(K, {V: FX, clock: () => now, cam: cam && cam()}); } catch(e){ MF = null; console.warn('[maze3d] effects', e); } } }   /* 🎇 vfx-11 */
  function end(){ if(MK) MK.clear(); if(FX && FX.clear) FX.clear(); if(MF) MF.clear(); rings = []; }
  function frame(dt){ now += dt; if(MK) MK.step(dt); if(FX) FX.frame(); if(MF) MF.frame(); }
  const NONE = {at(){ return NONE; }, show(){ return NONE; }};
  function ring(design, x, z, o){ if(!MK) return NONE; const m = MK.ring(design, Object.assign({r: 0.9}, o)); m.at(x, (o && o.y) || 0.05, z); rings.push(m); return m; }
  function loop(r, col){ if(!MK) return NONE; const m = MK.loop('dash', r, {col, w: 0.13}); m.show(false); return m; }   /* a danger area on the ground */
  const fx = (name, at, o) => { if(o && o.id && MF) try { if(MF.fx(name, at, o)) return; } catch(e){} if(!name) return; if(FX && FX.ok !== false) try { FX.play(name, at, o || {}); } catch(e){} };

  /* 💡 a soft round glow that always faces you (no hard ball round the thing) */
  function glow(col, size, a){ if(!glowT){ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.35, 'rgba(255,255,255,.5)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); glowT = new T.CanvasTexture(c); }
    const m = new T.Sprite(new T.SpriteMaterial({map: glowT, color: new T.Color(col).lerp(new T.Color('#FFFFFF'), 0.35), transparent: true, opacity: a || 0.5, depthWrite: false})); m.scale.setScalar(size); m.renderOrder = 3; m.userData.keepGeo = 1; if(K.LK && K.LK.noLine) try { K.LK.noLine(m); } catch(e){} return m; }
  /* 🔑 ⭐ pool models, hung on their middle so they turn on the spot */
  function float(code, o, mid, s){ const g = new T.Group(), m = prop(code, o); m.scale.setScalar(s); m.position.y = -mid * s; g.add(m); return g; }
  const key = c => ({mesh: float('mz-key1', {col: c.fill}, 0.46, 1), glow: glow(c.fill, 1.9, 0.5)}), star = () => ({mesh: float('mz-star1', {}, 0.42, 1.05), glow: glow('#FFD84A', 1.9, 0.5)});

  /* 🗼 Keeper Tam's survey tower: 4 poles on stone feet in the corners of the cell, a ladder on a hedge side (the path stays free), planks with a trap door, a tiled roof on 4 posts, brass lantern, lightning rod.
     Built with the ladder on side 0 (−z), then turned to `side` = a side with a hedge */
  function tower(open){ const shut = [2, 0, 3, 1].filter(d => !open.includes(d)), side = shut.length ? shut[0] : 0, rot = -side * Math.PI / 2, isOpen = d => open.includes((d + side) % 4);
    const b = new Bld(), lg = 1.0, W1 = L.wood, W2 = L.wood2, HZ = -0.62, D = 1.2; b.surf(S.stone);
    const cs = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; cs.forEach(([x, z]) => { b.add(G.cyl8, L.pad, M(x * lg, 0.1, z * lg, 0, 0.4, 0, 0.42, 0.24, 0.42)); b.add(G.cyl8, L.padLo, M(x * lg, 0.24, z * lg, 0, 0.1, 0, 0.32, 0.08, 0.32)); });
    b.surf(S.wood); cs.forEach(([x, z]) => pole(b, [x * lg, 0.2, z * lg], [x * lg, UP + 0.1, z * lg], 0.18, tint(W1, r(0.92, 1.05))));
    for(let d = 0; d < 4; d++){ const [a, c] = [[cs[0], cs[1]], [cs[1], cs[2]], [cs[2], cs[3]], [cs[3], cs[0]]][d], p = (q, y) => [q[0] * lg, y, q[1] * lg]; pole(b, p(a, 3.0), p(c, 3.0), 0.11, W2); pole(b, p(a, UP - 0.16), p(c, UP - 0.16), 0.15, W2);
      pole(b, p(a, 3.05), p(c, UP - 0.2), 0.08, W2); pole(b, p(c, 3.05), p(a, UP - 0.2), 0.08, W2);   /* crosses: high over your head on the path sides, down to the ground on the hedge sides */
      if(!isOpen(d) && d){ pole(b, p(a, 0.4), p(c, 2.95), 0.09, W2); pole(b, p(c, 0.4), p(a, 2.95), 0.09, W2); } }
    /* ladder: from the ground up through the trap door */
    for(const x of [-0.27, 0.27]) pole(b, [x, 0, -0.93], [x, UP + 0.55, -0.93], 0.085, W1); for(let y = 0.35; y < UP + 0.4; y += 0.36) pole(b, [-0.29, y, -0.93], [0.29, y, -0.93], 0.055, W2, G.cyl6);
    /* deck: joists + single planks, a hole for the trap door */
    for(const z of [-0.2, 0.55]) b.add(G.box, W2, M(0, UP - 0.04, z, 0, 0, 0, D * 2, 0.12, 0.12)); const N = 9, pw = D * 2 / N, h0 = HZ - 0.4, h1 = HZ + 0.38;
    for(let i = 0; i < N; i++){ const x = -D + (i + 0.5) * pw, c = tint(W1, r(0.86, 1.1)), pl = (a, z) => b.add(G.box, c, M(x, UP + 0.05, (a + z) / 2, 0, 0, 0, pw - 0.02, 0.09, z - a)); if(Math.abs(x) < 0.45){ pl(-D, h0); pl(h1, D); } else pl(-D - r(0, 0.05), D + r(0, 0.05)); }
    /* rail: posts carry the roof */
    cs.forEach(([x, z]) => pole(b, [x * 1.1, UP, z * 1.1], [x * 1.1, UP + TOP.roof + 0.15, z * 1.1], 0.12, W1));
    for(let d = 0; d < 4; d++){ const [a, c] = [[cs[0], cs[1]], [cs[1], cs[2]], [cs[2], cs[3]], [cs[3], cs[0]]][d], p = (q, y) => [q[0] * 1.1, UP + y, q[1] * 1.1]; pole(b, p(a, 0.9), p(c, 0.9), 0.1, W1); pole(b, p(a, 0.5), p(c, 0.5), 0.06, W2); pole(b, p(a, TOP.roof), p(c, TOP.roof), 0.12, W2);
      for(let k = 1; k < 5; k++){ const t = k / 5, q = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; pole(b, p(q, 0.1), p(q, 0.88), 0.05, W2, G.cyl6); } }
    b.surf(S.rope); if(TH !== 'space') cs.forEach(([x, z]) => { for(const y of [3.0, UP - 0.16]) b.add(G.cyl8, '#C9A26A', M(x * lg, y, z * lg, 0, 0, 0, 0.26, 0.22, 0.26)); b.add(G.cyl8, '#C9A26A', M(x * 1.1, UP + 0.9, z * 1.1, 0, 0, 0, 0.19, 0.18, 0.19)); });
    /* roof: three skirts of tiles, each a little over the next */
    b.surf(S.roof); [[1.62, 0, 0.62], [1.18, 0.36, 0.6], [0.7, 0.72, 0.58]].forEach(([w, y, h], i) => b.add(G.cone4, tint(L.roof, 0.92 + i * 0.07), M(0, UP + TOP.roof + 0.12 + y + h / 2 * 1.6 - 0.2, 0, 0, Math.PI / 4, 0, w * 2.83, h * 1.6, w * 2.83)));
    b.surf('brass'); const y0 = UP + TOP.lamp; b.add(G.cyl8, L.brass, M(0, y0 - 0.3, 0, 0, 0, 0, 0.5, 0.12, 0.5)); for(let k = 0; k < 4; k++) b.add(G.box, L.brass, M(Math.cos(k * 1.571 + 0.785) * 0.2, y0, Math.sin(k * 1.571 + 0.785) * 0.2, 0, 0, 0, 0.05, 0.56, 0.05));
    b.add(G.cone6, L.brass, M(0, y0 + 0.4, 0, 0, 0, 0, 0.62, 0.3, 0.62)); pole(b, [0, y0 + 0.5, 0], [0, UP + TOP.tip, 0], 0.045, '#B8BDC4', G.cyl6); b.surf('none'); b.add(G.ico1, '#FFE27A', M(0, y0, 0, 0, 0, 0, 0.34, 0.42, 0.34));
    /* 💡 a small chalkboard tied to the corner pole */
    b.surf(S.wood); b.add(G.box, L.wood, M(0.84, 1.35, 0.84, 0, Math.PI / 4, 0, 0.54, 0.42, 0.04)); b.surf('none'); b.add(G.box, L.board, M(0.825, 1.35, 0.825, 0, Math.PI / 4, 0, 0.46, 0.34, 0.04)); for(let k = 0; k < 3; k++) b.add(G.box, '#F2EEDC', M(0.81, 1.44 - k * 0.09, 0.81, 0, Math.PI / 4, 0, 0.3 - k * 0.06, 0.02, 0.03));
    const mesh = b.mesh(), g = new T.Group(); g.add(mesh); g.rotation.y = rot;
    const hb = new Bld(); hb.surf(S.wood); for(let k = 0; k < 4; k++) hb.add(G.box, tint(W2, 1 + (k % 2) * 0.12), M(-0.3 + k * 0.2, 0, 0.39, 0, 0, 0, 0.19, 0.06, 0.78)); hb.add(G.box, W1, M(0, 0.04, 0.15, 0, 0, 0, 0.78, 0.04, 0.1)); hb.add(G.box, W1, M(0, 0.04, 0.62, 0, 0, 0, 0.78, 0.04, 0.1));
    const hatch = new T.Group(); hatch.add(hb.mesh()); hatch.rotation.y = Math.PI; hatch.position.set(0, UP + 0.07, h1); g.add(hatch);   /* hinge on the deck side, opens up and back */
    const turn = (x, z) => [x * Math.cos(rot) + z * Math.sin(rot), -x * Math.sin(rot) + z * Math.cos(rot)], bx = (x, z, hx, hz) => { const [X, Z] = turn(x, z), s = side % 2; return {x0: X - (s ? hz : hx), x1: X + (s ? hz : hx), z0: Z - (s ? hx : hz), z1: Z + (s ? hx : hz)}; };
    return {mesh: g, hatch, side, foot: turn(0, -0.6), face: Math.PI + rot, boxes: cs.map(([x, z]) => bx(x * lg, z * lg, 0.1, 0.1)).concat([bx(0, -0.95, 0.3, 0.05)])}; }

  /* 🚩 c3-mz10: Keeper Tam's flag gate = a round garden gate (a "moon gate") with her Weather Wheel in it: carved stones, a brass rim with 11 weather lights that wake up one by one when you arrive,
     a sun on top that turns over the hedges, two red flags, a sun laid in the path. Its glow (light in the gate, tall light) = Maze3DFX.sunGate. Each map ink dresses it: flowers · dock lamps · corals */
  const GATE = {y: 1.42, r: 1.0, sun: 3.0, n: 11, col: ['#5CC8FF', '#FF6B5A', '#7ED957', '#FFD43B', '#B08CFF', '#FFFFFF', '#FF9A3D', '#6FE0D0', '#FF8CC6', '#8FB8FF', '#FFC83D']};
  function goal(rot){ const b = new Bld(), moon = TH === 'space', reef = TH === 'ocean', Y = GATE.y, tub = (r, R0, a0, a1, n) => new T.TorusGeometry(R0, r, 8, n, a1 - a0).rotateZ(a0), A0 = -0.5, A1 = Math.PI + 0.5, at = (a, q, z) => [Math.cos(a) * q, Y + Math.sin(a) * q, z || 0];
    const ST = moon ? ['#E6EBF2', '#D3DBE6'] : reef ? ['#F3E3C4', '#E7D2AA'] : ['#C9BFA9', '#B7AD97'], LO = moon ? '#5C6678' : reef ? '#C9AE82' : '#8E8574', GOLD = moon ? '#FFB547' : '#E0AE48';
    b.surf(S.stone); for(const s of [-1, 1]){ b.add(G.box, LO, M(s * 1.0, 0.11, 0, 0, 0, 0, 0.5, 0.22, 0.62)); b.add(G.box, ST[0], M(s * 0.995, 0.46, 0, 0, 0, 0, 0.32, 0.5, 0.46)); b.add(G.box, ST[1], M(s * 0.995, 0.76, 0, 0, 0, 0, 0.4, 0.12, 0.54)); }
    const N = 11; for(let i = 0; i < N; i++){ const a = A0 + 0.12 + (i + 0.5) / N * (A1 - A0 - 0.24), key = i === 5, [x, y] = at(a, key ? 1.2 : 1.15); b.add(G.box, tint(ST[i % 2], r(0.95, 1.04)), M(x, y, 0, 0, 0, a, key ? 0.4 : 0.27, 0.315, key ? 0.56 : 0.44)); }   /* the stones of the round, the key stone a little bigger */
    b.surf('brass'); for(const z of [-0.2, 0.2]) b.add(tub(0.045, 1.0, A0, A1, 36), GOLD, M(0, Y, z, 0, 0, 0, 1, 1, 1)); b.add(tub(0.03, 1.29, 0.42, Math.PI - 0.42, 24), GOLD, M(0, Y, 0, 0, 0, 0, 1, 1, 1));
    for(let i = 0; i < GATE.n; i++){ const a = A0 + 0.12 + (i + 0.5) / GATE.n * (A1 - A0 - 0.24), [x, y] = at(a, 1.15); for(const s of [-1, 1]) if(i !== 5) b.add(G.cyl8, GOLD, M(x, y, s * 0.225, Math.PI / 2, 0, 0, 0.2, 0.05, 0.2)); }
    pole(b, [0, 2.7, 0], [0, 3.0, 0], 0.09, GOLD); b.add(G.cyl8, GOLD, M(0, 2.72, 0, 0, 0, 0, 0.34, 0.08, 0.34));
    /* flag poles on the shoulders, leaning out a little */
    b.surf(S.wood); for(const s of [-1, 1]){ pole(b, [s * 0.98, 2.1, 0], [s * 1.24, 4.35, 0], 0.075, moon ? L.wood2 : L.wood); } b.surf('brass'); for(const s of [-1, 1]) b.add(G.ico1, GOLD, M(s * 1.245, 4.4, 0, 0, 0, 0, 0.15, 0.15, 0.15));
    /* ☀️ the sun laid in the path (flat, nothing to trip over) */
    const f = moon ? ['#5C6678', '#FFB547', '#E6EBF2'] : ['#A89A80', '#F2C14E', '#FFF1C9'], fy = reef ? L.water + 0.05 : 0.02; b.surf(S.stone); if(!reef){ b.add(new T.CylinderGeometry(0.98, 1.0, 0.03, 32), f[0], M(0, fy, 0, 0, 0, 0, 1, 1, 1)); b.add(new T.CylinderGeometry(0.88, 0.88, 0.03, 32), f[2], M(0, fy + 0.008, 0, 0, 0, 0, 1, 1, 1)); } b.surf('none'); if(reef) for(const q of [0.86, 0.96]) b.add(new T.TorusGeometry(q, 0.02, 4, 40).rotateX(Math.PI / 2), f[1], M(0, fy, 0, 0, 0, 0, 1, 0.5, 1));   /* on the reef the sun floats on the water like a ring of light */
    b.add(new T.CylinderGeometry(0.34, 0.34, 0.03, 20), f[1], M(0, fy + 0.016, 0, 0, 0, 0, 1, 1, 1)); for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2, l = i % 2 ? 0.26 : 0.42; b.add(new T.CylinderGeometry(0.001, 0.085, l, 3, 1).scale(1, 1, 0.12), f[1], M(Math.cos(a) * (0.38 + l / 2), fy + 0.02, Math.sin(a) * (0.38 + l / 2), Math.PI / 2, 0, a - Math.PI / 2, 1, 1, 1)); }
    /* what grows on it */
    if(moon){ b.surf('none'); for(const s of [-1, 1]) for(const z of [-0.285, 0.285]) b.add(G.box, L.glow, M(s * 0.995, 0.46, z * 0.83, 0, 0, 0, 0.07, 0.36, 0.02)); }
    else { const leaf = L.leaf, dab = (x, y, z, q, c) => { for(let k = 0; k < 5; k++){ const a = k / 5 * 6.283 + x * 9; b.add(G.ico0, c, M(x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q * 0.62, z, 0, 0, a, q, q * 0.66, q * 0.4)); } b.add(G.ico0, c === '#FFD54F' ? '#FF8A3D' : '#FFD54F', M(x, y, z * 1.12, 0, 0, 0, q * 0.6, q * 0.6, q * 0.5)); }; b.surf('none');
      for(const s of [-1, 1]) for(let i = 0; i < 26; i++){ const k = i / 25, a = (s > 0 ? 0.28 : Math.PI - 0.28) + s * k * (s > 0 ? 0.95 : 0.62), [x, y] = at(a, 1.32 + r(-0.05, 0.05)), z = r(-0.24, 0.24), q = r(0.13, 0.22); if(!reef) b.add(G.ico0, pk(leaf), M(x, y, z, r(0, 3), r(0, 3), a, q * 0.55, q * 1.5, q));
        else if(i % 2) b.add(G.ico1, pk(['#F07E93', '#F49A6A', '#B983DB', '#F4C55A']), M(x, y, z, 0, 0, a, q * 1.15, q * 0.9, q * 1.15)); }
      for(const s of [-1, 1]) for(let i = 0; i < 5; i++){ const a = (s > 0 ? 0.34 : Math.PI - 0.34) + s * i / 4 * (s > 0 ? 0.8 : 0.5), [x, y] = at(a, 1.27); for(const z of [-0.27, 0.27]) if(!reef) dab(x, y, z, i % 2 ? 0.1 : 0.13, L.flower[(i + (s > 0 ? 0 : 1)) % 3]); else if(i % 2 === 0) b.add(new T.ConeGeometry(0.11, 0.05, 7).rotateX(z > 0 ? Math.PI / 2 : -Math.PI / 2), pk(['#FFF6E4', '#FFD9C2']), M(x, y, z, 0, 0, 0, 1.2, 1.2, 1)); } }
    const g = new T.Group(); g.add(b.mesh()); g.rotation.y = rot;
    /* ☀️ the sun on top: a ball and two crowns of rays, so it reads from below, from the side and from a tower */
    const sb = new Bld(); sb.surf('none'); sb.add(G.ico1, '#FFE27A', M(0, 0, 0, 0, 0, 0, 0.5, 0.5, 0.5)); for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2, l = i % 2 ? 0.17 : 0.27; sb.add(new T.ConeGeometry(0.075, l, 4), i % 2 ? '#FF9A3D' : '#FFC83D', M(Math.cos(a) * (0.27 + l / 2), Math.sin(a) * (0.27 + l / 2), 0, 0, 0, a - Math.PI / 2, 1, 1, 0.7)); if(i % 3) sb.add(new T.ConeGeometry(0.07, l * 0.9, 4).rotateX(Math.PI / 2).translate(0, 0, 0.27 + l * 0.45).rotateY(a), '#FFC83D', M(0, 0, 0, 0, 0, 0, 1, 1, 1)); }
    const sun = new T.Group(); { const m = sb.mesh(); m.material = new T.MeshLambertMaterial({vertexColors: true, emissive: '#D98A1E', emissiveIntensity: 0.85}); m.material.userData.look = false; sun.add(m); }   /* lit from inside: never a dark ball against its own light */ sun.position.y = GATE.sun + 0.3; g.add(sun); const halo = glow('#FFD84A', 2.6, 0.6); halo.position.y = sun.position.y; g.add(halo);
    /* 💡 the 11 weather lights, one draw */
    const gems = new T.InstancedMesh(new T.SphereGeometry(0.075, 10, 8), new T.MeshBasicMaterial({color: 0xffffff}), GATE.n * 2), cs = GATE.col.map(c => new T.Color(c)), dim = cs.map(c => c.clone().multiplyScalar(0.42)), m4 = new T.Matrix4(), c0 = new T.Color(), v0 = V3(), s0 = V3(), q0 = new T.Quaternion(); gems.castShadow = false; if(K.LK && K.LK.noLine) try { K.LK.noLine(gems); } catch(e){} g.add(gems);
    const cloths = [-1, 1].map(s => { const c = banner('#E0473A', 1.15, 0.62), h = new T.Group(); h.add(c); h.position.set(s * 1.225, 3.98, 0); h.rotation.y = s > 0 ? 0.25 : Math.PI - 0.25; g.add(h); return c; });
    const lx = MF && MF.sunGate ? MF.sunGate({y: Y, top: GATE.sun, col: moon ? '#8FE9FF' : '#FFD75E'}) : null; if(lx) g.add(lx.mesh);
    /* wake 0 = asleep … 1 = all lights on · near = how close you are (the tall light is for finding the gate: up close it goes soft) */
    let last = -1; function tick(t, end, near){ const e = end < 0 ? 0 : end, up = end < 0 ? 0 : Math.min(1, e / 0.75), pop = end < 0 ? 0 : Math.sin(Math.min(1, e / 0.5) * Math.PI) * 0.35 + 0.22 * Math.min(1, e / 0.5);
      cloths.forEach((c, i) => c.userData.wave(t * (1 + up * 0.6) + i * 1.7)); sun.rotation.y = t * 0.7 + e * e * 1.6 - (e > 2 ? (e - 2) * (e - 2) * 1.6 : 0); const far = near > 90 ? 1 : 0; sun.scale.setScalar((1 + pop + 0.03 * Math.sin(t * 2.2)) * (1 + far * 1.7)); sun.position.y = halo.position.y = GATE.sun + 0.3 + far * 0.9; sun.rotation.x = far * 0.6; halo.scale.setScalar(2.6 + pop * 3.2 + 0.18 * Math.sin(t * 2.2) + far * 5);   /* 🔭 from a tower the sun is big: the one thing you look for up there */
      cloths.forEach(c => c.scale.setScalar(1 + far * 0.9)); halo.material.opacity = 0.5 + 0.3 * up + 0.08 * Math.sin(t * 2.2);
      for(let i = 0; i < GATE.n; i++){ const lit = up * (GATE.n + 1) - i, on = Math.max(0, Math.min(1, lit)), idle = end < 0 ? Math.pow(Math.max(0, Math.sin(t * 1.5 - i * 0.55)), 6) * 0.8 : 0, k = Math.max(on, idle), a = A0 + 0.12 + (i + 0.5) / GATE.n * (A1 - A0 - 0.24), [x, y] = at(a, 1.15), z = i === 5 ? 0.3 : 0.25, big = 1 + 0.5 * (on > 0 ? Math.exp(-Math.max(0, lit - 1) * 0.6) : 0) + (i === 5 ? 0.35 : 0);
        c0.copy(dim[i]).lerp(cs[i], k); for(const s of [0, 1]){ gems.setMatrixAt(i * 2 + s, m4.compose(v0.set(x, y, s ? z : -z), q0, s0.set(big, big, big * 0.6))); gems.setColorAt(i * 2 + s, c0); }
        if(end >= 0 && lit >= 1 && i > last){ last = i; if(o1.light) o1.light(i); } }
      gems.instanceMatrix.needsUpdate = true; if(gems.instanceColor) gems.instanceColor.needsUpdate = true; if(lx) lx.tick(end, near); }
    const o1 = {light: null}; tick(0, -1, 9);
    const P = s => { const x = s * 0.97 * Math.cos(rot), z = -s * 0.97 * Math.sin(rot); return {x0: x - 0.1, x1: x + 0.1, z0: z - 0.1, z1: z + 0.1}; }; return {mesh: g, tick, on: o1, boxes: [P(-1), P(1)]}; }
  /* a cloth that waves (tips on the free side): wave(t) moves it */
  function banner(col, w, h){ const g = new T.PlaneGeometry(w, h, 8, 3), p = g.attributes.position, rest = new Float32Array(p.count * 2); g.translate(w / 2, 0, 0); for(let i = 0; i < p.count; i++){ const u = p.getX(i) / w; p.setY(i, p.getY(i) * (1 - 0.62 * u)); rest[i * 2] = p.getX(i); rest[i * 2 + 1] = p.getY(i); }
    const m = new T.Mesh(g, new T.MeshLambertMaterial({color: col, emissive: new T.Color(col).multiplyScalar(0.42), side: T.DoubleSide})); m.castShadow = false; m.userData.wave = t => { for(let i = 0; i < p.count; i++){ const u = rest[i * 2] / w; p.setZ(i, Math.sin(t * 4.2 - u * 5.5) * 0.17 * u * w); p.setY(i, rest[i * 2 + 1] + Math.sin(t * 2.6 - u * 4) * 0.05 * u - 0.06 * u); } p.needsUpdate = true; g.computeVertexNormals(); }; m.userData.wave(1); return m; }

  /* 🪨 fallen rocks: chipped boulders with moss on top, a broken branch across */
  function boulder(sd, detail){ const g = new T.IcosahedronGeometry(0.5, detail), p = g.attributes.position, v = V3(), R0 = E.rng(sd), cuts = Array.from({length: 11}, () => [V3(R0() * 2 - 1, R0() * 1.7 - 0.7, R0() * 2 - 1).normalize(), 0.3 + R0() * 0.13]);
    for(let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i); for(const [n, d] of cuts){ const k = v.dot(n); if(k > d) v.addScaledVector(n, d - k); } p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
  function rocks(cells){ const b = new Bld(), kinds = [11, 23, 37, 41].map(s => boulder(s, 2)), small = [5, 17].map(s => boulder(s, 1)), hi = new T.Color(), moss = new T.Color(L.moss[0]), IW = (CS - WT) / 2; b.surf(S.stone);
    const stone = (g, x, y, z, s, sy) => { const base = new T.Color(pk(L.rock)).lerp(new T.Color('#D8D0C2'), TH === 'space' ? 0 : r(0.15, 0.5)), h = s * sy * 0.4; b.paintV(g, (X, Y, Z) => { hi.copy(base).multiplyScalar(0.7 + 0.36 * Math.min(1, Math.max(0, Y) / 0.9)); const k = Math.max(0, Math.min(1, ((Y - y) / h - 0.8) * 3 + 0.4 * Math.sin(X * 5 + Z * 4))); return hi.lerp(moss, k * (TH === 'jungle' ? 0.85 : 0.2)); }, M(x, y, z, r(-0.15, 0.15), r(0, 6.28), r(-0.15, 0.15), s, s * sy, s)); };
    for(const [x, z] of cells){ stone(pk(kinds), x + r(-0.12, 0.12), 0.62, z + r(-0.12, 0.12), r(1.75, 1.95), 0.95); for(let k = 0; k < 4; k++){ const a = k * 1.571 + 0.785 + r(-0.3, 0.3), d = IW * 0.82, s = r(0.95, 1.2); stone(pk(kinds), x + Math.cos(a) * d, s * 0.28, z + Math.sin(a) * d, s, 0.85); }
      for(let k = 0; k < 6; k++){ const a = r(0, 6.28), d = IW * r(0.85, 1.05), s = r(0.2, 0.4); stone(pk(small), x + Math.cos(a) * d, s * 0.25, z + Math.sin(a) * d, s, 0.8); }
      if(TH !== 'space'){ b.surf('bark'); const a = r(0, 6.28), c = Math.cos(a) * 1.0, s = Math.sin(a) * 1.0; pole(b, [x - c, 0.75, z - s], [x + c, 1.55, z + s], 0.2, L.trunk); pole(b, [x + c * 0.3, 1.27, z + s * 0.3], [x + c * 0.45 - s * 0.35, 1.75, z + s * 0.45 + c * 0.35], 0.09, L.trunk, G.cyl6); b.surf(S.stone); } }
    return b.mesh(); }

  /* 🚧 the iron gate: pointed bars held by riveted bands, hung on chains from a beam with a caged lamp */
  function gate(ns, w){ const b = new Bld(), f = new Bld(), rot = ns ? 0 : Math.PI / 2; b.surf(S.iron); for(let k = 0; k < 7; k++){ const x = ((k + 0.5) / 7 - 0.5) * w; b.add(G.cyl6, L.iron, M(x, 1.1, 0, 0, 0, 0, 0.085, 2.0, 0.085)); b.add(G.cone4, L.iron2, M(x, 0.05, 0, Math.PI, 0, 0, 0.17, 0.24, 0.12)); }
    for(const y of [0.5, 1.15, 1.8]){ b.add(G.box, L.iron, M(0, y, 0, 0, 0, 0, w, 0.12, 0.13)); for(let k = 0; k < 7; k++) for(const s of [-1, 1]) b.add(G.oct, L.iron2, M(((k + 0.5) / 7 - 0.5) * w, y, s * 0.07, 0, 0, 0, 0.09, 0.09, 0.06)); }
    f.surf(S.wood); f.add(G.box, L.wood2, M(0, WH + 0.3, 0, 0, 0, 0, w + 0.9, 0.32, 0.42)); f.add(G.box, L.wood, M(0, WH + 0.49, 0, 0, 0, 0, w + 1.05, 0.08, 0.52)); f.surf(S.iron); for(const s of [-1, 1]) for(const k of [0.72, 1.15]) f.add(G.box, L.iron, M(s * k, WH + 0.3, 0, 0, 0, 0, 0.1, 0.36, 0.46));
    f.surf('brass'); f.add(G.cyl8, L.brass, M(0, WH + 0.56, 0, 0, 0, 0, 0.36, 0.06, 0.36)); f.add(G.cone6, L.brass, M(0, WH + 0.96, 0, 0, 0, 0, 0.42, 0.16, 0.42)); for(let k = 0; k < 4; k++) f.add(G.box, L.brass, M(Math.cos(k * 1.571 + 0.785) * 0.15, WH + 0.74, Math.sin(k * 1.571 + 0.785) * 0.15, 0, 0, 0, 0.03, 0.34, 0.03));
    const bars = b.mesh(), frame = f.mesh(); bars.rotation.y = frame.rotation.y = rot; return {bars, frame, rot, lampY: WH + 0.74}; }

  /* 🚪 one locked side: the pool's door in its key's colour under a beam with a colour sign */
  function door(col, w){ const g = new T.Group(), f = new Bld(), d = prop('mz-door1', {col: col.fill, look: {ocean: 'reef', space: 'moon'}[TH] || 'jungle'}), m = d.mesh || d.group || d; m.scale.x *= (w + 0.02) / 2.28; g.add(m);
    f.surf(S.wood); f.add(G.box, L.wood2, M(0, WH + 0.12, 0, 0, 0, 0, w + 0.7, 0.26, 0.36)); f.surf('enamel'); f.add(G.oct, col.fill, M(0, WH + 0.55, 0, 0, 0, 0, 0.5, 0.5, 0.2)); return {panel: g, frame: f.mesh()}; }

  /* 🌿 a covered tunnel: round wooden arches, the hedge grown over the top (the same ivy as the walls), vines and small lanterns inside */
  function roofs(tunnels){ const g = new T.Group(), b = new Bld(), PR = POOL(), leaf = new Bld(); const ivy = TH === 'jungle' && PR.plants().includes('mz-hedge1') ? [false, true].map(far => PR.plant('mz-hedge1', {seed: 3, far})) : null; let n = 0;
    leaf.surf('leaf'); const lf = new T.ConeGeometry(0.5, 1, 4); lf.scale(1, 1, 0.18);
    for(const tu of tunnels){ const at = (k, o) => tu.ns ? [tu.x + o, tu.z + k] : [tu.x + k, tu.z + o], W = CS - WT, ry = tu.ns ? 0 : Math.PI / 2, N = Math.round(tu.len / CS), mats = ivy ? ivy.map(p => { const m = new T.InstancedMesh(p.geo, p.mat, N * 2); m.castShadow = false; m.receiveShadow = true; m.userData.keepGeo = 1; g.add(m); return m; }) : null; n = 0;
      for(let c = 0; c < N; c++) for(const s of [-0.5, 0.5]){ const k = (c - (N - 1) / 2) * CS + s * CS / 2; const [x, z] = at(k, 0);   /* a hedge piece lying on its side = a thick green mat over the path */
        if(mats){ const m = new T.Matrix4().makeRotationY(ry).multiply(new T.Matrix4().makeRotationX(Math.PI / 2 * (n % 2 ? 1 : -1))).multiply(new T.Matrix4().makeTranslation(0, -1.05, 0)).multiply(new T.Matrix4().makeScale(1.34, 0.86, 0.5)); m.premultiply(new T.Matrix4().makeTranslation(x, WH + 0.3, z)); mats.forEach(q => q.setMatrixAt(n, m)); n++; } }
      if(mats){ mats.forEach(q => { q.instanceMatrix.needsUpdate = true; q.computeBoundingSphere(); }); tu.lod = p => { const near = Math.hypot(p.x - tu.x, p.z - tu.z) < tu.len / 2 + 9; mats[0].visible = near; mats[1].visible = !near; }; tu.lod({x: 1e4, z: 0}); }   /* full leaves only near you */
      if(!ivy){ b.surf(TH === 'ocean' ? 'stone' : 'none'); const [x, z] = [tu.x, tu.z], lo = new T.Color(L.hedgeLo), hi = new T.Color(L.top); b.paintV(G.box, (X, Y) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (Y - WH) / 0.4))), M(x, WH + 0.22, z, 0, 0, 0, tu.ns ? CS + 0.4 : tu.len, 0.3, tu.ns ? tu.len : CS + 0.4)); }
      b.surf(S.wood); for(let i = 0; i <= N * 2; i++){ const k = Math.max(-tu.len / 2 + 0.12, Math.min(tu.len / 2 - 0.12, (i / (N * 2) - 0.5) * tu.len)), P = (o, y) => { const [x, z] = at(k, o); return [x, y, z]; }, d = i % (N * 2) ? 0.1 : 0.16, c = i % (N * 2) ? L.wood2 : L.wood;   /* arches: poles along the hedges, a bent roof beam */
        pole(b, P(-W / 2 + 0.1, 0), P(-W / 2 + 0.1, 1.75), d, c); pole(b, P(W / 2 - 0.1, 0), P(W / 2 - 0.1, 1.75), d, c); pole(b, P(-W / 2 + 0.1, 1.72), P(-W / 2 + 0.5, 2.06), d, c); pole(b, P(W / 2 - 0.1, 1.72), P(W / 2 - 0.5, 2.06), d, c); pole(b, P(-W / 2 + 0.48, 2.05), P(W / 2 - 0.48, 2.05), d, c); }
      if(TH === 'jungle') for(let i = 0; i < N * 9; i++){ const k = r(-0.49, 0.49) * tu.len, o = (i % 2 ? 1 : -1) * r(0.6, 1.05), [x, z] = at(k, o), h = r(0.35, 0.85); leaf.add(G.box, '#4C6B2C', M(x, 2.1 - h / 2, z, 0, r(0, 3), 0, 0.018, h, 0.018));   /* vines hang along the sides, never in your face */
        for(let j = 0; j < 5; j++){ const y = 2.02 - (j + 0.4) / 5 * h, a = j * 2.4 + i; leaf.add(lf, pk(L.leaf), M(x + Math.cos(a) * 0.06, y, z + Math.sin(a) * 0.06, Math.sin(a) * 2.2, a, -Math.cos(a) * 2.2, 0.13, 0.2, 0.13)); } }
      tu.ends.forEach(([x, z], i) => { const s = i ? 1 : -1, ox = tu.ns ? 0 : s * 0.02, oz = tu.ns ? s * 0.02 : 0; b.surf(S.wood); b.add(G.box, L.wood, M(x + ox, WH + 0.42, z + oz, 0, tu.ns ? 0 : Math.PI / 2, 0, CS + 0.3, 0.16, 0.2)); b.add(G.box, tint(L.wood, 1.15), M(x + ox * 6, WH + 0.1, z + oz * 6, 0, tu.ns ? 0 : Math.PI / 2, 0, 0.8, 0.34, 0.07));   /* a board with a painted leaf */
        b.surf('none'); for(const q of [-1, 1]) for(const k of [-0.2, 0, 0.2]) b.add(G.oct, TH === 'space' ? '#3FC4F0' : TH === 'ocean' ? (k ? '#FFB37A' : '#F07E93') : k ? '#8FCB5E' : '#5FA545', M(x + ox * 6 + (tu.ns ? k : q * 0.045), WH + 0.1 + (k ? 0 : 0.03), z + oz * 6 + (tu.ns ? q * 0.045 : k), 0, tu.ns ? 0 : Math.PI / 2, k * -2, 0.13, 0.26, 0.02)); }); }
    g.add(b.mesh()); if(leaf.P.n > 0) g.add(leaf.mesh(null, false)); return g; }

  /* ⛳ a checkpoint: a pole on a stone, brass knob, a small waving cloth */
  function flag(){ const b = new Bld(); b.surf(S.stone); b.add(G.cyl8, L.pad, M(0, 0.07, 0, 0, 0, 0, 0.4, 0.16, 0.4)); b.surf(S.wood); pole(b, [0, 0.1, 0], [0, 2.1, 0], 0.075, L.wood); b.surf(S.rope); b.add(G.cyl8, '#C9A26A', M(0, 0.3, 0, 0, 0, 0, 0.12, 0.2, 0.12)); b.surf('brass'); b.add(G.ico1, L.brass, M(0, 2.13, 0, 0, 0, 0, 0.14, 0.14, 0.14));
    return {post: b.mesh(), cloth: col => { const c = banner(col, 0.85, 0.5); c.position.set(0.03, 1.8, 0); return c; }}; }
  return {begin, end, frame, boulder, ring, loop, fx, glow, key, star, tower, goal, banner, rocks, gate, door, roofs, flag, kick: (p, d) => FX && FX.kick && FX.kick(p, d), shake: t => FX && FX.shake ? FX.shake(t) : null, FX: () => FX, MF: () => MF};
}};
