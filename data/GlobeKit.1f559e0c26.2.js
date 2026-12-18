
(function(){
/* 🌐 planet maths — COPIED byte for byte from GridroneEngine (flat chart, Places, Earth still call the engine copy; CI compares both) */
const r1 = v => Math.round(v * 1e6) / 1e6;
function wrapLon(lon){ let x = ((lon + 180) % 360 + 360) % 360 - 180; if(x === -180) x = 180; return r1(x); }
const D2R = Math.PI / 180;
function toSphere(lat, lonRel, r){ const p = lat * D2R, l = lonRel * D2R; return {x: r * Math.cos(p) * Math.sin(l), y: r * Math.sin(p), z: r * Math.cos(p) * Math.cos(l)}; }
function toFlat(lat, lonRel, s, r){ return {x: lonRel * s, y: lat * s, z: r}; }
function morph(lat, lonRel, k, r, s){ const a = toFlat(lat, lonRel, s, r), b = toSphere(lat, lonRel, r), e = k < 0 ? 0 : k > 1 ? 1 : k;
  return {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e}; }
/* end of the engine copy */
const R = 1, SP = Math.PI / 180;   /* the flat chart unrolls the globe exactly: 1° = π/180 world units */
const SEL = '#8b5cf6', INK = '#2b2116', VERSION = 'gk-0b2';
let T = null, S = null, opening = null;
function load(){ return T ? Promise.resolve(T) : import('three').then(m => (T = m)); }
function hasGL(){ try{ const c = document.createElement('canvas'), gl = window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'));
  if(gl && gl.getExtension){ const x = gl.getExtension('WEBGL_lose_context'); if(x) x.loseContext(); } return !!gl; }catch(e){ return false; } }   /* give the test context back at once */
function isOpen(){ return !!S; }
function state(){ return S ? {k: S.k, dir: S.dir, rotX: S.grp.rotation.x, rotY: S.grp.rotation.y, cLat: S.cLat, cLon: S.cLon, busy: !!(S.anim || S.spin), glints: S.glints.filter(m => m.visible).length,
  pins: S.pins.filter(m => m.visible).length, sel: !!(S.sel.visible || (S.out && S.out.on))} : null; }
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function open(o){
  if(S) return Promise.resolve(S.g);
  if(opening) return opening;   /* a second open() while three.js still loads = the same globe */
  if(!o || !o.host || !o.tex || !hasGL()) return Promise.resolve(null);   /* no WebGL → the caller keeps its flat map */
  return (opening = load().then(() => { opening = null; if(S) return S.g; try{ build(o); }catch(e){ console.warn('GlobeKit', e); dispose(); return null; }
    if(o.start === 'globe') return S.g;
    return new Promise(res => { S.onOpen = res; tween(0, 1, 620, () => { const r = S.onOpen; S.onOpen = null; if(r) r(S.g); }); }); }, () => (opening = null))); }
function build(o){ const host = o.host, cv = document.createElement('canvas'); cv.className = o.cls || 'gk-globe';
  const rd = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true});   /* the canvas joins the host only once the globe is whole (a failed build leaves nothing over the flat map) */
  try{ build2(o, host, cv, rd); }catch(e){ if(!S){ try{ rd.dispose(); rd.forceContextLoss && rd.forceContextLoss(); }catch(x){} cv.remove && cv.remove(); } throw e; } }
function build2(o, host, cv, rd){ rd.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, 0.01, 60);
  // the sheet: a lat × lon grid whose points morph flat ↔ sphere (lonRel = longitude from the view's centre, so the seam stays behind the globe)
  const NX = 144, NY = 72, LAT = clamp(o.latMax || 84, 10, 90), n = (NX + 1) * (NY + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), LL = new Float32Array(n * 2), idx = [];
  for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){ const k = j * (NX + 1) + i; LL[k * 2] = -LAT + 2 * LAT * j / NY; LL[k * 2 + 1] = -180 + 360 * i / NX; }
  for(let j = 0; j < NY; j++) for(let i = 0; i < NX; i++){ const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const grp = new T.Group(); sc.add(grp);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({})); grp.add(mesh);
  const hull = new T.Mesh(geo, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); hull.scale.setScalar(1.011); grp.add(hull);   /* ✏️ the THIN outline (3DKit look rule) */
  // ✨ glints, 📍 pins, 🎯 the selection ring (thick line, pulse)
  const gGeo = new T.SphereGeometry(0.016, 12, 8), gMat = new T.MeshBasicMaterial({color: '#fff3a0'}), gInk = new T.MeshBasicMaterial({color: INK, side: T.BackSide});
  const pGeo = new T.SphereGeometry(0.013, 10, 6);
  const sel = new T.Mesh(new T.TorusGeometry(0.075, 0.0095, 8, 40), new T.MeshBasicMaterial({color: o.sel || SEL})); sel.visible = false; grp.add(sel);
  let moon = null; if(o.moon && o.moon.tex){ const mt = new T.CanvasTexture(o.moon.tex(256, 128)); mt.colorSpace = T.SRGBColorSpace; const mg = new T.SphereGeometry(0.15, 32, 16);   /* 🚀 a little moon (Gridrone gd-r4b) */
    moon = new T.Mesh(mg, new T.MeshBasicMaterial({map: mt})); const mh = new T.Mesh(mg, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); mh.scale.setScalar(1.06); moon.add(mh); moon.userData = {mt, mg}; moon.visible = false; sc.add(moon); }
  const start = o.start === 'globe' ? 1 : 0;
  S = {o, cv, cap: null, rd, sc, cam, tex: null, geo, grp, mesh, hull, pos, uv, LL, n, k: start, dir: 1, cLat: o.cLat || 0, cLon: wrapLon(o.cLon || 0), span: Math.max(20, o.span || 60), zoom: clamp(o.zoom || 1, 0.5, 6),
    glints: [], pins: [], pinMat: new Map(), gGeo, gMat, gInk, pGeo, sel, anim: null, spin: null, raf: 0, drag: null, ptrs: new Map(), pinch0: 0, moon};
  host.appendChild(cv); S.g = handle(); setTex(o.tex); caption(o.caption, o.capClass);
  setUV(); morph_(start); if(start) S.grp.rotation.x = S.cLat * D2R; size(); if(start) camGlobe(); else camAt(0); S.cam.updateMatrixWorld();   /* pick / screenOf work before the first frame */ requestAnimationFrame(() => S && cv.classList.add('on'));
  S.ro = window.ResizeObserver ? new ResizeObserver(size) : null; if(S.ro) S.ro.observe(host);
  input(); S.raf = requestAnimationFrame(frame); }
function handle(){ return {spinTo, select, setTex, caption, close, dispose, zoom: z => { if(S){ S.zoom = clamp(z || 1, 0.5, 6); if(S.k >= 1 && !S.spin) camGlobe(); } }, get k(){ return S ? S.k : 0; }}; }
/* the texture: the game's own picture (+ the kit's lat / lon lines on a copy, when asked) */
function setTex(c){ if(!S || !c) return; let src = c; const L = S.o.lines;
  if(L){ const w = c.width, h = c.height, cp = S.lineCv && S.lineCv.width === w && S.lineCv.height === h ? S.lineCv : document.createElement('canvas'); cp.width = w; cp.height = h; S.lineCv = cp;
    const x = cp.getContext('2d'), ev = L.every || 15, lw = (L.width || 1) * Math.max(1, w / 1024); x.clearRect(0, 0, w, h); x.drawImage(c, 0, 0); x.strokeStyle = L.color || 'rgba(43,33,22,.42)';
    for(let la = -90 + ev; la < 90; la += ev){ const y = (90 - la) / 180 * h, eq = la === 0 && L.equator !== false; x.lineWidth = eq ? lw * 2.2 : lw; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.lineWidth = lw; for(let lo = -180; lo < 180; lo += ev){ const X = (lo + 180) / 360 * w; x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); }
    src = cp; }
  if(S.tex && S.tex.image === src){ S.tex.needsUpdate = true; return; }
  if(S.tex) S.tex.dispose();
  const tex = new T.CanvasTexture(src); tex.wrapS = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; S.tex = tex; S.mesh.material.map = tex; S.mesh.material.needsUpdate = true; }
function caption(h, cls){ if(!S) return; if(h == null || h === ''){ if(S.cap){ S.cap.remove(); S.cap = null; } return; }
  if(!S.cap){ S.cap = document.createElement('div'); S.o.host.appendChild(S.cap); }
  S.cap.className = cls || S.o.capClass || 'gk-cap'; if(typeof h === 'string') S.cap.innerHTML = h; else { S.cap.textContent = ''; S.cap.appendChild(h); } }
function setUV(){ for(let k = 0; k < S.n; k++){ S.uv[k * 2] = (S.cLon + S.LL[k * 2 + 1] + 180) / 360; S.uv[k * 2 + 1] = (S.LL[k * 2] + 90) / 180; } S.geo.attributes.uv.needsUpdate = true; }
function place(obj, lat, lon, lift){ const p = morph(lat, wrapLon(lon - S.cLon), S.k, R * (lift || 1), SP); obj.position.set(p.x, p.y, p.z); }
function morph_(k){ S.k = k; for(let i = 0; i < S.n; i++){ const p = morph(S.LL[i * 2], S.LL[i * 2 + 1], k, R, SP); S.pos[i * 3] = p.x; S.pos[i * 3 + 1] = p.y; S.pos[i * 3 + 2] = p.z; }
  S.geo.attributes.position.needsUpdate = true; S.geo.computeBoundingSphere(); }
function size(){ if(!S) return; const r = S.o.host.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height); S.rd.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); S.w = w; S.h = h; }
/* camera: k 0 = the flat chart exactly as the 2D view showed it (same span, same centre) → k 1 = the whole globe in view */
function camAt(e){ const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect), d0 = (S.span * SP / 2) / Math.tan(hf / 2), d1 = dGlobe(vf, hf);
  S.cam.position.set(0, (1 - e) * S.cLat * SP, R + d0 + (d1 - R - d0) * e); S.cam.lookAt(0, (1 - e) * S.cLat * SP, 0); S.grp.rotation.x = e * S.cLat * D2R; }
function dGlobe(vf, hf){ return R + (1.32 / Math.sin(Math.min(vf, hf) / 2) - R) / (S.zoom || 1); }   /* zoom 1 = the whole globe in view; 2 = twice as close */
function camGlobe(){ const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect); S.cam.position.set(0, 0, dGlobe(vf, hf)); S.cam.lookAt(0, 0, 0); }
function tween(a, b, ms, done){ const t0 = performance.now(); S.dir = b > a ? 1 : -1; S.anim = {a, b, ms, t0, done}; }
function frame(now){ if(!S) return; S.raf = requestAnimationFrame(frame);
  if(S.holdK != null){ morph_(S.holdK); camAt(S.holdK); S.rd.render(S.sc, S.cam); return; }   /* look tests: hold the morph half way */
  if(S.anim){ const A = S.anim, f = A.ms > 0 ? clamp((now - A.t0) / A.ms, 0, 1) : 1, e = ease(f), k = A.a + (A.b - A.a) * e; morph_(k); if(f >= 1){ S.anim = null; if(A.done) A.done(); if(!S) return; } }
  if(S.spin){ const A = S.spin, f = A.ms > 0 ? clamp((now - A.t0) / A.ms, 0, 1) : 1, e = ease(f); S.grp.rotation.y = A.y0 + (A.y1 - A.y0) * e; S.grp.rotation.x = A.x0 + (A.x1 - A.x0) * e; if(f >= 1){ S.spin = null; if(A.done) A.done(); if(!S) return; } }
  else if(!S.anim && S.k >= 1 && !S.drag) { S.grp.rotation.y += S.vy || 0; S.vy = (S.vy || 0) * 0.95; }
  if(!S.spin && (S.anim || S.k < 1)) camAt(S.k); else camGlobe();
  // glints + pins follow the morph
  const mv = (S.o.movers && S.o.movers()) || [], pn = (S.o.pins && S.o.pins()) || [];
  while(S.glints.length < mv.length){ const m = new T.Mesh(S.gGeo, S.gMat), h = new T.Mesh(S.gGeo, S.gInk); h.scale.setScalar(1.35); m.add(h); S.grp.add(m); S.glints.push(m); }
  S.glints.forEach((m, i) => { m.visible = i < mv.length; if(m.visible){ place(m, mv[i].lat, mv[i].lon, 1.01); m.scale.setScalar(1 + 0.35 * Math.sin(now / 160 + i)); } });
  while(S.pins.length < pn.length){ const m = new T.Mesh(S.pGeo, pinMat('#e0483e')); S.grp.add(m); S.pins.push(m); }
  S.pins.forEach((m, i) => { m.visible = i < pn.length; if(!m.visible) return; const p = pn[i]; place(m, p.lat, p.lon, 1.008); m.material = pinMat(p.color || '#e0483e'); m.scale.setScalar(p.size || 1); m.userData = p; });
  if(S.moon){ const a = now / 3200, q = clamp((S.k - 0.55) / 0.45, 0, 1); S.moon.visible = q > 0.01; S.moon.scale.setScalar(q);   /* 🚀 the moon circles (tilted orbit), from k 0.55 */
    const tall = S.cam.aspect < 1, rx = tall ? 0.92 : 1.2; S.moon.position.set(Math.sin(a) * rx, (tall ? 0.62 : 0.34) + Math.cos(a) * (tall ? 0.22 : 0.3), Math.cos(a) * rx);   /* a tall phone: a narrower orbit, higher up */ S.moon.rotation.y = -Math.PI / 2; }
  if(S.out && S.out.on) outline(now);
  if(S.sel.visible){ place(S.sel, S.sel.userData.lat, S.sel.userData.lon, 1.012); S.sel.lookAt(S.sel.position.clone().multiplyScalar(2)); S.sel.scale.setScalar(1 + 0.12 * Math.sin(now / 140)); }
  S.rd.render(S.sc, S.cam); }
function pinMat(c){ let m = S.pinMat.get(c); if(!m){ m = new T.MeshBasicMaterial({color: c}); S.pinMat.set(c, m); } return m; }
/* the point that faces the camera now → lat / lon */
function front(){ if(S.k < 1) return {lat: clamp(S.cLat, -80, 80), lon: S.cLon};   /* flat or curling: the camera looks at the view's centre */
  const v = new T.Vector3(0, 0, 1).applyQuaternion(S.grp.quaternion.clone().invert()); const lat = Math.asin(clamp(v.y, -1, 1)) / D2R, lr = Math.atan2(v.x, v.z) / D2R;
  return {lat: clamp(lat, -80, 80), lon: wrapLon(S.cLon + lr)}; }
function ndc(cx, cy){ const r = S.cv.getBoundingClientRect(); return new T.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); }
/* screen point → lat / lon on the sheet (flat or curled); the flat chart clamps lat to ±80 */
function pickAt(cx, cy){ const ray = new T.Raycaster(); S.grp.updateMatrixWorld(); ray.setFromCamera(ndc(cx, cy), S.cam); const hit = ray.intersectObject(S.mesh, false)[0]; if(!hit) return null;
  const q = S.grp.worldToLocal(hit.point.clone());
  if(S.k <= 0){ return {lat: clamp(q.y / SP, -80, 80), lon: wrapLon(S.cLon + q.x / SP)}; }
  if(S.k < 1){ const a = hit.uv; if(a) return {lat: clamp(a.y * 180 - 90, -80, 80), lon: wrapLon(a.x * 360 - 180)}; }
  const v = q.normalize(); return {lat: Math.asin(clamp(v.y, -1, 1)) / D2R, lon: wrapLon(S.cLon + Math.atan2(v.x, v.z) / D2R)}; }
/* lat / lon → screen point {x, y, front} (front = on the side you can see) */
function screenOf(lat, lon){ S.grp.updateMatrixWorld(); const p = morph(lat, wrapLon(lon - S.cLon), S.k, R, SP), v = new T.Vector3(p.x, p.y, p.z), n = v.clone();
  S.grp.localToWorld(v); const camDir = S.cam.position.clone().sub(v), up = S.k >= 1 ? n.applyQuaternion(S.grp.quaternion).dot(camDir) > 0 : true;
  v.project(S.cam); const r = S.cv.getBoundingClientRect(); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, front: up}; }
function pinAt(cx, cy){ const pn = (S.o.pins && S.o.pins()) || []; let best = null, bd = 1e9;
  for(const p of pn){ const s = screenOf(p.lat, p.lon); if(!s.front) continue; const d = Math.hypot(s.x - cx, s.y - cy); if(d < 18 * (p.size || 1) && d < bd){ bd = d; best = p; } } return best; }
function spinTo(lat, lon, ms, own){ return new Promise(res => { if(!S || (S.closing && !own)) return res();   /* closing: the close's own spin wins */
  if(S.spin && S.spin.done) S.spin.done();   /* a new spin settles the old one's promise */
  const lr = wrapLon(lon - S.cLon) * D2R; let y1 = -lr, y0 = S.grp.rotation.y;
  while(y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while(y1 - y0 < -Math.PI) y1 += 2 * Math.PI;
  S.spin = {t0: performance.now(), ms: ms == null ? 420 : ms, y0, y1, x0: S.grp.rotation.x, x1: clamp(lat, -60, 60) * D2R, done: () => res()}; S.vy = 0; }); }
function select(lat, lon){ if(!S) return; if(S.out) S.out.on = S.out.a.visible = S.out.b.visible = false;
  if(lat == null){ S.sel.visible = false; return; }
  if(typeof lat === 'object'){ const o = lat; if(o.rings && o.rings.length){ S.sel.visible = false; outlineSet(o); return; } lat = o.lat; lon = o.lon; }
  S.sel.visible = true; S.sel.userData = {lat, lon}; }
/* 🎯 gk-0b2 (Aowu 09:33 "the purple pick line should follow the country line"): select({rings: [[[lat, lon] …] …], width}) = the THICK selection line along a border
   (a ribbon lying on the globe: ink under, sel colour on top, the same pulse as the ring). Points are thinned to ≤ 1° steps so the line hugs the curve. */
function outlineSet(o){ const L = [];
  for(const r of o.rings){ if(!r || r.length < 2) continue; const q = [];
    for(let i = 0; i < r.length; i++){ const a = r[i], b = r[(i + 1) % r.length], dLa = b[0] - a[0], dLo = wrapLon(b[1] - a[1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(dLa), Math.abs(dLo)))); for(let j = 0; j < n; j++) q.push([a[0] + dLa * j / n, a[1] + dLo * j / n]); }
    L.push(q); }
  const N = L.reduce((t, q) => t + q.length, 0); if(!N) return;
  if(!S.out){ const mk = (c, z) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color: c, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: z, polygonOffsetUnits: z})); m.frustumCulled = false; S.grp.add(m); return m; };
    S.out = {a: mk(INK, -1), b: mk(S.o.sel || SEL, -2)}; }
  const idx = []; let base = 0; for(const q of L){ const n = q.length; for(let i = 0; i < n; i++){ const j = (i + 1) % n, a = (base + i) * 2, b = (base + j) * 2; idx.push(a, a + 1, b + 1, a, b + 1, b); } base += n; }
  for(const m of [S.out.a, S.out.b]){ m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); m.geometry.setIndex(idx); m.visible = true; }
  S.out.b.material.color.set(o.color || S.o.sel || SEL); Object.assign(S.out, {L, N, w: o.width || 0.004, on: true}); outline(performance.now()); }
function outline(now){ const O = S.out, w = O.w / Math.sqrt(S.zoom || 1) * (1 + 0.12 * Math.sin(now / 140));   /* zoomed in: a bit thinner, so it stays a line on screen */
  [[O.a, 1.005, w * 1.7], [O.b, 1.007, w]].forEach(([m, lift, wd]) => { const P = m.geometry.attributes.position.array; let v = 0;
    for(const q of O.L){ const n = q.length, pt = q.map(([la, lo]) => morph(la, wrapLon(lo - S.cLon), S.k, R * lift, SP));
      for(let i = 0; i < n; i++){ const p = pt[i], a = pt[(i - 1 + n) % n], b = pt[(i + 1) % n], la = q[i][0], lo = q[i][1];
        const u = morph(la, wrapLon(lo - S.cLon), S.k, R * (lift + 0.01), SP), nx = u.x - p.x, ny = u.y - p.y, nz = u.z - p.z, tx = b.x - a.x, ty = b.y - a.y, tz = b.z - a.z;
        let sx = ny * tz - nz * ty, sy = nz * tx - nx * tz, sz = nx * ty - ny * tx; const sl = Math.hypot(sx, sy, sz) || 1; sx *= wd / 2 / sl; sy *= wd / 2 / sl; sz *= wd / 2 / sl;
        P[v++] = p.x + sx; P[v++] = p.y + sy; P[v++] = p.z + sz; P[v++] = p.x - sx; P[v++] = p.y - sy; P[v++] = p.z - sz; } }
    m.geometry.attributes.position.needsUpdate = true; }); }
/* fly there: spin the spot to the front (the ring marks it), then uncurl into the flat chart centred on it → onClose */
function close(lat, lon){ if(!S || S.closing) return; S.closing = true; const f = lat == null ? front() : {lat, lon};
  const go = () => { if(!S) return; S.cLon = f.lon; S.cLat = clamp(f.lat, -60, 60); setUV(); S.grp.rotation.set(S.cLat * D2R, 0, 0); S.sel.visible = false; if(S.out) S.out.on = S.out.a.visible = S.out.b.visible = false;
    tween(S.k, 0, 560, () => { const cb = S.o.onClose; dispose(); if(cb) cb(f.lat, f.lon); }); };
  if(lat == null) return go();
  select(lat, lon); spinTo(lat, lon, 420, true).then(() => setTimeout(() => { go(); }, 160)); }
function input(){ const cv = S.cv;
  cv.addEventListener('pointerdown', e => { S.ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY}); try{ cv.setPointerCapture(e.pointerId); }catch(x){}
    if(S.ptrs.size === 1){ S.drag = {x: e.clientX, y: e.clientY, t: performance.now(), moved: 0}; } else { S.drag = null; S.pinch0 = dist(); } });
  cv.addEventListener('pointermove', e => { if(!S || !S.ptrs.has(e.pointerId)) return; S.ptrs.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if(S.ptrs.size >= 2 && S.pinch0){ if(dist() > S.pinch0 * 1.25 && S.k >= 1 && !S.anim && !S.closing && S.o.onZoomIn){ S.pinch0 = 0; S.o.onZoomIn(); } return; }
    const d = S.drag; if(!d || S.anim || S.spin || S.k < 1) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    S.grp.rotation.y += dx * 0.006; S.vy = dx * 0.0025; S.grp.rotation.x = clamp(S.grp.rotation.x + dy * 0.006, -1.2, 1.2); });
  const up = e => { if(!S) return; const d = S.drag; S.ptrs.delete(e.pointerId); if(S.ptrs.size < 2) S.pinch0 = 0; S.drag = null;
    if(!(d && d.moved < 8 && performance.now() - d.t < 450 && S.k >= 1 && !S.anim && !S.spin && !S.closing)) return;
    if(moonAt(e.clientX, e.clientY)){ moonTap(); return; }   /* 🚀 tap the moon */
    const pin = S.o.pinTap === false ? null : pinAt(e.clientX, e.clientY), p = pin ? {lat: pin.lat, lon: pin.lon} : pickAt(e.clientX, e.clientY);
    if(p && S.o.onTap) S.o.onTap(p.lat, p.lon, pin || undefined); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if(e.deltaY < 0 && S.k >= 1 && !S.anim && !S.closing && S.o.onZoomIn) S.o.onZoomIn(); }, {passive: false}); }
function moonAt(cx, cy){ if(!S.moon || !S.moon.visible) return false; const ray = new T.Raycaster(); ray.setFromCamera(ndc(cx, cy), S.cam); return !!ray.intersectObject(S.moon, false)[0]; }
function moonTap(){ if(!S || !S.moon) return false; if(S.o.moon.onTap) S.o.moon.onTap(); return true; }
function moonPos(){ if(!S || !S.moon) return null; S.moon.updateMatrixWorld(); const v = S.moon.getWorldPosition(new T.Vector3()).project(S.cam), r = S.cv.getBoundingClientRect();
  return {on: S.moon.visible, at: [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]}; }
function dist(){ const a = [...S.ptrs.values()]; return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
function dispose(){ if(!S) return; const Z = S; S = null; cancelAnimationFrame(Z.raf); if(Z.ro) Z.ro.disconnect();
  try{ Z.geo.dispose(); if(Z.tex) Z.tex.dispose(); Z.gGeo.dispose(); Z.pGeo.dispose(); Z.pinMat.forEach(m => m.dispose()); [Z.mesh, Z.hull, Z.sel].forEach(m => m.material.dispose()); Z.sel.geometry.dispose(); Z.gMat.dispose(); if(Z.out) [Z.out.a, Z.out.b].forEach(m => { m.geometry.dispose(); m.material.dispose(); }); Z.gInk.dispose();
    if(Z.moon){ Z.moon.userData.mt.dispose(); Z.moon.userData.mg.dispose(); Z.moon.material.dispose(); } Z.rd.dispose(); if(Z.rd.forceContextLoss) Z.rd.forceContextLoss(); }catch(e){}
  Z.cv.remove(); if(Z.cap) Z.cap.remove();
  if(Z.onOpen) Z.onOpen(null); if(Z.spin && Z.spin.done) Z.spin.done(); }   /* nobody waits for ever: open() → null, spinTo() settles */
window.GlobeKit = {open, isOpen, state, close: (lat, lon) => close(lat, lon), dispose, hold: k => { if(S){ S.holdK = k == null ? null : k; } }, front: () => S && front(), pickAt: (x, y) => S && pickAt(x, y),
  screenOf: (lat, lon) => S && screenOf(lat, lon), spinTo: (lat, lon, ms) => spinTo(lat, lon, ms), select: (lat, lon) => select(lat, lon), moonPos, moonTap: () => !!(S && moonTap()),
  wrapLon, toSphere, toFlat, morph, SEL, VERSION,
  _three: m => { T = m; }, _S: () => S};   /* tests only (tests/globekit.test.mjs): a three module with a fake renderer + the live state */
})();
