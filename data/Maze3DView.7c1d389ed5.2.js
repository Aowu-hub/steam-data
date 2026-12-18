
(function(){
'use strict';
const CS = 3.0, WT = 0.72, WH = 2.2, EYE = 1.45, UP = 4.3;   /* cell 3 m · hedge 0.72 m thick, 2.2 m tall · eye 1.45 m (under the tops) · tower deck 4.3 m */
const LOOKS = {jungle: {sky: '#BFE6F0', fog: '#CFEBDD', grass: '#7DB356', path: '#D9C08E', path2: '#C9AC78', hedge: ['#3F8A3E', '#478F41', '#3A7E3A'], hedgeLo: '#2C6A30', top: '#69B657',
  flower: ['#FF8FB1', '#FFD54F', '#FFFFFF', '#FF7A59'], trunk: '#7A5232', leaf: ['#3E8E41', '#2F7A3A', '#5BA84A', '#4C9A3C'], wood: '#9C6B3F', wood2: '#7A4E2A', brass: '#D6A84A', board: '#2F5A44'}};
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ================= 🗺️ Keeper Tam's paper map (2D canvas): mini-map corner + the result page ================= */
function drawMap(cv, lv, o){
  o = o || {}; const n = lv.n, ctx = cv.getContext('2d'), W = cv.width, H = cv.height, pad = W * 0.07, s = (Math.min(W, H) - pad * 2) / n, ox = (W - s * n) / 2, oy = (H - s * n) / 2;
  ctx.clearRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W * 0.45, H * 0.4, W * 0.1, W / 2, H / 2, W * 0.75); g.addColorStop(0, '#FBF3DC'); g.addColorStop(1, '#E3CF9C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const seen = o.all ? null : o.seen;
  const vis = c => !seen || seen.has(c);
  /* 🌫️ fog where you have not walked (soft brown wash) */
  if(seen){ ctx.fillStyle = 'rgba(120,92,52,.38)'; for(let c = 0; c < n * n; c++) if(!seen.has(c)) ctx.fillRect(ox + (c % n) * s - 0.5, oy + ((c / n) | 0) * s - 0.5, s + 1, s + 1); }
  /* ✒️ the map's ink lines = the hedges */
  ctx.strokeStyle = '#3F6B33'; ctx.lineWidth = Math.max(1.2, s * 0.2); ctx.lineCap = 'round'; ctx.beginPath();
  for(let c = 0; c < n * n; c++){ if(!vis(c)) continue; const x = ox + (c % n) * s, y = oy + ((c / n) | 0) * s, w = lv.walls[c];
    if(w & 1){ ctx.moveTo(x, y); ctx.lineTo(x + s, y); } if(w & 2){ ctx.moveTo(x + s, y); ctx.lineTo(x + s, y + s); }
    if(w & 4){ ctx.moveTo(x, y + s); ctx.lineTo(x + s, y + s); } if(w & 8){ ctx.moveTo(x, y); ctx.lineTo(x, y + s); } }
  ctx.stroke();
  const at = c => [ox + (c % n + 0.5) * s, oy + (((c / n) | 0) + 0.5) * s];
  /* 🟠 your path (pencil) */
  if(o.trail && o.trail.length > 1){ ctx.strokeStyle = 'rgba(226,106,44,.9)'; ctx.lineWidth = Math.max(1.5, s * 0.16); ctx.lineJoin = 'round'; ctx.beginPath();
    o.trail.forEach((p, i) => { const x = ox + (p[0] / CS + n / 2) * s, y = oy + (p[1] / CS + n / 2) * s; if(i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.stroke(); }
  const em = (t, c, k) => { if(!vis(c) && !o.all) return; const [x, y] = at(c); ctx.font = Math.max(9, s * (k || 0.9)) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y + 1); };
  lv.towers.forEach(c => em('🗼', c)); (o.stars || lv.stars).forEach(c => em('⭐', c, 0.75)); em('🚩', lv.goal); em('🧭', lv.start, 0.75);
  if(o.me){ const x = ox + (o.me.x / CS + n / 2) * s, y = oy + (o.me.z / CS + n / 2) * s, r = Math.max(4, s * 0.38); ctx.save(); ctx.translate(x, y); ctx.rotate(-o.me.yaw + Math.PI);
    ctx.fillStyle = '#D63A2F'; ctx.strokeStyle = '#FFF6E0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.75, r * 0.8); ctx.lineTo(0, r * 0.4); ctx.lineTo(-r * 0.75, r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'maze3d', kind: ['🧭', 'Keeper Tam is opening the maze', 'bob'], kindKey: 'maze3d3d', player: o.player || '', page: 'Maze3D', meter: false}).then(K => make(K, o));
}

function make(K, o){
  const {T, scene, Bld, G, M} = K, E = window.Maze3DEngine, CH = ThreeChibi.make(K);
  try { K.preset('softcel', 'high'); } catch(e){}
  const root = o.root, cv = o.canvas;
  const cam = new T.PerspectiveCamera(60, 1, 0.08, 400);
  /* ⌚ HUD (story UI: Keeper Tam's brass watch + leather strap · torn map corner · brass climb button) */
  const hud = document.createElement('div'); hud.className = 'm3-hud';
  hud.innerHTML = '<div class="m3-watch"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="43" fill="#7A5A1E"/><circle cx="46" cy="46" r="40" fill="none" stroke="#E9C36A" stroke-width="5"/>'
    + '<circle class="m3-ring" cx="46" cy="46" r="40" fill="none" stroke="#5BC46A" stroke-width="4" stroke-linecap="round" stroke-dasharray="251.3" stroke-dashoffset="0" transform="rotate(-90 46 46)"/>'
    + '<rect x="42" y="-4" width="8" height="7" rx="2" fill="#C99A3E"/></svg><div class="m3-face"><div class="m3-time">0:00</div><div class="m3-sky">🌤 calm</div><div class="m3-dots"><i></i><i></i><i></i></div></div></div>'
    + '<div class="m3-map"><canvas width="236" height="236"></canvas><b>MAP</b></div><div class="m3-look">🔭 Lookout · your path in orange</div>'
    + '<button class="m3-climb" aria-label="Climb the tower"><big>🗼</big><span>Climb</span></button><div class="m3-tip off"></div><div class="m3-stick"><i></i></div>';
  root.appendChild(hud);
  const q = c => hud.querySelector(c), stickEl = q('.m3-stick'), knob = q('.m3-stick i'), mapCv = q('.m3-map canvas'), climbB = q('.m3-climb'), tipEl = q('.m3-tip');
  let R = null, Wd = null, SLEEP = true, PAUSED = false;
  const IN = {sx: 0, sz: 0, sm: 0, stick: null, drag: null, lastDrag: -9};

  /* ================= 🌳 the world: one walk = one maze ================= */
  function world(lv){
    const L = LOOKS[lv.theme] || LOOKS.jungle, n = lv.n, rnd = E.rng(lv.seed ^ 0x3d3d), rr = (a, b) => a + rnd() * (b - a), pk = a => a[Math.floor(rnd() * a.length)];
    const X = cx => (cx - (n - 1) / 2) * CS, Z = cy => (cy - (n - 1) / 2) * CS, half = n * CS / 2;
    const grp = new T.Group(), boxes = [];   /* boxes = hedge AABBs {x0, x1, z0, z1} for walking + the camera ray */
    /* 🟫 ground: grass all round, a sandy path floor inside the maze (two tones, painted per vertex) */
    const gb = new Bld(); gb.skin('soil'); gb.add(G.box, L.grass, M(0, -0.12, 0, 0, 0, 0, 240, 0.2, 240));
    gb.paintV(G.box, (x, y, z) => { const k = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.cos(z * 0.7) * 2) * Math.cos(z * 0.8); return new T.Color(L.path).lerp(new T.Color(L.path2), k * 0.8); }, M(0, -0.01, 0, 0, 0, 0, n * CS + 0.2, 0.02, n * CS + 0.2));
    for(let i = 0; i < n * n * 1.4; i++){ const x = rr(-half, half), z = rr(-half, half); gb.add(G.cone5, pk(L.leaf), M(x, 0.08, z, 0, rr(0, 3), 0, 0.22, 0.2, 0.22)); }   /* 🌱 grass tufts on the path */
    const ground = gb.mesh(null, false); grp.add(ground);
    /* 🌿 hedges = the map's ink lines: segments between posts + a post at every node a hedge touches (one merged mesh = 1 draw call) */
    const hb = new Bld(); hb.skin('leaf'); const seg = (x, z, sx, sz) => {
      boxes.push({x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2});
      const c = new T.Color(pk(L.hedge)), lo = new T.Color(L.hedgeLo); hb.paintV(G.box, (px, py) => lo.clone().lerp(c, Math.min(1, py / 1.3)), M(x, WH / 2, z, 0, 0, 0, sx, WH, sz));   /* darker at the roots */
      const long = Math.max(sx, sz), along = sx > sz, k = Math.max(1, Math.round(long / 1.2));
      for(let i = 0; i < k; i++){ const t = (i + 0.5) / k - 0.5, bx = along ? x + t * long : x, bz = along ? z : z + t * long;   /* leafy rounded top */
        hb.add(G.ico1, i % 2 ? L.top : pk(L.hedge), M(bx, WH - 0.02, bz, 0, rr(0, 3), 0, (along ? long / k : sx) * 1.18, 0.5, (along ? sz : long / k) * 1.18)); }
      for(const side of [-1, 1]) for(let i = 0; i < 3; i++){ const t = ((i + 0.5) / 3 - 0.5 + rr(-0.08, 0.08)) * long, fy = rr(0.5, 1.8), w = rr(0.6, 0.9);   /* 🍃 leafy bulges on both faces */
        hb.add(G.ico0, pk(L.hedge), M(along ? x + t : x + side * sx / 2, fy, along ? z + side * sz / 2 : z + t, rr(0, 3), rr(0, 3), 0, along ? w : 0.34, w * 0.8, along ? 0.34 : w)); }
      if(rnd() < 0.45) for(let i = 0; i < 3; i++){ const t = rr(-0.42, 0.42) * long, side = rnd() < 0.5 ? -1 : 1, fy = rr(0.7, 1.9);   /* 🌸 flowers on the sides */
        const fx = along ? x + t : x + side * (sx / 2 + 0.02), fz = along ? z + side * (sz / 2 + 0.02) : z + t; hb.add(G.ico0, pk(L.flower), M(fx, fy, fz, 0, 0, 0, 0.13, 0.13, 0.13)); } };
    const node = (r, c) => { const h = (rr2, cc) => rr2 >= 0 && rr2 <= n && cc >= 0 && cc < n && hz(rr2, cc), v = (rr2, cc) => cc >= 0 && cc <= n && rr2 >= 0 && rr2 < n && vt(rr2, cc);
      return h(r, c - 1) || h(r, c) || v(r - 1, c) || v(r, c); };
    const hz = (r, c) => r === 0 ? !!(lv.walls[c] & 1) : !!(lv.walls[(r - 1) * n + c] & 4);   /* hedge on the line above row r, column c */
    const vt = (r, c) => c === 0 ? !!(lv.walls[r * n] & 8) : !!(lv.walls[r * n + c - 1] & 2);   /* hedge on the line left of column c, row r */
    const lx = c => -half + c * CS, lz = r => -half + r * CS;
    for(let r = 0; r <= n; r++) for(let c = 0; c < n; c++) if(hz(r, c)) seg(lx(c) + CS / 2, lz(r), CS - WT, WT);
    for(let r = 0; r < n; r++) for(let c = 0; c <= n; c++) if(vt(r, c)) seg(lx(c), lz(r) + CS / 2, WT, CS - WT);
    for(let r = 0; r <= n; r++) for(let c = 0; c <= n; c++) if(node(r, c)){ const x = lx(c), z = lz(r); boxes.push({x0: x - WT / 2, x1: x + WT / 2, z0: z - WT / 2, z1: z + WT / 2});
      const pc = new T.Color(pk(L.hedge)), plo = new T.Color(L.hedgeLo); hb.paintV(G.box, (px, py) => plo.clone().lerp(pc, Math.min(1, py / 1.3)), M(x, (WH + 0.1) / 2, z, 0, 0, 0, WT + 0.06, WH + 0.1, WT + 0.06));
      hb.add(G.ico1, L.top, M(x, WH + 0.1, z, 0, rr(0, 3), 0, WT * 1.3, 0.6, WT * 1.3)); }
    const hedges = hb.mesh(); grp.add(hedges);
    /* 🌴 the jungle all round (taller than the hedges: you see tree tops, never the maze plan) + a few clouds */
    const tb = new Bld(); tb.skin('leaf');
    for(let i = 0; i < 46; i++){ const a = i / 46 * Math.PI * 2 + rr(-0.05, 0.05), d = half + rr(5, 22), x = Math.cos(a) * d, z = Math.sin(a) * d, h = rr(6, 11);
      if(rnd() < 0.3){ tb.add(G.cyl6, L.trunk, M(x, h / 2, z, rr(-0.12, 0.12), 0, rr(-0.12, 0.12), 0.38, h, 0.38));   /* palm */
        for(let f = 0; f < 6; f++){ const fa = f / 6 * Math.PI * 2; tb.add(G.cone4, pk(L.leaf), M(x + Math.cos(fa) * 1.3, h + 0.1, z + Math.sin(fa) * 1.3, Math.sin(fa) * 1.25, 0, -Math.cos(fa) * 1.25, 0.7, 2.8, 0.25)); } }
      else { tb.add(G.cyl6, L.trunk, M(x, h * 0.35, z, 0, 0, 0, 0.6, h * 0.7, 0.6));
        for(let k = 0; k < 3; k++) tb.add(G.ico1, pk(L.leaf), M(x + rr(-1.4, 1.4), h * rr(0.62, 0.92), z + rr(-1.4, 1.4), 0, rr(0, 3), 0, rr(3.2, 4.8), rr(2.6, 3.6), rr(3.2, 4.8))); } }
    const trees = tb.mesh(); grp.add(trees);
    const cb = new Bld(); for(let i = 0; i < 9; i++){ const a = rr(0, 6.28), d = rr(20, 70), x = Math.cos(a) * d, z = Math.sin(a) * d, y = rr(26, 34);
      for(let k = 0; k < 3; k++) cb.add(G.ico1, '#FFFFFF', M(x + (k - 1) * 3.2, y + rr(-0.5, 0.8), z + rr(-1, 1), 0, 0, 0, rr(4, 6), rr(2, 3), rr(3.5, 5))); }
    const clouds = cb.mesh(null, false); grp.add(clouds);
    /* 🗼 Keeper Tam's survey towers: 4 stilts at the cell corners (you walk under the deck), a ladder up the middle, deck + rail + roof + brass beacon + lightning rod + chalkboard */
    const towers = lv.towers.map((c, i) => { const x = X(c % n), z = Z((c / n) | 0), b = new Bld(), lg = 0.86; b.skin('wood');
      const open = [0, 1, 2, 3].filter(d => !(lv.walls[c] & E.DIRS[d].b)), along = open.some(d => d === 1 || d === 3) && !open.some(d => d === 0 || d === 2) ? 1 : 0;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => { b.add(G.cyl8, L.wood, M(sx * lg, UP / 2, sz * lg, 0, 0, 0, 0.18, UP, 0.18)); b.add(G.box, L.wood2, M(sx * lg, 0.06, sz * lg, 0, 0, 0, 0.34, 0.12, 0.34)); });
      for(const yy of [1.5, 3.0]){ b.add(G.box, L.wood2, M(0, yy, -lg, 0, 0, 0, lg * 2, 0.08, 0.08)); b.add(G.box, L.wood2, M(0, yy, lg, 0, 0, 0, lg * 2, 0.08, 0.08)); b.add(G.box, L.wood2, M(-lg, yy, 0, 0, 0, 0, 0.08, 0.08, lg * 2)); b.add(G.box, L.wood2, M(lg, yy, 0, 0, 0, 0, 0.08, 0.08, lg * 2)); }
      const lr = along ? Math.PI / 2 : 0; for(const s of [-0.24, 0.24]) b.add(G.box, L.wood, M(along ? 0 : s, UP / 2, along ? s : 0, 0, 0, 0, 0.07, UP, 0.07));   /* ladder rails, edge-on to the path */
      for(let y = 0.35; y < UP; y += 0.38) b.add(G.box, L.wood2, M(0, y, 0, 0, lr, 0, 0.5, 0.05, 0.06));
      b.split(G.box, L.wood, L.wood2, M(0, UP, 0, 0, 0, 0, 2.3, 0.2, 2.3), -0.05);
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => b.add(G.cyl6, L.wood2, M(sx * 1.08, UP + 0.5, sz * 1.08, 0, 0, 0, 0.09, 1.0, 0.09)));
      for(const s of [-1, 1]){ b.add(G.box, L.wood, M(0, UP + 0.85, s * 1.08, 0, 0, 0, 2.2, 0.08, 0.08)); b.add(G.box, L.wood, M(s * 1.08, UP + 0.85, 0, 0, 0, 0, 0.08, 0.08, 2.2)); }
      b.add(G.cone4, '#C0563A', M(0, UP + 1.75, 0, 0, Math.PI / 4, 0, 3.2, 1.0, 3.2)); b.add(G.cyl8, L.brass, M(0, UP + 2.42, 0, 0, 0, 0, 0.36, 0.3, 0.36));
      b.add(G.ico1, '#FFE27A', M(0, UP + 2.68, 0, 0, 0, 0, 0.42, 0.42, 0.42)); b.add(G.cyl6, '#8A8A8A', M(0, UP + 3.25, 0, 0, 0, 0, 0.04, 0.9, 0.04));
      const bx = along ? 0 : 0.62, bz = along ? 0.62 : 0;   /* 💡 chalkboard on a stilt (Why cards live here from c3-mz3) */
      b.add(G.box, L.board, M(bx * 1.3, 1.25, bz * 1.3, 0, along ? 0 : Math.PI / 2, 0, 0.7, 0.5, 0.05)); b.add(G.box, '#F2EEDC', M(bx * 1.3 + (along ? 0 : 0.03), 1.3, bz * 1.3 + (along ? 0.03 : 0), 0, along ? 0 : Math.PI / 2, 0, 0.42, 0.04, 0.06));
      const m = b.mesh(); m.position.set(x, 0, z); grp.add(m);
      const lamp = new T.Mesh(new T.SphereGeometry(0.55, 12, 8), new T.MeshBasicMaterial({color: 0xFFE9A0, transparent: true, opacity: 0.35, depthWrite: false})); lamp.position.set(x, UP + 2.68, z); grp.add(lamp);
      return {c, i, x, z, mesh: m, lamp, along}; });
    /* 🚩 Keeper Tam's flag gate at the goal (the flag rides above the hedges: you can steer by it too) */
    const gc = lv.goal, gx = X(gc % n), gz = Z((gc / n) | 0), gbd = new Bld(), go = [0, 1, 2, 3].find(d => !(lv.walls[gc] & E.DIRS[d].b)), gAlong = go === 1 || go === 3;
    for(const s of [-1, 1]){ const px = gAlong ? 0 : s * 0.95, pz = gAlong ? s * 0.95 : 0; gbd.add(G.cyl8, L.wood, M(px, 1.35, pz, 0, 0, 0, 0.2, 2.7, 0.2)); }
    gbd.add(G.box, L.wood2, M(0, 2.75, 0, 0, gAlong ? Math.PI / 2 : 0, 0, 2.3, 0.22, 0.26)); gbd.add(G.box, '#F3E2B4', M(0, 2.35, 0, 0, gAlong ? Math.PI / 2 : 0, 0, 1.3, 0.5, 0.06));
    gbd.add(G.cyl6, '#B98E50', M(0, 4.0, 0, 0, 0, 0, 0.08, 2.6, 0.08)); gbd.add(G.prism, '#E0473A', M(0.55, 4.9, 0, 0, 0, -Math.PI / 2, 0.7, 1.0, 0.05));
    gbd.add(G.cyl8, '#FFD86A', M(0, 0.03, 0, 0, 0, 0, 2.0, 0.05, 2.0));
    const gate = gbd.mesh(); gate.position.set(gx, 0, gz); grp.add(gate);
    /* ⭐ stars (5 points, extruded once) */
    const sh = new T.Shape(); for(let i = 0; i < 10; i++){ const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 0.2 : 0.46; if(i) sh.lineTo(Math.cos(a) * r, Math.sin(a) * r); else sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sg = new T.ExtrudeGeometry(sh, {depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1}); sg.translate(0, 0, -0.07);
    const stars = lv.stars.map(c => { const b = new Bld(); b.add(sg, '#FFC83D'); const m = b.mesh(); m.position.set(X(c % n), 1.0, Z((c / n) | 0)); grp.add(m); return {c, mesh: m, got: false, pop: 0}; });
    /* 🟠 your path (dots), seen from a tower + drawn on the result map */
    const dotG = new T.CylinderGeometry(0.11, 0.11, 0.03, 8), dots = new T.InstancedMesh(dotG, new T.MeshBasicMaterial({color: 0xE96A2C}), 1600); dots.count = 0; dots.visible = false; dots.frustumCulled = false; grp.add(dots);
    try { Bld.bake(new T.Vector3(-0.42, 0.8, 0.44), '#E1F0FF', '#CDB78C'); } catch(e){}
    return {grp, L, n, X, Z, half, boxes, towers, stars, gate, gx, gz, dots, hedges, cellOf: (x, z) => { const cx = Math.floor((x + half) / CS), cz = Math.floor((z + half) / CS); return cx < 0 || cz < 0 || cx >= n || cz >= n ? -1 : cz * n + cx; },
      grid: gridOf(boxes, n, half)};
  }
  /* 🧱 boxes by cell (3 × 3 around you is all that can touch) */
  function gridOf(boxes, n, half){ const g = new Map(), add = (k, b) => { let a = g.get(k); if(!a) g.set(k, a = []); if(!a.includes(b)) a.push(b); };
    boxes.forEach(b => { const c0 = Math.floor((b.x0 + half) / CS) - 1, c1 = Math.floor((b.x1 + half) / CS) + 1, r0 = Math.floor((b.z0 + half) / CS) - 1, r1 = Math.floor((b.z1 + half) / CS) + 1;
      for(let r = r0; r <= r1; r++) for(let c = c0; c <= c1; c++) add(r * 1000 + c, b); });
    return (x, z) => g.get(Math.floor((z + half) / CS) * 1000 + Math.floor((x + half) / CS)) || []; }
  function push(x, z, r){ for(let it = 0; it < 3; it++){ let moved = false;
      for(const b of Wd.grid(x, z)){ const cx = Math.max(b.x0, Math.min(b.x1, x)), cz = Math.max(b.z0, Math.min(b.z1, z)), dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if(d2 >= r * r) continue; if(d2 > 1e-8){ const d = Math.sqrt(d2), k = (r - d) / d; x += dx * k; z += dz * k; }
        else { const ox = Math.min(x - b.x0, b.x1 - x), oz = Math.min(z - b.z0, b.z1 - z); if(ox < oz) x = (x - b.x0 < b.x1 - x) ? b.x0 - r : b.x1 + r; else z = (z - b.z0 < b.z1 - z) ? b.z0 - r : b.z1 + r; }
        moved = true; }
      if(!moved) break; }
    return [x, z]; }
  const solid = (x, z, m) => Wd.grid(x, z).some(b => x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);

  /* ================= 🚶 a walk ================= */
  function walk(c){
    stop(); SLEEP = false; PAUSED = false;
    const lv = c.lv; Wd = world(lv); scene.add(Wd.grp);
    const L = Wd.L; scene.background = new T.Color(L.sky); scene.fog = new T.Fog(new T.Color(L.fog), 16, 54);
    const A = CH.makeAvatar({preset: 'adv', main: 'none', off: 'none'}, {look: CH.lookOf ? CH.lookOf(c.avatar || {}) : undefined}); scene.add(A.root);
    try { K.blob(A.root, 0.75); } catch(e){}
    const s = lv.start, n = lv.n, sx = Wd.X(s % n), sz = Wd.Z((s / n) | 0);
    const od = [0, 1, 2, 3].find(d => !(lv.walls[s] & E.DIRS[d].b)), dd = E.DIRS[od == null ? 0 : od];
    const yaw0 = Math.atan2(-dd.dx, -dd.dy);   /* face the first open way: the camera sits behind (+ yaw back) */
    R = {c, lv, A, t: 0, me: {x: sx, z: sz, yaw: yaw0, face: Math.atan2(dd.dx, dd.dy), speed: 0}, cy: yaw0, cp: -0.08, cd: 2.4, stars: 0, up: null, upT: 0, lookouts: 0, charges: 3, done: false,
      seen: new Set([s]), trail: [[sx, sz]], dotAt: [sx, sz], cell: s, tipT: 0, endT: 0, near: -1, spd: 1};
    see(s); A.root.position.set(sx, 0, sz); A.root.rotation.y = R.me.face; A.baseY = 0;
    placeCam(1, true); drawMini(); watch(true);
    tip('🕹️ Stick = walk · 👆 drag = look', 6);
    try { K.warm && K.warm([cam]); } catch(e){}
    return R;
  }
  function stop(){ SLEEP = true; if(R){ scene.remove(R.A.root); try { CH.disposeAvatar && CH.disposeAvatar(R.A); } catch(e){} }
    if(Wd){ scene.remove(Wd.grp); Wd.grp.traverse(x => { if(x.geometry) x.geometry.dispose(); }); } R = null; Wd = null; hud.classList.remove('up'); climbB.classList.remove('on'); stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; }
  const say = t => { if(R && R.c.on && R.c.on.say) R.c.on.say(t); };
  function tip(t, sec){ tipEl.textContent = t; tipEl.classList.toggle('off', !t); if(R) R.tipT = sec || 4; }

  /* ================= 🕹️ input (stick left · drag right = look) ================= */
  const box = () => cv.getBoundingClientRect(); cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => {
    if(SLEEP || PAUSED || !R || R.done) return; const r = box(), x = e.clientX - r.left, left = x < r.width * 0.45;
    if(left && e.pointerType !== 'mouse' && IN.stick == null){ IN.stick = {id: e.pointerId, x0: e.clientX, y0: e.clientY}; stickEl.style.left = x + 'px'; stickEl.style.top = (e.clientY - r.top) + 'px'; stickEl.classList.add('on'); knob.style.transform = ''; }
    else if(IN.drag == null) IN.drag = {id: e.pointerId, x: e.clientX, y: e.clientY};
    try { cv.setPointerCapture(e.pointerId); } catch(x2){} e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if(!R) return;
    if(IN.stick && e.pointerId === IN.stick.id){ let dx = e.clientX - IN.stick.x0, dy = e.clientY - IN.stick.y0; const d = Math.hypot(dx, dy), m = 46; if(d > m){ dx *= m / d; dy *= m / d; }
      IN.sx = dx / m; IN.sz = dy / m; IN.sm = Math.min(1, d / m); knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    else if(IN.drag && e.pointerId === IN.drag.id){ R.cy -= (e.clientX - IN.drag.x) * 0.0068; R.cp = Math.max(-0.55, Math.min(0.5, R.cp - (e.clientY - IN.drag.y) * 0.005)); IN.drag.x = e.clientX; IN.drag.y = e.clientY; IN.lastDrag = R.t; } });
  const up = e => { if(IN.stick && e.pointerId === IN.stick.id){ IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); } if(IN.drag && e.pointerId === IN.drag.id) IN.drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const KEYS = {};
  addEventListener('keydown', e => { if(SLEEP || !R || R.done) return; const k = e.code; KEYS[k] = 1;
    if((k === 'KeyE' || k === 'Space') && !e.repeat){ if(R.up) down(); else if(R.near >= 0) climb(); }
    if(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); });
  addEventListener('keyup', e => { KEYS[e.code] = 0; });
  climbB.onclick = () => { if(!R || R.done) return; if(R.up) down(); else climb(); };

  /* ================= 🗼 lookout ================= */
  function climb(){ if(!R || R.up || R.near < 0) return; const tw = Wd.towers[R.near]; R.up = {tw, k: 0, dir: 1}; R.lookouts++; climbB.classList.remove('on');
    IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on');
    if(R.charges < 3){ R.charges++; watch(true, true); }
    for(let c = 0; c < R.lv.n * R.lv.n; c++) R.seen.add(c); drawMini();   /* 🔭 from the deck the whole map is drawn in */
    if(R.c.on && R.c.on.tower) R.c.on.tower(tw.i); try { window.UISound && UISound.play('pop'); } catch(e){} }
  function down(){ if(!R || !R.up || R.up.dir < 0) return; R.up.dir = -1; hud.classList.remove('up'); }

  /* ================= 🚶 moving + 📷 the low camera ================= */
  function moveMe(dt){
    const me = R.me; let ix = 0, iz = 0;
    if(KEYS.KeyA || KEYS.ArrowLeft) ix -= 1; if(KEYS.KeyD || KEYS.ArrowRight) ix += 1; if(KEYS.KeyW || KEYS.ArrowUp) iz -= 1; if(KEYS.KeyS || KEYS.ArrowDown) iz += 1;
    if(IN.stick){ ix = IN.sx; iz = IN.sz; }
    const l = Math.hypot(ix, iz), mag = IN.stick ? IN.sm : l ? 1 : 0, slow = KEYS.ShiftLeft || KEYS.ShiftRight, spd = !l ? 0 : slow ? 1.6 : mag > 0.92 ? 4.4 : 1.4 + mag * 2.6;
    let vx = 0, vz = 0;
    if(l > 0.05 && spd > 0){ const vy = R.py == null ? R.cy : R.py, s = Math.sin(vy), c = Math.cos(vy), fx = ix / Math.max(1, l), fz = iz / Math.max(1, l); vx = (fx * c + fz * s) * spd; vz = (-fx * s + fz * c) * spd; }
    if(R.auto){ const al = Math.hypot(R.auto[0], R.auto[1]) || 1; vx = R.auto[0] / al * 4.4; vz = R.auto[1] / al * 4.4; }   /* tests: walk a world direction */
    me.speed = Math.hypot(vx, vz);
    const steps = Math.max(1, Math.ceil(me.speed * dt / 0.12));   /* small steps: a slow frame never tunnels into a hedge */
    for(let k = 0; k < steps; k++){ const p = push(me.x + vx * dt / steps, me.z + vz * dt / steps, 0.3); me.x = p[0]; me.z = p[1]; }
    if(me.speed > 0.05){ me.face += ang(Math.atan2(vx, vz) - me.face) * Math.min(1, dt * 10);
      /* 🎥 auto-follow: walking + no drag for 1.2 s → the camera swings back behind you (never while you walk towards it) */
      const want = me.face + Math.PI, d = ang(want - R.cy); if(R.t - IN.lastDrag > 1.2 && Math.abs(d) < 2.2) R.cy += d * Math.min(1, dt * 2.2 * Math.min(1, me.speed / 2.5)); }
    const A = R.A; A.root.position.set(me.x, 0, me.z); A.baseY = 0; A.root.rotation.y = me.face;
    try { CH.poseAvatar(A, me.speed > 3.4 ? 'run' : me.speed > 0.05 ? 'walk' : 'idle', R.t, dt); } catch(e){}
    /* trail: a dot every 0.55 m · map fog lifts around you */
    const tx = me.x - R.dotAt[0], tz = me.z - R.dotAt[1]; if(tx * tx + tz * tz > 0.3 && Wd.dots.count < 1600){ R.dotAt = [me.x, me.z]; R.trail.push([me.x, me.z]);
      const mm = new T.Matrix4().makeTranslation(me.x, 0.04, me.z); Wd.dots.setMatrixAt(Wd.dots.count++, mm); Wd.dots.instanceMatrix.needsUpdate = true; }
    const cell = Wd.cellOf(me.x, me.z); if(cell >= 0 && cell !== R.cell){ R.cell = cell; see(cell); drawMini(); }
  }
  function see(c){ const n = R.lv.n; R.seen.add(c); for(let d = 0; d < 4; d++){ if(R.lv.walls[c] & E.DIRS[d].b) continue; let x = c; for(let k = 0; k < 2; k++){ const nx = E.stepFrom(n, x, d); if(nx < 0) break; R.seen.add(nx); if(R.lv.walls[nx] & E.DIRS[d].b) break; x = nx; } } }
  /* the camera: behind you at about 2.4 m (2.9 m on a tall phone), eye 1.45 m — a ray from your head stops 0.22 m before any hedge, so it never goes inside one or above it */
  const _v = new T.Vector3();
  function placeCam(dt, snap){
    const me = R.me, tall = (cv.clientHeight || 1) > (cv.clientWidth || 1) * 1.15, want = tall ? 2.9 : 2.4, hx = me.x, hz = me.z;
    const ray = yy => { const sx = Math.sin(yy), sz = Math.cos(yy); let d = 0.1; while(d < want && !solid(hx + sx * (d + 0.05), hz + sz * (d + 0.05), 0.22)) d += 0.05; return d; };
    /* 🎥 c3-mz1: a hedge right behind you (a corner, a dead end) → the camera slides round to the nearest open way behind, so you still see yourself small in the path */
    let py = R.cy, best = ray(py); if(best < want * 0.7) for(const o of [0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15]){ const d2 = ray(R.cy + o); if(d2 > best + 0.4){ best = d2; py = R.cy + o; if(d2 >= want * 0.85) break; } }
    R.py = snap || R.py == null ? py : R.py + ang(py - R.py) * Math.min(1, dt * 5);
    const vx = Math.sin(R.py), vz = Math.cos(R.py), d = ray(R.py);
    R.cd = snap || d < R.cd ? d : R.cd + (d - R.cd) * Math.min(1, dt * 3);
    const ey = EYE - Math.max(0, 0.9 - R.cd) * 0.15;
    cam.position.set(hx + vx * R.cd, ey, hz + vz * R.cd);
    const ahead = 1.6, ly = 1.02 + R.cp * 2.4;
    cam.lookAt(hx - vx * ahead, ly, hz - vz * ahead);
    cam.fov = tall ? 74 : 60; cam.updateProjectionMatrix();
    R.A.root.visible = R.cd > 0.6;
  }
  /* 🔭 lookout camera: high over the tower, the whole maze in frame (fits portrait + landscape) */
  function lookCam(k){
    const tw = R.up.tw, half = Wd.half, asp = (cv.clientWidth || 1) / (cv.clientHeight || 1), vf = 55, hf = 2 * Math.atan(Math.tan(vf * Math.PI / 360) * asp);
    const span = half * 1.12, dist = Math.max(span / Math.tan(vf * Math.PI / 360), span / Math.tan(hf / 2)) * 1.05;
    const cx = tw.x * 0.25, cz = tw.z * 0.25, pitch = 1.05, top = _v.set(cx + Math.sin(R.cy) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, cz + Math.cos(R.cy) * Math.cos(pitch) * dist);
    const low = new T.Vector3(); placeCam(0, true); low.copy(cam.position); const e = k * k * (3 - 2 * k);
    cam.position.lerpVectors(low, top, e); cam.fov = 60 + (vf - 60) * e; cam.updateProjectionMatrix();
    const look = new T.Vector3(R.me.x - Math.sin(R.cy) * 1.6, 1.0, R.me.z - Math.cos(R.cy) * 1.6).lerp(new T.Vector3(cx, 0, cz), e); cam.lookAt(look);
    R.A.root.visible = true;
  }
  function upTick(dt){
    const U = R.up, tw = U.tw; U.k = Math.max(0, Math.min(1, U.k + dt * U.dir / 1.4));
    const A = R.A, y = UP * Math.min(1, U.k * 1.25); A.root.position.set(tw.x, y + 0.1 * Math.min(1, U.k * 4), tw.z); A.baseY = A.root.position.y; R.me.x = tw.x; R.me.z = tw.z;
    try { CH.poseAvatar(A, U.k >= 1 ? 'look' : 'walk', R.t, dt * (U.k >= 1 ? 1 : 0.6)); } catch(e){}
    if(U.k >= 1 && U.dir > 0 && !hud.classList.contains('up')){ hud.classList.add('up'); climbB.classList.add('on'); climbB.innerHTML = '<big>⬇</big><span>Down</span>'; Wd.dots.visible = true;
      scene.fog.near = 400; scene.fog.far = 900; say('🔭 You can see the whole maze! Find the 🚩 flag, then climb down'); }
    if(U.dir < 0){ Wd.dots.visible = false; scene.fog.near = 16; scene.fog.far = 54; }
    lookCam(U.k);
    if(U.k <= 0 && U.dir < 0){ R.up = null; A.root.position.y = 0; A.baseY = 0; climbB.innerHTML = '<big>🗼</big><span>Climb</span>'; R.me.x += 0.01; }
    if(U.dir > 0 && (IN.sm > 0.5 || KEYS.KeyW || KEYS.KeyS) && U.k >= 1 && R.t - U.t0 > 0.6) down();
    if(U.dir > 0 && U.k >= 1 && U.t0 == null) U.t0 = R.t;
  }
  /* ⭐ stars · 🗼 near a tower · 🚩 the goal */
  function things(dt){
    const me = R.me;
    Wd.stars.forEach(s => { if(s.got){ if(s.pop < 1){ s.pop = Math.min(1, s.pop + dt * 2.5); s.mesh.scale.setScalar(1 + s.pop * 1.2); s.mesh.position.y = 1.0 + s.pop * 1.4; if(s.pop >= 1) s.mesh.visible = false; } return; }
      s.mesh.rotation.y += dt * 2.2; s.mesh.position.y = 1.0 + Math.sin(R.t * 2.4 + s.c) * 0.12;
      if(Math.hypot(s.mesh.position.x - me.x, s.mesh.position.z - me.z) < 0.85){ s.got = true; R.stars++; if(R.c.on && R.c.on.star) R.c.on.star(R.stars); } });
    Wd.towers.forEach(tw => { tw.lamp.material.opacity = 0.28 + 0.14 * Math.sin(R.t * 3 + tw.i); });
    let near = -1; Wd.towers.forEach((tw, i) => { if(Math.hypot(tw.x - me.x, tw.z - me.z) < 0.95) near = i; });
    if(near !== R.near){ R.near = near; if(!R.up){ climbB.classList.toggle('on', near >= 0); if(near >= 0){ climbB.innerHTML = '<big>🗼</big><span>Climb</span>'; tip('🗼 A survey tower! Tap Climb', 4); } } }
    if(!R.done && Math.hypot(Wd.gx - me.x, Wd.gz - me.z) < 0.9){ R.done = true; R.endT = 0; climbB.classList.remove('on'); stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; }
  }
  function endTick(dt){ R.endT += dt; const A = R.A, me = R.me;
    A.root.rotation.y += ang(R.cy - A.root.rotation.y) * Math.min(1, dt * 6);   /* turn to the camera, cheer */
    try { CH.poseAvatar(A, R.endT < 1.6 ? 'jump' : 'wave', R.t + R.endT, dt); } catch(e){}
    placeCam(dt);
    if(R.endT > 2.2 && !R.sent){ R.sent = true; const sum = {secs: Math.round(R.t), t: R.t, stars: R.stars, of: R.lv.stars.length, lookouts: R.lookouts, trail: R.trail.slice(), charges: R.charges};
      if(R.c.on && R.c.on.goal) R.c.on.goal(sum); } }
  /* ⌚ watch: time · 🌤 calm (waves come from 🔦 Intermediate, c3-mz3) · charge lights */
  function watch(force, pop){ const s = Math.floor(R.t), txt = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), tEl = q('.m3-time'); if(tEl.textContent !== txt || force) tEl.textContent = txt;
    if(force){ const ds = hud.querySelectorAll('.m3-dots i'); ds.forEach((d, i) => { d.classList.toggle('off', i >= R.charges); if(pop && i === R.charges - 1){ d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop'); } }); } }
  function drawMini(){ if(!R) return; drawMap(mapCv, R.lv, {seen: R.seen, me: {x: R.me.x, z: R.me.z, yaw: R.me.face}, stars: R.lv.stars.filter((c, i) => !Wd.stars[i].got)}); }
  let mapT = 0;

  /* ================= 🔁 frame ================= */
  K.loop((rdt) => {
    if(SLEEP || !R) return; const dt = PAUSED ? 0 : Math.min(0.05, rdt) * (P.speed || 1);
    if(dt > 0){ if(!R.done) R.t += dt;
      if(R.done) endTick(dt); else if(R.up) upTick(dt); else { moveMe(dt); placeCam(dt); }
      things(dt);
      if(R.tipT > 0){ R.tipT -= dt; if(R.tipT <= 0) tipEl.classList.add('off'); }
      mapT -= dt; if(mapT <= 0){ mapT = 0.2; drawMini(); watch(); } }
    else if(!R.up) placeCam(0);
    K.render(cam);
  });

  const P = {K, walk, stop, drawMap, pause(on){ PAUSED = !!on; if(on){ IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); } },
    state(){ if(!R) return null; return {t: R.t, stars: R.stars, of: R.lv.stars.length, up: !!R.up, upK: R.up ? R.up.k : 0, done: R.done, lookouts: R.lookouts, charges: R.charges, near: R.near,
      me: {x: R.me.x, z: R.me.z, yaw: R.cy, face: R.me.face, cell: R.cell}, cam: {x: cam.position.x, y: cam.position.y, z: cam.position.z, d: R.cd}, trail: R.trail.length}; },
    test: {
      toCell(c, yaw){ const n = R.lv.n; R.me.x = Wd.X(c % n); R.me.z = Wd.Z((c / n) | 0); if(yaw != null){ R.cy = yaw; R.me.face = yaw + Math.PI; } R.cell = c; see(c); placeCam(1, true); drawMini(); },
      climb, down, speed(k){ P.speed = k; }, look(yaw, pitch){ if(yaw != null) R.cy = yaw; if(pitch != null) R.cp = pitch; IN.lastDrag = R.t; placeCam(1, true); },
      key(code, on){ KEYS[code] = on ? 1 : 0; }, auto(dx, dz){ R.auto = dx == null ? null : [dx, dz]; }, solid: (x, z, m) => solid(x, z, m || 0), R: () => R, W: () => Wd, cam: () => cam}};
  return P;
}
window.Maze3DView = {version: 'c3-mz1', boot, drawMap, CS, WH, EYE};
})();
