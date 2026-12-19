
/* 🏠 NogBarn.open(host, o) → B   (o = {av, onPick(id), onBag(), onReady(B), onFail(err)})
     B.show(items, state)   items = the Club House rack list (every club / set / disc / ball + the 🐾 hook), state = {bag, seen, owned, bagK, sortK, prog(c) → {pct, txt}}
     B.room(k, sortK)       '' = all 3 rooms · 'club' | 'disc' | 'ball' → the camera glides into that room (sortK = that kind's hooks get the gold line)
     B.pop(id)              the hook you just unwrapped hops · B.pause() · B.resume() · B.state → {room, ready, tags: [{id, x, y, text}]}
   The same 3D room for the look test (?barn=1 on a lab page) and the game. No WebGL / boot fails → onFail → the Club House keeps its 2D rack. */
(function(){
'use strict';
let B = null;
const W = 3.6, D = 3.6, GAP = 0.16, X = [-W - GAP, 0, W + GAP], TW = W * 3 + GAP * 2, FY = 0.04, BZ = -D / 2, ROOMS = ['club', 'disc', 'ball'];
const SIGNS = [['⛳ CLUBS', '#3E8E4A'], ['🥏 DISCS', '#D9873A'], ['⚽ BALLS', '#2F6FD0']];
/* where each hook sits: golf room = 9 pegs on the club rack (5 earned clubs · 3 sets · 🐾 the empty hook) · disc room = 3 tin pegs · ball room = 4 little stands in front of the shelf */
const SPOT = {blast: [0, 0], eagle: [0, 1], spin: [0, 2], hay: [0, 3], sure: [0, 4], bronze: [0, 5], silver: [0, 6], gold: [0, 7], paw: [0, 8], apple: [1, 0], blossom: [1, 1], honey: [1, 2], egg: [2, 0], stash: [2, 1], star: [2, 2], rosette: [2, 3]};
const CLUB_OF = {blast: 'driver', eagle: 'wood', spin: 'iron', hay: 'wedge', sure: 'putter'};
const CODE = {driver: 'gf-driver1', wood: 'gf-wood1', iron: 'gf-iron1', wedge: 'gf-wedge1', putter: 'gf-putter1'};
function spotXYZ(id){ const s = SPOT[id]; if(!s) return null; const [r, i] = s, x0 = X[r];
  if(r === 0) return [x0 - 1.52 + i * 0.38, FY + 0.84, BZ + 0.3];
  if(r === 1) return [x0 - 0.75 + i * 0.75, FY + 1.42, BZ + 0.2];
  return [x0 - 1.35 + i * 0.55, FY + 0.66, BZ + 0.95]; }

function open(host, o){ o = o || {};
  if(B && B.K && B.api){ B.o = o; host.appendChild(B.el); B.live = true; B.items = []; B.st = null; try { B.K.resume(); } catch(e){} setTimeout(() => { if(B && B.o === o && o.onReady) o.onReady(B.api); }, 0); return B.api; }   /* 🔁 the barn is built ONCE per page: reopening the Club House re-uses it (one WebGL canvas, no second boot) */
  close(true);
  const el = document.createElement('div'); el.className = 'nb'; el.innerHTML = '<canvas class="nb-gl"></canvas><div class="nb-tags"></div><button class="nb-plain" data-sound="pop" hidden></button><div class="nb-arrows"><button data-d="-1" aria-label="Room to the left">‹</button><button data-d="1" aria-label="Room to the right">›</button></div>';
  host.appendChild(el);
  B = {o, el, ready: false, room: '', sortK: '', items: [], st: null, hooks: {}, tagEls: {}, live: true, K: null};
  const api = {show: (items, st) => show(items, st), room: (k, s) => room(k, s), pop: id => pop(id), pause: () => { if(B && B.K){ B.live = false; B.K.pause(); } }, resume: () => { if(B && B.K){ B.live = true; B.K.resume(); } },
    get state(){ return B && {room: B.room, sortK: B.sortK, ready: B.ready, tags: Object.keys(B.tagEls).filter(id => !B.tagEls[id].classList.contains('hide')).map(id => { const t = B.tagEls[id]; return {id, x: parseFloat(t.style.left), y: parseFloat(t.style.top), text: t.textContent}; })}; },
    at: id => { if(!B || !B.cam || !B.hooks[id]) return null; const v = B.hooks[id].g.position.clone().project(B.cam), r = B.el.getBoundingClientRect(); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height}; },   /* 🧪 where a hook is on screen (tests tap it) */
    close: hard => close(hard)};
  B.api = api;
  el.querySelectorAll('.nb-arrows button').forEach(b => b.onclick = () => { const i = ROOMS.indexOf(B.room), n = i < 0 ? (+b.dataset.d > 0 ? 0 : 2) : i + +b.dataset.d; if(n >= 0 && n < 3 && o.onRoom) o.onRoom(ROOMS[n]); });
  if(!window.ThreeKit || !window.ThreeCozy || !window.ThreeProps){ setTimeout(() => o.onFail && o.onFail(new Error('3D kit missing')), 0); return api; }
  const me = B;
  ThreeKit.boot({canvas: el.querySelector('canvas'), root: el, store: 'nogbarn', kind: ['🏠', 'Opening Grandpa Knot’s barn', 'bob'], kindKey: 'nogbarn3d', page: 'Nogshot', meter: false, props: ['gf', 'fm']})
    .then(K => { if(B !== me){ try { K.pause(); } catch(e){} return; } try { build(K); } catch(e){ console.error('[barn]', e); if(o.onFail) o.onFail(e); } }, e => { if(B === me && o.onFail) o.onFail(e); });
  return api; }

/* close() = park it (paused, out of the page, kept for the next visit) · close(true) = throw it away */
function close(hard){ if(!B) return; const b = B; try { if(b.K){ b.live = false; b.K.pause(); } } catch(e){} b.el.remove(); if(hard || !b.K) B = null; }

/* ================= 🧱 the barn: 3 rooms (made once) ================= */
function build(K){ const {T, scene, Bld, G, M} = K; B.K = K; K.preset('softcel', 'high', {bake: 0.7});
  const CH = ThreeChibi.make(K), PR = ThreeProps.make(K), CZ = ThreeCozy.make(K), P = CZ.palette('peach');
  Object.assign(P, {wall: '#E9C9A0', cut: '#F6E2C2', trim: '#8E5A2A', floor: ['#B57A42', '#A86E3A'], wood: '#7A4A2A', base: '#E8D6B8'});   /* 🪵 a barn: warm planks, not a pink bedroom */
  const rb = (w, h, d, r, op) => CZ.rbox(w, h, d, r, op), sh = new Bld();
  scene.add(CZ.base(sh, TW + 0.5, D + 0.5, P));
  for(let i = 0; i < Math.round(TW / 0.5); i++) sh.add(rb(0.49, 0.06, D, 0.012, {seg: 1}), P.floor[i % 2], M(-TW / 2 + 0.25 + i * 0.5, 0.01, 0));
  sh.add(rb(TW, 2.8, 0.16, 0.05), P.wall, M(0, 1.4, BZ - 0.08)); sh.add(rb(0.16, 2.8, D, 0.05), P.wall, M(-TW / 2 - 0.08, 1.4, 0));
  sh.add(rb(TW + 0.06, 0.12, 0.26, 0.05), P.trim, M(0, 2.84, BZ - 0.06)); sh.add(rb(0.26, 0.12, D + 0.06, 0.05), P.trim, M(-TW / 2 - 0.06, 2.84, 0));
  [X[0] + W / 2 + GAP / 2, X[1] + W / 2 + GAP / 2].forEach(x => { sh.add(rb(0.16, 2.2, 1.1, 0.05), P.wall, M(x, 1.1, BZ + 0.55)); sh.add(rb(0.16, 2.2, 1.0, 0.05), P.wall, M(x, 1.1, D / 2 - 0.5)); sh.add(rb(0.18, 0.5, D, 0.05), P.wall, M(x, 2.25, 0)); sh.add(rb(0.26, 0.1, D, 0.04), P.trim, M(x, 2.53, 0)); });   /* doorways */
  X.forEach(x => { sh.add(rb(W - 0.1, 0.12, 0.03, 0.014, {seg: 1}), P.cut, M(x, 0.1, BZ + 0.02)); for(let k = 0; k < 7; k++) sh.add(rb(0.05, 2.7, 0.03, 0.01, {seg: 1}), P.trim, M(x - W / 2 + 0.3 + k * 0.5, 1.4, BZ + 0.015)); });   /* skirting + barn battens */
  const shell = sh.mesh(); shell.userData.cozy = 'top'; scene.add(shell);
  const put = (code, op, x, y, z, ry, s) => { const g = PR.make(code, op || {}); g.position.set(x, FY + (y || 0), z); g.rotation.y = ry || 0; if(s) g.scale.setScalar(s); scene.add(g); return g; };
  const b = new Bld();
  /* room signs over each room (painted boards) */
  X.forEach((x, i) => { b.add(rb(1.2, 0.42, 0.06, 0.04), P.wood, M(x, 2.5, BZ + 0.06)); const cv = document.createElement('canvas'); cv.width = 512; cv.height = 146; const g = cv.getContext('2d'); g.fillStyle = SIGNS[i][1]; g.fillRect(0, 0, 512, 146);
    g.font = '700 84px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFF4D6'; g.strokeStyle = '#2A1A0E'; g.lineWidth = 8; g.strokeText(SIGNS[i][0], 256, 78); g.fillText(SIGNS[i][0], 256, 78);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const pl = new T.Mesh(new T.PlaneGeometry(1.05, 0.3), new T.MeshBasicMaterial({map: tx})); pl.position.set(x, 2.5, BZ + 0.095); pl.userData.cozy = 'skip'; pl.userData.ink = false; scene.add(pl); });
  /* ⛳ the club rack: a long peg board, 9 brass pegs */
  b.add(rb(3.5, 0.14, 0.16, 0.04), P.wood, M(X[0], 1.92, BZ + 0.12)); for(let i = 0; i < 9; i++) b.add(G.cyl8, '#C9A14A', M(X[0] - 1.52 + i * 0.38, 1.92, BZ + 0.24, Math.PI / 2, 0, 0, 0.045, 0.16, 0.045));
  put('fm-bench1', {}, X[0] - 1.25, 0, D / 2 - 0.95, 0.5, 0.85); put('gf-haybale1', {}, X[0] + 0.2, 0, D / 2 - 0.55, -0.3, 0.42);
  B.bag = put('gf-bag1', {look: '', bag: {}}, X[0] - 0.35, 0, 0.45, -0.35);
  /* 🥏 tin pegs + the picnic basket (= the disc bag) + a practice chain catcher */
  b.add(rb(2.4, 0.14, 0.16, 0.04), P.wood, M(X[1], 1.86, BZ + 0.12)); for(let i = 0; i < 3; i++) b.add(G.cyl8, '#C9A14A', M(X[1] - 0.75 + i * 0.75, 1.86, BZ + 0.24, Math.PI / 2, 0, 0, 0.045, 0.16, 0.045));
  B.picnic = put('gf-picnic1', {discs: ['pie', 'plate', 'lid']}, X[1] + 0.35, 0, 0.35, -0.3);
  put('gf-chainbasket1', {}, X[1] - 1.1, 0, 0.55, 0.3, 0.72); put('fm-basket1', {fill: 'mix'}, X[1] + 1.25, 0, D / 2 - 0.7, 0.4);
  /* ⚽ the ball shelf (spare balls in egg cups) + the egg basket (= the ball bag) + the kick ball's stand */
  for(let s = 0; s < 3; s++){ b.add(rb(2.2, 0.08, 0.34, 0.03), P.wood, M(X[2] - 0.2, 1.0 + s * 0.45, BZ + 0.2)); for(let i = 0; i < 7; i++){ b.add(G.cyl8, '#C9A46A', M(X[2] - 1.1 + i * 0.3, 1.07 + s * 0.45, BZ + 0.22, 0, 0, 0, 0.05, 0.04, 0.05)); b.add(G.ico1, '#FFFFFF', M(X[2] - 1.1 + i * 0.3, 1.14 + s * 0.45, BZ + 0.22, 0, 0, 0, 0.085)); } }
  [0, 1].forEach(k => b.add(rb(0.08, 1.95, 0.3, 0.03), P.wood, M(X[2] - 1.36 + k * 2.32, 0.98, BZ + 0.2)));
  B.eggs = put('gf-eggbasket1', {n: 24}, X[2] + 1.25, 0, 0.45, -0.3); put('gf-barrelcup1', {flag: true}, X[2] + 1.2, 0, D / 2 - 0.7, 0.4, 0.3);
  for(let i = 0; i < 4; i++) b.add(CZ.rcyl(0.12, 0.46, 0.03), P.wood, M(X[2] - 1.35 + i * 0.55, FY, BZ + 0.95));   /* 4 little stands for the earned balls */
  /* fairy lights along each room */
  const pts = []; X.forEach(x => { for(let i = 0; i <= 10; i++){ const t = i / 10; pts.push([x - W / 2 + 0.2 + t * (W - 0.4), 2.62 - Math.sin(t * Math.PI * 2) ** 2 * 0.16, BZ + 0.25, 0.28]); } });
  scene.add(b.mesh()); scene.add(CZ.glows(pts, '#FFD27A'));
  /* 🧑 you */
  let b3 = {}; try { b3 = CH.baseOf ? CH.baseOf(B.o.av || null, B.o.name) : {}; } catch(e){}   /* 🧍 nog-ui5: the family Tripo body (3d-base1) */
  let A = null; try { A = B.o.av && CH.avatarOf ? CH.avatarOf(B.o.av, {main: false, off: false, feet: 'sneak', charm: false}, b3) : null; } catch(e){ A = null; }
  if(!A) A = CH.makeAvatar({preset: 'tee', head: 'cap', main: 'none', off: 'none', feet: 'sneak', charm: 'none'}, b3);
  A.root.position.set(X[0] + 1.3, FY, 1.15); A.root.userData.cozy = 'skip'; scene.add(A.root); B.A = A; B.CH = CH;
  const BL = K.blobs(8); BL.follow(A.root, 0.62); BL.mesh.userData.cozy = 'skip';
  B.T = T; B.PR = PR; B.CZ = CZ; B.P = P; B.ghost = new T.MeshBasicMaterial({color: 0x3A2A1C, transparent: true, opacity: 0.42, depthWrite: false});
  /* 💡 the baked light (once) */
  try { B.L = CZ.light({min: [-TW / 2 - 0.3, -0.06, BZ - 0.3], max: [TW / 2 + 0.3, 3.1, D / 2 + 0.3], cell: 0.09, pal: P, sun: [0.3, 0.6, 0.74], key: CZ.KEY, tex: 16, atlas: 512,
    surfaces: [{o: [-TW / 2, FY, BZ], u: [TW, 0, 0], v: [0, 0, D], n: [0, 1, 0]}, {o: [-TW / 2, FY, BZ], u: [TW, 0, 0], v: [0, 2.74, 0], n: [0, 0, 1]}, {o: [-TW / 2, FY, BZ], u: [0, 0, D], v: [0, 2.74, 0], n: [1, 0, 0]}]}); B.L.bake(); } catch(e){ console.warn('[barn] light', e); }
  /* 🎥 the camera glides between rooms */
  B.cam = new T.PerspectiveCamera(15, 1, 1, 200); B.camA = camFor(''); B.camB = B.camA; B.camT = 1; placeCam(B.camA);
  const cv = B.el.querySelector('canvas');
  cv.addEventListener('pointerup', e => { if(!B || !B.ready) return; const list = Object.values(B.hooks).map(h => h.g).concat([B.bag, B.picnic, B.eggs]); const h = K.pick(e.clientX, e.clientY, list, B.cam); if(!h) return;
    let g = h.obj; while(g && !g.userData.nbId && g !== B.bag && g !== B.picnic && g !== B.eggs) g = g.parent; if(!g) return;
    if(g === B.bag || g === B.picnic || g === B.eggs){ if(B.o.onBag) B.o.onBag(g === B.bag ? 'club' : g === B.picnic ? 'disc' : 'ball'); return; }
    if(B.o.onPick) B.o.onPick(g.userData.nbId); });
  if(B.items.length) sync(); room(B.room, B.sortK); B.camA = B.camB; B.camT = 1; placeCam(B.camB); if(B.walk){ B.A.root.position.x = B.walk.x1; B.walk = null; }
  let t = 0, tagN = 0;
  K.loop(dt => { if(!B || !B.live){ K.pause(); return; } t += dt;
    if(B.camT < 1){ B.camT = Math.min(1, B.camT + dt / 0.75); const u = B.camT < 0.5 ? 2 * B.camT * B.camT : 1 - Math.pow(-2 * B.camT + 2, 2) / 2, c = {}; ['x', 'y', 'z', 'r', 'w', 'yaw', 'pitch'].forEach(k => c[k] = B.camA[k] + (B.camB[k] - B.camA[k]) * u); placeCam(c); tagN = 0; }
    walkTick(dt, t); popTick(dt);
    K.render(B.cam); if(tagN-- <= 0){ tags(); tagN = B.camT < 1 || B.walk ? 0 : 12; }
    if(!B.ready){ B.ready = true; if(B.o.onReady) B.o.onReady(B.api); } }); }

/* the camera for a room (or all 3): CZ.camera's numbers, kept as plain values so it can glide */
function camFor(k, sortK){ const i = ROOMS.indexOf(k), r = B.el.getBoundingClientRect(), tall = r.height > r.width * 1.05;
  if(i < 0) return {x: 0, y: 1.0, z: 0, r: 4.2, w: TW + 0.4, yaw: tall ? 0.42 : 0.3, pitch: tall ? 0.62 : 0.42};
  const c = {x: X[i], y: 1.12, z: -0.2, r: 1.9, w: W + 0.1, yaw: 0.1, pitch: 0.3};
  if(sortK){ const id = Object.keys(SPOT).find(id => SPOT[id][0] === i && kindOfId(id) === sortK), p = id && spotXYZ(id); if(p){ c.x = p[0]; c.y = p[1] + 0.25; c.r = 1.15; c.w = 1.6; c.pitch = 0.22; } }
  return c; }
function placeCam(c){ const cam = B.cam, r = B.el.getBoundingClientRect(), fov = 15, tf = Math.tan(fov * Math.PI / 360);
  cam.aspect = Math.max(0.2, r.width / Math.max(1, r.height)); const dist = Math.max(c.r / Math.sin(fov * Math.PI / 360), (c.w || 0) / 2 / (tf * cam.aspect));   /* tall phone: back off until the room's width fits */ cam.position.set(c.x + Math.sin(c.yaw) * Math.cos(c.pitch) * dist, c.y + Math.sin(c.pitch) * dist, c.z + Math.cos(c.yaw) * Math.cos(c.pitch) * dist);
  cam.far = dist * 3; cam.near = Math.max(0.5, dist * 0.2); cam.lookAt(c.x, c.y, c.z); cam.updateProjectionMatrix(); }
const kindOfId = id => { const C = window.NogClubs, c = C && C.byId(id); return CLUB_OF[id] || (c && c.kind) || ''; };

/* ================= 🪝 the hooks: one 3D thing per rack item (club · set · disc · ball · 🐾) ================= */
function hookMesh(c){ const {T, PR, K} = B, {Bld, G, M} = K, C = window.NogClubs, g = new T.Group();
  if(c.paw){ const q = new Bld(); [[0, 0.9], [0.08, 0.7], [-0.04, 0.52]].forEach(([x, y]) => { q.add(G.ico1, '#5A3A22', M(x, y, 0, 0, 0, 0, 0.05, 0.04, 0.015)); [-1, 0, 1].forEach(d => q.add(G.ico1, '#5A3A22', M(x + d * 0.03, y + 0.05, 0, 0, 0, 0, 0.014))); }); const m = q.mesh(); g.add(m); return g; }
  const bk = c.bag || (c.kind ? C.kindOf(c.kind) : 'club');
  if(bk === 'club'){ const kind = CLUB_OF[c.id] || 'driver', look = c.kind ? c.id : c.id; const cl = PR.make(CODE[kind], {look}); cl.scale.setScalar(1.05); g.add(cl); return g; }
  if(bk === 'disc'){ const d = PR.make('gf-disc1', {look: c.kind}); d.rotation.x = Math.PI / 2; d.scale.setScalar(1.35); g.add(d);
    g.add(decal(c, 0.44, (gg, L, s) => C.drawDisc(gg, L, s / 2, s / 2, s * 0.96, {flat: true}), 0.06)); return g; }   /* the tin's back sits on the hook, its face ≈ 7 cm out */
  const r = c.kind === 'kick' ? 0.2 : 0.17; let m;
  if(c.kind === 'kick'){ m = PR.make('gf-kickball1', {}); m.scale.setScalar(1.25); m.position.y = -0.2; g.add(m); }
  else { const q = new Bld(); q.add(G.ico1, c.col || '#FFFFFF', M(0, 0, 0, 0, 0, 0, r)); g.add(q.mesh()); }
  g.add(decal(c, r * 1.25, (gg, L, s) => C.drawBall(gg, L, s / 2, s / 2, s * 0.98, {}), r * 0.98)); return g; }
/* the 2D art (NogClubs.drawDisc / drawBall = the SAME picture as the bag slot) on a little round card in front */
function decal(c, size, draw, z){ const {T} = B, cv = document.createElement('canvas'); cv.width = cv.height = 192; draw(cv.getContext('2d'), c, 192);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({map: tx, alphaTest: 0.5}));
  m.position.z = z + 0.02; m.userData.cozy = 'skip'; m.userData.ink = false; m.userData.decal = true; return m; }
const GIFT = () => { const {K} = B, {Bld, G, M} = K, q = new Bld(); q.add(G.box, '#C99A5B', M(0, 0, 0, 0, 0, 0, 0.34, 0.34, 0.34)); q.add(G.box, '#E8402F', M(0, 0, 0, 0, 0, 0, 0.36, 0.36, 0.07)); q.add(G.box, '#E8402F', M(0, 0, 0, 0, 0, 0, 0.07, 0.36, 0.36));
  q.add(G.ico1, '#E8402F', M(-0.05, 0.2, 0, 0, 0, 0.6, 0.06, 0.04, 0.03)); q.add(G.ico1, '#E8402F', M(0.05, 0.2, 0, 0, 0, -0.6, 0.06, 0.04, 0.03)); const m = q.mesh(); m.userData.cozy = 'skip'; return m; };
function setLook(h, mode){ if(h.mode === mode) return; h.mode = mode;   /* 'own' · 'lock' (dark ghost) · 'gift' (wrapped parcel) */
  h.inner.visible = mode !== 'gift'; if(h.gift) h.gift.visible = mode === 'gift'; else if(mode === 'gift'){ h.gift = GIFT(); h.gift.position.y = 0.05; h.g.add(h.gift); }
  h.inner.traverse(x => { if(!x.isMesh) return; if(x.userData.decal){ x.visible = mode === 'own'; return; } if(!x.userData.mat0) x.userData.mat0 = x.material; x.material = mode === 'lock' ? B.ghost : x.userData.mat0; }); }

function show(items, st){ if(!B) return; B.items = items; B.st = st; if(B.K && B.cam) sync(); }
function sync(){ if(!B || !B.K || !B.st) return; const {scene} = B.K, st = B.st, seen = {};
  B.items.forEach(c => { const id = c.id; if(!SPOT[id]) return; seen[id] = true; let h = B.hooks[id];
    if(!h){ const g = new B.T.Group(), inner = hookMesh(c), p = spotXYZ(id); g.add(inner); g.position.set(p[0], p[1], p[2]); g.userData.nbId = id; g.userData.cozy = 'skip'; g.traverse(x => { if(x.isMesh) x.userData.cozy = 'skip'; }); scene.add(g); h = B.hooks[id] = {g, inner, c, mode: 'own', y0: p[1]};
      const t = document.createElement('div'); t.className = 'nb-tag'; B.el.querySelector('.nb-tags').appendChild(t); B.tagEls[id] = t; }
    const own = c.paw || (st.owned || {})[id], gift = own && !c.paw && !(st.seen || {})[id];
    setLook(h, c.paw ? 'own' : gift ? 'gift' : own ? 'own' : 'lock');
    const inBag = !c.paw && own && (c.kind ? st.bag[c.kind] === id : window.NogClubs.KINDS.every(k => st.bag[k] === id));
    try { B.K.select(h.g, !!inBag, '#FFD23F'); } catch(e){}   /* one line colour per scene: gold = in your bag */
    const p = !own && st.prog ? st.prog(c) : null, t = B.tagEls[id];
    t.className = 'nb-tag' + (c.paw ? '' : gift ? ' gift' : own ? (inBag ? ' on' : '') : c.soon ? ' soon' : ' lock');
    t.innerHTML = c.paw ? '🐾 Empty' : gift ? '🎁 New! Tap' : own ? (inBag ? '🎒 ' : '') + esc(c.em + ' ' + c.name) : (c.soon ? '🔜 ' : '🔒 ') + esc(c.name) + (p && p.txt && B.room && SPOT[id][0] !== 0 ? ' <i>' + esc(p.txt) + '</i>' : ''); });   /* the golf rack has 9 hooks: there the progress is Knot's line when you tap */
  Object.keys(B.hooks).forEach(id => { const h = B.hooks[id]; h.g.visible = !!seen[id]; if(!seen[id]) B.tagEls[id].classList.add('hide'); });
  /* the bags show what is in them: the golf bag's 5 clubs */
  try { const nb = B.PR.make('gf-bag1', {look: '', bag: Object.assign({}, st.bag)}); nb.position.copy(B.bag.position); nb.rotation.copy(B.bag.rotation); B.K.scene.remove(B.bag); B.K.scene.add(nb); B.bag = nb; } catch(e){}
  plainBtn(); tags(); }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
/* ↩ the plain one of the kind you tapped (put it back in the bag) */
function plainBtn(){ const btn = B.el.querySelector('.nb-plain'), k = B.sortK; if(!k || !B.st){ btn.hidden = true; return; } const C = window.NogClubs, bk = C.kindOf(k), L = bk === 'club' ? C.STARTER[k] : C.gearLook(k, '');
  btn.hidden = false; btn.classList.toggle('on', !B.st.bag[k]); btn.textContent = (B.st.bag[k] ? '↩ ' : '🎒 ') + L.em + ' Plain ' + L.name.toLowerCase(); btn.onclick = () => { if(B.o.onPick) B.o.onPick('plain:' + k); }; }
/* the name tags follow their hooks on screen (only the room you look at) */
function tags(){ if(!B || !B.cam) return; const r = B.el.getBoundingClientRect(), v = new B.T.Vector3(), i = ROOMS.indexOf(B.room);
  Object.keys(B.hooks).forEach(id => { const h = B.hooks[id], t = B.tagEls[id]; if(!h.g.visible){ t.classList.add('hide'); return; } const rm = SPOT[id][0];
    if(i >= 0 && rm !== i){ t.classList.add('hide'); return; } if(i < 0 && !h.c.paw && !t.classList.contains('gift') && !t.classList.contains('on')){ t.classList.add('hide'); return; }   /* all 3 rooms: only 🎁 + 🎒 tags, so it stays readable */
    v.set(h.g.position.x, h.g.position.y - (rm === 0 ? 0.08 : rm === 1 ? 0.32 : 0.32), h.g.position.z).project(B.cam); const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height;
    if(v.z > 1 || x < -20 || x > r.width + 20 || y < 0 || y > r.height - 12){ t.classList.add('hide'); return; }
    t.classList.remove('hide'); t.style.left = Math.round(x) + 'px'; t.style.top = Math.round(y) + 'px'; });
  /* golf room: 9 pegs are tight on a phone → every other tag drops a line */
  /* tags that would touch drop a line (up to 3 lines), left to right */
  const vis = Object.keys(B.tagEls).map(id => B.tagEls[id]).filter(t => !t.classList.contains('hide')).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)), rows = [];
  vis.forEach(t => { const w = t.offsetWidth || 80, x = parseFloat(t.style.left), y = parseFloat(t.style.top); let k = 0; while(k < 3 && rows[k] && rows[k].some(q => Math.abs(q.y - y) < 30 && x - w / 2 < q.x + q.w / 2 + 3)) k++;
    k = Math.min(k, 2); (rows[k] = rows[k] || []).push({x, y, w}); if(k) t.style.top = (y + k * 21) + 'px'; }); }
function room(k, sortK){ if(!B) return; B.room = k || ''; B.sortK = sortK || ''; B.el.querySelector('.nb-arrows').style.display = '';
  const [l, rr] = B.el.querySelectorAll('.nb-arrows button'); const i = ROOMS.indexOf(B.room); l.disabled = i === 0; rr.disabled = i === 2;
  if(!B.cam) return; B.camA = Object.assign({}, B.camB); if(B.camT < 1){ /* mid-glide: start from where it is now */ } B.camB = camFor(B.room, B.sortK); B.camT = 0;
  const tx = i < 0 ? X[1] - 0.4 : X[i] + 1.3; B.walk = {x0: B.A.root.position.x, x1: tx, t: 0}; sync(); }
function walkTick(dt, t){ const A = B.A; if(!A) return; const w = B.walk;
  if(w){ w.t = Math.min(1, w.t + dt / Math.max(0.35, Math.abs(w.x1 - w.x0) / 3.2)); A.root.position.x = w.x0 + (w.x1 - w.x0) * w.t; A.root.rotation.y = w.x1 > w.x0 ? Math.PI / 2 : -Math.PI / 2;
    try { B.CH.poseAvatar(A, 'walk', t, dt); } catch(e){} if(w.t >= 1){ B.walk = null; } return; }
  A.root.rotation.y += (-0.45 - A.root.rotation.y) * Math.min(1, dt * 6); try { B.CH.poseAvatar(A, 'idle', t, dt); } catch(e){} }
function pop(id){ if(!B || !B.hooks[id]) return; B.hooks[id].hop = 0.001; try { B.CH.act(B.A, 'wave', 1.2); } catch(e){} }
function popTick(dt){ Object.values(B.hooks).forEach(h => { if(!h.hop) return; h.hop += dt; const u = Math.min(1, h.hop / 0.7); h.g.position.y = h.y0 + Math.sin(u * Math.PI) * 0.22; h.g.rotation.y = u * Math.PI * 2; if(u >= 1){ h.hop = 0; h.g.position.y = h.y0; h.g.rotation.y = 0; } }); }

window.NogBarn = {open, close, SPOT, version: 'nog-cb3'};
})();
