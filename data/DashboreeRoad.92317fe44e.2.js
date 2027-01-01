
/* ================= ⚓ the 3D view ================= */
window.DBV = window.DBV || {};
DBV.road = (function(){
'use strict';
const OZ = S => Math.min(0, 10.4 - S.zS);   /* 🗺️ the start quay always sits at the same spot (the wreck is right behind) — a longer harbour reaches further out to sea */
const AX = 0, TY = 0.9, WY = 0.64, LOGR = 0.27, HW = 3.0, LOWF = 0.3;   /* deck height · water level · log radius · warehouse depth */
const CK = [['#FF8FB1', '#FFE0EA', '#FF5DA2'], ['#FFF4E0', '#FFD166', '#FF7A45'], ['#9FD3F5', '#E3F4FF', '#39C6E8']];   /* 🎈 balloons · 🎂 cake · 🎊 confetti carts */
let _M = null, _q, _v, _s, _e;
function mat(T, x, y, z, ry, rz, sx, sy, sz, rx){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); } _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || 1, sz || 1)); }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, OZ(S)); I.root.add(root);
  const E = window.DBE.ST.road, XW = E.XW, LN = S.lanes, n = LN.length, zS = S.zS, zN = S.zN, zB = S.bell[1], zEnd = zB - 1.6, wx = XW + HW;
  /* 📖 ⚓ THE HARBOUR DASH (story card at the top of this file): old grey docks round the wreck · NEW party carts + bunting · late morning
     🧱 harbour deck (old planks, barnacled pilings) · 🛣️ plank cart roads with kerbs · 🌊 log rivers in stone channels · 🏬 warehouses both sides (carts roll out of their doors, logs come down the culverts) ·
     🗼 the lighthouse pier with the 🔔 bell gantry at the north end. */
  const pg = (code, o, m) => { const g = P.poolG && P.poolG(code, o || {}, 1); return g && m ? P.mergeGeo([[g, m]]) : g; };   /* 🧊 db-q3: 3DKit's station pieces (null = the old code shape, ?pool=0) — the hit boxes stay the engine's */
  const deck = (z0, z1, plank) => P.geoOf(b => { const L = z0 - z1, zc = (z0 + z1) / 2; b.add(G.box, '#7E6A58', M(0, (TY - 1.4) / 2, zc, 0, 0, 0, 2 * XW + 0.2, TY + 1.4, L), 0.03);
    for(let p = z1 + 0.02, q = 0; p < z0 - 0.05; p += 0.4, q++){ const pl = Math.min(0.38, z0 - 0.02 - p); b.add(G.box, plank[(q * 3 + Math.round(z1 * 5)) % plank.length], M(((q * 7) % 3 - 1) * 0.05, TY + 0.01, p + pl / 2, 0, ((q * 5) % 3 - 1) * 0.006, 0, 2 * XW + 0.16, 0.04, pl - 0.03), 0.04); } });
  const OLD = ['#B9AE9F', '#A89D8E', '#C4BAAC', '#9E9384'], DOCK = ['#C8A57C', '#BC9A70', '#D3B28A'];
  const parts = [], flat = [];   /* 🪶 db-lite1: parts = what casts a shadow · flat = decks, roads, rivers, hatches (they only receive it: half the triangles) */
  /* 🧱 south quay (start) + lighthouse pier (finish) */
  flat.push([deck(zS + 0.6, LN[0].z0, OLD), at(0, 0, 0)], [deck(zN, zEnd, OLD), at(0, 0, 0)]);
  parts.push([P.geoOf(b => { const slab = (z0, z1) => b.add(G.box, '#7E6A58', M(0, (TY - 1.44) / 2, (z0 + z1) / 2, 0, 0, 0, 2 * XW + 0.16, TY + 1.36, z0 - z1 - 0.04)); slab(zS + 0.6, LN[0].z0); slab(zN, zEnd); LN.forEach(l => { if(l.k !== 'w') slab(l.z0, l.z1); }); }), at(0, 0, 0)]);   /* one plain box inside every deck + road: the shadow they throw on the water */
  parts.push([P.geoOf(b => { for(let st = 0; st < 3; st++) b.add(G.box, '#A89D8E', M(0, (st + 0.5) * TY / 3 - 0.02, zS + 0.6 + 0.4 * (st + 0.5), 0, 0, 0, 4.2, TY / 3 * (3 - st), 0.4)); }), at(0, 0, 0)]);   /* 🪜 steps up from the beach */
  LN.forEach((l, j) => {
    if(l.k === 'd') flat.push([deck(l.z0, l.z1, DOCK), at(0, 0, 0)]);
    if(l.k === 'r') flat.push([P.geoOf(b => { const zc = (l.z0 + l.z1) / 2; b.add(G.box, '#6B5A4C', M(0, (TY - 1.44) / 2, zc, 0, 0, 0, 2 * XW + 0.2, TY + 1.36, LD - 0.02));
        if(l.train){ for(let q = 0; q < 22; q++) b.add(G.box, '#7A5A3E', M(-XW + (q + 0.5) * 2 * XW / 22, TY - 0.02, zc, 0, 0, 0, 0.22, 0.05, 1.15), 0.03);   /* 🚂 sleepers · steel rails · yellow-black kerbs */
          b.add(G.box, '#8C8378', M(0, TY - 0.06, zc, 0, 0, 0, 2 * XW + 0.2, 0.04, LD - 0.1)); for(const rz of [-0.36, 0.36]) b.add(G.box, '#C9CED6', M(0, TY + 0.03, zc + rz, 0, 0, 0, 2 * XW + 0.2, 0.07, 0.07));
          for(const kz of [l.z0 - 0.09, l.z1 + 0.09]) for(let q = 0; q < 20; q++) b.add(G.box, q % 2 ? '#1E2236' : '#FFC93C', M(-XW + (q + 0.5) * 2 * XW / 20, TY + 0.03, kz, 0, 0, 0, 2 * XW / 20 - 0.02, 0.06, 0.16)); return; }
        for(let q = 0; q < 26; q++){ const x = -XW + (q + 0.5) * 2 * XW / 26; b.add(G.box, (q * 7 + j) % 3 ? '#8E7A66' : '#837060', M(x, TY - 0.02, zc, 0, 0, 0, 2 * XW / 26 - 0.03, 0.04, LD - 0.36), 0.03); }   /* cart-road planks run ALONG the road */
        for(const kz of [l.z0 - 0.09, l.z1 + 0.09]) for(let q = 0; q < 14; q++) b.add(G.box, q % 2 ? '#FFFFFF' : '#FF5DA2', M(-XW + (q + 0.5) * 2 * XW / 14, TY + 0.03, kz, 0, 0, 0, 2 * XW / 14 - 0.02, 0.06, 0.16));   /* 🎀 party-painted kerbs */
        for(let q = 0; q < 7; q++) b.add(G.box, '#FFD166', M(-XW + 0.6 + q * (2 * XW - 1.2) / 6, TY + 0.005, zc, 0, 0, 0, 0.55, 0.02, 0.07)); }), at(0, 0, 0)]);   /* dashed middle line */
    if(l.k === 'w') flat.push([P.geoOf(b => { const zc = (l.z0 + l.z1) / 2; b.add(G.box, '#2F86B8', M(0, (WY - 1.4) / 2, zc, 0, 0, 0, 2 * wx + 0.4, WY + 1.4, LD), 0.02);   /* 🌊 water */
        for(const kz of [l.z0, l.z1]){ b.add(G.box, '#8F8A82', M(0, TY - 0.05, kz, 0, 0, 0, 2 * XW + 0.2, 0.14, 0.16), 0.05);   /* stone lip */
          for(let q = 0; q < 9; q++) b.add(G.ico0, '#DAD3C2', M(-XW + 0.6 + q * 1.2 + (j % 2) * 0.4, (WY + TY) / 2 - 0.02, kz + (kz === l.z0 ? -0.04 : 0.04), 0, q, 0, 0.09)); } }), at(0, 0, 0)]);   /* barnacles */
  });
  /* 🏬 warehouses on both sides, a door for every cart road · a culvert for every river */
  const TALL = 3.2, WALL = ['#E8D9C2', '#D9E8EF', '#F0D6DC'], ROOF = ['#FF5DA2', '#39C6E8', '#FFC93C'];
  /* 🧊 db-q3: a party shop front stands on every dock (3DKit's db-house1, 3/4 size, set back so its awning hangs over the dock edge) · cart roads + rivers keep the plain wall with their door / culvert */
  const SHOP = !!pg('db-house1', {len: 2}), HS = 0.75, BACK = 0.7;
  if(SHOP) for(const sx of [-1, 1]) LN.forEach((l, j) => { const zc = (l.z0 + l.z1) / 2, L = l.z0 - l.z1, w = (j + (sx > 0 ? 1 : 0)) % 3;
    if(l.k === 'd') parts.push([pg('db-house1', {len: L / HS, c: WALL[w], c2: ROOF[(w + 1) % 3]}), M(sx * (XW + 0.1 + BACK), TY, zc, 0, sx * Math.PI / 2, 0, HS, HS, HS)]);
    parts.push([P.geoOf(b => { const h = TALL + 0.4, in0 = l.k === 'd' ? BACK + 1.2 * HS : 0, xc = sx * (XW + 0.1 + (in0 + HW) / 2);
      b.surf('plaster', {s: 2}); b.add(G.box, WALL[w], M(xc, (h - 1.4) / 2, zc, 0, 0, 0, HW - in0, h + 1.4, L - 0.02), 0.02); b.surf('auto');
      b.surf('rooftile'); b.add(G.box, w % 2 ? '#C9785C' : '#D08468', M(xc, h + 0.12, zc, 0, 0, sx * 0.08, HW - in0 + (l.k === 'd' ? 0 : 0.3), 0.24, L + 0.02), 0.03); b.surf('auto');   /* calm clay roofs: the shop awnings are the colour */
      if(l.k === 'd') b.add(G.box, '#C8A57C', M(sx * (XW + 0.1 + (BACK + 0.9) / 2), (TY - 1.4) / 2, zc, 0, 0, 0, BACK + 0.9, TY + 1.4, L), 0.03);   /* the dock runs on to the shop door */
      else b.add(G.box, '#5A7FA0', M(sx * (XW + 0.1), h - 0.75, zc, 0, 0, 0, 0.05, 0.5, 0.45)); }), at(0, 0, 0)]); });
  for(const sx of [-1, 1]) parts.push([P.geoOf(b => { const z0 = LN[0].z0 + 0.4, z1 = LN[n - 1].z1 - 0.4, xin = sx * (XW + 0.1), xc = sx * (XW + 0.1 + HW / 2);
    let zz = z0, q = 0; const segs = []; while(!SHOP && zz > z1 + 0.1){ const L = Math.min(3.2, zz - z1); segs.push([zz, zz - L, q++]); zz -= L; }
    segs.forEach(([a, c, q2]) => { const zc = (a + c) / 2, h = TALL + 0.4; b.add(G.box, WALL[(q2 + (sx > 0 ? 1 : 0)) % 3], M(xc, (h - 1.4) / 2, zc, 0, 0, 0, HW, h + 1.4, a - c - 0.04), 0.02);
      b.add(G.box, ROOF[(q2 + (sx > 0 ? 2 : 0)) % 3], M(xc, h + 0.12, zc, 0, 0, sx * 0.08, HW + 0.3, 0.24, a - c + 0.1), 0.03);
      for(let w = 0; w < 2; w++) b.add(G.box, '#5A7FA0', M(xin + sx * 0.0, h - 0.75, zc + (w - 0.5) * (a - c) * 0.5, 0, 0, 0, 0.05, 0.5, 0.45)); });   /* windows */
    LN.forEach((l, j) => { const zc = (l.z0 + l.z1) / 2;
      if(l.k === 'r'){ b.add(G.box, '#2A2230', M(xin, TY + 0.68, zc, 0, 0, 0, 0.06, 1.36, LD - 0.2)); b.add(G.box, '#6B4A2E', M(xin, TY + 1.4, zc, 0, 0, 0, 0.1, 0.1, LD - 0.05));   /* 🚪 the dark doorway + lintel */
        for(let q = 0; q < 5; q++) b.add(G.box, q % 2 ? '#FFFFFF' : ROOF[j % 3], M(xin - sx * 0.3, TY + 1.62, l.z0 - 0.16 - q * (LD - 0.3) / 4.2, 0, 0, sx * 0.5, 0.62, 0.04, (LD - 0.3) / 5));   /* striped awning */
        b.add(G.box, '#FFF4E0', M(xin - sx * 0.04, TY + 2.05, zc, 0, 0, 0, 0.04, 0.34, 0.9)); }   /* (shed sign) */
      if(l.k === 'w'){ b.add(G.box, '#1E3A4C', M(xin, WY + 0.32, zc, 0, 0, 0, 0.06, 0.64, LD - 0.12)); b.add(G.box, '#8F8A82', M(xin - sx * 0.05, WY + 0.72, zc, 0, 0, 0, 0.14, 0.16, LD + 0.05)); } });   /* culvert */
    for(let q = 0; q < Math.floor((z0 - z1) / 0.9); q++){ const bz = z0 - 0.45 - q * 0.9; if(SHOP && LN.some(l => (l.k === 'd' && bz < l.z0 + 0.2 && bz > l.z1 - 0.2) || Math.abs(bz - (l.z0 + l.z1) / 2) < 0.42)) continue; b.add(G.box, ['#FF5DA2', '#FFC93C', '#39C6E8', '#7B5FE0'][q % 4], M(xin - sx * 0.04, TALL - 0.35 - (q % 2) * 0.12, bz, 0, 0, 0, 0.03, 0.3, 0.32)); } }), at(0, 0, 0)]);   /* 🎉 bunting along the walls */
  /* 🗼 the lighthouse + the 🔔 bell gantry */
  const bx = S.bell[0];
  const LH = pg('db-light1'), BP = pg('db-bell1', {one: 'post'}), BB = pg('db-bell1', {one: 'bell'}); if(LH) parts.push([LH, at(XW - 1.0, TY, zEnd + 0.9)]); if(BP) parts.push([BP, at(bx, TY, zB)]);
  parts.push([P.geoOf(b => { const lx = XW - 1.0, lz = zEnd + 0.9; if(!LH){
      for(let q = 0; q < 6; q++){ const r0 = 0.95 - q * 0.08; b.add(new T.CylinderGeometry(r0 - 0.08, r0, 0.9, 14), q % 2 ? '#FFFFFF' : '#E8424A', M(lx, TY + 0.45 + q * 0.9, lz)); }
      b.add(new T.CylinderGeometry(0.62, 0.62, 0.6, 12), '#FFF2B3', M(lx, TY + 5.7, lz)); b.add(new T.CylinderGeometry(0.75, 0.75, 0.1, 12), '#3B3F4A', M(lx, TY + 5.45, lz));
      b.add(new T.ConeGeometry(0.78, 0.7, 12), '#E8424A', M(lx, TY + 6.35, lz)); b.add(G.ico1, '#FFD23F', M(lx, TY + 6.8, lz, 0, 0, 0, 0.14)); }
      if(BP){ b.add(G.box, '#7A4E2C', M(bx, TY + 0.004, zB, 0, 0, 0, 2.2, 0.012, 0.6)); return; }
      for(const sx of [-1, 1]) b.add(G.box, '#7A4E2C', M(bx + sx * 0.95, TY + 1.15, zB, 0, 0, 0, 0.18, 2.3, 0.18)); b.add(G.box, '#7A4E2C', M(bx, TY + 2.3, zB, 0, 0, 0, 2.2, 0.18, 0.22));
      b.add(G.box, '#FF5DA2', M(bx, TY + 2.52, zB, 0, 0, 0, 1.4, 0.26, 0.06)); }), at(0, 0, 0)]);
  parts.push([P.flagG('#FF5DA2'), at(-XW + 0.3, TY, LN[0].z0 + 0.5)], [P.flagG('#39C6E8'), at(XW - 0.3, TY, LN[0].z0 + 0.5)], [P.flagG('#FFC93C'), at(-XW + 0.3, TY, zN - 0.4)], [P.flagG('#7B5FE0'), at(XW - 0.3, TY, zN - 0.4)]);
  parts.push([P.barrelG(), at(-XW + 0.5, TY, zS - 0.2)], [P.barrelG(), at(-XW + 1.0, TY, zS + 0.2)], [P.crateG(), at(XW - 0.6, TY, zS - 0.1)], [P.anchorG(), at(-XW + 0.6, TY, zEnd + 0.5, 0.6)]);
  LN.forEach(l => { if(l.k === 'd'){ parts.push([P.crateG(1), at(-XW + 0.5, TY, (l.z0 + l.z1) / 2 + 0.2)], [P.barrelG(), at(XW - 0.5, TY, (l.z0 + l.z1) / 2)]); } });
  /* 🕳️ cargo hatches (a dark hole under each lid, yellow-black warning frame) · 🐟 fish slicks (a puddle + flapping fish) */
  flat.push([P.geoOf(b => { S.hatch.forEach(h => { b.add(G.box, '#0E1B26', M(h.x, TY + 0.034, h.z, 0, 0, 0, 0.98, 0.012, 0.78));
      for(let q = 0; q < 8; q++){ const a = q < 4; const along = (q % 4 + 0.5) / 4 - 0.5; b.add(G.box, q % 2 ? '#1E2236' : '#FFC93C', a ? M(h.x + along * 1.12, TY + 0.036, h.z + (q < 2 ? -1 : 1) * 0.0 + (q % 4 < 2 ? 0.45 : -0.45), 0, 0, 0, 0.28, 0.014, 0.08) : M(h.x + (q % 4 < 2 ? -0.56 : 0.56), TY + 0.036, h.z + along * 0.98, 0, 0, 0, 0.08, 0.014, 0.25)); } });
    S.slick.forEach(q => { b.add(G.cyl8, '#9FDCF5', M(q.x, TY + 0.034, q.z, 0, 0, 0, 1.05, 0.012, 0.75)); b.add(G.cyl8, '#D4F1FF', M(q.x - 0.12, TY + 0.04, q.z + 0.05, 0, 0, 0, 0.45, 0.01, 0.3));
      for(let f = 0; f < 3; f++){ const fx2 = q.x + (f - 1) * 0.28, fz = q.z + (f % 2 ? 0.12 : -0.1), ry = f * 2.1; b.add(G.ico1, ['#FF8A3D', '#FFB020', '#7FB3D6'][f], M(fx2, TY + 0.07, fz, 0, ry, 0, 0.22, 0.07, 0.1)); b.add(G.cone4, ['#FF8A3D', '#FFB020', '#7FB3D6'][f], M(fx2 + Math.cos(ry) * 0.13, TY + 0.07, fz - Math.sin(ry) * 0.13, 0, ry, Math.PI / 2, 0.08, 0.08, 0.04)); } }); }), at(0, 0, 0)]);
  const course = P.merge(parts), ground = P.merge(flat); ground.userData.shadeCast = false; root.add(course, ground); P.slices(course); P.slices(ground); if(I.mesh) P.slices(I.mesh, 28, 'x');   /* 🪶 db-lite1: only the stretch of harbour (and of its island) the camera sees is drawn */
  /* 🔔 the bell (swings when rung) */
  const bell = P.merge([[BB || P.geoOf(b => { b.add(new T.CylinderGeometry(0.16, 0.42, 0.62, 14), '#FFC93C', M(0, -0.42, 0)); b.add(G.ico1, '#E8A92B', M(0, -0.78, 0, 0, 0, 0, 0.12)); b.add(G.cyl6, '#5A4636', M(0, -0.06, 0, 0, 0, 0, 0.06, 0.14, 0.06)); }), at(0, 0, 0)]]);
  bell.position.set(bx, TY + 2.2, zB); root.add(bell);
  /* 🛒 carts (3 kinds) · 🦀 crab porters · 🪵 logs · 💧 ripples · 🦭 seals — instanced */
  const cartG = c => P.geoOf(b => { b.add(G.box, '#B07A45', M(0, 0.34, 0, 0, 0, 0, 1.25, 0.32, 0.9), 0.03); b.add(G.box, c[0], M(0, 0.72, 0, 0, 0, 0, 1.12, 0.5, 0.8), 0.02);   /* plush-wrapped load */
    b.add(G.box, c[2], M(0, 0.74, 0, 0, 0, 0, 1.15, 0.1, 0.82)); b.add(G.box, c[2], M(0, 0.74, 0, 0, Math.PI / 2, 0, 0.84, 0.1, 0.1));   /* ribbon */
    for(const wx2 of [-0.42, 0.42]) for(const wz of [-0.46, 0.46]) b.add(G.cyl8, '#4A3A30', M(wx2, 0.2, wz, Math.PI / 2, 0, 0, 0.36, 0.1, 0.36));
    b.add(G.box, '#FFFFFF', M(0, 0.45, 0.47, 0, 0, 0, 1.0, 0.18, 0.03)); for(const s2 of [-1, 1]) b.add(G.box, '#FFFFFF', M(s2 * 0.64, 0.45, 0, 0, 0, 0, 0.03, 0.18, 0.8));   /* 🛟 foam bumpers */
    if(c === CK[1]){ b.add(G.cyl8, '#FF8FB1', M(0, 1.05, 0, 0, 0, 0, 0.7, 0.22, 0.6)); b.add(G.cyl8, '#FFFFFF', M(0, 1.2, 0, 0, 0, 0, 0.5, 0.12, 0.42)); for(let q = 0; q < 3; q++){ b.add(G.cyl6, ['#39C6E8', '#FF5DA2', '#FFC93C'][q], M(-0.15 + q * 0.15, 1.36, 0, 0, 0, 0, 0.04, 0.2, 0.04)); b.add(G.ico1, '#FFB020', M(-0.15 + q * 0.15, 1.5, 0, 0, 0, 0, 0.05, 0.08, 0.05)); } }   /* 🎂 */
    else if(c === CK[0]){ for(let q = 0; q < 3; q++){ b.add(G.ico1, ['#FF5DA2', '#FFC93C', '#39C6E8'][q], M(-0.25 + q * 0.25, 1.75 + (q % 2) * 0.2, (q - 1) * 0.1, 0, 0, 0, 0.26, 0.3, 0.26)); b.add(G.cyl6, '#F4F1EA', M(-0.25 + q * 0.2, 1.28 + (q % 2) * 0.1, (q - 1) * 0.08, 0, 0, 0, 0.015, 0.6, 0.015)); } }   /* 🎈 */
    else { b.add(G.ico1, '#FFC93C', M(0.2, 1.1, 0.1, 0, 0, 0, 0.3)); b.add(G.ico1, '#7B5FE0', M(-0.25, 1.06, -0.15, 0, 0, 0, 0.26)); for(let q = 0; q < 5; q++) b.add(G.box, ['#FF5DA2', '#FFC93C', '#7B5FE0', '#2EC4B6', '#FFFFFF'][q], M(-0.4 + q * 0.2, 1.0, 0.3 - (q % 2) * 0.5, q, q, 0, 0.07, 0.02, 0.07)); } });   /* 🎊 */
  const crabG = P.geoOf(b => { b.add(G.ico1, '#FF6B4A', M(0, 0.32, 0, 0, 0, 0, 0.6, 0.36, 0.5)); for(const s2 of [-1, 1]){ b.add(G.cyl6, '#FF6B4A', M(0.08, 0.6, s2 * 0.12, 0, 0, 0, 0.04, 0.22, 0.04)); b.add(G.ico1, '#FFFFFF', M(0.08, 0.72, s2 * 0.12, 0, 0, 0, 0.08)); b.add(G.ico1, '#1E2236', M(0.13, 0.73, s2 * 0.12, 0, 0, 0, 0.04));
      b.add(G.ico1, '#FF8A6B', M(0.36, 0.48, s2 * 0.26, 0, 0, 0, 0.16, 0.12, 0.1)); for(let q = 0; q < 3; q++) b.add(G.cyl6, '#E8553A', M(-0.05 - q * 0.12, 0.14, s2 * 0.28, s2 * 0.6, 0, 0, 0.03, 0.26, 0.03)); }
    b.add(G.box, '#FFFFFF', M(-0.05, 0.52, 0, 0, 0, 0, 0.3, 0.08, 0.32)); b.add(G.cone4, '#39C6E8', M(-0.05, 0.64, 0, 0, Math.PI / 4, 0, 0.22, 0.2, 0.22)); });   /* a sailor hat */
  const nCart = [0, 0, 0]; let nAll = 0; LN.forEach(l => { if(l.k === 'r' && !l.train) l.it.forEach(it => { nCart[it.kind]++; nAll++; }); });
  /* 🪶 db-lite1: each moving piece = the full one near you + a plainer copy that throws the shadow and stands in far up the harbour (im.userData.far) */
  const duo = (code, o, old, n2, m) => { const hi = pg(code, o, m); let lo = hi && P.poolG(code, o, LOWF); if(lo && m) lo = P.mergeGeo([[lo, m]]); return P.lowShadow(hi || old, lo, n2, true); };
  const carts = CK.map((c, q) => { const im = duo('db-cart1', {kind: ['gift', 'cake', 'confetti'][q]}, cartG(c), Math.max(1, nCart[q])); root.add(im); return im; }), crabs = duo('db-crab1', {}, crabG,  Math.max(1, nAll)); root.add(crabs);
  const logG = P.geoOf(b => { for(const lz of [-0.44, 0, 0.44]){ const o2 = lz * 0.15;   /* 🪵 a jungle log raft: 3 logs side by side, tied with rope (unit length → scaled to the item's len) */
      b.add(G.cyl8, ['#8A5A34', '#9C6A3A', '#7E5230'][Math.round(lz / 0.44) + 1], M(o2, 0, lz, 0, 0, Math.PI / 2, LOGR * 2, 1, LOGR * 1.7), 0.04);
      for(const s2 of [-0.5, 0.5]) b.add(G.cyl8, '#E3C29A', M(s2 + o2, 0, lz, 0, 0, Math.PI / 2, LOGR * 1.7, 0.02, LOGR * 1.45)); }
    for(const rx of [-0.3, 0.3]) b.add(G.box, '#E8D7AE', M(rx, LOGR * 0.82, 0, 0, 0, 0, 0.05, 0.05, 1.36));   /* rope ties */
    b.add(G.box, '#5E8C3A', M(0.12, LOGR * 0.9, 0.2, 0, 0.3, 0, 0.14, 0.04, 0.12)); b.add(G.box, '#6FA35A', M(-0.2, LOGR * 0.9, -0.38, 0, -0.4, 0, 0.1, 0.04, 0.1)); });
  let nLog = 0, nTur = 0; LN.forEach(l => { if(l.k === 'w'){ if(l.turtle) l.it.forEach(it => { nTur += it.nT; }); else nLog += l.it.length; } }); const logs = duo('db-logs1', {}, logG, Math.max(1, nLog), at(0, -LOGR, 0)); root.add(logs);
  /* 🐢 turtle ferries · 🚂 the dock train (engine + 2 wagons, the 🎆 finale crate on the last) · 🐙 Wobbles on his raft */
  const turG = P.geoOf(b => { b.add(new T.SphereGeometry(0.36, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#4E9A4A', M(0, 0.05, 0, 0, 0, 0, 1, 0.75, 1.1)); for(let q = 0; q < 5; q++) b.add(G.box, '#7BC46A', M(Math.cos(q * 1.26) * 0.18, 0.28, Math.sin(q * 1.26) * 0.2, 0, q * 1.26, 0, 0.14, 0.02, 0.14));
    b.add(G.cyl8, '#E8D29A', M(0, 0.04, 0, 0, 0, 0, 0.74, 0.06, 0.8)); b.add(G.ico1, '#8FD07A', M(0.42, 0.12, 0, 0, 0, 0, 0.26, 0.22, 0.24)); for(const s2 of [-1, 1]){ b.add(G.ico1, '#1E2236', M(0.5, 0.18, s2 * 0.08, 0, 0, 0, 0.05)); b.add(G.box, '#8FD07A', M(0.2, 0.03, s2 * 0.36, 0, s2 * 0.5, 0, 0.26, 0.05, 0.14)); b.add(G.box, '#8FD07A', M(-0.22, 0.03, s2 * 0.3, 0, -s2 * 0.5, 0, 0.18, 0.05, 0.12)); } });
  const turtles = duo('db-turtle1', {}, turG, Math.max(1, nTur)); root.add(turtles); logs.userData.shadeCast = turtles.userData.shadeCast = false;   /* 🪶 low on the water: no cast shadow = 80k fewer triangles at 💀 */
  const trainG = P.geoOf(b => { const L2 = window.DBE.ST.road.TRAIN; b.add(G.box, '#E8424A', M(L2 / 2 - 1.1, 0.62, 0, 0, 0, 0, 2.0, 0.62, 0.95), 0.03); b.add(G.cyl8, '#2E3A4F', M(L2 / 2 - 0.8, 0.95, 0, 0, 0, Math.PI / 2, 0.66, 1.3, 0.66));   /* engine · boiler */
    b.add(G.cyl8, '#1E2236', M(L2 / 2 - 0.35, 1.45, 0, 0, 0, 0, 0.22, 0.5, 0.22)); b.add(G.cyl8, '#FFC93C', M(L2 / 2 - 0.35, 1.72, 0, 0, 0, 0, 0.32, 0.08, 0.32)); b.add(G.box, '#FFC93C', M(L2 / 2 - 1.75, 1.2, 0, 0, 0, 0, 0.7, 0.7, 0.95), 0.03); b.add(G.box, '#E8424A', M(L2 / 2 - 1.75, 1.6, 0, 0, 0, 0, 0.85, 0.1, 1.05));
    b.add(G.cone4, '#FFC93C', M(L2 / 2 + 0.02, 0.36, 0, 0, Math.PI / 4, -Math.PI / 2, 0.5, 0.3, 0.5)); b.add(G.ico1, '#FFF2B3', M(L2 / 2 - 0.1, 0.98, 0, 0, 0, 0, 0.16));   /* cow-catcher · lamp */
    for(let w = 0; w < 2; w++){ const cx = L2 / 2 - 3.2 - w * 2.05; b.add(G.box, w ? '#39C6E8' : '#FF8FB1', M(cx, 0.6, 0, 0, 0, 0, 1.85, 0.5, 0.9), 0.03); b.add(G.box, '#FFFFFF', M(cx, 0.88, 0, 0, 0, 0, 1.9, 0.06, 0.95)); b.add(G.box, '#6B4A2E', M(cx + 0.98, 0.45, 0, 0, 0, 0, 0.2, 0.06, 0.06));
      if(w){ b.add(G.box, '#B07A45', M(cx, 1.15, 0, 0, 0, 0, 1.2, 0.5, 0.7), 0.03); for(let q = 0; q < 5; q++) b.add(G.cone6, ['#FF5DA2', '#FFC93C', '#7B5FE0', '#2EC4B6', '#FF7A45'][q], M(cx - 0.45 + q * 0.22, 1.62, (q % 2 - 0.5) * 0.2, 0, 0, 0, 0.14, 0.4, 0.14)); }   /* 🎆 */
      else for(let q = 0; q < 3; q++) b.add(G.ico1, ['#FFC93C', '#FF5DA2', '#FFFFFF'][q], M(cx - 0.5 + q * 0.5, 1.1, 0, 0, 0, 0, 0.42)); }
    for(let q = 0; q < 7; q++) b.add(G.cyl8, '#2A2230', M(L2 / 2 - 0.5 - q * 0.9, 0.24, 0, Math.PI / 2, 0, 0, 0.4, 1.0, 0.4)); });
  const nTr = LN.filter(l => l.train).length, trains = duo('db-train1', {}, trainG,  Math.max(1, nTr)); root.add(trains); K.setCount(trains, nTr);
  let wob = null; if(P.octo && LN.some(l => l.it.some(it => it.wob))){ wob = P.octo(); wob.scale.setScalar(0.3); root.add(wob); }
  const ripG = P.geoOf(b => b.add(G.box, '#BFE8FF', M(0, 0, 0, 0, 0, 0, 0.5, 0.02, 0.06)));
  const nRip = LN.filter(l => l.k === 'w').length * 10, rips = K.instanced(ripG, K.TOON, Math.max(1, nRip), false); root.add(rips);
  const sealG = P.geoOf(b => { b.add(G.ico1, '#7D8A99', M(0, 0.25, 0, 0, 0, 0, 0.62, 0.7, 0.55)); b.add(G.ico1, '#C9D3DC', M(0, 0.22, 0.2, 0, 0, 0, 0.42, 0.5, 0.25)); b.add(G.ico1, '#7D8A99', M(0, 0.68, 0.05, 0, 0, 0, 0.42, 0.38, 0.4));
    for(const s2 of [-1, 1]){ b.add(G.ico1, '#1E2236', M(s2 * 0.1, 0.74, 0.22, 0, 0, 0, 0.05)); b.add(G.box, '#7D8A99', M(s2 * 0.32, 0.3, 0.12, 0, 0, s2 * 0.7, 0.3, 0.08, 0.14)); }
    b.add(G.ico1, '#1E2236', M(0, 0.64, 0.25, 0, 0, 0, 0.06, 0.05, 0.04)); b.add(new T.TorusGeometry(0.34, 0.09, 6, 14), '#FF4D4D', M(0, 0.32, 0, Math.PI / 2, 0, 0)); for(let q = 0; q < 4; q++) b.add(G.box, '#FFFFFF', M(Math.cos(q * Math.PI / 2 + 0.78) * 0.34, 0.33, Math.sin(q * Math.PI / 2 + 0.78) * 0.34, 0, -q * Math.PI / 2 - 0.78, 0, 0.1, 0.2, 0.2));   /* 🛟 a lifeguard ring */
    b.add(G.box, '#FF4D4D', M(0, 0.86, 0, 0, 0, 0, 0.34, 0.08, 0.34)); });   /* lifeguard cap */
  const seals = K.instanced(sealG, K.TOON, S.run.length); root.add(seals); K.setCount(seals, 1); seals.setMatrixAt(0, mat(T, 0, -40, 0));   /* 🔥 drawn once for K.warm */
  /* 🦦 the otter crew: ◀ ▶ run along the roofs to where they toss · ▲ on the lighthouse balcony · ▼ on the old wreck behind the start */
  const otterG = P.geoOf(b => { b.add(G.ico1, '#8A5A3C', M(0, 0.42, 0, 0, 0, 0, 0.5, 0.7, 0.45)); b.add(G.ico1, '#F2DDBF', M(0, 0.4, 0.12, 0, 0, 0, 0.34, 0.5, 0.25)); b.add(G.ico1, '#8A5A3C', M(0, 0.86, 0.02, 0, 0, 0, 0.4, 0.36, 0.38));
    b.add(G.ico1, '#F2DDBF', M(0, 0.82, 0.17, 0, 0, 0, 0.24, 0.16, 0.14)); b.add(G.ico1, '#1E2236', M(0, 0.86, 0.24, 0, 0, 0, 0.07, 0.05, 0.05)); for(const s2 of [-1, 1]){ b.add(G.ico1, '#1E2236', M(s2 * 0.09, 0.95, 0.18, 0, 0, 0, 0.05)); b.add(G.ico1, '#6E4630', M(s2 * 0.16, 1.03, 0, 0, 0, 0, 0.1)); }
    b.add(G.cyl8, '#39C6E8', M(0, 1.06, 0, 0, 0, 0, 0.38, 0.07, 0.38)); b.add(G.cyl8, '#FFFFFF', M(0, 1.12, 0, 0, 0, 0, 0.28, 0.12, 0.28));   /* sailor cap */
    b.add(G.cyl6, '#8A5A3C', M(0.24, 0.72, 0.05, 0, 0, -0.9, 0.09, 0.4, 0.09)); b.add(G.ico1, '#FF5DA2', M(0.42, 0.9, 0.05, 0, 0, 0, 0.2)); b.add(G.cone4, '#8A5A3C', M(0, 0.15, -0.3, -1.1, 0, 0, 0.14, 0.4, 0.1)); });   /* arm + the next balloon · tail */
  const otters = K.instanced(otterG, K.TOON, 4); root.add(otters);
  const roofY = TALL + 0.4 + 0.24, lhx = XW - 1.0, lhz = zEnd + 0.9, wreck = [1.6, 3.2, 14.4 - OZ(S)];
  const SRC = {L: [-(XW + 0.45 + HW / 2), roofY], R: [XW + 0.45 + HW / 2, roofY], F: [lhx, TY + 5.5, lhz], B: wreck};
  const balloon = c => P.geoOf(b => { b.add(G.ico1, c, M(0, 0, 0, 0, 0, 0, 0.36, 0.4, 0.36)); b.add(G.ico1, '#FFFFFF', M(-0.07, 0.08, 0.12, 0, 0, 0, 0.08)); b.add(G.cone4, c, M(0, -0.22, 0, Math.PI, 0, 0, 0.08, 0.08, 0.08)); });
  const BC = ['#5EC8F5', '#FF8FB1', '#B8E986'], balls = BC.map(c => { const im = K.instanced(balloon(c), K.TOON, 8, false); K.setCount(im, 0); root.add(im); return im; });
  const rings = P.rings(14); root.add(rings.mesh);
  /* 🐦 the gull (▲ front) + its shadow line · 🌊 the wake (▼ back) */
  const gullG = P.geoOf(b => { b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.36, 0.3, 0.62)); b.add(G.ico1, '#FFFFFF', M(0, 0.12, 0.3, 0, 0, 0, 0.26)); b.add(G.cone4, '#FFB020', M(0, 0.1, 0.5, Math.PI / 2, 0, 0, 0.08, 0.2, 0.08));
    for(const s2 of [-1, 1]){ b.add(G.box, '#B9C4CF', M(s2 * 0.5, 0.08, 0, 0, 0, s2 * 0.25, 0.8, 0.04, 0.34)); b.add(G.box, '#3B3F4A', M(s2 * 0.86, 0.17, -0.02, 0, 0, s2 * 0.25, 0.18, 0.04, 0.3)); b.add(G.ico1, '#1E2236', M(s2 * 0.08, 0.17, 0.42, 0, 0, 0, 0.04)); } b.add(G.cone4, '#E8EEF3', M(0, 0, -0.38, -Math.PI / 2, 0, 0, 0.18, 0.22, 0.06)); });
  const gulls = K.instanced(gullG, K.TOON, 3, false); K.setCount(gulls, 0); root.add(gulls);
  const shm = new T.MeshBasicMaterial({color: 0x1E3A5C, transparent: true, opacity: 0.28, depthWrite: false}), shadows = [0, 1, 2].map(() => { const m2 = new T.Mesh(new T.BoxGeometry(1, 0.01, 1), shm); m2.visible = false; m2.renderOrder = 2; root.add(m2); return m2; });
  const waveG = P.geoOf(b => { const W2 = 2 * XW + 0.6; b.add(G.box, '#2F86B8', M(0, 0.22, 0.15, 0, 0, 0, W2, 0.44, 0.7), 0.02); b.add(G.box, '#4FB4E3', M(0, 0.55, -0.02, 0.35, 0, 0, W2, 0.4, 0.5), 0.02);   /* 🌊 a curling wave: body · face · white crest curling forward (−z) · spray */
    b.add(G.cyl8, '#8FDCF7', M(0, 0.86, -0.2, 0, 0, Math.PI / 2, 0.42, W2, 0.42)); b.add(G.cyl8, '#FFFFFF', M(0, 0.98, -0.36, 0, 0, Math.PI / 2, 0.3, W2, 0.3));
    for(let q = 0; q < 26; q++){ const x = -W2 / 2 + (q + 0.5) * W2 / 26; b.add(G.ico1, q % 3 ? '#FFFFFF' : '#E3F6FF', M(x, 0.84 + (q % 3) * 0.07, -0.5 - (q % 2) * 0.08, 0, q, 0, 0.26, 0.22, 0.24)); if(q % 2) b.add(G.ico0, '#FFFFFF', M(x + 0.1, 1.22 + (q % 4) * 0.08, -0.3, 0, q, 0, 0.1)); } });
  const waves = K.instanced(waveG, K.TOON, 2, false); K.setCount(waves, 0); root.add(waves);
  /* 🕳️ hatch lids: hinge on the near (south) edge, flip up when open, rattle just before */
  const lidG = P.geoOf(b => { b.add(G.box, '#9C6A3A', M(0, 0.025, -0.39, 0, 0, 0, 0.98, 0.05, 0.78), 0.03); for(const lx2 of [-0.3, 0.3]) b.add(G.box, '#6B4A2E', M(lx2, 0.055, -0.39, 0, 0, 0, 0.08, 0.02, 0.74)); b.add(new T.TorusGeometry(0.08, 0.018, 4, 10), '#4C5566', M(0, 0.06, -0.62, Math.PI / 2, 0, 0)); });
  const lids = K.instanced(lidG, K.TOON, Math.max(1, S.hatch.length)); root.add(lids);
  const fx = P.fx(220); root.add(fx.mesh);
  [...carts, crabs, logs, turtles, trains].forEach(im => { const f = im.userData.far; if(f){ f.userData.shadeCast = im.userData.shadeCast; root.add(f); K.setCount(f, 1); f.setMatrixAt(0, mat(T, 0, -40, 0)); } });   /* the far layers: drawn once for K.warm */
  return {cut: true, k, root, course, carts, crabs, logs, rips, turtles, trains, wob, bub: 0, seals, bell, fx, S, ring: -9, yaw: [], nRip, otters, SRC, balls, rings, gulls, shadows, waves, lids, ot: {L: [0, -9], R: [0, -9]}, lhx, lhz, zEnd}; }
const LD = 1.6;
/* 🪶 db-lite1: a thing past the shop wall sits inside the warehouse (the lanes loop round behind it): nobody can see it, so it is not drawn · C.see = the camera's view (null = draw all) */
const HIDE = 0.18, FAR = 14, FARC = 21, P2 = (im, n, K) => { K.setCount(im, n); im.instanceMatrix.needsUpdate = true; };
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.road, tt = S.t; let nr = 0;
  const see = C.see ? C.see(V.root) : null, shows = (x, y, z, half, rad) => Math.abs(x) - half < E.XW + HIDE && (!see || see(x, y, z, rad));
  const two = new Map(), put = (im, m, x, y, z, far) => { let q = two.get(im); if(!q) two.set(im, q = {n: 0, f: 0}); const fr = im.userData.far; if(fr && see && see.dist(x, y, z) > (far || FAR)) fr.setMatrixAt(q.f++, m); else im.setMatrixAt(q.n++, m); };
  S.lanes.forEach((l, j) => { const zc = (l.z0 + l.z1) / 2;
    if(l.train){ l.it.forEach(it => { const x = E.itemX(S, l, it, tt); if(shows(x, TY + 0.9, zc, 3.3, 3.5)) put(V.trains, mat(T, x, TY + Math.abs(Math.sin(tt * 14)) * 0.02, zc, l.dir > 0 ? 0 : Math.PI, 0), x, TY, zc, FARC); }); return; }
    if(l.turtle){ l.it.forEach((it, q) => { const x = E.itemX(S, l, it, tt), lv = E.dipLvl(l, it, tt), dy = lv >= 1 ? -0.55 : lv < 0 ? Math.sin(t * 22) * 0.06 - Math.min(1, -lv / E.TELL) * 0.12 : 0;   /* 🐢 dive · bubbles before · db-t2: a bigger wobble + they sink a little as the dive comes */
        for(let k2 = 0; k2 < it.nT; k2++) if(shows(x + (k2 - (it.nT - 1) / 2) * 0.8, WY, zc, 0.6, 0.7)) put(V.turtles, mat(T, x + (k2 - (it.nT - 1) / 2) * 0.8, WY + 0.02 + dy + Math.sin(tt * 2 + k2 + q) * 0.02, zc, l.dir > 0 ? 0 : Math.PI, 0), x, WY, zc);
        if(lv < 0 && t > V.bub){ V.fx.burst(x, WY + 0.1, zc, ['#FFFFFF', '#BFE8FF'], 8, {up: 1.1, spread: it.len * 0.45, life: 0.5, size: 0.09, g: 0.5}); } });   /* db-t2: more + bigger bubbles */
      for(let q = 0; q < 10; q++){ const x = E.wrapX(q * 1.5 + j * 0.7 + l.dir * l.v * tt * 1.15); V.rips.setMatrixAt(nr++, mat(T, x * 0.95, WY + 0.005, zc + ((q * 7) % 5 - 2) * 0.26, 0, 0, 1, 1, 1)); } return; }
    if(l.k === 'r') l.it.forEach((it, q) => { const x = E.itemX(S, l, it, tt), bob = Math.abs(Math.sin(tt * 9 + q * 2)) * 0.04, tilt = Math.sin(tt * 4.5 + q) * 0.03;
      if(shows(x, TY + 1.1, zc, 0.8, 1.4)) put(V.carts[it.kind], mat(T, x, TY + bob, zc, 0, tilt), x, TY, zc, FARC);   /* balloons + cakes show their corners: the plain cart waits further out */
      const cx = x - l.dir * (CART_H + 0.38), lean = Math.sin(tt * 9 + q * 2) * 0.12;   /* 🦀 behind the cart, leaning in, pushing */
      if(shows(cx, TY + 0.4, zc, 0.6, 0.7)) put(V.crabs, mat(T, cx, TY + Math.abs(Math.sin(tt * 9 + q * 2)) * 0.06, zc, l.dir > 0 ? 0 : Math.PI, -l.dir * 0.25 + lean * 0.3), cx, TY, zc); });
    if(l.k === 'w'){ l.it.forEach((it, q) => { const x = E.itemX(S, l, it, tt), wl = E.wobLvl(it, tt), rock = wl > 0 ? Math.sin(t * 14) * 0.13 : 0; if(shows(x, WY, zc, it.len / 2 + 0.1, it.len / 2 + 0.5)) put(V.logs, mat(T, x, WY + 0.07 + Math.sin(tt * 2 + q) * 0.025, zc, 0, Math.sin(tt * 1.7 + q) * 0.02, it.len, 1, 1, rock), x, WY, zc);
        if(it.wob && V.wob){ V.wob.position.set(x + it.len * 0.3, WY + 0.32 + (wl < 0 ? Math.abs(Math.sin(t * 9)) * 0.12 : 0), zc); V.wob.visible = shows(x + it.len * 0.3, WY + 0.6, zc, 0.6, 1.2); V.wob.rotation.set(rock, Math.PI + Math.sin(t * 2) * 0.3, rock * 0.5); } });
      for(let q = 0; q < 10; q++){ const x = E.wrapX(q * 1.5 + j * 0.7 + l.dir * l.v * tt * 1.15); V.rips.setMatrixAt(nr++, mat(T, x * 0.95, WY + 0.005, zc + ((q * 7) % 5 - 2) * 0.26, 0, 0, 1, 1, 1)); } } });
  if(t > V.bub) V.bub = t + 0.25; 
  [V.trains, V.turtles, V.crabs, V.logs, ...V.carts].forEach(im => { const q = two.get(im) || {n: 0, f: 0}, fr = im.userData.far; P2(im, q.n, K); if(fr) P2(fr, q.f, K); });
  K.setCount(V.rips, nr); V.rips.instanceMatrix.needsUpdate = true;
  let ns = 0; S.run.forEach((P, i) => { if(P.st !== 'splash') return; const u = P.stT / E.SEAL; if(u < 0.15) return; const rise = Math.min(1, (u - 0.15) / 0.2), y = WY - 0.5 + rise * 0.45 + Math.sin(t * 6) * 0.03;
    V.seals.setMatrixAt(ns++, mat(T, P.sx + 0.7, y, P.sz + 0.25, -0.6 + Math.sin(t * 3) * 0.2, 0, 1.35, 1.35, 1.35)); });
  K.setCount(V.seals, ns); V.seals.instanceMatrix.needsUpdate = true;
  /* 🦦 + 🎈 */
  const bc = [0, 0, 0]; let nrg = 0;
  S.balls.forEach(b => { const u = (tt - b.t0) / E.FT, sp = V.SRC[b.src], sx = sp.length === 2 ? sp[0] : sp[0], sy = sp.length === 2 ? sp[1] : sp[1], sz = sp.length === 2 ? b.z : sp[2];
    if(sp.length === 2 && u < 1){ const o2 = V.ot[b.src]; o2[0] = b.z; o2[1] = Math.max(o2[1], b.t0); }
    if(u < 1){ const q = b.id % 3, x = sx + (b.x - sx) * u, y = sy + 0.9 + (TY + 0.3 - sy - 0.9) * u + Math.sin(u * Math.PI) * 2.4, z = sz + (b.z - sz) * u; V.balls[q].setMatrixAt(bc[q]++, mat(T, x, y, z, u * 6, 0, 1, 1 - 0.15 * Math.sin(u * 20), 1));
      if(nrg < 14) V.rings.put(nrg++, b.x, TY + 0.06, b.z, 0.65 * (1.25 - 0.35 * u), u > 0.75 ? '#FF5DA2' : '#5EC8F5'); } });
  V.balls.forEach((im, q) => { K.setCount(im, bc[q]); im.instanceMatrix.needsUpdate = true; }); V.rings.done(nrg);
  ['L', 'R'].forEach((sd, q) => { const o2 = V.ot[sd], th = tt - o2[1], hop = th < 0.4 ? Math.sin(th / 0.4 * Math.PI) * 0.35 : 0; o2.z = o2.z == null ? 0 : o2.z + (o2[0] - o2.z) * Math.min(1, dt * 5);
    V.otters.setMatrixAt(q, mat(T, V.SRC[sd][0], V.SRC[sd][1] + hop + Math.abs(Math.sin(t * 8)) * 0.03, o2.z, sd === 'L' ? Math.PI / 2 : -Math.PI / 2)); });
  V.otters.setMatrixAt(2, mat(T, V.SRC.F[0], C.leave ? -40 : V.SRC.F[1], V.SRC.F[2] + 0.75, 0)); V.otters.setMatrixAt(3, mat(T, V.SRC.B[0], V.SRC.B[1] + Math.sin(t * 2) * 0.05, V.SRC.B[2], Math.PI)); V.otters.instanceMatrix.needsUpdate = true;
  /* 🐦 circles the lighthouse while its shadow line shows, then swoops down the line · 🌊 rises behind the quay, then rolls up the harbour */
  let ng = 0; V.shadows.forEach(m2 => { m2.visible = false; });
  S.gulls.forEach(g => { if(ng >= 3) return; const gz = E.gullZ(g, tt); let x, y, z, ry, rz;
    if(tt < g.t1){ const a = t * 2.6 + g.id; x = V.lhx + Math.cos(a) * 1.4; z = V.lhz + Math.sin(a) * 1.4; y = TY + 6.6; ry = -a; rz = 0.4; }
    else { x = g.x; z = gz; y = TY + 0.75 + Math.max(0, (S.bell[1] - 1.2 + 2 - gz)) * 0; ry = 0; rz = Math.sin(t * 9) * 0.25; y += Math.sin(t * 14) * 0.06; }
    V.gulls.setMatrixAt(ng, mat(T, x, y, z, ry, rz)); const m2 = V.shadows[ng]; const z0 = tt < g.t1 ? S.bell[1] - 1.2 : gz, z1 = S.zS + 1;
    m2.visible = true; m2.position.set(g.x, TY + 0.045, (z0 + z1) / 2); m2.scale.set(0.55 + 0.15 * Math.sin(t * 10), 1, Math.max(0.1, z1 - z0)); ng++; });
  K.setCount(V.gulls, ng); V.gulls.instanceMatrix.needsUpdate = true;
  let nw = 0; S.waves.forEach(w => { if(nw >= 2) return; const wz = E.waveZ(w, tt), rise = tt < w.t1 ? (tt - w.t0) / E.WW : 1; V.waves.setMatrixAt(nw++, mat(T, 0, TY - 0.6 + 0.6 * rise + Math.sin(t * 5) * 0.03, Math.min(wz, w.z0 + 0.6), 0, 0, 1, 0.4 + 0.6 * rise, 1)); });
  K.setCount(V.waves, nw); V.waves.instanceMatrix.needsUpdate = true;
  S.hatch.forEach((h, q) => { const lv = E.hatchLvl(h, tt), a = lv >= 1 ? 1.95 : lv < 0 ? Math.abs(Math.sin(t * 40)) * 0.12 * (-lv + 0.3) : 0; V.lids.setMatrixAt(q, mat(T, h.x, TY + 0.04, h.z + 0.39, 0, 0, 1, 1, 1, a)); });
  K.setCount(V.lids, S.hatch.length); V.lids.instanceMatrix.needsUpdate = true;
  const ra = t - V.ring; V.bell.rotation.z = ra < 2.5 ? Math.sin(ra * 9) * 0.5 * (1 - ra / 2.5) : 0;
  V.fx.tick(dt); }
const CART_H = 0.74;
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.road;
  /* 🐞 db-fb1 (FB179673753351434 "the character is walking backward"): face the WAY YOU WALK (every other station: atan2(vx, vz)) and turn into it over ~4 frames (no snap) · before the first step: face the 🔔 bell (−z) */
  if(V.yaw[i] == null) V.yaw[i] = Math.PI; if(!V.yt) V.yt = [];
  const ydt = Math.min(0.1, Math.max(0, t - (V.yt[i] != null ? V.yt[i] : t))); V.yt[i] = t;
  if(Math.hypot(P.vx, P.vz) > 0.4){ const w = Math.atan2(P.vx, P.vz), d = Math.atan2(Math.sin(w - V.yaw[i]), Math.cos(w - V.yaw[i])); V.yaw[i] += d * Math.min(1, ydt * 16); }
  const o = {x: AX + P.x, y: TY, z: P.z, yaw: V.yaw[i], pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  const ln = P.lane >= 0 ? S.lanes[P.lane] : null;
  if(ln && ln.k === 'w' && P.log >= 0){ o.y = WY + 0.07 + LOGR - (ln.turtle ? 0.05 : 0); o.tx = Math.sin(t * 3) * 0.05; if(!P.moving) o.pose = 'idle'; if(E.wobLvl(ln.it[P.log], S.t) > 0){ o.tx = Math.sin(t * 14) * 0.18; o.emo = '🐙'; } }   /* 🪵 riding: a little sway */
  if(P.jt >= 0){ const u = P.jt / E.JT, base = ln && ln.k === 'w' ? Math.max(o.y, TY - 0.1) : TY; o.air = u; o.y = base + Math.sin(u * Math.PI) * 0.75; o.pose = 'jump'; }
  if(P.st === 'boing'){ const u = P.stT / E.BONK; o.pose = 'bend'; o.emo = '💫'; o.y = TY + Math.sin(Math.min(1, u * 1.4) * Math.PI) * 0.5; o.shake = 1 - u; }
  if(P.st === 'splash'){ const u = P.stT / E.SEAL; o.emo = '🦭';
    if(u < 0.35){ const v = u / 0.35; o.x = AX + P.sx; o.z = P.sz; o.y = (P.log >= 0 ? TY : TY) - v * v * (TY - WY + 0.35); o.pose = 'bend'; o.emo = '💦'; }
    else if(u < 0.55){ o.x = AX + P.sx; o.z = P.sz; o.y = WY - 0.3 + (u - 0.35) * 1.5; o.pose = 'idle'; }
    else { const v = (u - 0.55) / 0.45, bx = Math.max(-E.XW + 0.4, Math.min(E.XW - 0.4, P.bx)); o.x = AX + P.sx + (bx - P.sx) * v; o.z = P.sz + (P.bank - P.sz) * v; o.y = WY + (TY - WY) * v + Math.sin(v * Math.PI) * 1.6; o.air = v; o.spin = v * Math.PI * 2; } }
  if(P.st === 'splash' && P.hatch && P.stT / E.SEAL < 0.55){ const u = P.stT / E.SEAL; o.y = TY - Math.min(1, u / 0.3) * 1.2; o.emo = '🕳️'; }   /* down the hatch… */
  if(P.st === 'run' && P.soak > 0){ o.pose = 'bend'; o.emo = '💦'; o.shake = P.soak / E.SOAK; }
  if(P.st === 'run' && P.slip > 0){ o.lie = 0.25; o.emo = '🐟'; o.spin = (0.55 - P.slip) * 6; }
  if(P.done){ o.pose = P.moving ? 'run' : 'wave'; o.y = TY; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; o.y = TY; o.x = AX + (P.bx || 0); o.z = P.bank; }
  o.z += OZ(S); return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, P = S.run[e.i];
  if(e.type === 'pop'){ const b = e.b; fx.burst(b.x, TY + 0.25, b.z, ['#5EC8F5', '#BFE8FF', '#FFFFFF'], 16, {up: 2.2, spread: 0.9, life: 0.7, size: 0.1, g: 6}); return; }
  if(e.type === 'wave' || e.type === 'gull' || e.type === 'toss') return;
  if(e.type === 'whistle'){ const l = S.lanes[e.k]; fx.burst(e.x * 0.98, TY + 2.0, (l.z0 + l.z1) / 2, ['#FFFFFF', '#E8EEF3'], 14, {up: 2.2, spread: 0.5, life: 1.0, size: 0.16, g: -0.5, puff: true}); return; }
  if(e.type === 'honk'){ const l = S.lanes[e.k]; fx.burst(e.x * 0.98, TY + 1.5, (l.z0 + l.z1) / 2, ['#FFE45C', '#FFFFFF'], 6, {up: 1.4, spread: 0.4, life: 0.6, size: 0.1, g: 0.5}); return; }
  if(!P) return;
  if(e.type === 'boing') fx.burst(P.x, TY + 0.8, P.z, ['#FF8FB1', '#FFE45C', '#FFFFFF'], 12, {up: 2.4, spread: 0.7, life: 0.6, size: 0.1, g: 5});
  if(e.type === 'splash') fx.burst(P.sx, WY + 0.1, P.sz, ['#BFE8FF', '#FFFFFF', '#7FD8F2'], 18, {up: 3, spread: 0.6, life: 0.8, size: 0.12, g: 7});
  if(e.type === 'drop') fx.burst(P.sx, TY + 0.1, P.sz, ['#BFE8FF', '#FFFFFF'], 12, {up: 2.2, spread: 0.4, life: 0.6, size: 0.1, g: 6});
  if(e.type === 'soak') fx.burst(P.x, TY + 1.4, P.z, ['#5EC8F5', '#BFE8FF', '#FFFFFF'], 12, {up: 1.2, spread: 0.6, life: 0.6, size: 0.09, g: 5});
  if(e.type === 'seal') fx.burst(P.x, TY + 0.2, P.z, ['#BFE8FF', '#FFFFFF'], 8, {up: 1.5, spread: 0.5, life: 0.5, size: 0.08, g: 4});
  if(e.type === 'ring'){ V.ring = t; fx.burst(S.bell[0], TY + 2.6, S.bell[1], ['#FFC93C', '#FF5DA2', '#39C6E8', '#FFFFFF'], 22, {up: 3.5, spread: 1.2, life: 1.2, size: 0.1, g: 4}); } }
function trapFx(){}
/* 🎥 behind-high: the harbour runs away from you (north = up the screen) · on a phone: higher + follows you sideways (the lanes are wider than a portrait screen) */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.6 ? 1.5 : aspect < 0.8 ? 1.2 : 1, fx = aspect < 0.8 ? 0.75 : 0.3;
  const z = P.st === 'splash' ? P.sz + (P.bank - P.sz) * Math.max(0, (P.stT / 1.3 - 0.55) / 0.45) : P.z, x = AX + P.x * fx;
  const oz = OZ(S); return {pos: [x, TY + 6.2 * up, z + oz + 5.6 * up], look: [x, TY, z + oz - 2.6], fov: aspect < 0.8 ? 60 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, TY, P.z + OZ(S)]; }
function exit(S){ return [AX + window.DBE.ST.road.XW + 1.2, 0.33, Math.max(-12, S.bell[1] - 2.6 + OZ(S))]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {noWalk: (S, x, z, y) => Math.abs(x) < 5.4 && z < S.zS + OZ(S) - 1.4, /* ⚓ db-view1: the harbour itself stays closed until GO */ build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX, TY};
})();
if(window.GameParts) GameParts.loaded('DashboreeRoad', 'db-t2');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
