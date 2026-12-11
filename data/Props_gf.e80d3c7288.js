// 🗂️ FAMILY gf START — ⛳ golf clubs (Nogshot: Grandpa Knot carves each club from the moment you earned it) · 5 kinds × looks {look: '' starter | blast · eagle · spin · hay · sure | bronze · silver · gold} + the stand bag · 3DKit 3d-pr5 redesign (Aowu 23:02 "create some for golf") on Golf's club design rules (Drive `Nogshot — club design rules.md`) — paint copied from NogshotClubs (keep in step)
window.ThreeProps.family('gf', P => {
  const T = P.T, M = (...a) => P.M0(...a), D = Math.PI / 180, {lathe, rod, tone, wear} = P;
  /* 📏 kid-chunky clubs: real length ladder (driver 100 · wood 97 · iron 91 · wedge 88 · putter 83 %) · head ≈ 2× real · shaft Ø 2.7 cm · grip Ø 6 cm */
  const KIND = {driver: {L: 1.04, lie: 56, loft: 12}, wood: {L: 1.0, lie: 57, loft: 16}, iron: {L: 0.94, lie: 62, loft: 30}, wedge: {L: 0.91, lie: 64, loft: 52}, putter: {L: 0.86, lie: 70, loft: 4}};
  const GRIP = 0.26, RS = 0.0135, RG = 0.03;
  const STEEL = '#B8C0CF', INK = '#262A36', FER = '#1E2230';
  const STARTER = {driver: {head: '#2E3446', face: '#C8CED8', shaft: '#DDE2EC', grip: '#2A2D3A'}, wood: {head: '#7A4A2A', face: '#C8CED8', shaft: '#DDE2EC', grip: '#2A2D3A'},
    iron: {head: '#C9D2E6', face: '#7D8799', shaft: '#DDE2EC', grip: '#2A2D3A'}, wedge: {head: '#D8DEE8', face: '#7D8799', shaft: '#DDE2EC', grip: '#2A2D3A'}, putter: {head: '#8E98A8', face: '#E9ECEF', shaft: '#DDE2EC', grip: '#2A2D3A'}};
  const LOOK = {blast: {kind: 'driver', head: '#262A44', face: '#F5CF67', shaft: '#F5CF67', grip: '#1A1C2C', mark: 'bolt', deco: 'storm'},
    eagle: {kind: 'wood', head: '#5B3A1E', face: '#F4EFE6', shaft: '#F4EFE6', grip: '#3B2614', mark: 'feather', deco: 'feather'},
    spin: {kind: 'iron', head: '#53AAF1', face: '#0E4C7A', shaft: '#C6E5FA', grip: '#123A5C', mark: 'spiral', deco: 'rings'},
    hay: {kind: 'wedge', head: '#D8BE72', face: '#8A5A12', shaft: '#F6E3A6', grip: '#6B4A1A', mark: 'straw', deco: 'twine'},
    sure: {kind: 'putter', head: '#1F9E8F', face: '#CEF0EA', shaft: '#DDF0EC', grip: '#10463F', mark: 'ripple', deco: 'target'},
    bronze: {head: '#B8733A', face: '#F2C79A', shaft: '#E7B98C', grip: '#4A2A14', mark: 'sparkle', set: 1}, silver: {head: '#AEB8C8', face: '#E9ECEF', shaft: '#E6EBF3', grip: '#3A4150', mark: 'sparkle', set: 1},
    gold: {head: '#D4A21C', face: '#F9EEB9', shaft: '#F7DE8D', grip: '#5A3E08', mark: 'sparkle', set: 1}};
  const lookOf = (k, id) => { const L = LOOK[id]; return L && (L.set || L.kind === k) ? Object.assign({id, earned: true}, L) : Object.assign({id: '', earned: false}, STARTER[k]); };
  /* 🎨 paint: earned = glossy (dark under-side, one bright highlight stripe facing up-left, rim light) · starter = matte + a little honest wear */
  const gloss = (hex, earned) => { const base = new T.Color(hex), SH = new T.Color('#141826'), HI = new T.Color('#FFFFFF'), RIM = new T.Color('#BFD8FF'), c = new T.Color();
    return (px, py, pz, nx, ny, nz) => { c.copy(base); if(ny < 0) c.lerp(SH, Math.min(0.45, -ny * 0.45));
      const s = 0.55 * nx * -1 + 0.75 * ny + 0.35 * nz; if(s > 0.78) c.lerp(HI, (earned ? 0.45 : 0.18) * Math.min(1, (s - 0.78) / 0.12));
      if(earned && nx > 0.75 && ny < 0.3) c.lerp(RIM, 0.18); return c; }; };
  const matte = hex => wear(hex, {foot: 0.02, top: 0.08, speck: 0.04});
  const paint = (x, g, hex, at, earned) => x.b.paintV(g, earned ? gloss(hex, true) : matte(hex), at);
  /* ✏️ the marks, drawn in code (the 2D NogClubs.draw shapes, flat): s = size (m), 4 mm thick, lying in x-y (face +z) */
  const ext = (sh, t) => { const g = new T.ExtrudeGeometry(sh, {depth: t || 0.004, bevelEnabled: false, curveSegments: 4}); g.translate(0, 0, -(t || 0.004) / 2); return g; };
  const poly = (pts, s) => { const sh = new T.Shape(); pts.forEach(([a, b], i) => i ? sh.lineTo(a * s, b * s) : sh.moveTo(a * s, b * s)); sh.closePath(); return sh; };
  const MARK = {
    bolt: s => [ext(poly([[0.15, 0.5], [-0.25, -0.04], [0.02, -0.04], [-0.15, -0.5], [0.28, 0.1], [0.02, 0.1], [0.2, 0.5]], s))],
    feather: s => { const sh = new T.Shape(); sh.moveTo(0, -0.5 * s); sh.quadraticCurveTo(0.32 * s, -0.1 * s, 0.06 * s, 0.5 * s); sh.quadraticCurveTo(-0.3 * s, 0.05 * s, 0, -0.5 * s); return [ext(sh)]; },
    spiral: s => { const gs = []; for(let i = 0; i < 3; i++){ const r = s * (0.16 + i * 0.13), g = new T.TorusGeometry(r, s * 0.05, 3, 9, Math.PI * 1.45); g.rotateZ(i * 1.9); g.scale(1, 1, 0.08); gs.push(g); } return gs; },
    straw: s => [-0.22, 0, 0.22].map((dx, i) => { const g = new T.BoxGeometry(s * 0.09, s * 0.95, 0.004); g.rotateZ(dx * 1.4); g.translate(dx * s * 0.6, 0, 0); return g; }),
    ripple: s => [0.2, 0.36].map(k => { const g = new T.TorusGeometry(s * k, s * 0.045, 3, 12); g.scale(1, 1, 0.08); return g; }).concat([new T.CylinderGeometry(s * 0.09, s * 0.09, 0.004, 10).rotateX(Math.PI / 2)]),
    sparkle: s => [ext(poly([[0, 0.5], [0.11, 0.11], [0.5, 0], [0.11, -0.11], [0, -0.5], [-0.11, -0.11], [-0.5, 0], [-0.11, 0.11]], s))]};
  const mark = (x, id, col, s, at, t) => (MARK[id] ? MARK[id](s) : []).forEach(g => x.b.add(t ? g.scale(1, 1, t / 0.004) : g, col, at));
  /* paintL: paint by the part's OWN coords (X, Y, Z before the matrix) — the face / sole regions stay put however the club is turned */
  const paintL = (x, g, fn, at) => { const ng = g.index ? g.toNonIndexed() : g.clone(), lp = ng.attributes.position.array.slice(), wg = ng.clone().applyMatrix4(at), wp = wg.attributes.position.array, map = new Map(), key = (a, b, c) => Math.round(a * 2e4) + ',' + Math.round(b * 2e4) + ',' + Math.round(c * 2e4);
    ng.computeVertexNormals(); const ln = ng.attributes.normal.array; for(let i = 0; i < wp.length; i += 3) map.set(key(wp[i], wp[i + 1], wp[i + 2]), i);
    x.b.paintV(wg, (px, py, pz, nx, ny, nz) => { const i = map.get(key(px, py, pz)), w = [px, py, pz]; return i == null ? fn(0, 0, 0, [nx, ny, nz], w) : fn(lp[i], lp[i + 1], lp[i + 2], [nx, ny, nz], w); }, null); };
  /* 🏌️ one club. Ground-built at address: sole flat on y 0, face → +z, toe → −x, the shaft leans up to +x at the club's lie (o.upright = shaft straight up, for the bag) */
  function club(x, k, o){ o = o || {}; const K0 = KIND[k], lk = lookOf(k, o.look || ''), E = lk.earned, HS = E ? 1.08 : 1, L = o.len || K0.L, lie = (o.upright ? 90 : (o.lie || K0.lie)) * D;
    const base = o.at || x.M(), at = m => x.mm(base, m);
    let hx = 0, hy = 0, wide = 0;   /* hosel foot (where the shaft meets the head), in the head frame */
    if(k === 'driver' || k === 'wood'){   /* 🚀 / 🪵 a round pear: big round toe, narrow heel, flat face + flat sole */
      const w = (k === 'driver' ? 0.2 : 0.16) * HS, d = w * 0.86, h = w * 0.5, g = new T.SphereGeometry(1, 14, 9), p = g.attributes.position;
      for(let i = 0; i < p.count; i++){ let X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); const pear = 0.78 + 0.22 * -X; Y *= pear; Z *= pear; Z = Math.min(Z, 0.56); Y = Math.max(Y, -0.62); p.setXYZ(i, X * w / 2, (Y + 0.62) * h / 1.62 * 1.0, Z * d / 2); }
      g.computeVertexNormals(); const hc = E ? gloss(lk.head, true) : matte(lk.head), SC = new T.Color(STEEL), zf = 0.56 * d / 2 - 1e-6; let x0 = 1, x1 = -1, y0 = 1, y1 = -1;
      for(let i = 0; i < p.count; i++) if(p.getZ(i) >= zf){ x0 = Math.min(x0, p.getX(i)); x1 = Math.max(x1, p.getX(i)); y0 = Math.min(y0, p.getY(i)); y1 = Math.max(y1, p.getY(i)); }
      const HM = at(M(-w * 0.42, 0, -d * 0.12)), Hm = m => x.mm(HM, m); paintL(x, g, (X, Y, Z, n) => Y <= 0.002 ? SC : hc(X, Y, Z, n[0], n[1], n[2]), HM);   /* one shell: crown (hero) + flat sole (steel) */
      const fw = (x1 - x0) * 0.92, fh = (y1 - y0) * 0.86, fx = (x0 + x1) / 2, fy = (y0 + y1) / 2;
      x.b.add(new T.CylinderGeometry(0.5, 0.5, 0.004, 18), lk.face, Hm(M(fx, fy, zf + 0.002, Math.PI / 2, 0, 0, fw, 1, fh)));   /* the face: an oval insert, flush on the flat front */
      [-0.22, 0, 0.22].forEach(k2 => x.b.add(new T.BoxGeometry(fw * 0.55, 0.003, 0.002), tone(lk.face, -0.25), Hm(M(fx, fy + k2 * fh, zf + 0.0045))));   /* score lines */
      if(lk.mark) mark(x, lk.mark, lk.face, w * 0.52, at(M(-w * 0.48, h * 0.8, -d * 0.16, -Math.PI / 2, 0, 0.5)), 0.016);   /* the mark on the crown */
      if(E && lk.deco === 'storm') mark(x, 'bolt', '#FFE9A8', w * 0.16, at(M(-w * 0.16, h * 0.66, -d * 0.3, -Math.PI / 2, 0, 1.2)), 0.016);   /* 💥 a glowing crack */
      hx = 0.004; hy = h * 0.55; wide = w; }
    else if(k === 'iron' || k === 'wedge'){   /* ⚙️ a blade with a cavity back · 🥄 taller, more tilted, a wide sole */
      const w = (k === 'iron' ? 0.125 : 0.13) * HS, h = (k === 'iron' ? 0.062 : 0.074) * HS, t = 0.026 * HS, sh = new T.Shape();
      sh.moveTo(0, 0.004); sh.lineTo(-w * 0.82, 0); sh.quadraticCurveTo(-w * 1.04, 0.002, -w, h * 0.55); sh.quadraticCurveTo(-w * 0.98, h * 1.02, -w * 0.7, h); sh.lineTo(-w * 0.06, h * 0.58); sh.lineTo(0.004, h * 0.5); sh.closePath();
      const bl = new T.ExtrudeGeometry(sh, {depth: t, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1, curveSegments: 5}); bl.translate(0, 0.003, -t - 0.003);
      const B = at(M(0, 0, 0, -K0.loft * D * 0.55, 0, 0)), Bm = m => x.mm(B, m); paint(x, bl, lk.head, B, E);
      if(k === 'wedge') paint(x, new T.BoxGeometry(w * 0.78, 0.01, t * 1.5), lk.head, Bm(M(-w * 0.46, 0.005, -t * 0.7)), E);   /* the wide sole */
      for(let i = 0; i < 4; i++) x.b.add(new T.BoxGeometry(w * 0.6, 0.0025, 0.002), lk.face === '#7D8799' ? '#6A7486' : lk.face, Bm(M(-w * 0.5, h * (0.18 + i * 0.15), 0.004)));   /* 🟰 grooves */
      x.b.add(new T.BoxGeometry(w * 0.62, h * 0.48, 0.004), E ? lk.face : tone(lk.head, -0.12), Bm(M(-w * 0.52, h * 0.4, -t - 0.006)));   /* the cavity-back badge */
      if(lk.mark) mark(x, lk.mark, E ? lk.head : lk.face, h * 0.42, Bm(M(-w * 0.52, h * 0.4, -t - 0.009, 0, Math.PI, 0)));
      hx = 0.0; hy = h * 0.45; wide = w; }
    else {   /* ⛳ a half-moon mallet: flat face at the front, round back, a white aim line, a plumber's neck */
      const w = 0.17 * HS, dd = 0.1 * HS, h = 0.042 * HS, sh = new T.Shape(); sh.moveTo(w / 2, 0); sh.absarc(0, 0, w / 2, 0, -Math.PI, true); sh.lineTo(w / 2, 0);
      const g = new T.ExtrudeGeometry(sh, {depth: h, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1, curveSegments: 10}); g.scale(1, dd / (w / 2), 1); g.rotateX(Math.PI / 2); g.translate(0, h + 0.004, 0);
      const C = at(M(-w * 0.5, 0, 0)), Cm = m => x.mm(C, m); paint(x, g, lk.head, C, E);
      x.b.add(new T.BoxGeometry(w * 0.98, h * 0.7, 0.004), lk.face, Cm(M(0, h * 0.55 + 0.002, 0.004)));   /* the face insert */
      x.b.add(new T.BoxGeometry(0.008, 0.003, dd * 0.8), '#E9ECEF', Cm(M(0, h + 0.0095, -dd * 0.45)));   /* the aim line */
      if(E && lk.deco === 'target') [0.62, 0.4].forEach((k2, i) => x.b.add(new T.TorusGeometry(dd * k2 * 0.55, 0.0035, 3, 12), i ? '#E8453C' : '#ECEEF0', Cm(M(0, h + 0.009, -dd * 0.48, Math.PI / 2, 0, 0))));
      else if(lk.mark) mark(x, lk.mark, lk.face, dd * 0.5, Cm(M(-w * 0.24, h + 0.009, -dd * 0.45, -Math.PI / 2, 0, 0)));
      paint(x, new T.BoxGeometry(0.014, 0.03, 0.014), STEEL, at(M(-0.01, h + 0.02, -0.004)), false); paint(x, new T.BoxGeometry(0.026, 0.012, 0.014), STEEL, at(M(-0.004, h + 0.03, -0.004)), false);   /* the plumber's neck */
      hx = 0.004; hy = h + 0.034; wide = w; }
    /* the shaft frame: from the hosel foot, leaning toward +x at the lie */
    const S = at(M(hx, hy, 0, 0, 0, -(Math.PI / 2 - lie))), Sm = m => x.mm(S, m), Ls = Math.max(0.3, L - GRIP - hy);
    x.b.add(new T.CylinderGeometry(0.012, 0.016, 0.06, 8), FER, Sm(M(0, 0.03, 0)));   /* hosel + black ferrule ring */
    x.b.paintV(rod(Ls - 0.05, RS, 8, 0.82), (c => (px, py, pz, nx) => c.clone().lerp(new T.Color('#FFFFFF'), nx < -0.4 ? 0.3 : 0))(new T.Color(lk.shaft)), Sm(M(0, 0.05, 0, 0, 0, 0, 1, 1, 1)));   /* steel shine on one side */
    [0.012, 0.03].forEach(dy => x.b.add(new T.CylinderGeometry(RS * 1.25, RS * 1.25, 0.008, 8), E ? lk.head : STEEL, Sm(M(0, Ls - dy, 0))));   /* two thin bands under the grip */
    const gp = lathe([[0, 0], [RG * 0.62, 0], [RG * 0.78, 0.03], [RG * 0.92, GRIP * 0.6], [RG, GRIP - 0.03], [RG * 1.16, GRIP - 0.012], [RG * 1.1, GRIP], [RG * 0.4, GRIP + 0.004], [0, GRIP + 0.004]], 10, 1);
    x.b.paintV(gp, E ? gloss(lk.grip, false) : matte(lk.grip), Sm(M(0, Ls, 0)));
    const dk = E ? lk.deco : '', band = (y, col, w, hh) => x.b.add(new T.CylinderGeometry(RG * (w || 1.06), RG * (w || 1.06), hh || 0.016, 8), col, Sm(M(0, Ls + y, 0)));
    if(dk === 'storm') [0.07, 0.13, 0.19].forEach((y, i) => band(y, i % 2 ? '#1A1C2C' : '#F5CF67', 1.04, 0.03));   /* 💥 yellow + black storm tape */
    if(dk === 'storm') [0.25, 0.4, 0.55].forEach(f => x.b.add(new T.CylinderGeometry(RS * 1.25, RS * 1.25, 0.012, 8), '#1A1C2C', Sm(M(0, 0.05 + (Ls - 0.05) * f, 0, 0, 0, 0.55))));   /* storm slashes down the shaft */
    if(dk === 'rings') [0.28, 0.5, 0.72].forEach(f => x.b.add(new T.CylinderGeometry(RS * 1.6, RS * 1.6, 0.018, 8), lk.head, Sm(M(0, 0.05 + (Ls - 0.05) * f, 0))));   /* 🌀 blue rings */
    if(dk === 'twine'){ for(let i = 0; i < 4; i++) band(0.05 + i * 0.028, lk.face, 1.08, 0.012); [-1, 1].forEach(s => x.b.add(new T.TorusGeometry(0.016, 0.004, 3, 8), lk.face, Sm(M(s * 0.014, Ls + 0.075, RG + 0.006, 0, 0, s * 0.5, 1, 0.7, 1)))); }   /* 🌾 twine wraps + a bow */
    if(dk === 'feather' && !o.upright){ band(GRIP - 0.05, lk.grip, 1.1, 0.014); x.b.add(P.leaf(0.12, 0.05, 0.15), lk.face, Sm(M(RG * 0.9, Ls + GRIP - 0.055, 0, 0, 0, -0.35))); x.b.add(P.leaf(0.09, 0.04, 0.15), lk.head, Sm(M(RG * 0.9, Ls + GRIP - 0.05, 0.01, 0, 0.5, -0.55))); }   /* 🦅 a real feather tied at the grip */
    if(dk === 'target'){ band(0.06, '#E8453C', 1.06, 0.018); band(0.084, '#ECEEF0', 1.06, 0.018); band(0.108, '#E8453C', 1.06, 0.018); }   /* 🎯 target rings on the grip */
    const top = new T.Vector3(hx + Math.cos(lie) * (Ls + GRIP), hy + Math.sin(lie) * (Ls + GRIP), 0);
    return {kind: k, look: lk.id, earned: E, len: L, lie: lie / D, grip: [top.x, top.y, top.z], hosel: [hx, hy, 0], toe: [-wide, 0, 0]}; }
  /* the 5 club codes: 'gf-driver1' · 'gf-wood1' · 'gf-iron1' · 'gf-wedge1' · 'gf-putter1' */
  const KINDS = ['driver', 'wood', 'iron', 'wedge', 'putter'], NAME = {driver: '🚀 driver', wood: '🪵 fairway wood', iron: '⚙️ iron', wedge: '🥄 wedge', putter: '⛳ putter'};
  const SZ = {driver: [0.76, 0.12, 0.89], wood: [0.7, 0.11, 0.86], iron: [0.58, 0.08, 0.86], wedge: [0.55, 0.1, 0.85], putter: [0.48, 0.14, 0.82]};
  KINDS.forEach(k => P.add('gf-' + k + '1', {name: NAME[k] + ' at address {look: \'\' | ' + Object.keys(LOOK).filter(i => LOOK[i].set || LOOK[i].kind === k).join(' | ') + ', len, lie, upright}', tags: 'golf club ' + k + ' nogshot grandpa knot sport swing',
    kind: 'small', size: SZ[k], story: 'Grandpa Knot carves each club from the moment you earned it', by: '⛳ Nogshot looks → 3dkit 3d-pr5'}, x => {
    const r = club(x, k, Object.assign({}, x.o, {at: null})); return r; }));
  /* 🎒 the stand bag: a round bag (set colour) with a collar, a strap, a pocket, two stand legs, the 5 clubs heads up {look: bronze | silver | gold for the whole bag, bag: {driver: 'blast' …}} */
  P.add('gf-bag1', {name: 'golf stand bag with the 5 clubs, heads up {look, bag: {driver: id …}}', tags: 'golf bag clubs stand strap nogshot club house barn', kind: 'hero', size: [0.42, 0.48, 1.09], story: 'Grandpa Knot\'s barn: your bag, one club of each kind', by: '3dkit 3d-pr5'}, x => {
    const o = x.o, set = LOOK[o.look] && LOOK[o.look].set ? LOOK[o.look] : null, BC = set ? set.head : '#3E6E5A', AC = set ? set.face : '#D9C08A', H = 0.86, R = 0.12, TILT = -0.22;
    const Bf = x.M(0, 0.02, 0.06, TILT, 0, 0), Bm = m => x.mm(Bf, m);
    const bc = matte(BC), ac = new T.Color(AC), dk = new T.Color(tone(BC, -0.12));   /* bands by the bag's OWN height (it leans) */
    paintL(x, lathe([[0, 0], [R * 0.9, 0], [R, 0.04], [R, 0.055], [R * 1.02, H * 0.5], [R, H - 0.1], [R * 1.01, H - 0.09], [R, H - 0.06], [R * 1.08, H - 0.03], [R * 1.08, H], [R * 0.95, H + 0.005], [R * 0.95, H - 0.06], [0, H - 0.06]], 16, 2),
      (X, Y, Z, n, w) => Y >= H - 0.092 ? ac : Y <= 0.05 ? dk : bc(w[0], w[1], w[2], n[0], n[1], n[2]), Bf);
    x.b.paintV(P.bev(0.13, 0.26, 0.05, 0.02), wear(tone(BC, -0.06), {foot: 0, top: 0.1}), Bm(M(0, 0.36, R + 0.012)));   /* the pocket */
    x.b.add(new T.BoxGeometry(0.1, 0.012, 0.012), AC, Bm(M(0, 0.47, R + 0.04)));   /* its zip */
    x.b.add(P.tube([[R * 0.98, 0.18, -0.02], [R * 1.5, 0.48, -0.06], [R * 0.98, H - 0.12, -0.02]], 0.012, 12, 5), tone(BC, -0.18), Bf);   /* the strap */
    [-1, 1].forEach(s => { x.b.paintV(rod(0.66, 0.009, 6), matte(STEEL), x.M(s * 0.075, 0, -0.29, 0.5, 0, s * 0.02)); x.b.add(new T.SphereGeometry(0.016, 8, 6), FER, x.M(s * 0.075, 0.01, -0.29)); });   /* the stand legs */
    const bag = o.bag || {}, slot = {driver: [-0.05, 0.05], wood: [0.05, 0.05], iron: [-0.06, -0.04], wedge: [0.02, -0.06], putter: [0.07, -0.02]};
    KINDS.forEach((k, i) => { const [sx, sz] = slot[k]; club(x, k, {look: bag[k] || (set ? o.look : ''), upright: true, at: Bm(M(sx, H + 0.2, sz, Math.PI, 0.4 + i * 1.1, 0))}); });
    return {}; });
  /* ================= 🎯 3d-pr12 Grandpa Knot's hay-field RANGE (⛳ nog-r4 📨, pitch golf/nog-r4p §2 + §6): 7 ring hearts + egg basket + barn bell + ring sign =================
     Same barn wood + twine as the 🏠 Club House. Ring hearts are kid-chunky (~1–2 m) so they read from 20–180 m; the tee camera looks DOWN the field → tops get the care.
     Every heart returns info {heart: [x, y, z] where a ball "lands in", r, ring} (ring = 1…7, pitch table: bucket 20 m · tub 40 · hay 65 · barrow 90 · trough 120 · wheel 150 · tyre 180). */
  const RW = {wood: '#8E5A2A', woodL: '#B57A42', woodD: '#6B3E1A', grey: '#8C7F6C', greyD: '#6A604F', red: '#7A2E1A', twine: '#C9A14A', chalk: '#EDE3CC', tin: '#9AA2A6', tinD: '#6F777C', rust: '#8A4F2E',
    brass: '#C29A3E', verd: '#5E8A70', hay: '#D2B45E', hayL: '#E2CB7E', hayD: '#A88A3E', rub: '#3A3633', iron: '#4A4440', stone: '#9A938A', ball: '#ECE8DC', grass: '#6E9A3E', grassD: '#55802F', soil: '#6A4630', cloth: '#B8584A'};
  const C3 = h => new T.Color(h), hsh = (a, b, c) => { const s = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return s - Math.floor(s); };
  const woodP = (hex, o) => wear(hex, Object.assign({foot: 0.1, top: 0.22, speck: 0.1}, o));
  const tinP = (hex, o) => { const w = wear(hex, Object.assign({foot: 0.14, top: 0.2, speck: 0.12}, o)), RU = C3(RW.rust), DK = C3(RW.tinD);   /* galvanised: spangle blotches + rust freckles, more near the damp foot */
    return (px, py, pz, nx, ny, nz) => { const c = w(px, py, pz, nx, ny, nz), q = hsh(Math.round(px * 11), Math.round(py * 11), Math.round(pz * 11));
      if(q > 0.86 - (py < 0.2 ? 0.22 : 0)) c.lerp(RU, 0.5); else if(q < 0.12) c.lerp(DK, 0.3); return c; }; };
  const brassP = () => { const g = gloss(RW.brass, true), VG = C3(RW.verd); return (px, py, pz, nx, ny, nz) => { const c = g(px, py, pz, nx, ny, nz); if(hsh(Math.round(px * 24), Math.round(py * 24), Math.round(pz * 24)) > 0.88) c.lerp(VG, 0.45); return c; }; };
  const tuft = (x, at, h, n, col) => { for(let i = 0; i < (n || 5); i++){ const a = i * 2.4, r = 0.012 + (i % 3) * 0.013, hh = h * (0.7 + (i % 3) * 0.18);
    x.b.add(new T.ConeGeometry(0.016, hh, 3), i % 2 ? (col || RW.grass) : RW.grassD, x.mm(at, M(Math.cos(a) * r, hh / 2 - 0.005, Math.sin(a) * r, Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3))); } };   /* a grass tuft: 3-sided blades leaning out */
  const starOn = (x, at, s, R, col) => MARK.sparkle(s).forEach(g => { g.scale(1, 1, 2.5); if(R){ const p = g.attributes.position; for(let i = 0; i < p.count; i++){ const X = p.getX(i); p.setZ(i, p.getZ(i) - (R - Math.sqrt(Math.max(0, R * R - X * X)))); } }
    x.b.add(g, col || RW.chalk, at); });   /* Knot's chalk ⭐ "heart" mark, bent onto a round wall of radius R */
  const loop = (pts, r) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2])), true), pts.length * 2, r, 4, true);

  /* 🪣 ring 1 · 20 m: Knot's tin milk pail */
  P.add('gf-bucket1', {name: '🪣 tin bucket, ring 1 heart 20 m, bail + chalk star (info.heart)', tags: 'bucket tin pail range target ring golf nogshot knot farm', kind: 'hero', size: [1.03, 1.04, 0.94], story: 'clang! Knot\'s old milk pail, ring 1', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, rr = y => 0.4 + 0.075 * (y - 0.08) / 0.74;
    b.paintV(lathe([[0, 0], [0.36, 0], [0.385, 0.02], [0.4, 0.08], [0.44, 0.45], [0.475, 0.82], [0.49, 0.88], [0.515, 0.9], [0.522, 0.922], [0.502, 0.936], [0.482, 0.9], [0.458, 0.82], [0.42, 0.45], [0.38, 0.12], [0.3, 0.1], [0, 0.1]], 22, 2), tinP(RW.tin), x.M());
    [0.3, 0.6].forEach(y => b.paintV(new T.TorusGeometry(rr(y) + 0.004, 0.014, 4, 22), tinP(RW.tinD), x.M(0, y, 0, Math.PI / 2, 0, 0)));   /* pressed ribs */
    b.add(new T.TorusGeometry(0.385, 0.02, 4, 22), RW.tinD, x.M(0, 0.02, 0, Math.PI / 2, 0, 0));   /* the foot ring */
    [-1, 1].forEach(s => { b.paintV(P.bev(0.03, 0.12, 0.09, 0.01), tinP(RW.tinD), x.M(s * (rr(0.8) + 0.012), 0.8, 0)); b.add(new T.SphereGeometry(0.015, 6, 4), RW.iron, x.M(s * (rr(0.8) + 0.028), 0.82, 0)); });   /* ears + rivets */
    b.add(P.tube([[-0.5, 0.82, 0], [-0.47, 0.66, 0.17], [-0.32, 0.53, 0.36], [0, 0.48, 0.468], [0.32, 0.53, 0.36], [0.47, 0.66, 0.17], [0.5, 0.82, 0]], 0.011, 18, 5), RW.iron, x.M());   /* the bail, dropped against the wall */
    b.paintV(P.rod(0.22, 0.032, 8, 1), woodP(RW.woodL, {foot: 0, top: 0.3}), x.M(-0.11, 0.48, 0.474, 0, 0, -Math.PI / 2));   /* its wood grip, hand-polished */
    const R4 = rr(0.66) + 0.006; starOn(x, x.M(0, 0.66, R4, 0.1, 0, 0), 0.2, R4);
    return {heart: [0, 0.93, 0], r: 0.48, ring: 1}; });

  /* 🛁 ring 2 · 40 m: the oval washtub, water in, washboard leaning on it, a soap bar on the rim */
  P.add('gf-tub1', {name: '🛁 washtub of water, ring 2 heart 40 m, washboard + soap (info.heart)', tags: 'washtub tub tin water washboard range target ring golf nogshot knot', kind: 'hero', size: [1.67, 1.37, 0.63], story: 'splash! wash day tub, ring 2', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, OV = 0.78, rr = y => 0.6 + 0.12 * (y - 0.05) / 0.43;
    b.paintV(lathe([[0, 0], [0.58, 0], [0.6, 0.05], [0.66, 0.3], [0.72, 0.48], [0.745, 0.5], [0.75, 0.52], [0.728, 0.53], [0.705, 0.48], [0.645, 0.3], [0.58, 0.08], [0, 0.07]], 26, 2), tinP(RW.tin, {foot: 0.1}), x.M(0, 0, 0, 0, 0, 0, 1, 1, OV));
    [0.17, 0.34].forEach(y => b.paintV(new T.TorusGeometry(rr(y) + 0.004, 0.014, 4, 26), tinP(RW.tinD), x.M(0, y, 0, Math.PI / 2, 0, 0, 1, OV, 1)));
    [-1, 1].forEach(s => b.add(P.tube([[s * 0.69, 0.45, -0.1], [s * 0.79, 0.43, -0.07], [s * 0.82, 0.42, 0], [s * 0.79, 0.43, 0.07], [s * 0.69, 0.45, 0.1]], 0.016, 10, 5), RW.tinD, x.M()));   /* side handles */
    const w = new T.Mesh(new T.CircleGeometry(0.69, 26), x.WATER); w.renderOrder = -1; x.extra(w, x.M(0, 0.4, 0, -Math.PI / 2, 0, 0, 1, OV, 1));
    const R2 = rr(0.25) * OV; starOn(x, x.M(-0.08, 0.26, R2 + 0.004, 0.21, 0, 0), 0.22, rr(0.25) * rr(0.25) / R2);
    const WB = x.mm(x.M(0.4, 0, 0.7, 0, 0.45, 0), M(0, 0, 0, -0.33, 0, 0)), Wm = m => x.mm(WB, m);   /* 🧺 the washboard: wood frame, ridged tin panel */
    [-1, 1].forEach(s => b.paintV(P.bev(0.045, 0.66, 0.035, 0.012), woodP(RW.woodL), Wm(M(s * 0.16, 0.33, 0))));
    [0.13, 0.6].forEach(y => b.paintV(P.bev(0.32, 0.06, 0.03, 0.01), woodP(RW.wood), Wm(M(0, y, 0))));
    b.paintV(new T.BoxGeometry(0.28, 0.4, 0.008), tinP(RW.tin, {foot: 0}), Wm(M(0, 0.365, -0.004)));
    for(let i = 0; i < 9; i++) b.add(new T.CylinderGeometry(0.008, 0.008, 0.28, 5), RW.tinD, Wm(M(0, 0.19 + i * 0.043, 0.002, 0, 0, Math.PI / 2)));
    b.paintV(P.bev(0.11, 0.04, 0.065, 0.012), wear('#D8CFA8', {foot: 0, top: 0.1}), x.M(-0.3, 0.55, -0.528, 0, 0.4, 0));   /* soap bar */
    return {heart: [0, 0.4, 0], r: 0.62, ring: 2}; });

  /* 🌾 ring 3 · 65 m: a square hay bale with two twine bands, straw sticking out, loose straw, Knot's pitchfork stuck in the top (parts fork) */
  P.add('gf-haybale1', {name: '🌾 hay bale, ring 3 heart 65 m, twine + pitchfork (parts fork)', tags: 'hay bale straw twine pitchfork range target ring golf nogshot knot', kind: 'hero', size: [1.53, 0.98, 1.7], story: 'thump! from Knot\'s hayloft, ring 3', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, W = 1.3, H = 0.72, Dp = 0.82, RB = 0.12, R = x.V.r;
    const g = new T.BoxGeometry(W, H, Dp, 14, 8, 8), p = g.attributes.position, v = new T.Vector3(), cl = new T.Vector3();
    for(let i = 0; i < p.count; i++){ v.set(p.getX(i), p.getY(i), p.getZ(i)); cl.set(Math.max(-W / 2 + RB, Math.min(W / 2 - RB, v.x)), Math.max(-H / 2 + RB, Math.min(H / 2 - RB, v.y)), Math.max(-Dp / 2 + RB, Math.min(Dp / 2 - RB, v.z)));
      const d = v.clone().sub(cl); if(d.lengthSq() > 1e-8) d.setLength(RB); v.copy(cl).add(d); v.addScaledVector(d.normalize(), -0.014 * hsh(v.x * 7, v.y * 7, v.z * 7)); p.setXYZ(i, v.x, v.y + H / 2, v.z); }   /* rounded, a little shaggy */
    g.computeVertexNormals(); const base = wear(RW.hay, {foot: 0.12, top: 0.25, speck: 0.06}), HL = C3(RW.hayL), HD = C3(RW.hayD);
    b.paintV(g, (px, py, pz, nx, ny, nz) => { const c = base(px, py, pz, nx, ny, nz); if(Math.abs(nx) > 0.6){ const q = hsh(0, Math.round(py * 40), Math.round(pz * 40)); c.lerp(q > 0.5 ? HL : HD, 0.4); }   /* cut ends: rough + speckled */
      else { const q = hsh(Math.round(px * 3), Math.round(py * 26), Math.round(pz * 26)); c.lerp(q > 0.6 ? HL : HD, Math.abs(q - 0.6) * 0.7); } return c; }, x.M());   /* sides: straw streaks run along the bale */
    const ry = H / 2 + 0.003, rz = Dp / 2 + 0.003, pts = []; [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sz, sy], q) => { for(let k = 0; k < 3; k++){ const a = (q * 90 + k * 45) * D; pts.push([0, H / 2 + sy * (ry - RB) + Math.sin(a) * RB, sz * (rz - RB) + Math.cos(a) * RB]); } });
    [-0.33, 0.33].forEach(bx => b.add(loop(pts.map(q => [bx, q[1], q[2]]), 0.011), RW.twine, x.M()));   /* the 2 twine bands */
    b.add(new T.TorusGeometry(0.02, 0.006, 3, 6), RW.twine, x.M(0.33, H + 0.005, 0.12, Math.PI / 2, 0, 0));   /* the knot */
    for(let i = 0; i < 14; i++){ const s = i % 2 ? 1 : -1, yy = 0.12 + R() * (H - 0.24), zz = (R() - 0.5) * (Dp - 0.2), L = 0.08 + R() * 0.07;   /* straw poking out of the cut ends */
      b.add(new T.ConeGeometry(0.008, L, 3), i % 3 ? RW.hayL : RW.hayD, x.M(s * (W / 2 - 0.01 + L / 2 - 0.02), yy, zz, (R() - 0.5) * 0.6, 0, -s * (Math.PI / 2 + (R() - 0.5) * 0.5))); }
    for(let i = 0; i < 9; i++){ const a = R() * 6.28, rr2 = 0.5 + R() * 0.12; b.add(new T.BoxGeometry(0.18 + R() * 0.08, 0.008, 0.012), i % 2 ? RW.hayL : RW.hay, x.M(Math.cos(a) * rr2 * 1.15, 0.004, Math.sin(a) * rr2 * 0.75, 0, R() * 3, 0)); }   /* loose straw on the ground */
    if(x.on('fork')){ const F = x.M(0.3, H - 0.16, -0.08, 0.18, 0, 0.42), Fm = m => x.mm(F, m);   /* 🔱 Knot's pitchfork, tines in the hay */
      [-0.055, 0, 0.055].forEach(tx => b.add(P.rod(0.3, 0.009, 5, 0.5), RW.iron, Fm(M(tx, 0.3, 0, Math.PI, 0, 0))));
      b.add(P.bev(0.15, 0.03, 0.03, 0.008), RW.iron, Fm(M(0, 0.3, 0))); b.add(P.rod(0.08, 0.016, 6, 1.2), RW.iron, Fm(M(0, 0.3, 0)));
      b.paintV(P.rod(0.86, 0.024, 7, 0.9), woodP(RW.woodL, {foot: 0, top: 0.2}), Fm(M(0, 0.37, 0))); }
    return {heart: [0, H, 0], r: 0.55, ring: 3}; });

  /* 🛞 ring 4 · 90 m: the barn-red wooden wheelbarrow (front +z = the wheel), a little hay in the tray */
  P.add('gf-barrow1', {name: '🛞 wheelbarrow, ring 4 heart 90 m, barn red, hay in (front +z = wheel)', tags: 'wheelbarrow barrow wheel tray range target ring golf nogshot knot', kind: 'hero', size: [0.71, 1.72, 0.75], story: 'rattle! mucking-out barrow, ring 4', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, red = woodP(RW.red, {foot: 0, top: 0.32, speck: 0.12}), WZ = 0.55, WY = 0.262;
    b.paintV(P.bev(0.54, 0.04, 0.72, 0.012), red, x.M(0, 0.5, 0.05));   /* tray floor */
    [-1, 1].forEach(s => { const S = x.M(s * 0.3, 0.62, 0.04, 0, 0, -s * 0.25); b.paintV(P.bev(0.04, 0.26, 0.86, 0.012), red, S);
      b.add(new T.BoxGeometry(0.006, 0.012, 0.82), RW.woodD, x.mm(S, M(s * 0.021, 0, 0)));   /* plank seam */
      [-0.3, 0.05, 0.38].forEach(z => b.add(new T.SphereGeometry(0.012, 5, 4), RW.iron, x.mm(S, M(s * 0.022, 0.07, z))));   /* nail heads */
      b.add(new T.BoxGeometry(0.012, 0.22, 0.06), RW.iron, x.mm(S, M(s * 0.024, 0, -0.4))); });   /* iron corner strap */
    b.paintV(P.bev(0.68, 0.26, 0.04, 0.012), red, x.M(0, 0.62, -0.36, -0.2, 0, 0));   /* back board */
    b.paintV(P.bev(0.62, 0.28, 0.04, 0.012), red, x.M(0, 0.6, 0.47, 0.5, 0, 0));   /* sloped front board */
    const shaft = woodP(RW.woodD, {foot: 0, top: 0.12}), GL = C3(RW.woodL);
    [-1, 1].forEach(s => { b.paintV(P.tube([[s * 0.27, 0.62, -0.9], [s * 0.25, 0.452, -0.32], [s * 0.22, 0.33, 0.2], [s * 0.2, WY, WZ + 0.03]], 0.026, 12, 6), (px, py, pz, nx, ny, nz) => { const c = shaft(px, py, pz, nx, ny, nz); if(pz < -0.72) c.lerp(GL, 0.6); return c; }, x.M());   /* handles, grips rubbed pale */
      b.paintV(P.bev(0.06, 0.18, 0.06, 0.012), woodP(RW.woodD), x.M(s * 0.23, 0.4, 0.25));   /* block under the tray */
      b.paintV(P.tube([[s * 0.25, 0.47, -0.4], [s * 0.27, 0.22, -0.44], [s * 0.29, 0.03, -0.48]], 0.022, 6, 6), woodP(RW.woodD, {foot: 0.15}), x.M());   /* legs */
      b.paintV(P.bev(0.07, 0.035, 0.09, 0.01), woodP(RW.woodD, {foot: 0.3}), x.M(s * 0.29, 0.0175, -0.48)); });
    const Wh = x.M(0, WY, WZ, 0, Math.PI / 2, 0), Wm = m => x.mm(Wh, m);   /* the wheel (axis = x) */
    b.paintV(new T.TorusGeometry(0.218, 0.03, 5, 18), woodP(RW.wood, {foot: 0, top: 0.15}), Wh);
    b.add(new T.TorusGeometry(0.245, 0.017, 4, 20), RW.iron, Wh);
    [0, 1, 2].forEach(k => b.add(P.bev(0.03, 0.42, 0.022, 0.008), RW.wood, Wm(M(0, 0, 0, 0, 0, k * Math.PI / 3))));
    b.add(new T.CylinderGeometry(0.055, 0.055, 0.1, 10), RW.woodD, Wm(M(0, 0, 0, Math.PI / 2, 0, 0)));
    b.add(new T.CylinderGeometry(0.016, 0.016, 0.42, 6), RW.iron, x.M(0, WY, WZ, 0, 0, Math.PI / 2));   /* axle */
    b.paintV(P.mound(0.22, 0.08, 10), wear(RW.hay, {foot: 0, top: 0.25}), x.M(-0.02, 0.52, -0.05, 0, 0, 0, 1.2, 1, 1.3));   /* a forkful of hay */
    for(let i = 0; i < 6; i++) b.add(new T.ConeGeometry(0.008, 0.12, 3), i % 2 ? RW.hayL : RW.hayD, x.M(-0.1 + i * 0.04, 0.6, -0.12 + (i % 3) * 0.08, 0.5 - (i % 3) * 0.4, 0, (i - 2.5) * 0.25));
    return {heart: [0, 0.55, 0.05], r: 0.32, ring: 4}; });

  /* 🐄 ring 5 · 120 m: the cattle water trough on two stones, with the red cast-iron hand pump at its end */
  P.add('gf-trough1', {name: '🐄 water trough + hand pump (−x), ring 5 heart 120 m', tags: 'trough water cattle pump stone range target ring golf nogshot knot', kind: 'hero', size: [2.47, 0.72, 1.33], story: 'big splash! the cows\' trough, ring 5', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, wd = woodP(RW.woodD, {foot: 0.25, story: 'moss', storyH: 0.35, top: 0.18}), st = wear(RW.stone, {foot: 0.05, story: 'moss', storyH: 0.14, top: 0.2});
    [-0.6, 0.6].forEach(sx => b.paintV(P.bev(0.42, 0.12, 0.72, 0.03), st, x.M(sx, 0.06, 0, 0, x.V.lean() * 3, 0)));   /* stone blocks */
    b.paintV(P.bev(1.8, 0.05, 0.52, 0.012), wd, x.M(0, 0.145, 0));
    [-1, 1].forEach(s => [0.29, 0.52].forEach((y, k) => { const PL = x.M(0, y, s * 0.285, s * 0.08, 0, 0); b.paintV(P.bev(1.84, 0.235, 0.05, 0.012), wd, PL);
      if(k) [-0.82, 0.82].forEach(nx => b.add(new T.SphereGeometry(0.013, 5, 4), RW.iron, x.mm(PL, M(nx, 0, s * 0.027)))); }));
    [-1, 1].forEach(s => b.paintV(P.bev(0.05, 0.5, 0.64, 0.012), wd, x.M(s * 0.92, 0.39, 0)));
    [-0.55, 0.55].forEach(sx => [-1, 1].forEach(s => { b.add(new T.BoxGeometry(0.06, 0.52, 0.012), RW.iron, x.M(sx, 0.39, s * 0.318, s * 0.08, 0, 0)); b.add(new T.BoxGeometry(0.06, 0.015, 0.06), RW.iron, x.M(sx, 0.645, s * 0.3)); }));   /* iron straps */
    const w = new T.Mesh(new T.PlaneGeometry(1.8, 0.5), x.WATER); w.renderOrder = -1; x.extra(w, x.M(0, 0.53, 0, -Math.PI / 2, 0, 0));
    starOn(x, x.M(0.35, 0.5, 0.315, 0.08, 0, 0), 0.24);
    const red = woodP(RW.red, {foot: 0.05, top: 0.3, speck: 0.14}), PX = -1.12;   /* ⛲ the hand pump */
    b.paintV(P.bev(0.3, 0.16, 0.3, 0.03), st, x.M(PX, 0.08, 0));
    b.paintV(lathe([[0, 0], [0.11, 0], [0.11, 0.04], [0.075, 0.08], [0.07, 0.6], [0.085, 0.64], [0.095, 0.82], [0.08, 0.86], [0.04, 0.9], [0, 0.9]], 12, 2), red, x.M(PX, 0.16, 0));
    b.paintV(P.tube([[PX + 0.06, 0.88, 0], [PX + 0.2, 0.86, 0], [PX + 0.3, 0.82, 0], [PX + 0.34, 0.75, 0]], 0.03, 8, 6), red, x.M());   /* spout over the water */
    b.add(new T.SphereGeometry(0.028, 6, 4), RW.iron, x.M(PX, 1.07, 0));
    b.paintV(P.tube([[PX - 0.02, 1.07, 0], [PX - 0.16, 1.15, 0], [PX - 0.3, 1.24, 0], [PX - 0.36, 1.28, 0]], 0.02, 8, 5), (c => () => c)(C3(RW.iron)), x.M());   /* the handle */
    b.add(new T.SphereGeometry(0.035, 7, 5), RW.iron, x.M(PX - 0.37, 1.29, 0));
    return {heart: [0, 0.53, 0], r: 0.85, ring: 5}; });

  /* ☸️ ring 6 · 150 m: an old wagon wheel lying flat in the grass, tufts growing up between the spokes */
  P.add('gf-wheel1', {name: '☸️ wagon wheel lying flat, ring 6 heart 150 m, grass in the gaps', tags: 'wagon wheel spokes hub flat range target ring golf nogshot knot', kind: 'hero', size: [1.6, 1.61, 0.35], story: 'knock! off Knot\'s old hay wagon, ring 6', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, V2 = a => a.map(q => new T.Vector2(q[0], q[1])), gw = woodP(RW.grey, {foot: 0.06, story: 'moss', storyH: 0.08, top: 0.3});
    b.paintV(new T.LatheGeometry(V2([[0.68, 0.012], [0.776, 0.004], [0.782, 0.096], [0.686, 0.104], [0.68, 0.012]]), 30), gw, x.M());   /* felloes */
    for(let k = 0; k < 6; k++){ const a = k * Math.PI / 3 + 0.26; b.add(new T.BoxGeometry(0.11, 0.006, 0.006), RW.greyD, x.M(Math.cos(a) * 0.73, 0.106, Math.sin(a) * 0.73, 0, -a, 0)); }   /* felloe joints */
    b.paintV(new T.LatheGeometry(V2([[0.778, 0.006], [0.806, 0.006], [0.806, 0.086], [0.778, 0.086], [0.778, 0.006]]), 30), tinP(RW.iron, {foot: 0, top: 0.1}), x.M());   /* iron tyre */
    b.paintV(lathe([[0, 0], [0.1, 0], [0.13, 0.05], [0.142, 0.15], [0.13, 0.25], [0.09, 0.31], [0.04, 0.325], [0, 0.325]], 14, 2), gw, x.M());
    [0.07, 0.235].forEach(y => b.add(new T.TorusGeometry(0.138, 0.012, 4, 14), RW.iron, x.M(0, y, 0, Math.PI / 2, 0, 0)));
    b.add(new T.CylinderGeometry(0.045, 0.05, 0.03, 8), RW.iron, x.M(0, 0.325, 0));
    for(let k = 0; k < 12; k++){ const a = k * Math.PI / 6, F = x.M(0, 0, 0, 0, -a, 0);   /* spokes: hub → felloe, dished a little */
      b.paintV(P.rod(0.6, 0.024, 6, 0.72), woodP(RW.grey, {foot: 0, top: 0.32, speck: 0.12}), x.mm(F, M(0.12, 0.16, 0, 0, 0, -1.742))); }
    [[0.45, 0.3], [0.42, 1.9], [0.48, 3.4], [0.4, 4.6], [0.5, 5.6]].forEach(([r, a], i) => tuft(x, x.M(Math.cos(a) * r, 0, Math.sin(a) * r), 0.2 + (i % 2) * 0.06, 6));
    [[0.9, 1.1], [0.88, 4.0]].forEach(([r, a]) => tuft(x, x.M(Math.cos(a) * r * 0.92, 0, Math.sin(a) * r * 0.92), 0.16, 5));
    return {heart: [0, 0.1, 0], r: 0.7, ring: 6}; });

  /* 🚜 ring 7 · 180 m: an old tractor tyre lying flat, chevron lugs, dusty top, soil + grass inside (parts soil), chalk ⭐ on the wall */
  P.add('gf-tyre1', {name: '🚜 tractor tyre lying flat, ring 7 heart 180 m (parts soil)', tags: 'tyre tire tractor rubber flat range target ring golf nogshot knot', kind: 'hero', size: [1.93, 1.93, 0.49], story: 'boing! off Knot\'s old red tractor, ring 7', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, rub = wear(RW.rub, {foot: 0.08, top: 0.34, speck: 0.07});
    b.paintV(new T.LatheGeometry([[0.56, 0.02], [0.7, 0.0], [0.85, 0.01], [0.92, 0.06], [0.95, 0.16], [0.955, 0.24], [0.95, 0.32], [0.92, 0.42], [0.85, 0.47], [0.7, 0.48], [0.56, 0.46], [0.52, 0.42], [0.505, 0.32], [0.505, 0.16], [0.52, 0.06], [0.56, 0.02]].map(q => new T.Vector2(q[0], q[1])), 30), rub, x.M());
    for(let k = 0; k < 22; k++) [0.15, 0.33].forEach((y, r2) => { const a = (k + r2 * 0.5) * Math.PI * 2 / 22; b.paintV(new T.BoxGeometry(0.05, 0.15, 0.085), rub, x.M(0, 0, 0, 0, -a, 0).multiply(M(0.94, y, 0, r2 ? -0.6 : 0.6, 0, 0))); });   /* chevron lugs */
    starOn(x, x.M(0, 0.483, 0.7, -Math.PI / 2, 0, 0), 0.24);
    if(x.on('soil')){ b.paintV(new T.CylinderGeometry(0.515, 0.515, 0.2, 20), wear(RW.soil, {foot: 0, top: 0, speck: 0.12}), x.M(0, 0.1, 0)); b.paintV(P.mound(0.515, 0.06, 14), wear(RW.soil, {foot: 0, top: 0.1, speck: 0.12}), x.M(0, 0.2, 0));
      [[0.3, 0.4], [0.32, 2.5], [0.28, 4.4], [0.1, 1.2]].forEach(([r, a], i) => tuft(x, x.M(Math.cos(a) * r, 0.24, Math.sin(a) * r), 0.18 + (i % 2) * 0.05, 6)); }
    return {heart: [0, 0.07, 0], r: 0.5, ring: 7}; });

  /* 🥚 the egg basket of golf balls (on the tee, Range HUD + setup tile): woven, straw nest inside, balls nestled like eggs {n 0–30}, gingham cloth over the rim */
  P.add('gf-eggbasket1', {name: '🥚 egg basket of golf balls {n 0–30}, straw nest, gingham', tags: 'egg basket golf balls nest range tee golf nogshot knot', kind: 'hero', size: [0.44, 0.48, 0.41], story: '"they look like eggs, don\'t they?" Knot\'s basket of balls', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, n = Math.max(0, Math.min(30, x.o.n == null ? 12 : Math.round(x.o.n))), RIM = 0.17, base = woodP(RW.hayD, {foot: 0.1, top: 0.12}), HL = C3(RW.wood);
    b.paintV(lathe([[0, 0], [0.12, 0], [0.15, 0.02], [0.185, 0.08], [0.205, 0.15], [0.212, RIM], [0.2, RIM + 0.008], [0.19, 0.15], [0.172, 0.08], [0.14, 0.035], [0, 0.03]], 24, 2),
      (px, py, pz, nx, ny, nz) => { const c = base(px, py, pz, nx, ny, nz); if((Math.floor((Math.atan2(pz, px) + 3.2) * 24 / 6.283) + Math.floor(py * 45)) % 2) c.lerp(HL, 0.3); return c; }, x.M());   /* the weave */
    b.add(new T.TorusGeometry(0.206, 0.016, 5, 24), RW.hayD, x.M(0, RIM, 0, Math.PI / 2, 0, 0)); b.add(new T.TorusGeometry(0.2, 0.008, 3, 24), RW.wood, x.M(0, 0.09, 0, Math.PI / 2, 0, 0));
    b.paintV(P.mound(0.18, 0.05, 14), wear(RW.hay, {foot: 0, top: 0.3}), x.M(0, 0.072, 0));   /* straw nest */
    const spots = [[0, 0, 0]]; for(let k = 0; k < 6; k++) spots.push([0.066, k * 1.047, 0]); for(let k = 0; k < 9; k++) spots.push([0.13, k * 0.698 + 0.3, 0]);
    for(let k = 0; k < 6; k++) spots.push([0.04, k * 1.047 + 0.52, 1]); for(let k = 0; k < 8; k++) spots.push([0.105, k * 0.785 + 0.2, 1]);
    const BR = 0.03, shade = C3(RW.ball), dk = C3('#B9B4A6'), bc = new T.Color();
    spots.slice(0, n).forEach(([r, a, L]) => b.paintV(new T.SphereGeometry(BR, 8, 5), (px, py, pz, nx, ny) => bc.copy(shade).lerp(dk, ny < -0.2 ? 0.4 : 0), x.M(Math.cos(a) * r, 0.118 + BR * 0.8 + L * BR * 1.6, Math.sin(a) * r)));
    const CL = x.M(0.02, RIM + 0.012, 0.2, 0.9, 0, 0), cf = (f, g) => { const p = g.attributes.position.array, i = f * 9, cx = (p[i] + p[i + 3] + p[i + 6]) / 3, cz = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
      return C3((Math.floor(cx * 40 + 9) + Math.floor(cz * 40 + 9)) % 2 ? RW.cloth : RW.chalk); };
    b.paint(new T.BoxGeometry(0.16, 0.01, 0.1, 6, 1, 4), cf, x.mm(CL, M(0, 0, 0.03)));   /* the gingham flap over the rim */
    b.add(P.tube([[-0.206, RIM, 0], [-0.18, 0.31, 0], [0, 0.4, 0], [0.18, 0.31, 0], [0.206, RIM, 0]], 0.013, 18, 5), RW.hayD, x.M());   /* arched handle */
    [-1, 1].forEach(s => b.add(P.lash(0.014, 3, 0.005), RW.twine, x.M(s * 0.195, RIM + 0.05, 0, 0, 0, s * 0.35)));
    return {mouth: [0, RIM, 0], r: 0.19, n}; });

  /* 🔔 Knot's brass barn bell on its post (Knot's call): little red gable roof, swing arm + pull rope down to a cleat, a lucky horseshoe */
  P.add('gf-bell1', {name: '🔔 brass barn bell on a post, pull rope (Knot\'s call, info.bell)', tags: 'bell brass barn post rope call range golf nogshot knot', kind: 'hero', size: [0.98, 0.72, 2.82], story: 'ding-dong! "Hit the wagon wheel!" Knot\'s call', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, V = x.V, red = woodP(RW.red, {foot: 0, top: 0.3}), pw = woodP(RW.wood, {foot: 0.12, top: 0.25});
    b.paintV(P.mound(0.26, 0.09, 12), wear(RW.soil, {foot: 0, top: 0.1}), x.M());
    [[0.2, 0.6], [-0.18, 2.4], [0.05, 4.3]].forEach(([r, a]) => b.paintV(P.bev(0.11, 0.07, 0.09, 0.025), wear(RW.stone, {foot: 0.04, top: 0.2}), x.M(Math.cos(a) * r, 0.04, Math.sin(a) * r, 0, a, 0.2)));
    b.paintV(P.bev(0.14, 2.1, 0.14, 0.03), pw, x.M(0, 1.05, 0, V.lean(), 0, V.lean()));   /* the post */
    const BS = 1.5, MO = 2.2, CR = MO + 0.305 * BS;   /* the bell is the hero: big enough to read from the tee */
    b.paintV(P.bev(0.86, 0.1, 0.16, 0.025), pw, x.M(0, 2.13, 0));   /* cross beam */
    [-1, 1].forEach(s => b.paintV(P.bev(0.07, 0.56, 0.13, 0.015), pw, x.M(s * 0.37, 2.46, 0)));   /* cheeks */
    b.add(new T.CylinderGeometry(0.02, 0.02, 0.8, 6), RW.iron, x.M(0, CR + 0.03, 0, 0, 0, Math.PI / 2));   /* axle */
    b.paintV(P.bev(0.28, 0.07, 0.1, 0.015), pw, x.M(0, CR + 0.03, 0));   /* yoke block */
    b.paintV(lathe([[0, 0], [0.04, 0], [0.09, 0.015], [0.11, 0.055], [0.115, 0.105], [0.13, 0.175], [0.16, 0.245], [0.18, 0.28], [0.175, 0.3], [0.15, 0.305], [0.145, 0.275], [0.12, 0.205], [0.1, 0.125], [0.08, 0.065], [0, 0.055]], 20, 2), brassP(), x.M(0, CR, 0, Math.PI, 0, 0, BS, BS, BS));   /* the bell, mouth down */
    b.add(new T.TorusGeometry(0.15 * BS, 0.012, 4, 20), RW.brass, x.M(0, MO + 0.06 * BS, 0, Math.PI / 2, 0, 0));   /* sound bow ring */
    b.add(new T.SphereGeometry(0.05, 7, 5), RW.iron, x.M(0, MO - 0.02, 0)); b.add(new T.CylinderGeometry(0.01, 0.01, 0.4, 4), RW.iron, x.M(0, MO + 0.2, 0));   /* clapper */
    const RY = CR + 0.12; b.paintV(P.bev(0.9, 0.05, 0.05, 0.012), pw, x.M(0, RY, 0));   /* ridge */
    [-1, 1].forEach(s => { const R0 = x.M(0, RY - 0.06, s * 0.16, s * 0.5, 0, 0); b.paintV(P.bev(0.98, 0.035, 0.36, 0.01), red, R0); [-0.07, 0.07].forEach(dz => b.add(new T.BoxGeometry(0.96, 0.006, 0.012), RW.woodD, x.mm(R0, M(0, 0.02, dz)))); });   /* little red gable roof */
    b.paintV(P.bev(0.04, 0.04, 0.4, 0.01), pw, x.M(0.3, CR + 0.03, 0.19));   /* swing arm */
    b.add(P.tube([[0.3, CR + 0.01, 0.38], [0.25, 2.1, 0.25], [0.13, 1.4, 0.12], [0.05, 1.04, 0.085]], 0.012, 14, 4), RW.twine, x.M());   /* pull rope */
    b.paintV(P.bev(0.04, 0.16, 0.04, 0.01), pw, x.M(0, 1.0, 0.09)); b.add(P.lash(0.022, 2, 0.007), RW.twine, x.M(0, 1.02, 0.09));   /* cleat + wraps */
    b.add(new T.TorusGeometry(0.06, 0.013, 4, 10, Math.PI * 1.4), RW.iron, x.M(0, 1.62, 0.082, 0, 0, -Math.PI * 1.2));   /* lucky horseshoe */
    return {bell: [0, MO + 0.2, 0], rope: [0.05, 1.04, 0.085], mouth: [0, MO, 0]}; });

  /* 🪧 the painted ring sign: two stakes, a barn-red plank board leaning back, chalk paint border + text {text: '90 m\n20 · 40 · 80'} (digits · m · x · / · - · ·, '\n' = line 2 smaller) */
  const GLYPH = {'0': [0.6, [[0, 0, 0.6, 0], [0.6, 0, 0.6, 1], [0.6, 1, 0, 1], [0, 1, 0, 0]]], '1': [0.4, [[0.25, 0, 0.25, 1], [0.25, 1, 0.05, 0.8], [0.02, 0, 0.42, 0]]], '2': [0.6, [[0, 1, 0.6, 1], [0.6, 1, 0.6, 0.5], [0.6, 0.5, 0, 0.5], [0, 0.5, 0, 0], [0, 0, 0.6, 0]]],
    '3': [0.6, [[0, 1, 0.6, 1], [0.6, 1, 0.6, 0], [0.6, 0, 0, 0], [0.15, 0.5, 0.6, 0.5]]], '4': [0.6, [[0, 1, 0, 0.45], [0, 0.45, 0.6, 0.45], [0.45, 1, 0.45, 0]]], '5': [0.6, [[0.6, 1, 0, 1], [0, 1, 0, 0.55], [0, 0.55, 0.6, 0.55], [0.6, 0.55, 0.6, 0], [0.6, 0, 0, 0]]],
    '6': [0.6, [[0.6, 1, 0, 1], [0, 1, 0, 0], [0, 0, 0.6, 0], [0.6, 0, 0.6, 0.5], [0.6, 0.5, 0, 0.5]]], '7': [0.6, [[0, 1, 0.6, 1], [0.6, 1, 0.2, 0]]], '8': [0.6, [[0, 0, 0.6, 0], [0.6, 0, 0.6, 1], [0.6, 1, 0, 1], [0, 1, 0, 0], [0, 0.5, 0.6, 0.5]]],
    '9': [0.6, [[0.6, 0.5, 0, 0.5], [0, 0.5, 0, 1], [0, 1, 0.6, 1], [0.6, 1, 0.6, 0], [0.6, 0, 0, 0]]], m: [0.6, [[0, 0, 0, 0.6], [0, 0.6, 0.6, 0.6], [0.3, 0.6, 0.3, 0], [0.6, 0.6, 0.6, 0]]], x: [0.5, [[0, 0, 0.5, 0.6], [0, 0.6, 0.5, 0]]],
    '/': [0.5, [[0, 0, 0.5, 1]]], '-': [0.5, [[0.05, 0.5, 0.45, 0.5]]], '·': [0.2, [[0.06, 0.5, 0.14, 0.5]]], ' ': [0.35, []]};
  P.add('gf-ringsign1', {name: '🪧 painted ring sign {text, 2 lines: 90 m / 20 · 40 · 80}, digits m x / · -', tags: 'sign board ring points painted text range golf nogshot knot', kind: 'hero', size: [0.86, 0.17, 0.99], story: 'read the reward before you choose (plan ahead)', by: '⛳ nog-r4 → 3dkit 3d-pr12'}, x => {
    const b = x.b, V = x.V, red = woodP(RW.red, {foot: 0, top: 0.3, speck: 0.14}), pw = woodP(RW.wood, {foot: 0.2, top: 0.25});
    [-1, 1].forEach(s => { b.paintV(P.bev(0.06, 0.98, 0.06, 0.015), pw, x.M(s * 0.3, 0.49, -0.03, -0.12, 0, V.lean())); b.add(P.lash(0.032, 2, 0.007), RW.twine, x.M(s * 0.3, 0.86, -0.074, -0.12, 0, 0)); tuft(x, x.M(s * 0.3, 0, 0.02), 0.13, 5); });
    const B = x.M(0, 0.73, -0.006, -0.12, 0, 0), Bm = m => x.mm(B, m);
    [0.112, -0.112].forEach(y => b.paintV(P.bev(0.86, 0.22, 0.045, 0.012), red, Bm(M(0, y, 0))));
    [[0, 0.205, 0.8, 0.018], [0, -0.205, 0.8, 0.018], [0.39, 0, 0.018, 0.41], [-0.39, 0, 0.018, 0.41]].forEach(([bx, by, w, h]) => b.add(new T.BoxGeometry(w, h, 0.004), RW.chalk, Bm(M(bx, by, 0.024))));   /* painted border */
    [[-0.38, 0.2], [0.38, 0.2], [-0.38, -0.2], [0.38, -0.2]].forEach(([nx, ny]) => b.add(new T.SphereGeometry(0.011, 5, 4), RW.iron, Bm(M(nx, ny, 0.026))));
    const lines = String(x.o.text == null ? '90 m\n20 · 40 · 80' : x.o.text).split('\n').slice(0, 2), hs = [lines.length > 1 ? 0.15 : 0.2, 0.09], gap = 0.045;
    const tot = hs[0] + (lines.length > 1 ? gap + hs[1] : 0); let y0 = tot / 2;
    lines.forEach((ln, li) => { let h = hs[li]; const chars = [...ln].map(ch => GLYPH[ch] || GLYPH[ch.toLowerCase()] || null).filter(Boolean), wid = g => chars.reduce((s2, c) => s2 + (c[0] + 0.28) * g, 0) - 0.28 * g;
      if(wid(h) > 0.7) h *= 0.7 / wid(h); const t = Math.max(0.012, h * 0.16), wL = wid(h); let cx = -wL / 2; y0 -= hs[li];
      chars.forEach(([cw, segs]) => { segs.forEach(([x1, y1, x2, y2]) => { const ax = cx + x1 * h, ay = y0 + y1 * h, bx2 = cx + x2 * h, by2 = y0 + y2 * h, L = Math.hypot(bx2 - ax, by2 - ay);
        b.add(new T.BoxGeometry(L + t, t, 0.005), RW.chalk, Bm(M((ax + bx2) / 2, (ay + by2) / 2, 0.025, 0, 0, Math.atan2(by2 - ay, bx2 - ax)))); }); cx += (cw + 0.28) * h; });
      y0 -= gap; });
    return {text: lines.join('\n')}; });
});
// 🗂️ FAMILY gf END
