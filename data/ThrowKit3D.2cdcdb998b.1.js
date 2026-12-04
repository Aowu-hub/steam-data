
(function(){
'use strict';
const make = (K, opt) => { opt = opt || {}; const {T, scene, Bld, G, M} = K, V = {};
  V.v = (x, y, z) => new T.Vector3(y, z, -x);
  /* ---- arc marks ---- */
  const NA = opt.dots || 120, arcM = K.instanced(new Bld().add(G.ico0, '#FFFFFF').geo(), null, NA, false), _c = new T.Color(), _q = new T.Quaternion(), _up = new T.Vector3(0, 0, 1), _d = new T.Vector3(), _m = new T.Matrix4(), _s = new T.Vector3();
  scene.add(arcM); K.setCount(arcM, 0); arcM.frustumCulled = false;
  V.arc = (pts, o) => { o = o || {}; const style = o.style || 'dots', up = o.upTo == null ? 1 : o.upTo; if(!pts || up <= 0){ K.setCount(arcM, 0); return; }
    const last = pts[pts.length - 1].t * up, stepN = style === 'ribbon' ? 1 : style === 'dashes' ? 2 : 3; let n = 0; _c.set(o.color || '#FFE066');
    for(let i = 1; i < pts.length - 1 && n < NA; i += stepN){ const p = pts[i]; if(p.t > last || (o.tMax != null && p.t > o.tMax)) break; const a = V.v(p.x, p.y, p.z), b = V.v(pts[i + 1].x, pts[i + 1].y, pts[i + 1].z), k = i / pts.length;
      _d.subVectors(b, a); const len = _d.length() || 0.01; _d.normalize(); _q.setFromUnitVectors(_up, _d);
      const w = (style === 'ribbon' ? 0.16 : style === 'dashes' ? 0.14 : 0.2) * (1 - 0.45 * k), L = style === 'ribbon' ? len * 1.25 : style === 'dashes' ? len * 0.6 : w;
      _s.set(w, w, L); _m.compose(a, _q, _s); arcM.setMatrixAt(n, _m); arcM.setColorAt(n, _c); n++; }
    K.setCount(arcM, n); arcM.instanceMatrix.needsUpdate = true; if(arcM.instanceColor) arcM.instanceColor.needsUpdate = true; };
  V.arcOff = () => K.setCount(arcM, 0);
  /* ---- landing ring + grid / aim target ---- */
  const ring = new Bld().add(G.cyl8, '#FFE066', M(0, 0, 0, 0, 0, 0, 1, 0.03, 1)).mesh(); ring.visible = false; scene.add(ring);
  V.ring = p => { ring.position.copy(V.v(p.x, p.y, 0.02)); ring.visible = true; V._rt = 0; }; V.ringOff = () => { ring.visible = false; };
  const grid = new T.Group(), gb = new Bld(); for(let i = -3; i <= 3; i++){ gb.add(G.box, '#8DF5FF', M(i * 0.7, 0.03, 0, 0, 0, 0, 0.06, 0.02, 4.2)); gb.add(G.box, '#8DF5FF', M(0, 0.03, i * 0.7, 0, 0, 0, 4.2, 0.02, 0.06)); }
  gb.add(G.cyl8, '#FFE066', M(0, 0.045, 0, 0, 0, 0, 0.8, 0.02, 0.8)); grid.add(gb.mesh(undefined, false)); grid.visible = false; scene.add(grid);
  V.grid = (p, sc) => { grid.position.copy(V.v(p.x, p.y, 0)); grid.rotation.y = -Math.atan2(p.y, p.x); grid.scale.setScalar(sc || 1); grid.visible = true; }; V.gridOff = () => { grid.visible = false; };
  /* ---- metre tape + sector ---- */
  const labTex = (txt, col) => { const c = document.createElement('canvas'); c.width = 256; c.height = 96; const g = c.getContext('2d'); g.fillStyle = col || 'rgba(36,50,74,.78)'; g.beginPath(); (g.roundRect ? g.roundRect(6, 8, 244, 80, 30) : g.rect(6, 8, 244, 80)); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 52px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 50); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
  /* fl-c1b: labels lie FLAT on the field (painted marks) — a standing sprite grew huge in front of the landing camera (Aowu 15:31) */
  V.label = (txt, col, w) => { w = w || 2.6; const m = new T.Mesh(new T.PlaneGeometry(w, w * 0.375), new T.MeshBasicMaterial({map: labTex(txt, col), transparent: true, depthWrite: false})); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; m.renderOrder = 2; return m; };
  V.tape = o => { o = o || {}; const to = o.to || 60, ev = o.every || 10, sec = (o.sector || 34.92) / 2 * Math.PI / 180, g = new T.Group(), b = new Bld();
    [-sec, sec].forEach(a => b.add(G.box, '#FFFFFF', M(Math.sin(a) * to / 2, 0.012, -Math.cos(a) * to / 2, 0, -a, 0, 0.1, 0.02, to)));
    for(let r = ev; r <= to; r += ev) for(let i = 0; i < 12; i++){ const f = -sec + (i + 0.5) * 2 * sec / 12; b.add(G.box, r % (ev * 2) ? '#F4FFF0' : '#FFF3B0', M(r * Math.sin(f), 0.011, -r * Math.cos(f), 0, -f, 0, r * 2 * sec / 12 * 0.62, 0.02, 0.14)); }
    g.add(b.mesh(undefined, false)); if(o.labels !== false) for(let r = ev; r <= to; r += ev){ const s = V.label(r + ' m', null, 2.2 + r * 0.03); s.position.set(-r * Math.sin(sec) - 1.8 - r * 0.015, 0.03, -r * Math.cos(sec)); s.rotation.z = sec; g.add(s); }
    g.userData.sector = sec; scene.add(g); return g; };
  /* ---- wind flag ---- */
  let sock = null; V.flag = p => { const f = new T.Group(); f.position.copy(p); f.add(new Bld().add(G.cyl6, '#F4F4F4', M(0, 1.6, 0, 0, 0, 0, 0.07, 3.2, 0.07)).mesh()); sock = new Bld().add(G.cone6, '#FF8A3D', M(0, 0, 0.6, Math.PI / 2, 0, 0, 0.45, 1.2, 0.45)).mesh(); sock.position.y = 3; f.add(sock); scene.add(f); return f; };
  V.setWind = w => { if(!sock) return; const s = Math.hypot(w.x, w.y), d = V.v(w.x, w.y, 0); sock.rotation.y = Math.atan2(d.x, d.z); sock.scale.setScalar(0.5 + 0.5 * Math.min(1, s / 6)); sock.rotation.x = s > 0.1 ? 0 : 0.9; V._ws = s; };
  /* ---- flying body ---- */
  const _y = new T.Vector3(0, 1, 0);
  V.body = (obj, pts, t, nose) => { const TK = window.ThrowKit, end = pts[pts.length - 1].t, p = TK.at(pts, Math.min(t, end)), v = V.v(p.x, p.y, p.z);
    if(nose && t < end){ const q = TK.at(pts, t + 0.05); _d.copy(V.v(q.x, q.y, q.z)).sub(v); if(_d.lengthSq() > 1e-6) obj.quaternion.setFromUnitVectors(_y, _d.normalize()); }
    obj.position.copy(v); return {done: t >= end, p}; };
  /* fl-c1b: a javelin / arrow / lance lands TIP-FIRST, stuck in the ground along its last flight direction (tip = distance from the centre to the tip, depth = how far it goes in) */
  V.stick = (obj, pts, tip, depth) => { const n = pts.length, a = pts[Math.max(0, n - 3)], b = pts[n - 1], A = V.v(a.x, a.y, a.z), B = V.v(b.x, b.y, 0); _d.subVectors(B, A).normalize();
    if(_d.y > -0.35){ _d.y = -0.35; _d.normalize(); }   /* never flatter than ~20° into the ground */
    obj.quaternion.setFromUnitVectors(_y, _d); obj.position.copy(B).addScaledVector(_d, -((tip || 1.25) - (depth || 0.35))); return obj; };
  /* ---- camera rig ---- */
  const C = {pos: new T.Vector3(2, 2.5, 6), look: new T.Vector3(0, 1, -10), tp: new T.Vector3(), tl: new T.Vector3()};
  V.rig = (cam, mode, o) => { const h = o.hero ? o.hero.position : new T.Vector3(), ob = o.obj ? o.obj.position : null, tall = o.tall; let k = 3;
    if(mode === 'ready'){ if(tall){ C.tp.set(h.x + 0.8, 3.3, h.z + 6.8); C.tl.set(0, 0.7, h.z - 10); } else { C.tp.set(h.x + 0.7, 2.6, h.z + 4.8); C.tl.set(0, 0.9, h.z - 9); } }
    else if(mode === 'aim'){ C.tp.set(h.x + 1.2, tall ? 9 : 7, h.z + (tall ? 9 : 7)); C.tl.set(0, 0, h.z - 22); k = 2.2; }
    else if(mode === 'golf'){ if(tall){ C.tp.set(1.0, 3.1, 6.4); C.tl.set(0, 0.1, -12); } else { C.tp.set(0.6, 2.6, 4.4); C.tl.set(0, 0.2, -14); } }
    else if(mode === 'fly' && ob){ if(o.side === false) C.tp.set(ob.x + 3.5, ob.y + 3.4, ob.z + 8); else C.tp.set(ob.x + 10, Math.max(1.6, ob.y * 0.6 + 1.2), ob.z + 3.5); C.tl.copy(ob); k = 2.6; }
    else if(mode === 'land' && ob){ C.tp.set(ob.x + 3.2, 2.2, ob.z + 4.6); C.tl.copy(ob); k = 1.8; }
    const f = 1 - Math.exp(-(o.dt || 0.016) * k); C.pos.lerp(C.tp, f); C.look.lerp(C.tl, f); cam.position.copy(C.pos); cam.lookAt(C.look); };
  V.snap = cam => { C.pos.copy(C.tp); C.look.copy(C.tl); cam.position.copy(C.pos); cam.lookAt(C.look); };
  /* ---- screen ↔ ground ---- */
  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), _hit = new T.Vector3(), _n = new T.Vector2();
  V.toGround = (cam, px, py) => { const r = K.renderer.domElement.getBoundingClientRect(); _n.set((px - r.left) / r.width * 2 - 1, -((py - r.top) / r.height) * 2 + 1); ray.setFromCamera(_n, cam); if(!ray.ray.intersectPlane(plane, _hit)) return null; return {x: -_hit.z, y: _hit.x}; };
  V.screen = (cam, v) => { const p = v.clone().project(cam), r = K.renderer.domElement.getBoundingClientRect(); return {x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height}; };
  /* ---- particles ---- */
  const NP = opt.parts || 200, PM = K.instanced(new Bld().add(G.ico0, '#FFFFFF').geo(), null, NP, false);   /* fl-c1b: small round crumbs, not big cubes */ scene.add(PM); K.setCount(PM, 0); PM.frustumCulled = false; const PS = [];
  const COL = {grass: ['#5FB34C', '#7EC46A', '#9BE584'], sand: ['#F1DDB0', '#E2C98E', '#FFF1CF'], dust: ['#E9C9A2', '#D9B58C', '#F4E2C8'], dirt: ['#8A6A44', '#6FBF5A', '#A98458', '#7EC46A'], spark: ['#FFE066', '#FFFFFF', '#FFB13D'], confetti: ['#FF5A5F', '#FFC93C', '#43C57A', '#4AA3FF', '#B57BFF', '#FFFFFF']};
  const KIND = {dust: [1.0, 1.0, 0.06, 6, 0.55], dirt: [2.2, 2.6, 0.065, 9, 0.75], spark: [3.5, 2.5, 0.05, 5, 0.6], confetti: [5, 7, 0.08, 5, 2.2], grass: [1.6, 2.2, 0.05, 8, 0.6], sand: [2, 2.4, 0.045, 10, 0.7]};
  V.burst = (kind, v, n) => { const k = KIND[kind] || KIND.dust, cols = COL[kind] || COL.dust; for(let i = 0; i < (n || 12); i++){ if(PS.length >= NP) PS.shift(); const a = Math.random() * Math.PI * 2, sp = k[0] * (0.4 + Math.random() * 0.8);
      PS.push({x: v.x, y: v.y, z: v.z, vx: Math.cos(a) * sp, vy: k[1] * (0.5 + Math.random()), vz: Math.sin(a) * sp, l: k[4] * (0.6 + Math.random() * 0.6), L: k[4], s: k[2] * (0.6 + Math.random() * 0.7), c: cols[i % cols.length], r: Math.random() * 6, g: k[3]}); } };
  V.step = dt => { trailStep(dt); if(ring.visible){ V._rt = (V._rt || 0) + dt; const s = 0.6 + 0.5 * Math.abs(Math.sin(V._rt * 3)); ring.scale.set(s, 1, s); } if(sock) sock.rotation.z = Math.sin(performance.now() / 300) * 0.12 * ((V._ws || 0) > 0.1 ? 1 : 0);
    let n = 0; for(let i = PS.length - 1; i >= 0; i--){ const p = PS[i]; p.l -= dt; if(p.l <= 0){ PS.splice(i, 1); continue; } p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(0.02, p.y + p.vy * dt); p.z += p.vz * dt; p.r += dt * 8; }
    for(const p of PS){ const k = p.s * Math.min(1, p.l / p.L * 2); PM.setMatrixAt(n, M(p.x, p.y, p.z, p.r, p.r * 0.7, 0, k, k, k)); PM.setColorAt(n, _c.set(p.c)); n++; } K.setCount(PM, n); if(n){ PM.instanceMatrix.needsUpdate = true; PM.instanceColor.needsUpdate = true; } };
  /* ---- ✨ fl-j2 skin trails: one sprite pool (soft dot / 4-point star), colour per puff ---- */
  const LOW = () => !!(opt.low || (K.LOOK && (K.LOOK.auto || K.LOOK.preset === 'low')) || (K.SOFT && K.SOFT.on && K.SOFT.tier === 'clay'));
  V.low = LOW;
  const tex = star => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    if(star){ g.fillStyle = '#fff'; g.beginPath(); for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4, r = i % 2 ? 9 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); }
    else { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.85)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  let TX = null; const TP = []; let tpi = 0;
  function pool(){ if(TP.length) return; TX = {dot: tex(false), star: tex(true)}; for(let i = 0; i < (opt.trail || 80); i++){ const sp = new T.Sprite(new T.SpriteMaterial({map: TX.dot, transparent: true, depthWrite: false, fog: true})); sp.visible = false; sp.renderOrder = 5; scene.add(sp); TP.push({s: sp, life: 0, max: 1, v: new T.Vector3()}); } }
  const _tv = new T.Vector3(), _tl = new T.Vector3();
  function puff(p, tr, vel, big){ pool(); const q = TP[tpi++ % TP.length], star = /sparkle|glint|spark/.test(tr.kind), sm = tr.kind === 'smoke';
    if(q.s.material.map !== (star ? TX.star : TX.dot)){ q.s.material.map = star ? TX.star : TX.dot; q.s.material.needsUpdate = true; }
    q.s.material.color.set(tr.cols[(Math.random() * tr.cols.length) | 0]); q.s.position.set(p.x + (Math.random() - 0.5) * 0.1, p.y + (Math.random() - 0.5) * 0.1, p.z + (Math.random() - 0.5) * 0.1);
    q.v.copy(vel).multiplyScalar(-0.08); q.v.y += tr.kind === 'ember' ? 0.5 : sm ? 0.25 : tr.kind === 'leaf' ? -0.4 : tr.kind === 'frost' ? -0.15 : 0.05;
    if(tr.kind === 'leaf' || tr.kind === 'spark'){ q.v.x += (Math.random() - 0.5) * 1.2; q.v.z += (Math.random() - 0.5) * 1.2; }
    q.life = q.max = star ? 0.7 : sm ? 1.1 : tr.kind === 'rainbow' ? 0.9 : 0.6; q.size = (star ? 0.2 : 0.24) * (big || 1); q.star = star; q.s.visible = true; }
  V.trail = (obj, tr, vel, o) => { if(!tr || LOW()) return; o = o || {}; obj.updateMatrixWorld(); _tl.set(0, o.tail != null ? o.tail : -1.06, 0).applyMatrix4(obj.matrixWorld);
    if(tr.kind === 'fire' && !o.dropped){ for(let k = 0; k < 3; k++) puff(_tl, tr, vel); puff(_tl, {kind: 'smoke', cols: tr.smoke || ['#F4F7FF', '#D8DEEA']}, vel, 1.15); }
    else if(tr.kind === 'fire'){ if(tr.after) puff(_tl, tr.after, vel, 0.7); }
    else { const n = tr.kind === 'rainbow' ? 3 : 2; for(let k = 0; k < n; k++) puff(_tl, tr, vel); } };
  /* 🚀 drop-off piece: world place kept, gravity at 55 % + a kick, tumbles, smoke puffs, lies flat on the ground */
  const DR = []; const _dq = new T.Quaternion(), _de = new T.Euler(), _m4 = new T.Matrix4();
  V.drop = (piece, vel) => { if(!piece || !piece.parent) return; piece.updateMatrixWorld(); _m4.copy(piece.matrixWorld); piece.removeFromParent(); scene.add(piece); _m4.decompose(piece.position, piece.quaternion, piece.scale);
    const v = (vel ? vel.clone() : new T.Vector3()).multiplyScalar(0.45); v.y += 0.6; v.x += 0.5; DR.push({b: piece, v, w: new T.Vector3(2.4, 0.6, 3.1), landed: false});
    if(!LOW()) for(let k = 0; k < 10; k++) puff(piece.position, {kind: 'smoke', cols: ['#F4F7FF', '#D8DEEA', '#B9C3D3']}, _tv.set((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6), 1.4); };
  V.dropBack = (piece, parent) => { if(!piece) return; const i = DR.findIndex(d => d.b === piece); if(i >= 0) DR.splice(i, 1); piece.removeFromParent(); piece.position.set(0, 0, 0); piece.quaternion.identity(); piece.scale.setScalar(1); if(parent) parent.add(piece); };
  V.trailOff = () => { TP.forEach(q => { q.life = 0; q.s.visible = false; }); };
  function trailStep(dt){ for(const D of DR){ if(D.landed) continue; const b = D.b; D.v.y -= 9.8 * dt * 0.55; b.position.addScaledVector(D.v, dt); _dq.setFromEuler(_de.set(D.w.x * dt, D.w.y * dt, D.w.z * dt)); b.quaternion.multiply(_dq);
      if(!LOW() && Math.random() < 0.5) puff(b.position, {kind: 'smoke', cols: ['#D8DEEA', '#B9C3D3']}, D.v, 0.8);
      if(b.position.y < 0.1){ b.position.y = 0.1; D.landed = true; _tv.set(0, 1, 0).applyQuaternion(b.quaternion); _tv.y = 0; if(_tv.lengthSq() < 1e-4) _tv.set(1, 0, 0); _tv.normalize(); b.quaternion.setFromUnitVectors(_tl.set(0, 1, 0), _tv); V.burst('dust', b.position, 8); } }
    for(const q of TP){ if(!q.life) continue; q.life = Math.max(0, q.life - dt); const k = q.life / q.max; q.s.position.addScaledVector(q.v, dt); q.s.material.opacity = k; q.s.scale.setScalar(q.size * (q.star ? 0.6 + Math.sin(q.life * 30) * 0.4 : 0.4 + k * 0.6)); if(!q.life) q.s.visible = false; } }
  V.warmOn = () => { ring.visible = grid.visible = true; K.setCount(arcM, 3); K.setCount(PM, 3); }; V.warmOff = () => { ring.visible = grid.visible = false; K.setCount(arcM, 0); K.setCount(PM, 0); };
  return V; };
window.ThrowKit3D = {make, version: 'fl-j2'};
})();
