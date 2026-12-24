
/* ================= 🎀 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.track = (function(){
'use strict';
const AX = 0, TY = 0.42, ME_Z = -5;
const D3clamp = u => Math.max(0, Math.min(1, u)), XW0 = 2.8, FAR = 30;   /* track top · the treadmill keeps YOU at z ≥ ME_Z (island-local) */
const CANDY = ['#FF8FB1', '#FFD166', '#7BD3EA', '#B8E986', '#C3A6FF'];
let _M = null, _q, _v, _s, _e;
function mat(T, x, y, z, ry, rz, sx, sy, sz, rx){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); } _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(sx || 1, sy || 1, sz || 1)); }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const E = window.DBE.ST.track, LX = E.LX, XW = E.XW, zS = E.ZS, zF = S.zF, zA = zS + 6, zB = zF - 16, Lc = zA - zB, zc = (zA + zB) / 2;
  const trk = new T.Group(); root.add(trk);   /* 🏃 everything that slides (the treadmill) */
  /* 🌊 a long strip of sea under the causeway (the hub sea is only so deep) — static, the sea has no pattern so nothing gives the slide away */
  if(H.W.sea && H.W.sea.material){ const sea = new T.Mesh(new T.PlaneGeometry(1, 1), H.W.sea.material); sea.rotation.x = -Math.PI / 2; sea.scale.set(46, Lc + 260, 1); sea.position.set(0, -0.43, -(Lc + 260) / 2 + 30); root.add(sea); }
  const parts = [];
  /* 🎨 db-q1 (grade gr-1 #8 "the red track grain is noisy"): the rubber = a calm, large plaster grain (b.surf('plaster', {s: 3}))*/
  /* 🍪 the old sugar-cart causeway (biscuit stone, faded) + 🟥 the rubber track: 4 lanes, white lines, the thick yellow MIDDLE line (cross it with ↔️) */
  parts.push([P.geoOf(b => { b.add(G.box, '#E9C99A', M(0, (TY - 1.6) / 2, zc, 0, 0, 0, 2 * XW + 2.4, TY + 1.6, Lc), 0.03); b.add(G.box, '#D9B07E', M(0, TY - 0.06, zc, 0, 0, 0, 2 * XW + 2.5, 0.08, Lc + 0.02));
    for(let z = zB + 2; z < zA - 1; z += 6) for(const s of [-1, 1]) b.add(G.box, '#CFA578', M(s * (XW + 1.22), -0.25, z, 0, 0, 0, 0.12, 0.9, 2.6), 0.04);   /* old stone blocks on the sides */
    b.surf('plaster', {s: 3}); b.add(G.box, '#E35D6A', M(0, TY - 0.01, zc, 0, 0, 0, 2 * XW, 0.04, Lc - 0.2)); }), at(0, 0, 0)]);
  parts.push([P.geoOf(b => { for(const x of [-1.4, 1.4, -XW + 0.04, XW - 0.04]) b.add(G.box, '#FFF6EC', M(x, TY + 0.015, zc, 0, 0, 0, 0.07, 0.02, Lc - 0.3));
    for(let z = zB + 0.6; z < zA - 0.4; z += 1.6) b.add(G.box, '#FFD23F', M(0, TY + 0.02, z, 0, 0, 0, 0.18, 0.025, 1.0));   /* ↔️ the middle line, dashed + thick */
    for(let q = 0; q < 8; q++) b.add(G.box, '#FFFFFF', M(-XW + (q + 0.5) * XW / 4, TY + 0.02, zS - 0.5, 0, 0, 0, XW / 4 - 0.04, 0.02, 0.12));   /* start line */
    for(let q = 0; q < 16; q++) for(let r = 0; r < 2; r++) b.add(G.box, (q + r) % 2 ? '#1E2236' : '#FFFFFF', M(-XW + (q + 0.5) * XW / 8, TY + 0.02, zF + 0.15 - r * 0.3, 0, 0, 0, XW / 8, 0.02, 0.3));   /* 🏁 checkered finish */
    for(let q = 0; q < 4; q++) b.add(G.box, '#FFFFFF', M(LX[q], TY + 0.02, zS + 0.6, 0, 0, 0, 0.5, 0.02, 0.5)); }), at(0, 0, 0)]);   /* lane marks behind the start */
  /* 🎨 db-sc1 Soft Cel+ (FB179673753351434 #5): the Sugar Mill track dressed for race day — 🟥 lanes 2 + 4 a shade deeper (you read 4 lanes at a glance) · 🍬 candy-stripe kerbs
     on both edges · 🧁 white icing dripping down the biscuit causeway · 🏮 sugar-ball lamps every 9 m (pink · mint · lemon, a rhythm you feel as you run) · ?sc=0 = the plain track */
  if(window.DB_SC !== 0){ const gapAt0 = z => S.lures.some(l => Math.abs(z - l.z) < 1.8);
    parts.push([P.geoOf(b => { b.surf('plaster', {s: 3}); for(const q of [1, 3]) b.add(G.box, '#D44F5E', M(LX[q], TY + 0.012, zc, 0, 0, 0, 1.33, 0.01, Lc - 0.3)); b.surf('auto');
      for(let z = zB + 0.5, q = 0; z < zA - 0.5; z += 1.0, q++) for(const s2 of [-1, 1]) b.add(G.box, q % 2 ? '#FFFFFF' : '#FF5DA2', M(s2 * (XW + 0.1), TY + 0.03, z, 0, 0, 0, 0.2, 0.07, 1.0));
      for(const s2 of [-1, 1]){ b.add(G.box, '#FFF8F0', M(s2 * (XW + 1.24), TY - 0.07, zc, 0, 0, 0, 0.12, 0.1, Lc));
        for(let z = zB + 0.3, q = 0; z < zA - 0.3; z += 0.55, q++){ const r = 0.16 + ((q * 0.618) % 1) * 0.16; b.add(G.ico0, '#FFF8F0', M(s2 * (XW + 1.26), TY - 0.12 - r * 0.9, z, 0, q, 0, 0.12, r * 2.2, 0.2)); } }
      for(let z = zB + 4, q = 0; z < zA - 2; z += 9, q++){ if(gapAt0(z)) continue; for(const s2 of [-1, 1]){ const x = s2 * (XW + 0.85), c = ['#FFB3D9', '#9FF0D0', '#FFF2A0'][q % 3];
        b.add(G.cyl8, '#F7E7D7', M(x, TY + 0.95, z, 0, 0, 0, 0.12, 1.9, 0.12)); b.add(G.cyl8, '#E9A3B4', M(x, TY + 0.08, z, 0, 0, 0, 0.36, 0.16, 0.36));
        b.add(G.ico1, c, M(x, TY + 2.08, z, 0, 0, 0, 0.42)); b.add(G.cone6, '#FF5DA2', M(x, TY + 2.4, z, 0, 0, 0, 0.36, 0.2, 0.36)); } } }), at(0, 0, 0)]); }
  /* 🍬 the cane fence along both sides: old striped posts (faded pink + cream) + a rope rail, gaps where the stalls stand */
  const gapAt = z => S.lures.some(l => Math.abs(z - l.z) < 1.8);
  const pg = (code, o) => P.poolG && P.poolG(code, o || {}, 1), RL = pg('db-rail1', {len: 3.4}), RL2 = RL && P.poolG('db-rail1', {len: 3.4}, 0.3), rails = [], PK = pg('db-picket1', {w: 2 * XW - 0.3}), BN = pg('db-bench1'), FL = pg('db-floss1');   /* 🧊 db-q3: 3DKit's cane fence · picket fence · fan bench · candy-floss cart */
  if(RL) for(let z = zB + 2.4; z < zA - 2; z += 4.2) for(const s of [-1, 1]) if(!S.lures.some(l => l.side === s && Math.abs(z - l.z) < 3.6) && !S.obs.some(o => o.k === 'cart' && (o.h ? 1 : -1) === s && Math.abs(z - o.z) < 2.6)) rails.push([s * (XW + 0.36), z]);
  if(!RL) parts.push([P.geoOf(b => { for(let z = zB + 1; z < zA - 0.5; z += 2.2) for(const s of [-1, 1]){ if(gapAt(z)) continue; const x = s * (XW + 0.32);
      for(let q = 0; q < 3; q++) b.add(G.cyl8, q % 2 ? '#F7E7D7' : '#E9A3B4', M(x, TY + 0.12 + q * 0.2, z, 0, 0, 0, 0.13, 0.2, 0.13)); b.add(G.ico1, '#E9A3B4', M(x, TY + 0.66, z, 0, 0, 0, 0.15));
      b.add(G.box, '#D9C2A6', M(x, TY + 0.48, z + 1.1, 0, 0, 0, 0.05, 0.05, 2.1)); } }), at(0, 0, 0)]);
  /* 🚧 fences (picket, pink caps) · 🎏 banners (two poles + a bunting banner you slide under) · 🪤 trap nets (green net on springs, 1–2 lanes) */
  S.obs.forEach(ob => { const z = ob.z;
    if(ob.k === 'fence' && PK) parts.push([PK, at(0, TY, z)]); else if(ob.k === 'fence') parts.push([P.geoOf(b => { for(let q = 0; q < 15; q++){ const x = -XW + 0.2 + q * (2 * XW - 0.4) / 14; b.add(G.box, '#FFFFFF', M(x, TY + 0.27, z, 0, 0, 0, 0.12, 0.54, 0.06), 0.02); b.add(G.cone4, '#FF5DA2', M(x, TY + 0.6, z, 0, Math.PI / 4, 0, 0.14, 0.14, 0.1)); }
      for(const y of [0.18, 0.4]) b.add(G.box, '#FFE3EE', M(0, TY + y, z - 0.05, 0, 0, 0, 2 * XW - 0.3, 0.07, 0.04)); }), at(0, 0, 0)]);
    if(ob.k === 'banner') parts.push([P.geoOf(b => { for(const s of [-1, 1]){ b.add(G.cyl8, '#F7E7D7', M(s * (XW + 0.15), TY + 1.0, z, 0, 0, 0, 0.12, 2.0, 0.12)); b.add(G.ico1, '#FFD23F', M(s * (XW + 0.15), TY + 2.05, z, 0, 0, 0, 0.2)); }
      b.add(G.box, '#7B5FE0', M(0, TY + 1.12, z, 0, 0, 0, 2 * XW + 0.3, 0.36, 0.05), 0.02); for(let q = 0; q < 11; q++) b.add(G.cone4, CANDY[q % 5], M(-XW + 0.25 + q * (2 * XW - 0.5) / 10, TY + 0.86, z, Math.PI, Math.PI / 4, 0, 0.26, 0.24, 0.06)); }), at(0, 0, 0)]);   /* bottom at ≈ 0.74 m: stand = bonk · slide = under */
    if(ob.k === 'trap') parts.push([P.geoOf(b => { ob.lanes.forEach(l => { b.add(G.box, '#3FAE5A', M(LX[l], TY + 0.05, z, 0, 0, 0, 1.2, 0.06, 0.9), 0.03); for(let q = 0; q < 5; q++) b.add(G.box, '#2F8A47', M(LX[l] - 0.5 + q * 0.25, TY + 0.09, z, 0, 0, 0, 0.03, 0.02, 0.86));
      for(let q = 0; q < 4; q++) b.add(G.box, '#2F8A47', M(LX[l], TY + 0.09, z - 0.36 + q * 0.24, 0, 0, 0, 1.16, 0.02, 0.03)); for(const s of [-1, 1]) b.add(G.cyl8, '#C9CED6', M(LX[l] + s * 0.55, TY + 0.16, z, 0, 0, 0, 0.1, 0.22, 0.1)); }); }), at(0, 0, 0)]); });
  /* 🌟 shortcut gates (a gold arch over one half, star on top) · 🍯 syrup puddles (amber, glossy blobs) — db-r1e2 */
  S.obs.forEach(ob => { const z = ob.z, cx = ob.h ? 1.4 : -1.4;
    if(ob.k === 'gate') parts.push([P.geoOf(b => { for(const s of [-1, 1]) b.add(G.cyl8, '#FFD23F', M(cx + s * 1.3, TY + 0.85, z, 0, 0, 0, 0.14, 1.7, 0.14));
      for(let q = 0; q <= 10; q++){ const a = Math.PI * q / 10; b.add(G.ico1, q % 2 ? '#FFF2B3' : '#FFB020', M(cx - Math.cos(a) * 1.3, TY + 1.7 + Math.sin(a) * 0.55, z, 0, 0, 0, 0.17)); }
      b.add(G.cone4, '#FFD23F', M(cx, TY + 2.5, z, 0, Math.PI / 4, 0, 0.36, 0.36, 0.12)); b.add(G.cone4, '#FFD23F', M(cx, TY + 2.5, z, Math.PI, Math.PI / 4, 0, 0.36, 0.36, 0.12));
      for(let q = 0; q < 3; q++) b.add(G.box, '#FFF2B3', M(cx, TY + 0.03, z + 0.6 + q * 0.7, 0, Math.PI / 4, 0, 0.35, 0.02, 0.35)); }), at(0, 0, 0)]);   /* ✨ glow arrows on the way in */
    if(ob.k === 'syrup') parts.push([P.geoOf(b => { b.add(G.box, '#C9781E', M(cx, TY + 0.02, z - E.SYRL / 2, 0, 0, 0, 2.6, 0.03, E.SYRL)); b.add(G.box, '#E59A3A', M(cx, TY + 0.035, z - E.SYRL / 2, 0, 0, 0, 2.2, 0.02, E.SYRL - 0.4));
      for(let q = 0; q < 6; q++) b.add(G.ico1, q % 2 ? '#FFC870' : '#F2B04E', M(cx - 1.0 + (q % 3) * 1.0 + (q > 2 ? 0.4 : 0), TY + 0.05, z - 0.4 - Math.floor(q / 3) * 1.2, 0, 0, 0, 0.28, 0.06, 0.22));
      for(let q = 0; q < 3; q++) b.add(G.ico1, '#FFF3D6', M(cx - 0.6 + q * 0.6, TY + 0.07, z - 0.7 - (q % 2) * 0.6, 0, 0, 0, 0.08, 0.03, 0.06)); }), at(0, 0, 0)]); });   /* shiny spots */
  /* 🍬 stalls (counter · striped awning · jars · lollipops · a candy-folk keeper) · 🙋 fan stands (a little bench) · 🐙 Wobbles' candy-floss cart */
  S.lures.forEach(l => { const x = l.side * E.STALLX, z = l.z, f = -l.side;   /* f = the way the stall faces (toward the track) */
    if(l.k === 'fans' && BN){ parts.push([BN, at(x, TY, z, -f * Math.PI / 2)]); return; } if(l.k === 'wob' && FL){ parts.push([FL, at(x, TY, z, -f * Math.PI / 2)]); return; }
    if(l.k === 'fans'){ parts.push([P.geoOf(b => { b.add(G.box, '#B98A5E', M(x, TY + 0.25, z, 0, 0, 0, 1.0, 0.1, 3.0)); for(const dz of [-1.2, 1.2]) b.add(G.box, '#8A6440', M(x, TY + 0.1, z + dz, 0, 0, 0, 0.9, 0.2, 0.12));
      b.add(G.box, '#FFF3FA', M(x - f * 0.55, TY + 0.9, z, 0, 0, 0, 0.06, 1.6, 3.2)); b.add(G.box, '#FF5DA2', M(x - f * 0.55, TY + 1.62, z, 0, 0, 0, 0.08, 0.3, 3.2));   /* the back board: "GO!" party banner */
      for(let q = 0; q < 5; q++) b.add(G.ico1, CANDY[q], M(x - f * 0.5, TY + 1.95, z - 1.3 + q * 0.65, 0, 0, 0, 0.32, 0.38, 0.32)); }), at(0, 0, 0)]); return; }
    parts.push([P.geoOf(b => { b.add(G.box, l.k === 'wob' ? '#C3A6FF' : '#FFF3FA', M(x, TY + 0.45, z, 0, 0, 0, 1.2, 0.9, 2.4), 0.03); b.add(G.box, '#FF8FB1', M(x + f * 0.61, TY + 0.45, z, 0, 0, 0, 0.04, 0.5, 2.3));
      for(const dz of [-1.1, 1.1]) b.add(G.cyl6, '#F7E7D7', M(x - f * 0.4, TY + 1.35, z + dz, 0, 0, 0, 0.08, 1.9, 0.08));
      for(let q = 0; q < 8; q++) b.add(G.box, q % 2 ? '#FFFFFF' : (l.k === 'wob' ? '#7B5FE0' : '#FF5DA2'), M(x + f * 0.1, TY + 2.28 - 0.04, z - 1.4 + (q + 0.5) * 0.35, 0, 0, f * 0.35, 1.5, 0.06, 0.35));   /* 🎪 striped awning, tilted to the track */
      for(let q = 0; q < 4; q++){ b.add(G.cyl8, '#E3F6FF', M(x + f * 0.2, TY + 1.08, z - 0.9 + q * 0.6, 0, 0, 0, 0.32, 0.36, 0.32)); for(let r = 0; r < 3; r++) b.add(G.ico1, CANDY[(q + r) % 5], M(x + f * 0.2 + (r - 1) * 0.07, TY + 1.0 + r * 0.06, z - 0.9 + q * 0.6, 0, 0, 0, 0.11)); }   /* jars of sweets */
      if(l.k === 'wob') for(let q = 0; q < 3; q++){ b.add(G.cyl6, '#FFFFFF', M(x + f * 0.45, TY + 1.15, z - 0.7 + q * 0.7, 0, 0, 0, 0.04, 0.5, 0.04)); b.add(G.ico1, ['#FFB3D9', '#B3E5FF', '#E0C3FF'][q], M(x + f * 0.45, TY + 1.55, z - 0.7 + q * 0.7, 0, 0, 0, 0.42, 0.36, 0.42)); }   /* ☁️ candy floss */
      else for(let q = 0; q < 3; q++){ b.add(G.cyl6, '#FFFFFF', M(x + f * 0.55, TY + 1.2, z - 0.8 + q * 0.8, 0, 0, 0, 0.04, 0.7, 0.04)); b.add(G.cyl8, CANDY[q + 1], M(x + f * 0.55, TY + 1.62, z - 0.8 + q * 0.8, Math.PI / 2, 0, 0, 0.34, 0.06, 0.34)); b.add(G.cyl8, '#FFFFFF', M(x + f * 0.555, TY + 1.62, z - 0.8 + q * 0.8, Math.PI / 2, 0, 0, 0.16, 0.065, 0.16)); }   /* 🍭 */
      b.add(G.box, '#FFF8EC', M(x + f * 0.64, TY + 2.0, z, 0, 0, 0, 0.05, 0.36, 1.3)); for(let q = 0; q < 3; q++) b.add(G.ico1, '#FF5DA2', M(x + f * 0.67, TY + 2.0, z - 0.4 + q * 0.4, 0, 0, 0, 0.1));   /* the sign: 🍬 🍬 🍬 */
      if(l.k !== 'wob'){ b.add(G.ico1, '#FFC9A8', M(x - f * 0.25, TY + 1.15, z + 0.3, 0, 0, 0, 0.5, 0.56, 0.46)); b.add(G.ico1, '#FFE3D1', M(x - f * 0.2, TY + 1.62, z + 0.3, 0, 0, 0, 0.42)); b.add(G.cyl8, '#FF5DA2', M(x - f * 0.2, TY + 1.88, z + 0.3, 0, 0, 0, 0.36, 0.1, 0.36));   /* 🧁 the keeper: round candy-folk + a baker's cap */
        for(const dz of [-0.08, 0.08]) b.add(G.ico1, '#1E2236', M(x - f * 0.02, TY + 1.66, z + 0.3 + dz, 0, 0, 0, 0.05)); b.add(G.box, '#E85A7A', M(x - f * 0.01, TY + 1.56, z + 0.3, 0, 0, 0, 0.02, 0.03, 0.12)); } }), at(0, 0, 0)]); });
  /* 🏭 the old Sugar Mill past the finish (faded brick, a big wheel) · 🎂 the party cake with candles (lit on the ribbon) · 🎀 the finish posts */
  const zM = zF - 8;
  parts.push([P.geoOf(b => { b.add(G.box, '#D9A98C', M(-3.8, TY + 1.6, zM, 0, 0, 0, 4.2, 3.2, 3.4), 0.04); b.add(G.box, '#B98A72', M(-3.8, TY + 3.5, zM, 0, 0, 0.0, 4.6, 0.3, 3.8)); b.add(G.cone4, '#C77D6E', M(-3.8, TY + 4.4, zM, 0, Math.PI / 4, 0, 4.4, 1.6, 4.4));
    for(let q = 0; q < 3; q++) b.add(G.box, '#7A5A4A', M(-3.8 + (q - 1) * 1.2, TY + 1.9, zM + 1.71, 0, 0, 0, 0.6, 0.9, 0.04)); b.add(G.box, '#6B4A2E', M(-3.8, TY + 0.6, zM + 1.71, 0, 0, 0, 1.0, 1.2, 0.05));
    b.add(G.cyl8, '#A0634A', M(-1.4, TY + 4.6, zM - 0.8, 0, 0, 0, 0.5, 1.8, 0.5));   /* chimney */
    b.add(G.cyl8, '#F7E7D7', M(2.6, TY + 0.4, zF - 4.2, 0, 0, 0, 1.4, 0.8, 1.4)); b.add(G.cyl8, '#FF8FB1', M(2.6, TY + 1.0, zF - 4.2, 0, 0, 0, 1.6, 0.5, 1.6)); b.add(G.cyl8, '#FFF3FA', M(2.6, TY + 1.4, zF - 4.2, 0, 0, 0, 1.1, 0.4, 1.1));
    for(let q = 0; q < 8; q++){ const a = q / 8 * Math.PI * 2; b.add(G.ico1, CANDY[q % 5], M(2.6 + Math.cos(a) * 0.72, TY + 1.26, zF - 4.2 + Math.sin(a) * 0.72, 0, 0, 0, 0.14)); }
    for(let q = 0; q < 5; q++){ const a = q / 5 * Math.PI * 2; b.add(G.cyl6, CANDY[q], M(2.6 + Math.cos(a) * 0.32, TY + 1.78, zF - 4.2 + Math.sin(a) * 0.32, 0, 0, 0, 0.07, 0.36, 0.07)); }   /* 🕯️ 5 candles */
    for(const s of [-1, 1]){ b.add(G.cyl8, '#FFFFFF', M(s * (XW + 0.3), TY + 1.1, zF, 0, 0, 0, 0.2, 2.2, 0.2)); b.add(G.ico1, '#FF5DA2', M(s * (XW + 0.3), TY + 2.3, zF, 0, 0, 0, 0.36)); for(let q = 0; q < 4; q++) b.add(G.box, '#FF5DA2', M(s * (XW + 0.3), TY + 0.3 + q * 0.5, zF, 0, q, 0, 0.24, 0.06, 0.24)); } }), at(0, 0, 0)]);
  const course = P.merge(parts); trk.add(course); P.slices(course, 40); if(I.mesh) P.slices(I.mesh);   /* 🪶 db-lite2: only the stretch of track (and of its island) the camera sees is drawn */
  /* 🪶 db-lite2: the cane fence = the full piece near you, a plainer copy further off (it also throws the shadow) */
  rails.sort((a, b) => b[1] - a[1]); let rail = null; if(rails.length){ rail = P.lowShadow(RL, RL2, rails.length, true); trk.add(rail); P.sunCut(rail, 2, 0.4); const f = rail.userData.far; if(f){ trk.add(f); P.sunCut(f, 2, 0.4); K.setCount(f, 1); f.setMatrixAt(0, mat(T, 0, -40, 0)); } }
  /* 🎡 the mill wheel (spins slow; a fast turn on the ribbon) */
  const wheel = P.merge([[P.geoOf(b => { b.add(G.cyl8, '#8A5A34', M(0, 0, 0, 0, 0, Math.PI / 2, 2.6, 0.18, 2.6)); b.add(G.cyl8, '#D9C2A6', M(0, 0, 0, 0, 0, Math.PI / 2, 2.1, 0.2, 2.1));
    for(let q = 0; q < 8; q++){ const a = q / 8 * Math.PI * 2; b.add(G.box, '#6B4A2E', M(0, Math.cos(a) * 1.3, Math.sin(a) * 1.3, a, 0, 0, 0.3, 0.12, 0.5)); b.add(G.box, '#7A5A4A', M(0, Math.cos(a) * 0.6, Math.sin(a) * 0.6, a, 0, 0, 0.1, 1.2, 0.08)); } }), at(0, 0, 0)]]);
  wheel.position.set(-6.05, TY + 1.7, zM); trk.add(wheel);
  /* 🎀 the ribbon: two halves hinged at the posts — whole before, snapped + fluttering after */
  const ribG = P.geoOf(b => { b.add(G.box, '#FF5DA2', M(0.5, 0, 0, 0, 0, 0, 1, 0.16, 0.03)); b.add(G.box, '#FFFFFF', M(0.5, 0.05, 0.016, 0, 0, 0, 1, 0.03, 0.005)); });
  const ribs = [-1, 1].map(s => { const m = P.merge([[ribG, at(0, 0, 0)]]); m.position.set(s * (XW + 0.3), TY + 1.05, zF); m.rotation.y = s > 0 ? Math.PI : 0; m.scale.x = XW + 0.3; trk.add(m); return m; });
  const flameG = P.geoOf(b => { b.add(G.cone6, '#FFB020', M(0, 0.08, 0, 0, 0, 0, 0.1, 0.18, 0.1)); b.add(G.ico1, '#FFF2B3', M(0, 0.04, 0, 0, 0, 0, 0.07)); });
  const flames = K.instanced(flameG, K.TOON, 5, false); K.setCount(flames, 0); trk.add(flames);
  /* 🙋 fans: 3 little candy-folk on each bench, waving flags (instanced, they sway + jump when you pass) */
  const fanG = P.geoOf(b => { b.add(G.ico1, '#FFC9A8', M(0, 0.32, 0, 0, 0, 0, 0.42, 0.5, 0.4)); b.add(G.ico1, '#FFE3D1', M(0, 0.72, 0, 0, 0, 0, 0.36)); for(const dz of [-0.07, 0.07]) b.add(G.ico1, '#1E2236', M(0.16, 0.76, dz, 0, 0, 0, 0.05));
    b.add(G.box, '#E85A7A', M(0.17, 0.66, 0, 0, 0, 0, 0.02, 0.03, 0.1)); b.add(G.cyl6, '#F7E7D7', M(0.12, 0.85, 0.22, 0, 0, 0.3, 0.03, 0.7, 0.03)); b.add(G.box, '#FF5DA2', M(0.04, 1.15, 0.38, 0, 0, 0.3, 0.04, 0.26, 0.3)); });
  const nFan = S.lures.filter(l => l.k === 'fans').length * 3, fans = K.instanced(fanG, K.TOON, Math.max(1, nFan), false); trk.add(fans);
  let wob = null; if(P.octo && S.lures.some(l => l.k === 'wob')){ const l = S.lures.find(q => q.k === 'wob'); wob = P.octo(); wob.scale.setScalar(0.28); wob.position.set(l.side * (E.STALLX + 0.2), TY + 0.9, l.z + 0.3); wob.rotation.y = -l.side * Math.PI / 2; trk.add(wob); }
  /* 🛒 candy carts: each rolls in from the side of its half as YOU come close (the tell = it starts at the edge · the first runner near wakes it, it stays in) */
  const cartG = P.geoOf(b => { b.add(G.box, '#FF8FB1', M(0, 0.62, 0, 0, 0, 0, 2.3, 0.7, 1.2), 0.03); b.add(G.box, '#FFF3FA', M(0, 0.99, 0, 0, 0, 0, 2.4, 0.08, 1.3));
    for(let q = 0; q < 6; q++) b.add(G.box, q % 2 ? '#FFFFFF' : '#7BD3EA', M(-1.0 + q * 0.4, 1.85, 0, 0, 0, 0, 0.4, 0.08, 1.5)); for(const s of [-1, 1]) b.add(G.cyl6, '#F7E7D7', M(s * 1.05, 1.4, 0, 0, 0, 0, 0.06, 0.85, 0.06));
    for(let q = 0; q < 7; q++) b.add(G.ico1, CANDY[q % 5], M(-0.9 + q * 0.3, 1.12, (q % 2 ? 0.2 : -0.2), 0, 0, 0, 0.16));
    for(const s of [-1, 1]) for(const d of [-1, 1]) b.add(G.cyl8, '#8A5A34', M(s * 0.8, 0.25, d * 0.62, Math.PI / 2, 0, 0, 0.5, 0.08, 0.5)); b.add(G.box, '#FFF8EC', M(0, 0.62, 0.61, 0, 0, 0, 1.2, 0.3, 0.02)); });
  const carts = S.obs.filter(ob => ob.k === 'cart').map(ob => { const m = P.merge([[cartG, at(0, 0, 0)]]); m.position.set((ob.h ? 1 : -1) * (XW + 2.2), TY, ob.z); trk.add(m); return {ob, m}; });
  const rings = P.rings(8, {mark: 'petals'}); trk.add(rings.mesh);
  const fx = P.fx(200); trk.add(fx.mesh);
  return {cut: true, k, root, trk, course, wheel, ribs, flames, fans, nFan, wob, rings, fx, carts, rail, rails, S, off: 0, yaw: [], yt: [], rib: -9, clk: 0, lit: false}; }
/* 🏃 the treadmill: the course slides so YOU never run past ME_Z — only grows (a stop or a trip never pulls the world back) */
function offOf(V, S, me){ const P = S.run[me]; if(!P) return V.off; return Math.max(V.off, ME_Z - P.z); }
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.track; V.off = offOf(V, S, me); S.voff = V.off; V.clk += dt || 0;   /* ⏱️ own clock: onEvent gets the game clock, sync gets the frame clock */ V.trk.position.z = V.off;
  const P = S.run[me], meZ = P ? P.z : 0, see = C.see ? C.see(V.trk) : null; let nf = 0, nr = 0;
  if(V.rail){ const far = V.rail.userData.far; let a = 0, b = 0; V.rails.forEach(q => { if(see && !see(q[0], TY + 0.4, q[1], 1.9)) return; const m = mat(T, q[0], TY, q[1], Math.PI / 2); if(far && see && see.dist(q[0], TY, q[1]) > FAR) far.setMatrixAt(b++, m); else V.rail.setMatrixAt(a++, m); });
    [[V.rail, a], [far, b]].forEach(q => { if(q[0]){ K.setCount(q[0], q[1]); q[0].instanceMatrix.needsUpdate = true; } }); }   /* 🪶 only the fence pieces in view (C.see null = all of them) */
  S.lures.forEach((l, k) => { if(l.k === 'fans' && (!see || see(l.side * E.STALLX, TY + 0.8, l.z, 2))){ const near = Math.abs(meZ - l.z) < 7; for(let q = 0; q < 3; q++){ const ph = t * (near ? 6 : 2.5) + q * 1.7 + k, hop = near ? Math.abs(Math.sin(ph)) * 0.18 : 0;
        V.fans.setMatrixAt(nf++, mat(T, l.side * (E.STALLX - 0.15), TY + 0.3 + hop, l.z - 0.9 + q * 0.9, l.side > 0 ? Math.PI : 0, Math.sin(ph) * 0.18)); } }
    const pulling = P && P.lu[k] === 1; if(pulling || (P && E.inZone(l, P.z) && P.lu[k] < 2)) V.rings.put(nr++, l.side * (E.STALLX - 0.9), TY + 0.03, l.z, 0.7 + 0.1 * Math.sin(t * 8), '#FFD23F'); });
  if(V.nFan) K.setCount(V.fans, nf); if(nf) V.fans.instanceMatrix.needsUpdate = true;
  const hj = P ? E.canHelp(S, me) : -1; if(hj >= 0){ const Q = S.run[hj]; V.rings.put(nr++, Q.x, TY + 0.03, Q.z, 0.75 + 0.12 * Math.sin(t * 10), '#7CE08A'); }   /* 🤝 a green ring under a friend you can help */
  V.carts.forEach(c => { let d = 99; S.run.forEach(Q => { if(Q.z > c.ob.z - 1) d = Math.min(d, Q.z - c.ob.z); }); c.u = Math.max(c.u || 0, D3clamp((E.CARTSEE - d) / 2.6)); const u0 = c.u, u = u0 * u0 * (3 - 2 * u0), sd = c.ob.h ? 1 : -1; c.m.position.x = sd * (XW0 + 2.2 + (1.4 - XW0 - 2.2) * u); c.m.rotation.z = u > 0 && u < 1 ? Math.sin(t * 18) * 0.03 : 0; });   /* 🛒 rolls in as you come near */
  V.rings.done(nr);
  const ra = V.rib < 0 ? -1 : V.clk - V.rib; V.wheel.rotation.x = -t * 0.25 - (ra > 0 && ra < 2.5 ? (1 - Math.cos(ra / 2.5 * Math.PI)) * Math.PI : ra >= 2.5 ? Math.PI * 2 : 0);
  V.ribs.forEach((m, s) => { if(ra < 0){ m.rotation.z = 0; m.scale.x = window.DBE.ST.track.XW + 0.3; return; } const u = Math.min(1, ra / 0.6); m.scale.x = (window.DBE.ST.track.XW + 0.3) * (1 - 0.35 * u); m.rotation.z = -u * 1.25 + Math.sin(t * 9 + s) * 0.08 * u; });   /* both halves droop from their posts */
  if(V.lit){ for(let q = 0; q < 5; q++){ const a = q / 5 * Math.PI * 2; V.flames.setMatrixAt(q, mat(T, 2.6 + Math.cos(a) * 0.32, TY + 1.98, S.zF - 4.2 + Math.sin(a) * 0.32, 0, Math.sin(t * 13 + q) * 0.15, 1, 1 + Math.sin(t * 17 + q) * 0.15, 1)); } V.flames.instanceMatrix.needsUpdate = true; }
  if(V.wob){ const l = S.lures.find(q => q.k === 'wob'); V.wob.position.y = TY + 0.9 + Math.abs(Math.sin(t * 3)) * 0.12; V.wob.rotation.z = Math.sin(t * 2.4) * 0.12; if(l && P && E.inZone(l, P.z)) V.wob.rotation.x = Math.sin(t * 7) * 0.1; }
  V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.track, off = V.off;
  if(V.yaw[i] == null) V.yaw[i] = Math.PI; const ydt = Math.min(0.1, Math.max(0, t - (V.yt[i] != null ? V.yt[i] : t))); V.yt[i] = t;
  let want = Math.PI + (P.st === 'run' ? Math.max(-0.5, Math.min(0.5, (P.x - (V.px && V.px[i] != null ? V.px[i] : P.x)) / Math.max(0.01, ydt) * -0.12)) : 0);   /* faces down the track, leaning into a lane change */
  if(!V.px) V.px = []; V.px[i] = P.x;
  const o = {x: AX + P.x, y: TY, z: P.z + off, yaw: 0, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.v > 0.3 && P.st === 'run') o.tx = Math.min(0.22, P.v * 0.035);   /* 🏃 leans forward with speed */
  if(P.stum > 0){ o.pose = 'bend'; o.shake = P.stum * 3; }
  if(P.jt >= 0){ const u = P.jt / E.JT; o.air = u; o.y += Math.sin(u * Math.PI) * 0.62; o.pose = 'jump'; }
  if(P.sl > 0){ const u = 1 - P.sl / E.SLT; o.pose = 'sit'; o.lie = 0.7 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (u > 0.8 ? (1 - u) * 5 : 1); }
  const pull = S.lures.findIndex((l, k) => P.lu[k] === 1); if(pull >= 0 && P.st === 'run'){ const l = S.lures[pull]; want += l.side * 0.55; o.emo = l.k === 'fans' ? '🙋' : '🍬'; o.tz = l.side * 0.08; }   /* 👀 drift: look → drift → grin */
  if(P.st === 'stop'){ const l = S.lures[P.sk], u = P.stT / E.STOP[S.L]; want = Math.PI - l.side * Math.PI / 2; o.pose = u < 0.15 ? 'walk' : u < 0.75 ? (l.k === 'fans' ? 'wave' : 'happy') : u < 0.88 ? 'bend' : 'run'; o.emo = u < 0.75 ? (l.k === 'fans' ? '🙋' : l.k === 'wob' ? '🐙' : '😋') : '😅'; if(u >= 0.75) want = Math.PI; }   /* munch / wave → "oops!" → run */
  if(P.st === 'trip'){ const u = P.stT / E.TRIP; o.emo = '💫'; if(u < 0.2){ o.lie = u / 0.2 * 0.9; o.pose = 'hurt'; } else if(u < 0.6){ o.pose = 'sit'; o.lie = 0.9 - (u - 0.2) * 1.5; } else { o.pose = 'bend'; o.lie = Math.max(0, 0.3 - (u - 0.6) * 0.75); } }   /* catch · tumble · sit · up */
  if(P.zone && P.st === 'run' && pull < 0) o.emo = '✨';
  if(P.hT != null && S.t - P.hT < 0.6){ const u = (S.t - P.hT) / 0.6; o.pose = u < 0.5 ? 'bend' : 'happy'; o.emo = '🤝'; }   /* 🤝 reach down · pull up · smile */
  if(P.hpT != null && S.t - P.hpT < 0.9 && P.st === 'run'){ o.emo = '💛'; if(S.t - P.hpT < 0.35) o.pose = 'happy'; }
  if(P.done){ o.pose = P.moving ? 'run' : 'cheer'; o.emo = null; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; }
  const d = Math.atan2(Math.sin(want - V.yaw[i]), Math.cos(want - V.yaw[i])); V.yaw[i] += d * Math.min(1, ydt * 14); o.yaw = V.yaw[i];
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, P = S.run[e.i], E = window.DBE.ST.track; if(!P) return;
  if(e.type === 'shimmer' || e.type === 'lure'){ if(e.type === 'lure' && e.i !== 0) return; const l = S.lures[e.k]; fx.burst(l.side * (E.STALLX - 0.2), TY + 2.0, l.z, ['#FFD23F', '#FFFFFF', '#FF8FB1'], 14, {up: 1.6, spread: 1.2, life: 1.0, size: 0.09, g: -0.5}); return; }
  if(e.type === 'fight') fx.burst(P.x, TY + 1.9, P.z, ['#FFFFFF', '#7BD3EA'], 6, {up: 1.2, spread: 0.3, life: 0.5, size: 0.08, g: 1});
  if(e.type === 'stop'){ const l = S.lures[e.k]; fx.burst(l.side * (E.STALLX - 0.6), TY + 1.4, l.z, CANDY_FX, 12, {up: 2.0, spread: 0.6, life: 0.8, size: 0.1, g: 5}); }
  if(e.type === 'trip') fx.burst(P.x, TY + 0.2, P.z, ['#FFFFFF', '#F7E7D7', '#FFD23F'], 10, {up: 1.6, spread: 0.5, life: 0.6, size: 0.1, g: 6});
  if(e.type === 'help'){ const Q = S.run[e.j]; fx.burst((P.x + Q.x) / 2, TY + 1.4, (P.z + Q.z) / 2, ['#FF5DA2', '#FFD23F', '#FFFFFF', '#7CE08A'], 16, {up: 2.2, spread: 0.5, life: 0.9, size: 0.1, g: 2}); }
  if(e.type === 'gate') fx.burst(P.x, TY + 1.0, P.z, ['#FFD23F', '#FFF2B3', '#FFFFFF'], 14, {up: 1.4, spread: 0.7, life: 0.6, size: 0.09, g: 0});
  if(e.type === 'syrup') fx.burst(P.x, TY + 0.1, P.z, ['#E59A3A', '#FFC870'], 8, {up: 1.0, spread: 0.4, life: 0.5, size: 0.09, g: 6});
  if(e.type === 'zone') fx.burst(P.x, TY + 1.2, P.z, ['#FFD23F', '#FFFFFF'], 12, {up: 1.8, spread: 0.5, life: 0.7, size: 0.08, g: 2});
  if(e.type === 'ribbon'){ V.rib = V.clk; V.lit = true; K_count(V); fx.burst(0, TY + 1.1, S.zF, ['#FF5DA2', '#FFD23F', '#7BD3EA', '#FFFFFF', '#B8E986'], 30, {up: 4, spread: 2.2, life: 1.4, size: 0.12, g: 4}); } }
const CANDY_FX = ['#FF8FB1', '#FFD166', '#7BD3EA', '#B8E986'];
function K_count(V){ V.flames.count = 5; }
function trapFx(){}
/* 🎥 behind-high chase down the track — the same on every device; a phone sits a little higher */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.6 ? 1.35 : aspect < 0.8 ? 1.15 : 1, z = P.z + V.off;
  const sx = P.st === 'stop' && S.lures[P.sk] ? S.lures[P.sk].side * 1.9 : P.x * 0.35; V.cx = V.cx == null ? sx : V.cx + (sx - V.cx) * 0.08; const x = AX + V.cx;   /* 😋 a stop: the camera leans over to the stall */
  return {pos: [x, TY + 4.0 * up, z + 5.6 * up], look: [x, TY + 0.6, z - 5], fov: aspect < 0.8 ? 60 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, TY, P.z]; }
function exit(S){ return [AX + window.DBE.ST.track.XW + 2.6, 0.33, Math.max(-12, Math.min(4, S.zF + (S.voff || 0) + 2))]; }
/* ✏️ db-sel1: 🤝 the friend you can help up wears the 3DKit selection line (the page draws it · g = the sugar track) */
function selPick(V, S, me){ const j = S.run[me] ? window.DBE.ST.track.canHelp(S, me) : -1; return j >= 0 ? {j, g: ['#F7E7D7', '#FFF3FA', '#FF8FB1']} : null; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, selPick, AX, TY};
})();
if(window.GameParts) GameParts.loaded('DashboreeTrack', 'db-t2');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
