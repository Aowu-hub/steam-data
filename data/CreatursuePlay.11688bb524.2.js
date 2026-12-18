
(function(){
'use strict';
if(window.CreatursuePlay) return;
const HOME = {tokay: ['hollow', 'crack', 'logtunnel', 'burrow'], hornbill: ['perch'], elephant: ['open', 'grass', 'reeds']};   /* where each one likes to hide (🫥 World hides) */
const SAYS = {behind: ['Something is in the way!', 'Leaves or bark cover it — move a little'], almost: ['Almost!', 'Only a bit of it shows — move a little'], none: ['Nothing in the frame', 'Look for a rustle, a ripple or eye-shine'],
  small: ['Too small', 'Turn the lens ring to zoom in'], edge: ['Off to the side', 'Put it in the middle'], far: ['Too far for this lens', 'Creep closer, quietly']};
const FILM = [36, 30, 24, 20, 16, 12], GOAL = [3, 4, 5, 6, 6, 7];
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

function boot(o){
  return ThreeKit.boot({canvas: o.canvas, root: o.root, store: 'creatursue', kind: ['🔭', 'Walking into the rainforest', 'bob'], kindKey: 'creatursue3d', player: o.player || '', page: 'Creatursue', meter: false, shade: 'rich'})   /* 🌤️ cs-look1: Rich Soft (Aowu ok 2026-12-18, 3DKit 3d-pick1) */.then(K => make(K, o));
}

function make(K, o){
  const {T, scene} = K, E = window.CreatursueEngine, CH = ThreeChibi.make(K), CAM = CreatursueCamera.make(K), CC = window.CreatursueCreatures;
  if(CC && CC.use) CC.use(K);
  const root = o.root, cv = o.canvas;
  const cam = new T.PerspectiveCamera(55, 1, 0.08, 400);
  const VF = CreatursueCamera.viewfinder(root);
  /* 🧭 HUD (story UI: brass + leather + field-book paper) */
  const hud = document.createElement('div'); hud.className = 'csp-hud';
  hud.innerHTML = '<div class="csp-roam"><div class="csp-comp"><div class="csp-rose"><span style="top:15%">N</span><span style="top:85%">S</span><span style="left:15%">W</span><span style="left:85%">E</span></div><div class="csp-clue off"><i></i></div><em></em></div>'
    + '<div class="csp-move">🚶 Walk<u>🍃🍃</u></div><button class="csp-crouch" aria-label="Crouch">🧎</button><button class="csp-cam" aria-label="Lift the camera"><i></i><b>CAMERA</b></button></div>'
    + '<div class="csp-page"><big>📖</big><div><span class="csp-pn">Field book</span><s class="csp-pg"></s></div></div><div class="csp-stick"><i></i></div><div class="csp-go"></div>';
  root.appendChild(hud);
  const q = c => hud.querySelector(c), stickEl = q('.csp-stick'), knob = q('.csp-stick i');
  let R = null, SLEEP = true, PAUSED = false, W = null;
  const IN = {kx: 0, kz: 0, sx: 0, sz: 0, sm: 0, run: 0, tip: 0, look: 0, lookV: 0, stick: null, drag: null, tap: null};

  /* ================= 🌴 a trip = a new map + creatures ================= */
  function trip(c){
    stop(); SLEEP = false; PAUSED = false;
    const lvl = Math.max(0, Math.min(5, c.level | 0)), L = E.LEVELS[lvl], size = c.size === 'm' ? 'm' : 's', seed = (c.seed >>> 0) || 7;
    W = CreatursueWorld.build(K, {type: 'rainforest', size, seed, time: 'day'}); scene.add(W.root); W.apply(scene);
    const rnd = E.rng(seed ^ 0x51a7);
    const A = CH.makeAvatar({preset: 'adv', main: 'none', off: 'none'}, {look: CH.lookOf ? CH.lookOf(c.avatar || {}) : undefined}); scene.add(A.root);
    const me = {x: W.camp.x + 1, z: W.camp.z - 10, yaw: 0, pitch: -0.12, vy: 0, crouch: false, A, move: 'walk', speed: 0};
    /* 🔊 noise ring on the grass (see-through → the ID pass never counts it) */
    const ring = new T.Mesh(new T.RingGeometry(0.94, 1, 48), new T.MeshBasicMaterial({color: 0xFFF2C0, transparent: true, opacity: 0.35, depthWrite: false, fog: false}));
    ring.rotation.x = -Math.PI / 2; ring.userData.csSkip = true; scene.add(ring);
    const ids = (CC ? E.draw(c.book, {type: 'rainforest', size, seed, only: CC.IDS}).ids : []);
    const out = [];
    const per = size === 'm' ? 3 : 2;
    ids.forEach((id, k) => { for(let n = 0; n < per; n++){
      const g = CC.make(id, K), h = new T.Group(); h.add(g); scene.add(h);
      const cr = {id, g, h, tier: E.ALL[id].tier, acts: (g.userData.acts || ['idle']).filter(a => a !== 'idle' && a !== 'hide'), state: 'out', t: 0, at: 0, act: 'idle', actT: 0, spot: null, next: 4 + rnd() * 8, n: out.length};
      out.push(cr); } });
    /* 🐘 first 10 s (spine §1b When): one big calm creature in view of base camp */
    R = {c, lvl, L, size, seed, rnd, A, me, ring, out, t: 0, photos: 0, stars: 0, actions: 0, film: c.film || FILM[lvl], goal: c.goal || GOAL[lvl], lens: false, zoom: 1.5, auto: L.auto, held: 0, mt: 0, last: null,
      noiseT: 0, chunkT: 0, done: false, seen: {}, pageId: null};
    const firstEle = out.find(cr => cr.id === 'elephant');
    out.forEach(cr => { if(cr === firstEle) place(cr, {x: me.x + 3, z: me.z - 12, kind: 'open', fx: -0.3, fz: 1}); else place(cr, pickSpot(cr, true)); });
    VF.setFilm(R.film).setZoom(R.zoom).auto(R.auto).time('day').say('', '').show(false); hud.classList.remove('lens'); q('.csp-cam').classList.add('glow');
    q('.csp-crouch').classList.remove('on'); page(firstEle ? 'elephant' : ids[0]);
    K.fogFor(cam, true); W.update(me.x, me.z); placeMe(0); camRoam(1);
    say('Lift the 📷 camera — something big is by the trail!');
    return R;
  }
  function pickSpot(cr, start){
    const list = spotsFor0(cr.id).filter(s => !R || !R.out.some(o2 => o2 !== cr && o2.spot && o2.spot.x === s.x && o2.spot.z === s.z));
    const me = R ? R.me : {x: 0, z: 0, yaw: 0}, camE = {x: me.x, z: me.z, yaw: -me.yaw, fov: 70};
    let s = start ? null : E.spawnSpot(list, camE, R ? R.rnd : Math.random, {rmin: 14, rmax: 46});
    if(!s){ const far = list.filter(p => Math.hypot(p.x - me.x, p.z - me.z) > (start ? 16 : 10)); const L2 = far.length ? far : list; s = L2[Math.floor((R ? R.rnd() : Math.random()) * L2.length)]; }
    return s;
  }
  function spotsFor0(id){ const kinds = HOME[id] || ['open'];
    return [].concat(W.hides.filter(h => kinds.includes(h.kind)).map(h => ({x: h.x, z: h.z, y: h.y, fx: h.fx, fz: h.fz, kind: h.kind})),
      kinds.includes('open') ? W.spots.filter(s => s.zone === 'ground').map(s => ({x: s.x, z: s.z, kind: 'open'})) : []); }
  function place(cr, s){
    if(!s) return; cr.spot = s; const y = s.y != null ? s.y : W.h(s.x, s.z);
    cr.h.position.set(s.x, y, s.z); cr.h.rotation.y = Math.atan2(s.fx != null ? s.fx : 0.3, s.fz != null ? s.fz : 1); cr.h.visible = true; cr.state = 'out'; cr.t = 0; cr.g.scale.setScalar(1);
  }
  function stop(){
    SLEEP = true; if(!R && !W) return;
    if(R){ R.out.forEach(cr => { scene.remove(cr.h); dispose(cr.h); }); scene.remove(R.A.root); try{ CH.disposeAvatar && CH.disposeAvatar(R.A); }catch(e){} scene.remove(R.ring); dispose(R.ring); }
    if(W){ scene.remove(W.root); dispose(W.root); } R = null; W = null; VF.show(false); hud.classList.remove('lens'); stickEl.classList.remove('on');
  }
  function dispose(g){ g.traverse(x => { if(x.geometry) x.geometry.dispose(); }); }
  const say = t => { if(R && R.c.on && R.c.on.say) R.c.on.say(t); };
  function page(id){ if(!R || !id) return; R.pageId = id; const s = E.pageState(R.c.book, id), sp = E.ALL[id];
    q('.csp-page big').textContent = sp.em; q('.csp-pn').textContent = sp.name.split(' ').slice(-1)[0]; q('.csp-pg').textContent = '●'.repeat(Math.min(s.g, s.spots)) + '○'.repeat(Math.max(0, s.spots - s.g)); }

  /* ================= 🕹️ input ================= */
  const box = () => cv.getBoundingClientRect();
  cv.style.touchAction = 'none';
  cv.addEventListener('pointerdown', e => {
    if(SLEEP || PAUSED || !R) return; const r = box(), x = e.clientX - r.left, left = x < r.width * 0.45 && !R.lens;
    if(left && e.pointerType !== 'mouse' && IN.stick == null){ IN.stick = {id: e.pointerId, x0: e.clientX, y0: e.clientY}; stickEl.style.left = x + 'px'; stickEl.style.top = (e.clientY - r.top) + 'px'; stickEl.classList.add('on'); knob.style.transform = ''; }
    else if(IN.drag == null){ IN.drag = {id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now()}; }
    try{ cv.setPointerCapture(e.pointerId); }catch(x2){} e.preventDefault();
  });
  cv.addEventListener('pointermove', e => {
    if(!R) return;
    if(IN.stick && e.pointerId === IN.stick.id){ let dx = e.clientX - IN.stick.x0, dy = e.clientY - IN.stick.y0; const d = Math.hypot(dx, dy), m = 46; if(d > m){ dx *= m / d; dy *= m / d; }
      IN.sx = dx / m; IN.sz = dy / m; IN.sm = Math.min(1, d / m); knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; }
    else if(IN.drag && e.pointerId === IN.drag.id){ const k = R.lens ? 0.0042 / R.zoom : 0.0065; R.me.yaw -= (e.clientX - IN.drag.x) * k; R.me.pitch = Math.max(-0.9, Math.min(0.75, R.me.pitch - (e.clientY - IN.drag.y) * k)); IN.drag.x = e.clientX; IN.drag.y = e.clientY; }
  });
  const up = e => {
    if(IN.stick && e.pointerId === IN.stick.id){ IN.stick = null; IN.sx = IN.sz = IN.sm = 0; stickEl.classList.remove('on'); }
    if(IN.drag && e.pointerId === IN.drag.id){ const d = IN.drag; IN.drag = null;
      if(R && R.L.tapGo && !R.lens && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8 && performance.now() - d.t0 < 350) tapGo(e.clientX, e.clientY); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { if(R && R.lens){ zoomTo(R.zoom - Math.sign(e.deltaY) * 0.25); e.preventDefault(); } }, {passive: false});
  const KEYS = {};
  addEventListener('keydown', e => { if(SLEEP || !R || R.done) return; const k = e.code; KEYS[k] = 1;
    if(k === 'KeyC' && !e.repeat) crouch(); else if((k === 'Space' || k === 'KeyF') && !e.repeat) lens(!R.lens); else if(k === 'Enter' && R.lens && !e.repeat) snap(false);
    else if(k === 'Equal' || k === 'NumpadAdd') zoomTo(R.zoom + 0.25); else if(k === 'Minus' || k === 'NumpadSubtract') zoomTo(R.zoom - 0.25); else if(k === 'Escape' && R.lens) lens(false);
    if(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault(); });
  addEventListener('keyup', e => { KEYS[e.code] = 0; });
  q('.csp-cam').onclick = () => lens(true); q('.csp-crouch').onclick = () => crouch();
  VF.onSnap(() => snap(false)).onLower(() => lens(false));
  if(VF.onZoom) VF.onZoom(z => zoomTo(z)); if(VF.onAuto) VF.onAuto(() => { if(R){ R.auto = !R.auto; VF.auto(R.auto); } });
  function crouch(){ if(!R) return; R.me.crouch = !R.me.crouch; q('.csp-crouch').classList.toggle('on', R.me.crouch); }
  function zoomTo(z){ if(!R) return; R.zoom = Math.max(1, Math.min(4, z)); VF.setZoom(R.zoom); }
  function lens(on){ if(!R || R.done) return; R.lens = !!on; VF.show(R.lens); hud.classList.toggle('lens', R.lens); q('.csp-cam').classList.remove('glow'); R.held = 0;
    stickEl.classList.remove('on'); IN.stick = null; IN.sx = IN.sz = IN.sm = 0;
    if(R.lens){ VF.say(R.auto ? 'Hold it steady…' : 'Frame it, then SNAP', '', R.auto ? 'AUTO snaps when it is clear' : ''); R.me.pitch = Math.max(-0.35, Math.min(0.6, R.me.pitch + 0.12)); } else VF.say('', ''); }
  function tapGo(cx, cy){ const r = box(), nx = (cx - r.left) / r.width * 2 - 1, ny = -((cy - r.top) / r.height) * 2 + 1;
    const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(nx, ny), cam); const pl = new T.Plane(new T.Vector3(0, 1, 0), -W.h(R.me.x, R.me.z)), hit = new T.Vector3();
    if(!ray.ray.intersectPlane(pl, hit)) return; R.go = {x: hit.x, z: hit.z}; const gEl = q('.csp-go'); gEl.style.left = (cx - r.left) + 'px'; gEl.style.top = (cy - r.top) + 'px'; gEl.style.display = 'block'; setTimeout(() => { gEl.style.display = 'none'; }, 600); }

  /* ================= 🚶 the explorer ================= */
  function moveKind(){ const me = R.me, kb = (KEYS.KeyW || KEYS.ArrowUp || KEYS.KeyS || KEYS.ArrowDown || KEYS.KeyA || KEYS.KeyD) ? 1 : 0;
    const mag = IN.stick ? IN.sm : kb ? 1 : R.go ? 0.7 : 0;
    if(!mag) return me.crouch ? 'crouch' : 'still';
    if(me.crouch) return 'crouch'; if(R.lens) return 'tiptoe';
    if(KEYS.ShiftLeft || KEYS.ShiftRight || (IN.stick && mag < 0.45)) return 'tiptoe';
    if(KEYS.KeyR || (IN.stick && mag > 0.96)) return 'run'; return 'walk'; }
  function placeMe(dt){
    const me = R.me; let ix = 0, iz = 0;
    if(KEYS.KeyA) ix -= 1; if(KEYS.KeyD) ix += 1; if(KEYS.KeyW || KEYS.ArrowUp) iz -= 1; if(KEYS.KeyS || KEYS.ArrowDown) iz += 1;
    if(KEYS.ArrowLeft) me.yaw += dt * 1.9; if(KEYS.ArrowRight) me.yaw -= dt * 1.9;
    if(IN.stick){ ix = IN.sx; iz = IN.sz; }
    let mv = moveKind(); me.move = mv;
    if(R.go && !IN.stick && !ix && !iz){ const dx = R.go.x - me.x, dz = R.go.z - me.z, d = Math.hypot(dx, dz); if(d < 0.4) R.go = null; else { const wy = Math.atan2(-dx, -dz); me.yaw += ang(wy - me.yaw) * Math.min(1, dt * 4); iz = -1; } }
    else if(ix || iz) R.go = null;
    const M = E.MOVES[mv === 'still' ? 'walk' : mv] || E.MOVES.walk, spd = mv === 'still' ? 0 : M.spd * (mv === 'crouch' && !ix && !iz ? 0 : 1);
    const l = Math.hypot(ix, iz); let vx = 0, vz = 0;
    if(l > 0.05 && spd > 0){ const s = Math.sin(me.yaw), c = Math.cos(me.yaw), fx = ix / Math.max(1, l), fz = iz / Math.max(1, l);
      vx = (fx * c + fz * s) * spd; vz = (-fx * s + fz * c) * spd; }
    me.speed = Math.hypot(vx, vz);
    let nx = me.x + vx * dt, nz = me.z + vz * dt; const H = W.half - 2; nx = Math.max(-H, Math.min(H, nx)); nz = Math.max(-H, Math.min(H, nz));
    for(const tr of W.trees){ const dx = nx - tr.x, dz = nz - tr.z, d = Math.hypot(dx, dz), rr = tr.r + 0.35; if(d < rr && d > 1e-4){ nx = tr.x + dx / d * rr; nz = tr.z + dz / d * rr; } }
    if(W.big){ const dx = nx - W.big.x, dz = nz - W.big.z, d = Math.hypot(dx, dz), rr = (W.big.r || 2.6) + 0.4; if(d < rr && d > 1e-4){ nx = W.big.x + dx / d * rr; nz = W.big.z + dz / d * rr; } }
    me.x = nx; me.z = nz;
    const A = me.A, gy = W.h(me.x, me.z); A.root.position.set(me.x, gy, me.z); A.baseY = gy;
    if(me.speed > 0.05) A.root.rotation.y += ang(Math.atan2(vx, vz) - A.root.rotation.y) * Math.min(1, dt * 10); else if(R.lens) A.root.rotation.y = me.yaw + Math.PI;
    const pose = R.lens ? (me.crouch ? 'crouch' : 'look') : me.crouch ? 'crouch' : me.speed > 3.5 ? 'run' : me.speed > 0.05 ? 'walk' : 'idle';
    try{ CH.poseAvatar(A, pose, R.t, dt); }catch(e){}
    A.root.visible = !R.lens;
    const nr = mv === 'still' ? 0 : E.noiseR(mv, R.lvl); R.noise = nr;
    R.ring.position.set(me.x, gy + 0.06, me.z); const cur = R.ring.scale.x || 0.01, want = Math.max(0.01, nr); R.ring.scale.setScalar(cur + (want - cur) * Math.min(1, dt * 6)); R.ring.visible = nr > 0.3 && !R.lens;
  }
  const eyeY = () => R.me.crouch ? 0.82 : 1.42;
  function camRoam(dt){
    const me = R.me, gy = W.h(me.x, me.z), d = me.crouch ? 3.4 : 4.4, cp = Math.cos(me.pitch * 0.6 - 0.32), sp = Math.sin(me.pitch * 0.6 - 0.32);
    const tx = me.x + Math.sin(me.yaw) * d * cp, tz = me.z + Math.cos(me.yaw) * d * cp; let ty = gy + 1.3 - sp * d + (me.crouch ? -0.3 : 0);
    ty = Math.max(ty, W.h(tx, tz) + 0.5);
    const k = Math.min(1, dt * 8); cam.position.x += (tx - cam.position.x) * k; cam.position.y += (ty - cam.position.y) * k; cam.position.z += (tz - cam.position.z) * k;
    /* the camera sits BEHIND (+ yaw back) → look at the explorer's shoulder, a little ahead */
    const lx = me.x - Math.sin(me.yaw) * 2.2, lz = me.z - Math.cos(me.yaw) * 2.2;
    cam.lookAt(lx, gy + 1.15 + me.pitch * 2.2, lz); cam.fov = 55; cam.updateProjectionMatrix();
  }
  function camLens(){
    const me = R.me, gy = W.h(me.x, me.z); cam.position.set(me.x, gy + eyeY(), me.z);
    cam.rotation.order = 'YXZ'; cam.rotation.set(me.pitch, me.yaw, 0); cam.fov = CAM.lens(R.zoom).fov; cam.updateProjectionMatrix();
  }

  /* ================= 🐾 creatures: idle · trait shows · peek · hide · re-hide ================= */
  function creatures(dt){
    const me = R.me;
    R.out.forEach(cr => {
      cr.t += dt;
      if(cr.state === 'gone'){ if(cr.t > cr.back){ const s = pickSpot(cr, false); if(s){ place(cr, s); cr.g.userData.act && cr.g.userData.act('idle', 0); } else cr.t = 0; } return; }
      if(cr.state === 'left') return;
      if(cr.state === 'show'){ cr.actT += dt; cr.g.userData.act(cr.act, cr.actT); if(cr.actT > 2.6){ vanish(cr, 5 + R.rnd() * 5); } return; }
      if(cr.state === 'peek' || cr.state === 'duck'){ cr.actT += dt; cr.g.userData.act('hide', Math.min(cr.actT, 1.2)); if(cr.actT > (cr.state === 'peek' ? 1.4 : 3)){ cr.state = 'out'; cr.actT = 0; } return; }
      /* out: idle, and now and then a trait act on its own (a snap during it = 🎬 action shot) */
      if(cr.act !== 'idle'){ cr.actT += dt; cr.g.userData.act(cr.act, cr.actT); if(cr.actT > 2.2){ cr.act = 'idle'; cr.actT = 0; cr.next = 5 + R.rnd() * 9; } }
      else { cr.g.userData.act('idle', cr.t); cr.next -= dt; if(cr.next < 0 && cr.acts.length){ cr.act = cr.acts[Math.floor(R.rnd() * cr.acts.length)]; cr.actT = 0; } }
      /* face the explorer a little when close and calm (never in hollows) */
    });
    R.noiseT -= dt; if(R.noiseT > 0) return; R.noiseT = 0.25;
    const mv = me.move === 'still' ? null : me.move;
    if(!mv) return;
    R.out.forEach(cr => { if(cr.state !== 'out') return; const d = Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z), h = E.hears(cr.tier, d, mv, R.lvl);
      if(!h) return; if(R.c.on && R.c.on.noise) R.c.on.noise({id: cr.id, how: h, move: mv});
      if(h === 'peek' || h === 'brief'){ cr.state = h === 'peek' ? 'peek' : 'duck'; cr.actT = 0; if(h === 'brief') say(E.ALL[cr.id].em + ' heard you! Go slower 🐾'); }
      else if(h === 'leave'){ cr.state = 'left'; cr.h.visible = false; say(E.ALL[cr.id].em + ' ran off — too loud!'); }
      else { vanish(cr, 6 + R.rnd() * 6); say(E.ALL[cr.id].em + ' heard you and hid! Tiptoe 🐾 or crouch 🧎'); } });
  }
  function vanish(cr, back){ cr.state = 'gone'; cr.h.visible = false; cr.t = 0; cr.back = back; cr.act = 'idle'; cr.actT = 0; cr.spot = null; }

  /* ================= 📷 lens: measure · auto · snap ================= */
  function seenList(){ return R.out.filter(cr => cr.h.visible && cr.state !== 'gone' && cr.state !== 'left').map(cr => ({id: cr.n, root: cr.g, cr})); }
  function measure(){ const L2 = CAM.lens(R.zoom), list = seenList(); if(!list.length) return null;
    const ms = CAM.measure(cam, list, {range: L2.range}); const m = ms && ms[0]; if(!m) return null; const it = list.find(x => x.id === m.id) || list[m.i | 0]; m.cr = it ? it.cr : null; return m; }
  function lensTick(dt){
    R.mt -= dt; if(R.mt > 0) return; R.mt = 0.12;
    const m = measure(); R.last = m;
    if(!m || !(m.shown > 0)){ VF.focus(0); R.held = 0; return; }
    const v = CAM.verdict(m, R.lvl); VF.focus(v.ok ? 1 : Math.min(0.85, m.shown));
    if(v.ok && R.auto && m.cr && m.cr.state !== 'show'){ R.held += 0.12; if(R.held >= 0.6){ R.held = 0; snap(true); } } else R.held = 0;
  }
  function snap(auto){
    if(!R || R.done || !R.lens) return; if(R.film <= 0){ VF.say('Out of film', 'no', 'Back to camp to read your field notes'); return; }
    camLens(); const m = measure(), v = m ? CAM.verdict(m, R.lvl) : {ok: false, why: 'none'};
    VF.snapFx(); R.film = VF.film; try{ window.UISound && UISound.play && UISound.play(v.ok ? 'pop' : 'tick'); }catch(e){}
    if(!v.ok || !m.cr){ const w = SAYS[v.why] || SAYS.none; VF.say(w[0], 'no', w[1]); if(R.c.on && R.c.on.miss) R.c.on.miss({why: v.why}); endIfOut(); return; }
    const cr = m.cr;
    if(cr.state === 'show'){ VF.say('You have this one!', 'ok', 'It will hide soon — find it again later'); endIfOut(); return; }
    const action = cr.act !== 'idle', stars = CAM.verdict(m, R.lvl).stars || E.photoStars(m, action), st = action ? 3 : stars;
    const res = E.photo(R.c.book, cr.id, {stars: st, action});
    R.photos++; R.stars += st; if(action) R.actions++; R.seen[cr.id] = (R.seen[cr.id] || 0) + 1;
    /* the creature shows its next trait, then slips away to hide */
    const tr = cr.acts.length ? cr.acts[(res.gauge - 1 + cr.acts.length) % cr.acts.length] : 'idle'; cr.state = 'show'; cr.act = tr; cr.actT = 0;
    page(cr.id); const sp = E.ALL[cr.id];
    VF.say('Got it! ' + '⭐'.repeat(st) + (action ? ' 🎬' : ''), 'ok', res.full ? 'Tokay: the ' + sp.name + ' page is full — 🎯 fact challenge ready!' : 'Tokay: the page is redrawing… ' + res.gauge + '/' + res.spots);
    if(R.c.on && R.c.on.photo) R.c.on.photo({id: cr.id, stars: st, action, auto: !!auto, gauge: res.gauge, spots: res.spots, full: res.full, tick: res.tick, trait: tr});
    if(R.photos >= R.goal){ R.done = true; setTimeout(() => finish(true), 1400); } else endIfOut();
  }
  function endIfOut(){ if(R.film <= 0 && !R.done){ R.done = true; setTimeout(() => finish(false), 1400); } }
  function finish(cleared){ if(!R) return; const sum = {cleared, photos: R.photos, stars: R.stars, actions: R.actions, film: R.film, t: R.t, seen: R.seen, goal: R.goal, level: R.lvl, size: R.size};
    lens(false); R.done = true; if(R.c.on && R.c.on.end) R.c.on.end(sum); }

  /* ================= 🔁 frame ================= */
  K.loop((rdt) => {
    if(SLEEP || !R) return; const dt = PAUSED ? 0 : Math.min(0.05, rdt) * (P.speed || 1); R.t += dt;
    if(dt > 0 && !R.done){ placeMe(dt); creatures(dt); } else if(dt > 0) creatures(dt);
    if(R.lens) camLens(); else camRoam(dt);
    R.chunkT -= dt; if(R.chunkT <= 0){ R.chunkT = 0.5; W.update(cam.position.x, cam.position.z); }
    W.under(scene, cam);
    compass();
    K.render(cam);
    if(R.lens && !R.done && dt > 0) lensTick(dt);
  });
  function compass(){
    const me = R.me; q('.csp-rose').style.transform = 'rotate(' + (me.yaw * 180 / Math.PI) + 'deg)';
    const mvEl = q('.csp-move'), M = me.move, lab = {still: '🧍 Still', tiptoe: '🐾 Tiptoe', walk: '🚶 Walk', run: '🏃 Run', crouch: '🧎 Crouch'}[M] || M, leaves = M === 'run' ? '🍂🍂🍂' : M === 'walk' ? '🍃🍃' : M === 'still' ? '' : '🍃';
    if(mvEl.__m !== M){ mvEl.__m = M; mvEl.innerHTML = lab + '<u>' + (leaves || '🤫') + '</u>'; }
    const clue = q('.csp-clue'); if(!R.L.needle || R.L.needle !== 'clue'){ clue.classList.add('off'); return; }
    let best = null, bd = 1e9; R.out.forEach(cr => { if(cr.state !== 'out' && cr.state !== 'peek' && cr.state !== 'duck') return; const d = Math.hypot(cr.h.position.x - me.x, cr.h.position.z - me.z); if(d < bd){ bd = d; best = cr; } });
    if(!best){ clue.classList.add('off'); return; } clue.classList.remove('off');
    const a = Math.atan2(best.h.position.x - me.x, -(best.h.position.z - me.z)) + me.yaw; clue.style.transform = 'rotate(' + (a * 180 / Math.PI) + 'deg)';
  }
  K.onResize && K.onResize(() => {});

  const P = {K, VF, trip, stop, pause(on){ PAUSED = !!on; }, state(){ if(!R) return null; return {t: R.t, photos: R.photos, film: R.film, goal: R.goal, lens: R.lens, zoom: R.zoom, move: R.me.move, done: R.done, auto: R.auto,
      me: {x: R.me.x, z: R.me.z, yaw: R.me.yaw, crouch: R.me.crouch}, out: R.out.map(cr => ({id: cr.id, x: cr.h.position.x, y: cr.h.position.y, z: cr.h.position.z, state: cr.state, kind: cr.spot && cr.spot.kind}))}; },
    lens, snap: () => snap(false), zoom: zoomTo, crouch,
    test: {
      /* stand d m in front of a creature (out of its hide's face), look at it, lens up */
      lookAt(i, d, o){ o = o || {}; const cr = typeof i === 'number' ? R.out[i] : R.out.find(c2 => c2.id === i && c2.state === 'out'); if(!cr) return false;
        const s = cr.spot || {}, fx = s.fx != null ? s.fx : 0, fz = s.fz != null ? s.fz : 1, l = Math.hypot(fx, fz) || 1; d = d || 4;
        R.me.x = cr.h.position.x + fx / l * d; R.me.z = cr.h.position.z + fz / l * d; R.me.crouch = !!o.crouch;
        const ey = W.h(R.me.x, R.me.z) + eyeY(), ty = cr.h.position.y + (o.ty != null ? o.ty : 0.3);
        R.me.yaw = Math.atan2(-(cr.h.position.x - R.me.x), -(cr.h.position.z - R.me.z)); R.me.pitch = Math.atan2(ty - ey, Math.hypot(cr.h.position.x - R.me.x, cr.h.position.z - R.me.z));
        if(o.zoom) zoomTo(o.zoom); lens(true); camLens(); return true; },
      teleport(x, z, yaw){ R.me.x = x; R.me.z = z; if(yaw != null) R.me.yaw = yaw; },
      measure(){ camLens(); const m = measure(); return m ? Object.assign({}, m, {cr: m.cr ? m.cr.id : null, verdict: CAM.verdict(m, R.lvl)}) : null; },
      key(code, on){ KEYS[code] = on ? 1 : 0; }, speed(k){ P.speed = k; }, R: () => R, W: () => W}};
  return P;
}
window.CreatursuePlay = {version: 'cs-r2', boot, FILM, GOAL, HOME};
})();
