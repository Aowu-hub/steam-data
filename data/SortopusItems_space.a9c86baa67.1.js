
(function(){
'use strict';
const SI = window.SortopusItems; if(!SI || SI._defs.cargocrate) return;
const W = '#FBF8F0', INK = '#2A2430', STEEL = '#C9CED6', HULL = '#8C99AA', DK = '#3A3633';
const sph = (k, r, col, m, ws, hs) => k.add(new k.T.SphereGeometry(r, ws || 10, hs || 7), col, m);
const shapePts = n => SI.toyShape ? SI.toyShape(n, 0.4) : [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]];

const CR = {circle: ['วงกลม', 'red'], square: ['สี่เหลี่ยม', 'green'], triangle: ['สามเหลี่ยม', 'yellow'], heart: ['หัวใจ', 'pink']};
SI.add('space', {
  /* ---------- 📦 cargo crates (shape → the shape port · colour = the planet label) ---------- */
  cargocrate: {name: {th: 'ลังรูปดาว', en: 'Star crate'}, traits: {colour: 'blue', shape: 'star', kind: 'cargo', weight: 'heavy'}, back: 4,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.8, 0.7, 0.8), c, k.M(0, 0.37, 0));
      for(const y of [0.04, 0.7]) for(const s of [-1, 1]){ k.add(new T.BoxGeometry(0.86, 0.07, 0.08), STEEL, k.M(0, y, s * 0.4)); k.add(new T.BoxGeometry(0.08, 0.07, 0.86), STEEL, k.M(s * 0.4, y, 0)); }   /* steel frame */
      for(const x of [-0.4, 0.4]) for(const z of [-0.4, 0.4]) k.add(new T.BoxGeometry(0.08, 0.7, 0.08), STEEL, k.M(x, 0.37, z));
      k.add(k.extrude(k.shape(shapePts(t.shape || 'star').map(p => [p[0] * 0.62, p[1] * 0.62])), 0.04), W, k.M(0, 0.37, 0.41)); } },   /* the shape stencil = the accent */
  barrel: {name: {th: 'ถังสินค้า', en: 'Cargo barrel'}, traits: {colour: 'red', shape: 'circle', kind: 'cargo', weight: 'heavy'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.36, 0.36, 0.9, 16), c, k.M(0, 0.45, 0));
      for(const y of [0.1, 0.45, 0.8]) k.add(new T.TorusGeometry(0.365, 0.03, 4, 20), STEEL, k.M(0, y, 0, Math.PI / 2));   /* steel hoops */
      k.add(new T.CircleGeometry(0.16, 18), W, k.M(0, 0.62, 0.362)); } },   /* the round port mark */
  /* ---------- ⛽ fuel ---------- */
  fuelcan: {name: {th: 'ถังเชื้อเพลิง', en: 'Fuel can'}, traits: {colour: 'orange', kind: 'fuel', weight: 'heavy'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.32, 0.32, 0.8, 14), c, k.M(0, 0.4, 0)); sph(k, 0.32, c, k.M(0, 0.8, 0, 0, 0, 0, 1, 0.4, 1), 14, 5);
      k.paint(new T.CylinderGeometry(0.325, 0.325, 0.2, 14, 2, true), (x, y) => y > 0 ? W : DK, k.M(0, 0.4, 0));   /* white + black band */
      k.add(new T.CylinderGeometry(0.08, 0.1, 0.12, 10), W, k.M(0, 0.98, 0)); k.add(k.extrude(k.shape([[0, -0.1], [0.07, 0.02], [0.02, 0.0], [0.04, 0.1], [-0.05, -0.03], [0, -0.01]]), 0.02), '#FFE14A', k.M(0, 0.62, 0.33)); } },   /* cap + a ⚡ mark */
  fuelcell: {name: {th: 'แบตเตอรี่ยาน', en: 'Power cell'}, traits: {colour: 'yellow', kind: 'fuel', weight: 'heavy'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.5, 0.8, 0.4), c, k.M(0, 0.4, 0)); k.add(new T.BoxGeometry(0.52, 0.12, 0.42), DK, k.M(0, 0.06, 0)); k.add(new T.BoxGeometry(0.52, 0.06, 0.42), DK, k.M(0, 0.8, 0));
      for(const x of [-0.12, 0.12]) k.add(new T.CylinderGeometry(0.05, 0.05, 0.1, 8), STEEL, k.M(x, 0.88, 0)); for(let i = 0; i < 3; i++) k.add(new T.BoxGeometry(0.3, 0.07, 0.01), i < 2 ? '#3DBE55' : '#2A3A30', k.M(0, 0.3 + i * 0.12, 0.205)); } },   /* charge bars */
  oxytank: {name: {th: 'ถังออกซิเจน', en: 'Oxygen tank'}, traits: {colour: 'blue', kind: 'fuel', weight: 'heavy'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.22, 0.22, 0.7, 14), c, k.M(0, 0.39, 0)); sph(k, 0.22, c, k.M(0, 0.74, 0, 0, 0, 0, 1, 0.6, 1), 14, 5); sph(k, 0.22, c, k.M(0, 0.04, 0, 0, 0, 0, 1, 0.2, 1), 14, 5);
      k.add(new T.CylinderGeometry(0.06, 0.06, 0.12, 8), STEEL, k.M(0, 0.9, 0)); k.add(new T.BoxGeometry(0.22, 0.05, 0.05), STEEL, k.M(0, 0.95, 0)); k.add(new T.BoxGeometry(0.2, 0.14, 0.01), W, k.M(0, 0.5, 0.222));
      k.add(new T.TorusGeometry(0.07, 0.015, 4, 10), '#2F8CFF', k.M(-0.04, 0.5, 0.23)); } },
  solarpanel: {name: {th: 'แผงโซลาร์', en: 'Solar panel'}, traits: {colour: 'blue', kind: 'fuel', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T, R = k.M(0, 0.42, 0, -0.9, 0, 0); k.add(new T.BoxGeometry(0.96, 0.62, 0.04), STEEL, R);
      for(let i = 0; i < 4; i++) for(let j = 0; j < 3; j++) k.add(new T.BoxGeometry(0.21, 0.17, 0.02), c, new T.Matrix4().makeTranslation(-0.345 + i * 0.23, -0.2 + j * 0.2, 0.025).premultiply(R));   /* cells */
      k.rod([0, 0, -0.05], [0, 0.36, -0.05], 0.04, STEEL, 6); k.add(new T.CylinderGeometry(0.2, 0.22, 0.04, 12), DK, k.M(0, 0.02, -0.05)); } },
  /* ---------- 🍱 food ---------- */
  foodpouch: {name: {th: 'อาหารอวกาศ', en: 'Space food'}, traits: {colour: 'green', kind: 'food', weight: 'light'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T, g = new T.BoxGeometry(0.6, 0.8, 0.22, 4, 4, 2), p = g.attributes.position;
      for(let i = 0; i < p.count; i++){ const y = (p.getY(i) + 0.4) / 0.8; p.setZ(i, p.getZ(i) * Math.sin(Math.PI * Math.min(1, y * 0.9 + 0.08))); }   /* a soft pouch, flat at the top seal */
      k.add(g, c, k.M(0, 0.44, 0)); k.add(new T.BoxGeometry(0.62, 0.08, 0.04), k.shade(c, -0.2), k.M(0, 0.86, 0));
      k.add(new T.CylinderGeometry(0.07, 0.07, 0.12, 10), W, k.M(0, 0.95, 0)); k.add(new T.BoxGeometry(0.34, 0.28, 0.01), W, k.M(0, 0.44, 0.115));   /* spout + white label */
      sph(k, 0.09, '#E8453C', k.M(0, 0.42, 0.12, 0, 0, 0, 1, 1, 0.3), 10, 6); k.rod([0, 0.5, 0.125], [0.03, 0.56, 0.125], 0.015, '#6B4A2A', 4); } },
  foodtube: {name: {th: 'อาหารหลอด', en: 'Food tube'}, traits: {colour: 'orange', kind: 'food', weight: 'light'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T, g = new T.CylinderGeometry(0.17, 0.17, 0.8, 12, 4), p = g.attributes.position;
      for(let i = 0; i < p.count; i++){ const u = (p.getY(i) + 0.4) / 0.8; p.setZ(i, p.getZ(i) * (0.15 + 0.85 * Math.sqrt(Math.max(0, u)))); }   /* flat crimped at the bottom, round at the cap */
      k.add(g, c, k.M(0, 0.46, 0)); k.add(new T.BoxGeometry(0.36, 0.06, 0.05), STEEL, k.M(0, 0.06, 0)); k.add(new T.CylinderGeometry(0.08, 0.1, 0.1, 10), W, k.M(0, 0.91, 0));
      k.add(new T.BoxGeometry(0.22, 0.22, 0.01), W, k.M(0, 0.5, 0.17)); sph(k, 0.06, '#FFC928', k.M(0, 0.5, 0.17, 0, 0, 0, 1, 1, 0.3), 8, 5); } },
  waterpack: {name: {th: 'ถุงน้ำดื่ม', en: 'Water pack'}, traits: {colour: 'blue', kind: 'food', weight: 'light'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; sph(k, 0.4, c, k.M(0, 0.3, 0, 0, 0, 0, 1, 0.75, 0.45), 14, 8);
      k.rod([0.2, 0.5, 0], [0.32, 0.7, 0], 0.03, W, 6); k.add(new T.CylinderGeometry(0.05, 0.05, 0.06, 8), W, k.M(0.34, 0.73, 0, 0, 0, -0.5));   /* white straw */
      k.add(k.extrude(k.shape([[0, -0.12], [0.08, 0], [0, 0.1], [-0.08, 0]]), 0.02), W, k.M(-0.05, 0.32, 0.17)); } },   /* a drop mark */
  foodtray: {name: {th: 'ถาดอาหาร', en: 'Meal tray'}, traits: {colour: 'green', kind: 'food', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(1.0, 0.12, 0.7), c, k.M(0, 0.06, 0));
      for(const [x, z, w, d, cc] of [[-0.24, -0.14, 0.4, 0.3, '#FFC928'], [0.24, -0.14, 0.4, 0.3, '#E8453C'], [0, 0.18, 0.88, 0.22, W]]) k.add(new T.BoxGeometry(w, 0.04, d), cc, k.M(x, 0.13, z));   /* compartments */
      k.add(new T.TorusGeometry(0.03, 0.03, 4, 8), STEEL, k.M(0.44, 0.13, 0.3)); } },
  /* ---------- 🔧 tools ---------- */
  spanner: {name: {th: 'ประแจ', en: 'Spanner'}, traits: {colour: 'blue', kind: 'tool', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T, lay = k.M(0, 0.06, 0, -Math.PI / 2, 0, 0.5);
      /* 📱 si-4b chunky chibi */ k.add(new T.BoxGeometry(0.52, 0.2, 0.1), c, lay);   /* handle in the trait colour */
      const jaw = k.shape([[-0.2, -0.21], [0.2, -0.21], [0.2, 0.21], [0.075, 0.21], [0.075, 0.05], [-0.075, 0.05], [-0.075, 0.21], [-0.2, 0.21]]);
      k.add(k.extrude(jaw, 0.1), STEEL, new T.Matrix4().makeTranslation(0.4, 0, 0).premultiply(lay)); k.add(new T.CylinderGeometry(0.17, 0.17, 0.1, 14), STEEL, new T.Matrix4().makeTranslation(-0.38, 0, 0).multiply(new T.Matrix4().makeRotationX(Math.PI / 2)).premultiply(lay)); } },
  drill: {name: {th: 'สว่านไฟฟ้า', en: 'Drill'}, traits: {colour: 'orange', kind: 'tool', weight: 'heavy'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.56, 0.24, 0.22), c, k.M(-0.02, 0.62, 0)); k.add(new T.BoxGeometry(0.18, 0.4, 0.18), c, k.M(-0.12, 0.34, 0, 0, 0, -0.15));   /* body + grip */
      k.add(new T.BoxGeometry(0.32, 0.12, 0.26), DK, k.M(-0.16, 0.08, 0)); k.add(new T.CylinderGeometry(0.07, 0.09, 0.14, 10), DK, k.M(0.32, 0.62, 0, 0, 0, Math.PI / 2)); k.add(new T.CylinderGeometry(0.02, 0.02, 0.2, 6), STEEL, k.M(0.48, 0.62, 0, 0, 0, Math.PI / 2)); } },
  bolt: {name: {th: 'น็อตสำรอง', en: 'Spare bolt'}, traits: {colour: 'yellow', kind: 'tool', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.3, 0.3, 0.2, 6), c, k.M(0, 0.1, 0)); k.add(new T.CylinderGeometry(0.13, 0.13, 0.7, 10), STEEL, k.M(0, 0.55, 0));
      for(let i = 0; i < 6; i++) k.add(new T.TorusGeometry(0.13, 0.025, 4, 10), STEEL, k.M(0, 0.3 + i * 0.1, 0, Math.PI / 2 + 0.12)); } },   /* Zippo's spare bolt: coloured head, steel thread */
  magnet: {name: {th: 'แม่เหล็ก', en: 'Magnet'}, traits: {colour: 'red', kind: 'tool', weight: 'heavy'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.TorusGeometry(0.3, 0.13, 8, 14, Math.PI), c, k.M(0, 0.6, 0));
      for(const s of [-1, 1]){ k.add(new T.CylinderGeometry(0.13, 0.13, 0.36, 10), c, k.M(s * 0.3, 0.42, 0)); k.add(new T.CylinderGeometry(0.13, 0.13, 0.18, 10), STEEL, k.M(s * 0.3, 0.13, 0)); } } },   /* steel pole tips = accent */
  /* ---------- 🔬 science ---------- */
  moonrock: {name: {th: 'หินดวงจันทร์', en: 'Moon rock'}, traits: {colour: 'purple', kind: 'science', weight: 'heavy'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.46, 0.5, 0.12, 6), W, k.M(0, 0.06, 0));   /* a white sample stand */
      const r = new T.IcosahedronGeometry(0.34, 0), p = r.attributes.position; for(let i = 0; i < p.count; i++){ p.setY(i, p.getY(i) * 0.85); p.setX(i, p.getX(i) * 1.15); }
      k.add(r, c, k.M(0, 0.4, 0)); for(const [x, y, s] of [[0.28, 0.66, 0.1], [-0.2, 0.7, 0.08]]) k.add(new T.OctahedronGeometry(s, 0), k.shade(c, 0.35), k.M(x, y, 0.08, 0, 0, 0.3, 0.7, 1.6, 0.7));   /* crystals poking out */
      k.add(new T.BoxGeometry(0.28, 0.08, 0.02), '#FFE14A', k.M(0, 0.08, 0.49)); } },   /* a yellow sample tag */
  plantpod: {name: {th: 'ต้นกล้าอวกาศ', en: 'Space seedling'}, traits: {colour: 'green', kind: 'science', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(k.lathe([[0, 0], [0.26, 0], [0.34, 0.3], [0.3, 0.34], [0, 0.34]], 14), W); k.add(new T.TorusGeometry(0.33, 0.03, 4, 18), '#FFE14A', k.M(0, 0.3, 0, Math.PI / 2));   /* white pod + yellow rim */
      k.rod([0, 0.32, 0], [0, 0.66, 0], 0.03, c, 5); for(const [s, y] of [[1, 0.5], [-1, 0.62]]) k.add(k.extrude(k.shape([[0, 0], [0.14, 0.08], [0.26, 0.0], [0.14, -0.08]]), 0.03), c, k.M(0, y, 0, 0, 0, s > 0 ? 0.35 : Math.PI - 0.35));
      sph(k, 0.08, c, k.M(0, 0.7, 0), 8, 6); } },
  telescope: {name: {th: 'กล้องโทรทรรศน์', en: 'Telescope'}, traits: {colour: 'purple', kind: 'science', weight: 'heavy'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.CylinderGeometry(0.13, 0.1, 0.8, 12), c, k.M(0.05, 0.66, 0, 0, 0, -1.0)); k.add(new T.CylinderGeometry(0.135, 0.135, 0.04, 12), W, k.M(0.38, 0.88, 0, 0, 0, -1.0));
      for(const a of [0, 2.1, 4.2]) k.rod([0, 0.52, 0], [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36], 0.025, STEEL, 5); } },   /* tube on a tripod */
  satdish: {name: {th: 'จานดาวเทียม', en: 'Satellite dish'}, traits: {colour: 'white', kind: 'science', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(k.lathe([[0, 0], [0.24, 0.05], [0.46, 0.2], [0.43, 0.23], [0.23, 0.09], [0, 0.04]], 16), c, k.M(0, 0.5, 0.06, 1.1));   /* a thin dish shell (both sides solid) tipped to the sky */
      k.rod([0, 0.56, 0], [0, 0.56 + 0.3 * Math.sin(-0.43), 0.3 * Math.cos(0.43)], 0.02, STEEL, 5); sph(k, 0.06, '#E8453C', k.M(0, 0.44, 0.28), 8, 6);   /* antenna tip */
      k.rod([0, 0.4, 0], [0, 0.06, 0], 0.05, STEEL, 6); k.add(new T.CylinderGeometry(0.22, 0.26, 0.08, 12), DK, k.M(0, 0.04, 0)); } },
  testtube: {name: {th: 'หลอดทดลอง', en: 'Test tubes'}, traits: {colour: 'green', kind: 'science', weight: 'light'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.9, 0.1, 0.3), W, k.M(0, 0.3, 0)); k.add(new T.BoxGeometry(0.9, 0.06, 0.3), W, k.M(0, 0.03, 0));
      for(const s of [-1, 1]) k.add(new T.BoxGeometry(0.06, 0.3, 0.3), W, k.M(s * 0.42, 0.15, 0));
      [-0.24, 0, 0.24].forEach((x, i) => { k.add(new T.CylinderGeometry(0.07, 0.07, 0.4, 10), '#E8F6FF', k.M(x, 0.5, 0)); k.add(new T.CylinderGeometry(0.072, 0.072, 0.24, 10), c, k.M(x, 0.24 + 0.0, 0)); sph(k, 0.07, c, k.M(x, 0.12, 0), 10, 5); }); } }
});

Object.keys(CR).forEach(n => SI.add('space', {['crate' + n]: {name: {th: 'ลังรูป' + CR[n][0], en: n[0].toUpperCase() + n.slice(1) + ' crate'}, traits: {colour: CR[n][1], shape: n, kind: 'cargo', weight: n === 'square' ? 'heavy' : 'light'}, back: 4, build: SI._defs.cargocrate.build}}));

/* ---------- 🖼️ bay pictures (neon labels on the freighter) ---------- */
const rr = SI.rr, ink = (g, w) => { g.lineWidth = w || 3; g.strokeStyle = INK; g.stroke(); };
const circ = (g, x, y, r, col, w) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); ink(g, w); };
const BAY = {fuel: '#FF8A2A', food: '#3DBE55', tool: '#2F8CFF', science: '#9A5BE8'};
const PICS = {
  'bay:fuel': [g => { rr(g, 32, 28, 36, 54, 10); g.fillStyle = BAY.fuel; g.fill(); ink(g); rr(g, 43, 18, 14, 11, 3); g.fillStyle = W; g.fill(); ink(g, 2.4);
    g.beginPath(); g.moveTo(53, 36); g.lineTo(42, 56); g.lineTo(50, 56); g.lineTo(46, 72); g.lineTo(60, 50); g.lineTo(52, 50); g.closePath(); g.fillStyle = '#FFE14A'; g.fill(); ink(g, 2); }, {th: 'เชื้อเพลิง', en: 'Fuel'}],
  'bay:food': [g => { g.beginPath(); g.moveTo(30, 30); g.lineTo(70, 30); g.quadraticCurveTo(78, 60, 66, 84); g.lineTo(34, 84); g.quadraticCurveTo(22, 60, 30, 30); g.closePath(); g.fillStyle = BAY.food; g.fill(); ink(g);
    rr(g, 43, 18, 14, 13, 3); g.fillStyle = W; g.fill(); ink(g, 2.4); rr(g, 36, 46, 28, 22, 4); g.fillStyle = W; g.fill(); ink(g, 2); circ(g, 50, 57, 6, '#E8453C', 1.6); }, {th: 'อาหาร', en: 'Food'}],
  'bay:tool': [g => { g.save(); g.translate(50, 52); g.rotate(-0.7); rr(g, -26, -6, 40, 12, 4); g.fillStyle = BAY.tool; g.fill(); ink(g);
    g.beginPath(); g.moveTo(12, -16); g.lineTo(32, -16); g.lineTo(32, 16); g.lineTo(12, 16); g.lineTo(12, 6); g.lineTo(22, 6); g.lineTo(22, -6); g.lineTo(12, -6); g.closePath(); g.fillStyle = STEEL; g.fill(); ink(g); g.restore(); }, {th: 'เครื่องมือ', en: 'Tools'}],
  'bay:science': [g => { g.beginPath(); g.moveTo(42, 20); g.lineTo(58, 20); g.lineTo(58, 42); g.lineTo(76, 80); g.lineTo(24, 80); g.lineTo(42, 42); g.closePath(); g.fillStyle = '#DDF3FF'; g.fill(); ink(g);
    g.beginPath(); g.moveTo(34, 62); g.lineTo(66, 62); g.lineTo(76, 80); g.lineTo(24, 80); g.closePath(); g.fillStyle = BAY.science; g.fill(); ink(g, 2.4); circ(g, 46, 70, 3, W, 1.4); circ(g, 56, 74, 2, W, 1.2); }, {th: 'วิทยาศาสตร์', en: 'Science'}]};
Object.keys(PICS).forEach(key => SI.addPic(key, PICS[key][0], PICS[key][1]));

/* ---------- 🎯 the cargo dock (← 🌱 reused freighter · patched panels · neon labels · ⏳ countdown lights) ---------- */
/* 🚪 a cargo bay: a steel bin with a hazard-striped rim, a neon kind-light on a post, a patched panel · hover = the light blinks + the hatch doors slide apart */
SI.addTarget('bay', (value, o, TK) => { const k = TK.kit(), T = k.T, M = k.M, col = BAY[value] || BAY.tool;
  k.add(new T.BoxGeometry(1.0, 0.6, 0.7), HULL, M(0, 0.3, 0)); k.add(new T.BoxGeometry(0.86, 0.02, 0.56), '#20262E', M(0, 0.605, 0));   /* hull bin + dark inside */
  for(let i = 0; i < 10; i++) k.add(new T.BoxGeometry(0.1, 0.06, 0.04), i % 2 ? DK : '#FFE14A', M(-0.45 + i * 0.1, 0.6, 0.35));   /* hazard stripes on the rim */
  k.add(new T.BoxGeometry(0.3, 0.2, 0.02), '#A8B4C2', M(-0.28, 0.24, 0.355)); for(const [x, y] of [[-0.41, 0.32], [-0.15, 0.32], [-0.41, 0.16], [-0.15, 0.16]]) k.add(new T.CylinderGeometry(0.015, 0.015, 0.02, 6), DK, M(x, y, 0.37, Math.PI / 2));   /* a patched panel + rivets */
  k.add(new T.BoxGeometry(0.98, 0.12, 0.04), col, M(0, 0.06, 0.35));   /* neon kind strip at the foot */
  k.add(new T.BoxGeometry(0.06, 0.6, 0.06), STEEL, M(0.42, 0.9, -0.3));
  const body = TK.solid(k), lk = TK.kit(); lk.add(new T.SphereGeometry(0.1, 10, 7), col, M(0, 0, 0)); lk.add(new T.CylinderGeometry(0.11, 0.11, 0.04, 10), DK, M(0, -0.08, 0));
  const lamp = TK.solid(lk); lamp.position.set(0.42, 1.24, -0.3);
  const b = TK.badge('bay', value, 0.17); b.position.set(0.2, 0.32, 0.36);
  const g = new T.Group(); g.add(body, lamp, b); const W2 = PICS['bay:' + value];
  g.userData.target = {world: o.world || 'space', h: 1.3, r: 0.6, mouth: new T.Vector3(0, 0.7, 0), en: W2 && W2[1].en, th: W2 && W2[1].th, body, lines: [body.userData.line, lamp.userData.line],
    onTick(t, a, hop){ const on = a > 0.2 && Math.sin(performance.now() / 90) > 0; lamp.scale.setScalar(on ? 1.25 : 1); lamp.position.y = 1.24 + 0.06 * hop; } };
  return g; });
/* 🔷 a shape port in the freighter's hull: a steel frame standing up, the hole = the shape, lit from inside in the port's neon */
const PORTCOL = {circle: '#2F8CFF', square: '#3DBE55', triangle: '#FFC928', star: '#FF8A2A', heart: '#FF6FAE'};
SI.addTarget('port', (value, o, TK) => { const k = TK.kit(), T = k.T, M = k.M, col = PORTCOL[value] || '#2F8CFF';
  const S = k.shape([[-0.5, 0], [0.5, 0], [0.5, 1.0], [-0.5, 1.0]]); S.holes.push(new T.Path(shapePts(value).map(p => new T.Vector2(p[0] * 0.95, p[1] * 0.95 + 0.52)).reverse()));
  k.add(k.extrude(S, 0.24, 0.02), HULL); k.add(k.extrude(k.shape(shapePts(value).map(p => [p[0] * 0.95, p[1] * 0.95 + 0.52])), 0.02), col, M(0, 0, -0.1));   /* hull plate with the shape cut out + the glowing back */
  k.add(new T.BoxGeometry(1.1, 0.08, 0.4), DK, M(0, 0.04, 0)); for(const s of [-1, 1]) k.add(new T.BoxGeometry(0.06, 0.06, 0.26), '#FFE14A', M(s * 0.42, 0.95, 0.14));   /* foot + 2 marker lights */
  const body = TK.solid(k), b = TK.badge('shape', value, 0.13); b.position.set(0.36, 0.17, 0.135);
  const g = new T.Group(); g.add(body, b); const P2 = SI._pic['shape:' + value];
  g.userData.target = {world: o.world || 'space', h: 1.0, r: 0.55, mouth: new T.Vector3(0, 0.52, 0.1), en: value, th: value, body};
  return g; });
/* ⚖️ the balance racks (← ⚖️ real science: an unbalanced rocket can't launch): heavy = a low steel pallet on the deck · light = a high shelf on two struts
   each wears a weight picture (anvil ↓ / feather-balloon ↑) · spots 3 */
SI.addPic('weight:heavy', g => { g.beginPath(); g.moveTo(26, 46); g.lineTo(74, 46); g.lineTo(66, 58); g.lineTo(62, 74); g.lineTo(76, 82); g.lineTo(24, 82); g.lineTo(38, 74); g.lineTo(34, 58); g.closePath(); g.fillStyle = '#6B7787'; g.fill(); ink(g);
  g.beginPath(); g.moveTo(50, 16); g.lineTo(50, 38); g.moveTo(42, 30); g.lineTo(50, 38); g.lineTo(58, 30); ink(g, 4); }, {th: 'หนัก ไว้ล่าง', en: 'Heavy · low'});
SI.addPic('weight:light', g => { g.beginPath(); g.ellipse(50, 50, 18, 22, 0, 0, 7); g.fillStyle = '#FF6FAE'; g.fill(); ink(g); g.beginPath(); g.moveTo(50, 72); g.quadraticCurveTo(44, 80, 52, 88); ink(g, 2);
  g.beginPath(); g.moveTo(80, 40); g.lineTo(80, 16); g.moveTo(72, 24); g.lineTo(80, 16); g.lineTo(88, 24); ink(g, 4); g.beginPath(); g.ellipse(43, 42, 4, 7, 0.4, 0, 7); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); }, {th: 'เบา ไว้บน', en: 'Light · high'});
SI.addTarget('hold', (value, o, TK) => { const k = TK.kit(), T = k.T, M = k.M, hi = value === 'light', y = hi ? 0.95 : 0.12;
  if(hi) for(const s of [-1, 1]) k.add(new T.BoxGeometry(0.07, 0.95, 0.07), STEEL, M(s * 0.52, 0.475, -0.12));
  k.add(new T.BoxGeometry(1.14, 0.08, 0.5), HULL, M(0, y - 0.04, 0)); for(let i = 0; i < 12; i++) k.add(new T.BoxGeometry(0.095, 0.04, 0.04), i % 2 ? DK : '#FFE14A', M(-0.52 + i * 0.095, y - 0.04, 0.26));   /* deck plate + hazard edge */
  if(!hi) for(const x of [-0.4, 0, 0.4]) k.add(new T.BoxGeometry(0.1, 0.06, 0.46), DK, M(x, 0.03, 0));   /* pallet feet */
  k.add(new T.BoxGeometry(0.06, 0.5, 0.06), STEEL, M(0.62, 0.25 + (hi ? 0.7 : 0), -0.2));
  const body = TK.solid(k), b = TK.badge('weight', value, 0.15); b.position.set(0.62, (hi ? 0.95 : 0.5) + 0.12, -0.16);
  const g = new T.Group(); g.add(body, b); const W2 = SI._pic['weight:' + value] ? (value === 'light' ? ['เบา ไว้บน', 'Light · high'] : ['หนัก ไว้ล่าง', 'Heavy · low']) : ['', ''];
  g.userData.target = {world: o.world || 'space', h: hi ? 1.2 : 0.8, r: 0.62, mouth: new T.Vector3(0, y + 0.3, 0), spots: [-0.34, 0, 0.34].map(x => new T.Vector3(x, y + 0.002, 0)), en: W2[1], th: W2[0], body};
  return g; });
/* 📏 size into the cargo bays: 3 hatches small → big in the freighter's floor (dresses 'lineup' on the dock) */
SI.addTarget('lineup@space', (value, o, TK) => { const k = TK.kit(), T = k.T, M = k.M, X = [-0.4, -0.02, 0.42], R = [0.12, 0.17, 0.23];
  k.add(new T.BoxGeometry(1.3, 0.12, 0.6), HULL, M(0, 0.06, 0)); X.forEach((x, i) => { k.add(new T.BoxGeometry(R[i] * 2, 0.02, R[i] * 2), '#20262E', M(x, 0.125, 0)); k.add(new T.BoxGeometry(R[i] * 2 + 0.04, 0.02, 0.03), '#FFE14A', M(x, 0.13, R[i] + 0.015)); });
  const body = TK.solid(k), b = TK.badge('lineup', 'size', 0.12); b.position.set(0.56, 0.4, -0.2);
  const g = new T.Group(); g.add(body, b);
  g.userData.target = {world: o.world || 'space', h: 0.6, r: 0.7, mouth: new T.Vector3(0, 0.3, 0), spots: X.map(x => new T.Vector3(x, 0.135, 0)), en: 'Small → big', th: 'เล็ก → ใหญ่', body};
  return g; });

/* 📇 si-3d facts (Aowu 12:08): one short kid line TH + EN per item, for the inspect card */
SI.facts({
  cargocrate: ["ลังสินค้าต้องมัดให้แน่น ในอวกาศของลอยได้", "Crates are strapped down, because things float in space."],
  barrel: ["ถังกลมแข็งแรง กลิ้งเข้าที่ได้ง่าย", "A round barrel is strong and easy to roll into place."],
  fuelcan: ["จรวดต้องใช้เชื้อเพลิงมาก ๆ เพื่อพุ่งขึ้นฟ้า", "A rocket needs lots of fuel to blast off."],
  fuelcell: ["แบตเตอรี่เก็บไฟฟ้าไว้ใช้ตอนไม่มีแสงแดด", "A power cell stores electricity for when there is no sun."],
  oxytank: ["นักบินอวกาศหายใจได้เพราะมีออกซิเจนในถัง", "Astronauts breathe oxygen they bring in tanks."],
  solarpanel: ["แผงโซลาร์เปลี่ยนแสงแดดให้เป็นไฟฟ้า", "A solar panel turns sunlight into electricity."],
  foodpouch: ["อาหารอวกาศอยู่ในถุง เศษอาหารจะได้ไม่ลอยไปทั่ว", "Space food comes in pouches so crumbs do not float away."],
  foodtube: ["อาหารบางอย่างบีบออกจากหลอดเหมือนยาสีฟัน", "Some space food squeezes out of a tube like toothpaste."],
  waterpack: ["ในอวกาศน้ำลอยเป็นหยดกลม จึงต้องดูดจากถุง", "In space, water floats in balls, so astronauts sip from a pack."],
  foodtray: ["ถาดอาหารมีช่อง ติดแน่นกับโต๊ะไม่ให้ลอย", "A meal tray has spots and sticks to the table so nothing floats."],
  spanner: ["ประแจช่วยขันน็อตให้แน่น", "A spanner turns nuts to make them tight."],
  drill: ["สว่านหมุนเร็วมาก เจาะรูได้", "A drill spins fast to make holes."],
  bolt: ["ซิปโปเก็บน็อตสำรองไว้ซ่อมยานเสมอ", "Zippo always keeps a spare bolt to fix the ship."],
  magnet: ["แม่เหล็กดูดเหล็กได้ แต่ไม่ดูดพลาสติกหรือไม้", "A magnet pulls iron, but not plastic or wood."],
  moonrock: ["นักบินอวกาศนำหินจากดวงจันทร์กลับมายังโลกเพื่อศึกษา", "Astronauts brought moon rocks back to Earth to study."],
  plantpod: ["นักบินอวกาศเคยปลูกผักกินเองบนสถานีอวกาศ", "Astronauts have grown vegetables on a space station."],
  telescope: ["กล้องโทรทรรศน์ทำให้ดาวที่อยู่ไกลดูใกล้ขึ้น", "A telescope makes far-away stars look closer."],
  satdish: ["จานดาวเทียมรับและส่งข้อความกับโลก", "A satellite dish sends and gets messages from Earth."],
  testtube: ["นักวิทยาศาสตร์ใช้หลอดทดลองผสมและเฝ้าดูสิ่งต่าง ๆ", "Scientists mix and watch things in test tubes."],
  cratecircle: ["ลังรูปวงกลมเข้าช่องวงกลมได้พอดี", "The circle crate fits the circle port."],
  cratesquare: ["ลังสี่เหลี่ยมวางซ้อนกันได้มั่นคง", "Square crates stack neatly on top of each other."],
  cratetriangle: ["ลังสามเหลี่ยมมี 3 มุม เข้าช่องสามเหลี่ยม", "The triangle crate has 3 corners and fits the triangle port."],
  crateheart: ["ลังรูปหัวใจเก็บของขวัญจากเพื่อน ๆ", "The heart crate carries presents from friends."]
});
})();
