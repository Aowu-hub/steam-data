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
  /* 3d-avt1: built like the real thing. b2 = the same builder with a named surface pen · own() = a boarded / tiled sheet with its own picture place · BX(size, colour, matrix) = a small board */
  const B2 = x.b, pen = n => { if(P.K.SURF && P.K.SURF.on) B2.surf(n || 'auto'); }, tn = (c, k) => shade(c, (k || 0.92) + R() * 0.16), Mt = (...a) => { const m = a.shift().clone(); a.forEach(q => m.multiply(q)); return m; };
  const paint = (g, fn, m) => B2.paint(g, fn, m ? x.mm(base, m) : base), sheet = (pos, uv) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g; };
  const horn = (pts, r0, r1, n, seg) => { const ts = seg || 8, g = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), ts, 1, n || 6, false), p = g.attributes.position, c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), rs = (n || 6) + 1, v = new T.Vector3(); for(let i = 0; i <= ts; i++){ const o = c.getPointAt(i / ts), r = r0 + (r1 - r0) * i / ts; for(let j = 0; j < rs; j++){ v.fromBufferAttribute(p, i * rs + j).sub(o).setLength(r).add(o); p.setXYZ(i * rs + j, v.x, v.y, v.z); } } return g; };
  /* 🪵 stilts: eight-sided teak posts with a collar, each on a cut stone foot; beams run through under the floor and stick out at the ends */
  const px = home ? [-W / 2 + 0.12, -W / 6, W / 6, W / 2 - 0.12] : [-W / 2 + 0.12, 0, W / 2 - 0.12], pz = [-D / 2 + 0.12, D / 2 - 0.12, D / 2 + PORCH - 0.1];
  for(const x1 of px) for(const z of pz){ const jx = (R() - 0.5) * 0.03, X = x1 + jx; pen('teak'); b.add(cyl(0.078 * s, 0.092 * s, F - 0.04, 8), tn(POST), M(X, F / 2 - 0.02, z)); b.add(cyl(0.1 * s, 0.1 * s, 0.05 * s, 8), shade(POST, 0.8), M(X, F - 0.2 * s, z));
    pen('stone'); b.add(cyl(0.12 * s, 0.17 * s, 0.13 * s, 8), tn('#A9A296'), M(X, 0.035 * s, z, 0, R(), 0)); }
  pen('teak'); for(const x1 of px){ const cut = Math.abs(x1 - (home ? W * 0.22 : 0)) < 0.42 * s ? 0.2 * s : 0; b.add(box(0.09 * s, 0.11 * s, D + PORCH + 0.16 * s - cut), tn(DECK_DK), M(x1, F - 0.062 * s, PORCH / 2 - cut / 2)); }   /* no beam end over the steps */ for(const z of pz) b.add(box(W + 0.24 * s, 0.09 * s, 0.08 * s), tn(DECK_DK), M(0, F - 0.13 * s, z + 0.09 * s));
  for(const sd of [-1, 1]) for(const z of [pz[1], pz[2]]) if(!(home && sd < 0 && z === pz[1])) b.add(box(0.05 * s, 0.42 * s, 0.05 * s), DECK_DK, M(sd * (W / 2 - 0.27 * s), F - 0.29 * s, z, 0, 0, sd * 0.78));   /* knee braces: foot on the post, head under the beam end */
  /* floor, then the porch: loose boards with gaps, every one its own tone */
  b.add(box(W + 0.16, 0.1, D + 0.05), DECK, M(0, F, 0), 0.02); { const n = home ? 8 : 5, d = (PORCH + 0.03) / n; for(let k = 0; k < n; k++) b.add(box(W + 0.16 + (R() - 0.5) * 0.03, 0.055, d - 0.018), tn(DECK, 0.86), M(0, F + 0.0225, D / 2 + 0.03 + (k + 0.5) * d)); }
  b.add(box(W + 0.2, 0.075, 0.05), TRIM, M(0, F - 0.035, D / 2 + PORCH + 0.055));   /* fascia */
  /* walls lean in (a real ruean thai does): boarded sheets between posts and rails (ฝาปะกน). wp(side, u −1…1 across, v 0…1 up, out) = the matrix of a board lying on that wall */
  const lean = 0.94, wall = new T.CylinderGeometry(Math.SQRT1_2 * lean, Math.SQRT1_2, 1, 4, 1); wall.rotateY(Math.PI / 4); pen('teak');
  b.add(wall, WALL, M(0, F + 0.05 + WH / 2, 0, 0, 0, 0, W, WH, D), 0.02);
  const R4 = (ax, a) => ax === 'y' ? M(0, 0, 0, 0, a, 0) : ax === 'x' ? M(0, 0, 0, a, 0, 0) : M(0, 0, 0, 0, 0, a);
  const wp = (sd, u, v, out, turn) => { const wide = sd % 2 ? D : W, deep = sd % 2 ? W : D, k = 1 - (1 - lean) * v, ry = [0, Math.PI / 2, Math.PI, -Math.PI / 2][sd]; return Mt(M(0, F + 0.05 + v * WH, 0), R4('y', ry), M(u * wide / 2 * k, 0, deep / 2 * k + (out || 0)), R4('x', -Math.atan((1 - lean) * deep / 2 / WH)), R4('z', turn || 0)); };
  const slant = (sd, u) => Math.atan(u * (1 - lean) * (sd % 2 ? D : W) / 2 / WH), WL = WH / Math.cos(0.05);
  for(let sd = 0; sd < 4; sd++){ const wide = sd % 2 ? D : W, n = sd % 2 ? 3 : home ? 6 : 4, skip = sd === 0; pen('teak');
    for(const [v, h] of [[0.035, 0.085], [0.42, 0.05], [0.965, 0.08]]) if(!(skip && v === 0.42)) b.add(box(wide * (1 - (1 - lean) * v) + 0.03, h * s, 0.035), v === 0.42 ? tn(WALL_DK) : TRIM, wp(sd, 0, v, 0.012));
    for(let k = 1; k < n; k++){ const u = -1 + 2 * k / n; b.add(box(0.05 * s, WL, 0.03), tn(WALL_DK), wp(sd, u, 0.5, 0.01, slant(sd, u))); }
    if(!skip) for(let k = 0; k < n; k++){ const u = -1 + 2 * (k + 0.5) / n, w = wide / n - 0.14 * s; b.add(box(w, WH * 0.27, 0.02), tn(WALL, 0.98), wp(sd, u, 0.23, 0.008)); b.add(box(w, WH * 0.4, 0.02), tn(WALL, 0.98), wp(sd, u, 0.69, 0.008)); } }
  for(const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]){ const g = box(0.1 * s, WL, 0.1 * s); b.add(g, tn(POST), M(sx * W / 2 * 0.97, F + 0.05 + WH / 2, sz * D / 2 * 0.97, -sz * Math.atan((1 - lean) * D / 2 / WH), 0, sx * Math.atan((1 - lean) * W / 2 / WH))); }
  /* front: a two-leaf door in a deep frame, windows with bars, a carved sill and open slat shutters */
  const dx = home ? -W * 0.12 : 0, dw = 0.52 * s, dh = 0.86 * s, fr = (x1, w, y0, h) => { const v = y => y / WH; pen('none'); b.add(box(w, h, 0.02), '#2A1910', wp(0, x1 * 2 / W, v(y0 + h / 2), 0.012)); pen('teak'); for(const e of [-1, 1]) b.add(box(0.06 * s, h + 0.05 * s, 0.075), TRIM, wp(0, (x1 + e * (w / 2 + 0.02 * s)) * 2 / W, v(y0 + h / 2), 0.03)); b.add(box(w + 0.2 * s, 0.07 * s, 0.1), TRIM, wp(0, x1 * 2 / W, v(y0 + h + 0.03 * s), 0.035)); };
  fr(dx, dw, 0.01, dh); for(const e of [-1, 1]){ const lf = m => Mt(wp(0, (dx + e * dw / 2) * 2 / W, dh / 2 / WH, 0.05), R4('y', e * (e > 0 ? 0.42 : 0.12)), m), w = dw / 2 - 0.01; pen('teak'); b.add(box(w, dh - 0.02, 0.03), tn('#A5693A'), lf(M(-e * w / 2, 0, 0))); for(const [y, h] of [[0.2, 0.3], [-0.21, 0.32]]) b.add(box(w - 0.09 * s, h * s, 0.018), tn('#BC8049'), lf(M(-e * w / 2, y * s, 0.018))); pen('brass'); b.add(cyl(0.022 * s, 0.022 * s, 0.03, 8), GOLD, lf(M(-e * (w - 0.04 * s), -0.02, 0.03, Math.PI / 2, 0, 0))); }
  b.add(box(dw + 0.22 * s, 0.05 * s, 0.12), shade(DECK, 0.8), M(dx, F + 0.07, D / 2 + 0.05));   /* the high threshold you step over */
  const win = (sd, x1) => { const half = (sd % 2 ? D : W) / 2, y0 = 0.42 * s, w = 0.42 * s, h = 0.42 * s, q = (dx1, y, out, m) => m ? Mt(wp(sd, (x1 + dx1) / half, y / WH, out), m) : wp(sd, (x1 + dx1) / half, y / WH, out); pen('none'); b.add(box(w, h, 0.02), '#2A1910', q(0, y0 + h / 2, 0.014)); pen('teak');
    for(const e of [-1, 1]) b.add(box(0.05 * s, h + 0.08 * s, 0.07), TRIM, q(e * (w / 2 + 0.015 * s), y0 + h / 2, 0.03)); b.add(box(w + 0.18 * s, 0.055 * s, 0.09), TRIM, q(0, y0 + h + 0.03 * s, 0.035)); b.add(box(w + 0.24 * s, 0.05 * s, 0.15), shade(DECK, 0.9), q(0, y0 - 0.02 * s, 0.06));
    for(let k = -1; k < 2; k++) b.add(cyl(0.012 * s, 0.012 * s, h, 6), DECK, q(k * w * 0.27, y0 + h / 2, 0.035)); b.add(box(w + 0.06 * s, 0.2 * s, 0.035), tn('#B57C46'), q(0, y0 - 0.16 * s, 0.02));
    for(let k = -1; k < 2; k++) b.add(box(0.075 * s, 0.075 * s, 0.03), tn(WALL_DK), q(k * w * 0.32, y0 - 0.16 * s, 0.035, R4('z', Math.PI / 4)));   /* diamonds under the window */
    for(const e of [-1, 1]){ const lw = w / 2 + 0.01, op = R4('y', e * -0.62), lf = (a, y, o, r) => { const m = Mt(q(e * (w / 2 + 0.035 * s), y0 + h / 2, 0.05), op, M(e * a, y, o)); return r ? Mt(m, r) : m; }; for(let k = 0; k < 3; k++) b.add(box(lw / 3 - 0.008, h, 0.024), tn('#B2743F'), lf((k + 0.5) * lw / 3, 0, 0)); for(const y of [-0.13, 0.13]) b.add(box(lw, 0.04 * s, 0.02), TRIM, lf(lw / 2, y * s, 0.02)); } };
  for(const x1 of home ? [W * 0.26] : [-W * 0.3, W * 0.3]) win(0, x1); if(home) win(3, 0);
  /* 🏯 roof: two curved slopes of real clay tiles (every tile a pointed tongue on the row below), a boarded underside, ridge caps · carved gables · curling bargeboards with ngao horns */
  const top = F + 0.05 + WH, hR = (home ? 1.25 : 1.1) * s, ez = D / 2 + 0.42 * s, ey = top - 0.22 * s, ov = 0.38 * s, RH = top + hR - ey, RL = W + ov * 2;
  const prof = t => [ez * t, ey + RH * (0.78 * (1 - t) + 0.22 * Math.pow(Math.max(0, 1 - t), 2.6))], arcL = []; { let l = 0, q = prof(0); for(let i = 0; i <= 40; i++){ const r = prof(i / 40); l += Math.hypot(r[0] - q[0], r[1] - q[1]); arcL.push(l); q = r; } }
  const SL = arcL[40], atL = l => { let i = 0; while(i < 39 && arcL[i + 1] < l) i++; const t = Math.max(0, Math.min(1.04, (i + (l - arcL[i]) / (arcL[i + 1] - arcL[i])) / 40)); return prof(t); };
  const NC = home ? 8 : 7, cH = SL / NC, nT = Math.round(RL / (0.19 * s)), tW = RL / nT, lipH = 0.032 * s;
  for(const sd of [1, -1]){ const pos = [], uv = [], cols = [], LP = [], LU = [], lc = [], C = new T.Color(ROOF), c2 = new T.Color(); for(let c = 0; c < NC; c++){ const l0 = Math.max(0, (c - 0.32) * cH), lv = (c + 0.77) * cH, l1 = (c + 1.02) * cH, odd = c % 2, up = (l, h) => { const [z, y] = atL(l), [z2, y2] = atL(l + 0.02), dz = z2 - z, dy = y2 - y, L = Math.hypot(dz, dy) || 1; return [z - dy / L * h, y + dz / L * h]; }, a0 = up(l0, 0.012), av = up(lv, 0.012 + lipH * 0.85), a1 = up(l1, 0.012 + lipH), b1 = up(lv, -0.01), b2 = up(l1, 0.0);
      const row = 1 + c % 4, pt = (X, q) => [sd * X, q[1], sd * q[0]], U = X => X / tW / 6 + 1 / 12, V0 = -(row * 0.2 - (c ? 0.064 : 0)), Vv = -(row * 0.2 + 0.154), Vl = -(row * 0.2 + 0.196);
      for(let k = odd ? -1 : 0; k < nT; k++){ const x0 = (k + odd * 0.5) * tW, xa = Math.max(0, x0), xb = Math.min(RL, x0 + tW), xm = x0 + tW / 2; if(xb <= xa) continue; const cl = xm < 0 ? 0 : xm > RL ? RL : xm, h = R(), e = X => X - RL / 2, tip = xm >= 0 && xm <= RL ? a1 : null;
        const add = (A, f, col) => { for(const [X, q, vv] of A){ (f ? LP : pos).push(...pt(e(X), q)); (f ? LU : uv).push(U(X), vv); } (f ? lc : cols).push(col); }; c2.copy(C).multiplyScalar(0.86 + h * 0.26); if(h > 0.93) c2.lerp(new T.Color('#7C6A46'), 0.4); const k0 = c2.clone(), dk = c2.clone().multiplyScalar(0.55), ya = xa === x0 ? av : a1, yb = xb === x0 + tW ? av : a1, va = xa === x0 ? Vv : Vl, vb = xb === x0 + tW ? Vv : Vl, ba = xa === x0 ? b1 : b2, bb = xb === x0 + tW ? b1 : b2;
        add([[xa, a0, V0], [xa, ya, va], [xb, yb, vb]], 0, k0); add([[xa, a0, V0], [xb, yb, vb], [xb, a0, V0]], 0, k0); if(tip) add([[xa, ya, va], [cl, a1, Vl], [xb, yb, vb]], 0, k0);
        for(const [p, q, bp, bq, vp, vq] of tip ? [[xa, cl, ba, b2, ya, a1], [cl, xb, b2, bb, a1, yb]] : [[xa, xb, ba, bb, ya, yb]]){ add([[p, vp, 0], [p, bp, -0.03], [q, bq, -0.03]], 1, dk); add([[p, vp, 0], [q, bq, -0.03], [q, vq, 0]], 1, dk); } } }
    if(P.K.SURF && P.K.SURF.on) B2.surf('rooftile', {uv: 'own'}); paint(sheet(pos, uv), f => cols[f]); pen('none'); paint(sheet(LP, LU), f => lc[f]);
    pen('planks'); const N = 5, up = [], uu = []; for(let i = 0; i < N; i++){ const p = atL(SL * i / N), q = atL(SL * (i + 1) / N), h = 0.035; const v = (X, r) => [sd * X, r[1] - h, sd * (r[0] - (r[0] ? 0.02 : 0))]; const A = v(-RL / 2, p), Bq = v(RL / 2, p), Cq = v(RL / 2, q), Dq = v(-RL / 2, q); up.push(...A, ...Bq, ...Cq, ...A, ...Cq, ...Dq); for(let j = 0; j < 6; j++) uu.push(0, 0); } b.add(sheet(up, uu), shade('#A9784A', 0.8));
    pen('teak'); const E = atL(SL * 0.985), rfN = home ? 9 : 7; b.add(box(RL + 0.02, 0.07 * s, 0.045), TRIM, M(0, E[1] - 0.05 * s, sd * (E[0] - 0.01)));   /* eave board */ const q0 = atL(SL * 0.7), an = Math.atan2(q0[1] - E[1], E[0] - q0[0]); for(let k = 0; k < rfN; k++) b.add(box(0.05 * s, 0.05 * s, Math.hypot(E[0] - q0[0], q0[1] - E[1])), DECK_DK, M(-W / 2 + 0.04 + k * (W - 0.08) / (rfN - 1), (E[1] + q0[1]) / 2 - 0.07 * s, sd * (E[0] + q0[0]) / 2, sd * an, 0, 0));   /* rafter tails */
    for(const x1 of sd > 0 ? [-W / 2, W / 2] : px){ const w0 = D / 2 * 0.97; b.add(horn([[x1, top - 0.62 * s, sd * w0], [x1, top - 0.5 * s, sd * (w0 + 0.12 * s)], [x1, top - 0.34 * s, sd * (w0 + 0.2 * s)], [x1, E[1] - 0.06 * s, sd * (E[0] - 0.08 * s)]], 0.02 * s, 0.034 * s, 4, 6), TRIM); } }   /* carved eave brackets (ทวย) */
  pen('clay'); { const n = Math.round(RL / (0.26 * s)); for(let k = 0; k < n; k++){ const w = RL / n; b.add(cyl(0.072 * s, 0.086 * s, w + 0.03, 8), tn(ROOF_DK, 0.9), M(-RL / 2 + (k + 0.5) * w, top + hR + 0.012, 0, 0, 0, Math.PI / 2)); } }
  const tri = new T.Shape(), gy = z => { const t = Math.min(1, Math.abs(z) / ez); return prof(t)[1] - 0.05; }; tri.moveTo(-D / 2 - 0.04, top - 0.02); for(let i = -6; i <= 6; i++) tri.lineTo((D / 2 + 0.04) * i / 6, Math.max(top - 0.02, gy((D / 2 + 0.04) * i / 6))); tri.lineTo(D / 2 + 0.04, top - 0.02);
  for(const sx of [-1, 1]){ const tg = new T.ExtrudeGeometry(tri, {depth: 0.05, bevelEnabled: false}), gx = sx * (W / 2 + 0.005); tg.rotateY(-Math.PI / 2); pen('teak'); b.add(tg, shade(WALL, 0.86), M(gx + 0.025, 0, 0));
    /* gable: a sunburst of boards over a carved beam, a round vent with a gold ring */
    const cy0 = top + 0.13 * s, rib = (a, l0, l1, w, c) => { const cz = Math.sin(a), cy = Math.cos(a); b.add(box(0.03, l1 - l0, w), c, Mt(M(gx + sx * 0.03, cy0 + cy * (l0 + l1) / 2, cz * (l0 + l1) / 2), R4('x', a))); }; for(let k = -4; k <= 4; k++){ const a = k * 0.33; let l = 0.2; while(l < 2 && cy0 + Math.cos(a) * (l + 0.03) < gy(Math.sin(a) * (l + 0.03)) - 0.06 && Math.abs(Math.sin(a) * l) < D / 2 - 0.04) l += 0.02; if(l > 0.3 * s) rib(a, 0.16 * s, l, 0.05 * s, k % 2 ? tn('#C08A4C') : tn('#D6A45E')); }
    b.add(box(0.07, 0.09 * s, D + 0.12), TRIM, M(gx + sx * 0.02, top + 0.02, 0)); pen('none'); b.add(cyl(0.1 * s, 0.1 * s, 0.05, 14), '#2A1910', M(gx + sx * 0.025, cy0 + 0.02 * s, 0, 0, 0, Math.PI / 2)); pen('gold'); b.add(new T.TorusGeometry(0.115 * s, 0.02 * s, 4, 14), GOLD, M(gx + sx * 0.05, cy0 + 0.02 * s, 0, 0, Math.PI / 2, 0));
    /* bargeboard: one curved board per slope with a waved lower edge */
    const xo = sx * (W / 2 + ov + 0.02); for(const sd of [-1, 1]){ const S1 = new T.Shape(), N = 14, dn = []; for(let i = 0; i <= N; i++){ const [z, y] = atL(SL * i / N * 1.01); (i ? S1.lineTo(z, y + 0.075 * s) : S1.moveTo(z, y + 0.075 * s)); dn.push([z, y - (0.07 + (i % 2 ? 0.025 : 0)) * s]); } dn.reverse().forEach(q => S1.lineTo(q[0], q[1])); const g = new T.ExtrudeGeometry(S1, {depth: 0.05, bevelEnabled: false}); g.translate(0, 0, -0.025); g.rotateY(sd > 0 ? -Math.PI / 2 : Math.PI / 2); pen('gold'); b.add(g, GOLD, M(xo, 0, 0));
      const [z, y] = atL(SL); b.add(horn([[xo, y - 0.02, sd * (z - 0.02)], [xo, y + 0.0, sd * (z + 0.09 * s)], [xo, y + 0.1 * s, sd * (z + 0.16 * s)], [xo, y + 0.24 * s, sd * (z + 0.12 * s)]], 0.055 * s, 0.012 * s, 5, 8), GOLD); }   /* hang hong tails */
    b.add(horn([[xo, top + hR + 0.02, 0], [xo + sx * 0.05 * s, top + hR + 0.24 * s, 0], [xo + sx * 0.02 * s, top + hR + 0.42 * s, 0], [xo - sx * 0.09 * s, top + hR + 0.52 * s, 0], [xo - sx * 0.16 * s, top + hR + 0.46 * s, 0]], 0.062 * s, 0.014 * s, 6, 11), GOLD); }   /* ngao horn */
  /* porch rail: turned balusters between two rails, lotus-bud posts (open where the steps come up) */
  const ry = F + 0.05, rz = D / 2 + PORCH - 0.04, gap = 0.36 * s, sx0 = home ? W * 0.22 : 0, bal = new T.LatheGeometry([[0.016, 0], [0.027, 0.07], [0.014, 0.14], [0.027, 0.2], [0.016, 0.28]].map(q => new T.Vector2(...q)), 5), bud = new T.LatheGeometry([[0.03, 0], [0.045, 0.02], [0.05, 0.05], [0.03, 0.09], [0, 0.13]].map(q => new T.Vector2(...q)), 6); pen('teak');
  const newel = (x1, z) => { b.add(box(0.08, 0.44, 0.08), tn(POST), M(x1, ry + 0.2, z)); b.add(bud, shade(GOLD, 0.9), M(x1, ry + 0.41, z)); };
  const railRun = (x0, x1, z0, z1) => { const l = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(l / 0.18)), al = Math.abs(x1 - x0) > Math.abs(z1 - z0); for(let k = 0; k < n; k++){ const u = (k + 0.5) / n; b.add(bal, tn(DECK), M(x0 + (x1 - x0) * u, ry + 0.06, z0 + (z1 - z0) * u)); }
    for(const [y, h, w] of [[0.045, 0.045, 0.05], [0.36, 0.045, 0.075]]) b.add(box(al ? l : w, h, al ? w : l), y > 0.1 ? DECK : DECK_DK, M((x0 + x1) / 2, ry + y, (z0 + z1) / 2)); };
  railRun(-W / 2 - 0.04, sx0 - gap, rz, rz); railRun(sx0 + gap, W / 2 + 0.04, rz, rz); for(const sd of [-1, 1]) railRun(sd * (W / 2 + 0.04), sd * (W / 2 + 0.04), D / 2 + 0.05, rz);
  for(const x1 of [-W / 2 - 0.04, sx0 - gap, sx0 + gap, W / 2 + 0.04]) newel(x1, rz);
  /* steps: thick treads let into two stringers, a flat stone at the foot */
  const nS = 4, run = 0.26 * s; for(let k = 0; k < nS; k++){ const y = F - (k + 1) * F / (nS + 0.6); b.add(P.bev(gap * 2 - 0.08, 0.065, 0.24 * s, 0.014), tn(DECK), M(sx0, y, rz + 0.18 + k * run)); }
  for(const sd of [-1, 1]){ const x = sx0 + sd * (gap - 0.02), z0 = rz + 0.04, z1 = rz + 0.18 + nS * run, len = Math.hypot(z1 - z0, F), an = Math.atan2(F, z1 - z0);
    b.add(box(0.06, 0.14, len), DECK_DK, M(x, F / 2 - 0.02, (z0 + z1) / 2, an, 0, 0)); }
  pen('');
  /* 🏺 life props: rain jar by the steps (every house) */
  const jar = lathe([[0, 0], [0.15, 0.01], [0.21, 0.12], [0.22, 0.24], [0.17, 0.4], [0.12, 0.45], [0.13, 0.48], [0, 0.48]], 14);
  b.add(jar, '#7A4A2A', M(sx0 + gap + 0.35, 0, rz + 0.55, 0, R(), 0, s, s, s)); b.add(cyl(0.135 * s, 0.135 * s, 0.025, 16), '#5A3A22', M(sx0 + gap + 0.35, 0.49 * s, rz + 0.55));
  if(home){   /* 🧺 Grandma's home: hammock under the floor · pots of herbs on the porch · laundry pole · shoes at the steps · lantern · a stool */
    const hx0 = -W / 2 + 0.12, hx1 = -W / 6, hz = D / 2 - 0.12, pts = []; for(let k = 0; k <= 10; k++){ const u = k / 10; pts.push([hx0 + (hx1 - hx0) * u, F - 0.25 - Math.sin(u * Math.PI) * 0.42, hz]); }
    b.add(horn(pts, 0.07, 0.07, 6, 12), '#3F8FB0'); for(let k = 0; k <= 10; k += 2) b.add(tube([pts[k], [pts[k][0], pts[k][1] - 0.03, pts[k][2] + 0.05]], 0.012, 3), '#D9C24E');
    for(let k = 0; k < 3; k++){ const x = W / 2 - 0.25 - k * 0.32, pz2 = D / 2 + PORCH - 0.2; b.add(lathe([[0, 0], [0.08, 0], [0.1, 0.12], [0.11, 0.14], [0, 0.14]], 14), ['#B5603A', '#A8543A', '#C06A40'][k], M(x, F + 0.05, pz2));
      for(let n = 0; n < 5; n++){ const an = n * 1.26 + k; b.add(new T.IcosahedronGeometry(1, 0), ['#4FAF5A', '#3E9A4C', '#6CC04A'][(n + k) % 3], M(x + Math.cos(an) * 0.05, F + 0.25 + (n % 2) * 0.05, pz2 + Math.sin(an) * 0.05, 0, an, 0, 0.07, 0.09, 0.05)); } }
    const lx = W / 2 + 0.9, lz = D / 2 + 0.4; for(const dz of [-0.7, 0.7]) b.add(cyl(0.035, 0.04, 1.5, 8), POST, M(lx, 0.75, lz + dz));
    b.add(cyl(0.02, 0.02, 1.5, 6), '#B89A62', M(lx, 1.46, lz, Math.PI / 2, 0, 0));
    [['#E2533C', 0.32, 0.3], ['#F7F1E0', 0.28, 0.34], ['#3A8FB7', 0.3, 0.26]].forEach(([c, w, h], k) => b.add(box(0.025, h, w), c, M(lx, 1.44 - h / 2, lz - 0.45 + k * 0.42, 0, 0, (k - 1) * 0.06)));
    for(const sd of [-1, 1]) b.add(lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0, 0.03]], 10), sd > 0 ? '#E2533C' : '#3A8FB7', M(sx0 + sd * 0.12 - 0.5, 0.0, rz + 0.25 + nS * run, 0, 0.4 * sd, 0, 1, 1, 2));
    const LX = 0.12 * s; b.add(tube([[LX, F + 0.05 + WH - 0.17 * s, D / 2 + 0.3], [LX, F + 0.05 + WH - 0.25, D / 2 + 0.3]], 0.008, 4), '#3A2418');
    b.add(lathe([[0, 0], [0.07, 0.02], [0.09, 0.1], [0.07, 0.2], [0, 0.22]], 14), '#E8553E', M(LX, F + 0.05 + WH - 0.48, D / 2 + 0.3)); b.add(cyl(0.035, 0.035, 0.03, 10), GOLD, M(LX, F + 0.05 + WH - 0.25, D / 2 + 0.3));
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
  /* 🍵 3d-il2a Japanese helpers (Island 2 Cherry Mountain): a curved hip roof (sori: concave slopes + lifted eave corners) with tile-row stripes painted per vertex in the prop's own frame */
  const JP = {PLA: '#EDE3CF', SHOJI: '#F1E8D6', POST: '#4E3424', BEAM: '#5E4430', WOOD: '#7A5A40', DECK: '#8E6E50', DECK_D: '#6E5238', STONE: '#A39C90', STONE_D: '#857E74',
    ROOF: '#4A546B', ROOF_L: '#66728C', ROOF_D: '#394155', NOREN: '#2E3E6E', RED: '#C33A3A', RED_D: '#8E2A2A', CREAM: '#F0E4CA', PINK: '#E7A2B4', GOLD: '#C9A55A'};
  /* roof(x, o): o = {w, d, y (eave height), h (rise), rl (ridge length, ≤ w − d for a hip), ov, lift (corner sori), thk, n (rows across), tile (stripe width), at (x.M frame)}
     returns the ridge height. Each slope = a nu × nv grid top + underside + eave lip, painted dark / light tile rows across the slope. */
  function roof(x, o){ const T = P.T, at = o.at || x.M(), inv = at.clone().invert(), v3 = new T.Vector3(), w2 = o.w / 2, d2 = o.d / 2, r2 = (o.rl == null ? Math.max(0, o.w - o.d) : o.rl) / 2, H = o.h, thk = o.thk || 0.09, lift = o.lift == null ? 0.14 : o.lift, tile = o.tile || 0.16;
    const NU = 5, NV = o.n || 12, A = new T.Color(o.col || JP.ROOF), B = new T.Color(o.colL || JP.ROOF_L), Dk = new T.Color(JP.ROOF_D), cc = new T.Color();
    /* slope k: 0 front (+z) · 1 back · 2 right (+x) · 3 left. eave edge from e0 → e1, ridge edge from r0 → r1 (ridge ends collapse to a point on the hip ends when r2 = 0) */
    const S = [[[-w2, d2], [w2, d2], [-r2, 0], [r2, 0]], [[w2, -d2], [-w2, -d2], [r2, 0], [-r2, 0]], [[w2, d2], [w2, -d2], [r2, 0], [r2, 0]], [[-w2, -d2], [-w2, d2], [-r2, 0], [-r2, 0]]];
    const pt = (s, u, v) => { const [e0, e1, q0, q1] = s, ex = e0[0] + (e1[0] - e0[0]) * v, ez = e0[1] + (e1[1] - e0[1]) * v, rx = q0[0] + (q1[0] - q0[0]) * v, rz = q0[1] + (q1[1] - q0[1]) * v;
      const sv = Math.abs(v * 2 - 1), y = o.y + H * Math.pow(1 - u, 1.35) + lift * Math.pow(sv, 3) * Math.pow(u, 2);   /* u 0 ridge → 1 eave: concave sag + the corners curl up */
      return [rx + (ex - rx) * u, y, rz + (ez - rz) * u]; };
    S.forEach((s, k) => { const pos = [], idx = [], nT = (NU + 1) * (NV + 1);
      for(const side of [0, 1]) for(let i = 0; i <= NU; i++) for(let j = 0; j <= NV; j++){ const p = pt(s, i / NU, j / NV); pos.push(p[0], p[1] - side * thk, p[2]); }
      const id = (side, i, j) => side * nT + i * (NV + 1) + j;
      for(let i = 0; i < NU; i++) for(let j = 0; j < NV; j++){ const a = id(0, i, j), b2 = id(0, i + 1, j), c = id(0, i + 1, j + 1), d = id(0, i, j + 1); idx.push(a, b2, c, a, c, d);
        const a1 = id(1, i, j), b1 = id(1, i + 1, j), c1 = id(1, i + 1, j + 1), d1 = id(1, i, j + 1); idx.push(a1, c1, b1, a1, d1, c1); }
      for(let j = 0; j < NV; j++){ const a = id(0, NU, j), b2 = id(0, NU, j + 1), c = id(1, NU, j + 1), d = id(1, NU, j); idx.push(a, d, c, a, c, b2); }   /* eave lip */
      for(const [jj, fl] of [[0, 0], [NV, 1]]) for(let i = 0; i < NU; i++){ const a = id(0, i, jj), b2 = id(0, i + 1, jj), c = id(1, i + 1, jj), d = id(1, i, jj); if(fl) idx.push(a, b2, c, a, c, d); else idx.push(a, c, b2, a, d, c); }   /* hip edges */
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const flip = k === 1 || k === 3;
      if(o.ends && k < 2){ const ne = Math.round(o.w / tile), cg = new T.CylinderGeometry(0.05, 0.05, 0.05, 8); cg.rotateX(Math.PI / 2);   /* 🔘 nokigawara: round tile ends along the long eaves */
        for(let j = 0; j <= ne; j++){ const p = pt(s, 1, (j + 0.5) / (ne + 1)), sz = k ? -1 : 1; x.b.add(cg, o.colL || JP.ROOF_L, x.mm(at, P.M0(p[0], p[1] - thk * 0.45, p[2] + sz * 0.02))); } }
      x.b.paintV(g, (px, py, pz, nx, ny) => { v3.set(px, py, pz).applyMatrix4(inv); const along = k < 2 ? v3.x : v3.z, st = Math.floor((along + 50) / tile) % 2;
        cc.copy(st ? A : B); if(ny < 0.2) cc.copy(Dk); const ey = Math.max(0, 1 - (v3.y - o.y) / 0.12); if(ey > 0 && ny >= 0.2) cc.lerp(Dk, 0.35 * ey); return cc.clone(); }, at); });
    return o.y + H; }
  /* 🍵 hs-teahouse1 — Obaa Hana's tea house on Petal Harbor (Island 2, Avateer av-farm6p §2): stone footing · raised floor · engawa veranda along the front · shōji front with kumiko grid
     · cream plaster sides with dark posts · guest-room wing (+x) with a round window · dark slate hip roof with a small gable on top (irimoya), curled eave corners
     · indigo noren with Hana's petal crest · 🌂 red nodate-gasa + red-cloth bench (parts umbrella / bench) · two red chōchin (part lanterns) · stone lantern (part toro).
     Front (+z) faces the harbour. info = {door, floor, engawa, stand (sit-for-tea spot by the bench), kneel (Hana pours on the engawa), cup} in own metres. */
  P.add('hs-teahouse1', {name: "Hana's tea house: engawa, shoji, guest room, parasol", tags: 'house teahouse chaya japan tea hana engawa noren harbor island2 home rest', kind: 'building', size: [6.93, 5.43, 3.56], story: 'Petal Harbor: tea with Hana, rest + save', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const T = P.T, {b, V} = x, M = (...a) => x.M(...a), R = rnd(31 + (x.o.seed || 1) * 7), box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 8);
    const {bev, wear, tone, lathe} = P;
    const W = 3.5, D = 2.6, X0 = -2.45, Z0 = -1.55, F = 0.5, WH = 1.6, EG = 0.72;   /* main hall x X0..X0+W, z Z0..Z0+D · floor F · wall height WH · engawa depth EG */
    const AX0 = X0 + W, AW = 1.75, AD = 2.1, AF = F;   /* 🛏️ guest-room wing, set back */
    const mx = X0 + W / 2, mz = Z0 + D / 2, fz = Z0 + D, top = F + WH;
    /* 🪨 footing: stone band under both rooms (painted grime + moss on the shady side) */
    b.paintV(bev(W + 0.12, F - 0.04, D + 0.12, 0.05), wear(JP.STONE, {foot: 0.2, top: 0.1, story: x.story === undefined ? 'moss' : x.story, storyH: 0.3, speck: 0.08}), M(mx, (F - 0.04) / 2, mz));
    b.paintV(bev(AW + 0.08, AF - 0.04, AD + 0.12, 0.05), wear(JP.STONE, {foot: 0.2, top: 0.1, story: x.story === undefined ? 'moss' : x.story, storyH: 0.3, speck: 0.08}), M(AX0 + AW / 2, (AF - 0.04) / 2, Z0 + AD / 2));
    b.add(box(W + 0.16, 0.06, D + 0.16), JP.BEAM, M(mx, F - 0.02, mz)); b.add(box(AW + 0.12, 0.06, AD + 0.16), JP.BEAM, M(AX0 + AW / 2, AF - 0.02, Z0 + AD / 2));   /* sill beam */
    /* 🧱 walls: plaster box + posts + head beam (nageshi) */
    b.paintV(box(W, WH, D), wear(JP.PLA, {foot: 0.12, top: 0, speck: 0.03, y0: F}), M(mx, F + WH / 2, mz));
    const AWH = WH - 0.25; b.paintV(box(AW, AWH, AD), wear(JP.PLA, {foot: 0.12, top: 0, speck: 0.03, y0: AF}), M(AX0 + AW / 2, AF + AWH / 2, Z0 + AD / 2));
    const post = (px, pz, h, y0) => b.add(box(0.12, h, 0.12), tone(JP.POST, (R() - 0.5) * 0.04), M(px, (y0 || F) + h / 2, pz));
    for(const px of [X0, X0 + W * 0.3, X0 + W * 0.7, X0 + W]) post(px, fz, WH);
    for(const px of [X0, X0 + W]) for(const pz of [Z0, Z0 + D / 2]) post(px, pz, WH);
    for(const px of [AX0 + AW]) for(const pz of [Z0, Z0 + AD]) post(px, pz, AWH, AF); post(AX0 + 0.06, Z0 + AD, AWH, AF);
    for(const [yy, hh] of [[top - 0.32, 0.09], [F + 0.34, 0.06]]){ b.add(box(W + 0.14, hh, 0.07), JP.BEAM, M(mx, yy, fz + 0.03)); b.add(box(0.07, hh, D + 0.14), JP.BEAM, M(X0 - 0.03, yy, mz)); b.add(box(W + 0.14, hh, 0.07), JP.BEAM, M(mx, yy, Z0 - 0.03)); }
    b.add(box(AW + 0.1, 0.08, 0.07), JP.BEAM, M(AX0 + AW / 2, AF + AWH - 0.28, Z0 + AD + 0.03)); b.add(box(0.07, 0.08, AD + 0.1), JP.BEAM, M(AX0 + AW + 0.03, AF + AWH - 0.28, Z0 + AD / 2));
    /* 🪟 shōji front: 3 bays, lower dark board (koshi-ita) + white paper with a kumiko grid; the middle bay is the door (slid open: dark inside + the noren) */
    const bays = [[X0, X0 + W * 0.3], [X0 + W * 0.3, X0 + W * 0.7], [X0 + W * 0.7, X0 + W]], sy0 = F + 0.37, sy1 = top - 0.36;
    bays.forEach(([a0, a1], k) => { const cx = (a0 + a1) / 2, bw = a1 - a0 - 0.12;
      if(k === 1){ b.add(box(bw * 0.62, sy1 - F - 0.04, 0.03), '#3A2A20', M(cx, (F + 0.02 + sy1) / 2, fz + 0.012));   /* open door: dark room */
        b.add(box(bw * 0.4, sy1 - F - 0.04, 0.03), JP.SHOJI, M(cx + bw * 0.3, (F + 0.02 + sy1) / 2, fz + 0.03)); for(let i = 1; i < 6; i++) b.add(box(bw * 0.4, 0.012, 0.012), JP.BEAM, M(cx + bw * 0.3, F + 0.02 + i * (sy1 - F) / 6, fz + 0.05));
        b.add(box(0.02, sy1 - F - 0.04, 0.012), JP.BEAM, M(cx + bw * 0.3, (F + 0.02 + sy1) / 2, fz + 0.05)); return; }
      b.add(box(bw, 0.34, 0.03), JP.WOOD, M(cx, F + 0.19, fz + 0.012)); b.add(box(bw, sy1 - sy0, 0.03), JP.SHOJI, M(cx, (sy0 + sy1) / 2, fz + 0.012));
      for(let i = 1; i < 4; i++) b.add(box(0.014, sy1 - sy0, 0.014), JP.BEAM, M(a0 + 0.06 + i * bw / 4, (sy0 + sy1) / 2, fz + 0.03));
      for(let i = 1; i < 5; i++) b.add(box(bw, 0.014, 0.014), JP.BEAM, M(cx, sy0 + i * (sy1 - sy0) / 5, fz + 0.03));
      b.add(box(0.03, sy1 - sy0, 0.02), JP.BEAM, M(cx, (sy0 + sy1) / 2, fz + 0.035)); });
    /* side window with wooden bars (left wall) + transom lattice band over the front (ranma) */
    b.add(box(0.03, 0.5, 0.8), '#3A2A20', M(X0 - 0.012, F + 0.95, mz - 0.2)); for(let i = 0; i < 6; i++) b.add(box(0.035, 0.5, 0.03), JP.WOOD, M(X0 - 0.03, F + 0.95, mz - 0.55 + i * 0.14));
    b.add(box(0.06, 0.05, 0.9), JP.BEAM, M(X0 - 0.04, F + 1.22, mz - 0.2)); b.add(box(0.06, 0.05, 0.9), JP.BEAM, M(X0 - 0.04, F + 0.68, mz - 0.2));
    for(let i = 0; i < 14; i++) b.add(box(0.02, 0.2, 0.012), JP.BEAM, M(X0 + 0.15 + i * (W - 0.3) / 13, top - 0.17, fz + 0.012));
    for(let i = 0; i < 4; i++) b.add(box(0.5, 1.0, 0.03), tone(JP.WOOD, (i % 2) * 0.03), M(mx - 0.9 + i * 0.52, F + 0.55, Z0 - 0.015));   /* back: wooden storm shutters (amado) */
    b.add(box(2.2, 0.06, 0.05), JP.BEAM, M(mx - 0.12, F + 1.07, Z0 - 0.03));
    /* ⭕ guest room: round window (marumado) with a shōji disc + grid, facing the harbour */
    const rwx = AX0 + AW / 2 + 0.05, rwy = AF + 0.8, rwz = Z0 + AD;
    { const ring = new T.TorusGeometry(0.33, 0.045, 6, 20); b.add(ring, JP.POST, M(rwx, rwy, rwz + 0.03)); const disc = new T.CircleGeometry(0.32, 20); b.add(disc, JP.SHOJI, M(rwx, rwy, rwz + 0.012));
      for(const dx of [-0.16, 0, 0.16]){ const hh = 2 * Math.sqrt(0.32 * 0.32 - dx * dx); b.add(box(0.014, hh, 0.012), JP.BEAM, M(rwx + dx, rwy, rwz + 0.022)); }
      for(const dy of [-0.16, 0, 0.16]){ const ww = 2 * Math.sqrt(0.32 * 0.32 - dy * dy); b.add(box(ww, 0.014, 0.012), JP.BEAM, M(rwx, rwy + dy, rwz + 0.022)); } }
    b.add(box(0.03, 0.42, 0.62), '#3A2A20', M(AX0 + AW + 0.012, AF + 0.75, Z0 + AD / 2)); for(let i = 0; i < 4; i++) b.add(box(0.035, 0.42, 0.03), JP.WOOD, M(AX0 + AW + 0.03, AF + 0.75, Z0 + AD / 2 - 0.24 + i * 0.16));
    /* 🪵 engawa veranda (front of the main hall): plank deck, front edge beam, short legs on stones, eave posts at the corners */
    const ez0 = fz, ez1 = fz + EG, ey = F - 0.08;
    b.add(box(W + 0.1, 0.06, EG), JP.DECK, M(mx, ey, (ez0 + ez1) / 2)); for(let i = 1; i < 12; i++) b.add(box(0.012, 0.004, EG), JP.DECK_D, M(X0 + i * W / 12, ey + 0.031, (ez0 + ez1) / 2));
    b.add(box(W + 0.14, 0.09, 0.08), JP.BEAM, M(mx, ey - 0.06, ez1 - 0.02));
    for(const px of [X0 + 0.05, X0 + W * 0.3, X0 + W * 0.7, X0 + W - 0.05]){ b.add(box(0.08, ey - 0.06, 0.08), JP.POST, M(px, (ey - 0.06) / 2 + 0.03, ez1 - 0.06)); b.paintV(bev(0.18, 0.06, 0.18, 0.03), wear(JP.STONE_D, {foot: 0.04, top: 0.1}), M(px, 0.03, ez1 - 0.06)); }
    const eaveY = top + 0.02;
    for(const px of [X0 + 0.05, X0 + W - 0.05]) b.add(box(0.1, eaveY - ey, 0.1), JP.POST, M(px, (ey + eaveY) / 2, ez1 - 0.06));
    b.add(box(W + 0.2, 0.1, 0.1), JP.BEAM, M(mx, eaveY + 0.03, ez1 - 0.06));   /* eave beam on the posts */
    /* 🪨 stepping stone (kutsunugi) before the door + a smaller one */
    b.paintV(bev(0.7, 0.2, 0.42, 0.07), wear(JP.STONE, {foot: 0.05, top: 0.15, speck: 0.08}), M(mx, 0.1, ez1 + 0.28, 0, 0.05, 0));
    b.paintV(bev(0.44, 0.1, 0.36, 0.05), wear(JP.STONE, {foot: 0.05, top: 0.15, speck: 0.08}), M(mx + 0.15, 0.05, ez1 + 0.78, 0, -0.2, 0));
    /* 🏯 roofs: main = hip + a small gable (irimoya) · wing = lower hip butting into the main hall's side */
    const rov = 0.55, ry = eaveY + 0.06, rw = W + rov * 2, rd = D + EG + rov * 1.4, rcz = Z0 + (D + EG) / 2 + rov * 0.15;
    const rl = rw - rd, ridge = roof(x, {w: rw, d: rd, y: ry, h: 1.05, rl, lift: 0.16, n: 16, tile: 0.17, ends: true, at: M(mx, 0, rcz)});   /* hip roof (yosemune) */
    /* ridge: tiled cap + raised oni end blocks */
    b.add(box(rl + 0.2, 0.14, 0.2), JP.ROOF_D, M(mx, ridge + 0.04, rcz)); b.add(cyl(0.07, 0.07, rl + 0.24, 8), JP.ROOF_L, M(mx, ridge + 0.13, rcz, 0, 0, Math.PI / 2));
    for(const sx of [-1, 1]){ b.add(bev(0.14, 0.3, 0.3, 0.04), JP.ROOF_D, M(mx + sx * (rl / 2 + 0.12), ridge + 0.14, rcz)); b.add(box(0.15, 0.06, 0.34), JP.ROOF_L, M(mx + sx * (rl / 2 + 0.12), ridge + 0.3, rcz)); }
    /* wing roof */
    const wrw = AW + 0.55, wrd = AD + 0.9, wry = AF + AWH + 0.05, wcx = AX0 + AW / 2 + 0.2;
    const wr = roof(x, {w: wrw, d: wrd, y: wry, h: 0.62, rl: 0.3, lift: 0.1, n: 10, tile: 0.17, ends: true, at: M(wcx, 0, Z0 + AD / 2)}); b.add(box(0.5, 0.09, 0.14), JP.ROOF_D, M(wcx, wr + 0.03, Z0 + AD / 2));
    /* 🟦 noren in the door: 3 indigo panels, Hana's white petal crest on the middle one */
    const nx = mx, nzz = fz + 0.07, ny1 = sy1 - 0.02, nh = 0.55;
    b.add(cyl(0.015, 0.015, W * 0.42, 6), JP.WOOD, M(nx, ny1 + 0.02, nzz, 0, 0, Math.PI / 2));
    for(const i of [-1, 0, 1]) b.add(box(W * 0.13, nh, 0.012), tone(JP.NOREN, i * 0.015), M(nx + i * W * 0.135, ny1 - nh / 2, nzz, 0.03 * i, 0, 0));
    b.add(new T.CircleGeometry(0.1, 14), JP.CREAM, M(nx, ny1 - 0.26, nzz + 0.008)); for(let i = 0; i < 5; i++){ const an = i * 1.2566; b.add(new T.CircleGeometry(0.035, 8), JP.PINK, M(nx + Math.cos(an) * 0.05, ny1 - 0.26 + Math.sin(an) * 0.05, nzz + 0.011)); }
    /* 🏮 two red chōchin under the eave beam */
    if(x.on('lanterns')) for(const px of [X0 + 0.45, X0 + W - 0.45]){ const lz = ez1 - 0.06, ly = eaveY - 0.12;
      b.add(cyl(0.006, 0.006, 0.17, 4), JP.BEAM, M(px, ly + 0.06, lz)); b.paintV(lathe([[0, 0], [0.07, 0.004], [0.1, 0.09], [0.1, 0.17], [0.07, 0.25], [0, 0.254]], 12), (vx, vy) => new T.Color(Math.floor((vy - (ly - 0.3)) / 0.03) % 2 ? JP.RED : JP.RED_D), M(px, ly - 0.3, lz));
      b.add(cyl(0.06, 0.06, 0.03, 10), '#2A2420', M(px, ly - 0.045, lz)); b.add(cyl(0.06, 0.06, 0.03, 10), '#2A2420', M(px, ly - 0.3, lz)); }
    /* 🌂 nodate-gasa + red-cloth bench (mōsen) on the yard in front of the wing */
    const ux = AX0 + AW / 2 + 0.3, uz = fz + EG + 0.75;
    if(x.on('bench')){ b.add(box(1.3, 0.07, 0.44), JP.WOOD, M(ux - 0.15, 0.4, uz + 0.05)); b.add(box(1.32, 0.02, 0.46), JP.RED, M(ux - 0.15, 0.445, uz + 0.05)); b.add(box(0.3, 0.012, 0.47), JP.RED_D, M(ux - 0.15 + 0.66, 0.445, uz + 0.05));
      for(const px of [-0.55, 0.55]) for(const pz of [-0.15, 0.15]) b.add(box(0.06, 0.37, 0.06), JP.POST, M(ux - 0.15 + px, 0.185, uz + 0.05 + pz));
      b.add(lathe([[0, 0], [0.035, 0], [0.04, 0.05], [0.042, 0.075], [0, 0.075]], 10), '#7E8C6A', M(ux - 0.4, 0.455, uz + 0.08)); b.add(lathe([[0, 0], [0.035, 0], [0.04, 0.05], [0.042, 0.075], [0, 0.075]], 10), '#7E8C6A', M(ux - 0.25, 0.455, uz + 0.02)); }   /* 🍵 two tea cups */
    if(x.on('umbrella')){ b.add(cyl(0.025, 0.03, 2.15, 6), JP.WOOD, M(ux + 0.55, 1.075, uz - 0.18));
      const can = new T.ConeGeometry(1.05, 0.42, 20, 2, true); b.paintV(can, (vx, vy, vz) => { const a = Math.atan2(vz - uz + 0.18, vx - ux - 0.55); return new T.Color(Math.floor((a + 7) / (Math.PI / 10)) % 2 ? JP.RED : tone(JP.RED, -0.05)); }, M(ux + 0.55, 2.2, uz - 0.18));
      const under = new T.ConeGeometry(1.03, 0.4, 20, 1, true); under.scale(1, 1, 1); under.index && under.setIndex([...under.index.array].reverse()); b.add(under, JP.RED_D, M(ux + 0.55, 2.19, uz - 0.18));
      b.add(cyl(0.05, 0.05, 0.08, 8), JP.WOOD, M(ux + 0.55, 2.43, uz - 0.18)); }
    /* 🏮 stone lantern (tōrō) by the left corner */
    if(x.on('toro')){ const tx = X0 - 0.45, tz = ez1 + 0.35, st = wear(JP.STONE, {foot: 0.1, top: 0.2, story: x.story === undefined ? 'moss' : x.story, storyH: 0.35, speck: 0.08});
      b.paintV(cyl(0.16, 0.2, 0.12, 6), st, M(tx, 0.06, tz)); b.paintV(cyl(0.07, 0.08, 0.5, 8), st, M(tx, 0.37, tz)); b.paintV(cyl(0.17, 0.12, 0.1, 6), st, M(tx, 0.67, tz));
      b.paintV(box(0.22, 0.2, 0.22), st, M(tx, 0.82, tz)); b.add(box(0.12, 0.12, 0.23), '#2A2420', M(tx, 0.82, tz)); b.paintV(new T.ConeGeometry(0.24, 0.18, 6), st, M(tx, 1.01, tz)); b.paintV(new T.SphereGeometry(0.05, 8, 5), st, M(tx, 1.12, tz)); }
    const r3 = v => Math.round(v * 100) / 100;
    return {door: [r3(mx), r3(F), r3(fz)], floor: r3(F), engawa: [r3(mx), r3(ey + 0.03), r3((ez0 + ez1) / 2)], stand: [r3(ux - 0.15), 0, r3(uz + 0.6)], kneel: [r3(mx + 1.1), r3(ey + 0.03), r3(ez0 + 0.3)], cup: [r3(ux - 0.4), 0.53, r3(uz + 0.08)], ridge: r3(ridge)}; });
  /* 🏮 3d-il2b Island 2 town + gorge houses (Avateer av-farm6p §2). All: front (+z) = the door, origin = footprint centre, ground y 0. */
  const jbits = x => { const T = P.T, M = (...a) => x.M(...a), box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 8); return {T, M, box, cyl, b: x.b}; };
  /* 🏘️ hs-machiya1 — Lantern Town house: 2 floors, slatted koshi front, a pent roof (hisashi) over the shop front, low upper floor with mushiko slit windows, tiled roof, noren + hanging sign. {pal indigo | tea | plum} = noren + plaster tone */
  P.add('hs-machiya1', {name: 'town house (machiya) {pal indigo|tea|plum}', tags: 'house machiya town shop lattice noren lantern island2 village', kind: 'building', size: [3.82, 4.16, 3.9], story: 'Lantern Town: the Terrace Kitchens families live upstairs', by: '🧳 av-farm6p → 3dkit 3d-il2b'}, x => {
    const {T, M, box, cyl, b} = jbits(x), R = rnd(57 + (x.o.seed || 1) * 11), {wear, tone, bev} = P, look = {indigo: ['#2E3E6E', '#EDE3CF'], tea: ['#5E6E3E', '#E8DCC0'], plum: ['#6E2E4A', '#EFE2D6']}[x.o.pal] || ['#2E3E6E', '#EDE3CF'];
    const W = 3.0, D = 3.0, F = 0.18, H1 = 1.6, H2 = 1.05, fz = D / 2, NOR = look[0], PLA = look[1];
    b.paintV(bev(W + 0.12, F, D + 0.12, 0.04), wear(JP.STONE, {foot: 0.1, top: 0.1, story: x.story === undefined ? 'moss' : x.story, storyH: 0.15}), M(0, F / 2, 0));
    b.paintV(box(W, H1, D), wear(PLA, {foot: 0.12, top: 0, speck: 0.03, y0: F}), M(0, F + H1 / 2, 0));
    b.paintV(box(W - 0.1, H2, D - 0.3), wear(PLA, {foot: 0, top: 0, speck: 0.03}), M(0, F + H1 + H2 / 2, -0.12));
    for(const px of [-W / 2, -W / 6, W / 6, W / 2]) b.add(box(0.12, H1 + 0.02, 0.12), JP.POST, M(px, F + H1 / 2, fz));
    for(const px of [-W / 2, W / 2]) b.add(box(0.12, H1, 0.12), JP.POST, M(px, F + H1 / 2, -fz));
    b.add(box(W + 0.14, 0.1, 0.12), JP.BEAM, M(0, F + H1, fz)); b.add(box(W + 0.14, 0.08, 0.1), JP.BEAM, M(0, F + 0.3, fz + 0.01));
    /* koshi lattice (left + right bays), dark slats close together · door bay in the middle (noren) */
    for(const cx of [-W / 3, W / 3]){ b.add(box(W / 3 - 0.14, H1 - 0.5, 0.03), '#3A2A20', M(cx, F + 0.3 + (H1 - 0.5) / 2, fz - 0.02)); for(let i = 0; i < 11; i++) b.add(box(0.025, H1 - 0.5, 0.03), JP.WOOD, M(cx - (W / 3 - 0.2) / 2 + i * (W / 3 - 0.2) / 10, F + 0.3 + (H1 - 0.5) / 2, fz + 0.01)); }
    b.add(box(W / 3 - 0.14, H1 - 0.1, 0.03), '#3A2A20', M(0, F + (H1 - 0.1) / 2, fz - 0.02));
    b.add(cyl(0.015, 0.015, W / 3, 6), JP.WOOD, M(0, F + H1 - 0.12, fz + 0.06, 0, 0, Math.PI / 2)); for(const i of [-1, 0, 1]) b.add(box(W / 9 - 0.02, 0.6, 0.012), tone(NOR, i * 0.015), M(i * W / 9, F + H1 - 0.43, fz + 0.06));
    b.add(new T.CircleGeometry(0.08, 12), PLA, M(0, F + H1 - 0.4, fz + 0.068));
    /* hisashi: a pent roof over the shop front */
    const hz0 = fz, hz1 = fz + 0.65, hy0 = F + H1 + 0.32, hy1 = F + H1 + 0.06, hl = Math.hypot(hz1 - hz0, hy0 - hy1), ha = Math.atan2(hy0 - hy1, hz1 - hz0);
    b.paint(box(W + 0.5, 0.07, hl), f => new T.Color(f % 4 < 2 ? JP.ROOF : JP.ROOF_L), M(0, (hy0 + hy1) / 2, (hz0 + hz1) / 2, ha, 0, 0));
    for(let i = 0; i <= 14; i++) b.add(cyl(0.04, 0.04, 0.05, 8), JP.ROOF_L, M(-W / 2 - 0.2 + i * (W + 0.4) / 14, hy1 - 0.02, hz1 + 0.02, Math.PI / 2, 0, 0));
    /* upper floor: mushiko slit windows + dark frame */
    const uz = fz - 0.3 + 0.02, uy = F + H1 + 0.55; for(const cx of [-0.75, 0.75]){ b.add(box(0.9, 0.42, 0.03), '#3A2A20', M(cx, uy, uz)); for(let i = 0; i < 6; i++) b.add(box(0.06, 0.42, 0.04), PLA, M(cx - 0.375 + i * 0.15, uy, uz + 0.01)); b.add(box(1.0, 0.05, 0.05), JP.BEAM, M(cx, uy - 0.24, uz + 0.02)); }
    /* roof: long hip almost a gable, ridge along x */
    const top = F + H1 + H2, ridge = roof(x, {w: W + 0.7, d: D + 0.6, y: top, h: 0.85, rl: W + 0.7 - 0.35, lift: 0.1, n: 14, tile: 0.17, ends: true, at: M(0, 0, -0.12)});
    b.add(box(W + 0.5, 0.12, 0.18), JP.ROOF_D, M(0, ridge + 0.03, -0.12)); for(const sx of [-1, 1]) b.add(bev(0.14, 0.24, 0.26, 0.04), JP.ROOF_D, M(sx * (W / 2 + 0.24), ridge + 0.1, -0.12));
    /* hanging sign + a potted pine + a rain barrel */
    b.add(box(0.06, 0.06, 0.4), JP.BEAM, M(W / 2 - 0.1, F + H1 + 0.1, fz + 0.2)); b.add(box(0.03, 0.5, 0.26), JP.WOOD, M(W / 2 - 0.1, F + H1 - 0.2, fz + 0.32)); b.add(box(0.035, 0.36, 0.16), NOR, M(W / 2 - 0.1, F + H1 - 0.2, fz + 0.32));
    b.paintV(P.lathe([[0, 0], [0.16, 0], [0.18, 0.2], [0.17, 0.24], [0, 0.24]], 12), wear('#7A4E38', {foot: 0.05, top: 0.1}), M(-W / 2 + 0.3, 0, fz + 0.45));
    for(let k = 0; k < 3; k++) b.add(new T.IcosahedronGeometry(0.15, 1), ['#4E7A44', '#5E8A4E', '#46703E'][k], M(-W / 2 + 0.3 + (k - 1) * 0.1, 0.3 + (k % 2) * 0.08, fz + 0.45, 0, 0, 0, 1.3, 0.6, 1));
    b.paintV(P.lathe([[0, 0], [0.2, 0], [0.22, 0.25], [0.2, 0.5], [0, 0.5]], 12), wear('#6E5A44', {foot: 0.1, top: 0.1, bands: [[0.1, 0.13, '#4A3A2C'], [0.37, 0.4, '#4A3A2C']]}), M(W / 2 + 0.25, 0, fz - 0.6));
    const r2 = v => Math.round(v * 100) / 100; return {door: [0, r2(F), r2(fz)], upper: r2(F + H1), ridge: r2(ridge)}; });
  /* 🍳 hs-kitchen1 — the Terrace Kitchens: a wide open-front cookhouse on a stone floor · 2 clay kamado stoves with black pots + lids · a smoke vent on the ridge · a long prep counter · dried daikon hanging under the eave · rice sacks. Parts {smoke} (soft puffs, no ink) */
  P.add('hs-kitchen1', {name: 'Terrace Kitchens: cookhouse, kamado, counter', tags: 'kitchen cook kamado stove pot rice counter town share island2', kind: 'building', size: [5.3, 4.09, 4.51], story: 'Lantern Town: the Kitchens cook too much — mottainai, share it', by: '🧳 av-farm6p → 3dkit 3d-il2b'}, x => {
    const {T, M, box, cyl, b} = jbits(x), R = rnd(61 + (x.o.seed || 1) * 5), {wear, tone, bev, lathe} = P;
    const W = 4.4, D = 3.0, H = 1.9, fz = D / 2, CLAY = '#B88A62', CLAY_D = '#8E6446';
    b.paintV(bev(W + 0.2, 0.12, D + 0.2, 0.04), wear(JP.STONE, {foot: 0.05, top: 0.12, speck: 0.08}), M(0, 0.06, 0));
    b.paintV(box(W, H, 0.12), wear(JP.PLA, {foot: 0.2, top: 0, speck: 0.04, story: 'soottop', storyH: 1.3}), M(0, H / 2, -fz + 0.06));   /* back wall (soot up high) */
    for(const sx of [-1, 1]) b.paintV(box(0.12, H, D), wear(JP.PLA, {foot: 0.2, top: 0, speck: 0.04}), M(sx * (W / 2 - 0.06), H / 2, 0));
    for(const px of [-W / 2, -W / 6, W / 6, W / 2]) b.add(box(0.14, H + 0.05, 0.14), JP.POST, M(px, (H + 0.05) / 2, fz));
    b.add(box(W + 0.2, 0.14, 0.14), JP.BEAM, M(0, H, fz)); b.add(box(W + 0.2, 0.1, 0.12), JP.BEAM, M(0, H, -fz + 0.06));
    /* kamado: clay block, 2 fire mouths, 2 pots */
    const kz = -fz + 0.55; b.paintV(bev(1.7, 0.62, 0.75, 0.08), wear(CLAY, {foot: 0.1, top: 0.2, story: 'soot', storyH: 0.25, speck: 0.08}), M(-0.9, 0.31, kz));
    for(const dx of [-0.42, 0.42]){ b.add(box(0.26, 0.2, 0.05), '#2A1E18', M(-0.9 + dx, 0.2, kz + 0.37)); b.add(box(0.2, 0.06, 0.05), '#C8642E', M(-0.9 + dx, 0.13, kz + 0.38));   /* fire glow at the mouth */
      b.paintV(lathe([[0, 0], [0.2, 0.02], [0.27, 0.14], [0.26, 0.2], [0, 0.2]], 14), wear('#3A3633', {foot: 0, top: 0.1}), M(-0.9 + dx, 0.6, kz)); b.add(cyl(0.25, 0.27, 0.04, 14), JP.WOOD, M(-0.9 + dx, 0.82, kz)); b.add(cyl(0.03, 0.03, 0.06, 6), JP.BEAM, M(-0.9 + dx, 0.86, kz)); }
    /* counter + bowls */
    b.paintV(box(1.7, 0.75, 0.6), wear(JP.WOOD, {foot: 0.1, top: 0.15}), M(1.15, 0.375, -fz + 0.45)); b.add(box(1.76, 0.05, 0.66), JP.DECK, M(1.15, 0.77, -fz + 0.45));
    for(let k = 0; k < 4; k++) b.add(lathe([[0, 0], [0.04, 0], [0.08, 0.05], [0.085, 0.06], [0, 0.03]], 10), ['#E8DCC0', '#3E6E8E', '#E8DCC0', '#8E3A2E'][k], M(0.55 + k * 0.32, 0.795, -fz + 0.4));
    /* rice sacks + firewood */
    for(let k = 0; k < 3; k++) b.paintV(P.mound(0.2, 0.42, 10), wear('#D2C29A', {foot: 0.05, top: 0.1}), M(W / 2 - 0.4, 0, -0.1 + k * 0.42, 0, R(), 0, 1, 1, 0.9));
    for(let k = 0; k < 7; k++) b.add(cyl(0.05, 0.05, 0.55, 6), tone('#7A5A3E', (R() - 0.5) * 0.08), M(-W / 2 + 0.35 + (k % 4) * 0.11, 0.06 + Math.floor(k / 4) * 0.09, 0.4, Math.PI / 2, 0, 0));
    /* roof + ridge smoke vent (a little roof on the ridge) */
    const ridge = roof(x, {w: W + 0.9, d: D + 1.0, y: H + 0.05, h: 1.05, rl: W - 0.6, lift: 0.14, n: 16, tile: 0.17, ends: true, at: M(0, 0, 0.1)});
    b.add(box(1.2, 0.3, 0.6), '#3A2A20', M(-0.9, ridge + 0.1, 0.1)); b.add(box(1.4, 0.06, 0.8), JP.ROOF_D, M(-0.9, ridge + 0.28, 0.1)); b.add(box(W - 0.5, 0.12, 0.18), JP.ROOF_D, M(0, ridge + 0.03, 0.1));
    /* hanging dried daikon under the front eave */
    for(let k = 0; k < 6; k++){ const px = -1.6 + k * 0.28; b.add(cyl(0.006, 0.006, 0.18, 4), '#B89A62', M(px, H - 0.16, fz + 0.02)); b.add(P.rod(0.3, 0.03, 6, 0.5), '#E6DCC4', M(px, H - 0.25, fz + 0.02, Math.PI, 0, 0)); }
    if(x.on('smoke')){ const sb = new P.K.Bld(); for(let k = 0; k < 4; k++) sb.add(new T.IcosahedronGeometry(0.16 + k * 0.05, 1), '#D8D4CE', P.M0(-0.9 + k * 0.12, ridge + 0.45 + k * 0.25, 0.1 - k * 0.05)); const sm = sb.mesh(); P.K.ink(sm, false); sm.name = 'smoke'; sm.userData.noFoot = true; sm.userData.drift = true; x.extra(sm, M()); }
    const r2 = v => Math.round(v * 100) / 100; return {cook: [-0.9, 0, r2(kz + 0.7)], pots: [[-1.32, 0.82, r2(kz)], [-0.48, 0.82, r2(kz)]], counter: [1.15, 0.8, r2(-fz + 0.45)], ridge: r2(ridge), foot: [[-W / 2 - 0.1, -fz - 0.1, -W / 2 + 0.14, fz].map(r2), [W / 2 - 0.14, -fz - 0.1, W / 2 + 0.1, fz].map(r2), [-W / 2, -fz - 0.1, W / 2, -fz + 0.8].map(r2)]}; });
  /* 🍄 hs-forager1 — Maple Gorge forager hut: steep thatch on low bark walls, a smoke-hole gable, drying racks of greens + mushrooms, baskets, a woodpile */
  P.add('hs-forager1', {name: 'forager hut: thatch, bark walls, drying rack', tags: 'hut house forager thatch gorge greens mushroom basket rack island2', kind: 'building', size: [3.66, 3.04, 2.82], story: 'Maple Gorge: the Foragers waste nothing, but won\'t share the shelf', by: '🧳 av-farm6p → 3dkit 3d-il2b'}, x => {
    const {T, M, box, cyl, b} = jbits(x), R = rnd(71 + (x.o.seed || 1) * 3), {wear, tone, bev} = P, BARK = '#7A6450', THATCH = '#B89A62', THATCH_D = '#9A7E4E';
    const W = 2.4, D = 2.0, H = 1.2, fz = D / 2;
    b.paintV(bev(W + 0.1, 0.1, D + 0.1, 0.03), wear('#6E5A44', {foot: 0, top: 0.1}), M(0, 0.05, 0));
    b.paintV(box(W, H, D), (vx, vy, vz) => new T.Color(BARK).offsetHSL(0, 0, (Math.floor((vx + vz) * 6) % 2) * 0.04 - 0.02 - (vy < 0.25 ? 0.05 : 0)), M(0, H / 2, 0));   /* bark boards */
    for(const px of [-W / 2, W / 2]) for(const pz of [-fz, fz]) b.add(cyl(0.07, 0.08, H + 0.05, 6), JP.POST, M(px, (H + 0.05) / 2, pz));
    b.add(box(0.6, 0.95, 0.03), '#2A2018', M(-0.4, 0.5, fz + 0.01)); b.add(box(0.7, 0.07, 0.06), JP.BEAM, M(-0.4, 0.99, fz + 0.03));   /* door */
    for(let k = 0; k < 5; k++) b.add(box(0.12, 0.85, 0.02), ['#5E7A3E', '#7A6450'][k % 2], M(-0.64 + k * 0.12, 0.55, fz + 0.03));   /* hanging mat curtain */
    /* steep thatch (two slabs, ridge along x) + gable smoke hole */
    const rh = 1.5, ez = fz + 0.45, L = Math.hypot(ez, rh + 0.2), a = Math.atan2(rh + 0.2, ez);
    for(const sd of [-1, 1]){ b.paintV(bev(W + 0.7, 0.22, L, 0.08), (vx, vy, vz) => new T.Color(THATCH).offsetHSL(0, 0, (Math.sin(vx * 30) * 0.5) * 0.04 - (vy < H + 0.2 ? 0.08 : 0)), M(0, H + (rh - 0.2) / 2, sd * ez / 2, sd * a, 0, 0));
      b.add(box(W + 0.72, 0.06, 0.1), THATCH_D, M(0, H - 0.1, sd * (ez - 0.02))); }
    b.paintV(bev(W + 0.8, 0.2, 0.3, 0.06), wear(THATCH_D, {foot: 0, top: 0.1}), M(0, H + rh + 0.02, 0));   /* ridge bundle */
    for(const sx of [-1, 1]){ const tri = new T.Shape(); tri.moveTo(-fz + 0.05, 0); tri.lineTo(fz - 0.05, 0); tri.lineTo(0, rh - 0.1); tri.lineTo(-fz + 0.05, 0); const tg = new T.ExtrudeGeometry(tri, {depth: 0.05, bevelEnabled: false}); tg.rotateY(Math.PI / 2); b.add(tg, BARK, M(sx * (W / 2 - 0.02) - 0.025, H, 0));
      b.add(new T.CircleGeometry(0.14, 3), '#2A2018', M(sx * (W / 2 + 0.01), H + rh * 0.52, 0, 0, sx * Math.PI / 2, 0)); }
    /* drying rack: 2 posts + 3 poles, bundles of greens + mushrooms */
    const rx = W / 2 + 0.6; for(const dz of [-0.55, 0.55]) b.add(cyl(0.035, 0.04, 1.3, 6), JP.POST, M(rx, 0.65, dz));
    for(const yy of [0.75, 1.0, 1.25]) b.add(cyl(0.02, 0.02, 1.2, 6), '#9AA060', M(rx, yy, 0, Math.PI / 2, 0, 0));
    for(let k = 0; k < 8; k++){ const yy = [0.75, 1.0, 1.25][k % 3], pz = -0.45 + (k / 7) * 0.9; if(k % 3 === 2) b.add(new T.SphereGeometry(0.05, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#A0603E', M(rx, yy - 0.015, pz, Math.PI, 0, 0)); else b.add(new T.ConeGeometry(0.06, 0.2, 5), ['#5E8A3E', '#7A9A4A'][k % 2], M(rx, yy - 0.1, pz, Math.PI, 0, 0)); }
    /* baskets + woodpile */
    for(let k = 0; k < 2; k++) b.paintV(P.lathe([[0, 0], [0.14, 0], [0.18, 0.2], [0.17, 0.22], [0, 0.04]], 12), wear('#A88A5A', {foot: 0.05, top: 0.1, bands: [[0.08, 0.1, '#7A6444']]}), M(0.45 + k * 0.38, 0, fz + 0.35));
    b.add(new T.IcosahedronGeometry(0.1, 0), '#8A5A3E', M(0.45, 0.2, fz + 0.35)); b.add(new T.IcosahedronGeometry(0.09, 0), '#5E8A3E', M(0.83, 0.2, fz + 0.35));
    for(let k = 0; k < 9; k++) b.add(cyl(0.06, 0.06, 0.5, 6), tone('#7A5A3E', (R() - 0.5) * 0.08), M(-W / 2 - 0.35, 0.06 + Math.floor(k / 4) * 0.11, -0.55 + (k % 4) * 0.13 + (Math.floor(k / 4) % 2) * 0.06, 0, 0, Math.PI / 2));
    const r2 = v => Math.round(v * 100) / 100; return {door: [-0.4, 0, r2(fz)], rack: [r2(rx), 1.0, 0], ridge: r2(H + rh)}; });
});
// 🗂️ FAMILY hs END
