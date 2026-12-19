// 🗂️ FAMILY tw START — 🏮 towers (Island 2 Cherry Mountain, Avateer av-farm6p): the Summit festival drum tower (yagura). Front (+z) = the stairs.
window.ThreeProps.family('tw', P => {
  const T = P.T, {wear, tone, bev, lathe} = P;
  const JP = {POST: '#6E3A2C', BEAM: '#5A3022', WOOD: '#8E6A4C', DECK: '#9A7656', DECK_D: '#77583E', ROOF: '#4A546B', ROOF_L: '#66728C', ROOF_D: '#394155', RED: '#C33A3A', RED_D: '#8E2A2A', CLOTH: '#EEE8DA', SKIN: '#E6D6B4', DRUM: '#8E4A2E', GOLD: '#C9A55A', STONE: '#A39C90'};
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* the curved hip roof (same maths as hs-teahouse1's: families load on their own, so each keeps its copy) */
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
  /* 🥁 tw-drum1 — the Summit drum tower (yagura): 4 braced legs on stones · deck at 1 m with a rail + red-white curtain (kōhaku-maku) · front stairs · a small curved roof on 4 posts
     · the big taiko on a slanted stand facing the stairs · {cover: true} = the white cloth over the drum (it sleeps) · parts sticks (the 2 bachi on the rail; story: the beater is lost → {sticks: false}) · lanterns (red chōchin at the roof corners)
     info = {deck (y), stand (where the drummer stands, facing −z), drum (centre of the hit face), stairs (foot of the stairs)} */
  P.add('tw-drum1', {name: 'Summit festival drum tower (yagura) {cover} + taiko', tags: 'drum taiko tower yagura festival summit hanami stage lantern curtain island2 cherry', kind: 'building', size: [3.5, 4.73, 3.99], story: 'Summit: the festival drum sleeps under a cloth until Hanami', by: '🧳 av-farm6p → 3dkit 3d-il2a'}, x => {
    const {b} = x, o = x.o, M = (...a) => x.M(...a), R = rnd(9 + (o.seed || 1) * 41), box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 8);
    const S = 2.6, h2 = S / 2, DY = 1.0, top = 2.75, cover = !!o.cover;
    /* legs on stones + braces */
    for(const sx of [-1, 1]) for(const sz of [-1, 1]){ const px = sx * (h2 - 0.1), pz = sz * (h2 - 0.1); b.add(box(0.18, top, 0.18), tone(JP.POST, (R() - 0.5) * 0.04), M(px, top / 2, pz));
      b.paintV(bev(0.34, 0.12, 0.34, 0.04), wear(JP.STONE, {foot: 0.05, top: 0.15}), M(px, 0.06, pz)); }
    for(const sd of [-1, 1]){ const L = Math.hypot(S - 0.2, DY - 0.2), a = Math.atan2(DY - 0.25, S - 0.2);
      b.add(box(L, 0.07, 0.06), JP.BEAM, M(0, DY / 2, sd * (h2 - 0.1), 0, 0, sd * a)); b.add(box(0.06, 0.07, L), JP.BEAM, M(sd * (h2 - 0.1), DY / 2, 0, sd * a, 0, 0)); }
    /* deck */
    b.add(box(S + 0.1, 0.1, S + 0.1), JP.DECK, M(0, DY, 0)); for(let i = 1; i < 9; i++) b.add(box(S + 0.11, 0.004, 0.012), JP.DECK_D, M(0, DY + 0.051, -h2 + i * S / 9));
    b.add(box(S + 0.16, 0.1, 0.1), JP.BEAM, M(0, DY - 0.08, h2 + 0.03)); b.add(box(S + 0.16, 0.1, 0.1), JP.BEAM, M(0, DY - 0.08, -h2 - 0.03)); b.add(box(0.1, 0.1, S + 0.16), JP.BEAM, M(h2 + 0.03, DY - 0.08, 0)); b.add(box(0.1, 0.1, S + 0.16), JP.BEAM, M(-h2 - 0.03, DY - 0.08, 0));
    /* 🟥⬜ kōhaku curtain round the deck skirt (vertical stripes, a gentle wave), open at the stairs */
    const CH = 0.62, gap = 0.5;
    for(const [ax, az, ry, L] of [[0, -h2 - 0.07, 0, S], [h2 + 0.07, 0, Math.PI / 2, S], [-h2 - 0.07, 0, Math.PI / 2, S], [-(h2 + gap) / 2, h2 + 0.07, 0, h2 - gap], [(h2 + gap) / 2, h2 + 0.07, 0, h2 - gap]]){
      const g = new T.PlaneGeometry(L, CH, Math.max(2, Math.round(L / 0.12)), 1), p = g.attributes.position; for(let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 18) * 0.025); g.computeVertexNormals();
      const sgn = ry ? Math.sign(ax) : Math.sign(az), at = M(ax, DY - 0.13 - CH / 2, az, 0, ry, 0);   /* local +z = the curtain's face; outward = sgn */
      b.paintV(g, (vx, vy, vz) => new T.Color(Math.floor((vx + vz + 50) / 0.28) % 2 ? JP.RED : JP.CLOTH), sgn > 0 ? at : at.clone().multiply(P.M0(0, 0, 0, 0, Math.PI, 0)));
      b.add(g, JP.RED_D, at.clone().multiply(P.M0(0, 0, -0.012 * sgn, 0, sgn > 0 ? Math.PI : 0, 0))); }
    /* rail (open over the stairs) */
    const ry0 = DY + 0.05, rh = 0.5, rail = (x0, z0, x1, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.32)); for(let k = 0; k <= n; k++){ const u = k / n; b.add(box(0.05, rh, 0.05), JP.POST, M(x0 + (x1 - x0) * u, ry0 + rh / 2, z0 + (z1 - z0) * u)); }
      b.add(box(Math.abs(x1 - x0) + 0.07, 0.06, Math.abs(z1 - z0) + 0.07), JP.RED, M((x0 + x1) / 2, ry0 + rh, (z0 + z1) / 2)); };
    const e = h2 - 0.03; rail(-e, -e, e, -e); rail(-e, -e, -e, e); rail(e, -e, e, e); rail(-e, e, -gap, e); rail(gap, e, e, e);
    /* stairs down the front */
    const nS = 5, run = 0.28; for(let k = 0; k < nS; k++){ const y = DY - (k + 1) * DY / (nS + 0.3); b.add(box(gap * 2 - 0.12, 0.06, 0.24), tone(JP.DECK, (R() - 0.5) * 0.06), M(0, y, h2 + 0.16 + k * run)); }
    for(const sd of [-1, 1]){ const z0 = h2, z1 = h2 + 0.2 + nS * run, len = Math.hypot(z1 - z0, DY), an = Math.atan2(DY, z1 - z0); b.add(box(0.06, 0.14, len), JP.BEAM, M(sd * (gap - 0.04), DY / 2, (z0 + z1) / 2, an, 0, 0)); }
    /* 🏯 roof on the 4 legs (they run up past the rail) */
    for(const sz of [-1, 1]) b.add(box(S + 0.1, 0.1, 0.1), JP.BEAM, M(0, top, sz * (h2 - 0.1))); for(const sx of [-1, 1]) b.add(box(0.1, 0.1, S + 0.1), JP.BEAM, M(sx * (h2 - 0.1), top, 0));
    const ridge = roof(x, {w: S + 0.9, d: S + 0.9, y: top + 0.05, h: 0.9, rl: 0.35, lift: 0.15, n: 12, tile: 0.17, ends: true, at: M(0, 0, 0)});
    b.add(box(0.5, 0.12, 0.16), JP.ROOF_D, M(0, ridge + 0.03, 0)); b.add(new T.SphereGeometry(0.09, 10, 6), JP.GOLD, M(0, ridge + 0.14, 0));
    /* 🥁 the taiko on its slanted stand, hit face toward the stairs (+z) */
    const dz = -0.35, dy = DY + 0.78, tilt = -0.35, DR = 0.42, DL = 0.62;
    for(const sd of [-1, 1]){ b.add(box(0.07, 0.75, 0.07), JP.BEAM, M(sd * 0.36, DY + 0.38, dz - 0.18, -0.25, 0, 0)); b.add(box(0.07, 0.5, 0.07), JP.BEAM, M(sd * 0.36, DY + 0.25, dz + 0.22, 0.3, 0, 0)); }
    b.add(box(0.8, 0.06, 0.6), JP.BEAM, M(0, DY + 0.2, dz - 0.05)); b.add(box(0.06, 0.06, 0.7), JP.BEAM, M(0, DY + 0.06, dz));
    const drum = lathe([[0, -DL / 2], [DR * 0.94, -DL / 2], [DR * 1.0, -DL * 0.3], [DR * 1.08, 0], [DR * 1.0, DL * 0.3], [DR * 0.94, DL / 2], [0, DL / 2]], 20, 2); drum.rotateX(Math.PI / 2);
    b.paintV(drum, (vx, vy, vz) => { const c = new T.Color(JP.DRUM); c.offsetHSL(0, 0, (Math.sin(Math.atan2(vy - dy, vx) * 9) * 0.5) * 0.025); return c; }, M(0, dy, dz, tilt, 0, 0));
    for(const sd of [-1, 1]){ b.add(cyl(DR * 0.93, DR * 0.93, 0.02, 20), JP.SKIN, M(0, dy, dz, tilt + Math.PI / 2, 0, 0, 1, 1, 1).multiply(P.M0(0, sd * (DL / 2 + 0.005), 0)));
      for(let k = 0; k < 16; k++){ const a = k / 16 * Math.PI * 2; b.add(new T.SphereGeometry(0.014, 5, 3), JP.GOLD, M(0, dy, dz, tilt + Math.PI / 2, 0, 0).multiply(P.M0(Math.cos(a) * DR * 0.97, sd * (DL / 2 - 0.02), Math.sin(a) * DR * 0.97))); } }
    if(!cover) b.add(new T.CircleGeometry(0.11, 14), JP.RED, M(0, dy, dz, tilt, 0, 0).multiply(P.M0(0, 0, DL / 2 + 0.016)));   /* tomoe-style red dot on the hit face */
    if(cover){ const cl = new T.SphereGeometry(0.62, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), p = cl.attributes.position; for(let i = 0; i < p.count; i++){ const vy = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if(vy < 0.2) p.setY(i, vy - (0.2 - vy) * 0.6 + Math.sin(a * 7) * 0.04); } cl.computeVertexNormals();
      b.paintV(cl, wear(JP.CLOTH, {foot: 0, top: 0.08, speck: 0.03}), M(0, dy - 0.1, dz, tilt * 0.4, 0, 0, 1.05, 1.15, 0.95)); b.add(new T.TorusGeometry(0.47, 0.025, 4, 18), '#B89A62', M(0, dy - 0.25, dz, Math.PI / 2 + tilt * 0.4, 0, 0)); }   /* cloth + tie rope */
    if(x.on('sticks') && !cover) for(const sd of [-1, 1]) b.add(P.rod(0.42, 0.022, 6, 0.8), JP.WOOD, M(0.45, ry0 + rh + 0.05, e - 0.02 + sd * 0.035, 0, sd * 0.06, -Math.PI / 2));
    if(x.on('lanterns')) for(const sx of [-1, 1]) for(const sz of [-1, 1]){ const lx = sx * (h2 + 0.22), lz = sz * (h2 + 0.22), ly = top - 0.1;
      b.add(cyl(0.006, 0.006, 0.22, 4), JP.BEAM, M(lx, ly + 0.06, lz)); b.paintV(lathe([[0, 0], [0.06, 0.004], [0.09, 0.08], [0.09, 0.15], [0.06, 0.22], [0, 0.224]], 10), (vx, vy) => new T.Color(Math.floor((vy - (ly - 0.3)) / 0.03) % 2 ? JP.RED : JP.RED_D), M(lx, ly - 0.27, lz)); }
    const r2 = v => Math.round(v * 100) / 100;
    return {deck: r2(DY + 0.05), stand: [0, r2(DY + 0.05), r2(dz + 0.75)], drum: [0, r2(dy), r2(dz + DL / 2)], stairs: [0, 0, r2(h2 + 0.3 + nS * run)], cover, foot: [[-h2 - 0.1, -h2 - 0.1, h2 + 0.1, h2 + 0.1].map(r2), [-gap, h2, gap, r2(h2 + 0.2 + nS * run)]], under: 'closed'}; });
});
// 🗂️ FAMILY tw END
