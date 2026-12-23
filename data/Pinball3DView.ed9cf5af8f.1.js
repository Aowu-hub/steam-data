
(function(){
'use strict';
const E = window.Pinball3DEngine;
function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'pinball3d', kind: o.kind || ['🦕', 'Waking the valley', 'bob'], kindKey: 'pinball3d3d', player: o.player || '', page: 'Pinball3D', meter: false, props: ['lv', 'rc', 'ds']}).then(K => make(K, o));
}
function make(K, o){
  const {T, scene, Bld, G, M} = K, CH = ThreeChibi.make(K), D = Math.PI / 180, PR = window.ThreeProps ? ThreeProps.make(K) : null;
  const prop = (code, o) => { try { return PR && ThreeProps.has(code) ? PR.make(code, o) : null; } catch(e){ console.warn('pinball3d prop', code, e); return null; } };
  try { K.haze(false); } catch(e){}
  const COL = (a, b, k) => new T.Color(a).lerp(new T.Color(b), Math.max(0, Math.min(1, k)));
  const hash = (x, z) => { const s = Math.sin(x * 12.99 + z * 78.23) * 43758.5; return s - Math.floor(s); };
  const shape = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  const ext = (pts, h, bev) => { const g = new T.ExtrudeGeometry(shape(pts), {depth: h, bevelEnabled: !!bev, bevelSize: bev || 0, bevelThickness: bev || 0, bevelSegments: 2, curveSegments: 6}); g.rotateX(-Math.PI / 2); return g; };
  const stone = (lo, hi) => (x, y, z) => COL(lo, hi, 0.35 + 0.4 * hash(Math.round(x * 2), Math.round(z * 2)) + 0.2 * (y > 2 ? 1 : 0));
  const STAGE_RY = 34;   /* 🌋 c3-pb5a: the right rock shelf (Rexy · skeleton · baby) sits above the volcano climbs */
  const BASALT = stone('#3E3436', '#5E5052'), STONE = stone('#7D7466', '#A39A88'), wood = (x, y, z, nx, ny) => COL('#6E4A2E', '#8A5E3A', 0.5 + 0.5 * Math.sin(y * 1.7 + z * 0.2)).offsetHSL(0, 0, ny > 0.5 ? 0.05 : 0);
  const inR = (x, z, r) => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3];
  const lum = (r, g, b) => 0.3 * r + 0.59 * g + 0.11 * b, woody = (r, g, b) => r > g * 1.15 && g > b * 1.1 && lum(r, g, b) < 0.45;
  const BASIC = new T.MeshBasicMaterial({vertexColors: true});
  scene.background = new T.Color('#2B2233'); scene.fog = new T.Fog(new T.Color('#2B2233'), 300, 620);

  /* 🧱 merge finished kit meshes (same parent frame) into ONE: their geometry goes into the first mesh (+ its ink twin); returns the vertex range of each source (lamps) */
  function merge(list, keep){
    const geos = list.map(m => m.geometry), names = new Set(); geos.forEach(g => Object.keys(g.attributes).forEach(n => names.add(n)));
    const g = new T.BufferGeometry(), ranges = []; let n = 0; geos.forEach(q => { ranges.push([n, n + q.attributes.position.count]); n += q.attributes.position.count; });
    names.forEach(name => { const ref = geos.find(q => q.attributes[name]).attributes[name], sz = ref.itemSize, arr = new ref.array.constructor(n * sz);
      geos.forEach((q, i) => { const a = q.attributes[name]; if(a) arr.set(a.array.subarray(0, q.attributes.position.count * sz), ranges[i][0] * sz); });
      g.setAttribute(name, new T.BufferAttribute(arr, sz, ref.normalized)); });
    g.computeBoundingSphere(); const m = keep || list[0], old = m.geometry; m.geometry = g; m.children.forEach(c => { if(c.isMesh && c.geometry === old) c.geometry = g; });
    list.forEach(x => { if(x !== m){ if(x.parent) x.parent.remove(x); } x.geometry.dispose && x !== m && x.geometry.dispose(); }); old.dispose && old.dispose(); return {mesh: m, ranges}; }

  /* 👻 the hologram skin of a hidden ball (c3-pb6b; shared with 👥 Two Shores since c3-pb7b) */
  const HR = E.R * 1.12, holoMat = col => new T.ShaderMaterial({uniforms: {c: {value: new T.Color(col || '#FFD35C')}, t: {value: 0}},
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 c; uniform float t; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ if(vY < ' + (-E.R * 0.97).toFixed(3) + ') discard; float f = 1.0 - abs(dot(normalize(vN), normalize(vV))), rim = pow(f, 1.5);'
        + ' float scan = 0.6 + 0.4 * step(0.45, fract(vY * 1.6 - t * 1.8)); gl_FragColor = vec4(c * (0.75 + 1.4 * rim) * scan, 0.42 + 0.5 * rim); }',
      transparent: true, depthWrite: false, depthTest: true, depthFunc: T.GreaterDepth, blending: T.AdditiveBlending, toneMapped: false});

  /* ================= 🦕 build one machine (the level sets the flipper gap + the 💎 magic post) ================= */
  let TBL = null; const EXPO = K.renderer.toneMappingExposure;
  function build(lvl, map){
    const TBE = E.TABLES[map] || E.TABLES.valley, TB = TBE.build(lvl), V = TB.V, XC = V.XC, W = E.world(TB), DECOR = (window.Pinball3DView && Pinball3DView.DECOR) || {};
    const world = new T.Group(); scene.add(world); const tb = new T.Group(); tb.rotation.x = E.TILT * D; world.add(tb);
    const add = (m, par) => { (par || tb).add(m); return m; };
    const parts = [];   /* kit meshes to merge into the table: [mesh, finish] */
    const part = (b, fin) => { const m = add(b.mesh()); parts.push([m, fin]); return m; };
    const LAMP = {}, lampList = [];
    const lamp = (id, g, mtx, on) => { const b = new Bld(); b.add(g, on ? '#FFC27A' : TBE.LAMP_OFF || '#4A3E34', mtx); const m = add(b.mesh(BASIC, false)); lampList.push([id, m]); };
    const BZ = -59.5;
    /* 🗺️ c3-pb6b: each machine draws its own table + backbox stage (Pinball3DView_<map>); the shell keeps flippers · plunger · ball + 👻 hologram · backbox frame · lamps · bake + merge · Avatar · cracks */
    const DX = (DECOR[TBE.id] || DECOR.valley)({T, K, Bld, G, M, E, CH, COL, hash, shape, ext, stone, STAGE_RY, BASALT, STONE, wood, inR, lum, woody, BASIC, prop, PR, TB, TBE, V, XC, W, world, tb, add, part, parts, lamp, lampList, LAMP, BZ, lvl});
    const bat = (len, r0, r1) => { const pts = []; for(let i = 0; i <= 8; i++){ const a = Math.PI / 2 + i / 8 * Math.PI; pts.push([Math.cos(a) * r0, Math.sin(a) * r0]); } for(let i = 0; i <= 8; i++){ const a = -Math.PI / 2 + i / 8 * Math.PI; pts.push([len - r1 + Math.cos(a) * r1, Math.sin(a) * r1]); } return pts; };
    const FL = W.flips.map(f => { if(DX.bat){ const m = add(DX.bat(f).mesh()); m.position.set(f.piv[0], f.y + 0.02, f.piv[1]); if(f.sc < 1) K.shadeCast(m, false); return m; }   /* 🎨 c3-pb9: a machine may bring its own flipper (Pinball3DPaint) */
      const b = new Bld(), Lc = f.len - f.r0 - f.r1, h = f.h; b.paintV(ext(bat(Lc + f.r1, f.r0, f.r1), h, 0.15 * f.sc), (x, y) => y < 0.35 * h || y > 0.8 * h ? COL('#E9DDC0', '#F3EBD6', 0.5) : COL('#B8452E', '#C85A3A', 0.5));
      b.add(G.cyl8, '#9A8E7A', M(0, h * 0.7, 0, 0, 0, 0, 0.7 * f.sc, h * 1.5, 0.7 * f.sc)); const m = add(b.mesh()); m.position.set(f.piv[0], f.y + 0.02, f.piv[1]);
      K.finish(m, (x, y, z, r, g, b2) => Math.abs(r - g) < 0.08 && lum(r, g, b2) < 0.35 ? 'metal' : r > g * 1.8 ? 'rubber' : 'gloss'); if(f.sc < 1) K.shadeCast(m, false); return m; });
    const PL = new Bld(); PL.add(G.cyl8, '#9A8E7A', M(23.25, 1.4, 53, Math.PI / 2, 0, 0, 1.2, 4.4, 1.2)); PL.add(G.cyl8, '#C8452A', M(23.25, 1.4, 56.6, Math.PI / 2, 0, 0, 2.4, 2.2, 2.4)); const plM = add(PL.mesh());
    K.finish(plM, (x, y, z, r, g, b) => r > g * 1.8 ? 'gloss' : 'chrome'); K.shadeCast(plM, false);
    const bm = new Bld(); bm.add(new T.SphereGeometry(E.R, 24, 16), '#E8E4DC'); const ballM = add(bm.mesh()); K.finish(ballM, 'chrome');
    // 💥 one pop ring (bumper / sling / target hit flash)
    const ring = add(new T.Mesh(new T.TorusGeometry(3.2, 0.5, 6, 24), new T.MeshBasicMaterial({color: '#FFE9A8', transparent: true, opacity: 0, depthWrite: false}))); ring.rotation.x = Math.PI / 2; ring.visible = false;
    // ---------- 🪟 backbox (geode window + the Avatar's stage) · legs · lockdown bar · the Back Room's red curtain ----------
    const BB = new Bld(), SY = STAGE_RY; void SY;
    BB.paintV(G.box, wood, M(0, 26, BZ, 0, 0, 0, 62, 48, 4)); BB.paintV(new T.BoxGeometry(1, 1, 1, 1, 12, 1), (x, y) => COL('#1E2A4E', '#3A3A6A', (y - 4) / 44), M(0, 26, BZ + 2.1, 0, 0, 0, 54, 40, 0.3));
    if(DX.backbox) DX.backbox(BB);
    BB.paintV(G.box, stone('#7D7466', '#A39A88'), M(2, 4.5, BZ + 4, 0, 0, 0, 14, 3, 5));
    [[-27, -52], [27, -52], [-27, 54], [27, 54]].forEach(([x, z]) => BB.add(G.cyl8, '#3A2E28', M(x, -40, z, 0, 0, 0, 3, 60, 3))); BB.add(G.box, '#B0A898', M(0, 4.6, 60, 0, 0, 0, 58, 1.4, 3));
    for(let i = 0; i < 24; i++) BB.add(G.cyl8, i % 2 ? '#7A1E2A' : '#8E2632', M(-120 + i * 10.4, 20, -115, 0, 0, 0, 7, 190, 4));
    const bbM = BB.mesh(); world.add(bbM);
    K.finish(bbM, (x, y, z, r, g, b) => z < -100 ? 'satin' : y < 0 && y > -71 && Math.abs(x) > 20 ? 'metal' : Math.abs(z - 60) < 2 && y > 3 ? 'chrome' : woody(r, g, b) ? 'satin' : (b > r * 1.1 && b > g && lum(r, g, b) > 0.2) ? 'gloss' : 'matte');
    /* c3-pb10: tiny round parts are IcosahedronGeometry(r, 0 or 1) = 80 or 180 △: K’s T raises every round shape, so a 3 mm rivet made of a SphereGeometry had 306 △ */
    const BL = new Bld(); for(let i = 0; i < 22; i++) BL.add(new T.IcosahedronGeometry(0.7, 0), '#FFC27A', M(-29 + i * 58 / 21, 49.4, BZ + 2.4)); for(let i = 0; i < 10; i++){ BL.add(new T.IcosahedronGeometry(0.6, 0), '#FFC27A', M(-30.4, 6 + i * 4.6, BZ + 2.4)); BL.add(new T.IcosahedronGeometry(0.6, 0), '#FFC27A', M(30.4, 6 + i * 4.6, BZ + 2.4)); }
    BL.add(new T.PlaneGeometry(600, 600), '#3A2228', M(0, -70, 0, -Math.PI / 2, 0, 0)); const blM = BL.mesh(BASIC, false); world.add(blM);
    // ---------- bake the light, set finishes, then MERGE: table (kit) · lamps (basic) ----------
    try { Bld.bake(new T.Vector3(-0.35, 0.85, 0.4), '#E8EEFF', '#8A7A5A'); } catch(e){}
    parts.forEach(([m, f]) => { if(f !== null) K.finish(m, f); });   /* null = the part's own Bld finish pen */
    const table = merge(parts.map(p => p[0])).mesh; table.userData.shadeCast = true;
    const lm = merge(lampList.map(l => l[1])); lampList.forEach(([id], i) => { LAMP[id] = lm.ranges[i]; });
    K.ink(tb, true); K.ink(world, true); K.ink(lm.mesh, false); K.ink(blM, false);
    // the Avatar on the backbox stage (1.43 m chibi → ~11 cm)
    const B3 = CH.baseOf ? CH.baseOf(o.avatar || {}, o.player) : {}, H = DX.hat ? DX.hat(CH) : null, A = CH.avatarOf(o.avatar || {}, Object.assign({main: false, off: false}, H ? {head: H} : {}), B3);   /* 👕 c3-pb11: the kid's own clothes + extras (Aowu 12-23 18:20), a machine may hand out one hat */
    world.add(A.root); A.root.scale.setScalar(B3.body === 'tripo' ? 10.3 : 9);   /* 🧍 3d-base1: the family Tripo body (~14 % shorter → a bit bigger on the stage) */ A.root.position.set(2, 6, BZ + 4); A.baseY = 6;
    /* 📖 c3-pb3a: 🌈 Hatching Moon rainbow (6 strips fanning from the geode down the table) · 🪟 window cracks (3 stages of lines) · glass shards · 🦕 2 more balls for the Stampede */
    const crackSet = []; { let sd = 9; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, cx = 0, cy = 30, cz = BZ + 4.3;
      for(let st = 0; st < 3; st++){ const pts = [], arms = [5, 9, 16][st], reach = [4, 8, 12][st];
        for(let k = 0; k < arms; k++){ let x = cx + (st ? (rn() - 0.5) * 6 : 0), y = cy + (st ? (rn() - 0.5) * 6 : 0); const a0 = rn() * Math.PI * 2; let a = a0;
          for(let q = 0; q < 4; q++){ a += (rn() - 0.5) * 0.9; const l = reach / 4 * (0.6 + rn() * 0.8), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; if(Math.hypot(nx - cx, ny - cy) > 12) break; pts.push(x, y, cz, nx, ny, cz); x = nx; y = ny; } }
        if(st === 2) for(let r = 3; r <= 9; r += 3) for(let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2, b2 = (k + 1) / 14 * Math.PI * 2, j = 0.6 * rn(); pts.push(cx + Math.cos(a) * (r + j), cy + Math.sin(a) * (r + j), cz, cx + Math.cos(b2) * r, cy + Math.sin(b2) * r, cz); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); const L = new T.LineSegments(g, new T.LineBasicMaterial({color: '#F4F8FF', transparent: true, opacity: 0.95})); L.visible = false; world.add(L); crackSet.push(L); } }
    const shard = new T.Points(new T.BufferGeometry(), new T.PointsMaterial({color: '#E6F0FF', size: 1.4, transparent: true, opacity: 0.9, depthWrite: false})); shard.geometry.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(48 * 3), 3)); shard.visible = false; world.add(shard);
    /* 🦎 c3-pb3a: 2 raptors on the Raptor Run wall = Aowu's Tripo "Ridger" from the 3D pool (models/creatures/ridger, Aowu 12-18 19:19 UTC) · stand-in figure until it loads / if it can't */
    const LT = DX.late ? DX.late(A) : {};
    const balls = [ballM]; for(let n = 0; n < 4; n++){ const m = ballM.clone(); m.visible = false; add(m); balls.push(m); }
    /* 👻 c3-pb6b hologram ball (Aowu 12-19 08:17 UTC, all machines): a ball you can't see (under a floor, in a tube or a scoop, behind a wall or a model) glows through as a see-through hologram
       in the machine's colour. depthFunc Greater = only the parts of it that something hides are drawn; a little bigger than the ball, so a ball in plain sight shows none. Never rotates with the roll. */
    const holoM = holoMat(TBE.HOLO);
    const holoG = new T.SphereGeometry(HR, 20, 14), holos = balls.map(() => { const h = new T.Mesh(holoG, holoM); h.renderOrder = 8; h.castShadow = h.receiveShadow = false; h.frustumCulled = false; h.visible = false; h.userData.holo = 1; add(h); return h; });
    return Object.assign({lvl, map: TBE.id, TBE, TB, V, W, world, tb, table, lampMesh: lm.mesh, LAMP, FL, plM, ballM, balls, holos, holoM, ring, A, bbM, blM, BZ, crackSet, shard}, DX, LT);
  }
  function setLamp(id, on){ if(!TBL || !TBL.LAMP[id]) return; const [a, b] = TBL.LAMP[id], c = TBL.lampMesh.geometry.attributes.color, gl = TBL.GLASS && TBL.GLASS[id], col = on && on.isColor ? on : on || !gl ? new T.Color(on === true ? '#FFC27A' : on ? on : TBL.TBE.LAMP_OFF || '#4A3E34') : gl.off;
    if(gl && !gl.flat){ const q = TBL.lampMesh.geometry.attributes.lk; for(let i = a; i < b; i++){ const k = q.getX(i), w = q.getY(i); c.setXYZ(i, Math.min(1, col.r * k + w), Math.min(1, col.g * k + w), Math.min(1, col.b * k + w)); } }   /* 🎨 c3-pb9 glass lens: brighter in the middle, a white glint, its own colour when off */
    else for(let i = a; i < b; i++) c.setXYZ(i, col.r, col.g, col.b); c.needsUpdate = true; }
  function dispose(t){ if(!t) return; if(t.M3) t.M3.dispose(); if(t.TR) t.TR.M.dispose(); scene.remove(t.world); try { CH.disposeAvatar && CH.disposeAvatar(t.A); } catch(e){} t.world.traverse(x => { if(x.isMesh && x.geometry && x.geometry.dispose) x.geometry.dispose(); }); }

  /* ================= 🎥 camera: the auto-fit machine view · 🎥 follow · 🌳 branch ================= */
  const cam = new T.PerspectiveCamera(44, 1, 1, 900); const camP = new T.Vector3(), camL = new T.Vector3(), tP = new T.Vector3(), tL = new T.Vector3(), BW = new T.Vector3(); let first = true, FOLLOW = false, VIEW = 'game';
  const size = () => { const c = o.canvas, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; return {w, h, a: w / Math.max(1, h)}; };
  const toW = (x, y, z) => new T.Vector3(x, y, z).applyMatrix4(TBL.tb.matrixWorld);
  /* fit: from the player's end at `elev`°, move + aim the camera until the points fill the frame inside the margins (HUD space); a few rounds converge */
  const fitCache = {};
  function fit(pts, elev, fov, mg){
    const key = pts.length + '|' + elev + '|' + fov + '|' + mg.join(','); if(fitCache[key]) return fitCache[key];
    const c = cam.clone(); c.fov = fov; c.aspect = size().a; c.updateProjectionMatrix();
    const dir = new T.Vector3(0, Math.sin(elev * D), Math.cos(elev * D)), tgt = new T.Vector3(0, 0, 0); let d = 180;
    const right = new T.Vector3(1, 0, 0), up = new T.Vector3().crossVectors(dir, right).normalize();
    for(let k = 0; k < 14; k++){ c.position.copy(tgt).addScaledVector(dir, d); c.lookAt(tgt); c.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      pts.forEach(p => { const q = p.clone().project(c); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
      const wx = (1 - mg[1]) - (-1 + mg[3]), wy = (1 - mg[0]) - (-1 + mg[2]), cx = ((-1 + mg[3]) + (1 - mg[1])) / 2, cy = ((-1 + mg[2]) + (1 - mg[0])) / 2;
      const s = Math.max((x1 - x0) / wx, (y1 - y0) / wy), mx = (x0 + x1) / 2 - cx, my = (y0 + y1) / 2 - cy;
      const half = Math.tan(fov * D / 2) * d; tgt.addScaledVector(right, mx * half * c.aspect).addScaledVector(up, my * half); d *= 0.35 + 0.65 * s; }
    return (fitCache[key] = {p: c.position.clone(), l: tgt.clone(), fov}); }
  let HUDM = {port: [0.13, 0.03, 0.03, 0.03], land: [0.04, 0.2, 0.04, 0.2]};   /* NDC margins top, right, bottom, left (the page sets them from its HUD) */
  const VIEWS = {
    game: () => { const {a} = size(), V = TBL.V; const port = !(a > 1 && innerHeight <= 560);   /* = the page's landscape-phone layout (HUD down the sides) */
      const pts = [[-26.5, 0, -52], [26.5, 0, -52], [-26.5, 4, 57], [26.5, 4, 57], [V.XC, 0, V.FZ + 6]].map(p => toW(...p));
      /* portrait: the whole machine (tree crown, volcano, backbox + Avatar) · landscape phone: the PLAYFIELD fills the height from a lower player's-end view (the far end leans away, the backbox peeks over the top) */
      if(port) pts.push(toW(-21, V.DECK.y + 30, -56), toW(15.4, 11, -36.2), new T.Vector3(-31, 50, TBL.BZ), new T.Vector3(31, 50, TBL.BZ));
      if(port && V.RB) pts.push(toW(V.RB.cx - V.RB.rx, V.RB.y + 7, V.RB.cz), toW(V.RB.cx + V.RB.rx, V.RB.y + 7, V.RB.cz));
      if(port && V.GW) pts.push(toW(V.GW.cx, V.GW.y + 5, V.GW.cz - V.GW.r - 1));   if(port && V.DISH) pts.push(toW(V.DISH.cx, V.DISH.y + 10, V.DISH.cz - V.DISH.r - 1));   /* ⚙️ c3-pb6c2: Gear Works too · 📡 c3-pb6c3 the dish */   /* 🛣️ c3-pb6c1: the Roundabout floor stays in the shot */
      const f = port ? fit(pts, a < 0.9 ? 52 : 46, 40, HUDM.port) : fit(pts, 40, 38, HUDM.land); cam.fov = f.fov; tP.copy(f.p); tL.copy(f.l); },
    rb: () => { const {a} = size(), R = TBL.V.RB; cam.fov = 44; tP.copy(toW(R.cx + 2, R.y + (a < 0.9 ? 66 : 50), R.cz + R.rz + (a < 0.9 ? 40 : 26))); tL.copy(toW(R.cx, R.y - 2, R.cz + 3)); },   /* 🛣️ c3-pb6c1: the camera climbs to the Roundabout (floor 2) */
    gw: () => { const {a} = size(), R = TBL.V.GW; cam.fov = 44; tP.copy(toW(R.cx + 1, R.y + (a < 0.9 ? 46 : 34), R.cz + R.r + (a < 0.9 ? 22 : 15))); tL.copy(toW(R.cx, R.y - 3, R.cz + 4)); },   /* ⚙️ c3-pb6c2: the camera climbs to Gear Works (floor 3) */
    dish: () => { const {a} = size(), R = TBL.V.DISH; cam.fov = 44; tP.copy(toW(R.cx + 2, R.y + (a < 0.9 ? 42 : 30), R.cz + R.r + (a < 0.9 ? 20 : 14))); tL.copy(toW(R.cx + 0.6, R.y - 1, R.cz + 0.5)); },   /* 📡 c3-pb6c3: the camera climbs to the dish (the top) */
    zip: () => { const {a} = size(), q = TBL.zipAt ? TBL.zipAt() : [0, 20, 0]; cam.fov = 46; tP.copy(toW(q[0] * 0.8 + 3, q[1] + (a < 0.9 ? 19 : 15), q[2] + (a < 0.9 ? 40 : 30))); tL.copy(toW(q[0] * 0.92, q[1] - 5, q[2] - 5)); },   /* 🪢 c3-pb6c3: chase the zip-line bucket down the city */
    deck: () => { const {a} = size(), DK = TBL.V.DECK, dy = DK.y, cx = (DK.x0 + DK.x1) / 2, cz = (DK.z0 + DK.z1) / 2; cam.fov = 42; tP.copy(toW(cx + 3, dy + (a < 0.9 ? 56 : 44), cz + (a < 0.9 ? 46 : 34))); tL.copy(toW(cx, dy, cz)); },
    crown: () => { const {a} = size(), CR = TBL.V.CROWN, cx = (CR.x0 + CR.x1) / 2, cz = (CR.z0 + CR.z1) / 2; cam.fov = 42; tP.copy(toW(cx + 3, CR.y + (a < 0.9 ? 40 : 24), cz + (a < 0.9 ? 36 : 21))); tL.copy(toW(cx, CR.y - 2, cz + 1)); },   /* 👑 c3-pb4a: the camera glides up to the Nest Crown */
    ledge: () => { const {a} = size(), LG = TBL.V.LEDGE, cx = (LG.x0 + LG.x1) / 2, cz = (LG.z0 + LG.z1) / 2; cam.fov = 42; tP.copy(toW(cx - 3, LG.y + (a < 0.9 ? 52 : 40), cz + (a < 0.9 ? 44 : 32))); tL.copy(toW(cx, LG.y, cz)); },   /* 🌋 c3-pb5a: the camera glides up to the Ash Ledge */
    roost: () => { const {a} = size(), RO = TBL.V.ROOST, cx = (RO.x0 + RO.x1) / 2, cz = (RO.z0 + RO.z1) / 2 + 3; cam.fov = 42; tP.copy(toW(cx - 4, RO.y + (a < 0.9 ? 42 : 30), cz + (a < 0.9 ? 40 : 28))); tL.copy(toW(cx, RO.y - 3, cz)); },   /* 🔥 c3-pb5b: the camera climbs to the Phoenix Roost (the ledge below stays in sight) */
    follow: () => { const {a} = size(); cam.fov = 44; tL.copy(BW).add(new T.Vector3(0, 0, -10)); tP.copy(BW).add(new T.Vector3(0, a < 0.9 ? 62 : 58, a < 0.9 ? 58 : 40)); },
    wide: () => { cam.fov = 40; tP.set(-150, 110, 150); tL.set(0, 0, -6); }, flip: () => { cam.fov = 40; tP.set(TBL.V.XC, 30, 76); tL.set(TBL.V.XC, 2, 38); },
    back: () => { cam.fov = 40; tP.set(16, 34, -10); tL.set(-6, 26, -58); },
    sky: () => { const {a} = size(), q = skyPos(), back = a < 0.9 ? 34 : 30, up = a < 0.9 ? 66 : 50, hs = Math.sin(q.h), hc = Math.cos(q.h); cam.fov = a < 0.9 ? 50 : 44;   /* 🏔️ c3-pb4b: chase Skysail, the table below */
      tP.copy(toW(q.x - hs * back, q.y + up, q.z + hc * back)); tL.copy(toW(q.x + hs * 16, 0, q.z - hc * 16)); },   /* high behind her: steering stays her own left / right, the table is a map below */
    peek: () => { cam.fov = PEEK.fov || 36; tP.copy(toW(...PEEK.p)); tL.copy(toW(...PEEK.l)); }};   /* look shots: P.peek([x,y,z], [x,y,z], fov) in table cm */
  let PEEK = {p: [0, 60, 60], l: [0, 0, 0]};

  /* ================= 🎮 a game ================= */
  let RAP = null, R = null, PAUSED = false, SLEEP = true, tt = 0, pull = 0, pulling = false, ringT = 0, LIT = null, litT = 0, shardT = 0, SH = null;
  const DARK = new T.Color('#4A3E34'), WHITE = new T.Color('#FFFFFF'), tmpC = new T.Color(), tmpC2 = new T.Color(), ARROW = {A: 'aOrbit', B: 'aRamp', C: 'aRex', D: 'aGeode', E: 'aCave', F: 'aFossil', G: 'aStone'};
  /* 🧑 backbox Avatar beats (3–5 each, CH poses + moods): one list per moment, played in order, then back to idle */
  const BEATS = {pick: [['look', 0.6], ['wave', 0.6], ['idle', 0.3]], hit: [['wave', 0.45]],
    start_rex: [['kick', 0.4], ['crouch', 0.3], ['kick', 0.4], ['jump', 0.5]], start_race: [['run', 1.4], ['jump', 0.45]], start_phoenix: [['bend', 0.6], ['crouch', 0.6], ['wave', 0.5]],
    start_eggs: [['crouch', 0.5], ['bend', 0.6], ['look', 0.5]], start_fossil: [['bend', 0.5], ['crouch', 0.6], ['bend', 0.5]], start_river: [['jump', 0.4], ['walk', 0.4], ['jump', 0.4], ['walk', 0.4]],
    start_erupt: [['crouch', 0.4], ['run', 0.8], ['look', 0.5]], start_tree: [['look', 0.8], ['jump', 0.5], ['wave', 0.5]],
    clear: [['jump', 0.5, 'joy'], ['wave', 0.6], ['jump', 0.5], ['idle', 0.3]], crack: [['crouch', 0.6, 'shock'], ['crouch', 0.4], ['look', 0.5], ['wave', 0.4, 'happy']],
    shatter: [['jump', 0.7, 'joy'], ['jump', 0.6], ['wave', 0.8]], stampede: [['run', 2.0, 'joy'], ['jump', 0.5]], drain: [['sit', 0.8, 'sad'], ['look', 0.5], ['wave', 0.5, 'happy']],
    hatch: [['jump', 0.5, 'joy'], ['wave', 0.6], ['jump', 0.5], ['wave', 0.5]], fail: [['look', 0.6, 'sad'], ['idle', 0.4], ['wave', 0.5, 'happy']], tilt: [['crouch', 0.5, 'shock'], ['idle', 0.3, 'happy']],
    /* 🌋 c3-pb5a: points at the steam pipe, shields from the puff, looks up as you ride · fire gems = a little hop · all 3 = cheer */
    ledge: [['look', 0.5], ['crouch', 0.5, 'shock'], ['look', 0.6, 'happy'], ['jump', 0.5]], gems: [['jump', 0.5, 'joy'], ['wave', 0.6], ['jump', 0.5], ['idle', 0.3]],
    roost: [['look', 0.5], ['jump', 0.5, 'shock'], ['look', 0.6, 'joy'], ['wave', 0.5]], armed: [['crouch', 0.4], ['jump', 0.5, 'joy'], ['wave', 0.6]],   /* 🔥 c3-pb5b */
    /* 🤖 c3-pb6b Rust City chapter starts + the crane: points at the turbines · pushes a barricade · tiptoes past sleepers · runs for the tram · works the crane lever · shields the sunrise · feels in the dark · digs */
    start_turbines: [['look', 0.5], ['wave', 0.5], ['kick', 0.4], ['jump', 0.5]], start_barricades: [['crouch', 0.4], ['kick', 0.4], ['kick', 0.4], ['wave', 0.5]], start_sleep: [['crouch', 0.6], ['walk', 0.6], ['look', 0.5]],
    start_tram: [['run', 1.4], ['jump', 0.45]], start_crane: [['bend', 0.5], ['look', 0.6], ['wave', 0.5]], start_sunrise: [['look', 0.6], ['wave', 0.6, 'joy'], ['jump', 0.4]], start_blackout: [['crouch', 0.5, 'shock'], ['look', 0.6], ['walk', 0.5]],
    start_compost: [['bend', 0.5], ['crouch', 0.6], ['bend', 0.5], ['wave', 0.4]], crane: [['look', 0.5], ['bend', 0.4], ['look', 0.6]]};   /* 🔥 c3-pb5b */
  const mood = m => { try { if(m && CH.setMood) CH.setMood(TBL.A, m); } catch(e){} };
  const RT = {get tt(){ return tt; }, get LIT(){ return LIT; }, get VS(){ return VS; }, get R(){ return R; }, get TBL(){ return TBL; }, setLamp: (id, on) => setLamp(id, on), clearVS(){ VS = null; }};   /* 🗺️ c3-pb6b: what a machine's own frame() may read */
  function play(c){
    if(FLY){ riderOn(false); FLY = null; } if(SKY) SKY.g.visible = false;
    K.renderer.toneMappingExposure = EXPO; stop(); SLEEP = false; PAUSED = false; first = true;
    if(!TBL || TBL.lvl !== c.lvl || TBL.map !== (c.map || 'valley') || TBL.avKey !== JSON.stringify(c.avatar || {})){ dispose(TBL); o.avatar = c.avatar; TBL = build(c.lvl, c.map || 'valley'); TBL.avKey = JSON.stringify(c.avatar || {});
      try { K.shade('toy', {unit: 100, fit: TBL.tb}); } catch(e){ console.warn('pinball3d shade', e); }
      trailKit(); K.warm && K.warm([cam]); }   /* c3-pb10: the ball lines are built before the warm-up too */
    else { TBL.W = E.world(TBL.TB); TBL.fossils.forEach((m, i) => { const pid = m.userData.pid || 'fossil' + (i + 1); m.userData.prim = TBL.W.prims.find(p => p.id === pid); }); }
    if(K.U && K.U.uSmooth) K.U.uSmooth.value = TBL.TBE.SMOOTH ? 1 : 0;   /* 🫧 c3-pb6d: a machine of round living things asks for smooth shading (SMOOTH), the older two keep their crisp toy facets */
    DARK.set(TBL.TBE.LAMP_OFF || '#4A3E34');   /* an unlit lamp's own colour per machine */
    TBL.world.visible = true; ['rex', 'run', 'fire', 'egg', 'aOrbit', 'aCave', 'egg1', 'egg3'].forEach(id => setLamp(id, false)); ['aRamp', 'aGeode', 'egg2'].forEach(id => setLamp(id, true));
    R = {c, keys: {L: false, R: false}, inLane: false, pose: 'idle', poseT: 0, q: []}; LIT = null; VS = null; MUS = {rex: false, skel: 0, phx: null}; STGF.stamp = false; TBL.STG.run = {}; babyOn(null); TBL.RB.visible = false; TBL.shard.visible = false; TBL.crackSet.forEach(L => { L.visible = false; }); mood('happy'); TBL.W.serve(); return TBL.W; }
  function stop(){ SLEEP = true; R = null; pull = 0; pulling = false; }
  /* 🔥 c3-pb10: 3D-pool animals arrive after the warm-up. When the last one is in and the ball still waits in the lane, warm up once more: their shaders used to be built in the middle of a game */
  let LOADS = 0, REWARM = false;
  if(K.models && K.models.load){ const ld = K.models.load; K.models.load = function(){ const p = ld.apply(K.models, arguments), end = () => setTimeout(() => { if(--LOADS === 0) REWARM = true; }, 30); LOADS++; p.then(end, end); return p; }; }
  function inLane(){ const W = TBL && TBL.W; return !!W && W.balls.some(b => !b.out && !b.held && b.p[0] > TBL.V.LANE && b.p[2] > 44); }
  const P = {K, cam, play, stop,
    serve(){ if(TBL){ TBL.W.balls = TBL.W.balls.filter(b => !b.out); TBL.W.serve(); } },
    pause(on){ PAUSED = !!on; if(on && R){ R.keys.L = R.keys.R = false; pulling = false; } },
    keys(k){ if(!R) return; if(k.L != null) R.keys.L = !!k.L; if(k.R != null) R.keys.R = !!k.R; },
    inLane, pullStart(){ if(!R || !inLane()) return false; pulling = true; pull = 0; return true; },
    pullEnd(){ if(!pulling) return false; pulling = false; const ok = TBL.W.launch(Math.max(0.3, pull)); pull = 0; if(ok && R){ R.launchAt = TBL.W.time; if(R.c.on && R.c.on.launch) R.c.on.launch(TBL.W); } return ok; },
    pullLevel: () => pull,
    launchNow(v){ return TBL && TBL.W.launch(v); },
    follow(on){ FOLLOW = !!on; first = true; return FOLLOW; },
    view(id){ VIEW = id; first = true; },
    peek(p, l, fov){ PEEK = {p, l, fov}; VIEW = 'peek'; first = true; },
    margins(m){ HUDM = Object.assign({}, HUDM, m); for(const k in fitCache) delete fitCache[k]; first = true; },
    lamps(ch){ ['rex', 'run', 'fire', 'egg'].forEach(id => setLamp(id, !!ch[id])); setLamp('aOrbit', !!ch.rex && !ch.run); setLamp('aCave', !!ch.run && !ch.fire); },
    eggLamp(id, on){ setLamp(id, on); },
    cheer(kind){ if(!R) return; P.act(kind === 'big' ? 'clear' : 'hit'); },
    /* 📖 c3-pb3a */
    lit(L){ LIT = L; litT = 0; },   // G.lit() + {fog, deck: [{col, on}] × 4}
    act(kind){ if(!R || !BEATS[kind]) return; if(kind === 'hit' && R.q.length) return; R.q = BEATS[kind].map(b => b.slice()); R.poseT = 0;
      const S = TBL.STG; if(kind === 'start_race') S.run.rap = {t0: tt, dur: 2.2}; if(kind === 'start_erupt') S.run.gold = {t0: tt, dur: 2.6};   /* 🎭 the stage dinos act too */
      if(kind === 'clear' || kind === 'crack' || kind === 'shatter' || kind === 'hatch') STGF.hop = 1.4; if(kind === 'drain' || kind === 'fail') STGF.sad = 1.6; },
    /* 🦕 c3-pb3b: visitor(kind, shot) shows a night visitor (null = it leaves) · stage('stampede', on) = the stage dinos run while the Stampede lasts · baby(HATCH entry | null) */
    visitor(k, shot){ if(k) VS = {k, shot, t0: tt}; else if(VS && !VS.leave) VS.leave = tt; },
    stage(kind, on){ if(kind === 'stampede') STGF.stamp = !!on; },
    baby(d){ if(TBL) babyOn(d); },
    babyPics: babyPics,   /* 🐣 c3-pb5d: P.babyPics([[name, model], …]) → Promise {name: PNG data URL} — album pictures drawn from the real 3D babies */
    museum(m){ MUS = Object.assign({rex: false, skel: 0, phx: null}, m); },   /* {rex: awake?, skel: 0–3 pieces dug, phx: null | 'chick' | 'adult'} */
    critter: () => ({VS, stamp: STGF.stamp, baby: !!(TBL && TBL.STG.baby.visible), on: TBL ? Object.entries(TBL.VIS).filter(([k, g]) => g && g.isObject3D && g.visible).map(([k, g]) => k + '@' + g.position.toArray().map(v => Math.round(v * 10) / 10).join(',') + '#' + g.children.length) : []}),
    crack(n){ if(!TBL) return; TBL.crackSet.forEach((L, i) => { L.visible = i < n; }); },
    shatter(){ if(!TBL) return; TBL.crackSet.forEach(L => { L.visible = false; }); shardT = 1.6; const a = TBL.shard.geometry.attributes.position; SH = [];
      for(let i = 0; i < a.count; i++){ const r = Math.random() * 10, t2 = Math.random() * Math.PI * 2; a.setXYZ(i, Math.cos(t2) * r, 30 + Math.sin(t2) * r, TBL.BZ + 4.3); SH.push([Math.cos(t2) * (10 + Math.random() * 30), Math.sin(t2) * 20 + 10, 15 + Math.random() * 30]); } a.needsUpdate = true; TBL.shard.visible = true; },
    moon(on){ if(TBL) TBL.RB.visible = !!on; },
    raptor(f){ RAP = f; }, raptors: () => TBL && TBL.raptors,   // 🦎 Raptor Race: lap fraction 0–1 of the racing raptor (null = both stand on the wall)
    addBalls(n){ if(!TBL) return; const W = TBL.W; for(let k = 0; k < n; k++) W.add([k ? 6 : -6, E.R, -30], [k ? 40 : -40, 0, 80]); },
    liveBalls(){ return TBL ? TBL.W.balls.filter(b => !b.out).length : 0; },
    state(){ const W = TBL && TBL.W, b = W && W.balls.find(x => !x.out); return {t: W ? W.time : 0, ball: b ? b.p.slice() : null, lane: inLane(), follow: FOLLOW, view: VIEW}; },
    stats: () => ({calls: K.MT && K.MT.calls, tris: K.MT && K.MT.tris}),
    world: () => TBL && TBL.W,
    bot(on){ if(R) R.c.bot = on ? E.autoplay(TBL.W) : null; },   /* 🤖 demo player (look shots + attract) */
    step(sec){ if(!R) return; const n = Math.round(sec * 60); for(let i = 0; i < n; i++) tick(1 / 60, true); },   /* look shots: advance the game with the draw loop off */
    frame(){ draw(0); },
    peak(pk, cb){ if(!R || !TBL) return false; skyBuild(); const gb = TBL.W.balls.find(b => b.held && b.held.id === 'geyser'), V = TBL.V;   /* 🔥 c3-pb5b: from the geyser (phoenix way) or the griffin's nest */
      FLY = {pk, cb: cb || {}, ph: 'rise', t: 0, home: null, via: gb ? 'geyser' : 'crownnest', from: gb ? [V.geyser[0], V.ROOST.y, V.geyser[1], 0.3] : [V.crownNest[0], V.CROWN.y, V.crownNest[1], 0.6]}; riderOn(true); return true; },   /* 🏔️ c3-pb4b */
    flying: () => FLY ? FLY.ph : null,
    snap(){ first = true; },
    /* ✨ c3-pb8b: a table spot (cm) → [x, y] on the stage in CSS px + how many px one cm is there (Pinball3DFx puts hit effects + score numbers there); null = behind the camera */
    screen(p){ if(!TBL || !p) return null; const el = K.renderer.domElement, w = el.clientWidth, h = el.clientHeight, a = toW(p[0], p[1], p[2]).project(cam), b = toW(p[0] + 3, p[1], p[2]).project(cam);
      if(a.z > 1 || a.z < -1) return null; const x = (a.x + 1) / 2 * w, y = (1 - a.y) / 2 * h; return [x, y, Math.hypot((b.x - a.x) / 2 * w, (b.y - a.y) / 2 * h) / 3]; }};   /* look shots: the camera jumps to its target */
  function tick(dt, quiet){
    if(FLY){ flyTick(dt, quiet); if(FLY && FLY.ph !== 'away') return; }   /* 🏔️ c3-pb4b: the table waits while Skysail flies (it plays on while she flies away) */
    const W = TBL.W; if(R.c.bot){ const k = R.c.bot(); W.input(k); if(k.launch && W.launch(k.launch) && R.c.on && R.c.on.launch) R.c.on.launch(W); } else W.input(R.keys);
    if(pulling) pull = Math.min(1, pull + dt * 1.1);
    const ev = W.step(Math.min(dt, 1 / 20)); if(ev.length){ for(const e of ev){ if(e.t === 'bump' || e.t === 'sling' || e.t === 'target' || e.t === 'hit' || e.t === 'count'){ ringT = 0.22; TBL.ring.position.set(e.p ? e.p[0] : 0, 1.2, e.p ? e.p[2] : 0); } }
      if(R.c.on && R.c.on.events) R.c.on.events(ev, W); }
    if(R.c.on && R.c.on.frame) R.c.on.frame(W);
    const lane = inLane(); if(lane !== R.inLane){ R.inLane = lane; if(R.c.on && R.c.on.lane) R.c.on.lane(lane); } }
  /* 🦕 c3-pb3b: the creatures the rules switched on — read straight from the world (movers + the tar zone), visitors from P.visitor(), the stage from P.act() */
  let VS = null, MUS = {rex: false, skel: 0, phx: null}; const STGF = {hop: 0, sad: 0, pop: 1, stamp: false};
  const smooth = (a, b, k) => a + (b - a) * k;
  function critters(W, dt){
    const X = TBL.VIS, S = TBL.STG, V = TBL.V; if(TBL.mvW !== W){ TBL.mvW = W; TBL.mv = {raptor: W.prims.find(p => p.id === 'raptor'), turtle: W.prims.find(p => p.id === 'turtle'), tar: W.prims.find(p => p.id === 'tar')}; }
    const mv = TBL.mv, bob = f => Math.abs(Math.sin(tt * f));
    /* 🦎 Raptor Race: the wall raptor jumps down and RUNS the orbit lane (= the engine's mover, it really blocks the ball) */
    { const g = TBL.raptors[0], r = mv.raptor; if(r && !r.off && r.a){ g.position.set(r.a[0], bob(14) * 0.4, r.a[1]); g.rotation.set(0, r.vel && r.vel[2] > 0 ? 0 : Math.PI, 0); }
      else { g.position.set(-22.2, 3.2, -24); g.rotation.set(0, Math.PI / 2, 0); } }
    /* 💤 nap visitor: the 2nd raptor lies down on the wall over the orbit, Z z z */
    { const g = TBL.raptors[1], nap = !!VS && VS.k === 'nap' && !VS.leave;   /* c3-pb9: must be true or false (three.js still draws a mesh whose visible is null: the zzz stood in the floor all the time) */ g.position.set(-22.2, 3.2 + (nap ? 0.2 : 0), -12); g.rotation.set(0, Math.PI / 2, nap ? 1.25 : 0); if(nap) g.scale.setScalar(1 + Math.sin(tt * 2) * 0.03); else g.scale.setScalar(1);
      X.zzz.visible = nap; if(nap){ X.zzz.position.set(-21.5, 9.5 + Math.sin(tt * 1.6) * 0.8, -12); X.zzz.material.opacity = 0.65 + 0.35 * Math.sin(tt * 3); } }
    /* 🐢 Splashell walks the river (the turtle mover) */
    { const g = X.turtle, r = mv.turtle, on = r && !r.off && r.a; g.visible = !!on; if(on){ g.position.set(r.a[0], 0.15 + bob(5) * 0.15, r.a[1]); g.rotation.set(0, r.vel && r.vel[0] < 0 ? -Math.PI / 2 : Math.PI / 2, Math.sin(tt * 5) * 0.06); } }
    /* 🖤 the tar seep grows (Eruption) · 🦎 Goldtail runs from its edge */
    { const z = mv.tar, w0 = V.tar[1] - V.tar[0], grown = z && (z.x1 - z.x0) > w0 + 0.05; X.tar.visible = !!grown; X.gold.visible = !!grown;
      if(grown){ const cx = (z.x0 + z.x1) / 2, cz = (z.z0 + z.z1) / 2; X.tar.position.set(cx, 0, cz); X.tar.scale.set((z.x1 - z.x0) / 2 * 1.3, 1, (z.z1 - z.z0) / 2 * 1.22); X.tarRim.material.opacity = 0.55 + 0.4 * Math.sin(tt * 4);
        X.gold.position.set(z.x0 - 2.2, bob(16) * 0.2, cz - 1 + Math.sin(tt * 1.3) * 1.5); X.gold.rotation.set(0, -Math.PI / 2 + Math.sin(tt * 9) * 0.25, 0); } }
    /* 🦜 🦋 🌠 the night visitors */
    const k = VS && VS.k, t = VS ? tt - VS.t0 : 0, lt = VS && VS.leave ? tt - VS.leave : 0, c = VS && TBL.ARW[VS.shot] || [0, 0];
    if(VS && VS.leave && lt > 1.6){ VS = null; }
    { const g = X.bird, on = k === 'ptero'; g.visible = on; if(on){ const a = t * 1.5, cx = c[0], cz = c[1]; let x = cx + Math.cos(a) * 7, y = 11 + Math.sin(t * 3), z = cz + Math.sin(a) * 7;
        const inK = Math.min(1, t / 1.2), sx = cx + 45, sy = 34, sz = cz - 40; x = smooth(sx, x, inK); y = smooth(sy, y, inK); z = smooth(sz, z, inK); if(VS.leave){ x += lt * 30; y += lt * 22; z -= lt * 25; }
        g.position.set(x, y, z); g.rotation.set(0, -a, inK < 1 ? 0 : -0.35); } }
    { const on = k === 'firefly', ec = V.egg.reduce((q, e) => [q[0] + e[0] / V.egg.length, q[1] + e[1] / V.egg.length], [0, 0]); X.moth.visible = on; X.flies.visible = on;
      if(on){ const fade = VS.leave ? Math.max(0, 1 - lt / 1.5) : Math.min(1, t / 1); X.moth.position.set(ec[0] + Math.sin(t * 0.9) * 6, 7 + Math.sin(t * 2.3) + (VS.leave ? lt * 18 : 0), ec[1] + Math.cos(t * 0.7) * 3); X.moth.rotation.set(0, Math.cos(t * 0.9) > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 9) * 0.12);
        const a = X.flies.geometry.attributes.position; X.flyP.forEach((p, n) => a.setXYZ(n, ec[0] + (p[0] - 0.5) * 18 + Math.sin(t * (0.5 + p[1]) + p[2] * 6) * 1.5, 1.5 + p[1] * 5 + Math.sin(t * 2 + p[0] * 9) * 0.7, ec[1] + (p[2] - 0.5) * 9 + Math.cos(t * (0.4 + p[0]) + p[1] * 5) * 1.2)); a.needsUpdate = true;
        X.flies.material.opacity = fade * (0.6 + 0.4 * Math.sin(tt * 6)); } }
    { const on = k === 'star'; X.star.visible = on && t > 0.8; X.trail.visible = on && t <= 0.8;
      if(on){ const S0 = [c[0] - 28, 70, c[1] - 30], E1 = [c[0], 5, c[1]];
        if(t <= 0.8){ const u = t / 0.8, h = [smooth(S0[0], E1[0], u), smooth(S0[1], E1[1], u), smooth(S0[2], E1[2], u)], len = 14; X.trail.position.set(h[0] - 0.5 * (E1[0] - S0[0]) / 90 * len, h[1] - 0.5 * (E1[1] - S0[1]) / 90 * len, h[2] - 0.5 * (E1[2] - S0[2]) / 90 * len);
          X.trail.scale.set(1, len, 1); X.trail.lookAt(X.trail.parent.localToWorld(new T.Vector3(...S0))); X.trail.rotateX(Math.PI / 2); }
        else { X.star.position.set(c[0], 5 + Math.sin(t * 3) * 0.6 + (VS.leave ? lt * 20 : 0), c[1]); X.star.rotation.set(-0.5, t * 2, 0); X.star.scale.setScalar(1 + 0.15 * Math.sin(t * 8)); X.star.material.opacity = VS.leave ? Math.max(0, 1 - lt) : 1; } } }
    { const g = X.crow, on = k === 'crow'; g.visible = !!on; if(on){ const land = Math.min(1, t / 1.1), x0 = c[0] - 30, y0 = 40, z0 = c[1] - 35, e = 1 - Math.pow(1 - land, 2);
        let x = smooth(x0, c[0], e), y = smooth(y0, 3.2, e) + (land >= 1 ? Math.abs(Math.sin(t * 1.4)) * 0.15 : 0), z = smooth(z0, c[1], e); if(VS.leave){ x += lt * 25; y += lt * 30; z -= lt * 20; }
        const fly = land < 1 || VS.leave; if(X.crowW.f) X.crowW.f.visible = !fly || !X.crowW.op; if(X.crowW.op) X.crowW.op.visible = fly; g.position.set(x, y, z); g.rotation.set(0, land < 1 || VS.leave ? 0.7 : Math.PI * 0.15 + Math.sin(t * 0.8) * 0.4, 0); } }
    /* 🦖 Rexy · 🦴 museum · 🔥 phoenix (P.museum from the rules) */
    { const M2 = MUS; if(S.rex.sleep) S.rex.sleep.visible = !M2.rex; if(S.rex.awake){ S.rex.awake.visible = !!M2.rex; if(M2.rex) S.rex.awake.position.y = STAGE_RY + (STGF.stamp ? bob(11) * 0.8 : bob(3) * 0.25); }
      S.skel.forEach((m, n) => { if(m) m.visible = M2.skel === n + 1; });
      if(S.phx.chick) S.phx.chick.visible = M2.phx === 'chick'; if(S.phx.adult){ S.phx.adult.visible = M2.phx === 'adult'; if(M2.phx === 'adult') S.phx.adult.rotation.y = Math.sin(tt * 0.6) * 0.5; } }
    /* 🎬 c3-pb9b: 3DKit's living models breathe (bent on the CPU, so calm ones move every 3rd frame, one per frame) */
    { const act = (m, n, t0) => { if(m && m.visible && m.userData.act) m.userData.act(n, Math.max(0, t0)); }, f = TBL.actN = ((TBL.actN || 0) + 1) % 3, up = MUS.rex, adult = S.phx.adult;
      if(W.ev.some(e => e.t === 'hit' && e.id === 'rex')) TBL.rexHit = tt; const hurt = tt - (TBL.rexHit == null ? -9 : TBL.rexHit); if(up && !TBL.wasUp) TBL.roarT = tt; TBL.wasUp = up;
      if(hurt < 1) act(TBL.rexT, 'flinch', hurt); else if(f === 0) act(TBL.rexT, 'sleep', tt);
      if(up){ const r = tt - TBL.roarT; act(S.rex.awake, r < 2 ? 'roar' : 'idle', r < 2 ? r : tt); } else if(f === 1) act(S.rex.sleep, 'sleep', tt + 0.8);
      if(LIT && LIT.armed) act(TBL.rphx, 'flap', tt); else if(f === 2) act(TBL.rphx, 'idle', tt);
      act(adult, 'flap', tt); if(f === 1) act(S.phx.chick, 'idle', tt); if(f === 0) act(TBL.chickT, 'idle', tt + 0.5);
      if(k === 'crow' && X.crowW.f) act(X.crowW.f, t > 1.1 && t < 2.6 ? 'caw' : 'idle', t > 1.1 && t < 2.6 ? t - 1.1 : tt); }
    /* 🎭 backbox stage: idle sway · run across (race / Eruption / Stampede loop) · the baby pops in + hops */
    ['rap', 'gold'].forEach((id, n) => { const g = S[id], h = S.home[id], r = S.run[id]; let x = h[0], yaw = h[1] + Math.sin(tt * 0.7 + n * 2) * 0.35, y = 12;
      const running = STGF.stamp || r && tt - r.t0 < r.dur; if(running){ const per = 2.6, u = STGF.stamp ? ((tt + n * 0.7) % per) / per : (tt - r.t0) / r.dur; x = -27 + 54 * u; yaw = Math.PI / 2; y = 12 + bob(13) * 0.7 + (x > -7 && x < 9.5 ? Math.sin((x + 7) / 16.5 * Math.PI) * 9 : 0); }   /* hop over the gap in front of the Avatar */
      g.position.set(x, y, S.home[id][2] || g.position.z); g.rotation.set(0, yaw, 0); });
    if(S.baby.visible){ STGF.pop = Math.min(1, STGF.pop + dt * 2.2); STGF.hop = Math.max(0, STGF.hop - dt); STGF.sad = Math.max(0, STGF.sad - dt);
      const pop = STGF.pop < 1 ? Math.sin(STGF.pop * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1; S.baby.scale.setScalar(Math.max(0.01, pop));
      { const BB = S.bb; if(BB && BB.m){ BB.age += dt; const inEgg = BB.egg && BB.age < 0; if(BB.egg){ BB.egg.visible = inEgg; BB.egg.rotation.z = Math.sin(BB.age * 26) * 0.16 * (1 + BB.age); BB.m.visible = !inEgg; } const n = BB.age < BB.first ? 'first' : STGF.sad > 0 ? 'sad' : STGF.hop > 0 ? 'hop' : 'idle'; if(n !== BB.now){ BB.now = n; BB.t = 0; } else if(!inEgg) BB.t += dt; if(!inEgg) BB.m.userData.act(n, n === 'idle' ? tt : BB.t); } }
      S.baby.position.y = STAGE_RY + (STGF.hop > 0 && !(S.bb && S.bb.m) ? bob(9) * 1.6 : 0) + (STGF.stamp ? bob(12) * 0.5 : 0); S.baby.rotation.set(STGF.sad > 0 ? 0.3 : 0, -0.5 + Math.sin(tt * 0.9) * 0.3, 0); }
  }
  /* the hatched baby on the stage: its pool model (phuwi · splashell · ridger) or a cracked egg + its emoji */
  function babyPics(list){ const KM = K.models;   /* 🤖 c3-pb6c1: 'prop:<code>:<n>' = a pool model made here (Rust City's helper bots: rc-bot1 n 1–12), else a 3DKit creature file */
    const one = k => { if(/^prop:/.test(k)){ const [, code, n] = k.split(':'), g = prop(code, {n: +n}); if(g){ const L = PR && PR.LIB.get(code); if(L && L.play) L.play(g, 'idle', 0.4); } return Promise.resolve(g); }
      return KM && KM.load ? KM.load('creatures/' + k, {look: 'raw', ground: true, fallback: () => null}) : Promise.resolve(null); };
    return Promise.all(list.map(([n, k]) => one(k).then(m => [n, m && !m.userData.modelMissing ? m : null], () => [n, null]))).then(arr => { if(!arr.some(x => x[1])) return {};
      const rd = K.renderer, SZ = 160, rt = new T.WebGLRenderTarget(SZ, SZ), sc = new T.Scene(), cm = new T.PerspectiveCamera(28, 1, 0.05, 200), out = {}, px = new Uint8Array(SZ * SZ * 4), cv = document.createElement('canvas'); cv.width = cv.height = SZ; const cx = cv.getContext('2d'), id = cx.createImageData(SZ, SZ);
      sc.add(new T.HemisphereLight('#FFF6E0', '#8A7A9A', 3.2)); const dl = new T.DirectionalLight('#FFFFFF', 3.0); dl.position.set(3, 6, 5); sc.add(dl); sc.add(new T.AmbientLight('#FFFFFF', 0.8));
      const oldRT = rd.getRenderTarget(), oldC = rd.getClearColor(new T.Color()), oldA = rd.getClearAlpha();
      for(const [n, m] of arr){ if(!m) continue; const g = new T.Group(); g.add(m); g.rotation.y = -0.6; sc.add(g); g.updateMatrixWorld(true);
        const mx = new T.AnimationMixer(m), idle = (m.userData.clips || []).find(c => c.name === 'idle'); if(idle){ mx.clipAction(idle).play(); mx.update(0.4); }
        const bx = new T.Box3().setFromObject(g), c = bx.getCenter(new T.Vector3()), r = bx.getSize(new T.Vector3()).length() / 2;
        cm.position.set(c.x, c.y + r * 0.3, c.z + r / Math.tan(14 * Math.PI / 180) * 0.82); cm.lookAt(c); cm.updateProjectionMatrix();
        rd.setRenderTarget(rt); rd.setClearColor(0x000000, 0); rd.clear(); rd.render(sc, cm); rd.readRenderTargetPixels(rt, 0, 0, SZ, SZ, px);
        for(let y = 0; y < SZ; y++) id.data.set(px.subarray((SZ - 1 - y) * SZ * 4, (SZ - y) * SZ * 4), y * SZ * 4); cx.putImageData(id, 0, 0); out[n] = cv.toDataURL('image/png'); sc.remove(g); }
      rd.setRenderTarget(oldRT); rd.setClearColor(oldC, oldA); rt.dispose(); return out; }); }
  function babyOn(d){ const S = TBL.STG; if(TBL.babyOn) return TBL.babyOn(d, S); S.baby.clear(); if(!d){ S.baby.visible = false; return; } S.baby.visible = true; STGF.pop = 0; STGF.hop = 1.4;
    /* 🐣 c3-pb9c: the baby = the pool model lv-baby1 {n} (table cm, feet on the shelf), moved by its own acts: 'first' once when it hatches (1.7 s), then idle · hop (act hatch / clear) · sad (drain) */
    const q = /^prop:([\w-]+):(\d+)/.exec(d[3] || ''), m = q ? prop(q[1], {n: +q[2]}) : null; S.bb = {m: m && m.userData.act ? m : null, age: -1, first: 1.7, now: '', t: 0}; if(m){ m.position.x = 0.6; S.baby.add(m); }
    /* the egg it came from: 3DKit's speckled dino egg (lv-egg1), a colour per baby · code egg if the pool is missing */
    const ix = E.HATCH.findIndex(h => h[1] === d[1]), eg = prop('lv-egg1', {col: ['cream', 'mint', 'peach', 'sky', 'lilac', 'gold', 'fire'][Math.max(0, ix) % 7]});
    if(eg){ eg.scale.multiplyScalar(2.6); eg.position.x = m ? 0.6 : 0; S.baby.add(eg); if(S.bb.m){ S.bb.egg = eg; m.visible = false; } }   /* the egg rocks for 1 s, then the baby stands in its place */
    else { const b = new Bld(); b.add(new T.SphereGeometry(1.5, 14, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.58), '#F4EEDC', M(m ? -3.2 : 0, 1.5, 0, 0, 0, 0, 1, 1.25, 1)); const em = b.mesh(); K.finish(em, 'satin'); S.baby.add(em); }
    K.shadeCast(S.baby, false);
    if(!m){ const cv = document.createElement('canvas'); cv.width = cv.height = 96; const x = cv.getContext('2d'); x.font = '72px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d[0], 48, 52);
      const sp = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(cv), transparent: true, depthWrite: false})); sp.scale.set(4.6, 4.6, 1); sp.position.set(0, 6.4, 0); S.baby.add(sp); } }
  /* 👑 c3-pb4a: 🧺 the basket hauls a ball up (it rides inside) and comes back down · 🌬️ the leaves drift with the crown wind */
  function crown(W, dt){ const V = TBL.V, CR = V.CROWN, dy = V.DECK.y, bk = TBL.basketM; if(!bk) return;
    const hb = W.balls.find(x => !x.out && x.held && x.held.id === 'basket'), lift = hb && hb.held.liftOn;
    let want = dy - 0.5; if(lift){ const k = Math.max(0, Math.min(1, 1 - hb.hold / hb.held.liftHold)); want = dy - 0.5 + (CR.y - dy - 2.2) * (k * k * (3 - 2 * k)); bk.position.y = want; }
    else bk.position.y += (want - bk.position.y) * Math.min(1, dt * 3);
    if(lift){ const i = W.balls.filter(x => !x.out).indexOf(hb), m = TBL.balls[i]; if(m) m.position.set(V.basket[0], bk.position.y + 1.4, V.basket[1]); }
    bk.rotation.y = lift ? Math.sin(tt * 5) * 0.12 : bk.rotation.y * 0.9;
    const wz = W.prims.find(p => p.id === 'wind'), wx = wz && wz.push ? wz.push[0] : 0, LF = TBL.leaves, mm = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), pos = new T.Vector3();
    LF.forEach((l, i) => { l.x += (wx * 0.16 + Math.sin(tt * 1.3 + l.ph) * 0.4) * dt; if(l.x > CR.x1) l.x = CR.x0; if(l.x < CR.x0) l.x = CR.x1;
      e.set(Math.sin(tt * 3 + l.ph) * 0.25, l.ph + tt * (wx >= 0 ? 1 : -1) * 0.8, Math.cos(tt * 2 + l.ph) * 0.2); pos.set(l.x, l.y + Math.sin(tt * 2.2 + l.ph) * 0.4, l.z);
      TBL.lfM.setMatrixAt(i, mm.compose(pos, q.setFromEuler(e), one.setScalar(1 + Math.min(0.8, Math.abs(wx) / 50)))); });
    TBL.lfM.instanceMatrix.needsUpdate = true; }
  /* 🌋 c3-pb5a: a ball riding the 💨 steam pipe (held in the cave, lift on) or the 🕳️ drain pipe is drawn moving along its pipe · steam puffs out of the top */
  const along = (P, k) => { const n = P.length - 1, u = Math.min(n - 1e-6, Math.max(0, k) * n), i = Math.floor(u), f = u - i; return P[i].map((v, j) => v + (P[i + 1][j] - v) * f); };
  function ledge(W, dt){ const pf = TBL.pfM; if(!pf) return; const live = W.balls.filter(x => !x.out); let n = 0; const mm = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pos = new T.Vector3();
    live.forEach((b, i) => { const s = b.held; if(!s || !s.to || !s.liftOn || (s.id !== 'cave' && s.id !== 'ledgeOut' && s.id !== 'roostpipe')) return; const k = 1 - b.hold / s.liftHold, P = s.id === 'cave' ? TBL.STEAM : s.id === 'roostpipe' ? TBL.ROOSTP : TBL.DRAIN, m = TBL.balls[i];
      if(m && k > 0.15){ const p = along(P, (k - 0.15) / 0.85); m.position.set(p[0], p[1] + 0.3, p[2]); }
      if(s.id === 'cave' || s.id === 'roostpipe') for(let j = 0; j < 4 && n < 8; j++){ const ph = (tt * 1.6 + j / 4) % 1, top = P[P.length - 1]; pos.set(top[0] + Math.sin(j * 2.1) * ph, top[1] + 1 + ph * 6, top[2] + Math.cos(j * 1.7) * ph); pf.setMatrixAt(n++, mm.compose(pos, q, sc.setScalar(0.6 + ph * 1.4))); } });
    if(LIT && LIT.armed) for(let j = 0; j < 3 && n < 8; j++){ const ph = (tt * 1.2 + j / 3) % 1, gp = TBL.V.geyser; pos.set(gp[0] + Math.sin(j * 2.3) * ph * 0.8, TBL.V.ROOST.y + 1.5 + ph * 5, gp[1] + Math.cos(j * 1.9) * ph * 0.8); pf.setMatrixAt(n++, mm.compose(pos, q, sc.setScalar(0.4 + ph * 1.1))); }   /* 🔥 c3-pb5b: the armed geyser hisses steam */
    const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u); };
    if(TBL.vineC){ const C = TBL.vineC, g = C.userData.prim, u = C.userData, dx = g.b[0] - g.a[0], dz = g.b[1] - g.a[1], S = u.side || (u.side = new Map());   /* 🌿 c3-pb8a the vine curtain swings away from a ball that brushes or crosses it (harder ball = bigger swing), then settles */
      const hit = W.balls.find(b => { if(b.out || b.p[1] < g.ya[0] || b.p[1] > g.ya[1] + 1) { S.delete(b); return false; } const sd = Math.sign((b.p[0] - g.a[0]) * dz - (b.p[2] - g.a[1]) * dx), k = ((b.p[0] - g.a[0]) * dx + (b.p[2] - g.a[1]) * dz) / (dx * dx + dz * dz), was = S.get(b); S.set(b, sd);
        return k > -0.4 && k < 1.3 && (was && was !== sd || segD(b.p[0], b.p[2], g.a, g.b) < 1.6); });
      if(hit && !u.n) u.v = (u.v || 0) + Math.min(9, 2 + Math.hypot(hit.v[0], hit.v[2]) / 40) * (hit.v[0] * g.ow[0] + hit.v[2] * g.ow[1] > 0 ? 1 : -0.6); u.n = !!hit;
      u.a = u.a || 0; u.v = ((u.v || 0) - u.a * 40 * dt) * Math.pow(0.12, dt); u.a = Math.max(-0.5, Math.min(0.9, u.a + u.v * dt)); C.rotation.x = -u.a; }
    if(TBL.fsM){ const sp = W.ev.some(e => e.t === 'spin' && e.id === 'feathers'); TBL.fsV = (TBL.fsV || 0) * Math.pow(0.15, dt) + (sp ? 14 : 0); TBL.fsM.rotation.x += (0.15 + TBL.fsV) * dt; }   /* 🪶 the feather spinner turns on each pass, then slows */
    if(TBL.rphx) TBL.rphx.position.y = TBL.V.ROOST.y + 1.2 + (LIT && LIT.armed ? Math.abs(Math.sin(tt * 5)) * 0.6 : 0);
    pf.count = n; if(n) pf.instanceMatrix.needsUpdate = true; }
  /* 🦅 c3-pb5c Highclaw: sleeps on the perch · perch ×3 → wakes + cries · flies to the basket and hauls it up by the vine in its beak · flies home · (the ride down is flown from flyDraw: mode 'ride') */
  const lerp3 = (a, b, f) => a.map((v, j) => v + (b[j] - v) * f), clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  function hcPose(H, p, h, w, dt){ H.p = p; H.h = h; H.g.position.set(p[0], p[1], p[2]); H.g.rotation.set(0, Math.PI - h, 0);
    if(H.mixer){ for(const n in H.act){ const a = H.act[n], want = w[n] || 0, cur = a.getEffectiveWeight(); if(want && !H.on[n] && (n === 'cry' || n === 'perchLand')) a.time = 0; H.on[n] = !!want; a.setEffectiveWeight(cur + (want - cur) * Math.min(1, dt * 7)); } H.mixer.update(dt); } }
  function grif(W, dt){ const H = TBL.HC; if(!H) return; const V = TBL.V, bk = TBL.basketM, home = H.home;
    if(H.mode === 'ride') return; const crown = !!(LIT && LIT.crown); if(crown && !H.lit) H.cry = 1.6; H.lit = crown;
    const hb = W.balls.find(x => !x.out && x.held && x.held.id === 'basket'), lift = !!(hb && hb.held.liftOn); let p = H.p || home.slice(), h = H.h, w;
    if(lift){ const k = clamp01(1 - hb.hold / hb.held.liftHold); if(H.mode !== 'haul'){ H.mode = 'haul'; H.from = p.slice(); }
      const tgt = [V.basket[0], bk.position.y + 5.2, V.basket[1] + 4], f = ease(clamp01(k / 0.25)); p = lerp3(H.from, tgt, f); p[1] += Math.sin(f * Math.PI) * 3; h = f < 1 ? Math.atan2(tgt[0] - H.from[0], -(tgt[2] - H.from[2])) : 0; w = {flap: 1};   /* c3-pb9c: she hovers in FRONT of the crown deck, facing the basket, so her wings never cut its floor */
      H.vine.visible = f >= 1 && !!bk; }
    else if(H.mode === 'haul' || H.mode === 'back'){ if(H.mode === 'haul'){ H.mode = 'back'; H.t = 0; H.from = p.slice(); } H.t += dt; const f = ease(clamp01(H.t / 1.6)); p = lerp3(H.from, home, f); p[1] += Math.sin(f * Math.PI) * 4;
      h = f < 0.8 ? Math.atan2(home[0] - H.from[0], -(home[2] - H.from[2])) : Math.PI; w = f < 0.7 ? {flap: 1} : {perchLand: 1}; H.vine.visible = false; if(H.t >= 1.6){ H.mode = 'perch'; p = home.slice(); } }
    else { p = home.slice(); h = Math.PI; w = H.cry > 0 ? {cry: 1} : crown ? {awake: 1} : {sleep: 1}; H.cry -= dt; H.vine.visible = false; }
    hcPose(H, p, h, w, dt);
    if(H.vine.visible){ H.g.updateMatrixWorld(true); const a = new T.Vector3(); if(H.grip){ H.grip.getWorldPosition(a); TBL.tb.worldToLocal(a); } else a.set(p[0], p[1] + 2, p[2] + 1.3);
      const b2 = new T.Vector3(V.basket[0], bk.position.y + 1.6, V.basket[1]), d = a.clone().sub(b2); H.vine.position.copy(a).add(b2).multiplyScalar(0.5); H.vine.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); H.vine.scale.set(1, d.length(), 1); } }
  /* ☄️ c3-pb6c4 (Aowu 12-23 13:35 "add ball trail subtle but guide player where is it going"): a soft glowing tail shows the way the ball came, faint dots run ahead along the path it will take (real physics, W.ahead).
     In the machine's own colour, both lines from MarkKit. The dots are a helper for 🌱 Basic + 🐣 Junior only (Aowu 13:59); every other level shows just the travelled tail. Hidden while the ball waits, rides or creeps. */
  const AHEAD = [0.6, 0.5], TAIL = 0.2;
  function trailKit(){ if(!window.MarkKit){ TBL.TR = null; return null; } const M = MarkKit.three(T, TBL.tb), col = TBL.TBE.HOLO || '#FFD35C';
      const Q = TBL.TR = {M, tails: TBL.balls.map(() => M.line('beam', {col, w: 1.9, air: 1, lift: 0, fade: [1, 0], k: 0.5, max: 24, order: 6})), guide: M.line(TBL.TBE.GUIDE || 'dots', {col, w: 1.6, air: 1, lift: 0, fade: [0, 0.8], k: 0.72, max: 48, order: 6}), at: new WeakMap(), path: null, ball: null, t: 0, n: 0, sec: AHEAD[Math.max(0, E.LEVELS.indexOf(TBL.TB.lvl))] || 0}; return Q; }
  function trail(W, dt){ let Q = TBL.TR === undefined ? trailKit() : TBL.TR; if(!Q) return; const live = W.balls.filter(x => !x.out), sp = b => Math.hypot(b.v[0], b.v[1], b.v[2]), rolls = b => !b.held && sp(b) > 22 && !(FLY && FLY.ph !== 'away'), now = W.time;
    Q.tails.forEach((L, n) => { const b = live[n]; if(!b){ L.show(false); return; } let h = Q.at.get(b); if(!h) Q.at.set(b, h = []); const p = W.drawPos(b), e = h[h.length - 1];
      if(b.held || e && (Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) > 14 || now < e[3])) h.length = 0; if(!b.held && (!e || !h.length || now > e[3])) h.push([p[0], p[1], p[2], now]); while(h.length && now - h[0][3] > TAIL) h.shift();
      if(rolls(b) && h.length > 2){ L.path(h); L.show(); } else L.show(false); });
    if(!Q.sec) return;
    /* one guide only: the ball lowest on the table is the one you must save */
    let b = null; live.forEach(x => { if(rolls(x) && !(x.p[0] > TBL.V.LANE && x.p[2] > -18) && (!b || x.p[2] > b.p[2])) b = x; }); if(!b){ Q.path = Q.ball = null; Q.guide.show(false); return; }
    if(b !== Q.ball || !Q.path || ++Q.n >= 4 || W.ev.length || now < Q.t){ Q.path = W.ahead(b, Q.sec); Q.ball = b; Q.t = now; Q.n = 0; }
    const el = now - Q.t, p = W.drawPos(b), G2 = [[p[0], p[1], p[2]]]; Q.path.forEach((q, i) => { if(q[3] > el + 0.02 && (i % 2 === 0 || i === Q.path.length - 1)) G2.push(q); }); if(G2.length > 2){ Q.guide.path(G2); Q.guide.show(); } else Q.guide.show(false); }
  function draw(dt){
    if(!TBL) return; const W = TBL.W, b = W.balls.find(x => !x.out && !(x.held && x.hold === Infinity)) || W.balls.find(x => !x.out) || W.balls[0];
    { const live = W.balls.filter(x => !x.out); TBL.balls.forEach((m, n) => { const bb = live[n] || (n ? null : b), h = TBL.holos && TBL.holos[n]; m.visible = !!bb && !bb.out; if(h){ h.visible = m.visible; } if(!bb) return; const dp = W.drawPos(bb); m.position.set(dp[0], dp[1], dp[2]); if(h) h.position.copy(m.position); m.rotation.x += bb.v[2] * dt / E.R; m.rotation.z -= bb.v[0] * dt / E.R; }); if(TBL.holoM) TBL.holoM.uniforms.t.value = tt; }
    if(LIT){ litT -= dt; if(litT <= 0){ litT = 1 / 20; const L = LIT, pulse = 0.55 + 0.45 * Math.sin(tt * 9), fogB = L.fog && b ? b.p : null;
      for(const s in ARROW){ let c = L.shots && L.shots[s]; if(!c && L.start && s === 'E') c = '#FFFFFF'; const pth = L.path === s;
        if(c && fogB){ const q = TBL.ARW[s]; if(Math.hypot(fogB[0] - q[0], fogB[2] - q[1]) > 22) c = null; }
        if(c){ tmpC.set(c); tmpC.lerp(DARK, 1 - pulse); setLamp(ARROW[s], tmpC.clone()); } else if(pth) setLamp(ARROW[s], tmpC.copy(DARK).lerp(WHITE, 0.25 + 0.2 * pulse).clone()); else setLamp(ARROW[s], false); }
      for(let n = 1; n <= 3; n++){ const on = L.eggs && L.eggs['egg' + n], sk = L.skill === n && W.time - (R && R.launchAt || 0) < 4, hc = L.shots && L.shots.H; setLamp('egg' + n, on ? '#FFE45C' : sk ? tmpC.set('#FFFFFF').lerp(DARK, 1 - pulse).clone() : hc ? tmpC.set(hc).lerp(DARK, 0.7).clone() : false); }
      (L.deck || []).forEach((d, n) => setLamp(['rex', 'run', 'fire', 'egg'][n], d.on ? d.col : d.now ? tmpC.set(d.col).lerp(DARK, 1 - pulse).clone() : false));
      /* 👑 c3-pb4a crown lamps: warm eggs glow their colour, the next one (⚡+) pulses white · the vent flares on each warm puff · the basket ring pulses while the griffin is awake */
      const SKYL = {skySun: '#FFC83A', skyMoon: '#B9A6F0', skyStar: '#8FD8FF'};
      for(const id in SKYL) setLamp(id, L.sky && L.sky[id] ? SKYL[id] : !L.crown ? false : L.skyNext === id ? tmpC.set('#FFFFFF').lerp(DARK, 1 - pulse).clone() : tmpC.set(SKYL[id]).lerp(DARK, 0.75).clone());
      const vp = W.prims.find(p2 => p2.id === 'vent'), puff = vp && vp.puff && W.time % vp.puff[0] < vp.puff[1] + 0.15;
      /* 🌋 c3-pb5a ledge lamps: hot lava glows (it ripples), cooled = dark crust · lit fire gems violet-white · the steam ring by the cave while the volcano is lit */
      const lv = L.lava || [false, false]; ['lava1', 'lava2'].forEach((id, n) => setLamp(id, lv[n] ? tmpC.set('#FF7A1E').lerp(tmpC2.set('#FFC24A'), 0.5 + 0.5 * Math.sin(tt * 6 + n * 2)).clone() : '#5A3A30'));
      ['gem1', 'gem2', 'gem3'].forEach(id => setLamp(id, L.gems && L.gems[id] ? '#C9A6FF' : false)); setLamp('steam', L.ledge ? tmpC.set('#FFFFFF').lerp(DARK, 1 - pulse).clone() : false);
      /* 🔥 c3-pb5b roost lamps: the roost pipe ring pulses once the gems glow · 8 pressure pips fill with each feather pass · the geyser mouth flares white-hot when armed */
      setLamp('roostpipe', L.roost ? tmpC.set('#FF9A3A').lerp(DARK, 1 - pulse).clone() : false); setLamp('geyser', L.armed ? tmpC.set('#FFFFFF').lerp(tmpC2.set('#FFB04A'), 1 - pulse).clone() : L.press ? '#D9773A' : false);
      { const on = L.pressNeed ? Math.round(8 * (L.press || 0) / L.pressNeed) : 0; for(let k = 0; k < 8; k++) setLamp('press' + k, k < on ? (L.armed ? tmpC.set('#FFE08A').lerp(DARK, 1 - pulse).clone() : '#FF8A3A') : false); }
      setLamp('vent', puff ? '#FFE08A' : L.crown ? '#D9773A' : false); setLamp('basket', L.crown ? tmpC.set('#7DFF8A').lerp(DARK, 1 - pulse).clone() : false); } }
    if(TBL.map === 'valley'){ crown(W, dt); grif(W, dt); ledge(W, dt); critters(W, dt); }
    else if(TBL.frame) TBL.frame(W, dt, RT);   /* 🗺️ c3-pb6b: the other machines move their own parts (Pinball3DView_<map>) */
    trail(W, dt); if(TBL.TR) TBL.TR.M.step(dt);
    if(shardT > 0 && SH){ shardT -= dt; const a = TBL.shard.geometry.attributes.position; for(let i = 0; i < a.count; i++){ const v = SH[i]; v[1] -= 60 * dt; a.setXYZ(i, a.getX(i) + v[0] * dt, a.getY(i) + v[1] * dt, a.getZ(i) + v[2] * dt); } a.needsUpdate = true; TBL.shard.material.opacity = Math.min(0.9, shardT); if(shardT <= 0) TBL.shard.visible = false; }
    W.flips.forEach((f, i) => { const ang = W.drawAng(f); TBL.FL[i].rotation.y = f.side > 0 ? -ang : -(Math.PI - ang); });
    TBL.plM.position.z = pull * 4; TBL.spinM.rotation.x += 0.05 + (W.ev.some(e => e.t === 'spin') ? 1.5 : 0);
    TBL.fossils.forEach(m => { const want = m.userData.prim && m.userData.prim.down ? -3.1 : 0; m.position.y += (want - m.position.y) * Math.min(1, dt * 18); });
    if(ringT > 0){ ringT -= dt; TBL.ring.visible = true; TBL.ring.material.opacity = Math.max(0, ringT / 0.22) * 0.9; TBL.ring.scale.setScalar(1 + (0.22 - ringT) * 2.2); } else TBL.ring.visible = false;
    TBL.tb.updateMatrixWorld(); if(b) BW.copy(toW(b.p[0], b.p[1], b.p[2]));
    const v = FLY && FLY.ph !== 'away' && VIEW !== 'peek' ? 'sky' : FOLLOW ? 'follow' : (VIEW === 'game' && b && TBL.viewOf && !b.out) ? (TBL.viewOf(b) || VIEW) : (VIEW === 'game' && b && b.p[1] > 8 && !b.out) ? (b.p[1] > TBL.V.ROOST.y - 4 && b.p[0] > 5 || b.held && b.held.id === 'roostpipe' && b.held.liftOn ? 'roost' : b.p[1] > TBL.V.CROWN.y - 2 || b.held && b.held.id === 'basket' && b.held.liftOn ? 'crown' : b.p[0] > 5 ? 'ledge' : 'deck') : VIEW; VIEWS[v]();
    if(first){ camP.copy(tP); camL.copy(tL); first = false; } else { const k = 1 - Math.pow(0.02, dt); camP.lerp(tP, k); camL.lerp(tL, k); }
    const {a} = size(); cam.position.copy(camP); cam.lookAt(camL); cam.aspect = a; cam.updateProjectionMatrix();
    if(FLY && SKY) flyDraw(dt);
    if(R && !(FLY && FLY.home)){ R.poseT -= dt; if(R.poseT <= 0){ const nx = R.q.shift(); if(nx){ R.pose = nx[0]; R.poseT = nx[1]; if(nx[2]) mood(nx[2]); } else if(R.pose !== 'idle'){ R.pose = 'idle'; mood('happy'); } } CH.poseAvatar(TBL.A, R.pose, tt, dt); }
    K.render(cam); }

  /* ================= 🏔️ c3-pb4b the Peak: 🦅 Skysail glides over your own table with you on her back (the table waits, frozen) =================
     P.peak(pk, {frame(pk), events(ev, pk), end(pk)}) · pk = Pinball3DEngine.peakGame(…) · phases: rise (off the Nest Crown, or 🔥 c3-pb5b out of the roost geyser) → glide (20 s, flipper touch steers) → down (to the egg lanes, the ball is set down) → away
     Skysail = K.models 'creatures/skysail' (🧊 3d-sky1: own units, wingspan 6, front +z, bone 'seat' = rider hip, clips glide · flap · turnLeft · turnRight) ×3 = an 18 cm wingspan; the Avatar rides astride at the same ×3 (CH.ride) */
  let FLY = null, SKY = null; const SKY_K = 3, EGG_COL = ['cream', 'mint', 'peach', 'sky'], DOWN_AT = [2.5, 4.5, -45], RISE_T = 1.8, DOWN_T = 3.4, AWAY_T = 1.2, HOP_A = 0.9, HOP_B = 1.4;   /* 🦅 c3-pb5c ride down: Highclaw comes up beside her (0–0.9 s) · you hop across (–1.4 s) · he spirals down past the world tree to the egg lanes */
  function skyBuild(){ if(SKY && SKY.tb === TBL.tb) return SKY;
    const g = new T.Group(); g.visible = false; TBL.tb.add(g); const body = new T.Group(); body.scale.setScalar(SKY_K); g.add(body);
    const S = {tb: TBL.tb, g, body, model: null, mixer: null, act: {}, seat: null, rh: new T.Group(), eggs: [], carry: [], nests: [], th: []}; TBL.world.add(S.rh);
    { const b = new Bld(); b.add(new T.SphereGeometry(1, 12, 8), '#4FA39A', M(0, 0, 0, 0, 0, 0, 0.35, 0.3, 1.0)); b.add(new T.SphereGeometry(1, 10, 8), '#E8C46A', M(0, 0.12, 0.95, 0, 0, 0, 0.22, 0.2, 0.5));
      b.add(new T.BoxGeometry(1, 0.06, 1), '#7FC7B9', M(1.6, 0.05, -0.1, 0, 0, 0, 2.8, 1, 0.9)); b.add(new T.BoxGeometry(1, 0.06, 1), '#7FC7B9', M(-1.6, 0.05, -0.1, 0, 0, 0, 2.8, 1, 0.9)); S.si = b.mesh(); K.finish(S.si, 'satin'); body.add(S.si); }
    if(K.models && K.models.load) K.models.load('creatures/skysail', {ground: false, fallback: () => null}).then(m => { if(!m || m.userData.modelMissing) return;
      body.remove(S.si); body.add(m); S.model = m; S.seat = m.getObjectByName('seat'); const clips = m.userData.clips || [];
      if(clips.length){ S.mixer = new T.AnimationMixer(m); for(const c of clips){ const a = S.mixer.clipAction(c); a.play(); a.setEffectiveWeight(c.name === 'glide' ? 1 : 0); S.act[c.name] = a; } }
      try { K.shadeCast(m, false); K.ink && K.ink(m, true); } catch(e){} }).catch(() => {});
    const eggOf = col => { const m = prop('lv-egg1', {col}); if(m){ const bx = new T.Box3().setFromObject(m), h = bx.max.y - bx.min.y; if(h > 0) m.scale.multiplyScalar(2.6 / h); K.shadeCast(m, false); return m; }
      const b = new Bld(); b.add(new T.SphereGeometry(1, 12, 9), {cream: '#F3E7C8', mint: '#BFE8C9', peach: '#F7C6A3', sky: '#BFDDF5'}[col] || '#F3E7C8', M(0, 1.3, 0, 0, 0, 0, 0.95, 1.3, 0.95)); const e = b.mesh(); K.finish(e, 'satin'); return e; };
    for(let n = 0; n < 3; n++){ const slot = new T.Group(); slot.visible = false; EGG_COL.forEach(c => { const m = eggOf(c); m.visible = false; m.scale.multiplyScalar(1.35); slot.add(m); }); g.parent.add(slot); S.eggs.push(slot);
      const sh = new T.Mesh(new T.RingGeometry(1.4, 2.0, 20), new T.MeshBasicMaterial({color: '#FFF4C2', transparent: true, opacity: 0.7, depthWrite: false, side: T.DoubleSide})); sh.rotation.x = -Math.PI / 2; sh.visible = false; g.parent.add(sh); slot.userData.sh = sh; }   /* a light ring on the table under each falling egg: where it will land */
    for(let n = 0; n < 2; n++){ const m = eggOf(EGG_COL[n * 2]); m.visible = false; g.add(m); S.carry.push(m); }
    E.PEAK_NESTS.forEach(([id, x, z]) => { const m = new T.Mesh(new T.TorusGeometry(2.8, 0.38, 6, 28), new T.MeshBasicMaterial({color: '#FFE45C', transparent: true, opacity: 0.85, depthWrite: false})); m.rotation.x = Math.PI / 2; m.position.set(x, 1.2, z); m.visible = false; g.parent.add(m); S.nests.push(m); });
    E.PEAK_THERMALS.forEach(([x, z, r]) => { const th = new T.Group(); th.position.set(x, 0, z); th.visible = false;
      const col = new T.Mesh(new T.CylinderGeometry(r, r * 0.8, 40, 20, 1, true), new T.MeshBasicMaterial({color: '#FFB25C', transparent: true, opacity: 0.12, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending})); col.position.y = 20; th.add(col);
      for(let k = 0; k < 3; k++){ const rg = new T.Mesh(new T.TorusGeometry(r * 0.9, 0.18, 4, 24), new T.MeshBasicMaterial({color: '#FFD08A', transparent: true, opacity: 0.6, depthWrite: false})); rg.rotation.x = Math.PI / 2; rg.userData.k = k; th.add(rg); }
      g.parent.add(th); S.th.push(th); });
    return (SKY = S); }
  /* the Avatar climbs on (from the backbox stage) and back off: one Avatar, moved between the two homes */
  function riderOn(on){ const A = TBL.A, S = SKY; if(!A || !S) return;
    if(on && !FLY.home){ FLY.home = {par: A.root.parent, pos: A.root.position.clone(), sc: A.root.scale.x, by: A.baseY}; S.rh.add(A.root); A.root.position.set(0, 0, 0); A.root.scale.setScalar(1); A.baseY = 0; try { CH.ride(A, {wide: 0.17, gait: 'stand'}); } catch(e){} mood('joy'); }
    if(!on && FLY && FLY.home){ const h = FLY.home; h.par.add(A.root); A.root.position.copy(h.pos); A.root.scale.setScalar(h.sc); A.baseY = h.by; FLY.home = null; try { CH.ride(A, false); } catch(e){} S.rh.visible = true; mood('happy'); } }
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), lerpA = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
  /* where Skysail is this frame (table cm): rise from the griffin's nest → the glide → down to the egg lanes → away over the backbox */
  function skyPos(){ const F = FLY, S = F.pk.S, cn = F.from;
    if(F.ph === 'rise'){ const f = ease(F.t / RISE_T); return {x: cn[0] + (S.x - cn[0]) * f, y: cn[1] + 2 + (S.alt - cn[1] - 2) * f + Math.sin(f * Math.PI) * 5, z: cn[2] + (S.z - cn[2]) * f, h: lerpA(cn[3], S.h, f), bank: 0, flap: 1}; }
    if(F.ph === 'glide') return {x: S.x, y: S.alt, z: S.z, h: S.h, bank: S.bank, flap: S.lift ? 1 : 0, dive: F.dive};
    const e = F.endP; if(F.ph === 'down') return F.t < HOP_B ? sailDown(F) : hcDown(F);
    const f = F.t / AWAY_T; return {x: DOWN_AT[0] - 4 * f, y: DOWN_AT[1] + 30 * f * f + 6 * f, z: DOWN_AT[2] - 14 * f, h: 0, bank: 0, flap: 1}; }
  /* 🦅 c3-pb5c the ride down: Skysail waits, then wheels away · Highclaw flies up from his perch to her right side, takes you on, spirals down past the tree */
  function sailDown(F){ const e = F.endP, f = clamp01((F.t - HOP_B) / 1.4), hs = Math.sin(e.h), hc = Math.cos(e.h); return {x: e.x + hs * (2 * F.t + 30 * f * f), y: e.y + Math.sin(F.t * 3) * 0.4 + 16 * f, z: e.z - hc * (2 * F.t + 30 * f * f), h: e.h, bank: 0, flap: f > 0 ? 1 : 0}; }
  function hcDown(F){ const e = F.endP, hs = Math.sin(e.h), hc = Math.cos(e.h), H = TBL.HC, side = [e.x + hc * 6.5 + hs * 2 * F.t, e.y - 0.6, e.z + hs * 6.5 - hc * 2 * F.t], from = F.hcFrom || H.home;
    if(F.t < HOP_A){ const f = ease(F.t / HOP_A), p = lerp3(from, side, f); return {x: p[0], y: p[1] + Math.sin(f * Math.PI) * 6, z: p[2], h: lerpA(Math.atan2(side[0] - from[0], -(side[2] - from[2])), e.h, f), flap: 1}; }
    if(F.t < HOP_B) return {x: side[0], y: side[1] + Math.sin(F.t * 3) * 0.4, z: side[2], h: e.h, flap: 0};
    const f = ease(clamp01((F.t - HOP_B) / (DOWN_T - HOP_B))), mid = [-12, 28, -30], end = [DOWN_AT[0], DOWN_AT[1] + 2.6, DOWN_AT[2]], u = 1 - f;
    const p = [0, 1, 2].map(j => u * u * side[j] + 2 * u * f * mid[j] + f * f * end[j]), d = [0, 2].map(j => 2 * u * (mid[j] - side[j]) + 2 * f * (end[j] - mid[j]));
    return {x: p[0], y: p[1], z: p[2], h: f > 0.92 ? lerpA(Math.atan2(d[0], -d[1]), Math.PI, (f - 0.92) / 0.08) : Math.atan2(d[0], -d[1]), flap: f > 0.85 ? 1 : 0, glide: 1}; }
  function flyTick(dt, quiet){ const F = FLY, pk = F.pk, S = pk.S, cb = F.cb || {}; F.t += dt;
    if(F.ph === 'rise' && F.t >= RISE_T){ F.ph = 'glide'; F.t = 0; }
    else if(F.ph === 'glide'){ const k = R.c.bot ? pk.bot() : R.keys; F.dive = !!(k.L && k.R); const ev = pk.step(Math.min(dt, 1 / 20), k);
      if(ev.length && cb.events) cb.events(ev, pk); if(cb.frame) cb.frame(pk);
      if(S.over){ F.ph = 'down'; F.t = 0; F.endP = {x: S.x, y: S.alt, z: S.z, h: S.h}; const H = TBL.HC; if(H){ H.mode = 'ride'; F.hcFrom = (H.p || H.home).slice(); } if(cb.end) cb.end(pk); } }
    else if(F.ph === 'down' && F.t >= DOWN_T){ F.ph = 'away'; F.t = 0; TBL.W.place(F.via, [DOWN_AT[0], E.R, DOWN_AT[2]], [0, 0, 40]); riderOn(false); SKY.rh.visible = false; const H = TBL.HC; if(H){ H.mode = 'haul'; } }   /* Highclaw flies home (grif: 'haul' → 'back') */
    else if(F.ph === 'away' && F.t >= AWAY_T){ SKY.g.visible = false; SKY.rh.visible = true; FLY = null; if(cb.done) cb.done(); return; }
    if(F.ph !== 'away'){ const hb = TBL.W.balls.find(b => b.held && b.held.id === F.via), q = F.ph === 'down' ? hcDown(F) : skyPos(); if(hb){ hb.p = [q.x, q.y - (F.ph === 'down' ? 1.3 : 2.6), q.z]; hb.pp = hb.p.slice(); } } }
  function flyDraw(dt){ const F = FLY, S = SKY, pk = F.pk, st = pk.S, q = F.ph === 'down' ? sailDown(F) : skyPos(), g = S.g; g.visible = F.ph !== 'away' && !(F.ph === 'down' && F.t > HOP_B + 1.3);
    g.position.set(q.x, q.y, q.z); S.body.rotation.set((q.dive ? 0.35 : 0.08) , Math.PI - q.h, q.bank * 0.55, 'YXZ');
    if(S.mixer){ const tl = Math.max(0, -q.bank), tr = Math.max(0, q.bank), fl = q.flap ? 1 : 0, gl = Math.max(0, 1 - tl - tr - fl);
      const w = {glide: gl, flap: fl, turnLeft: tl * (1 - fl), turnRight: tr * (1 - fl)}; for(const n in S.act){ const a = S.act[n], cur = a.getEffectiveWeight(); a.setEffectiveWeight(cur + ((w[n] || 0) - cur) * Math.min(1, dt * 6)); } S.mixer.update(dt); }
    const glide = F.ph === 'glide' || F.ph === 'rise';
    S.carry.forEach((m, n) => { m.visible = glide && st.carry > n; const hs = Math.sin(q.h), hc = Math.cos(q.h), sd = n ? 1.5 : -1.5; m.position.set(-hs * 2.6 + hc * sd, 0.9, hc * 2.6 + hs * sd); m.rotation.y = -q.h; });   /* carried eggs ride in the leaf saddle bags behind you */
    if(F.ph !== 'away'){ const live = TBL.W.balls.filter(x => !x.out), i = live.findIndex(b => b.held && b.held.id === F.via); if(i >= 0 && TBL.balls[i]) TBL.balls[i].visible = F.ph === 'down' && F.t >= HOP_B; }   /* your ball rides along hidden; it shows in Highclaw's claws on the way down */
    st.eggs.forEach((e, n) => { const slot = S.eggs[n]; if(!slot) return; const f = Math.min(1, e.age / 1.2), y = f < 1 ? 12 + (e.y - 12) * Math.sin(f * Math.PI / 2) : e.y; slot.visible = glide; slot.position.set(e.x, y, e.z); slot.rotation.y += dt * 1.5; slot.children.forEach((c, i) => { c.visible = i === e.col; });
      const sh = slot.userData.sh; sh.visible = glide; sh.position.set(e.x, 0.6, e.z); sh.scale.setScalar(0.7 + 0.6 * (e.y - 4) / 34); });
    for(let n = st.eggs.length; n < S.eggs.length; n++){ S.eggs[n].visible = false; S.eggs[n].userData.sh.visible = false; }
    const pulse = 0.55 + 0.45 * Math.sin(tt * 8); S.nests.forEach((m, n) => { const ns = st.nests[n]; m.visible = glide; m.material.color.set(ns.done ? '#7DFF8A' : '#FFE45C'); m.material.opacity = ns.done ? 0.9 : st.carry ? 0.45 + 0.5 * pulse : 0.45; m.scale.setScalar(ns.done ? 1 : 1 + (st.carry ? 0.12 * pulse : 0)); });
    S.th.forEach(th => { th.visible = glide; th.children.forEach(c => { if(c.userData.k == null) return; const y = ((tt * 6 + c.userData.k * 13) % 40); c.position.y = y; c.material.opacity = 0.65 * (1 - y / 40); }); });
    /* the rider: hip on the seat bone (+0.06 up, 🧊 3d-sky1), astride */
    const H = TBL.HC; if(F.ph === 'down' && H){ const c = hcDown(F); hcPose(H, [c.x, c.y, c.z], c.h, c.flap ? {flap: 1} : {glide: 1}, dt); H.g.updateMatrixWorld(true); }
    if(FLY.home){ const A = TBL.A, hop = F.ph === 'down' && H ? clamp01((F.t - HOP_A) / (HOP_B - HOP_A)) : 0; CH.poseAvatar(A, hop > 0 && hop < 1 ? 'jump' : 'ride', tt, dt); g.updateMatrixWorld(true); const sp = new T.Vector3(), sq = new T.Quaternion();
      if(S.seat){ S.seat.getWorldPosition(sp); S.seat.getWorldQuaternion(sq); } else { sp.set(0, 0.42 * SKY_K, 0).applyMatrix4(S.body.matrixWorld); S.body.getWorldQuaternion(sq); }
      if(hop > 0){ const hp = new T.Vector3(), hq = new T.Quaternion(); if(H.seat){ H.seat.getWorldPosition(hp); H.seat.getWorldQuaternion(hq); } else { hp.set(0, 2.2, 0).applyMatrix4(H.g.matrixWorld); H.g.getWorldQuaternion(hq); }
        const f = ease(hop); sp.lerp(hp, f); sq.slerp(hq, f); sp.y += Math.sin(f * Math.PI) * 4; }   /* the hop across: an arc from Skysail's seat to Highclaw's */
      S.rh.position.copy(sp); S.rh.quaternion.copy(sq); S.rh.scale.setScalar(SKY_K); S.rh.updateMatrixWorld(true); const hip = A.root.getObjectByName('hip');
      if(hip){ const h = new T.Vector3(); hip.getWorldPosition(h); S.rh.position.add(sp.clone().sub(h)).add(new T.Vector3(0, 0.06 * SKY_K, 0).applyQuaternion(sq)); } } }
  let lastA = 0;
  P.kit = {merge, holoMat, HR, COL, hash, shape, ext, lum, BASIC, prop, CH, EXPO}; P.duo = null;   /* 👥 c3-pb7b: Pinball3DView_shores (two players, one long table) draws with the same kit and takes over the loop while P.duo is set */
  K.loop(dt => { if(P.duo){ P.duo(dt); return; } if(SLEEP || !TBL) return; tt += dt; const {a} = size(); if(Math.abs(a - lastA) > 0.01){ lastA = a; for(const k in fitCache) delete fitCache[k]; first = true; }
    if(REWARM && !LOADS && inLane()){ REWARM = false; K.warm && K.warm([cam]); }
    if(R && !PAUSED) tick(dt); draw(PAUSED ? 0 : dt); });
  P.table = () => TBL;   /* 🔎 look rigs + tests: the built machine (meshes, lamps, the machine's own parts) */
  window.PB3_VIEW = P; return P;
}
window.Pinball3DView = {boot, version: 'c3-pb6c4'};
})();
