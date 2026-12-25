
UISound.need && UISound.need(['bow', 'work', 'crowd']);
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
  /* 🏹 arrows (y = along the shaft, tip at +y) · fl-r2b ARROW SKINS: ARROWS[k] = {len, r, shaft, tip, fl: [w, h], fletch(col) → material, band, nock}
     ya = the kyudo arrow: ~1 m (a real ya ≈ the archer's arm span + a hand, longer than a western arrow) · bamboo cane with nodes · 3 long hane in banded hawk feather · white hazu (nock) · the player's colour as a thin band */
  const hawkTex = (() => { const c = document.createElement('canvas'); c.width = 16; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#EFE6D2'; g.fillRect(0, 0, 16, 64);
    for(let i = 0; i < 6; i++){ g.fillStyle = i % 2 ? '#3E2A1A' : '#7A5233'; g.fillRect(0, 4 + i * 10, 16, 5); } g.fillStyle = 'rgba(30,20,10,.55)'; g.fillRect(0, 0, 2, 64);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const ARROWS = {
    std: {len: 0.9, r: 0.0095, shaft: '#E8E2D5', tip: '#9AA4B2', fl: [0.035, 0.09], fletch: col => new T.MeshLambertMaterial({color: col || '#FF5A5F', side: T.DoubleSide})},
    ya: {len: 1.02, r: 0.0085, shaft: '#C9A46A', tip: '#3B3F46', fl: [0.03, 0.17], fletch: () => new T.MeshLambertMaterial({map: hawkTex, side: T.DoubleSide}), band: true, nock: '#F4F1E8', nodes: '#8A6A3A'}};
  function mkArrow(col, k){ const A = ARROWS[k] || ARROWS.std, L = A.len, g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(A.r, A.r, L, 5), new T.MeshLambertMaterial({color: A.shaft})); sh.position.y = -L / 2; g.add(sh);
    const tip = new T.Mesh(new T.ConeGeometry(A.r * 1.75, 0.05, 6), new T.MeshLambertMaterial({color: A.tip})); tip.position.y = 0.02; g.add(tip);
    const fm = A.fletch(col), fy = -L + 0.06 + A.fl[1] / 2;
    for(let i = 0; i < 3; i++){ const f = new T.Mesh(new T.PlaneGeometry(A.fl[0], A.fl[1]), fm); f.position.set(Math.cos(i * 2.094) * (A.r + A.fl[0] / 2), fy, Math.sin(i * 2.094) * (A.r + A.fl[0] / 2)); f.rotation.y = -i * 2.094; g.add(f); }
    if(A.nodes) [0.3, 0.62].forEach(u => { const n = new T.Mesh(new T.CylinderGeometry(A.r * 1.3, A.r * 1.3, 0.012, 6), new T.MeshLambertMaterial({color: A.nodes})); n.position.y = -L * u; g.add(n); });
    if(A.band){ const b = new T.Mesh(new T.CylinderGeometry(A.r * 1.35, A.r * 1.35, 0.03, 6), new T.MeshLambertMaterial({color: col || '#C0392B'})); b.position.y = fy + A.fl[1] / 2 + 0.03; g.add(b); }
    if(A.nock){ const n = new T.Mesh(new T.CylinderGeometry(A.r * 1.2, A.r * 1.2, 0.04, 6), new T.MeshLambertMaterial({color: A.nock})); n.position.y = -L - 0.01; g.add(n); }
    g.userData.len = L; g.visible = false; RG.add(g); return g; }
  const NOCK0 = mkArrow(), NOCKYA = mkArrow(null, 'ya'), STUCK = [], COLS = ['#FF5A5F', '#4AA3FF', '#43C57A', '#FFC93C'];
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
  const KYHOLD = new Set(['yugamae', 'uchiokoshi', 'daisan', 'kai', 'draw']);   /* 🎌 fl-r2c-2 the Kyudo stages where the right hand is on the string */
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
  const BA_Y = 0.32, BA_E = [0.35, 0, 0], BA_TRI = +(new URLSearchParams(location.search).get('bae') || -1.0);   /* 🏹 fl-r2b-2 bow arm (measured, side.probe.js): a soft ~18° bend, not locked straight · the elbow sits ~3 cm to the OPEN side (chest front, away from the string) · the hand stays on the arrow line (±1°) */
  const PO = {
    stance: P(Object.assign({armL: [-0.35, 0, -0.35], elbowL: [-0.25, 0, 0], armR: [0.05, 0, 0.12], elbowR: [-0.2, 0, 0]}, LEGS, LOOK)),
    raise: P(Object.assign({armL: [0, BA_Y, -1.5], elbowL: BA_E, armR: [-1.1, 0, 0.55], elbowR: [-1.9, 0, 0]}, LEGS, LOOK)),
    full: P(Object.assign({armL: [0, BA_Y, -1.52], elbowL: BA_E, armR: [-0.2, 0, 1.45], elbowR: [-2.55, 0, 0], wristR: [0.3, 0, 0], chest: [0, -0.12, 0]}, LEGS, LOOK)),
    release: P(Object.assign({armL: [0, BA_Y, -1.5], elbowL: BA_E, armR: [0.25, 0, 1.4], elbowR: [-1.7, 0, 0], wristR: [0.5, 0, 0], chest: [0, -0.05, 0]}, LEGS, LOOK)),
    ops: P({armL: [-1.25, 0, -0.12], elbowL: [-0.35, 0, 0], armR: [-1.25, 0, 0.12], elbowR: [-0.35, 0, 0], legL: [0.18, 0, -0.1], legR: [-0.25, 0, 0.1], kneeL: [0.2, 0, 0], kneeR: [0.1, 0, 0], body: [0.12, 0, 0]}),   /* 🏰 hands on the ballista (facing it) */
    crank: P({armL: [-1.25, 0, -0.12], elbowL: [-0.35, 0, 0], armR: [-0.7, 0, 0.3], elbowR: [-1.2, 0, 0], legL: [0.18, 0, -0.1], legR: [-0.25, 0, 0.1], kneeL: [0.2, 0, 0], kneeR: [0.1, 0, 0], body: [0.2, 0, 0]})};
  /* 🏹 fl-r2b-2 (Aowu 2026-12-06 11:31): an archer nocks + pulls FULLY side-on (left shoulder to the target), so the released string never touches the body;
     the bow arm is NOT locked straight — a soft bend, the elbow turned out to the open side (away from the string). The 🧊 tg3 draw turns the body only ~0.6 rad
     (made for Tagout, kid facing the tag) → Flingdom lays a side-on layer on top, same beats: weight w rises over the nock, holds through pull · hold · release, falls in the settle.
     The layer is an OFFSET (tg3 pose → side pose) taken off before tg3 runs each frame, so tg3's own easing never sees it. Root: facing (π) → side-on (π/2). */
  const JNS = Object.keys(Z()).filter(k => k !== 'air');
  /* 🏹 fl-r2c-1 (Aowu 13:10 "the archer still has arrow and character movement wrong"): the nock used the raise pose — the draw hand was ALREADY ~1 m back + 21 cm above the grip,
     so the pull showed no draw and the arrow floated over the bow hand. Now the hand nocks ON the string ~60 cm behind the grip at arrow height (solved with Test Harness flingdom/nock.ik.js;
     a chibi arm can't reach closer with the bow arm out), then the pull really travels back to the anchor (~90 cm). */
  PO.nock = P(Object.assign({}, PO.raise, {armR: [-2.022, -1.199, -0.948], elbowR: [-1.4, 0, 0]}));
  /* 🔧 fl-r2c-1 (Aowu 13:10 "crossbow has no animation" — it stood in the longbow T-pose, the crossbow floating at one hand): a crossbow shooter stands nearly SQUARE
     (≈ 26° open, XB_ROT) · LOAD = the crossbow nose-down in front, body bent, the right arm winds the crank (one turn a tap, seen) · AIM = the butt IN the right shoulder,
     the left hand under the fore-stock, the right on the trigger, chin down to the stock · RELEASE = a short kick up, then settle. Arms solved with Test Harness flingdom/xb.ik.js. */
  const XB_ROT = Math.PI - 0.45;
  PO.xbLoad = P(Object.assign({armL: [-0.65, 0.421, 0.574], elbowL: [-0.717, 0, 0], armR: [-0.915, -0.58, -0.388], elbowR: [-0.35, 0, 0], body: [0.3, 0, 0], head: [0.3, 0, 0]}, LEGS));
  PO.xbAim = P(Object.assign({armL: [-0.928, -0.481, 0.786], elbowL: [-0.12, 0, 0], armR: [0.73, -0.4, -0.184], elbowR: [-2.423, 0, 0], head: [0.18, -0.4, 0], neck: [0.05, -0.05, 0]}, LEGS));
  PO.mid = P(Object.assign({}, PO.raise, {armR: [-0.475, -0.799, 0.111], elbowR: [-1.9, 0, 0]}));   /* half draw: the hand travels back ALONG the arrow line (not up over it) */
  const sideW = u => u < 0.06 ? 0 : u < 0.34 ? ss((u - 0.06) / 0.28) : u < 1.2 ? 1 : u < 1.46 ? 1 - ss((u - 1.2) / 0.26) : 0;
  function sidePose(u){ const n = PO.nock, f = PO.full; let o;
    if(u < 0.4) o = mix(PO.stance, n, ss(clamp((u - 0.06) / 0.3, 0, 1))); else if(u < 0.85){ const k = (u - 0.4) / 0.45; o = k < 0.5 ? mix(n, PO.mid, ss(k * 2)) : mix(PO.mid, f, ss(k * 2 - 1)); } else if(u < 1.05) o = f; else o = mix(f, PO.release, ss(clamp((u - 1.05) / 0.08, 0, 1)));
    const tg = clamp(1 - Math.abs(u - 1.02) / 0.03, 0, 1); if(tg > 0){ o = P(o); o.armR[2] += 0.08 * tg; }   /* the last TUG: hand a touch further back */
    return o; }
  function sideOn(A, u){ const L = A._side; if(L){ JNS.forEach(n => { const r = A.J[n].rotation, d = L[n]; r.x -= d[0]; r.y -= d[1]; r.z -= d[2]; }); A._side = null; }
    if(u == null){ if(R._sideA === A) R._sideA = null; return; }
    const w = sideW(u); A.root.rotation.y = Math.PI - w * Math.PI / 2; if(w <= 0) return;
    let o = sidePose(u); const D = {}; if(A.tri){ o = P(o); o.elbowL[0] *= BA_TRI; }   /* 🧍 fl-av1c (Pose Check pc-fl1): the Tripo elbow only bends one way (+x clamps at ~0.17 = reads locked) → the same soft ~20° bend the natural way */ JNS.forEach(n => { const r = A.J[n].rotation, g = o[n]; D[n] = [(g[0] - r.x) * w, (-g[1] - r.y) * w, (-g[2] - r.z) * w]; r.x += D[n][0]; r.y += D[n][1]; r.z += D[n][2]; });
    A._side = D; R._sideA = A; A.root.updateMatrixWorld(true); }
  /* ---------- state ---------- */
  const R = {state: 'off', pose: 'stance', u: 0, draw: 0, A: null, fly: null, camMode: 'wide', _fov: 46, eagle: 0, held: 0, peekPose: null};
  let LV = 'intermediate', BOW = TK.BOWS.long, ON = false; R.mode = 'target';
  const bowFor = p => (p && p.bowK && TK.BOWS[p.bowK]) || E0.bowOf(LV);   /* 🏹 fl-c4a: the player's own bow (the page checked they own it) · else the level's */
  /* ---------- 🎯 the sight UI ---------- */
  const ui = document.createElement('div'); ui.className = 'fb-ui fb-hide';
  ui.innerHTML = '<div class="fb-blur"></div><div class="fb-ghost" hidden></div><div class="fl-scope"></div><div class="fb-pin" hidden></div><div class="fb-draw"><i></i><b></b></div><div class="fb-hold"><i></i></div><button class="fb-eagle" data-sound="none">🦅 Eagle eye</button><div class="fb-end"></div><button class="fb-crank" data-sound="none" hidden>🔧 Crank!</button><div class="fb-limb"></div><div class="fb-blink"></div><div class="fb-ring"><b></b></div><div class="fb-tap" hidden>👆 Touch to nock</div><button class="fb-skip" data-sound="none" hidden>⏩ tap to skip</button>';
  wrap.appendChild(ui); const $u = s => ui.querySelector(s), PIN = $u('.fb-pin'), GHOST = $u('.fb-ghost'), DRAW = $u('.fb-draw'), HOLD = $u('.fb-hold'), EAG = $u('.fb-eagle'), BLUR = $u('.fb-blur'), ENDC = $u('.fb-end'), CRANK = $u('.fb-crank'), RING = $u('.fb-ring'), TAP = $u('.fb-tap'), BLINK = $u('.fb-blink'), LIMBUI = $u('.fb-limb'), SKIP = $u('.fb-skip');
  SKIP.onclick = e => { e.stopPropagation(); R.skip = true; SKIP.hidden = true; if(R.fly) R.fly.slow = 3 * ctx.speed(); };
  const rect = () => wrap.getBoundingClientRect();
  const scr = v => { const p = v.clone().project(cam), r = rect(); return {x: (p.x + 1) / 2 * r.width, y: (1 - p.y) / 2 * r.height, ok: p.z < 1}; };
  const _ray = new T.Raycaster(), _n = new T.Vector2();
  function planeAt(px, py){ const r = rect(); _n.set(px / r.width * 2 - 1, -(py / r.height) * 2 + 1); _ray.setFromCamera(_n, cam); const o = _ray.ray.origin, d = _ray.ray.direction, zp = Z0 - DIST;   /* the face plane (three z) */
    if(Math.abs(d.z) < 1e-6) return null; const k = (zp - o.z) / d.z; if(k <= 0) return null; const w = o.clone().addScaledVector(d, k); const t = toT(w); return {ay: t.y, az: t.z - B.centre}; }
  const aimW = a => toW(DIST, a.ay, B.centre + a.az);
  /* 🔭 fl-r2d the scope (Aowu 21:28): mkScope(el) → {set(dists), place(x, y, [px under the pin per mark] | null)} — shared with 🎌 Kyudo (kit.scope) */
  function mkScope(el){ let key = '', T = []; const S = {el,
    set(ds){ const k = ds.join(','); if(k === key) return; key = k; el.innerHTML = '<i class="h l"></i><i class="h r"></i><i class="v"></i>' + ds.map(d => `<i class="t"><b>${d} m</b></i>`).join(''); T = [...el.querySelectorAll('.t')]; },
    place(x, y, dys){ if(!dys){ el.classList.remove('on'); return; } el.classList.add('on'); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      let lo = 18; dys.forEach((dy, i) => { const t = T[i]; if(!t) return; t.style.display = dy == null ? 'none' : ''; if(dy != null){ t.style.top = dy.toFixed(1) + 'px'; lo = Math.max(lo, dy); } });
      el.querySelector('.v').style.height = Math.max(0, lo - 18).toFixed(1) + 'px'; }};
    return S; }
  const SCOPE = mkScope(ui.querySelector('.fl-scope'));
  /* px under the pin for each distance's drop: the drop angle × the plane's distance, projected from this camera */
  function scopeDys(aimWorld, from, draw, ds, bow, dist, drop){ const p0 = scr(aimWorld); return ds.map(d => { const a = drop(bow, from, draw, d); if(a == null) return null;
    const q = scr(aimWorld.clone().add(_up.clone().multiplyScalar(-a * (dist - (from.x || 0))))); return q.ok ? q.y - p0.y : null; }); }
  EAG.onclick = e => { e.stopPropagation(); if(R.eagleUsed || R.state !== 'aim') return; R.eagleUsed = true; EAG.disabled = true; R.eagle = 1.5; GK.AU.chime(3); J.flash('#FFFFFF', 0.25); };
  /* ---------- 📷 cameras ---------- */
  const CT = new T.Vector3(), CL = new T.Vector3(), LK = new T.Vector3(); let SNAP = true, FOV = 46;
  function sightFov(){ const I = R.ideal || {az: 0}, vh = Math.max(4.2 * FSIZE, Math.abs(I.az) + 3.2 * FSIZE); return 2 * Math.atan(vh / 2 / DIST) / D2R; }
  function camRig(dt){ const A = R.A, root = A ? A.root.position : toW(0, 0, 0); let kk = 5, fv = 46;
    if(R.camMode === 'fixed') return FOV;   /* 🧪 pictures: the test placed the camera */
    if(R.camMode === 'course' && COURSE) return (FOV = COURSE.cam(dt));   /* 🧭 fl-c4a: the homing course runs its own camera */
    if(R.camMode === 'kyudo' && KYUD) return (FOV = KYUD.cam(dt));   /* 🎌 fl-c4b: so does the kyudo dojo */
    if(R.camMode === 'ride' && RIDEK) return (FOV = RIDEK.cam(dt));   /* 🐎 fl-c4c: and the ride lane */
    if(R.camMode === 'b3' || R.camMode === 'pull' || R.camMode === 'eye'){ const port = (cam.aspect || 1) < 1, ar = toT(root);   /* 🏹 fl-r2b archer turn cameras */
      /* 🏹 fl-r2b-1 (Aowu 10:54): step up · nock · pull are seen from the SIDE (chest side, a little behind) — you watch your avatar draw; full draw → glide into the eye */
      const D = port ? 4.8 : 3.0, a0 = toW(ar.x - 0.7, ar.y + D, 1.5), l0 = toW(ar.x + (port ? 0.25 : 1.0), ar.y, port ? 0.95 : 1.1), a1 = toW(ar.x - 0.1, ar.y + D * 0.8, 1.45), l1 = toW(ar.x + (port ? 0.3 : 0.75), ar.y, port ? 1.1 : 1.2);   /* portrait: the archer in the middle · landscape: archer left third, the range ahead */
      const I = R.ideal || {az: 0}, as = toW(-0.6, 0.12, B.eye + 0.05), ls = toW(DIST, 0, B.centre + I.az * 0.5), f0 = port ? 52 : 42, f1 = port ? 44 : 36;
      if(R.camMode === 'b3' && R.look){ CT.copy(toW(ar.x - (port ? 4.6 : 2.8), ar.y + (port ? 1.05 : 1.3), port ? 2.3 : 2.1)); CL.copy(toW(Math.max(ar.x + 3, DIST * (port ? 0.62 : 0.55)), ar.y * 0.4, B.centre * 0.8)); fv = port ? 56 : 44; kk = 3; }   /* 🎯 fl-fix1 (grade 4): before the first touch, look down the range from behind the archer, so the target is seen from the start */
      else if(R.camMode === 'b3'){ const t = 0.2 * ss(R.nk || 0); CT.copy(a0).lerp(a1, t); CL.copy(l0).lerp(l1, t); fv = f0; kk = 4; }
      else if(R.camMode === 'pull'){ const t = 0.2 + 0.8 * ss(R.draw); CT.copy(a0).lerp(a1, t); CL.copy(l0).lerp(l1, t); fv = f0 + (f1 - f0) * t; kk = 6; }
      else { const g = ss(R.gl || 0); CT.copy(a1).lerp(as, g); CL.copy(l1).lerp(ls, g); fv = f1 + (sightFov() - f1) * g; kk = 40; } }
    else if(R.camMode === 'slow'){ const port = (cam.aspect || 1) < 1, ar = toT(root), D = port ? 5.9 : 3.0; CT.copy(toW(ar.x - 0.1, ar.y + D * 0.8, 1.45)); CL.copy(toW(ar.x + (port ? 0.38 : 1.1), ar.y, port ? 1.15 : 1.2)); fv = port ? 44 : 36; kk = 8; }   /* fl-r2b-1: the release from the SAME side view as the pull (back to the character), the arrow leaves to the right */
    else if(R.camMode === 'sight'){ const I = R.ideal || {az: 0}; CT.copy(toW(-0.6, 0.12, B.eye + 0.05)); CL.copy(toW(DIST, 0, B.centre + I.az * 0.5)); fv = sightFov() / (R.eagle > 0 ? 2.4 : 1); kk = 12; }
    else if(R.camMode === 'chase' && R.fly){ const p = R.fly.obj.position; CT.set(p.x + 0.45, p.y + 0.22, p.z + 1.5); CL.set(p.x - 0.1, p.y - 0.05, p.z - 5); fv = 44; kk = 40; }   /* ride just behind the arrow */
    else if(R.camMode === 'face'){ CT.copy(toW(DIST - 2.4, 0.9, B.centre + 0.35)); CL.copy(toW(DIST, 0, B.centre)); fv = Math.max(14, 2 * Math.atan(FSIZE * 1.6 / 2 / 2.5) / D2R); kk = 9; }
    else if(!BOW.big){ const port = (cam.aspect || 1) < 1, ar = toT(root); CT.copy(toW(ar.x - (port ? 4.6 : 2.8), ar.y + (port ? 1.05 : 1.3), port ? 2.3 : 2.1)); CL.copy(toW(Math.max(ar.x + 3, DIST * (port ? 0.62 : 0.55)), ar.y * 0.4, B.centre * 0.8)); fv = port ? 56 : 44; kk = 4; }   /* 🎯 fl-qa1: the turn card opens on the archer AND the target (the old side view showed an empty field on a phone) */
    else if((cam.aspect || 1) < 1){ CT.set(root.x + 2.1, 2.5, root.z + 4.4); CL.set(root.x + 0.35, 0.9, root.z - 2.5); fv = 54; kk = 4; }   /* 📱 fl-qa1: the ballista and its crew on a tall phone (they stood outside the picture) */
    else { CT.set(root.x + 3.4, 1.55, root.z + 2.6); CL.set(root.x - 0.4, 1.15, root.z - 4); kk = 4; }
    const sn = SNAP, k = sn ? 1 : 1 - Math.exp(-dt * kk); SNAP = false; cam.position.lerp(CT, k); LK.lerp(CL, k); cam.lookAt(LK); FOV = sn ? fv : FOV + (fv - FOV) * Math.min(1, k * 1.5); return FOV; }
  /* ---------- 🔁 once a frame (FlingdomField's loop, while the range is on) ---------- */
  let T0 = 0;
  function frame(dt){ if(!ON) return; T0 += dt; const A = R.A;
    if(R.nk != null && R.nk < 1 && R.tph === 'nock') R.nk = Math.min(1, R.nk + dt / 0.35);   /* 🏹 fl-r2b nock beat (0.35 s) */
    if(R.tgU != null){ if(R.tph === 'nock') R.tgU = 0.4 * (R.nk || 0); else if(R.tph === 'pull') R.tgU = 0.4 + 0.45 * R.draw; else if(R.tph === 'hold') R.tgU = 0.9; else if(R.tph === 'rel') R.tgU = Math.min(1.5, R.tgU + dt * (R.tgRate || 1)); else if(R.tph === 'up') R.tgU = Math.max(0, R.tgU - dt * 1.5); }
    if(R.camMode === 'eye'){ R.gl = Math.min(1, (R.gl || 0) + dt / 0.6); BLINK.classList.toggle('on', R.gl > 0.45 && R.gl < 0.8); if(R.gl >= 1){ R.camMode = 'sight'; BLINK.classList.remove('on'); if(R.onEye) R.onEye(); } }
    const inSight = R.camMode === 'sight' || (R.camMode === 'eye' && (R.gl || 0) > 0.55) || (R.mode === 'kyudo' && (!!R.kyuEye || !!R.kyuFar)) || (R.mode === 'mounted' && !!R.rideEye);   /* 🎌 fl-r2c: the Kyudo archer phase goes into the eye too */ if(A) A.root.visible = !inSight; LIMBUI.classList.toggle('on', R.camMode === 'sight' && !!R.kidTurn); LIMBUI.classList.toggle('xb', !!BOW.crank); EAG.hidden = !!R.kidTurn && R.camMode !== 'sight'; BOWG.visible = STR.visible = !inSight;   /* the sight camera sits at the archer's eye — hide the archer (and the bow) there */
    if(R._sideA && (R._sideA !== A || R.tgU == null || R.peekPose)) sideOn(R._sideA, null);   /* 🏹 fl-r2b-2: the turn ended / a new archer → take the side-on layer off */
    if(A && R.tgU != null && ctx.CH && !R.peekPose && R.mode !== 'mounted'){ sideOn(A, null); ctx.CH.poseAvatar(A, 'draw', R.tgU, dt); sideOn(A, R.tgU); }   /* 🏹 fl-r2b: the 🧊 3DKit tg3 draw beats, scrubbed by the finger · fl-r2b-2: + the full side-on layer */
    if(A){ let o; if(R.mode === 'mounted' && RIDEK) o = RIDEK.pose(dt);   /* 🐎 fl-c4c: the ride poses the pony + the rider (draw on the saddle) */
      else if(R.tgU != null && ctx.CH && !R.peekPose) o = null; else if(R.mode === 'kyudo' && KYUD) o = KYUD.pose(dt); else if(R.peekPose) o = mix(PO[R.peekPose[0]], PO[R.peekPose[1]], R.peekPose[2]);   /* 🎌 fl-c4b: the 8 stages pose the archer */
      else if(BOW.big) o = R.pose === 'draw' && R.draw < 1 ? mix(PO.ops, PO.crank, 0.5 + 0.5 * Math.sin(T0 * 9)) : PO.ops;   /* 🏰 the ballista crew turns the winch, then holds the beam */
      else if(BOW.crank && !BOW.big){ const ld = R.pose === 'draw' && R.draw < 1, rc = R.pose === 'release' ? Math.max(0, 1 - R.u * 2.5) : 0;   /* 🔧 fl-r2c-1 the crossbow: load (crank) → shoulder → kick */
        if(ld){ o = P(PO.xbLoad); const c = Math.sin(T0 * 9); o.armR[0] += 0.28 * c; o.elbowR[0] += 0.3 * Math.cos(T0 * 9) - 0.3; o.body[0] += 0.03 * c; } else { o = P(PO.xbAim); if(rc){ o.armL[0] -= 0.25 * rc; o.armR[0] -= 0.2 * rc; o.head[0] -= 0.15 * rc; } } }
      else if(R.pose === 'raise') o = mix(PO.stance, PO.raise, ss(R.u)); else if(R.pose === 'draw') o = BOW.crank ? (R.draw < 1 ? mix(PO.raise, PO.stance, 0.5 + 0.5 * Math.sin(T0 * 9)) : PO.full) : mix(PO.raise, PO.full, ss(R.draw));
      else if(R.pose === 'release') o = BOW.crank ? PO.full : mix(PO.full, PO.release, ss(Math.min(1, R.u * 3)));
      else o = PO.stance;
      if(R.pose === 'release') R.u = Math.min(1, R.u + dt * 1.6); if(R.pose === 'raise') R.u = Math.min(1, R.u + dt * 2.4 * (ctx.speed() || 1));
      if(o) applyPose(A, o, dt, R.peekPose ? 400 : 18);
      /* 🏹 bow in the left hand, the string to the right hand (drawn) or straight (rest) */
      A.J.handL.getWorldPosition(_a); BOWG.position.copy(_a); BOWG.rotation.set(R.mode === 'kyudo' ? -(R.kyuTilt || 0) : 0, R.mode === 'mounted' && R.bowRotY != null ? R.bowRotY : Math.PI / 2 + (R.mode === 'kyudo' ? R.yugaeri || 0 : 0), 0);   /* 🐎 fl-c4c: the bow turns with the rider's aim */
      if(BOW.tall){ BOWG.scale.set(1, 1.85, 1); BOWG.position.y += 0.36; } else BOWG.scale.set(1, 1, 1);   /* 🎌 the yumi: taller than the archer, gripped below the middle */
      BOWG.updateMatrixWorld(true);
      const plain = !BOW.crank; BOWG.visible = STR.visible = plain && !inSight; XB.visible = BOW.k === 'crossbow' && !inSight; BA.visible = !!BOW.big;
      if(XB.visible){ const ld = R.pose === 'draw' && R.draw < 1, rc = R.pose === 'release' ? Math.max(0, 1 - R.u * 2.5) : 0;   /* 🔧 fl-r2c-1: nose-down while loading · butt in the shoulder to shoot */
        if(ld){ const ry = A.root.rotation.y; XB.position.set(A.root.position.x + Math.sin(ry) * 0.3, 0.7, A.root.position.z + Math.cos(ry) * 0.3); XB.quaternion.setFromUnitVectors(_up, _c.set(0, -1, 0)); }
        else { A.J.armR.getWorldPosition(_b); _c.subVectors(toW(DIST, 0, B.centre), _b); _c.y += rc * 0.18 * DIST; _c.normalize(); XB.position.copy(_b).addScaledVector(_c, 0.14); XB.position.y -= 0.03; XB.quaternion.setFromUnitVectors(_up, _c); }
        const sp = xbStr.geometry.attributes.position; sp.setY(1, R.state === 'fly' || R.fly || R.pose === 'release' ? 0.44 : 0.44 - 0.32 * clamp(R.draw, 0, 1)); sp.needsUpdate = true;   /* the string comes back one crank at a time */
        xbBolt.visible = !R.fly && R.state !== 'idle' && R.state !== 'fly' && R.draw >= 1; }
      if(BA.visible){ BA.position.copy(toW(0.9, 0, 0)); baSpear.visible = !R.fly; }
      const t0 = TIPS[0].clone().applyMatrix4(BOWG.matrixWorld), t1 = TIPS[1].clone().applyMatrix4(BOWG.matrixWorld); A.J.handR.getWorldPosition(_b);
      const ky = R.mode === 'kyudo' && KYUD, kp = ky && KYUD.state.pose, drawn = ky ? KYHOLD.has(kp) : R.tgU != null ? R.tgU > 0.38 && R.tgU < 1.05 : R.pose === 'draw' && R.draw > 0.05, pa = strG.attributes.position.array;
      const mid = drawn ? _b : ky && Math.abs(t0.y - t1.y) > 1e-4 ? t0.clone().lerp(t1, clamp((t0.y - _a.y) / (t0.y - t1.y), 0, 1)) : t0.clone().add(t1).multiplyScalar(0.5);   /* 🎌 fl-r2c-2 (Aowu 15:38 "the Kyudo arrow still has a problem"): the right hand holds the string from yugamae to kai (torikake) · at rest the ya nocks at the GRIP's height (the yumi is gripped below its middle), so it lies level through the fist — it pointed 30° down from the string's middle */
      if(R.mode === 'kyudo' && plain){ const sh = cheek(A, [[t0, mid], [mid, t1], [mid, _a]], dt);   /* 🎌 fl-r2a: string along the cheek, not through the head */
        if(sh > 1e-4){ _c.copy(_f).multiplyScalar(sh); BOWG.position.add(_c); BOWG.updateMatrixWorld(true); t0.add(_c); t1.add(_c); mid.add(_c); _a.add(_c); _b.add(_c); } }
      else R._cheek = 0;
      pa.set([t0.x, t0.y, t0.z, mid.x, mid.y, mid.z, t1.x, t1.y, t1.z]); strG.attributes.position.needsUpdate = true; strG.computeBoundingSphere();
      const NOCK = R.mode === 'kyudo' ? NOCKYA : NOCK0; (R.mode === 'kyudo' ? NOCK0 : NOCKYA).visible = false;   /* 🏹 fl-r2b: the hall nocks the long ya */
      NOCK.visible = plain && (ky ? KYHOLD.has(kp) : R.tgU != null ? R.tgU > 0.16 && R.tgU < 1.05 : (R.pose === 'draw' || R.pose === 'raise')) && !R.fly && !inSight && R.camMode !== 'sight'; if(NOCK.visible){ _c.copy(_a); _c.y += 0.03; const dv = _c.clone().sub(mid).normalize(); NOCK.position.copy(mid).addScaledVector(dv, (NOCK.userData.len || 0.9) + 0.01); pointAlong(NOCK, mid, _c); } }   /* 🏹 fl-r2b-1: nock ON the string (rest or drawn) · fl-r2c-1: the shaft runs from the nock THROUGH the grip (on the bow hand), not level at the hand's height */
    FLAGS.forEach((g, i) => { const c = g.userData.cloth; c.rotation.x = Math.sin(T0 * 7 + i) * 0.15 * (1 - (g.userData.droop || 0)); c.rotation.z = -(g.userData.droop || 0) * 1.1; });
    if(R.fly){ const F = R.fly; F.t += dt * F.slow; const p = TK.at(F.pts, F.t), q = TK.at(F.pts, F.t + 0.01), a = toW(p.x, p.y, p.z), b = toW(q.x, q.y, q.z); F.obj.position.copy(a); pointAlong(F.obj, a, b); if(F.fx) ctx.FX.head(F.fx, F.t);
      if(F.t >= F.pts[F.pts.length - 1].t){ R.fly = null; F.res(); } }
    if(R.eagle > 0) R.eagle = Math.max(0, R.eagle - dt);
    if(R.state === 'aim' || R.state === 'drawn') sight(dt);
    if(R.mode === 'homing' && COURSE) COURSE.frame(dt);
    if(R.mode === 'kyudo' && KYUD) KYUD.frame(dt);
    R._fov = camRig(dt); }
  /* ---------- 🎯 the sight: pin = your aim + the shake · ghost = where it lands (🌱🐣 wind + drop · 🔦 drop) ---------- */
  function sway(){ const s = E0.swayAt(LV, BOW, R.held) * DIST, t = T0; return {ay: s * (Math.sin(t * 2.3) * 0.7 + Math.sin(t * 5.1 + 1) * 0.3), az: s * (Math.sin(t * 1.7 + 2) * 0.7 + Math.sin(t * 4.3) * 0.3)}; }
  function sight(dt){ if(R.state === 'drawn') R.held += dt; const sw = R.state === 'drawn' ? sway() : {ay: 0, az: 0}, aim = {ay: R.aim.ay + sw.ay, az: R.aim.az + sw.az}; R.aimNow = aim;
    const s = scr(aimW(aim)); PIN.hidden = !s.ok || R.camMode !== 'sight'; PIN.style.left = s.x + 'px'; PIN.style.top = s.y + 'px';
    const help = B.help[LV] || 0; if(help && R.state === 'drawn' && R.camMode === 'sight'){ const a = E0.arrow({dist: DIST, bow: BOW, wind: help >= 2 ? WIND : null, from: R.from, ay: aim.ay, az: aim.az, draw: R.draw}); if(a.hit){ const g = scr(toW(DIST, a.hit.y, B.centre + a.hit.z)); GHOST.hidden = false; GHOST.style.left = g.x + 'px'; GHOST.style.top = g.y + 'px'; GHOST.classList.toggle('drop', help < 2); } else GHOST.hidden = true; }
    else GHOST.hidden = true;
    if(E0.scopeOf(LV) && R.state === 'drawn' && R.camMode === 'sight' && s.ok){ SCOPE.set(B.dists[LV] || [DIST]); SCOPE.place(s.x, s.y, scopeDys(aimW(aim), R.from, R.draw, B.dists[LV] || [DIST], BOW, DIST, E0.dropAngle)); }   /* 🔭 fl-r2d 🔦⚡🌋: drop marks, no wind (read the flags) */
    else SCOPE.place(0, 0, null);
    DRAW.firstChild.style.height = Math.round(R.draw * 100) + '%'; DRAW.classList.toggle('full', R.draw >= 0.92);
    const left = R.state === 'drawn' ? clamp(1 - R.held / BOW.hold, 0, 1) : 1; HOLD.classList.toggle('on', R.state === 'drawn'); HOLD.firstChild.style.width = Math.round(left * 100) + '%'; HOLD.firstChild.style.background = left > 0.5 ? '#43C57A' : left > 0.15 ? '#FFC93C' : '#FF5A5F';
    const over = R.state === 'drawn' ? Math.max(0, R.held - BOW.hold) : 0; BLUR.style.boxShadow = over > 0 ? `inset 0 0 ${Math.round(40 + over * 60)}px ${Math.round(over * 50)}px rgba(10,16,30,${Math.min(0.75, 0.2 + over * 0.3).toFixed(2)})` : ''; J.tension = R.state === 'drawn' ? 0.3 + 0.4 * (1 - left) : 0; }
  /* ---------- 🏹 fl-r2b THE ARCHER TURN — R.bowTurn(p, ok) → {aim, draw} | null (see the header · pitch §4) ---------- */
  const nap = ms => new Promise(res => { const t0 = UIK.now(), f = () => (R.skip || UIK.now() - t0 >= ms / (ctx.speed() || 1)) ? res() : setTimeout(f, 30); f(); });
  const fromHand = A => { A.J.handL.getWorldPosition(_a); R.from = BOW.big ? {x: 2.0, y: 0, z: BAH + 0.09} : toT(_a); R.from.z = Math.max(1.1, R.from.z); R.ideal = E0.ideal(DIST, BOW, WIND, R.from); };
  const tgOn = () => !BOW.crank && !BOW.big && !!ctx.CH;
  function ringAt(x, y, d, txt){ RING.style.left = x + 'px'; RING.style.top = y + 'px'; RING.style.setProperty('--d', d.toFixed(3)); RING.classList.add('on'); RING.classList.toggle('full', d >= 0.92); RING.firstChild.textContent = txt || ''; }
  async function bowTurn(p, ok, opt){ opt = opt || {}; const kid = !(p.bot || window.FL_AUTO), tg = tgOn(), noEye = !!opt.noEye; R.skip = false; R.kidTurn = kid;   /* opt.noEye (🧭 homing): full draw → LIFT shoots, you aim by steering */
    if(tg){ p.A.root.rotation.y = Math.PI; R.tgU = 0; R.tph = 'up'; } else if(BOW.crank && !BOW.big) p.A.root.rotation.y = XB_ROT;   /* 🔧 fl-r2c-1 nearly square to shoot a crossbow */   /* face the target — the tg3 draw turns side-on by itself (nock → grip line on the facing) */
    if(!kid){ R.camMode = 'b3'; SNAP = true; R.pose = 'draw';   /* 🤖 bots (fl-r2b-1: phones saw only the arrow in the old wide shot): the same side view, faster, no eye */
      if(tg){ R.tph = 'nock'; R.nk = 0; await wait(380 / ctx.speed()); R.tph = 'pull'; R.camMode = 'pull'; for(let i = 0; i <= 8; i++){ R.draw = i / 8; await wait(60 / ctx.speed()); } R.tph = 'hold'; }
      else { R.camMode = BOW.big ? 'wide' : 'pull'; for(let i = 0; i <= 8; i++){ R.draw = i / 8; await wait((BOW.crank ? 130 : 55) / ctx.speed()); } }
      if(!ok()) return null; await wait(120); fromHand(p.A);
      const bt = E0.botArrow(p.bot ? LV : (LV === 'basic' ? 'hard' : LV), (p.seed || 11) + (p.bot ? 0 : 900), R.shotN || 0, DIST, BOW, WIND, R.from); await wait(bt.hold * 300 / ctx.speed());
      return {aim: bt, draw: 1}; }
    ui.classList.remove('fb-hide'); DRAW.style.display = 'none'; PIN.hidden = true; R.aim = {ay: 0, az: 0};
    return await new Promise(res => { let st = null, last = null, base = null, a0 = null, done = false, cranks = 0, ph = 'up', creak = 0;
      /* ✋ fl-r2d (Aowu 23:53 "too tall a drag … touch in the middle, pull to nock, up to aim — sometimes not enough"): the pull is SHORTER (22 % of the short side, was 30 %) and never longer than
         the room under your finger (fixed at the touch) · the aim slide gets a gain so the room ABOVE your finger always reaches the aim that hits within under half of that room (gain 0.8–3) */
      const S0 = () => { if(st && st.s0) return st.s0; const r = rect(), b = Math.min(r.width, r.height) * 0.22; return st ? (st.s0 = Math.max(44, Math.min(b, (r.bottom - st.y - 24) * 0.8))) : b; }, soft = LV === 'basic' || LV === 'beginner';   /* 🐞 fl-qa1: said 'junior' — Junior kids who let go early lost an arrow instead of a let-down */
      let GAIN = 0.8;
      const gainFor = (from, want, fy) => { const r = rect(), c = scr(from), g = scr(want), need = Math.hypot(g.x - c.x, g.y - c.y), room = Math.max(60, g.y < c.y ? fy - r.top - 70 : r.bottom - fy - 30);
        return clamp(need / (room * 0.45), 0.8, 3); };
      const toUp = msg => { ph = 'up'; R.tph = 'up'; R.state = 'aim'; R.draw = 0; R.nk = 0; R.camMode = 'b3'; RING.classList.remove('on'); TAP.hidden = !!BOW.crank; UIK.hint(msg || ''); };
      const toEye = () => { ph = 'eye'; R.tph = 'hold'; R.state = 'drawn'; R.held = 0; R.gl = 0; R.camMode = 'eye'; RING.classList.remove('on'); TAP.hidden = true; GK.AU.chime(2); J.vib(15); UIK.hint('');
        fromHand(p.A); R.aim = {ay: 0, az: B.help[LV] ? R.ideal.az * 0.5 : 0};
        R.onEye = () => { R.onEye = null; if(done) return; ph = 'aim'; PIN.hidden = false; a0 = Object.assign({}, R.aim); base = last ? {x: last.x, y: last.y} : null; GAIN = base && R.ideal ? gainFor(aimW(a0), aimW(R.ideal), base.y) : 0.8; UIK.hint(B.help[LV] ? '🎯 Slide the green dot onto the gold · let go!' : E0.scopeOf(LV) ? '🎯 Put the ' + DIST + ' m mark on the gold · let go!' : BOW.crank ? '🎯 Slide to aim · let go!' : '🎯 Slide to aim · hold still · let go!'); }; };   /* 🎯 fl-qa1: say HOW to aim — the pin on the gold always fell short */
      R.camMode = 'b3'; SNAP = true; R.look = new URLSearchParams(location.search).get('look0') !== '0'; R.state = 'aim'; R.draw = 0; R.held = 0; R.pose = 'draw'; R.nk = 0;
      if(BOW.crank){ R.pose = 'draw'; TAP.hidden = true; UIK.hint('🔧 Tap Crank! ×' + BOW.crank + ' to load'); CRANK.hidden = false; CRANK.textContent = '🔧 Crank! 0 / ' + BOW.crank;   /* 🔧 the avatar cranks (seen) → touch → straight into the eye */
        CRANK.onclick = e => { e.stopPropagation(); if(R.look) SNAP = true; R.look = false; if(done || cranks >= BOW.crank) return; cranks++; R.draw = cranks / BOW.crank; (snd('ratchet', '', {v: .7}) || GK.AU.tick(300 + cranks * 90)); J.vib(10); CRANK.textContent = '🔧 Crank! ' + cranks + ' / ' + BOW.crank;
          if(cranks >= BOW.crank){ CRANK.hidden = true; R.draw = 1; ph = 'loaded'; GK.AU.chime(2); TAP.hidden = false; TAP.textContent = '👆 Touch to aim'; UIK.hint('🔒 Loaded!'); } }; }
      else { TAP.hidden = false; TAP.textContent = '👆 Touch to nock'; UIK.hint(''); }
      const dn = e => { if(done || e.target.closest('button,.fl-top,.fl-strip')) return; last = {x: e.clientX, y: e.clientY}; if(R.look) SNAP = true; R.look = false;   /* 🎬 fl-qa1: a clean cut to the side view (the slow swing left an empty field while the kid already pulled) */
        if(ph === 'loaded'){ if(noEye){ done = true; off(); ui.classList.add('fb-hide'); res({draw: 1}); return; } st = last; toEye(); return; }
        if(ph !== 'up' || BOW.crank) return; st = last; ph = 'nock'; R.tph = tg ? 'nock' : null; R.nk = 0; TAP.hidden = true; GK.AU.tick(420); J.vib(8);   /* 1 · NOCK: the right hand takes an arrow to the string */
        ringAt(st.x, st.y, 0, '✊ keep holding · pull DOWN'); };
      const mv = e => { if(!st || done) return; last = {x: e.clientX, y: e.clientY};
        if(ph === 'full'){ if((e.clientY - st.y) / S0() < 0.85){ ph = 'pull'; } else return; }
        if(ph === 'nock' || ph === 'pull'){ if(ph === 'nock' && Math.abs(e.clientY - st.y) < 6) return; ph = 'pull'; R.nk = 1; R.tph = tg ? 'pull' : null; R.camMode = 'pull';   /* 2 · PULL: elbow-first, the camera dollies to the shoulder */
          R.draw = clamp((e.clientY - st.y) / S0(), 0, 1); ringAt(st.x, st.y, R.draw, R.draw >= 0.92 ? '' : '✊ pull DOWN');
          if(R.draw - creak > 0.12){ creak = R.draw; GK.AU.tick(180 + R.draw * 260); }
          if(R.draw >= 0.92){ R.draw = 1; if(noEye){ if(ph !== 'full'){ ph = 'full'; R.tph = tg ? 'hold' : null; GK.AU.chime(2); J.vib(15); ringAt(st.x, st.y, 1, '🏹 let go to shoot!'); } return; } toEye(); } return; }   /* 3 · THROUGH THE EYE */
        if(ph === 'aim' && base){ const c = scr(aimW(a0)), q = planeAt(c.x + (e.clientX - base.x) * GAIN, c.y + (e.clientY - base.y) * GAIN); if(q) R.aim = q; } };   /* 4 · AIM: slide = pin (relative) */
      const up = () => { if(!st || done) return; st = null;
        if(ph === 'nock' || ph === 'pull'){ const d = R.draw;
          if(d < 0.2){ toUp(''); TAP.hidden = false; return; }
          if(soft){ GK.AU.tick(260); toUp('🌱 Let-down — the arrow goes back on the string. Touch to try again'); TAP.hidden = false; return; }   /* real archers do this — no shot, no cost */
          done = true; off(); fromHand(p.A); if(noEye) ui.classList.add('fb-hide'); res({aim: Object.assign({}, R.aim), draw: d, weak: true}); return; }   /* 🔦+ a short draw = a weak shot (less speed — TRUE) */
        if(ph === 'full'){ done = true; off(); ui.classList.add('fb-hide'); res({draw: 1}); return; }
        if(ph === 'eye' || ph === 'aim'){ done = true; off(); res({aim: R.aimNow || R.aim, draw: 1}); } };   /* 5 · LIFT = release */
      const off = () => { wrap.removeEventListener('pointerdown', dn); wrap.removeEventListener('pointermove', mv); removeEventListener('pointerup', up); CRANK.onclick = null; CRANK.hidden = true; TAP.hidden = true; RING.classList.remove('on'); R.stop = null; R.onEye = null; };
      R.stop = () => { done = true; off(); res(null); };
      wrap.addEventListener('pointerdown', dn); wrap.addEventListener('pointermove', mv); addEventListener('pointerup', up); }); }
  /* ---------- 🏹 shoot: the arrow flies (ThrowKit, drop + wind) → thunk + ring ---------- */
  async function loose(p, aim, draw, ok, col){ const kid = !!R.kidTurn, tg = R.tgU != null; R.state = 'fly'; R.pose = 'release'; R.u = 0; UIK.hint(''); J.tension = 0; BLUR.style.boxShadow = ''; PIN.hidden = true; GHOST.hidden = true; SCOPE.place(0, 0, null);
    [DRAW, HOLD, EAG].forEach(x => x.style.visibility = 'hidden'); LIMBUI.classList.remove('on'); SKIP.hidden = !kid; if(!kid) ui.classList.add('fb-hide');
    const a = E0.arrow({dist: DIST, bow: BOW, wind: WIND, from: R.from, ay: aim.ay, az: aim.az, draw});
    /* 🏹 fl-r2b 5 · the release, seen: out of the eye → side ¾ slow-mo · last TUG → twang (the arrow leaves through the bow grip) · then the arrow cam */
    R.camMode = BOW.big && !kid ? 'wide' : 'slow'; SNAP = true;   /* fl-r2b-1: bots release from the side too */
    if(tg){ R.tph = 'rel'; R.tgU = 0.95; R.tgRate = kid ? 0.22 : 0.6; await nap(kid ? 450 : 180); if(!ok()) return null; R.tgU = Math.max(R.tgU, 1.05); }
    if(!snd('bow.shot')){ GK.AU.whoosh(0.9, 0.3); GK.AU.thump(160, 0.12, 0.5); } J.vib(25);
    const obj = mkArrow(col); obj.visible = true; STUCK.push(obj); const pts = a.P.pts, F = {obj, pts, t: 0, slow: (kid && !R.skip ? 0.1 : p.bot ? 0.9 : 0.55) * ctx.speed(), res: null};
    const flown = new Promise(res => { F.res = res; }); R.fly = F; if(ctx.FX) F.fx = ctx.FX.fly(F.pts, {map: q => toW(q.x, q.y, q.z), w: 0.045, life: 0.3, tail: 0.012, fade: 0.12});   /* 🎪 fl-fx1 */
    if(kid && !R.skip){ await nap(520); if(R.skip) F.slow = 3 * ctx.speed(); else { R.camMode = 'chase'; SNAP = true; F.slow = 0.55 * ctx.speed(); } } else if(kid){ R.camMode = 'chase'; SNAP = true; }
    else { await wait(220 / ctx.speed()); R.camMode = 'chase'; }   /* bots: a beat of the release from the side, then the arrow cam */
    await flown; if(!ok()) return null; SKIP.hidden = true; [DRAW, HOLD, EAG].forEach(x => x.style.visibility = ''); ui.classList.add('fb-hide');
    R.camMode = 'face'; SNAP = true; const sc = a.ring; if(a.hit){ sc.hy = +(a.hit.y / (B.face[DIST] / 2)).toFixed(3); sc.hz = +(a.hit.z / (B.face[DIST] / 2)).toFixed(3); }
    if(a.hit){ obj.position.copy(toW(DIST - 0.08, a.hit.y, B.centre + a.hit.z)); (snd('arrow.hit') || GK.AU.thump(70, 0.3, 0.7)); J.kick(0.05, 50, 1.5); if(ctx.FX) ctx.FX.hit(obj.position, sc.s, sc.X, 0.42); else V.burst('dust', obj.position.clone(), 8); }
    else { GK.AU.bad && GK.AU.bad(); }
    const g = sc.s >= 10 ? 'P' : sc.s >= 8 ? 'G' : sc.s >= 5 ? 'g' : 'M', r0 = rect(), s2 = scr(obj.position); UIK.pop(g, {x: Math.min(r0.width - 110, Math.max(110, s2.x)), y: Math.max(r0.height * 0.36, s2.y - 70)}, sc.X ? '🎯 X · 10!' : sc.s ? sc.s + ' points' : 'miss');
    UIs.dist.innerHTML = (sc.X ? 'X' : sc.s) + '<small> pts</small>'; if(ctx.FX) ctx.FX.score(UIs.dist, sc.s >= 9 ? 'gold' : sc.s >= 6 ? 'silver' : sc.s ? 'bronze' : 'miss'); UIs.dist.classList.add('on'); UIs.dist.classList.remove('slam'); void UIs.dist.offsetWidth; UIs.dist.classList.add('slam');
    if(sc.s >= 9){ crowd(0.9); snd('crowd.cheer', '', {v: .8}) || GK.AU.roar(0.8); } if(sc.X && !ctx.FX) V.burst('confetti', obj.position.clone().add(new T.Vector3(0, 0.4, 0)), 30);
    await wait(900); if(!ok()) return null; UIs.dist.classList.remove('on'); return sc; }
  /* ---------- 🔁 the meet: ends of 3 arrows · everyone shoots an end, then the next end ---------- */
  async function run(C, PS, ok){ ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'target'; BOSS.visible = true; FLAGS.forEach(g => { g.visible = true; }); if(COURSE) COURSE.show(false); LV = C.level; BOW = E0.bowOf(LV); const ends = C.size;
    PS.forEach((p, i) => { p.arrows = []; p.col = COLS[i % 4]; });
    let lessonShown = false;
    for(let e = 0; e < ends; e++){ const d = C.day ? E0.BOW.dists[LV][C.day % E0.BOW.dists[LV].length] : E0.endDist(LV, e, ends); placeBoss(d);
      for(let pi = 0; pi < PS.length; pi++){ const p = PS[pi]; if(!ok()) return false; clearStuck(); BOW = bowFor(p); placeCrew(PS, p); R.A = p.A; R.camMode = 'wide'; SNAP = true; R.pose = 'stance';
        const w = TK.wind((C.day || 0) * 23 + e * 7 + (C.day ? 0 : pi * 3) + 5 + E0.LEVELS.indexOf(LV) * 17, LV === 'basic' ? 0 : E0.WINDL[LV]); setWindFlags({x: w.x, y: w.y});
        const s = Math.hypot(w.x, w.y), dir = s ? ['⬆️', '↗️', '➡️', '↘️', '⬇️', '↙️', '⬅️', '↖️'][Math.round(((Math.atan2(w.y, w.x) / D2R + 360) % 360) / 45) % 8] : '·';
        chip('wind').textContent = LV === 'hardcore' ? '🌬️ ? (watch the flags)' : `🌬️ ${s.toFixed(1)} m/s ${dir}`; chip('ang').textContent = `🎯 ${d} m · ${BOW.name}`;
        C.on('turn', {p, n: e, k: 'target', d}); ctx.strip();
        if(ctx.turnCard) ctx.turnCard(p, 'steps up!', `🎯 end ${e + 1} of ${ends} · ${d} m · ${BOW.icon} ${BOW.name}`); else { UIs.turnb.innerHTML = `<div>${p.em} ${ctx.esc(p.name)}'s end<small>🎯 end ${e + 1} of ${ends} · ${d} m · ${BOW.icon} ${BOW.name}</small></div>`; const tb = UIs.turnb.firstChild; void tb.offsetWidth; tb.classList.add('in'); }   /* 🎺 fl-r2a */ GK.AU.whoosh(0.6, 0.2);
        await wait(1250 / ctx.speed()); if(!ok()) return false;
        R.eagleUsed = false; EAG.disabled = false; const endS = [];
        for(let a = 0; a < B.arrows; a++){ if(!ok()) return false;
          R.camMode = 'wide'; R.pose = tgOn() ? 'stance' : 'raise'; R.u = 0; R.draw = 0; await wait((a ? 350 : 700) / ctx.speed()); if(!ok()) return false;
          if(!tgOn()){ fromHand(p.A); }
          R.shotN = e * 3 + a; const shot = await bowTurn(p, ok); if(!shot || !ok()) return false;   /* 🏹 fl-r2b the archer turn (kid · bot · crank) */
          const sc = await loose(p, shot.aim, shot.draw, ok, p.col); if(!sc) return false;
          const rec = {s: sc.s, X: sc.X, end: e, d: DIST, y: sc.hy || 0, z: sc.hz || 0}; p.arrows.push(rec); endS.push(sc); C.on('arrow', {p, a: rec, end: e, n: a}); ctx.strip();
          if(!p.bot && !lessonShown && sc.s >= 7 && DIST >= 18){ lessonShown = true; UIs.lesson.innerHTML = E0.lesson; UIs.lesson.classList.remove('fl-hide'); C.on('lesson', {k: 'target'}); setTimeout(() => UIs.lesson.classList.add('fl-hide'), 5200); }
          R.pose = 'stance'; R.state = 'idle'; if(R.tgU != null){ R.tph = 'rel'; R.tgRate = 1.5; } }
        R.tgU = null; R.tph = null; R.kidTurn = false;
        const sum = endS.reduce((t, x) => t + x.s, 0); ENDC.innerHTML = `${p.em} ${ctx.esc(p.name)} · end ${e + 1}: <b>${sum}</b><small>${endS.map(x => '<span>' + (x.X ? 'X' : x.s || 'M') + '</span>').join('')} · total ${E0.bowTotal(p)}</small>`;
        ui.classList.remove('fb-hide'); [PIN, GHOST].forEach(x => x.hidden = true); SCOPE.place(0, 0, null); DRAW.style.display = HOLD.style.display = EAG.style.display = 'none'; ENDC.classList.add('on'); R.camMode = 'face'; GK.AU.chime(2);
        await wait(1700 / ctx.speed()); ENDC.classList.remove('on'); DRAW.style.display = HOLD.style.display = EAG.style.display = ''; ui.classList.add('fb-hide'); if(!ok()) return false; } }
    clearStuck(); return true; }
  function placeCrew(PS, now, bow){ const big = (bow || BOW).big; let k = 0; PS.forEach(p => { if(p === now){ p.A.root.position.copy(toW(big ? -0.5 : -0.15, 0, 0)); p.A.root.rotation.y = big ? Math.PI : (bow || BOW).crank ? XB_ROT : Math.PI / 2; return; }
    p.A.root.position.copy(toW(-2.6 - Math.floor(k / 2) * 1.2, -1.2 + (k % 2) * 2.4, 0)); p.A.root.rotation.y = Math.PI; k++; }); }
  function clearStuck(){ STUCK.splice(0).forEach(o => { RG.remove(o); o.traverse(m => { if(m.geometry) m.geometry.dispose(); }); }); }
  function show(on){ ON = !!on; RG.visible = ON; if(!ON){ SCOPE.place(0, 0, null); if(R.stop) R.stop(); ui.classList.add('fb-hide'); R.tgU = null; R.tph = null; R.kidTurn = false; SKIP.hidden = true; TAP.hidden = true; RING.classList.remove('on'); LIMBUI.classList.remove('on'); BLINK.classList.remove('on'); R.fly = null; R.A = null; R.state = 'off'; R.peekPose = null; clearStuck(); J.tension = 0; BLUR.style.boxShadow = ''; if(COURSE) COURSE.show(false); if(KYUD) KYUD.show(false); if(RIDEK) RIDEK.show(false); R.mode = 'target'; BOW = E0.bowOf(LV); XB.visible = BA.visible = false; }
    else { const hm = R.mode === 'homing' || R.mode === 'kyudo' || R.mode === 'mounted', ky = R.mode === 'kyudo' || R.mode === 'mounted'; BOSS.visible = !hm; FLAGS.forEach(g => { g.visible = !hm; }); RANGEBITS.forEach(o => { o.visible = !ky; }); if(R.mode !== 'kyudo' && KYUD) KYUD.show(false); if(R.mode !== 'mounted' && RIDEK) RIDEK.show(false); } }
  /* 🧭 fl-c4a Homing (FlingdomCourse.html) — the same range, the archer + the bow from here, the course + the arrow-cam from there */
  R.bowTurn = bowTurn; R.ARROWS = ARROWS; Object.defineProperty(R, 'level', {get: () => LV});   /* 🧪 fl-r2b */
  R.kit = {scope: el => mkScope(el), scopeDys, toW, toT, mkArrow, RG, faceTex, setBow: b => { BOW = b; }, bowOf: p => { BOW = bowFor(p); return BOW; }, place: (PS, p, bow) => placeCrew(PS, p, bow), P, yumi: () => (BOW = TK.BOWS.yumi || TK.BOWS.long)};
  const COURSE = window.FlingdomCourse ? FlingdomCourse.make(ctx, R, R.kit) : null;
  /* 🎌 fl-c4b Kyudo (FlingdomKyudo.html) — the same archer + bow + string from here, the dojo + the 8 stages + the cameras from there · the yumi only (pitch pick 4) */
  const KYUD = window.FlingdomKyudo ? FlingdomKyudo.make(ctx, R, R.kit) : null;
  async function runKyudo(C, PS, ok){ if(!KYUD) return false; ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'kyudo'; LV = C.level; BOW = TK.BOWS.yumi || TK.BOWS.long; show(true); clearStuck(); R.camMode = 'kyudo';
    const r = await KYUD.run(C, PS, ok); return r; }
  /* 🐎 fl-c4c Ride Range (FlingdomRide.html) — the bow + string + arrows from here, the lane + the 🧊 pony + the rider's pose + the cameras from there */
  const RIDEK = window.FlingdomRide ? FlingdomRide.make(ctx, R, R.kit) : null;
  async function runRide(C, PS, ok){ if(!RIDEK || !ctx.CH || !ctx.CH.makeRide) return false; ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'mounted'; LV = C.level; BOW = E0.rideBow(LV); show(true); clearStuck(); R.camMode = 'ride';
    const r = await RIDEK.run(C, PS, ok); return r; }
  async function runHoming(C, PS, ok){ if(!COURSE) return false; ON = true; RG.visible = true; R.state = 'idle'; R.mode = 'homing'; LV = C.level; BOW = E0.bowOf(LV); show(true); clearStuck();
    const r = await COURSE.run(C, PS, ok); return r; }
  R.total = p => R.mode === 'homing' ? E0.homeTotal(p) : R.mode === 'kyudo' ? E0.kyuHits(p) : R.mode === 'mounted' ? E0.rideTotal(p) : E0.bowTotal(p);
  R.rank = ps => R.mode === 'homing' ? E0.homeRank(ps) : R.mode === 'kyudo' ? E0.kyuRank(ps) : R.mode === 'mounted' ? E0.rideRank(ps) : E0.bowRank(ps);
  /* 🧪 pictures: the archer at a pose mix (a → b at u) */
  function peek(A, a, b, u, d, bk){ R.mode = 'target'; show(true); BOW = (bk && TK.BOWS[bk]) || BOW; placeBoss(d || 18); R.A = A; A.root.visible = true; A.root.position.copy(toW(BOW.big ? -0.5 : -0.15, 0, 0)); A.root.rotation.y = BOW.big ? Math.PI : Math.PI / 2; R.peekPose = [a, b || a, u || 0]; R.pose = 'draw'; R.draw = b === 'full' ? (u || 0) : 0; R.camMode = 'wide'; SNAP = true; }
  Object.assign(R, {run, runHoming, runKyudo, runRide, frame, show, peek,
    ridePeek: (A, lv, x, u, view, seed) => { R.mode = 'mounted'; BOW = E0.rideBow(lv); show(true); R.peekPose = null; R.camMode = 'ride'; RIDEK.peek(A, lv, x, u, view, seed); },
    kyuPeek: (A, k, u, v, lv) => { R.mode = 'kyudo'; BOW = TK.BOWS.yumi || TK.BOWS.long; show(true); R.peekPose = null; R.camMode = 'kyudo'; KYUD.peek(A, k, u, v, lv); }, fov: () => R._fov || 46, toW, toT, placeBoss, aimAt: a => { R.aim = a; }, coursePeek: (A, lv, seed, t) => { R.mode = 'homing'; show(true); R.A = A; A.root.visible = true; A.root.position.copy(toW(-0.15, 0, 0)); A.root.rotation.y = Math.PI / 2; R.pose = 'stance'; R.camMode = 'course'; COURSE.peek(lv, seed, t); }});
  /* live getters (fl-c4a fix: Object.assign copied the VALUES once, so FLF.bow.dist / .bow / .stuck never changed) */
  Object.defineProperties(R, {dist: {get: () => DIST}, stuck: {get: () => STUCK.length}, bow: {get: () => BOW}, course: {get: () => COURSE}, kyudo: {get: () => KYUD}, ride: {get: () => RIDEK}});
  return R; }
window.FlingdomBow = {make, version: 'fl-c4c', BOW_ARM: {y: 0.32, elbow: [0.35, 0, 0]}};
})();
