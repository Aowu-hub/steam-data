
(function(){
const BUDGET = {small: 800, hero: 5000, set: 8000, building: 12000};
const LOUD = {db: 1, pp: 1, fl: 1, sp: 1};   /* families that keep their game's own bright toy colours (colour guard skipped) */
const FAM = {sp: '🐙 Sortopus stage (cast + 6 stop sets)', gf: '⛳ golf clubs + bag (Nogshot looks) + 🎯 hay-field range set', fl: '🎯 Flingdom fair · range · dojo · Siege Yard', so: '🐙 Sortopus souvenirs', pp: '🏝️ Paintpult board pieces', db: '🎉 Dashboree party props', si: '🧺 Sortopus items (🔗 linked kit)', mk: '🛒 market', ki: '🏺 kitchen + jars', gd: '🎋 garden + fences', fm: '🌱 farm crops · beds · tools · fish', hs: '🏠 houses', bt: '🛶 boats (Grandma Noi\'s rowboat, oars turn)'};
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
  const api = {M0, K, T, bev, lathe, tube, rod, bamboo, lash, mound, leaf, merge, tone, wear, guard, vary, rng, PALS, PAL: PALS.island1, BUDGET, FAM, LIB, add, find, make, into, check, indexLines, link, ids, frame, G, LOUD, GLOW, WATER, D};
  RECIPES.forEach(f => f(api)); MADE.push(api);
  return api; }

/* ================= 🗂️ RECIPES — one FAMILY block each (mk · ki · gd …). A new family = a new block + a FAM line. ================= */
/* 📏 3d-sp1 SPLIT (Aowu 2026-12-12 "ok", file rule ≤ ~300 KB): the big families live in their own Drive / src files ThreeProps_<fam>.html — fm · db · pp · fl · gf · sp —
   each = ONE FAMILY block, nothing else. Pages still write only include('ThreeProps'): Code.gs INCLUDE_ALSO_ ThreeProps brings every part (📲 offline app + tests: all inline, in that order)
   and online INCLUDE_LAZY_ ThreeProps hands their site links to sources() like the blocks below. A NEW big family (> ~20 KB) = a new ThreeProps_<fam>.html + both Code.gs lines
   + tools/remote.json kits; the CI (tests/propssplit.test.mjs) checks the three lists agree. Node tools read core + parts in the Code.gs order (tools/props-load.mjs poolSource). */
const RECIPES = [], MADE = [];   /* MADE = every pool made so far: a family that comes in later joins each of them */

/* ✂️ 3d-pr7 FAMILIES ON DEMAND (Aowu 2026-12-11 23:29 "ok", like the 🏷️ GameLogos split): Drive keeps this core + the ThreeProps_<fam> parts whole (📲 offline app + every test inline them all →
   every family is in at once). On the site the push tool cuts it into this core + one Props_<fam> file per 🗂️ FAMILY block; Code.gs hands the links to sources().
   ThreeKit.boot({…, props: ['fm', 'gd']}) waits behind its loader until those families are in (no props = every family) → games stay synchronous after boot.
   ThreeProps.need(list, fn?) → Promise<bool> · list = family ids or model codes ('pp-loco1' → pp) or 'all' · ThreeProps.has(fam) · a family block = window.ThreeProps.family(id, P => {…}) */
const SRC = {}, HAVE = {}, NEED = {};
function family(id, fn){ HAVE[id] = 1; fn._fam = id; RECIPES.push(fn); MADE.forEach(api => fn(api)); }
function sources(map){ for(const k in map) SRC[k] = map[k]; }
function has(id){ return !!HAVE[String(id).slice(0, 2)]; }
function load1(id){ if(NEED[id]) return NEED[id]; const s = SRC[id];
  return NEED[id] = new Promise(done => { const go = (u, last) => { const el = document.createElement('script'); el.src = u; el.async = true; el.charset = 'utf-8';
    if(s.integrity){ el.integrity = s.integrity; el.crossOrigin = 'anonymous'; }
    el.onload = () => done(!!HAVE[id]); el.onerror = () => { if(!last && s.alt) return go(s.alt, true); delete NEED[id]; done(false); };
    (document.head || document.documentElement).appendChild(el); }; go(s.src || s, !s.alt); }); }
function need(list, fn){ const want = list === 'all' || list == null ? Object.keys(SRC) : [].concat(list).map(c => String(c).slice(0, 2));
  const miss = [...new Set(want)].filter(f => !HAVE[f]), p = Promise.all(miss.map(f => SRC[f] && typeof document !== 'undefined' ? load1(f) : Promise.resolve(false))).then(r => r.every(Boolean));
  if(fn) p.then(fn); return p; }


let K0M = null, BASEY = 0, BASES = 1;   /* BASEY / BASES = ground height + scale of the prop being built (wear heights follow a prop put on a counter or scaled down) */   /* the kit's M() for frames inside a frame (set by make) */
window.ThreeProps = {version: '3d-sp1', make: K => { K0M = K.M; return make(K); }, PALS, BUDGET, FAM, LOUD, RECIPES, family, need, sources, has};
})();













