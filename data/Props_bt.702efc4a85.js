// 🗂️ FAMILY bt START — 🛶 Grandma Noi's rowboat (🧳 av-farm3c draft → 🧊 3DKit pools it). Bow +x, keel on y 0, the oars are 2 extra meshes (oarL / oarR) that turn at their oarlocks.
window.ThreeProps.family('bt', P => {
  const T = P.T, M = (...a) => P.M0(...a), G = P.G, C = h => new T.Color(h), mix = (a, c, k) => C(a).lerp(C(c), Math.max(0, Math.min(1, k)));
  /* 🛶 เรือพาย a Thai rowboat: one smooth lofted hull (sheer sweeps up at bow + stern), red paint with a white band, dark tar below the waterline, worn wood inside,
     2 seats, floorboards, rope rubbing strake, a painted eye at the bow, Mae Ya Nang's cloth ribbons + a jasmine garland on the bow post (the boat's guardian, for a safe trip) */
  P.add('bt-rowboat1', {solid: false, name: "Grandma Noi's rowboat เรือพาย, oars = extras oarL/oarR (bow +x, info.seat/oarlocks)", tags: 'boat rowboat ruea phai row oar sea dock fishing thai island1', kind: 'set', size: [2.28, 2.2, 0.8], story: "Grandma Noi's boat: Mae Ya Nang's cloth keeps the trip safe", by: '🧳 av-farm3c → 3dkit 3d-pr15'}, x => {
    const b = x.b, Mx = x.M, R = x.V.r, Lh = 2.2, B = 0.82, D = 0.34, NS = 26, NK = 14, ON = x.o.oars !== false;
    const half = t => B / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.1)), 0.62) + 0.012, top = t => D + 0.2 * Math.pow(Math.abs(t), 3.2) * (t > 0 ? 1.15 : 0.8), bot = t => 0.0 + 0.16 * Math.pow(Math.abs(t), 3);
    const loft = (inset, lift) => { const P0 = [], I = []; for(let i = 0; i <= NS; i++){ const t = -1 + 2 * i / NS, xx = t * Lh / 2, w = Math.max(0.004, half(t) - inset), y0 = bot(t) + lift, y1 = top(t);
        for(let k = 0; k <= NK; k++){ const f = -Math.PI / 2 + Math.PI * k / NK, z = w * Math.sin(f), y = y0 + (y1 - y0) * Math.pow(1 - Math.cos(f), 0.75); P0.push(xx, y, z); } }
      for(let i = 0; i < NS; i++) for(let k = 0; k < NK; k++){ const a = i * (NK + 1) + k, c = a + NK + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const outer = loft(0, 0);   /* faces out */
    b.paintV(outer, (px, py, pz) => { const t = px / (Lh / 2), tp = top(t), wl = 0.11 + 0.03 * Math.abs(t); const n = (Math.sin(px * 31 + pz * 17) + Math.sin(px * 13 - py * 40)) * 0.5;
      if(py < wl) return mix('#3E3430', '#2C2420', 0.5 + n * 0.3);   /* tar below the water */
      if(py < wl + 0.025) return mix('#5E6A5A', '#4A5046', 0.4 + n * 0.3);   /* tide line */
      if(py > tp - 0.075 && py < tp - 0.035) return mix('#F4EEE0', '#E2D6BC', 0.3 + n * 0.3);   /* white band */
      if(py >= tp - 0.035) return C('#8A5A32');
      return mix('#D9533A', '#B8412C', 0.45 + n * 0.35 + (py < wl + 0.06 ? 0.3 : 0)); }, Mx());
    const inner = loft(0.022, 0.035); inner.setIndex(Array.from(inner.index.array).reverse()); inner.computeVertexNormals(); b.paintV(inner, (px, py, pz) => { const n = Math.sin(px * 40) * 0.5 + Math.sin(pz * 60 + px * 7) * 0.5; return mix('#B98A55', '#8E6238', 0.35 + n * 0.25 + (py < 0.12 ? 0.25 : 0)); }, Mx());
    /* gunwale rails (rubbing strake + cap) */
    for(const sd of [-1, 1]){ const pts = []; for(let i = 1; i < NS; i++){ const t = -1 + 2 * i / NS; pts.push([t * Lh / 2, top(t) - 0.005, sd * (half(t) - 0.008)]); }
      b.add(P.tube(pts, 0.022, 40, 5), '#7A4A26', Mx()); const p2 = pts.map(p => [p[0], p[1] - 0.09, p[2] * 1.025 + sd * 0.006]); b.add(P.tube(p2.slice(2, -2), 0.014, 30, 4), '#D8C08A', Mx()); }
    /* stem + stern posts curling up */
    b.add(P.tube([[Lh / 2 - 0.06, top(0.95) - 0.12, 0], [Lh / 2 + 0.01, top(1) + 0.02, 0], [Lh / 2 + 0.02, top(1) + 0.14, 0], [Lh / 2 - 0.03, top(1) + 0.22, 0]], 0.03, 10, 6), '#8A5A32', Mx());
    b.add(P.tube([[-Lh / 2 + 0.06, top(-0.95) - 0.1, 0], [-Lh / 2 - 0.01, top(-1) + 0.04, 0], [-Lh / 2 + 0.01, top(-1) + 0.12, 0]], 0.028, 8, 6), '#8A5A32', Mx());
    /* 🎀 Mae Ya Nang: three cloth ribbons + a jasmine garland on the bow post */
    const bx = Lh / 2 - 0.02, by = top(1) + 0.15; ['#E8456A', '#D4AE52', '#3FA36B'].forEach((c, i) => { const z = (i - 1) * 0.022; b.add(P.tube([[bx, by, z], [bx - 0.03, by - 0.07, z + (i - 1) * 0.02], [bx - 0.02, by - 0.15, z + (i - 1) * 0.035]], 0.009, 8, 3), c, Mx()); });
    for(let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; b.add(G.ico1, k % 2 ? '#F4EFDC' : '#F7F1DA', Mx(bx - 0.005 + Math.cos(a) * 0.04, by - 0.02, Math.sin(a) * 0.04, 0, 0, 0, 0.026)); }
    b.add(G.ico1, '#E8456A', Mx(bx - 0.005, by - 0.07, 0, 0, 0, 0, 0.03));
    /* 👁️ painted bow eyes (old boats see the way home) */
    for(const sd of [-1, 1]){ const t = 0.8, xx = t * Lh / 2, z = sd * (half(t) + 0.004), y = top(t) - 0.13; b.add(G.ico1, '#F4EEE0', Mx(xx, y, z, 0, 0, 0, 0.07, 0.045, 0.012)); b.add(G.ico1, '#1E1A16', Mx(xx + 0.008, y, z + sd * 0.004, 0, 0, 0, 0.034, 0.034, 0.012)); }
    /* seats (thwarts), knees, floorboards */
    const SEAT = [-0.15, 0.27], Sy = D - 0.1; for(const sx of SEAT){ const w = half(sx / (Lh / 2)) * 2 - 0.06; b.add(P.bev(0.2, 0.04, w, 0.012), '#C99257', Mx(sx, Sy, 0)); }
    b.add(P.bev(0.36, 0.035, 0.5, 0.01), '#BE8A50', Mx(-0.72, top(-0.65) - 0.11, 0));   /* stern bench (Grandma's seat) */
    for(let k = -3; k <= 3; k++) b.add(G.box, k % 2 ? '#A87444' : '#9C6A3A', Mx(-0.1 + k * 0.17, 0.07, 0, 0, 0, 0, 0.15, 0.02, 0.34 - Math.abs(k) * 0.02));
    /* oarlocks */
    const OL = []; for(const sd of [-1, 1]){ const t = SEAT[0] / (Lh / 2) + 0.18, xx = t * Lh / 2 + 0.05, z = sd * (half(t) - 0.005), y = top(t) + 0.02; b.add(G.cyl6, '#5B3A22', Mx(xx, y + 0.03, z, 0, 0, 0, 0.03, 0.08, 0.03)); OL.push([xx, y + 0.06, z]); }
    /* a bailer + coiled rope (lived in) */
    b.add(P.lathe([[0, 0], [0.05, 0], [0.065, 0.06], [0.06, 0.07]], 10), '#C9A86A', Mx(0.62, 0.075, 0.1)); b.add(new T.TorusGeometry(0.07, 0.016, 4, 12), '#D8C08A', Mx(0.66, 0.09, -0.1, Math.PI / 2, 0, 0));
    if(ON){ OL.forEach((p, i) => { const sd = i ? 1 : -1, ob = new P.K.Bld(); ob.add(P.rod(0.9, 0.02, 6), '#C99257', M(0, 0, 0, 0, 0, Math.PI / 2)); ob.add(P.bev(0.32, 0.12, 0.022, 0.008), '#D9533A', M(-0.84, 0, 0)); ob.add(P.bev(0.06, 0.125, 0.024, 0.006), '#F4EEE0', M(-0.66, 0, 0)); ob.add(G.cyl6, '#7A4A26', M(0.08, 0, 0, 0, 0, Math.PI / 2, 0.034, 0.18, 0.034));
        const m = ob.mesh(); m.geometry.translate(0.28, 0, 0); m.name = sd < 0 ? 'oarL' : 'oarR';   /* pivot = the oarlock */
        x.extra(m, Mx(p[0], p[1], p[2], 0, sd < 0 ? -Math.PI / 2 - 0.25 : Math.PI / 2 + 0.25, 0.35)); }); }   /* 3d-pr16: +0.35 both sides (Rz before Ry: sd * 0.35 lifted oarL's blade 0.6 m — 📨 Avateer Animation) · oar runs out sideways, blade down to the water · the game turns it about its pivot */
    return {seat: [SEAT[0] - 0.02, Sy + 0.02, 0], seat2: [SEAT[1], Sy + 0.02, 0], stern: [-0.72, top(-0.65) - 0.09, 0], deck: 0.08, oarlocks: OL, bow: [bx, by, 0], waterline: 0.12, len: Lh + 0.1}; });
});
// 🗂️ FAMILY bt END
