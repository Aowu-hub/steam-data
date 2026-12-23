
(function(){
'use strict';
const SI = window.SortopusItems; if(!SI || SI._defs.toothbrush) return;
const W = '#FBF8F0';
const sph = (k, r, col, m, ws, hs) => k.add(new k.T.SphereGeometry(r, ws || 12, hs || 8), col, m);
SI.add('market', {
  /* ---------- 🧴 daily products aisle (v3.1): 🪥 care · 🧽 clean · 🧻 paper ---------- */
  toothbrush: {clean: 1, name: {th: 'แปรงสีฟัน', en: 'Toothbrush'}, traits: {colour: 'green', kind: 'care', room: 'bathroom', empty: 'general'},
    build(k, t){ const c = k.hex(t.colour), T = k.T, d = k.shade(c, 0.45), lay = k.M(0, 0.09, 0, 0, 0.5, 0), at = (x, y, z, rx, ry, rz) => k.M(x, y, z, rx || 0, ry || 0, rz || 0).premultiply(lay);
      k.add(new T.CapsuleGeometry(0.095, 0.4, 4, 12), c, at(0.26, 0, 0, 0, 0, Math.PI / 2)).tube([[0.06, 0, 0], [-0.08, 0.03, 0], [-0.2, 0.02, 0]], 0.062, c, 8, 10, lay).add(k.round(0.36, 0.09, 0.21, 0.04, 2), c, at(-0.33, 0.02, 0));   /* a fat handle, a thin neck, the head */
      for(let i = 0; i < 3; i++) k.add(new T.TorusGeometry(0.097, 0.016, 5, 14), d, at(0.2 + i * 0.085, 0, 0, 0, Math.PI / 2));
      k.fin('matte'); for(let i = 0; i < 5; i++) for(let j = 0; j < 3; j++) k.add(new T.CylinderGeometry(0.034, 0.028, 0.16, 7), i === 0 || i === 4 || j === 1 ? '#FFFFFF' : '#8FD3FA', at(-0.46 + i * 0.065, 0.14, (j - 1) * 0.062)); } },
  paste: {name: {th: 'ยาสีฟัน', en: 'Toothpaste'}, traits: {colour: 'red', kind: 'care', room: 'bathroom', empty: 'general'},
    build(k, t){ const c = k.hex(t.colour), w = W, T = k.T;   /* a full, fat tube lying down: flat crimped end → round cap, a strong colour band */
      const g = new T.CylinderGeometry(0.2, 0.2, 0.8, 14, 6), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const u = (p.getY(i) + 0.4) / 0.8; p.setZ(i, p.getZ(i) * (0.2 + 0.8 * Math.sqrt(Math.max(0, 1 - u)))); p.setX(i, p.getX(i) * (1 + 0.3 * u)); }
      k.paint(g, (x, y) => y > -0.267 && y < 0 ? c : w, k.M(0, 0.2, 0, 0, 0, -Math.PI / 2)); k.add(new T.BoxGeometry(0.06, 0.05, 0.5), w, k.M(0.42, 0.2, 0));
      k.add(new T.CylinderGeometry(0.12, 0.13, 0.15, 12), c, k.M(-0.47, 0.2, 0, 0, 0, Math.PI / 2)); } },
  shampooful: {name: {th: 'แชมพู', en: 'Shampoo'}, traits: {colour: 'purple', kind: 'care', room: 'bathroom', empty: 'recycle'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), d = k.shade(c, -0.3), T = k.T;
      const g = new T.CylinderGeometry(0.3, 0.3, 0.62, 16, 4), p = g.attributes.position; for(let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.6);   /* flat oval bottle */
      k.paint(g, (x, y) => (y > -0.155 && y < 0.155) ? W : c, k.M(0, 0.31, 0)); k.add(new T.SphereGeometry(0.3, 16, 4, 0, Math.PI * 2, 0, Math.PI / 2), c, k.M(0, 0.62, 0, 0, 0, 0, 1, 0.35, 0.6));
      k.add(new T.CylinderGeometry(0.12, 0.14, 0.14, 12), d, k.M(0, 0.76, 0)); k.add(new T.SphereGeometry(0.05, 8, 6), '#FFC928', k.M(0, 0.35, 0.19)); k.add(new T.SphereGeometry(0.035, 8, 6), '#7FC8F8', k.M(0.08, 0.3, 0.185)); } },   /* bubbles on the label */
  toiletroll: {name: {th: 'กระดาษชำระ', en: 'Toilet roll'}, traits: {colour: 'white', kind: 'paper', room: 'bathroom', empty: 'recycle'},
    build(k){ const T = k.T;
      k.paint(new T.CylinderGeometry(0.42, 0.42, 0.6, 20, 4, true), (x, y) => Math.floor((y + 0.3) / 0.15 + 1e-4) === 2 ? '#EDE8F7' : W, k.M(0, 0.3, 0));   /* a quilted band */
      k.add(new T.RingGeometry(0.14, 0.42, 20), W, k.M(0, 0.6, 0, -Math.PI / 2)); k.add(new T.CylinderGeometry(0.14, 0.14, 0.6, 14, 1, true), '#C9965E', k.M(0, 0.3, 0));   /* top + card tube */
      k.add(new T.CircleGeometry(0.13, 14), '#8C6440', k.M(0, 0.59, 0, -Math.PI / 2));
      k.add(new T.BoxGeometry(0.4, 0.42, 0.015), W, k.M(0.0, 0.21, 0.428)); } },   /* the loose sheet hanging down the front */
  dishsoap: {clean: 1, name: {th: 'น้ำยาล้างจาน', en: 'Dish soap'}, traits: {colour: 'green', kind: 'clean', room: 'kitchen', empty: 'recycle'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T, M = k.M; k.fin('gloss').add(k.lathe([[0, 0], [0.22, 0], [0.26, 0.035], [0.265, 0.2], [0.235, 0.36], [0.265, 0.52], [0.24, 0.64], [0.13, 0.72], [0.1, 0.76]], 22), c, M(0, 0, 0, 0, 0, 0, 1, 1, 0.8));   /* a waisted bottle */
      k.fin('satin').add(k.lathe([[0.115, 0.74], [0.125, 0.76], [0.125, 0.84], [0.06, 0.87], [0.045, 0.95], [0, 0.955]], 16), W); for(let i = 0; i < 10; i++) k.add(k.round(0.014, 0.07, 0.02, 0.006, 1), '#D5DBE2', M(Math.sin(i * 0.628) * 0.125, 0.8, Math.cos(i * 0.628) * 0.125, 0, i * 0.628, 0));
      k.add(new T.CylinderGeometry(0.155, 0.155, 0.03, 22), W, M(0, 0.33, 0.187, Math.PI / 2)).add(new T.CylinderGeometry(0.085, 0.085, 0.014, 18), '#FFE14A', M(-0.02, 0.315, 0.206, Math.PI / 2)); for(const [x, y, r] of [[0.07, 0.4, 0.032], [0.095, 0.33, 0.02], [0.04, 0.43, 0.018]]) k.add(new T.SphereGeometry(r, 8, 6), '#8FD3FA', M(x, y, 0.206, 0, 0, 0, 1, 1, 0.4)); } },   /* a label with a lemon and bubbles */
  soap: {name: {th: 'สบู่ก้อน', en: 'Soap bar'}, traits: {colour: 'pink', kind: 'care', room: 'bathroom', empty: 'recycle'},
    build(k, t){ const c = k.hex(t.colour), T = k.T, g = new T.BoxGeometry(0.8, 0.24, 0.5, 4, 2, 3), p = g.attributes.position;
      for(let i = 0; i < p.count; i++){ const x = p.getX(i) / 0.4, z = p.getZ(i) / 0.25; const f = 1 - 0.18 * Math.pow(Math.max(Math.abs(x), Math.abs(z)), 4); p.setY(i, p.getY(i) * f); p.setX(i, p.getX(i) * (1 - 0.06 * z * z)); p.setZ(i, p.getZ(i) * (1 - 0.06 * x * x)); }   /* soft rounded bar */
      k.add(g, c, k.M(0, 0.12, 0)); k.add(new T.CylinderGeometry(0.14, 0.14, 0.01, 16), k.shade(c, 0.35), k.M(0, 0.245, 0));
      [[0.24, 0.36, -0.1, 0.1], [0.36, 0.44, 0.06, 0.07], [0.12, 0.5, 0.0, 0.06]].forEach(([x, y, z, r]) => sph(k, r, '#E6F6FF', k.M(x, y, z), 10, 8)); } },   /* bubbles */
  lotion: {name: {th: 'โลชั่น', en: 'Lotion'}, traits: {colour: 'yellow', kind: 'care', room: 'bathroom', empty: 'recycle'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(k.lathe([[0, 0], [0.2, 0], [0.22, 0.04], [0.22, 0.56], [0.16, 0.62], [0, 0.62]], 16), c); k.add(new T.CylinderGeometry(0.225, 0.225, 0.2, 16, 1, true), W, k.M(0, 0.3, 0));
      k.add(new T.CylinderGeometry(0.06, 0.06, 0.16, 10), W, k.M(0, 0.7, 0)); k.add(new T.BoxGeometry(0.22, 0.06, 0.08), W, k.M(0.08, 0.8, 0)); sph(k, 0.06, '#FF6FAE', k.M(0, 0.3, 0.22, 0, 0, 0, 1, 1, 0.3), 8, 6); } },   /* pump */
  powder: {name: {th: 'ผงซักฟอก', en: 'Washing powder'}, traits: {colour: 'blue', kind: 'clean', room: 'laundry', empty: 'recycle'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.66, 0.8, 0.34), c, k.M(0, 0.4, 0)); k.add(new T.BoxGeometry(0.67, 0.12, 0.35), '#FFC928', k.M(0, 0.74, 0));
      k.add(new T.TorusGeometry(0.12, 0.02, 4, 12, Math.PI), '#FFC928', k.M(0, 0.82, 0)); k.add(new T.BoxGeometry(0.4, 0.32, 0.02), W, k.M(0, 0.38, 0.17));   /* handle + a shirt on the label */
      k.add(new T.BoxGeometry(0.16, 0.2, 0.02), '#FF6FAE', k.M(0, 0.36, 0.185)); k.add(new T.BoxGeometry(0.28, 0.06, 0.02), '#FF6FAE', k.M(0, 0.45, 0.185)); [[-0.14, 0.3], [0.15, 0.48]].forEach(([x, y]) => sph(k, 0.05, '#BFE9FF', k.M(x, y, 0.2, 0, 0, 0, 1, 1, 0.4), 8, 6)); } },
  sponge: {name: {th: 'ฟองน้ำล้างจาน', en: 'Sponge'}, traits: {colour: 'yellow', kind: 'clean', room: 'kitchen', empty: 'general'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.9, 0.3, 0.5), c, k.M(0, 0.15, 0)); k.add(new T.BoxGeometry(0.9, 0.12, 0.5), '#3DAE4A', k.M(0, 0.36, 0));   /* soft sponge + green scrub */
      [[-0.25, 0.1, 0.25], [0.1, 0.2, 0.25], [0.3, 0.08, 0.25], [-0.05, 0.08, 0.25]].forEach(([x, y, z]) => k.add(new T.CircleGeometry(0.035, 8), k.shade(c, -0.25), k.M(x, y, z + 0.003))); } },
  broom: {name: {th: 'ไม้กวาด', en: 'Broom'}, traits: {colour: 'red', kind: 'clean', room: 'kitchen'},
    build(k, t) { const c = k.hex(t.colour), T = k.T, M = k.M, B = M(0, 0.16, 0, 0, 0.35, -Math.PI / 2 + 0.2), at = (...a) => M(...a).premultiply(B); k.fin('gloss').add(new T.CylinderGeometry(0.045, 0.045, 0.62, 14), c, at(0, 0.36, 0)).add(new T.SphereGeometry(0.058, 12, 8), k.shade(c, -0.25), at(0, 0.68, 0)); k.surf('rope').fin('matte'); for(let i = 0; i < 3; i++) k.add(new T.TorusGeometry(0.1 + i * 0.012, 0.024, 6, 18), '#F4E3B0', at(0, 0.04 - i * 0.05, 0, Math.PI / 2, 0, 0, 1.1, 0.8, 1)); k.surf('none').fin('matte'); for(let i = 0; i < 26; i++){ const u = (i % 9) / 8 - 0.5, z = (Math.floor(i / 9) - 1) * 0.06; k.tube([[u * 0.14, 0.02, z * 0.6], [u * 0.34, -0.2, z * 1.1], [u * 0.6 + ((i * 7) % 5 - 2) * 0.012, -0.44 - ((i * 3) % 4) * 0.014, z * 1.4]], 0.03, ['#F2C95C', '#E3B443', '#FFDB7A'][i % 3], 4, 5, B); } } },
  tissue: {name: {th: 'กระดาษทิชชู', en: 'Tissue box'}, traits: {colour: 'green', kind: 'paper', room: 'bathroom', empty: 'recycle'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.add(new T.BoxGeometry(0.8, 0.36, 0.46), c, k.M(0, 0.18, 0)); k.add(new T.BoxGeometry(0.5, 0.01, 0.14), k.shade(c, -0.3), k.M(0, 0.362, 0));
      const g = new T.PlaneGeometry(0.3, 0.32, 3, 3), p = g.attributes.position; for(let i = 0; i < p.count; i++) p.setZ(i, 0.05 * Math.sin(p.getX(i) * 12)); k.add(g, W, k.M(0, 0.5, 0, 0, 0.3, 0));   /* a tissue puffing out */
      [[-0.22, 0.2], [0.24, 0.12]].forEach(([x, y]) => sph(k, 0.06, '#FFFFFF', k.M(x, y, 0.23, 0, 0, 0, 1, 1, 0.3), 8, 6)); } },
  kitchenroll: {name: {th: 'กระดาษเช็ดมือ', en: 'Kitchen towel'}, traits: {colour: 'white', kind: 'paper', room: 'kitchen', empty: 'recycle'},
    build(k){ const T = k.T, R = k.M(0, 0.3, 0, 0, 0, Math.PI / 2);   /* a tall roll lying down, its sheet unrolled in front */
      k.paint(new T.CylinderGeometry(0.28, 0.28, 0.9, 18, 6, true), (x, y) => Math.floor((y + 0.45) / 0.15 + 1e-4) % 2 ? W : '#E6F2FF', R);
      for(const s of [-1, 1]){ k.add(new T.RingGeometry(0.1, 0.28, 18), W, k.M(s * 0.45, 0.3, 0, 0, s * Math.PI / 2, 0)); k.add(new T.CircleGeometry(0.1, 12), '#C9965E', k.M(s * 0.449, 0.3, 0, 0, s * Math.PI / 2, 0)); }
      k.add(new T.BoxGeometry(0.88, 0.012, 0.4), W, k.M(0, 0.008, 0.38)); } },
  wipes: {name: {th: 'ทิชชูเปียก', en: 'Baby wipes'}, traits: {colour: 'blue', kind: 'baby', room: 'bathroom', empty: 'general'}, back: 2,
    build(k, t){ const c = k.hex(t.colour), T = k.T, g = new T.BoxGeometry(0.9, 0.26, 0.56, 6, 2, 4), p = g.attributes.position;
      for(let i = 0; i < p.count; i++){ const x = p.getX(i) / 0.45, z = p.getZ(i) / 0.28; p.setY(i, p.getY(i) * (1 - 0.35 * Math.pow(Math.max(Math.abs(x), Math.abs(z)), 4))); }   /* soft pack */
      k.paint(g, (x, y, z) => Math.abs(x) > 0.3 ? W : c, k.M(0, 0.13, 0)); k.add(new T.BoxGeometry(0.34, 0.05, 0.22), '#FFC928', k.M(0, 0.27, 0)); sph(k, 0.06, '#FF6FAE', k.M(0.32, 0.14, 0.28, 0, 0, 0, 1, 1, 0.3), 8, 6); } },   /* snap lid */
  nappy: {name: {th: 'ผ้าอ้อม', en: 'Nappy'}, traits: {colour: 'white', kind: 'baby', room: 'bathroom', empty: 'general'},
    build(k){ const T = k.T, P = [[-0.5, 0.36], [0.5, 0.36], [0.46, 0.12], [0.24, 0.0], [0.24, -0.22], [0.4, -0.36], [-0.4, -0.36], [-0.24, -0.22], [-0.24, 0.0], [-0.46, 0.12]];   /* an open nappy, tabs + a little duck */
      k.add(k.extrude(k.shape(P), 0.06, 0.04), W, k.M(0, 0.06, 0, -Math.PI / 2 + 0.5, 0, 0));
      for(const s of [-1, 1]) k.add(new T.BoxGeometry(0.16, 0.12, 0.02), '#7FC8F8', new T.Matrix4().makeTranslation(s * 0.42, 0.26, 0.08).premultiply(k.M(0, 0.06, 0, -Math.PI / 2 + 0.5, 0, 0)));
      const at = (x, y) => new T.Matrix4().makeTranslation(x, y, 0.08).premultiply(k.M(0, 0.06, 0, -Math.PI / 2 + 0.5, 0, 0)); sph(k, 0.09, '#FFD23A', at(0, -0.08), 10, 6); sph(k, 0.06, '#FFD23A', at(0.08, 0.04), 8, 6); sph(k, 0.025, '#FF8A2A', at(0.14, 0.04), 6, 4); } },
  babybottle: {name: {th: 'ขวดนม', en: 'Baby bottle'}, traits: {colour: 'pink', kind: 'baby', room: 'kitchen', empty: 'recycle'},
    build(k, t){ const c = k.hex(t.colour), T = k.T; k.paint(k.lathe([[0, 0], [0.2, 0], [0.22, 0.04], [0.22, 0.5], [0, 0.5]], 14), (x, y) => y < 0.3 ? '#FFFDF2' : '#DFF4FF');   /* milk inside */
      k.add(new T.CylinderGeometry(0.235, 0.235, 0.12, 14), c, k.M(0, 0.55, 0)); k.add(k.lathe([[0, 0], [0.12, 0], [0.1, 0.06], [0.06, 0.12], [0.07, 0.2], [0.04, 0.26], [0, 0.27]], 10), '#F3C9A0', k.M(0, 0.6, 0));   /* collar + teat */
      for(const y of [0.12, 0.22, 0.32]) k.add(new T.BoxGeometry(0.08, 0.012, 0.01), '#7FC8F8', k.M(0.1, y, 0.2)); } }
});

/* 📇 si-3d facts (Aowu 12:08): one short kid line TH + EN per item, for the inspect card */
SI.facts({
  toothbrush: ["แปรงฟันวันละ 2 ครั้ง ครั้งละ 2 นาทีนะ", "Brush your teeth 2 times a day, for 2 minutes."],
  paste: ["ยาสีฟันช่วยทำความสะอาดและปกป้องฟัน", "Toothpaste cleans and protects your teeth."],
  shampooful: ["แชมพูล้างความมันและฝุ่นออกจากผม", "Shampoo washes oil and dust out of your hair."],
  toiletroll: ["กระดาษชำระเป็นแผ่นยาวม้วนรอบแกนกระดาษ", "Toilet paper is one long sheet rolled round a card tube."],
  dishsoap: ["น้ำยาล้างจานจับคราบมันให้หลุดออกจากจาน", "Dish soap grabs grease and lifts it off the plates."],
  soap: ["ล้างมือด้วยสบู่ให้นานเท่าร้องเพลงสั้น ๆ หนึ่งเพลง", "Wash your hands with soap for as long as a short song."],
  lotion: ["โลชั่นช่วยให้ผิวนุ่มไม่แห้ง", "Lotion keeps your skin soft and not dry."],
  powder: ["ผงซักฟอกช่วยให้คราบหลุดออกจากผ้า", "Washing powder helps dirt come out of clothes."],
  sponge: ["ฟองน้ำมีรูเล็ก ๆ เต็มไปหมด เก็บน้ำและฟองไว้ได้", "A sponge is full of tiny holes that hold water and suds."],
  broom: ["ไม้กวาดกวาดฝุ่นมารวมกันเป็นกอง", "A broom sweeps dust into a pile."],
  tissue: ["ทิชชูดึงออกมาทีละแผ่น แผ่นต่อไปโผล่ขึ้นมาเอง", "Pull out one tissue and the next one pops up."],
  kitchenroll: ["กระดาษเช็ดมือหนาและซับน้ำได้เยอะ", "Kitchen towel is thick and soaks up spills."],
  wipes: ["ทิชชูเปียกปิดฝาไว้เสมอ ไม่อย่างนั้นจะแห้ง", "Keep the wipes lid shut or they dry out."],
  nappy: ["ผ้าอ้อมช่วยให้น้องเล็ก ๆ แห้งสบาย", "A nappy keeps a baby dry and comfy."],
  babybottle: ["ขวดนมมีจุกนิ่ม ๆ ให้น้องดูดนม", "A baby bottle has a soft teat for the baby to drink from."]
});
})();
