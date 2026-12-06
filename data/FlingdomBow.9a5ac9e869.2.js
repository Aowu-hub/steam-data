
(function(){
'use strict';
function make(ctx){
  const {K, T, V, E0, TK, GK, UIK, J, scene, cam, wrap, UIs, chip, put, Z, mix, ss, clamp, lerp, applyPose, standPose, wait, crowd} = ctx, {Bld, G, M} = K, B = E0.BOW, D2R = Math.PI / 180;
  const X0 = -12, Z0 = 14;   /* 🎯 the shooting line (left of the javelin runway) · ThrowKit x = down the range (three −z) · y = right (three +x) · z = up */
  const toW = (x, y, z) => new T.Vector3(X0 + y, z, Z0 - x), toT = v => ({x: Z0 - v.z, y: v.x - X0, z: v.y});
  const RG = new T.Group(); RG.visible = false; scene.add(RG);
  /* ---------- 🏟️ the range: shooting line · distance lines · ropes ---------- */
  { const b = new Bld(); b.add(G.box, '#FFFFFF', M(X0, 0.02, Z0, 0, 0, 0, 6, 0.02, 0.1));
    [10, 18, 30, 50].forEach(d => { b.add(G.box, '#FFFFFF', M(X0, 0.015, Z0 - d, 0, 0, 0, 3.2, 0.012, 0.06)); });
    [-1.6, 1.6].forEach(s => b.add(G.box, '#E9E2CF', M(X0 + s, 0.02, Z0 - 27, 0, 0, 0, 0.05, 0.03, 54)));
    RG.add(b.mesh(undefined, false));
    [10, 18, 30, 50].forEach(d => { const l = V.label(d + ' m', 'rgba(14,42,92,.85)', 1.6); l.position.set(X0 - 2.6, 0.03, Z0 - d); RG.add(l); }); }
  const RANGEBITS = RG.children.slice();   /* 🎌 fl-c4b: the Target lines + distance labels hide in the kyudo dojo */
  /* ---------- 🎯 the boss (straw) on its stand + the face (canvas rings) ---------- */
  const faceTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), R = 250, cols = ['#FFFFFF', '#FFFFFF', '#1C1C22', '#1C1C22', '#2E9BE6', '#2E9BE6', '#E8413B', '#E8413B', '#FFD23F', '#FFD23F'];
    g.clearRect(0, 0, 512, 512); for(let i = 0; i < 10; i++){ const r = R * (1 - i / 10); g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.fillStyle = cols[i]; g.fill(); g.lineWidth = 2; g.strokeStyle = i === 2 || i === 3 ? '#FFFFFF' : '#1C1C22'; g.stroke(); }
    g.beginPath(); g.arc(256, 256, R / 20, 0, Math.PI * 2); g.strokeStyle = '#1C1C22'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.moveTo(250, 256); g.lineTo(262, 256); g.moveTo(256, 250); g.lineTo(256, 262); g.stroke();
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const BOSS = new T.Group(); RG.add(BOSS);
  { const b = new Bld(); b.add(G.box, '#D9B865', M(0, 0, 0, 0, 0, 0, 1.3, 1.3, 0.32)); b.add(G.box, '#C7A24E', M(0, 0.66, 0, 0, 0, 0, 1.32, 0.04, 0.34));
    [-0.55, 0.55].forEach(s => b.add(G.box, '#7A5230', M(s, -0.55, -0.2, -0.12, 0, 0, 0.08, 1.6, 0.08))); b.add(G.box, '#7A5230', M(0, -0.6, -0.8, 0.5, 0, 0, 0.08, 1.7, 0.08));   /* stand legs BEHIND the boss (the face camera looks from the front) */
    const m = b.mesh(undefined, false); BOSS.add(m); }
  const FACE = new T.Mesh(new T.CircleGeometry(0.5, 48), new T.MeshBasicMaterial({map: faceTex, transparent: true})); FACE.position.z = 0.17; BOSS.add(FACE);
  let DIST = 18, FSIZE = 0.6;
  function placeBoss(d){ DIST = d; FSIZE = B.face[d] || 0.8; const p = toW(d, 0, B.centre); BOSS.position.set(p.x, B.centre, p.z + 0.17); FACE.scale.setScalar(FSIZE); }   /* the face plane sits exactly at x = d */
  /* ---------- 🚩 wind flags (one each side, a third of the way) ---------- */
  const FLAGS = [0.33, 0.66].map(f => { const g = new T.Group(), pole = new Bld().add(G.cyl6 || G.box, '#F4F4F4', M(0, 1.5, 0, 0, 0, 0, 0.05, 3, 0.05)).mesh(undefined, false), cloth = new T.Mesh(new T.PlaneGeometry(0.7, 0.42), new T.MeshLambertMaterial({color: '#FF5A5F', side: T.DoubleSide}));
    cloth.position.set(0.35, 2.75, 0); const piv = new T.Group(); piv.position.y = 0; piv.add(cloth); g.add(pole); g.add(piv); g.userData = {piv, cloth, f}; RG.add(g); return g; });
  let WIND = {x: 0, y: 0};
  function setWindFlags(w){ WIND = w; const d = new T.Vector3(w.y, 0, -w.x), s = Math.hypot(w.x, w.y); FLAGS.forEach((g, i) => { const p = toW(DIST * g.userData.f, i ? 2.2 : -2.2, 0); g.position.copy(p);
      g.userData.piv.rotation.y = s > 0.05 ? Math.atan2(-d.z, d.x) : 0; g.userData.cloth.rotation.x = 0; g.userData.droop = 1 - Math.min(1, s / 5); }); }
  /* ---------- 🏹 the bow (riser + bent limbs) · string · arrows ---------- */
  const BOWG = new T.Group(); RG.add(BOWG);
  const LIMB = 0.75, ARC = 0.8, limb = new T.Mesh(new T.TorusGeometry(LIMB, 0.018, 6, 22, ARC * 2), new T.MeshLambertMaterial({color: '#8B5A2B'})); limb.rotation.z = -ARC; limb.position.x = -LIMB; BOWG.add(limb);
  BOWG.add(new Bld().add(G.box, '#3B2A1A', M(0, 0, 0, 0, 0, 0, 0.05, 0.22, 0.05)).mesh(undefined, false));
  const TIPS = [new T.Vector3(LIMB * Math.cos(ARC) - LIMB, LIMB * Math.sin(ARC), 0), new T.Vector3(LIMB * Math.cos(ARC) - LIMB, -LIMB * Math.sin(ARC), 0)];
  const strG = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)), STR = new T.Line(strG, new T.LineBasicMaterial({color: '#F4F1E8'})); STR.frustumCulled = false; RG.add(STR);
  function mkArrow(col){ const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, 0.76, 5), new T.MeshLambertMaterial({color: '#E8E2D5'})); sh.position.y = -0.38; g.add(sh);
    const tip = new T.Mesh(new T.ConeGeometry(0.014, 0.05, 6), new T.MeshLambertMaterial({color: '#9AA4B2'})); tip.position.y = 0.02; g.add(tip);
    for(let i = 0; i < 3; i++){ const f = new T.Mesh(new T.PlaneGeometry(0.035, 0.09), new T.MeshLambertMaterial({color: col || '#FF5A5F', side: T.DoubleSide})); f.position.set(Math.cos(i * 2.094) * 0.02, -0.7, Math.sin(i * 2.094) * 0.02); f.rotation.y = -i * 2.094; g.add(f); }
    g.visible = false; RG.add(g); return g; }
  const NOCK = mkArrow(), STUCK = [], COLS = ['#FF5A5F', '#4AA3FF', '#43C57A', '#FFC93C'];
  /* ---------- 🎯 crossbow (stock along +y of its group = the shooting line · prod across the front) · 🏰 ballista (frame on a tripod, beam along −z = down the range) — fl-c4a ---------- */
  const XB = new T.Group(); RG.add(XB); XB.visible = false;
  { const b = new Bld(); b.add(G.box, '#8B5A2B', M(0, 0.18, 0, 0, 0, 0, 0.05, 0.62, 0.06)); b.add(G.box, '#5B3A1E', M(0, -0.1, -0.04, 0.5, 0, 0, 0.05, 0.16, 0.08));   /* stock + butt */
    b.add(G.box, '#4E5560', M(0, 0.46, 0, 0, 0, 0, 0.56, 0.03, 0.03)); b.add(G.box, '#9AA4B2', M(0, 0.1, 0.04, 0, 0, 0, 0.04, 0.04, 0.03)); XB.add(b.mesh(undefined, false)); }
  const xbStr = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-0.28, 0.46, 0), new T.Vector3(0, 0.12, 0.02), new T.Vector3(0.28, 0.46, 0)]), new T.LineBasicMaterial({color: '#F4F1E8'})); XB.add(xbStr);
  const xbBolt = mkArrow('#FFC93C'); RG.remove(xbBolt); xbBolt.scale.set(1, 0.55, 1); xbBolt.position.set(0, 0.6, 0.04); xbBolt.visible = true; XB.add(xbBolt);
  const BA = new T.Group(); RG.add(BA); BA.visible = false; const BAH = 1.25;
  { const b = new Bld(); [[-0.35, 0.3], [0.35, 0.3], [0, -0.45]].forEach(([x, z]) => b.add(G.box, '#5B3A1E', M(x * 0.5, BAH / 2, z * 0.5, -z * 0.35, 0, x * 0.35, 0.07, BAH, 0.07)));
    b.add(G.box, '#9A6334', M(0, BAH, -0.2, 0, 0, 0, 0.16, 0.12, 1.9)); b.add(G.box, '#5B3A1E', M(0, BAH + 0.02, -1.05, 0, 0, 0, 1.5, 0.1, 0.1));
    b.add(G.box, '#9AA4B2', M(0, BAH, 0.78, 0, 0, Math.PI / 2, 0.24, 0.32, 0.08)); BA.add(b.mesh(undefined, false)); }
  const baStr = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-0.75, BAH + 0.02, -1.05), new T.Vector3(0, BAH + 0.08, 0.45), new T.Vector3(0.75, BAH + 0.02, -1.05)]), new T.LineBasicMaterial({color: '#F4F1E8'})); BA.add(baStr);
  const baSpear = mkArrow('#FFC93C'); RG.remove(baSpear); baSpear.scale.set(2.2, 1.7, 2.2); baSpear.rotation.x = -Math.PI / 2; baSpear.position.set(0, BAH + 0.09, -1.75); baSpear.visible = true; BA.add(baSpear);
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3(), _q = new T.Quaternion(), _up = new T.Vector3(0, 1, 0);
  const pointAlong = (o, from, to) => { _c.subVectors(to, from); if(_c.lengthSq() < 1e-9) return; o.quaternion.setFromUnitVectors(_up, _c.normalize()); };
  /* 🎌 fl-r2a cheek clearance (Kyudo only): the chibi head is ~2× a real head, so at kai the right hand (= string + nock) sat INSIDE it.
     Real kyudo: the string lies ALONG the right cheek, the arrow on the mouth line — never through the face. Each frame: how far is the
     bow plane (string + arrow) from the head centre, sideways (f = the archer's front, flat)? Only where the string passes the head's
     height / reach. Push the bow + string + arrow out by just enough (head radius from the head's own box → hair + any avatar size), eased. */
  const _h = new T.Vector3(), _f = new T.Vector3(), _q1 = new T.Vector3(), _v = new T.Vector3(), _box = new T.Box3(), _sz = new T.Vector3();
  function headR(A){ const H = A.J.head; if(A._fkHR && A._fkHR.k === H.children.length) return A._fkHR.r; H.updateMatrixWorld(true); H.getWorldPosition(_h); let r = 0;
    H.traverse(o => { const g = o.isMesh && o.geometry; if(!g) return; if(!g.boundingSphere) g.computeBoundingSphere(); const bs = g.boundingSphere; o.getWorldScale(_sz); const rr = bs.radius * Math.max(_sz.x, _sz.y, _sz.z);
      _v.copy(bs.center).applyMatrix4(o.matrixWorld); if(_v.distanceTo(_h) < rr * 0.5 && rr > r) r = rr; });   /* the skull = the biggest round mesh centred on the head joint (hair / ears sit off-centre) */
    if(!r){ _box.setFromObject(H).getSize(_sz); r = 0.3 * Math.min(_sz.x, _sz.y, _sz.z); } A._fkHR = {k: H.children.length, r}; return r; }
  function cheek(A, segs, dt){ if(!A.J.head){ return 0; } A.J.head.getWorldPosition(_h); A.root.getWorldDirection(_f); _f.y = 0; if(_f.lengthSq() < 1e-6) return 0; _f.normalize();
    const r = headR(A), m = r * 0.08; let along0 = 0; for(const [a] of segs) along0 += _v.subVectors(a, _h).dot(_f); if(along0 < 0) _f.negate();   /* push the way the string already leans */
    let need = 0; for(const [a, b] of segs){ _v.subVectors(b, a); const L2 = _v.lengthSq(); const t = L2 > 1e-9 ? Math.max(0, Math.min(1, _q1.subVectors(_h, a).dot(_v) / L2)) : 0;
      _q1.copy(a).addScaledVector(_v, t).sub(_h); const al = _q1.dot(_f), inPl = _q1.addScaledVector(_f, -al).length(); if(inPl < r * 1.05) need = Math.max(need, r + m - al); }
    R._cheek = (R._cheek || 0) + (Math.max(0, need) - (R._cheek || 0)) * Math.min(1, dt * 12); return R._cheek; }
  /* ---------- 🧍 archer poses (side-on, LEFT shoulder to the target · 3–5 beats: stance → raise → draw → anchor → release → follow-through) ---------- */
  const P = d => { const o = Z(); for(const n in d) if(n === 'air') o.air = d.air; else o[n] = d[n].slice(); return o; };
  const LOOK = {head: [0, -1.25, 0], neck: [0, -0.2, 0]};   /* eyes down the range (head y − = turn LEFT) */
  const LEGS = {legL: [0, 0, -0.18], legR: [0, 0, 0.18], kneeL: [0.06, 0, 0], kneeR: [0.06, 0, 0]};
  const PO = {
    stance: P(Object.assign({armL: [-0.35, 0, -0.35], elbowL: [-0.25, 0, 0], armR: [0.05, 0, 0.12], elbowR: [-0.2, 0, 0]}, LEGS, LOOK)),
    raise: P(Object.assign({armL: [0, 0, -1.5], elbowL: [-0.05, 0, 0], armR: [-1.1, 0, 0.55], elbowR: [-1.9, 0, 0]}, LEGS, LOOK)),
    full: P(Object.assign({armL: [0, 0, -1.52], elbowL: [0, 0, 0], armR: [-0.2, 0, 1.45], elbowR: [-2.55, 0, 0], wristR: [0.3, 0, 0], chest: [0, -0.12, 0]}, LEGS, LOOK)),
    release: P(Object.assign({armL: [0, 0, -1.5], elbowL: [0, 0, 0], armR: [0.25, 0, 1.4], elbowR: [-1.7, 0, 0], wristR: [0.5, 0, 0], chest: [0, -0.05, 0]}, LEGS, LOOK)),
    ops: P({armL: [-1.25, 0, -0.12], elbowL: [-0.35, 0, 0], armR: [-1.25, 0, 0.12], elbowR: [-0.35, 0, 0], legL: [0.18, 0, -0.1], legR: [-0.25, 0, 0.1], kneeL: [0.2, 0, 0], kneeR: [0.1, 0, 0], body: [0.12, 0, 0]}),   /* 🏰 hands on the ballista (facing it) */
    crank: P({armL: [-1.25, 0, -0.12], elbowL: [-0.35, 0, 0], armR: [-0.7, 0, 0.3], elbowR: [-1.2, 0, 0], legL: [0.18, 0, -0.1], legR: [-0.25, 0, 0.1], kneeL: [0.2, 0, 0], kneeR: [0.1, 0, 0], body: [0.2, 0, 0]})};
  /* ---------- state ---------- */
  const R = {state: 'off', pose: 'stance', u: 0, draw: 0, A: null, fly: null, camMode: 'wide', _fov: 46, eagle: 0, held: 0, peekPose: null};
  let LV = 'intermediate', BOW = TK.BOWS.long, ON = false; R.mode = 'target';
  const bowFor = p => (p && p.bowK && TK.BOWS[p.bowK]) || E0.bowOf(LV);   /* 🏹 fl-c4a: the player's own bow (the page checked they own it) · else the level's */
  /* ---------- 🎯 the sight UI ---------- */
  const ui = document.createElement('div'); ui.className = 'fb-ui fb-hide';
  ui.innerHTML = '<div class="fb-blur"></div><div class="fb-ghost" hidden></div><div class="fb-pin" hidden></div><div class="fb-draw"><i></i><b></b></div><div class="fb-hold"><i></i></div><button class="fb-eagle" data-sound="none">🦅 Eagle eye</button><div class="fb-end"></div><button class="fb-crank" data-sound="none" hidden>🔧 Crank!</button>';
  wrap.appendChild(ui); const $u = s => ui.querySelector(s), PIN = $u('.fb-pin'), GHOST = $u('.fb-ghost'), DRAW = $u('.fb-draw'), HOLD = $u('.fb-hold'), EAG = $u('.fb-eagle'), BLUR = $u('.fb-blur'), ENDC = $u('.fb-end'), CRANK = $u('.fb-crank');
  const rect = () => wrap.getBoundingClientRect();
  const scr = v => { const p = v.clone().project(cam), r = rect(); return {x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height, ok: p.z < 1}; };
  const _ray = new T.Raycaster(), _n = new T.Vector2();
  function planeAt(px, py){ const r = rect(); _n.set(px / r.width * 2 - 1, -(py / r.height) * 2 + 1); _ray.setFromCamera(_n, cam); const o = _ray.ray.origin, d = _ray.ray.direction, zp = Z0 - DIST;   /* the face plane (three z) */
    if(Math.abs(d.z) < 1e-6) return null; const k = (zp - o.z) / d.z; if(k <= 0) return null; const w = o.clone().addScaledVector(d, k); const t = toT(w); return {ay: t.y, az: t.z - B.centre}; }
  const aimW = a => toW(DIST, a.ay, B.centre + a.az);
  EAG.onclick = e => { e.stopPropagation(); if(R.eagleUsed || R.state !== 'aim') return; R.eagleUsed = true; EAG.disabled = true; R.eagle = 1.5; GK.AU.chime(3); J.flash('#FFFFFF', 0.25); };
  /* ---------- 📷 cameras ---------- */
  const CT = new T.Vector3(), CL = new T.Vector3(), LK = new T.Vector3(); let SNAP = true, FOV = 46;
  function sightFov(){ const I = R.ideal || {az: 0}, vh = Math.max(4.2 * FSIZE, Math.abs(I.az) + 3.2 * FSIZE); return 2 * Math.atan(vh / 2 / DIST) / D2R; }
  function camRig(dt){ const A = R.A, root = A ? A.root.position : toW(0, 0, 0); let kk = 5, fv = 46;
    if(R.camMode === 'fixed') return FOV;   /* 🧪 pictures: the test placed the camera */
    if(R.camMode === 'course' && COURSE) return (FOV = COURSE.cam(dt));   /* 🧭 fl-c4a: the homing course runs its own camera */
    if(R.camMode === 'kyudo' && KYUD) return (FOV = KYUD.cam(dt));   /* 🎌 fl-c4b: so does the kyudo dojo */
    if(R.camMode === 'sight'){ const I = R.ideal || {az: 0}; CT.copy(toW(-0.6, 0.12, B.eye + 0.05)); CL.copy(toW(DIST, 0, B.centre + I.az * 0.5)); fv = sightFov() / (R.eagle > 0 ? 2.4 : 1); kk = 12; }
    else if(R.camMode === 'chase' && R.fly){ const p = R.fly.obj.position; CT.set(p.x + 0.45, p.y + 0.22, p.z + 1.5); CL.set(p.x - 0.1, p.y - 0.05, p.z - 5); fv = 44; kk = 40; }   /* ride just behind the arrow */
    else if(R.camMode === 'face'){ CT.copy(toW(DIST - 2.4, 0.9, B.centre + 0.35)); CL.copy(toW(DIST, 0, B.centre)); fv = Math.max(14, 2 * Math.atan(FSIZE * 1.6 / 2 / 2.5) / D2R); kk = 9; }
    else { CT.set(root.x + 3.4, 1.55, root.z + 2.6); CL.set(root.x - 0.4, 1.15, root.z - 4); kk = 4; }
    const sn = SNAP, k = sn ? 1 : 1 - Math.exp(-dt * kk); SNAP = false; cam.position.lerp(CT, k); LK.lerp(CL, k); cam.lookAt(LK); FOV = sn ? fv : FOV + (fv - FOV) * Math.min(1, k * 1.5); return FOV; }
  /* ---------- 🔁 once a frame (FlingdomField's loop, while the range is on) ---------- */
  let T0 = 0;
  function frame(dt){ if(!ON) return; T0 += dt; const A = R.A;
    const inSight = R.camMode === 'sight'; if(A) A.root.visible = !inSight; BOWG.visible = STR.visible = !inSight;   /* the sight camera sits at the archer's eye — hide the archer (and the bow) there */
    if(A){ let o; if(R.mode === 'kyudo' && KYUD) o = KYUD.pose(dt); else if(R.peekPose) o = mix(PO[R.peekPose[0]], PO[R.peekPose[1]], R.peekPose[2]);   /* 🎌 fl-c4b: the 8 stages pose the archer */
      else if(BOW.big) o = R.pose === 'draw' && R.draw < 1 ? mix(PO.ops, PO.crank, 0.5 + 0.5 * Math.sin(T0 * 9)) : PO.ops;   /* 🏰 the ballista crew turns the winch, then holds the beam */
      else if(R.pose === 'raise') o = mix(PO.stance, PO.raise, ss(R.u)); else if(R.pose === 'draw') o = BOW.crank ? (R.draw < 1 ? mix(PO.raise, PO.stance, 0.5 + 0.5 * Math.sin(T0 * 9)) : PO.full) : mix(PO.raise, PO.full, ss(R.draw));
      else if(R.pose === 'release') o = BOW.crank ? PO.full : mix(PO.full, PO.release, ss(Math.min(1, R.u * 3)));
      else o = PO.stance;
      if(R.pose === 'release') R.u = Math.min(1, R.u + dt * 1.6); if(R.pose === 'raise') R.u = Math.min(1, R.u + dt * 2.4 * (ctx.speed() || 1));
      applyPose(A, o, dt, R.peekPose ? 400 : 18);
      /* 🏹 bow in the left hand, the string to the right hand (drawn) or straight (rest) */
      A.J.handL.getWorldPosition(_a); BOWG.position.copy(_a); BOWG.rotation.set(0, Math.PI / 2 + (R.mode === 'kyudo' ? R.yugaeri || 0 : 0), 0);
      if(BOW.tall){ BOWG.scale.set(1, 1.85, 1); BOWG.position.y += 0.36; } else BOWG.scale.set(1, 1, 1);   /* 🎌 the yumi: taller than the archer, gripped below the middle */
      BOWG.updateMatrixWorld(true);
      const plain = !BOW.crank; BOWG.visible = STR.visible = plain && !inSight; XB.visible = BOW.k === 'crossbow' && !inSight; BA.visible = !!BOW.big;
      if(XB.visible){ A.J.handR.getWorldPosition(_b); XB.position.copy(_b); _c.subVectors(toW(DIST, 0, B.centre), _b); if(_c.lengthSq() > 1e-6) XB.quaternion.setFromUnitVectors(_up, _c.normalize()); xbBolt.visible = !R.fly && R.state !== 'idle'; }
      if(BA.visible){ BA.position.copy(toW(0.9, 0, 0)); baSpear.visible = !R.fly; }
      const t0 = TIPS[0].clone().applyMatrix4(BOWG.matrixWorld), t1 = TIPS[1].clone().applyMatrix4(BOWG.matrixWorld); A.J.handR.getWorldPosition(_b);
      const drawn = R.pose === 'draw' && R.draw > 0.05, mid = drawn ? _b : t0.clone().add(t1).multiplyScalar(0.5), pa = strG.attributes.position.array;
      if(R.mode === 'kyudo' && plain){ const sh = cheek(A, [[t0, mid], [mid, t1], [mid, _a]], dt);   /* 🎌 fl-r2a: string along the cheek, not through the head */
        if(sh > 1e-4){ _c.copy(_f).multiplyScalar(sh); BOWG.position.add(_c); BOWG.updateMatrixWorld(true); t0.add(_c); t1.add(_c); if(drawn) mid.add(_c); else mid.copy(t0).add(t1).multiplyScalar(0.5); _a.add(_c); _b.add(_c); } }
      else R._cheek = 0;
      pa.set([t0.x, t0.y, t0.z, mid.x, mid.y, mid.z, t1.x, t1.y, t1.z]); strG.attributes.position.needsUpdate = true; strG.computeBoundingSphere();
      NOCK.visible = plain && (R.pose === 'draw' || R.pose === 'raise') && !R.fly && R.camMode !== 'sight'; if(NOCK.visible){ _c.copy(_a).setY(_b.y); NOCK.position.copy(_c).addScaledVector(_c.clone().sub(_b).normalize(), 0.06); pointAlong(NOCK, _b, _c); } }
    FLAGS.forEach((g, i) => { const c = g.userData.cloth; c.rotation.x = Math.sin(T0 * 7 + i) * 0.15 * (1 - (g.userData.droop || 0)); c.rotation.z = -(g.userData.droop || 0) * 1.1; });
    if(R.fly){ const F = R.fly; F.t += dt * F.slow; const p = TK.at(F.pts, F.t), q = TK.at(F.pts, F.t + 0.01), a = toW(p.x, p.y, p.z), b = toW(q.x, q.y, q.z); F.obj.position.copy(a); pointAlong(F.obj, a, b);
      if(F.t >= F.pts[F.pts.length - 1].t){ R.fly = null; F.res(); } }
    if(R.eagle > 0) R.eagle = Math.max(0, R.eagle - dt);
    if(R.state === 'aim' || R.state === 'drawn') sight(dt);
    if(R.mode === 'homing' && COURSE) COURSE.frame(dt);
    if(R.mode === 'kyudo' && KYUD) KYUD.frame(dt);
    R._fov = camRig(dt); }
  /* ---------- 🎯 the sight: pin = your aim + the shake · ghost = where it lands (🌱🐣 wind + drop · 🔦 drop) ---------- */
  function sway(){ const s = E0.swayAt(LV, BOW, R.held) * DIST, t = T0; return {ay: s * (Math.sin(t * 2.3) * 0.7 + Math.sin(t * 5.1 + 1) * 0.3), az: s * (Math.sin(t * 1.7 + 2) * 0.7 + Math.sin(t * 4.3) * 0.3)}; }
  function sight(dt){ if(R.state === 'drawn') R.held += dt; const sw = R.state === 'drawn' ? sway() : {ay: 0, az: 0}, aim = {ay: R.aim.ay + sw.ay, az: R.aim.az + sw.az}; R.aimNow = aim;
    const s = scr(aimW(aim)); PIN.hidden = !s.ok; PIN.style.left = s.x + 'px'; PIN.style.top = s.y + 'px';
    const help = B.help[LV] || 0; if(help && R.state === 'drawn'){ const a = E0.arrow({dist: DIST, bow: BOW, wind: help >= 2 ? WIND : null, from: R.from, ay: aim.ay, az: aim.az, draw: R.draw}); if(a.hit){ const g = scr(toW(DIST, a.hit.y, B.centre + a.hit.z)); GHOST.hidden = false; GHOST.style.left = g.x + 'px'; GHOST.style.top = g.y + 'px'; GHOST.classList.toggle('drop', help < 2); } else GHOST.hidden = true; }
    else GHOST.hidden = true;
    DRAW.firstChild.style.height = Math.round(R.draw * 100) + '%'; DRAW.classList.toggle('full', R.draw >= 0.92);
    const left = R.state === 'drawn' ? clamp(1 - R.held / BOW.hold, 0, 1) : 1; HOLD.classList.toggle('on', R.state === 'drawn'); HOLD.firstChild.style.width = Math.round(left * 100) + '%'; HOLD.firstChild.style.background = left > 0.5 ? '#43C57A' : left > 0.15 ? '#FFC93C' : '#FF5A5F';
    const over = R.state === 'drawn' ? Math.max(0, R.held - BOW.hold) : 0; BLUR.style.boxShadow = over > 0 ? `inset 0 0 ${Math.round(40 + over * 60)}px ${Math.round(over * 50)}px rgba(10,16,30,${Math.min(0.75, 0.2 + over * 0.3).toFixed(2)})` : ''; J.tension = R.state === 'drawn' ? 0.3 + 0.4 * (1 - left) : 0; }
  /* ---------- ✊ a kid's arrow: pull DOWN = draw · then slide = move the pin · let go = shoot ---------- */
  function kidInput(){ return new Promise(res => { let st = null, full = false, base = null, a0 = null, done = false, cranks = 0; R.state = 'aim'; R.draw = 0; R.held = 0; R.pose = 'draw';
    const S0 = () => Math.min(rect().width, rect().height) * 0.3;
    if(BOW.crank){ UIK.hint('🔧 Tap Crank! ×' + BOW.crank + ' to load'); CRANK.hidden = false; CRANK.textContent = '🔧 Crank! 0 / ' + BOW.crank;   /* 🎯 🏰 fl-c4a: crank, the lock holds it → touch · slide · let go */
      CRANK.onclick = e => { e.stopPropagation(); if(done || cranks >= BOW.crank) return; cranks++; R.draw = cranks / BOW.crank; GK.AU.tick(300 + cranks * 90); J.vib(10); CRANK.textContent = '🔧 Crank! ' + cranks + ' / ' + BOW.crank;
        if(cranks >= BOW.crank){ CRANK.hidden = true; R.draw = 1; full = true; R.state = 'drawn'; R.held = 0; GK.AU.chime(2); UIK.hint('🔒 Loaded! Touch · slide to aim · let go'); } }; }
    else UIK.hint('✊ Pull DOWN to draw the bow…');
    const dn = e => { if(done || e.target.closest('button,.fl-top,.fl-strip')) return; st = {x: e.clientX, y: e.clientY};
      if(BOW.crank){ if(!full){ st = null; return; } base = {x: e.clientX, y: e.clientY}; a0 = Object.assign({}, R.aim); return; } full = false; R.draw = 0; GK.AU.tick(420); };
    const mv = e => { if(!st || done) return; if(!full){ R.draw = clamp((e.clientY - st.y) / S0(), 0, 1); if(R.draw >= 0.92){ full = true; R.draw = 1; base = {x: e.clientX, y: e.clientY}; a0 = Object.assign({}, R.aim); R.state = 'drawn'; R.held = 0; GK.AU.chime(2); J.vib(15); UIK.hint('🎯 Slide to aim · hold still · let go!'); } return; }
      const r = rect(), c = scr(aimW(a0)), p = planeAt(c.x + (e.clientX - base.x) * 0.6, c.y + (e.clientY - base.y) * 0.6); if(p) R.aim = p; };
    const up = () => { if(!st || done) return; const d = R.draw; st = null; if(d < 0.2){ R.draw = 0; R.state = 'aim'; UIK.hint('✊ Pull DOWN to draw the bow…'); return; } done = true; off(); res({aim: R.aimNow || R.aim, draw: d}); };
    const off = () => { wrap.removeEventListener('pointerdown', dn); wrap.removeEventListener('pointermove', mv); removeEventListener('pointerup', up); CRANK.onclick = null; CRANK.hidden = true; R.stop = null; };
    R.stop = () => { done = true; off(); res(null); };
    wrap.addEventListener('pointerdown', dn); wrap.addEventListener('pointermove', mv); addEventListener('pointerup', up); }); }
  /* ---------- 🏹 shoot: the arrow flies (ThrowKit, drop + wind) → thunk + ring ---------- */
  async function loose(p, aim, draw, ok, col){ R.state = 'fly'; R.pose = 'release'; R.u = 0; UIK.hint(''); ui.classList.toggle('fb-hide', true); J.tension = 0; BLUR.style.boxShadow = '';
    const a = E0.arrow({dist: DIST, bow: BOW, wind: WIND, from: R.from, ay: aim.ay, az: aim.az, draw}); GK.AU.whoosh(0.9, 0.3); GK.AU.thump(160, 0.12, 0.5); J.vib(25);
    const obj = mkArrow(col); obj.visible = true; STUCK.push(obj); const pts = a.hit ? a.P.pts : a.P.pts;
    R.camMode = p.bot ? 'chase' : 'chase'; SNAP = true; await new Promise(res => { R.fly = {obj, pts, t: 0, slow: (p.bot ? 0.9 : 0.55) * ctx.speed(), res}; }); if(!ok()) return null;
    R.camMode = 'face'; SNAP = true; const sc = a.ring;
    if(a.hit){ obj.position.copy(toW(DIST - 0.08, a.hit.y, B.centre + a.hit.z)); GK.AU.thump(70, 0.3, 0.7); J.kick(0.05, 50, 1.5); V.burst('dust', obj.position.clone(), 8); }
    else { GK.AU.bad && GK.AU.bad(); }
    const g = sc.s >= 10 ? 'P' : sc.s >= 8 ? 'G' : sc.s >= 5 ? 'g' : 'M', r0 = rect(), s2 = scr(obj.position); UIK.pop(g, {x: Math.min(r0.width - 60, Math.max(60, s2.x)), y: Math.max(90, s2.y - 70)}, sc.X ? '🎯 X · 10!' : sc.s ? sc.s + ' points' : 'miss');
    UIs.dist.innerHTML = (sc.X ? 'X' : sc.s) + '<small> pts</small>'; UIs.dist.classList.add('on'); UIs.dist.classList.remove('slam'); void UIs.dist.offsetWidth; UIs.dist.classList.add('slam');
    if(sc.s >= 9){ crowd(0.9); GK.AU.roar(0.8); } if(sc.X) V.burst('confetti', obj.position.clone().add(new T.Vector3(0, 0.4, 0)), 30);
    await wait(900); if(!ok()) return null; UIs.dist.classList.remove('on'); return sc; }
  /* ---------- 🔁 the meet: ends of 3 arrows · everyone shoots an end, then the next end ---------- */
  async function run(C, PS, ok){ ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'target'; BOSS.visible = true; FLAGS.forEach(g => { g.visible = true; }); if(COURSE) COURSE.show(false); LV = C.level; BOW = E0.bowOf(LV); const ends = C.size;
    PS.forEach((p, i) => { p.arrows = []; p.col = COLS[i % 4]; });
    let lessonShown = false;
    for(let e = 0; e < ends; e++){ const d = E0.endDist(LV, e, ends); placeBoss(d);
      for(let pi = 0; pi < PS.length; pi++){ const p = PS[pi]; if(!ok()) return false; clearStuck(); BOW = bowFor(p); placeCrew(PS, p); R.A = p.A; R.camMode = 'wide'; SNAP = true; R.pose = 'stance';
        const w = TK.wind(e * 7 + pi * 3 + 5 + E0.LEVELS.indexOf(LV) * 17, LV === 'basic' ? 0 : E0.WINDL[LV]); setWindFlags({x: w.x, y: w.y});
        const s = Math.hypot(w.x, w.y), dir = s ? ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'][Math.round(((Math.atan2(w.y, w.x) / D2R + 360) % 360) / 45) % 8] : '·';
        chip('wind').textContent = LV === 'hardcore' ? '🌬️ ? (watch the flags)' : `🌬️ ${s.toFixed(1)} m/s ${dir}`; chip('ang').textContent = `🎯 ${d} m · ${BOW.name}`;
        C.on('turn', {p, n: e, k: 'target', d}); ctx.strip();
        if(ctx.turnCard) ctx.turnCard(p, 'steps up!', `🎯 end ${e + 1} of ${ends} · ${d} m · ${BOW.icon} ${BOW.name}`); else { UIs.turnb.innerHTML = `<div>${p.em} ${ctx.esc(p.name)}'s end<small>🎯 end ${e + 1} of ${ends} · ${d} m · ${BOW.icon} ${BOW.name}</small></div>`; const tb = UIs.turnb.firstChild; void tb.offsetWidth; tb.classList.add('in'); }   /* 🎺 fl-r2a */ GK.AU.whoosh(0.6, 0.2);
        await wait(1250 / ctx.speed()); if(!ok()) return false;
        R.eagleUsed = false; EAG.disabled = false; const endS = [];
        for(let a = 0; a < B.arrows; a++){ if(!ok()) return false;
          R.camMode = 'wide'; R.pose = 'raise'; R.u = 0; R.draw = 0; await wait((a ? 350 : 700) / ctx.speed()); if(!ok()) return false;
          p.A.J.handL.getWorldPosition(_a); R.from = BOW.big ? {x: 2.0, y: 0, z: BAH + 0.09} : toT(_a); R.from.z = Math.max(1.1, R.from.z); R.ideal = E0.ideal(DIST, BOW, WIND, R.from);
          let shot;
          if(p.bot || window.FL_AUTO){ const bt = E0.botArrow(p.bot ? LV : (LV === 'basic' ? 'hard' : LV), (p.seed || 11) + (p.bot ? 0 : 900), e * 3 + a, DIST, BOW, WIND, R.from);
            R.pose = 'draw'; for(let i = 0; i <= 8; i++){ R.draw = i / 8; await wait((BOW.crank ? 130 : 55) / ctx.speed()); } if(!ok()) return false; await wait(bt.hold * 300 / ctx.speed()); shot = {aim: bt, draw: 1}; }
          else { R.camMode = 'sight'; SNAP = true; R.aim = {ay: 0, az: B.help[LV] ? R.ideal.az * 0.5 : 0}; ui.classList.remove('fb-hide'); PIN.hidden = false;
            shot = await kidInput(); if(!shot || !ok()) return false; }
          const sc = await loose(p, shot.aim, shot.draw, ok, p.col); if(!sc) return false;
          const rec = {s: sc.s, X: sc.X, end: e, d: DIST}; p.arrows.push(rec); endS.push(sc); C.on('arrow', {p, a: rec, end: e, n: a}); ctx.strip();
          if(!p.bot && !lessonShown && sc.s >= 7 && DIST >= 18){ lessonShown = true; UIs.lesson.innerHTML = E0.lesson; UIs.lesson.classList.remove('fl-hide'); C.on('lesson', {k: 'target'}); setTimeout(() => UIs.lesson.classList.add('fl-hide'), 5200); }
          R.pose = 'stance'; R.state = 'idle'; }
        const sum = endS.reduce((t, x) => t + x.s, 0); ENDC.innerHTML = `${p.em} ${ctx.esc(p.name)} · end ${e + 1}: <b>${sum}</b><small>${endS.map(x => '<span>' + (x.X ? 'X' : x.s || 'M') + '</span>').join('')} · total ${E0.bowTotal(p)}</small>`;
        ui.classList.remove('fb-hide'); [PIN, GHOST].forEach(x => x.hidden = true); DRAW.style.display = HOLD.style.display = EAG.style.display = 'none'; ENDC.classList.add('on'); R.camMode = 'face'; GK.AU.chime(2);
        await wait(1700 / ctx.speed()); ENDC.classList.remove('on'); DRAW.style.display = HOLD.style.display = EAG.style.display = ''; ui.classList.add('fb-hide'); if(!ok()) return false; } }
    clearStuck(); return true; }
  function placeCrew(PS, now, bow){ const big = (bow || BOW).big; let k = 0; PS.forEach(p => { if(p === now){ p.A.root.position.copy(toW(big ? -0.5 : -0.15, 0, 0)); p.A.root.rotation.y = big ? Math.PI : Math.PI / 2; return; }
    p.A.root.position.copy(toW(-2.6 - Math.floor(k / 2) * 1.2, -1.2 + (k % 2) * 2.4, 0)); p.A.root.rotation.y = Math.PI; k++; }); }
  function clearStuck(){ STUCK.splice(0).forEach(o => { RG.remove(o); o.traverse(m => { if(m.geometry) m.geometry.dispose(); }); }); }
  function show(on){ ON = !!on; RG.visible = ON; if(!ON){ if(R.stop) R.stop(); ui.classList.add('fb-hide'); R.fly = null; R.A = null; R.state = 'off'; R.peekPose = null; clearStuck(); J.tension = 0; BLUR.style.boxShadow = ''; if(COURSE) COURSE.show(false); if(KYUD) KYUD.show(false); R.mode = 'target'; BOW = E0.bowOf(LV); XB.visible = BA.visible = false; }
    else { const hm = R.mode === 'homing' || R.mode === 'kyudo', ky = R.mode === 'kyudo'; BOSS.visible = !hm; FLAGS.forEach(g => { g.visible = !hm; }); RANGEBITS.forEach(o => { o.visible = !ky; }); if(!ky && KYUD) KYUD.show(false); } }
  /* 🧭 fl-c4a Homing (FlingdomCourse.html) — the same range, the archer + the bow from here, the course + the arrow-cam from there */
  R.kit = {toW, toT, mkArrow, RG, faceTex, bowOf: p => { BOW = bowFor(p); return BOW; }, place: (PS, p, bow) => placeCrew(PS, p, bow), P, yumi: () => (BOW = TK.BOWS.yumi || TK.BOWS.long)};
  const COURSE = window.FlingdomCourse ? FlingdomCourse.make(ctx, R, R.kit) : null;
  /* 🎌 fl-c4b Kyudo (FlingdomKyudo.html) — the same archer + bow + string from here, the dojo + the 8 stages + the cameras from there · the yumi only (pitch pick 4) */
  const KYUD = window.FlingdomKyudo ? FlingdomKyudo.make(ctx, R, R.kit) : null;
  async function runKyudo(C, PS, ok){ if(!KYUD) return false; ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'kyudo'; LV = C.level; BOW = TK.BOWS.yumi || TK.BOWS.long; show(true); clearStuck(); R.camMode = 'kyudo';
    const r = await KYUD.run(C, PS, ok); return r; }
  async function runHoming(C, PS, ok){ if(!COURSE) return false; ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'homing'; LV = C.level; BOW = E0.bowOf(LV); show(true); clearStuck();
    const r = await COURSE.run(C, PS, ok); return r; }
  R.total = p => R.mode === 'homing' ? E0.homeTotal(p) : R.mode === 'kyudo' ? E0.kyuHits(p) : E0.bowTotal(p);
  R.rank = ps => R.mode === 'homing' ? E0.homeRank(ps) : R.mode === 'kyudo' ? E0.kyuRank(ps) : E0.bowRank(ps);
  /* 🧪 pictures: the archer at a pose mix (a → b at u) */
  function peek(A, a, b, u, d, bk){ R.mode = 'target'; show(true); BOW = (bk && TK.BOWS[bk]) || BOW; placeBoss(d || 18); R.A = A; A.root.visible = true; A.root.position.copy(toW(BOW.big ? -0.5 : -0.15, 0, 0)); A.root.rotation.y = BOW.big ? Math.PI : Math.PI / 2; R.peekPose = [a, b || a, u || 0]; R.pose = 'draw'; R.draw = b === 'full' ? (u || 0) : 0; R.camMode = 'wide'; SNAP = true; }
  Object.assign(R, {run, runHoming, runKyudo, frame, show, peek,
    kyuPeek: (A, k, u, v) => { R.mode = 'kyudo'; BOW = TK.BOWS.yumi || TK.BOWS.long; show(true); R.peekPose = null; R.camMode = 'kyudo'; KYUD.peek(A, k, u, v); }, fov: () => R._fov || 46, toW, toT, placeBoss, aimAt: a => { R.aim = a; }, coursePeek: (A, lv, seed, t) => { R.mode = 'homing'; show(true); R.A = A; A.root.visible = true; A.root.position.copy(toW(-0.15, 0, 0)); A.root.rotation.y = Math.PI / 2; R.pose = 'stance'; R.camMode = 'course'; COURSE.peek(lv, seed, t); }});
  /* live getters (fl-c4a fix: Object.assign copied the VALUES once, so FLF.bow.dist / .bow / .stuck never changed) */
  Object.defineProperties(R, {dist: {get: () => DIST}, stuck: {get: () => STUCK.length}, bow: {get: () => BOW}, course: {get: () => COURSE}, kyudo: {get: () => KYUD}});
  return R; }
window.FlingdomBow = {make, version: 'fl-c4b'};
})();
