
(function(){
const BUDGET = {small: 800, hero: 5000, set: 8000, building: 12000};
const FAM = {mk: '🛒 market', ki: '🏺 kitchen + jars', gd: '🎋 garden + fences'};
const PALS = {
  island1: {wood: '#8A6448', woodDry: '#9C7B5C', woodDark: '#6B4C37', bamboo: '#B5A366', bambooGreen: '#8E9A55', clay: '#A8704F', clayDark: '#7E5038', glaze: '#6E4632', tile: '#A55F4A',
    stone: '#9A938A', rope: '#C4AE84', cloth: '#8C3A2B', red: '#8E2A1E', gold: '#D9AE3A', bandGold: '#B8923A', leaf: '#5E9440', leafDark: '#3F6E33', leafPale: '#7FA04A', flower: '#C2547E', flower2: '#D9789A',
    cream: '#EDE3CC', soil: '#6E5440', ash: '#7A6E62', coal: '#5A4535', mat: '#C8AE76', mat2: '#A3854F', fruitA: '#CC9A46', fruitB: '#7E9E45', fruitC: '#A9423A', banana: '#C9BC4E', paper: '#FFC27A', water: '#2F4A3C', nail: '#4A423C'}};
PALS.island2 = Object.assign({}, PALS.island1, {wood: '#7C6A58', woodDry: '#93806C', tile: '#6F7F86', cloth: '#3E6E8E', red: '#2F5E7A', gold: '#C9B27A', glaze: '#4D5E5A'});   /* a cooler coast island: same recipes, new paint */

function make(K){
  const T = K.T, D = Math.PI / 180, M0 = K.M;
  const rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash3 = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };
  const V2 = p => new T.Vector2(Math.max(0, p[0]), p[1]);
  /* ---------- 🧰 shapes ---------- */
  const bev = (w, h, d, r) => { r = Math.min(r || Math.min(w, h, d) * 0.2, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002); const b = r * 0.6, s = new T.Shape(), a = w / 2 - b, c = h / 2 - b, rr = Math.max(0.001, Math.min(a, c) * 0.3);
    s.moveTo(-a + rr, -c); s.lineTo(a - rr, -c); s.quadraticCurveTo(a, -c, a, -c + rr); s.lineTo(a, c - rr); s.quadraticCurveTo(a, c, a - rr, c); s.lineTo(-a + rr, c); s.quadraticCurveTo(-a, c, -a, c - rr); s.lineTo(-a, -c + rr); s.quadraticCurveTo(-a, -c, -a + rr, -c);
    const g = new T.ExtrudeGeometry(s, {depth: Math.max(0.002, d - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 2}); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
  const lathe = (prof, seg, sub) => { seg = seg || 16; sub = sub || 2; const v = prof.map(V2), ax0 = v[0].x === 0, ax1 = v[v.length - 1].x === 0, core = v.slice(ax0 ? 1 : 0, ax1 ? v.length - 1 : v.length), pts = [];
    if(ax0) pts.push(v[0]); new T.SplineCurve(core).getPoints((core.length - 1) * sub).forEach(p => pts.push(new T.Vector2(Math.max(0.0005, p.x), p.y))); if(ax1) pts.push(v[v.length - 1]);
    return new T.LatheGeometry(pts, seg); };
  const tube = (pts, r, seg, rad) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], p[1], p[2]))), seg || 12, r, rad || 6, false);
  const rod = (L, r, seg, taper) => { taper = taper == null ? 1 : taper; const e = Math.min(r * 0.4, L * 0.2); return new T.LatheGeometry([[0, 0], [r * 0.72, 0], [r, e], [r * taper, L - e], [r * taper * 0.72, L], [0, L]].map(V2), seg || 8); };
  const bamboo = (L, r, o) => { o = o || {}; const n = Math.max(2, Math.round(L / (o.gap || 0.32))), P = [[0, 0], [r * 0.96, 0]];
    for(let i = 1; i < n; i++){ const y = L * i / n; P.push([r, y - 0.04], [r * 1.15, y], [r, y + 0.04]); }
    P.push([r, L - 0.02], [r * 0.98, L], [r * 0.72, L], [r * 0.7, L - 0.04], [0, L - 0.04]); return new T.LatheGeometry(P.map(V2), o.seg || 8); };
  const merge = gs => { const ng = gs.map(g => g.index ? g.toNonIndexed() : g); const n = ng.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3); let o = 0;
    ng.forEach(g => { P.set(g.attributes.position.array, o * 3); o += g.attributes.position.count; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); return g; };
  const lash = (r, n, t) => { n = n || 2; t = t || 0.022; const gs = []; for(let i = 0; i < n; i++){ const g = new T.TorusGeometry(r + t * 0.55, t, 4, 10); g.rotateX(Math.PI / 2); g.translate(0, (i - (n - 1) / 2) * t * 1.7, 0); gs.push(g); } return n === 1 ? gs[0] : merge(gs); };
  const mound = (r, h, seg) => { const g = new T.SphereGeometry(r, seg || 12, 6, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, h / r, 1); return g; };
  const leaf = (L, W, droop) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(W * 0.75, L * 0.35, 0, L); s.quadraticCurveTo(-W * 0.75, L * 0.35, 0, 0);
    const g = new T.ExtrudeGeometry(s, {depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 3}); g.rotateX(Math.PI / 2);
    const p = g.attributes.position, dr = droop == null ? 0.3 : droop; for(let i = 0; i < p.count; i++){ const z = p.getZ(i), x = p.getX(i); p.setY(i, p.getY(i) - dr * z * z / L + Math.abs(x) * 0.25); } g.computeVertexNormals(); return g; };
  /* ---------- 🎨 colour ---------- */
  const tone = (hex, k) => { const c = new T.Color(hex); c.offsetHSL(0, 0, k || 0); return '#' + c.getHexString(); };
  const wear = (hex, o) => { o = o || {}; const base = new T.Color(hex), DAMP = new T.Color('#3E3226'), SUN = new T.Color('#F2E4C4'), MOSS = new T.Color('#4F6B2E'), SOOT = new T.Color('#2A2522'), TIDE = new T.Color('#5E6A5A'), c = new T.Color();
    const y0 = (o.y0 || 0) * BASES + BASEY, ks = 1 / BASES, foot = o.foot == null ? 0.18 : o.foot, top = o.top == null ? 0.22 : o.top, sp = o.speck == null ? 0.05 : o.speck, st = o.story, sh = o.storyH == null ? 0.3 : o.storyH;
    const bands = (o.bands || []).map(q => [q[0], q[1], new T.Color(q[2])]);
    return (x, y, z, nx, ny, nz) => { c.copy(base); const h = (y - y0) * ks; for(const q of bands) if(h >= q[0] && h <= q[1]) c.copy(q[2]);
      if(foot > 0 && h < foot) c.lerp(DAMP, 0.38 * Math.pow(1 - Math.max(0, h) / foot, 1.5));
      if(top > 0 && ny > 0.35) c.lerp(SUN, top * Math.min(1, (ny - 0.35) / 0.5));
      if(st === 'moss' && h < sh){ const m = (1 - h / sh) * Math.max(0, o.dir ? nx * o.dir[0] + nz * o.dir[1] : 1) * 0.5 * (0.6 + 0.8 * hash3(Math.round(x * 14), Math.round(y * 14), Math.round(z * 14))); c.lerp(MOSS, Math.min(0.55, m)); }
      if(st === 'soot' && h < sh) c.lerp(SOOT, 0.6 * (1 - h / sh));
      if(st === 'soottop' && h > sh) c.lerp(SOOT, Math.min(0.55, (h - sh) / 0.3));
      if(st === 'tide' && h < sh) c.lerp(TIDE, 0.35 * (h > sh * 0.8 ? 1.4 : 1));
      c.offsetHSL(0, 0, (hash3(Math.round(x * 9), Math.round(y * 9), Math.round(z * 9)) - 0.5) * sp); return c; }; };
  const guard = hex => { const c = new T.Color(hex), h = {}; c.getHSL(h); const why = []; if(h.s > 0.85 && h.l > 0.45) why.push('neon'); if(h.h > 0.03 && h.h < 0.1 && h.s > 0.75 && h.l > 0.4) why.push('pure orange'); if(h.l > 0.92) why.push('white'); return why; };
  const vary = seed => { const r = rng(seed); return {lean: () => (r() - 0.5) * 3 * D, size: () => 1 + (r() - 0.5) * 0.08, tone: () => (r() - 0.5) * 0.12, r}; };
  const GLOW = new T.MeshBasicMaterial({color: PALS.island1.paper}), WATER = new T.MeshBasicMaterial({color: PALS.island1.water, transparent: true, opacity: 0.88, depthWrite: false});
  /* ---------- 🗂️ the pool ---------- */
  const LIB = new Map();
  function add(code, meta, fn){ if(!/^[a-z]{2}-[a-z0-9]+$/.test(code)) throw new Error('ThreeProps: code must look like "ki-ong1"'); if(LIB.has(code)) throw new Error('ThreeProps: ' + code + ' is already in the pool');
    LIB.set(code, Object.assign({code, fam: code.slice(0, 2), kind: 'small', tags: '', story: '', by: '3dkit', fn}, meta)); return code; }
  function find(q){ const w = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); return [...LIB.values()].filter(m => w.every(t => (m.code + ' ' + m.name + ' ' + m.tags + ' ' + m.story).toLowerCase().includes(t))).map(m => m.code); }
  function palOf(p){ return Object.assign({}, PALS.island1, typeof p === 'string' ? PALS[p] : p || {}); }
  /* build one recipe into a builder b (base = matrix of this prop in the builder) */
  function into(code, b, base, o, extras){ const m = LIB.get(code); if(!m) throw new Error('ThreeProps: no "' + code + '" in the pool (PR.find)'); o = o || {};
    const x = {b, o, T, D, pal: palOf(o.pal), V: vary(o.seed == null ? 1 : o.seed), P: api, story: o.story === 'none' ? null : o.story,
      M: (...a) => base.clone().multiply(M0(...a)), mm: (a, c) => a.clone().multiply(c),
      on: part => !(o.parts && o.parts[part] === false), use: (c, at, o2) => into(c, b, at, Object.assign({pal: o.pal, seed: (o.seed || 1) * 7 + 3}, o2), extras),
      extra: (mesh, at) => { mesh.applyMatrix4(at); extras.push(mesh); return mesh; }, GLOW, WATER};
    const prev = [BASEY, BASES], e = base.elements; BASEY = e[13]; BASES = Math.hypot(e[4], e[5], e[6]) || 1; try { return m.fn(x) || {}; } finally { [BASEY, BASES] = prev; } }
  function make(code, o){ o = o || {}; const b = new K.Bld(), extras = [], g = new T.Group(); into(code, b, new T.Matrix4(), o, extras);
    const m = b.mesh(); g.add(m); extras.forEach(e => g.add(e)); if(K.ink) K.ink(g, true); if(o.size) g.scale.setScalar(o.size); g.name = code; g.userData.prop = code; g.userData.ops = b.ops; return g; }
  /* ✅ check: △ · floating parts (each part must touch the ground or another part, 1.5 cm slack) · size vs meta (±5 %) · budget */
  function check(code, o){ const g = typeof code === 'string' ? make(code, o) : code, meta = LIB.get(g.userData.prop) || {}, boxes = [];
    let tris = 0; g.traverse(n => { if(n.isMesh && n.parent === g) tris += (n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count) / 3; });
    (g.userData.ops || []).forEach((op, i) => { const geo = op[1].clone(); const mt = op[0] === 'split' ? op[4] : op[3]; if(mt) geo.applyMatrix4(mt); geo.computeBoundingBox(); boxes.push({i, box: geo.boundingBox, what: op[0]}); geo.dispose(); });
    g.children.slice(1).forEach(e => { e.geometry.computeBoundingBox(); boxes.push({i: 'extra', box: e.geometry.boundingBox.clone().applyMatrix4(e.matrix), what: 'extra'}); });
    const n = boxes.length, grounded = new Array(n).fill(false), q = [];
    boxes.forEach((p, i) => { if(p.box.min.y <= 0.015){ grounded[i] = true; q.push(i); } });
    const near = (a, c) => a.min.x <= c.max.x + 0.015 && c.min.x <= a.max.x + 0.015 && a.min.y <= c.max.y + 0.015 && c.min.y <= a.max.y + 0.015 && a.min.z <= c.max.z + 0.015 && c.min.z <= a.max.z + 0.015;
    while(q.length){ const i = q.pop(); for(let j = 0; j < n; j++) if(!grounded[j] && near(boxes[i].box, boxes[j].box)){ grounded[j] = true; q.push(j); } }
    const all = new T.Box3(); boxes.forEach(p => all.union(p.box)); const sz = all.getSize(new T.Vector3()), size = [sz.x, sz.z, sz.y].map(v => Math.round(v * 100) / 100);
    const sizeOk = !meta.size || meta.size.every((v, i) => Math.abs(size[i] / v - 1) <= 0.05), budget = BUDGET[meta.kind] || BUDGET.small, floating = boxes.filter((p, i) => !grounded[i]).map(p => p.i);
    return {code: g.userData.prop, tris: Math.round(tris), budget, parts: n, floating, size, sizeOk, ok: !floating.length && sizeOk && tris <= budget}; }
  function indexLines(o){ return [...LIB.values()].map(m => { const c = o && o.tris ? check(m.code) : null;
    return [m.code, m.name, m.tags, (c ? (c.tris / 1000).toFixed(1) + 'k' : '?') + ' ' + m.kind, (m.size || []).join('×') + ' m', m.story, 'code'].join(' · '); }); }
  const api = {bev, lathe, tube, rod, bamboo, lash, mound, leaf, merge, tone, wear, guard, vary, rng, PALS, PAL: PALS.island1, BUDGET, FAM, LIB, add, find, make, into, check, indexLines, GLOW, WATER, D};
  RECIPES.forEach(f => f(api));
  return api; }

/* ================= 🗂️ RECIPES — one FAMILY block each (mk · ki · gd …). A new family = a new block + a FAM line. ================= */
const RECIPES = [];

// 🗂️ FAMILY ki START — 🏺 kitchen + clay jars (Avateer Island 1: Grandma's kitchen corner, Thai river garden)
RECIPES.push(P => {
  const {lathe, rod, tube, wear, tone, mound, bev, leaf} = P;
  P.add('ki-ong1', {name: 'glazed water jar (โอ่ง) + dipper', tags: 'jar ong clay glaze water kitchen garden thai island1', kind: 'hero', size: [0.94, 0.78, 0.94], story: 'Grandma keeps rain water for the garden', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, st = x.story === undefined ? 'moss' : x.story;
    const prof = [[0, 0], [0.19, 0], [0.25, 0.03], [0.34, 0.17], [0.39, 0.36], [0.37, 0.54], [0.29, 0.67], [0.21, 0.73], [0.205, 0.765], [0.23, 0.79], [0.215, 0.815], [0.185, 0.8], [0.175, 0.75], [0.25, 0.66], [0.33, 0.5], [0.33, 0.3], [0.24, 0.14], [0.12, 0.09], [0, 0.09]];
    b.paintV(lathe(prof, 20, 2), wear(pal.glaze, {foot: 0.16, top: 0.12, speck: 0.03, story: st, storyH: 0.3, dir: [0, -1], bands: [[0.43, 0.48, pal.bandGold], [0.495, 0.51, pal.bandGold]]}), x.M());
    if(x.on('dipper')){ b.paintV(lathe([[0, 0], [0.05, 0.005], [0.075, 0.035], [0.08, 0.06], [0.07, 0.06], [0.065, 0.04], [0, 0.02]], 14, 2), wear('#5B4130', {foot: 0, top: 0.2}), x.M(0.17, 0.79, 0.1, 0.25, 0, -0.5));
      b.paintV(rod(0.38, 0.013, 6), wear(pal.woodDry, {foot: 0, top: 0.2}), x.M(0.19, 0.81, 0.11, 0, 0, -1.25)); }
    if(x.on('water')){ const w = new x.T.Mesh(new x.T.CircleGeometry(0.28, 20), x.WATER); w.renderOrder = -1; x.extra(w, x.M(0, 0.62, 0, -Math.PI / 2, 0, 0)); } });
  P.add('ki-cook1', {name: 'clay cooking pot (หม้อดิน) on a 3-stone hearth', tags: 'pot cook clay hearth fire stones soot kitchen thai island1', kind: 'hero', size: [0.46, 0.63, 0.57], story: 'soot from many suppers', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x;
    for(let i = 0; i < 3; i++){ const an = i / 3 * Math.PI * 2 + 0.3; b.paintV(bev(0.15, 0.16, 0.13, 0.05), wear(tone(pal.stone, V.tone()), {foot: 0.04, top: 0.1, story: 'soottop', storyH: 0.1}), x.M(Math.cos(an) * 0.16, 0.08, Math.sin(an) * 0.16, V.lean() * 3, an, V.lean() * 3)); }
    b.paintV(mound(0.2, 0.025, 10), wear(pal.ash, {foot: 0, top: 0, speck: 0.12}), x.M(0, -0.005, 0));
    if(x.on('wood')) for(const [dx, dz, ry] of [[-0.03, 0.05, 0.4], [0.05, -0.05, -0.5]]) b.paintV(rod(0.34, 0.025, 6), wear(pal.coal, {foot: 0, top: 0, story: 'soottop', storyH: 0}), x.M(dx, 0.03, dz, Math.PI / 2, ry, 0));
    const prof = [[0, 0], [0.09, 0.005], [0.18, 0.05], [0.23, 0.13], [0.22, 0.22], [0.17, 0.28], [0.175, 0.3], [0.2, 0.32], [0.185, 0.335], [0.155, 0.32], [0.15, 0.28], [0.19, 0.21], [0.19, 0.13], [0.12, 0.06], [0, 0.04]];
    b.paintV(lathe(prof, 18, 2), wear(pal.clay, {y0: 0.16, foot: 0, top: 0.18, story: 'soot', storyH: 0.17}), x.M(0, 0.16, 0));
    if(x.on('lid')) b.paintV(lathe([[0, 0], [0.17, 0], [0.16, 0.02], [0.06, 0.05], [0.04, 0.08], [0, 0.08]], 18, 2), wear(pal.clayDark, {foot: 0, top: 0.2}), x.M(0, 0.485, 0)); });
  P.add('ki-jug1', {name: 'small clay jug, rope handle', tags: 'jug clay water kitchen thai island1', kind: 'small', size: [0.3, 0.3, 0.43], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, prof = [[0, 0], [0.08, 0], [0.12, 0.03], [0.15, 0.12], [0.14, 0.21], [0.09, 0.27], [0.07, 0.32], [0.085, 0.35], [0.075, 0.36], [0.055, 0.34], [0.055, 0.3], [0, 0.3]];
    b.paintV(lathe(prof, 12, 2), wear(pal.clayDark, {foot: 0.1, top: 0.2}), x.M());
    if(x.on('handle')) b.paintV(tube([[0.065, 0.33, 0], [0, 0.42, 0], [-0.065, 0.33, 0]], 0.014, 8, 5), wear(pal.rope, {foot: 0, top: 0.1}), x.M()); });
  P.add('ki-bowls1', {name: 'stack of 3 clay bowls', tags: 'bowl clay stack kitchen island1', kind: 'small', size: [0.27, 0.27, 0.13], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b} = x, prof = [[0, 0], [0.07, 0], [0.1, 0.02], [0.13, 0.06], [0.135, 0.075], [0.12, 0.07], [0.09, 0.035], [0, 0.025]];
    [['#B98A62', 0, 1], ['#A9784F', 0.035, 0.92], ['#C29A6A', 0.068, 0.84]].forEach(([c, y, s]) => x.b.paintV(lathe(prof, 12, 1), wear(c, {foot: 0, top: 0.2}), x.M(0, y, 0, 0, 0, 0, s, s, s))); });
  P.add('ki-basil1', {name: 'clay planter with basil', tags: 'planter pot plant basil herb garden kitchen island1', kind: 'small', size: [0.34, 0.34, 0.27], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, prof = [[0, 0], [0.1, 0], [0.12, 0.02], [0.15, 0.18], [0.17, 0.2], [0.165, 0.215], [0.14, 0.21], [0.125, 0.2], [0, 0.18]];
    b.paintV(lathe(prof, 12, 1), wear(pal.clay, {foot: 0.08, top: 0.25, story: x.story === undefined ? 'moss' : x.story, storyH: 0.12}), x.M());
    b.paintV(mound(0.12, 0.03, 8), wear(pal.soil, {foot: 0, top: 0}), x.M(0, 0.17, 0));
    if(x.on('plant')) for(let i = 0; i < 5; i++){ const an = i * 2.6, r = 0.03 + (i % 3) * 0.025; b.add(leaf(0.09 + (i % 2) * 0.02, 0.06, 0.35), tone(pal.leaf, (i % 3 - 1) * 0.05), x.M(Math.cos(an) * r, 0.19 + (i % 3) * 0.03, Math.sin(an) * r, -0.55 + (i % 3) * 0.15, an + Math.PI / 2, 0)); } });
  P.add('ki-mat1', {name: 'woven mat, red edge stripes', tags: 'mat woven floor rug kitchen picnic island1', kind: 'small', size: [0.8, 0.55, 0.03], story: '', by: '3dkit 3d-pr1'}, x => {
    const {pal} = x, c1 = new x.T.Color(pal.mat), c2 = new x.T.Color(pal.mat2), c3 = new x.T.Color(pal.cloth);
    x.b.paint(new x.T.BoxGeometry(0.8, 0.03, 0.55, 16, 1, 1), (f, g) => { const p = g.attributes.position.array, i = f * 9, gx = Math.round(((p[i] + p[i + 3] + p[i + 6]) / 3 - x.M().elements[12]) / 0.05 + 8.5); return gx === 2 || gx === 13 ? c3 : gx % 2 ? c2 : c1; }, x.M(0, 0.015, 0)); });
  P.add('ki-corner1', {name: "Grandma's kitchen corner (jar · hearth pot · mat · jug · bowls · basil)", tags: 'set kitchen corner jar pot hearth mat garden thai island1', kind: 'set', size: [1.63, 1.43, 0.94], story: "Grandma's garden kitchen", by: '3dkit 3d-pr1'}, x => {
    x.use('ki-ong1', x.M(-0.55, 0, -0.15, 0, 0.3, 0)); x.use('ki-cook1', x.M(0.45, 0, 0.05)); x.use('ki-mat1', x.M(0.1, 0, 0.62));
    x.use('ki-jug1', x.M(-0.12, 0.03, 0.66, 0, 0.5, 0)); x.use('ki-bowls1', x.M(0.27, 0.03, 0.6)); x.use('ki-basil1', x.M(-0.65, 0, 0.6)); });
});
// 🗂️ FAMILY ki END

// 🗂️ FAMILY mk START — 🛒 market (Avateer Island 1 Landing: the market-boat dock)
RECIPES.push(P => {
  const {bev, rod, lash, wear, tone, tube, lathe, leaf} = P;
  P.add('mk-crate1', {name: 'fruit crate (mango · lime · rambutan)', tags: 'crate box fruit market wood island1', kind: 'small', size: [0.52, 0.44, 0.44], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x, ct = tone('#A9845A', V.tone() * 0.5), F = [[pal.fruitA, 0.075, 1.15], [pal.fruitB, 0.06, 1], [pal.fruitC, 0.065, 1]], k = x.o.fruit || 0;
    b.paintV(bev(0.5, 0.3, 0.4, 0.04), wear(ct, {foot: 0.06, top: 0.2}), x.M(0, 0.15, 0));
    for(const s of [-1, 1]) b.add(bev(0.52, 0.05, 0.04, 0.015), tone(ct, -0.1), x.M(0, 0.27, s * 0.2));
    for(const s of [-1, 1]) b.add(new x.T.SphereGeometry(0.016, 5, 3), pal.nail, x.M(s * 0.2, 0.17, 0.205));
    if(x.on('fruit')){ const [col, r, sy] = F[k % 3]; for(let i = 0; i < 4; i++) b.add(new x.T.SphereGeometry(r, 8, 5), tone(col, V.tone() * 0.6), x.M(-0.15 + (i % 3) * 0.15 + (i < 3 ? 0 : 0.075), 0.31 + (i < 3 ? 0 : 0.03), i < 3 ? -0.07 : 0.08, 0, 0, 0.3, 1, sy, 1));
      const [c2, r2] = F[(k + 1) % 3]; b.add(new x.T.SphereGeometry(r2, 8, 5), c2, x.M(0.12, 0.37, 0)); } });
  P.add('mk-stall1', {name: 'market stall, clay tile roof (fruit, bananas, lantern, sign, stool, jar)', tags: 'stall market shop booth roof tile fruit lantern village dock thai island1', kind: 'building', size: [3.59, 2.32, 2.46], story: 'the Landing dock market (market boats)', by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V, D} = x, PX = 1.0, PZ = 0.6, FOOT = 0.14, PLATE = 1.92, a = 26 * D, ta = Math.tan(a);
    [[-PX, -PZ], [PX, -PZ], [-PX, PZ], [PX, PZ]].forEach(([px, pz], i) => { const lx = V.lean(), lz = V.lean();
      b.paintV(bev(0.34, FOOT, 0.34, 0.05), wear(tone(pal.stone, V.tone()), {foot: 0.05, top: 0.15, story: 'moss', storyH: 0.14}), x.M(px, FOOT / 2, pz, 0, i * 0.4, 0));
      b.paintV(rod(PLATE - FOOT + 0.02, 0.085, 10, 0.88), wear(tone(pal.wood, V.tone()), {y0: FOOT, foot: 0.25, top: 0.1}), x.M(px, FOOT - 0.02, pz, lx, 0, lz));
      b.add(lash(0.08, 1, 0.026), pal.rope, x.M(px, 1.74, pz)); });
    for(const z of [-PZ, PZ]) b.paintV(bev(2.42, 0.12, 0.18, 0.045), wear(pal.woodDark, {foot: 0, top: 0.15}), x.M(0, PLATE, z, 0, 0, (z > 0 ? 0.4 : -0.3) * D));
    for(const px of [-PX, PX]) b.paintV(bev(0.17, 0.1, 1.42, 0.04), wear(pal.woodDark, {foot: 0, top: 0.15}), x.M(px, PLATE - 0.01, 0));
    const PT = PLATE + 0.06, L = 1.02 / Math.cos(a), t = 0.1;   /* roof slabs SIT on the plates (eave over-hang 0.4 m) · barrel tiles · ridge roll · king posts */
    for(const sd of [1, -1]){ const uz = 0.51, uy = PT + (PZ - uz) * ta, S = x.M(0, uy + t / 2 * Math.cos(a), sd * (uz + t / 2 * Math.sin(a)), sd * a, 0, 0), ROOF = tone(pal.tile, sd > 0 ? 0 : -0.02);
      b.paintV(bev(2.95, t, L, 0.04), wear(ROOF, {foot: 0, top: 0.18, story: 'moss', storyH: PT + 0.06, dir: [0, sd]}), S);
      for(let i = 0; i < 10; i++) b.paintV(rod(L - 0.02, 0.062, 7), wear(tone(ROOF, (i % 3 - 1) * 0.03), {foot: 0, top: 0.2, speck: 0.03, story: 'moss', storyH: PT + 0.1, dir: [0, sd]}), x.mm(S, K0M(-1.35 + i * 0.3, t / 2 + 0.01, -sd * (L / 2 - 0.01), sd * Math.PI / 2, 0, 0, 1, 1, 0.75))); }
    b.paintV(rod(3.05, 0.08, 12), wear(tone(pal.tile, -0.07), {foot: 0, top: 0.2}), x.M(-1.525, PT + PZ * ta + t / Math.cos(a) - 0.02, 0, 0, 0, -Math.PI / 2));
    for(const px of [-PX, PX]) b.add(rod(PZ * ta + 0.04, 0.045, 8), pal.woodDark, x.M(px, PLATE + 0.04, 0));
    for(const z of [0.34, 0.68]) b.paintV(bev(2.16, 0.1, 0.12, 0.03), wear(tone(pal.wood, -0.05), {foot: 0, top: 0.1}), x.M(0, 0.78, z));   /* counter: stringers nailed to the posts, planks that vary */
    for(let i = 0; i < 4; i++) b.paintV(bev(2.22, 0.07, 0.135, 0.025), wear(tone(pal.woodDry, V.tone()), {foot: 0, top: 0.25}), x.M((V.r() - 0.5) * 0.04, 0.865, 0.31 + i * 0.13, (V.r() - 0.5) * 1.2 * D, 0, (V.r() - 0.5) * D));
    for(const px of [-0.95, 0.95]) for(const z of [0.34, 0.68]) b.add(new x.T.SphereGeometry(0.018, 6, 4), pal.nail, x.M(px, 0.8, z + 0.065 * (z > 0.5 ? 1 : -1)));
    if(x.on('cloth')) b.paintV(bev(2.06, 0.6, 0.05, 0.025), wear(pal.cloth, {foot: 0.42, top: 0, bands: [[0.3, 0.36, pal.gold]]}), x.M(0, 0.53, 0.775, 2 * D, 0, 0));
    if(x.on('crates')){ x.use('mk-crate1', x.M(-0.5, 0.9, 0.5, 0, -4 * D, 0), {fruit: 0}); x.use('mk-crate1', x.M(0.28, 0.9, 0.46, 0, 5 * D, 0), {fruit: 2}); }
    if(x.on('bananas')){ b.add(tube([[-0.62, 1.87, PZ], [-0.62, 1.72, PZ + 0.02]], 0.012, 4, 4), pal.rope); b.add(rod(0.16, 0.025, 6), '#6B5A3A', x.M(-0.62, 1.56, PZ + 0.02));
      for(let i = 0; i < 6; i++){ const an = i / 6 * Math.PI * 2, y = 1.6 + (i % 2) * 0.06, dx = Math.cos(an), dz = Math.sin(an), c = [-0.62, PZ + 0.02];
        b.paintV(tube([[c[0] + dx * 0.03, y, c[1] + dz * 0.03], [c[0] + dx * 0.11, y - 0.04, c[1] + dz * 0.11], [c[0] + dx * 0.14, y + 0.08, c[1] + dz * 0.14]], 0.026, 6, 5), wear(pal.banana, {foot: 0, top: 0.15, speck: 0.08}), x.M()); } }
    if(x.on('lantern')){ const lz = PZ + 0.02; b.add(tube([[0.62, 1.87, PZ], [0.62, 1.73, lz]], 0.006, 3, 4), '#3A2B2B');
      b.add(lathe([[0, 0], [0.06, 0], [0.07, 0.02], [0, 0.025]], 12, 1), pal.red, x.M(0.62, 1.71, lz)); b.add(lathe([[0, 0], [0.07, 0], [0.06, 0.02], [0, 0.02]], 12, 1), pal.red, x.M(0.62, 1.46, lz));
      b.add(tube([[0.62, 1.46, lz], [0.62, 1.38, lz]], 0.01, 3, 4), pal.gold); b.add(new x.T.TorusGeometry(0.122, 0.007, 4, 16), '#B9873A', x.M(0.62, 1.59, lz, Math.PI / 2, 0, 0));
      x.extra(new x.T.Mesh(lathe([[0, 0], [0.07, 0], [0.13, 0.06], [0.145, 0.12], [0.125, 0.19], [0.07, 0.24], [0, 0.24]], 16, 3), x.GLOW), x.M(0.62, 1.47, lz)); }
    if(x.on('stool')){ b.paintV(bev(0.36, 0.06, 0.32, 0.025), wear(pal.woodDry, {foot: 0, top: 0.25}), x.M(0.3, 0.47, -0.15));
      for(const [px, pz] of [[0.16, -0.27], [0.44, -0.27], [0.16, -0.03], [0.44, -0.03]]) b.paintV(rod(0.45, 0.025, 6), wear(pal.wood, {foot: 0.1, top: 0}), x.M(px, 0, pz, (pz > -0.1 ? 4 : -4) * D, 0, (px > 0.3 ? -4 : 4) * D)); }
    if(x.on('sign')){ for(const s of [1, -1]) b.paintV(bev(0.5, 0.62, 0.04, 0.02), wear(pal.woodDry, {foot: 0.1, top: 0.2}), x.M(-1.55, 0.3, 1.0 + s * 0.11, s * -10 * D, 0.3, 0));
      b.add(bev(0.42, 0.42, 0.02, 0.01), pal.cream, x.M(-1.55, 0.33, 1.135, -10 * D, 0.3, 0)); b.add(new x.T.SphereGeometry(0.09, 12, 8), pal.fruitA, x.M(-1.54, 0.37, 1.16, -10 * D, 0.3, 0, 1, 1.2, 0.25)); b.add(leaf(0.06, 0.04, 0.1), pal.leaf, x.M(-1.52, 0.46, 1.17, -1.4, 0, 0.5)); }
    if(x.on('jar')) x.use('ki-ong1', x.M(1.55, 0, 0.95, 0, 0.7, 0, 0.62, 0.62, 0.62), {parts: {dipper: false}, story: 'none'}); });
});
// 🗂️ FAMILY mk END

// 🗂️ FAMILY gd START — 🎋 garden + fences (Avateer Island 1: Grandma's raised beds, สวนยกร่อง)
RECIPES.push(P => {
  const {bamboo, mound, wear, tone, bev, leaf, rod} = P;
  P.add('gd-bush1', {name: 'flowering bush (bougainvillea-ish)', tags: 'bush shrub flower plant garden island1', kind: 'small', size: [0.44, 0.4, 0.3], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b, pal} = x, V = x.V; for(let i = 0; i < 5; i++){ const an = i * 1.3, r = i ? 0.13 : 0;
      b.paintV(new x.T.SphereGeometry(0.16 * (i ? 0.85 : 1), 8, 5), wear(tone(i % 2 ? pal.leaf : pal.leafDark, V.tone() * 0.5), {foot: 0.08, top: 0.18, speck: 0.08}), x.M(Math.cos(an) * r, 0.12 + (i ? 0 : 0.06), Math.sin(an) * r * 0.6, 0, 0, 0, 1, 0.8, 1)); }
    if(x.on('flowers')) for(let i = 0; i < 6; i++){ const an = i * 1.05 + 0.3; b.add(new x.T.SphereGeometry(0.035, 6, 4), i % 2 ? pal.flower : pal.flower2, x.M(Math.cos(an) * 0.17, 0.2 + (i % 3) * 0.03, Math.sin(an) * 0.12 + 0.05)); } });
  P.add('gd-banana1', {name: 'young banana plant', tags: 'banana plant tree young garden thai island1', kind: 'small', size: [0.96, 0.9, 0.74], story: '', by: '3dkit 3d-pr1'}, x => {
    const {b} = x; b.paintV(rod(0.5, 0.055, 8, 0.75), wear('#7C8A48', {foot: 0.12, top: 0.1}), x.M());
    for(let i = 0; i < 4; i++){ const an = i * 1.7 + 0.4; b.add(leaf(0.62, 0.56, 0.32), tone('#6E9A45', (i % 2) * 0.04), x.M(Math.cos(an) * 0.02, 0.46, Math.sin(an) * 0.02, -0.7, an, 0)); }
    b.paintV(mound(0.12, 0.04, 8), wear(x.pal.soil, {foot: 0, top: 0.1}), x.M()); });
  P.add('gd-fence1', {name: 'bamboo fence 3 m, rope X-lashings (+ bushes, banana, grass, raised bed)', tags: 'fence bamboo garden bed rail lashing plants farm thai island1', kind: 'set', size: [3.3, 2.09, 1.34], story: "Grandma's raised-bed garden edge", by: '3dkit 3d-pr1'}, x => {
    const {b, pal, V} = x, PR = 0.065, RR = 0.045, RZ = PR + RR, xs = [-1.5, -0.5, 0.48, 1.5].map(v => v + (V.r() - 0.5) * 0.06);
    xs.forEach(px => { const h = 1.12 + (V.r() - 0.5) * 0.1; b.paintV(bamboo(h + 0.06, PR, {gap: 0.36}), wear(tone(pal.bamboo, V.tone() * 0.5), {foot: 0.22, top: 0.15, story: x.story === undefined ? 'moss' : x.story, storyH: 0.2}), x.M(px, -0.06, 0, V.lean(), 0, V.lean()));
      b.paintV(mound(0.15, 0.05, 10), wear(pal.soil, {foot: 0, top: 0.1}), x.M(px, 0, 0)); });
    for(const y of [0.42, 0.86]){ b.paintV(bamboo(3.3, RR, {gap: 0.55, seg: 8}), wear(tone(pal.bamboo, 0.02), {foot: 0, top: 0.2}), x.M(-1.65, y, RZ, 0, 0, -Math.PI / 2));
      xs.forEach(px => { for(const s of [1, -1]) b.add(new x.T.TorusGeometry(0.1, 0.016, 3, 10), pal.rope, x.mm(x.M(px, y, RZ * 0.45, 0, Math.PI / 2, 0), K0M(0, 0, 0, s * Math.PI / 4, 0, 0, 1, 1, 0.66))); }); }
    for(let k = 0; k < 3; k++){ const x0 = xs[k] + 0.2, x1 = xs[k + 1] - 0.2; for(let i = 0; i < 3; i++){ const h = 0.78 + V.r() * 0.2;
      b.paintV(bamboo(h + 0.04, 0.034, {gap: 0.32, seg: 7}), wear(tone(i % 2 ? pal.bamboo : pal.bambooGreen, V.tone() * 0.5), {foot: 0.18, top: 0.15}), x.M(x0 + (x1 - x0) * i / 2, -0.04, RZ - RR - 0.033, V.lean(), 0, V.lean())); } }
    if(x.on('bed')){ b.paintV(bev(3.0, 0.22, 0.7, 0.08), wear(pal.soil, {foot: 0.08, top: 0.08, speck: 0.1}), x.M(0, 0.06, -0.7));
      for(let i = 0; i < 7; i++) for(const s of [-1, 1]) b.add(leaf(0.15, 0.09, 0.25), tone(pal.leaf, (i % 2) * 0.05), x.M(-1.2 + i * 0.4, 0.16, -0.7, -0.7, s > 0 ? 0 : Math.PI, 0)); }
    if(x.on('plants')){ x.use('gd-bush1', x.M(-1.0, 0, 0.42), {seed: 5}); x.use('gd-bush1', x.M(1.05, 0, 0.4, 0, 0, 0, 0.85, 0.85, 0.85), {seed: 9}); x.use('gd-banana1', x.M(0.05, 0, 0.45));
      for(let i = 0; i < 6; i++){ const gx = -1.45 + i * 0.55 + (V.r() - 0.5) * 0.1, gz = 0.25 + V.r() * 0.35; for(let k = 0; k < 3; k++) b.add(leaf(0.17, 0.05, 0.12), tone(pal.leafPale, V.tone() * 0.5), x.M(gx, 0, gz, -1.15, k * 1.6 + i, 0)); } } });
});
// 🗂️ FAMILY gd END

let K0M = null, BASEY = 0, BASES = 1;   /* BASEY / BASES = ground height + scale of the prop being built (wear heights follow a prop put on a counter or scaled down) */   /* the kit's M() for frames inside a frame (set by make) */
window.ThreeProps = {version: '3d-pr2', make: K => { K0M = K.M; return make(K); }, PALS, BUDGET, FAM, RECIPES};
})();
