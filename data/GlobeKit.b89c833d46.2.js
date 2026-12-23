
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
const SEL = '#8b5cf6', INK = '#2b2116', VERSION = 'gk-1r';
let T = null, S = null, opening = null, ZAX = null;
function load(){ return T ? Promise.resolve(T) : import('three').then(m => { T = m; ZAX = new T.Vector3(0, 0, 1); return T; }); }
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
  const RL = o.relief && o.relief.height ? o.relief : null, NX = RL ? clamp(Math.round((RL.detail || 512) / 4) * 4, 144, 1024) : 144, NY = NX / 2, LAT = RL ? 90 : clamp(o.latMax || 84, 10, 90), n = (NX + 1) * (NY + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), LL = new Float32Array(n * 2), idx = [];
  for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){ const k = j * (NX + 1) + i; LL[k * 2] = -LAT + 2 * LAT * j / NY; LL[k * 2 + 1] = -180 + 360 * i / NX; }
  for(let j = 0; j < NY; j++) for(let i = 0; i < NX; i++){ const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const grp = new T.Group(); sc.add(grp);
  const RF = RL ? reliefMake(RL, geo, NX, NY, n, sc, grp) : null;   /* ⛰️ relief: real bumps, lit (nothing changes without it) */
  const mesh = new T.Mesh(geo, RF ? RF.mat : new T.MeshBasicMaterial({})); grp.add(mesh);
  const hull = new T.Mesh(geo, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); hull.scale.setScalar(1.011); grp.add(hull); if(RF) RF.hull(hull);   /* ✏️ the THIN outline (3DKit look rule) */
  // ✨ glints, 📍 pins, 🎯 the selection ring (thick line, pulse)
  const gGeo = new T.SphereGeometry(0.016, 12, 8), gMat = new T.MeshBasicMaterial({color: '#fff3a0'}), gInk = new T.MeshBasicMaterial({color: INK, side: T.BackSide});
  const pGeo = new T.SphereGeometry(0.013, 10, 6);
  const sel = new T.Mesh(new T.TorusGeometry(0.075, 0.0095, 8, 40), new T.MeshBasicMaterial({color: o.sel || SEL})); sel.visible = false; grp.add(sel);
  let moon = null; if(o.moon && o.moon.tex){ const mt = new T.CanvasTexture(o.moon.tex(256, 128)); mt.colorSpace = T.SRGBColorSpace; const mg = new T.SphereGeometry(0.15, 32, 16);   /* 🚀 a little moon (Gridrone gd-r4b) */
    moon = new T.Mesh(mg, new T.MeshBasicMaterial({map: mt})); const mh = new T.Mesh(mg, new T.MeshBasicMaterial({color: INK, side: T.BackSide})); mh.scale.setScalar(1.06); moon.add(mh); moon.userData = {mt, mg}; moon.visible = false; sc.add(moon); }
  const start = o.start === 'globe' ? 1 : 0;
  S = {o, cv, cap: null, rd, sc, cam, tex: null, geo, grp, mesh, hull, pos, uv, LL, n, k: start, dir: 1, cLat: o.cLat || 0, cLon: wrapLon(o.cLon || 0), span: Math.max(20, o.span || 60), zoom: clamp(o.zoom || 1, 0.5, 6),
    rf: RF, glints: [], pins: [], pinMat: new Map(), gGeo, gMat, gInk, pGeo, sel, anim: null, spin: null, raf: 0, drag: null, ptrs: new Map(), pinch0: 0, moon};
  if(o.scene) S.extra = o.scene(T, sc, {cam, grp, rd}) || null;   /* 🧩 the game's own things around the globe (stand, table …) */
  host.appendChild(cv); S.g = handle(); setTex(o.tex); caption(o.caption, o.capClass);
  setUV(); morph_(start); if(start) S.grp.rotation.x = S.cLat * D2R; size(); if(start) camGlobe(); else camAt(0); S.cam.updateMatrixWorld();   /* pick / screenOf work before the first frame */ requestAnimationFrame(() => S && cv.classList.add('on'));
  S.ro = window.ResizeObserver ? new ResizeObserver(size) : null; if(S.ro) S.ro.observe(host);
  input(); S.raf = requestAnimationFrame(frame); }
/* a pause also stops the clocks of a running spin / morph: it goes on where it was (a spin asked for DURING the pause starts at the end of it) */
function pause(on){ if(!S || !!on === !!S.paused) return; const n = performance.now(); S.paused = !!on; if(on){ S.p0 = n; return; } for(const A of [S.spin, S.anim]) if(A) A.t0 += n - Math.max(A.t0, S.p0); }
function handle(){ return {spinTo, select, setTex, caption, close, dispose, relief: q => S && S.rf && S.rf.set(q), pause, info: () => S ? {tri: S.rd.info.render.triangles, calls: S.rd.info.render.calls, prog: S.rd.info.programs.length} : null, zoom: z => { if(S){ S.zoom = clamp(z || 1, 0.5, 6); if(S.k >= 1 && !S.spin) camGlobe(); } }, get k(){ return S ? S.k : 0; }}; }
/* ⛰️ relief (Globearth ge-look1): o.relief = {height: (lat, lon) → metres (− = sea floor), detail (grid columns, 512 = 262k △), exaggerate (30), sea: 'water' | 'floor' | 'flat', bump: canvas (fine grey bumps) | null}
   Heights are read ONCE; the shape + clean normals are worked out here (never from a zero-length edge → no broken pixels, no black squares). */
function reliefMake(RL, geo, NX, NY, n, sc, grp){ const H = new Float32Array(n), W1 = NX + 1; let ex = RL.exaggerate || 30, sea = RL.sea || 'water', cLon = null; const E = 6371000;
  const nor = new Float32Array(n * 3); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
  const mat = new T.MeshLambertMaterial({color: '#ffffff'}); if(RL.bump){ const b = new T.CanvasTexture(RL.bump); b.wrapS = T.RepeatWrapping; b.anisotropy = 4; mat.bumpMap = b; mat.bumpScale = RL.bumpScale || 1.2; }
  /* ✨ the map a touch softer than the screen could show (mip bias): the finest painted ridges are thinner than a pixel and glitter on the mountains while the globe turns */
  mat.onBeforeCompile = p => { p.fragmentShader = p.fragmentShader.replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D(map, vMapUv, 1.0);\n#endif'); };
  const hemi = new T.HemisphereLight('#f4f6ff', '#c4bdb6', 1.7), key = new T.DirectionalLight('#fff0d2', 2.35), rim = new T.DirectionalLight('#7fb4ff', 0.55); key.position.set(-2.2, 2.6, 3.0); rim.position.set(3, 0.4, -1.2); sc.add(hemi, key, rim);
  const wGeo = new T.SphereGeometry(R, 192, 128), wMat = new T.MeshPhongMaterial({color: '#2f8fd0', specular: '#8fb9d8', shininess: 38, transparent: true, opacity: 0.34, depthWrite: false}), water = new T.Mesh(wGeo, wMat); water.renderOrder = 1; grp.add(water);
  const hOf = m => { const v = Number.isFinite(m) ? m : 0; return (v < 0 && sea === 'flat' ? 0 : v) / E * ex; };
  function read(c){ if(cLon === c) return; cLon = c; for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){ const m = RL.height(-90 + 180 * j / NY, wrapLon(c - 180 + 360 * i / NX)); H[j * W1 + i] = Number.isFinite(m) ? m : 0; }
    for(const j of [0, NY]){ let s = 0; for(let i = 0; i < NX; i++) s += H[j * W1 + i]; for(let i = 0; i <= NX; i++) H[j * W1 + i] = s / NX; } }   /* one height at each pole */
  const api = {mat, water, done: false, lift: (lat, lon) => Math.max(0, hOf(RL.height(lat, lon))), top: () => ex * 6400 / E,
    shape(k, c){ read(c); const P = geo.attributes.position.array;
      for(let j = 0; j <= NY; j++){ const la = -90 + 180 * j / NY; for(let i = 0; i <= NX; i++){ const q = j * W1 + i, lo = -180 + 360 * i / NX, p = morph(la, lo, k, R, SP), h = hOf(H[q]) * k, u = toSphere(la, lo, h); P[q * 3] = p.x + u.x; P[q * 3 + 1] = p.y + u.y; P[q * 3 + 2] = p.z + u.z; } }
      for(let j = 0; j <= NY; j++) for(let i = 0; i <= NX; i++){ const q = j * W1 + i, la = -90 + 180 * j / NY, d = toSphere(la, -180 + 360 * i / NX, 1); let x = d.x, y = d.y, z = d.z;
        if(j > 0 && j < NY){ const a = j * W1 + (i === 0 ? NX - 1 : i - 1), b = j * W1 + (i === NX ? 1 : i + 1), s = q - W1, t = q + W1;
          const ax = P[b * 3] - P[a * 3], ay = P[b * 3 + 1] - P[a * 3 + 1], az = P[b * 3 + 2] - P[a * 3 + 2], bx = P[t * 3] - P[s * 3], by = P[t * 3 + 1] - P[s * 3 + 1], bz = P[t * 3 + 2] - P[s * 3 + 2];
          const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, l = Math.hypot(cx, cy, cz); if(l > 1e-12 && k > 0.5){ x = cx / l; y = cy / l; z = cz / l; } }
        nor[q * 3] = x; nor[q * 3 + 1] = y; nor[q * 3 + 2] = z; }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; if(!geo.boundingSphere) geo.boundingSphere = new T.Sphere(); geo.boundingSphere.center.set(0, 0, 0); geo.boundingSphere.radius = 4;
      water.visible = sea === 'water' && k >= 0.98; api.done = true; },
    set(q){ const e0 = ex, s0 = sea; if(q.exaggerate != null) ex = clamp(q.exaggerate, 0, 60); if(q.sea) sea = q.sea; if(ex === e0 && (sea === 'flat') === (s0 === 'flat')){ water.visible = sea === 'water' && S.k >= 0.98; return; }   /* same shape: only the water comes or goes */ api.done = false; morph_(S.k); if(S.out) outLift(S.out.L || []); },
    /* ✏️ the outline: drawn FIRST and never into depth, so it only shows outside the globe (no black specks on steep coasts) · every 2nd point = a quarter of the triangles */
    hull(m){ const ix = []; for(let j = 0; j < NY; j += 2) for(let i = 0; i < NX; i += 2){ const a = j * W1 + i, b = a + 2, c = a + 2 * W1, d = c + 2; ix.push(a, b, d, a, d, c); } const g = new T.BufferGeometry(); g.setAttribute('position', geo.attributes.position); g.setIndex(ix); m.geometry = g; m.frustumCulled = false; m.material.depthWrite = false; m.renderOrder = -1; api.hg = g; },
    dispose(){ if(api.hg) api.hg.dispose(); if(mat.bumpMap) mat.bumpMap.dispose(); wGeo.dispose(); wMat.dispose(); }};
  return api; }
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
function place(obj, lat, lon, lift){ const p = morph(lat, wrapLon(lon - S.cLon), S.k, R * (lift || 1) + liftAt(lat, lon), SP); obj.position.set(p.x, p.y, p.z); }
function morph_(k){ if(S.rf){ if(S.k === k && S.rf.done) return; S.k = k; S.rf.shape(k, S.cLon); return; } S.k = k; for(let i = 0; i < S.n; i++){ const p = morph(S.LL[i * 2], S.LL[i * 2 + 1], k, R, SP); S.pos[i * 3] = p.x; S.pos[i * 3 + 1] = p.y; S.pos[i * 3 + 2] = p.z; }
  S.geo.attributes.position.needsUpdate = true; S.geo.computeBoundingSphere(); }
function size(){ if(!S) return; const r = S.o.host.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height); S.rd.setSize(w, h, false); S.cam.aspect = w / h; S.cam.updateProjectionMatrix(); S.w = w; S.h = h; S.dirty = true; }   /* a new size wipes the canvas: draw once, even when paused */
/* camera: k 0 = the flat chart exactly as the 2D view showed it (same span, same centre) → k 1 = the whole globe in view */
function camAt(e){ const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect), d0 = (S.span * SP / 2) / Math.tan(hf / 2), d1 = dGlobe(vf, hf);
  S.cam.position.set(0, (1 - e) * S.cLat * SP, R + d0 + (d1 - R - d0) * e); S.cam.lookAt(0, (1 - e) * S.cLat * SP, 0); S.grp.rotation.x = e * S.cLat * D2R; }
function dGlobe(vf, hf){ return R + (1.32 / Math.sin(Math.min(vf, hf) / 2) - R) / (S.zoom || 1); }   /* zoom 1 = the whole globe in view; 2 = twice as close */
function camGlobe(){ const vf = S.cam.fov * D2R, hf = 2 * Math.atan(Math.tan(vf / 2) * S.cam.aspect), d = dGlobe(vf, hf), q = S.w / S.h, dx = S.o.lookX ? S.o.lookX(q, S.zoom) : 0, dy = S.o.lookY ? S.o.lookY(q, S.zoom) : 0; if(S.rf){ const nr = clamp((d - R * 1.1) * 0.25, 0.02, 0.3); if(Math.abs(nr - S.cam.near) > 0.004){ S.cam.near = nr; S.cam.updateProjectionMatrix(); } }   /* ✨ a relief globe: 0.01 leaves too little depth detail, so low land and the water glitter while it turns */ S.cam.position.set(dx, dy, d); S.cam.lookAt(dx, dy, 0); }
function tween(a, b, ms, done){ const t0 = performance.now(); S.dir = b > a ? 1 : -1; S.anim = {a, b, ms, t0, done}; }
function frame(now){ if(!S) return; S.raf = requestAnimationFrame(frame);
  const redraw = S.dirty; S.dirty = false; if(S.paused){ if(redraw){ if(S.k >= 1 && !S.anim) camGlobe(); S.rd.render(S.sc, S.cam); } return; }   /* g.pause(true): a menu covers the globe → no drawing, a cool phone */
  if(S.o.idleFps && !redraw && !S.drag && !S.spin && !S.anim && S.ptrs.size === 0 && Math.abs(S.vy || 0) < 2e-4){ if(now - (S.lastDraw || 0) < 1000 / S.o.idleFps - 3) return; } S.lastDraw = now;
  if(S.holdK != null){ morph_(S.holdK); camAt(S.holdK); S.rd.render(S.sc, S.cam); return; }   /* look tests: hold the morph half way */
  if(S.anim){ const A = S.anim, f = A.ms > 0 ? clamp((now - A.t0) / A.ms, 0, 1) : 1, e = ease(f), k = A.a + (A.b - A.a) * e; morph_(k); if(f >= 1){ S.anim = null; if(A.done) A.done(); if(!S) return; } }
  if(S.spin){ const A = S.spin, f = A.ms > 0 ? clamp((now - A.t0) / A.ms, 0, 1) : 1, e = ease(f); S.grp.rotation.y = A.y0 + (A.y1 - A.y0) * e; S.grp.rotation.x = A.x0 + (A.x1 - A.x0) * e; if(f >= 1){ S.spin = null; if(A.done) A.done(); if(!S) return; } }
  else if(!S.anim && S.k >= 1 && !S.drag) { S.grp.rotation.y += S.vy || 0; S.vy = (S.vy || 0) * 0.95; }
  if(!S.spin && (S.anim || S.k < 1)) camAt(S.k); else camGlobe();
  // glints + pins follow the morph
  const mv = (S.o.movers && S.o.movers()) || [], pn = (S.o.pins && S.o.pins()) || [];
  while(S.glints.length < mv.length){ const m = new T.Mesh(S.gGeo, S.gMat), h = new T.Mesh(S.gGeo, S.gInk); h.scale.setScalar(1.35); m.add(h); S.grp.add(m); S.glints.push(m); }
  S.glints.forEach((m, i) => { m.visible = i < mv.length; if(m.visible){ place(m, mv[i].lat, mv[i].lon, 1.01); m.scale.setScalar(1 + 0.35 * Math.sin(now / 160 + i)); } });
  while(S.pins.length < pn.length){ const m = new T.Mesh(S.pGeo, pinMat('#e0483e')); if(S.o.pinInk){ const h = new T.Mesh(S.pGeo, S.gInk); h.scale.setScalar(1.28); m.add(h); } S.grp.add(m); S.pins.push(m); }
  S.pins.forEach((m, i) => { m.visible = i < pn.length; if(!m.visible) return; const p = pn[i]; place(m, p.lat, p.lon, 1.008); m.material = pinMat(p.color || '#e0483e'); m.scale.setScalar(p.size || 1); m.userData = p; });
  if(S.moon){ const a = now / 3200, q = clamp((S.k - 0.55) / 0.45, 0, 1); S.moon.visible = q > 0.01; S.moon.scale.setScalar(q);   /* 🚀 the moon circles (tilted orbit), from k 0.55 */
    const tall = S.cam.aspect < 1, rx = tall ? 0.92 : 1.2; S.moon.position.set(Math.sin(a) * rx, (tall ? 0.62 : 0.34) + Math.cos(a) * (tall ? 0.22 : 0.3), Math.cos(a) * rx);   /* a tall phone: a narrower orbit, higher up */ S.moon.rotation.y = -Math.PI / 2; }
  if(S.out && S.out.on) outline(now);
  if(S.extra && S.extra.frame) S.extra.frame(now);
  if(S.sel.visible){ place(S.sel, S.sel.userData.lat, S.sel.userData.lon, 1.012); S.sel.quaternion.setFromUnitVectors(ZAX, new T.Vector3(0, 0, 1).lerp(S.sel.position.clone().normalize(), clamp(S.k, 0, 1)).normalize());   /* ge-r1: the ring lies ON the ball (lookAt mixed local + world points, so it tipped on its edge once the globe had turned) */ S.sel.scale.setScalar(1 + beat(now)); }
  S.rd.render(S.sc, S.cam); }
function pinMat(c){ let m = S.pinMat.get(c); if(!m){ m = new T.MeshBasicMaterial({color: c}); S.pinMat.set(c, m); } return m; }
/* the point that faces the camera now → lat / lon */
function front(){ if(S.k < 1) return {lat: clamp(S.cLat, -80, 80), lon: S.cLon};   /* flat or curling: the camera looks at the view's centre */
  const v = new T.Vector3(0, 0, 1).applyQuaternion(S.grp.quaternion.clone().invert()); const lat = Math.asin(clamp(v.y, -1, 1)) / D2R, lr = Math.atan2(v.x, v.z) / D2R;
  return {lat: clamp(lat, -80, 80), lon: wrapLon(S.cLon + lr)}; }
function ndc(cx, cy){ const r = S.cv.getBoundingClientRect(); return new T.Vector2((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); }
/* screen point → lat / lon on the sheet (flat or curled); the flat chart clamps lat to ±80 */
function pickAt(cx, cy){ const ray = new T.Raycaster(); S.grp.updateMatrixWorld(); ray.setFromCamera(ndc(cx, cy), S.cam);
  if(S.rf && S.k >= 1){ let r = R + S.rf.top(), at = null;   /* 262k triangles: ask balls, not the mesh — first one over the highest top, then as high as the land that was hit, so a tap on a summit is the summit */
    for(let i = 0; i < 6; i++){ const h = ray.ray.intersectSphere(new T.Sphere(new T.Vector3(), r), new T.Vector3()); if(!h) break; const v = S.grp.worldToLocal(h).normalize(); at = {lat: Math.asin(clamp(v.y, -1, 1)) / D2R, lon: wrapLon(S.cLon + Math.atan2(v.x, v.z) / D2R)}; const n = R + liftAt(at.lat, at.lon); if(Math.abs(n - r) < 1e-4) break; r = n; } return at; } const hit = ray.intersectObject(S.mesh, false)[0]; if(!hit) return null;
  const q = S.grp.worldToLocal(hit.point.clone());
  if(S.k <= 0){ return {lat: clamp(q.y / SP, -80, 80), lon: wrapLon(S.cLon + q.x / SP)}; }
  if(S.k < 1){ const a = hit.uv; if(a) return {lat: clamp(a.y * 180 - 90, -80, 80), lon: wrapLon(a.x * 360 - 180)}; }
  const v = q.normalize(); return {lat: Math.asin(clamp(v.y, -1, 1)) / D2R, lon: wrapLon(S.cLon + Math.atan2(v.x, v.z) / D2R)}; }
/* lat / lon → screen point {x, y, front} (front = on the side you can see) */
function screenOf(lat, lon){ S.grp.updateMatrixWorld(); const p = morph(lat, wrapLon(lon - S.cLon), S.k, R + liftAt(lat, lon), SP), v = new T.Vector3(p.x, p.y, p.z), n = v.clone();
  S.grp.localToWorld(v); const camDir = S.cam.position.clone().sub(v), up = S.k >= 1 ? n.applyQuaternion(S.grp.quaternion).dot(camDir) > 0 : true;
  v.project(S.cam); const r = S.cv.getBoundingClientRect(); return {x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, front: up}; }
function pinAt(cx, cy){ if(S.o.pinHit) return S.o.pinHit(cx, cy) || null;   /* the game draws its own markers (vfx-9) */
    const pn = (S.o.pins && S.o.pins()) || []; let best = null, bd = 1e9;
  for(const p of pn){ const s = screenOf(p.lat, p.lon); if(!s.front) continue; const d = Math.hypot(s.x - cx, s.y - cy); if(d < 18 * (p.size || 1) && d < bd){ bd = d; best = p; } } return best; }
function spinTo(lat, lon, ms, own){ return new Promise(res => { if(!S || (S.closing && !own)) return res();   /* closing: the close's own spin wins */
  if(S.spin && S.spin.done) S.spin.done();   /* a new spin settles the old one's promise */
  const lr = wrapLon(lon - S.cLon) * D2R; let y1 = -lr, y0 = S.grp.rotation.y;
  while(y1 - y0 > Math.PI) y1 -= 2 * Math.PI; while(y1 - y0 < -Math.PI) y1 += 2 * Math.PI;
  S.spin = {t0: performance.now(), ms: ms == null ? 420 : ms, y0, y1, x0: S.grp.rotation.x, x1: clamp(lat, -60, 60) * D2R, done: () => res()}; S.vy = 0; }); }
/* the pick beats · o.selCalm: it beats for 1.5 s after a pick, then rests (vfx-7, the game decides) */
function beat(now){ const a = S.o.selCalm ? Math.max(0, now - (S.selAt || 0)) : 0; return a >= 1500 ? 0 : 0.12 * Math.sin((S.o.selCalm ? a : now) / 140) * (1 - a / 1500); }
function select(lat, lon){ if(!S) return; S.selAt = performance.now(); if(S.out) S.out.on = S.out.a.visible = S.out.b.visible = false;
  if(lat == null){ S.sel.visible = false; return; }
  if(typeof lat === 'object'){ const o = lat; if(o.rings && o.rings.length){ S.sel.visible = false; outlineSet(o); return; } lat = o.lat; lon = o.lon; }
  S.sel.visible = true; S.sel.userData = {lat, lon}; }
/* 🎯 gk-0b2 (Aowu 09:33 "the purple pick line should follow the country line"): select({rings: [[[lat, lon] …] …], width}) = the THICK selection line along a border
   (a ribbon lying on the globe: ink under, sel colour on top, the same pulse as the ring). Points are thinned to ≤ 1° steps so the line hugs the curve. */
function outlineSet(o){ const L = [];
  for(const r of o.rings){ if(!r || r.length < 2) continue; const q = [];
    for(let i = 0; i < r.length; i++){ const a = r[i], b = r[(i + 1) % r.length], dLa = b[0] - a[0], dLo = wrapLon(b[1] - a[1]), n = Math.max(1, Math.ceil(Math.max(Math.abs(dLa), Math.abs(dLo)))); for(let j = 0; j < n; j++) q.push([a[0] + dLa * j / n, a[1] + dLo * j / n]); }
    L.push(q); }
  outLift(L); const N = L.reduce((t, q) => t + q.length, 0); if(!N) return;
  if(!S.out){ const mk = (c, z) => { const m = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color: c, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: z, polygonOffsetUnits: z})); m.frustumCulled = false; S.grp.add(m); return m; };
    S.out = {a: mk(INK, -1), b: mk(S.o.sel || SEL, -2)}; }
  const idx = []; let base = 0; for(const q of L){ const n = q.length; for(let i = 0; i < n; i++){ const j = (i + 1) % n, a = (base + i) * 2, b = (base + j) * 2; idx.push(a, a + 1, b + 1, a, b + 1, b); } base += n; }
  for(const m of [S.out.a, S.out.b]){ m.geometry.dispose(); m.geometry = new T.BufferGeometry(); m.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); m.geometry.setIndex(idx); m.visible = true; }
  S.out.b.material.color.set(o.color || S.o.sel || SEL); Object.assign(S.out, {L, N, w: o.width || 0.004, on: true}); outline(performance.now()); }
/* ⛰️ on a relief globe the line rides over the mountains (highest land within ½° of each point) */
function outLift(L){ for(const q of L) for(const p of q) p[2] = S.rf ? Math.max(liftAt(p[0], p[1]), liftAt(p[0] + 0.5, p[1]), liftAt(p[0] - 0.5, p[1]), liftAt(p[0], p[1] + 0.5), liftAt(p[0], p[1] - 0.5)) : 0; }
function liftAt(lat, lon){ return S.rf ? S.rf.lift(clamp(lat, -90, 90), wrapLon(lon)) * clamp(S.k, 0, 1) : 0; }
function outline(now){ const O = S.out, w = O.w / Math.sqrt(S.zoom || 1) * (1 + beat(now));   /* zoomed in: a bit thinner, so it stays a line on screen */
  [[O.a, 1.005, w * 1.7], [O.b, 1.007, w]].forEach(([m, lift, wd]) => { const P = m.geometry.attributes.position.array; let v = 0;
    for(const q of O.L){ const n = q.length, pt = q.map(([la, lo, up]) => morph(la, wrapLon(lo - S.cLon), S.k, R * lift + (up || 0), SP));
      for(let i = 0; i < n; i++){ const p = pt[i], a = pt[(i - 1 + n) % n], b = pt[(i + 1) % n], la = q[i][0], lo = q[i][1];
        const u = morph(la, wrapLon(lo - S.cLon), S.k, R * (lift + 0.01) + (q[i][2] || 0), SP), nx = u.x - p.x, ny = u.y - p.y, nz = u.z - p.z, tx = b.x - a.x, ty = b.y - a.y, tz = b.z - a.z;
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
    if(S.ptrs.size >= 2 && S.pinch0 && S.o.zoomFree){ const d1 = dist(); S.zoom = clamp(S.zoom * d1 / S.pinch0, S.o.zoomFree[0], S.o.zoomFree[1]); S.pinch0 = d1; return; }
    if(S.ptrs.size >= 2 && S.pinch0){ if(dist() > S.pinch0 * 1.25 && S.k >= 1 && !S.anim && !S.closing && S.o.onZoomIn){ S.pinch0 = 0; S.o.onZoomIn(); } return; }
    const d = S.drag; if(!d || S.anim || S.spin || S.k < 1) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.moved += Math.abs(dx) + Math.abs(dy);
    { const q = S.o.zoomFree ? 1 / Math.max(1, S.zoom) : 1; S.grp.rotation.y += dx * 0.006 * q; S.vy = dx * 0.0025 * q; S.grp.rotation.x = clamp(S.grp.rotation.x + dy * 0.006 * q, -1.2, 1.2); } });
  const up = e => { if(!S) return; const d = S.drag; S.ptrs.delete(e.pointerId); if(S.ptrs.size < 2) S.pinch0 = 0; S.drag = null;
    if(!(d && d.moved < 8 && performance.now() - d.t < 450 && S.k >= 1 && !S.anim && !S.spin && !S.closing)) return;
    if(moonAt(e.clientX, e.clientY)){ moonTap(); return; }   /* 🚀 tap the moon */
    const pin = S.o.pinTap === false ? null : pinAt(e.clientX, e.clientY), p = pin ? {lat: pin.lat, lon: pin.lon} : pickAt(e.clientX, e.clientY);
    if(p && S.o.onTap) S.o.onTap(p.lat, p.lon, pin || undefined); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if(S.o.zoomFree){ S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * 0.0012), S.o.zoomFree[0], S.o.zoomFree[1]); return; } if(e.deltaY < 0 && S.k >= 1 && !S.anim && !S.closing && S.o.onZoomIn) S.o.onZoomIn(); }, {passive: false}); }
function moonAt(cx, cy){ if(!S.moon || !S.moon.visible) return false; const ray = new T.Raycaster(); ray.setFromCamera(ndc(cx, cy), S.cam); return !!ray.intersectObject(S.moon, false)[0]; }
function moonTap(){ if(!S || !S.moon) return false; if(S.o.moon.onTap) S.o.moon.onTap(); return true; }
function moonPos(){ if(!S || !S.moon) return null; S.moon.updateMatrixWorld(); const v = S.moon.getWorldPosition(new T.Vector3()).project(S.cam), r = S.cv.getBoundingClientRect();
  return {on: S.moon.visible, at: [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]}; }
function dist(){ const a = [...S.ptrs.values()]; return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
function dispose(){ if(!S) return; const Z = S; S = null; cancelAnimationFrame(Z.raf); if(Z.ro) Z.ro.disconnect();
  try{ if(Z.extra && Z.extra.dispose) Z.extra.dispose(); if(Z.rf) Z.rf.dispose(); Z.geo.dispose(); if(Z.tex) Z.tex.dispose(); Z.gGeo.dispose(); Z.pGeo.dispose(); Z.pinMat.forEach(m => m.dispose()); [Z.mesh, Z.hull, Z.sel].forEach(m => m.material.dispose()); Z.sel.geometry.dispose(); Z.gMat.dispose(); if(Z.out) [Z.out.a, Z.out.b].forEach(m => { m.geometry.dispose(); m.material.dispose(); }); Z.gInk.dispose();
    if(Z.moon){ Z.moon.userData.mt.dispose(); Z.moon.userData.mg.dispose(); Z.moon.material.dispose(); } Z.rd.dispose(); if(Z.rd.forceContextLoss) Z.rd.forceContextLoss(); }catch(e){}
  Z.cv.remove(); if(Z.cap) Z.cap.remove();
  if(Z.onOpen) Z.onOpen(null); if(Z.spin && Z.spin.done) Z.spin.done(); }   /* nobody waits for ever: open() → null, spinTo() settles */
window.GlobeKit = {open, isOpen, state, close: (lat, lon) => close(lat, lon), dispose, hold: k => { if(S){ S.holdK = k == null ? null : k; } }, front: () => S && front(), pickAt: (x, y) => S && pickAt(x, y),
  screenOf: (lat, lon) => S && screenOf(lat, lon), spinTo: (lat, lon, ms) => spinTo(lat, lon, ms), select: (lat, lon) => select(lat, lon), moonPos, moonTap: () => !!(S && moonTap()),
  wrapLon, toSphere, toFlat, morph, SEL, VERSION,
  _three: m => { T = m; ZAX = new T.Vector3(0, 0, 1); }, _S: () => S, _size: () => size()};   /* tests only (tests/globekit.test.mjs): a three module with a fake renderer + the live state */
})();
