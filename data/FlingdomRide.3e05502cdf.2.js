
UISound.need && UISound.need(['bow', 'crowd']);
(function(){
'use strict';
function make(ctx, R, kit){
  const {T, V, E0, TK, GK, UIK, J, cam, wrap, UIs, chip, wait, crowd, clamp, ss, CH} = ctx, {toW, toT, mkArrow, RG, faceTex} = kit, RD = E0.RIDE, D2R = Math.PI / 180;
  const LG = new T.Group(); LG.visible = false; RG.add(LG);
  const LANE = new T.Group(); LG.add(LANE);   /* 🛤️ the lane (built once): dirt strip · white rail on the right · a low rope on the left (the targets' side) · start + finish */
  { const mat = c => new T.MeshLambertMaterial({color: c}), box = (w, h, d, c, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); LANE.add(m); return m; };
    const a = toW(-8, 0, 0), b = toW(RD.lane, 0, 0), L = a.z - b.z, mz = (a.z + b.z) / 2;
    box(2.8, 0.03, L, '#C9A574', a.x, 0.016, mz); box(0.08, 0.035, L, '#E9DCC0', a.x - 1.42, 0.02, mz); box(0.08, 0.035, L, '#E9DCC0', a.x + 1.42, 0.02, mz);
    for(let x = -6; x <= RD.lane; x += 6){ const p = toW(x, 1.9, 0); box(0.1, 0.9, 0.1, '#FFFFFF', p.x, 0.45, p.z); const q = toW(x, -1.9, 0); box(0.07, 0.5, 0.07, '#FFFFFF', q.x, 0.25, q.z); }
    box(0.06, 0.08, L + 6, '#FFFFFF', a.x + 1.9, 0.86, mz - 3); box(0.04, 0.04, L + 6, '#D94F4F', a.x - 1.9, 0.48, mz - 3);   /* the right rail · the left rope (red, low: the arrows fly over it) */
    [0, 1].forEach(e => { const z = e ? b.z : a.z - 8 + 8 * 0, p = toW(e ? RD.lane : 0, 0, 0); box(2.8, 0.036, 0.16, e ? '#1C1C22' : '#FFFFFF', p.x, 0.03, p.z);
      [-1.9, 1.9].forEach(s => { const f = toW(e ? RD.lane : 0, s, 0); box(0.07, 2.2, 0.07, '#F4F4F4', f.x, 1.1, f.z); const cl = new T.Mesh(new T.PlaneGeometry(0.6, 0.38), new T.MeshLambertMaterial({color: e ? '#1C1C22' : '#43C57A', side: T.DoubleSide})); cl.position.set(f.x + (s > 0 ? 0.3 : -0.3), 1.95, f.z); LANE.add(cl); }); });
    const st = V.label('🐎 START', 'rgba(14,42,92,.85)', 1.6); st.position.copy(toW(-2.2, 3.2, 0.03)); LANE.add(st); }
  const TG = new T.Group(); LG.add(TG);   /* 🎯 this run's targets */
  const LOCK = new T.Mesh(new T.ConeGeometry(0.16, 0.3, 4), new T.MeshBasicMaterial({color: '#FFD23F'})); LOCK.rotation.x = Math.PI; LOCK.visible = false; LG.add(LOCK);   /* ▼ over the target that is yours now */
  const GHOST = new T.Mesh(new T.TorusGeometry(0.17, 0.025, 6, 28), new T.MeshBasicMaterial({color: '#43C57A', transparent: true, opacity: 0.9, depthTest: false})); GHOST.rotation.y = Math.PI / 2; GHOST.visible = false; GHOST.renderOrder = 5; LG.add(GHOST);   /* 🌱🐣 aim here */
  /* ---------- 🖥️ HUD ---------- */
  const ui = document.createElement('div'); ui.className = 'fr-ui fr-hide';
  ui.innerHTML = '<div class="fr-track"><i class="ln"></i><b class="me">🐎</b></div><div class="fr-slow">⏱ slow-mo</div><div class="fr-pts">🐎 0 pts</div><div class="fr-pin" hidden></div><div class="fr-ring"><b></b></div><div class="fr-tap" hidden>👆 Touch + pull DOWN to draw</div><div class="fr-go">Go!</div><div class="fr-end"></div><div class="fr-blink"></div>';
  wrap.appendChild(ui); const $u = s => ui.querySelector(s), TRACK = $u('.fr-track'), ME = $u('.fr-track .me'), SLOWB = $u('.fr-slow'), PTS = $u('.fr-pts'), PIN = $u('.fr-pin'), RING = $u('.fr-ring'), TAP = $u('.fr-tap'), GO = $u('.fr-go'), ENDC = $u('.fr-end'), BLINK = $u('.fr-blink');
  const rect = () => wrap.getBoundingClientRect();
  const scr = v => { const p = v.clone().project(cam), r = rect(); return {x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height, ok: p.z < 1}; };
  const _ray = new T.Raycaster(), _n = new T.Vector2();
  function planeAt(px, py, T0){ const r = rect(); _n.set(px / r.width * 2 - 1, -(py / r.height) * 2 + 1); _ray.setFromCamera(_n, cam); const o = _ray.ray.origin, d = _ray.ray.direction, xp = toW(0, T0.y, 0).x;   /* the target's plane (three x) */
    if(Math.abs(d.x) < 1e-6) return null; const k = (xp - o.x) / d.x; if(k <= 0) return null; const t = toT(o.clone().addScaledVector(d, k)); return {ax: t.x, az: t.z}; }
  /* ---------- state ---------- */
  const ST = {on: false, L: null, LV: 'intermediate', t: 0, x: RD.start, clock: 0, go: false, shot: {}, lock: null, ph: 'off', draw: 0, aim: null, ts: 1, kid: false, view: 'start', meshes: [], stuck: [], p: null, bow: null, wind: null, pts: 0, res: null, bot: null, lesson: false};
  let PONY = null, PAR = null, ROFF = 0;
  function pony(col){ if(!CH || !CH.makeRide) return null; if(!PONY){ PONY = CH.makeRide('pony', {coat: 'chestnut', team: col || '#2E86DE'}); LG.add(PONY.root); } return PONY; }
  /* 🐎 fl-q1 hop: from the ground beside the pony, an arc up into the seat (0.55 s), then the pony tosses its head */
  const _hs = new T.Vector3(), _hw = new T.Vector3(), HOPT = +(new URLSearchParams(location.search).get('hopT') || 0.55);   /* ?hopT=8 = slow, for pictures */
  function hopOn(dt){ const H = ST.hop, A = H.A, S = PONY.seat; if(!H.from){ PONY.root.updateMatrixWorld(true); S.getWorldPosition(_hs); const side = toW(0, 1, 0).sub(toW(0, 0, 0)).normalize(); H.from = PONY.root.worldToLocal(new T.Vector3(_hs.x, PONY.root.position.y, _hs.z).addScaledVector(side, 0.95)); }   /* kept in the pony's own space: it may already be trotting */
    H.t += dt; const u = Math.min(1, H.t / HOPT), e = u * u * (3 - 2 * u); S.getWorldPosition(_hs); PONY.root.localToWorld(_hw.copy(H.from)).lerp(_hs, e); _hw.y += Math.sin(u * Math.PI) * 0.5;
    A.root.position.copy(S.worldToLocal(_hw)); if(u >= 1){ A.root.position.set(0, 0, 0); ST.hop = null; CH.rideFx && CH.rideFx(PONY, 'toss'); } }
  function mountP(A, col){ const P = pony(col); if(!P) return; if(P.rider && P.rider !== A) unmount(); if(P.rider === A) return; PAR = A.root.parent; CH.mount(P, A); A.root.visible = true; }
  function unmount(){ if(!PONY || !PONY.rider) return; const A = PONY.rider; chestOff(A, null); CH.mount(PONY, null); if(PAR && A.root.parent !== PAR) PAR.attach(A.root); A.root.rotation.set(0, Math.PI, 0); A.baseY = 0; PAR = null; }
  /* ---------- 🎯 build a run's targets (each a straw boss + face, on a post, turned to the lane) ---------- */
  function clearTargets(){ while(TG.children.length){ const o = TG.children.pop(); o.traverse(m => { if(m.geometry) m.geometry.dispose(); }); } ST.meshes = []; }
  function clearStuck(){ ST.stuck.splice(0).forEach(o => { RG.remove(o); o.traverse(m => { if(m.geometry) m.geometry.dispose(); }); }); }
  function build(L){ clearTargets();
    L.targets.forEach(Tg => { const g = new T.Group(), s = Tg.f / 0.8, b = new T.Mesh(new T.BoxGeometry(1.1 * s, 1.1 * s, 0.28), new T.MeshLambertMaterial({color: '#D9B865'})), fc = new T.Mesh(new T.CircleGeometry(0.5, 48), new T.MeshBasicMaterial({map: faceTex, transparent: true}));
      fc.scale.setScalar(Tg.f); fc.position.z = 0.15; g.add(b); g.add(fc); const post = new T.Mesh(new T.BoxGeometry(0.1, Tg.z, 0.1), new T.MeshLambertMaterial({color: '#7A5230'})); post.position.set(0, -Tg.z / 2, -0.12); g.add(post);
      const n = V.label(String(Tg.i + 1), 'rgba(14,42,92,.85)', 0.7); n.position.set(0, -0.55 * s - 0.25, 0.2); n.rotation.x = 0; g.add(n);
      g.position.copy(toW(Tg.x, Tg.y - 0.15, Tg.z)); g.rotation.y = Math.PI / 2; TG.add(g); ST.meshes.push(g); }); }   /* the face plane sits exactly at y = Tg.y */
  /* ---------- 🔁 the sim (game time) + the rider's pose — once a frame from FlingdomBow.frame ---------- */
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
  const from = A => { A.J.handL.getWorldPosition(_a); const f = toT(_a); f.z = Math.max(1.2, f.z); return f; };
  function trackPaint(){ const L = ST.L; if(!L) return; const w = TRACK.clientWidth - 24, at = x => 12 + clamp((x - RD.start) / (L.end - RD.start), 0, 1) * w;
    let ts = TRACK.querySelectorAll('.t'); if(ts.length !== L.targets.length){ TRACK.querySelectorAll('.t').forEach(e => e.remove()); L.targets.forEach(Tg => { const e = document.createElement('i'); e.className = 't'; e.textContent = Tg.i + 1; TRACK.appendChild(e); }); ts = TRACK.querySelectorAll('.t'); }
    L.targets.forEach((Tg, i) => { const e = ts[i], s = ST.shot[Tg.i]; e.style.left = at(Tg.x) + 'px'; e.className = 't' + (s == null || s < 0 ? '' : s > 0 ? ' hit' : ' miss') + (ST.lock === Tg ? ' now' : ''); e.textContent = s == null || s < 0 ? Tg.i + 1 : s > 0 ? s : '✕'; });
    ME.style.left = at(ST.x) + 'px'; PTS.textContent = '🐎 ' + ST.pts + ' pts'; }
  function step(gdt){ const L = ST.L; if(!L || !ST.go) return; ST.t += gdt; ST.x = Math.min(L.end + 6, RD.start + L.v * ST.t);
    L.targets.forEach(Tg => { if(ST.shot[Tg.i] == null && E0.ridePassed(L, ST.x, Tg) && !(ST.fly && ST.fly.T === Tg)){ ST.shot[Tg.i] = 0; if(ST.kid && !window.FL_AUTO){ const s = scr(toW(Tg.x, Tg.y, Tg.z + 0.7)); UIK.pop('M', {x: clamp(s.x, 60, rect().width - 60), y: Math.max(90, s.y)}, '✕ rode past'); } } });
    const lk = E0.rideLock(L, ST.x, ST.shot); if(lk !== ST.lock){ ST.lock = lk; if(ST.ph === 'aim' && lk){ ST.aim = {ax: lk.x, az: lk.z}; ST.a0 = Object.assign({}, ST.aim); ST.base = ST.last ? Object.assign({}, ST.last) : null; UIK.hint('➡️ Next target!'); } }
    if(ST.x >= L.end && !ST.fly){ ST.go = false; if(ST.ph !== 'off') stopKid(); const r = ST.res; ST.res = null; r && r(); }
    if(!ST.kid || window.FL_AUTO) botStep(gdt); }
  /* 🤖 a bot (and FL_AUTO kids) draws when the target comes within RIDE.botAt° ahead, then looses */
  function botStep(gdt){ const L = ST.L, Tg = ST.lock, sp = ctx.speed() || 1; if(!Tg || ST.fly) return;
    if(!ST.bot){ const ahead = Math.atan2(Tg.x - ST.x, -Tg.y) / D2R; if(ahead > (RD.botAt[ST.LV] || 14) + 22) return; ST.bot = {T: Tg, u: 0}; }
    const B = ST.bot; B.u += gdt * 2.2 * (window.FL_AUTO && ST.kid ? 1 : 1); R.tgU = Math.min(0.9, B.u); R.draw = clamp((R.tgU - 0.4) / 0.45, 0, 1);
    const ahead = Math.atan2(B.T.x - ST.x, -B.T.y) / D2R; if(R.tgU >= 0.9 && ahead <= (RD.botAt[ST.LV] || 14)){ const A = R.A, f = from(A), a = E0.rideBot(ST.p.bot ? ST.LV : 'hard', (ST.p.seed || 11) + (ST.p.bot ? 0 : 900), B.T.i + ST.run * 7, f, L.v, B.T, ST.bow, ST.wind); ST.bot = null; loose(f, a, 1, B.T); }
    void sp; }
  /* the rider: the pony's clock + 'ride' — or, while drawing, the 🧊 tg3 draw on the saddle (legs stay astride) + a chest turn so the arrow line points at the aim */
  function chestOff(A, v){ if(A && A._rOff){ A.J.chest.rotation.y -= A._rOff; A._rOff = 0; } if(A && v != null){ A.J.chest.rotation.y += v; A._rOff = v; } }
  const wrapA = a => { while(a > Math.PI) a -= 2 * Math.PI; while(a < -Math.PI) a += 2 * Math.PI; return a; };
  const lineAng = A => { A.root.updateMatrixWorld(true); A.J.handR.getWorldPosition(_a); A.J.handL.getWorldPosition(_b); return Math.atan2(_b.x - _a.x, _b.z - _a.z); };
  /* 🎬 fl-qa1: reins → bow → reins melts over 0.22 s, and the chest never turns faster than 9 rad/s (it jumped 60° in one frame at every shot) */
  const MJ = ['chest', 'neck', 'head', 'armL', 'armR', 'elbowL', 'elbowR']; let MELT = null, VIS = 0, WAS = false, MA = null;
  /* the melt is only DRAWN: the joints get their own angles back (Euler, as poseAvatar eases them) before the next pose, so the chest turn is never counted twice */
  function poseRider(dt){ const A = R.A; if(!A || !PONY || PONY.rider !== A) return; const now = R.tgU != null; if(A !== MA){ MA = A; WAS = now; MELT = null; VIS = 0; }
    if(now !== WAS){ WAS = now; if(now) VIS = 0; MELT = {t: 0, q: MJ.map(n => A.J[n].quaternion.clone()), own: MELT && MELT.own}; }
    if(MELT && MELT.own){ MJ.forEach((n, i) => A.J[n].rotation.set(...MELT.own.r[i])); A._rOff = MELT.own.off; }
    poseRide0(dt);
    if(MELT){ MELT.t += dt; const k = ss(clamp(MELT.t / 0.22, 0, 1)); if(k >= 1){ MELT = null; return; }
      MELT.own = {r: MJ.map(n => { const e = A.J[n].rotation; return [e.x, e.y, e.z]; }), off: A._rOff || 0};
      MJ.forEach((n, i) => { const e = A.J[n].quaternion.clone(); A.J[n].quaternion.copy(MELT.q[i]).slerp(e, k); }); A.root.updateMatrixWorld(true); } }
  function poseRide0(dt){ const A = R.A, P = PONY;
    P.root.position.copy(toW(ST.x, 0, 0)); P.root.rotation.y = Math.PI; P.st.gait = ST.go ? CH.gaitOf(ST.L ? ST.L.v : 0) : 'stand'; P.st.aim = R.tgU != null;
    const gdt = dt * ST.ts * (ctx.speed() || 1); ST.clock += gdt;
    if(R.tgU == null){ chestOff(A, null); ROFF = 0; CH.rideTick(P, ST.clock, gdt); P.reins.forEach(m => m.visible = true); return; }
    chestOff(A, null); P.rider = null; CH.rideTick(P, ST.clock, gdt); P.rider = A; if(A.ride){ A.ride.gait = P.st.gait; A.ride.speed = 0.4; }
    CH.reinsTick(P, null, true);   /* the reins lie on the neck */
    CH.poseAvatar(A, 'draw', R.tgU, dt);
    const Tg = (ST.fly && ST.fly.T) || ST.held || ST.lock; if(!Tg){ chestOff(A, ROFF); return; }
    const aim = ST.aim || {ax: Tg.x, az: Tg.z}, w = toW(aim.ax, Tg.y, aim.az); A.root.updateMatrixWorld(true); A.J.handR.getWorldPosition(_a); const want = Math.atan2(w.x - _a.x, w.z - _a.z);
    const k = clamp((R.tgU - 0.1) / 0.3, 0, 1); for(let it = 0; it < 2; it++){ chestOff(A, ROFF); const a0 = lineAng(A); chestOff(A, ROFF + 0.08); const a1 = lineAng(A); const sl = wrapA(a1 - a0) / 0.08;
      if(Math.abs(sl) > 0.2) ROFF = clamp(ROFF + wrapA(want - a0) / sl * 0.85, -2.4, 2.4); }
    VIS += clamp(ROFF * k - VIS, -9 * dt, 9 * dt); chestOff(A, VIS); A.root.updateMatrixWorld(true);
    A.J.handR.getWorldPosition(_a); A.J.handL.getWorldPosition(_b); R.bowRotY = Math.atan2(-(_b.z - _a.z), _b.x - _a.x); }
  function pose(dt){ if(!ST.on) return null; if(ST.go){ const gdt = dt * ST.ts * (ctx.speed() || 1); step(gdt); }
    if(ST.hop && PONY && PONY.rider === ST.hop.A) hopOn(dt);   /* 🐎 fl-q1: a hop up into the saddle hides the mount snap */
    if(R.A && PONY && PONY.rider === R.A) poseRider(dt); else if(PONY && !PONY.rider){ PONY.st.gait = 'stand'; CH.rideTick(PONY, ST.clock += dt, dt); }
    const Tg = ST.lock; LOCK.visible = !!Tg && ST.go; if(Tg){ LOCK.position.copy(toW(Tg.x, Tg.y, Tg.z + Tg.f * 0.5 + 0.55 + Math.sin(performance.now() / 180) * 0.06)); LOCK.rotation.y += dt * 2; }
    const gh = ST.ph === 'aim' && Tg && RD.ghost[ST.LV] && ST.kid; GHOST.visible = !!gh;
    if(gh){ const f = from(R.A), I = E0.rideIdeal(f, ST.L.v, Tg, ST.bow, ST.wind, 1); GHOST.position.copy(toW(I.ax, Tg.y + 0.02, I.az)); }
    if(ST.ph === 'aim' && ST.aim && Tg){ const s = scr(toW(ST.aim.ax, Tg.y, ST.aim.az)); PIN.hidden = !s.ok; PIN.style.left = s.x + 'px'; PIN.style.top = s.y + 'px'; } else PIN.hidden = true;
    const eye = ST.view === 'aim'; ST.eyeT = eye ? (ST.eyeT || 0) + dt : 0; ST.eyeIn = ST.eyeT > 0.13; R.rideEye = ST.eyeIn; if(R.A) R.A.root.visible = !ST.eyeIn; if(PONY) PONY.root.visible = !ST.eyeIn;
    SLOWB.classList.toggle('on', ST.ts < 1); if(ST.go) trackPaint();
    return null; }
  /* ---------- 🏹 loose an arrow (kid or bot): the engine flies it (keeps the pony's speed) → R.fly shows it → thunk ---------- */
  function loose(f, a, draw, Tg){ const L = ST.L, res = E0.rideArrow({from: f, vH: L.v, T: Tg, ax: a.ax, az: a.az, bow: ST.bow, draw, wind: ST.wind}), kid = ST.kid && !window.FL_AUTO;
    R.tph = 'rel'; R.tgRate = 1.2; R.tgU = Math.max(R.tgU || 0.9, 1.05); if(!snd('bow.shot')){ GK.AU.whoosh(0.9, 0.3); GK.AU.thump(160, 0.12, 0.5); } J.vib(25);
    const obj = mkArrow(ST.p.col); obj.visible = true; ST.stuck.push(obj); const F = {obj, pts: res.P.pts, t: 0, slow: (kid ? 0.35 : 1) * (ctx.speed() || 1), res: null, T: Tg};
    ST.fly = F; ST.shot[Tg.i] = ST.shot[Tg.i] == null ? -1 : ST.shot[Tg.i];   /* −1 = in the air */
    F.res = () => { ST.fly = null; const s = res.ring.s; ST.shot[Tg.i] = s; ST.pts += s;
      if(res.hit){ obj.position.copy(toW(res.at.x, Tg.y + 0.06, res.at.z)); (snd('arrow.hit') || GK.AU.thump(70, 0.3, 0.7)); J.kick(0.03, 40, 1.2); V.burst('dust', obj.position.clone(), 8); } else if(GK.AU.bad) GK.AU.bad();
      const g = s >= 10 ? 'P' : s >= 8 ? 'G' : s >= 5 ? 'g' : 'M'; if(kid || !ST.p.bot){ const q = scr(toW(Tg.x, Tg.y, Tg.z + Tg.f * 0.5 + 0.3)), rr = rect(), on = q.ok && q.x > 30 && q.x < rr.width - 30 && q.y > 90 && q.y < rr.height - 90; UIK.pop(g, on ? {x: clamp(q.x, 60, rr.width - 60), y: q.y} : {x: rr.width / 2, y: rr.height * 0.34}, res.ring.X ? '🎯 X · 10!' : s ? s + ' points' : 'miss'); }
      if(s >= 9){ crowd(0.7); GK.AU.roar(0.5); } if(res.ring.X) V.burst('confetti', obj.position.clone().add(new T.Vector3(0, 0.4, 0)), 24);
      if(kid && !ST.lesson && ST.L){ ST.lesson = true; UIs.lesson.innerHTML = s >= 6 ? E0.rideFact : E0.rideLesson; UIs.lesson.classList.remove('fl-hide'); ST.cf && ST.cf.on('lesson', {k: 'mounted'}); setTimeout(() => UIs.lesson.classList.add('fl-hide'), 5200); }
      setTimeout(() => { if(R.tph === 'rel'){ R.tgU = null; R.tph = null; R.draw = 0; } }, 380 / (ctx.speed() || 1)); };
    R.fly = F; return res; }
  /* ---------- ✋ the kid: touch = nock · pull DOWN = draw · full = ⏱ slow-mo + over the shoulder · slide = pin · LIFT = loose ---------- */
  let H = null;
  function ringAt(x, y, d, txt){ RING.style.left = x + 'px'; RING.style.top = y + 'px'; RING.style.setProperty('--d', d.toFixed(3)); RING.classList.add('on'); RING.classList.toggle('full', d >= 0.92); RING.firstChild.textContent = txt || ''; }
  function stopKid(){ ST.ph = 'off'; ST.ts = 1; ST.held = null; RING.classList.remove('on'); PIN.hidden = true; GHOST.visible = false; ST.view = 'ride'; if(R.tph !== 'rel'){ R.tgU = null; R.tph = null; R.draw = 0; } }
  function kidOn(){ if(H) return; const soft = ST.LV === 'basic' || ST.LV === 'beginner', S0 = () => Math.max(44, Math.min(rect().width, rect().height) * 0.22);
    const dn = e => { if(!ST.go || !ST.kid || window.FL_AUTO || ST.fly || ST.ph !== 'off' || !ST.lock || e.target.closest('button,.fl-top,.fl-strip')) return; ST.st = ST.last = {x: e.clientX, y: e.clientY}; ST.ph = 'nock'; ST.view = 'pull'; R.tph = 'nock'; R.nk = 0; R.tgU = 0; R.draw = 0; TAP.hidden = true; GK.AU.tick(420); J.vib(8); ringAt(e.clientX, e.clientY, 0, '✊ keep holding · pull DOWN'); };
    const mv = e => { if(!ST.st) return; ST.last = {x: e.clientX, y: e.clientY};
      if(ST.ph === 'nock' || ST.ph === 'pull'){ if(ST.ph === 'nock' && Math.abs(e.clientY - ST.st.y) < 6) return; ST.ph = 'pull'; R.tph = 'pull'; R.draw = clamp((e.clientY - ST.st.y) / S0(), 0, 1); R.tgU = 0.4 + 0.45 * R.draw; ringAt(ST.st.x, ST.st.y, R.draw, R.draw >= 0.92 ? '' : '✊ pull DOWN');
        if(R.draw >= 0.92 && ST.lock){ R.draw = 1; R.tgU = 0.9; R.tph = 'hold'; ST.ph = 'aim'; ST.ts = RD.slow[ST.LV] || 1; ST.view = 'aim'; BLINK.classList.add('on'); setTimeout(() => { SNAP = true; ST.eyeT = 1; BLINK.classList.remove('on'); }, 140);   /* 👁️ blink into the eye (no glide through your own head) */ RING.classList.remove('on'); GK.AU.chime(2); J.vib(15);
          ST.aim = {ax: ST.lock.x, az: ST.lock.z}; ST.a0 = Object.assign({}, ST.aim); ST.base = Object.assign({}, ST.last); UIK.hint(RD.ghost[ST.LV] ? '🎯 Slide the pin onto the green ring · let go!' : '🎯 Slide to aim — a bit BEHIND · let go!'); } return; }
      if(ST.ph === 'aim' && ST.base && ST.lock){ const c = scr(toW(ST.a0.ax, ST.lock.y, ST.a0.az)), q = planeAt(c.x + (e.clientX - ST.base.x) * 1.2, c.y + (e.clientY - ST.base.y) * 1.2, ST.lock); if(q) ST.aim = {ax: clamp(q.ax, ST.lock.x - 4, ST.lock.x + 4), az: clamp(q.az, 0.2, 4)}; } };
    const up = () => { if(!ST.st) return; ST.st = null;
      if(ST.ph === 'nock' || ST.ph === 'pull'){ const d = R.draw; if(d < 0.2 || soft || !ST.lock){ stopKid(); TAP.hidden = false; if(d >= 0.2) UIK.hint('🌱 Let-down — the arrow goes back on the string. Touch to try again'); return; }
        const Tg = ST.lock, f = from(R.A); stopKid(); loose(f, {ax: Tg.x, az: Tg.z}, d, Tg); UIK.hint(''); TAP.hidden = false; return; }   /* 🔦+ a short draw = a weak shot */
      if(ST.ph === 'aim' && ST.lock){ const Tg = ST.lock, f = from(R.A), a = Object.assign({}, ST.aim); UIK.hint(''); ST.ph = 'off'; ST.held = Tg; RING.classList.remove('on'); PIN.hidden = true; GHOST.visible = false; loose(f, a, 1, Tg);
        setTimeout(() => { ST.ts = 1; ST.view = 'ride'; ST.held = null; TAP.hidden = !ST.go; }, 900 / (ctx.speed() || 1)); } };   /* watch it thunk in, then back to the ride */
    wrap.addEventListener('pointerdown', dn); wrap.addEventListener('pointermove', mv); addEventListener('pointerup', up); H = {dn, mv, up}; }
  function kidOff(){ if(!H) return; wrap.removeEventListener('pointerdown', H.dn); wrap.removeEventListener('pointermove', H.mv); removeEventListener('pointerup', H.up); H = null; ST.st = null; stopKid(); TAP.hidden = true; }
  /* ---------- 📷 cameras: start (side) · ride (behind + right, the lane ahead, the targets on the left) · aim (over the right shoulder at your target) · end ---------- */
  const CT = new T.Vector3(), CL = new T.Vector3(), LK = new T.Vector3(); let FOV = 50, SNAP = true;
  function camF(dt){ const port = (cam.aspect || 1) < 1, x = ST.x, Tg = (ST.fly && ST.fly.T) || ST.held || ST.lock; let fv = 50, kk = 5;
    if(ST.view === 'aim' && Tg){ const a = ST.aim || {ax: Tg.x, az: Tg.z}, A = R.A; if(A && A.J.head){ A.J.head.getWorldPosition(_c); CT.copy(_c); CT.y += 0.08; } else CT.copy(toW(x, 0, RD.eye));   /* 👁️ through the eye (fl-r2b): the chibi head is too big to look past */
      const D = Math.max(3, Math.hypot(Tg.x - x, Tg.y)), W = 3.4 + Tg.f; CL.copy(toW((a.ax + Tg.x) / 2, Tg.y, Tg.z)); fv = clamp(2 * Math.atan(W / Math.max(0.4, cam.aspect || 1) / 2 / D) / D2R, 22, 62); kk = 30; }   /* over the right shoulder: your target in the middle, you + the bow at the bottom */
    else if(ST.view === 'pull'){ CT.copy(toW(x + (port ? 4.8 : 3.4), port ? -1.2 : -1.4, 2.0)); CL.copy(toW(x - 0.1, 0.1, 1.35)); fv = port ? 52 : 42; kk = 5; }   /* 🏹 the pull, seen from the front: the pony gallops at you, you draw (chest side) */
    else if(ST.view === 'start' || ST.view === 'end'){ CT.copy(toW(x - (port ? 2.6 : 2.2), port ? 5.2 : 4.4, 1.9)); CL.copy(toW(x + (port ? 1.0 : 1.5), 0, 1.1)); fv = port ? 54 : 46; kk = 4; }   /* 🐎 fl-qa1: from behind-left, so the lane and its targets stand behind the rider (it looked at empty sky) */
    else { CT.copy(toW(x - (port ? 6.2 : 4.6), port ? 3.4 : 2.6, port ? 3.0 : 2.4)); CL.copy(toW(x + (port ? 9 : 10), port ? -2.6 : -3.2, 1.0)); fv = port ? 58 : 50; kk = 6; }
    const k = SNAP ? 1 : 1 - Math.exp(-dt * kk); SNAP = false; cam.position.lerp(CT, k); LK.lerp(CL, k); cam.lookAt(LK); FOV += (fv - FOV) * Math.min(1, k * 1.5); return FOV; }
  /* ---------- 🔁 the meet: N runs · every rider rides the SAME lane in a run (fair) ---------- */
  function wait2(ms){ return wait(ms / (ctx.speed() || 1)); }
  async function run(Cf, PS, ok){ show(true); ST.LV = Cf.level; ST.cf = Cf; ST.lesson = false; const n = Cf.size, base = 211 + E0.LEVELS.indexOf(Cf.level) * 29 + ((Cf.seed || 0) | 0) + (Cf.day || 0) * 7;
    PS.forEach((p, i) => { p.rides = []; p.col = ['#FF5A5F', '#4AA3FF', '#43C57A', '#FFC93C'][i % 4]; });
    for(let r = 0; r < n; r++){ const L = E0.rideLane(Cf.level, base + r * 17); build(L); ST.run = r;
      for(let pi = 0; pi < PS.length; pi++){ const p = PS[pi]; if(!ok()) return false; clearStuck();
        ST.p = p; ST.kid = !p.bot; ST.bow = E0.rideBow(Cf.level); kit.setBow(ST.bow); ST.L = L; ST.t = 0; ST.x = RD.start; ST.shot = {}; ST.lock = E0.rideLock(L, RD.start, {}); ST.pts = 0; ST.fly = null; ST.bot = null; ST.ts = 1; ST.ph = 'off';
        ST.wind = RD.windOn[Cf.level] ? TK.wind(base + r * 5 + (Cf.day ? 0 : pi * 3), E0.WINDL[Cf.level]) : null; const ws = ST.wind ? Math.hypot(ST.wind.x, ST.wind.y) : 0;
        R.A = p.A; R.tgU = null; R.tph = null; R.draw = 0; mountP(p.A, p.col); PONY.root.position.copy(toW(RD.start, 0, 0)); PONY.root.rotation.y = Math.PI; ST.hop = new URLSearchParams(location.search).get('hop') === '0' ? null : {t: 0, A: p.A};
        let k = 0; PS.forEach(q => { if(q === p) return; q.A.root.position.copy(toW(-9 - Math.floor(k / 2) * 1.3, 3.4 + (k % 2) * 1.2, 0)); q.A.root.rotation.y = -Math.PI / 2; k++; });   /* the others wait by the start fence */
        chip('wind').textContent = ST.wind ? (Cf.level === 'hardcore' ? '🌬️ ?' : '🌬️ ' + ws.toFixed(1) + ' m/s') : '🌬️ calm'; chip('ang').textContent = '🐎 ' + L.targets.length + ' targets · ' + L.v + ' m/s · ' + ST.bow.name;
        Cf.on('turn', {p, n: r, k: 'mounted'}); ctx.strip(); ST.view = 'start'; SNAP = true; R.camMode = 'ride';
        const sub = `🐎 run ${r + 1} of ${n} · ${L.targets.length} targets · ${ST.bow.icon} ${ST.bow.name}`;
        if(ctx.turnCard) ctx.turnCard(p, 'saddles up!', sub); else { UIs.turnb.innerHTML = `<div>${p.em} ${ctx.esc(p.name)}'s run<small>${sub}</small></div>`; const tb = UIs.turnb.firstChild; void tb.offsetWidth; tb.classList.add('in'); }
        GK.AU.whoosh(0.6, 0.2); ui.classList.remove('fr-hide'); TAP.hidden = true; PIN.hidden = true; trackPaint();
        await wait2(1300); if(!ok()) return false;
        GO.classList.add('on'); GK.AU.chime(3); if(CH.rideFx) CH.rideFx(PONY, 'toss'); await wait2(550); GO.classList.remove('on'); if(!ok()) return false;
        ST.view = 'ride'; ST.go = true; if(ST.kid && !window.FL_AUTO){ kidOn(); TAP.hidden = false; UIK.hint(L.v ? '🐎 Your pony runs by itself — touch + pull DOWN when a ▼ target comes!' : ''); }
        await new Promise(res => { ST.res = res; }); kidOff(); UIK.hint(''); if(!ok()) return false;
        if(CH.rideFx) CH.rideFx(PONY, 'stop'); ST.view = 'end'; SNAP = false; R.tgU = null; R.tph = null;
        const rings = L.targets.map(Tg => Math.max(0, ST.shot[Tg.i] || 0)), rec = Object.assign(E0.rideRec(L, rings), {n: r}); p.rides.push(rec); Cf.on('ride', {p, r: rec, n: r}); ctx.strip();
        ENDC.innerHTML = `${p.em} ${ctx.esc(p.name)} · run ${r + 1}: <b>${rec.pts} pts</b><small>${rings.map(s => '<span>' + (s || '✕') + '</span>').join('')} · ${rec.hits} / ${rec.of} hit${rec.clean ? ' · 💫 clean!' : ''}</small>`; ENDC.classList.add('on');
        if(rec.clean){ crowd(0.9); snd('crowd.cheer', '', {v: .7}) || GK.AU.roar(0.7); } GK.AU.chime(2);
        await wait2(1800); ENDC.classList.remove('on'); ui.classList.add('fr-hide'); if(!ok()) return false; unmount(); } }
    clearTargets(); clearStuck(); return true; }
  function show(on){ ST.on = !!on; LG.visible = ST.on; if(!ST.on){ kidOff(); ST.go = false; ST.res = null; ST.fly = null; ui.classList.add('fr-hide'); GO.classList.remove('on'); ENDC.classList.remove('on'); unmount(); clearStuck(); clearTargets(); ST.L = null; ST.lock = null; LOCK.visible = GHOST.visible = false; R.bowRotY = null; } }
  /* 🧪 pictures: a rider at x on lane (lv, seed) · u = the draw beat (null = riding) · view 'start' | 'ride' | 'aim' */
  function peek(A, lv, x, u, view, seed){ show(true); ST.LV = lv; const L = E0.rideLane(lv, seed || 3); build(L); ST.L = L; ST.kid = true; ST.p = {col: '#FF5A5F', seed: 1}; ST.bow = E0.rideBow(lv); kit.setBow(ST.bow);
    ST.x = x == null ? RD.start : x; ST.t = (ST.x - RD.start) / L.v; ST.shot = {}; ST.lock = E0.rideLock(L, ST.x, {}); ST.go = view !== 'start'; ST.res = null; ST.goPeek = true;
    R.A = A; mountP(A, '#FF5A5F'); R.tgU = u == null ? null : u; R.tph = u == null ? null : 'hold'; R.draw = u == null ? 0 : clamp((u - 0.4) / 0.45, 0, 1); ST.ph = u != null && u >= 0.9 && view === 'aim' ? 'aim' : 'off';
    ST.aim = ST.lock ? {ax: ST.lock.x - 0.25, az: ST.lock.z + 0.05} : null; ST.view = view || 'ride'; ST.ts = 0.0001; SNAP = true; R.camMode = 'ride'; ui.classList.remove('fr-hide'); trackPaint(); }
  return {run, pose, cam: camF, show, peek, aimAt: (ax, az) => { ST.aim = {ax, az}; }, get state(){ return ST; }, get pony(){ return PONY; }}; }
window.FlingdomRide = {make, version: 'fl-c4c'};
})();
