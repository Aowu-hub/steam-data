
UISound.need && UISound.need(['bow', 'work', 'crowd']);
(function(){
'use strict';
function make(ctx, R, kit){
  const {T, V, E0, TK, GK, UIK, J, cam, wrap, UIs, chip, wait, crowd, clamp, ss} = ctx, {toW, mkArrow, RG, faceTex} = kit, H = E0.HOME, D2R = Math.PI / 180;
  const CG = new T.Group(); CG.visible = false; RG.add(CG);
  const tdir = n => new T.Vector3(n.ny, n.nz, -n.nx).normalize();   /* a ThrowKit direction → three (x, y, z) = (y, z, −x) */
  /* ---------- 🖥️ the HUD ---------- */
  const ui = document.createElement('div'); ui.className = 'fc-ui fc-hide';
  ui.innerHTML = '<div class="fc-badge">⏱ ×¼ slow-mo</div><div class="fc-rings"></div><div class="fc-puff"><small>💨 speed</small><i></i><b></b></div><div class="fc-draw"><i></i></div><button class="fc-crank" data-sound="none" hidden>🔧 Crank!</button>';
  wrap.appendChild(ui); const $u = s => ui.querySelector(s), BADGE = $u('.fc-badge'), RINGS = $u('.fc-rings'), PUFF = $u('.fc-puff'), DRAW = $u('.fc-draw'), CRANK = $u('.fc-crank');
  const rect = () => wrap.getBoundingClientRect();
  /* ---------- 🎯 the course meshes: gold rings · a dotted guide line (🌱) · the boss + face at the end ---------- */
  const ST = {C: null, S: null, LV: 'intermediate', rings: [], face: null, guide: null, arrow: null, steer: {yaw: 0, pitch: 0}, mem: {}, rnd: null, help: 0, kid: false, wind: null, acc: 0, res: null, glow: -1};
  const RMAT = () => new T.MeshBasicMaterial({color: '#FFC93C'});
  function clearCourse(){ DOTS = null; while(CG.children.length){ const o = CG.children.pop(); o.traverse(m => { if(m.geometry) m.geometry.dispose(); }); } ST.rings = []; ST.face = null; ST.guide = null; }
  function build(C){ clearCourse();
    C.rings.forEach(g => { const m = new T.Mesh(new T.TorusGeometry(g.r, 0.09, 8, 36), RMAT()); m.position.copy(toW(g.x, g.y, g.z)); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), tdir(g));
      const pole = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, Math.max(0.1, g.z - g.r), 5), new T.MeshLambertMaterial({color: '#D8D2C2'})); pole.position.copy(toW(g.x, g.y, (g.z - g.r) / 2));
      CG.add(pole); CG.add(m); ST.rings.push({m, pole, g}); });
    const F = C.face, fg = new T.Group(), b = new T.Mesh(new T.BoxGeometry(1.3, 1.3, 0.3), new T.MeshLambertMaterial({color: '#D9B865'})), fc = new T.Mesh(new T.CircleGeometry(0.5, 48), new T.MeshBasicMaterial({map: faceTex, transparent: true}));
    fc.scale.setScalar(F.f); fc.position.z = 0.16; fg.add(b); fg.add(fc); const legs = new T.Mesh(new T.BoxGeometry(0.08, F.z, 0.08), new T.MeshLambertMaterial({color: '#7A5230'})); legs.position.set(0, -F.z / 2, -0.1); fg.add(legs);
    fg.position.copy(toW(F.x, F.y, F.z)); fg.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), tdir({nx: -F.nx, ny: -F.ny, nz: 0})); fg.position.addScaledVector(tdir(F), -0.16); CG.add(fg); ST.face = fg;
    if(ST.help >= 2){ const pts = [toW(0, 0, E0.BOW.eye)].concat(C.rings.map(g => toW(g.x, g.y, g.z)), [toW(F.x, F.y, F.z)]), cv = new T.CatmullRomCurve3(pts), geo = new T.BufferGeometry().setFromPoints(cv.getPoints(90));
      const ln = new T.Line(geo, new T.LineDashedMaterial({color: '#FFFFFF', dashSize: 0.8, gapSize: 0.6, transparent: true, opacity: 0.85})); ln.computeLineDistances(); CG.add(ln); ST.guide = ln; } }
  function paintRings(t){ const S = ST.S, C = ST.C; if(!C) return;
    ST.rings.forEach((r, i) => { const g = E0.ringAt(C, i, t || 0); if(C.move){ r.m.position.copy(toW(g.x, g.y, g.z)); }
      const hit = S && S.hit[i], col = hit === true ? '#43C57A' : hit === false ? '#8C8C96' : (ST.help >= 1 && S && S.next === i ? (Math.sin(performance.now() / 160) > 0 ? '#FFFFFF' : '#FFC93C') : '#FFC93C');
      r.m.material.color.set(col); r.m.scale.setScalar(hit === true ? 1.08 : 1); }); }
  /* ---------- ✊ draw (pull DOWN) · 🔧 crank bows: tap 3×, then tap to shoot ---------- */
  function kidDraw(bow){ return new Promise(res => { let st = null, d = 0, done = false, cranks = 0; DRAW.style.display = ''; CRANK.hidden = !bow.crank; DRAW.firstChild.style.height = '0%';
    const S0 = () => Math.min(rect().width, rect().height) * 0.3, set = v => { d = v; R.draw = v; DRAW.firstChild.style.height = Math.round(v * 100) + '%'; DRAW.classList.toggle('full', v >= 0.92); };
    if(bow.crank){ UIK.hint('🔧 Tap Crank! ×' + bow.crank + ' to load'); CRANK.textContent = '🔧 Crank! 0 / ' + bow.crank;
      CRANK.onclick = e => { e.stopPropagation(); if(done) return; if(cranks < bow.crank){ cranks++; set(cranks / bow.crank); (snd('ratchet', '', {v: .7}) || GK.AU.tick(300 + cranks * 90)); J.vib(10); CRANK.textContent = '🔧 Crank! ' + cranks + ' / ' + bow.crank;
          if(cranks >= bow.crank){ CRANK.textContent = '🏹 Shoot!'; UIK.hint('🔒 Loaded — tap 🏹 Shoot!'); GK.AU.chime(2); } return; }
        done = true; off(); res({draw: 1}); }; }
    else UIK.hint('✊ Pull DOWN to draw · let go to shoot');
    const dn = e => { if(done || bow.crank || e.target.closest('button,.fl-top,.fl-strip')) return; st = {y: e.clientY}; set(0); GK.AU.tick(420); };
    const mv = e => { if(!st || done) return; const was = d; set(clamp((e.clientY - st.y) / S0(), 0, 1)); if(d >= 0.92 && was < 0.92){ GK.AU.chime(2); J.vib(15); } };
    const up = () => { if(!st || done) return; st = null; if(d < 0.2){ set(0); return; } done = true; off(); res({draw: d}); };
    const off = () => { wrap.removeEventListener('pointerdown', dn); wrap.removeEventListener('pointermove', mv); removeEventListener('pointerup', up); CRANK.onclick = null; CRANK.hidden = true; ST.stop = null; };
    ST.stop = () => { done = true; off(); res(null); };
    wrap.addEventListener('pointerdown', dn); wrap.addEventListener('pointermove', mv); addEventListener('pointerup', up); }); }
  /* ---------- 🕹️ steering: drag from where you touch (a joystick anywhere) · ⬅️⬆️⬇️➡️ keys ---------- */
  let SDN = null; const KEYS = {};
  const sdn = e => { if(!ST.flying || !ST.kid || e.target.closest('button,.fl-top,.fl-strip')) return; if(SDN) return; SDN = {id: e.pointerId, x: e.clientX, y: e.clientY}; };   /* js-1: the first finger steers */
  const smv = e => { if(!SDN || e.pointerId !== SDN.id) return; const k = Math.min(rect().width, rect().height) * 0.2; ST.steer = {yaw: clamp((e.clientX - SDN.x) / k, -1, 1), pitch: clamp(-(e.clientY - SDN.y) / k, -1, 1)}; };
  const sup = e => { if(e && e.pointerId != null && SDN && e.pointerId !== SDN.id) return; SDN = null; ST.steer = {yaw: 0, pitch: 0}; };
  const kd = e => { if(!ST.flying || !ST.kid) return; const m = {ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1}; if(!m[e.key]) return; KEYS[e.key] = e.type === 'keydown'; e.preventDefault(); };
  wrap.addEventListener('pointerdown', sdn); wrap.addEventListener('pointermove', smv); addEventListener('pointerup', sup); addEventListener('pointercancel', sup); addEventListener('blur', sup); addEventListener('keydown', kd); addEventListener('keyup', kd);
  const keySteer = () => ({yaw: (KEYS.ArrowRight ? 1 : 0) - (KEYS.ArrowLeft ? 1 : 0), pitch: (KEYS.ArrowUp ? 1 : 0) - (KEYS.ArrowDown ? 1 : 0)});
  /* ---------- 🔁 once a frame: the flight in game time (× ¼ slow-mo × the bots' speed) ---------- */
  const _p = new T.Vector3(), _q = new T.Vector3(), _d = new T.Vector3(), _up = new T.Vector3(0, 1, 0);
  function frame(dt){ if(!ST.on) return; const S = ST.S;
    if(ST.flying && S && !S.done){ ST.acc += dt * H.slow * (ctx.speed() || 1); const h = 1 / 240; let n = 0;
      while(ST.acc >= h && !S.done && n++ < 400){ ST.acc -= h; let st;
        if(!ST.kid || window.FL_AUTO) st = E0.pilot(ST.C, S, ST.kid ? 'hard' : ST.LV, ST.rnd, ST.mem);
        else { const k = keySteer(), me = {yaw: k.yaw || ST.steer.yaw, pitch: k.pitch || ST.steer.pitch}; if(ST.help){ const a = E0.pilot(ST.C, S, 'hard', ST.rnd, ST.mem), w = ST.help >= 2 ? 0.5 : 0.25; st = {yaw: me.yaw * (1 - w) + a.yaw * w, pitch: me.pitch * (1 - w) + a.pitch * w}; } else st = me; }
        const n0 = S.rings; E0.hStep(ST.C, S, st, h, ST.wind); if(S.rings > n0){ GK.AU.chime(3); J.vib(12); V.burst('confetti', toW(S.x, S.y, S.z), 10); } }
      _p.copy(toW(S.x, S.y, S.z)); if(ST.trail && (!ST.trail.length || ST.trail[ST.trail.length - 1].distanceToSquared(_p) > 0.36)) ST.trail.push(_p.clone()); _q.copy(toW(S.x + S.vx * 0.05, S.y + S.vy * 0.05, S.z + S.vz * 0.05)); ST.arrow.position.copy(_p); _d.subVectors(_q, _p).normalize(); if(_d.lengthSq() > 0) ST.arrow.quaternion.setFromUnitVectors(_up, _d);
      const sp = Math.hypot(S.vx, S.vy, S.vz), top = ST.v0 || 60, bar = PUFF.querySelector('i'); bar.style.width = Math.round(clamp(sp / top, 0, 1) * 100) + '%'; bar.style.background = S.puff ? '#FF5A5F' : sp < H.minV * 1.6 ? '#FFC93C' : '#43C57A'; PUFF.querySelector('b').style.left = Math.round(H.minV / top * 100) + '%';   /* the red line = out of puff */
      PUFF.querySelector('small').textContent = S.puff ? '😮‍💨 out of puff!' : '💨 ' + Math.round(sp) + ' m/s';
      RINGS.textContent = '🧭 ' + S.rings + ' / ' + ST.C.rings.length;
      if(S.done){ ST.flying = false; const r = ST.res; ST.res = null; r && r(); } }
    paintRings(S ? S.t : 0); }
  /* ---------- 🔁 fl-r2b dotted-path replay: the whole curved flight as dots, drawn from the side in 1.6 s, the rings you passed glowing (same dotted arc as the Flingdom logo) ---------- */
  let DOTS = null;
  function replay(col){ return new Promise(res => { const P = ST.trail, n = P.length, g = new T.BufferGeometry().setFromPoints(P);
      if(DOTS){ CG.remove(DOTS); DOTS.geometry.dispose(); } DOTS = new T.Points(g, new T.PointsMaterial({color: col || '#FFD23F', size: 0.32, sizeAttenuation: true})); g.setDrawRange(0, 0); CG.add(DOTS);
      const lo = new T.Vector3(1e9, 1e9, 1e9), hi = new T.Vector3(-1e9, -1e9, -1e9); P.forEach(v => { lo.min(v); hi.max(v); }); const mid = lo.clone().add(hi).multiplyScalar(0.5), span = Math.max(8, hi.distanceTo(lo));
      ST.rp = {mid, span}; ST.view = 'replay'; SNAP = true; UIK.hint('📼 Your flight'); let t = 0;
      const step = () => { if(!ST.on){ res(); return; } t += 1 / 30; g.setDrawRange(0, Math.min(n, Math.ceil(n * t / 1.6))); if(t < 2.4) setTimeout(step, 33 / (ctx.speed() || 1)); else { UIK.hint(''); res(); } }; step(); }); }
  /* ---------- 📷 the arrow-cam (behind + a bit above the arrow) → the face close-up ---------- */
  const CT = new T.Vector3(), CL = new T.Vector3(), LK = new T.Vector3(); let FOV = 56, SNAP = true;
  function camF(dt){ const S = ST.S; let fv = 56, kk = 6;
    if(ST.view === 'fly' && S){ const p = toW(S.x, S.y, S.z), q = toW(S.x + S.vx, S.y + S.vy, S.z + S.vz), d = q.clone().sub(p).normalize(); CT.copy(p).addScaledVector(d, -2.6).add(new T.Vector3(0, 0.55, 0)); CL.copy(p).addScaledVector(d, 9); kk = 14; fv = 58; }
    else if(ST.view === 'replay' && ST.rp){ const m = ST.rp.mid, s = ST.rp.span; CT.set(m.x + s * 0.95, m.y + s * 0.35, m.z + s * 0.25); CL.copy(m); fv = 50; kk = 4; }   /* 🏹 fl-r2b side view of the whole path */
    else if(ST.view === 'face' && ST.C){ const F = ST.C.face; CT.copy(toW(F.x - F.nx * 3, F.y - F.ny * 3 + 1, F.z + 0.4)); CL.copy(toW(F.x, F.y, F.z)); fv = 30; kk = 8; }
    else if(ST.C){ const g = ST.C.rings[0]; CT.copy(toW(-3.4, 2.4, 2.6)); CL.copy(toW(g.x * 0.6, g.y * 0.6, g.z)); fv = 52; kk = 5; }   /* 🧍 over the archer's shoulder, the first ring ahead */
    const k = SNAP ? 1 : 1 - Math.exp(-dt * kk); SNAP = false; cam.position.lerp(CT, k); LK.lerp(CL, k); cam.lookAt(LK); FOV += (fv - FOV) * Math.min(1, k * 1.5); return FOV; }
  /* ---------- 🔁 the meet: N flights · everyone flies the SAME course in a flight (fair) ---------- */
  async function run(Cf, PS, ok){ ST.on = true; CG.visible = true; ST.LV = Cf.level; ST.help = H.guide[Cf.level] || 0; const n = Cf.size, base = 101 + E0.LEVELS.indexOf(Cf.level) * 31 + ((Cf.seed || 0) | 0);
    PS.forEach((p, i) => { p.flights = []; p.col = ['#FF5A5F', '#4AA3FF', '#43C57A', '#FFC93C'][i % 4]; }); let lessonShown = false;
    for(let f = 0; f < n; f++){ const C = E0.course(Cf.level, base + f * 17); ST.C = C; build(C);
      for(let pi = 0; pi < PS.length; pi++){ const p = PS[pi]; if(!ok()) return false; const bow = kit.bowOf(p);
        R.A = p.A; kit.place(PS, p, bow); R.camMode = 'course'; ST.view = 'aim'; SNAP = true; R.pose = 'stance'; ST.S = null; paintRings(0);
        ST.wind = H.windOn[Cf.level] ? TK.wind(base + f * 5 + pi * 3, E0.WINDL[Cf.level]) : null; const ws = ST.wind ? Math.hypot(ST.wind.x, ST.wind.y) : 0;
        chip('wind').textContent = ST.wind ? (Cf.level === 'hardcore' ? '🌬️ ?' : '🌬️ ' + ws.toFixed(1) + ' m/s') : '🌬️ calm'; chip('ang').textContent = '🧭 ' + C.rings.length + ' rings · ' + bow.name;
        Cf.on('turn', {p, n: f, k: 'homing'}); ctx.strip();
        if(ctx.turnCard) ctx.turnCard(p, 'takes flight!', `🧭 flight ${f + 1} of ${n} · ${C.rings.length} rings · ${bow.icon} ${bow.name}`); else { UIs.turnb.innerHTML = `<div>${p.em} ${ctx.esc(p.name)}'s flight<small>🧭 flight ${f + 1} of ${n} · ${C.rings.length} rings · ${bow.icon} ${bow.name}</small></div>`; const tb = UIs.turnb.firstChild; void tb.offsetWidth; tb.classList.add('in'); }   /* 🎺 fl-r2a */ GK.AU.whoosh(0.6, 0.2);
        await wait(1250 / ctx.speed()); if(!ok()) return false;
        let shot; ST.kid = !p.bot;
        if(R.bowTurn){ R.pose = 'stance'; R.u = 0; R.draw = 0; await wait(500 / ctx.speed()); if(!ok()) return false;   /* 🏹 fl-r2b the archer turn: step up → nock → pull → LIFT (no eye — steering is the aim) */
          if(!(p.bot || window.FL_AUTO)){ ui.classList.remove('fc-hide'); PUFF.style.display = 'none'; DRAW.style.display = 'none'; RINGS.textContent = '🧭 0 / ' + C.rings.length; }
          shot = await R.bowTurn(p, ok, {noEye: true}); if(!shot || !ok()) return false; R.camMode = 'course'; SNAP = true; if(R.tgU != null){ R.tph = 'rel'; R.tgU = 1.05; R.tgRate = 1.2; } }
        else { R.pose = 'raise'; R.u = 0; R.draw = 0; await wait(600 / ctx.speed()); if(!ok()) return false; R.pose = 'draw';
          if(p.bot || window.FL_AUTO){ for(let i = 0; i <= 8; i++){ R.draw = i / 8; await wait((bow.crank ? 130 : 55) / ctx.speed()); } if(!ok()) return false; shot = {draw: 1}; }
          else { ui.classList.remove('fc-hide'); PUFF.style.display = 'none'; RINGS.textContent = '🧭 0 / ' + C.rings.length; shot = await kidDraw(bow); if(!shot || !ok()) return false; } }
        DRAW.style.display = 'none'; CRANK.hidden = true; UIK.hint(ST.kid && !window.FL_AUTO ? '🕹️ Touch + drag anywhere to steer · smooth lines keep your speed!' : '');
        R.pose = 'release'; R.u = 0; if(!snd('bow.shot')){ GK.AU.whoosh(0.9, 0.3); GK.AU.thump(160, 0.12, 0.5); } J.vib(25);
        const S = E0.hLaunch(C, bow, shot.draw); ST.S = S; ST.v0 = Math.hypot(S.vx, S.vy, S.vz); ST.mem = {}; ST.rnd = TK.rng((p.seed || 11) * 7 + f * 13 + 5); SDN = null; ST.steer = {yaw: 0, pitch: 0}; ST.acc = 0;
        if(ST.arrow){ RG.remove(ST.arrow); } ST.arrow = mkArrow(p.col); ST.arrow.visible = true; ui.classList.remove('fc-hide'); PUFF.style.display = ''; ST.view = 'fly'; SNAP = true; ST.flying = true;
        ST.trail = []; await new Promise(res => { ST.res = res; }); if(!ok()) return false; UIK.hint('');
        const rec = Object.assign(E0.hResult(C, S), {n: f}); p.flights.push(rec);
        ST.view = rec.why === 'face' ? 'face' : 'fly'; SNAP = rec.why === 'face';
        if(rec.why === 'face' && rec.face){ (snd('arrow.hit') || GK.AU.thump(70, 0.3, 0.7)); J.kick(0.05, 50, 1.5); V.burst('dust', ST.arrow.position.clone(), 8); } else if(GK.AU.bad) GK.AU.bad();
        const g = rec.clean && rec.face >= 9 ? 'P' : rec.clean || rec.face >= 8 ? 'G' : rec.pts >= 8 ? 'g' : 'M', r0 = rect();
        UIK.pop(g, {x: r0.width / 2, y: Math.max(130, r0.height * 0.52)}, `🧭 ${rec.rings}/${rec.of} rings · ${rec.X ? 'X' : rec.face || (rec.why === 'face' ? 'miss' : rec.why === 'ground' ? '😮‍💨 dropped' : 'off course')} → ${rec.pts} pts`);
        UIs.dist.innerHTML = rec.pts + '<small> pts</small>'; if(ctx.FX) ctx.FX.score(UIs.dist, rec.clean && rec.face >= 9 ? 'gold' : rec.clean || rec.face >= 8 ? 'silver' : rec.pts ? 'bronze' : 'miss');   /* 🎀 fl-qa1: the same ribbon as the other throws */ UIs.dist.classList.add('on'); UIs.dist.classList.remove('slam'); void UIs.dist.offsetWidth; UIs.dist.classList.add('slam');
        if(rec.clean){ crowd(0.9); snd('crowd.cheer', '', {v: .7}) || GK.AU.roar(0.7); }
        Cf.on('flight', {p, f: rec, n: f}); ctx.strip();
        if(ST.kid && !window.FL_AUTO && ST.trail.length > 3){ await wait(700); if(!ok()) return false; await replay(p.col); if(!ok()) return false; }   /* 🏹 fl-r2b the dotted-path replay (the logo's dotted arc) */
        if(!p.bot && !lessonShown && rec.rings >= 2){ lessonShown = true; UIs.lesson.innerHTML = E0.homeLesson; UIs.lesson.classList.remove('fl-hide'); Cf.on('lesson', {k: 'homing'}); setTimeout(() => UIs.lesson.classList.add('fl-hide'), 5200); }
        await wait(1500 / ctx.speed()); UIs.dist.classList.remove('on'); ui.classList.add('fc-hide'); if(ST.arrow){ RG.remove(ST.arrow); ST.arrow = null; } if(DOTS){ CG.remove(DOTS); DOTS.geometry.dispose(); DOTS = null; } R.pose = 'stance'; R.tgU = null; R.tph = null; R.kidTurn = false; if(!ok()) return false; } }
    clearCourse(); return true; }
  function show(on){ ST.on = !!on; CG.visible = ST.on; if(!ST.on){ if(ST.stop) ST.stop(); ST.flying = false; ST.res = null; ui.classList.add('fc-hide'); if(ST.arrow){ RG.remove(ST.arrow); ST.arrow = null; } clearCourse(); ST.C = null; ST.S = null; } }
  /* 🧪 pictures: a course + an arrow frozen at time t of a pilot flight */
  function peek(lv, seed, t){ show(true); ST.LV = lv; ST.help = H.guide[lv] || 0; const C = E0.course(lv, seed || 3); ST.C = C; build(C); const s = E0.hLaunch(C, TK.BOWS.long, 1), mem = {}, r = TK.rng(5);
    while(!s.done && s.t < (t || 0.5)) E0.hStep(C, s, E0.pilot(C, s, 'hard', r, mem), 1 / 240, null); ST.S = s; if(!ST.arrow) ST.arrow = mkArrow('#FF5A5F'); ST.arrow.visible = true;
    ST.arrow.position.copy(toW(s.x, s.y, s.z)); const q = toW(s.x + s.vx * 0.05, s.y + s.vy * 0.05, s.z + s.vz * 0.05); ST.arrow.quaternion.setFromUnitVectors(_up, q.clone().sub(ST.arrow.position).normalize());
    ST.view = t ? 'fly' : 'aim'; SNAP = true; paintRings(s.t); ui.classList.remove('fc-hide'); DRAW.style.display = 'none'; RINGS.textContent = '🧭 ' + s.rings + ' / ' + C.rings.length; }
  return {run, frame, cam: camF, show, peek, get state(){ return ST; }}; }
window.FlingdomCourse = {make, version: 'fl-r2b'};
})();
