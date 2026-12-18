
(function(){
'use strict';
const TOWER_CODE = {hedge: 'gk-hedge1', oven: 'gk-oven1', loom: 'gk-loom1', kite: 'gk-kite1'};
const PART = {oven: 'peel', loom: 'arm', kite: 'kite'};
const STATION_CODE = {woodpile: 'gk-woodpile1', well: 'gk-well1', bell: 'gk-bell1', rope: 'gk-rope1'};
const CLAN = {leaf: 'moss', wind: 'gusty', water: 'drizzle', heat: 'soot'};
const ITEM = {'🛷': 'sled', '🫖': 'kettle', '🧣': 'blanket', '🪢': 'rope'};
/* 🎬 shot beats (seconds): wind-up → release (the shot leaves) → flight → CONTACT (the engine's 'land' event) → recover */
const BEAT = {oven: {wind: 0.18, fly: 0.52, arc: 0.9, rec: 0.35}, loom: {wind: 0.12, fly: 0.28, arc: 0.5, rec: 0.3}, kite: {wind: 0.15, fly: 0.25, arc: 0, rec: 0.4}, hedge: {wind: 0.06, fly: 0.14, arc: 0.1, rec: 0.2}};   /* wind + fly = GlowkeepEngine.FLY (the engine scores on 'land') */
const GROUND = {grass: ['#C9D8C2', '#BFD0B8'], road: '#EDE6D6', water: '#7FB4D8', bridge: '#A98763', drift: '#F1F4F7', nest: '#D3DCE6', stall: '#C9D8C2', rock: '#BFD0B8'};

function make(K, PR, E){
  const {T, scene} = K, S = {on: {}}, root = new T.Group(); scene.add(root);
  const cam = new T.PerspectiveCamera(34, innerWidth / innerHeight, 0.1, 300); S.cam = cam;
  let born = [], M = null, X = c => c, Z = r => r, layers = {}, towers = new Map(), towerKey = '', roadKey = '', grums = new Map(), fx = [], clock = 0, mode = 'auto';
  const LAMP = new T.MeshBasicMaterial({color: '#FFD27A'});
  const mk = (code, o) => { o = o || {};
    if(PR.LIB.has(code)) return PR.make(code, o);
    const SI = window.GK_STANDIN && window.GK_STANDIN[code]; if(SI){ const g = SI(K, o); g.userData.standin = true; return g; }
    const g = new T.Group(), m = new T.Mesh(new T.BoxGeometry(0.6, 0.6, 0.6), new T.MeshToonMaterial({color: '#C2485A'})); m.position.y = 0.3; g.add(m); g.userData.standin = true; return g; };
  const clear = k => { if(layers[k]){ root.remove(layers[k]); layers[k].traverse(o => { if(o.geometry && !o.userData.keepGeo) o.geometry.dispose(); }); } layers[k] = null; };
  const layer = (k, obj) => { clear(k); layers[k] = obj; root.add(obj); return obj; };
  S.cellXZ = i => [X(i % M.w), Z((i / M.w) | 0)];
  const posAt = (path, p) => { const n = path.length - 1, a = Math.max(0, Math.min(n, Math.floor(p))), b = Math.min(n, a + 1), f = Math.max(0, Math.min(1, p - a)), A = S.cellXZ(path[a]), B = S.cellXZ(path[b]);
    return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1]) || 0]; };
  const outward = i => { const c = i % M.w, r = (i / M.w) | 0, d = [[r, 0, -1], [M.h - 1 - r, 0, 1], [c, -1, 0], [M.w - 1 - c, 1, 0]].sort((a, b) => a[0] - b[0])[0]; return [d[1], d[2]]; };
  const faceRy = (fx, fz) => Math.atan2(fx, fz);

  /* ---------- 🗺️ the board: ground · snow bank · pines · lamps · gate · stations · keep ---------- */
  S.board = function(G){
    M = G.M; X = c => c - (M.w - 1) / 2; Z = r => r - (M.h - 1) / 2; towerKey = ''; roadKey = '';
    towers.forEach(t => root.remove(t.g)); towers.clear(); grums.forEach(g => root.remove(g.g)); grums.clear(); fx.forEach(f => root.remove(f.o)); fx = [];
    ['inst', 'feet', 'ghost', 'prev'].forEach(clear);
    const gb = new K.Bld();
    for(let r = 0; r < M.h; r++) for(let c = 0; c < M.w; c++){ const k = M.ground[r * M.w + c], col = k === 'grass' || k === 'rock' || k === 'stall' ? GROUND.grass[(c + r) % 2] : (GROUND[k] || GROUND.grass[0]);
      gb.add(K.G.box, col, K.M(X(c), k === 'water' ? -0.1 : -0.06, Z(r), 0, 0, 0, 0.98, 0.12, 0.98)); }
    gb.add(K.G.box, '#8E9C8A', K.M(0, -0.2, 0, 0, 0, 0, M.w + 0.3, 0.2, M.h + 0.3));
    const gi = M.nest, go = outward(gi), gxz = S.cellXZ(gi), last = M.stops[M.stops.length - 1], ko = outward(last), kxz = S.cellXZ(last);
    const gap = (x, z, p, o, w) => Math.abs((x - p[0] - o[0]) * o[1] - (z - p[1] - o[1]) * o[0]) < w && (x - p[0]) * o[0] + (z - p[1]) * o[1] > 0;
    const rx = M.w / 2 + 1.9, rz = M.h / 2 + 1.9, nb = Math.round((rx + rz) * 3);
    for(let i = 0; i < nb; i++){ const t = i / nb * Math.PI * 2, x = Math.cos(t) * rx, z = Math.sin(t) * rz; if(gap(x, z, gxz, go, 1.3) || gap(x, z, kxz, ko, 1.5)) continue;
      gb.add(K.G.ico1, '#E9EEF2', K.M(x, 0, z, 0, t, 0, 1.6, 0.6 + (i % 3) * 0.2, 1.3)); }
    gb.add(K.G.box, '#DCE4E6', K.M(0, -0.32, 0, 0, 0, 0, M.w * 5 + 30, 0.4, M.h * 4 + 30));
    const pine = (x, z, s) => { gb.add(K.G.cyl6, '#5A4232', K.M(x, 0.25 * s, z, 0, 0, 0, 0.18 * s, 0.5 * s, 0.18 * s));
      for(let k = 0; k < 3; k++){ gb.add(K.G.cone6, '#2F5B45', K.M(x, (0.75 + k * 0.5) * s, z, 0, k, 0, (1.3 - k * 0.32) * s, 0.9 * s, (1.3 - k * 0.32) * s)); gb.add(K.G.cone6, '#EEF2F5', K.M(x, (0.98 + k * 0.5) * s, z, 0, k, 0, (0.6 - k * 0.15) * s, 0.42 * s, (0.6 - k * 0.15) * s)); } };
    const R = E.rng(E.hash('pines' + M.w + 'x' + M.h)), lamps = [];
    for(let i = 0; i < 16; i++){ const t = i / 16 * Math.PI * 2 + R() * 0.3, k = 1.35 + R() * 0.45, x = Math.cos(t) * (M.w / 2 + 3) * k, z = Math.sin(t) * (M.h / 2 + 3) * k; if(gap(x, z, gxz, go, 2) || gap(x, z, kxz, ko, 2.2)) continue; pine(x, z, 0.9 + R() * 0.5); }
    for(const [sx, sz] of [[-1, -0.35], [1, -0.35], [-1, 0.4], [1, 0.4]]){ const x = sx * (M.w / 2 + 1.0), z = sz * M.h; gb.add(K.G.cyl6, '#3B2A22', K.M(x, 0.75, z, 0, 0, 0, 0.08, 1.5, 0.08)); lamps.push([x, z]); }
    const grp = new T.Group(); grp.add(gb.mesh()); lamps.forEach(([x, z]) => { const m = new T.Mesh(new T.IcosahedronGeometry(0.14, 1), LAMP); m.position.set(x, 1.6, z); grp.add(m); });
    /* 🪨 quarry rocks: gk-rock1 seeds 1–4 (round · tall · twin · slab), ONE instanced mesh per seed, each copy turned a different way */
    const rocks = [[], [], [], []]; for(let i = 0; i < M.n; i++) if(M.ground[i] === 'rock') rocks[(i * 7 + 3) % 4].push(i);
    rocks.forEach((cells, k) => { if(!cells.length) return; const proto = (S.rockProto = S.rockProto || [])[k] || (S.rockProto[k] = mk('gk-rock1', {seed: k + 1})), m0 = proto.children[0];
      if(!m0 || !m0.geometry || proto.userData.standin){ cells.forEach(i => { const [x, z] = S.cellXZ(i), g = mk('gk-rock1', {seed: k + 1}); g.position.set(x, 0, z); g.rotation.y = (i % 4) * Math.PI / 2; grp.add(g); }); return; }
      const im = K.instanced(m0.geometry, m0.material, cells.length, true), mt = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1), up = new T.Vector3(0, 1, 0);
      cells.forEach((i, n) => { const [x, z] = S.cellXZ(i); q.setFromAxisAngle(up, ((i * 5) % 4) * Math.PI / 2 + (i % 3) * 0.3); im.setMatrixAt(n, mt.compose(new T.Vector3(x, 0, z), q, one)); });
      im.instanceMatrix.needsUpdate = true; im.traverse(o => { o.userData.keepGeo = true; }); grp.add(im); });
    const put = (code, o, xz, ry) => { const g = mk(code, o); g.position.set(xz[0], 0, xz[1]); g.rotation.y = ry; grp.add(g); return g; };
    S.gate = put('gk-gate1', {}, [gxz[0] + go[0] * 0.8, gxz[1] + go[1] * 0.8], faceRy(-go[0], -go[1]));
    S.keep = put('gk-keep1', {}, [kxz[0] + ko[0] * 1.75, kxz[1] + ko[1] * 1.75], faceRy(-ko[0], -ko[1]));
    S.stations = M.stations.map((st, k) => { const xz = S.cellXZ(st.i), o = outward(st.i), last = k === M.stations.length - 1;
      const ry = last ? faceRy(ko[0], ko[1]) : faceRy(-Math.sign(xz[0]) || -o[0], 0); return put(STATION_CODE[st.id] || 'gk-well1', {}, xz, ry); });
    layer('board', grp);
    /* 🧑 Lumi the Lamplighter (your Avatar) by the keep door */
    if(S.CH && !S.lumi){ S.lumi = S.CH.makeAvatar({}); root.add(S.lumi.root); }
    if(S.lumi){ const p = S.keep.position; S.lumi.root.position.set(p.x - ko[0] * 0.9 + (ko[1] ? 0.9 : 0), 0, p.z - ko[1] * 0.9 + (ko[0] ? 0.9 : 0)); S.lumi.root.rotation.y = faceRy(-ko[0], -ko[1]) + 0.5; }
    const gc = [GROUND.grass[0], GROUND.grass[1], GROUND.road]; K.selColor && K.selColor(K.selFor(gc));
    S.sync(G); S.view(mode);
  };

  /* ---------- 🏗️ towers + road footprints ---------- */
  const faceRoad = (i, path) => { const [x, z] = S.cellXZ(i); let best = null, bd = 1e9; for(const p of path || []){ const [a, b] = S.cellXZ(p), d = (a - x) ** 2 + (b - z) ** 2; if(d < bd){ bd = d; best = [a - x, b - z]; } }
    if(!best) return 0; return Math.abs(best[0]) > Math.abs(best[1]) ? faceRy(Math.sign(best[0]), 0) : faceRy(0, Math.sign(best[1]) || 1); };
  S.road = G => G.state === 'night' && G.run ? G.run.road : E.road(G.M, E.wallsOf(G.M, G.towers.map(t => t.i), G.stalls));
  S.sync = function(G){
    const rd = S.road(G), path = rd ? rd.path : [], rk = path.join(',');
    if(rk !== roadKey){ roadKey = rk; feet(path, 'feet', '#B9A98C'); }
    const key = G.towers.map(t => t.i + t.id + t.tier).join('|') + '#' + rk; if(key === towerKey) return; towerKey = key;
    const want = new Map(G.towers.filter(t => t.id !== 'hedge').map(t => [t.i, t]));
    towers.forEach((v, i) => { const t = want.get(i); if(!t || t.id !== v.id || t.tier !== v.tier){ root.remove(v.g); towers.delete(i); } });
    want.forEach((t, i) => { let v = towers.get(i); if(!v){ v = {id: t.id, tier: t.tier, g: mk(TOWER_CODE[t.id] || 'gk-oven1', {tier: t.tier, seed: i})}; root.add(v.g); towers.set(i, v); }
      const [x, z] = S.cellXZ(i); v.g.position.set(x, 0, z); v.g.rotation.y = faceRoad(i, path); });
    /* 🌿 hedges: ONE instanced mesh per tier (3DKit: gk-hedge1 = one mesh → K.instanced) */
    clear('inst'); const hg = new T.Group(), byT = [[], [], []]; G.towers.forEach(t => { if(t.id === 'hedge') byT[t.tier - 1].push(t.i); });
    byT.forEach((cells, k) => { if(!cells.length) return; const proto = (S.hedgeProto = S.hedgeProto || [])[k] || (S.hedgeProto[k] = PR.make('gk-hedge1', {tier: k + 1})), m0 = proto.children[0];
      const im = K.instanced(m0.geometry, m0.material, cells.length, true), mt = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
      cells.forEach((i, n) => { const [x, z] = S.cellXZ(i); q.setFromAxisAngle(new T.Vector3(0, 1, 0), ((i * 7) % 4) * Math.PI / 2); im.setMatrixAt(n, mt.compose(new T.Vector3(x, 0, z), q, one)); });
      im.instanceMatrix.needsUpdate = true; im.userData.keepGeo = true; im.traverse(o => { o.userData.keepGeo = true; }); im.userData.cells = cells; hg.add(im); });
    layer('inst', hg);
  };
  function feet(path, k, col, lift){ const fb = new K.Bld();
    for(let n = 0; n < path.length - 1; n++){ const [ax, az] = S.cellXZ(path[n]), [bx, bz] = S.cellXZ(path[n + 1]), dx = bx - ax, dz = bz - az, ang = Math.atan2(dx, dz);
      for(const f of [0.25, 0.75]){ const x = ax + dx * f, z = az + dz * f, sd = f < 0.5 ? 1 : -1; fb.add(K.G.cyl8, col, K.M(x + Math.cos(ang) * 0.09 * sd, 0.006 + (lift || 0), z - Math.sin(ang) * 0.09 * sd, 0, ang, 0, 0.11, 0.01, 0.17)); } }
    return path.length > 1 ? layer(k, fb.mesh()) : clear(k); }

  /* ---------- 💡 ghosts · 👆 preview · selection ---------- */
  const sq = (cells, col, op, h) => { const g = new T.Group(), mat = new T.MeshBasicMaterial({color: col, transparent: true, opacity: op, depthWrite: false}), geo = new T.BoxGeometry(0.86, h || 0.04, 0.86);
    cells.forEach(i => { const m = new T.Mesh(geo, mat), [x, z] = S.cellXZ(i); m.position.set(x, (h || 0.04) / 2 + 0.01, z); g.add(m); }); return g; };
  S.ghost = cells => { if(!cells || !cells.length) return clear('ghost'); const g = sq(cells, '#FFD27A', 0.5, 0.06), r = sq(cells, '#FFF4D6', 0.35, 0.36); r.scale.set(0.72, 1, 0.72); r.children.forEach(m => { m.position.x /= 0.72; m.position.z /= 0.72; }); g.add(r); return layer('ghost', g); };   /* 💡 a soft lantern-gold square + a faint glow block = "Old Moss would build here" */
  S.preview = (i, ok, path) => { if(i < 0){ clear('prev'); clear('pfeet'); return; } layer('prev', sq([i], ok ? '#5FC46A' : '#E8453C', 0.55, ok ? 0.06 : 0.9)); if(path) feet(path, 'pfeet', ok ? '#5FC46A' : '#E8453C', 0.004); else clear('pfeet'); };
  S.select = i => { K.selClear && K.selClear(); const v = towers.get(i); if(v) K.select(v.g, true); };

  /* ---------- ❄️ Grumblers ---------- */
  const grumOpts = (g, warm) => ({clan: CLAN[[].concat(g.els)[0]] || 'moss', type: g.type === 'dasher' || g.type === 'little' ? 'dasher' : 'puff', item: ITEM[g.items[g.items.length - 1]] || 'none', warm: warm ? 1 : 0});
  const scaleOf = g => g.type === 'boss' ? 2.3 : g.type === 'little' ? 0.9 : 1.35;
  function grumMesh(v, g, warm){ if(v.g) root.remove(v.g); v.g = PR.make('gk-grum1', grumOpts(g, warm)); v.g.scale.setScalar(scaleOf(g)); root.add(v.g);
    if(g.type === 'boss'){ const cr = new K.Bld(); for(let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; cr.add(K.G.cone6, '#E8B23A', K.M(Math.cos(a) * 0.1, 0.72, Math.sin(a) * 0.1, 0, 0, 0, 0.06, 0.12, 0.06)); }
      cr.add(K.G.cyl8, '#E8B23A', K.M(0, 0.66, 0, 0, 0, 0, 0.26, 0.05, 0.26)); const c = cr.mesh(); v.g.add(c); K.ink && K.ink(c, true); }
    v.items = g.items.length; return v; }
  const yarnRing = () => { const g = new T.Group(), mat = new T.MeshToonMaterial({color: '#C2485A'});   /* 🧶 three loose yarn loops wrapped round the body (held) */
    [[1.45, 0.3, 0], [1.75, -0.35, 0.8], [1.3, 0.1, 1.7]].forEach(([rx, rz, ry], k) => { const m = new T.Mesh(new T.TorusGeometry(0.24 - k * 0.02, 0.022, 5, 20), mat); m.rotation.set(rx, ry, rz); m.position.y = -0.04 + k * 0.08; g.add(m); }); return g; };

  /* ---------- 🎬 events → acts ---------- */
  S.events = function(G, evs){
    const R = G.run; if(!R) return;
    for(const e of evs){
      if(e.e === 'spawn'){ const g = R.live.find(o => o.id === e.g); if(!g) continue; const v = grumMesh({id: g.id, p: g.pos, t: 0}, g); grums.set(g.id, v); }
      else if(e.e === 'split'){ const g = R.live.find(o => o.id === e.g); if(g && !grums.has(g.id)) grums.set(g.id, grumMesh({id: g.id, p: g.pos, t: 0}, g)); }
      else if(e.e === 'item'){ const v = grums.get(e.g), g = R.live.find(o => o.id === e.g); if(v && g){ const p = v.g.position.clone(); grumMesh(v, g); v.g.position.copy(p); pop([p.x, 1.1, p.z], {text: e.item + ' got a ' + (ITEM[e.item] || 'thing') + '!', kind: 'item'}); } }
      else if(e.e === 'hit'){ shoot(G, e); }
      else if(e.e === 'land'){ const f = fx.find(f => f.kind === 'shot' && !f.landed && f.cell === e.t && f.g === e.g); if(f) f.landed = true; }
      else if(e.e === 'friend'){ const v = grums.get(e.g); if(v){ v.friend = 0; v.fromHit = true; } }
      else if(e.e === 'flame'){ const v = grums.get(e.g); if(v){ v.home = 0; pop([v.g.position.x, 1.2, v.g.position.z], {text: '🔥 −' + e.n, kind: 'flame'}); } }
      else if(e.e === 'station'){ const v = grums.get(e.g); if(v) v.hop = 0; }
    }
  };
  function pop(xyz, o){ if(S.on.pop) S.on.pop(xyz, o); }
  function shoot(G, e){
    const v = towers.get(e.t), B = BEAT[e.id] || BEAT.oven, [tx, tz] = S.cellXZ(e.t), info = v && v.g.userData.info || {}, mz = info.muzzle || [0, 0.8, 0];
    const from = new T.Vector3(...mz).applyAxisAngle(new T.Vector3(0, 1, 0), v ? v.g.rotation.y : 0).add(new T.Vector3(tx, 0, tz));
    let o;
    if(e.id === 'oven'){ o = new T.Group(); const b = new K.Bld(); b.add(K.G.ico1, '#D9A05B', K.M(0, 0, 0, 0, 0, 0, 0.2, 0.15, 0.2)); b.add(K.G.ico1, '#F0D9B0', K.M(0, 0.05, 0, 0, 0, 0, 0.12, 0.06, 0.12)); o.add(b.mesh()); K.ink && K.ink(o, true); }
    else if(e.id === 'loom'){ o = new T.Mesh(new T.IcosahedronGeometry(0.11, 1), new T.MeshToonMaterial({color: '#C2485A'})); K.ink && K.ink(o, true); }
    else if(e.id === 'kite'){ o = new T.Group(); for(let k = 0; k < 3; k++){ const m = new T.Mesh(new T.TorusGeometry(0.24 + k * 0.12, 0.035, 4, 18, Math.PI * 1.3), new T.MeshBasicMaterial({color: '#DDEFFF', transparent: true, opacity: 0.9 - k * 0.2, depthWrite: false})); m.position.z = -k * 0.12; o.add(m); } }
    else { o = new T.Mesh(new T.ConeGeometry(0.04, 0.16, 5), new T.MeshToonMaterial({color: '#2F5A35'})); }
    o.visible = false; root.add(o);
    fx.push({kind: 'shot', id: e.id, o, from, g: e.g, cell: e.t, m: e.m, t: 0, B, tower: v});
  }

  /* ---------- ⏱️ frame ---------- */
  const tmp = new T.Vector3();
  S.frame = function(G, dt){
    clock += dt; const R = G.run, path = R && R.road ? R.road.path : null;
    /* tower parts: wind-up → release → recover (named part rotates on its pivot) */
    towers.forEach(v => { const p = PART[v.id] && v.g.getObjectByName(PART[v.id]); if(!p) return; if(p.userData.rx0 == null) p.userData.rx0 = p.rotation.x;
      const s = v.shot, B = BEAT[v.id]; let a = 0; if(s != null){ v.shot += dt; const t = v.shot; a = t < B.wind ? -0.6 * t / B.wind : t < B.wind + 0.08 ? -0.6 + 1.4 * (t - B.wind) / 0.08 : Math.max(0, 0.8 * (1 - (t - B.wind - 0.08) / B.rec)); if(t > B.wind + 0.08 + B.rec) v.shot = null; }
      if(v.id === 'kite') p.rotation.z = 0.12 * Math.sin(clock * 1.7 + v.g.position.x) + a * 0.5; else p.rotation.x = p.userData.rx0 + a; });
    /* Grumblers chase the engine's spot (a gust = a quick slide back) */
    const live = new Map(R ? R.live.map(g => [g.id, g]) : []);
    grums.forEach((v, id) => {
      const g = live.get(id), act = v.g.userData.info && v.g.userData.info.act;
      if(v.friend != null){ v.friend += dt; const t = v.friend; if(t > 0.6 && !v.warmed){ v.warmed = true; const p = v.g.position.clone(), ry = v.g.rotation.y; grumMesh(v, {type: v.type || 'puff', els: v.els || ['leaf'], items: []}, true); v.g.position.copy(p); v.g.rotation.y = ry; }
        if(act) act(v.g, t < 0.6 ? 'warm' : 'float', t); if(t > 0.6){ v.g.position.y += dt * 0.9; v.g.rotation.y += dt * 2; } if(t > 2.6){ root.remove(v.g); grums.delete(id); } return; }
      if(v.home != null){ v.home += dt; const s = Math.max(0.01, 1 - v.home / 0.5) * scaleOf({type: v.type}); v.g.scale.setScalar(s); if(v.home > 0.5){ root.remove(v.g); grums.delete(id); } return; }
      if(!g){ if(v.lost == null) v.lost = 0; v.lost += dt; if(v.lost > 0.3){ root.remove(v.g); grums.delete(id); } return; }
      v.type = g.type; v.els = g.els; if(g.items.length !== v.items){ const p = v.g.position.clone(); grumMesh(v, g); v.g.position.copy(p); }
      const k = g.pos < v.p ? Math.min(1, dt * 9) : 1; v.p += (g.pos - v.p) * k; v.t += dt;
      const [x, z, ry] = posAt(path, v.p); v.g.position.set(x, 0, z); let dr = ry - v.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); v.g.rotation.y += dr * Math.min(1, dt * 10);
      if(act) act(v.g, g.holdT > 0 ? 'idle' : 'walk', v.t * (g.slowF || 1));
      if(g.holdT > 0){ if(!v.yarn){ v.yarn = yarnRing(); v.g.add(v.yarn); K.ink && K.ink(v.yarn, true); } v.yarn.position.y = 0.3 + 0.04 * Math.sin(clock * 9); v.yarn.rotation.z = clock * 3; }
      else if(v.yarn){ v.g.remove(v.yarn); v.yarn = null; }
    });
    /* shots: hidden through the wind-up, fly, CONTACT = pop + burst */
    born = []; fx = fx.filter(f => {
      f.t += dt; const B = f.B;
      if(f.kind === 'burst'){ const s = f.t / 0.45; f.o.scale.setScalar(0.3 + s * 1.2); f.o.traverse(m => { if(m.material) m.material.opacity = Math.max(0, 0.9 * (1 - s)); }); if(s >= 1){ root.remove(f.o); return false; } return true; }
      if(f.tower && f.tower.shot == null && f.t < 0.02) f.tower.shot = 0;
      const tv = grums.get(f.g); if(tv) f.to = tv.g.position.clone().setY(0.45 * (tv.g.scale.x / 1.35));
      if(!f.to){ root.remove(f.o); return false; }
      let u = (f.t - B.wind) / B.fly; if(u < 0 && !f.landed) return true; f.o.visible = true;
      if(f.landed || u > 1.6){ root.remove(f.o); if(f.landed) contact(f); return false; } u = Math.min(u, 0.97);   /* waits at the target for the engine's 'land' (a miss fades) */
      tmp.copy(f.from).lerp(f.to, u); tmp.y += Math.sin(u * Math.PI) * B.arc; f.o.position.copy(tmp);
      if(f.id === 'kite') f.o.lookAt(f.to); else f.o.rotation.y += dt * 8;
      return true; }).concat(born);   /* contact bursts born inside the filter join after it (pushing into fx there would be lost) */
    if(S.lumi && S.lumi.update) S.lumi.update(dt);
  };
  function contact(f){
    const p = f.to, col = {oven: '#F0B95B', loom: '#C2485A', kite: '#E8F4FF', hedge: '#6FA65A'}[f.id] || '#fff', g = new T.Group(), mat = new T.MeshBasicMaterial({color: col, transparent: true, opacity: 0.9, depthWrite: false});
    for(let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2, m = new T.Mesh(new T.IcosahedronGeometry(0.06, 0), mat); m.position.set(Math.cos(a) * 0.3, 0.1 + (k % 2) * 0.15, Math.sin(a) * 0.3); g.add(m); }
    g.position.copy(p); root.add(g); born.push({kind: 'burst', o: g, t: 0});
    const txt = f.m > 1 ? '×1.5 ⬆' : f.m < 1 ? '×0.5 ⬇' : ''; pop([p.x, p.y + 0.9, p.z], {text: txt, kind: f.id, m: f.m});
  }

  /* ---------- 🎥 cameras ---------- */
  const look = (p, t, f) => { cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(new T.Vector3(...t)); cam.fov = f || 34; cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  S.view = function(m){
    mode = m || mode; if(!M) return; const asp = innerWidth / innerHeight, v = mode === 'auto' ? (asp < 1 ? 'board' : 'wide') : mode, tn = Math.tan(17 * Math.PI / 180);
    if(v === 'board'){ const tilt = 25 * Math.PI / 180, d = Math.max((M.h + 5.2) / 2 / tn, (M.w + 2.6) / 2 / (tn * asp)); look([0, Math.cos(tilt) * d, 0.6 + Math.sin(tilt) * d], [0, 0, 0.6], 34); }
    if(v === 'low'){ const k = S.keep.position, ko = outward(M.stops[M.stops.length - 1]); look([k.x + ko[0] * 1.5 + ko[1] * 2.6, 4.6, k.z + ko[1] * 1.5 - ko[0] * 2.6], [-ko[0] * 0.4 * M.w, 0.3, -ko[1] * 0.25 * M.h], 50); }   /* behind Lumi's shoulder at the keep, looking up the road */
    if(v === 'wide'){ const tilt = 28 * Math.PI / 180, d = Math.max((M.w + 2.4) / 2 / tn, (M.h + 3) / 2 / (tn * asp)); look([Math.sin(tilt) * d, Math.cos(tilt) * d, 0.6], [0, 0, 0.6], 34); }
    S.viewName = v;
  };
  S.screenOf = xyz => { const p = new T.Vector3(...xyz).project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; };
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
  S.cellAt = (cx, cy) => { if(!M) return -1; ray.setFromCamera(new T.Vector2(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1), cam); if(!ray.ray.intersectPlane(plane, hit)) return -1;
    const c = Math.round(hit.x + (M.w - 1) / 2), r = Math.round(hit.z + (M.h - 1) / 2); return c < 0 || r < 0 || c >= M.w || r >= M.h ? -1 : r * M.w + c; };
  S.render = () => K.render(cam);
  S.grums = grums; S.towers = towers; S.fx = () => fx;
  return S;
}
window.GlowkeepScene = {version: 'gk-r2', make, TOWER_CODE, STATION_CODE, BEAT};
})();
