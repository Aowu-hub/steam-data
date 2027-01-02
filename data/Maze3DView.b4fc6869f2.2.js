
UISound.need && UISound.need(['stone', 'metal']); UISound.world && UISound.world(['grass', 'sand', 'stone', 'metal', 'wood', 'soft', 'glass'], ['put', 'step', 'hit', 'land', 'open']);   /* 🔊 snd-7 */
(function(){
'use strict';
const CS = 3.0, WT = 0.72, WH = 2.2, EYE = 1.45, UP = 4.3;   /* cell 3 m · hedge 0.72 m thick, 2.2 m tall · eye 1.45 m (under the tops) · tower deck 4.3 m */
const LOOKS = {jungle: {sky: '#BFE6F0', fog: '#CFEBDD', grass: '#7DB356', path: '#D9C08E', path2: '#C9AC78', hedge: ['#3F8A3E', '#478F41', '#3A7E3A'], hedgeLo: '#2C6A30', top: '#69B657',
  flower: ['#FF8FB1', '#FFD54F', '#FFFFFF', '#FF7A59'], trunk: '#7A5232', leaf: ['#3E8E41', '#2F7A3A', '#5BA84A', '#4C9A3C'], wood: '#9C6B3F', wood2: '#7A4E2A', brass: '#D6A84A', board: '#2F5A44',
  rock: ['#8C8478', '#7D766B', '#9A9184', '#857C70'], moss: ['#5E8F3E', '#6FA04A'], pad: '#A79E8E', padLo: '#6E675C', iron: '#4A4F57', iron2: '#9AA3AD', roof: '#C0563A', bake: ['#E1F0FF', '#CDB78C']},
  /* 🚀 c3-mz4: Keeper Tam's STAR-CHART ink = the old Moon Dock: white station panels with glowing seams, deck plates on moon dust, Earth in a black sky, radio masts for towers */
  space: {sky: '#0B1230', fog: '#18224A', grass: '#8A8C98', grass2: '#6F7280', path: '#C7CEDA', path2: '#B3BBC9', hedge: ['#E6EBF2', '#DDE3EB', '#D4DBE5'], hedgeLo: '#8A95A8', top: '#5F6E86',
    flower: ['#4FE3FF', '#FFB547', '#7CFF9B', '#FF6FAE'], glow: '#5FE8FF', trunk: '#5C6678', leaf: ['#2F6FD0', '#3A82E6', '#285EB4'], wood: '#B9C3D1', wood2: '#6B788C', brass: '#FFB547', board: '#1E2C46',
    rock: ['#9C9686', '#8B8577', '#A9A292', '#807A6D'], moss: ['#5FE8FF', '#FFB547'], sector: ['#E8604C', '#3E86E0', '#3FB36A', '#F2B233'], pad: '#9AA4B2', padLo: '#5C6678', iron: '#363D4C', iron2: '#C6D0DC', roof: '#EEF2F8', bake: ['#C8D4FF', '#4A4560']},
  /* 🐠 c3-mz4: Keeper Tam's SEA-CHART ink = the Low-Tide Reef: coral ridges in ankle-deep turquoise water (ThreeSea), sand with a sun light net, open sea and islets all round, stilt lookouts */
  ocean: {sky: '#A6DDF2', fog: '#C4EAF0', grass: '#D9C48F', path: '#F2E2B6', path2: '#E6D09C', hedge: ['#F07E93', '#F49A6A', '#B983DB', '#F4C55A', '#E8728A'], hedgeLo: '#8E6E78', top: '#FFB0BE',
    flower: ['#FFE066', '#FF7A59', '#B5F2FF', '#FFFFFF', '#7CE0C8'], trunk: '#8A6A48', leaf: ['#3FA05A', '#5BBF6A', '#2E8A4E', '#6CCB7A'], wood: '#B48C5C', wood2: '#7E5C3A', brass: '#D6A84A', board: '#24586A',
    rock: ['#A89E8E', '#938A7A', '#B6AC9A', '#9C9282'], moss: ['#F07E93', '#F4C55A'], pad: '#D6C49C', padLo: '#9A8A66', iron: '#3F5866', iron2: '#9DB6C2', roof: '#2FA3CC', bake: ['#E6F6FF', '#E2CF9E'], water: 0.32}};

const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const MAZE_LOOK = 'cel';   /* 🎨 ThreeLooks pick (3d-look2): 🎨 Soft Cel = the house look, all three inks — one line to change (thread "3DKit Chat: Every 3D game picks its look") */

/* ================= 🗺️ Keeper Tam's paper map (2D canvas): mini-map corner + the result page ================= */
const E_DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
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
  /* 🪤 c3-mz2: rocks · spikes · gates · doors (in their key colour) · keys · checkpoint flags — the same marks as the 2D map */
  const box = (c, col, k) => { if(!vis(c)) return; const [x, y] = at(c), r = s * (k || 0.36); ctx.fillStyle = col; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  (lv.tunnels || []).forEach(tu => tu.cells.forEach(c => box(c, 'rgba(62,142,65,.5)', 0.5)));   /* 🌿 tunnels: a green band on the map */
  (lv.blocks || []).forEach(c => box(c, 'rgba(110,98,84,.85)', 0.4));
  (lv.spikes || []).forEach(sp => { if(!vis(sp.c)) return; const [x, y] = at(sp.c), r = s * 0.28; ctx.strokeStyle = '#7A7468'; ctx.lineWidth = Math.max(1, s * 0.09); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); });
  (lv.gates || []).forEach(g => { if(!vis(g.c)) return; const [x, y] = at(g.c), r = s * 0.42; ctx.strokeStyle = '#4A4F57'; ctx.lineWidth = Math.max(1.4, s * 0.16); ctx.beginPath(); if(g.ns){ ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); } else { ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); } ctx.stroke(); });
  const KC = window.Maze3DEngine ? Maze3DEngine.KEY_COLORS : [];
  (o.doors || lv.doors || []).forEach(d => box(d.c, (KC[d.k] || {}).fill || '#888', 0.42));
  (o.keys || lv.keys || []).forEach(k => { if(!vis(k.c)) return; const [x, y] = at(k.c); ctx.fillStyle = (KC[k.k] || {}).fill || '#888'; ctx.strokeStyle = '#FFF6E0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x, y, Math.max(3, s * 0.3), 0, 6.3); ctx.fill(); ctx.stroke(); });
  /* 🤸 c3-mz9: a trunk to jump (brown bar) · a hollow one to crawl through (dark hole) · a wall to climb and look over (ladder) */
  (lv.logs || []).forEach(g => { if(!vis(g.c)) return; const [x, y] = at(g.c), r = s * 0.36, dx = g.ns ? r : 0, dy = g.ns ? 0 : r; [['#7A4A22', 0.3], ['#C08A52', 0.1]].forEach(([c, w]) => { ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.2, s * w); ctx.beginPath(); ctx.moveTo(x - dx, y - dy); ctx.lineTo(x + dx, y + dy); ctx.stroke(); }); });
  (lv.crawls || []).forEach(g => { if(!vis(g.c)) return; const [x, y] = at(g.c), r = s * 0.27; ctx.fillStyle = '#3A2810'; ctx.strokeStyle = '#A8743C'; ctx.lineWidth = Math.max(1, s * 0.11); ctx.beginPath(); ctx.moveTo(x - r, y + r); ctx.lineTo(x - r, y); ctx.arc(x, y, r, Math.PI, 0); ctx.lineTo(x + r, y + r); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  (lv.peeks || []).forEach(g => { if(!vis(g.c)) return; const [cx, cy] = at(g.c), d = E_DIR[g.d], x = cx + d[0] * s * 0.3, y = cy + d[1] * s * 0.3, a = s * 0.13, b = s * 0.24; ctx.strokeStyle = '#B7791F'; ctx.lineWidth = Math.max(1, s * 0.07); ctx.beginPath(); [-a, a].forEach(k => { ctx.moveTo(x + k, y - b); ctx.lineTo(x + k, y + b); }); [-0.6, 0, 0.6].forEach(k => { ctx.moveTo(x - a, y + b * k); ctx.lineTo(x + a, y + b * k); }); ctx.stroke(); });
  /* 🪵 c3-mz3b brooks: a blue line where the hedge would be (a brown plank once you laid one) · 🧩 lesson boxes until opened */
  (lv.brooks || []).forEach((b, j) => { if(!vis(b.a) && !vis(b.b)) return; const [ax, ay] = at(b.a), [bx, by] = at(b.b), mx = (ax + bx) / 2, my = (ay + by) / 2, h = s * 0.5, laid = (o.laid || []).includes(j);
    ctx.strokeStyle = '#E8D8B0'; ctx.lineWidth = Math.max(2, s * 0.3); ctx.beginPath(); if(b.ns){ ctx.moveTo(mx - h, my); ctx.lineTo(mx + h, my); } else { ctx.moveTo(mx, my - h); ctx.lineTo(mx, my + h); } ctx.stroke();
    ctx.strokeStyle = '#3E8FC4'; ctx.lineWidth = Math.max(1.6, s * 0.22); ctx.beginPath(); if(b.ns){ ctx.moveTo(mx - h, my); ctx.lineTo(mx + h, my); } else { ctx.moveTo(mx, my - h); ctx.lineTo(mx, my + h); } ctx.stroke();
    if(laid){ ctx.strokeStyle = '#9A6636'; ctx.lineWidth = Math.max(2, s * 0.26); ctx.beginPath(); ctx.moveTo(mx - (bx - ax) * 0.3, my - (by - ay) * 0.3); ctx.lineTo(mx + (bx - ax) * 0.3, my + (by - ay) * 0.3); ctx.stroke(); } });
  (lv.boxes || []).forEach((b, i) => { if(!(o.opened || []).includes(i)) em('🧩', b.c, 0.7); });
  (lv.flags || []).forEach(c => em((o.flagsOn && o.flagsOn.has(c)) ? '🟢' : '⛳', c, 0.7));
  (o.lands || []).forEach(l => { const c = Math.floor(l.x / CS + n / 2), r = Math.floor(l.z / CS + n / 2); if(![c, c - 1].some(a => [r, r - 1].some(b => vis(b * n + a)))) return;   /* 🐘 landmarks, once you have walked past them */
    ctx.font = Math.max(12, s * 1.5) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(l.name.split(' ')[0], ox + (l.x / CS + n / 2) * s, oy + (l.z / CS + n / 2) * s); });
  lv.towers.forEach(c => em('🗼', c)); (o.stars || lv.stars).forEach(c => em('⭐', c, 0.75)); em('🚩', lv.goal); em('🧭', lv.start, 0.75);
  if(o.me){ const x = ox + (o.me.x / CS + n / 2) * s, y = oy + (o.me.z / CS + n / 2) * s, r = Math.max(4, s * 0.38); ctx.save(); ctx.translate(x, y); ctx.rotate(-o.me.yaw + Math.PI);
    ctx.fillStyle = '#D63A2F'; ctx.strokeStyle = '#FFF6E0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.75, r * 0.8); ctx.lineTo(0, r * 0.4); ctx.lineTo(-r * 0.75, r * 0.8); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
}

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'maze3d', kind: ['🧭', 'Keeper Tam is opening the maze', 'bob'], kindKey: 'maze3d3d', player: o.player || '', page: 'Maze3D', meter: false, props: ['rf', 'mz']}).then(K => make(K, o));
}

function make(K, o){
  const {T, scene, Bld, G, M} = K, E = window.Maze3DEngine, CH = ThreeChibi.make(K), LAND = window.Maze3DLand ? Maze3DLand.make({K, T, E, CS, WT}) : null, TG = Maze3DThings.make({K, T, E, CS, WT, WH, UP, cam: () => cam});   /* 🗝️ c3-mz6: towers, gates, keys, stars, marks + effects */
  if(window.MotionFarm) MotionFarm.add(CH);   /* 🧗 travel.climb: hands and feet on the rungs (Pose Check 12-23) */
  try { K.preset('softcel', 'high'); } catch(e){}
  const root = o.root, cv = o.canvas;
  const cam = new T.PerspectiveCamera(60, 1, 0.08, 400);
  /* ⌚ HUD (story UI: Keeper Tam's brass watch + leather strap · torn map corner · brass climb button) */
  const hud = document.createElement('div'); hud.className = 'm3-hud';
  hud.innerHTML = '<div class="m3-watch"><svg viewBox="0 0 92 92"><circle cx="46" cy="46" r="43" fill="#7A5A1E"/><circle cx="46" cy="46" r="40" fill="none" stroke="#E9C36A" stroke-width="5"/>'
    + '<circle class="m3-ring" cx="46" cy="46" r="40" fill="none" stroke="#5BC46A" stroke-width="4" stroke-linecap="round" stroke-dasharray="251.3" stroke-dashoffset="0" transform="rotate(-90 46 46)"/>'
    + '<rect x="42" y="-4" width="8" height="7" rx="2" fill="#C99A3E"/></svg><div class="m3-face"><div class="m3-time">0:00</div><div class="m3-sky">🌤 calm</div><div class="m3-dots"><i></i><i></i><i></i></div></div></div>'
    + '<div class="m3-map"><canvas width="420" height="420"></canvas></div><div class="m3-msgs"><div class="m3-look">🔭 Lookout · your path in orange</div><div class="m3-tip off"></div></div>'
    + '<button class="m3-climb" aria-label="Climb the tower"><big>🗼</big><span>Climb</span></button><div class="m3-stick"><i></i></div>';
  root.appendChild(hud);
  const q = c => hud.querySelector(c), stickEl = q('.m3-stick'), knob = q('.m3-stick i'), mapCv = q('.m3-map canvas'), climbB = q('.m3-climb'), tipEl = q('.m3-tip');
  let R = null, Wd = null, SLEEP = true, PAUSED = false;
  /* 🌊 c3-mz3: Keeper Tam's Weather Wheel (Maze3DWaves) — gets the handles it needs, nothing more */
  const WV = window.Maze3DWaves ? Maze3DWaves.make({TG, K, T, scene, cam, hud, E, CS, UP, WH, R: () => R, Wd: () => Wd, climb: () => climb(), say: t => say(t), lose: w => lose(w),
    player: () => (R && R.c.player) || o.player || '', stopInput: () => { IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); },
    pose: (p, dt) => CH.poseAvatar(R.A, p, R.t, dt), placeCam: dt => placeCam(dt), backToTower: msg => backToTower(msg)}) : null;
  const IN = {sx: 0, sz: 0, sm: 0, stick: null, drag: null, lastDrag: -9};
  /* 🤸 c3-mz9: jump a trunk · crawl through a hollow one · climb a wall and peek (Maze3DMoves) */
  const MV = window.Maze3DMoves ? Maze3DMoves.make({K, T, E, CH, CS, WT, WH, TG, hud, cam: () => cam, R: () => R, tip: (t, sec) => tip(t, sec), did: (...a) => did(...a), placeCam: dt => placeCam(dt), drawMini: () => drawMini(), name: () => (R && R.c.player) || o.player,
    stopInput: () => { IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); }, live: () => !SLEEP && !PAUSED && !!R && !R.done, input: () => ({z: IN.stick ? IN.sz * IN.sm : (held('back') ? 1 : 0) - (held('go') ? 1 : 0)}),
    free: () => !R.up && !R.hurt && !R.done && !(WV && WV.caught()) && !(BX && BX.busy())}) : null;
  /* 🧩 c3-mz3b: Toymaker Tock's lesson boxes + 🪵 brook shortcuts (Maze3DBoxes) */
  const BX = window.Maze3DBoxes ? Maze3DBoxes.make({fx: TG.fx, K, T, E, CS, WT, hud, R: () => R, Wd: () => Wd, say: t => say(t), tip: (t, sec) => tip(t, sec, true), sound: k => { try { window.UISound && UISound.play(k); } catch(e){} },
    pose: (p, dt) => CH.poseAvatar(R.A, p, R.t, dt), placeCam: dt => placeCam(dt), stopInput: () => { IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); }, drawMini: () => drawMini(), drawMap,
    on: (k, v) => { if(R && R.c.on && R.c.on[k]) R.c.on[k](v); }}) : null;

  /* ================= 🚀 🐠 c3-mz4: the two new inks of Keeper Tam's map (pitch pick ③) — same maze, same boxes for walking, their own walls + ground + horizon ================= */
  function themeGround(TH, gb, L, n, half, rr, pk, rnd){
    const span = n * CS + 0.2;
    if(TH === 'space'){   /* 🌑 moon dust all round (craters + rocks) · the maze floor = deck plates, two greys in a checker, a dark seam between */
      gb.paintV(G.box, (x, y, z) => new T.Color(L.grass2).lerp(new T.Color(L.grass), 0.55 + 0.45 * Math.sin(x * 0.21 + Math.cos(z * 0.17) * 2.4)), M(0, -0.12, 0, 0, 0, 0, 240, 0.2, 240));
      gb.add(G.box, L.top, M(0, -0.03, 0, 0, 0, 0, span + 0.6, 0.06, span + 0.6));
      for(let r = 0; r < n; r++) for(let c = 0; c < n; c++){ const px = -half + (c + 0.5) * CS, pz = -half + (r + 0.5) * CS;   /* 4 plates a cell, a dark seam between, bolts at the corners */
        for(const [qx, qz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) gb.add(G.box, (r + c + (qx === qz ? 0 : 1)) % 2 ? L.path : L.path2, M(px + qx * CS / 4, 0, pz + qz * CS / 4, 0, 0, 0, CS / 2 - 0.09, 0.04, CS / 2 - 0.09));
        gb.add(G.box, L.top, M(px, 0.025, pz, 0, 0, 0, 0.16, 0.02, 0.16)); }
      for(let i = 0; i < 26; i++){ const a = rr(0, 6.28), d = half + rr(3, 30), x = Math.cos(a) * d, z = Math.sin(a) * d, s = rr(1.4, 4.2);   /* craters: a dark dish + a rim of lumps */
        gb.add(G.cyl8, L.grass2, M(x, -0.015, z, 0, 0, 0, s * 2, 0.02, s * 2));
        for(let k = 0; k < 7; k++){ const b = k / 7 * 6.28 + rr(-0.2, 0.2); gb.add(G.ico0, L.grass, M(x + Math.cos(b) * s, 0, z + Math.sin(b) * s, rr(0, 3), rr(0, 3), 0, s * 0.7, s * 0.22, s * 0.5)); } }
      for(let i = 0; i < 40; i++){ const a = rr(0, 6.28), d = half + rr(1.5, 26), sc = rr(0.3, 1.1); gb.add(G.ico0, pk(L.rock), M(Math.cos(a) * d, sc * 0.3, Math.sin(a) * d, rr(0, 3), rr(0, 3), 0, sc, sc * 0.7, sc)); }
      return; }
    /* 🐠 sea floor: deep sand off the reef · the reef flat (a raised sand slab the maze stands on) · sea grass + shells under the water */
    gb.add(G.box, '#C9B27E', M(0, -1.6, 0, 0, 0, 0, 240, 0.2, 240));
    gb.paintV(G.box, (x, y, z) => new T.Color(L.path).lerp(new T.Color(L.path2), 0.5 + 0.5 * Math.sin(x * 0.7 + Math.cos(z * 0.6) * 2)), M(0, -0.81, 0, 0, 0, 0, span + 1.4, 1.6, span + 1.4));
    gb.paintV(G.box, (x, y, z) => new T.Color(L.grass).lerp(new T.Color(L.path2), 0.5), M(0, -1.0, 0, 0, 0, 0, span + 7, 1.2, span + 7));   /* a sandy step down to the deep */
    for(let i = 0; i < n * n * 0.9; i++){ const x = rr(-half, half), z = rr(-half, half);
      if(rnd() < 0.75) gb.add(G.cone5, pk(L.leaf), M(x, 0.12, z, rr(-0.2, 0.2), rr(0, 3), 0, 0.12, 0.34, 0.12));   /* 🌿 sea grass (sways under the water's light) */
      else gb.add(G.ico0, pk(['#FFFFFF', '#FFD9C2', '#F7B6C8']), M(x, 0.03, z, 0, rr(0, 3), 0, 0.14, 0.07, 0.11)); } }   /* 🐚 shells */
  function themeWalls(TH, hb, glw, L, rr, pk, rnd){
    if(TH === 'space') return {   /* 🚀 a wall = a station panel: dark kick plate · white body painted lighter up top · cap rail · a glowing seam each side · panel joints · now and then a round window */
      seg(x, z, sx, sz){ const along = sx > sz, long = Math.max(sx, sz), th = Math.min(sx, sz), lo = new T.Color(L.hedgeLo), hi = new T.Color(pk(L.hedge));
        hb.paintV(G.box, (px, py) => lo.clone().lerp(hi, Math.min(1, 0.35 + py / 1.2)), M(x, WH / 2, z, 0, 0, 0, sx, WH, sz));
        hb.add(G.box, L.sector[(x > 0 ? 1 : 0) + (z > 0 ? 2 : 0)], M(x, 0.16, z, 0, 0, 0, along ? long : th + 0.06, 0.32, along ? th + 0.06 : long));   /* 🎨 4 dock sections, 4 kick-plate colours (a way-finding hint) */
        hb.add(G.box, L.top, M(x, WH + 0.05, z, 0, 0, 0, along ? long + 0.02 : th + 0.1, 0.12, along ? th + 0.1 : long + 0.02));
        const k = Math.max(1, Math.round(long / 1.15));
        for(const side of [-1, 1]){ const o = side * (th / 2 + 0.012);
          glw.add(G.box, L.glow, M(along ? x : x + o, 1.62, along ? z + o : z, 0, 0, 0, along ? long - 0.2 : 0.02, 0.06, along ? 0.02 : long - 0.2));
          for(let i = 1; i < k; i++){ const t = (i / k - 0.5) * long; hb.add(G.box, L.hedgeLo, M(along ? x + t : x + o, 1.0, along ? z + o : z + t, 0, 0, 0, along ? 0.035 : 0.02, 1.7, along ? 0.02 : 0.035)); }
          if(rnd() < 0.28){ const t = rr(-0.25, 0.25) * long, wx = along ? x + t : x + o, wz = along ? z + o : z + t;
            hb.add(G.cyl8, L.top, M(wx, 1.15, wz, Math.PI / 2, along ? 0 : Math.PI / 2, 0, 0.62, 0.05, 0.62));
            glw.add(G.cyl8, pk(['#163B74', '#1C4A8A']), M(along ? wx : wx + side * 0.015, 1.15, along ? wz + side * 0.015 : wz, Math.PI / 2, along ? 0 : Math.PI / 2, 0, 0.46, 0.04, 0.46));
            glw.add(G.ico0, '#FFFFFF', M(along ? wx - 0.1 : wx + side * 0.04, 1.24, along ? wz + side * 0.04 : wz - 0.1, 0, 0, 0, 0.05, 0.05, 0.05)); } } },   /* a star seen through it */
      node(x, z){ hb.add(G.box, L.top, M(x, (WH + 0.16) / 2, z, 0, 0, 0, WT + 0.08, WH + 0.16, WT + 0.08)); hb.add(G.box, L.hedgeLo, M(x, WH + 0.2, z, 0, 0, 0, WT * 0.7, 0.1, WT * 0.7));
        glw.add(G.ico0, pk(L.flower), M(x, WH + 0.3, z, 0, 0, 0, 0.16, 0.12, 0.16)); } };
    const BL = BLOB || (BLOB = new T.SphereGeometry(0.5, 6, 4));   /* a soft round coral head, 36 △ (ico1 = 80: the reef stays under the phone budget on a 25 × 25 maze) */
    return {   /* 🐠 a wall = a coral ridge: reef rock painted coral up top · brain-coral heads along the crest · branch coral + sea fans · anemones + starfish low down (half under the water) */
      seg(x, z, sx, sz){ const along = sx > sz, long = Math.max(sx, sz), th = Math.min(sx, sz), lo = new T.Color(L.hedgeLo), hi = new T.Color(pk(L.hedge));
        hb.paintV(G.box, (px, py) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (py - 0.2) / 1.6))), M(x, (WH - 0.25) / 2, z, 0, 0, 0, sx, WH - 0.25, sz));
        const k = Math.max(1, Math.round(long / 1.6));   /* 🧮 phone budget: a crest head every ~1.6 m, 1–2 face heads a side, 1 coral bush (25 × 25 reef ≈ 170k △ with its line) */
        for(let i = 0; i < k; i++){ const t = (i + 0.5) / k - 0.5, bx = along ? x + t * long : x, bz = along ? z : z + t * long, s = rr(0.85, 1.15);
          hb.add(BL, rnd() < 0.35 ? L.top : pk(L.hedge), M(bx, WH - 0.12, bz, 0, rr(0, 3), 0, (along ? long / k : sx * 1.5) * 0.95 * s, 0.9 * s, (along ? sz * 1.5 : long / k) * 0.95 * s)); }   /* round brain-coral domes (not flat caps) */
        for(let i = 0; i < 1; i++){ const t = rr(-0.4, 0.4) * long, bx = along ? x + t : x + rr(-0.1, 0.1), bz = along ? z + rr(-0.1, 0.1) : z + t, col = pk(L.hedge);   /* 🌿 branch coral: a little bush of sticks */
          for(let b = 0; b < 4; b++){ const a = b / 4 * 6.28 + rr(0, 0.6); hb.add(G.cone4, col, M(bx + Math.cos(a) * 0.12, WH + 0.12, bz + Math.sin(a) * 0.12, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4, 0.09, 0.62, 0.09)); } }
        if(rnd() < 0.5){ const t = rr(-0.3, 0.3) * long; hb.add(G.box, pk(['#B983DB', '#F07E93']), M(along ? x + t : x, WH + 0.25, along ? z : z + t, 0, along ? 0 : Math.PI / 2, rr(-0.2, 0.2), 0.8, 0.7, 0.04)); }   /* 🪭 sea fan */
        for(const side of [-1, 1]) for(let i = 0, m = rnd() < 0.15 ? 2 : 1; i < m; i++){ const t = ((i + 0.5) / m - 0.5 + rr(-0.15, 0.15)) * long, fy = rr(0.5, 1.6), w = rr(0.55, 0.85);   /* lumpy reef faces */
          hb.add(BL, rnd() < 0.3 ? L.top : pk(L.hedge), M(along ? x + t : x + side * sx / 2, fy, along ? z + side * sz / 2 : z + t, 0, rr(0, 3), 0, along ? w : 0.36, w * 0.75, along ? 0.36 : w)); }
        if(rnd() < 0.6){ const t = rr(-0.4, 0.4) * long, side = rnd() < 0.5 ? -1 : 1, fx = along ? x + t : x + side * (sx / 2 + 0.05), fz = along ? z + side * (sz / 2 + 0.05) : z + t, col = pk(L.flower);
          for(let b = 0; b < 5; b++){ const a = b / 5 * 6.28; hb.add(G.cone4, col, M(fx + Math.cos(a) * 0.07, 0.55, fz + Math.sin(a) * 0.07, Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6, 0.05, 0.3, 0.05)); } }   /* 🌼 anemone at the waterline */
        if(rnd() < 0.3){ const t = rr(-0.35, 0.35) * long, side = rnd() < 0.5 ? -1 : 1, fx = along ? x + t : x + side * (sx / 2 + 0.03), fz = along ? z + side * (sz / 2 + 0.03) : z + t;
          for(let b = 0; b < 5; b++){ const a = b / 5 * 6.28; hb.add(G.box, '#FF8A3D', M(fx + (along ? Math.cos(a) * 0.09 : 0), 0.95 + Math.sin(a) * 0.09, fz + (along ? 0 : Math.cos(a) * 0.09), 0, along ? 0 : Math.PI / 2, a, 0.16, 0.05, 0.04)); } } },   /* ⭐ starfish */
      node(x, z){ const c = pk(L.hedge), lo = new T.Color(L.hedgeLo), hi = new T.Color(c);
        hb.paintV(G.box, (px, py) => lo.clone().lerp(hi, Math.min(1, Math.max(0, (py - 0.2) / 1.6))), M(x, (WH - 0.2) / 2, z, 0, 0, 0, WT + 0.06, WH - 0.2, WT + 0.06));
        hb.add(BL, rnd() < 0.5 ? L.top : c, M(x, WH - 0.05, z, 0, rr(0, 3), 0, WT * 1.45, 0.75, WT * 1.45)); } }; }
  function themeAround(TH, tb, grp, L, half, rr, pk, rnd){
    const mb = new Bld(), gl = new Bld(); mb.skin('paint');
    if(TH === 'space'){   /* 🛰️ the station all round: modules on legs, domes, radio masts, solar wings — taller than the walls, so you never see the plan */
      for(let i = 0; i < 30; i++){ const a = i / 30 * Math.PI * 2 + rr(-0.05, 0.05), d = half + rr(6, 20), x = Math.cos(a) * d, z = Math.sin(a) * d, kind = Math.floor(rnd() * 4), ry = -a;
        if(kind === 0){ const len = rr(5, 8), r = rr(1.3, 1.9);   /* a module on legs */
          mb.add(G.cyl8, pk(L.hedge), M(x, r + 0.9, z, 0, ry, Math.PI / 2, r * 2, len, r * 2)); mb.add(G.cyl8, L.top, M(x, r + 0.9, z, 0, ry, Math.PI / 2, r * 2.08, 0.3, r * 2.08));
          for(const s of [-1, 1]){ const ox = Math.cos(ry) * s * len * 0.35, oz = -Math.sin(ry) * s * len * 0.35; mb.add(G.box, L.wood2, M(x + ox, 0.6, z + oz, 0, ry, 0, 0.3, 1.4, r * 1.6)); }
          for(let w = 0; w < 4; w++){ const t = (w / 3 - 0.5) * len * 0.7; gl.add(G.box, pk(['#FFE9A0', '#5FE8FF']), M(x + Math.cos(ry) * t - Math.sin(a) * 0, r * 1.5 + 0.9, z - Math.sin(ry) * t, 0, ry, 0, 0.4, 0.3, r * 2.1)); } }
        else if(kind === 1){ const r = rr(3, 5); mb.add(G.ico1, pk(L.hedge), M(x, 0, z, 0, rr(0, 3), 0, r * 2, r * 1.5, r * 2)); mb.add(G.cyl8, L.top, M(x, 0.25, z, 0, 0, 0, r * 2.05, 0.5, r * 2.05));   /* a dome */
          gl.add(G.box, '#FFE9A0', M(x - Math.cos(a) * r * 0.98, 1.1, z - Math.sin(a) * r * 0.98, 0, ry + Math.PI / 2, 0, 0.9, 0.6, 0.06)); }
        else if(kind === 2){ const h = rr(8, 13); mb.add(G.cyl6, L.wood2, M(x, h / 2, z, 0, 0, 0, 0.3, h, 0.3));   /* a radio mast + dish */
          for(let y = 1.5; y < h - 1; y += 1.6) mb.add(G.box, L.wood, M(x, y, z, 0, ry, 0.6, 0.08, 1.4, 0.08));
          mb.add(G.ico1, L.hedge[0], M(x, h - 1.2, z, -0.9, ry + Math.PI, 0, 2.4, 0.5, 2.4)); gl.add(G.ico0, '#FF4D5E', M(x, h + 0.1, z, 0, 0, 0, 0.3, 0.3, 0.3)); }
        else { const h = rr(4, 7); mb.add(G.cyl6, L.wood2, M(x, h / 2, z, 0, 0, 0, 0.25, h, 0.25));   /* solar wings */
          for(const s of [-1, 1]){ const ox = Math.cos(ry) * s * 2.6, oz = -Math.sin(ry) * s * 2.6; mb.add(G.box, pk(L.leaf), M(x + ox, h, z + oz, 0.5, ry, 0, 4.4, 0.08, 2.2)); mb.add(G.box, L.top, M(x + ox, h - 0.05, z + oz, 0.5, ry, 0, 4.5, 0.05, 0.08)); } } }
      grp.add(mb.mesh()); grp.add(gl.mesh(new T.MeshBasicMaterial({vertexColors: true}), false));
      const sky = starSky(); grp.add(sky); grp.userData.sky = sky; return; }
    /* 🏝️ open sea all round: rocky islets with palms, sea stacks, a far lighthouse — beyond the reef flat */
    for(let i = 0; i < 22; i++){ const a = i / 22 * Math.PI * 2 + rr(-0.08, 0.08), d = half + rr(14, 34), x = Math.cos(a) * d, z = Math.sin(a) * d, r = rr(2.5, 5.5), tall = rnd() < 0.3;
      mb.add(G.ico1, pk(L.rock), M(x, tall ? 1 : -0.6, z, 0, rr(0, 3), 0, r * (tall ? 0.8 : 2), tall ? rr(7, 10) : r * 0.9, r * (tall ? 0.7 : 1.6)));
      if(!tall){ mb.add(G.ico1, L.grass, M(x, -0.2, z, 0, rr(0, 3), 0, r * 2.4, r * 0.5, r * 1.9));
        for(let p = 0; p < 1 + Math.floor(rnd() * 3); p++){ const px = x + rr(-r * 0.6, r * 0.6), pz = z + rr(-r * 0.5, r * 0.5), h = rr(4.5, 7.5), lean = rr(-0.18, 0.18);   /* 🌴 palms */
          tb.add(G.cyl6, L.trunk, M(px, h / 2 + r * 0.3, pz, lean, 0, lean, 0.34, h, 0.34));
          for(let f = 0; f < 6; f++){ const fa = f / 6 * Math.PI * 2; tb.add(G.cone4, pk(L.leaf), M(px + Math.cos(fa) * 1.2 + lean * h * 0.5, h + r * 0.3 + 0.1, pz + Math.sin(fa) * 1.2 + lean * h * 0.5, Math.sin(fa) * 1.25, 0, -Math.cos(fa) * 1.25, 0.6, 2.5, 0.22)); } } } }
    const la = rr(0, 6.28), lx = Math.cos(la) * (half + 40), lz = Math.sin(la) * (half + 40);   /* 🗼 Keeper Tam's lighthouse, far off: a red-and-white landmark */
    mb.add(G.ico1, L.rock[1], M(lx, -0.5, lz, 0, 0, 0, 8, 3, 7));
    for(let k = 0; k < 5; k++) mb.add(G.cyl8, k % 2 ? '#E0473A' : '#FFFFFF', M(lx, 1.5 + k * 2.2, lz, 0, 0, 0, 2.6 - k * 0.18, 2.2, 2.6 - k * 0.18));
    mb.add(G.cyl8, '#2F3A44', M(lx, 13.1, lz, 0, 0, 0, 2.2, 0.3, 2.2)); gl.add(G.cyl8, '#FFE9A0', M(lx, 13.9, lz, 0, 0, 0, 1.3, 1.3, 1.3)); mb.add(G.cone6, '#E0473A', M(lx, 15.1, lz, 0, 0, 0, 2, 1.2, 2));
    grp.add(mb.mesh()); grp.add(gl.mesh(new T.MeshBasicMaterial({vertexColors: true}), false)); }
  /* 🌌 the space sky: 900 stars + Earth with a soft blue rim, far away (no fog, moves with the camera so you never reach it) */
  function starSky(){ const g = new T.Group(), N = 900, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), r0 = E.rng(77);
    for(let i = 0; i < N; i++){ const u = r0() * 2 - 1, a = r0() * 6.283, s = Math.sqrt(1 - u * u), y = Math.abs(u) * 0.95 + 0.05, c = 0.6 + r0() * 0.4, w = r0();
      pos.set([Math.cos(a) * s * 300, y * 300 - 20, Math.sin(a) * s * 300], i * 3); col.set(w < 0.15 ? [c, c * 0.85, 0.6] : w < 0.3 ? [0.7 * c, 0.85 * c, c] : [c, c, c], i * 3); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(pos, 3)); sg.setAttribute('color', new T.BufferAttribute(col, 3));
    g.add(new T.Points(sg, new T.PointsMaterial({size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false})));
    const eg = new T.SphereGeometry(46, 40, 28), ep = eg.attributes.position, ec = new Float32Array(ep.count * 3), sun = new T.Vector3(0.75, 0.35, 0.55).normalize(), v = new T.Vector3();
    const sea = new T.Color('#2F7DE0'), land = new T.Color('#4FB062'), ice = new T.Color('#F4F8FF'), cl = new T.Color(), night = new T.Color('#0E1838');
    for(let i = 0; i < ep.count; i++){ v.fromBufferAttribute(ep, i).normalize(); const nz = Math.sin(v.x * 4.1 + Math.sin(v.y * 3.3) * 1.7) * Math.cos(v.z * 3.7 - v.y * 2.1) + 0.35 * Math.sin(v.x * 9 + v.z * 7);
      cl.copy(Math.abs(v.y) > 0.86 ? ice : nz > 0.32 ? land : sea); if(Math.sin(v.x * 11 + v.y * 5) * Math.cos(v.z * 9) > 0.55) cl.lerp(ice, 0.75);   /* white cloud streaks */
      const lit = Math.max(0, Math.min(1, v.dot(sun) * 2.2 + 0.25)); cl.lerp(night, 1 - lit); ec.set([cl.r, cl.g, cl.b], i * 3); }
    eg.setAttribute('color', new T.BufferAttribute(ec, 3));
    const earth = new T.Mesh(eg, new T.MeshBasicMaterial({vertexColors: true, fog: false})), rim = new T.Mesh(new T.SphereGeometry(48.5, 40, 28), new T.MeshBasicMaterial({color: 0x7FC4FF, transparent: true, opacity: 0.22, side: T.BackSide, fog: false, depthWrite: false}));
    earth.position.set(-150, 95, -190); rim.position.copy(earth.position); earth.rotation.z = 0.4; g.add(earth, rim);
    g.userData.sky = 1; return g; }
  /* 🌊 the reef's water (ThreeSea, one per page): ankle-deep and clear over the reef flat, deep blue off it — hidden on the other inks */
  let SEA = null, LKS = null, BLOB = null;
  function seaFor(lv){ if(!window.ThreeSea) return null; const L = LOOKS.ocean, y = L.water, H = 25 * CS / 2 + 0.6;
    if(!SEA){ try { const W = ThreeSea.make(K); SEA = W.sea({look: 'cel', y, ext: 220, size: 70, wave: 'calm', scale: 0.6, shore: 1.2, foam: 0.4, clear: 0.72, maxD: 4, col: {deep: '#1E8CC6', shallow: '#3ECBCB', bed: '#E9D3A2'},
        depth: (x, z) => { const m = Math.max(Math.abs(x), Math.abs(z)); return m < H ? y + 0.02 : m < H + 3 ? y + 0.6 : m < H + 5 ? 1.4 : 3.5; }}); SEA.W = W; } catch(e){ console.warn('[maze3d] sea', e); return null; } }
    return SEA; }

  /* ================= 🌳 the world: one walk = one maze ================= */
  function world(lv){
    const L = LOOKS[lv.theme] || LOOKS.jungle, n = lv.n, rnd = E.rng(lv.seed ^ 0x3d3d), rr = (a, b) => a + rnd() * (b - a), pk = a => a[Math.floor(rnd() * a.length)];
    const X = cx => (cx - (n - 1) / 2) * CS, Z = cy => (cy - (n - 1) / 2) * CS, half = n * CS / 2;
    TG.begin(lv.theme === 'space' || lv.theme === 'ocean' ? lv.theme : 'jungle', L, rr);
    const grp = new T.Group(), boxes = [], segs = [], nodes = [];   /* boxes = hedge AABBs {x0, x1, z0, z1} for walking + the camera ray */
    /* 🟫 ground: grass all round, a sandy path floor inside the maze (two tones, painted per vertex) */
    const TH = lv.theme === 'space' || lv.theme === 'ocean' ? lv.theme : 'jungle';
    const gb = new Bld(); gb.skin('soil'); if(TH === 'jungle') gb.add(G.box, L.grass, M(0, -0.12, 0, 0, 0, 0, 240, 0.2, 240));
    else themeGround(TH, gb, L, n, half, rr, pk, rnd);
    if(TH === 'jungle'){ gb.paintV(G.box, (x, y, z) => { const k = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.cos(z * 0.7) * 2) * Math.cos(z * 0.8); return new T.Color(L.path).lerp(new T.Color(L.path2), k * 0.8); }, M(0, -0.01, 0, 0, 0, 0, n * CS + 0.2, 0.02, n * CS + 0.2)); }
    const ground = gb.mesh(null, false); grp.add(ground);
    /* 🌿 hedges = the map's ink lines: segments between posts + a post at every node a hedge touches (one merged mesh = 1 draw call) */
    const hb = new Bld(); hb.skin(TH === 'space' ? 'paint' : TH === 'ocean' ? 'stone' : 'leaf'); const glw = new Bld(), WALL = LAND.has(TH) ? null : themeWalls(TH, hb, glw, L, rr, pk, rnd); const seg = (x, z, sx, sz) => {
      boxes.push({x0: x - sx / 2, x1: x + sx / 2, z0: z - sz / 2, z1: z + sz / 2}); segs.push([x, z, sx > sz]);
      if(WALL) WALL.seg(x, z, sx, sz); };   /* 🌿 jungle: the hedge models stand on these boxes (Maze3DLand, mz-hedge1 + mz-post1) */
    const node = (r, c) => { const h = (rr2, cc) => rr2 >= 0 && rr2 <= n && cc >= 0 && cc < n && hz(rr2, cc), v = (rr2, cc) => cc >= 0 && cc <= n && rr2 >= 0 && rr2 < n && vt(rr2, cc);
      return h(r, c - 1) || h(r, c) || v(r - 1, c) || v(r, c); };
    const hz = (r, c) => r === 0 ? !!(lv.walls[c] & 1) : !!(lv.walls[(r - 1) * n + c] & 4);   /* hedge on the line above row r, column c */
    const vt = (r, c) => c === 0 ? !!(lv.walls[r * n] & 8) : !!(lv.walls[r * n + c - 1] & 2);   /* hedge on the line left of column c, row r */
    const lx = c => -half + c * CS, lz = r => -half + r * CS;
    /* 🪵 c3-mz3b: a brook edge has no hedge (water runs there, Maze3DBoxes); its own solid box until a plank goes down */
    const BK = new Set((lv.brooks || []).map(b => E.brookKey(b.a, b.b)));
    const brookBoxes = (lv.brooks || []).map(b => { const ax = X(b.a % n), az = Z((b.a / n) | 0), bx = X(b.b % n), bz = Z((b.b / n) | 0), mx = (ax + bx) / 2, mz = (az + bz) / 2, w = (WT + 0.62) / 2, l = (CS - WT) / 2;
      const bb = b.ns ? {x0: mx - l, x1: mx + l, z0: mz - w, z1: mz + w} : {x0: mx - w, x1: mx + w, z0: mz - l, z1: mz + l}; boxes.push(bb); return bb; });
    for(let r = 0; r <= n; r++) for(let c = 0; c < n; c++) if(hz(r, c) && !(r > 0 && r < n && BK.has(E.brookKey((r - 1) * n + c, r * n + c)))) seg(lx(c) + CS / 2, lz(r), CS - WT, WT);
    for(let r = 0; r < n; r++) for(let c = 0; c <= n; c++) if(vt(r, c) && !(c > 0 && c < n && BK.has(E.brookKey(r * n + c - 1, r * n + c)))) seg(lx(c), lz(r) + CS / 2, WT, CS - WT);
    for(let r = 0; r <= n; r++) for(let c = 0; c <= n; c++) if(node(r, c)){ const x = lx(c), z = lz(r); nodes.push([r, c, x, z]); boxes.push({x0: x - WT / 2, x1: x + WT / 2, z0: z - WT / 2, z1: z + WT / 2});
      if(WALL) WALL.node(x, z); }
    const J = LAND.dress(TH, {lv, n, half, segs, nodes, walls: !WALL}); grp.add(J.grp);   /* 🌿 c3-mz6 */
    const hedges = WALL ? hb.mesh() : J.walls; grp.add(hedges);
    if(WALL && glw.P.n > 0){ const gm = glw.mesh(new T.MeshBasicMaterial({vertexColors: true}), false); gm.userData.glow = 1; grp.add(gm); }   /* 🚀 glowing seams · 🐠 nothing (glw stays empty) */
    /* 🌴 the jungle all round (taller than the hedges: you see tree tops, never the maze plan) + plants at the foot of the hedges = Maze3DLand (c3-mz6) · 🚀 🐠 their own horizon · a few clouds */
    const tb = new Bld(); tb.skin('leaf'); if(TH !== 'jungle') themeAround(TH, tb, grp, L, half, rr, pk, rnd);
    if(TH !== 'jungle') grp.add(tb.mesh());
    const cb = new Bld(); for(let i = 0; i < (TH === 'space' ? 0 : 9); i++){ const a = rr(0, 6.28), d = rr(20, 70), x = Math.cos(a) * d, z = Math.sin(a) * d, y = rr(26, 34);
      for(let k = 0; k < 3; k++) cb.add(G.ico1, '#FFFFFF', M(x + (k - 1) * 3.2, y + rr(-0.5, 0.8), z + rr(-1, 1), 0, 0, 0, rr(4, 6), rr(2, 3), rr(3.5, 5))); }
    if(TH !== 'space'){ const clouds = cb.mesh(new T.MeshBasicMaterial({vertexColors: true, fog: false, transparent: true, opacity: 0.9}), false);   /* white from below too */ grp.add(clouds); }
    /* 🗼 Keeper Tam's survey towers (Maze3DThings): poles in the cell corners, the ladder on a hedge side, a trap door in the deck */
    const markY = TH === 'ocean' ? L.water + 0.06 : 0.05;
    const towers = lv.towers.map((c, i) => { const x = X(c % n), z = Z((c / n) | 0), t = TG.tower([0, 1, 2, 3].filter(d => !(lv.walls[c] & E.DIRS[d].b)));
      t.mesh.position.set(x, 0, z); grp.add(t.mesh); t.boxes.forEach(b => boxes.push({x0: b.x0 + x, x1: b.x1 + x, z0: b.z0 + z, z1: b.z1 + z, thin: 1}));
      const lamp = TG.glow('#FFD87A', 2.6, 0.5); lamp.position.set(x, UP + Maze3DThings.TOP.lamp, z); grp.add(lamp);
      return {c, i, x, z, mesh: t.mesh, hatch: t.hatch, lx: x + t.foot[0], lz: z + t.foot[1], face: t.face, lamp, ring: TG.ring('compass', x, z, {col: '#FFC845', r: 0.62, y: markY}).show(false)}; });
    /* 🚩 Keeper Tam's flag gate at the goal (its sun, flags and tall light ride above the hedges: you can steer by them too) */
    /* paths from two sides: the gate stands across the corner, so no post is ever in a path */
    const gc = lv.goal, gx = X(gc % n), gz = Z((gc / n) | 0), go = d => !(lv.walls[gc] & E.DIRS[d].b), ns = go(0) || go(2), ew = go(1) || go(3), gt = TG.goal(ns && ew ? ((go(1) && go(2)) || (go(3) && go(0)) ? 1 : -1) * Math.PI / 4 : ew ? Math.PI / 2 : 0), gate = gt.mesh;
    gate.position.set(gx, 0, gz); grp.add(gate); gt.on.light = i => { if(i % 3 === 0) did('put', 'glass', {size: 0.3, often: true, or: 'tap'}); else if(i === 10) did('star', {or: 'success'}); };   /* 💡 the weather lights wake up one by one */
    gt.boxes.forEach(b => boxes.push({x0: b.x0 + gx, x1: b.x1 + gx, z0: b.z0 + gz, z1: b.z1 + gz, thin: 1}));
    /* ⭐ stars: the pool's puffy gold star in a soft glow, over a star mark on the ground */
    const stars = lv.stars.map(c => { const q = TG.star(), x = X(c % n), z = Z((c / n) | 0); q.mesh.position.set(x, 1.0, z); q.glow.position.set(x, 1.0, z); grp.add(q.mesh, q.glow); return {c, mesh: q.mesh, glow: q.glow, ring: TG.ring('halo', x, z, {col: '#FFC845', r: 0.5, y: markY}).show(), got: false, pop: 0}; });
    /* 🟠 your path (dots), seen from a tower + drawn on the result map */
    const dotG = new T.CylinderGeometry(0.11, 0.11, 0.03, 8), dots = new T.InstancedMesh(dotG, new T.MeshBasicMaterial({color: 0xE96A2C}), 1600); dots.count = 0; dots.visible = false; dots.frustumCulled = false; grp.add(dots);
    /* ================= 🪤 c3-mz2: the 2D maze's things, stood up (Keeper Tam's "lessons" in her own wood, brass and iron) ================= */
    const cx = c => X(c % n), cz = c => Z((c / n) | 0), IW = (CS - WT) / 2, w = CS - WT;
    /* 🪨 fallen rocks fill the cell (solid, like a 2D block): chipped boulders with moss (Maze3DThings) */
    if(lv.blocks.length){ lv.blocks.forEach(c => { const x = cx(c), z = cz(c); boxes.push({x0: x - IW, x1: x + IW, z0: z - IW, z1: z + IW, rock: 1}); }); grp.add(TG.rocks(lv.blocks.map(c => [cx(c), cz(c)]))); }
    /* 🚪 locked doors: the pool's door (mz-door1) in its key's colour on every open side of the cell (the cell can't be entered, like 2D) + a beam with a colour sign */
    const doors = lv.doors.map(d => { const x = cx(d.c), z = cz(d.c), col = E.KEY_COLORS[d.k], pm = new T.Group(), bx = [];
      [0, 1, 2, 3].forEach(dir => { if(lv.walls[d.c] & E.DIRS[dir].b) return; const D = E.DIRS[dir], ex = D.dx * CS / 2, ez = D.dy * CS / 2, ns = !D.dx, q = TG.door(col, w);
        const sx = ns ? w : 0.26, sz = ns ? 0.26 : w; bx.push({x0: x + ex - sx / 2, x1: x + ex + sx / 2, z0: z + ez - sz / 2, z1: z + ez + sz / 2, door: d.k});
        q.panel.position.set(ex, 0, ez); q.frame.position.set(x + ex, 0, z + ez); q.panel.rotation.y = q.frame.rotation.y = ns ? 0 : Math.PI / 2; pm.add(q.panel); grp.add(q.frame); });
      pm.position.set(x, 0, z); grp.add(pm); bx.forEach(b => boxes.push(b));
      return {c: d.c, k: d.k, x, z, mesh: pm, boxes: bx, open: false, t: 0}; });
    /* 🔑 keys: the pool's leaf key in its door's colour, a soft glow, a mark on the ground */
    const keys = lv.keys.map(kk => { const col = E.KEY_COLORS[kk.k], q = TG.key(col), x = cx(kk.c), z = cz(kk.c); q.mesh.position.set(x, 1.15, z); q.glow.position.copy(q.mesh.position); grp.add(q.mesh, q.glow);
      return {c: kk.c, k: kk.k, mesh: q.mesh, glow: q.glow, ring: TG.ring('jewel', x, z, {col: col.fill, r: 0.55, y: markY}).show(), got: false, pop: 0}; });
    /* ⛳ checkpoint flags: a post in the cell corner (never in your way) — white cloth until you touch it, then green: traps send you back here */
    const flags = lv.flags.map(c => { const x = cx(c) + 0.82, z = cz(c) + 0.82, f = TG.flag(), mk = col => { const m = new T.Group(); m.add(f.cloth(col)); m.position.set(x, 0, z); m.rotation.y = 2.4; grp.add(m); return m; };
      f.post.position.set(x, 0, z); grp.add(f.post); boxes.push({x0: x - 0.05, x1: x + 0.05, z0: z - 0.05, z1: z + 0.05, thin: 1}); const white = mk('#F4F1E6'), green = mk('#3DB46B'); green.visible = false; return {c, x: cx(c), z: cz(c), white, green, on: false}; });
    /* 🚧 gates: an iron portcullis across a straight corridor under a wooden beam with a warning lamp (green open · blinking amber = about to drop · red shut) */
    const gates = lv.gates.map(g => { const x = cx(g.c), z = cz(g.c), t = TG.gate(g.ns, w), m = t.bars; m.position.set(x, 0, z); t.frame.position.set(x, 0, z); grp.add(m); grp.add(t.frame);
      const lamp = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), new T.MeshBasicMaterial({color: 0x6BD46B})); lamp.position.set(x, t.lampY, z); grp.add(lamp);
      const box = g.ns ? {x0: x - w / 2, x1: x + w / 2, z0: z - 0.1, z1: z + 0.1, gate: 1} : {x0: x - 0.1, x1: x + 0.1, z0: z - w / 2, z1: z + w / 2, gate: 1}; boxes.push(box);
      return {g, x, z, mesh: m, rot: t.rot, lamp, box, y: 0}; });
    /* ⚔️ spikes: a stone pad with 9 holes (one merged mesh) + a bed of spikes per pad that rises, rattles first (the warning) */
    const pb = new Bld(); pb.skin('stone');
    const spikes = lv.spikes.map(sp => { const x = cx(sp.c), z = cz(sp.c), b = new Bld();
      pb.paintV(G.box, (px, py, pz) => new T.Color(L.padLo).lerp(new T.Color(L.pad), 0.7 + 0.3 * Math.sin(px * 3 + pz * 2)), M(x, 0.02, z, 0, 0, 0, 2.1, 0.06, 2.1));
      for(let i = 0; i < 3; i++) for(let j = 0; j < 3; j++){ const ox = (i - 1) * 0.62, oz = (j - 1) * 0.62; pb.add(G.cyl6, '#2E2B27', M(x + ox, 0.05, z + oz, 0, 0, 0, 0.26, 0.02, 0.26));
        b.add(G.cone4, '#D5DCE3', M(ox, 0.32, oz, 0, Math.PI / 4, 0, 0.28, 0.64, 0.28)); b.add(G.cone4, '#C0563A', M(ox, 0.6, oz, 0, Math.PI / 4, 0, 0.09, 0.1, 0.09)); }
      const m = b.mesh(null, false); m.position.set(x, -0.66, z); grp.add(m); return {sp, x, z, mesh: m, y: -0.66}; });
    if(lv.spikes.length) grp.add(pb.mesh(null, false));
    /* 🌿 c3-mz3t: Keeper Tam's covered hedge tunnels — a leafy roof on the hedge tops, vines hanging inside, a wooden beam + a little lamp at each end
       (a roof to push on: 🪶 low gravity bonks you on it, 🙃 gravity flip drops you UP onto it, 🌬️ the wind blows past) — one merged mesh for all */
    const tunAt = new Map(), tunnels = (lv.tunnels || []).map((tu, ti) => { tu.cells.forEach(c => tunAt.set(c, ti));
      const a = tu.cells[0], b2 = tu.cells[tu.cells.length - 1], mx = (cx(a) + cx(b2)) / 2, mz = (cz(a) + cz(b2)) / 2, len = tu.cells.length * CS, ns = tu.ns;
      return {ti, cells: tu.cells, ns, x: mx, z: mz, len, ends: [[cx(a) - (ns ? 0 : CS / 2), cz(a) - (ns ? CS / 2 : 0)], [cx(b2) + (ns ? 0 : CS / 2), cz(b2) + (ns ? CS / 2 : 0)]]}; });
    if(tunnels.length){ grp.add(TG.roofs(tunnels));   /* 🌿 arches + the hedge grown over the top (Maze3DThings) */
      tunnels.forEach(tu => { const lamp = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), new T.MeshBasicMaterial({color: 0xFFE9A0})), gl = TG.glow('#FFE0A0', 0.9, 0.55); lamp.position.set(tu.x, WH - 0.27, tu.z); gl.position.copy(lamp.position); grp.add(lamp, gl); tu.lamp = lamp; }); }
    if(MV) MV.build(lv, {TH, L, X, Z, boxes, grp});   /* 🤸 c3-mz9 */
    try { Bld.bake(new T.Vector3(-0.42, 0.8, 0.44), L.bake[0], L.bake[1]); } catch(e){}
    if(TH === 'ocean') seaFor(lv); if(SEA) SEA.mesh.visible = TH === 'ocean';   /* 🌊 the reef's water (ThreeSea) */
    return {grp, sky: grp.userData.sky || null, J, lands: J ? J.lands : [], tick(){ if(J) J.tick(cam.position); tunnels.forEach(t => { if(t.lod) t.lod(cam.position); }); }, L, n, X, Z, half, boxes, brookBoxes, towers, stars, gate, goal: gt, spikeMark: [TG.loop(1.02, '#FFB020'), TG.loop(1.02, '#FF4A3A')], gx, gz, dots, hedges, doors, keys, flags, gates, spikes, tunnels, tunAt: c => tunAt.has(c) ? tunAt.get(c) : -1, cellOf: (x, z) => { const cx = Math.floor((x + half) / CS), cz = Math.floor((z + half) / CS); return cx < 0 || cz < 0 || cx >= n || cz >= n ? -1 : cz * n + cx; },
      grid: gridOf(boxes, n, half)};
  }
  /* 🧱 boxes by cell (3 × 3 around you is all that can touch) */
  function gridOf(boxes, n, half){ const g = new Map(), add = (k, b) => { let a = g.get(k); if(!a) g.set(k, a = []); if(!a.includes(b)) a.push(b); };
    boxes.forEach(b => { const c0 = Math.floor((b.x0 + half) / CS) - 1, c1 = Math.floor((b.x1 + half) / CS) + 1, r0 = Math.floor((b.z0 + half) / CS) - 1, r1 = Math.floor((b.z1 + half) / CS) + 1;
      for(let r = r0; r <= r1; r++) for(let c = c0; c <= c1; c++) add(r * 1000 + c, b); });
    return (x, z) => g.get(Math.floor((z + half) / CS) * 1000 + Math.floor((x + half) / CS)) || []; }
  function push(x, z, r){ for(let it = 0; it < 3; it++){ let moved = false;
      for(const b of Wd.grid(x, z)){ if(b.off) continue; const cx = Math.max(b.x0, Math.min(b.x1, x)), cz = Math.max(b.z0, Math.min(b.z1, z)), dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if(d2 >= r * r) continue; if(d2 > 1e-8){ const d = Math.sqrt(d2), k = (r - d) / d; x += dx * k; z += dz * k; }
        else { const ox = Math.min(x - b.x0, b.x1 - x), oz = Math.min(z - b.z0, b.z1 - z); if(ox < oz) x = (x - b.x0 < b.x1 - x) ? b.x0 - r : b.x1 + r; else z = (z - b.z0 < b.z1 - z) ? b.z0 - r : b.z1 + r; }
        moved = true; }
      if(!moved) break; }
    return [x, z]; }
  const solid = (x, z, m, cam) => Wd.grid(x, z).some(b => !b.off && !(cam && (b.thin || b.low)) && x > b.x0 - m && x < b.x1 + m && z > b.z0 - m && z < b.z1 + m);

  /* ================= 🚶 a walk ================= */
  function walk(c){
    stop(); SLEEP = false; PAUSED = false;
    const lv = c.lv; Wd = world(lv); scene.add(Wd.grp);
    const L = Wd.L; scene.background = new T.Color(L.sky); scene.fog = new T.Fog(new T.Color(L.fog), 16, 54);
    const A = CH.avatarOf(c.avatar || {}, {main: false, off: false}, CH.baseOf(c.avatar || {}, c.player || o.player || ''));   /* 🧍 c3-mz6: the body the kid picked (3d-base1) in the kid's own clothes (Aowu 18:20) */ scene.add(A.root);
    if(window.RoomMoves && RoomMoves.alive) RoomMoves.alive(CH, A, {name: c.player || o.player});   /* 🧍 mo-64 */
    A.shade = null; try { A.shade = K.blob(A.root, 0.75); } catch(e){}
    const s = lv.start, n = lv.n;
    /* 🧭 c3-mz6: start looking down the LONGEST open path (never at a hedge), one step into it, so the camera has room behind you */
    const run = d => { let c = s, k = 0; while(!(lv.walls[c] & E.DIRS[d].b)){ c = E.stepFrom(n, c, d); if(c < 0) break; k++; } return k; };
    const od = [0, 1, 2, 3].reduce((b, d) => run(d) > run(b) ? d : b, 0), dd = E.DIRS[od], sx = Wd.X(s % n) + dd.dx * 0.7, sz = Wd.Z((s / n) | 0) + dd.dy * 0.7;
    const yaw0 = Math.atan2(-dd.dx, -dd.dy);   /* face the first open way: the camera sits behind (+ yaw back) */
    R = {c, lv, A, t: 0, me: {x: sx, z: sz, yaw: yaw0, face: Math.atan2(dd.dx, dd.dy), speed: 0}, cy: yaw0, cp: -0.08, cd: 2.4, stars: 0, up: null, upT: 0, lookouts: 0, done: false,
      seen: new Set([s]), trail: [[sx, sz]], dotAt: [sx, sz], cell: s, tipT: 0, endT: 0, near: -1, spd: 1,
      keys: [], opened: 0, flag: s, flagsOn: new Set(), hits: 0, hurt: null, inv: 0, lost: '', lockT: -9};   /* 🪤 c3-mz2: keys held · doors opened · last ⛳ · ⚔️ hits · 😵 hurt · safe until */
    see(s); A.root.position.set(sx, 0, sz); A.root.rotation.y = R.me.face; A.baseY = 0; R.lastTw = null;
    if(WV) WV.start(lv);   /* 🌊 from 🔦 Intermediate */
    if(BX) BX.start(lv, Wd);   /* 🧩 boxes + 🪵 brooks */
    if(MV) MV.start();
    placeCam(1, true); drawMini(); watch(true);
    tip(MS.can() ? '🖱️ Mouse = look, ' + KB.walkKeys() + ' = walk, ' + KB.K.label('use') + ' = climb and jump' : UI.keys.has() && !KB.useMouse() ? '⌨️ ' + KB.walkKeys() + ' = walk, ' + KB.K.label('use') + ' = climb and jump' : '🕹️ Stick = walk · 👆 drag = look', 6, true); KB.signs(hud);
    if(window.ThreeLooks && !LKS){ try { LKS = ThreeLooks.make(K); LKS.use(MAZE_LOOK); } catch(e){ console.warn('[maze3d] look', e); } }   /* 🎨 the game's look pick (?look=<id> tries another) */
    const MF = TG.MF && TG.MF(); if(MF) MF.warm(true); if(WV && WV.warm) WV.warm(true); try { K.warm && K.warm([cam]); } catch(e){} if(MF) MF.warm(false); if(WV && WV.warm) WV.warm(false);   /* 🔥 after the look: no shader is built while you walk (3d-warm1) */
    return R;
  }
  function stop(){ SLEEP = true; MS.release(); if(RD) RD.close(true); if(window.HostVoice) HostVoice.hush(); TG.end(); if(R && R.A.shade && R.A.shade.remove) R.A.shade.remove();   /* 🐞 c3-lag1: the kit's shadow list kept every old Avatar (16 MB a maze) */
    if(WV) WV.stop(); if(BX) BX.stop(); if(MV) MV.stop(); if(R){ scene.remove(R.A.root); try { CH.disposeAvatar && CH.disposeAvatar(R.A); } catch(e){} }
    if(Wd){ scene.remove(Wd.grp); if(Wd.J) Wd.J.dispose(); Wd.grp.traverse(x => { if(x.geometry && !x.geometry.userData.keepGeo) x.geometry.dispose(); }); } R = null; Wd = null; hud.classList.remove('up'); climbB.classList.remove('on'); stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; }
  const say = t => { if(R && R.c.on && R.c.on.say) R.c.on.say(t); };
  function tip(t, sec, quiet){ tipEl.textContent = t; tipEl.classList.toggle('off', !t); if(R) R.tipT = sec || 4; if(!quiet && t && window.HostVoice) HostVoice.tam.talk(t); }   /* 🗣️ c3-vo1: the paper notes are Keeper Tam's, so she says them (quiet = the stick help, and Toymaker Tock's lines: he says those himself in Maze3DBoxes) */

  /* ================= 🕹️ input (stick left · drag right = look) ================= */
  const box = () => cv.getBoundingClientRect(); cv.style.touchAction = 'none';
  /* 🕹️ js-1: the shared floating-stick maths (UiKitTouch UI.stickFloat): dead zone, the ring trails a finger past its rim and stays whole on screen */
  const SF = UI.stickFloat({R: 54, box: () => { const r = box(); return {l: 12, t: 12, r: r.width - 12, b: r.height - 28}; }});
  const stickDraw = s => { IN.sm = s.m; IN.sx = s.x; IN.sz = s.y; stickEl.style.left = s.cx + 'px'; stickEl.style.top = s.cy + 'px'; const k = Math.min(1, 46 / (Math.hypot(s.dx, s.dy) || 1)); knob.style.transform = 'translate(' + s.dx * k + 'px,' + s.dy * k + 'px)'; };
  cv.addEventListener('pointerdown', e => {
    if(SLEEP || PAUSED || !R || R.done) return; if(e.pointerType === 'mouse' && MS.can()){ MS.down(e); return; }   /* 🖱️ c3-mz12: no preventDefault here, it would swallow the mousedown that is a key */
    const r = box(), x = e.clientX - r.left, left = x < r.width * 0.45;
    if(left && e.pointerType !== 'mouse' && IN.stick == null){ IN.stick = {id: e.pointerId}; stickDraw(SF.start(x, e.clientY - r.top)); stickEl.classList.add('on'); }
    else if(IN.drag == null) IN.drag = {id: e.pointerId, x: e.clientX, y: e.clientY};
    try { cv.setPointerCapture(e.pointerId); } catch(x2){} e.preventDefault(); });
  cv.addEventListener('pointermove', e => { if(!R) return;
    if(IN.stick && e.pointerId === IN.stick.id){ const r = box(); stickDraw(SF.at(e.clientX - r.left, e.clientY - r.top)); }
    else if(IN.drag && e.pointerId === IN.drag.id){ R.cy -= (e.clientX - IN.drag.x) * 0.0068 * (WV && WV.flipped() ? -1 : 1); R.cp = Math.max(-0.55, Math.min(0.5, R.cp - (e.clientY - IN.drag.y) * 0.005)); IN.drag.x = e.clientX; IN.drag.y = e.clientY; IN.lastDrag = R.t; } });
  const up = e => { if(IN.stick && e.pointerId === IN.stick.id){ IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); } if(IN.drag && e.pointerId === IN.drag.id) IN.drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const letGo = () => { IN.stick = null; IN.drag = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); };   /* js-1: phone turned / left the page = nobody walks on */
  let land0 = innerWidth > innerHeight; addEventListener('blur', letGo); addEventListener('resize', () => { const l = innerWidth > innerHeight; if(l !== land0){ land0 = l; letGo(); } }); document.addEventListener('visibilitychange', () => { if(document.hidden) letGo(); });
  /* ⌨️🖱️ c3-mz12: keys + mouse (Maze3DKeys). KEYS = keys a test holds down (P.test.key) */
  const KEYS = {}, KB = Maze3DKeys, awake = () => !SLEEP && !PAUSED && !!R && !R.done && !(BX && BX.busy()), reading = () => !!(RD && RD.on());
  const MS = KB.mouse({cv, live: () => awake() && !reading(), block: () => SLEEP || PAUSED || !R || R.done || !!(BX && BX.busy() && BX.state().open >= 0), pause: () => { if(!PAUSED && o.pause) o.pause(); },
    took: () => { if(R && R.tipT > 0) R.tipNext = ['🖱️ Esc gives the mouse back', 3, true]; else tip('🖱️ Esc gives the mouse back', 3, true); },
    turn(y, p){ if(WV && WV.flipped()) y = -y; R.cy += y; if(R.py != null) R.py += y; R.cp = Math.max(-0.55, Math.min(0.5, R.cp + p)); }});   /* py too: the picture turns at once, only the slide round a hedge is soft */
  const tap = s => { const b = hud.querySelector(s); if(b) b.click(); return !!b; };
  function press(id){ if(reading() && id !== 'map' && id !== 'watch') return;
    if(id === 'map' || id === 'watch'){ if(RD) RD.open(id); return; } if(id === 'lens'){ tap('.m3-lens.on'); return; } if(id !== 'use') return;
    /* one key for the button you see: open a box, lay a plank, skip a wave, climb, jump, crawl, close Tam's chalkboard */
    if(tap('.m3-act.on') || tap('.m3-alarm.on button')) return; if(R.up) return down(); if(R.near >= 0) return climb(); if(tap('.m3-move.on')) return; tap('.m3-why.on button'); }
  const KH = KB.K.bind({el: cv, live: awake, on(id, dn, e){ if(e && /^mouse/.test(e.type)){ if(reading()){ if(dn) RD.close(); return; } if(!MS.click(e, id, dn)) return; } else if(!dn) return; press(id); }});
  const held = id => KH.held(id) || KB.K.keys(id).some(c => KEYS[c]);
  addEventListener('keydown', e => { if(e.code === 'Escape' && awake() && !reading() && o.pause) setTimeout(() => { if(!PAUSED) o.pause(); }, 0); }, true);   /* after this key press, or the pause card would close with it */
  KB.redo.push(() => KB.signs(hud)); KB.signs(hud);
  climbB.onclick = () => { if(!R || R.done) return; if(R.up) down(); else climb(); };

  /* ================= 🗼 lookout ================= */
  const CLIMB = {sec: 2.4};   /* seconds up or down a tower (you are safe from the first rung) */
  function climb(){ if(!R || R.up || R.near < 0) return; const tw = Wd.towers[R.near]; R.up = {tw, k: 0, dir: 1}; R.lookouts++; R.lastTw = tw; climbB.classList.remove('on');
    IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on');
    for(let c = 0; c < R.lv.n * R.lv.n; c++) R.seen.add(c); drawMini();   /* 🔭 from the deck the whole map is drawn in */
    if(R.c.on && R.c.on.tower) R.c.on.tower(tw.i); }
  function down(){ if(!R || !R.up || R.up.dir < 0) return;
    if(WV && WV.hold()){ if(R.tipT <= 0) tip('⏳ Stay up here until the wave has passed', 2); return; }   /* 🌊 the tower is the only safe place */
    R.up.dir = -1; hud.classList.remove('up'); }

  /* ================= 🚶 moving + 📷 the low camera ================= */
  function moveMe(dt){
    const me = R.me; let ix = 0, iz = 0;
    if(held('left')) ix -= 1; if(held('right')) ix += 1; if(held('go')) iz -= 1; if(held('back')) iz += 1;
    if(IN.stick){ ix = IN.sx; iz = IN.sz; }
    if(WV && WV.flipped()) ix = -ix;   /* 🙃 camera upside down in a tunnel: left on the stick is still left on the screen */
    const l = Math.hypot(ix, iz), mag = IN.stick ? IN.sm : l ? 1 : 0, slow = held('slow'), spd = !l ? 0 : slow ? 1.6 : mag > 0.92 ? 4.4 : 1.4 + mag * 2.6;
    let vx = 0, vz = 0;
    if(l > 0.05 && spd > 0){ const vy = R.py == null ? R.cy : R.py, s = Math.sin(vy), c = Math.cos(vy), fx = ix / Math.max(1, l), fz = iz / Math.max(1, l); vx = (fx * c + fz * s) * spd; vz = (-fx * s + fz * c) * spd; }
    if(R.auto){ const al = Math.hypot(R.auto[0], R.auto[1]) || 1; vx = R.auto[0] / al * 4.4; vz = R.auto[1] / al * 4.4; }   /* tests: walk a world direction */
    if(MV && MV.low()){ const v = Math.hypot(vx, vz), q = v > 0 ? MV.speed(v) / v : 0; vx *= q; vz *= q; }   /* 🐛 crawling */
    me.speed = Math.hypot(vx, vz);
    const steps = Math.max(1, Math.ceil(me.speed * dt / 0.12));   /* small steps: a slow frame never tunnels into a hedge */
    const ox = me.x, oz = me.z;
    for(let k = 0; k < steps; k++){ const p = push(me.x + vx * dt / steps, me.z + vz * dt / steps, 0.3); me.x = p[0]; me.z = p[1]; }
    /* a post, a flag or a ladder in the way: slip round its nearer side, so pushing straight at it never holds you */
    if(me.speed > 1 && Math.hypot(me.x - ox, me.z - oz) < me.speed * dt * 0.3){ const ux = vx / me.speed, uz = vz / me.speed, b = Wd.grid(me.x, me.z).find(q => q.thin && !q.off && me.x + ux * 0.2 > q.x0 - 0.31 && me.x + ux * 0.2 < q.x1 + 0.31 && me.z + uz * 0.2 > q.z0 - 0.31 && me.z + uz * 0.2 < q.z1 + 0.31);
      if(b){ const side = (me.x - (b.x0 + b.x1) / 2) * -uz + (me.z - (b.z0 + b.z1) / 2) * ux >= 0 ? 1 : -1, p = push(me.x - uz * side * 2.2 * dt, me.z + ux * side * 2.2 * dt, 0.3); me.x = p[0]; me.z = p[1]; } }
    R.paced = (R.paced || 0) + Math.hypot(me.x - ox, me.z - oz); if(R.paced > 1.5){ R.paced = 0; footstep(); }
    if(me.speed > 0.05){ me.face += ang(Math.atan2(vx, vz) - me.face) * Math.min(1, dt * 10);
      /* 🎥 auto-follow: walking + no drag for 1.2 s → the camera swings back behind you (never while you walk towards it) */
      const want = me.face + Math.PI, d = ang(want - R.cy); if(R.t - IN.lastDrag > 1.2 && !MS.holds() && Math.abs(d) < 2.2) R.cy += d * Math.min(1, dt * 2.2 * Math.min(1, me.speed / 2.5)); }
    const A = R.A; A.root.position.set(me.x, 0, me.z); A.baseY = 0; A.root.rotation.y = me.face;
    if(!(MV && MV.pose(dt))) try { CH.poseAvatar(A, me.speed > 3.4 ? 'run' : me.speed > 0.05 ? 'walk' : 'idle', R.t, dt); } catch(e){}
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
    const ray = yy => { const sx = Math.sin(yy), sz = Math.cos(yy); let d = 0.1; while(d < want && !solid(hx + sx * (d + 0.05), hz + sz * (d + 0.05), 0.22, 1)) d += 0.05; return d; };
    /* 🎥 c3-mz1 + c3-mz6: a hedge right behind you (a corner, a dead end) → the camera slides round a little (never so far that you look at a wall instead of your path) … */
    let py = R.cy, best = ray(py); if(best < want * 0.7) for(const o of [0.2, -0.2, 0.4, -0.4]){ const d2 = ray(R.cy + o); if(d2 > best + 0.4){ best = d2; py = R.cy + o; if(d2 >= want * 0.85) break; } }
    R.py = snap || R.py == null ? py : R.py + ang(py - R.py) * Math.min(1, dt * 5);
    const vx = Math.sin(R.py), vz = Math.cos(R.py), d = ray(R.py);
    R.cd = snap || d < R.cd ? d : R.cd + (d - R.cd) * Math.min(1, dt * 3);
    /* … and for the rest it rises over your hat (still under the hedge tops) and looks down the path: the hat stays at the bottom edge and never fills a phone (Grade C, fix 2) */
    const lf = R.lost ? 1 : Math.max(0, Math.min(1, (2.15 - R.cd) / 0.85)), roof = [0, 1.1, -1.1, 2.4].some(q => Wd.tunAt(Wd.cellOf(hx + vx * q, hz + vz * q)) >= 0);   /* also just before and just behind a tunnel */ R.lift = snap || R.lift == null ? lf : R.lift + (lf - R.lift) * Math.min(1, dt * 6);
    const k = R.lift * R.lift * (3 - 2 * R.lift), ey = EYE + ((roof ? 1.72 : 2.08) - EYE) * k, ahead = 1.6;
    cam.position.set(hx + vx * R.cd, ey, hz + vz * R.cd);
    const ly = 1.02 + (ey - 0.34 - 1.02) * k + (R.lost ? -0.62 * R.lift : R.cp) * 2.4;
    cam.lookAt(hx - vx * ahead, ly, hz - vz * ahead);
    cam.fov = tall ? 74 : 60; cam.updateProjectionMatrix();
    R.A.root.visible = R.cd > 0.6;
    if(MV) MV.camLow(dt, cam, Math.max(1.2, want));   /* 🐛 */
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
    const U = R.up, tw = U.tw; U.k = Math.max(0, Math.min(1, U.k + dt * U.dir / CLIMB.sec));
    /* 🧗 3 climbing cycles = 6 pulls up the rungs, hand over hand, then a step from the trap door onto the deck */
    const A = R.A, on = U.k < 0.8, c = Math.min(1, U.k / 0.8), tau = c * 4.2, rise = window.MotionFarm ? MotionFarm.climbRise(Math.min(4.2, tau)) / 6 : c, off = Math.max(0, (U.k - 0.8) / 0.2), px = tw.lx + (tw.x - tw.lx) * off, pz = tw.lz + (tw.z - tw.lz) * off;
    { const g = on ? Math.floor(c * 6) : 6; if(g !== U.rung){ if(U.rung != null) did('step', 'wood', {often: true, size: 0.5}); U.rung = g; } }   /* a pull on every rung */
    if(on !== U.on){ U.on = on; try { if(on && window.MotionFarm) CH.act(A, 'travel.climb', 99); else A.once = null; } catch(e){} }
    A.root.position.set(px, (UP + 0.1) * rise, pz); A.baseY = A.root.position.y; R.me.x = tw.x; R.me.z = tw.z; if(on) R.me.face += ang(tw.face - R.me.face) * Math.min(1, dt * 16); else if(U.k < 1) R.me.face += ang(Math.atan2(tw.x - tw.lx, tw.z - tw.lz) - R.me.face) * Math.min(1, dt * 8); A.root.rotation.y = R.me.face;
    const lid = U.k > 0.25 && U.k < 0.97 ? 1 : 0; tw.lid = (tw.lid || 0) + (lid - (tw.lid || 0)) * Math.min(1, dt * 9); tw.hatch.rotation.x = -1.9 * tw.lid;
    try { CH.poseAvatar(A, U.k >= 1 ? 'look' : on ? 'idle' : 'walk', R.t, on ? dt * 4.2 / (0.8 * CLIMB.sec) : dt); } catch(e){}
    if(U.k >= 1 && U.dir > 0 && !hud.classList.contains('up')){ hud.classList.add('up'); climbB.classList.add('on'); climbB.innerHTML = '<big>⬇</big><span>Down</span>'; Wd.dots.visible = true;
      scene.fog.near = 400; scene.fog.far = 900; TG.fx('', [tw.x, UP + 1.1, tw.z], {id: 'mzTop'}); say('🔭 You can see the whole maze! Find the 🚩 flag, then climb down'); }
    if(U.dir < 0){ Wd.dots.visible = false; scene.fog.near = 16; scene.fog.far = 54; }
    lookCam(U.k);
    if(U.k <= 0 && U.dir < 0){ R.up = null; A.once = null; tw.lid = 0; tw.hatch.rotation.x = 0; A.root.position.y = 0; A.baseY = 0; R.me.x = tw.x; R.me.z = tw.z; climbB.innerHTML = '<big>🗼</big><span>Climb</span>'; R.me.x += 0.01; }
    if(U.dir > 0 && (IN.sm > 0.5 || held('go') || held('back')) && U.k >= 1 && R.t - U.t0 > 0.6) down();
    if(U.dir > 0 && U.k >= 1 && U.t0 == null) U.t0 = R.t;
  }
  /* ⭐ stars · 🗼 near a tower · 🚩 the goal */
  function things(dt){
    const me = R.me; if(WV && WV.caught()) return;
    Wd.stars.forEach(s => { if(s.got){ if(s.pop < 1){ s.pop = Math.min(1, s.pop + dt * 2.5); if(TG.MF && TG.MF()) TG.MF().took(s.mesh, s.pop, 1.0); else { s.mesh.scale.setScalar(1 + s.pop * 1.2); s.mesh.position.y = 1.0 + s.pop * 1.4; } s.mesh.rotation.y += dt * 9; if(s.pop >= 1) s.mesh.visible = false; } return; }
      s.mesh.rotation.y += dt * 2.2; s.mesh.position.y = s.glow.position.y = 1.0 + Math.sin(R.t * 2.4 + s.c) * 0.12; s.glow.material.opacity = 0.42 + 0.12 * Math.sin(R.t * 3 + s.c);
      if(!R.hurt && Math.hypot(s.mesh.position.x - me.x, s.mesh.position.z - me.z) < 0.85){ s.got = true; s.glow.visible = false; s.ring.show(false); R.stars++; const at = [s.mesh.position.x, 1.3, s.mesh.position.z]; TG.fx('born', at, {u: 1.1, ramp: 'light', id: 'mzStar'}); TG.fx('cheer', at, {u: 0.34, ramp: 'light', noring: 1, id: 'skip'}); if(R.c.on && R.c.on.star) R.c.on.star(R.stars); } });
    Wd.towers.forEach(tw => { tw.lamp.material.opacity = 0.42 + 0.14 * Math.sin(R.t * 3 + tw.i); });
    let near = -1; Wd.towers.forEach((tw, i) => { if(Math.hypot(tw.x - me.x, tw.z - me.z) < 0.95) near = i; });
    if(near !== R.near){ if(Wd.towers[R.near]) Wd.towers[R.near].ring.show(false); if(Wd.towers[near]) Wd.towers[near].ring.show(); R.near = near; if(!R.up){ climbB.classList.toggle('on', near >= 0); if(near >= 0){ climbB.innerHTML = '<big>🗼</big><span>Climb</span>'; tip('🗼 A survey tower! Tap Climb', 4); } } }
    if(!R.done && Math.hypot(Wd.gx - me.x, Wd.gz - me.z) < 0.9){ R.done = true; TG.fx('cheer', [Wd.gx, 1.2, Wd.gz], {u: 0.8, col: '#FFC845', id: 'mzGoal'}); TG.fx('firework', [Wd.gx, 5.6, Wd.gz], {u: 1.2, col: '#E0473A', delay: 0.35, id: 'skip'}); R.endT = 0; R.endYaw = Math.atan2(me.x - Wd.gx, me.z - Wd.gz); climbB.classList.remove('on'); stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; }
  }
  /* ================= 🪤 c3-mz2: keys · doors · ⛳ flags · 🚧 gates · ⚔️ spikes ================= */
  const sound = k => { try { window.UISound && UISound.play(k); } catch(e){} };
  const did = (...a) => { try { window.UISound && UISound.did && UISound.did(...a); } catch(e){} };
  const footstep = () => { const k = R.lv.theme; if(k === 'space') did('step', 'stone', {often: true, size: 0.3}); else if(k === 'ocean') did('step', 'sand', {often: true, size: 0.4}); else did('step', 'grass', {often: true, size: 0.3}); };
  const on = (k, v) => { if(R.c.on && R.c.on[k]) R.c.on[k](v); };
  function traps(dt){
    const me = R.me, t = R.t, safe = R.up || R.done || R.hurt || t < R.inv || (WV && WV.caught());
    Wd.spikes.forEach(s => { const up = E.spikeUp(s.sp, t), soon = !up && E.spikeSoon(s.sp, t), want = up ? 0 : soon ? -0.44 : -0.66;
      s.y += (want - s.y) * Math.min(1, dt * (up ? 24 : 7)); s.mesh.position.y = s.y + (soon ? Math.sin(t * 70) * 0.02 : 0);
      if(up && !s.was && Math.hypot(me.x - s.x, me.z - s.z) < 5) did('hit', 'metal', {size: 0.2, often: true}); if(up && !s.was && Math.hypot(me.x - s.x, me.z - s.z) < 9) TG.fx('puff', [s.x, 0.1, s.z], {u: 0.9, ramp: 'sand', id: 'mzSpike'}); s.was = up; if(!safe && s.y > -0.3 && Math.abs(me.x - s.x) < 1.18 && Math.abs(me.z - s.z) < 1.18) hurt('⚔️ Spikes!'); });
    { let b = null, bd = 9; Wd.spikes.forEach(s => { const d = Math.hypot(me.x - s.x, me.z - s.z); if(d < bd){ bd = d; b = s; } });   /* ⚠️ the nearest spike pad wears a warning mark: amber = about to rise, red = up */
      const st = !b ? -1 : E.spikeUp(b.sp, t) ? 1 : E.spikeSoon(b.sp, t) ? 0 : -1; Wd.spikeMark.forEach((m, i) => { if(i === st) m.at(b.x, 0.09, b.z).show(); else m.show(false); }); }
    Wd.gates.forEach(g => { const shut = E.gateShut(g.g, t), soon = !shut && E.gateSoon(g.g, t);
      g.y += ((shut ? 0 : 2.0) - g.y) * Math.min(1, dt * (shut ? 16 : 3.5)); g.mesh.position.y = g.y; g.mesh.rotation.y = g.rot + (soon ? Math.sin(t * 60) * 0.008 : 0); if(shut && !g.was && Math.hypot(me.x - g.x, me.z - g.z) < 6) did('land', 'metal', {size: 0.4, often: true, delay: 0.1}); if(shut && !g.was && Math.hypot(me.x - g.x, me.z - g.z) < 10) TG.fx('puff', [g.x, 0.12, g.z], {u: 1, ramp: 'sand', delay: 0.12, id: 'mzGate'}); g.was = shut;
      g.box.off = g.y > 1.15; g.lamp.material.color.setHex(shut ? 0xE0473A : soon ? (Math.sin(t * 22) > 0 ? 0xFFB347 : 0x5A3A12) : 0x6BD46B); });
    Wd.doors.forEach(d => { if(d.open){ if(d.t < 1){ d.t = Math.min(1, d.t + dt * 1.3); d.mesh.position.y = -2.2 * d.t * d.t; if(d.t >= 1) d.mesh.visible = false; } return; }
      if(R.up || R.done || !d.boxes.some(b => Math.pow(Math.max(b.x0 - me.x, 0, me.x - b.x1), 2) + Math.pow(Math.max(b.z0 - me.z, 0, me.z - b.z1), 2) < 0.3)) return;
      if(R.keys.includes(d.k)){ d.open = true; d.boxes.forEach(b => { b.off = true; }); R.keys = R.keys.filter(k => k !== d.k); R.opened++; if(!(UISound.sfx && UISound.sfx('door.open', {or: 'unlock'}))) UISound.sfx || sound('unlock'); TG.fx('born', [d.boxes[0].x0 / 2 + d.boxes[0].x1 / 2, 1.1, d.boxes[0].z0 / 2 + d.boxes[0].z1 / 2], {u: 1.6, col: E.KEY_COLORS[d.k].fill, id: 'mzDoor'}); say('🔓 Door opened!'); on('key', R.keys.slice()); }
      else if(t - R.lockT > 2.5){ R.lockT = t; sound('error'); tip('🔒 Locked! Find the ' + E.KEY_COLORS[d.k].name + ' 🔑 first', 3); } });
    Wd.keys.forEach(k => { if(k.got){ if(k.pop < 1){ k.pop = Math.min(1, k.pop + dt * 2.5); if(TG.MF && TG.MF()) TG.MF().took(k.mesh, k.pop, 1.15); else { k.mesh.scale.setScalar(1 + k.pop); k.mesh.position.y = 1.15 + k.pop * 1.4; } k.glow.visible = false; if(k.pop >= 1) k.mesh.visible = false; } return; }
      k.mesh.rotation.y += dt * 2.4; k.mesh.position.y = 1.15 + Math.sin(t * 2.6 + k.c) * 0.12; k.glow.position.y = k.mesh.position.y; k.glow.material.opacity = 0.42 + 0.12 * Math.sin(t * 4);
      if(!R.up && !R.hurt && Math.hypot(k.mesh.position.x - me.x, k.mesh.position.z - me.z) < 0.9){ k.got = true; k.ring.show(false); R.keys.push(k.k); { const at = [k.mesh.position.x, 1.3, k.mesh.position.z], col = E.KEY_COLORS[k.k].fill; TG.fx('born', at, {u: 1.2, col, id: 'mzKey'}); TG.fx('cheer', at, {u: 0.36, col, noring: 1, id: 'skip'}); } if(!(UISound.sfx && UISound.sfx('metal.tap', {or: 'success'}))) UISound.sfx || sound('success'); say('🔑 Got the ' + E.KEY_COLORS[k.k].name + ' key!'); on('key', R.keys.slice()); R.cheer = 0.6; } });
    Wd.flags.forEach(f => { if(f.on || R.up || R.hurt || Math.hypot(f.x - me.x, f.z - me.z) > 1.1) return;
      f.on = true; R.flag = f.c; R.flagsOn.add(f.c); f.white.visible = false; f.green.visible = true; TG.fx('cheer', [f.x + 0.82, 1.8, f.z + 0.82], {u: 0.3, col: '#3DB46B', noring: 1, id: 'mzFlag'}); did('open', 'soft', {or: 'drop'}); say('⛳ Checkpoint! A trap sends you back here'); R.cheer = 0.6; drawMini(); });
  }
  /* 😵 a trap got you: squash + stars, then back to your last ⛳ (or the start) — 💀 Hardcore: the walk ends */
  function hurt(why){ if(R.lv.L.hardcore){ lose(why); return; }
    R.hurt = {t: 0, why}; R.hits++; TG.fx('', [R.me.x, 0.95, R.me.z], {id: 'mzHurt'}); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); did('hit', 'soft', {size: 0.5}); did('no', {delay: 0.2, or: 'error'}); on('hurt', R.hits); }
  function hurtTick(dt){ const H = R.hurt, A = R.A; H.t += dt; const k = Math.min(1, H.t / 0.18), back = H.t > 0.55 ? Math.min(1, (H.t - 0.55) / 0.2) : 0, sq = k * (1 - back);
    A.root.scale.set(1 + 0.14 * sq, 1 - 0.27 * sq, 1 + 0.14 * sq); A.root.rotation.z = Math.sin(H.t * 22) * 0.16 * (1 - back) * Math.min(1, H.t * 8); try { CH.poseAvatar(A, 'crouch', R.t, dt); } catch(e){}   /* a duck and a wobble, never a flat lump */
    placeCam(dt);
    if(H.t >= 0.8){ A.root.rotation.z = 0; const c = R.flag, n = R.lv.n; R.me.x = Wd.X(c % n); R.me.z = Wd.Z((c / n) | 0); A.root.scale.set(1, 1, 1); A.root.position.set(R.me.x, 0, R.me.z);
      R.hurt = null; R.inv = R.t + 1.5; R.cell = c; placeCam(1, true); drawMini(); say(H.why + (c === R.lv.start ? ' Back to the start!' : ' Back to your ⛳!')); } }
  /* 🌊 caught by a wave: Keeper Tam pulls you back to the foot of your last 🗼 tower (none climbed yet: your ⛳ / the start) */
  function backToTower(msg){ const n = R.lv.n, tw = R.lastTw, c = tw ? tw.c : R.flag, A = R.A;
    R.me.x = tw ? tw.x + 0.01 : Wd.X(c % n); R.me.z = tw ? tw.z : Wd.Z((c / n) | 0); A.root.position.set(R.me.x, 0, R.me.z); A.root.rotation.z = 0; A.root.scale.set(1, 1, 1); A.root.visible = true;
    R.cell = c; R.inv = R.t + 1.5; placeCam(1, true); drawMini(); say(msg); }
  function lose(why){ if(window.RoomMoves && RoomMoves.alive) RoomMoves.alive(CH, R.A, null); if(CH.setIdle) CH.setIdle(R.A, null);   /* 🧍 mo-64: 'idle' = lying on your back here, so no stand and no little moves */
    R.done = true; R.lost = why; R.endT = 0; climbB.classList.remove('on'); stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; did('hit', 'soft', {size: 0.6, or: 'bump'}); }
  function endTick(dt){ R.endT += dt; const A = R.A, me = R.me;
    A.root.rotation.y += ang(R.cy - A.root.rotation.y) * Math.min(1, dt * (R.lost ? 14 : 6));   /* turn to the camera, cheer (💀 out: lies down on the path, on your back) */
    if(R.lost){ const k = Math.min(1, Math.max(0, R.endT - 0.12) / 0.4), e = k * k * (3 - 2 * k), y = A.root.rotation.y; A.root.scale.set(1, 1, 1); A.root.rotation.order = 'YXZ'; A.root.rotation.z = 0; A.root.rotation.x = -Math.PI / 2 * e;
      A.root.position.set(me.x + Math.sin(y) * 0.45 * e, 0, me.z + Math.cos(y) * 0.45 * e); A.baseY = 0.12 * e; if(A.shade){ A.shade.size = [0.75, 0.75 + 0.85 * e]; A.shade.o = {yaw: 1, at: {x: 0, y: 0.72 * e, z: 0}}; } try { CH.poseAvatar(A, 'idle', R.t + R.endT, dt); } catch(x){} }   /* poseAvatar puts the root on baseY: the back of the head rests on the path */
    else try { CH.poseAvatar(A, R.endT < 1.6 ? 'jump' : 'wave', R.t + R.endT, dt); } catch(e){}
    if(!R.lost && R.endYaw != null) R.cy += ang(R.endYaw - R.cy) * Math.min(1, dt * 4);   /* 🚩 c3-mz10: you stand in front of the round gate, its sun over your head */
    placeCam(dt); if(!R.lost){ const k = Math.min(1, R.endT / 0.8), e = k * k * (3 - 2 * k); cam.rotateX(0.2 * e); cam.fov += 5 * e; cam.updateProjectionMatrix(); }
    if(R.endT > (R.lost ? 1.4 : 2.8) && !R.sent){ R.sent = true; const ws = WV ? WV.sum() : {waves: 0, caught: 0, ids: [], wait: 0};
      const sum = {lands: Wd.lands, secs: Math.max(1, Math.round(R.t - ws.wait)), t: R.t, waves: ws.waves, caught: ws.caught, waveIds: ws.ids, wait: ws.wait, stars: R.stars, of: R.lv.stars.length, lookouts: R.lookouts, trail: R.trail.slice(),
        keys: R.opened, hits: R.hits, lost: R.lost || '', puzzles: BX ? BX.sum() : null, moves: MV ? MV.sum() : null};
      if(R.c.on && R.c.on.goal) R.c.on.goal(sum); } }
  /* ⌚ watch: time · 🌤 calm (waves come from 🔦 Intermediate, c3-mz3) · c3-mz9: the lights = the stars your time is still good for */
  function watch(force){ const s = Math.floor(R.t), txt = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'), tEl = q('.m3-time'); if(tEl.textContent !== txt || force) tEl.textContent = txt;
    const n = R.done ? R.lit : E.rating(R.lv, R.t - (WV ? WV.sum().wait : 0)); if(force || n !== R.lit){ R.lit = n; hud.querySelectorAll('.m3-dots i').forEach((d, i) => d.classList.toggle('off', i >= n)); } }
  function drawMini(cv){ if(!R) return; drawMap(cv || mapCv, R.lv, {lands: Wd.lands, seen: R.seen, me: {x: R.me.x, z: R.me.z, yaw: R.me.face}, stars: R.lv.stars.filter((c, i) => !Wd.stars[i].got),
    keys: R.lv.keys.filter((k, i) => !Wd.keys[i].got), doors: R.lv.doors.filter((d, i) => !Wd.doors[i].open), flagsOn: R.flagsOn,
    laid: BX ? BX.laid() : [], opened: BX ? BX.opened() : []}); }
  let mapT = 0;
  /* 🔍 c3-mz9: tap the map or the watch to read it big; the maze holds still, the clock ticks */
  const RD = window.Maze3DRead ? Maze3DRead.make({hud, E, R: () => R, draw: c => drawMini(c), wave: () => WV && E.wavesOn(R.lv) ? WV.state() : null, wait: () => WV ? WV.sum().wait : 0, stopInput: letGo,
    awake: () => !SLEEP && !!R && !PAUSED, live: () => !SLEEP && !!R && !PAUSED && !R.done && !R.hurt && !(BX && BX.busy()) && !(WV && WV.caught())}) : null;

  /* ================= 🔁 frame ================= */
  K.loop((rdt) => { MS.step(rdt);
    if(SLEEP || !R) return; const read = RD && RD.on() && !PAUSED; if(read){ R.t += Math.min(0.05, rdt) * (P.speed || 1); mapT -= rdt; if(mapT <= 0){ mapT = 0.2; watch(); RD.tick(); } }
    const dt = PAUSED || read ? 0 : Math.min(0.05, rdt) * (P.speed || 1);
    if(dt > 0){ if(!R.done) R.t += dt;
      const busy = !R.done && BX && BX.busy();   /* 🧩 a box card open / a plank going down: the maze holds still (traps + waves wait), the ⌚ clock ticks */
      if(!busy){ traps(dt);   /* first: a gate that drops this frame is solid before you + the camera move (the camera never ends inside it) */
        if(WV) WV.tick(dt); }   /* 🌊 the wheel (may climb you up a tower, or catch you) */
      if(R.done) endTick(dt); else if(busy) BX.busyTick(dt); else if(WV && WV.caught()) WV.caughtTick(dt); else if(R.up) upTick(dt); else if(R.hurt) hurtTick(dt); else if(MV && MV.busy()) MV.busyTick(dt); else { moveMe(dt); placeCam(dt);
        if(R.t < R.inv) R.A.root.visible = R.A.root.visible && Math.floor(R.t * 10) % 2 === 0; }   /* blink while safe after a trap */
      if(MV && R) MV.tick(dt);
      things(dt); if(BX && R && !busy) BX.tick(dt); else if(BX && R) BX.tick(0);
      if(R.tipT > 0){ R.tipT -= dt; if(R.tipT <= 0){ if(R.tipNext){ tip(...R.tipNext); R.tipNext = null; } else tipEl.classList.add('off'); } }
      mapT -= dt; if(mapT <= 0){ mapT = 0.2; drawMini(); watch(); }
      if(WV && R) WV.post(dt); }   /* 🌍 shake · 🙃 tilt · 🌫️ fog wall, after the camera is placed */
    else if(!R.up && !(MV && MV.busy())) placeCam(0);
    if(R){ TG.frame(dt); Wd.goal.tick(R.t + (R.lost ? 0 : R.endT || 0), R.done && !R.lost ? R.endT : -1, R.up ? 99 : Math.hypot(Wd.gx - R.me.x, Wd.gz - R.me.z)); Wd.flags.forEach(f => { if(Math.hypot(f.x - R.me.x, f.z - R.me.z) < 14) (f.on ? f.green : f.white).children[0].userData.wave(R.t + f.c); });   /* 🚩 the gate lives, cloths wave · marks + effects move with the walk */
      const sk = dt > 0 && TG.shake(); if(sk && (sk.x || sk.y)){ cam.translateX(sk.x); cam.translateY(sk.y); } }
    Wd.tick();   /* 🌿 full models near you, light ones far away */
    if(Wd.sky) Wd.sky.position.copy(cam.position);   /* 🌌 stars + Earth ride with you (never reached) */
    if(SEA && SEA.mesh.visible) SEA.W.step(performance.now() / 1000, cam);   /* 🌊 */
    K.render(cam);
  });

  const P = {K, walk, stop, drawMap, note(t, sec, later){ if(!R || SLEEP) return false; if(later && R.tipT > 0) R.tipNext = [t, sec]; else tip(t, sec || 3.5); return true; }, mouse: MS, pause(on){ PAUSED = !!on; if(on){ MS.release(); IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); } },
    state(){ if(!R) return null; return {t: R.t, stars: R.stars, of: R.lv.stars.length, up: !!R.up, upK: R.up ? R.up.k : 0, done: R.done, lookouts: R.lookouts, near: R.near,
      me: {x: R.me.x, z: R.me.z, yaw: R.cy, face: R.me.face, cell: R.cell}, cam: {x: cam.position.x, y: cam.position.y, z: cam.position.z, d: R.cd}, trail: R.trail.length,
      keys: R.keys.slice(), opened: R.opened, hits: R.hits, hurt: !!R.hurt, flag: R.flag, lost: R.lost, inv: R.t < R.inv, wave: WV ? WV.state() : null, boxes: BX ? BX.state() : null}; },
    test: {ch: CH, read: RD,
      toCell(c, yaw){ const n = R.lv.n; R.me.x = Wd.X(c % n); R.me.z = Wd.Z((c / n) | 0); if(yaw != null){ R.cy = yaw; R.me.face = yaw + Math.PI; } R.cell = c; see(c); placeCam(1, true); drawMini(); },
      climb, down, speed(k){ P.speed = k; }, look(yaw, pitch){ if(yaw != null) R.cy = yaw; if(pitch != null) R.cp = pitch; IN.lastDrag = R.t; placeCam(1, true); },
      key(code, on){ KEYS[code] = on ? 1 : 0; }, at(x, z){ R.me.x = x; R.me.z = z; }, safe(sec){ R.inv = R.t + sec; }, auto(dx, dz){ R.auto = dx == null ? null : [dx, dz]; }, solid: (x, z, m) => solid(x, z, m || 0), waves: WV ? WV.test : null, boxes: BX ? BX.test : null, moves: MV, R: () => R, W: () => Wd, cam: () => cam}};
  return P;
}
window.Maze3DView = {version: 'c3-mz6', boot, drawMap, CS, WH, EYE};
})();
