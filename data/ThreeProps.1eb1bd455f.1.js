
(function(){
const BUDGET = {small: 800, hero: 5000, set: 8000, building: 12000};
const LOUD = {bo: 1, sb: 1, lv: 1, ds: 1, sl: 1, db: 1, pp: 1, fl: 1, sp: 1, rc: 1};   /* families that keep their game's own bright toy colours (colour guard skipped) */
const FAM = {bo: '⚽ BlasOff 3D: kick-off day at the town pitch (goal with net, orange ball, street cage, stand, town houses, boards, flag, bench, lamp)', pd: '🏐 PyraDive 3D: the sand court under the pyramid (net, rope lines, pyramid, torch, fire bowl, bench, ball)', tf: "☄️ Stellore's story: True Forms + chapter pieces (needs sl + as)", co: "🌌 Stellore's six Cosmos (needs sl + as)", as: "☄️ Stellore's Astrolings (needs sl): 12 kinds × 3 levels, homesick → calm, alive in the shader", ar: '⚔️ AvataRealm battle: 🦖 Raptor Ridge (green, n = 1) + 🤖 Bolt Works (red, n = 2) houses, ar-<slot><n>', gc: "⛳ Golf gadgets (needs gf): farm goat, disc + soccer people's things, Sky Lab, Frost Peak, Ember Isle, Tide Cove, Firefly", bx: "🧩 Puzzle Box: Tock's workshop — PR.bxRoom({season, tall}) · wall · window · curtains · shelves · tools · bench · mat · lamp · stove · vase · lantern · robot", sb: '📦 Stack It 3D blocks (PR.block = one centred geometry): crate · red toolbox', mz: '🧭 Maze 3D (needs rf): jungle · reef · moon walls + posts, 8 landmarks, door, key, star', ck: '🏮 Glowkeep tower kinds (needs cf): five kinds of every tower, el plain|water|heat|leaf|wind', yd: '🏮 village yard (Avateer islands): stone + Thai lanterns · well · crate · garden edges · brick tower · town house · straw hut', ds: '🐋 Deep Song (Pinball 3D): lost whale calf · orca · shy octopus · clam bumper · 12 sea babies · mother whale · turtle · angler · whale shark · jelly · reef fish — table cm', sl: '☄️ Stellore (space gem TD): slag wall · 7 cosmic rocks · 36 worlds · 12 stars · 6 nebulas · 6 galaxies · Astrolings + bosses · board pieces', rf: '🌿 rainforest plants for many copies (PR.plant → InstancedMesh, near + far): giant tree · palms · ferns · banana · bamboo · lianas · logs · floor', cf: '🪵 crafted samples: suitcase · mango basket · gongs · lamp · Rimeback + Soup Kettle', cs: '🔭 Creatursue explorer camp: 🚙 open safari jeep · ⛺ canvas tent · 📖 field-book table · 🪧 signpost with picture arrows · 🔥 camp fire (true metres)', rc: '🤖 Rust City (Pinball 3D): Bolt · tram · tower crane · wind turbine · pigeon · 12 helper bots · hard hat — table cm', lv: '🦕 Lost Valley (Pinball 3D): T-rex guardian · dino eggs · fossil skeleton — table cm', cr: '🐞 critters: true-size bugs (close-up + far LOD) · linked Creatursue animals', gk: '🏮 Glowkeep TD (towers · stations · keep · gate · Grumblers)', sp: '🐙 Sortopus stage (cast + 6 stop sets)', gf: '⛳ golf clubs + bag (Nogshot looks) + 🎯 hay-field range set', fl: '🎯 Flingdom fair · range · dojo · Siege Yard', so: '🐙 Sortopus souvenirs', pp: '🏝️ Paintpult board pieces', db: '🎉 Dashboree party props', si: '🧺 Sortopus items (🔗 linked kit)', mk: '🛒 market', ki: '🏺 kitchen + jars', gd: '🎋 garden + fences', fm: '🌱 farm crops · beds · tools · fish', hs: '🏠 houses', tr: '🍵 terraces: dry-stone walls · wall stones · rice paddies (Island 2)', tw: '🏮 towers (Island 2 Summit drum tower)', st: '⛩️ structures: onsen · pier · boat slip (Island 2)', bt: '🛶 boats (Grandma Noi\'s rowboat, oars turn)'};
const PALS = {
  island1: {wood: '#8A6448', woodDry: '#9C7B5C', woodDark: '#6B4C37', bamboo: '#B5A366', bambooGreen: '#8E9A55', clay: '#A8704F', clayDark: '#7E5038', glaze: '#6E4632', tile: '#A55F4A',
    stone: '#9A938A', rope: '#C4AE84', cloth: '#8C3A2B', red: '#8E2A1E', gold: '#D9AE3A', bandGold: '#B8923A', leaf: '#5E9440', leafDark: '#3F6E33', leafPale: '#7FA04A', flower: '#C2547E', flower2: '#D9789A',
    cream: '#EDE3CC', soil: '#6E5440', ash: '#7A6E62', coal: '#5A4535', mat: '#C8AE76', mat2: '#A3854F', fruitA: '#CC9A46', fruitB: '#7E9E45', fruitC: '#A9423A', banana: '#C9BC4E', paper: '#FFC27A', water: '#2F4A3C', nail: '#4A423C'}};
PALS.island2 = Object.assign({}, PALS.island1, {wood: '#7C6A58', woodDry: '#93806C', tile: '#6F7F86', cloth: '#3E6E8E', red: '#2F5E7A', gold: '#C9B27A', glaze: '#4D5E5A'});   /* a cooler coast island: same recipes, new paint */

let KK = null;
/* 📦 3d-pool1: one pool per kit; make(K) again gives the same one (each new pool stayed in MADE for ever). catchUp = late recipes join it */
function catchUp(api){ while(api.joined < RECIPES.length) RECIPES[api.joined++](api); return api; }
function make(K){ KK = K; const mine = MADE.find(a => a.K === K); if(mine) return catchUp(mine);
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
  const tone = (hex, k) => { const c = new T.Color(hex); c.offsetHSL(0, 0, k || 0); const t = '#' + c.getHexString(), F = K.SURF; if(F && F.known){ const n = F.known.get(String(hex).toLowerCase()); if(n !== undefined && !F.known.has(t)) F.known.set(t, n); } return t; };   /* 🪵 a lighter / darker shade is still the same surface */
  const wear = (hex, o) => { o = o || {}; const base = new T.Color(hex), DAMP = new T.Color('#3E3226'), SUN = new T.Color('#F2E4C4'), MOSS = new T.Color('#4F6B2E'), SOOT = new T.Color('#2A2522'), TIDE = new T.Color('#5E6A5A'), c = new T.Color();
    const y0 = (o.y0 || 0) * BASES + BASEY, ks = 1 / BASES, foot = o.foot == null ? 0.18 : o.foot, top = o.top == null ? 0.22 : o.top, sp = o.speck == null ? 0.05 : o.speck, st = o.story, sh = o.storyH == null ? 0.3 : o.storyH;
    const bands = (o.bands || []).map(q => [q[0], q[1], new T.Color(q[2])]);
    const wf = (x, y, z, nx, ny, nz) => { c.copy(base); const h = (y - y0) * ks; for(const q of bands) if(h >= q[0] && h <= q[1]) c.copy(q[2]);
      if(foot > 0 && h < foot) c.lerp(DAMP, 0.38 * Math.pow(1 - Math.max(0, h) / foot, 1.5));
      if(top > 0 && ny > 0.35) c.lerp(SUN, top * Math.min(1, (ny - 0.35) / 0.5));
      if(st === 'moss' && h < sh){ const m = (1 - h / sh) * Math.max(0, o.dir ? nx * o.dir[0] + nz * o.dir[1] : 1) * 0.5 * (0.6 + 0.8 * hash3(Math.round(x * 14), Math.round(y * 14), Math.round(z * 14))); c.lerp(MOSS, Math.min(0.55, m)); }
      if(st === 'soot' && h < sh) c.lerp(SOOT, 0.6 * (1 - h / sh));
      if(st === 'soottop' && h > sh) c.lerp(SOOT, Math.min(0.55, (h - sh) / 0.3));
      if(st === 'tide' && h < sh) c.lerp(TIDE, 0.35 * (h > sh * 0.8 ? 1.4 : 1));
      c.offsetHSL(0, 0, (hash3(Math.round(x * 9), Math.round(y * 9), Math.round(z * 9)) - 0.5) * sp); return c; }; wf.hex = hex; return wf; };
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
  /* 🪵 3d-tex1: every recipe gets its surfaces by itself (ThreeSurf): 1. the recipe's own list P.add(code, {surf: {'#8A6448': 'rattan'}}) · 2. the palette's names (wood → teak, rope → rope) · 3. colour + shape.
     surf: false = plain (living things: their skin is not a surface) · a family with its own named colours adds one line P.mats(C). */
  const SKINNY = {lv: 1, ds: 1, cr: 1}, LIVE = new Set('fm-fish1 fm-perch1 fm-gourami1 fm-barb1 fm-catfish1 fm-featherback1 fm-betta1 fm-prawn1 fm-mackerel1 fm-seabass1 fm-blackchin1 fm-salid1 fm-duk1 fm-eel1 fm-chado1 fm-soi1 fm-tiger1 fm-buek1 fm-archer1 fm-mudskip1 fm-crab1 fm-ayu1 fm-yamame1 fm-iwana1 fm-dojo1 fm-medaka1 fm-madai1 fm-hotaruika1 fm-tako1 fm-koi1 fm-unagi1 fm-hanzaki1 gf-swipe1 gk-grum1 pp-smudge1 db-penguin1 db-octo1 sp-oct1 sp-hermy1'.split(' '));   /* living things in other families: only the quiet painted surface, never wood grain or stone on a fish */
  function mats(C){ const F = K.SURF; if(!F || !F.on || !window.ThreeSurf) return; for(const k in C){ if(typeof C[k] !== 'string') continue; const n = window.ThreeSurf.word(k); if(n >= 0) F.name(C[k], n); } }
  function surfOf(m, pal){ const F = K.SURF; if(!F || !F.on || !F.of || m.surf === false || (SKINNY[m.fam] && !m.surf)) return null; if(pal && !pal._m){ mats(pal); Object.defineProperty(pal, '_m', {value: 1}); }
    const own = m.surf && typeof m.surf === 'object' ? m.surf : LIVE.has(m.code) ? {'*': 'paint'} : null; if(!own) return F.of; const L = {}; Object.keys(own).forEach(k => L[k.toLowerCase()] = own[k] === 'none' ? 0 : F.ids[own[k]] || 0);
    return (r, g, b, type, e, hint) => { const k = typeof hint === 'string' ? L[hint.toLowerCase()] : undefined; return k !== undefined ? k : L['*'] !== undefined ? L['*'] : F.of(r, g, b, type, e, hint); }; }
  /* build one recipe into a builder b (base = matrix of this prop in the builder) */
  function into(code, b, base, o, extras){ const m = LIB.get(code); if(!m) throw new Error('ThreeProps: no "' + code + '" in the pool (PR.find)'); o = o || {};
    const x = {b, o, T, D, pal: palOf(o.pal), V: vary(o.seed == null ? 1 : o.seed), P: api, story: o.story === 'none' ? null : o.story,
      M: (...a) => base.clone().multiply(M0(...a)), mm: (a, c) => a.clone().multiply(c),
      on: part => !(o.parts && o.parts[part] === false), use: (c, at, o2) => into(c, b, at, Object.assign({pal: o.pal, seed: (o.seed || 1) * 7 + 3}, o2), extras),
      extra: (mesh, at) => { mesh.applyMatrix4(at); extras.push(mesh); return mesh; }, GLOW, WATER};
    const prev = [BASEY, BASES], e = base.elements, au = b.au, sf = b.sf, so = b.so, mine = K.SURF && K.SURF.on; if(mine) b.auto(surfOf(m, x.pal)).surf(''); BASEY = e[13]; BASES = Math.hypot(e[4], e[5], e[6]) || 1; try { return m.fn(x) || {}; } finally { [BASEY, BASES] = prev; if(mine){ b.auto(au).pen(sf, so); } } }
  function make(code, o){ o = o || {}; const lm = LIB.get(code); if(lm && lm.kit){ const L = kitOf(lm), id = o.id || lm.id || L.ids(lm.world)[0], g = L.make(id, o.traits); if(o.size) g.scale.multiplyScalar(o.size); g.userData.prop = code; return g; }
    const b = new K.Bld(), extras = [], g = new T.Group(), info = into(code, b, new T.Matrix4(), o, extras);
    const m = b.mesh(); if(m.geometry.attributes.position.count || !extras.length){ g.add(m); g.userData.body = true; } extras.forEach(e => g.add(e)); for(const k in info.points || {}){ const q = new T.Object3D(); q.name = k; q.position.set(...info.points[k]); g.add(q); }   /* 📍 3d-cs2: info.points = named empty joints (a rider's seat …) */
    if(K.ink) K.ink(g, true); if(o.size) g.scale.setScalar(o.size); g.name = code; g.userData.prop = code; g.userData.ops = b.ops; g.userData.info = card(code, g, info, o); if(info.act && info.acts){ g.userData.acts = info.acts; g.userData.act = (n, t) => { info.act(g, n, t); return g; }; } return g; }   /* 🐾 3d-cs2: every acting model answers g.userData.act(name, t), like CreatursueCreatures */   /* info = what the recipe returns (bed holes · rod tip · house steps), in the prop's own metres before size */
  /* 📐 3d-ft1 PLACEMENT CARD (Aowu 2026-12-18 "go all ⭐", Avateer av-farm4p §2b): every pool model gets info.foot + info.solid (+ info.under for stilt houses).
     foot = body rectangles [[x0, z0, x1, z1], …] in the prop's own metres (before size, like info), made from the REAL mesh: only geometry between 0.08 and 1.2 m high
     counts (roof eaves, canopies, lanterns up high drop out; mats / paw prints under 8 cm give []), rasterised on a 0.1 m grid, one rect per blob (or row strips when a blob is thin / L-shaped).
     solid = meta.solid (PR.add) or, when unset: foot not empty and the model ≥ 0.25 m tall. under: 'open' (walk under, posts + stairs block) | 'closed' (one rect = the whole body).
     A recipe may return its own foot (it wins). Mesh with userData.noFoot (hammock, laundry) is skipped. PR.foot(groupOrCode, o) = the same maths on any group (o.lo / o.hi / o.cell). */
  const FOOT = {lo: 0.08, hi: 1.2, cell: 0.1, max: 16};
  function clipY(P, y, keepAbove){ const out = []; for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], ia = keepAbove ? a[1] >= y : a[1] <= y, ib = keepAbove ? b[1] >= y : b[1] <= y;
      if(ia) out.push(a); if(ia !== ib){ const t = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]); } } return out; }
  function footOf(g, o){ o = Object.assign({}, FOOT, o || {}); const C = o.cell, cells = new Map(), v = new T.Vector3(); g.updateMatrixWorld(true);
    const gi = new T.Matrix4().copy(g.matrixWorld).invert(), mt = new T.Matrix4(), meshes = [];
    g.traverse(ch => { if(ch.isMesh && ch.geometry && ch.geometry.attributes.position && !ch.userData.noFoot && !(ch.parent && ch.parent.isMesh && ch.parent.geometry === ch.geometry)) meshes.push(ch); });   /* skip ink twins (same geometry as their parent) */
    meshes.forEach(ch => { const pa = ch.geometry.attributes.position, ix = ch.geometry.index; mt.multiplyMatrices(gi, ch.matrixWorld);
      const n = ix ? ix.count : pa.count, P3 = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for(let t = 0; t + 2 < n; t += 3){ let y0 = 1e9, y1 = -1e9; for(let k = 0; k < 3; k++){ v.fromBufferAttribute(pa, ix ? ix.getX(t + k) : t + k).applyMatrix4(mt); P3[k] = [v.x, v.y, v.z]; if(v.y < y0) y0 = v.y; if(v.y > y1) y1 = v.y; }
        if(y1 < o.lo || y0 > o.hi) continue; let P = P3; if(y0 < o.lo) P = clipY(P, o.lo, true); if(P.length && y1 > o.hi) P = clipY(P, o.hi, false); if(P.length < 2) continue;
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(q => { if(q[0] < x0) x0 = q[0]; if(q[0] > x1) x1 = q[0]; if(q[2] < z0) z0 = q[2]; if(q[2] > z1) z1 = q[2]; });
        const E = P.map((q, i) => { const r = P[(i + 1) % P.length]; return [-(r[2] - q[2]), r[0] - q[0]]; }).filter(e => e[0] * e[0] + e[1] * e[1] > 1e-12);
        for(let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for(let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++){ const cx0 = i * C, cz0 = j * C, cx1 = cx0 + C, cz1 = cz0 + C;
          let hit = true; for(const e of E){ let pmin = 1e9, pmax = -1e9; P.forEach(q => { const d = q[0] * e[0] + q[2] * e[1]; if(d < pmin) pmin = d; if(d > pmax) pmax = d; });   /* SAT: clipped triangle vs the cell square */
            let cmin = 1e9, cmax = -1e9; [[cx0, cz0], [cx1, cz0], [cx0, cz1], [cx1, cz1]].forEach(c => { const d = c[0] * e[0] + c[1] * e[1]; if(d < cmin) cmin = d; if(d > cmax) cmax = d; }); if(pmax < cmin - 1e-9 || cmax < pmin - 1e-9){ hit = false; break; } }
          if(!hit) continue; const k = i + ',' + j, b = [Math.max(x0, cx0), Math.max(z0, cz0), Math.min(x1, cx1), Math.min(z1, cz1)], c0 = cells.get(k);   /* the real body inside this cell (thin walls stay thin) */
          if(!c0) cells.set(k, {i, j, b}); else { c0.b[0] = Math.min(c0.b[0], b[0]); c0.b[1] = Math.min(c0.b[1], b[1]); c0.b[2] = Math.max(c0.b[2], b[2]); c0.b[3] = Math.max(c0.b[3], b[3]); } } } });
    const seen = new Set(), rects = [], uni = (A, b) => { A[0] = Math.min(A[0], b[0]); A[1] = Math.min(A[1], b[1]); A[2] = Math.max(A[2], b[2]); A[3] = Math.max(A[3], b[3]); return A; };
    for(const [k0, c0] of cells){ if(seen.has(k0)) continue; const blob = [], q = [c0]; seen.add(k0);   /* blobs = 8-connected cells */
      while(q.length){ const c = q.pop(); blob.push(c); for(let di = -1; di <= 1; di++) for(let dj = -1; dj <= 1; dj++){ const k = (c.i + di) + ',' + (c.j + dj), n = cells.get(k); if(n && !seen.has(k)){ seen.add(k); q.push(n); } } }
      let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9; blob.forEach(c => { i0 = Math.min(i0, c.i); i1 = Math.max(i1, c.i); j0 = Math.min(j0, c.j); j1 = Math.max(j1, c.j); });
      if(blob.length >= 0.75 * (i1 - i0 + 1) * (j1 - j0 + 1)){ rects.push(blob.reduce((A, c) => uni(A, c.b), [1e9, 1e9, -1e9, -1e9])); continue; }
      const runs = [], byJ = new Map(); blob.forEach(c => { if(!byJ.has(c.j)) byJ.set(c.j, []); byJ.get(c.j).push(c); });   /* thin / L / ring blobs: row runs, stacked when the next row runs the same span */
      [...byJ.keys()].sort((a, b) => a - b).forEach(j => { const row = byJ.get(j).sort((a, b) => a.i - b.i); let r = null;
        row.forEach(c => { if(r && c.i === r.i1 + 1){ r.i1 = c.i; uni(r.b, c.b); } else { r = {i0: c.i, i1: c.i, j0: j, j1: j, b: c.b.slice()}; runs.push(r); } }); });
      const done = []; runs.forEach(r => { const up = done.find(d => d.i0 === r.i0 && d.i1 === r.i1 && d.j1 === r.j0 - 1); if(up){ up.j1 = r.j1; uni(up.b, r.b); } else done.push(r); });
      done.forEach(d => rects.push(d.b)); }
    let R = rects.map(r => r.map(x => Math.round(x * 100) / 100)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const ar = r => (r[2] - r[0]) * (r[3] - r[1]); for(let go = true; go;){ go = false;   /* tidy: two rects whose bounding box wastes < 25 % become one (stair-step strips, posts on a counter) */
      for(let p = 0; p < R.length && !go; p++) for(let q = p + 1; q < R.length && !go; q++){ const U = uni(R[p].slice(), R[q]); if(ar(U) <= 1.25 * (ar(R[p]) + ar(R[q])) + 1e-4){ R[p] = U; R.splice(q, 1); go = true; } } }
    const big = R.some(r => Math.max(r[2] - r[0], r[3] - r[1]) >= 0.1); if(big) R = R.filter(r => Math.max(r[2] - r[0], r[3] - r[1]) >= 0.1);   /* crumbs (a windfall apple, a pebble) drop out when a real body is there */
    if(R.length > o.max) return o.cell >= 0.4 ? [R.reduce((A, b) => uni(A, b), [1e9, 1e9, -1e9, -1e9])] : footOf(g, Object.assign({}, o, {cell: o.cell * 2}));   /* too many → coarser grid */
    return R; }
  function card(code, g, info, o){ const m = LIB.get(code) || {}, h = (m.size || [0, 0, 0])[2];
    const own = Array.isArray(info.foot); let foot = own ? info.foot : footOf(g); const under = info.under || o.under || m.under || null;
    if(!own && under === 'closed' && foot.length > 1) foot = [foot.reduce((A, b) => [Math.min(A[0], b[0]), Math.min(A[1], b[1]), Math.max(A[2], b[2]), Math.max(A[3], b[3])], [1e9, 1e9, -1e9, -1e9])];
    info.foot = foot; info.solid = o.solid != null ? !!o.solid : m.solid != null ? !!m.solid : foot.length > 0 && h >= 0.25; if(under) info.under = under; return info; }
  /* ✅ check: △ · floating parts (each part must touch the ground or another part, 1.5 cm slack) · size vs meta (±5 %) · budget */
  function check(code, o){ const g = typeof code === 'string' ? make(code, o) : code, meta = LIB.get(g.userData.prop) || {}, boxes = [];
    let tris = 0; g.traverse(n => { if(n.isMesh && (n.parent === g || meta.deep && n.geometry !== n.parent.geometry)) tris += (n.geometry.index ? n.geometry.index.count : n.geometry.attributes.position.count) / 3; });
    (g.userData.ops || []).forEach((op, i) => { if(!op[1] || !op[1].isBufferGeometry) return; const geo = op[1].clone();   /* pens (surf · finish · auto) are no parts */
      const mt = op[0] === 'split' ? op[4] : op[3]; if(mt) geo.applyMatrix4(mt); geo.computeBoundingBox(); boxes.push({i, box: geo.boundingBox, what: op[0]}); geo.dispose(); });
    if(meta.deep){ g.updateMatrixWorld(true); const iv = g.matrixWorld.clone().invert(); g.traverse(e => { if(!e.isMesh || e.parent === g || !e.visible || e.geometry === e.parent.geometry) return; e.geometry.computeBoundingBox(); boxes.push({i: e.name || 'part', box: e.geometry.boundingBox.clone().applyMatrix4(e.matrixWorld).applyMatrix4(iv), what: 'part'}); }); }   /* 3d-il2f: meta.deep = parts that ride on other parts count too (△ + size) */
    g.children.slice(g.userData.body ? 1 : 0).filter(e => e.geometry).forEach(e => { e.geometry.computeBoundingBox(); boxes.push({i: 'extra', box: e.geometry.boundingBox.clone().applyMatrix4(e.matrix), what: 'extra'}); });
    const n = boxes.length, grounded = new Array(n).fill(false), q = [];
    boxes.forEach((p, i) => { if(p.box.min.y <= 0.015){ grounded[i] = true; q.push(i); } });
    const near = (a, c) => a.min.x <= c.max.x + 0.015 && c.min.x <= a.max.x + 0.015 && a.min.y <= c.max.y + 0.015 && c.min.y <= a.max.y + 0.015 && a.min.z <= c.max.z + 0.015 && c.min.z <= a.max.z + 0.015;
    while(q.length){ const i = q.pop(); for(let j = 0; j < n; j++) if(!grounded[j] && near(boxes[i].box, boxes[j].box)){ grounded[j] = true; q.push(j); } }
    const all = new T.Box3(); boxes.forEach(p => all.union(p.box)); const sz = all.getSize(new T.Vector3()), fine = meta.fine || (meta.size && meta.size.some(v => v < 0.01)), size = [sz.x, sz.z, sz.y].map(v => fine ? Math.round(v * 1e4) / 1e4 : Math.round(v * 100) / 100);   /* 🐞 3d-bug1: true-size bugs (meta.fine or any meta size < 1 cm) measure to 0.1 mm */
    const sizeOk = !meta.size || meta.size.every((v, i) => Math.abs(size[i] / v - 1) <= 0.05), budget = meta.max || BUDGET[meta.kind] || BUDGET.small, floating = boxes.filter((p, i) => !grounded[i]).map(p => p.i);
    return {code: g.userData.prop, tris: Math.round(tris), budget, parts: n, floating, size, sizeOk, ok: !floating.length && sizeOk && tris <= budget}; }
  function indexLines(o){ return [...LIB.values()].map(m => { if(m.kit){ const L = ids(m.code); return [m.code, m.name + ' ×' + L.length, m.tags + ' · ' + L.slice(0, 8).join(' ') + (L.length > 8 ? ' …' : ''), 'kit', (m.size || []).join('×') + ' m', m.story, 'link ' + m.file].join(' · '); }
    const c = o && o.tris ? check(m.code) : null;
    return [m.code, m.name, m.tags, (c ? (c.tris / 1000).toFixed(1) + 'k' : '?') + ' ' + m.kind, (m.size || []).join('×') + ' m', m.story, 'code'].join(' · '); }); }
  const api = {M0, K, T, bev, lathe, tube, rod, bamboo, lash, mound, leaf, merge, tone, wear, mats, guard, vary, rng, PALS, PAL: PALS.island1, BUDGET, FAM, LIB, add, find, make, into, check, indexLines, link, ids, frame, G, LOUD, GLOW, WATER, D, FOOT, foot: (g, o) => footOf(typeof g === 'string' ? make(g, o) : g, o)};
  api.WORK = workshop(api); api.joined = 0; catchUp(api); MADE.push(api);
  return api; }

/* ================= 🧰 P.WORK — the 3d-up1 workshop every family can build with: a pen (surface + shine per part, colours per vertex) + soft shapes (cut-corner box, rounded box, lathe, tapered tube, bent sheet, star, scallop, rock) ================= */
function workshop(P){ const T = P.T, wear = P.wear;
  const PI = Math.PI, V3 = (x, y, z) => new T.Vector3(x, y, z), MIX = (a, b, k) => new T.Color(a).lerp(new T.Color(b), k), ss = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  const ws = (c, o) => wear(c, Object.assign({foot: 0, top: 0.06, speck: 0.02}, o));
  function pen(x, at0){ const base = at0 ? x.M().multiply(at0) : x.M(), inv = base.clone().invert(), v = V3(), c0 = new T.Color(); let cur = 'none', q0 = null;
    const p = {x, surf(n, q){ cur = n || 'none'; q0 = q || null; return p; }, fin(k){ x.b.finish(k); return p; },
      add(geo, col, m, q){ x.b.surf(cur, q || q0); const at = m ? base.clone().multiply(m) : base; if(typeof col !== 'function'){ const c = new T.Color(col); x.b.paintV(geo, () => c, at); } else if(col.hex) x.b.paintV(geo, col, at); else x.b.paintV(geo, (a, b, c, nx, ny, nz) => { v.set(a, b, c).applyMatrix4(inv); return c0.set(col(v.x, v.y, v.z, nx, ny, nz)); }, at); return p; },
      at: m => pen(x, (at0 || new T.Matrix4()).clone().multiply(m)), end(){ x.b.finish('auto').surf('auto'); }};
    return p; }
  /* cb = a box with small cut corners, 44 △ · rb = a rounder one for big soft things */
  const cb = (W, H, D, r) => { r = Math.min(r == null ? 0.02 : r, W * 0.45, H * 0.45, D * 0.45); const h = [W / 2, H / 2, D / 2], pos = [], Q = (s, a) => s.map((q, i) => q * (h[i] - (i === a ? 0 : r))), a0 = V3(), b0 = V3(), c0 = V3(), tri = (a, b, c) => { a0.set(...a); b0.set(...b); c0.set(...c); const n = b0.clone().sub(a0).cross(c0.clone().sub(a0)), f = n.dot(a0.clone().add(b0).add(c0)) < 0; pos.push(...a, ...(f ? c : b), ...(f ? b : c)); }, quad = (a, b, c, d) => { tri(a, b, c); tri(b, d, c); };
    for(let a = 0; a < 3; a++){ const b = (a + 1) % 3, c = (a + 2) % 3, S3 = (x, y, z) => { const s = []; s[a] = x; s[b] = y; s[c] = z; return s; }; for(const s of [-1, 1]) quad(Q(S3(s, -1, -1), a), Q(S3(s, 1, -1), a), Q(S3(s, -1, 1), a), Q(S3(s, 1, 1), a)); for(const s of [-1, 1]) for(const t of [-1, 1]) quad(Q(S3(-1, s, t), b), Q(S3(1, s, t), b), Q(S3(-1, s, t), c), Q(S3(1, s, t), c)); }
    for(const x of [-1, 1]) for(const y of [-1, 1]) for(const z of [-1, 1]) tri(Q([x, y, z], 0), Q([x, y, z], 1), Q([x, y, z], 2)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
  const rb = (W, H, D, r, k) => { k = k || 2; const g = new T.BoxGeometry(W, H, D, k + 2, k + 2, k + 2), p = g.attributes.position, h = [W / 2, H / 2, D / 2], q = V3(), i0 = V3(); r = Math.min(r, ...h.map(v => v * 0.98));   /* rounded: the grid corners pulled onto balls */
    for(let i = 0; i < p.count; i++){ const c = [p.getX(i), p.getY(i), p.getZ(i)].map((v, a) => { const n = Math.round((v + h[a]) / (2 * h[a] / (k + 2))); return n === 0 ? -h[a] : n === k + 2 ? h[a] : -h[a] + r + (n - 1) * (2 * h[a] - 2 * r) / k; }); q.set(...c); i0.set(...c.map((v, a) => Math.max(-h[a] + r, Math.min(h[a] - r, v)))); q.sub(i0); if(q.lengthSq() > 0) q.setLength(r); q.add(i0); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; };
  const lt = (P0, seg, a0, a1) => new T.LatheGeometry(P0.map(a => new T.Vector2(Math.max(a[0], 1e-4), a[1])), seg || 20, a0 || 0, a1 || PI * 2), sph = (r, a, b) => new T.SphereGeometry(r, a || 12, b || 8), tor = (R, r, a, b, arc) => new T.TorusGeometry(R, r, a || 6, b || 20, arc || PI * 2);
  /* sweep: a soft tapered tube through points P0 with radii R0 (arms, ropes, trunks), closed round ends */
  const sweep = (P0, R0, n, k) => { const cv = new T.CatmullRomCurve3(P0.map(a => V3(...a))), fr = cv.computeFrenetFrames(n, false), pos = [], uv = [], ix = [], c = V3(), R = u => { const f = u * (R0.length - 1), i = Math.min(R0.length - 2, Math.floor(f)); return R0[i] + (R0[i + 1] - R0[i]) * (f - i); }, rows = [];
    for(let i = 0; i <= n; i++){ const u = i / n; if(i === 0) rows.push([0, R(0), -0.95, 0.12], [0, R(0), -0.6, 0.75]); rows.push([i, R(u), 0, 1]); if(i === n) rows.push([n, R(1), 0.6, 0.75], [n, R(1), 0.95, 0.12]); }
    rows.forEach(([i, r, off, s], j) => { cv.getPointAt(i / n, c); c.addScaledVector(fr.tangents[i], r * off); for(let a = 0; a <= k; a++){ const t = a / k * PI * 2, x = Math.cos(t) * r * s, y = Math.sin(t) * r * s, N = fr.normals[i], B = fr.binormals[i]; pos.push(c.x + N.x * x + B.x * y, c.y + N.y * x + B.y * y, c.z + N.z * x + B.z * y); uv.push(a / k, j / rows.length); } });
    for(let j = 0; j < rows.length - 1; j++) for(let a = 0; a < k; a++){ const p = j * (k + 1) + a, q = p + k + 1; ix.push(p, p + 1, q, p + 1, q + 1, q); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  /* sheet: a grid bent by fn(u, v) → [x, y, z] (u, v 0…1) with both faces (cloth, leaves, water) · one = only the front */
  const sheet = (nu, nv, fn, one) => { const pos = [], uv = [], ix = [], n = (nu + 1) * (nv + 1); for(let s = 0; s < (one ? 1 : 2); s++) for(let j = 0; j <= nv; j++) for(let i = 0; i <= nu; i++){ pos.push(...fn(i / nu, j / nv)); uv.push(i / nu, j / nv); }
    for(let j = 0; j < nv; j++) for(let i = 0; i < nu; i++){ const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(a, c, b, b, c, d); if(!one) ix.push(a + n, b + n, c + n, b + n, d + n, c + n); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  /* sea things every stop near the water uses */
  const starG = (R, h) => { const pos = [], P0 = []; for(let i = 0; i < 10; i++){ const a = i / 10 * PI * 2, r = i % 2 ? R * 0.42 : R; P0.push([Math.cos(a) * r, 0, Math.sin(a) * r]); } for(let i = 0; i < 10; i++){ const a = P0[i], b = P0[(i + 1) % 10], up = q => [q[0] * 0.72, h * 0.72, q[2] * 0.72], ua = up(a), ub = up(b); pos.push(...a, ...ua, ...b, ...b, ...ua, ...ub, ...ua, 0, h, 0, ...ub); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
  const scallopG = (R, n) => sheet(n || 14, 3, (u, v) => { const a = (u - 0.5) * 2.5, r = R * (0.12 + 0.88 * v), rib = Math.round(u * (n || 14)) % 2 ? 0.05 : 0; return [Math.sin(a) * r, R * (0.34 * Math.sin(Math.min(1, v * 1.05) * PI * 0.92) + rib * v) + 0.004, -Math.cos(a) * r + R * 0.45]; });
  const rockG = (seed, k) => { const g = new T.IcosahedronGeometry(0.5, k == null ? 2 : k), p = g.attributes.position; for(let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.16 * Math.sin(x * 7 + seed) * Math.cos(z * 6 + seed * 2) + 0.1 * Math.sin(y * 9 + seed * 3 + x * 4); p.setXYZ(i, x * n, Math.max(-0.2, y * n) + 0.2, z * n); } g.computeVertexNormals(); return g; };
  return {PI, V3, MIX, ss, ws, pen, cb, rb, lt, sph, tor, sweep, sheet, starG, scallopG, rockG}; }

/* ================= 🗂️ RECIPES — one FAMILY block each (mk · ki · gd …). A new family = a new block + a FAM line. ================= */
/* 📏 3d-sp1 SPLIT (Aowu 2026-12-12 "ok", file rule ≤ ~300 KB): each big family lives in its own file ThreeProps_<fam>.html = ONE FAMILY block, nothing else. Pages still write only include('ThreeProps'): Code.gs INCLUDE_ALSO_ ThreeProps brings every part (📲 offline app + tests: all inline, in that order)
   and online INCLUDE_LAZY_ ThreeProps hands their site links to sources() like the blocks below. A NEW big family (> ~20 KB) = a new ThreeProps_<fam>.html + both Code.gs lines
   + tools/remote.json kits; the CI (tests/propssplit.test.mjs) checks the three lists agree. Node tools read core + parts in the Code.gs order (tools/props-load.mjs poolSource). */
const RECIPES = [], MADE = [];   /* MADE = every pool made so far: a family that comes in later joins each of them */

/* ✂️ 3d-pr7 FAMILIES ON DEMAND (Aowu 2026-12-11 23:29 "ok"): Drive keeps this core + the parts whole (📲 offline app + tests: every family in at once).
   On the site the push tool cuts it into this core + one Props_<fam> file per 🗂️ FAMILY block; Code.gs hands the links to sources().
   ThreeKit.boot({…, props: ['fm', 'gd']}) waits behind its loader until those families are in (no props = every family) → games stay synchronous after boot.
   ThreeProps.need(list, fn?) → Promise<bool> · list = family ids or model codes ('pp-loco1' → pp) or 'all' · ThreeProps.has(fam) · a family block = window.ThreeProps.family(id, P => {…}) */
const SRC = {}, HAVE = {}, NEED = {}, USES = {ck: ['cf'], mz: ['rf'], gc: ['gf'], as: ['sl'], co: ['sl', 'as'], tf: ['sl', 'as']};   /* USES = a family that builds with another family's helpers brings it along */
function family(id, fn){ HAVE[id] = 1; fn._fam = id; RECIPES.push(fn); MADE.forEach(catchUp); }
function sources(map){ for(const k in map) SRC[k] = map[k]; }
function has(id){ return !!HAVE[String(id).slice(0, 2)]; }
function load1(id){ if(NEED[id]) return NEED[id]; const s = SRC[id];
  return NEED[id] = new Promise(done => { const go = (u, last) => { const el = document.createElement('script'); el.src = u; el.async = true; el.charset = 'utf-8';
    if(s.integrity){ el.integrity = s.integrity; el.crossOrigin = 'anonymous'; }
    el.onload = () => done(!!HAVE[id]); el.onerror = () => { if(!last && s.alt) return go(s.alt, true); delete NEED[id]; done(false); };
    (document.head || document.documentElement).appendChild(el); }; go(s.src || s, !s.alt); }); }
function need(list, fn){ const want = list === 'all' || list == null ? Object.keys(SRC) : [].concat(list).map(c => String(c).slice(0, 2)).flatMap(f => [...(USES[f] || []), f]);
  const miss = [...new Set(want)].filter(f => !HAVE[f]), p = Promise.all(miss.map(f => SRC[f] && typeof document !== 'undefined' ? load1(f) : Promise.resolve(false))).then(r => r.every(Boolean));
  if(fn) p.then(fn); return p; }


let K0M = null, BASEY = 0, BASES = 1;   /* BASEY / BASES = ground height + scale of the prop being built (wear heights follow a prop put on a counter or scaled down) */   /* the kit's M() for frames inside a frame (set by make) */
window.ThreeProps = {version: '3d-sp1', make: K => { K0M = K.M; return make(K); }, PALS, BUDGET, FAM, LOUD, RECIPES, family, need, sources, has};
})();


















