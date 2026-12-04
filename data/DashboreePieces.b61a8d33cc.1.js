
window.DBP = (function(){
'use strict';
function make(K, CH){
const T = K.T, Bld = K.Bld, G = K.G, M = K.M, TOON = K.TOON;
const geoOf = (fn) => { const b = new Bld(); fn(b); return b.geo(); };
const one = (fn, outline) => { const b = new Bld(); fn(b); return b.mesh(TOON, outline); };
const tex = K.radialTex([[0, 'rgba(20,30,50,0.55)'], [0.55, 'rgba(20,30,50,0.32)'], [1, 'rgba(20,30,50,0)']]);
const BLOBM = new T.MeshBasicMaterial({map: tex, transparent: true, depthWrite: false});
const GLOWM = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, vertexColors: false});
const GHOSTM = new T.MeshBasicMaterial({color: 0xBFE8FF, transparent: true, opacity: 0.38, depthWrite: false});
const _m = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _p = new T.Vector3(), _c = new T.Color(), _Y = new T.Vector3(0, 1, 0), _e = new T.Euler();

/* ---------- 🧑 runner ---------- */
const HELM = ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0', '#2EC4B6', '#FF7A45'];
function helmet(col){ return one(b => { b.add(new T.SphereGeometry(0.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, M(0, 0.12, -0.02, 0, 0, 0, 1.06, 0.95, 1.06));
  b.add(G.cyl8, '#E8EEF6', M(0, 0.14, 0, 0, 0, 0, 0.83, 0.05, 0.83)); b.add(G.cyl6, '#A9B6C8', M(0, 0.58, -0.04, 0, 0, 0, 0.035, 0.22, 0.035));
  b.add(G.ico1, '#FFE45C', M(0, 0.72, -0.04, 0, 0, 0, 0.12)); b.add(G.box, '#2B3550', M(0, 0.24, 0.33, -0.25, 0, 0, 0.5, 0.12, 0.06)); }); }
function runner(o){ o = o || {}; const root = new T.Group(), lean = new T.Group(); root.add(lean);
  const look = o.look || {teeTop: o.tint || '#FFC93C'};
  const A = CH.makeAvatar({preset: 'tee', head: o.bot ? 'none' : (o.head || 'cap'), body: 'tee', main: 'none', off: 'none', feet: 'sneak', charm: 'none'}, {look}); lean.add(A.root);
  if(o.bot){ const h = helmet(o.helm || HELM[(o.k || 0) % HELM.length]); A.J.head.add(h); h.position.set(0, 0.2, 0); }
  if(K.ink) K.ink(root, true);   /* ✏️ 3d-k2b: characters wear the bold line (helmet included) */
  const R = {root, lean, A, x: 0, y: 0, z: 0, yaw: 0, pose: 'idle', pt: 0, air: -1, sq: 1, tx: 0, tz: 0, lie: 0, spin: 0, bot: !!o.bot, name: o.name || '', shake: 0,
    set(x, y, z, yaw){ R.x = x; R.y = y; R.z = z; if(yaw != null) R.yaw = yaw; },
    jump(p){ R.air = p; },
    apply(t, dt){ root.position.set(R.x, R.y, R.z); root.rotation.y = R.yaw + R.spin;
      const sh = R.shake ? Math.sin(t * 38) * 0.06 * R.shake : 0; lean.rotation.set(R.tx - R.lie * Math.PI / 2, 0, R.tz + sh); lean.scale.set(1 / Math.sqrt(R.sq), R.sq, 1 / Math.sqrt(R.sq));
      lean.position.y = R.lie * 0.18;
      let p = R.pose, pt = t;
      if(R.air >= 0){ p = 'jump'; const a = R.air; pt = (a < 0.12 ? (a / 0.12) * 0.22 : a > 0.9 ? 0.78 + (a - 0.9) / 0.1 * 0.22 : 0.22 + (a - 0.12) / 0.78 * 0.56) * 1.6; }
      CH.poseAvatar(A, p, pt, dt); },
    ghost(on){ A.root.traverse(m => { if(m.isMesh){ if(on){ m.userData.mat0 = m.userData.mat0 || m.material; m.material = GHOSTM; } else if(m.userData.mat0) m.material = m.userData.mat0; } }); },
    dispose(){ CH.disposeAvatar(A); if(root.parent) root.parent.remove(root); }};
  return R; }

/* ---------- 🌑 blob shadows (ONE instanced layer) ---------- */
function blobs(n, parent){
  if(K.blobs){ const L = K.blobs(n, {parent}); return {mesh: L.mesh, kit: L, put(k, x, y, z, s, a){ if(L.extra.length < n * 2) L.put(x, y, z, s, a == null ? 1 : 0.35 + 0.65 * a); }, done(){}, remove(){ L.remove(); }}; }   /* 🎨 3d-k2: the kit's soft blob layer (one look for every 3D game) */
  const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const im = new T.InstancedMesh(g, BLOBM, n); im.frustumCulled = false; im.renderOrder = 2;
  im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.count = 0;
  return {mesh: im, put(k, x, y, z, s, a){ _p.set(x, y + 0.03, z); _q.identity(); const w = s * (a == null ? 1 : 0.6 + 0.4 * a); _s.set(w, 1, w); _m.compose(_p, _q, _s); im.setMatrixAt(k, _m); },
    done(c){ im.count = c; im.visible = c > 0; im.instanceMatrix.needsUpdate = true; }}; }

/* ---------- ✨ confetti / puffs (ONE instanced layer) ---------- */
function fx(n){ const geo = geoOf(b => b.add(G.box, '#ffffff', M(0, 0, 0, 0, 0, 0, 1, 1, 1))), im = K.instanced(geo, TOON, n, false); K.setCount(im, 0);
  const P = [];
  const L = {mesh: im, P,
    burst(x, y, z, cols, k, o){ o = o || {}; for(let i = 0; i < k; i++){ if(P.length >= n) P.shift(); const a = Math.random() * Math.PI * 2, sp = (o.spread || 2.4) * (0.4 + Math.random() * 0.6);
      P.push({x, y, z, vx: Math.cos(a) * sp, vy: (o.up || 3.5) * (0.5 + Math.random() * 0.7), vz: Math.sin(a) * sp, t: 0, life: (o.life || 0.9) * (0.7 + Math.random() * 0.5),
        s: (o.size || 0.09) * (0.7 + Math.random() * 0.6), r: Math.random() * 6, c: cols[i % cols.length], g: o.g == null ? 9 : o.g, puff: !!o.puff}); } },
    tick(dt){ let c = 0; for(let i = P.length - 1; i >= 0; i--){ const p = P[i]; p.t += dt; if(p.t >= p.life){ P.splice(i, 1); continue; } }
      for(const p of P){ p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if(p.puff){ p.vx *= 0.94; p.vz *= 0.94; } p.r += dt * 7;
        const f = 1 - p.t / p.life, s = p.puff ? p.s * (1 + p.t * 2.5) * Math.min(1, f * 3) : p.s * Math.min(1, f * 4);
        _p.set(p.x, p.y, p.z); _q.setFromEuler(_e.set(p.r, p.r * 0.7, 0)); _s.set(s, p.puff ? s : s * 0.35, s); _m.compose(_p, _q, _s); im.setMatrixAt(c, _m); im.setColorAt(c, _c.set(p.c)); c++; }
      K.setCount(im, c); im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true; }};
  return L; }

/* ---------- ⭕ flat rings (ONE instanced layer) ---------- */
function rings(n){ const geo = new T.RingGeometry(0.78, 1, 28); geo.rotateX(-Math.PI / 2); const mat = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false});
  const im = new T.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage); im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); im.count = 0; im.renderOrder = 3;
  return {mesh: im, put(k, x, y, z, r, col){ _p.set(x, y, z); _q.identity(); _s.set(r, 1, r); _m.compose(_p, _q, _s); im.setMatrixAt(k, _m); im.setColorAt(k, _c.set(col)); },
    done(c){ im.count = c; im.visible = c > 0; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }}; }

/* ---------- 🏷️ HTML tags over the runners ---------- */
function tags(box){ const L = []; const el = document.createElement('div'); el.className = 'db-tags'; box.appendChild(el);
  const v = new T.Vector3();
  return {el, add(text, cls){ const d = document.createElement('div'); d.className = 'db-tag ' + (cls || ''); d.innerHTML = '<span class="nm"></span><span class="fl"></span>'; d.firstChild.textContent = text; el.appendChild(d); L.push({d, fl: d.lastChild, until: 0}); return L.length - 1; },
    text(k, s){ L[k].d.firstChild.textContent = s; },
    float(k, emo, sec, now){ const o = L[k]; o.fl.textContent = emo; o.until = now + (sec || 1.2); o.d.classList.add('fly'); },
    place(k, x, y, z, cam, now, hide){ const o = L[k]; v.set(x, y, z).project(cam); const on = !hide && v.z < 1 && Math.abs(v.x) < 1.2 && Math.abs(v.y) < 1.2;
      o.d.style.display = on ? '' : 'none'; if(!on) return; o.d.style.transform = 'translate(' + ((v.x + 1) / 2 * innerWidth).toFixed(1) + 'px,' + ((1 - v.y) / 2 * innerHeight).toFixed(1) + 'px)';
      if(o.until && now > o.until){ o.until = 0; o.fl.textContent = ''; o.d.classList.remove('fly'); } },
    hide(on){ el.style.display = on ? 'none' : ''; },
    clear(){ el.innerHTML = ''; L.length = 0; }}; }

/* ---------- 🌴 props (each ONE merged mesh + ink) ---------- */
const C_ = {}; const cache = (k, fn) => C_[k] || (C_[k] = geoOf(fn));
/* 🧩 merge many prop geometries (each with its own transform) into ONE mesh + ink — every Bld attribute carried over (normals turned with the part) */
function merge(parts, mat, outline){ const names = Object.keys(parts[0][0].attributes), out = {}, nm = new T.Matrix3();
  names.forEach(n => { const A0 = parts[0][0].attributes[n], it = A0.itemSize; let L = 0; parts.forEach(([g]) => { L += g.attributes[n].count * it; }); out[n] = {a: new A0.array.constructor(L), it, o: 0, norm: !!A0.normalized}; });   /* same array type + normalized flag (3d-k2 `bk` = Int8 normalized) */
  const v = new T.Vector3();
  parts.forEach(([g, m]) => { nm.getNormalMatrix(m); names.forEach(n => { const src = g.attributes[n], O = out[n], it = O.it, isP = n === 'position', isN = n === 'normal' || n === 'onorm' || n === 'snorm';
    for(let i = 0; i < src.count; i++){ if(isP || isN){ v.fromBufferAttribute(src, i); if(isP) v.applyMatrix4(m); else v.applyMatrix3(nm).normalize(); O.a[O.o++] = v.x; O.a[O.o++] = v.y; O.a[O.o++] = v.z; }
      else for(let c = 0; c < it; c++) O.a[O.o++] = src.array[i * it + c]; } }); });
  const g = new T.BufferGeometry(); names.forEach(n => g.setAttribute(n, new T.BufferAttribute(out[n].a, out[n].it, out[n].norm))); g.computeBoundingSphere();
  const me = new T.Mesh(g, mat || TOON); if(outline !== false) me.add(new T.Mesh(g, K.outFor(mat || TOON))); return me; }
const at = (x, y, z, ry, s, sy) => M(x, y, z, 0, ry || 0, 0, s || 1, sy || s || 1, s || 1);
const palmG = (h) => cache('palm' + (h || 3.2), b => { h = h || 3.2; for(let i = 0; i < 6; i++){ const t = i / 6; b.add(G.cyl8, i % 2 ? '#B07A45' : '#9C6A3A', M(Math.sin(t * 2) * 0.35, 0.3 + t * h, 0, 0, 0, -0.12, 0.26 - t * 0.06, h / 6 + 0.02, 0.26 - t * 0.06)); }
  const top = new T.Vector3(Math.sin(2) * 0.35, h + 0.3, 0);
  for(let i = 0; i < 6; i++){ const a = i / 6 * Math.PI * 2; b.add(G.cone4, i % 2 ? '#3FAE5A' : '#2F9A4C', M(top.x + Math.cos(a) * 0.75, top.y - 0.15, Math.sin(a) * 0.75, Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9 - 0, 0.55, 1.5, 0.22)); }
  b.add(G.ico1, '#7A4B2A', M(top.x + 0.15, top.y - 0.3, 0.12, 0, 0, 0, 0.22)); b.add(G.ico1, '#7A4B2A', M(top.x - 0.12, top.y - 0.32, -0.1, 0, 0, 0, 0.2)); });
const umbrellaG = (c1, c2) => cache('umbrella' + [c1, c2].join(), b => { b.add(G.cyl6, '#F4F1EA', M(0, 1.1, 0, 0, 0, 0, 0.06, 2.2, 0.06));
  for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2; b.add(G.cone4, i % 2 ? c1 : c2, M(Math.cos(a) * 0.55, 2.05, Math.sin(a) * 0.55, Math.sin(a) * 0.35, -a, -Math.cos(a) * 0.35, 0.7, 0.4, 0.9)); }
  b.add(new T.ConeGeometry(1.25, 0.45, 8), c1, M(0, 2.25, 0)); });
const flagG = (c) => cache('flag' + [c].join(), b => { b.add(G.cyl6, '#F4F1EA', M(0, 1.2, 0, 0, 0, 0, 0.06, 2.4, 0.06)); b.add(G.box, c, M(0.34, 2.15, 0, 0, 0, 0, 0.62, 0.42, 0.04)); b.add(G.ico1, '#FFD23F', M(0, 2.45, 0, 0, 0, 0, 0.12)); });
const padG = (c, r) => cache('pad' + [c, r].join(), b => { r = r || 0.9; b.add(new T.CylinderGeometry(r, r * 1.08, 0.32, 18), c, M(0, 0.16, 0)); b.add(new T.CylinderGeometry(r * 0.72, r * 0.72, 0.04, 18), '#FFFFFF', M(0, 0.33, 0)); b.add(new T.CylinderGeometry(r * 0.5, r * 0.5, 0.05, 18), c, M(0, 0.35, 0)); });
const archG = (c1, c2) => cache('arch' + [c1, c2].join(), b => { for(let i = 0; i <= 10; i++){ const a = Math.PI * i / 10; b.add(G.box, i % 2 ? c1 : c2, M(Math.cos(a) * 1.9, 0.3 + Math.sin(a) * 2.6, 0, 0, 0, a + Math.PI / 2, 0.6, 0.45, 0.45)); }
  b.add(G.box, '#FFFFFF', M(0, 3.25, 0.05, 0, 0, 0, 2.2, 0.55, 0.08)); });
const rockG = (c, s) => cache('rock' + [c, s].join(), b => { b.add(G.ico0, c || '#8D8A84', M(0, (s || 1) * 0.35, 0, 0.3, 0.7, 0.1, (s || 1) * 1.1, (s || 1) * 0.75, (s || 1) * 0.95), 0.08); });
const crateG = () => cache('crate', b => { b.add(G.box, '#C9925A', M(0, 0.35, 0, 0, 0, 0, 0.7, 0.7, 0.7)); b.add(G.box, '#9C6A3A', M(0, 0.35, 0.36, 0, 0, 0, 0.72, 0.12, 0.02)); });
const podiumG = () => cache('podium', b => { [[0, 1.0, '#FFD23F'], [-1.5, 0.7, '#CFD8E3'], [1.5, 0.45, '#E3A86B'], [3.0, 0.25, '#9BD7FF']].forEach(([x, h, c]) => { b.add(G.box, c, M(x, h / 2, 0, 0, 0, 0, 1.4, h, 1.3)); b.add(G.box, '#FFFFFF', M(x, h + 0.02, 0.0, 0, 0, 0, 1.2, 0.04, 1.1)); }); });
const penguin = () => { const m = one(b => { b.add(G.ico1, '#24324A', M(0, 0.62, 0, 0, 0, 0, 0.9, 1.15, 0.8)); b.add(G.ico1, '#FFFFFF', M(0, 0.6, 0.18, 0, 0, 0, 0.62, 0.9, 0.5));
  b.add(G.ico1, '#24324A', M(0, 1.28, 0, 0, 0, 0, 0.62)); b.add(G.ico1, '#FFFFFF', M(0.11, 1.32, 0.24, 0, 0, 0, 0.16)); b.add(G.ico1, '#FFFFFF', M(-0.11, 1.32, 0.24, 0, 0, 0, 0.16));
  b.add(G.ico1, '#111111', M(0.11, 1.32, 0.31, 0, 0, 0, 0.07)); b.add(G.ico1, '#111111', M(-0.11, 1.32, 0.31, 0, 0, 0, 0.07)); b.add(G.cone4, '#FF9F1C', M(0, 1.2, 0.36, Math.PI / 2, 0, 0, 0.14, 0.22, 0.1));
  b.add(G.ico1, '#FF9F1C', M(0.16, 0.06, 0.12, 0, 0, 0, 0.26, 0.1, 0.34)); b.add(G.ico1, '#FF9F1C', M(-0.16, 0.06, 0.12, 0, 0, 0, 0.26, 0.1, 0.34));
  b.add(G.ico1, '#24324A', M(0.42, 0.7, 0, 0, 0, -0.5, 0.18, 0.6, 0.3)); b.add(G.ico1, '#24324A', M(-0.42, 0.7, 0, 0, 0, 0.5, 0.18, 0.6, 0.3));
  b.add(G.cyl8, '#FF5DA2', M(0, 1.62, 0, 0, 0, 0, 0.5, 0.06, 0.5)); b.add(G.cone6, '#FF5DA2', M(0, 1.85, 0, 0, 0, 0, 0.32, 0.42, 0.32)); b.add(G.ico1, '#FFD23F', M(0, 2.08, 0, 0, 0, 0, 0.12));
  b.add(G.box, '#C9CED6', M(0.1, 1.05, 0.42, 0, 0, 0, 0.22, 0.12, 0.12)); b.add(G.cyl6, '#FFD23F', M(0.0, 1.1, 0.33, 0, 0, Math.PI / 2, 0.04, 0.3, 0.04)); }); if(K.ink) K.ink(m, true); return m; };   /* 🐧 Dash = a character → bold line */
const shellG = (c) => cache('shell' + [c].join(), b => { for(let i = 0; i < 5; i++) b.add(G.cone4, c || '#FFB3C7', M((i - 2) * 0.09, 0.08, 0, 0, 0, (i - 2) * 0.35, 0.12, 0.26, 0.08)); });

const solo = g => { const m = new T.Mesh(g, TOON); m.add(new T.Mesh(g, K.outFor(TOON))); return m; };
return {T, K, CH, runner, blobs, fx, rings, tags, palmG, umbrellaG, flagG, padG, archG, rockG, crateG, podiumG, penguin, shellG, merge, at, solo, cache, one, geoOf, BLOBM, GLOWM, GHOSTM, HELM}; }
return {make};
})();
