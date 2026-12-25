
/* 🏠 NogBarn.open(host, o) → B   (o = {av, name, onPick(id, kind), onBin(kind), onBack(), onRoom(k), onReady(B), onFail(err)})
     B.show(list, state)    list(kind) = everything of that kind, plain one first ([{id, kind, name, em, …}]) · state = {bag, seen, owned, prog(c) → {pct, txt}}
     B.room(k, kind)        '' = all 3 rooms · 'club' | 'disc' | 'ball' → the camera glides into that room · kind = its board rolls down (the EXPANDED view)
     B.pop(id)              the parcel you just unwrapped hops · B.pause() · B.resume() · B.at('driver/blast' | 'bin:driver' | 'wall:driver' | 'paw') → where it is on screen
     B.state → {room, sortK, ready, page, pages, tags: [{id, x, y, text}]}
   One canvas for the look test and the game. No WebGL / boot fails → onFail → the Club House keeps its 2D rack. */
(function(){
'use strict';
let B = null;
const W = 3.6, D = 3.6, GAP = 0.16, X = [-W - GAP, 0, W + GAP], TW = W * 3 + GAP * 2, FY = 0.04, BZ = -D / 2, ROOMS = ['club', 'disc', 'ball'];
const SIGNS = [['⛳ CLUBS', '#3E8E4A'], ['🥏 DISCS', '#D9873A'], ['⚽ BALLS', '#2F6FD0']];
/* 🗂️ the homes: every kind has a room (r), a wall spot (its picked one hangs there) and a bin (the rest of that kind stays there) */
const CODE = {driver: 'gf-driver1', wood: 'gf-wood1', iron: 'gf-iron1', wedge: 'gf-wedge1', putter: 'gf-putter1'};
const KD = {driver: [0, 0, '🚀 Drivers', '#2B3A6B', '#F5CF67'], wood: [0, 1, '🪵 Woods', '#7A4A2A', '#F0D9A8'], iron: [0, 2, '⚙️ Irons', '#3C7FB1', '#E4F1FA'], wedge: [0, 3, '🥄 Wedges', '#C9A24E', '#6B4A1A'], putter: [0, 4, '⛳ Putters', '#2F7A5C', '#CEFBF3'],
  pie: [1, 0, '🥧 Pie tins', '#D9873A', '#FFF4D6'], plate: [1, 1, '🍽️ Plates', '#4E7FB0', '#FFF4D6'], lid: [1, 2, '🫙 Jar lids', '#B83A30', '#FFF4D6'], golf: [2, 0, '⛳ Golf balls', '#3E8E4A', '#FFF4D6'], kick: [2, 1, '⚽ Kick balls', '#2F6FD0', '#FFF4D6']};   /* room · place · name · cloth · trim */
const KINDS = Object.keys(KD), WEARAT = [X[0] - 1.1, FY, 1.16], CX = i => X[0] - 1.42 + i * 0.57, TILT = 0.62, TRAY = {y: 0.74, z: BZ + 0.98, w: 2.76, d: 0.86}, CART = {y: 0.58, z: BZ + 1.02, w: 2.5, d: 0.84};
KD.wear = [0, 9, '🎭 Costumes', '#8E3B6E', '#FFF4D6'];   /* 🎭 nog-ch5: Nog's dress-up trunk (not one of the KINDS: nothing goes on the wall, you put it on) · the clothes = NogRail */
const RODY = 2.42, WS = 0.96, TOP = 2.8, BH = 1.64, FZ = BZ + 0.42;   /* the felt board: its top edge, height, depth */
const wallAt = k => { const [r, i] = KD[k]; return r === 0 ? [CX(i), FY + 1.22, BZ + 0.26] : r === 1 ? [X[1] - 0.85 + i * 0.85, FY + 1.5, BZ + 0.2] : [X[2] - 0.62 + i * 1.24, FY + 1.72, BZ + 0.3]; };
const binAt = k => { if(k === 'wear') return WEARAT; const [r, i] = KD[k]; return r === 0 ? [CX(i), FY, BZ + 0.66] : r === 1 ? [X[1] - 0.9 + i * 0.9, FY + TRAY.y, TRAY.z] : [X[2] + (i ? 0.72 : -0.46), FY + CART.y, CART.z]; };

function open(host, o){ o = o || {};
  if(B && B.K && B.api){ B.o = o; host.appendChild(B.el); B.live = true; B.list = null; B.st = null; try { B.K.resume(); } catch(e){} setTimeout(() => { if(B && B.o === o && o.onReady) o.onReady(B.api); }, 0); return B.api; }   /* 🔁 the barn is built ONCE per page: reopening the Club House re-uses it (one WebGL canvas, no second boot) */
  close(true);
  const el = document.createElement('div'); el.className = 'nb'; el.innerHTML = '<canvas class="nb-gl"></canvas><div class="nb-tags"></div><button class="nb-back" data-sound="pop" hidden></button><div class="nb-pages" hidden></div><div class="nb-arrows"><button data-d="-1" aria-label="Room to the left">‹</button><button data-d="1" aria-label="Room to the right">›</button></div>';
  host.appendChild(el);
  B = {o, el, ready: false, room: '', sortK: '', page: 0, pages: 1, list: null, st: null, it: {}, bins: {}, tagEls: {}, fanT: 0, fanK: '', live: true, K: null};
  const api = {show: (list, st) => show(list, st), room: (k, s) => room(k, s), pop: id => pop(id), wear: id => wear(id), portrait: (k, c) => portrait(k, c), pause: () => { if(B && B.K){ B.live = false; B.K.pause(); } }, resume: () => { if(B && B.K){ B.live = true; B.K.resume(); } },
    get state(){ return B && {busy: B.camT < 1 || !!B.walk || B.moving, room: B.room, sortK: B.sortK, page: B.page, pages: B.pages, ready: B.ready, tags: Object.keys(B.tagEls).filter(id => !B.tagEls[id].classList.contains('hide')).map(id => { const t = B.tagEls[id]; return {id, x: parseFloat(t.style.left), y: parseFloat(t.style.top), text: t.textContent}; })}; },
    at: id => { if(!B || !B.cam) return null; const p = spot(id); if(!p) return null; const v = new B.T.Vector3(p[0], p[1], p[2]).project(B.cam), r = B.el.getBoundingClientRect(); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height}; },   /* 🧪 where a thing is on screen (tests tap it) */
    close: hard => close(hard)};
  B.api = api;
  el.querySelectorAll('.nb-arrows button').forEach(b => b.onclick = () => { if(B.sortK){ const p = Math.max(0, Math.min(B.pages - 1, B.page + +b.dataset.d)); if(p !== B.page){ B.page = p; layFan(); } return; } const i = ROOMS.indexOf(B.room), n = i < 0 ? (+b.dataset.d > 0 ? 0 : 2) : i + +b.dataset.d; if(n >= 0 && n < 3 && o.onRoom) o.onRoom(ROOMS[n]); });
  el.querySelector('.nb-back').onclick = () => { if(B && B.o.onBack) B.o.onBack(); };
  if(!window.ThreeKit || !window.ThreeCozy || !window.ThreeProps){ setTimeout(() => o.onFail && o.onFail(new Error('3D kit missing')), 0); return api; }
  const me = B;
  ThreeKit.boot({canvas: el.querySelector('canvas'), root: el, store: 'nogbarn', kind: ['🛠️', 'Opening Nog’s workshop', 'bob'], kindKey: 'nogbarn3d', page: 'Nogshot', meter: false, props: ['gf', 'fm']})
    .then(K => { if(B !== me){ try { K.pause(); } catch(e){} return; } try { build(K); } catch(e){ console.error('[barn]', e); if(o.onFail) o.onFail(e); } }, e => { if(B === me && o.onFail) o.onFail(e); });
  return api; }

/* close() = park it (paused, out of the page, kept for the next visit) · close(true) = throw it away */
function close(hard){ if(!B) return; const b = B; try { if(b.K){ b.live = false; b.K.pause(); } } catch(e){} b.el.remove(); if(hard || !b.K) B = null; }

/* ================= 🧱 the barn: 3 rooms (made once) ================= */
function build(K){ const {T, scene, Bld, G, M} = K; B.K = K; B.T = T; K.preset('softcel', 'high', {bake: 0.7});
  const CH = ThreeChibi.make(K), PR = ThreeProps.make(K), CZ = ThreeCozy.make(K), P = CZ.palette('peach');
  const BAY = document.documentElement.classList.contains('nogbay');   /* 🔦 nog-ui9: Nog's workshop (graphite, light stone, copper) instead of the warm plank barn */
  Object.assign(P, BAY ? {wall: '#DCE8F4', cut: '#35F0B0', trim: '#33404C', floor: ['#6C8197', '#748AA0'], wood: '#2C3843', base: '#26313C'} : {wall: '#E9C9A0', cut: '#F6E2C2', trim: '#8E5A2A', floor: ['#B57A42', '#A86E3A'], wood: '#7A4A2A', base: '#E8D6B8'});   /* 🪵 a barn: warm planks, not a pink bedroom */
  if(BAY && scene.background && scene.background.image){ const t = scene.background, g = t.image.getContext('2d'), q = g.createRadialGradient(128, 112, 20, 128, 128, 190); q.addColorStop(0, '#7E92A3'); q.addColorStop(1, '#27323D'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); t.needsUpdate = true; }
  const rb = (w, h, d, r, op) => CZ.rbox(w, h, d, r, op), sh = new Bld();
  scene.add(CZ.base(sh, TW + 0.5, D + 0.5, P));
  for(let i = 0; i < Math.round(TW / 0.5); i++) sh.add(rb(0.49, 0.06, D, 0.012, {seg: 1}), P.floor[i % 2], M(-TW / 2 + 0.25 + i * 0.5, 0.01, 0));
  sh.add(rb(TW, 2.8, 0.16, 0.05), P.wall, M(0, 1.4, BZ - 0.08)); sh.add(rb(0.16, 2.8, D, 0.05), P.wall, M(-TW / 2 - 0.08, 1.4, 0));
  sh.add(rb(TW + 0.06, 0.12, 0.26, 0.05), P.trim, M(0, 2.84, BZ - 0.06)); sh.add(rb(0.26, 0.12, D + 0.06, 0.05), P.trim, M(-TW / 2 - 0.06, 2.84, 0));
  [X[0] + W / 2 + GAP / 2, X[1] + W / 2 + GAP / 2].forEach(x => { sh.add(rb(0.16, 2.06, 1.1, 0.05), P.wall, M(x, 1.03, BZ + 0.55)); sh.add(rb(0.16, 2.06, 1.0, 0.05), P.wall, M(x, 1.03, D / 2 - 0.5)); sh.add(rb(0.2, 0.5, D, 0.03), P.wall, M(x, 2.25, 0)); sh.add(rb(0.26, 0.1, D, 0.04), P.trim, M(x, 2.53, 0)); });   /* doorways */
  X.forEach(x => { sh.add(rb(W - 0.1, 0.12, 0.03, 0.014, {seg: 1}), P.cut, M(x, 0.1, BZ + 0.02)); if(!BAY) for(let k = 0; k < 7; k++) sh.add(rb(0.05, 2.7, 0.03, 0.01, {seg: 1}), P.trim, M(x - W / 2 + 0.3 + k * 0.5, 1.4, BZ + 0.015)); });   /* skirting + barn battens */
  const shell = sh.mesh(); shell.userData.cozy = 'top'; scene.add(shell);
  const put = (code, op, x, y, z, ry, s) => { const g = PR.make(code, op || {}); g.position.set(x, FY + (y || 0), z); g.rotation.y = ry || 0; if(s) g.scale.setScalar(s); scene.add(g); return g; };
  const b = new Bld(); if(BAY) lab(b, rb, PR);
  /* room signs over each room (painted boards) */
  X.forEach((x, i) => { b.add(rb(1.2, 0.42, 0.06, 0.04), P.wood, M(x, 2.5, BZ + 0.06)); const cv = document.createElement('canvas'); cv.width = 512; cv.height = 146; const g = cv.getContext('2d'); g.fillStyle = BAY ? '#121820' : SIGNS[i][1]; g.fillRect(0, 0, 512, 146);
    g.font = '700 84px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFF4D6'; g.strokeStyle = '#2A1A0E'; g.lineWidth = 8; if(!BAY) g.strokeText(SIGNS[i][0], 256, 78); g.fillText(SIGNS[i][0], 256, 78);
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const pl = new T.Mesh(new T.PlaneGeometry(1.05, 0.3), new T.MeshBasicMaterial({map: tx})); pl.position.set(x, 2.5, BZ + 0.095); pl.userData.cozy = 'skip'; pl.userData.ink = false; scene.add(pl); });
  /* ⛳ the club wall: 5 brass pegs (one per kind = the club you play) + the 🐾 empty one */
  b.add(BAY ? rb(3.3, 0.07, 0.12, 0.03) : rb(3.5, 0.14, 0.16, 0.04), P.wood, M(X[0], 2.2, BZ + 0.12)); for(let i = 0; i < 6; i++) b.add(G.cyl8, '#C9A14A', M(CX(i), 2.2, BZ + 0.24, Math.PI / 2, 0, 0, 0.045, 0.16, 0.045));
  if(window.NogRail && window.NogCast){ const g = put('gf-trunk1', {}, WEARAT[0], 0, WEARAT[2], 0.32, 0.86); if(BAY) cool(g); g.traverse(x => { x.userData.cozy = 'skip'; }); B.trunk = g.userData.info.rig(g); B.trunkT = 0.2; B.trunk.open(0.2); NogCast.allHats(CH, T); } else put('gf-haybale1', {}, X[0] - 1.35, 0, D / 2 - 0.5, -0.3, 0.42);
  ['driver', 'wood', 'iron', 'wedge', 'putter'].forEach((k, i) => put('gf-kindbag1', {kind: k, parts: {patch: false}}, CX(i), 0.06, BZ + 0.66));   /* 🧊 3DKit's bags; our own bigger picture goes on the pocket (bagPatch) */
  if(!BAY) b.add(rb(2.95, 0.07, 0.5, 0.03), P.wood, M(CX(2), FY + 0.03, BZ + 0.66));   /* the low step the 5 bags stand on */
  /* 🥏 3 tin pegs + the PIE TRAY: Nog's big cooling tray on trestles, tipped to you, one lane per tin */
  b.add(BAY ? rb(2.7, 0.07, 0.12, 0.03) : rb(2.7, 0.14, 0.16, 0.04), P.wood, M(X[1], 1.98, BZ + 0.12)); for(let i = 0; i < 3; i++) b.add(G.cyl8, '#C9A14A', M(X[1] - 0.85 + i * 0.85, 1.98, BZ + 0.24, Math.PI / 2, 0, 0, 0.045, 0.16, 0.045));
  if(!BAY) put('gf-pietray1', {}, X[1], 0, TRAY.z);
  { const g = put('gf-chainbasket1', {}, X[1] - 1.42, 0, 1.15, 0.3, 0.62); if(BAY) cool(g); } if(!BAY) B.picnic = put('gf-picnic1', {discs: ['pie', 'plate', 'lid']}, X[1] + 0.3, 0, 1.2, -0.3);
  /* ⚽ 2 wall cups for the balls you play + the BIG BALL CART: Nog's red market wagon, one bin per ball */
  [0, 1].forEach(i => { const [x, y, z] = wallAt(i ? 'kick' : 'golf'); b.add(rb(0.62, 0.07, 0.36, 0.03), P.wood, M(x, y - 0.27, BZ + 0.2)); if(BAY) shelfPan(0.86, 0.9, 0.14, i ? '#3E83C4' : '#1C9A70', x, y + 0.03); else b.add(rb(0.5, 0.58, 0.05, 0.05), KD[i ? 'kick' : 'golf'][3], M(x, y + 0.02, BZ + 0.05)); b.add(CZ.rcyl(0.11, 0.07, 0.02), BAY ? '#D98E57' : '#C9A14A', M(x, y - 0.24, z)); });
  if(!BAY) put('gf-ballcart1', {parts: {balls: false}}, X[2], 0, CART.z);
  { const h = new Bld(), x = X[2], y = FY + CART.y, z = CART.z, rnd = i => { const q = Math.sin(i * 12.99) * 43758.5; return q - Math.floor(q); };   /* the heap is ours: left out of the baked light, deep in the cart it baked almost black */
    for(let i = 0; i < 55; i++){ const c = i % 11, r = (i / 11) | 0; h.add(G.ico1, i % 9 === 4 ? '#F2B8B0' : i % 7 === 3 ? '#F6E2A8' : '#FFFFFF', M(x - 1.16 + c * 0.123 + rnd(i) * 0.03, y + 0.2 + (r % 2) * 0.04 + rnd(i + 9) * 0.05, z - 0.3 + r * 0.14, 0, 0, 0, 0.078)); }
    for(let i = 0; i < 12; i++) h.add(G.ico1, i % 2 ? '#C99A5B' : '#D9B57A', M(x + 0.42 + (i % 4) * 0.23, y + 0.18 + rnd(i) * 0.05, z - 0.26 + (i >> 2) * 0.25, 0, 0, 0, 0.13));
    h.add(rb(1.4, 0.03, 0.76, 0.01, {seg: 1}), '#CDBFA2', M(x - 0.5, y + 0.17, z)); h.add(rb(0.94, 0.03, 0.76, 0.01, {seg: 1}), '#9A7448', M(x + 0.74, y + 0.17, z));   /* the layer below shows between the balls */
    const m = h.mesh(); m.userData.cozy = 'skip'; scene.add(m); }
  if(!BAY) B.eggs = put('gf-eggbasket1', {n: 24}, X[2] + 1.3, 0, 1.1, -0.3); put('gf-barrelcup1', {flag: true}, X[2] - 1.3, 0, D / 2 - 0.6, 0.4, 0.3);
  /* fairy lights along each room */
  const pts = []; X.forEach(x => { for(let i = 0; i <= 10; i++){ const t = i / 10; pts.push([x - W / 2 + 0.2 + t * (W - 0.4), 2.62 - Math.sin(t * Math.PI * 2) ** 2 * 0.16, BZ + 0.25, 0.28]); } });
  scene.add(b.mesh()); if(!BAY) scene.add(CZ.glows(pts, '#FFD27A')); KINDS.forEach(k => { if(KD[k][0] === 0) scene.add(bagPatch(k)); }); B.CZ = CZ; board(PR);
  /* 🧑 you */
  let b3 = {}; try { b3 = CH.baseOf ? CH.baseOf(B.o.av || null, B.o.name) : {}; } catch(e){}   /* 🧍 nog-ui5: the family Tripo body (3d-base1) */
  let A = null; try { A = B.o.av && CH.avatarOf ? CH.avatarOf(B.o.av, {main: false, off: false, feet: 'sneak', charm: false}, b3) : null; } catch(e){ A = null; }
  if(!A) A = CH.makeAvatar({preset: 'tee', head: 'cap', main: 'none', off: 'none', feet: 'sneak', charm: 'none'}, b3);
  A.root.position.set(X[0] + 1.3, FY, 1.15); A.root.userData.cozy = 'skip'; scene.add(A.root); B.A = A; B.CH = CH; try { if(window.RoomMoves && RoomMoves.alive) RoomMoves.alive(CH, A, {name: B.o.name}); } catch(e){}   /* 🧍 nog-h2c: he looks round, stretches, scratches … while you pick (🎬 mo-63) */
  const BL = K.blobs(8); B.BL = BL; B.shade = BL.follow(A.root, 0.62); B.b3 = b3; B.own = A; BL.mesh.userData.cozy = 'skip';
  B.PR = PR; B.CZ = CZ; B.P = P; B.chalk = new T.MeshBasicMaterial({color: 0xEAF5EA, transparent: true, opacity: 0.34, depthWrite: false}); B.ghost = new T.MeshBasicMaterial({color: 0x3A2A1C, transparent: true, opacity: 0.42, depthWrite: false});
  /* 💡 the baked light (once) */
  try { B.L = CZ.light({min: [-TW / 2 - 0.3, -0.06, BZ - 0.3], max: [TW / 2 + 0.3, 3.1, D / 2 + 0.3], cell: 0.09, pal: P, sun: [0.3, 0.6, 0.74], key: CZ.KEY, tex: 16, atlas: 512,
    surfaces: [{o: [-TW / 2, FY, BZ], u: [TW, 0, 0], v: [0, 0, D], n: [0, 1, 0]}, {o: [-TW / 2, FY, BZ], u: [TW, 0, 0], v: [0, 2.74, 0], n: [0, 0, 1]}, {o: [-TW / 2, FY, BZ], u: [0, 0, D], v: [0, 2.74, 0], n: [1, 0, 0]}]}); B.L.bake(); } catch(e){ console.warn('[barn] light', e); }
  /* 🎥 the camera glides between rooms */
  B.cam = new T.PerspectiveCamera(15, 1, 1, 200); B.camA = camFor(''); B.camB = B.camA; B.camT = 1; placeCam(B.camA);
  B.el.querySelector('canvas').addEventListener('pointerup', e => { if(!B || !B.ready) return; const list = []; if(B.sortK) Object.values(B.it).forEach(h => { if(h.place === 'fan' && h.g.visible) list.push(h.g); });
    const h = (list.length && K.pick(e.clientX, e.clientY, list, B.cam)) || K.pick(e.clientX, e.clientY, B.sortK ? BINS().map(k => B.bins[k]) : Object.values(B.it).filter(h => h.place === 'wall' && h.g.visible).map(h => h.g).concat(BINS().map(k => B.bins[k]), [B.paw]), B.cam); if(!h) return;
    let g = h.hit; while(g && !g.userData.nbTap) g = g.parent; if(g) tap(g.userData.nbTap); });
  KINDS.forEach(bin); if(B.trunk){ B.bins.wear = hit(1.05, 0.9, 0.75, 'bin:wear', WEARAT[0], FY + 0.4, WEARAT[2]); scene.add(B.bins.wear); } B.paw = pawHook(); if(B.list) sync(); room(B.room, B.sortK); B.camA = B.camB; B.camT = 1; placeCam(B.camB); if(B.walk){ B.A.root.position.x = B.walk.x1; B.walk = null; }
  let t = 0, tagN = 0;
  K.loop(dt => { if(!B || !B.live){ K.pause(); return; } t += dt;
    if(B.camT < 1){ B.camT = Math.min(1, B.camT + dt / 0.75); const u = B.camT < 0.5 ? 2 * B.camT * B.camT : 1 - Math.pow(-2 * B.camT + 2, 2) / 2, c = {}; ['x', 'y', 'z', 'r', 'w', 'yaw', 'pitch'].forEach(k => c[k] = B.camA[k] + (B.camB[k] - B.camA[k]) * u); B.camNow = c; placeCam(c); tagN = 0; }
    if(B.trunk){ const w = B.sortK === 'wear' ? 1 : 0.2; if(Math.abs(B.trunkT - w) > 0.002){ B.trunkT += (w - B.trunkT) * Math.min(1, dt * 7); B.trunk.open(B.trunkT); } }
    walkTick(dt, t); fanTick(dt); Object.values(B.it).forEach(h => { if(h.g.visible && KD[h.k][0] === 2) h.inner.quaternion.copy(B.cam.quaternion); });   /* a ball's painted face always looks at you */
   
    if(B.holo) B.holo.forEach((m, i) => { m.rotation.y = t * 0.8; m.rotation.x = i ? 0.3 : 0.9; m.position.y = FY + 0.56 + Math.sin(t * 1.6 + i) * 0.025; });
    if(B.pg) B.pg.frame(dt); K.render(B.cam); if(tagN-- <= 0){ tags(); tagN = B.camT < 1 || B.walk || B.moving ? 0 : 12; }
    if(!B.ready){ B.ready = true; if(B.o.onReady) B.o.onReady(B.api); } }); }

/* the pool's wooden things in workshop colours: brown → cool stone, the same light and dark kept (own copy of the geometry) */
function cool(g, felt){ const {T} = B, c = new T.Color(), h = {}, d = new T.Color(); g.traverse(m => { const a0 = m.isMesh && m.geometry.attributes.color; if(!a0) return; m.geometry = m.geometry.clone(); const a = m.geometry.attributes.color; for(let i = 0; i < a.count; i++){ c.setRGB(a.getX(i), a.getY(i), a.getZ(i)); c.getHSL(h);
    if(h.h > 0.03 && h.h < 0.14 && h.s > 0.12) d.setHSL(0.57, 0.12, Math.min(0.92, 0.12 + h.l * 1.5)); else if(felt && h.h > 0.2 && h.h < 0.5 && h.s > 0.1) d.setHSL(0.57, 0.24, 0.05 + h.l * 0.35); else continue; a.setXYZ(i, d.r, d.g, d.b); } a.needsUpdate = true; }); return g; }
/* 🔦 nog-ui10: Nog's workshop furniture (Aowu 2026-12-25 08:25 circled the old barn rooms): lit display panels, a light pad under every bag, a glass test bench for the discs, a glass ball station, a hologram stand */
function glow(geo, col, x, y, z, rx, op){ const {T, K} = B, m = new T.Mesh(geo, new T.MeshBasicMaterial({color: col, transparent: op != null, opacity: op == null ? 1 : op, depthWrite: op == null})); m.position.set(x, y, z); if(rx) m.rotation.x = rx; m.userData.cozy = 'skip'; m.userData.ink = false; m.material.userData.look = false; K.scene.add(m); return m; }
function pan(w, h, q){ const {T} = B, s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return new T.ShapeGeometry(s, 6); }
function shelfPan(w, h, q, col, x, y){ glow(pan(w + 0.035, h + 0.035, q + 0.017), '#35F0B0', x, y, BZ + 0.05); glow(pan(w, h, q), col, x, y, BZ + 0.062); }
function lab(b, rb, PR){ const {T, K} = B, {G, M} = K, MI = '#35F0B0', W1 = '#F4F6F7', DK = '#2C3843', CU = '#D98E57', bar = (w, h, d) => new T.BoxGeometry(w, h, d);
  X.forEach(x => { glow(pan(3.4, 2.06, 0.1), '#4C6072', x, 1.36, BZ + 0.025); glow(bar(3.3, 0.035, 0.03), MI, x, 2.4, BZ + 0.07); glow(bar(3.3, 0.022, 0.03), MI, x, 0.34, BZ + 0.05); glow(bar(3.0, 0.05, 0.05), '#F3FFFB', x, 2.76, BZ + 0.1); });
  /* clubs: one display panel + one light pad each */
  for(let i = 0; i < 5; i++){ shelfPan(0.48, 1.28, 0.09, '#E6F0F4', CX(i), 1.58); b.add(new T.CylinderGeometry(0.25, 0.28, 0.07, 28), W1, M(CX(i), FY + 0.035, BZ + 0.66)); const q = glow(new T.TorusGeometry(0.262, 0.014, 8, 40), MI, CX(i), FY + 0.066, BZ + 0.66, Math.PI / 2); q.userData.pad = 1; }
  /* discs: three panels on the wall, the tilted glass bench with a colour lane for each */
  for(let i = 0; i < 3; i++) shelfPan(0.74, 0.78, 0.12, '#E6F0F4', X[1] - 0.85 + i * 0.85, FY + 1.5);
  const n = [0, Math.cos(TILT), Math.sin(TILT)], at = (dy, dz) => [FY + TRAY.y + n[1] * dy - Math.sin(TILT) * dz, TRAY.z + n[2] * dy + Math.cos(TILT) * dz];
  { const [y, z] = at(-0.115, 0); b.add(rb(TRAY.w + 0.12, 0.09, TRAY.d + 0.14, 0.04), W1, M(X[1], y, z, TILT)); }
  ['pie', 'plate', 'lid'].forEach((k, i) => { const [y, z] = at(-0.065, 0); b.add(rb(0.84, 0.03, TRAY.d - 0.02, 0.03), ['#F0A45C', '#5FA0DA', '#E0685C'][i], M(X[1] - 0.9 + i * 0.9, y, z, TILT)); });
  { const [y, z] = at(-0.085, TRAY.d / 2 + 0.075); glow(bar(TRAY.w, 0.03, 0.02), MI, X[1], y, z, TILT); }
  [-1, 1].forEach(d => { b.add(rb(0.16, 0.62, 0.2, 0.05), DK, M(X[1] + d * 1.05, FY + 0.31, TRAY.z - 0.1)); b.add(rb(0.34, 0.06, 0.72, 0.03), DK, M(X[1] + d * 1.05, FY + 0.03, TRAY.z)); });
  /* balls: a white station, two glass bins */
  const cx = X[2], cy = FY + CART.y, cz = CART.z; b.add(rb(CART.w + 0.1, 0.5, CART.d + 0.08, 0.09), W1, M(cx, cy - 0.14, cz)); b.add(rb(CART.w - 0.2, 0.22, CART.d - 0.12, 0.04), DK, M(cx, FY + 0.11, cz)); glow(bar(CART.w - 0.12, 0.03, 0.02), MI, cx, cy - 0.3, cz + CART.d / 2 + 0.045);
  [[-0.5, 1.46], [0.74, 0.96]].forEach(([x, w]) => { glow(bar(w, 0.3, 0.02), '#CFF7FF', cx + x, cy + 0.24, cz + CART.d / 2, 0, 0.2); [-1, 1].forEach(d => { b.add(rb(0.035, 0.32, CART.d, 0.012), '#C6D2DA', M(cx + x + d * w / 2, cy + 0.24, cz)); }); b.add(rb(w, 0.035, 0.04, 0.012), CU, M(cx + x, cy + 0.4, cz + CART.d / 2)); });
  /* the hologram stand: Nog's next idea turns in the light (discs + balls room) */
  B.holo = [[X[1] + 0.2, 1.1, 0], [X[2] - 0.05, 1.15, 1]].map(([x, z, k]) => { b.add(new T.CylinderGeometry(0.24, 0.3, 0.2, 28), DK, M(x, FY + 0.1, z)); b.add(new T.CylinderGeometry(0.2, 0.22, 0.05, 28), W1, M(x, FY + 0.22, z)); glow(new T.TorusGeometry(0.2, 0.014, 8, 40), MI, x, FY + 0.25, z, Math.PI / 2);
    glow(new T.CylinderGeometry(0.25, 0.15, 0.42, 28, 1, true), MI, x, FY + 0.47, z, 0, 0.12); const g = k ? new T.IcosahedronGeometry(0.17, 1) : new T.TorusGeometry(0.17, 0.05, 6, 18), m = new T.LineSegments(new T.WireframeGeometry(g), new T.LineBasicMaterial({color: '#0FBF86'})); m.position.set(x, FY + 0.56, z); m.userData.cozy = 'skip'; m.userData.ink = false; K.scene.add(m); return m; }); }
/* the camera for a room (or all 3): CZ.camera's numbers, kept as plain values so it can glide */
function camFor(k, sortK){ const i = ROOMS.indexOf(k), r = B.el.getBoundingClientRect(), tall = r.height > r.width * 1.05;
  const wide = r.width / Math.max(1, r.height);
  if(i < 0) return {x: 0, y: 1.05, z: 0, r: wide > 1.7 ? 2.75 : 3.5, w: TW + 0.7, yaw: tall ? 0.42 : 0.2, pitch: tall ? 0.62 : 0.34};
  const sx = wide > 1.7 ? (i === 0 ? 0.45 : i === 2 ? -0.5 : 0) : 0;
  if(sortK && !tall && r.width < 560) return {x: X[i], y: 1.95, z: -0.6, r: 0.98, w: 2.3, yaw: 0.04, pitch: 0.12};   /* 📱 sideways: just the board */
  if(sortK) return {x: X[i] + sx * 0.6, y: tall ? 1.55 : 1.52, z: -0.6, r: tall ? 1.25 : 1.4, w: tall ? 2.25 : 3.5, yaw: 0.04, pitch: 0.16};   /* the felt board, square on */
  return {x: X[i] + sx, y: 1.3, z: -0.3, r: 1.68, w: W + 0.1, yaw: 0.08, pitch: 0.25}; }
function placeCam(c){ const cam = B.cam, r = B.el.getBoundingClientRect(), fov = 15, tf = Math.tan(fov * Math.PI / 360);
  cam.aspect = Math.max(0.2, r.width / Math.max(1, r.height)); const dist = Math.max(c.r / Math.sin(fov * Math.PI / 360), (c.w || 0) / 2 / (tf * cam.aspect));   /* tall phone: back off until the room's width fits */ cam.position.set(c.x + Math.sin(c.yaw) * Math.cos(c.pitch) * dist, c.y + Math.sin(c.pitch) * dist, c.z + Math.cos(c.yaw) * Math.cos(c.pitch) * dist);
  cam.far = dist * 3; cam.near = Math.max(0.5, dist * 0.2); cam.lookAt(c.x, c.y, c.z); cam.updateProjectionMatrix(); }

/* ================= 🗂️ the homes ================= */
/* 🎒 one golf bag per kind, sewn from barn cloth (storm canvas · saddle leather · denim · hay sack · green felt): the pool prop gf-kindbag1; the clubs are added live */
/* the patch on the pocket: this kind's club head, so a small child can read the bag without words */
function bagPatch(k){ const {T} = B, [, i, , , trim] = KD[k], cv = document.createElement('canvas'); cv.width = cv.height = 192; const g = cv.getContext('2d'), C = window.NogClubs; g.fillStyle = '#2A1A0E'; g.beginPath(); g.roundRect(4, 4, 184, 184, 40); g.fill(); g.fillStyle = k === 'wedge' ? '#FFF4D6' : trim; g.beginPath(); g.roundRect(14, 14, 164, 164, 32); g.fill();
  g.save(); g.beginPath(); g.roundRect(14, 14, 164, 164, 32); g.clip(); C.drawClub(g, k, C.STARTER[k], 118, 96 - 250 * 0.85, 250, {extra: 0, len: false, flat: true}); g.restore();
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(0.18, 0.18), new T.MeshBasicMaterial({map: tx, alphaTest: 0.5})); m.position.set(CX(i), FY + 0.06 + 0.325, BZ + 0.66 + 0.155 + 0.066); m.userData.cozy = 'skip'; m.userData.ink = false; return m; }
/* an invisible box that catches the tap (clubs are thin: a small finger needs room) */
function hit(w, h, d, tapId, x, y, z){ const m = new B.T.Mesh(new B.T.BoxGeometry(w, h, d), B.hitM || (B.hitM = new B.T.MeshBasicMaterial({transparent: true, opacity: 0, depthWrite: false, colorWrite: false}))); m.position.set(x || 0, y || 0, z || 0); m.userData = {cozy: 'skip', ink: false, nbTap: tapId}; return m; }
function bin(k){ const [r] = KD[k], p = binAt(k), h = r === 0 ? hit(0.5, 1.12, 0.4, 'bin:' + k, p[0], p[1] + 0.58, p[2]) : r === 1 ? hit(0.88, 0.62, 0.8, 'bin:' + k, p[0], p[1] + 0.06, p[2]) : hit(k === 'golf' ? 1.44 : 0.98, 0.66, 1.0, 'bin:' + k, p[0], p[1] + 0.16, p[2]); B.K.scene.add(h); B.bins[k] = h; }
function pawHook(){ const {T, K} = B, {Bld, G, M} = K, g = new T.Group(), q = new Bld(); [[0, 0.62], [0.08, 0.42], [-0.04, 0.24]].forEach(([x, y]) => { q.add(G.ico1, '#5A3A22', M(x, y, 0, 0, 0, 0, 0.05, 0.04, 0.015)); [-1, 0, 1].forEach(d => q.add(G.ico1, '#5A3A22', M(x + d * 0.03, y + 0.05, 0, 0, 0, 0, 0.014))); });
  g.add(q.mesh()); g.add(hit(0.44, 1, 0.1, 'paw', 0, 0.5, 0)); g.position.set(CX(5), FY + 1.14, BZ + 0.05); K.scene.add(g); return g; }

/* one club / tin / ball, standing free (origin: club = sole · tin + ball = centre) */
const BINS = () => B.trunk ? KINDS.concat('wear') : KINDS;
function thing(k, c){ if(k === 'wear') return NogRail.costume({T: B.T, K: B.K, CH: B.CH, CZ: B.CZ}, c); const {T, PR, K} = B, {Bld, G, M} = K, C = window.NogClubs, r0 = KD[k][0], g = new T.Group(), id = c.plain ? '' : c.id;
  if(r0 === 0){ g.add(PR.make(CODE[k], {look: id, upright: true})); return g; }
  if(r0 === 1){ const d = PR.make('gf-disc1', {look: k}); d.rotation.x = Math.PI / 2; g.add(d); if(id) g.add(decal(c, 0.33, (gg, L, s) => C.drawDisc(gg, L, s / 2, s / 2, s * 0.96, {flat: true}), 0.045)); return g; }
  if(k === 'kick'){ const m = PR.make('gf-kickball1', {}); m.position.y = -0.16; g.add(m); } else { const q = new Bld(); q.add(new T.SphereGeometry(0.15, 20, 14), c.col || '#FFFFFF', M(0, 0, 0)); g.add(q.mesh()); }
  if(id || k === 'golf') g.add(decal(id ? c : C.gearLook(k, ''), k === 'kick' ? 0.33 : 0.31, (gg, L, s) => C.drawBall(gg, L, s / 2, s / 2, s * 0.98, {}), 0.15)); return g; }
/* the 2D art (NogClubs.drawDisc / drawBall = the SAME picture as the bag slot) on a little round card in front */
function decal(c, size, draw, z){ const {T} = B, cv = document.createElement('canvas'); cv.width = cv.height = 192; draw(cv.getContext('2d'), c, 192);
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.CircleGeometry(size / 2, 48), new T.MeshBasicMaterial({map: tx, alphaTest: 0.5}));
  m.position.z = z + 0.02; m.userData.cozy = 'skip'; m.userData.ink = false; m.userData.decal = true; return m; }
const GIFT = () => { const {K} = B, {Bld, G, M} = K, q = new Bld(); q.add(G.box, '#C99A5B', M(0, 0, 0, 0, 0, 0, 0.34, 0.34, 0.34)); q.add(G.box, '#E8402F', M(0, 0, 0, 0, 0, 0, 0.36, 0.36, 0.07)); q.add(G.box, '#E8402F', M(0, 0, 0, 0, 0, 0, 0.07, 0.36, 0.36));
  q.add(G.ico1, '#E8402F', M(-0.05, 0.2, 0, 0, 0, 0.6, 0.06, 0.04, 0.03)); q.add(G.ico1, '#E8402F', M(0.05, 0.2, 0, 0, 0, -0.6, 0.06, 0.04, 0.03)); const m = q.mesh(); m.userData.cozy = 'skip'; return m; };
/* every thing is made once per place (wall · bin · fan) and then only shown / hidden: nothing is rebuilt when you pick */
function item(place, k, c){ const key = place + ':' + k + '/' + c.id; let h = B.it[key]; if(h) return h; const g = new B.T.Group(), inner = thing(k, c); g.add(inner); g.traverse(x => { x.userData.cozy = 'skip'; }); g.userData.nbTap = place === 'fan' ? 'fan:' + k + '/' + c.id : 'wall:' + k; g.visible = false; B.K.scene.add(g);
  return B.it[key] = {place, k, c, g, inner, mode: 'own', s: 1}; }
function setLook(h, mode){ if(h.mode === mode) return; h.mode = mode;   /* 'own' · 'lock' (dark ghost) · 'gift' (wrapped parcel) */
  if(h.k === 'wear'){ h.inner.userData.real.visible = mode === 'own'; h.inner.userData.paper.visible = mode !== 'own'; return; }   /* ✂️ not met yet = Nog's paper pattern */
  h.inner.visible = mode !== 'gift'; if(h.gift) h.gift.visible = mode === 'gift'; else if(mode === 'gift'){ h.gift = GIFT(); h.gift.position.y = KD[h.k][0] === 0 ? 0.4 : 0; h.g.add(h.gift); }
  h.inner.traverse(x => { if(!x.isMesh) return; if(x.userData.decal){ x.visible = mode === 'own'; return; } if(!x.userData.mat0) x.userData.mat0 = x.material; x.material = mode === 'lock' ? (h.place === 'fan' || KD[h.k][0] !== 0 ? B.chalk : B.ghost) : x.userData.mat0; }); }
const modeOf = c => c.wear ? (c.own ? 'own' : 'lock') : c.plain ? 'own' : !(B.st.owned || {})[c.id] ? 'lock' : (B.st.seen || {})[c.id] ? 'own' : 'gift';
const pickedId = k => k === 'wear' ? B.wearK || 'plain:wear' : B.st.bag[k] || 'plain:' + k;

/* 🟩 the felt board Nog rolls down in front of the wall (one board, it moves to the room you are in) */
function board(PR){ const {T, K} = B, g = new T.Group(), BAY = document.documentElement.classList.contains('nogbay'), fb = PR.make('gf-feltboard1', {}); g.add(BAY ? cool(fb, true) : fb);
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 112; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const pl = new T.Mesh(new T.PlaneGeometry(1.75, 0.255), new T.MeshBasicMaterial({map: tx, transparent: true})); pl.position.set(0, -0.2, 0.05); pl.userData.ink = false; g.add(pl);
  g.traverse(x => { x.userData.cozy = 'skip'; }); if(window.NogRail){ const q = NogRail.rod({T, K, CZ: B.CZ}); q.position.set(0, RODY - TOP, 0.1); q.userData.cozy = 'skip'; q.visible = false; g.add(q); B.rod = q; }
  g.visible = false; g.position.set(0, TOP, FZ); K.scene.add(g); B.board = g; B.btx = tx; B.bcv = cv; }
function title(){ const g = B.bcv.getContext('2d'), k = B.sortK, s = KD[k][2]; g.clearRect(0, 0, 768, 112); g.font = '700 74px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#17392A'; g.lineWidth = 12; g.strokeText(s, 384, 60); g.fillStyle = '#FFF4D6'; g.fillText(s, 384, 60); B.btx.needsUpdate = true; }

function show(list, st){ if(!B) return; B.list = k => k === 'wear' ? NogRail.list(st.worn) : list(k); B.st = st; if(B.K && B.cam) sync(); }
function sync(){ if(!B || !B.K || !B.st || !B.list) return; if(!B.board) return;
  Object.values(B.it).forEach(h => { if(h.place !== 'fan') h.g.visible = false; });
  KINDS.forEach(k => { const [r] = KD[k], all = B.list(k), pid = pickedId(k), open = B.sortK === k, pc = all.find(c => c.id === pid) || all[0];
    /* the wall = the one you picked */
    { const h = item('wall', k, pc), p = wallAt(k); h.g.position.set(p[0], p[1], p[2]); h.s = r === 0 ? 1.06 : r === 1 ? 1.5 : 1.35; h.g.scale.setScalar(h.s); h.g.rotation.y = r === 0 ? -0.18 : 0; if(!h.hit){ h.hit = hit(r === 0 ? 0.5 : 0.4, r === 0 ? 1 : 0.4, 0.06, 'wall:' + k, 0, r === 0 ? 0.42 : 0, 0); h.g.add(h.hit); } h.g.visible = !(B.sortK && KD[B.sortK][0] === r); }   /* the board hangs in front of that wall */
    /* the bin = everything else of that kind (dark = still to win) · open = they are up on the board */
    if(!open) all.filter(c => c !== pc).sort((a, b) => (modeOf(a) === 'lock') - (modeOf(b) === 'lock')).slice(0, r === 0 ? 5 : 4).forEach((c, i) => { const h = item('bin', k, c), p = binAt(k), m = modeOf(c); setLook(h, m === 'gift' && r === 0 ? 'own' : m); h.g.visible = true; h.g.userData.nbTap = 'bin:' + k;
      if(r === 0){ const a = i * 1.257 + 0.5, q = 0.085; h.g.position.set(p[0] + Math.cos(a) * q, p[1] + 1.03 + (i % 2) * 0.05, p[2] + Math.sin(a) * q); h.g.rotation.set(Math.PI, a + 0.6, 0); h.g.scale.setScalar(0.86); }
      else if(r === 1){ const s = 0.33 - i * 0.2, y = 0.07 + i * 0.012; h.g.position.set(p[0] + (i % 2 ? 0.16 : -0.16), p[1] + Math.cos(TILT) * y - Math.sin(TILT) * -s * -1, p[2] + Math.sin(TILT) * y + Math.cos(TILT) * -s); h.g.position.y = p[1] + Math.cos(TILT) * y + Math.sin(TILT) * s; h.g.rotation.set(TILT - Math.PI / 2, 0, 0); h.g.scale.setScalar(1.05); }
      else { h.g.position.set(p[0] + (k === 'kick' ? -0.2 + i * 0.4 : -0.42 + i * 0.42), p[1] + 0.31, p[2] + 0.17); h.g.scale.setScalar(m === 'gift' ? 0.75 : 1); } }); });
  layFan(); tags(); }
/* the board's page: everything of the open kind side by side, 5 a page (3 on a tall phone) */
function layFan(){ if(B.rod) B.rod.visible = B.sortK === 'wear'; const k = B.sortK, tb = B.el.querySelector('.nb-back'), pg = B.el.querySelector('.nb-pages'), [l, r] = B.el.querySelectorAll('.nb-arrows button'); Object.values(B.it).forEach(h => { if(h.place === 'fan') h.g.visible = false; });
  const i = ROOMS.indexOf(B.room); tb.hidden = i < 0 || (!k && !!B.o.solo); tb.textContent = k ? '‹ ' + (k === 'wear' ? 'Trunk' : ['All bags', 'The tray', 'The cart'][KD[k][0]]) : '‹ All rooms';
  if(!k){ pg.hidden = true; l.disabled = i === 0; r.disabled = i === 2; B.pages = 1; return; }
  const box = B.el.getBoundingClientRect(), per = box.height > box.width * 1.05 || box.width < 560 ? 3 : 5, all = B.list(k), room = KD[k][0]; B.per = per; B.pages = Math.max(1, Math.ceil(all.length / per)); B.page = Math.max(0, Math.min(B.pages - 1, B.page));
  l.disabled = B.page === 0; r.disabled = B.page >= B.pages - 1; pg.hidden = B.pages < 2; pg.textContent = (B.page + 1) + ' / ' + B.pages; pg.classList.add('side');
  const row = all.slice(B.page * per, B.page * per + per), few = per === 5 && room > 0 && row.length <= 3, gap = few ? 0.95 : per === 3 ? 0.68 : 0.62, big = few ? 2.15 : per === 3 ? 1.7 : 1.6; B.gap = gap; B.drop = 0.17 * big + 0.06;
  row.forEach((c, n) => { const h = item('fan', k, c); setLook(h, modeOf(c)); h.x = X[room] + (n - (row.length - 1) / 2) * gap; h.y = k === 'wear' ? RODY - 1.152 * WS : room === 0 ? TOP - BH + 0.27 : TOP - 0.83; h.n = n; h.s = k === 'wear' ? WS : room === 0 ? 0.98 : big; if(h.mode === 'gift') h.s *= 0.95; h.g.visible = true; h.g.position.set(h.x, h.y, FZ + 0.1); h.g.rotation.y = room === 0 ? -0.18 : 0;
    if(!h.hit){ h.hit = hit(room === 0 ? 0.56 : 0.38, room === 0 ? 1.05 : 0.4, 0.1, h.g.userData.nbTap, 0, room === 0 ? 0.42 : 0, 0.02); h.g.add(h.hit); }
    try { const on = pickedId(k) === c.id; if(!B.pg && window.PickGlow) B.pg = PickGlow.make(B.K, {cam: () => B.cam}); if(B.pg) B.pg.set(h.g, on, {look: 'gold', thin: k === 'wear' ? 0.035 : 0}); else B.K.select(h.inner, on, '#FFD23F'); } catch(e){} });   /* gold line = the one on the wall */
  fanTick(0); }
/* the board rolls down (0 → 1), then the things pop on one by one · closing = it rolls up */
function fanTick(dt){ const want = B.sortK ? 1 : 0; B.moving = false; if(B.fanT !== want || dt === 0){ B.fanT = want ? Math.min(1, B.fanT + dt / 0.55) : Math.max(0, B.fanT - dt / 0.25); B.moving = B.fanT !== want; const u = 1 - Math.pow(1 - Math.min(1, B.fanT / 0.6), 3); if(B.board){ B.board.visible = B.fanT > 0.01; B.board.scale.set(1, Math.max(0.02, u), 1); } }
  Object.values(B.it).forEach(h => { if(h.place !== 'fan' || !h.g.visible) return; const v = Math.max(0.001, Math.min(1, (B.fanT - 0.45 - h.n * 0.06) / 0.25)), e = 1 + 2.2 * Math.pow(v - 1, 3) + 1.2 * Math.pow(v - 1, 2); let y = h.y, ry = KD[h.k][0] === 0 ? -0.18 : 0;
    if(h.hop){ h.hop += dt; const u = Math.min(1, h.hop / 0.7); y += Math.sin(u * Math.PI) * 0.18; ry += u * Math.PI * 2; B.moving = true; if(u >= 1) h.hop = 0; }
    h.g.scale.setScalar(Math.max(0.001, h.s * e)); h.g.position.y = y; h.g.rotation.y = ry; }); }
function tap(id){ const o = B.o; if(id === 'paw'){ if(o.onPick) o.onPick('paw'); return; } const [w, rest] = [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)];
  if(w === 'fan'){ const q = rest.indexOf('/'); if(o.onPick) o.onPick(rest.slice(q + 1), rest.slice(0, q)); return; }
  if(B.sortK === rest){ if(o.onBack) o.onBack(); } else if(o.onBin) o.onBin(rest); }   /* tap the open bag again = close it */
/* where a thing is, in the room */
function spot(id){ if(id === 'bin:wear') return [WEARAT[0], FY + 0.2, WEARAT[2] + 0.36]; if(id === 'paw') return [CX(5), FY + 1.5, BZ + 0.05]; if(/^bin:/.test(id)){ const p = binAt(id.slice(4)); return [p[0], p[1] + (KD[id.slice(4)][0] === 0 ? 0.4 : 0.1), p[2] + 0.15]; } if(/^wall:/.test(id)){ const p = wallAt(id.slice(5)); return [p[0], p[1] + (KD[id.slice(5)][0] === 0 ? 0.4 : 0), p[2]]; }
  const h = B.it['fan:' + (id.includes('/') ? id : B.sortK + '/' + id)]; return h && h.g.visible ? [h.x, h.y + (KD[h.k][0] === 0 ? 0.4 : 0), FZ + 0.1] : null; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
/* 🏷️ name tags: bags / lanes / bins (how many you own) · the wall (what you picked) · the board (every one, with how far a locked one is) */
function tagAt(id, cls, html, p, off){ let t = B.tagEls[id]; if(!t){ t = document.createElement('div'); B.el.querySelector('.nb-tags').appendChild(t); B.tagEls[id] = t; t.onclick = () => tap(id); } if(t._h !== html){ t.innerHTML = html; t._h = html; } t.className = 'nb-tag ' + cls; t._p = p; t._off = off || 0; t._on = true; return t; }
function tags(){ if(!B || !B.cam || !B.st || !B.list) return; const r = B.el.getBoundingClientRect(), v = new B.T.Vector3(), rm = ROOMS.indexOf(B.room), small = r.width < 560; Object.values(B.tagEls).forEach(t => { t._on = false; });
  KINDS.forEach(k => { const [q, , nm] = KD[k], all = B.list(k), own = all.filter(c => modeOf(c) !== 'lock').length, gift = all.some(c => modeOf(c) === 'gift'), p = binAt(k), at = q === 0 ? [p[0], p[1] + 0.2, p[2] + 0.2] : q === 1 ? [p[0], p[1] - 0.3, p[2] + 0.42] : [p[0], p[1] + 0.0, p[2] + 0.46];
    if(rm < 0){ if(gift) tagAt('bin:' + k, 'bin gift', '🎁', at); return; } if(q !== rm) return;
    const em = nm.slice(0, nm.indexOf(' ')), t = small && q === 0 ? em + ' ' + own + '/' + all.length : nm + ' ' + own + '/' + all.length; tagAt('bin:' + k, 'bin' + (gift ? ' gift' : '') + (B.sortK === k ? ' open' : ''), (gift ? '🎁 ' : '') + esc(t), at);
    if(!B.sortK && !(small && q === 0)){ const c = all.find(c => c.id === pickedId(k)) || all[0], w = wallAt(k); if(!c.plain) tagAt('wall:' + k, 'on', esc(c.em + ' ' + (c.short || c.name)), [w[0], w[1] - (q === 0 ? 0.03 : q === 1 ? 0.3 : 0.32), w[2]]); } });
  if(rm === 0 && !B.sortK && B.trunk){ const all = B.list('wear').slice(1); tagAt('bin:wear', 'bin', '🎭 Costumes ' + all.filter(c => c.own).length + '/' + all.length, [WEARAT[0], FY + 0.42, WEARAT[2] + 0.36]); }
  if(rm === 0 && !B.sortK && !small) tagAt('paw', '', '🐾 Empty', [CX(5), FY + 1.11, BZ + 0.1]);
  if(B.sortK && B.fanT > 0.8) Object.values(B.it).forEach(h => { if(h.place !== 'fan' || !h.g.visible) return; const c = h.c, m = h.mode; if(c.wear){ const on = pickedId('wear') === c.id; tagAt('fan:wear/' + c.id, 'fan wr ' + (m === 'lock' ? 'lock' : on ? 'on' : ''), m === 'lock' ? esc(c.name) + '<i>Not met yet</i>' : esc(c.name) + (on ? '<i>✔ wearing</i>' : ''), [h.x, h.y - 0.05, FZ + 0.14]).style.width = ''; return; } const p = m === 'lock' && B.st.prog ? B.st.prog(c) : null, on = pickedId(h.k) === c.id;
    tagAt('fan:' + h.k + '/' + c.id, 'fan ' + (m === 'gift' ? 'gift' : m === 'lock' ? (c.soon ? 'soon' : 'lock') : on ? 'on' : ''), m === 'gift' ? '🎁 New!<i>Tap to unwrap</i>' : m === 'lock' ? (c.soon ? '🔜 ' : '🔒 ') + esc(c.name) + (p && p.txt ? '<i>' + esc(p.txt) + '</i>' : '') : esc((c.plain ? '' : c.em + ' ') + c.name) + (on ? '<i>✔ on the wall</i>' : ''), [h.x, h.y - (KD[h.k][0] === 0 ? 0.03 : B.drop), FZ + 0.14]).style.width = ''; });
  Object.keys(B.tagEls).forEach(id => { const t = B.tagEls[id]; if(!t._on){ t.classList.add('hide'); return; } v.set(t._p[0], t._p[1], t._p[2]).project(B.cam); const x = (v.x + 1) / 2 * r.width, y = (1 - v.y) / 2 * r.height; if(v.z > 1 || x < -20 || x > r.width + 20 || y < 0 || y > r.height - 12){ t.classList.add('hide'); return; }
    t.style.left = Math.round(x) + 'px'; t.style.top = Math.round(y) + 'px'; if(/^fan:/.test(id)){ const q = v.set(t._p[0] + B.gap, t._p[1], t._p[2]).project(B.cam); t.style.maxWidth = Math.round((q.x + 1) / 2 * r.width - x - 6) + 'px'; } });
  /* neighbours that would touch take turns on two lines */
  ['bin:', 'wall:'].forEach(w => { const vis = Object.keys(B.tagEls).filter(id => id !== 'bin:wear' && (id.startsWith(w) || (w === 'wall:' && id === 'paw')) && !B.tagEls[id].classList.contains('hide')).map(id => B.tagEls[id]).sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left)); let last = -1e9, down = false;
    vis.forEach(t => { const x = parseFloat(t.style.left), hw = (t.offsetWidth || 60) / 2; if(x - hw < last + 3 && !down){ down = true; t.style.top = (parseFloat(t.style.top) + 23) + 'px'; } else down = false; last = x + hw; }); }); }
function room(k, sortK){ if(!B) return; const same = B.room === (k || '') && B.sortK === (sortK || ''); if((sortK || '') !== B.sortK){ B.page = 0; if(sortK) B.fanT = 0; } B.room = k || ''; B.sortK = sortK || '';
  if(!B.cam || !B.board) return; const i = ROOMS.indexOf(B.room); if(sortK){ B.board.position.x = X[i]; title(); if(!same && B.list){ const n = B.list(sortK).findIndex(c => c.id === pickedId(sortK)), box = B.el.getBoundingClientRect(), per = box.height > box.width * 1.05 || box.width < 560 ? 3 : 5; B.page = Math.max(0, Math.floor(n / per)); } }
  B.el.classList.toggle('fan', !!sortK); if(!same || !B.walked){ const c = B.camA && B.camT < 1 ? B.camNow : B.camB; B.camA = Object.assign({}, c || B.camB); B.camB = camFor(B.room, B.sortK); B.camT = 0; const tx = i < 0 ? X[1] + 1.25 : X[i] + 1.45; B.walk = {x0: B.A.root.position.x, x1: tx, t: 0}; B.walked = true; } sync(); }
function walkTick(dt, t){ const A = B.A; if(!A) return; const w = B.walk;
  if(w){ w.t = Math.min(1, w.t + dt / Math.max(0.35, Math.abs(w.x1 - w.x0) / 3.2)); A.root.position.x = w.x0 + (w.x1 - w.x0) * w.t; A.root.rotation.y = w.x1 > w.x0 ? Math.PI / 2 : -Math.PI / 2;
    try { B.CH.poseAvatar(A, 'walk', t, dt); } catch(e){} if(w.t >= 1){ B.walk = null; } return; }
  A.root.rotation.y += (-0.45 - A.root.rotation.y) * Math.min(1, dt * 6); try { B.CH.poseAvatar(A, 'idle', t, dt); } catch(e){} }
/* 📸 nog-ch6: a real 3D picture of one thing for the 🎒 bag under the barn (NogBag): the club / tin / ball alone in front of the barn's own renderer, copied out, then the barn is drawn again in the same tick (nobody sees it). Made once per thing. null = not ready */
const SHOTS = {}, SHOT = 256;
function vivid(cv){ const g = cv.getContext('2d'), im = g.getImageData(0, 0, cv.width, cv.height), d = im.data; for(let i = 0; i < d.length; i += 4){ if(!d[i + 3]) continue; const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; for(let j = 0; j < 3; j++){ const v = (l + (d[i + j] - l) * 1.35) / 255; d[i + j] = 255 * Math.min(1, v + 0.42 * v * (1 - v)); } } g.putImageData(im, 0, 0); }   /* small pictures need a bit more colour and light */
function portrait(k, c){ const key = k + '/' + c.id; if(SHOTS[key]) return SHOTS[key]; if(!B || !B.K || !B.cam || !B.ready || !B.live) return null; const {T, K} = B, sc = K.scene, g = new T.Group(), inner = thing(k, c), club = KD[k][0] === 0; g.add(inner); g.traverse(x => { x.userData.cozy = 'skip'; });
  if(club){ inner.rotation.set(0, 0, Math.PI); g.rotation.set(0.32, k === 'putter' ? 0.5 : -0.55, 0); }
  if(club) g.traverse(m => { if(!m.isMesh) return; const G0 = m.geometry = m.geometry.clone(), C = G0.attributes.color, K0 = G0.attributes.bk; if(K0) K0.array.fill(0); if(C) for(let i = 0; i < C.array.length; i++) C.array[i] = 1 - Math.pow(1 - Math.min(1, C.array[i]), 1.5); });   /* head up in the bag: the shade painted for the ground would sit on top */
  const bg0 = sc.background; sc.background = null; const vis = sc.children.map(o => [o, o.visible]); vis.forEach(([o]) => { if(!o.isLight) o.visible = false; }); sc.add(g); g.updateMatrixWorld(true);
  const b = new T.Box3(), q = new T.Box3(); g.traverse(m => { if(!m.isMesh || m.userData.ink === true) return; if(!club){ b.expandByObject(m); return; } const p = m.geometry.attributes.position, v = new T.Vector3(); for(let i = 0; i < p.count; i++){ v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if(v.y > -0.17) b.expandByPoint(v); } });
  const cen = b.getCenter(new T.Vector3()), size = b.getSize(new T.Vector3()), cv = B.el.querySelector('canvas'), W = cv.width, H = cv.height, px = Math.min(W, H, SHOT * 2), half = Math.max(size.x, size.y) * 0.56, cam = new T.PerspectiveCamera(8, W / H, 0.1, 60), dist = half * (H / px) / Math.tan(4 * Math.PI / 180);
  cam.position.set(cen.x, cen.y, cen.z + dist); cam.near = Math.max(0.05, dist - 3); cam.far = dist + 3; cam.lookAt(cen); cam.updateProjectionMatrix(); let out = null;
  try { K.render(cam); out = document.createElement('canvas'); out.width = out.height = SHOT; out.getContext('2d').drawImage(cv, (W - px) / 2, (H - px) / 2, px, px, 0, 0, SHOT, SHOT); vivid(out); SHOTS[key] = out; } catch(e){ console.warn('[barn] picture', e); out = null; }
  sc.background = bg0; sc.remove(g); if(club) g.traverse(m => { if(m.isMesh) m.geometry.dispose(); }); vis.forEach(([o, v]) => { o.visible = v; }); try { K.render(B.cam); } catch(e){} return out; }
/* 🎭 nog-ch5: you put a costume on (own face, own hair) · 'plain:wear' = your own clothes again. Each one is made once */
function wear(id){ if(!B || !B.A || !B.CH) return; const c = id && id !== 'plain:wear' ? NogRail.list(B.st && B.st.worn).find(x => x.id === id) : null, old = B.A; let A = B.own;
  if(c){ B.fits = B.fits || {}; A = B.fits[id]; if(!A){ try { A = NogCast.outfit(B.CH, c.dress, B.o.av || {}, B.b3); } catch(e){ console.error('[barn] costume', e); return; } A.root.traverse(x => { x.userData.cozy = 'skip'; }); B.K.scene.add(A.root); B.fits[id] = A; } }
  B.wearK = c ? id : ''; if(A !== old){ A.root.position.copy(old.root.position); A.root.rotation.copy(old.root.rotation); old.root.visible = false; A.root.visible = true; B.A = A; if(B.shade) B.shade.remove(); B.shade = B.BL.follow(A.root, 0.62); } try { B.CH.act(A, 'wave', 1.2); } catch(e){} }
function pop(id){ if(!B) return; const h = B.it['fan:' + B.sortK + '/' + id]; if(h) h.hop = 0.001; try { B.CH.act(B.A, 'wave', 1.2); } catch(e){} }

window.NogBarn = {open, close, KD, version: 'nog-ch5'};
})();
