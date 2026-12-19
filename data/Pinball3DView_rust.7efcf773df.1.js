
(function(){
'use strict';
const PV = window.Pinball3DView; (PV.DECOR = PV.DECOR || {}).rust = function(X){
  const {T, K, Bld, G, M, E, COL, hash, ext, stone, STAGE_RY, lum, BASIC, TB, TBE, V, XC, W, world, tb, add, part, lamp, lampList, BZ} = X, SY = STAGE_RY;
  const CHROME = '#C9D2DA', STEEL = '#8E99A4', RUSTC = (x, y, z) => COL('#8A4A2A', '#B8683A', hash(Math.round(x * 2), Math.round(z * 2 + y))), TEAL = '#3E8C8A', CREAM = '#EFE6CF', YEL = '#F2C230';
  const asphalt = (x, z) => COL('#3A3F4A', '#4A505C', 0.35 + 0.4 * hash(Math.round(x * 1.3), Math.round(z * 1.3)));
  const along3 = (a, b, r, col, B) => { const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va); B.add(new T.CylinderGeometry(r, r, 1, 8), col, new T.Matrix4().compose(va.clone().add(vb).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()), new T.Vector3(1, d.length(), 1))); };
  // ---------- playfield: night asphalt · the tram loop's brick lane + rails · zebra crossing · manholes · painted rust stains ----------
  const F = new Bld(), fg = new T.BoxGeometry(1, 1, 1, 104, 1, 218);
  F.paintV(fg, (x, y, z) => { if(y < -0.4) return new T.Color('#2A2E36');
    if(x > V.LANE) return COL('#8E8A80', '#A39E92', hash(x, z));                                                     // the shooter lane: concrete
    const rr = Math.hypot(x - V.ARC.c[0], z - V.ARC.c[1]);
    if(x < -22.2 && z > -31 && z < -7 || z < -26.5 && rr > V.ARC.r - 4.5){                                               // 🚋 the tram loop: red brick + 2 chrome rails
      const track = z < -26.5 ? Math.abs(rr - (V.ARC.r - 2.2)) : Math.abs(x + 24.1); if(Math.abs(track - 0.9) < 0.22) return new T.Color('#D8DEE4');
      return COL('#8A3E2E', '#A2503A', hash(Math.round(x * 1.2), Math.round(z * 0.6))).offsetHSL(0, 0, (Math.round(z * 0.6) + Math.round(x * 1.2)) % 2 ? 0.03 : -0.02); }
    if(z > 30 && z < 35 && Math.abs(x - XC) < 9 && Math.floor((x - XC + 9) / 1.8) % 2 === 0) return new T.Color('#E8E4D8');   // zebra crossing above the flippers
    if(Math.abs(x - XC) < 0.25 && z > -20 && z < 28 && Math.floor(z / 2.4) % 2 === 0) return new T.Color('#F2C230');             // the yellow centre line
    for(const [mx, mz] of [[-14, 24], [9, 22], [-6, -34]]) if(Math.hypot(x - mx, z - mz) < 1.6) return COL('#2A2E36', '#5A606A', (Math.round((x - mx) * 3) + Math.round((z - mz) * 3)) % 2 ? 0.7 : 0.2);   // manholes
    const stain = Math.sin(x * 0.31 + z * 0.17) * Math.cos(x * 0.13 - z * 0.29); if(stain > 0.62) return COL('#7A3E22', '#A85A32', hash(Math.round(x * 2), Math.round(z * 2)));   // painted rust stains
    return asphalt(x, z).offsetHSL(0, 0, -0.04 * Math.max(0, (z - 30) / 20)); }, M(0, -0.5, 1.75, 0, 0, 0, 53, 1, 108.5));
  part(F, (x, y, z, r, g, b) => r > 0.8 && g > 0.8 ? 'gloss' : lum(r, g, b) < 0.2 ? 'satin' : 'matte');
  // ---------- every wall: chrome guide rails · brick on the roof · traffic barriers (slings) · the seed ramp = 2 chrome wires ----------
  const WL = new Bld(), RL = new Bld(), SL = new Bld();
  TB.prims.forEach(p => { if(p.k !== 'wall' || p.kind === 'bump' || p.id === 'crane' || p.id === 'plant' || p.drop || p.magic || p.path || p.id === 'vault' || p.id === 'boltpad' || /^solar/.test(p.id || '')) return;
    const [ax, az] = p.a, [bx, bz] = p.b, L = Math.hypot(bx - ax, bz - az);
    if(p.rail){ const y0 = p.ya[1] - 1.6, y1 = p.yb[1] - 1.6; along3([ax, y0, az], [bx, y1, bz], 0.26, CHROME, RL); along3([ax, y0 - 1.6, az], [bx, y1 - 1.6, bz], 0.2, CHROME, RL);
      if(p.ya[0] < 1 && p.ya[1] - 3.4 > 1.5 && (Math.round(ax * 7 + az * 3) & 1)) RL.add(G.cyl6, STEEL, M(ax, (p.ya[1] - 3.4) / 2, az, 0, 0, 0, 0.45, p.ya[1] - 3.4, 0.45)); return; }
    if(L < 0.01) return; const lo = Math.min(p.ya[0], p.yb[0]), hi = Math.max(p.ya[1], p.yb[1]);
    const col = p.sling ? (x, y) => Math.floor((x + y) * 0.9) % 2 ? new T.Color('#E8E4D8') : new T.Color('#D8452E') : p.roof ? (x, y, z) => COL('#9A4A36', '#B85E44', hash(Math.round(x * 2 + z), Math.round(y * 2))) : (p.id === 'lanewall' || p.id === 'plunger' || hi >= 5.9) ? (x, y) => COL('#5E6A74', '#76828C', 0.5 + 0.5 * Math.sin(y * 2)) : () => new T.Color(CHROME);
    (p.sling ? SL : WL).paintV(G.box, col, M((ax + bx) / 2, (lo + hi) / 2, (az + bz) / 2, 0, -Math.atan2(bz - az, bx - ax), 0, L + 2 * p.r * 0.6, hi - lo, 2 * p.r)); });
  // 🌱 the seed ramp's bottom wire + seed packets on the entrance arch
  { const P = V.wire, pts = P.map(([x, z, y]) => new T.Vector3(x, y, z)), cv = new T.CatmullRomCurve3(pts, false, 'centripetal'), NP = 22;
    for(let i = 0; i < NP; i++){ const a = cv.getPointAt(i / NP), b = cv.getPointAt((i + 1) / NP); along3([a.x, a.y - 1.2, a.z], [b.x, b.y - 1.2, b.z], 0.22, CHROME, RL); }
    [-1, 1].forEach(s => RL.add(G.cyl8, STEEL, M(-10.6 + s * 3.2, 3.4, -2.2, 0, 0, 0, 0.6, 6.8, 0.6))); RL.add(G.box, '#3E8C4A', M(-10.6, 6.9, -2.2, 0, 0, 0, 7.2, 1.3, 0.5));
    [-2, 0, 2].forEach((u, k) => RL.add(G.box, ['#F2C230', '#E8705A', '#7FC4F0'][k], M(-10.6 + u, 6.9, -1.9, 0, 0, 0, 1.2, 0.9, 0.12))); }
  [-1, 1].forEach(s => { const X2 = x => XC + s * x, p = [[X2(13), -18], [X2(13), -27], [X2(9.5), -32]]; SL.paintV(ext(s < 0 ? p : [p[0], p[2], p[1]], 2.4, 0.3), (x, y) => y > 2.2 ? COL('#D8452E', '#E8604A', 0.5) : COL('#5E6A74', '#76828C', 0.5)); });
  part(WL, (x, y, z, r, g, b) => r > 0.7 && g > 0.7 && b > 0.7 ? 'chrome' : r > g * 1.5 ? 'satin' : 'metal'); part(RL, (x, y, z, r, g, b) => r > 0.7 && b > 0.7 ? 'chrome' : 'gloss'); part(SL, (x, y, z, r, g, b) => r > g * 1.5 ? 'gloss' : 'satin');
  // ---------- 🌀 3 turbine bases (pop bumpers: concrete + hazard ring) · ⚡ the power plant (rusty block, chimney, bolt sign) ----------
  const BU = new Bld(); V.turbines.forEach(([x, z]) => { BU.paintV(new T.CylinderGeometry(2.9, 3.2, 3.4, 16, 2), (px, py, pz) => py > 1.2 ? (Math.floor(Math.atan2(pz - z, px - x) / Math.PI * 8 + 8) % 2 ? new T.Color(YEL) : new T.Color('#2A2A2A')) : COL('#8E8A80', '#A39E92', hash(px, pz)), M(x, 1.7, z));
    BU.add(new T.TorusGeometry(2.95, 0.38, 6, 20), '#D8452E', M(x, 3.4, z, Math.PI / 2, 0, 0)); BU.add(new T.CylinderGeometry(0.4, 0.55, 6.5, 8), CHROME, M(x, 6.4, z)); BU.add(new T.SphereGeometry(0.9, 10, 8), '#E8E4D8', M(x, 9.7, z + 0.3, 0, 0, 0, 1, 1, 1.4)); });
  part(BU, (x, y, z, r, g, b) => r > 0.8 && g > 0.8 && b > 0.8 ? 'chrome' : r > g * 2 || y > 3 && r > 0.8 ? 'gloss' : 'matte');
  const PLB = new Bld(), [pa, pb] = V.plant, pcx = (pa[0] + pb[0]) / 2, pcz = (pa[1] + pb[1]) / 2, pyaw = -Math.atan2(pb[1] - pa[1], pb[0] - pa[0]), pl = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]);
  PLB.paintV(G.box, RUSTC, M(pcx, 2.6, pcz, 0, pyaw, 0, pl + 4.8, 5.2, 5.0)); PLB.paintV(G.box, (x, y) => COL('#5E6A74', '#76828C', y / 8), M(pcx, 5.5, pcz, 0, pyaw, 0, pl + 5.2, 0.6, 5.4));
  PLB.paintV(new T.CylinderGeometry(0.9, 1.2, 8, 10), (x, y) => Math.floor(y * 0.8) % 2 ? new T.Color('#D8452E') : new T.Color('#E8E4D8'), M(pcx + 2.6, 8.6, pcz - 1.2));
  PLB.add(ext([[0, 1.2], [-0.7, 0], [0.1, 0], [-0.3, -1.2], [0.7, 0.2], [-0.1, 0.2]], 0.2), YEL, M(pcx - 1.2, 3.2, pcz + 2.6, Math.PI / 2, 0, 0, 1.4, 1.4, 1.4));
  part(PLB, (x, y, z, r, g, b) => r > 0.8 && g > 0.6 ? 'gloss' : 'satin');
  // ---------- 🏗️ the crane tower (yellow lattice) + 🍂 the compost bin round the scoop + the meter-lane posts ----------
  const CR = new Bld(), [cx, cz] = V.crane, CTOP = 24;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, w]) => CR.add(G.box, YEL, M(cx + u * 1.3, CTOP / 2, cz + w * 1.3, 0, 0, 0, 0.42, CTOP, 0.42)));
  for(let y = 2; y < CTOP; y += 3){ [[0, -1.3, 0], [0, 1.3, 0], [-1.3, 0, Math.PI / 2], [1.3, 0, Math.PI / 2]].forEach(([u, w, ry]) => CR.add(G.box, YEL, M(cx + u, y, cz + w, 0, ry, 0.75, 0.22, 3.8, 0.22))); }
  CR.add(G.box, '#2A2A2A', M(cx, CTOP + 0.6, cz, 0, 0, 0, 3.4, 1.2, 3.4)); CR.paintV(new T.CylinderGeometry(3.4, 3.8, 1.6, 12), stone('#8E8A80', '#A39E92'), M(cx, 0.8, cz));
  CR.paintV(new T.CylinderGeometry(2.6, 2.4, 1.8, 14, 1, true), (x, y, z) => COL('#3E7A3A', '#4E9A44', 0.5 + 0.5 * Math.sin(Math.atan2(z - V.scoop[1], x - V.scoop[0]) * 8)), M(V.scoop[0], 0.9, V.scoop[1] - 0.6));
  CR.add(G.box, '#E8E4D8', M(V.scoop[0], 1.4, V.scoop[1] - 3.0, 0, 0, 0, 2.6, 0.9, 0.12));
  CR.add(G.box, STEEL, M(14.1, 2.4, -21, 0, 0, 0, 0.6, 4.8, 0.6)); CR.add(G.box, STEEL, M(19.6, 2.4, -21, 0, 0, 0, 0.6, 4.8, 0.6)); CR.add(G.box, '#5E6A74', M(16.85, 4.9, -21, 0, 0, 0, 6.2, 0.7, 1.0));
  part(CR, (x, y, z, r, g, b) => r > 0.85 && g > 0.65 && b < 0.4 ? 'gloss' : 'satin');
  // ---------- 🪟 the greenhouse dome (window target) · ☀️ 4 solar-lane posts · 🔋 Bolt's charging pad · ☀️ 2 solar posts · 🔐 the vault door · 🔩 bolt post (🌱) ----------
  const GE = new Bld(), [g0, g1] = V.dome, gx = (g0[0] + g1[0]) / 2, gz = g0[1];
  GE.paintV(ext([[g0[0] - 0.7, -gz + 0.7], [g1[0] + 0.7, -gz + 0.7], [gx, -(gz - 3.3)]], 1.4, 0.3), stone('#8E8A80', '#A39E92'));
  GE.add(new T.SphereGeometry(2.4, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#BFF0E8', M(gx, 1.4, gz - 1.2, 0, 0, 0, 1, 1.15, 0.8));
  [[-0.9, 0], [0.8, -0.4], [0, 0.6]].forEach(([u, w], k) => GE.add(new T.ConeGeometry(0.55, 1.6, 6), ['#3E8C4A', '#5EAA44', '#4E9A3E'][k], M(gx + u, 2.4, gz - 1.2 + w)));
  for(let k = 0; k < 6; k++){ const a = k / 6 * Math.PI; GE.add(G.box, CHROME, M(gx + Math.cos(a) * 1.2, 2.6 + Math.sin(a) * 1.0, gz - 1.2, 0, 0, a - Math.PI / 2, 0.12, 2.8, 0.12)); }
  V.sunLanes.forEach(x => { GE.add(G.cyl8, STEEL, M(x, 1.6, -43.25, 0, 0, 0, 0.7, 3.2, 0.7)); GE.add(G.box, '#23305E', M(x, 3.4, -43.25, -0.5, 0, 0, 1.4, 0.18, 4.4)); GE.add(G.box, CHROME, M(x, 3.4, -43.25, -0.5, 0, 0, 1.55, 0.1, 4.55)); });
  { const [bx, bz, br] = V.bolt; GE.paintV(new T.CylinderGeometry(br + 0.1, br + 0.4, 3.2, 16), (x, y, z) => y > 3.0 ? new T.Color(YEL) : COL('#5E6A74', '#76828C', 0.5 + 0.5 * Math.sin(Math.atan2(z - bz, x - bx) * 6)), M(bx, 1.6, bz));
    GE.add(new T.CylinderGeometry(br + 0.7, br + 0.9, 0.5, 16), '#2A2A2A', M(bx, 0.25, bz)); }
  V.solar.forEach(([x, z]) => { GE.add(G.cyl8, STEEL, M(x, 1.5, z, 0, 0, 0, 1.6, 3, 1.6)); GE.add(G.box, '#23305E', M(x, 3.2, z, -0.4, 0, 0, 2.4, 0.2, 1.8)); });
  { const [va, vb] = V.vault, vcz = (va[1] + vb[1]) / 2; GE.paintV(new T.CylinderGeometry(2.6, 2.6, 0.8, 16), (x, y, z) => COL('#6E7A84', '#9AA4AE', 0.5 + 0.5 * Math.sin(Math.atan2(z - vcz, y - 1.7) * 8)), M(va[0], 1.9, vcz, 0, 0, Math.PI / 2));
    GE.add(new T.TorusGeometry(1.1, 0.18, 6, 12), YEL, M(va[0] + 0.5, 1.9, vcz, 0, Math.PI / 2, 0)); }
  if(TB.lvl.post){ GE.add(new T.CylinderGeometry(1.1, 1.1, 3.0, 6), CHROME, M(XC, 1.5, V.FZ + 5.2)); GE.add(new T.CylinderGeometry(1.5, 1.5, 0.6, 6), YEL, M(XC, 3.2, V.FZ + 5.2)); }
  part(GE, (x, y, z, r, g, b) => b > r * 1.5 && lum(r, g, b) > 0.6 ? 'gloss' : r > 0.75 && g > 0.75 && b > 0.75 ? 'chrome' : b > r * 1.3 ? 'gloss' : 'satin');
  // ---------- 🚏 the tram-stop roof (13 cm up): a little brick shop holds it up · a bus-stop shelter · the return wire down the left ----------
  const DK = V.DECK, dy = DK.y, RF = new Bld();
  RF.paintV(G.box, (x, y, z) => y > dy - 1 ? COL('#5E6A74', '#76828C', hash(x, z)) : COL('#9A4A36', '#B85E44', hash(Math.round(x * 1.5 + z * 0.3), Math.round(y * 2))), M((DK.x0 + DK.x1) / 2, (dy - 0.4) / 2, DK.z0 + 2.8, 0, 0, 0, DK.x1 - DK.x0, dy - 0.4, 5.4));
  RF.add(G.box, '#5E6A74', M((DK.x0 + DK.x1) / 2, dy - 0.4, (DK.z0 + DK.z1) / 2, 0, 0, 0, DK.x1 - DK.x0, 0.8, DK.z1 - DK.z0));
  for(let k = 0; k < 3; k++) RF.add(G.box, '#FFD98A', M(DK.x0 + 1.6 + k * 2.4, 6, DK.z1 - 1.4, 0, 0, 0, 1.6, 2.2, 0.1));   // lit shop windows
  [[DK.x0 + 0.6, DK.z0 + 0.6], [DK.x1 - 0.6, DK.z0 + 0.6]].forEach(([x, z]) => RF.add(G.cyl8, CHROME, M(x, dy + 4, z, 0, 0, 0, 0.35, 8, 0.35)));
  RF.add(G.box, TEAL, M((DK.x0 + DK.x1) / 2, dy + 8.1, DK.z0 + 1.4, 0.12, 0, 0, DK.x1 - DK.x0 + 0.8, 0.4, 3.6));
  RF.add(new T.CylinderGeometry(1.0, 1.0, 0.25, 14), '#E8E4D8', M(DK.x1 + 0.2, dy + 9.4, DK.z0 + 0.6, Math.PI / 2, 0, 0)); RF.add(new T.CylinderGeometry(0.75, 0.75, 0.3, 14), '#3E8C8A', M(DK.x1 + 0.2, dy + 9.4, DK.z0 + 0.6, Math.PI / 2, 0, 0));
  const WB = V.wireBack; for(let k = 0; k < WB.length - 1; k++){ along3(WB[k], WB[k + 1], 0.28, CHROME, RF); along3([WB[k][0], WB[k][1] - 1.6, WB[k][2]], [WB[k + 1][0], WB[k + 1][1] - 1.6, WB[k + 1][2]], 0.22, CHROME, RF); }
  WB.slice(1, -1).forEach(q => RF.add(G.cyl6, STEEL, M(q[0], (q[1] - 1.6) / 2, q[2], 0, 0, 0, 0.4, q[1] - 1.6, 0.4)));
  part(RF, (x, y, z, r, g, b) => r > 0.75 && g > 0.75 && b > 0.75 ? 'chrome' : r > 0.9 && g > 0.8 ? 'glow' : 'satin');
  // ---------- apron (steel plates + rivets) + the cabinet body (painted teal metal) ----------
  const AP = new Bld(), plate = (x, y, z) => COL('#6E7A84', '#8E99A4', hash(Math.round(x * 0.6), Math.round(z * 0.6)));
  AP.paintV(ext([[-26.5, -48.5], [XC - 6.6, -52.2], [XC - 6.6, -56], [-26.5, -56]], 1.2, 0.3), plate); AP.paintV(ext([[XC + 6.6, -52.2], [V.LANE, -48.5], [V.LANE, -56], [XC + 6.6, -56]], 1.2, 0.3), plate);
  const cab = (x, y, z) => COL('#2E6E6C', '#3E8C8A', 0.4 + 0.3 * hash(Math.round(x * 0.4), Math.round(y * 0.4 + z * 0.4)));
  AP.paintV(G.box, cab, M(0, -9, 2, 0, 0, 0, 60, 16, 116)); [-28.6, 28.6].forEach(x => AP.paintV(G.box, cab, M(x, 3.5, 2, 0, 0, 0, 3, 9, 116))); AP.paintV(G.box, cab, M(0, 1.5, 58.5, 0, 0, 0, 60, 5, 3));
  for(let z = -50; z <= 54; z += 6) [-28.6, 28.6].forEach(x => AP.add(new T.SphereGeometry(0.35, 6, 4), CHROME, M(x, 8.05, z)));
  // 🏙️ street lamp posts on the cabinet rails (bulbs = lamps: blue at night → gold at sunrise)
  const STREET = [[-28.6, -30], [-28.6, 0], [-28.6, 30], [28.6, -30], [28.6, 0], [28.6, 30]];
  STREET.forEach(([x, z]) => { AP.add(G.cyl8, '#2A3038', M(x, 12, z, 0, 0, 0, 0.5, 8, 0.5)); AP.add(G.box, '#2A3038', M(x - Math.sign(x) * 1.1, 16, z, 0, 0, 0, 2.4, 0.4, 0.5)); });
  part(AP, (x, y, z, r, g, b) => r > 0.75 && g > 0.75 ? 'chrome' : 'metal');
  STREET.forEach(([x, z], k) => lamp('street' + k, new T.SphereGeometry(0.75, 10, 8), M(x - Math.sign(x) * 2.1, 15.4, z)));
  // ---------- 🌟 lamps: shot arrows (same ids + spots as Lost Valley: the shell lights them) · chapter deck · solar lanes · turbine power rings · holes ----------
  const arw = (id, x, z, on) => lamp(id, ext([[0, 2.6], [-1.8, -1.3], [1.8, -1.3]], 0.12), M(x, 0.02, z), on);
  arw('aRamp', -10.6, 5, true); arw('aOrbit', -24.1, -3); arw('aCave', 16.8, -9); arw('aGeode', gx, -21.5, true); arw('aRex', 2.2, 4.5); arw('aFossil', -16.4, 0.5); arw('aStone', V.bolt[0], V.bolt[1] + 4.6);
  [['rex', XC - 4.5, 24], ['run', XC - 1.5, 26], ['fire', XC + 1.5, 26], ['egg', XC + 4.5, 24]].forEach(([id, x, z]) => lamp(id, new T.CylinderGeometry(1, 1, 0.12, 12), M(x, 0.02, z)));
  V.sun.forEach(([x, z], i) => lamp('egg' + (i + 1), new T.BoxGeometry(3.0, 0.2, 1.4), M(x, 0.12, z + 0.4)));
  V.turbines.forEach(([x, z, id]) => lamp('pw' + id.slice(4), new T.RingGeometry(3.3, 4.0, 20), M(x, 0.04, z, -Math.PI / 2, 0, 0)));
  lamp('stopL', new T.RingGeometry(2.2, 2.8, 18), M(V.stop[0], dy + 0.05, V.stop[1], -Math.PI / 2, 0, 0));
  { const b = new Bld(); b.add(new T.CircleGeometry(1.9, 18), '#1A120E', M(V.scoop[0], 0.03, V.scoop[1], -Math.PI / 2, 0, 0)); b.add(new T.CircleGeometry(2.0, 18), '#1A120E', M(V.stop[0], dy + 0.03, V.stop[1], -Math.PI / 2, 0, 0)); lampList.push(['holes', add(b.mesh(BASIC, false))]); }
  // ---------- moving parts: 🚧 5 barricades (they drop) · 🅿️ the meter spinner · 🌀 3 rotors · 🏗️ jib + hook · 🚋 the tram · 🔋 Bolt · 🟤 puddle ----------
  const fossils = V.barr.map(([x, z], i) => { const b = new Bld(); b.paintV(G.box, (px, py, pz) => Math.floor((pz + 3 + py) * 1.2) % 2 ? new T.Color('#F08A2A') : new T.Color('#F4F0E6'), M(0, 1.7, 0, 0, 0, 0, 0.5, 1.6, 2.6));
    [-1, 1].forEach(s => b.add(G.box, '#5E6A74', M(0, 1.1, s * 1.1, 0, 0, 0, 0.4, 2.2, 0.3))); b.add(new T.SphereGeometry(0.3, 8, 6), '#FFB020', M(0, 2.8, 0));
    const m = add(b.mesh()); m.position.set(x, 0, z); K.finish(m, 'gloss'); K.shadeCast(m, false); m.userData.pid = 'barr' + (i + 1); m.userData.prim = W.prims.find(p => p.id === 'barr' + (i + 1)); return m; });
  const spinG = new Bld(); spinG.paintV(G.box, (x, y) => y > 0.4 ? new T.Color('#E8E4D8') : new T.Color('#D8452E'), M(0, 0, 0, 0, 0, 0, 4.6, 2.2, 0.2)); spinG.add(G.box, '#2A2A2A', M(0, 0.5, 0.12, 0, 0, 0, 2.2, 0.5, 0.05));
  const spinM = add(spinG.mesh()); spinM.position.set(16.85, 3.4, -21); K.finish(spinM, 'gloss'); K.shadeCast(spinM, false);
  const rotors = V.turbines.map(([x, z]) => { const b = new Bld(); for(let k = 0; k < 3; k++){ const a = k / 3 * Math.PI * 2; b.paintV(G.box, (px, py) => COL('#E8E4D8', '#FFFFFF', 0.5), M(Math.cos(a) * 2.0, Math.sin(a) * 2.0, 0, 0, 0, a + Math.PI / 2, 0.55, 3.8, 0.12)); }
    b.add(new T.SphereGeometry(0.45, 8, 6), '#D8452E'); const m = add(b.mesh()); m.position.set(x, 9.7, z + 1.4); K.finish(m, 'gloss'); K.shadeCast(m, false); return m; });
  const CRG = {jib: new T.Group(), hook: new T.Group(), cable: null}; tb.add(CRG.jib); CRG.jib.position.set(cx, CTOP + 1.2, cz);
  { const b = new Bld(); b.add(G.box, YEL, M(0, 0, -9, 0, 0, 0, 1.2, 1.0, 26)); for(let k = 0; k < 9; k++) b.add(G.box, YEL, M(0, -0.1, 2 - k * 3, 0.8, 0, 0, 0.18, 1.6, 0.18)); b.add(G.box, '#5E6A74', M(0, -0.4, 5.6, 0, 0, 0, 2.4, 2.0, 3.2)); b.add(G.box, '#7FC4F0', M(0, 0.6, -1.0, 0, 0, 0, 1.8, 1.4, 1.8));
    const m = b.mesh(); K.finish(m, (x, y, z, r, g, b2) => b2 > r ? 'gloss' : 'satin'); CRG.jib.add(m); }
  { const b = new Bld(); b.add(new T.TorusGeometry(0.75, 0.2, 6, 12, Math.PI * 1.4), '#D8452E', M(0, -0.4, 0, 0, 0, Math.PI * 0.8)); b.add(G.box, '#2A2A2A', M(0, 0.6, 0, 0, 0, 0, 1.4, 0.7, 1.0)); const m = b.mesh(); K.finish(m, 'gloss'); CRG.hook.add(m); tb.add(CRG.hook); }
  CRG.cable = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 1, 5), new T.MeshLambertMaterial({color: '#2A2A2A'})); tb.add(CRG.cable);
  [CRG.jib, CRG.hook].forEach(g => K.shadeCast(g, false));
  const tram = new T.Group(); tb.add(tram); { const b = new Bld(); b.paintV(G.box, (x, y) => y > 0.3 ? new T.Color(CREAM) : new T.Color(TEAL), M(0, 1.6, 0, 0, 0, 0, 2.0, 2.4, 4.6));
    b.add(G.box, '#7FC4F0', M(0, 2.0, 0, 0, 0, 0, 2.06, 0.9, 3.8)); b.add(G.box, '#5E6A74', M(0, 3.0, 0, 0, 0, 0, 2.2, 0.3, 4.8)); b.add(G.box, '#2A2A2A', M(0, 3.9, 0, 0.5, 0, 0, 0.1, 1.6, 0.1));
    b.add(new T.SphereGeometry(0.3, 8, 6), '#FFE08A', M(0, 1.2, 2.35)); [-1, 1].forEach(s => b.add(new T.CylinderGeometry(0.45, 0.45, 2.2, 10), '#2A2A2A', M(0, 0.45, s * 1.5, 0, 0, Math.PI / 2)));
    const m = b.mesh(); K.finish(m, (x, y, z, r, g, b2) => r > 0.9 && g > 0.85 ? 'gloss' : b2 > r ? 'gloss' : 'satin'); tram.add(m); K.shadeCast(tram, false); }
  const bolt = new T.Group(); tb.add(bolt); bolt.position.set(V.bolt[0], 3.3, V.bolt[1]);
  { const b = new Bld(); b.paintV(new T.SphereGeometry(1.15, 14, 10), (x, y) => COL('#B8C0C8', '#E0E6EC', 0.5 + y * 0.3), M(0, 1.3, 0, 0, 0, 0, 1, 0.95, 0.9)); b.add(new T.BoxGeometry(1.7, 1.25, 1.2), '#D8DEE4', M(0, 2.9, 0));
    b.add(G.box, '#1E2A3A', M(0, 2.95, 0.58, 0, 0, 0, 1.35, 0.9, 0.08)); b.add(G.cyl6, STEEL, M(0, 3.9, 0, 0, 0, 0, 0.12, 0.8, 0.12)); [-1, 1].forEach(s => { b.add(G.cyl6, STEEL, M(s * 1.3, 1.4, 0, 0, 0, s * 0.5, 0.25, 1.1, 0.25)); b.add(new T.SphereGeometry(0.28, 6, 4), '#D8452E', M(s * 1.6, 0.9, 0)); });
    b.add(new T.SphereGeometry(0.42, 8, 6), '#F2C230', M(0, 0.35, 0, 0, 0, 0, 1.6, 0.5, 1.4)); const m = b.mesh(); K.finish(m, (x, y, z, r, g, b2) => b2 > 0.7 && r > 0.7 ? 'chrome' : 'gloss'); bolt.add(m); }
  const boltEyes = new T.Group(); bolt.add(boltEyes); const eyeM = new T.MeshBasicMaterial({color: '#7FF0FF'}); [-0.33, 0.33].forEach(x => { const e = new T.Mesh(new T.CircleGeometry(0.2, 10), eyeM); e.position.set(x, 3.0, 0.63); boltEyes.add(e); });
  const bulbM = new T.MeshBasicMaterial({color: '#FF5A4A'}), bulb = new T.Mesh(new T.SphereGeometry(0.26, 8, 6), bulbM); bulb.position.set(0, 4.35, 0); bolt.add(bulb); K.shadeCast(bolt, false);
  const pudM = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({color: '#6A3A22', transparent: true, opacity: 0.92})); pudM.rotation.x = -Math.PI / 2; pudM.position.set(V.puddle[0], 0.08, V.puddle[1]); pudM.visible = false; tb.add(pudM);
  const pudRim = new T.Mesh(new T.RingGeometry(0.88, 1.0, 28), new T.MeshBasicMaterial({color: '#C8703A', transparent: true, opacity: 0.8, depthWrite: false})); pudRim.rotation.x = -Math.PI / 2; pudRim.position.set(V.puddle[0], 0.1, V.puddle[1]); pudRim.visible = false; tb.add(pudRim);
  /* 🍂 compost patches (one per Compost Feast sink) + 🌿 green streets as chapters clear (moss on the asphalt, never in the way) */
  const greens = [[19.5, -25.5, 1.6], [13.8, -31.5, 1.3], [21.8, -31.8, 1.2], [-18, 25, 1.8], [12.5, 26, 1.6], [-20, -38, 1.5], [5, -32, 1.4], [-6, 30.5, 1.2]].map(([x, z, r]) => { const m = new T.Mesh(new T.CircleGeometry(r, 9), new T.MeshLambertMaterial({color: '#4E9A3E'})); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.07, z); m.visible = false; tb.add(m); return m; });
  /* 🌑 Blackout: a dark veil over the table + one beacon on the lit shot */
  const veil = new T.Mesh(new T.PlaneGeometry(56, 112), new T.MeshBasicMaterial({color: '#05060C', transparent: true, opacity: 0, depthWrite: false})); veil.rotation.x = -Math.PI / 2; veil.position.set(0, 6.5, 2); veil.renderOrder = 6; veil.visible = false; tb.add(veil);
  const beacon = new T.Mesh(new T.CylinderGeometry(2.4, 3.4, 9, 16, 1, true), new T.MeshBasicMaterial({color: '#FFF4C0', transparent: true, opacity: 0.5, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})); beacon.renderOrder = 9; beacon.visible = false; tb.add(beacon);
  const ARW = {A: [-24.1, -3], B: [-10.6, 5], C: [2.2, 4.5], D: [gx, -21.5], E: [16.8, -9], F: [-16.4, 0.5], G: [V.bolt[0], V.bolt[1] + 4.6]};
  const STAGE_L = 12, BOTS = [[-24, STAGE_L, BZ + 4.6], [-17.5, STAGE_L, BZ + 4.6], [-11, STAGE_L, BZ + 4.6]];
  const D = {fossils, spinM, rotors, CRG, tram, bolt, boltEyes, bulbM, pudM, pudRim, greens, veil, beacon, ARW, rotV: [0, 0, 0],
    /* 🏙️ the backbox: Rust City skyline at night round the big greenhouse-dome window (the cracks show on it) · 2 shelves (sleepy bots left · the helper bot you woke right) */
    backbox(BB){
      for(let i = 0; i < 16; i++){ const x = -26 + i * 3.4 + hash(i, 1) * 1.2, h = 8 + hash(i, 2) * 16, w = 2.4 + hash(i, 3) * 1.4; if(Math.abs(x) < 13 && h > 10) continue;
        BB.paintV(G.box, (px, py) => COL('#1A2236', '#2A3450', (py - 6) / 30), M(x, 6 + h / 2, BZ + 2.3, 0, 0, 0, w, h, 0.25));
        for(let wy = 8; wy < 4 + h; wy += 2.4) for(let wx = -w / 2 + 0.6; wx < w / 2 - 0.3; wx += 1.0) if(hash(x * 3 + wx, wy) > 0.55) BB.add(G.box, '#FFD98A', M(x + wx, wy, BZ + 2.45, 0, 0, 0, 0.45, 0.7, 0.05)); }
      BB.paintV(new T.TorusGeometry(11, 1.4, 10, 28), (x, y) => COL('#9AA4AE', '#D8DEE4', 0.5 + 0.5 * Math.sin(Math.atan2(y - 30, x) * 12)), M(0, 30, BZ + 2.6));
      BB.paintV(new T.CircleGeometry(10.2, 28), (x, y) => COL('#1E3A3A', '#3E7A5A', (y - 20) / 20), M(0, 30, BZ + 2.35));
      for(let k = 0; k < 6; k++){ const a = k / 6 * Math.PI; BB.add(G.box, '#B8C0C8', M(0, 30, BZ + 2.7, 0, 0, a, 0.3, 21, 0.3)); }
      BB.add(new T.CircleGeometry(2.0, 16), '#E8E2C8', M(-17, 46, BZ + 2.4));
      [[-17.5, 21, 12], [20.6, 15.4, SY]].forEach(([x, w, y]) => { BB.paintV(G.box, (px, py, pz) => COL('#5E6A74', '#8E99A4', hash(Math.round(px), Math.round(pz))), M(x, y - 0.8, BZ + 4.6, 0, 0, 0, w, 1.6, 5)); BB.add(G.box, YEL, M(x, y - 1.7, BZ + 7.1, 0, 0, 0, w, 0.25, 0.1)); BB.add(G.box, '#2A3038', M(x, y - 3.4, BZ + 3.1, 0, 0, 0, w * 0.15, 3.6, 2)); }); },
    late(){
      const RB = new T.Group(); TBE.MOON_COL.forEach((c, n) => { const a = (n - 2.5) * 0.11, len = 58, m = new T.Mesh(new T.PlaneGeometry(2.4, len), new T.MeshBasicMaterial({color: c, transparent: true, opacity: 0.34, depthWrite: false, blending: T.AdditiveBlending}));
        m.rotation.set(-Math.PI / 2, 0, -a); m.position.set(gx + Math.sin(a) * len / 2, 0.35, gz + Math.cos(a) * len / 2); RB.add(m); }); RB.visible = false; add(RB);
      /* 😴 3 sleepwalker bots on the left shelf (nightcaps) — they wake and wave in 😴 Wake the Sleepwalkers · the helper bot you woke stands on the right shelf */
      const bot = (col) => { const g = new T.Group(), b = new Bld(); b.paintV(new T.CylinderGeometry(1.1, 1.3, 2.4, 12), (x, y) => COL(col, '#E8E4D8', 0.15 + y * 0.1), M(0, 1.2, 0)); b.add(new T.SphereGeometry(1.0, 12, 8), col, M(0, 3.0, 0, 0, 0, 0, 1.1, 0.9, 1));
        b.add(G.box, '#1E2A3A', M(0, 3.05, 0.88, 0, 0, 0, 1.3, 0.55, 0.1)); [-1, 1].forEach(s => b.add(G.cyl6, STEEL, M(s * 1.35, 1.6, 0, 0, 0, s * 0.3, 0.22, 1.4, 0.22))); const m = b.mesh(); K.finish(m, 'gloss'); g.add(m);
        const cap = new Bld(); cap.add(new T.ConeGeometry(0.95, 2.0, 10), '#4A5AA8', M(0.2, 4.4, 0, 0, 0, -0.5)); cap.add(new T.SphereGeometry(0.3, 6, 4), '#FFFFFF', M(0.95, 5.0, 0)); g.userData.cap = cap.mesh(); K.finish(g.userData.cap, 'satin'); g.add(g.userData.cap);
        const eyes = new T.Mesh(new T.PlaneGeometry(1.0, 0.18), new T.MeshBasicMaterial({color: '#7FF0FF'})); eyes.position.set(0, 3.08, 0.95); g.add(eyes); g.userData.eyes = eyes; return g; };
      const sleepers = BOTS.map(([x, y, z], k) => { const g = bot(['#C8703A', '#7FA8C8', '#A8C870'][k]); g.position.set(x, y, z); g.scale.setScalar(1.4); g.rotation.z = 0.25; world.add(g); K.shadeCast(g, false); return g; });
      const STG = {run: {}, baby: new T.Group(), sleepers, bot}; world.add(STG.baby); STG.baby.position.set(14.6, STAGE_RY, BZ + 4.8); STG.baby.visible = false;
      /* visitors: 🐦 pigeons · 🐈 the stray cat (mover) · 🌧️ a rain cloud · 📦 the delivery drone */
      const VIS = {}, blob = (col, sx, sy, sz, head) => { const b = new Bld(); b.add(new T.SphereGeometry(1, 12, 8), col, M(0, sy, 0, 0, 0, 0, sx, sy, sz)); if(head) b.add(new T.SphereGeometry(head, 10, 8), col, M(0, sy * 1.7, sz * 0.8)); const m = b.mesh(); K.finish(m, 'satin'); return m; };
      VIS.pigeons = new T.Group(); for(let k = 0; k < 3; k++){ const p = blob('#8A90A0', 0.8, 0.7, 1.0, 0.45); p.position.set((k - 1) * 2.4, 0, (k % 2) * 1.4); VIS.pigeons.add(p); } add(VIS.pigeons);
      VIS.cat = new T.Group(); { const c = blob('#E8A04E', 1.3, 0.8, 0.7, 0.6); c.rotation.y = Math.PI / 2; VIS.cat.add(c); const t = new T.Mesh(new T.CylinderGeometry(0.15, 0.2, 2.2, 6), new T.MeshLambertMaterial({color: '#E8A04E'})); t.position.set(-1.6, 1.6, 0); t.rotation.z = 0.6; VIS.cat.add(t); } add(VIS.cat);
      VIS.cloud = new T.Group(); [[0, 0, 2.6], [2.4, -0.3, 2], [-2.3, -0.4, 1.9], [0.8, 1.2, 1.8]].forEach(([x, y, r]) => { const m = new T.Mesh(new T.SphereGeometry(r, 12, 8), new T.MeshLambertMaterial({color: '#9AA4B8'})); m.position.set(x, y, 0); VIS.cloud.add(m); });
      { const n = 40, g = new T.BufferGeometry(), a = new Float32Array(n * 6); g.setAttribute('position', new T.BufferAttribute(a, 3)); VIS.rain = new T.LineSegments(g, new T.LineBasicMaterial({color: '#BFE6FF', transparent: true, opacity: 0.8})); VIS.cloud.add(VIS.rain); VIS.rainP = Array.from({length: n}, (_, k) => [hash(k, 1) * 7 - 3.5, hash(k, 2), hash(k, 3) * 3 - 1.5]); } add(VIS.cloud);
      VIS.drone = new T.Group(); { const b = new Bld(); b.add(G.box, '#2A3038', M(0, 0, 0, 0, 0, 0, 2.2, 0.6, 2.2)); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, w]) => { b.add(G.cyl8, '#2A3038', M(u * 1.6, 0.2, w * 1.6, 0, 0, 0, 0.2, 0.6, 0.2)); b.add(new T.CylinderGeometry(0.9, 0.9, 0.08, 12), '#9AA4AE', M(u * 1.6, 0.55, w * 1.6)); });
        b.add(G.box, '#C89A5A', M(0, -1.3, 0, 0, 0, 0, 1.6, 1.4, 1.6)); b.add(G.box, '#E8E4D8', M(0, -1.3, 0, 0, 0, 0, 1.65, 0.3, 1.65)); const m = b.mesh(); K.finish(m, 'gloss'); VIS.drone.add(m); } add(VIS.drone);
      Object.values(VIS).forEach(g => { if(g.isObject3D && g !== VIS.rain) { g.visible = false; K.shadeCast(g, false); } });
      return {RB, raptors: [], VIS, STG, ARW}; },
    /* 🏢 the tram-stop roof is the only raised part (c3-pb6c adds the tower): any ball up there → the 'deck' camera */
    viewOf: b => b.p[1] > 8 || b.held && b.held.id === 'stop' ? 'deck' : null,
    /* 🤖 the helper bot you woke rolls onto the right shelf (code bot + its machine badge) */
    babyOn(d, S){ S.baby.clear(); if(!d){ S.baby.visible = false; return; } S.baby.visible = true; const ix = TBE.HATCH.findIndex(h => h[1] === d[1]), g = S.bot(['#F2C230', '#7FC4F0', '#E8705A', '#A8C870', '#C8A0E8', '#F08A2A'][Math.max(0, ix) % 6]);
      g.remove(g.userData.cap); g.scale.setScalar(1.25); S.baby.add(g);
      const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'); x.font = '68px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d[0], 48, 52);
      const sp = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(cv), transparent: true, depthWrite: false})); sp.scale.set(4.2, 4.2, 1); sp.position.set(0, 9.2, 0); S.baby.add(sp); K.shadeCast(S.baby, false); }};
  /* ⏱️ every frame: rotors · tram · crane + its ball · Bolt · puddle · green streets · streetlights blue → gold · blackout veil · sleepers · visitors */
  D.frame = (W2, dt, rt) => { const T0 = rt.tt, L = rt.LIT || {}, TBL = rt.TBL, bob = f => Math.abs(Math.sin(T0 * f));
    const mv = D.mv && D.mvW === W2 ? D.mv : (D.mvW = W2, D.mv = {tram: W2.prims.find(p => p.id === 'tram'), cat: W2.prims.find(p => p.id === 'cat'), pud: W2.prims.find(p => p.id === 'puddle')});
    V.turbines.forEach(([, , id], k) => { const hit = W2.ev.some(e => e.t === 'bump' && e.id === id), pw = (L.power && L.power[id]) || 0, full = L.full && pw >= L.full;
      D.rotV[k] = D.rotV[k] * Math.pow(0.4, dt) + (hit ? 9 : 0); D.rotors[k].rotation.z += dt * (0.6 + pw * 1.4 + (full ? 4 : 0) + D.rotV[k]);
      rt.setLamp('pw' + id.slice(4), full ? '#7DFFB0' : pw ? COL('#2A5A8A', '#7FD8FF', pw / Math.max(1, L.full || 3)) : false); });
    { const r = mv.tram; if(r && !r.off && r.a){ D.tram.position.set(r.a[0], 0, r.a[1]); D.tram.rotation.set(0, r.vel && r.vel[2] > 0 ? 0 : Math.PI, 0); }
      else { D.tram.position.set(-23.2, 3.2, -19); D.tram.rotation.set(0, 0, 0); } }
    /* 🏗️ the crane: jib turns to the hook · hook hangs over where the ball would drop · the held ball rides it */
    { const st = rt.R && rt.R.c && rt.R.c.crane ? rt.R.c.crane() : null, at = Array.isArray(st) ? st : st && st.at ? st.at : null, idle = [V.hook[0][0] + 1.5 * Math.sin(T0 * 0.4), V.hook[0][1]];
      const tgt = at || idle, dx = tgt[0] - V.crane[0], dz = tgt[1] - V.crane[1], hy = at ? V.CRANE_Y + E.R + 1.4 : 13 + Math.sin(T0 * 0.8) * 0.4;
      D.CRG.jib.rotation.y = Math.atan2(-dx, -dz); D.CRG.jib.scale.z = Math.max(0.4, Math.hypot(dx, dz) / 22);   /* the jib's tip (22 out) always sits over the hook */ D.CRG.hook.position.set(tgt[0], hy, tgt[1]); const top = new T.Vector3(tgt[0], 25.2, tgt[1]); D.CRG.cable.position.set(tgt[0], (25.2 + hy + 0.9) / 2, tgt[1]); D.CRG.cable.scale.set(1, 25.2 - hy - 0.9, 1); void top;
      if(at){ const hb = W2.balls.find(b => b.held && b.held.id === 'compost'), live = W2.balls.filter(x => !x.out), i = live.indexOf(hb); if(hb && TBL.balls[i]){ TBL.balls[i].position.set(tgt[0], hy - 1.5, tgt[1]); if(TBL.holos[i]) TBL.holos[i].position.copy(TBL.balls[i].position); } } }
    /* 🚏 the return wire: a ball the stop lifts rolls down the wire */
    { const live = W2.balls.filter(x => !x.out); live.forEach((hb, i) => { if(!(hb.held && hb.held.id === 'stop' && hb.held.liftOn && hb.hold !== Infinity) || !TBL.balls[i]) return; const k = Math.min(1, Math.max(0, 1 - hb.hold / hb.held.liftHold)), WB = V.wireBack, n = WB.length - 1, u = k * n, j = Math.min(n - 1, Math.floor(u)), f = u - j;
      TBL.balls[i].position.set(WB[j][0] + (WB[j + 1][0] - WB[j][0]) * f, WB[j][1] + (WB[j + 1][1] - WB[j][1]) * f - 0.3, WB[j][2] + (WB[j + 1][2] - WB[j][2]) * f); if(TBL.holos[i]) TBL.holos[i].position.copy(TBL.balls[i].position); }); }
    /* 🔋 Bolt: bobs on his pad, his bulb blinks red while the city sleeps → green as it wakes; eyes blink */
    D.bolt.position.y = 3.3 + bob(2.2) * 0.25; D.bolt.rotation.y = Math.sin(T0 * 0.7) * 0.5; D.boltEyes.scale.y = (T0 % 3.2) < 0.12 ? 0.15 : 1;
    D.bulbM.color.set((L.green || 0) >= 1 || L.moon ? '#7DFF8A' : (T0 % 1.2) < 0.6 ? '#FF5A4A' : '#6A2A2A');
    /* 🟤 puddle */ { const z = mv.pud, w = z ? z.x1 - z.x0 : 0, on = w > 0.1; D.pudM.visible = D.pudRim.visible = on; if(on){ const sx = w / 2 * 1.1, sz = (z.z1 - z.z0) / 2 * 1.1; D.pudM.scale.set(sx, sz, 1); D.pudRim.scale.set(sx, sz, 1); D.pudRim.material.opacity = 0.5 + 0.3 * Math.sin(T0 * 2); } }
    /* 🌿 green streets: one moss patch per chapter cleared tonight (+ the compost patches) */ { const n = Math.min(D.greens.length, (L.green || 0) * 2 + (L.compost || 0) + (L.moon ? 8 : 0)); D.greens.forEach((m, k) => { m.visible = k < n; }); }
    /* 🏙️ streetlights: night blue → green → sunrise gold as chapters clear */ { const g = L.moon ? 3 : Math.min(3, L.green || 0), c = g >= 3 ? '#FFD35C' : g === 2 ? '#B8F06A' : g === 1 ? '#7FE3D0' : '#5C8CFF'; for(let k = 0; k < 6; k++) rt.setLamp('street' + k, c); }
    rt.setLamp('stopL', (L.locks || 0) > 0 ? COL('#FF66CC', '#2A1A24', 0.5 - 0.5 * Math.sin(T0 * 6)) : false);
    /* 🌑 Blackout */ { const dark = !!L.dark; D.veil.visible = dark || D.veil.material.opacity > 0.01; D.veil.material.opacity += ((dark ? 0.62 : 0) - D.veil.material.opacity) * Math.min(1, dt * 3);
      const lit = dark ? Object.keys(L.shots || {}).find(s => L.shots[s] === '#FFFFFF') : null, q = lit && D.ARW[lit]; D.beacon.visible = !!q; if(q){ D.beacon.position.set(q[0], 4.5, q[1]); D.beacon.material.opacity = 0.35 + 0.25 * Math.sin(T0 * 6); } }
    /* 😴 sleepwalkers: asleep (tilted, capped, eyes shut) → awake + waving */ { const S = TBL.STG, aw = L.awake || 0; if(S && S.sleepers) S.sleepers.forEach((g, k) => { const up = k < aw || (L.green || 0) >= 3; g.rotation.z += ((up ? Math.sin(T0 * 4 + k) * 0.15 : 0.25 + Math.sin(T0 * 0.8 + k) * 0.05) - g.rotation.z) * Math.min(1, dt * 6);
      g.userData.cap.visible = !up; g.userData.eyes.scale.y = up ? 1 : 0.2; g.position.y = STAGE_L + (up ? bob(5 + k) * 0.6 : 0); }); }
    /* visitors */ { const VS = rt.VS, X2 = TBL.VIS, k = VS && VS.k, t = VS ? T0 - VS.t0 : 0, lt = VS && VS.leave ? T0 - VS.leave : 0, c = VS && D.ARW[VS.shot] || [0, 0];
      if(VS && VS.leave && lt > 1.6) rt.clearVS();
      { const on = k === 'pigeons', g = X2.pigeons; g.visible = on; if(on){ const e = 1 - Math.pow(1 - Math.min(1, t / 1.2), 2); g.position.set(c[0] - 20 * (1 - e) + lt * 25, 6 + 30 * (1 - e) + lt * 30, c[1] - 20 * (1 - e) - lt * 20); g.children.forEach((p, n) => { p.position.y = bob(3 + n) * 0.5; }); } }
      { const on = k === 'cat', r = mv.cat, g = X2.cat; g.visible = !!(on && r && r.a); if(g.visible){ g.position.set(r.a[0], 0.1 + bob(6) * 0.15, r.a[1]); g.rotation.y = r.vel && r.vel[0] < 0 ? Math.PI : 0; } }
      { const on = k === 'rain', g = X2.cloud; g.visible = on; if(on){ const cxx = 3.5 + Math.sin(t * 0.5) * 5, fade = VS.leave ? Math.max(0, 1 - lt) : Math.min(1, t); g.position.set(cxx, 16 + (VS.leave ? lt * 20 : 0), -10.5); g.scale.setScalar(0.5 + 0.5 * fade);
        const a = X2.rain.geometry.attributes.position; X2.rainP.forEach((p, n) => { const y = -2 - ((p[1] + t * 1.6) % 1) * 12; a.setXYZ(n * 2, p[0], y, p[2]); a.setXYZ(n * 2 + 1, p[0], y - 1.2, p[2]); }); a.needsUpdate = true; } }
      { const on = k === 'drone', g = X2.drone; g.visible = on; if(on){ const e = 1 - Math.pow(1 - Math.min(1, t / 1.5), 2); g.position.set(c[0] + 30 * (1 - e) + lt * 20, 9 + 25 * (1 - e) + Math.sin(t * 3) * 0.4 + lt * 25, c[1] - 10 * (1 - e)); g.rotation.y = t * 0.6; } } }
  };
  return D;
};
})();
