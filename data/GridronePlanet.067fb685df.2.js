
(function(){
const D2R = Math.PI / 180, R = 1, SP = Math.PI / 180;   /* the flat chart unrolls the planet exactly: 1° = π/180 world units */
const SEL = '#8b5cf6', INK = '#2b2116';
let T = null, S = null;
function load(){ return T ? Promise.resolve(T) : import('three').then(m => (T = m)); }
function isOpen(){ return !!S; }
function state(){ return S ? {k: S.k, dir: S.dir, rotX: S.grp.rotation.x, rotY: S.grp.rotation.y, cLat: S.cLat, cLon: S.cLon, busy: !!S.anim, glints: S.glints.length, sel: !!S.sel.visible} : null; }
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function open(o){
  if(S) return Promise.resolve(S);
  return load().then(() => { build(o); return new Promise(res => tween(0, 1, 620, () => res(S))); });
}
function build(o){ const E = window.GridroneEngine, host = o.host, cv = document.createElement('canvas'); cv.className = 'gd-planet'; host.appendChild(cv);
  const cap = document.createElement('div'); cap.className = 'gd-planet-cap'; cap.innerHTML = '🌐 Latitude lines are <b>rings</b> — smaller near the poles. Longitude lines all <b>meet at the poles</b>.<br>Drag to spin · tap a place (or pinch in) to fly there.'; host.appendChild(cap);
  const rd = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true}); rd.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.01, 60);
  const tex = new T.CanvasTexture(o.tex); tex.wrapS = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  // the sheet: a lat × lon grid whose points morph flat ↔ sphere (lonRel = longitude from the view's centre, so the seam stays behind the planet)
  const NX = 144, NY = 72, LAT = 84, n = (NX + 1) * (NY + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), LL = new Float32Array(n * 2), idx = [];
  for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){ const k = j * (NX + 1) + i; LL[k * 2] = -LAT + 2 * LAT * j / NY; LL[k * 2 + 1] = -180 + 360 * i / NX; }
  for(let j = 0; j < NY; j++) for(let i = 0; i < NX; i++){ const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const grp = new T.Group(); sc.add(grp);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({map: tex})); grp.add(mesh);
  const hull = new T.Mesh(geo, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); hull.scale.setScalar(1.011); grp.add(hull);   /* ✏️ the THIN outline (3DKit look rule) */
  // ✨ the movers as glints, 📍 pins, 🎯 the selection ring (thick line, pulse)
  const gGeo = new T.SphereGeometry(0.016, 12, 8), gMat = new T.MeshBasicMaterial({color: '#fff3a0'}), gInk = new T.MeshBasicMaterial({color: INK, side: T.BackSide});
  const pGeo = new T.SphereGeometry(0.013, 10, 6), pMat = new T.MeshBasicMaterial({color: '#e0483e'});
  const sel = new T.Mesh(new T.TorusGeometry(0.075, 0.0095, 8, 40), new T.MeshBasicMaterial({color: SEL})); sel.visible = false; grp.add(sel);
  let moon = null; if(o.moon && o.moon.tex){ const mt = new T.CanvasTexture(o.moon.tex(256, 128)); mt.colorSpace = T.SRGBColorSpace; const mg = new T.SphereGeometry(0.15, 32, 16);   /* 🚀 gd-r4b: the Moon Base moon */
    moon = new T.Mesh(mg, new T.MeshBasicMaterial({map: mt})); const mh = new T.Mesh(mg, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); mh.scale.setScalar(1.06); moon.add(mh); moon.userData = {mt, mg}; moon.visible = false; sc.add(moon); }
  S = {o, E, cv, cap, rd, sc, cam, tex, geo, grp, mesh, hull, pos, uv, LL, n, k: 0, dir: 1, cLat: o.cLat, cLon: o.cLon, span: Math.max(20, o.span || 60), glints: [], pins: [], gGeo, gMat, gInk, pGeo, pMat, sel, anim: null, raf: 0, drag: null, ptrs: new Map(), pinch0: 0, moon};
  setUV(); morph(0); size(); requestAnimationFrame(() => cv.classList.add('on'));
  S.ro = window.ResizeObserver ? new ResizeObserver(size) : null; if(S.ro) S.ro.observe(host);
  input(); S.raf = requestAnimationFrame(frame); }
function setUV(){ for(let k = 0; k < S.n; k++){ S.uv[k * 2] = (S.cLon + S.LL[k * 2 + 1] + 180) / 360; S.uv[k * 2 + 1] = (S.LL[k * 2] + 90) / 180; } S.geo.attributes.uv.needsUpdate = true; }
function place(obj, lat, lon, lift){ const p = S.E.morph(lat, S.E.wrapLon(lon - S.cLon), S.k, R * (lift || 1), SP); obj.position.set(p.x, p.y, p.z); }
function morph(k){ S.k = k; const E = S.E; for(let i = 0; i < S.n; i++){ const p = E.morph(S.LL[i * 2], S.LL[i * 2 + 1], k, R, SP); S.pos[i * 3] = p.x; S.pos[i * 3 + 1] = p.y; S.pos[i * 3 + 2] = p.z; }
  S.geo.attributes.position.needsUpdate = true; S.geo.computeBoundingSphere(); }
function size(){ if(!S) return; const r = S.o.host.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height); S.rd.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); S.w = w; S.h = h; }
/* camera: k 0 = the flat chart exactly as the 2D view showed it (same span, same centre) → k 1 = the whole planet in view */
function camAt(e){ const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect), d0 = (S.span * SP / 2) / Math.tan(hf / 2), d1 = 1.32 / Math.sin(Math.min(vf, hf) / 2);
  S.cam.position.set(0, (1 - e) * S.cLat * SP, R + d0 + (d1 - R - d0) * e); S.cam.lookAt(0, (1 - e) * S.cLat * SP, 0); S.grp.rotation.x = e * S.cLat * D2R; }
function tween(a, b, ms, done){ const t0 = performance.now(); S.dir = b > a ? 1 : -1; S.anim = {a, b, ms, t0, done}; }
function frame(now){ if(!S) return; S.raf = requestAnimationFrame(frame);
  if(S.holdK != null){ morph(S.holdK); camAt(S.holdK); S.rd.render(S.sc, S.cam); return; }   /* look tests: hold the morph half way */
  if(S.anim){ const A = S.anim, f = Math.min(1, (now - A.t0) / A.ms), e = ease(f), k = A.a + (A.b - A.a) * e; morph(k); if(f >= 1){ S.anim = null; if(A.done) A.done(); if(!S) return; } }
  if(S.spin){ const A = S.spin, f = Math.min(1, (now - A.t0) / A.ms), e = ease(f); S.grp.rotation.y = A.y0 + (A.y1 - A.y0) * e; S.grp.rotation.x = A.x0 + (A.x1 - A.x0) * e; if(f >= 1){ S.spin = null; if(A.done) A.done(); if(!S) return; } }
  else if(!S.anim && S.k >= 1 && !S.drag) { S.grp.rotation.y += S.vy || 0; S.vy = (S.vy || 0) * 0.95; }
  if(!S.spin && (S.anim || S.k < 1)) camAt(S.k); else { const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect); S.cam.position.set(0, 0, 1.32 / Math.sin(Math.min(vf, hf) / 2)); S.cam.lookAt(0, 0, 0); }
  // glints + pins follow the morph
  const mv = (S.o.movers && S.o.movers()) || [], pn = (S.o.pins && S.o.pins()) || [];
  while(S.glints.length < mv.length){ const m = new T.Mesh(S.gGeo, S.gMat), h = new T.Mesh(S.gGeo, S.gInk); h.scale.setScalar(1.35); m.add(h); S.grp.add(m); S.glints.push(m); }
  S.glints.forEach((m, i) => { m.visible = i < mv.length; if(m.visible){ place(m, mv[i].lat, mv[i].lon, 1.01); m.scale.setScalar(1 + 0.35 * Math.sin(now / 160 + i)); } });
  while(S.pins.length < pn.length){ const m = new T.Mesh(S.pGeo, S.pMat); S.grp.add(m); S.pins.push(m); }
  S.pins.forEach((m, i) => { m.visible = i < pn.length; if(m.visible) place(m, pn[i].lat, pn[i].lon, 1.008); });
  if(S.moon){ const a = now / 3200, q = Math.max(0, Math.min(1, (S.k - 0.55) / 0.45)); S.moon.visible = q > 0.01; S.moon.scale.setScalar(q);   /* 🚀 the moon circles (tilted orbit), the base side always faces you */
    const tall = S.cam.aspect < 1, rx = tall ? 0.92 : 1.2; S.moon.position.set(Math.sin(a) * rx, (tall ? 0.62 : 0.34) + Math.cos(a) * (tall ? 0.22 : 0.3), Math.cos(a) * rx);   /* a tall phone: a narrower orbit, higher up */ S.moon.rotation.y = -Math.PI / 2; }
  if(S.sel.visible){ place(S.sel, S.sel.userData.lat, S.sel.userData.lon, 1.012); S.sel.lookAt(S.sel.position.clone().multiplyScalar(2)); S.sel.scale.setScalar(1 + 0.12 * Math.sin(now / 140)); }
  S.rd.render(S.sc, S.cam); }
/* the point that faces the camera now → lat / lon */
function front(){ const v = new T.Vector3(0, 0, 1).applyQuaternion(S.grp.quaternion.clone().invert()); const lat = Math.asin(Math.max(-1, Math.min(1, v.y))) / D2R, lr = Math.atan2(v.x, v.z) / D2R;
  return {lat: Math.max(-80, Math.min(80, lat)), lon: S.E.wrapLon(S.cLon + lr)}; }
function pickAt(cx, cy){ const r = S.cv.getBoundingClientRect(), ray = new T.Raycaster(), m = new T.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  ray.setFromCamera(m, S.cam); const hit = ray.intersectObject(S.mesh, false)[0]; if(!hit) return null;
  const v = S.grp.worldToLocal(hit.point.clone()).normalize(); return {lat: Math.asin(v.y) / D2R, lon: S.E.wrapLon(S.cLon + Math.atan2(v.x, v.z) / D2R)}; }
/* fly there: spin the spot to the front, then uncurl into the flat chart centred on it */
function close(lat, lon){ if(!S || S.closing) return; S.closing = true; const f = lat == null ? front() : {lat, lon};
  const go = () => { S.cLon = f.lon; S.cLat = Math.max(-60, Math.min(60, f.lat)); setUV(); S.grp.rotation.set(S.cLat * D2R, 0, 0); S.sel.visible = false;
    tween(1, 0, 560, () => { const cb = S.o.onClose; dispose(); if(cb) cb(f.lat, f.lon); }); };
  if(lat == null) return go();
  // spin to the picked spot first (the ring marks it), then uncurl
  S.sel.visible = true; S.sel.userData = {lat, lon};
  const lr = S.E.wrapLon(lon - S.cLon) * D2R; let y1 = -lr, y0 = S.grp.rotation.y; while(y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while(y1 - y0 < -Math.PI) y1 += 2 * Math.PI;
  S.spin = {t0: performance.now(), ms: 420, y0, y1, x0: S.grp.rotation.x, x1: Math.max(-60, Math.min(60, lat)) * D2R, done: () => setTimeout(() => { S.grp.rotation.y = y1; go(); }, 160)}; }
function input(){ const cv = S.cv;
  cv.addEventListener('pointerdown', e => { S.ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY}); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    if(S.ptrs.size === 1){ S.drag = {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), moved: 0}; } else { S.drag = null; S.pinch0 = dist(); } });
  cv.addEventListener('pointermove', e => { if(!S || !S.ptrs.has(e.pointerId)) return; S.ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if(S.ptrs.size >= 2 && S.pinch0){ if(dist() > S.pinch0 * 1.25 && S.k >= 1 && !S.anim) close(); return; }
    const d = S.drag; if(!d || S.anim || S.spin || S.k < 1) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    S.grp.rotation.y += dx * 0.006; S.vy = dx * 0.0025; S.grp.rotation.x = Math.max(-1.2, Math.min(1.2, S.grp.rotation.x + dy * 0.006)); });
  const up = e => { if(!S) return; const d = S.drag; S.ptrs.delete(e.pointerId); if(S.ptrs.size < 2) S.pinch0 = 0;
    if(d && d.moved < 8 && performance.now() - d.t < 450 && S.k >= 1 && !S.anim && !S.spin && moonAt(e.clientX, e.clientY)){ moonNote(); S.drag = null; return; }   /* 🚀 tap the moon = its note */
    if(d && d.moved < 8 && performance.now() - d.t < 450 && S.k >= 1 && !S.anim && !S.spin){ const p = pickAt(e.clientX, e.clientY); if(p){ if(S.o.onPick) S.o.onPick(p.lat, p.lon); close(p.lat, p.lon); } }
    S.drag = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if(e.deltaY < 0 && S.k >= 1 && !S.anim) close(); }, {passive: false}); }
function moonAt(cx, cy){ if(!S.moon || !S.moon.visible) return false; const r = S.cv.getBoundingClientRect(), ray = new T.Raycaster(), m = new T.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  ray.setFromCamera(m, S.cam); return !!ray.intersectObject(S.moon, false)[0]; }
function moonNote(){ const N = S.o.moon.note || {}; S.cap.innerHTML = '<b>' + (N.n || '🚀 Moon Base') + '</b> — ' + (N.fact || '') + (N.mira ? '<br><i>“' + N.mira + '”</i>' : ''); S.cap.classList.add('moon'); }
function dist(){ const a = [...S.ptrs.values()]; return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
function dispose(){ if(!S) return; cancelAnimationFrame(S.raf); if(S.ro) S.ro.disconnect(); try{ S.geo.dispose(); S.tex.dispose(); S.gGeo.dispose(); S.pGeo.dispose(); if(S.moon){ S.moon.userData.mt.dispose(); S.moon.userData.mg.dispose(); } S.rd.dispose(); }catch(e){}
  S.cv.remove(); S.cap.remove(); S = null; }
window.GridronePlanet = {open, close, isOpen, state, hold: k => { if(S){ S.holdK = k == null ? null : k; } }, front: () => S && front(), pickAt: (x, y) => S && pickAt(x, y), moon: () => S && S.moon ? {on: S.moon.visible, at: (v => { S.moon.updateMatrixWorld(); v = S.moon.getWorldPosition(new T.Vector3()).project(S.cam); const r = S.cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; })()} : null,
  moonTap: () => S && S.moon && (moonNote(), true), SEL, VERSION: 'gd-r4b'};
})();
