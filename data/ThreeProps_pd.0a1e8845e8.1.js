
// 🗂️ FAMILY pd START — 🏐 PyraDive 3D: the sand court under the pyramid (3d-pd1)
window.ThreeProps.family('pd', P => {
  const T = P.T, W = P.WORK, M = (...a) => P.M0(...a), PI = Math.PI, TAU = PI * 2, {cb, lt, tor, sweep, sheet, rockG, MIX, ss} = W;
  const mul = (a, ...q) => { const m = a.clone(); q.forEach(e => m.multiply(e)); return m; };
  const rnd = s => { s = (Math.abs(Math.round((s || 1) * 7919)) % 2147483646) + 1; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); f.r = (a, b) => a + (b - a) * f(); return f; };
  const cyl = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 8);
  const SAND = '#E3B47C', STONE = '#DB9C62', SHADE = '#94523F', EDGE = '#F3CB92', WOOD = '#7E5030', BRONZE = '#7A4A26', GOLD = '#D9A441', EMBER = '#D65F2B', PLUM = '#6A3158', CREAM = '#F3DDB0', ROPE = '#E2CDA0', COAL = '#3A2522', HOT = '#E8541A';

  /* ---------- tools of the court ---------- */
  /* stone: each block its own tone, a sunlit top, a darker plum foot */
  const stoneCol = (R, h, k) => { const a = new T.Color(STONE).multiplyScalar((k || 1) * R.r(0.88, 1.1)).lerp(new T.Color('#C98A6A'), R() * 0.3), top = new T.Color(EDGE), low = new T.Color(SHADE), q = new T.Color(); return (x, y, z, nx, ny) => q.copy(a).lerp(low, 0.42 * (1 - ss(0, h, y))).lerp(top, ny > 0.5 ? 0.6 : 0); };
  const block = (p, R, w, h, d, m, H, r) => p.surf('stone').add(cb(w, h, d, r == null ? 0.022 : r), stoneCol(R, H), m);
  /* blk = one stone on a far wall: front face at +z with sloped rims, no back, 10 △ */
  const blk = (w, h, d, r) => { const a = w / 2, b = h / 2, c = a - r, e = b - r, F = [[-c, -e, d], [c, -e, d], [c, e, d], [-c, e, d]], B = [[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]], pos = [], q = (i, j, k, l) => pos.push(...i, ...j, ...k, ...i, ...k, ...l);
    q(...F); for(let i = 0; i < 4; i++){ const j = (i + 1) % 4; q(B[i], B[j], F[j], F[i]); } return raw(pos); };
  const raw = pos => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
  /* drift: sand blown against a foot, thin at its rim */
  const drift = (p, x, sx, sz, h, at, n) => { if(!x.on('sand')) return; p.surf('none').fin('matte').add(lt([[1, 0], [0.86, 0.22 * h], [0.6, 0.66 * h], [0.3, 0.94 * h], [0, h]], n || 16), new T.Color(x.o.sand || SAND), mul(at || M(), M(0, 0, 0, 0, 0, 0, sx, 1, sz))); p.fin('auto'); };
  /* the sign of Pyra: one flame, foot at 0, 1 high, front +z */
  const FL = [[0, 0], [0.24, 0.05], [0.34, 0.24], [0.27, 0.45], [0.12, 0.66], [0.06, 1], [-0.1, 0.78], [-0.17, 0.58], [-0.3, 0.42], [-0.35, 0.22], [-0.23, 0.05]];
  const flameG = (s, d) => { const q = new T.Shape(); FL.forEach((v, i) => i ? q.lineTo(v[0] * s, v[1] * s) : q.moveTo(0, 0)); return new T.ExtrudeGeometry(q, {depth: d, bevelEnabled: false}); };
  /* fire bowl: foot at 0, rim at 0.82 r, coals inside · gives the height where a flame starts */
  const bowl = (p, R, m, r, n) => { p.surf('bronze').fin('satin').add(lt([[0, 0], [0.34, 0], [0.38, 0.07], [0.3, 0.13], [0.66, 0.27], [0.92, 0.52], [1, 0.76], [1, 0.84], [0.9, 0.84], [0.84, 0.66], [0.5, 0.56], [0, 0.54]].map(q => [q[0] * r, q[1] * r]), n), (x, y, z) => BRONZE, m);
    p.surf('gold').fin('metal').add(tor(0.99 * r, 0.055 * r, 5, n), GOLD, mul(m, M(0, 0.8 * r, 0, PI / 2, 0, 0))); p.fin('auto');
    p.surf('none').fin('glow').add(new T.CircleGeometry(0.8 * r, n), HOT, mul(m, M(0, 0.645 * r, 0, -PI / 2, 0, 0))); p.fin('auto').surf('stone');
    for(let i = 0; i < 8; i++){ const a = i / 7 * TAU, q = i === 7 ? 0 : 0.5 * r, s = R.r(0.3, 0.4) * r; p.add(rockG(R() * 9, 0), i % 3 === 1 ? '#8E3A20' : COAL, mul(m, M(Math.sin(a) * q, 0.58 * r + (i === 7 ? 0.05 * r : 0), Math.cos(a) * q, 0, R() * 6, 0, s, s * 0.8, s))); }
    return 0.86 * r; };
  /* rings of rope round a post */
  const lash = (p, r, y, n, t, m) => { p.surf('rope'); for(let i = 0; i < n; i++) p.add(tor(r, t, 4, 10), ROPE, mul(m || M(), M(0, y + (i - (n - 1) / 2) * t * 1.75, 0, PI / 2, 0, 0))); };
  /* one wooden post with a slow taper and darker foot */
  const post = (p, r0, r1, h, m) => p.surf('teak').add(lt([[r0, 0], [r0, h * 0.3], [(r0 + r1) / 2, h * 0.6], [r1, h], [r1 * 0.7, h + 0.02], [0, h + 0.02]], 10), (x, y) => MIX('#5A3520', WOOD, ss(0, h * 0.5, y)).lerp(new T.Color('#A06A3C'), 0.35 * ss(h * 0.4, h, y)), m);

  /* ---------- the net ---------- */
  /* threads drawn by the pixel, not as triangles: 1.4 cm wide, they fade evenly when they get thinner than a pixel, so they never sparkle and never close up */
  const NETS = {}, CELL = 0.125, THREAD = 0.014;
  const netMat = (id, c) => { id = id || 'pd-net'; if(NETS[id]) return NETS[id]; const NETM = NETS[id] = new T.MeshBasicMaterial({color: c || '#F3E6C6', transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false}); NETM.name = id;
    NETM.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vNet;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNet = position.xy;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vNet;').replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 g = vNet / ${CELL.toFixed(4)}, w = max(fwidth(g), vec2(1e-5)), a = abs(fract(g - 0.5) - 0.5), th = vec2(${(THREAD / CELL / 2).toFixed(4)}), dw = clamp(th, w * 0.5, vec2(0.5)), l = 1.0 - smoothstep(dw - w * 0.75, dw + w * 0.75, a);
          l *= clamp(th / dw, 0.0, 1.0); l = mix(l, th * 2.0, clamp(w * 2.0 - 1.0, 0.0, 1.0)); diffuseColor.a *= l.x + l.y * (1.0 - l.x); }`); };
    NETM.customProgramCacheKey = () => 'pd-net'; return NETM; };
  /* netHit: the bulge, pinned at its ropes (top, low) and ends */
  const netHit = (top, low, nw) => (o, hx, hy, k, t) => { const e = o.getObjectByName('net').geometry.attributes.position, life = Math.max(0, 1 - t / 0.9), a = k * life * life * Math.cos(t * 13), live = life > 0; hy = Math.min(top - 0.15, Math.max(low + 0.15, hy));
      for(let i = 0; i < e.count; i++){ const X = e.getX(i), y = e.getY(i), r2 = ((X - hx) * (X - hx)) / 0.55 + ((y - hy) * (y - hy)) / 0.16, pin = Math.min(1, Math.min(top - y, y - low) / 0.15, (nw / 2 - Math.abs(X)) / 0.3); e.setZ(i, live ? a * Math.exp(-r2) * Math.max(0, pin) : 0); } e.needsUpdate = true; return live; };
  P.pdNet = {mat: netMat, hit: netHit};   /* 🦶 3d-tk1: tk-net1 hangs the same net */
  P.add('pd-net1', {name: 'beach net {h, W, d} on two wooden posts, thin see-through threads, info.hit = it bulges', tags: 'net volleyball beach takraw court post rope sport pyradive', kind: 'hero', max: 5000, size: [9.5, 0.68, 2.66], solid: true, story: 'tied up every evening, before Pyra is lit', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1), h = +(x.o.h || 2.1), CW = +(x.o.W || 8), d = +(x.o.d || (h < 1.8 ? 0.7 : 1)), px = CW / 2 + 0.4, hp = h + 0.14, nw = CW + 0.1, y0 = h - d;
    for(const s of [-1, 1]){ const at = M(s * px, 0, 0);
      drift(p, x, 0.34, 0.34, 0.07, at, 14); block(p, R, 0.42, 0.16, 0.42, M(s * px, 0.07, 0), 0.3); block(p, R, 0.28, 0.13, 0.28, M(s * px, 0.205, 0), 0.4);
      post(p, 0.072, 0.056, hp, at); lash(p, 0.066, h - 0.03, 4, 0.014, at); lash(p, 0.072, y0 + 0.02, 3, 0.014, at);
      p.surf('cloth').add(lt([[0.074, 0], [0.084, 0.02], [0.082, 0.4], [0.072, 0.42]], 10), (a, y) => Math.floor((y - 0.62) / 0.105) % 2 ? EMBER : PLUM, M(s * px, 0.62, 0));   /* a soft wrap, so nobody bumps on wood */
      p.surf('gold').fin('metal').add(lt([[0.066, 0], [0.074, 0.02], [0.05, 0.05], [0.028, 0.06], [0.05, 0.095], [0.045, 0.13], [0, 0.155]], 10), GOLD, M(s * px, hp - 0.01, 0)); p.fin('auto');
      /* ropes from the net's corners to the post, a little slack */
      p.surf('rope'); for(const y of [h - 0.03, y0 + 0.02]) p.add(sweep([[s * nw / 2, y, 0], [s * (nw / 2 + 0.17), y - 0.012, 0], [s * (px - 0.05), y, 0]], [0.013, 0.013], 4, 5), ROPE);
      /* reed at the side line: the ball must pass between the two */
      p.surf('bamboo').add(cyl(0.013, 0.013, d + 0.56, 6).toNonIndexed(), (a, y) => Math.floor((y - y0) / 0.14 + 10) % 2 ? EMBER : CREAM, M(s * CW / 2, y0 + (d + 0.56) / 2, 0.018)); }
    /* top band with a row of steps, rope below, cloth at the sides */
    p.surf('cloth').add(cb(nw, 0.08, 0.02, 0.006), CREAM, M(0, h - 0.04, 0)); const n = Math.round(CW * 2.5) + 1; for(let i = 0; i < n; i++) for(const s of [-1, 1]){ const g = raw([-0.055, -0.026, 0, 0.055, -0.026, 0, 0, 0.026, 0]); p.add(g, i % 2 ? EMBER : PLUM, M((i - (n - 1) / 2) * (nw - 0.2) / (n - 1), h - 0.04, s * 0.0135, 0, s < 0 ? PI : 0, 0)); }
    p.surf('rope').add(cyl(0.013, 0.013, nw, 6), ROPE, M(0, y0 + 0.013, 0, 0, 0, PI / 2)); for(const s of [-1, 1]) p.surf('cloth').add(cb(0.05, d - 0.08, 0.016, 0.005), CREAM, M(s * CW / 2, y0 + (d - 0.08) / 2 + 0.01, 0)); p.end();
    const g = new T.PlaneGeometry(nw, d - 0.09, Math.round(CW * 3), 5); g.translate(0, y0 + (d - 0.09) / 2 + 0.015, 0); const net = new T.Mesh(g, netMat()); net.name = 'net'; net.userData.noFoot = true; x.extra(net, x.M());
    const top = h - 0.08, low = y0 + 0.02;
    return {h, W: CW, d, posts: [[-px, 0, 0], [px, 0, 0]], hit: netHit(top, low, nw)}; });

  /* ---------- court lines: one rope of two twisted colours, pegs and a stone at the corners ---------- */
  P.add('pd-lines1', {solid: false, name: 'rope court lines {W, L} with pegged corners', tags: 'court lines rope volleyball beach sport ground field pyradive', kind: 'hero', max: 5000, size: [8.36, 16.36, 0.17], story: 'in or out? ask the rope', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1), CW = +(x.o.W || 8), CL = +(x.o.L || 16), A = new T.Color('#F6E9CB'), B = new T.Color('#D9BC86'), r = 0.05, H = 0.042;
    /* half a rope lying in the sand, the twist = colour borders set at a slant */
    const rope = (len, m) => { const n = Math.round(len / 0.2), pos = [], col = [], prof = [[-r, 0], [-r * 0.62, H * 0.8], [r * 0.62, H * 0.8], [r, 0]], at = (i, k) => [prof[k][0], prof[k][1], Math.max(-len / 2, Math.min(len / 2, -len / 2 + (i + k * 0.36) * len / n))];
      for(let i = -1; i < n; i++) for(let k = 0; k < 3; k++){ const a = at(i, k), b = at(i, k + 1), c = at(i + 1, k), d = at(i + 1, k + 1); if(Math.abs(a[2] - c[2]) + Math.abs(b[2] - d[2]) < 1e-6) continue; pos.push(...a, ...c, ...b, ...b, ...c, ...d); col.push(i & 1, i & 1); }
      const g = raw(pos), q = new T.Color(); x.b.surf('rope'); x.b.paint(g, f => q.copy(col[Math.round(f)] ? A : B), x.M().multiply(m)); };
    for(const s of [-1, 1]){ rope(CL + 2 * r, M(s * CW / 2, 0, 0)); rope(CW + 2 * r, M(0, 0, s * CL / 2, 0, PI / 2, 0)); }
    for(const sx of [-1, 1]) for(const sz of [-1, 1]){ const X = sx * CW / 2, Z = sz * CL / 2; p.surf('stone').add(cyl(0.12, 0.15, 0.035, 10), stoneCol(R, 0.02), M(X + sx * 0.03, 0.0175, Z + sz * 0.03)); lash(p, 0.045, 0.06, 2, 0.018, M(X, 0, Z)); p.surf('teak').add(lt([[0.03, 0], [0.032, 0.12], [0.044, 0.13], [0.04, 0.16], [0, 0.17]], 8), WOOD, M(X, 0, Z)); }
    p.end(); return {W: CW, L: CL, r}; });

  /* ---------- the pyramid ---------- */
  P.add('pd-pyramid1', {name: 'stepped pyramid, stair, fire bowl on top (flame) + 8 small (f1-f8)', tags: 'pyramid temple sandstone stairs fire background desert pyradive', kind: 'building', max: 12000, size: [20.6, 22, 10.91], story: 'Pyra lives in the bowl on top; she watches every dive', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1), N = 7, H = 9.2, h = H / N, hw = i => 10 * (1 - 0.86 * i / N), pts = {}, q = new T.Color(), warm = new T.Color(EDGE), low = new T.Color(SHADE);
    const far = k => { const a = new T.Color(STONE).multiplyScalar(k * R.r(0.86, 1.1)).lerp(new T.Color('#C4806A'), R() * 0.35); return (X, y, Z, nx, ny) => q.copy(a).lerp(low, 0.3 * (1 - ss(0, 4, y))).lerp(warm, ny > 0.5 ? 0.55 : 0); };
    p.surf('stone');
    for(let i = 0; i < N; i++){ const w = hw(i), y = i * h, bh = h - 0.2; p.add(new T.BoxGeometry(w * 2 - 0.24, h - 0.12, w * 2 - 0.24).toNonIndexed(), (X, Y, Z, nx, ny, nz) => q.set(SHADE).multiplyScalar(nz < -0.5 ? 1.25 : 0.9), M(0, y + h / 2 - 0.06, 0));
      /* stones: two rows in front, one on the sides; behind the stair none */
      const wall = (rows, m) => { for(let r = 0; r < rows; r++){ const n = Math.max(2, Math.round(w * 2 / 1.75) + (r % 2)), bw = w * 2 / n; for(let k = 0; k < n; k++){ const X = -w + (k + 0.5) * bw; if(rows > 1 && Math.abs(X) + bw / 2 < 1.5) continue; p.add(blk(bw - 0.05, bh / rows - 0.05, R.r(0.1, 0.17), 0.07), far(i % 2 ? 0.93 : 1.03), mul(m, M(X, y + (r + 0.5) * bh / rows, w - 0.13))); } } };
      wall(2, M()); wall(1, M(0, 0, 0, 0, PI / 2, 0)); wall(1, M(0, 0, 0, 0, -PI / 2, 0));
      p.add(cb(w * 2 + 0.2, 0.22, w * 2 + 0.2, 0.05), far(1.12), M(0, y + h - 0.11, 0)); }
    /* stair: narrower to the top like on the cover, with a smooth rail on both sides */
    const z0 = 11.55, z1 = hw(N - 1) + 0.05, n = 26, half = z => 1.0 + 0.75 * (z - z1) / (z0 - z1), pos = []; for(let i = 0; i < n; i++){ const a = z0 - (z0 - z1) * i / n, b = z0 - (z0 - z1) * (i + 1) / n, y = H * i / n, Y = H * (i + 1) / n, f = half(a), g = half(b); pos.push(-f, y, a, f, y, a, f, Y, a, -f, y, a, f, Y, a, -f, Y, a, -f, Y, a, f, Y, a, g, Y, b, -f, Y, a, g, Y, b, -g, Y, b); }
    p.add(raw(pos), (X, y, Z, nx, ny) => q.set(ny > 0.5 ? '#F6CB8E' : '#DFA068').lerp(low, 0.22 * (1 - ss(0, 3, y))));
    for(const s of [-1, 1]){ const e = new T.Shape(); [[z0 + 0.3, 0], [z0 + 0.3, 0.5], [z0 - 0.15, 0.62], [z1 - 0.1, H + 0.42], [z1 - 0.7, H + 0.42], [z1 - 0.7, 0]].forEach((v, i) => i ? e.lineTo(v[0], v[1]) : e.moveTo(v[0], v[1])); const g = new T.ExtrudeGeometry(e, {depth: 0.5, bevelEnabled: false}), o = g.attributes.position;
      for(let i = 0; i < o.count; i++){ const Z = o.getX(i), y = o.getY(i), d = o.getZ(i); o.setXYZ(i, s * (half(Z) + (s > 0 ? 0.5 - d : d)), y, Z); } g.computeVertexNormals(); p.add(g, (X, y, Z, nx, ny) => q.set(STONE).lerp(warm, ny > 0.4 ? 0.7 : 0.1).lerp(low, 0.3 * (1 - ss(0, 3, y)))); }
    /* small bowls: at the foot of the stair, then on every second step of the pyramid */
    [[z0 - 0.35, 0, 0.95, 0.42], [hw(1) - 0.55, 2 * h, 0.32, 0.34], [hw(3) - 0.55, 4 * h, 0.32, 0.34], [hw(5) - 0.55, 6 * h, 0.32, 0.34]].forEach(([Z, y, ph, r], k) => { for(const s of [-1, 1]){ const X = s * (half(Math.min(z0, Z + 0.6)) + (k ? 1.05 : 1.15)); p.surf('stone').add(cb(r * 2.2, ph, r * 2.2, 0.05), far(1.05), M(X, y + ph / 2, Z)); if(!k) p.add(cb(r * 2.7, 0.22, r * 2.7, 0.05), far(0.95), M(X, 0.11, Z)); const t = bowl(p, R, M(X, y + ph, Z), r, 10); pts['f' + (k * 2 + (s < 0 ? 1 : 2))] = [X, y + ph + t, Z]; } });
    /* altar with the big bowl */
    p.surf('stone').add(cb(3.1, 0.3, 3.1, 0.06), far(1.05), M(0, H + 0.15, -0.3)); p.add(cb(2.3, 0.36, 2.3, 0.06), far(1.1), M(0, H + 0.48, -0.3)); const t = bowl(p, R, M(0, H + 0.66, -0.3), 1.22, 22); pts.flame = [0, H + 0.66 + t, -0.3];
    /* the sign of Pyra beside the stair */
    for(const [i, X, s] of [[0, 5.2, 0.86], [2, 4.1, 0.86], [4, 2.95, 0.8]]) for(const e of [-1, 1]){ p.fin('auto').surf('stone').add(cb(1.16, 1.02, 0.12, 0.04), far(0.72), M(e * X, i * h + 0.555, hw(i) + 0.05)); p.surf('none').fin('glow').add(flameG(s, 0.08), (a, b, c, nx, ny, nz) => nz > 0.5 ? '#D9551C' : '#7A2C14', M(e * X, i * h + 0.13, hw(i) + 0.1)); } p.fin('auto');
    /* blown sand and a few stones that rolled down */
    for(const [X, Z, a, b, c] of [[-8.2, 9.6, 2.0, 1.2, 0.7], [7.6, 9.8, 2.6, 1.1, 0.55], [-4.6, 10.1, 1.5, 0.8, 0.35], [9.5, 3, 0.8, 3.4, 0.6], [-9.5, 1, 0.8, 4.2, 0.5]]) drift(p, x, a, b, c, M(X, 0, Z), 12);
    for(const [X, Z, s, a] of [[-6.4, 10.75, 0.62, 0.5], [5.4, 10.8, 0.5, 1.1], [6.3, 10.6, 0.36, 0.3]]) p.surf('stone').add(cb(s * 1.3, s, s, 0.05), far(0.95), M(X, s * 0.42, Z, 0.1, a, 0.08));
    p.end(); return {points: pts, foot: [[-10.22, -10.1, 10.22, 10.2], [-3.5, 10.2, 3.5, 11.85], [-9.9, 10.1, 9.9, 10.6], [-6.95, 10.6, -5.85, 11.3], [4.9, 10.6, 6.65, 11.25]]}; });

  /* ---------- torch · fire bowl · bench ---------- */
  P.add('pd-torch1', {name: 'standing torch: wooden post, bronze bowl, cloth tails, point flame', tags: 'torch fire light post bowl court dusk pyradive', kind: 'hero', max: 2200, size: [0.62, 0.62, 1.88], solid: true, story: 'four of them walk down from the pyramid at dusk', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1), h = 1.62; drift(p, x, 0.31, 0.31, 0.06, null, 14); block(p, R, 0.36, 0.15, 0.36, M(0, 0.07, 0), 0.3); block(p, R, 0.24, 0.12, 0.24, M(0, 0.2, 0), 0.4);
    post(p, 0.055, 0.045, h, null); lash(p, 0.056, 0.5, 3, 0.013); lash(p, 0.052, 1.32, 4, 0.013);
    /* two tails of cloth under the bowl */
    p.surf('cloth'); for(const [s, c, L] of [[-1, EMBER, 0.4], [1, PLUM, 0.32]]) for(const f of [1, -1]) p.add(sheet(2, 5, (e, v) => { const u = f > 0 ? e : 1 - e; return [s * (0.045 + 0.05 * v + 0.012 * Math.sin(v * 6)) + (u - 0.5) * 0.09, 1.31 - L * v + (v > 0.99 && Math.abs(u - 0.5) < 0.1 ? 0.04 : 0), 0.05 + f * 0.007 + 0.03 * Math.sin(v * 5 + s) * v]; }, true), (a, y) => MIX(c, '#3A1A2A', 0.35 * ss(1.0, 1.32, y)));
    for(let i = 0; i < 4; i++){ const a = (i + 0.5) / 4 * TAU; p.surf('bronze').add(sweep([[Math.sin(a) * 0.045, 1.44, Math.cos(a) * 0.045], [Math.sin(a) * 0.12, 1.53, Math.cos(a) * 0.12], [Math.sin(a) * 0.165, 1.7, Math.cos(a) * 0.165]], [0.014, 0.011], 4, 5), GOLD); }
    const t = bowl(p, R, M(0, h, 0), 0.23, 16); p.end(); return {points: {flame: [0, h + t, 0]}}; });

  P.add('pd-bowl1', {name: 'small fire bowl on steps, 3 flame stones count the beat {lit 0-3}, info.light, point flame', tags: 'fire bowl beat counter combo stones steps court pyradive', kind: 'hero', max: 3000, size: [1.02, 1.02, 0.9], solid: true, story: 'three touches on the beat, and it wakes', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1); drift(p, x, 0.51, 0.51, 0.05, null, 18);
    for(const s of [-1, 1]) for(const z of [-1, 1]) block(p, R, 0.41, 0.17, 0.41, M(s * 0.207, 0.08, z * 0.207), 0.3); block(p, R, 0.6, 0.18, 0.5, M(0, 0.25, -0.1), 0.45); block(p, R, 0.4, 0.17, 0.38, M(0, 0.42, -0.1), 0.6); p.surf('stone').add(cyl(0.13, 0.16, 0.12, 12), stoneCol(R, 0.6), M(0, 0.56, -0.1));
    const y = 0.61, t = bowl(p, R, M(0, y, -0.1), 0.33, 20), S = 0.23, at = i => M((i - 1) * 0.245, 0.163, 0.24, -0.14, 0, 0); for(let i = 0; i < 3; i++) p.surf('stone').add(flameG(S, 0.07), (a, b, c, nx, ny, nz) => MIX('#7A4636', '#A5684C', nz > 0.5 ? 1 : 0), at(i));
    p.end(); for(let i = 0; i < 3; i++){ const g = flameG(S * 1.1, 0.09), c = [], o = g.attributes.position; g.translate(0, -0.008, -0.01); for(let k = 0; k < o.count; k++){ const e = MIX('#F04A10', '#FFB52E', 1 - ss(0, S, Math.hypot(o.getX(k), o.getY(k) - S * 0.2) * 1.5)); c.push(e.r, e.g, e.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const m = new T.Mesh(g, LAMP()); m.name = 'lit' + (i + 1); m.userData.noFoot = true; x.extra(m, x.M().multiply(at(i))); m.visible = i < (+x.o.lit || 0); }
    return {points: {flame: [0, y + t, -0.1]}, light: (o, n) => { for(let i = 1; i < 4; i++) o.getObjectByName('lit' + i).visible = i <= n; }}; });
  let LAMPM = null; const LAMP = () => LAMPM || (LAMPM = new T.MeshBasicMaterial({vertexColors: true}));

  P.add('pd-stand1', {name: 'two-step sandstone bench with woven mats, info.seats = 6 places', tags: 'bench stand seats audience watch steps stone court side pyradive', kind: 'hero', max: 3000, size: [2.9, 1.3, 0.94], solid: true, story: 'the lowest steps of an older, smaller pyramid', by: '3dkit 3d-pd1'}, x => {
    const p = W.pen(x), R = rnd(x.o.seed || 1), seats = []; if(x.on('sand')) for(const [X, Z, a, b, h] of [[-1.05, 0.38, 0.4, 0.27, 0.12], [0.95, 0.42, 0.5, 0.23, 0.08], [1.2, -0.3, 0.25, 0.35, 0.15]]) drift(p, x, a, b, h, M(X, 0, Z), 12);
    const row = (ws, y, h, z, d) => { let X = -1.3; ws.forEach(w => { block(p, R, w - 0.012, h, d, M(X + w / 2, y + h / 2, z + R.r(-0.006, 0.006)), 0.5, 0.028); X += w; }); };
    row([0.9, 0.8, 0.9], 0, 0.36, 0.25, 0.54); row([0.62, 1.0, 0.98], 0, 0.36, -0.29, 0.52); row([0.98, 0.72, 0.9], 0.36, 0.38, -0.29, 0.52);
    /* mats hang over the front edge */
    p.surf('mat'); const mat = (X, w, y, z, c1, c2) => p.add(sheet(8, 5, (u, v) => { const L = [0, 0.17, 0.325, 0.35, 0.4, 0.46][Math.round(v * 5)], f = 0.34, r = L < f ? [y + 0.016, z - f / 2 + L] : [y + 0.016 - (L - f) * 1.0, z + f / 2 + 0.022 + 0.008 * Math.sin(u * 9)]; return [X + (u - 0.5) * w, r[0], r[1]]; }, true), (a, b, c) => { const k = Math.floor(((a - X) / w + 0.5) * 7.99); return k === 0 || k === 7 ? CREAM : k % 3 === 1 ? c2 : c1; }, M(0, 0, 0));
    mat(-0.75, 0.7, 0.36, 0.352, EMBER, GOLD); mat(0.62, 0.8, 0.36, 0.352, PLUM, EMBER); mat(-0.1, 0.8, 0.74, -0.198, PLUM, GOLD);
    /* a clay jug and two cups for the ones who shout too much */
    p.surf('clay').add(lt([[0, 0], [0.05, 0], [0.085, 0.06], [0.08, 0.12], [0.035, 0.17], [0.045, 0.2], [0.03, 0.2], [0.025, 0.17], [0, 0.16]], 12), (a, y) => y > 0.86 && y < 0.88 ? CREAM : '#B0603C', M(1.1, 0.735, -0.32));
    p.surf('none').fin('auto'); p.end(); for(const [y, z] of [[0.38, 0.27], [0.76, -0.28]]) for(const X of [-0.82, 0, 0.72]) seats.push([X, y, z]); return {seats}; });

  /* ---------- volleyball: 6 sides × 3 strips, seams pressed in; three colours, so every turn shows ---------- */
  P.add('pd-ball1', {solid: false, name: 'volleyball r 0.12 {centre: 1 = origin in the middle}, ember + plum + cream strips', tags: 'ball volleyball beach sport round spin pyradive', kind: 'hero', max: 2000, size: [0.24, 0.24, 0.24], story: 'painted like a flame, so you see it turn', by: '3dkit 3d-pd1'}, x => {
    const r = 0.12, p = W.pen(x), pos = [], tag = [], e = 0.045, U = []; for(let s = 0; s < 3; s++){ const a = -1 + s * 2 / 3, b = a + 2 / 3; U.push([a, 1, s], [a + e, 0, s], [(a + b) / 2, 0, s], [b - e, 0, s]); if(s === 2) U.push([b, 1, s]); } const V = U.map(([u], i) => [u, i === 0 || i === U.length - 1 ? 1 : 0]);   /* same grid both ways: the six sides meet point on point */
    const at = (f, u, v) => { const k = PI / 4, a = Math.tan(u * k), b = Math.tan(v * k), q = [[1, a, b], [-1, a, -b], [b, 1, a], [-b, -1, a], [a, b, 1], [a, -b, -1]][f], o = new T.Vector3(...q).normalize(); return o; };
    const COL = [[EMBER, CREAM, EMBER], [PLUM, CREAM, PLUM], [GOLD, CREAM, GOLD]].map(c => c.map(q => new T.Color(q))), SEAM = new T.Color('#5A3326');
    for(let f = 0; f < 6; f++) for(let i = 0; i < U.length - 1; i++) for(let j = 0; j < V.length - 1; j++){ const c = COL[f >> 1][Math.min(U[i][2], U[i + 1][2])], P4 = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => { const s = U[a][1] || V[b][1]; return [at(f, U[a][0], V[b][0]).multiplyScalar(s ? r * 0.972 : r), s ? SEAM : c]; });
      const n = P4[1][0].clone().sub(P4[0][0]).cross(P4[2][0].clone().sub(P4[0][0])).dot(P4[0][0]), T6 = n > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; T6.forEach(k => { pos.push(...P4[k][0].toArray()); tag.push(P4[k][1]); }); }
    const g = raw(pos), nn = g.attributes.normal, v = new T.Vector3(); for(let i = 0; i < nn.count; i++){ v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]).normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
    let i = 0; p.surf('none').fin('satin').add(g, () => tag[i++ % tag.length], M(0, x.o.centre ? 0 : r, 0)); p.end(); return {r, centre: [0, x.o.centre ? 0 : r, 0]}; });
});
// 🗂️ FAMILY pd END
