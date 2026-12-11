
(function(){
const BUDGET = {small: 800, hero: 5000, set: 8000, building: 12000};
const LOUD = {db: 1, pp: 1, fl: 1};   /* families that keep their game's own bright toy colours (colour guard skipped) */
const FAM = {gf: '⛳ golf clubs + bag (Nogshot looks)', fl: '🎯 Flingdom fair · range · dojo · Siege Yard', so: '🐙 Sortopus souvenirs', pp: '🏝️ Paintpult board pieces', db: '🎉 Dashboree party props', si: '🧺 Sortopus items (🔗 linked kit)', mk: '🛒 market', ki: '🏺 kitchen + jars', gd: '🎋 garden + fences', fm: '🌱 farm crops · beds · tools · fish', hs: '🏠 houses'};
const PALS = {
  island1: {wood: '#8A6448', woodDry: '#9C7B5C', woodDark: '#6B4C37', bamboo: '#B5A366', bambooGreen: '#8E9A55', clay: '#A8704F', clayDark: '#7E5038', glaze: '#6E4632', tile: '#A55F4A',
    stone: '#9A938A', rope: '#C4AE84', cloth: '#8C3A2B', red: '#8E2A1E', gold: '#D9AE3A', bandGold: '#B8923A', leaf: '#5E9440', leafDark: '#3F6E33', leafPale: '#7FA04A', flower: '#C2547E', flower2: '#D9789A',
    cream: '#EDE3CC', soil: '#6E5440', ash: '#7A6E62', coal: '#5A4535', mat: '#C8AE76', mat2: '#A3854F', fruitA: '#CC9A46', fruitB: '#7E9E45', fruitC: '#A9423A', banana: '#C9BC4E', paper: '#FFC27A', water: '#2F4A3C', nail: '#4A423C'}};
PALS.island2 = Object.assign({}, PALS.island1, {wood: '#7C6A58', woodDry: '#93806C', tile: '#6F7F86', cloth: '#3E6E8E', red: '#2F5E7A', gold: '#C9B27A', glaze: '#4D5E5A'});   /* a cooler coast island: same recipes, new paint */

let KK = null;
function make(K){ KK = K;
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
  /* 🧩 3d-pr3 frame(x): a moved-in game builder keeps its own M() / b.add(geo, col, M(…), jit) code — this maps its local frame into the pool builder; paint colours are worked out in the prop's own frame (a moved copy keeps its stripes) */
  const frame = x => { const base = x.M(), at = m => m ? x.mm(base, m) : base;
    return {add: (g, c, m, j) => x.b.add(g, c, at(m), j), paint: (g, fn, m) => { const gl = g.index ? g.toNonIndexed() : g.clone(); if(m) gl.applyMatrix4(m); const n = gl.attributes.position.count / 3, cols = [];
      for(let f = 0; f < n; f++) cols.push(fn(f, gl).clone()); gl.dispose(); x.b.paint(g, f => cols[Math.round(f)], at(m)); }}; };
  const G = {box: new T.BoxGeometry(1, 1, 1), cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6), cyl8: new T.CylinderGeometry(0.5, 0.5, 1, 8), cone4: new T.ConeGeometry(0.5, 1, 4), cone6: new T.ConeGeometry(0.5, 1, 6),
    ico0: new T.IcosahedronGeometry(0.5, 0), ico1: new T.IcosahedronGeometry(0.5, 1), pad: new T.CylinderGeometry(0.5, 0.5, 1, 6, 1, true), ring: new T.CylinderGeometry(0.5, 0.5, 1, 8, 1, true)};
  { const p = new T.Shape(); p.moveTo(-0.5, 0); p.lineTo(0.5, 0); p.lineTo(0, 1); p.lineTo(-0.5, 0); G.prism = new T.ExtrudeGeometry(p, {depth: 1, bevelEnabled: false}); G.prism.translate(0, 0, -0.5);
    G.cone5 = new T.ConeGeometry(0.5, 1, 5); G.oct = new T.OctahedronGeometry(0.5, 0); G.disc7 = new T.CylinderGeometry(0.5, 0.5, 1, 7); }   /* = ThreeKit's K.G shapes (+ open pad / ring = half the △) */
  const GLOW = new T.MeshBasicMaterial({color: PALS.island1.paper}), WATER = new T.MeshBasicMaterial({color: PALS.island1.water, transparent: true, opacity: 0.88, depthWrite: false});
  /* ---------- 🗂️ the pool ---------- */
  const LIB = new Map();
  function add(code, meta, fn){ if(!/^[a-z]{2}-[a-z0-9]+$/.test(code)) throw new Error('ThreeProps: code must look like "ki-ong1"'); if(LIB.has(code)) throw new Error('ThreeProps: ' + code + ' is already in the pool');
    LIB.set(code, Object.assign({code, fam: code.slice(0, 2), kind: 'small', tags: '', story: '', by: '3dkit', fn}, meta)); return code; }
  /* 🔗 3d-pr3 LINK (Aowu 22:10 "link big kits, move small ones"): a game kit that already builds its own items (make(id)) joins the pool with ONE index line per world — no code copied.
     PR.link(code, {name, tags, size, story, kit: 'SortopusItems', world: 'sea', file: 'SortopusItems_sea'}) · PR.make(code, {id, traits}) → the kit's own make (kit + file must be on the page) · PR.ids(code) → its item ids */
  function link(code, meta){ return add(code, Object.assign({kind: 'kit'}, meta), null); }
  function kitOf(m){ const L = window[m.kit]; if(!L) throw new Error('ThreeProps: ' + m.code + ' needs ' + m.kit + ' + ' + m.file + ' on the page'); if(L.use && !L._prK){ L.use(KK); L._prK = true; } return L; }
  function ids(code){ const m = LIB.get(code); if(!m || !m.kit) return []; const L = window[m.kit]; return L && L.ids ? L.ids(m.world) : []; }
  function find(q){ const w = String(q || '').toLowerCase().split(/\s+/).filter(Boolean); return [...LIB.values()].filter(m => w.every(t => (m.code + ' ' + m.name + ' ' + m.tags + ' ' + m.story + ' ' + ids(m.code).join(' ')).toLowerCase().includes(t))).map(m => m.code); }
  function palOf(p){ return Object.assign({}, PALS.island1, typeof p === 'string' ? PALS[p] : p || {}); }
  /* build one recipe into a builder b (base = matrix of this prop in the builder) */
  function into(code, b, base, o, extras){ const m = LIB.get(code); if(!m) throw new Error('ThreeProps: no "' + code + '" in the pool (PR.find)'); o = o || {};
    const x = {b, o, T, D, pal: palOf(o.pal), V: vary(o.seed == null ? 1 : o.seed), P: api, story: o.story === 'none' ? null : o.story,
      M: (...a) => base.clone().multiply(M0(...a)), mm: (a, c) => a.clone().multiply(c),
      on: part => !(o.parts && o.parts[part] === false), use: (c, at, o2) => into(c, b, at, Object.assign({pal: o.pal, seed: (o.seed || 1) * 7 + 3}, o2), extras),
      extra: (mesh, at) => { mesh.applyMatrix4(at); extras.push(mesh); return mesh; }, GLOW, WATER};
    const prev = [BASEY, BASES], e = base.elements; BASEY = e[13]; BASES = Math.hypot(e[4], e[5], e[6]) || 1; try { return m.fn(x) || {}; } finally { [BASEY, BASES] = prev; } }
  function make(code, o){ o = o || {}; const lm = LIB.get(code); if(lm && lm.kit){ const L = kitOf(lm), id = o.id || L.ids(lm.world)[0], g = L.make(id, o.traits); if(o.size) g.scale.multiplyScalar(o.size); g.userData.prop = code; return g; }
    const b = new K.Bld(), extras = [], g = new T.Group(), info = into(code, b, new T.Matrix4(), o, extras);
    const m = b.mesh(); g.add(m); extras.forEach(e => g.add(e)); if(K.ink) K.ink(g, true); if(o.size) g.scale.setScalar(o.size); g.name = code; g.userData.prop = code; g.userData.ops = b.ops; g.userData.info = info; return g; }   /* info = what the recipe returns (bed holes · rod tip · house steps), in the prop's own metres before size */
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
  function indexLines(o){ return [...LIB.values()].map(m => { if(m.kit){ const L = ids(m.code); return [m.code, m.name + ' ×' + L.length, m.tags + ' · ' + L.slice(0, 8).join(' ') + (L.length > 8 ? ' …' : ''), 'kit', (m.size || []).join('×') + ' m', m.story, 'link ' + m.file].join(' · '); }
    const c = o && o.tris ? check(m.code) : null;
    return [m.code, m.name, m.tags, (c ? (c.tris / 1000).toFixed(1) + 'k' : '?') + ' ' + m.kind, (m.size || []).join('×') + ' m', m.story, 'code'].join(' · '); }); }
  const api = {T, bev, lathe, tube, rod, bamboo, lash, mound, leaf, merge, tone, wear, guard, vary, rng, PALS, PAL: PALS.island1, BUDGET, FAM, LIB, add, find, make, into, check, indexLines, link, ids, frame, G, LOUD, GLOW, WATER, D};
  RECIPES.forEach(f => f(api));
  return api; }

/* ================= 🗂️ RECIPES — one FAMILY block each (mk · ki · gd …). A new family = a new block + a FAM line. ================= */
const RECIPES = [];

// 🗂️ FAMILY so START — 🐙 Sortopus souvenirs + the Memory Shelf (driftwood, Tide Pool Shop) · from 🐙 SortopusReopen sort-b4c (3d-pr3b; its own copy skips once FAM.so is here)
RECIPES.push(P => {
  const {bev, lathe, rod, tube, lash, wear, tone} = P;
  /* 🐚 Hermy's spare shell — a turban shell standing on its mouth side, 3 whorls, painted bands, a pale lip */
  P.add('so-shell1', {name: 'Hermy\'s spare shell (turban shell)', tags: 'shell hermit crab beach sea souvenir sortopus', kind: 'hero', size: [0.3, 0.3, 0.34], story: 'the hermit crab moves house all the time — this one is for your shelf', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, prof = [[0, 0], [0.11, 0], [0.145, 0.035], [0.15, 0.08], [0.125, 0.12], [0.13, 0.15], [0.115, 0.185], [0.085, 0.21], [0.09, 0.235], [0.065, 0.27], [0.035, 0.31], [0.012, 0.335], [0, 0.34]];
    b.paintV(lathe(prof, 16, 2), wear('#F0C58A', {foot: 0.05, top: 0.15, bands: [[0.1, 0.14, '#D98447'], [0.2, 0.235, '#D98447'], [0.29, 0.31, '#C9733E']]}), x.M());
    b.paintV(new T.SphereGeometry(0.07, 12, 8), wear('#F6DDB4', {foot: 0, top: 0.1}), x.M(0.0, 0.055, 0.115, 0, 0, 0, 1.2, 0.75, 0.55)); });
  /* 🧶 Moji's yarn ball — a round ball with 5 wraps going different ways + a loose strand the cat pulled out */
  P.add('so-yarn1', {name: 'Moji\'s yarn ball (wraps + loose strand)', tags: 'yarn ball wool cat laundry souvenir sortopus', kind: 'hero', size: [0.38, 0.3, 0.29], story: 'Granny Mali\'s cat Moji played with it on laundry day', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#C2547E', R0 = 0.14;
    b.paintV(new T.SphereGeometry(R0, 18, 12), wear(C, {foot: 0.12, top: 0.18}), x.M(0, R0, 0));
    [[0, 0, 0], [1.2, 0.3, 0], [0.4, 1.1, 0.6], [-0.9, 0.2, 1.3], [1.57, 0.9, 0.2]].forEach(([rx, ry, rz], i) => b.paintV(new T.TorusGeometry(R0 * 0.98, 0.011, 4, 26), wear(tone(C, i % 2 ? -0.07 : 0.05), {foot: 0, top: 0.12}), x.M(0, R0, 0, rx, ry, rz)));
    b.paintV(tube([[0.1, 0.06, 0.08], [0.17, 0.012, 0.11], [0.22, 0.012, 0.02], [0.21, 0.012, -0.06]], 0.012, 12, 5), wear(C, {foot: 0, top: 0.1}), x.M()); });
  /* 🪧 Nok's painted sign — a little board on a stick in a sand mound, painted by a kid: sun · hill · 3 colour stripes */
  P.add('so-sign1', {name: 'Nok\'s painted sign (board on a stick)', tags: 'sign board painted kid market souvenir sortopus', kind: 'small', size: [0.36, 0.21, 0.53], story: 'Nok painted it for Uncle Kaeng\'s market opening', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x;
    b.paintV(P.mound(0.07, 0.04, 10), wear('#D8BE8C', {foot: 0, top: 0.1}), x.M());
    b.paintV(rod(0.36, 0.018, 8), wear(pal.woodDry, {foot: 0.1, top: 0.1}), x.M(0, 0.0, 0));
    b.paintV(bev(0.36, 0.24, 0.035, 0.012), wear('#E9DDBF', {foot: 0, top: 0.1}), x.M(0, 0.41, 0.012));
    b.add(new T.CylinderGeometry(0.045, 0.045, 0.012, 14), '#D9AE3A', x.M(-0.1, 0.46, 0.034, Math.PI / 2, 0, 0));   /* the sun */
    b.add(new T.CylinderGeometry(0.11, 0.11, 0.012, 16, 1, false, 0, Math.PI), '#6E9A45', x.M(0.06, 0.33, 0.034, Math.PI / 2, 0, Math.PI / 2));   /* a hill (half disc) */
    ['#B5473A', '#3E6E8E', '#C9A43A'].forEach((c, i) => b.add(new T.BoxGeometry(0.13, 0.018, 0.008), c, x.M(0.09, 0.5 - i * 0.03, 0.034, 0, 0, (i - 1) * 0.12)));   /* 3 kid paint strokes, a bit crooked */
    b.paintV(lash(0.02, 2, 0.008), wear(pal.rope, {foot: 0, top: 0}), x.M(0, 0.3, 0)); });
  /* 🥁 Tik's drum — a round wooden drum, cream skin, rim rings, zig-zag cords, two sticks resting on top */
  P.add('so-drum1', {name: 'Tik\'s toy drum (with 2 sticks)', tags: 'drum toy music sticks toy room souvenir sortopus', kind: 'hero', size: [0.31, 0.31, 0.25], story: 'Tik drums Bobo to sleep in the toy room', by: 'sortopus sort-b4c'}, x => {
    const {b, T, pal} = x, H = 0.2;
    b.paintV(lathe([[0, 0], [0.12, 0], [0.135, 0.02], [0.142, 0.1], [0.135, 0.18], [0.13, H], [0, H]], 18, 2), wear('#B5473A', {foot: 0.08, top: 0.1}), x.M());
    b.add(new T.CylinderGeometry(0.131, 0.131, 0.012, 20), '#E9DDBF', x.M(0, H + 0.004, 0));
    [0.012, H - 0.004].forEach(y => b.add(new T.TorusGeometry(0.136, 0.012, 4, 22), '#D9AE3A', x.M(0, y, 0, Math.PI / 2, 0, 0)));
    const z = []; for(let i = 0; i <= 12; i++){ const a = i / 12 * Math.PI * 2, y = i % 2 ? 0.03 : H - 0.03; z.push([Math.cos(a) * 0.145, y, Math.sin(a) * 0.145]); } b.add(tube(z, 0.006, 48, 4), '#EDE3CC', x.M());
    [[0.05, 0.5], [-0.04, -0.4]].forEach(([dz, ry]) => b.paintV(rod(0.26, 0.012, 6, 0.8), wear(pal.woodDry, {foot: 0, top: 0.15}), x.M(-0.12, H + 0.022, dz, 0, ry, -Math.PI / 2 + 0.06))); });
  /* 🦴 Biscuit's bone — a chunky chew bone lying down (rod + 4 knobs) */
  P.add('so-bone1', {name: 'Biscuit\'s chew bone', tags: 'bone dog puppy chew moving day souvenir sortopus', kind: 'small', size: [0.38, 0.16, 0.09], story: 'Biscuit the puppy carried it to the new house', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, C = '#E3D3B0';
    b.paintV(rod(0.26, 0.032, 10), wear(C, {foot: 0, top: 0.15}), x.M(-0.13, 0.045, 0, 0, 0, -Math.PI / 2));
    [[-0.145, -0.035], [-0.145, 0.035], [0.145, -0.035], [0.145, 0.035]].forEach(([px, pz]) => b.paintV(new T.SphereGeometry(0.047, 12, 8), wear(tone(C, -0.02), {foot: 0, top: 0.2}), x.M(px, 0.047, pz))); });
  /* 🔩 Zippo's spare bolt — standing on its hex head, threads, a nut halfway up, one yellow paint dab (the dock's colour) */
  P.add('so-bolt1', {name: 'Zippo\'s spare bolt + nut', tags: 'bolt nut metal robot space dock souvenir sortopus', kind: 'small', size: [0.15, 0.16, 0.29], story: 'Zippo the robot keeps a spare bolt for Captain Dao\'s rocket', by: 'sortopus sort-b4c'}, x => {
    const {b, T} = x, ST = '#8E99A6';
    b.paintV(new T.CylinderGeometry(0.075, 0.08, 0.055, 6), wear(ST, {foot: 0.2, top: 0.25}), x.M(0, 0.0275, 0));
    b.paintV(rod(0.24, 0.03, 10), wear(tone(ST, 0.05), {foot: 0, top: 0.2}), x.M(0, 0.05, 0));
    for(let i = 0; i < 6; i++) b.add(new T.TorusGeometry(0.031, 0.006, 3, 12), tone(ST, -0.06), x.M(0, 0.17 + i * 0.018, 0, Math.PI / 2, 0, 0));
    b.paintV(new T.CylinderGeometry(0.052, 0.052, 0.04, 6), wear('#7D8894', {foot: 0, top: 0.2}), x.M(0, 0.12, 0, 0, 0.3, 0));
    b.add(new T.SphereGeometry(0.022, 8, 6), '#D9B23A', x.M(0.055, 0.035, 0.03, 0, 0, 0, 1, 0.5, 1)); });
  /* 🗄️ the Memory Shelf — driftwood the storm washed up, 3 × 2 cubbies, rope-lashed corners, a paper name tag under each cubby */
  P.add('so-memshelf1', {name: 'Memory Shelf (driftwood, 3 × 2 cubbies)', tags: 'shelf cubby driftwood beach shop memory souvenir sortopus set', kind: 'set', size: [2.2, 0.48, 1.56], story: 'built from storm driftwood; one cubby per friend of the journey', by: 'sortopus sort-b4c'}, x => {
    const {b, V, pal} = x, W = 2.2, D = 0.48, H = 1.56, DW = '#9C8B76', DW2 = '#8A7A66';
    [-1, 1].forEach(s => b.paintV(bev(0.1, H, D, 0.03), wear(tone(DW, V.tone() * 0.5), {foot: 0.15, top: 0.25, story: 'tide', storyH: 0.25}), x.M(s * (W / 2 - 0.05), H / 2, 0, 0, 0, V.lean() * 0.3)));
    [[0.035, 0.07], [0.74, 0.07], [H - 0.04, 0.08]].forEach(([y, t], i) => b.paintV(bev(W, t, D, 0.025), wear(tone(i % 2 ? DW2 : DW, V.tone() * 0.4), {foot: 0, top: 0.3, story: i ? null : 'tide', storyH: 0.08}), x.M(0, y, 0)));
    [0.075, 0.775].forEach(y => [-0.35, 0.35].forEach(dx => b.paintV(bev(0.06, 0.665, D - 0.04, 0.02), wear(DW2, {foot: 0, top: 0.2}), x.M(dx, y + 0.3325, -0.01))));
    b.paintV(bev(W - 0.1, H - 0.06, 0.03, 0.01), wear(tone(DW2, -0.06), {foot: 0.1, top: 0}), x.M(0, H / 2, -D / 2 + 0.02));
    [-1, 1].forEach(s => [0.74, H - 0.04].forEach(y => b.paintV(lash(0.06, 2, 0.016), wear(pal.rope, {foot: 0, top: 0}), x.M(s * (W / 2 - 0.05), y, 0, 0, 0, Math.PI / 2))));
    [0.0, 0.705].forEach(y => [-0.7, 0, 0.7].forEach(dx => b.add(new x.T.BoxGeometry(0.22, 0.06, 0.01), '#E9DDBF', x.M(dx, y + 0.035, D / 2 + 0.006)))); });
});
// 🗂️ FAMILY so END

// 🗂️ FAMILY si START — 🧺 Sortopus items: 🔗 LINKED (the 🧊 Sortopus Items chat owns SortopusItems.html + _<world> parts; nothing copied). PR.make('si-sea', {id: 'pail', traits: {colour: 'blue'}}) · PR.ids('si-sea')
RECIPES.push(P => {
  const W = (w, file, name, tags, story) => P.link('si-' + w, {name, tags: tags + ' sortopus', size: [1, 1, 1], story, kit: 'SortopusItems', world: w, file, by: '🧊 Sortopus Items (linked, 3d-pr3)'});
  W('sea', 'SortopusItems_sea', '🌊 beach + tide-pool items, trash, shells', 'beach sea shell toy trash bottle can', 'Tide Pool Shop');
  W('laundry', 'SortopusItems_laundry', '👕 clothes, socks + laundry targets', 'laundry clothes sock shirt cloth', 'wash day');
  W('market', 'SortopusItems_market', '🛒 market food, jars + daily things (_daily too)', 'market food fruit shop daily kitchen', 'the market shelf');
  W('toys', 'SortopusItems_toys', '🧸 toys: blocks, car, doll, teddy, puzzles', 'toy block car doll teddy puzzle', 'the toy box');
  W('home', 'SortopusItems_home', '🏠 home things: kettle, book, hammer, specs', 'home kettle book tool room', 'tidy the house');
  W('space', 'SortopusItems_space', '🚀 space cargo: crates, fuel, food pouch, moon rock', 'space rocket cargo crate fuel moon', 'the Moon Base bay');
});
// 🗂️ FAMILY si END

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

// 🗂️ FAMILY fm START — 🌱 farm: crops × 5 stages · raised beds + ditches · watering can · fishing rod, float + snakehead (Avateer farm journey, Island 1: Grandma's river garden สวนยกร่อง · from 🧳 av-farm1c, Aowu OK 2026-12-11)
RECIPES.push(P => {
  const T = P.T, M = (...a) => K0M(...a), V = (x, y, z) => new T.Vector3(x, y, z), tone = (c, k) => '#' + new T.Color(c).multiplyScalar(k).getHexString();   /* farm tone = × brightness */
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const G = P.G;
  const A = P.frame;
  const STAGES = ['seed', 'sprout', 'young', 'flower', 'ripe'], CROP = {chili: {tag: '#C8402E'}, corn: {tag: '#D9AE3A'}, melon: {tag: '#4E9A48'}};
  const BED_W = 0.74, BED_H = 0.17, DITCH_W = 0.34, HOLE = 0.82, CHILI_H = 0.46, CORN_H = 1.3, MELON_R = 0.2;
  const SOIL = '#6A4630', SOIL_TOP = '#7A5236', SOIL_DK = '#4E3222', WATER = '#5F7E55', WATER_LIP = '#5E5036', BAMBOO = '#C9B46E', BAMBOO_DK = '#A38E48', ROPE = '#B89A62';
  const LEAF = ['#4E9E3C', '#5AAA44', '#468F36'], STEM = '#5C8A34';
  const smooth = (pts, n) => { const out = []; for(let i = 0; i < pts.length - 1; i++){ const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];   /* Catmull-Rom = no straight lines between keys */
      for(let k = 0; k < n; k++){ const t = k / n, t2 = t * t, t3 = t2 * t; out.push(new T.Vector2(...[0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)))); } }
    const l = pts[pts.length - 1]; out.push(new T.Vector2(Math.max(0, l[0]), l[1])); out.forEach(v => v.x = Math.max(0.0005, v.x)); return out; };
  const lathe = (prof, seg, n) => new T.LatheGeometry(smooth(prof, n || 3), seg || 24);
  const tube = (pts, r, seg) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), Math.max(4, pts.length * 3), r, seg || 6, false);
  /* a leaf blade: pointed ellipse, folded on the midrib, drooping along its length, top + under faces (seen from both sides) · grows along +x from (0,0,0) */
  function leafGeo(L, W, droop, fold, shape){ const nl = 9, pos = [], idx = [];
    for(let i = 0; i <= nl; i++){ const u = i / nl, w = W * (shape === 'strap' ? Math.min(1, u * 6) * (1 - u * u * 0.85) : Math.sin(Math.PI * Math.pow(u, 0.8)) * (1 - 0.15 * u)), x = L * u, y = -droop * L * u * u;
      for(const s of [-1, 0, 1]) pos.push(x, y + (s ? -fold * w : 0), s * w / 2); }
    for(let i = 0; i < nl; i++) for(let s = 0; s < 2; s++){ const a = i * 3 + s, b = a + 1, c = a + 3, d = a + 4; idx.push(a, c, b, b, c, d); }
    const top = new T.BufferGeometry(); top.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); top.setIndex(idx);
    const under = top.clone(); under.translate(0, -0.005, 0); under.setIndex(idx.slice().reverse());   /* reversed winding = the back face */
    return [top, under]; }
  const addLeaf = (b, col, x, y, z, ang, tilt, L, W, droop, fold, shape) => { for(const g of leafGeo(L, W, droop, fold, shape)) b.add(g, col, M(x, y, z, 0, -ang, tilt)); };
  /* a 5-petal flower (flat shape, both faces) — cheaper and rounder than 5 balls */
  function flowerGeo(r){ const sh = new T.Shape(); for(let p = 0; p < 5; p++){ const a0 = p / 5 * 6.283, a1 = (p + 0.5) / 5 * 6.283, a2 = (p + 1) / 5 * 6.283;
      if(!p) sh.moveTo(Math.cos(a0) * r * 0.3, Math.sin(a0) * r * 0.3); sh.quadraticCurveTo(Math.cos(a1) * r * 1.5, Math.sin(a1) * r * 1.5, Math.cos(a2) * r * 0.3, Math.sin(a2) * r * 0.3); }
    const g = new T.ShapeGeometry(sh, 4); g.rotateX(-Math.PI / 2); const u = g.clone(); u.translate(0, -0.003, 0); u.setIndex(Array.from(g.index.array).reverse()); return [g, u]; }
  const addFlower = (b, col, eye, x, y, z, r, tilt) => { for(const g of flowerGeo(r)) b.add(g, col, M(x, y, z, tilt || 0, 0, 0)); b.add(G.ico0, eye, M(x, y + 0.004, z, 0, 0, 0, r * 0.35)); };
  /* bend a y-up geometry around z (chili curl) */
  const bend = (g, k) => { const p = g.attributes.position; for(let i = 0; i < p.count; i++){ const y = p.getY(i), x = p.getX(i); p.setX(i, x + k * y * y); } p.needsUpdate = true; return g; };
  /* soil mound (rule 21): a squashed smooth dome, half sunk */
  const mound = (b, x, y0, z, r, h, col) => b.add(lathe([[r, -h * 0.4], [r * 0.85, h * 0.15], [r * 0.5, h * 0.48], [0, h * 0.55]], 16, 2), col || SOIL_TOP, M(x, y0, z), 0.04);
  /* bamboo pole: tube with node rings (nothing identical: tone + lean per pole) */
  function bambooPole(b, a, c, r, R, rs){ const tn = 0.9 + R() * 0.18, col = tone(BAMBOO, tn);
    b.add(tube([a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 + 0.004, (a[2] + c[2]) / 2], c], r, rs || (r > 0.02 ? 8 : 6)), col);
    const L = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), n = Math.max(1, Math.floor(L / 0.32));
    for(let k = 1; k <= n; k++){ const u = k / (n + 1) + (R() - 0.5) * 0.04, q = [0, 1, 2].map(j => a[j] + (c[j] - a[j]) * u), d = V(c[0] - a[0], c[1] - a[1], c[2] - a[2]).normalize();
      const m = new T.Matrix4().compose(V(...q), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), V(r * 2.25, 0.018, r * 2.25)); b.add(G.ring, tone(BAMBOO_DK, tn), m); } }
  const lash = (b, x, y, z, ry, r) => { for(let k = 0; k < 2; k++) b.add(new T.TorusGeometry(r, 0.009, 3, 8), tone(ROPE, 0.92 + k * 0.06), M(x + (k - 0.5) * 0.02, y, z, 0, ry + Math.PI / 2, 0)); };
  function plant(b, crop, st, y0, R){ const s = STAGES.indexOf(st), lc = () => LEAF[Math.floor(R() * 3)];
    mound(b, 0, y0, 0, 0.17 + R() * 0.03, 0.06);
    if(s === 0){   /* 🌰 seed in a little dip + Grandma's bamboo marker with the seed packet */
      b.add(lathe([[0.03, 0], [0.034, 0.02], [0.02, 0.035], [0, 0.04]], 10, 2), crop === 'melon' ? '#2E2620' : crop === 'corn' ? '#E9C45A' : '#EFDDB0', M(0.01, y0 + 0.04, 0.01, 0.5, 0, 0.3, 1.3, 1.3, 1.3));
      bambooPole(b, [0.13, y0 - 0.05, -0.07], [0.13 + (R() - 0.5) * 0.03, y0 + 0.42, -0.07], 0.016, R);
      b.add(G.box, '#EDE2C2', M(0.13, y0 + 0.34, -0.05, 0, 0.25, 0, 0.19, 0.16, 0.01)); b.add(G.box, CROP[crop].tag, M(0.13, y0 + 0.34, -0.044, 0, 0.25, 0, 0.13, 0.1, 0.01)); return; }
    if(s === 1){   /* 🌱 a curved stem + two round seed-leaves */
      b.add(tube([[0, y0, 0], [0.015, y0 + 0.09, 0], [0, y0 + 0.19, 0.005]], 0.016, 6), STEM);
      for(const sd of [-1, 1]) addLeaf(b, '#79C24C', 0, y0 + 0.19, 0, sd > 0 ? 0 : Math.PI, 0.25, 0.14, 0.11, 0.4, 0.15);
      return; }
    if(crop === 'chili'){   /* 🌶️ พริก: woody stem, a round bush of pointed leaves · flower = small white stars · ripe = curled red pods (a few still green) */
      const h = s === 2 ? CHILI_H * 0.5 : CHILI_H * (0.92 + R() * 0.12), nb = s === 2 ? 3 : 5;
      b.add(tube([[0, y0, 0], [0.01, y0 + h * 0.4, 0], [-0.005, y0 + h * 0.75, 0.01]], 0.016, 6), '#6E7A3A');
      for(let k = 0; k < nb; k++){ const a = k / nb * 6.283 + R() * 0.5, yb = y0 + h * (0.35 + 0.4 * k / nb), bx = Math.cos(a) * h * 0.32, bz = Math.sin(a) * h * 0.32;
        b.add(tube([[0, yb - 0.04, 0], [bx * 0.5, yb + 0.02, bz * 0.5], [bx, yb + 0.07, bz]], 0.008, 5), STEM);
        for(let l = 0; l < 4; l++){ const la = a + (l - 1.5) * 0.9 + R() * 0.3; addLeaf(b, lc(), bx, yb + 0.07, bz, la, 0.25 + R() * 0.3, 0.12 + R() * 0.03, 0.05, 0.35, 0.18); } }
      for(let l = 0; l < 5; l++){ const la = l / 5 * 6.283; addLeaf(b, lc(), 0, y0 + h * 0.92, 0, la, 0.6, 0.11, 0.05, 0.3, 0.18); }
      if(s === 3) for(let k = 0; k < 7; k++){ const a = k * 0.9 + R(), r = h * (0.2 + R() * 0.16), fy = y0 + h * (0.55 + R() * 0.35), fx = Math.cos(a) * r, fz = Math.sin(a) * r;
        addFlower(b, '#F2ECDC', '#D9C46A', fx, fy, fz, 0.02, (R() - 0.5) * 0.6); b.add(tube([[fx, fy - 0.005, fz], [fx * 0.6, fy - 0.04, fz * 0.6], [fx * 0.25, fy - 0.07, fz * 0.25]], 0.004, 4), STEM); }   /* 3d-pr3: stalk to the stem */
      if(s === 4) for(let k = 0; k < 9; k++){ const a = k * 0.72 + R() * 0.3, r = h * (0.22 + R() * 0.15), py = y0 + h * (0.5 + R() * 0.3), px = Math.cos(a) * r, pz = Math.sin(a) * r, red = k % 4 !== 2, L = 0.11 + R() * 0.03;
        const pod = bend(lathe([[0, -L], [0.012, -L * 0.8], [0.022, -L * 0.4], [0.025, -0.01], [0.012, 0.004], [0, 0.006]], 6, 2), 1.2 + R());
        b.add(pod, red ? (R() > 0.5 ? '#D42A1E' : '#C21E18') : '#5A9A30', M(px, py, pz, (R() - 0.5) * 0.4, a, 0.25));
        b.add(lathe([[0.018, 0], [0.02, 0.008], [0.006, 0.016], [0, 0.02]], 7, 2), '#4D7A2A', M(px, py, pz, 0, a, 0)); b.add(tube([[px, py + 0.015, pz], [px * 0.9, py + 0.04, pz * 0.9]], 0.004, 4), '#4D7A2A'); }
      return; }
    if(crop === 'corn'){   /* 🌽 ข้าวโพด: tapered stalk with nodes, long strap leaves that arch + droop, tassel on top, 2 ears in husks with brown silk */
      const h = s === 2 ? CORN_H * 0.38 : CORN_H * (0.94 + R() * 0.1);
      b.add(lathe([[0.034, 0], [0.03, h * 0.3], [0.024, h * 0.7], [0.012, h]], 9, 2), '#78A83E', M(0, y0, 0));
      for(let k = 1; k < 5; k++) b.add(lathe([[0.034 - k * 0.004, -0.012], [0.04 - k * 0.004, 0], [0.034 - k * 0.004, 0.012]], 9, 1), '#6A9636', M(0, y0 + h * k / 5.5, 0));
      const nl = s === 2 ? 4 : 9; for(let k = 0; k < nl; k++){ const a = k * 2.4 + R() * 0.4, yy = y0 + h * (0.1 + 0.75 * k / nl), L = (s === 2 ? 0.34 : 0.62) * (1.05 - 0.4 * k / nl);
        addLeaf(b, lc(), Math.cos(a) * 0.02, yy, Math.sin(a) * 0.02, a, 0.85 - k * 0.03, L, 0.11, 1.0, 0.12, 'strap'); }
      if(s >= 3){ for(let k = 0; k < 9; k++){ const a = k / 9 * 6.283 + R() * 0.3, up = k === 0;
          b.add(tube(up ? [[0, y0 + h - 0.02, 0], [0, y0 + h + 0.14, 0], [0.01, y0 + h + 0.26, 0]] : [[0, y0 + h, 0], [Math.cos(a) * 0.05, y0 + h + 0.1, Math.sin(a) * 0.05], [Math.cos(a) * 0.12, y0 + h + 0.09, Math.sin(a) * 0.12]], 0.006, 4), '#C9A24E'); } }
      if(s === 4) for(const [a, yy] of [[0.5, 0.46], [3.5, 0.6]]){ const ex = Math.cos(a) * 0.05, ez = Math.sin(a) * 0.05, ey = y0 + h * yy, tl = 0.45;
        b.add(lathe([[0, 0], [0.04, 0.03], [0.048, 0.1], [0.04, 0.17], [0.018, 0.21], [0, 0.22]], 14, 3), '#86B850', M(ex, ey, ez, Math.sin(a) * tl, 0, -Math.cos(a) * tl));
        for(let l = 0; l < 3; l++) addLeaf(b, '#9CC462', ex, ey + 0.02, ez, a + (l - 1) * 0.8, -1.15, 0.17, 0.05, -0.4, 0.2);   /* husk flaps wrap up the ear */
        const tip = [ex + Math.cos(a) * 0.09, ey + 0.2, ez + Math.sin(a) * 0.09]; b.add(lathe([[0.022, 0], [0.026, 0.03], [0.014, 0.06], [0, 0.065]], 10, 2), '#E0C04E', M(tip[0] - Math.cos(a) * 0.02, tip[1] - 0.04, tip[2] - Math.sin(a) * 0.02, Math.sin(a) * tl, 0, -Math.cos(a) * tl));
        for(let k = 0; k < 4; k++) b.add(tube([tip, [tip[0] + Math.cos(a + k) * 0.04, tip[1] + 0.05, tip[2] + Math.sin(a + k) * 0.04], [tip[0] + Math.cos(a + k) * 0.08, tip[1] + 0.03, tip[2] + Math.sin(a + k) * 0.08]], 0.004, 4), '#8A5A2E'); }
      return; }
    /* 🍉 แตงโม: a curling vine on the bed, 3-lobed leaves · flower = yellow 5-petal · ripe = a big striped melon on a rice-straw pad */
    const dir = R() > 0.5 ? 1 : -1, n = s === 2 ? 3 : 6, pts = [[0, y0 + 0.03, 0]];
    for(let k = 1; k <= n; k++) pts.push([dir * k * 0.085, y0 + 0.035, Math.sin(k * 1.4 + R()) * 0.09]);
    b.add(tube(pts, 0.011, 6), STEM);
    for(let k = 1; k <= n; k++){ const [vx, , vz] = pts[k], la = R() * 6.283; for(let l = -1; l <= 1; l++) addLeaf(b, lc(), vx, y0 + 0.05, vz, la + l * 0.75, -0.2, 0.1 - Math.abs(l) * 0.02, 0.07, 0.25, 0.12); }
    if(s === 3) for(const k of [2, 5]){ const [fx, , fz] = pts[Math.min(k, n)]; addFlower(b, '#E8C640', '#D08A2A', fx, y0 + 0.12, fz, 0.03, 0.3); b.add(tube([[fx, y0 + 0.035, fz], [fx + 0.01, y0 + 0.08, fz], [fx, y0 + 0.115, fz]], 0.005, 4), STEM); }   /* 3d-pr3: flower stalk off the vine */
    if(s === 4){ const mx = dir * 0.2, mz = 0.02, R0 = MELON_R * (0.95 + R() * 0.1);
      for(let k = 0; k < 14; k++){ const a = R() * 6.283, rr = R() * 0.2; b.add(G.box, '#D8C27A', M(mx + Math.cos(a) * rr, y0 + 0.012, mz + Math.sin(a) * rr * 0.75, 0, R() * 3, 0, 0.16, 0.008, 0.012)); }   /* straw pad keeps it off wet soil */
      const mel = lathe([[0, -R0 * 0.8], [R0 * 0.55, -R0 * 0.68], [R0 * 0.82, -R0 * 0.3], [R0 * 0.86, 0.1 * R0], [R0 * 0.7, R0 * 0.55], [R0 * 0.35, R0 * 0.78], [0, R0 * 0.82]], 28, 3);
      mel.rotateZ(Math.PI / 2); const cA = new T.Color('#2F6A2C'), cB = new T.Color('#7DBE5E');
      b.paint(mel, (f, g) => { const q = g.attributes.position.array, i = f * 9, cy = (q[i + 1] + q[i + 4] + q[i + 7]) / 3, cz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3, cx = (q[i] + q[i + 3] + q[i + 6]) / 3;
        const ang = Math.atan2(cz, cy), wav = Math.sin(cx * 38) * 0.12; return (Math.sin((ang + wav) * 7) > 0.1) ? cA : cB; }, M(mx, y0 + R0 * 0.74, mz, 0, 0.3, 0.06));   /* real watermelon: wavy dark stripes end to end */
      b.add(tube([[mx - R0 * 0.85, y0 + R0 * 0.8, mz], [mx - R0 * 1.0, y0 + R0 * 0.95, mz + 0.02], [mx - R0 * 1.15, y0 + R0 * 0.85, mz + 0.05]], 0.009, 5), '#6B7A2E'); }
  }

  P.blade = leafGeo; P.flower5 = flowerGeo; P.bend = bend; P.STAGES = STAGES;   /* 🧰 shared: 2-sided leaf blade (+ 'strap' = corn / grass) · 2-sided 5-petal flower · bend a y-up geometry around z */
  const stageOf = o => { const s = o.stage == null ? 4 : typeof o.stage === 'number' ? o.stage : STAGES.indexOf(o.stage); return STAGES[Math.max(0, Math.min(4, s < 0 ? 4 : s))]; };
  const crop = (code, c, name, tags, size, kind) => P.add(code, {name: name + ' (stage 0–4)', tags: tags + ' crop plant stage farm island1', kind, size, story: 'seed packet marker → harvest', by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => { plant(A(x), c, stageOf(x.o), 0, rnd(101 + (x.o.seed || 1) * 17)); return {stage: stageOf(x.o)}; });
  crop('fm-chili1', 'chili', 'chili bush พริก, red pods', 'chili pepper prik bush', [0.55, 0.57, 0.48], 'hero');
  crop('fm-corn1', 'corn', 'corn stalk ข้าวโพด, 2 ears', 'corn maize stalk tassel', [1.65, 1.61, 1.59], 'hero');
  crop('fm-melon1', 'melon', 'watermelon vine แตงโม', 'watermelon melon vine fruit', [0.69, 0.36, 0.34], 'hero');
  /* 🟫 raised beds: one crop per bed, 5 planting holes each (info.holes[bed][k] = [x, z] on the bed top, y = info.top), still green-brown ditch water between + bamboo edging on lashed stakes */
  P.add('fm-bed1', {name: 'raised beds ×3 + ditches, bamboo edging (info.holes)', tags: 'bed raised soil ditch water bamboo farm garden thai island1', kind: 'set', size: [4.56, 3.61, 0.33], story: "Grandma's river garden", by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => {
    const b = A(x), LB = x.o.len || 4.2, P2 = BED_W + DITCH_W, nB = x.o.beds || 3, R = rnd(4242 + (x.o.seed || 1) * 31);
    const sec = new T.Shape(); sec.moveTo(-BED_W / 2 - 0.04, -0.06); sec.lineTo(-BED_W / 2 - 0.02, BED_H * 0.55); sec.quadraticCurveTo(-BED_W / 2 + 0.02, BED_H, -BED_W / 2 + 0.12, BED_H);
    sec.lineTo(BED_W / 2 - 0.12, BED_H); sec.quadraticCurveTo(BED_W / 2 - 0.02, BED_H, BED_W / 2 + 0.02, BED_H * 0.55); sec.lineTo(BED_W / 2 + 0.04, -0.06); sec.lineTo(-BED_W / 2 - 0.04, -0.06);
    for(let d = 0; d <= nB; d++){ const z = (d - nB / 2) * P2, w = d === 0 || d === nB ? DITCH_W * 0.8 : DITCH_W;   /* 💧 ditch: muddy lip + still water + duckweed */
      b.add(G.box, WATER_LIP, M(0, 0.003, z, 0, 0, 0, LB + 0.36, 0.012, w + 0.1), 0.03); b.add(G.box, '#8A9A68', M(0, 0.01, z, 0, 0, 0, LB + 0.3, 0.008, w)); b.add(G.box, WATER, M(0, 0.013, z, 0, 0, 0, LB + 0.24, 0.008, w - 0.08));
      if(x.on('duckweed')) for(let k = 0; k < 9; k++) b.add(G.pad, k % 2 ? '#7FA846' : '#9BBE52', M((R() - 0.5) * LB, 0.0175, z + (R() - 0.5) * (w - 0.1), 0, 0, 0, 0.03 + R() * 0.03, 0.002, 0.03 + R() * 0.03)); }
    for(let i = 0; i < nB; i++){ const z = (i - (nB - 1) / 2) * P2, body = new T.ExtrudeGeometry(sec, {depth: LB, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 6});
      body.rotateY(Math.PI / 2); body.translate(-LB / 2, 0, 0); b.add(body, tone(SOIL, 0.94 + R() * 0.1), M(0, 0, z), 0.05);
      for(const tz of [-0.24, 0.24]) b.add(lathe([[0.02, -LB / 2], [0.024, 0], [0.02, LB / 2]], 6, 2), SOIL_DK, M(0, BED_H + 0.003, z + tz * BED_W, 0, 0, Math.PI / 2, 1, 1, 0.5));   /* two hoe lines */
      for(let k = 0; k < 10; k++) b.add(G.ico0, tone(SOIL_TOP, 0.9 + R() * 0.25), M((R() - 0.5) * (LB - 0.3), BED_H + 0.01, z + (R() - 0.5) * (BED_W - 0.25), R() * 3, R() * 3, 0, 0.035 + R() * 0.03, 0.02, 0.035 + R() * 0.03));   /* clods */
      if(x.on('edging')) for(const sd of [-1, 1]){ const ez = z + sd * (BED_W / 2 + 0.05), dy = (R() - 0.5) * 0.02;   /* 🎋 bamboo edging, sunk stakes + rope lashings */
        bambooPole(b, [-LB / 2 - 0.08, 0.1 + dy, ez], [LB / 2 + 0.08, 0.1 - dy, ez + (R() - 0.5) * 0.02], 0.036, R);
        for(const sx of [-0.45, 0, 0.45]){ const kx = sx * LB + (R() - 0.5) * 0.15; bambooPole(b, [kx, -0.08, ez + sd * 0.035], [kx + (R() - 0.5) * 0.02, 0.2, ez + sd * 0.035], 0.02, R, 5); lash(b, kx, 0.1, ez + sd * 0.02, 0, 0.04); } } }
    const holes = []; for(let i = 0; i < nB; i++){ const z = (i - (nB - 1) / 2) * P2; holes.push([0, 1, 2, 3, 4].map(k => [(k - 2) * HOLE * LB / 4.2, z])); }
    return {holes, top: BED_H - 0.005, pitch: P2}; });
  /* 🪣 watering can · 🎣 bamboo rod · float · 🐟 snakehead (ปลาช่อน) */
  P.add('fm-can1', {name: 'watering can (green tin, long spout)', tags: 'watering can water tool garden farm island1', kind: 'small', size: [0.18, 0.43, 0.28], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0, 0], [0.085, 0], [0.092, 0.05], [0.088, 0.15], [0.07, 0.19], [0, 0.2]], 14, 2), '#5E9A6E'); b.add(lathe([[0.09, 0.07], [0.094, 0.08], [0.09, 0.09]], 14, 1), '#47785A');
    b.add(tube([[0, 0.05, 0.07], [0, 0.14, 0.17], [0, 0.22, 0.27]], 0.016, 7), '#5E9A6E'); b.add(lathe([[0.018, 0], [0.04, 0.03], [0.042, 0.036], [0, 0.04]], 12, 2), '#47785A', M(0, 0.22, 0.27, 0.9, 0, 0));
    if(x.on('handle')) b.add(new T.TorusGeometry(0.075, 0.012, 6, 16, Math.PI), '#47785A', M(0, 0.18, -0.02, 0, Math.PI / 2, 0)); return {spout: [0, 0.24, 0.29]}; });
  P.add('fm-rod1', {name: 'bamboo fishing rod, rope grip (stands up, tip = +y)', tags: 'fishing rod bamboo pole tool fish island1', kind: 'small', size: [0.06, 0.06, 1.9], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0.022, 0], [0.018, 0.9], [0.008, 1.9]], 8, 2), '#C9B46E'); for(let k = 0; k < 6; k++){ const y = 0.22 + k * 0.3; b.add(G.cyl8, '#A38E48', M(0, y, 0, 0, 0, 0, 0.048 - y * 0.014, 0.018, 0.048 - y * 0.014)); }
    for(let k = 0; k < 3; k++) b.add(new T.TorusGeometry(0.026, 0.006, 5, 12), ROPE, M(0, 0.12 + k * 0.025, 0, Math.PI / 2, 0, 0)); return {tip: [0, 1.9, 0]}; });
  P.add('fm-float1', {name: 'fishing float (cream + red), sits on the water', tags: 'float bobber fishing fish water island1', kind: 'small', size: [0.08, 0.08, 0.17], story: '', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0, -0.05], [0.03, -0.035], [0.042, 0], [0.032, 0.03], [0, 0.045]], 16, 3), '#EDE6D6', M(0, 0.05, 0)); b.add(lathe([[0.042, 0], [0.034, 0.03], [0.012, 0.045], [0.008, 0.11], [0, 0.12]], 16, 2), '#D8322A', M(0, 0.05, 0)); return {waterline: 0.05}; });
  P.add('fm-fish1', {name: 'snakehead fish ปลาช่อน, lies along +z', tags: 'fish snakehead catch pond animal island1', kind: 'small', size: [0.12, 0.59, 0.18], story: 'the pond catch', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => {
    const b = A(x), L = 0.5, body = lathe([[0, 0], [0.05, 0.03], [0.07, 0.12], [0.072, 0.25], [0.058, 0.38], [0.036, 0.46], [0.03, 0.5]], 14, 3), Y = 0.065;
    body.rotateX(-Math.PI / 2); body.scale(0.85, 1, 1); const cBelly = new T.Color('#E3DCB8'), cDark = new T.Color('#33331E'), cBack = new T.Color('#6E6C3E');
    b.paint(body, (f, g) => { const q = g.attributes.position.array, i = f * 9, cy = (q[i + 1] + q[i + 4] + q[i + 7]) / 3 - Y, cz = (q[i + 2] + q[i + 5] + q[i + 8]) / 3; if(cy < -0.025) return cBelly; return (Math.sin(-cz * 40) > 0.55 && cy > 0) ? cDark : cBack; }, M(0, Y, L / 2));
    for(const sd of [-1, 1]) b.add(G.ico1, '#1C1C14', M(sd * 0.04, Y + 0.02, L / 2 - 0.06, 0, 0, 0, 0.012));
    for(const [top, z0, z1, hh] of [[1, 0.2, -0.2, 0.05], [-1, 0.05, -0.2, 0.04]]){ const sh = new T.Shape(); sh.moveTo(z0, 0); sh.quadraticCurveTo((z0 + z1) / 2, hh * 1.4, z1, hh * 0.6); sh.lineTo(z1, 0); sh.lineTo(z0, 0);
      const fg = new T.ShapeGeometry(sh, 6); fg.rotateY(-Math.PI / 2); if(top < 0) fg.scale(1, -1, 1); b.add(fg, '#4E4C2C', M(0.002, Y + top * 0.05, 0)); const fg2 = fg.clone(); fg2.scale(-1, 1, 1); b.add(fg2, '#4E4C2C', M(-0.002, Y + top * 0.05, 0)); }
    const ts = new T.Shape(); ts.moveTo(0, 0); ts.quadraticCurveTo(-0.08, 0.07, -0.1, 0); ts.quadraticCurveTo(-0.08, -0.07, 0, 0); const tg = new T.ShapeGeometry(ts, 8); tg.rotateY(-Math.PI / 2);
    b.add(tg, '#4E4C2C', M(0.002, Y, -L / 2 + 0.01)); const tg2 = tg.clone(); tg2.scale(-1, 1, 1); b.add(tg2, '#4E4C2C', M(-0.002, Y, -L / 2 + 0.01)); });
  /* 🏺 the dragon water jar (โอ่งมังกร, Ratchaburi) on a flat stone, coconut-shell ladle on the lid */
  P.add('fm-jar1', {name: 'dragon jar โอ่งมังกร on a stone, lid + ladle', tags: 'jar ong dragon water lid ladle clay farm thai island1', kind: 'hero', size: [0.76, 0.76, 0.9], story: 'rain water by the beds', by: '🧳 av-farm1c → 3dkit 3d-pr3'}, x => { const b = A(x);
    b.add(lathe([[0.32, 0], [0.34, 0.04], [0.33, 0.07], [0, 0.07]], 14, 2), '#8C8578', M(0, -0.03, 0), 0.05);
    b.add(lathe([[0.18, 0], [0.3, 0.12], [0.37, 0.32], [0.35, 0.5], [0.26, 0.64], [0.2, 0.7], [0.21, 0.73], [0, 0.73]], 24, 3), '#7A4A30', M(0, 0.04, 0), 0.03);
    b.add(lathe([[0.372, 0.3], [0.38, 0.34], [0.372, 0.38]], 24, 1), '#B5913E', M(0, 0.04, 0)); b.add(lathe([[0.31, 0.5], [0.318, 0.53], [0.3, 0.56]], 24, 1), '#B5913E', M(0, 0.04, 0));
    if(x.on('lid')){ b.add(lathe([[0.24, 0], [0.25, 0.02], [0.18, 0.05], [0, 0.06]], 24, 2), '#6E5A3E', M(0, 0.77, 0));
      if(x.on('ladle')){ b.add(lathe([[0.07, 0], [0.065, 0.035], [0.03, 0.05], [0, 0.052]], 14, 2), '#5A3E26', M(0.05, 0.83, 0.03, Math.PI, 0, 0)); b.add(tube([[0.05, 0.83, 0.03], [0.17, 0.85, -0.04], [0.26, 0.86, -0.09]], 0.008, 5), '#8A6A44'); } } });
});
// 🗂️ FAMILY fm END

// 🗂️ FAMILY hs START — 🏠 houses: chibi ruean thai on stilts (Avateer farm journey, Island 1 camps + Grandma's home · from 🧳 av-farm1c ruean.js, Aowu OK 2026-12-11)
RECIPES.push(P => {
  const T = P.T, M = (...a) => K0M(...a);
  const rnd = s => { s = (Math.abs(Math.round(s)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  /* one builder: local floor centre on y 0 … the stone feet sit on the ground · front (steps) = +z · o = {s, roof, wall, home, R} · returns {W, D, F, top, ridge, porchZ, stepsAt} */
  function ruean(x, o){ const base = x.M(), b = {add: (g, c, m, j) => x.b.add(g, c, m ? x.mm(base, m) : base, j)}, s = o.s || 1, R = o.R, home = !!o.home;
  const ROOF = o.roof || '#C8643A', ROOF_DK = shade(ROOF, 0.78), WALL = o.wall || '#C99260', WALL_DK = shade(WALL, 0.72), POST = '#6B4528', DECK = '#9A6A3E', DECK_DK = '#7E5430', GOLD = '#D9AE3A', TRIM = '#5A3820';
  function shade(h, k){ const c = new T.Color(h); c.multiplyScalar(k); return '#' + c.getHexString(); }
  const cyl = (r0, r1, h, n) => new T.CylinderGeometry(r0, r1, h, n || 10), box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const lathe = (pts, n) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n || 18);
  const tube = (pts, r, n) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), Math.max(6, pts.length * 4), r, n || 6, false);
  const W = (home ? 3.0 : 2.3) * s, D = (home ? 2.1 : 1.8) * s, F = (home ? 1.05 : 0.95) * s, WH = 1.15 * s, PORCH = (home ? 1.15 : 0.6) * s;
  /* 🪵 stilts on stone feet (nothing floats: posts go from the stone into the deck) */
  const px = home ? [-W / 2 + 0.12, -W / 6, W / 6, W / 2 - 0.12] : [-W / 2 + 0.12, 0, W / 2 - 0.12], pz = [-D / 2 + 0.12, D / 2 - 0.12, D / 2 + PORCH - 0.1];
  for(const x of px) for(const z of pz){ const jx = (R() - 0.5) * 0.03; b.add(cyl(0.075 * s, 0.09 * s, F + 0.05, 10), shade(POST, 0.92 + R() * 0.14), M(x + jx, F / 2 - 0.02, z));
    b.add(new T.IcosahedronGeometry(1, 1), '#A9A296', M(x + jx, 0.0, z, R(), R(), 0, 0.16 * s, 0.07, 0.16 * s)); }
  /* deck: room floor + porch (chan), plank lines on the porch */
  b.add(box(W + 0.16, 0.1, D + PORCH + 0.1), DECK, M(0, F, PORCH / 2), 0.02);
  for(let k = 1; k < 7; k++) b.add(box(W + 0.17, 0.006, 0.014), DECK_DK, M(0, F + 0.051, D / 2 + (k / 7) * PORCH));
  b.add(box(W + 0.22, 0.05, 0.06), TRIM, M(0, F - 0.06, D / 2 + PORCH + 0.03));   /* fascia */
  /* walls: lean in a little like a real ruean thai (frustum) + panel frames (fa pakon) */
  const lean = 0.94;
  const wall = new T.CylinderGeometry(Math.SQRT1_2 * lean, Math.SQRT1_2, 1, 4, 1); wall.rotateY(Math.PI / 4);
  b.add(wall, WALL, M(0, F + 0.05 + WH / 2, 0, 0, 0, 0, W, WH, D), 0.02);
  const nP = home ? 6 : 4; for(let k = 0; k <= nP; k++){ const x = -W / 2 + 0.06 + k * (W - 0.12) / nP, t = 1 - 0.5 * (1 - lean);
    b.add(box(0.05, WH, 0.03), WALL_DK, M(x * (0.5 + 0.5 * t), F + 0.05 + WH / 2, D / 2 * (0.5 + 0.5 * t) + 0.012, -(1 - lean) * 0.5 * D / WH, 0, 0)); }
  b.add(box(W + 0.02, 0.06, D + 0.02), WALL_DK, M(0, F + 0.09, 0));   /* sill band */
  /* front: door + windows with open shutters (dark inside, so they read at a glance) */
  const fz = D / 2 - 0.01;
  b.add(box(0.5 * s, 0.86 * s, 0.04), '#3A2418', M(home ? -W * 0.12 : 0, F + 0.05 + 0.43 * s, fz + 0.01)); b.add(box(0.6 * s, 0.07, 0.06), TRIM, M(home ? -W * 0.12 : 0, F + 0.05 + 0.9 * s, fz + 0.02));
  const wins = home ? [W * 0.26] : [-W * 0.3, W * 0.3];
  for(const x of wins){ const y = F + 0.05 + 0.62 * s; b.add(box(0.42 * s, 0.4 * s, 0.04), '#3A2418', M(x, y, fz + 0.01)); b.add(box(0.5 * s, 0.05, 0.08), TRIM, M(x, y - 0.23 * s, fz + 0.04));
    for(const sd of [-1, 1]) b.add(box(0.2 * s, 0.4 * s, 0.025), shade(WALL, 0.9), M(x + sd * 0.3 * s, y, fz + 0.1, 0, sd * 0.9, 0)); }
  if(home) b.add(box(0.42 * s, 0.4 * s, 0.04), '#3A2418', M(-W / 2 + 0.01, F + 0.05 + 0.62 * s, 0, 0, Math.PI / 2, 0));
  /* 🏯 steep gable roof, ridge along x, deep eaves · gable triangles · bargeboards curling up into ngao horns */
  const top = F + 0.05 + WH, hR = (home ? 1.25 : 1.1) * s, ez = D / 2 + 0.42 * s, ey = top - 0.22 * s, ov = 0.38 * s;
  const L = Math.hypot(ez, hR + 0.22 * s), a = Math.atan2(hR + 0.22 * s, ez);
  for(const sd of [-1, 1]){ const cz = sd * ez / 2, cy = (ey + top + hR) / 2;
    b.add(box(W + ov * 2, 0.09, L), ROOF, M(0, cy, cz, sd * a, 0, 0), 0.02);
    for(let r = 1; r < 5; r++){ const u = r / 5; b.add(box(W + ov * 2 + 0.01, 0.02, 0.03), ROOF_DK, M(0, ey + (top + hR - ey) * u + 0.055, sd * ez * (1 - u), sd * a, 0, 0)); }   /* tile rows */
    b.add(box(W + ov * 2 + 0.02, 0.06, 0.06), ROOF_DK, M(0, ey - 0.02, sd * (ez + 0.02))); }   /* eave edge */
  b.add(cyl(0.05, 0.05, W + ov * 2 + 0.04, 8), ROOF_DK, M(0, top + hR + 0.06, 0, 0, 0, Math.PI / 2));   /* ridge */
  const tri = new T.Shape(); tri.moveTo(-D / 2 - 0.05, 0); tri.lineTo(D / 2 + 0.05, 0); tri.lineTo(0, hR); tri.lineTo(-D / 2 - 0.05, 0);
  for(const sx of [-1, 1]){ const tg = new T.ExtrudeGeometry(tri, {depth: 0.05, bevelEnabled: false}); tg.rotateY(Math.PI / 2); b.add(tg, shade(WALL, 1.06), M(sx * (W / 2 - 0.03) - 0.025, top, 0));
    b.add(new T.CircleGeometry(0.11 * s, 16), '#3A2418', M(sx * (W / 2 + 0.002), top + hR * 0.38, 0, 0, sx * Math.PI / 2, 0));   /* vent */
    for(const sd of [-1, 1]) b.add(box(0.06, 0.07, L + 0.1), GOLD, M(sx * (W / 2 + ov + 0.02), (ey + top + hR) / 2 + 0.06, sd * ez / 2, sd * a, 0, 0));   /* bargeboard */
    b.add(tube([[sx * (W / 2 + ov + 0.02), top + hR + 0.06, 0], [sx * (W / 2 + ov + 0.06), top + hR + 0.32 * s, 0], [sx * (W / 2 + ov - 0.04), top + hR + 0.5 * s, 0], [sx * (W / 2 + ov - 0.12), top + hR + 0.44 * s, 0]], 0.035 * s, 6), GOLD);   /* ngao horn */
    for(const sd of [-1, 1]) b.add(tube([[sx * (W / 2 + ov + 0.02), ey - 0.02, sd * (ez + 0.02)], [sx * (W / 2 + ov + 0.04), ey + 0.1, sd * (ez + 0.12)], [sx * (W / 2 + ov), ey + 0.18, sd * (ez + 0.08)]], 0.025 * s, 6), GOLD); }   /* hang hong tails */
  /* porch rail (open where the steps come up) */
  const ry = F + 0.05, rz = D / 2 + PORCH - 0.04, gap = 0.36 * s, sx0 = home ? W * 0.22 : 0;
  const railRun = (x0, x1, z0, z1) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.22)); for(let k = 0; k <= n; k++){ const u = k / n; b.add(cyl(0.022, 0.022, 0.34, 6), DECK_DK, M(x0 + (x1 - x0) * u, ry + 0.17, z0 + (z1 - z0) * u)); }
    b.add(box(Math.abs(x1 - x0) + 0.05, 0.05, Math.abs(z1 - z0) + 0.05), DECK, M((x0 + x1) / 2, ry + 0.36, (z0 + z1) / 2)); };
  railRun(-W / 2 - 0.04, sx0 - gap, rz, rz); railRun(sx0 + gap, W / 2 + 0.04, rz, rz);
  for(const sd of [-1, 1]) railRun(sd * (W / 2 + 0.04), sd * (W / 2 + 0.04), D / 2 + 0.05, rz);
  /* steps: stringers + treads down to the yard */
  const nS = 4, run = 0.26 * s; for(let k = 0; k < nS; k++){ const y = F - (k + 1) * F / (nS + 0.6); b.add(box(gap * 2 - 0.08, 0.06, 0.22 * s), shade(DECK, 0.95 + R() * 0.1), M(sx0, y, rz + 0.18 + k * run)); }
  for(const sd of [-1, 1]){ const x = sx0 + sd * (gap - 0.02), z0 = rz + 0.04, z1 = rz + 0.18 + nS * run, len = Math.hypot(z1 - z0, F), an = Math.atan2(F, z1 - z0);
    b.add(box(0.05, 0.12, len), DECK_DK, M(x, F / 2 - 0.02, (z0 + z1) / 2, an, 0, 0)); }
  /* 🏺 life props: rain jar by the steps (every house) */
  const jar = lathe([[0, 0], [0.15, 0.01], [0.21, 0.12], [0.22, 0.24], [0.17, 0.4], [0.12, 0.45], [0.13, 0.48], [0, 0.48]], 20);
  b.add(jar, '#7A4A2A', M(sx0 + gap + 0.35, 0, rz + 0.55, 0, R(), 0, s, s, s)); b.add(cyl(0.135 * s, 0.135 * s, 0.025, 16), '#5A3A22', M(sx0 + gap + 0.35, 0.49 * s, rz + 0.55));
  if(home){   /* 🧺 Grandma's home: hammock under the floor · pots of herbs on the porch · laundry pole · shoes at the steps · lantern · a stool */
    const hx0 = -W / 2 + 0.12, hx1 = -W / 6, hz = D / 2 - 0.12, pts = []; for(let k = 0; k <= 10; k++){ const u = k / 10; pts.push([hx0 + (hx1 - hx0) * u, F - 0.25 - Math.sin(u * Math.PI) * 0.42, hz]); }
    b.add(tube(pts, 0.07, 8), '#3F8FB0'); for(let k = 0; k <= 10; k += 2) b.add(tube([pts[k], [pts[k][0], pts[k][1] - 0.03, pts[k][2] + 0.05]], 0.012, 5), '#D9C24E');
    for(let k = 0; k < 3; k++){ const x = W / 2 - 0.25 - k * 0.32, pz2 = D / 2 + PORCH - 0.2; b.add(lathe([[0, 0], [0.08, 0], [0.1, 0.12], [0.11, 0.14], [0, 0.14]], 14), ['#B5603A', '#A8543A', '#C06A40'][k], M(x, F + 0.05, pz2));
      for(let n = 0; n < 5; n++){ const an = n * 1.26 + k; b.add(new T.IcosahedronGeometry(1, 1), ['#4FAF5A', '#3E9A4C', '#6CC04A'][(n + k) % 3], M(x + Math.cos(an) * 0.05, F + 0.25 + (n % 2) * 0.05, pz2 + Math.sin(an) * 0.05, 0, an, 0, 0.07, 0.09, 0.05)); } }
    const lx = W / 2 + 0.9, lz = D / 2 + 0.4; for(const dz of [-0.7, 0.7]) b.add(cyl(0.035, 0.04, 1.5, 8), POST, M(lx, 0.75, lz + dz));
    b.add(cyl(0.02, 0.02, 1.5, 6), '#B89A62', M(lx, 1.46, lz, Math.PI / 2, 0, 0));
    [['#E2533C', 0.32, 0.3], ['#F7F1E0', 0.28, 0.34], ['#3A8FB7', 0.3, 0.26]].forEach(([c, w, h], k) => b.add(box(0.025, h, w), c, M(lx, 1.44 - h / 2, lz - 0.45 + k * 0.42, 0, 0, (k - 1) * 0.06)));
    for(const sd of [-1, 1]) b.add(lathe([[0, 0], [0.045, 0], [0.05, 0.02], [0, 0.03]], 10), sd > 0 ? '#E2533C' : '#3A8FB7', M(sx0 + sd * 0.12 - 0.5, 0.0, rz + 0.25 + nS * run, 0, 0.4 * sd, 0, 1, 1, 2));
    b.add(tube([[W / 2 - 0.05, F + 0.05 + WH - 0.05, D / 2 + 0.3], [W / 2 - 0.05, F + 0.05 + WH - 0.25, D / 2 + 0.3]], 0.008, 4), '#3A2418');
    b.add(lathe([[0, 0], [0.07, 0.02], [0.09, 0.1], [0.07, 0.2], [0, 0.22]], 14), '#E8553E', M(W / 2 - 0.05, F + 0.05 + WH - 0.48, D / 2 + 0.3)); b.add(cyl(0.035, 0.035, 0.03, 10), GOLD, M(W / 2 - 0.05, F + 0.05 + WH - 0.25, D / 2 + 0.3));
    b.add(cyl(0.16, 0.14, 0.32, 12), '#8A5A36', M(-W / 2 - 0.45, 0.16, D / 2 + 0.6)); b.add(cyl(0.17, 0.17, 0.04, 12), DECK, M(-W / 2 - 0.45, 0.33, D / 2 + 0.6)); }
  return {W, D, F, top, ridge: top + hR, porchZ: D / 2 + PORCH, stepsAt: [sx0, rz + 0.18 + nS * run + 0.3]};
}
  P.add('hs-ruean1', {name: 'Thai stilt house เรือนไทย, gold horns, porch, steps, jar', tags: 'house ruean thai stilt roof porch village camp island1', kind: 'building', size: [3.25, 4.18, 3.91], story: 'the camp houses by the river', by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => ruean(x, {s: x.o.s || 1, roof: x.o.roof, wall: x.o.wall, R: rnd(77 + (x.o.seed || 1) * 13)}));
  P.add('hs-home1', {name: "Grandma's home: stilt house + hammock, herbs, laundry", tags: 'house home grandma ruean thai stilt hammock laundry island1', kind: 'building', size: [4.41, 4.92, 3.96], story: "the hero's home by Grandma's garden", by: '🧳 av-farm1c → 3dkit 3d-pr3'},
    x => ruean(x, {s: x.o.s || 0.95, home: true, roof: x.o.roof || '#B5452E', wall: x.o.wall || '#BF8A57', R: rnd(77 + (x.o.seed || 1) * 13)}));
});
// 🗂️ FAMILY hs END

// 🗂️ FAMILY db START — 🎉 Dashboree party props (blocky toy look, bright party colours kept as built — guard skipped for this family) · from 🎉 DashboreePieces (db-r0a…r0b2), 3d-pr3 copy: the 🎉 chat swaps to PR.make in its own round
RECIPES.push(P => {
  const T = P.T, M = (...a) => K0M(...a), A = P.frame, G = P.G;
  const SINK = {'db-snowman1': 0.03, 'db-cane1': 0.03, 'db-octo1': 0.36}, SIZE = {'db-palm1':  [2.67,  2.25,  3.82],  'db-umbrella1':  [2.5,  2.5,  2.47],  'db-flag1':  [0.71,  0.12,  2.51],  'db-pad1':  [1.91,  1.94,  0.37],  'db-arch1':  [4.29,  0.45,  3.63],  'db-rock1':  [1.03,  0.91,  0.76],  'db-crate1':  [0.72,  0.72,  0.7],  'db-podium1':  [5.9,  1.3,  1.04],  'db-shell1':  [0.62,  0.08,  0.27],  'db-pine1':  [2.24,  2.19,  3.45],  'db-snowman1':  [0.95,  0.95,  2.28],  'db-lolli1':  [1.5,  0.24,  3.65],  'db-cane1':  [0.89,  0.13,  2.73],  'db-gum1':  [1.1,  1.1,  0.66],  'db-barrel1':  [0.44,  0.44,  0.9],  'db-anchor1':  [1.24,  0.18,  1.83],  'db-lantern1':  [1.26,  0.66,  3],  'db-reed1':  [0.48,  0.42,  1.55],  'db-cloud1':  [2.38,  1.52,  1.18],  'db-chime1':  [0.74,  0.74,  2.6],  'db-octo1':  [2.99,  2.99,  3.06],  'db-penguin1':  [1.17,  0.88,  2.13], 'db-tcrate1':  [0.76,  0.79,  0.74],  'db-tcrate2':  [0.76,  0.77,  0.74],  'db-tladder1':  [0.76,  0.84,  0.75],  'db-tbarrel1':  [0.7,  0.7,  0.75],  'db-tplank1':  [2.38,  0.76,  0.76],  'db-tlcrate1':  [1.58,  1.58,  0.77]};   /* 3d-pr3: a few were built standing a hair above y 0 (the game set them on a deck) → sat down on the ground */
  const D = (code, name, tags, kind, fn) => P.add(code, {name, tags, kind, size: SIZE[code], story: 'Dashboree party islands', by: '🎉 DashboreePieces → 3dkit 3d-pr3'}, x => { const base = x.M(0, -(SINK[code] || 0), 0);
    return fn({add: (g, c, m, j) => x.b.add(g, c, m ? x.mm(base, m) : base, j)}, x); });
  D('db-palm1', 'palm tree (party island, blocky trunk)', 'palm tree coconut beach island party', 'small', (b, x) => { let h = x.o.h; h = h || 3.2; for(let i = 0; i < 6; i++){ const t = i / 6; b.add(G.cyl8, i % 2 ? '#B07A45' : '#9C6A3A', M(Math.sin(t * 2) * 0.35, 0.3 + t * h, 0, 0, 0, -0.12, 0.26 - t * 0.06, h / 6 + 0.02, 0.26 - t * 0.06)); }
  const top = new T.Vector3(Math.sin(2) * 0.35, h + 0.3, 0);
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; b.add(G.cone4, i % 2 ? '#3FAE5A' : '#2F9A4C', M(top.x + Math.cos(a) * 0.75, top.y - 0.15, Math.sin(a) * 0.75, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9 - 0, 0.55, 1.5, 0.22)); }
  b.add(G.ico1, '#7A4B2A', M(top.x + 0.15, top.y - 0.3, 0.12, 0, 0, 0, 0.22)); b.add(G.ico1, '#7A4B2A', M(top.x - 0.12, top.y - 0.32, -0.1, 0, 0, 0, 0.2)); });
  D('db-umbrella1', 'beach umbrella, 2-colour panels {c, c2}', 'umbrella parasol beach party', 'small', (b, x) => { const c1 = x.o.c || '#FF5DA2', c2 = x.o.c2 || '#FFFFFF'; b.add(G.cyl6, '#F4F1EA', M(0, 1.1, 0, 0, 0, 0, 0.06, 2.2, 0.06));
  for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; b.add(G.cone4, i % 2 ? c1 : c2, M(Math.cos(a) * 0.55, 2.05, Math.sin(a) * 0.55, Math.sin(a) * 0.35, -a, -Math.cos(a) * 0.35, 0.7, 0.4, 0.9)); }
  b.add(new T.ConeGeometry(1.25, 0.45, 8), c1, M(0, 2.25, 0)); });
  D('db-flag1', 'pole flag {c}', 'flag pole goal party', 'small', (b, x) => { const c = x.o.c || '#FF5DA2'; b.add(G.cyl6, '#F4F1EA', M(0, 1.2, 0, 0, 0, 0, 0.06, 2.4, 0.06)); b.add(G.box, c, M(0.34, 2.15, 0, 0, 0, 0, 0.62, 0.42, 0.04)); b.add(G.ico1, '#FFD23F', M(0, 2.45, 0, 0, 0, 0, 0.12)); });
  D('db-pad1', 'round start pad {c, r}', 'pad base start spot round party', 'small', (b, x) => { const c = x.o.c || '#FF5DA2'; let r = x.o.r; r = r || 0.9; b.add(new T.CylinderGeometry(r, r * 1.08, 0.32, 18), c, M(0, 0.16, 0)); b.add(new T.CylinderGeometry(r * 0.72, r * 0.72, 0.04, 18), '#FFFFFF', M(0, 0.33, 0)); b.add(new T.CylinderGeometry(r * 0.5, r * 0.5, 0.05, 18), c, M(0, 0.35, 0)); });
  D('db-arch1', 'start / finish arch with a blank sign {c, c2}', 'arch gate start finish banner party', 'small', (b, x) => { const c1 = x.o.c || '#FF5DA2', c2 = x.o.c2 || '#FFC93C'; for(let i = 0; i <= 10; i++){ const a = Math.PI * i / 10; b.add(G.box, i % 2 ? c1 : c2, M(Math.cos(a) * 1.9, 0.3 + Math.sin(a) * 2.6, 0, 0, 0, a + Math.PI / 2, 0.8, 0.45, 0.45)); }   /* 3d-pr3: 0.6 → 0.8 long = the blocks touch */
  b.add(G.box, '#FFFFFF', M(0, 3.25, 0.05, 0, 0, 0, 2.2, 0.55, 0.08)); });
  D('db-rock1', 'low-poly rock {c, s}', 'rock stone boulder party', 'small', (b, x) => { const c = x.o.c, s = x.o.s; b.add(G.ico0, c || '#8D8A84', M(0, (s || 1) * 0.35, 0, 0.3, 0.7, 0.1, (s || 1) * 1.1, (s || 1) * 0.75, (s || 1) * 0.95), 0.08); });
  D('db-crate1', 'wooden crate (simple)', 'crate box wood party', 'small', (b, x) => { b.add(G.box, '#C9925A', M(0, 0.35, 0, 0, 0, 0, 0.7, 0.7, 0.7)); b.add(G.box, '#9C6A3A', M(0, 0.35, 0.36, 0, 0, 0, 0.72, 0.12, 0.02)); });
  D('db-podium1', 'winners podium 1-2-3 (+4)', 'podium winner rank prize party', 'small', (b, x) => { [[0, 1.0, '#FFD23F'], [-1.5, 0.7, '#CFD8E3'], [1.5, 0.45, '#E3A86B'], [3.0, 0.25, '#9BD7FF']].forEach(([x, h, c]) => { b.add(G.box, c, M(x, h / 2, 0, 0, 0, 0, 1.4, h, 1.3)); b.add(G.box, '#FFFFFF', M(x, h + 0.02, 0.0, 0, 0, 0, 1.2, 0.04, 1.1)); }); });
  D('db-shell1', 'fan shell {c}', 'shell scallop beach party', 'small', (b, x) => { const c = x.o.c; for(let i = 0; i < 5; i++) b.add(G.cone4, c || '#FFB3C7', M((i - 2) * 0.09, 0.08, 0, 0, 0, (i - 2) * 0.35, 0.12, 0.26, 0.08)); });
  D('db-pine1', 'snowy pine tree {h, c}', 'pine tree snow winter party', 'small', (b, x) => { let h = x.o.h; const c = x.o.c; h = h || 3; b.add(G.cyl6, '#7A5232', M(0, 0.35, 0, 0, 0, 0, 0.22, 0.7, 0.22));
  for(let i = 0; i < 3; i++){ const y = 0.6 + i * h * 0.26, r = (1.15 - i * 0.3) * h / 3; b.add(new T.ConeGeometry(r, h * 0.42, 7), c || '#2F8A5B', M(0, y + h * 0.2, 0)); b.add(new T.ConeGeometry(r * 0.72, h * 0.14, 7), '#F4FAFF', M(0, y + h * 0.36, 0)); } });
  D('db-snowman1', 'snowman with scarf + hat {c}', 'snowman snow winter party', 'small', (b, x) => { const c = x.o.c; b.add(G.ico1, '#F7FBFF', M(0, 0.5, 0, 0, 0, 0, 0.95)); b.add(G.ico1, '#F7FBFF', M(0, 1.25, 0, 0, 0, 0, 0.68)); b.add(G.ico1, '#F7FBFF', M(0, 1.82, 0, 0, 0, 0, 0.48));
  b.add(G.cone4, '#FF8A2E', M(0, 1.84, 0.28, Math.PI / 2, 0, 0, 0.08, 0.3, 0.08)); b.add(G.ico1, '#1E2533', M(0.11, 1.92, 0.22, 0, 0, 0, 0.06)); b.add(G.ico1, '#1E2533', M(-0.11, 1.92, 0.22, 0, 0, 0, 0.06));
  b.add(G.cyl8, c || '#E0457F', M(0, 1.58, 0, 0, 0, 0, 0.42, 0.12, 0.42)); b.add(G.box, c || '#E0457F', M(0.22, 1.4, 0.3, 0.3, 0, 0, 0.16, 0.4, 0.06)); b.add(G.cyl8, '#24324A', M(0, 2.15, 0, 0, 0, 0, 0.34, 0.32, 0.34)); });
  D('db-lolli1', 'giant lollipop {c, c2, h}', 'lollipop candy sweet party', 'small', (b, x) => { const c1 = x.o.c || '#FF5DA2', c2 = x.o.c2 || '#FFFFFF'; let h = x.o.h; h = h || 2.4; b.add(G.cyl6, '#FFFFFF', M(0, h / 2, 0, 0, 0, 0, 0.07, h, 0.07));
  b.add(new T.CylinderGeometry(0.75, 0.75, 0.22, 20), c1, M(0, h + 0.5, 0, Math.PI / 2, 0, 0)); for(let k = 0; k < 4; k++) b.add(G.box, c2, M(0, h + 0.5, 0.12, 0, 0, k * Math.PI / 4, 1.4, 0.16, 0.02)); });
  D('db-cane1', 'giant candy cane {c}', 'candy cane sweet party', 'small', (b, x) => { const c = x.o.c; for(let i = 0; i < 7; i++) b.add(G.cyl8, i % 2 ? '#FFFFFF' : (c || '#FF4D6D'), M(0, 0.2 + i * 0.32, 0, 0, 0, 0, 0.13, 0.34, 0.13));
  for(let i = 0; i < 6; i++){ const a = Math.PI * i / 5; b.add(G.cyl8, i % 2 ? '#FFFFFF' : (c || '#FF4D6D'), M(0.38 - Math.cos(a) * 0.38, 2.3 + Math.sin(a) * 0.38, 0, 0, 0, a, 0.13, 0.26, 0.13)); } });
  D('db-gum1', 'gumdrop {c}', 'gumdrop candy sweet party', 'small', (b, x) => { const c = x.o.c; b.add(new T.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), c || '#7BD389', M(0, 0, 0, 0, 0, 0, 1, 1.2, 1)); b.add(G.ico1, '#FFFFFF', M(0.18, 0.5, 0.2, 0, 0, 0, 0.09)); });
  D('db-barrel1', 'pirate barrel', 'barrel pirate wood party', 'small', (b, x) => { b.add(G.cyl8, '#A86B3C', M(0, 0.45, 0, 0, 0, 0, 0.42, 0.9, 0.42)); b.add(G.cyl8, '#5A5F6B', M(0, 0.2, 0, 0, 0, 0, 0.44, 0.06, 0.44)); b.add(G.cyl8, '#5A5F6B', M(0, 0.72, 0, 0, 0, 0, 0.44, 0.06, 0.44)); });
  D('db-anchor1', 'anchor', 'anchor pirate ship harbour party', 'small', (b, x) => { b.add(G.box, '#4C5566', M(0, 0.9, 0, 0, 0, 0, 0.16, 1.5, 0.16)); b.add(G.box, '#4C5566', M(0, 1.45, 0, 0, 0, 0, 0.7, 0.12, 0.14)); b.add(G.ico1, '#4C5566', M(0, 1.75, 0, 0, 0, 0, 0.18));
  for(const s of [-1, 1]) b.add(G.box, '#4C5566', M(s * 0.32, 0.3, 0, 0, 0, s * 0.8, 0.14, 0.7, 0.14)); });
  D('db-lantern1', 'lantern post (paper lantern) {c}', 'lantern lamp post night party', 'small', (b, x) => { const c = x.o.c; b.add(G.cyl6, '#3B2A22', M(0, 1.5, 0, 0, 0, 0, 0.12, 3.0, 0.12)); b.add(G.box, '#3B2A22', M(0.45, 2.95, 0, 0, 0, 0, 1.0, 0.1, 0.1));
  b.add(G.ico1, c || '#FFC857', M(0.9, 2.3, 0, 0, 0, 0, 0.62, 0.78, 0.62)); b.add(G.ico1, '#FFF6C9', M(0.9, 2.3, 0, 0, 0, 0, 0.4, 0.55, 0.66)); b.add(G.cyl8, '#C0392B', M(0.9, 2.72, 0, 0, 0, 0, 0.32, 0.08, 0.32)); b.add(G.cyl8, '#C0392B', M(0.9, 1.88, 0, 0, 0, 0, 0.3, 0.08, 0.3)); b.add(G.cyl6, '#C0392B', M(0.9, 1.7, 0, 0, 0, 0, 0.04, 0.3, 0.04)); b.add(G.cyl6, '#3B2A22', M(0.9, 2.84, 0, 0, 0, 0, 0.03, 0.2, 0.03)); });   /* 3d-pr3: + the cord it hangs on */
  D('db-reed1', 'cattail reeds', 'reed cattail pond plant party', 'small', (b, x) => { for(let k = 0; k < 5; k++){ const a = k * 1.3; b.add(G.cyl6, k % 2 ? '#5C8A4A' : '#6FA35A', M(Math.cos(a) * 0.18, 0.55, Math.sin(a) * 0.18, 0.1 * Math.cos(a), 0, 0.1 * Math.sin(a), 0.04, 1.1 + (k % 3) * 0.2, 0.04)); }
  b.add(G.cyl8, '#7A4B2A', M(0.235, 1.2, 0, 0, 0, 0, 0.07, 0.3, 0.07)); });   /* 3d-pr3: the cattail head sits on a reed */
  D('db-cloud1', 'cloud puff (sits on y 0; lift it) {s}', 'cloud sky puff party', 'small', (b, x) => { let s = x.o.s; s = s || 1; [[0, 0, 0, 1], [0.8, -0.1, 0.2, 0.75], [-0.8, -0.1, -0.1, 0.8], [0.2, 0.35, -0.3, 0.65], [-0.3, -0.15, 0.6, 0.6]].forEach(([x, y, z, r]) => b.add(G.ico1, '#FFFFFF', M(x * s, y * s, z * s, 0, 0, 0, r * s))); });
  D('db-chime1', 'wind chime pole', 'wind chime pole sound party', 'small', (b, x) => { b.add(G.cyl6, '#C8B79A', M(0, 1.3, 0, 0, 0, 0, 0.06, 2.6, 0.06)); b.add(G.cyl8, '#8FD0FF', M(0, 2.55, 0, 0, 0, 0, 0.74, 0.06, 0.74));   /* 3d-pr3: wider top = the strings hang from it */
  for(let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; b.add(G.cyl6, ['#FFD23F', '#8FD0FF', '#FF9EC7', '#B8F2C0', '#C9B8FF'][k], M(Math.cos(a) * 0.32, 2.15 - (k % 2) * 0.12, Math.sin(a) * 0.32, 0, 0, 0, 0.04, 0.6 + (k % 3) * 0.12, 0.04)); b.add(G.cyl6, '#C8B79A', M(Math.cos(a) * 0.32, 2.4, Math.sin(a) * 0.32, 0, 0, 0, 0.015, 0.32, 0.015)); } });   /* 3d-pr3: + strings */
  D('db-octo1', '🐙 Wobbles the octopus host (faces −z), {hat: false}', 'octopus wobbles host magician character party', 'hero', (b, x) => { const hat = x.o.hat; const pur = '#9B5DE5', dk = '#7B3FC4';
  b.add(G.ico1, pur, M(0, 1.75, 0, 0, 0, 0, 1.6, 1.5, 1.45)); b.add(G.ico1, '#B98BF0', M(0, 1.62, -0.42, 0, 0, 0, 1.0, 0.8, 0.7));
  for(const s of [-1, 1]){ b.add(G.ico1, '#FFFFFF', M(s * 0.32, 1.9, -0.62, 0, 0, 0, 0.42)); b.add(G.ico1, '#1E2236', M(s * 0.32, 1.88, -0.8, 0, 0, 0, 0.2)); b.add(G.ico1, '#FFFFFF', M(s * 0.28, 1.95, -0.88, 0, 0, 0, 0.07)); }
  b.add(G.box, '#5A1E8C', M(0, 1.5, -0.74, 0.3, 0, 0, 0.42, 0.08, 0.08));
  for(let k = 0; k < 8; k++){ const a = (k + 0.5) / 8 * Math.PI * 2, c = k % 2 ? pur : dk;
    for(let j = 0; j < 4; j++){ const r = 0.55 + j * 0.32, y = 1.0 - j * 0.24 + (j === 3 ? 0.12 : 0), w = 0.36 - j * 0.07; b.add(G.ico1, c, M(Math.cos(a) * r, y, Math.sin(a) * r, 0, -a, 0, w * 1.4, w, w)); }
    b.add(G.ico1, '#F1D9FF', M(Math.cos(a) * 1.2, 0.42, Math.sin(a) * 1.2 - 0.04, 0, 0, 0, 0.1)); }
  if(hat !== false){ b.add(G.cyl8, '#1E2236', M(0.1, 2.56, 0.05, 0, 0, -0.12, 0.95, 0.1, 0.95)); b.add(G.cyl8, '#1E2236', M(0.14, 2.96, 0.05, 0, 0, -0.12, 0.66, 0.78, 0.66)); b.add(G.cyl8, '#FF3B5C', M(0.12, 2.7, 0.05, 0, 0, -0.12, 0.68, 0.14, 0.68)); }   /* 3d-pr3: hat sits on the head (was 16 cm above) */ });
  /* 🚩 db-r2c2 Lookout Tower cargo (🎉 📨 2026-12-11, Shipwreck Bay wreck cargo after the storm): one 0.74 m cube per grid cell (cells 0.82 apart), centred on the piece's box, turn = rotation.y in 90° steps.
     Same footprint as DashboreeTower pieceGeo; the crate body is the code crate (the tower can keep its .glb crate inside). */
  const CH = 0.74, CS = 0.82;
  const cube = (b, band, ox, oz) => { const col = ['#FFC93C', '#E0457F', '#2F7FD0'][band], ink = ['#5A3A10', '#FFFFFF', '#FFFFFF'][band], k = CH / 0.72, Mo = (...a) => { const m = M(...a); m.elements[12] += ox || 0; m.elements[14] += oz || 0; return m; };
    b.add(G.box, '#C9925A', Mo(0, CH / 2, 0, 0, 0, 0, 0.7 * k, CH, 0.7 * k)); for(const s of [-1, 1]) b.add(G.box, '#9C6A3A', Mo(0, CH * 0.85, s * 0.36 * k, 0, 0, 0, 0.72 * k, 0.12 * k, 0.02));
    for(const s of [-1, 1]){ b.add(G.box, col, Mo(0, CH * 0.5, s * (CH / 2 + 0.006), 0, 0, 0, CH * 0.86, CH * 0.2, 0.012)); b.add(G.box, col, Mo(s * (CH / 2 + 0.006), CH * 0.5, 0, 0, 0, 0, 0.012, CH * 0.2, CH * 0.86)); }
    if(band === 0) for(const s of [-1, 1]) for(let q = 0; q < 3; q++) b.add(G.cone4, ink, Mo((q - 1) * 0.13, CH * 0.5, s * (CH / 2 + 0.014), Math.PI / 2 * s, 0, 0.5, 0.05, 0.004, 0.1));
    if(band === 1) for(const s of [-1, 1]){ b.add(G.cyl8, ink, Mo(0, CH * 0.53, s * (CH / 2 + 0.014), Math.PI / 2, 0, 0, 0.12, 0.004, 0.1)); b.add(G.box, ink, Mo(0, CH * 0.44, s * (CH / 2 + 0.014), 0, 0, 0, 0.025, 0.1, 0.004)); } };
  const TW = (code, name, tags, fn) => D(code, name, tags + ' tower cargo wreck shipwreck stack', 'small', fn);
  TW('db-tcrate1', '📦 cargo crate, 🍌 banana band', 'crate box banana', b => cube(b, 0));
  TW('db-tcrate2', '📦 cargo crate, 🥂 fragile band', 'crate box fragile glass', b => cube(b, 1));
  TW('db-tladder1', '🪜 crate + ladders front and back', 'crate ladder climb', b => { cube(b, 0); for(const s of [-1, 1]){ const z = s * (CH / 2 + 0.03); for(const x of [-0.2, 0.2]) b.add(G.box, '#FFD23F', M(x, CH * 0.5, z, 0, 0, 0, 0.05, CH * 1.02, 0.04)); for(let q = 0; q < 4; q++) b.add(G.box, '#FFB020', M(0, 0.1 + q * (CH - 0.16) / 3, z, 0, 0, 0, 0.44, 0.05, 0.04)); } });
  TW('db-tbarrel1', '🛢️ barrel, blue hoop + lid', 'barrel drum hoop', b => { const w = CH * 0.86; b.add(G.cyl8, '#A86B3C', M(0, CH / 2, 0, 0, 0, 0, w, CH, w)); for(const y of [0.2, 0.8]) b.add(G.cyl8, '#5A5F6B', M(0, CH * y, 0, 0, 0, 0, w * 1.04, 0.05, w * 1.04));
    b.add(new T.TorusGeometry(w * 0.5, 0.03, 5, 16), '#2F7FD0', M(0, CH * 0.5, 0, Math.PI / 2, 0, 0)); b.add(G.cyl8, '#FFFFFF', M(0, CH + 0.005, 0, 0, 0, 0, w * 0.5, 0.01, w * 0.5)); });
  TW('db-tplank1', '🪵 strapped plank, 1×3 cells (carried by two)', 'plank timber long strap pair', b => { const L = 3 * CS - 0.08;
    ['#A8743F', '#94612F', '#B9834A'].forEach((c, q) => b.add(G.box, c, M(0, CH * (q + 0.5) / 3, 0, 0, 0, 0, L, CH / 3 - 0.012, CH)));
    for(const x of [-L / 2 + 0.16, 0, L / 2 - 0.16]) b.add(G.box, '#5A6470', M(x, CH * 0.5, 0, 0, 0, 0, 0.07, CH + 0.02, CH + 0.02));
    for(const s of [-1, 1]){ b.add(G.box, '#E0457F', M(-0.42, CH * 0.5, s * (CH / 2 + 0.006), 0, 0, 0, 0.5, 0.07, 0.01)); b.add(G.cone4, '#E0457F', M(-0.1, CH * 0.5, s * (CH / 2 + 0.006), 0, 0, -Math.PI / 2, 0.2, 0.18, 0.01));
      b.add(G.box, '#E0457F', M(0.42, CH * 0.5, s * (CH / 2 + 0.006), 0, 0, 0, 0.5, 0.07, 0.01)); b.add(G.cone4, '#E0457F', M(0.74, CH * 0.5, s * (CH / 2 + 0.006), 0, 0, -Math.PI / 2, 0.2, 0.18, 0.01)); } });
  TW('db-tlcrate1', '🧱 L-crate: 3 roped crates, cells (0,0) (1,0) (0,1) (carried by two)', 'crate L rope pair', b => { const off = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5]];
    off.forEach(([x, z]) => cube(b, 2, x * CS, z * CS));
    const lk = (a, c) => { const mx = (a[0] + c[0]) / 2 * CS, mz = (a[1] + c[1]) / 2 * CS, ry = Math.atan2(c[0] - a[0], c[1] - a[1]);
      b.add(G.box, '#C9A35A', M(mx, CH * 0.5, mz, 0, ry, 0, 0.36, 0.12, CS + 0.04)); b.add(G.box, '#C9A35A', M(mx, CH + 0.012, mz, 0, ry, 0, 0.12, 0.03, CS)); };
    lk(off[0], off[1]); lk(off[0], off[2]); });
  D('db-penguin1', '🐧 Dash the penguin host (party hat, megaphone)', 'penguin dash host character party', 'hero', (b, x) => { b.add(G.ico1, '#24324A', M(0, 0.62, 0, 0, 0, 0, 0.9, 1.15, 0.8)); b.add(G.ico1, '#FFFFFF', M(0, 0.6, 0.18, 0, 0, 0, 0.62, 0.9, 0.5));
  b.add(G.ico1, '#24324A', M(0, 1.28, 0, 0, 0, 0, 0.62)); b.add(G.ico1, '#FFFFFF', M(0.11, 1.32, 0.24, 0, 0, 0, 0.16)); b.add(G.ico1, '#FFFFFF', M(-0.11, 1.32, 0.24, 0, 0, 0, 0.16));
  b.add(G.ico1, '#111111', M(0.11, 1.32, 0.31, 0, 0, 0, 0.07)); b.add(G.ico1, '#111111', M(-0.11, 1.32, 0.31, 0, 0, 0, 0.07)); b.add(G.cone4, '#FF9F1C', M(0, 1.2, 0.36, Math.PI / 2, 0, 0, 0.14, 0.22, 0.1));
  b.add(G.ico1, '#FF9F1C', M(0.16, 0.06, 0.12, 0, 0, 0, 0.26, 0.1, 0.34)); b.add(G.ico1, '#FF9F1C', M(-0.16, 0.06, 0.12, 0, 0, 0, 0.26, 0.1, 0.34));
  b.add(G.ico1, '#24324A', M(0.42, 0.7, 0, 0, 0, -0.5, 0.18, 0.6, 0.3)); b.add(G.ico1, '#24324A', M(-0.42, 0.7, 0, 0, 0, 0.5, 0.18, 0.6, 0.3));
  b.add(G.cyl8, '#FF5DA2', M(0, 1.62, 0, 0, 0, 0, 0.5, 0.06, 0.5)); b.add(G.cone6, '#FF5DA2', M(0, 1.85, 0, 0, 0, 0, 0.32, 0.42, 0.32)); b.add(G.ico1, '#FFD23F', M(0, 2.08, 0, 0, 0, 0, 0.12));
  b.add(G.box, '#C9CED6', M(0.1, 1.05, 0.42, 0, 0, 0, 0.22, 0.12, 0.12)); b.add(G.cyl6, '#FFD23F', M(0.0, 1.1, 0.33, 0, 0, Math.PI / 2, 0.04, 0.3, 0.04)); });
});
// 🗂️ FAMILY db END

// 🗂️ FAMILY pp START — 🏝️ Paintpult pieces (sunny toy look, 1 unit = 1 board square, built along +X from the first square's centre; bright colours kept) · copied from 🏝️ Paintpult3DPieces pp-r4b (3d-pr3) — the 🏝️ chat swaps to PR.make in its own round
RECIPES.push(P => {
  const T = P.T, G = P.G, M = (...a) => K0M(...a), TAU = Math.PI * 2;
  let X = null;   /* the recipe being built: Paintpult's own code below runs unchanged, its Bld writes into the pool builder */
  class Bld { constructor(){ const x = X, base = x.M(); this.add = (g, c, m, j) => { x.b.add(g, c, m ? x.mm(base, m) : base, j); return this; };
    this.tri = (p, q, r, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z], 3)); return this.add(g, c); }; } mesh(){ return null; } geo(){ return null; } }
const PAL = {sand: '#F3D9A0', sand2: '#E9C98A', grass: '#7CCB6A', grass2: '#5DB35A', rock: '#9A7556', rock2: '#6E5140', dirt: '#B5895F', water: '#46BFE8', water2: '#7BD6F2',
  wood: '#B07A4A', wood2: '#8A5A33', wood3: '#6B4A2E', stone: '#D9BE92', stone2: '#C9A97A', roof: '#E8574B', roof2: '#4E8FD6', white: '#F7F4EC', thatch: '#E8C66A', yellow: '#FFD23F',
  leaf: '#46B34E', leaf2: '#2F9A47', trunk: '#A0703F', cloud: '#FFFFFF', cloud2: '#E3EEF8'};
const Q = Math.PI / 2;

/* ================= 🏰 pieces — local origin = the centre of the first square, the piece runs along +X; y = 0 is the deck ================= */
function pad(b, len, col){ b.add(G.box, col || PAL.sand, M((len - 1) / 2, 0.05, 0, 0, 0, 0, len - 0.1, 0.12, 0.9), 0.04); }   // a sand pad: buildings stand on land even in a lagoon
function fort(){ const b = new Bld(), L = 5; pad(b, L);
  b.add(G.box, PAL.stone, M(2, 0.38, 0, 0, 0, 0, 4.5, 0.56, 0.74), 0.05);                                   // the wall
  for(let i = 0; i < 9; i++) for(const z of [-0.31, 0.31]) b.add(G.box, PAL.stone2, M(0.05 + i * 0.49, 0.72, z, 0, 0, 0, 0.24, 0.16, 0.12), 0.05);   // battlements
  for(const x of [0, 4]){ b.add(new T.CylinderGeometry(0.4, 0.46, 1.05, 8), PAL.stone, M(x, 0.6, 0), 0.05); b.add(new T.CylinderGeometry(0.47, 0.47, 0.12, 8), PAL.stone2, M(x, 1.16, 0));
    b.add(new T.ConeGeometry(0.52, 0.62, 8), PAL.roof, M(x, 1.52, 0), 0.05); }
  b.add(G.box, '#E2C99E', M(2, 0.72, 0, 0, 0, 0, 1.1, 0.7, 0.62), 0.05); b.add(G.cone4, PAL.roof, M(2, 1.32, 0, 0, Q / 2, 0, 1.15, 0.5, 0.95), 0.05);   // the keep
  b.add(G.box, PAL.wood3, M(2, 0.3, 0.38, 0, 0, 0, 0.34, 0.4, 0.04)); b.add(G.cyl6, PAL.wood2, M(2, 1.9, 0, 0, 0, 0, 0.05, 0.75, 0.05)); b.add(G.box, PAL.yellow, M(2.2, 2.08, 0, 0, 0, 0, 0.36, 0.22, 0.03));
  for(const x of [1, 3]) b.add(G.box, '#3A4A6B', M(x, 0.42, 0.375, 0, 0, 0, 0.16, 0.2, 0.02));   // little windows
  return {b, tops: [1.75, 0.82, 1.55, 0.82, 1.75]}; }
function lighthouse(){ const b = new Bld(), L = 4; pad(b, L, '#C9B48E');
  for(let i = 0; i < 6; i++) b.add(G.ico0, i % 2 ? PAL.rock : '#B39272', M(-0.3 + i * 0.75, 0.1, (i % 3 - 1) * 0.28, i, i * 2, 0, 0.42, 0.26, 0.4));   // rocks round the base
  const band = (y, h, r0, r1, col) => b.add(new T.CylinderGeometry(r1, r0, h, 10), col, M(0, y + h / 2, 0), 0.03);
  band(0.1, 0.38, 0.4, 0.37, PAL.white); band(0.48, 0.36, 0.37, 0.34, PAL.roof); band(0.84, 0.36, 0.34, 0.31, PAL.white); band(1.2, 0.34, 0.31, 0.28, PAL.roof);
  b.add(new T.CylinderGeometry(0.38, 0.38, 0.07, 10), '#3A2B36', M(0, 1.58, 0)); b.add(new T.CylinderGeometry(0.22, 0.22, 0.3, 8), '#FFE27A', M(0, 1.76, 0));
  b.add(new T.ConeGeometry(0.3, 0.34, 8), PAL.roof, M(0, 2.08, 0), 0.04); b.add(G.ico0, PAL.yellow, M(0, 2.3, 0, 0, 0, 0, 0.1));
  b.add(G.box, PAL.white, M(2.1, 0.42, 0, 0, 0, 0, 2.1, 0.64, 0.7), 0.04); b.add(G.cone4, PAL.roof2, M(2.1, 1.07, 0, 0, Q / 2, 0, 2.35, 0.7, 0.92), 0.04);   // keeper's house
  b.add(G.box, PAL.wood3, M(1.7, 0.33, 0.36, 0, 0, 0, 0.28, 0.42, 0.03)); for(const x of [2.3, 2.85]) b.add(G.box, '#7BC4F0', M(x, 0.48, 0.36, 0, 0, 0, 0.22, 0.2, 0.02));
  b.add(G.box, PAL.roof, M(2.7, 1.12, -0.15, 0, 0, 0, 0.14, 0.34, 0.14));   // chimney
  return {b, tops: [2.35, 1.2, 1.25, 1.2]}; }
function hut(){ const b = new Bld(), L = 3; pad(b, L);
  for(const x of [-0.3, 2.3]) for(const z of [-0.28, 0.28]) b.add(G.cyl6, PAL.wood3, M(x, 0.2, z, 0, 0, 0, 0.09, 0.4, 0.09));   // stilts
  b.add(G.box, PAL.wood, M(1, 0.42, 0, 0, 0, 0, 2.9, 0.09, 0.86), 0.04);
  b.add(G.box, '#D9A66B', M(1, 0.74, 0, 0, 0, 0, 2.4, 0.56, 0.64), 0.06); for(let i = 0; i < 7; i++) b.add(G.box, '#C48F55', M(-0.1 + i * 0.37, 0.74, 0.325, 0, 0, 0, 0.05, 0.56, 0.02));   // bamboo walls
  b.add(G.box, PAL.wood3, M(1, 0.66, 0.33, 0, 0, 0, 0.32, 0.42, 0.03));
  b.add(G.cone4, PAL.thatch, M(1, 1.5, 0, 0, Q / 2, 0, 3.1, 1.05, 1.2), 0.08); b.add(G.box, '#D4AE4E', M(1, 1.0, 0, 0, 0, 0, 2.6, 0.08, 0.84), 0.05);   // thatch roof + its eave
  b.add(G.box, PAL.wood2, M(1, 0.32, 0.6, 0, 0, 0, 0.5, 0.06, 0.3)); for(const dx of [-0.2, 0.2]) b.add(G.cyl6, PAL.wood3, M(1 + dx, 0.15, 0.68, 0, 0, 0, 0.05, 0.32, 0.05));   // the step (3d-pr3: + 2 legs, nothing floats)
  return {b, tops: [1.3, 2.0, 1.3]}; }
function boat(){ const b = new Bld();
  b.add(new T.CylinderGeometry(0.42, 0.3, 2.5, 8), PAL.white, M(1, 0.16, 0, 0, 0, Q, 1, 1, 0.9), 0.03);   // hull (a lying barrel)
  b.add(G.cone6, PAL.white, M(2.55, 0.16, 0, 0, 0, -Q, 0.84, 0.62, 0.76), 0.03); b.add(new T.CylinderGeometry(0.43, 0.43, 2.52, 8), '#2C8BE8', M(1, 0.18, 0, 0, 0, Q, 0.4, 1, 1.02));
  b.add(G.box, '#C98B55', M(1.05, 0.36, 0, 0, 0, 0, 2.6, 0.06, 0.58));   // deck
  b.add(G.cyl6, PAL.wood2, M(0.9, 1.25, 0, 0, 0, 0, 0.07, 1.8, 0.07)); b.add(G.box, PAL.wood2, M(0.45, 0.55, 0, 0, 0, 0, 0.95, 0.05, 0.05));   // mast + boom
  for(const s of [1, -1]){ const z = s * 0.015;   // the sail, both faces
    const tri = (a, c, d, col) => s > 0 ? b.tri(a, c, d, col) : b.tri(a, d, c, col);
    tri(new T.Vector3(0.865, 2.1, z), new T.Vector3(0.865, 0.6, z), new T.Vector3(-0.05, 0.6, z), '#FFFFFF'); tri(new T.Vector3(0.865, 1.05, z), new T.Vector3(0.865, 0.6, z), new T.Vector3(0.33, 0.6, z), '#FF6FA5');   /* 3d-pr3: sails touch the mast */
    tri(new T.Vector3(0.935, 1.85, z), new T.Vector3(0.935, 0.62, z), new T.Vector3(1.85, 0.62, z), '#FFF4DC'); }
  b.add(G.box, '#FF4D6D', M(1.05, 2.12, 0, 0, 0, 0, 0.3, 0.16, 0.02));
  return {b, tops: [0.42, 0.42, 0.42], bob: true}; }
function canoe(){ const b = new Bld();
  b.add(G.ico1, '#D58B4F', M(0.5, 0.12, 0, 0, 0, 0, 2.2, 0.42, 0.66), 0.04); b.add(G.ico1, '#8A5A33', M(0.5, 0.2, 0, 0, 0, 0, 1.8, 0.2, 0.46));   // hull + the inside
  b.add(G.box, '#F2C14E', M(0.5, 0.26, 0, 0, 0, 0, 0.12, 0.04, 0.58)); b.add(G.box, '#F2C14E', M(-0.2, 0.26, 0, 0, 0, 0, 0.12, 0.04, 0.56));
  b.add(G.cyl6, PAL.wood2, M(0.95, 0.42, 0.18, 0.5, 0, 0.9, 0.05, 1.1, 0.05)); b.add(G.box, '#F2C14E', M(1.4, 0.13, 0.42, 0.5, 0, 0.9, 0.2, 0.32, 0.04));   // paddle
  return {b, tops: [0.3, 0.3], bob: true}; }
/* ================= 🧩 pp-r4b shaped pieces (Castle 2×4 · Ferry 2×3 · Raft 2×2 · Cottage L · Market T) =================
   Built in the FIRST way round (x = the cell's column dx, z = its row dy, cell centres on whole numbers), then turned / mirrored by shapeX(k, o) — the
   same math as PPE.orient (mirror x → −x, then quarter turns (x, z) → (−z, x), moved so the box starts at 0, 0). A mirrored part = Rf · m · Rf, so the
   triangles never turn inside out (every part is a box / cylinder / cone / prism, the same on both sides). tops[i] = roof height over canonical cell i. */
function shapeX(k, o){ o = o | 0; const KD = window.PPE && PPE.KINDS[k], cells = KD && KD.cells || [[0, 0]], mir = o >= 4, rot = o & 3;
  let pts = cells.map(([y, x]) => [mir ? -x : x, y]); for(let i = 0; i < rot; i++) pts = pts.map(([x, z]) => [-z, x]);
  const sx = -Math.min(...pts.map(q => q[0])), sz = -Math.min(...pts.map(q => q[1]));
  const X = new T.Matrix4().makeTranslation(sx, 0, sz).multiply(new T.Matrix4().makeRotationY(-rot * Q)), Rf = new T.Matrix4().makeScale(-1, 1, 1);
  const b = new Bld(), mx = m => { const r = mir ? Rf.clone().multiply(m).multiply(Rf) : m.clone(); return r.premultiply(X); };
  return {b, add: (g, col, m, jit) => b.add(g, col, mx(m), jit)}; }
const ROOFS = () => [PAL.roof, PAL.white];
function castle(o){ const S = shapeX('castle', o);   // 🏯 2×4: a walled yard, 4 corner towers in team colour, a keep with a flag
  S.add(G.box, PAL.sand, M(1.5, 0.05, 0.5, 0, 0, 0, 3.9, 0.12, 1.9), 0.04);
  S.add(G.box, PAL.stone, M(1.5, 0.34, 0.5, 0, 0, 0, 3.5, 0.5, 1.5), 0.05);   // the curtain wall block
  for(let i = 0; i < 8; i++) for(const z of [-0.18, 1.18]) S.add(G.box, PAL.stone2, M(0.15 + i * 0.4, 0.66, z, 0, 0, 0, 0.2, 0.15, 0.12), 0.05);   // battlements
  for(let i = 0; i < 3; i++) for(const x of [-0.18, 3.18]) S.add(G.box, PAL.stone2, M(x, 0.66, 0.1 + i * 0.4, 0, 0, 0, 0.12, 0.15, 0.2), 0.05);
  for(const x of [0, 3]) for(const z of [0, 1]){ S.add(new T.CylinderGeometry(0.34, 0.4, 1.1, 8), PAL.stone, M(x, 0.6, z), 0.05); S.add(new T.CylinderGeometry(0.41, 0.41, 0.12, 8), PAL.stone2, M(x, 1.18, z));
    S.add(new T.ConeGeometry(0.46, 0.62, 8), PAL.roof, M(x, 1.52, z), 0.05); S.add(G.box, '#3A4A6B', M(x, 0.8, z + (z ? 0.36 : -0.36), 0, 0, 0, 0.12, 0.2, 0.04)); }
  S.add(G.box, '#E2C99E', M(1.5, 0.9, 0.5, 0, 0, 0, 1.3, 0.75, 0.8), 0.05); S.add(G.prism, PAL.roof, M(1.5, 1.27, 0.5, 0, Q, 0, 0.95, 0.5, 1.45), 0.05);   // the keep + its roof
  S.add(G.box, PAL.wood3, M(1.5, 0.34, 1.26, 0, 0, 0, 0.42, 0.46, 0.04)); S.add(G.box, PAL.wood2, M(1.5, 0.6, 1.27, 0, 0, 0, 0.5, 0.06, 0.04));   // the gate
  S.add(G.cyl6, PAL.wood2, M(1.5, 2.05, 0.5, 0, 0, 0, 0.05, 0.75, 0.05)); S.add(G.box, PAL.yellow, M(1.7, 2.24, 0.5, 0, 0, 0, 0.36, 0.22, 0.03));
  return {b: S.b, tops: [1.75, 1.6, 1.6, 1.75, 1.75, 1.6, 1.6, 1.75]}; }
function ferry(o){ const S = shapeX('ferry', o);   // ⛴️ 2×3: a fat white ferry, a team-colour stripe + twin funnels, round windows
  S.add(G.box, PAL.white, M(1, 0.16, 0.5, 0, 0, 0, 2.55, 0.42, 1.5), 0.03); S.add(G.box, PAL.white, M(2.2, 0.16, 0.5, 0, Q / 2, 0, 1.05, 0.42, 1.05), 0.03);   // hull + its pointed bow
  S.add(G.box, PAL.roof, M(1.1, 0.22, 0.5, 0, 0, 0, 2.6, 0.12, 1.53));   // the stripe
  S.add(G.box, '#C98B55', M(1.05, 0.4, 0.5, 0, 0, 0, 2.6, 0.05, 1.36));   // deck
  S.add(G.box, PAL.white, M(0.75, 0.7, 0.5, 0, 0, 0, 1.6, 0.55, 1.1), 0.03); S.add(G.box, '#3A4A6B', M(0.75, 0.75, 0.5, 0, 0, 0, 1.45, 0.16, 1.13));   // cabin + window band
  S.add(G.box, PAL.white, M(0.4, 1.12, 0.5, 0, 0, 0, 0.7, 0.32, 0.9), 0.03); S.add(G.box, '#9FE0FF', M(0.4, 1.14, 0.5, 0, 0, 0, 0.72, 0.12, 0.8));   // the bridge
  for(const z of [0.22, 0.78]){ S.add(new T.CylinderGeometry(0.16, 0.19, 0.6, 10), PAL.roof, M(1.25, 1.24, z), 0.02); S.add(new T.CylinderGeometry(0.165, 0.165, 0.1, 10), '#2B2D42', M(1.25, 1.55, z)); }
  for(const z of [-0.21, 1.21]) S.add(new T.TorusGeometry(0.12, 0.04, 6, 12), '#FF6B5A', M(1.9, 0.58, z));   // lifebuoys (3d-pr3: rest on the deck edge)
  return {b: S.b, tops: [1.0, 1.0, 0.55, 1.0, 1.0, 0.55], bob: true}; }
function raft(o){ const S = shapeX('raft', o);   // 🛟 2×2: a log raft, a tent in team colour, a barrel + a little flag
  for(let i = 0; i < 6; i++) S.add(new T.CylinderGeometry(0.15, 0.15, 1.85, 8), i % 2 ? PAL.wood : '#C48F55', M(0.5, 0.12, -0.38 + i * 0.35, 0, 0, Q), 0.03);
  for(const x of [-0.25, 1.25]) S.add(G.box, PAL.wood3, M(x, 0.27, 0.5, 0, 0, 0, 0.12, 0.06, 1.95));   // cross beams
  S.add(G.prism, PAL.roof, M(0.4, 0.27, 0.5, 0, 0, 0, 1.0, 0.75, 1.2), 0.04); S.add(G.prism, PAL.white, M(0.4, 0.27, 1.11, 0, 0, 0, 0.6, 0.45, 0.02));   // tent + its door
  S.add(new T.CylinderGeometry(0.17, 0.17, 0.36, 10), PAL.wood2, M(1.15, 0.45, 1.15), 0.03); S.add(new T.CylinderGeometry(0.175, 0.175, 0.05, 10), '#6B4A2E', M(1.15, 0.5, 1.15));
  S.add(G.cyl6, PAL.wood2, M(1.2, 0.85, -0.15, 0, 0, 0, 0.05, 1.2, 0.05)); S.add(G.box, PAL.yellow, M(1.37, 1.32, -0.15, 0, 0, 0, 0.32, 0.2, 0.03));
  return {b: S.b, tops: [1.0, 0.45, 1.0, 0.55], bob: true}; }
function cottage(o){ const S = shapeX('cottage', o);   // 🏡 L: a long house + its wing, red-team roof, chimney, flower boxes
  S.add(G.box, PAL.sand, M(0, 0.05, 1, 0, 0, 0, 0.92, 0.12, 2.9), 0.04); S.add(G.box, PAL.sand, M(0.75, 0.05, 2, 0, 0, 0, 1.4, 0.12, 0.92), 0.04);
  S.add(G.box, '#FFF1D6', M(0, 0.48, 0.95, 0, 0, 0, 0.78, 0.75, 2.6), 0.05); S.add(G.box, '#FFF1D6', M(0.7, 0.48, 2, 0, 0, 0, 1.2, 0.75, 0.78), 0.05);   // walls
  S.add(G.prism, PAL.roof, M(0, 0.86, 0.92, 0, 0, 0, 1.0, 0.62, 2.8), 0.05); S.add(G.prism, PAL.roof, M(0.75, 0.86, 2, 0, Q, 0, 1.0, 0.62, 1.35), 0.05);   // two gables
  S.add(G.box, PAL.stone2, M(0.08, 1.45, 0.3, 0, 0, 0, 0.2, 0.5, 0.2), 0.04);   // chimney
  S.add(G.box, PAL.wood3, M(1.31, 0.38, 2, 0, 0, 0, 0.04, 0.5, 0.3));   // the door (end of the wing)
  for(const z of [0.25, 0.95, 1.65]){ S.add(G.box, '#9FE0FF', M(0.4, 0.55, z, 0, 0, 0, 0.03, 0.24, 0.26)); S.add(G.box, '#FF6FA5', M(0.43, 0.38, z, 0, 0, 0, 0.08, 0.07, 0.3)); }
  return {b: S.b, tops: [1.95, 1.5, 1.5, 1.45]}; }
function market(o){ const S = shapeX('market', o);   // 🏪 T: three striped stalls in a row + a clock tower behind the middle one
  S.add(G.box, PAL.stone, M(1, 0.05, 0.5, 0, 0, 0, 2.9, 0.12, 0.9), 0.04); S.add(G.box, PAL.stone, M(1, 0.05, 1, 0, 0, 0, 0.9, 0.12, 0.95), 0.04);
  const fruit = ['#FF5A5F', '#FFD23F', '#7CCB6A'];
  for(let i = 0; i < 3; i++){ const x = i;
    S.add(G.box, PAL.wood, M(x, 0.3, -0.12, 0, 0, 0, 0.8, 0.36, 0.32), 0.04);   // the counter
    for(let f = 0; f < 3; f++) S.add(G.ico0, fruit[(i + f) % 3], M(x - 0.24 + f * 0.24, 0.53, -0.14, 0, 0, 0, 0.16));
    for(const dx of [-0.36, 0.36]) for(const z of [-0.3, 0.3]) S.add(G.cyl6, PAL.wood2, M(x + dx, 0.5, z, 0, 0, 0, 0.05, 0.9, 0.05));
    for(let st = 0; st < 4; st++) S.add(G.box, st % 2 ? PAL.white : PAL.roof, M(x - 0.3 + st * 0.2, 1.0, 0, 0.32, 0, 0, 0.2, 0.05, 0.82), 0.02); }   // the striped awning
  S.add(G.box, PAL.stone, M(1, 0.75, 1.05, 0, 0, 0, 0.6, 1.4, 0.6), 0.04); S.add(G.cone4, PAL.roof, M(1, 1.7, 1.05, 0, Q / 2, 0, 0.9, 0.5, 0.9), 0.04);   // clock tower
  S.add(new T.CylinderGeometry(0.17, 0.17, 0.04, 14), PAL.white, M(1, 1.2, 0.74, Q, 0, 0)); S.add(G.box, '#2B2D42', M(1, 1.24, 0.715, 0, 0, 0, 0.03, 0.12, 0.02));
  return {b: S.b, tops: [1.15, 1.15, 1.15, 2.0]}; }
const PIECES = {fort, lighthouse, hut, boat, canoe, castle, ferry, raft, cottage, market};
const SHAPED = {castle: 1, ferry: 1, raft: 1, cottage: 1, market: 1};
function windsock(){ const b = new Bld(); b.add(G.cyl6, '#EDEDED', M(0, 0.75, 0, 0, 0, 0, 0.06, 1.5, 0.06)); b.add(G.ico0, PAL.roof, M(0, 1.52, 0, 0, 0, 0, 0.09));
  for(let i = 0; i < 4; i++) b.add(new T.CylinderGeometry(0.15 - i * 0.025, 0.17 - i * 0.025, 0.22, 8), i % 2 ? '#FFFFFF' : '#FF6B3D', M(0.12 + i * 0.22, 1.36, 0, 0, 0, Q), 0.02);
  return b.mesh(); }
function palm(){ const b = new Bld(); for(let i = 0; i < 5; i++) b.add(new T.CylinderGeometry(0.07 - i * 0.006, 0.085 - i * 0.006, 0.34, 6), i % 2 ? PAL.trunk : '#8C5F33', M(0.04 * i * i * 0.4, 0.17 + i * 0.32, 0, 0, 0, -0.05 * i), 0.04);
  for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; b.add(G.ico1, i % 2 ? PAL.leaf : PAL.leaf2, M(0.3 + Math.cos(a) * 0.42, 1.62 - 0.12, Math.sin(a) * 0.42, 0, -a, 0.5, 0.75, 0.08, 0.26), 0.06); }
  b.add(G.ico0, '#7A4E25', M(0.33, 1.52, 0.06, 0, 0, 0, 0.12)); b.add(G.ico0, '#7A4E25', M(0.25, 1.5, -0.07, 0, 0, 0, 0.11)); return b.geo(); }
function rock(){ const b = new Bld(); b.add(G.ico0, '#B8A48A', M(0, 0.12, 0, 0.3, 0.5, 0, 0.5, 0.32, 0.42), 0.08); b.add(G.ico0, '#A08C72', M(0.22, 0.08, 0.12, 0.6, 0.1, 0, 0.28, 0.2, 0.26), 0.08);
  b.add(G.ico1, '#E86A9A', M(-0.18, 0.12, 0.2, 0, 0, 0, 0.16)); b.add(G.ico1, PAL.leaf, M(-0.25, 0.08, 0.1, 0, 0, 0, 0.2, 0.12, 0.2)); return b.geo(); }
  const SZ = {'pp-fort1':  [5.04,  1.04,  2.29],  'pp-lighthouse1':  [4.14,  1.66,  2.43],  'pp-hut1':  [2.9,  2.19,  2.04],  'pp-boat1':  [3.12,  0.88,  2.46],  'pp-canoe1':  [2.2,  0.85,  0.83],  'pp-castle1':  [3.92,  1.92,  2.43],  'pp-ferry1':  [3.22,  1.53,  1.65],  'pp-raft1':  [1.95,  2.05,  1.48],  'pp-cottage1':  [1.95,  2.98,  1.71],  'pp-market1':  [2.9,  1.87,  1.96],  'pp-windsock1':  [0.93,  0.34,  1.56],  'pp-palm1':  [1.5,  1.3,  1.68],  'pp-rock1':  [0.7,  0.47,  0.3]};
  const pc = (code, name, tags, kind, run) => P.add(code, {name, tags, kind, size: SZ[code], story: 'Paintpult paint islands', by: '🏝️ Paintpult3DPieces → 3dkit 3d-pr3'}, x => { X = x; try { const r = run(x.o) || {}; return {tops: r.tops}; } finally { X = null; } });
  pc('pp-fort1', '🏰 fort, 5 squares (2 towers + keep)', 'fort castle wall tower board piece paintpult', 'small', () => fort());
  pc('pp-lighthouse1', '🗼 lighthouse, 4 squares', 'lighthouse tower sea board piece paintpult', 'small', () => lighthouse());
  pc('pp-hut1', '🏠 hut, 3 squares', 'hut house village board piece paintpult', 'small', () => hut());
  pc('pp-boat1', '⛵ boat, 3 squares', 'boat sail ship sea board piece paintpult', 'small', () => boat());
  pc('pp-canoe1', '🛶 canoe, 2 squares', 'canoe boat paddle board piece paintpult', 'small', () => canoe());
  pc('pp-castle1', '🏯 castle 2×4 {dir: 0–7}', 'castle yard towers keep shaped board piece paintpult', 'small', o => castle(o.dir | 0));
  pc('pp-ferry1', '⛴️ ferry 2×3 {dir}', 'ferry boat ship shaped board piece paintpult', 'small', o => ferry(o.dir | 0));
  pc('pp-raft1', '🛟 raft 2×2 {dir}', 'raft logs float shaped board piece paintpult', 'small', o => raft(o.dir | 0));
  pc('pp-cottage1', '🏡 cottage L {dir}', 'cottage house garden shaped board piece paintpult', 'small', o => cottage(o.dir | 0));
  pc('pp-market1', '🏪 market T {dir}', 'market stall shop clock shaped board piece paintpult', 'small', o => market(o.dir | 0));
  pc('pp-windsock1', '💨 windsock', 'windsock wind pole flag paintpult', 'small', () => { windsock(); });
  pc('pp-palm1', '🌴 small palm (edge décor)', 'palm tree beach edge decor paintpult', 'small', () => { palm(); });
  pc('pp-rock1', '🪨 rock + flower (edge décor)', 'rock stone flower edge decor paintpult', 'small', () => { rock(); });
});
/* 🕹️ 3d-pr6 Chase models (📨 🏝️ pp-mo49): from Paintpult_chase.html build3d (pp-r4c c0864ef), shapes line for line · the game runs them along +X → turned to the pool's front (+z) · 1 unit = 1 board square
   Named parts the game moves / recolours each frame (find them with g.getObjectByName): carriage 'body' (built white: give it your own paint material) · Smudge 'body' · 'tail' · 'eyes' · 'coat' (hidden paint blob, white) */
RECIPES.push(P => {
  const T = P.T, G = P.G, M = (...a) => K0M(...a), Q = Math.PI / 2;
  const turn = x => x.M(0, 0, 0, 0, -Q, 0);   /* game +X → pool +z */
  const A = (x, base) => ({add(g, c, m, j){ x.b.add(g, c, m ? x.mm(base, m) : base, j); return this; }});
  const part = (x, base, name, fill, hidden) => { const b = new KK.Bld(); fill(b); const m = b.mesh(); m.name = name; if(hidden) m.visible = false; x.extra(m, base); return m; };
  P.add('pp-loco1', {name: 'toy steam engine {boiler}', tags: 'train engine loco locomotive steam toy rail chase tagger paintpult', kind: 'small', size: [0.71, 1.22, 1.22], story: 'Train Tagger: it leads the moving train round the island', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const lb = A(x, x.mm(turn(x), M(0, -0.1, 0))), boil = x.o.boiler || '#2F6FD6';
    lb.add(G.box, '#2B2D42', M(0, 0.32, 0, 0, 0, 0, 1.0, 0.16, 0.62), 0.02);
    lb.add(new T.CylinderGeometry(0.27, 0.27, 0.62, 14), boil, M(0.12, 0.6, 0, 0, 0, Q), 0.03); lb.add(new T.CylinderGeometry(0.29, 0.29, 0.05, 14), '#FFD23F', M(0.44, 0.6, 0, 0, 0, Q));
    lb.add(new T.CylinderGeometry(0.09, 0.12, 0.3, 10), '#2B2D42', M(0.32, 0.98, 0), 0.02); lb.add(new T.CylinderGeometry(0.15, 0.09, 0.1, 10), '#2B2D42', M(0.32, 1.17, 0));
    lb.add(G.box, '#F7F4EC', M(-0.3, 0.72, 0, 0, 0, 0, 0.42, 0.62, 0.62), 0.03); lb.add(G.box, '#E8574B', M(-0.3, 1.06, 0, 0, 0, 0, 0.54, 0.07, 0.72), 0.03);
    for(const z of [-0.315, 0.315]) lb.add(G.box, '#9FE0FF', M(-0.3, 0.8, z, 0, 0, 0, 0.24, 0.2, 0.01));
    for(const z of [-0.32, 0.32]) for(const px of [-0.3, 0.05, 0.38]){ lb.add(new T.CylinderGeometry(0.14, 0.14, 0.06, 12), '#C8473B', M(px, 0.24, z, Q, 0, 0), 0.02); lb.add(new T.CylinderGeometry(0.05, 0.05, 0.07, 8), '#FFD23F', M(px, 0.24, z, Q, 0, 0)); }
    lb.add(G.cone4, '#C8473B', M(0.58, 0.24, 0, 0, Q / 2, -Q, 0.42, 0.2, 0.42), 0.02); lb.add(G.ico0, '#FFF3B0', M(0.47, 0.62, 0, 0, 0, 0, 0.08)); });
  P.add('pp-carriage1', {name: 'train carriage, paintable body (part \'body\')', tags: 'train carriage wagon car rail paint chase tagger paintpult', kind: 'small', size: [0.67, 1.02, 0.82], story: 'each splat paints a carriage your colour', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const B = x.mm(turn(x), M(0, -0.1, 0)), fb = A(x, B); fb.add(G.box, '#2B2D42', M(0, 0.3, 0, 0, 0, 0, 0.92, 0.12, 0.6), 0.02);
    for(const z of [-0.3, 0.3]) for(const px of [-0.27, 0.27]){ fb.add(new T.CylinderGeometry(0.12, 0.12, 0.06, 12), '#3A3A44', M(px, 0.22, z, Q, 0, 0), 0.02); fb.add(new T.CylinderGeometry(0.045, 0.045, 0.07, 8), '#FFD23F', M(px, 0.22, z, Q, 0, 0)); }
    fb.add(G.box, '#3A3A44', M(0.5, 0.3, 0, 0, 0, 0, 0.1, 0.05, 0.08));
    for(const z of [-0.295, 0.295]) for(const px of [-0.2, 0.2]) fb.add(G.box, '#9FE0FF', M(px, 0.64, z, 0, 0, 0, 0.22, 0.18, 0.01));
    part(x, B, 'body', b => { b.add(G.box, x.o.body || '#FFFFFF', M(0, 0.6, 0, 0, 0, 0, 0.84, 0.46, 0.58), 0.05); b.add(G.box, x.o.body || '#FFFFFF', M(0, 0.88, 0, 0, 0, 0, 0.94, 0.07, 0.66), 0.03); }); });
  P.add('pp-smudge1', {name: 'Smudge the raccoon (parts body · tail · eyes · coat)', tags: 'raccoon smudge thief animal character chibi chase catcher paintpult', kind: 'hero', size: [0.5, 1.17, 1.16], story: 'Thief Catcher: the paint-pot thief who hides in the fog', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const B = turn(x);
    part(x, B, 'body', rb => { rb.add(G.ico1, '#8E8A93', M(0, 0.36, 0, 0, 0, 0, 0.34, 0.32, 0.3), 0.04); rb.add(G.ico1, '#D9D3CC', M(0.12, 0.32, 0, 0, 0, 0, 0.2, 0.22, 0.24), 0.02);
      rb.add(G.ico1, '#9A96A0', M(0.08, 0.78, 0, 0, 0, 0, 0.3, 0.27, 0.32), 0.04); rb.add(G.ico1, '#E9E4DE', M(0.3, 0.72, 0, 0, 0, 0, 0.13, 0.1, 0.14));
      rb.add(G.box, '#2A2233', M(0.24, 0.8, 0, 0, 0, 0.1, 0.12, 0.1, 0.5), 0.03); rb.add(G.ico1, '#2A2233', M(0.42, 0.74, 0, 0, 0, 0, 0.045));
      for(const s of [-1, 1]){ rb.add(new T.ConeGeometry(0.1, 0.2, 6), '#8E8A93', M(0.02, 1.06, s * 0.18, s * 0.3, 0, 0), 0.03); rb.add(new T.ConeGeometry(0.05, 0.1, 6), '#2A2233', M(0.04, 1.06, s * 0.18, s * 0.3, 0, 0));
        rb.add(G.cyl6, '#5A5560', M(0.1, 0.1, s * 0.14, 0, 0, 0, 0.07, 0.2, 0.07)); } });
    part(x, B, 'tail', tl => { for(let k = 0; k < 5; k++) tl.add(G.ico1, k % 2 ? '#2A2233' : '#B8B3BC', M(-0.24 - k * 0.11, 0.3 + k * 0.07, 0, 0, 0, 0, 0.12 - k * 0.008)); });
    part(x, B, 'eyes', eb => { for(const s of [-1, 1]){ eb.add(G.ico1, '#FFFFFF', M(0.3, 0.84, s * 0.1, 0, 0, 0, 0.07)); eb.add(G.ico0, '#1A1420', M(0.34, 0.84, s * 0.1, 0, 0, 0, 0.04)); } });
    part(x, B, 'coat', pc => pc.add(G.ico1, '#FFFFFF', M(0.02, 0.6, 0, 0, 0, 0, 0.4, 0.5, 0.36), 0.1), !x.o.coat); });
  P.add('pp-paw1', {name: 'paw print (pad + 4 toe beans, flat)', tags: 'paw print footprint track clue raccoon chase catcher paintpult', kind: 'small', size: [0.24, 0.24, 0.03], story: 'a clue: it points the way Smudge ran', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const pw = A(x, x.mm(turn(x), M(0, 0.012, 0))); pw.add(G.ico1, '#5A3E2B', M(0, 0, 0, 0, 0, 0, 0.13, 0.03, 0.11)); [[-0.1, -0.12], [-0.035, -0.16], [0.035, -0.16], [0.1, -0.12]].forEach(([px, z]) => pw.add(G.ico1, '#5A3E2B', M(px, 0, z, 0, 0, 0, 0.04, 0.025, 0.045))); });
  P.add('pp-sock1', {name: 'dropped striped sock', tags: 'sock striped clue laundry dropped chase catcher paintpult', kind: 'small', size: [0.48, 0.34, 0.11], story: 'a clue: Smudge drops one every 3rd run', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const sk = A(x, turn(x)); sk.add(G.box, '#FFFFFF', M(0, 0.06, 0, 0, 0, 0, 0.16, 0.1, 0.42), 0.04); sk.add(G.box, '#FFFFFF', M(0.1, 0.06, 0.18, 0, 0, 0, 0.3, 0.1, 0.16), 0.04);
    for(const z of [-0.14, -0.04, 0.06]) sk.add(G.box, '#E8574B', M(0, 0.065, z, 0, 0, 0, 0.17, 0.105, 0.05)); sk.add(G.box, '#2F6FD6', M(0, 0.065, -0.2, 0, 0, 0, 0.17, 0.105, 0.04)); });
});
// 🗂️ FAMILY pp END

// 🗂️ FAMILY fl START — 🎯 Flingdom: the Great Fling Fair's range, dojo, circle + 🏰 Siege Yard props (festival paint kept as built — guard skipped · wood, hay, straw + stone get painted grime) · from 🎯 Flingdom stages (FlingdomSiege parts · Bow · Ride · Kyudo · Field · Circle), 3d-pr4 — front = +z (engines shoot + archers face +z; the game's yard / range runs to −z → rotation.y = π); the 🎯 chat swaps to PR.make in its own round
RECIPES.push(P => {
  const T = P.T, {wear} = P, M = (...a) => K0M(...a);
  const C = {wood: '#B07A45', woodD: '#7A4E28', woodL: '#D9A866', rope: '#D8C08A', iron: '#4A5560', green: '#2FA562', gold: '#FFD23F', navy: '#1C2F5E', red: '#E0533D', hay: '#F2CF63', hayD: '#D9AE3D', hayB: '#C79A2E',
    pumpkin: '#F08A24', stem: '#3E7A2A', stone: '#9AA0A6', balloon: '#5BC0EB', string: '#F4F1E8', straw: '#D9B865', strawD: '#C7A24E', post: '#7A5230', postD: '#5B3A1E', steel: '#9AA4B2', pole: '#F4F4F4', cream: '#FFF6DA',
    sand: '#D8C08E', sandD: '#CDB17A', cedar: '#6E4B2A', roof: '#5A4636', roofD: '#4A392C', floor: '#C9A46A', plank: '#B08C55', paper: '#E9DFC8', slat: '#7A5A36', pad: '#B9B4AE', cage: '#5D6B7E', ink: '#16161A', bone: '#FAFAF5', rim: '#8A6A3E'};
  const WORN = new Set([C.wood, C.woodD, C.woodL, C.rope, C.hay, C.hayD, C.stone, C.straw, C.strawD, C.post, C.postD, C.sand, C.sandD, C.cedar, C.roof, C.roofD, C.floor, C.slat, C.pad]);
  const BOX = new T.BoxGeometry(1, 1, 1), PEN = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0, -0.5); s.lineTo(0.8, -0.25); s.lineTo(0, 0); const g = new T.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: false}); g.translate(0, 0, -0.015); return g; })();
  const NET = new T.MeshBasicMaterial({color: '#DCE6F2', transparent: true, opacity: 0.16, side: T.DoubleSide, depthWrite: false});
  /* F(x, base) = the Siege Yard's own little helpers (box · cyl · ball · beam · wheel · pennant · flagPole · ammo), kept as they were, drawing into the pool builder · .at() = a child frame (arm, sling …) */
  function F(x, base){ const put = (g, c, m) => { const at = x.mm(base, m); if(WORN.has(c)) x.b.paintV(g, wear(c, {foot: 0.14, top: 0.16, speck: 0.06}), at); else x.b.add(g, c, at); };
    const f = {
      at: (px, py, pz, rx, ry, rz) => F(x, x.mm(base, M(px, py, pz, rx, ry, rz))),
      box: (w, h, d, c, px, py, pz, rx, ry, rz) => put(BOX, c, M(px || 0, py || 0, pz || 0, rx || 0, ry || 0, rz || 0, w, h, d)),
      cyl: (r1, r2, h, c, px, py, pz, seg, rx, ry, rz) => put(new T.CylinderGeometry(r1, r2, h, seg || 10), c, M(px || 0, py || 0, pz || 0, rx || 0, ry || 0, rz || 0)),
      ball: (r, c, px, py, pz, sx, sy, sz) => put(new T.SphereGeometry(r, 12, 8), c, M(px || 0, py || 0, pz || 0, 0, 0, 0, sx || 1, sy || 1, sz || 1)),
      beam: (a, b, t, c) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize());
        put(BOX, c, new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new T.Vector3(t, L, t))); },
      wheel: (r, px, py, pz) => { f.cyl(r, r, 0.22, C.woodD, px, py, pz, 12, 0, 0, Math.PI / 2); f.cyl(r * 0.3, r * 0.3, 0.26, C.gold, px, py, pz, 8, 0, 0, Math.PI / 2); },
      flat: (g, c, px, py, pz) => put(g, c, M(px, py, pz)),
      pennant: (px, py, pz, c, s) => { s = s || 1; put(PEN, c, M(px, py, pz, 0, 0, 0, s, s, 1)); },
      flagPole: (px, py, pz, h, c) => { f.cyl(0.05, 0.05, h, C.woodD, px, py + h / 2, pz, 6); f.pennant(px, py + h, pz, c, 1.2); },
      ammo: (kind, px, py, pz) => { if(kind === 'pumpkin'){ f.ball(0.32, C.pumpkin, px, py, pz, 1, 0.8, 1); f.cyl(0.04, 0.05, 0.14, C.stem, px, py + 0.28, pz, 6); return; }
        if(kind === 'hay') return f.cyl(0.28, 0.28, 0.4, C.hay, px, py, pz, 8); if(kind === 'balloon') return f.ball(0.3, C.balloon, px, py, pz, 1, 1.15, 1); f.ball(0.26, C.stone, px, py, pz); },
      robot: (col, pose) => { f.box(0.42, 0.56, 0.3, col, 0, 0.64, 0); f.box(0.36, 0.3, 0.3, '#E8ECF0', 0, 1.05, 0); f.ball(0.045, '#0E1E42', -0.08, 1.07, -0.16); f.ball(0.045, '#0E1E42', 0.08, 1.07, -0.16);
        f.cyl(0.015, 0.015, 0.2, C.iron, 0, 1.3, 0, 4); f.ball(0.05, C.red, 0, 1.42, 0); f.box(0.12, 0.38, 0.12, C.iron, -0.11, 0.19, 0); f.box(0.12, 0.38, 0.12, C.iron, 0.11, 0.19, 0);
        const ar = (sx, rx, rz) => f.at(sx * 0.27, 0.8, 0, rx, 0, rz).box(0.1, 0.4, 0.1, C.iron, 0, -0.15, 0);
        if(pose === 'wave'){ ar(-1, 0, 0.2); ar(1, 0, -2.6); } else if(pose === 'pull'){ ar(-1, -1.1, 0); ar(1, -1.1, 0); } else if(pose === 'push'){ ar(-1, -1.5, 0); ar(1, -1.5, 0); } else { ar(-1, 0, 0.12); ar(1, 0, -0.12); } } };
    return f; }
  const yard = x => F(x, x.M(0, 0, 0, 0, Math.PI, 0));   /* the Siege Yard built its engines shooting toward −z → turned to the pool's front (+z) */
  const fl = (code, meta, fn) => P.add(code, Object.assign({story: 'the Great Fling Fair', by: '🎯 Flingdom → 3dkit 3d-pr4'}, meta), fn);

  /* ================= 🏰 Siege Yard (FlingdomSiege parts — Tinker Quill's Rope Day machines, painted festival colours) ================= */
  fl('fl-treb1', {name: 'trebuchet {arm 0 cocked…1 thrown, kg, ammo, sling}', tags: 'trebuchet siege engine throw counterweight wheels castle fair flingdom', kind: 'hero', size: [2.93, 4.28, 6.26], story: 'Tinker Quill\'s Rope Day trebuchet, Siege Yard'}, x => {
    const f = yard(x), o = x.o, H = 4.2, a = o.arm != null ? o.arm : 0;
    [-0.9, 0.9].forEach(px => { f.beam([px, 0.3, 1.6], [px, H, 0], 0.22, C.wood); f.beam([px, 0.3, -1.6], [px, H, 0], 0.22, C.wood); f.box(0.24, 0.24, 3.6, C.woodD, px, 0.3, 0); });
    f.box(2.0, 0.2, 0.2, C.woodD, 0, 0.32, 1.6); f.box(2.0, 0.2, 0.2, C.woodD, 0, 0.32, -1.6); [-1.1, 1.1].forEach(px => [-1.3, 1.3].forEach(pz => f.wheel(0.38, px, 0.38, pz)));
    f.cyl(0.12, 0.12, 2.1, C.iron, 0, H, 0, 8, 0, 0, Math.PI / 2);
    const ar = -1.05 + a * 2.0, arm = f.at(0, H, 0, ar, 0, 0); arm.box(0.2, 0.2, 6.4, C.woodL, 0, 0, -1.6); arm.box(0.26, 0.26, 0.5, C.gold, 0, 0, 1.5);
    const cw = arm.at(0, 0, 1.5, -ar, 0, 0), s = 0.7 + 0.5 * Math.cbrt((o.kg || 200) / 200);
    cw.beam([0, 0, 0], [0, -0.9, 0], 0.08, C.iron); cw.box(1.1 * s, 0.9 * s, 0.9 * s, C.navy, 0, -0.9 - 0.45 * s, 0); cw.box(1.14 * s, 0.14, 0.94 * s, C.gold, 0, -0.9 - 0.2 * s, 0);
    if(a < 0.5 && x.on('ammo')){ const L = o.sling || 2, sl = arm.at(0, 0, -4.8, -ar, 0, 0); sl.beam([0, 0, 0], [0, -0.2, L * 0.55], 0.04, C.rope); sl.at(0, -0.25, L * 0.55).ammo(o.ammo || 'stone', 0, 0, 0); }
    if(x.on('flags')){ f.flagPole(0, H + 0.12, 0, 1.4, C.green); f.pennant(-0.9, H - 0.4, 0.05, C.gold); f.pennant(0.9, H - 0.4, 0.05, C.navy); }
    return {H, armY: H}; });
  fl('fl-cata1', {name: 'spring catapult {bend 0…1, ammo}', tags: 'catapult siege engine spring arm cup pumpkin wheels fair flingdom', kind: 'hero', size: [2.63, 3.1, 2.9], story: 'the bent-wood catapult, Siege Yard'}, x => {
    const f = yard(x), o = x.o; f.box(1.6, 0.3, 3.0, C.wood, 0, 0.6, 0); [-0.9, 0.9].forEach(px => [-1.1, 1.1].forEach(pz => f.wheel(0.45, px, 0.45, pz)));
    f.beam([-0.7, 0.7, -0.6], [-0.7, 2.0, -0.6], 0.2, C.woodD); f.beam([0.7, 0.7, -0.6], [0.7, 2.0, -0.6], 0.2, C.woodD); f.box(1.6, 0.2, 0.22, C.red, 0, 2.0, -0.6);
    const arm = f.at(0, 0.85, 1.0, 1.0 - (o.bend != null ? o.bend : 0.8) * 0.5, 0, 0); arm.box(0.2, 0.2, 2.4, C.woodL, 0, 0, -1.2);
    arm.cyl(0.36, 0.22, 0.24, C.woodD, 0, 0.12, -2.4, 10); if(x.on('ammo')) arm.ammo(o.ammo || 'pumpkin', 0, 0.42, -2.4);
    f.cyl(0.3, 0.3, 1.2, C.rope, 0, 0.85, 1.0, 10, 0, 0, Math.PI / 2); if(x.on('flags')){ f.pennant(0.8, 2.1, -0.6, C.gold); f.flagPole(-0.8, 2.1, -0.6, 0.8, C.green); } });
  fl('fl-mang1', {name: 'mangonel + rope team of toy robots {n 0…6, ammo}', tags: 'mangonel siege engine rope pull team robot crew wheels fair flingdom', kind: 'set', size: [3.44, 7.68, 3.92], story: 'six toy robots pull the ropes, Siege Yard'}, x => {
    const f = yard(x), o = x.o, n = x.on('crew') ? (o.n != null ? o.n : 6) : 0; f.box(2.2, 0.3, 3.2, C.wood, 0, 0.5, 0); [-1.2, 1.2].forEach(px => [-1.2, 1.2].forEach(pz => f.wheel(0.42, px, 0.42, pz)));
    f.beam([-0.8, 0.6, 0], [-0.8, 3.2, 0], 0.22, C.woodD); f.beam([0.8, 0.6, 0], [0.8, 3.2, 0], 0.22, C.woodD); f.cyl(0.1, 0.1, 1.8, C.iron, 0, 3.2, 0, 8, 0, 0, Math.PI / 2);
    const arm = f.at(0, 3.2, 0, -0.5, 0, 0); arm.box(0.2, 0.2, 5.0, C.woodL, 0, 0, -1.2); if(x.on('ammo')) arm.ammo(o.ammo || 'hay', 0, 0.3, -3.6); arm.box(0.2, 0.2, 0.2, C.woodL, 0, 0.1, -3.6);
    for(let i = 0; i < n; i++){ const px = -1.4 + (i % 3) * 1.4, pz = 2.4 + Math.floor(i / 3) * 0.9; f.beam([0, 2.3, 1.3], [px, 0.9, pz + 0.12], 0.04, C.rope); f.at(px, 0, pz + 0.3, 0.15, 0, 0).robot(i % 2 ? C.green : C.navy, 'pull'); }
    f.beam([0, 2.3, 1.3], [0, 3.1, 0.1], 0.04, C.rope); if(x.on('flags')) f.pennant(0, 3.6, 0, C.red); f.cyl(0.03, 0.03, 0.3, C.woodD, 0, 3.4, 0, 5); });
  fl('fl-ball1', {name: 'siege ballista (giant bow on a stand) {draw}', tags: 'ballista siege bow spear crank stand fair flingdom', kind: 'hero', size: [3.51, 3.07, 2.43], story: 'the giant bow that shoots a spear, Siege Yard'}, x => {
    const f = yard(x), o = x.o; f.beam([0, 0, 0.8], [0, 1.45, 0], 0.18, C.woodD); f.beam([-0.7, 0, -0.6], [0, 1.45, 0], 0.18, C.woodD); f.beam([0.7, 0, -0.6], [0, 1.45, 0], 0.18, C.woodD);
    const top = f.at(0, 1.55, 0, 0.08, 0, 0); top.box(0.3, 0.22, 2.6, C.wood, 0, 0, 0);
    x.b.add(new T.TubeGeometry(new T.CatmullRomCurve3([[-1.7, 0, 0.1], [-0.8, 0, -0.75], [0, 0, -0.95], [0.8, 0, -0.75], [1.7, 0, 0.1]].map(p => new T.Vector3(...p))), 20, 0.09, 6), C.woodL, x.mm(x.M(0, 0, 0, 0, Math.PI, 0), M(0, 1.55, 0, 0.08, 0, 0)));
    const back = (o.draw != null ? o.draw : 0.9) * 0.9; top.beam([-1.7, 0, 0.1], [0, 0, back], 0.03, C.string); top.beam([1.7, 0, 0.1], [0, 0, back], 0.03, C.string);
    if(x.on('spear')){ top.box(0.07, 0.07, 2.2, C.woodD, 0, 0.15, back - 1.1); top.cyl(0.0, 0.1, 0.3, C.iron, 0, 0.15, back - 2.35, 6, -Math.PI / 2, 0, 0); }
    top.cyl(0.2, 0.2, 0.1, C.gold, 0.2, 0, 1.2, 8, 0, 0, Math.PI / 2); if(x.on('flags')) f.flagPole(0, 1.66, 1.2, 0.7, C.gold); });
  fl('fl-ram1', {name: 'battering ram shed with a toy dragon-head log {team, swing}', tags: 'ram siege shed roof log dragon wheels fair flingdom', kind: 'hero', size: [2.42, 4.37, 4.25], story: 'the roofed ram cart, Siege Yard'}, x => {
    const f = yard(x), o = x.o; [-0.9, 0.9].forEach(px => { f.beam([px, 0.4, 1.4], [px, 2.2, 1.4], 0.18, C.woodD); f.beam([px, 0.4, -1.4], [px, 2.2, -1.4], 0.18, C.woodD); f.box(0.2, 0.2, 3.2, C.woodD, px, 0.45, 0); f.wheel(0.42, px * 1.15, 0.42, 1.0); f.wheel(0.42, px * 1.15, 0.42, -1.0); });
    f.box(2.0, 0.16, 0.16, C.woodD, 0, 2.15, 1.4); f.box(2.0, 0.16, 0.16, C.woodD, 0, 2.15, -1.4);
    x.b.add(new T.CylinderGeometry(1.4, 1.4, 3.4, 3, 1), o.team || C.red, x.mm(x.M(0, 0, 0, 0, Math.PI, 0), M(0, 2.85, 0, Math.PI / 2, Math.PI, 0)));   /* 3d-pr4: ridge UP (the game's rotation.z tipped the roof over on its side) */
    if(x.on('log')){ const lg = f.at(0, 2.1, 0, o.swing != null ? o.swing : 0.15, 0, 0); lg.beam([0, 0, 0.8], [0, -0.8, 0.8], 0.03, C.rope); lg.beam([0, 0, -0.8], [0, -0.8, -0.8], 0.03, C.rope);
      lg.cyl(0.26, 0.26, 3.6, C.woodL, 0, -0.85, -0.2, 10, Math.PI / 2, 0, 0); lg.ball(0.36, C.green, 0, -0.85, -2.1, 1, 1, 1.3); lg.ball(0.07, '#F4F1E8', 0.16, -0.72, -2.4); lg.ball(0.07, '#F4F1E8', -0.16, -0.72, -2.4); } });
  fl('fl-tower1', {name: 'siege tower on wheels {h, team, flag}', tags: 'siege tower tall wheels drawbridge flap castle fair flingdom', kind: 'set', size: [2.86, 3.4, 8.3], story: 'the tall wooden tower, Siege Yard'}, x => {
    const f = yard(x), o = x.o, h = o.h || 6.5, col = o.team || C.navy;
    for(let i = 0; i < 4; i++){ const w = 2.8 - i * 0.3, y = 0.7 + i * (h / 4); f.box(w, h / 4, w, i % 2 ? C.wood : C.woodL, 0, y + h / 8, 0); f.box(w + 0.06, 0.14, w + 0.06, col, 0, y + h / 4 - 0.1, 0); }
    [-1.3, 1.3].forEach(px => [-1.2, 1.2].forEach(pz => f.wheel(0.5, px, 0.5, pz))); f.box(2.6, 0.24, 2.6, C.woodD, 0, 0.66, 0);
    f.at(0, h + 0.1, -1.0, 0.25, 0, 0).box(1.6, 1.8, 0.14, C.woodD, 0, 0.0, 0); if(x.on('flags')) f.flagPole(0, h + 0.6, 0.6, 1.2, o.flag || C.red); f.box(0.2, 0.06, 0.2, C.woodD, 0, h + 0.62, 0.6);
    return {top: h + 0.7}; });
  fl('fl-mant1', {name: 'mantlet (rolling plank shield) {team}', tags: 'mantlet shield planks wheels siege fair flingdom', kind: 'small', size: [2.6, 1.17, 2.43], story: 'the crews hide behind it, Siege Yard'}, x => {
    const f = yard(x), o = x.o; for(let i = 0; i < 6; i++) f.box(0.42, 2.0, 0.16, i % 2 ? C.wood : C.woodL, -1.05 + i * 0.42, 1.4, 0); f.box(2.6, 0.18, 0.2, o.team || C.gold, 0, 2.2, -0.02); f.box(2.6, 0.18, 0.2, C.woodD, 0, 0.7, -0.02);
    f.beam([0, 1.2, 0.1], [0, 0.0, 0.9], 0.12, C.woodD); f.wheel(0.32, -1.0, 0.32, 0.1); f.wheel(0.32, 1.0, 0.32, 0.1); });
  fl('fl-bridge1', {name: 'bridge cart (folded planks)', tags: 'bridge cart planks deck wheels siege fair flingdom', kind: 'small', size: [2.79, 3.41, 2.39], story: 'the plank bridge for the ditch, Siege Yard'}, x => {
    const f = yard(x); f.box(1.8, 0.24, 3.0, C.wood, 0, 0.62, 0); [-1.0, 1.0].forEach(px => [-1.0, 1.0].forEach(pz => f.wheel(0.4, px, 0.4, pz)));
    for(let i = 0; i < 3; i++) f.box(1.5, 0.16, 2.8, i % 2 ? C.woodL : C.wood, 0, 0.82 + i * 0.16, 0); f.at(0, 1.6, -0.8, -0.6, 0, 0).box(1.5, 0.14, 2.6, C.woodL, 0, 0, 0);
    if(x.on('flags')) f.flagPole(0.7, 1.12, 1.2, 0.6, C.green); });
  fl('fl-robot1', {name: 'toy robot crew {col, pose stand | wave | pull | push}', tags: 'robot toy crew helper team siege fair flingdom', kind: 'small', size: [0.65, 0.36, 1.47], story: 'the toy-robot crews wave and walk home when their engine falls apart'}, x => {
    const o = x.o, f = F(x, x.M()); f.robot(o.col || C.navy, o.pose || 'stand'); });
  fl('fl-ammo1', {name: 'fling ammo {kind stone | pumpkin | hay | balloon}', tags: 'ammo stone pumpkin hay balloon water throw siege fair flingdom', kind: 'small', size: [0.64, 0.64, 0.61], story: 'kid-safe ammo: stones at hay, pumpkins, hay, water balloons'}, x => {
    const k = x.o.kind || 'pumpkin', f = F(x, x.M()), y = {pumpkin: 0.256, hay: 0.2, balloon: 0.345, stone: 0.26}[k] || 0.26; f.ammo(k, 0, y, 0); });
  fl('fl-haywall1', {name: 'hay-bale wall with a gate {n, rows, gate}', tags: 'hay bale wall castle gate straw flags bastia siege fair flingdom', kind: 'set', size: [10.62, 0.82, 3.1], story: 'Dame Bastia\'s hay-bale castle wall'}, x => {
    const o = x.o, f = F(x, x.M()), n = o.n || 8, rows = o.rows || 3, gate = o.gate !== false;
    for(let r = 0; r < rows; r++) for(let i = 0; i < n; i++){ const px = (i - (n - 1) / 2) * 1.25 + (r % 2 ? 0.62 : 0); if(gate && Math.abs(px) < 1.3 && r < 2) continue; f.box(1.2, 0.7, 0.8, (i + r) % 3 ? C.hay : C.hayD, px, 0.35 + r * 0.7, 0); f.box(1.22, 0.06, 0.82, C.hayB, px, 0.47 + r * 0.7, 0); }
    if(gate){ f.box(2.2, 1.4, 0.16, C.woodD, 0, 0.7, 0.1); f.box(2.3, 0.14, 0.2, C.gold, 0, 1.3, 0.12); }
    if(x.on('flags')) for(let i = -1; i <= 1; i += 2) f.flagPole(i * 3.6, rows * 0.7, 0, 1.0, i < 0 ? C.green : C.navy); });
  fl('fl-haytower1', {name: 'Dame Bastia\'s hay tower + the flag to knock off {h}', tags: 'hay tower bale flag target bastia castle siege fair flingdom', kind: 'set', size: [3.2, 3.2, 8.92], story: 'Dame Bastia: "no stone reaches my tower!"'}, x => {
    const o = x.o, f = F(x, x.M()), h = o.h || 6, rows = Math.floor(h / 0.7);
    for(let r = 0; r < rows; r++) for(let k = 0; k < 4; k++){ const a = k * Math.PI / 2 + (r % 2) * Math.PI / 4; f.box(1.2, 0.7, 0.8, (r + k) % 3 ? C.hay : C.hayD, Math.sin(a) * 0.9, 0.35 + r * 0.7, Math.cos(a) * 0.9, 0, a, 0); }
    const top = rows * 0.7; f.cyl(1.6, 1.6, 0.2, C.woodD, 0, top + 0.1, 0, 12); f.cyl(0.07, 0.07, 3, C.woodD, 0, top + 1.5, 0, 6);
    if(x.on('flag')) f.box(1.6, 1.0, 0.04, C.red, 0.8, top + 2.5, 0); f.ball(0.22, C.gold, 0, top + 3.1, 0); return {flagAt: [0.8, top + 2.5, 0]}; });

  /* ================= 🎯 the Range (FlingdomBow · FlingdomRide · FlingdomField) ================= */
  const disc = (x, f, r, rings, px, py, pz) => { f.cyl(r, r, 0.02, rings[0][1], px, py, pz - 0.01, 24, Math.PI / 2, 0, 0); rings.slice(1).forEach(([k, c], i) => f.flat(new T.CircleGeometry(r * k, 24), c, px, py, pz + 0.002 * (i + 1))); };   /* a ring face = one back disc + flat rings in front (cheap: ~24 △ a ring) */
  const face = (x, f, r, px, py, pz) => disc(x, f, r, [[1, C.string], [0.8, '#1C1C22'], [0.6, '#2E9BE6'], [0.4, '#E8413B'], [0.2, C.gold]], px, py, pz);   /* the WA face: white · black · blue · red · gold */
  fl('fl-boss1', {name: 'straw target boss on its stand + ring face {face}', tags: 'archery target boss straw stand face rings bullseye range fair flingdom', kind: 'small', size: [1.32, 1.43, 2.05], story: 'Archer Vela\'s range at the Fair'}, x => {
    const f = F(x, x.M()), Y = 1.35, s = x.o.face || 0.8; f.box(1.3, 1.3, 0.32, C.straw, 0, Y, 0); f.box(1.32, 0.04, 0.34, C.strawD, 0, Y + 0.66, 0);
    [-0.55, 0.55].forEach(sx => f.at(sx, Y - 0.55, -0.2, -0.12, 0, 0).box(0.08, 1.6, 0.08, C.post, 0, 0, 0)); f.at(0, Y - 0.6, -0.8, 0.5, 0, 0).box(0.08, 1.7, 0.08, C.post, 0, 0, 0);
    if(x.on('face')) face(x, f, s / 2, 0, Y, 0.175); return {face: [0, Y, 0.17]}; });
  fl('fl-wflag1', {name: 'wind flag on a pole {c}', tags: 'flag wind pole cloth range field fair flingdom', kind: 'small', size: [0.75, 0.1, 3.0], story: 'two of them show the wind on the range'}, x => {
    const f = F(x, x.M()); f.cyl(0.05, 0.05, 3, C.pole, 0, 1.5, 0, 6); f.box(0.7, 0.42, 0.03, x.o.c || '#FF5A5F', 0.38, 2.75, 0); });
  fl('fl-rball1', {name: 'range ballista on a tripod', tags: 'ballista tripod bow range big archery fair flingdom', kind: 'small', size: [1.5, 2.04, 1.36], story: 'the biggest bow on the Bow Rack'}, x => {
    const f = F(x, x.M(0, 0, 0, 0, Math.PI, 0)), H = 1.25; [[-0.35, 0.3], [0.35, 0.3], [0, -0.45]].forEach(([px, pz]) => f.at(px * 0.5, H / 2, pz * 0.5, -pz * 0.35, 0, px * 0.35).box(0.07, H, 0.07, C.postD, 0, 0, 0));
    f.box(0.16, 0.12, 1.9, '#9A6334', 0, H, -0.2); f.box(1.5, 0.1, 0.1, C.postD, 0, H + 0.02, -1.05); f.box(0.24, 0.08, 0.32, C.steel, 0, H, 0.78, 0, 0, 0);
    f.beam([-0.75, H + 0.04, -1.05], [0, H + 0.08, 0.45], 0.02, C.string); f.beam([0.75, H + 0.04, -1.05], [0, H + 0.08, 0.45], 0.02, C.string); });
  fl('fl-rtarget1', {name: 'ride-range target on a post {h, f face}', tags: 'target post ride mounted archery face straw lane fair flingdom', kind: 'small', size: [0.92, 0.33, 2.01], story: 'the Ride Range: shoot from a galloping pony'}, x => {
    const o = x.o, f = F(x, x.M()), Y = o.h || 1.55, fs = o.f || 0.67, s = fs / 0.8; f.box(1.1 * s, 1.1 * s, 0.28, C.straw, 0, Y, 0); f.box(0.1, Y, 0.1, C.post, 0, Y / 2, -0.12);
    if(x.on('face')) face(x, f, fs / 2, 0, Y, 0.155); return {face: [0, Y, 0.15]}; });
  fl('fl-sflag1', {name: 'sector flag (field edge) {c}', tags: 'flag sector field edge pole stadium throw fair flingdom', kind: 'small', size: [0.96, 0.08, 3.2], story: 'they line the throwing field'}, x => {
    const f = F(x, x.M()); f.cyl(0.04, 0.04, 3.2, C.pole, 0, 1.6, 0, 6); f.box(0.9, 0.7, 0.04, x.o.c || '#C8102E', 0.48, 2.7, 0); });
  fl('fl-dsign1', {name: 'distance board on two legs', tags: 'sign board distance metres marker field fair flingdom', kind: 'small', size: [1.6, 0.17, 1.1], story: 'every 10 m on the throwing field'}, x => {
    const f = F(x, x.M()); f.box(1.6, 1.0, 0.15, '#F2EEE4', 0, 0.6, 0); f.box(1.3, 0.75, 0.02, '#24324A', 0, 0.6, 0.08); [-0.6, 0.6].forEach(px => f.box(0.08, 0.14, 0.08, C.post, px, 0.07, 0)); });
  fl('fl-bunt1', {name: 'bunting string between two poles {len}', tags: 'bunting pennants flags string poles festival party fair flingdom', kind: 'small', size: [6.1, 0.1, 3.6], story: 'festival pennant strings all over the Fair'}, x => {
    const o = x.o, f = F(x, x.M()), L = o.len || 6, n = Math.max(3, Math.round(L / 0.55)), cols = [C.green, C.gold, C.navy];
    [-1, 1].forEach(s => f.cyl(0.05, 0.05, 3.6, C.woodD, s * L / 2, 1.8, 0, 6)); const sag = y => 3.4 - Math.sin(y * Math.PI) * 0.5, pts = [];
    for(let k = 0; k <= 16; k++){ const t = k / 16; pts.push(new T.Vector3(-L / 2 + t * L, sag(t), 0)); } x.b.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, 0.015, 4), '#5A4A2A', x.M());
    for(let k = 1; k < n; k++){ const t = k / n; x.b.add(new T.ConeGeometry(0.5, 1, 3), cols[k % 3], x.M(-L / 2 + t * L, sag(t) - 0.16, 0, Math.PI, 0, 0, 0.4, 0.32, 0.06)); } });

  /* ================= 🎌 the Kyudo hall + ⭕ the throwing circle (FlingdomKyudo · FlingdomCircle) ================= */
  fl('fl-mato1', {name: 'kasumi mato (kyudo target) in a sand block {d}', tags: 'mato kyudo target rings black white sand japan archery fair flingdom', kind: 'small', size: [0.6, 0.5, 0.51], story: 'the Quiet Hall: eight calm steps'}, x => {
    const f = F(x, x.M()), d = x.o.d || 0.36, R = d / 2, Y = R + 0.1; f.box(0.6, 0.18, 0.5, C.sand, 0, 0.09, -0.05); f.box(0.36, 0.5, 0.06, C.sandD, 0, 0.25, -0.18);
    disc(x, f, R, [[1, C.ink], [0.86, C.bone], [0.8, C.ink], [0.74, C.bone], [0.6, C.ink], [0.47, C.bone], [0.41, C.ink], [0.35, C.bone]], 0, Y, -0.09);
    x.b.add(new T.TorusGeometry(R, 0.012, 4, 24), C.rim, x.M(0, Y, -0.1)); });
  fl('fl-azuchi1', {name: 'azuchi: the sand bank + its roof (mato wall)', tags: 'azuchi sand bank roof kyudo target wall dojo japan archery fair flingdom', kind: 'building', size: [7.6, 2.03, 2.68], story: 'the Quiet Hall: the mato stand in its sand'}, x => {
    const f = F(x, x.M()), tk = (c, ax, ay, az, sx, sy, sz) => f.box(sy, sz, sx, c, ay, az, 0.4 - ax);   /* ThrowKit x = along the range (the bank faces +z) */
    tk(C.sand, 0.75, 0, 0.85, 1.3, 7.0, 1.7); tk(C.sandD, 0.2, 0, 0.12, 0.5, 7.0, 0.24); [-3.6, 3.6].forEach(y => { tk(C.cedar, 1.2, y, 1.3, 0.14, 0.14, 2.6); tk(C.cedar, -0.1, y, 1.3, 0.14, 0.14, 2.6); }); tk(C.roof, 0.55, 0, 2.62, 2.0, 7.6, 0.12);
    if(x.on('mato')) [-1.2, 0, 1.2].forEach(px => x.use('fl-mato1', x.M(px, 0.24, 0.6))); });
  fl('fl-dojo1', {name: 'shajō: the kyudo shooting floor + roof + back wall', tags: 'dojo shajo kyudo floor roof hall wood japan archery fair flingdom', kind: 'building', size: [7.6, 5.0, 3.01], story: 'the Quiet Hall, a plain wooden dojo'}, x => {
    const f = F(x, x.M()), tk = (c, ax, ay, az, sx, sy, sz) => f.box(sy, sz, sx, c, ay, az, ax + 1.25);   /* archers shoot toward +z (= ThrowKit +x) */
    tk(C.floor, -1.2, 0, 0.012, 4.6, 7.2, 0.024); for(let i = -3; i <= 3; i++) tk(C.plank, -1.2, i * 1.0, 0.026, 4.6, 0.02, 0.006);
    [[-3.4, -3.5], [-3.4, 3.5], [0.9, -3.5], [0.9, 3.5]].forEach(([ax, ay]) => tk(C.cedar, ax, ay, 1.45, 0.14, 0.14, 2.9));
    tk(C.roof, -1.25, 0, 2.95, 5.0, 7.6, 0.12); tk(C.roofD, 0.95, 0, 2.85, 0.16, 7.6, 0.14);
    if(x.on('wall')){ tk(C.paper, -1.25, -3.55, 1.45, 4.3, 0.08, 2.9); for(let ax = -3.2; ax <= 0.8; ax += 1) tk(C.slat, ax, -3.5, 1.45, 0.06, 0.04, 2.9); tk(C.slat, -1.25, -3.5, 0.9, 4.3, 0.04, 0.06); } });
  fl('fl-cage1', {name: 'throwing circle + safety cage {disc: discus size, cage}', tags: 'circle cage net hammer discus shot put throw pad stadium fair flingdom', kind: 'set', size: [4.59, 3.55, 4.2], story: 'the hammer + discus circle on the Fair field'}, x => {
    const o = x.o, f = F(x, x.M()), r = o.disc ? 1.25 : 1.0675, tall = o.tall || (o.disc ? 3.2 : 4.2), cage = x.on('cage');
    f.cyl(r + 0.15, r + 0.15, 0.016, C.pad, 0, 0.008, 0, 24); x.b.add(new T.TorusGeometry(r, 0.035, 3, 40), C.string, x.M(0, 0.018, 0, Math.PI / 2, 0, 0, 1, 1, 0.5));   /* the white circle line: one flat ring (36 boxes each got their own ink) */
    [-1, 1].forEach(s => f.box(0.75, 0.02, 0.05, C.string, s * (r + 0.4), 0.02, 0));
    if(!cage) return {r};
    const cr = r + 1.2; for(let i = 0; i < 9; i++){ const a = Math.PI - Math.PI * 0.68 + i / 8 * Math.PI * 1.36; f.cyl(0.035, 0.035, tall, C.cage, Math.sin(a) * cr, tall / 2, Math.cos(a) * cr, 6); }   /* open toward the field (+z) */
    const net = new T.Mesh(new T.CylinderGeometry(cr, cr, tall, 28, 1, true, Math.PI - Math.PI * 0.68, Math.PI * 1.36), NET); net.renderOrder = 3; x.extra(net, x.M(0, tall / 2, 0)); return {r}; });
});
// 🗂️ FAMILY fl END

// 🗂️ FAMILY gf START — ⛳ golf clubs (Nogshot: Grandpa Knot carves each club from the moment you earned it) · 5 kinds × looks {look: '' starter | blast · eagle · spin · hay · sure | bronze · silver · gold} + the stand bag · 3DKit 3d-pr5 redesign (Aowu 23:02 "create some for golf") on Golf's club design rules (Drive `Nogshot — club design rules.md`) — paint copied from NogshotClubs (keep in step)
RECIPES.push(P => {
  const T = P.T, M = (...a) => K0M(...a), D = Math.PI / 180, {lathe, rod, tone, wear} = P;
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

let K0M = null, BASEY = 0, BASES = 1;   /* BASEY / BASES = ground height + scale of the prop being built (wear heights follow a prop put on a counter or scaled down) */   /* the kit's M() for frames inside a frame (set by make) */
window.ThreeProps = {version: '3d-pr6', make: K => { K0M = K.M; return make(K); }, PALS, BUDGET, FAM, LOUD, RECIPES};
})();
