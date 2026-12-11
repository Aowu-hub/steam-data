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
});
// 🗂️ FAMILY gf END
