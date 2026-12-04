
(function(){
'use strict';
/* ================= 🦴 3d-a3 SHARED RIG (🧊 3DKit chat, 2026-12-04) — moved here from Test Harness threelab/rounds 3d-a1 rig.js + 3d-a2 gear.js / pet.js =================
   LOCKED chibi (3d-a1): head 0.85 · limbs 1.4× · 22 joints in 4 chains (+ scarf = 23 bones every outfit) · ONE skinned body mesh + ONE ink line · STEAM Anime Soft look (3d-a0d) + Bold ink.
   ONE skeleton per avatar, built twice: LIVE joints (poses move them, bones ride them, rigid gear sits on holders) + a GHOST frozen at rest (never in the scene) —
   every skinned bake happens on the ghost, so the body or the shoes can be rebaked mid-walk on the SAME bones.
   Light = the kit's sun (read in onBeforeRender) · ink width = the 3d-a0d Bold (2.2 drawing-buffer px, own uniform — 3d-i1) · resolution = K.OUTU.uRes · geometry from raw three (K.T0: the locked triangle budget, no polygon ladder). */
function rigKit(K){
const T = K.T0 || K.T;
/* ✏️ 3d-i1 (Aowu 16:36 "too thick, not the one I tested"): the rig line = the 3d-a0d Bold Aowu picked = 2.2 drawing-buffer px, its OWN uniform (k2b had pointed it at the kit's ×1.45 bold width = 2–2.7× thicker) */
const LV = {value: new T.Vector3(0.4, 0.8, 0.45)}, LINE = {value: 2.2}, RES = K.OUTU ? K.OUTU.uRes : {value: new T.Vector2(1, 1)};
const S = {edge: 0.16, k: 1.55, tint: [0.84, 0.76, 0.98], rim: 0.55, ink: [0.13, 0.09, 0.16]};
const KIND = {matte: {spec: 0, k: 1}, hair: {spec: 0.3, k: 1}, gloss: {spec: 0.9, k: 1}, metal: {spec: 1.0, k: 1.3}};
const isHex = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
const col3 = h => { const c = new T.Color(); c.setStyle(isHex(h) ? h : '#888888', T.LinearSRGBColorSpace); return new T.Vector3(c.r, c.g, c.b); };   /* artist sRGB numbers end to end */
/* a part is only a RECIPE (colour + shine kind): it is merged into the one baked mesh, never drawn → no material per part */
const recipe = (hex, kind) => { const k = KIND[kind || 'matte']; return {uniforms: {uCol: {value: col3(hex)}, uSpec: {value: k.spec}, uK: {value: S.k * k.k}, uMetal: {value: kind === 'metal' ? 1 : 0}}, dispose(){}}; };
const mkAdd = () => (parent, geo, hex, pos, rot, scl, kind) => { const me = new T.Mesh(geo, recipe(hex, kind)); if(pos) me.position.set(...pos); if(rot) me.rotation.set(...rot); if(scl) me.scale.set(...scl); parent.add(me); return me; };
const grp = (parent, pos) => { const g = new T.Group(); if(pos) g.position.set(...pos); parent.add(g); return g; };
const lathe = (pts, seg) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg || 28);
function densify(pts, step){ const out = [pts[0]]; for(let i = 1; i < pts.length; i++){ const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step));
  for(let k = 1; k <= n; k++) out.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]); } return out; }
const SS = (e0, e1, y) => { const t = Math.min(1, Math.max(0, (y - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
function glow(hex, size){ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, hex + 'CC'); gr.addColorStop(0.35, hex + '55'); gr.addColorStop(1, hex + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({map: t, blending: T.AdditiveBlending, depthWrite: false, transparent: true})); sp.scale.setScalar(size); return sp; }
function starGeo(r, d){ const s = new T.Shape(); for(let i = 0; i < 10; i++){ const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.48 : r; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const g = new T.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: d * 0.35, bevelSize: r * 0.1, bevelSegments: 1, curveSegments: 1}); g.translate(0, 0, -d / 2); return g; }
/* 📐 3d-a1h triangle budget: body primitives capped (head + hair keep the most rings — they carry the silhouette) */
const LG = {
  Sphere: (r, w = 32, h = 16, ...a) => new T.SphereGeometry(r, w >= 48 ? 24 : Math.min(w, 12), w >= 48 ? 15 : Math.min(h, 8), ...a),
  Capsule: (r, l, cs = 4, rs = 8) => new T.CapsuleGeometry(r, l, Math.min(cs, 3), Math.min(rs, 12)),
  Torus: (R, t, rs = 12, ts = 48, arc) => new T.TorusGeometry(R, t, Math.min(rs, 5), Math.min(ts, 18), arc),
  Cylinder: (a, b, h, rs = 32, ...x) => new T.CylinderGeometry(a, b, h, Math.min(rs, 16), ...x)};

/* ---------- 🎨 the ONE baked shader (skinned or rigid): per-vertex colour + shine kind · toon step · rim · toy shine · px-constant ink ---------- */
const BAKE_V = `#include <common>
#include <skinning_pars_vertex>
attribute vec3 col; attribute vec3 mk; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vM;
void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 mv = modelViewMatrix * vec4(transformed, 1.0); vN = normalize(normalMatrix * objectNormal); vV = mv.xyz; vC = col; vM = mk; gl_Position = projectionMatrix * mv; }`;
const BAKE_F = `uniform vec3 uL, uTint; uniform float uEdge, uK, uRim; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vM;
void main(){ vec3 N = normalize(vN), V = normalize(-vV), L = normalize(uL), H = normalize(L + V);
  float uSpec = vM.x, uMetal = vM.z; float ndl = dot(N, L), w = uEdge + fwidth(ndl);
  vec3 sh = pow(vC, vec3(uK * vM.y)) * uTint, lit = vC, c = mix(sh, lit, smoothstep(0.02 - w, 0.02 + w, ndl));
  if(uMetal > 0.5){ c = mix(c, lit * 1.25, smoothstep(0.55 - w, 0.55 + w, ndl) * 0.6); }
  float fr = 1.0 - max(dot(N, V), 0.0);
  c += uRim * (1.0 + uMetal) * smoothstep(0.62, 0.72, fr) * smoothstep(-0.1, 0.3, ndl) * vec3(1.0, 0.93, 0.86) * 0.55;
  float sp = pow(max(dot(N, H), 0.0), uSpec > 0.6 ? 60.0 : 150.0); c += uSpec * smoothstep(0.5 - w * 4.0, 0.5 + w * 4.0, sp) * vec3(1.0);
  gl_FragColor = vec4(c, 1.0); }`;
const BAKE_OV = `#include <common>
#include <skinning_pars_vertex>
attribute vec3 col; uniform float uW; uniform vec2 uRes; uniform vec3 uInk; varying vec3 vC;
void main(){
  #include <skinbase_vertex>
  #include <beginnormal_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 cp = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  vec2 d = (projectionMatrix * vec4(normalize(normalMatrix * objectNormal), 0.0)).xy; float L = length(d); if(L > 1e-5) cp.xy += d / L * uW * 2.0 / uRes * cp.w; if(uW < 0.05) cp = vec4(0.0, 0.0, -2.0, 1.0);
  vC = mix(uInk, col * 0.3, 0.25); gl_Position = cp; }`;
const BAKE_OF = `varying vec3 vC; void main(){ gl_FragColor = vec4(vC, 1.0); }`;
const BAKE_M = new T.ShaderMaterial({vertexShader: BAKE_V, fragmentShader: BAKE_F, uniforms: {uL: LV, uTint: {value: new T.Vector3(...S.tint)}, uEdge: {value: S.edge}, uK: {value: S.k}, uRim: {value: S.rim}}});
const BAKE_O = new T.ShaderMaterial({vertexShader: BAKE_OV, fragmentShader: BAKE_OF, side: T.BackSide, uniforms: {uW: LINE, uRes: RES, uInk: {value: new T.Vector3(...S.ink)}}});
/* 🤝 3d-i1: the target twin of the rig line — SAME program (same shader text), width + ink point at ThreeKit's pulsing target line (K.OUTU.uWt / uInkT = the map's K.things.tint) */
const BAKE_OT = K.OUTU && K.OUTU.uWt ? (() => { const m = BAKE_O.clone(); m.uniforms = {uW: K.OUTU.uWt, uRes: RES, uInk: K.OUTU.uInkT}; return m; })() : null;
function lineSwap(root, on){ if(!BAKE_OT) return; root.traverse(m => { if(m.material === (on ? BAKE_O : BAKE_OT)) m.material = on ? BAKE_OT : BAKE_O; }); }
/* the sun's direction in view space, read once per camera per frame (the first baked mesh drawn sets it for all) */
let litCam = null, litFrame = -1;
function lit(m){ m.onBeforeRender = (r, sc, cam) => { const f = r.info.render.frame; if(cam === litCam && f === litFrame) return; litCam = cam; litFrame = f;
  const sun = K.sun; if(sun){ LV.value.copy(sun.position); if(sun.target) LV.value.sub(sun.target.position); LV.value.normalize().transformDirection(cam.matrixWorldInverse); } }; return m; }

/* ---------- 😀 face decal: AvatarKit's own 2D face painters when the page has AvatarKit (same 4-pass trick as 3d-a0b), else a simple drawn face ---------- */
const FP = 256;
function paintFace(g, key, blink){ if(typeof drawHead !== 'function' || !window.AK) return simpleFace(g, key, blink);
  const k = FP / 30, hy = FP * 0.45, F = AK.presets[key] || {eyes: 'dot', mouth: 'smile'}, base = blink ? Object.assign({}, F, {eyes: ['star', 'heart', 'spiral', 'x'].includes(F.eyes) ? F.eyes : 'closed'}) : F;
  const f0 = g.fill; g.fill = function(){ if(this.fillStyle === 'rgba(255, 120, 120, 0.35)'){ this.beginPath(); return; } return f0.apply(this, arguments); };
  const pass = (face, covers, clip, from, to, sc) => { g.save(); if(clip){ g.beginPath(); g.rect(...clip); g.clip(); } g.translate(...to); g.scale(sc, sc); g.translate(-from[0], -from[1]);
    AK.headMode = 'face'; try { drawHead(g, {hair: 0}, hy, k, {face, _t: 0.3}, {skin: '#000', look: {covers}}); } finally { AK.headMode = null; } g.restore(); };
  const ey = hy + k, gap = 6.3 * k, ex = base.extras || [], eyes = Object.assign({}, base, {extras: ex.filter(x => x === 'sunglasses')}), rest = ex.filter(x => x !== 'sunglasses');
  g.fillStyle = 'rgba(255,120,140,0.33)'; for(const s of [-1, 1]){ g.beginPath(); g.ellipse(s * 9.6 * k, hy + 5.6 * k, 3.2 * k, 2 * k, 0, 0, 7); f0.call(g); }   /* blush pair */
  try {
    pass(eyes, 'mouth', [-FP / 2, 0, FP / 2 - 1.3 * k, FP], [-2 * k, ey], [-gap, ey - 1.4 * k], 1.6);
    pass(eyes, 'mouth', [1.3 * k, 0, FP / 2, FP], [5 * k, ey], [gap, ey - 1.4 * k], 1.6);
    if((base.eyes || 'dot') === 'dot'){ g.fillStyle = '#fff'; for(const x of [-gap, gap]){ g.beginPath(); g.arc(x + 0.85 * k, ey - 2.3 * k, 0.95 * k, 0, 7); f0.call(g); } }
    pass(Object.assign({}, base, {brows: null, extras: []}), 'eyes', null, [3 * k, hy + 7 * k], [0, hy + 7.4 * k], 1.2);
    if(rest.length) pass(Object.assign({}, base, {brows: null, extras: rest}), ['eyes', 'mouth'], null, [1.5 * k, ey], [0, ey], 1.2);
  } finally { g.fill = f0; } }
function simpleFace(g, key, blink){ const k = FP / 30, hy = FP * 0.45, ey = hy + k, gap = 6.3 * k, sad = key === 'sad', shock = key === 'shock', joy = key === 'joy';
  g.fillStyle = 'rgba(255,120,140,0.33)'; for(const s of [-1, 1]){ g.beginPath(); g.ellipse(s * 9.6 * k, hy + 5.6 * k, 3.2 * k, 2 * k, 0, 0, 7); g.fill(); }
  g.strokeStyle = g.fillStyle = '#2A2233'; g.lineCap = 'round'; g.lineWidth = 1.1 * k;
  for(const x of [-gap, gap]){ g.beginPath(); if(blink || joy){ g.arc(x, ey + (joy ? 0.6 * k : 0), 2 * k, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } else { g.ellipse(x, ey, 2.1 * k, 2.8 * k, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.85 * k, ey - 1.1 * k, 0.95 * k, 0, 7); g.fill(); g.fillStyle = '#2A2233'; } }
  g.beginPath(); if(shock) g.ellipse(0, hy + 7.4 * k, 1.3 * k, 1.7 * k, 0, 0, 7), g.fill(); else if(sad) g.arc(0, hy + 9 * k, 2 * k, Math.PI * 1.15, Math.PI * 1.85), g.stroke(); else g.arc(0, hy + 6 * k, 2.2 * k, Math.PI * 0.15, Math.PI * 0.85), g.stroke(); }
function faceTex(){ const c = document.createElement('canvas'); c.width = FP * 2; c.height = FP; const t = new T.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return {c, t, key: ''}; }
function setFace(F, key){ if(F.key === key) return; F.key = key; const g = F.c.getContext('2d'); g.clearRect(0, 0, F.c.width, F.c.height);
  for(let b = 0; b < 2; b++){ g.save(); g.translate(FP * (b + 0.5), 0); try { paintFace(g, key, !!b); } catch(e){ console.warn('ThreeChibi face', e); } g.restore(); } F.t.needsUpdate = true; }
function facePatch(rx, ry, rz){ const g = new T.SphereGeometry(1, 32, 20, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.85, 1.55), p = g.attributes.position, uv = g.attributes.uv;
  for(let i = 0; i < p.count; i++){ const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * rx, y * ry, z * rz); uv.setXY(i, 0.25 + x * 0.29, 0.5 + y * 0.56); } return g; }

/* ---------- 🦴 the joint tree (LOCKED 3d-a1c numbers · 3d-a2b ankle pivot 4 cm lower, at the heel) ---------- */
const PROP = {H: 0.85, L: 1.4};
const th = 1 + (PROP.L - 1) * 0.45;                                  /* limb thickness 1.18 */
const RIG = {hipY: 0.448, legX: 0.093, thigh: 0.18, shin: 0.168, waist: 0.16, spineZ: -0.12, chest: 0.175, shoulderX: 0.183, shoulderY: 0.13, upper: 0.13, fore: 0.15, palm: 0.035, neckLen: 0.05};
const ANK_D = 0.04;
const JNAMES = ['hip', 'body', 'chest', 'neck', 'head',
  'armL', 'elbowL', 'wristL', 'handL', 'armR', 'elbowR', 'wristR', 'handR', 'item',
  'legL', 'kneeL', 'ankleL', 'footL', 'legR', 'kneeR', 'ankleR', 'footR'];
const BONES = [...JNAMES, 'scarf'];
const PAIRS = [['hip', 'body'], ['body', 'chest'], ['chest', 'neck'], ['neck', 'head'],
  ['chest', 'armL'], ['armL', 'elbowL'], ['elbowL', 'wristL'], ['wristL', 'handL'], ['chest', 'armR'], ['armR', 'elbowR'], ['elbowR', 'wristR'], ['wristR', 'handR'], ['handR', 'item'],
  ['hip', 'legL'], ['legL', 'kneeL'], ['kneeL', 'ankleL'], ['ankleL', 'footL'], ['hip', 'legR'], ['legR', 'kneeR'], ['kneeR', 'ankleR'], ['ankleR', 'footR']];
/* bend joints: [joint, parent, axis (rest, root space), blend radius m] → elbows · wrists · knees · ankles · waist STRETCH instead of splitting */
const BLEND = [['chest', 'body', [0, 1, 0], 0.09]];
for(const S2 of ['L', 'R']) BLEND.push(['elbow' + S2, 'arm' + S2, [0, -1, 0], 0.045], ['wrist' + S2, 'elbow' + S2, [0, -1, 0], 0.03], ['knee' + S2, 'leg' + S2, [0, -1, 0], 0.055], ['ankle' + S2, 'knee' + S2, [0, -1, 0], 0.04]);
function makeJoints(root){ const J = {}, fs = {}, j = (n, par, pos) => { const g = grp(par, pos); g.name = n; J[n] = g; return g; };
  const hip = j('hip', root, [0, RIG.hipY, 0]);
  for(const [S2, s] of [['L', 1], ['R', -1]]){ const leg = j('leg' + S2, hip, [s * RIG.legX, 0, 0]), knee = j('knee' + S2, leg, [0, -RIG.thigh, 0]), ankle = j('ankle' + S2, knee, [0, -RIG.shin - ANK_D, 0]);
    const f = grp(ankle, [0, ANK_D, 0]); f.scale.set(th, 1 + (th - 1) * 0.6, th); fs[S2] = f; j('foot' + S2, f, [0, -0.055, 0.06]); }
  const body = j('body', hip, [0, 0, 0]), chestJ = j('chest', body, [0, RIG.waist, RIG.spineZ]), chestIn = grp(chestJ, [0, 0, -RIG.spineZ]);
  for(const [S2, s] of [['L', 1], ['R', -1]]){ const arm = j('arm' + S2, chestIn, [s * RIG.shoulderX, RIG.shoulderY, 0]), el = j('elbow' + S2, arm, [0, -RIG.upper, 0]), wr = j('wrist' + S2, el, [0, -RIG.fore, 0]);
    j('hand' + S2, wr, [0, -RIG.palm, 0.005]); }                                                                    /* palm centre = grip point (G1) */
  j('item', J.handR, [0, 0, 0]);
  const neck = j('neck', chestIn, [0, RIG.chest, 0]), head = j('head', neck, [0, RIG.neckLen, 0]);
  const hs = grp(head, [0, 0.03 + 0.24 * PROP.H - RIG.neckLen, 0]); hs.scale.setScalar(PROP.H);
  j('scarf', chestIn, [-0.06, 0.15, -0.09]);
  return {J, fs, hs, chestIn, body}; }

/* ---------- 🧵 merge: every recipe part under `top` → one geometry (col · mk per vertex); skinned when names / JP are given ---------- */
const _m4 = new T.Matrix4();
function mergeParts(top, skin){ top.updateMatrixWorld(true); const topInv = new T.Matrix4().copy(top.matrixWorld).invert(), list = [], extra = [];
  const jset = skin ? new Map(skin.names.map(n => [skin.G.J[n], n])) : null;
  top.traverse(o => { if(o.isSprite){ extra.push(o); return; } if(!o.isMesh || !o.material || !o.material.uniforms || !o.material.uniforms.uCol) return;
    let own = null; if(jset) for(let p = o.parent; p; p = p.parent) if(jset.has(p)){ own = jset.get(p); break; }
    if(!jset || own) list.push([o, own]); });
  let nv = 0, ni = 0; for(const [o] of list){ nv += o.geometry.attributes.position.count; ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), mk = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  const si = skin ? new Uint16Array(nv * 4) : null, sw = skin ? new Float32Array(nv * 4) : null;
  const sg = list.some(([o]) => o.geometry.attributes.swg) ? new Float32Array(nv * 2) : null;   /* 🌬️ h1s: hair strand tag (strand # + 1, t along it) */
  const v = new T.Vector3(), d = new T.Vector3(), nm = new T.Matrix3(), ax = new T.Vector3(); let o0 = 0, i0 = 0;
  for(const [o, own] of list){ const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, U = o.material.uniforms, n = P.count;
    _m4.multiplyMatrices(topInv, o.matrixWorld); nm.getNormalMatrix(_m4);
    const myB = skin ? (skin.blend || BLEND).filter(b => b[0] === own || b[1] === own) : null;
    for(let i = 0; i < n; i++){ const k = o0 + i;
      v.fromBufferAttribute(P, i).applyMatrix4(_m4); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
      if(skin){ const w = {[own]: 1};
        for(const [jn, pn, a, r] of myB){ const s = SS(-r, r, ax.fromArray(a).dot(d.copy(v).sub(skin.JP[jn])));
          if(own === jn){ const t = w[jn] * (1 - s); w[jn] -= t; w[pn] = (w[pn] || 0) + t; } else { const t = w[pn] * s; w[pn] -= t; w[jn] = (w[jn] || 0) + t; } }
        Object.entries(w).filter(e => e[1] > 1e-4).slice(0, 4).forEach(([jn, wt], q) => { si[k * 4 + q] = skin.names.indexOf(jn); sw[k * 4 + q] = wt; }); }
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor[k * 3] = v.x; nor[k * 3 + 1] = v.y; nor[k * 3 + 2] = v.z;
      const C = U.uCol.value, CA = g.attributes.col; if(CA){ col[k * 3] = CA.getX(i); col[k * 3 + 1] = CA.getY(i); col[k * 3 + 2] = CA.getZ(i); } else { col[k * 3] = C.x; col[k * 3 + 1] = C.y; col[k * 3 + 2] = C.z; }   /* 💇 h1a: own col (hair highlights) */
      mk[k * 3] = U.uSpec.value; mk[k * 3 + 1] = U.uK.value / S.k; mk[k * 3 + 2] = U.uMetal.value;
      if(sg && g.attributes.swg){ sg[k * 2] = g.attributes.swg.getX(i); sg[k * 2 + 1] = g.attributes.swg.getY(i); } }
    if(g.index){ const I = g.index.array; for(let q = 0; q < I.length; q++) idx[i0 + q] = I[q] + o0; i0 += I.length; } else { for(let q = 0; q < n; q++) idx[i0 + q] = o0 + q; i0 += n; }
    o0 += n; }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
  geo.setAttribute('col', new T.BufferAttribute(col, 3)); geo.setAttribute('mk', new T.BufferAttribute(mk, 3)); geo.setIndex(new T.BufferAttribute(idx, 1));
  if(skin){ geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); }
  if(sg) geo.setAttribute('swg', new T.BufferAttribute(sg, 2));
  geo.computeBoundingSphere();
  const sprites = extra.map(sp => { _m4.multiplyMatrices(topInv, sp.matrixWorld); sp.parent.remove(sp); _m4.decompose(sp.position, sp.quaternion, sp.scale); return sp; });
  for(const [o] of list){ o.parent.remove(o); o.geometry.dispose(); }   /* the parts were only a recipe */
  return {geo, parts: list.length, tris: Math.round(idx.length / 3), sprites}; }
/* skinned bake on the ghost: build → merge with weights → SkinnedMesh + ink, bound to the owner's one skeleton */
function bakeSkin(A, build){ const t0 = performance.now(), G = A.ghost; build(G, A.add, A.C);
  const M = mergeParts(G.root, {G, names: A.names || BONES, JP: A.JP, blend: A.blend});
  const mesh = lit(new T.SkinnedMesh(M.geo, BAKE_M)), ol = new T.SkinnedMesh(M.geo, BAKE_O); mesh.castShadow = true; mesh.frustumCulled = ol.frustumCulled = false;
  mesh.add(ol); A.root.add(mesh); mesh.bind(A.skel, new T.Matrix4()); ol.bind(A.skel, new T.Matrix4());
  return {mesh, parts: M.parts, tris: M.tris, ms: performance.now() - t0}; }
/* rigid bake: build at the holder origin → ONE mesh + ink (sprites such as the lantern glow ride along) */
function bakeRigid(holder, build, C){ const t0 = performance.now(), tmp = new T.Group(); build(tmp, mkAdd(), C || PAL0);
  const ST = tagStrands(tmp), M = mergeParts(tmp), g = new T.Group(); let mesh, spring = null;   /* 🔗 3d-isp: an item with a strand (chain · cape) = small skinned mesh + spring */
  if(ST.length){ const r = springMesh(g, M.geo, ST); mesh = r.mesh; spring = r.W; } else { mesh = lit(new T.Mesh(M.geo, BAKE_M)); mesh.add(new T.Mesh(M.geo, BAKE_O)); g.add(mesh); }
  mesh.castShadow = true; M.sprites.forEach(sp => g.add(sp)); holder.add(g); return {g, mesh, parts: M.parts, tris: M.tris, ms: performance.now() - t0, spring}; }
function drop(it){ if(!it) return; if(it.spring) it.spring.skel.dispose(); it.g.parent && it.g.parent.remove(it.g); it.mesh.geometry.dispose(); it.g.children.forEach(c => { if(c.isSprite){ c.material.map && c.material.map.dispose(); c.material.dispose(); } }); }

/* ---------- 🎨 palette: the default Explorer colours + whatever the game's look gives (lookOf(avatar) or any of these keys as #hex) ---------- */
const PAL0 = {skin: '#C68654', hair: '#3A2418', top: '#FF6FA5', trim: '#F4F4F4', shoe: '#F7F2EA', sole: '#E2481B',
  tunic: '#2F8F6B', tunicTrim: '#F2D16B', cape: '#E04A3A', capeTrim: '#F2D16B', shorts: '#7A5230', belt: '#5B3A22', buckle: '#E8B923', bag: '#B5783E', bagFlap: '#9A6232', scarf: '#E2481B', boot: '#6B4A2E', bootCuff: '#C8A878',
  hat: '#D8B27A', hatBand: '#B5452E', lanternMetal: '#C9A24A', lanternGlass: '#FFD27A', charm: '#E8B923', feather: '#2EC4B6', teeTop: '#FFC93C', teeTrim: '#F4F4F4', teeShorts: '#3D5A99'};
function palette(look){ const C = Object.assign({}, PAL0); look = look || {};
  Object.keys(PAL0).forEach(k => { if(isHex(look[k])) C[k] = look[k]; });
  if(isHex(look.hairCol)) C.hair = look.hairCol;
  if(isHex(look.top) && !isHex(look.teeTop)) C.teeTop = look.top;
  if(isHex(look.bottom) && look.outfit !== 'dress' && !isHex(look.teeShorts)) C.teeShorts = look.bottom;
  return C; }

/* ---------- 🧑 the body: skin + head + hair cap (always) + the outfit (body slot) ---------- */
function buildSkin(G, add, O, C){ const {J, hs} = G;
  for(const S2 of ['L', 'R']){ add(J['leg' + S2], LG.Capsule(0.073, RIG.thigh - 0.1, 8, 20), C.skin, [0, -RIG.thigh / 2, 0]);
    add(J['knee' + S2], LG.Sphere(0.07, 18, 12), C.skin); add(J['knee' + S2], LG.Capsule(0.068, RIG.shin - 0.09, 8, 20), C.skin, [0, -RIG.shin / 2, 0]);
    add(J['arm' + S2], LG.Sphere(0.085, 24, 16), C[O.sleeve], [0, -0.02, 0], null, [1, 0.92, 1]);
    add(J['arm' + S2], LG.Capsule(0.047, RIG.upper - 0.07, 6, 16), C.skin, [0, -RIG.upper / 2 - 0.01, 0]);
    add(J['elbow' + S2], LG.Sphere(0.047, 16, 12), C.skin); add(J['elbow' + S2], LG.Capsule(0.045, RIG.fore - 0.09, 6, 16), C.skin, [0, -RIG.fore / 2, 0]);
    add(J['wrist' + S2], LG.Sphere(0.042, 14, 10), C.skin); add(J['hand' + S2], LG.Sphere(0.059, 20, 14), C.skin, [0, 0.008, 0]); }
  add(J.neck, LG.Cylinder(0.045, 0.05, 0.07, 16), C.skin, [0, 0.02, 0]);
  add(hs, LG.Sphere(0.3, 48, 32), C.skin, null, null, [1.04, 0.95, 1]);
  for(const s of [-1, 1]) add(hs, LG.Sphere(0.05, 16, 12), C.skin, [s * 0.305, -0.03, 0], null, [0.6, 1, 0.8]);
  /* 💇 h1a: the hair cap + fringe moved to the rigid hairdo (HAIRDOS) → a hair swap never rebakes the body */
  O.build(G, add, C); }
const TUNIC = [[0.17, 0.0], [0.168, 0.09], [0.158, 0.16], [0.152, 0.25], [0.142, 0.31], [0.1, 0.33], [0.0, 0.335]];
const OUTFITS = {
  adv: {name: '🧭 Tunic', sleeve: 'tunic', build(G, add, C){ const {J, chestIn, body} = G;
    for(const S2 of ['L', 'R']){ add(J['leg' + S2], LG.Capsule(0.082, 0.05, 8, 20), C.shorts, [0, -0.05, 0]); add(J['wrist' + S2], LG.Torus(0.048, 0.013, 8, 20), C.tunicTrim, [0, 0.015, 0], [Math.PI / 2, 0, 0]); }
    add(body, lathe(densify(TUNIC, 0.025), 16), C.tunic);
    add(body, lathe([[0.0, -0.06], [0.215, -0.06], [0.205, -0.03], [0.18, 0.03], [0.168, 0.06]], 16), C.tunic);
    add(body, LG.Torus(0.212, 0.013, 8, 36), C.tunicTrim, [0, -0.055, 0], [Math.PI / 2, 0, 0]);
    add(body, LG.Torus(0.17, 0.024, 8, 36), C.belt, [0, 0.07, 0], [Math.PI / 2, 0, 0]);
    add(body, new T.BoxGeometry(0.06, 0.05, 0.02), C.buckle, [0, 0.07, 0.19], null, null, 'metal');
    const bag = grp(body, [0.19, 0.03, 0.06]); bag.rotation.y = 0.6;   /* 3d-a3b: bag on the off (left) hip */
    add(bag, LG.Capsule(0.06, 0.05, 6, 16), C.bag, [0, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.55]);
    add(bag, new T.BoxGeometry(0.13, 0.055, 0.075), C.bagFlap, [0, 0.035, 0.005]);
    add(bag, LG.Sphere(0.014, 10, 8), C.buckle, [0, 0.02, 0.045], null, null, 'metal');
    add(chestIn, LG.Torus(0.2, 0.014, 8, 40, Math.PI * 1.1), C.belt, [0, -0.03, 0], [0.12, Math.PI / 2, -0.78]);
    add(chestIn, LG.Torus(0.11, 0.035, 10, 28), C.scarf, [0, 0.15, 0], [Math.PI / 2, 0, 0]);
    add(J.scarf, LG.Capsule(0.03, 0.12, 6, 12), C.scarf, [0, -0.07, -0.02], [0.4, 0, 0.2], [1.3, 1, 0.5]); }},
  dress: {name: '👗 Dress', sleeve: 'top', skirt: 0.29, build(G, add, C){ const {chestIn, body} = G;
    add(body, lathe(densify(TUNIC.slice(1), 0.025), 16), C.top);
    add(body, lathe([[0.0, -0.14], [0.27, -0.14], [0.292, -0.125], [0.285, -0.1], [0.25, -0.03], [0.2, 0.05], [0.168, 0.11]], 18), C.top);
    add(body, LG.Torus(0.285, 0.018, 8, 40), C.trim, [0, -0.125, 0], [Math.PI / 2, 0, 0]);
    add(chestIn, LG.Torus(0.105, 0.02, 8, 28), C.trim, [0, 0.17, 0], [Math.PI / 2, 0, 0]); }},
  tee: {name: '👕 Tee', sleeve: 'teeTop', build(G, add, C){ const {J, chestIn, body} = G;
    for(const S2 of ['L', 'R']) add(J['leg' + S2], LG.Capsule(0.083, 0.06, 8, 20), C.teeShorts, [0, -0.055, 0]);
    add(body, lathe(densify(TUNIC.slice(1), 0.025), 16), C.teeTop);
    add(body, lathe([[0.0, -0.075], [0.19, -0.075], [0.186, -0.02], [0.176, 0.04], [0.17, 0.1]], 16), C.teeShorts);
    add(body, LG.Torus(0.17, 0.014, 8, 36), C.teeTrim, [0, 0.095, 0], [Math.PI / 2, 0, 0]);
    add(body, starGeo(0.042, 0.012), '#FF6F61', [0.065, 0.2, 0.142], [-0.06, 0.4, 0], null, 'gloss');
    add(chestIn, LG.Torus(0.1, 0.018, 8, 28), C.teeTrim, [0, 0.168, 0], [Math.PI / 2, 0, 0]); }}};

/* ---------- 👟 feet slot: skinned on the ghost ankle (fs) + foot (toes) — stretches at the ankle like the body, no body rebake ---------- */
const FEET = {
  bare: {name: '🦶 Bare', build(G, add, C){ for(const S2 of ['L', 'R']){ add(G.fs[S2], LG.Sphere(1, 20, 14), C.skin, [0, -0.045, -0.005], null, [0.06, 0.05, 0.064]);
    add(G.J['foot' + S2], LG.Sphere(1, 20, 14), C.skin, [0, -0.008, 0.0], null, [0.064, 0.044, 0.075]); } }},
  sneak: {name: '👟 Sneakers', build(G, add, C){ for(const S2 of ['L', 'R']){ add(G.fs[S2], LG.Sphere(1, 24, 16), C.shoe, [0, -0.055, -0.01], null, [0.08, 0.058, 0.08]);
    add(G.J['foot' + S2], LG.Sphere(1, 28, 18), C.shoe, [0, 0.0, -0.01], null, [0.085, 0.06, 0.09]);
    add(G.J['foot' + S2], LG.Torus(0.068, 0.014, 8, 24), C.sole, [0, 0.035, -0.045], [Math.PI / 2, 0, 0], [1, 1.35, 1]); } }},
  boots: {name: '🥾 Boots', build(G, add, C){ for(const S2 of ['L', 'R']){ const f = G.fs[S2];
    add(f, lathe([[0.0, -0.08], [0.072, -0.08], [0.078, 0.02], [0.074, 0.09], [0.0, 0.09]], 12), C.boot);   /* 3d-a2 fix: built outward (was inside-out) */
    add(f, LG.Torus(0.075, 0.018, 8, 24), C.bootCuff, [0, 0.085, 0], [Math.PI / 2, 0, 0]);
    add(f, LG.Sphere(1, 20, 14), C.boot, [0, -0.06, -0.005], null, [0.075, 0.05, 0.075]);
    add(G.J['foot' + S2], LG.Sphere(1, 24, 16), C.boot, [0, -0.005, -0.005], null, [0.08, 0.055, 0.085]); } }},
  rain: {name: '🌧️ Rain boots', build(G, add){ for(const S2 of ['L', 'R']){ const f = G.fs[S2], Y = '#FFC93C';
    add(f, lathe([[0.0, -0.08], [0.079, -0.08], [0.084, 0.02], [0.08, 0.13], [0.0, 0.13]], 12), Y, null, null, null, 'gloss');
    add(f, LG.Torus(0.081, 0.013, 8, 24), '#E2481B', [0, 0.128, 0], [Math.PI / 2, 0, 0]);
    add(f, LG.Sphere(1, 20, 14), Y, [0, -0.06, -0.005], null, [0.08, 0.052, 0.08], 'gloss');
    add(G.J['foot' + S2], LG.Sphere(1, 24, 16), Y, [0, -0.005, -0.005], null, [0.085, 0.058, 0.09], 'gloss'); } }}};

/* ---------- 🎩 head slot (rigid on the head) · hair buns sit low under a brim, high otherwise ---------- */
const HEAD = {
  none: {name: '🚫 None', buns: 'high'},
  hat: {name: '🤠 Explorer', buns: 'low', build(g, add, C){ const h = grp(g, [0, 0.2, -0.02]); h.rotation.set(-0.18, 0, 0.06);
    add(h, new T.CylinderGeometry(0.42, 0.44, 0.03, 32), C.hat);
    add(h, new T.SphereGeometry(0.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.hat, [0, 0.01, 0], null, [1.05, 0.85, 1.05]);
    add(h, new T.CylinderGeometry(0.287, 0.287, 0.05, 32, 1, true), C.hatBand, [0, 0.04, 0]);
    add(h, new T.CapsuleGeometry(0.022, 0.16, 4, 8), C.feather, [0.25, 0.12, -0.05], [0.2, 0, -0.55], [1, 1, 0.35], 'gloss'); }},
  cap: {name: '🧢 Cap', buns: 'low', build(g, add){ const h = grp(g, [0, 0.135, -0.03]); h.rotation.set(-0.3, 0, 0);
    add(h, new T.SphereGeometry(0.352, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#2E86DE', null, null, [1.03, 0.9, 1.04]);
    add(h, new T.CylinderGeometry(0.25, 0.25, 0.022, 20, 1, false, -Math.PI / 2, Math.PI), '#2E86DE', [0, 0.005, 0.2], [0.18, 0, 0], [1.05, 1, 1.05]);
    add(h, new T.SphereGeometry(0.035, 10, 8), '#FFD23F', [0, 0.32, 0], null, [1, 0.6, 1]);
    add(h, starGeo(0.07, 0.014), '#FFD23F', [0, 0.17, 0.3], [-0.55, 0, 0], null, 'gloss'); }},
  crown: {name: '👑 Crown', buns: 'high', build(g, add){ const h = grp(g, [0, 0.315, -0.03]); h.rotation.set(-0.22, 0, 0.05); const GOLD = '#E8B923';
    add(h, new T.CylinderGeometry(0.16, 0.15, 0.065, 24), GOLD, null, null, null, 'metal');
    for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; add(h, new T.ConeGeometry(0.035, 0.1, 8), GOLD, [Math.sin(a) * 0.15, 0.075, Math.cos(a) * 0.15], null, null, 'metal');
      add(h, new T.SphereGeometry(0.018, 8, 6), '#FFF4C9', [Math.sin(a) * 0.15, 0.13, Math.cos(a) * 0.15], null, null, 'gloss'); }
    add(h, new T.SphereGeometry(0.03, 12, 8), '#FF4D6D', [0, 0.0, 0.158], null, [1, 1, 0.5], 'gloss'); }}};
/* ---------- 💇 h1a hair (🧊 3DKit chat, 2026-12-04): AvatarKit's hairdos BUILT IN CODE, one rigid bake on the head (A.hold.hair) — a hair swap never rebakes the body ----------
   build(g, add, C, o) in head space (head ball r 0.3 at the origin · face = +z · o.low = a brim sits on top → tuck / squash)
   highlights = vertex colours on the 'hair' parts only (ties / ribbons keep their own colour) · HL_KEYS order = AvatarKit HIGHLIGHTS */
/* 📐 budget: a hairdo ≤ 4 000 triangles (today's cap + buns = 3 048) */
const HAIR_BUDGET = 4000;
const HAIR_KEYS = ['short', 'long', 'puffs', 'spiky', 'bun', 'curly', 'mohawk', 'braids', 'ponytail', 'pigtails', 'spacebuns', 'afro', 'rainbow'];
const HL_KEYS = ['none', 'streaks', 'tips', 'ombre', 'twotone', 'rainbow'];
const RAINBOW = ['#FF4D6D', '#FF9F1C', '#FFD23F', '#4CB963', '#2CA6DE', '#7B5FE0'];
const TIE = '#FF4D6D';
/* the cap (top + back) + 4 fringe locks — every hairdo but the afro starts here */
function hairCap(g, add, C){
  add(g, LG.Sphere(0.325, 48, 32, 0, Math.PI * 2, 0, 1.75), C.hair, [0, 0.015, -0.025], [-0.42, 0, 0], [1.06, 1, 1.02], 'hair');
  [[-0.17, 0.115, 0.215, 0.5], [-0.06, 0.15, 0.245, 0.15], [0.06, 0.15, 0.245, -0.15], [0.17, 0.115, 0.215, -0.5]].forEach(([x, y, z, r]) =>
    add(g, LG.Sphere(1, 24, 16), C.hair, [x, y, z], [0.5, 0, r], [0.085, 0.06, 0.05], 'hair')); }
/* one plait: 6 fat beads that lean left / right in turn + a bow + a soft tuft (hangs from the group's origin, down its -y) */
function plait(g, add, C, s){
  add(g, LG.Sphere(1, 10, 7), C.hair, [0, 0.0, 0], null, [0.08, 0.085, 0.08], 'hair');
  for(let i = 0; i < 6; i++){ const w = i % 2 ? 1 : -1, r = 0.068 - i * 0.004;
    add(g, LG.Sphere(1, 8, 6), C.hair, [w * 0.014, -0.075 - i * 0.068, 0], [0, 0, w * 0.5], [r, r * 1.05, r * 0.92], 'hair'); }
  const yB = -0.075 - 6 * 0.068 + 0.03;
  add(g, LG.Torus(0.036, 0.017, 8, 18), TIE, [0, yB, 0], [Math.PI / 2, 0, 0], null, 'gloss');
  for(const b of [-1, 1]) add(g, LG.Sphere(1, 8, 6), TIE, [b * 0.045, yB, 0.03], [0, 0, b * 0.5], [0.04, 0.026, 0.018], 'gloss');
  add(g, new T.ConeGeometry(0.045, 0.09, 10), C.hair, [0, yB - 0.055, 0], [Math.PI, 0, 0], [1, 1, 0.85], 'hair'); }
/* 🌬️ h1s (h1a+, 🧊 3DKit chat): swinging strands. A strand = a group whose pieces hang from its origin down its -y.
   len = how far down it bends (head space) · bones 1 | 2 · f = spring Hz (lower = floppier) · d = damping per 1/60 s · max = cone limit (rad) from rest
   fade = the top part (t < fade) stays glued to the head · fwd = how far it may swing toward the face (+z) · g = gravity (head units / s²) · lift = jump float (the head drops → the tips float out, it lands → they flick down) */
const HAIR_SWING = {
  long:  {len: 0.62, bones: 2, f: 1.7, d: 0.9,  max: 0.5,  fade: 0.3,  fwd: 0.08, g: 3, lift: 0.8},
  cheek: {len: 0.4,  bones: 1, f: 2.6, d: 0.88, max: 0.3,  fade: 0.35, fwd: 0.12, g: 3, lift: 0.5},
  braid: {len: 0.5,  bones: 2, f: 1.3, d: 0.92, max: 0.75, fade: 0.1,  fwd: 0.45, g: 4, lift: 1.3},
  pony:  {len: 0.52, bones: 2, f: 1.1, d: 0.92, max: 0.95, fade: 0.06, fwd: 0.3, g: 4, lift: 1.5},
  pig:   {len: 0.42, bones: 2, f: 1.5, d: 0.92, max: 0.8,  fade: 0.08, fwd: 0.4,  g: 4, lift: 1.5}};
const _dn = new T.Vector3(0, -1, 0);
function strand(g, pos, key, dir, rot){ const s = grp(g, pos); if(dir) s.quaternion.setFromUnitVectors(_dn, new T.Vector3(...dir).normalize()); if(rot) s.rotation.set(...rot); s.userData.swing = key; return s; }
const HAIRDOS = {
  /* today's look (cap + 2 buns with ties) — every avatar keeps it until its own hairdo is set */
  classic: {name: '🎀 Classic buns', build(g, add, C, o){ hairCap(g, add, C); const low = o.low;
    for(const s of [-1, 1]){ add(g, new T.SphereGeometry(0.135, 20, 14), C.hair, [s * 0.255, low ? 0.12 : 0.2, low ? -0.09 : -0.05], null, low ? [0.9, 0.9, 0.9] : null, 'hair');
      add(g, new T.TorusGeometry(0.06, 0.016, 8, 20), TIE, [s * 0.19, low ? 0.09 : 0.16, low ? -0.06 : -0.02], [0, s * 0.9, 0.3], null, 'gloss'); } }},
  /* 🪢 Braids (AvatarKit 7): cap with a middle part + a plait from behind each ear, draped over the front of the shoulders */
  braids: {name: '🪢 Braids', long: true, build(g, add, C){ hairCap(g, add, C);
    add(g, LG.Sphere(0.31, 20, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.4), C.hair, [0, 0.0, -0.035], [-0.25, 0, 0], [1.06, 1.05, 1.0], 'hair');   /* nape */
    for(const s of [-1, 1]){ const b = strand(g, [s * 0.25, -0.05, 0.05], 'braid', null, [-0.42, 0, s * 0.05]); plait(b, add, C, s); } }},   /* 🌬️ swings */
  /* 🌀 Afro (AvatarKit 11): a big round cloud behind + above the face, puffy edge, curly hairline · under a brim it squashes down */
  afro: {name: '🌀 Afro', build(g, add, C, o){ const low = o.low, c = grp(g, [0, low ? -0.01 : 0.06, -0.14]); if(low) c.scale.set(1.04, 0.74, 1.04);
    add(c, LG.Sphere(0.4, 12, 8), C.hair, null, null, [1.12, 1, 1.02], 'hair');
    const N = 26, GA = Math.PI * (3 - Math.sqrt(5));
    for(let i = 0; i < N; i++){ const y = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - y * y), a = i * GA, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      if(z > 0.35 && y < 0.55) continue;                                   /* keep the face open */
      add(c, LG.Sphere(1, 10, 7), C.hair, [x * 0.415, y * 0.375, z * 0.385], null, [0.12, 0.11, 0.11], 'hair'); }
    for(let i = -3; i <= 3; i++){ const a = i * 0.27;                    /* curly hairline over the forehead */
      add(g, LG.Sphere(1, 8, 6), C.hair, [Math.sin(a) * 0.29, 0.17 + Math.cos(a * 1.6) * 0.035 - (low ? 0.02 : 0), Math.cos(a) * 0.215], null, [0.075, 0.07, 0.06], 'hair'); } }}};
/* ---- the other 11 AvatarKit hairdos (h1a roll-out, Aowu 23:24 "go") — small pieces = LG.Sphere(1, 10, 7) / (1, 8, 6) to keep ≤ HAIR_BUDGET ---- */
const ball = (g, add, C, pos, scl, rot) => add(g, LG.Sphere(1, 10, 7), C.hair, pos, rot || null, scl, 'hair');
const tie = (g, add, pos, rot, r) => add(g, LG.Torus(r || 0.05, 0.016, 8, 18), TIE, pos, rot || [0, 0, 0], null, 'gloss');
/* curls on a dome (golden spiral) — curly · rainbow; keeps the face open */
function curls(g, add, C, n, R, sz, yMin, low){ const GA = Math.PI * (3 - Math.sqrt(5));   /* low (brim on top) = only the curls below the brim line */
  for(let i = 0; i < n; i++){ const y = 1 - (i + 0.5) / n * (1 - yMin), rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * GA, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if(z > 0.45 && y < 0.6) continue; if(low && y > 0.3) continue; ball(g, add, C, [x * R * 1.06, y * R + 0.03, z * R - 0.03], [sz, sz * 0.92, sz]); } }
/* a tail of tapering beads from `from` along dir (unit-ish), n beads */
function tail(g, add, C, from, dir, n, r0, step){ for(let i = 0; i < n; i++){ const r = r0 * (1 - i * 0.12), k = i * step;
  ball(g, add, C, [from[0] + dir[0] * k, from[1] + dir[1] * k, from[2] + dir[2] * k], [r, r * 1.15, r]); }
  const e = n * step; add(g, new T.ConeGeometry(r0 * 0.55, step * 1.2, 8), C.hair, [from[0] + dir[0] * e, from[1] + dir[1] * e, from[2] + dir[2] * e], [Math.PI, 0, 0], null, 'hair'); }
Object.assign(HAIRDOS, {
  /* ✂️ Short (0): the cap + little tufts over the ears */
  short: {name: '✂️ Short', build(g, add, C){ hairCap(g, add, C); for(const s of [-1, 1]) ball(g, add, C, [s * 0.285, 0.02, -0.06], [0.06, 0.1, 0.09], [0, 0, s * 0.2]); }},
  /* 💁 Long (1): cap + a long sheet down the back + a lock framing each cheek */
  long: {name: '💁 Long', long: true, build(g, add, C){ hairCap(g, add, C);
    add(strand(g, [0, 0.02, -0.17], 'long'), LG.Capsule(0.27, 0.42, 3, 12), C.hair, [0, -0.22, 0.04], [0.12, 0, 0], [1.12, 1, 0.55], 'hair');   /* 🌬️ the back sheet swings, its top stays on the head */
    for(const s of [-1, 1]) add(strand(g, [s * 0.27, 0.06, 0.05], 'cheek'), LG.Capsule(0.075, 0.3, 3, 10), C.hair, [0, -0.2, 0], [-0.12, 0, s * 0.08], [1, 1, 0.8], 'hair'); }},
  /* 🧁 Puffs (2): two big round puffs high on the sides (low under a brim) */
  puffs: {name: '🧁 Puffs', build(g, add, C, o){ hairCap(g, add, C);
    for(const s of [-1, 1]){ add(g, LG.Sphere(0.165, 24, 12), C.hair, [s * 0.31, o.low ? 0.06 : 0.17, -0.06], null, o.low ? [0.85, 0.85, 0.85] : null, 'hair');
      tie(g, add, [s * 0.22, o.low ? 0.06 : 0.15, -0.05], [0, s * Math.PI / 2, 0], 0.055); } }},
  /* ⚡ Spiky (3): a fan of spikes on top (folded down under a brim) */
  spiky: {name: '⚡ Spiky', build(g, add, C, o){ hairCap(g, add, C); const k = o.low ? 0.45 : 1;
    for(let i = 0; i < 7; i++){ const a = (i - 3) * 0.36; add(g, new T.ConeGeometry(0.1, 0.3 * k, 6), C.hair, [Math.sin(a) * 0.2, 0.27 + Math.cos(a) * 0.05 * k, -0.02 - (i % 2) * 0.08], [-0.3, 0, -a * 1.15], null, 'hair'); }
    for(let i = 0; i < 4; i++) add(g, new T.ConeGeometry(0.085, 0.24 * k, 6), C.hair, [(i - 1.5) * 0.1, 0.1 + Math.abs(i - 1.5) * -0.03, -0.27], [-2.0, 0, (i - 1.5) * 0.35], null, 'hair'); }},
  /* 🍩 Bun (4): one bun on top (at the back under a brim) */
  bun: {name: '🍩 Bun', build(g, add, C, o){ hairCap(g, add, C); const p = o.low ? [0, 0.08, -0.31] : [0, 0.33, -0.1];
    add(g, LG.Sphere(0.14, 24, 12), C.hair, p, null, [1, 0.9, 1], 'hair'); tie(g, add, [p[0], p[1] - (o.low ? 0 : 0.08), p[2] + (o.low ? 0.07 : 0.02)], o.low ? [0, 0, 0] : [Math.PI / 2, 0, 0], 0.07); }},
  /* 🌀 Curly (5): a dome of curls */
  curly: {name: '➰ Curly', build(g, add, C, o){ hairCap(g, add, C); curls(g, add, C, o.low ? 34 : 22, 0.33, 0.1, -0.15, o.low); }},
  /* 🦔 Mohawk (6): a buzz cap + a crest of fins front to back (flat under a brim) */
  mohawk: {name: '🦔 Mohawk', build(g, add, C, o){ add(g, LG.Sphere(0.31, 48, 32, 0, Math.PI * 2, 0, 1.7), C.hair, [0, 0.01, -0.02], [-0.42, 0, 0], [1.03, 1, 1.01], 'hair');
    for(let i = 0; i < 6; i++){ const a = 0.5 - i * 0.4, h = (o.low ? 0.08 : 0.28) - Math.abs(i - 2) * 0.025; add(g, new T.ConeGeometry(0.075, h, 6), C.hair, [0, Math.cos(a) * (0.3 + h * 0.35) + 0.02, Math.sin(a) * (0.3 + h * 0.35) - 0.02], [a, 0, 0], [0.5, 1, 1.6], 'hair'); } }},
  /* 🎀 Ponytail (8): a scrunchie at the back + a tail of beads curving down */
  ponytail: {name: '🎀 Ponytail', long: true, build(g, add, C, o){ hairCap(g, add, C); const y = o.low ? 0.02 : 0.18;
    tie(g, add, [0, y, -0.3], [0.5, 0, 0], 0.055); tail(strand(g, [0, y - 0.04, -0.37], 'pony', [0, -0.92, -0.3]), add, C, [0, 0, 0], [0, -1, 0], 5, 0.085, 0.085); }},   /* 🌬️ swings from the scrunchie */
  /* 🎀 Pigtails (9): two ties by the ears + a tail on each side */
  pigtails: {name: '🎀 Pigtails', long: true, build(g, add, C){ hairCap(g, add, C);
    for(const s of [-1, 1]){ tie(g, add, [s * 0.3, 0.06, -0.06], [0, s * Math.PI / 2, 0], 0.045); tail(strand(g, [s * 0.36, 0.0, -0.06], 'pig', [s * 0.35, -0.94, 0]), add, C, [0, 0, 0], [0, -1, 0], 4, 0.075, 0.08); } }},
  /* 🐼 Space buns (10): two buns on top (sideways under a brim) */
  spacebuns: {name: '🐼 Space buns', build(g, add, C, o){ hairCap(g, add, C);
    for(const s of [-1, 1]){ const p = o.low ? [s * 0.28, 0.1, -0.12] : [s * 0.17, 0.33, -0.04]; add(g, LG.Sphere(0.12, 24, 12), C.hair, p, null, null, 'hair');
      tie(g, add, [p[0] * (o.low ? 0.8 : 0.85), p[1] - (o.low ? 0 : 0.07), p[2]], o.low ? [0, s * Math.PI / 2, 0] : [Math.PI / 2, 0, 0], 0.06); } }},
  /* 🌈 Rainbow (12): AvatarKit draws it as curls in rainbow → curls + ⭐ rainbow stripes */
  rainbow: {name: '🌈 Rainbow', build(g, add, C, o){ HAIRDOS.curly.build(g, add, C, o); }}});
/* look → hair state (key · highlight · highlight colour) */
function hairOf(look){ look = look || {}; const key = HAIRDOS[look.hairdo] ? look.hairdo : 'classic';
  const hl = typeof look.hl === 'string' ? Math.max(0, HL_KEYS.indexOf(look.hl)) : (look.hl | 0);
  return {key, hl: hl > 0 && hl < HL_KEYS.length ? hl : 0, hlCol: isHex(look.hlCol) ? look.hlCol : '#F2E3B3'}; }
/* 🎨 highlights: painted PER HAIR PIECE before the merge (a 'col' attribute that mergeParts keeps), only on 'hair' pieces (ties / bows keep their colour).
   h1a bug (Aowu 23:24): painting the merged mesh per vertex smeared thin stripes into a soft gold patch; per triangle in head space gave stair-steps (the cap is tilted).
   Now: big pieces (the cap, nape, afro core) stripe along their OWN columns (30° = 2 sphere columns → straight, crisp) · small pieces (fringe locks, braid beads, curls) = one colour each, every other one
   tips · ombre = soft per-vertex gradient down the whole hairdo (head-space y) · two-tone = left | right per triangle · rainbow (⭐ stripes across the strands) = 6 colours round the columns / down the beads */
const _v = new T.Vector3();
function paintHair(top, H, base){ const mode = H.key === 'rainbow' ? 5 : H.hl; if(!mode) return; top.updateMatrixWorld(true);
  const inv = new T.Matrix4().copy(top.matrixWorld).invert(), hl = col3(H.hlCol), RB = RAINBOW.map(col3), list = [];
  top.traverse(o => { if(o.isMesh && o.material.uniforms && Math.abs(o.material.uniforms.uSpec.value - KIND.hair.spec) < 0.01) list.push(o); });
  const M4 = o => new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); let y0 = 9, y1 = -9;
  list.forEach(o => { const P = o.geometry.attributes.position, m = M4(o); for(let i = 0; i < P.count; i++){ const y = _v.fromBufferAttribute(P, i).applyMatrix4(m).y; if(y < y0) y0 = y; if(y > y1) y1 = y; } });
  const span = Math.max(0.01, y1 - y0), mix = (c, t, arr, k) => { arr[k] = base.x + (c.x - base.x) * t; arr[k + 1] = base.y + (c.y - base.y) * t; arr[k + 2] = base.z + (c.z - base.z) * t; };
  let small = 0;
  list.forEach(o => { const hard = mode === 1 || mode === 4 || mode === 5, tris = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, big = tris > 250;   /* big = the cap / nape (≥ 250 triangles) */
    if(hard && o.geometry.index) o.geometry = o.geometry.toNonIndexed();
    const g = o.geometry, P = g.attributes.position, n = P.count, col = new Float32Array(n * 3), m = M4(o), idx = big ? 0 : small++;
    if(!hard) for(let i = 0; i < n; i++){ const d = (y1 - _v.fromBufferAttribute(P, i).applyMatrix4(m).y) / span; mix(hl, mode === 2 ? SS(0.62, 0.72, d) : SS(0.3, 1.0, d), col, i * 3); }
    else for(let i = 0; i < n; i += 3){ const lx = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, ly = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, lz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
      const band = Math.floor((Math.atan2(lx, lz) + Math.PI) / (Math.PI / 6)); let c = hl, t;
      if(mode === 4) t = _v.set(lx, ly, lz).applyMatrix4(m).x > 0 ? 1 : 0;
      else if(mode === 1) t = (big ? band : idx) & 1;
      else { _v.set(lx, ly, lz).applyMatrix4(m); c = RB[big ? band % 6 : ((Math.floor((y1 - _v.y) / 0.07 + _v.x / 0.12) % 6) + 6) % 6]; t = 1; }
      for(let q = 0; q < 3; q++) mix(c, t, col, (i + q) * 3); }
    g.setAttribute('col', new T.BufferAttribute(col, 3)); }); }
/* (re)bake the hairdo on the head — called by the head slot (brim → low) and by setHair */
function bakeHair(A){ if(A.swing && A.swing.skel) A.swing.skel.dispose(); drop(A.gear.hair); const H = A.hair || (A.hair = hairOf(null)), D = HAIRDOS[H.key] || HAIRDOS.classic, low = (HEAD[A.L.head] || {}).buns === 'low';
  const t0 = performance.now(), tmp = new T.Group(); D.build(tmp, mkAdd(), A.C, {low}); paintHair(tmp, H, col3(A.C.hair));
  const ST = tagStrands(tmp), M = mergeParts(tmp), g = new T.Group();
  let mesh; if(ST.length){ mesh = swingMesh(A, g, M.geo, ST); } else { A.swing = null; mesh = lit(new T.Mesh(M.geo, BAKE_M)); mesh.add(new T.Mesh(M.geo, BAKE_O)); g.add(mesh); }
  mesh.castShadow = true; A.hold.hair.add(g);
  return A.gear.hair = {g, mesh, parts: M.parts, tris: M.tris, ms: performance.now() - t0, strands: ST.length}; }
/* 🌬️ h1s: every piece inside a strand gets swg = (strand # + 1, t along the strand 0 → 1) — measured in the strand's own space (head space after the merge) */
function tagStrands(top){ top.updateMatrixWorld(true); const inv = new T.Matrix4().copy(top.matrixWorld).invert(), ST = [], m = new T.Matrix4(), v = new T.Vector3();
  top.traverse(o => { if(!o.userData || !o.userData.swing || !SPR(o.userData.swing)) return; const O = SPR(o.userData.swing), i = ST.length;
    const sm = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), p0 = new T.Vector3().setFromMatrixPosition(sm), dir = _dn.clone().transformDirection(sm);
    ST.push({key: o.userData.swing, o: O, p0, dir, len: O.len}); const sInv = new T.Matrix4().copy(o.matrixWorld).invert();
    o.traverse(c => { if(!c.isMesh) return; m.multiplyMatrices(sInv, c.matrixWorld); const P = c.geometry.attributes.position, a = new Float32Array(P.count * 2);
      for(let k = 0; k < P.count; k++){ v.fromBufferAttribute(P, k).applyMatrix4(m); a[k * 2] = i + 1; a[k * 2 + 1] = Math.max(0, Math.min(1.2, -v.y / O.len)); }
      c.geometry.setAttribute('swg', new T.BufferAttribute(a, 2)); }); });
  return ST; }
/* 🔗 3d-isp: ONE spring engine for hair and items. Strand = n bones (O.bones 1–6) down its rest dir, seg = len / n · rest = no rotation, so a bone's quaternion IS its swing.
   weights: hair (n ≤ 2) keeps the h1s curve · O.hard (chain links) = each piece rides ONE bone · else smooth blend between neighbour bones */
const ITEM_SPRING = {
  chain: {len: 0.3, bones: 5, hard: true, f: 0.35, d: 0.975, max: 4, max2: 1.7, fade: 0, fwd: 9, g: 7, lift: 0},
  cape:  {len: 0.5, bones: 3, f: 1.6, d: 0.92, max: 0.75, max2: 0.35, fade: 0.06, fwd: 0.02, g: 3, lift: 1.0}};
const SPR = k => HAIR_SWING[k] || ITEM_SPRING[k];
function springMesh(g, geo, ST, on){ const root = new T.Bone(), bones = [root]; g.add(root);
  ST.forEach(s => { const n = Math.max(1, Math.min(6, s.o.bones | 0)); s.n = n; s.seg = s.len / n; s.b = []; s.bi = []; s.T = []; let par = root;
    for(let k = 0; k < n; k++){ const b = new T.Bone(); if(k) b.position.copy(s.dir).multiplyScalar(s.seg); else b.position.copy(s.p0); par.add(b); s.b.push(b); s.bi.push(bones.push(b) - 1); s.T.push(new T.Vector3()); par = b; }
    s.b1 = s.b[0]; });
  const G = geo.attributes.swg, nv = G.count, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4);
  for(let k = 0; k < nv; k++){ const id = Math.round(G.getX(k)), t = G.getY(k); if(!id){ sw[k * 4] = 1; continue; }
    const s = ST[id - 1], O = s.o, n = s.n, r = O.fade > 0 ? SS(0, O.fade, t) : (t > 0 ? 1 : 0); si[k * 4] = 0; sw[k * 4] = 1 - r;
    if(O.hard){ si[k * 4 + 1] = s.bi[Math.min(n - 1, Math.floor(t * n))]; sw[k * 4 + 1] = r; }
    else if(n <= 2){ const w2 = n > 1 ? r * SS(0.3, 0.85, t) : 0; si[k * 4 + 1] = s.bi[0]; sw[k * 4 + 1] = r - w2; if(n > 1){ si[k * 4 + 2] = s.bi[1]; sw[k * 4 + 2] = w2; } }
    else { const f = Math.max(0, Math.min(n - 1, t * n - 0.5)), k0 = Math.floor(f), a = k0 < n - 1 ? SS(0, 1, f - k0) : 0;
      si[k * 4 + 1] = s.bi[k0]; sw[k * 4 + 1] = r * (1 - a); if(a > 0){ si[k * 4 + 2] = s.bi[k0 + 1]; sw[k * 4 + 2] = r * a; } } }
  geo.deleteAttribute('swg'); geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  g.updateMatrixWorld(true); const skel = new T.Skeleton(bones);   /* g is not in the scene yet → inverses = holder space */
  const mesh = lit(new T.SkinnedMesh(geo, BAKE_M)), ol = new T.SkinnedMesh(geo, BAKE_O); mesh.frustumCulled = ol.frustumCulled = false;
  mesh.add(ol); g.add(mesh); mesh.bind(skel, new T.Matrix4()); ol.bind(skel, new T.Matrix4());
  return {mesh, W: {g, S: ST, skel, on: on !== false, ms: 0}}; }
function swingMesh(A, g, geo, ST){ const r = springMesh(g, geo, ST, A.swing ? A.swing.on : true); A.swing = r.W; return r.mesh; }
/* 🌬️ the spring: each strand point is a Verlet particle in WORLD space (so run / jump / turn / a slash leaves it behind), pulled back to where the rigid holder
   would put it (spring f Hz), air-damped, pulled down (g), kept at its length, held in a cone (max · max2 per joint) and off the face / body (fwd), above the floor → bone quaternions */
const _s0 = new T.Vector3(), _sd = new T.Vector3(), _sl = new T.Vector3(), _sq = new T.Quaternion(), _sQ = new T.Quaternion(), _sQi = new T.Quaternion(), _sI = new T.Quaternion(), _smi = new T.Matrix4(), _sv = new T.Vector3(), _sa = new T.Vector3(), _so = new T.Vector3(), _sp = new T.Vector3();
function coneLimit(d, rest, max, fwd){ if(d.z - rest.z > fwd){ d.z = rest.z + fwd; d.normalize(); } if(max >= Math.PI) return d;
  _sq.setFromUnitVectors(rest, d); const a = 2 * Math.acos(Math.min(1, Math.abs(_sq.w))); if(a > max){ _sq.copy(_sI.identity().slerp(_sq, max / a)); d.copy(rest).applyQuaternion(_sq); } return d; }
function springStep(W, dt, off, floorY){ if(!W) return; const t0 = performance.now();
  if(off || !W.on){ W.S.forEach(s => { s.b.forEach(b => b.quaternion.identity()); s.x = null; }); return; }
  if(!(dt > 0)) return; dt = Math.min(dt, 0.1);
  W.g.updateWorldMatrix(true, false); const M = W.g.matrixWorld; _smi.copy(M).invert();
  const sub = Math.min(6, Math.max(1, Math.ceil(dt * 60 - 0.01))), h = dt / sub;
  for(const s of W.S){ const O = s.o, n = s.n, P0 = _s0.copy(s.p0).applyMatrix4(M);
    for(let k = 0; k < n; k++) s.T[k].copy(s.p0).addScaledVector(s.dir, s.seg * (k + 1)).applyMatrix4(M);
    const sc = P0.distanceTo(s.T[0]) / s.seg, L = s.seg * sc;
    if(!s.x || s.x[0].distanceTo(s.T[0]) > L * n * 3){ s.py = s.vy = undefined; s.x = s.T.map(v => v.clone()); s.q = s.T.map(v => v.clone()); }   /* first frame / teleport → start at rest */
    const w2 = (2 * Math.PI * O.f) ** 2, dmp = Math.pow(O.d, h * 60), gy = -O.g * sc;
    /* lift: the pivot's up / down acceleration pushes the tips out along the strand's own sideways lean (falling = they float up, landing = they flick down) */
    const vy = s.py === undefined ? 0 : (P0.y - s.py) / dt, ay = s.vy === undefined ? 0 : Math.max(-40, Math.min(40, (vy - s.vy) / dt)); s.py = P0.y; s.vy = vy;
    const out = _so.subVectors(s.T[0], P0).setY(0); if(out.lengthSq() < 1e-8) out.set(0, 0, -1).transformDirection(M).setY(0); out.normalize().multiplyScalar(-ay * (O.lift || 0) * h * h);
    for(let it = 0; it < sub; it++){
      for(let k = 0; k < n; k++){ const x = s.x[k], q = s.q[k]; _sv.subVectors(x, q).multiplyScalar(dmp); q.copy(x);
        x.add(_sv).addScaledVector(_sd.subVectors(s.T[k], x), w2 * h * h).add(out); x.y += gy * h * h; if(floorY != null && x.y < floorY) x.y = floorY; }
      let pr = P0; for(let k = 0; k < n; k++){ s.x[k].sub(pr).setLength(L).add(pr); pr = s.x[k]; } }
    /* back to holder space: cone + body limits → bone quaternions (each bone's rest dir = s.dir in its parent) */
    _sp.copy(s.p0); _sQ.identity(); _sa.copy(s.dir);
    for(let k = 0; k < n; k++){ const d = _sl.copy(s.x[k]).applyMatrix4(_smi).sub(_sp).normalize(); coneLimit(d, _sa, k ? (O.max2 || O.max * 0.8) : O.max, O.fwd);
      _sa.copy(d); _sQi.copy(_sQ).invert(); s.b[k].quaternion.setFromUnitVectors(s.dir, _sv.copy(d).applyQuaternion(_sQi)); _sQ.multiply(s.b[k].quaternion);
      _sp.addScaledVector(d, s.seg); s.x[k].copy(_sp).applyMatrix4(M); } }
  W.ms = performance.now() - t0; }
const swingHair = (A, dt) => springStep(A.swing, dt, A.springOff, null);
/* ✋ grip spring: a stiff held item (fore grip) lags behind its hand (spring f Hz, damping z), overshoots past the hit, settles · stretches along its axis on fast arcs */
const GRIP_SPRING = {light: {f: 3.4, z: 0.34, lag: 0.6, st: 0.22}, mid: {f: 2.8, z: 0.38, lag: 0.55, st: 0.16}, heavy: {f: 2.1, z: 0.42, lag: 0.45, st: 0.1}};
const _g1 = new T.Quaternion(), _g2 = new T.Quaternion(), _g3 = new T.Quaternion(), _gv = new T.Vector3();
function gripSpring(A, g, card, dt){ const S = g.userData.gs;
  if(!card || card.hold !== 'fore' || A.springOff){ if(S){ g.scale.set(1, 1, 1); g.userData.gs = null; } return; }
  const P = GRIP_SPRING[card.weight] || GRIP_SPRING.light; g.parent.updateWorldMatrix(true, false); g.parent.getWorldQuaternion(_g3); _g1.copy(_g3).multiply(g.quaternion);   /* the aimed pose (world) */
  if(!S){ g.userData.gs = {q: _g1.clone(), w: new T.Vector3(), sp: 0}; return; }
  if(!(dt > 0)) return; dt = Math.min(dt, 0.05); const om = 2 * Math.PI * P.f;
  _g2.copy(_g1).multiply(_g3.copy(S.q).invert()); if(_g2.w < 0){ _g2.x = -_g2.x; _g2.y = -_g2.y; _g2.z = -_g2.z; _g2.w = -_g2.w; }
  const ang = 2 * Math.acos(Math.min(1, _g2.w)), sn = Math.sqrt(Math.max(1e-12, 1 - _g2.w * _g2.w)); _gv.set(_g2.x / sn, _g2.y / sn, _g2.z / sn);
  S.w.addScaledVector(_gv, ang * om * om * dt).multiplyScalar(Math.max(0, 1 - 2 * P.z * om * dt));
  const wl = S.w.length(); if(wl > 1e-6){ _g2.setFromAxisAngle(_gv.copy(S.w).divideScalar(wl), wl * dt); S.q.premultiply(_g2).normalize(); }
  _g2.copy(_g1).multiply(_g3.copy(S.q).invert()); const a2 = 2 * Math.acos(Math.min(1, Math.abs(_g2.w))); if(a2 > P.lag){ S.q.copy(_g1).slerp(_g3.copy(S.q), P.lag / a2); }   /* never more than `lag` behind */
  g.parent.getWorldQuaternion(_g3); g.quaternion.copy(_g3.invert().multiply(S.q));
  S.sp += (wl - S.sp) * Math.min(1, dt * 25); const st = 1 + Math.min(P.st, Math.max(0, S.sp - 4) * 0.025);   /* stretch along the item axis (y), volume kept */
  const ax = card.axis || [0, 1, 0]; if(Math.abs(ax[1]) > 0.9) g.scale.set(1 / Math.sqrt(st), st, 1 / Math.sqrt(st)); }
const springStats = it => it && it.spring ? {strands: it.spring.S.length, bones: it.spring.skel.bones.length, ms: +it.spring.ms.toFixed(3), deg: Math.round(Math.max(0, ...it.spring.S.map(s => 2 * Math.acos(Math.min(1, Math.abs(s.b[0].quaternion.w))))) * 180 / Math.PI)} : null;
const swingStats = A => A.swing ? {strands: A.swing.S.length, bones: A.swing.skel.bones.length, ms: +A.swing.ms.toFixed(3), on: A.swing.on, deg: Math.round(Math.max(0, ...A.swing.S.map(s => 2 * Math.acos(Math.min(1, Math.abs(s.b[0].quaternion.w))))) * 180 / Math.PI)} : {strands: 0, bones: 0, ms: 0, on: false};
/* CH.setHair(A, key, {hl, hlCol, col}) — swap the hairdo / highlight / colour live (rigid: no body rebake) */
function setHair(A, key, opt){ opt = opt || {}; const H = Object.assign({}, A.hair, key ? {key: HAIRDOS[key] ? key : 'classic'} : {});
  if(opt.hl !== undefined) H.hl = typeof opt.hl === 'string' ? Math.max(0, HL_KEYS.indexOf(opt.hl)) : opt.hl | 0;
  if(isHex(opt.hlCol)) H.hlCol = opt.hlCol; if(isHex(opt.col)) A.C.hair = opt.col;
  A.hair = H; A.swaps++; const r = bakeHair(A); A.stat.last = {slot: 'hair', key: H.key, ms: +r.ms.toFixed(1), rebake: false}; return r; }

/* ---------- ✋ 3d-a3 held items: each has its OWN grip card (3D Grip Guide §3) — mesh built in ITEM space (handle centre at the origin), the card places it in the palm ----------
   hold: fore (in the palm) · back (strapped to the back of the forearm) · hang (dangles, stays world-down) · two (later)
   pos / rot = the grip in palm space (m · rad) · axis = the action end in item space · rest = where the action end points at rest · weight = light | mid | heavy
   aim = per-pose root-space direction for the axis (main items default to G6: wave up + out · sit forward on the ground · crouch forward past the knees) */
const AIM_MAIN = {wave: [-0.5, 1, -0.15], sit: [-0.55, -0.05, 1], crouch: [-0.35, 0.45, 1]};   /* 3d-a3b: main = the RIGHT hand (-x) */
const MAIN = {
  none: {name: '🚫 None'},
  /* 🗡️ 3d-a3b (Aowu 14:52): a sword cuts with its EDGE → blade rolled 90° so the edges face down / up (like the mallet head), flat to the side */
  sword: {name: '🗡️ Sword', grip: {hold: 'fore', pos: [0, 0, 0.01], rot: [-0.4208, 1.0208, Math.PI / 2], axis: [0, 1, 0], edge: [1, 0, 0], rest: 'up', weight: 'light'}, build(s, add){
    add(s, new T.CylinderGeometry(0.02, 0.022, 0.12, 12), '#6B4A2E');
    add(s, new T.BoxGeometry(0.16, 0.035, 0.05), '#C9A24A', [0, 0.07, 0], null, null, 'metal');
    const bl = new T.CylinderGeometry(0.03, 0.03, 0.42, 4, 1); bl.scale(1, 1, 0.3); bl.rotateY(Math.PI / 4); add(s, bl, '#C9D3DE', [0, 0.29, 0], null, null, 'metal');
    add(s, new T.ConeGeometry(0.03, 0.08, 4), '#C9D3DE', [0, 0.54, 0], [0, Math.PI / 4, 0], [1, 1, 0.3], 'metal'); }},
  wand: {name: '🪄 Wand', grip: {hold: 'fore', pos: [0, 0, 0.01], rot: [1.15, 0, 0.55], axis: [0, 1, 0], rest: 'forward', weight: 'light'}, build(s, add){
    add(s, new T.CylinderGeometry(0.014, 0.019, 0.32, 10), '#7B5FE0', [0, 0.08, 0]);
    add(s, new T.TorusGeometry(0.02, 0.008, 6, 12), '#FFD23F', [0, 0.2, 0], [Math.PI / 2, 0, 0], null, 'metal');
    add(s, starGeo(0.075, 0.03), '#FFD23F', [0, 0.3, 0], [0, 0.5, 0], null, 'gloss'); }},
  /* 🔨 3d-a3 (Aowu 13:45): head DOWN at the side, ready to act — fist near the handle end, head hangs below, striking faces point forward (the swing way) */
  mallet: {name: '🔨 Mallet', grip: {hold: 'fore', pos: [0, -0.005, 0.012], rot: [Math.PI - 0.32, -Math.PI / 2, 0], axis: [0, 1, 0], rest: 'down', weight: 'heavy',
      aim: {wave: [-0.45, 1, 0.1], sit: [-0.5, -0.15, 1], crouch: [-0.3, -0.2, 1], run: [-0.35, -0.55, 1]}}, build(s, add){
    add(s, new T.CylinderGeometry(0.018, 0.02, 0.3, 10), '#B5783E', [0, 0.07, 0]);
    add(s, new T.CylinderGeometry(0.07, 0.07, 0.17, 16), '#FF6F61', [0, 0.25, 0], [0, 0, Math.PI / 2], null, 'gloss');
    for(const x of [-1, 1]) add(s, new T.CylinderGeometry(0.074, 0.074, 0.025, 16), '#F4F4F4', [x * 0.09, 0.25, 0], [0, 0, Math.PI / 2]); }},
  /* ⛓️ 3d-isp Flail: a short handle + a 5-link chain on springs + a spiky ball — the chain hangs, swings, whips on a slash and lies on the ground */
  flail: {name: '⛓️ Flail', grip: {hold: 'fore', pos: [0, 0, 0.01], rot: [-0.4208, 1.0208, Math.PI / 2], axis: [0, 1, 0], rest: 'up', weight: 'mid'}, build(s, add){
    add(s, new T.CylinderGeometry(0.02, 0.024, 0.2, 12), '#6B4A2E', [0, 0.03, 0]);
    add(s, new T.SphereGeometry(0.03, 12, 8), '#C9A24A', [0, -0.08, 0], null, null, 'metal');
    add(s, new T.CylinderGeometry(0.03, 0.026, 0.03, 12), '#C9A24A', [0, 0.14, 0], null, null, 'metal');
    const c = strand(s, [0, 0.155, 0], 'chain', [0, 1, 0]), O = ITEM_SPRING.chain, sg = O.len / O.bones;   /* rests straight up the handle line: gravity drops it the first frame */
    for(let i = 0; i < O.bones; i++) add(c, new T.TorusGeometry(0.022, 0.007, 6, 14), '#9AA6B2', [0, -(i + 0.5) * sg, 0], [0, i % 2 ? Math.PI / 2 : 0, 0], [1, 1.35, 1], 'metal');
    const b = grp(c, [0, -O.len - 0.06, 0]); add(b, new T.SphereGeometry(0.065, 18, 12), '#5D6B78', null, null, null, 'metal');
    for(const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0.7, 0.7, 0], [-0.7, -0.7, 0], [0, 0.7, 0.7], [0, -0.7, -0.7]]){ const v = new T.Vector3(...d).normalize();
      const cn = add(b, new T.ConeGeometry(0.02, 0.05, 6), '#C9D3DE', [v.x * 0.075, v.y * 0.075, v.z * 0.075], null, null, 'metal'); cn.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); } }}};
/* 🧣 3d-isp back slot (on the upper back, rides the chest): a cape = one 3-bone cloth strand, flares at the hem, wraps round the shoulders */
function capeGeo(w, h, th, R){ const g = new T.BoxGeometry(w, h, th, 8, 10, 1), P = g.attributes.position;
  for(let i = 0; i < P.count; i++){ let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const d = (h / 2 - y) / h; x *= 1 + d * 0.45;   /* 0 at the collar → 1 at the hem */
    const a = x / R, rr = R - z + Math.cos(x / w * Math.PI * 5) * 0.012 * d;   /* soft folds, deeper at the hem */
     P.setXYZ(i, Math.sin(a) * rr, y - h / 2, R - Math.cos(a) * rr - d * 0.03); }   /* no mirror → the winding (outside face + ink) stays right */
  g.computeVertexNormals(); return g; }
const BACK = {
  none: {name: '🚫 None'},
  cape: {name: '🧣 Cape', build(g, add, C){ const c = strand(g, [0, 0, 0], 'cape');
    add(c, capeGeo(0.3, 0.52, 0.018, 0.19), C.cape || '#E04A3A'); add(c, capeGeo(0.302, 0.03, 0.024, 0.19), C.capeTrim || '#F2D16B', [0, -0.5, 0], null, null, 'gloss');
    add(g, LG.Torus(0.12, 0.02, 8, 24, Math.PI), C.capeTrim || '#F2D16B', [0, 0.02, 0.18], [Math.PI / 2, 0, Math.PI], [1, 0.8, 1], 'gloss');   /* collar over the shoulders */
    for(const x of [-1, 1]) add(g, new T.SphereGeometry(0.028, 12, 8), C.capeTrim || '#F2D16B', [x * 0.12, 0.0, 0.2], null, [1, 1, 0.6], 'metal'); }}};
const OFF = {
  none: {name: '🚫 None'},
  lantern: {name: '🏮 Lantern', grip: {hold: 'hang', pos: [0, -0.05, 0.02], rot: [0, 0, 0], axis: [0, -1, 0], rest: 'down', weight: 'light'}, build(ln, add, C){
    add(ln, new T.TorusGeometry(0.03, 0.007, 6, 16, Math.PI), C.lanternMetal, null, null, null, 'metal');
    const b = grp(ln, [0, -0.1, 0]);
    add(b, new T.CylinderGeometry(0.045, 0.05, 0.02, 12), C.lanternMetal, [0, 0.06, 0], null, null, 'metal');
    add(b, new T.CylinderGeometry(0.04, 0.04, 0.09, 12), C.lanternGlass, [0, 0.005, 0], null, null, 'gloss');
    add(b, new T.CylinderGeometry(0.05, 0.045, 0.02, 12), C.lanternMetal, [0, -0.05, 0], null, null, 'metal');
    const gl = glow('#FFC24A', 0.42); gl.position.set(0, 0.005, 0); b.add(gl); }},
  /* 🛡️ 3d-a3 (Aowu 13:45): on the BACKHAND — strapped to the back of the forearm, face out (and a little forward) */
  shield: {name: '🛡️ Shield', grip: {hold: 'back', pos: [0.072, 0.1, 0.0], rot: [0, -0.35, -0.06], axis: [1, 0, 0], rest: 'out', weight: 'mid'}, build(s, add){
    add(s, new T.CylinderGeometry(0.15, 0.15, 0.03, 24), '#2E86DE', null, [0, 0, Math.PI / 2]);
    add(s, new T.TorusGeometry(0.15, 0.016, 6, 28), '#E8B923', null, [0, Math.PI / 2, 0], null, 'metal');
    add(s, new T.SphereGeometry(0.045, 14, 10), '#E8B923', [0.02, 0, 0], null, [0.6, 1, 1], 'metal');
    add(s, starGeo(0.06, 0.01), '#F4F4F4', [0.018, 0, 0], [0, Math.PI / 2, 0]);   /* 3d-a3b: face out on the LEFT forearm = +x */
    add(s, new T.BoxGeometry(0.02, 0.05, 0.13), '#6B4A2E', [-0.022, 0.05, 0]); add(s, new T.BoxGeometry(0.02, 0.05, 0.13), '#6B4A2E', [-0.022, -0.06, 0]); }},   /* + 2 straps on the inside */
  /* 📘 3d-a3 (Aowu 13:45): in the FOREHAND — in the palm, carried in front of the body, cover out */
  book: {name: '📘 Book', grip: {hold: 'fore', pos: [0.01, -0.04, 0.072], rot: [1.531, 0.263, -0.077], axis: [0, 0, 1], rest: 'forward', weight: 'light'}, build(s, add){
    add(s, new T.BoxGeometry(0.16, 0.2, 0.045), '#7B5FE0');
    add(s, new T.BoxGeometry(0.15, 0.185, 0.04), '#FFF8E7', [-0.008, 0, 0]);
    add(s, new T.BoxGeometry(0.012, 0.2, 0.047), '#5B3FC0', [0.08, 0, 0]);
    add(s, starGeo(0.035, 0.006), '#FFD23F', [0, 0.02, 0.024], null, null, 'gloss'); }}};
/* 🪙 charm (rigid on the upper back's front, rides every bow) */
const CHARM = {
  none: {name: '🚫 None'},
  coin: {name: '🪙 Coin', build(g, add, C){ add(g, new T.CylinderGeometry(0.035, 0.035, 0.012, 20), C.charm, null, [Math.PI / 2, 0, 0], null, 'metal');
    add(g, starGeo(0.018, 0.004), '#FFF4C9', [0, 0, 0.008], null, null, 'gloss'); }},
  star: {name: '⭐ Star', build(g, add){ add(g, starGeo(0.045, 0.014), '#FFD23F', null, null, null, 'gloss'); }},
  lotus: {name: '🪷 Lotus', build(g, add){ for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + Math.PI / 2; add(g, new T.SphereGeometry(1, 10, 8), '#FF9DC2', [Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0], [0, 0, a - Math.PI / 2], [0.016, 0.03, 0.008], 'gloss'); }
    add(g, new T.SphereGeometry(0.013, 10, 8), '#FFD23F', [0, 0, 0.008], null, null, 'gloss'); }}};
const SLOTS = {head: HEAD, body: OUTFITS, main: MAIN, off: OFF, feet: FEET, charm: CHARM, back: BACK};
const SLOT_ORDER = ['body', 'feet', 'head', 'main', 'off', 'charm', 'back'];
const PRESETS = {adv: {head: 'hat', body: 'adv', main: 'sword', off: 'lantern', feet: 'boots', charm: 'coin'},
  dress: {head: 'none', body: 'dress', main: 'sword', off: 'none', feet: 'sneak', charm: 'none'},
  tee: {head: 'cap', body: 'tee', main: 'mallet', off: 'shield', feet: 'rain', charm: 'star'}};
const BODY_OF = {dress: 'dress', robe: 'dress', tee: 'tee', hoodie: 'tee', overalls: 'tee'};

/* ---------- 🧑 makeAvatar(load, {look}) — load = {preset?, head, body, main, off, feet, charm} · look = lookOf(avatar) or palette keys ---------- */
function makeAvatar(load, opt){ opt = opt || {}; load = load || {}; const look = opt.look || null, root = new T.Group(); root.userData.ink = true;   /* ✏️ 3d-k2: characters + held items keep their ink under K.inkRule('key') */
  const L = Object.assign({}, PRESETS[load.preset] || PRESETS.adv, look && BODY_OF[look.outfit] ? {body: BODY_OF[look.outfit]} : {}, load); delete L.preset;
  const live = makeJoints(root), ghostRoot = new T.Group(), ghost = makeJoints(ghostRoot); ghost.root = ghostRoot; ghostRoot.updateMatrixWorld(true);
  const JP = {}; BONES.forEach(n => JP[n] = new T.Vector3().setFromMatrixPosition(ghost.J[n].matrixWorld));
  const bones = BONES.map(n => { const b = new T.Bone(); b.name = 'b_' + n; live.J[n].add(b); return b; });
  const skel = new T.Skeleton(bones, BONES.map(n => new T.Matrix4().copy(ghost.J[n].matrixWorld).invert()));
  const A = {root, J: live.J, live, ghost, JP, skel, L, C: palette(look), add: mkAdd(), parts: {}, gear: {}, held: {}, stat: {}, blink: 2 + Math.random() * 2, swaps: 0, rebakes: 0, mood: 'happy', mk: null, once: null, hair: hairOf(look)};
  A.hold = {head: grp(live.hs), hair: grp(live.hs), main: live.J.item, off: live.J.handL, charm: grp(live.chestIn, [0.075, 0.08, 0.14]), back: grp(live.chestIn, [0, 0.15, -0.18])};
  A.hold.charm.rotation.x = -0.25;
  A.parts.scarf = live.J.scarf; A.parts.head = live.J.head;
  const F = faceTex(); const fm = new T.Mesh(facePatch(0.316, 0.29, 0.305), new T.MeshBasicMaterial({map: F.t, transparent: true, alphaTest: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
  fm.renderOrder = 2; live.hs.add(fm); setFace(F, 'happy'); A.F = F; A.faceMesh = fm;
  for(const s of SLOT_ORDER) setSlot(A, s, L[s], true);
  if(opt.joints) showJoints(A, true);
  root.userData.av = A; root.userData.head = 1.22; root.userData.kitTarget = on => lineSwap(root, on);   /* 🤝 3d-i1: K.things target line + bubble height */
  return A; }
/* 🔵 joint dots + bone sticks (made on first use, drawn on top) */
function showJoints(A, on){ if(!A.mk && on){ const mk = new T.Group(); A.root.add(mk); A.mk = mk; A.dots = {};
    const JC = {hip: '#FF3B6B', body: '#FF8A3B', chest: '#FFB13B', neck: '#FFD23F', head: '#FFF27A', item: '#B388FF'}, dg = new T.SphereGeometry(0.02, 12, 8);
    JNAMES.forEach(n => { const d = new T.Mesh(dg, new T.MeshBasicMaterial({color: JC[n] || (/L$/.test(n) ? '#3BC8FF' : '#4BE38A'), depthTest: false, transparent: true})); d.renderOrder = 20; mk.add(d); A.dots[n] = d; });
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(PAIRS.length * 6), 3));
    A.lines = new T.LineSegments(lg, new T.LineBasicMaterial({color: 0xffffff, depthTest: false, transparent: true, opacity: 0.9})); A.lines.renderOrder = 19; A.lines.frustumCulled = false; mk.add(A.lines); }
  if(A.mk) A.mk.visible = !!on; }

/* ---------- 🔁 setSlot(A, slot, key) — swap one slot live (works mid-walk: skinned bakes use the ghost, rigid items their holder) ---------- */
function setSlot(A, slot, key, first){ const D = SLOTS[slot] && SLOTS[slot][key]; if(!D) return null; A.L[slot] = key; let r;
  if(slot === 'body'){ if(A.body){ A.root.remove(A.body.mesh); A.body.mesh.geometry.dispose(); }
    r = A.body = bakeSkin(A, (G, add, C) => buildSkin(G, add, D, C)); if(!first) A.rebakes++; }
  else if(slot === 'feet'){ if(A.feet){ A.root.remove(A.feet.mesh); A.feet.mesh.geometry.dispose(); } r = A.feet = bakeSkin(A, D.build); }
  else { if(slot === 'main' && A.sw && A.held.main === false){ A.sw.parent && A.sw.parent.remove(A.sw); }
    drop(A.gear[slot]); A.gear[slot] = r = D.build ? bakeRigid(A.hold[slot], D.build, A.C) : null;
    const gp = D.grip; if(r && gp){ r.g.position.fromArray(gp.pos); r.g.rotation.fromArray(gp.rot); }
    if(slot === 'head') bakeHair(A);
    if(slot === 'main' || slot === 'off'){ A.held[slot] = !!r; A[slot === 'main' ? 'sw' : 'ow'] = r ? r.g : null;
      A['grip' + (slot === 'main' ? '' : 'Off')] = r ? {p: r.g.position.clone(), q: r.g.quaternion.clone(), par: r.g.parent, card: gp || null} : null; }
    if(slot === 'off') A.parts.lantern = gp && gp.hold === 'hang' && r ? r.g : null; }
  if(!first) A.swaps++;
  A.stat.last = {slot, key, ms: r ? +r.ms.toFixed(1) : 0, rebake: slot === 'body'};
  return r; }
function card(A, slot){ const D = SLOTS[slot][A.L[slot]]; return D && D.grip && A.held[slot] ? D.grip : null; }
function avStats(A){ const g = Object.values(A.gear).filter(Boolean); return {bodyTris: A.body.tris, feetTris: A.feet.tris, gearTris: g.reduce((s, x) => s + x.tris, 0),
  calls: 2 + 2 + 1 + g.reduce((s, x) => s + 2 + x.g.children.filter(c => c.isSprite).length, 0), bones: A.skel.bones.length, bodyParts: A.body.parts, rebakes: A.rebakes, swaps: A.swaps}; }
function setMood(A, key){ A.mood = key; setFace(A.F, key); }
function disposeAvatar(A){ if(A.root.parent) A.root.parent.remove(A.root); if(A.sw && A.sw.parent) A.sw.parent.remove(A.sw);
  [A.body, A.feet].forEach(b => b && b.mesh.geometry.dispose()); Object.values(A.gear).forEach(drop); A.gear = {};
  A.F.t.dispose(); A.faceMesh.geometry.dispose(); A.faceMesh.material.dispose();
  if(A.mk){ A.mk.traverse(o => { if(o.material) o.material.dispose(); }); A.lines.geometry.dispose(); A.dots.hip.geometry.dispose(); } }

/* ---------- 🎬 poses: every joint gets a target, eased; feet (or seat) kept on the ground ---------- */
const POSES = ['idle', 'look', 'walk', 'run', 'jump', 'kick', 'sit', 'crouch', 'bend', 'wave', 'tpose'];
const ZERO = () => { const o = {}; JNAMES.forEach(n => o[n] = [0, 0, 0]); o.seat = false; o.air = 0; return o; };
function target(p, t, adv){ const o = ZERO(), sn = Math.sin, br = sn(t * 2.2);
  const restArms = () => { o.armL[2] = adv ? -0.3 : -0.16; o.armR[2] = 0.16; o.elbowL[0] = adv ? -0.7 : -0.45; o.elbowR[0] = -0.5; o.wristR[0] = -0.15; };
  if(p === 'idle'){ restArms(); o.head[0] = br * 0.04; o.chest[0] = br * 0.015; o.kneeL[0] = o.kneeR[0] = 0.05; }
  if(p === 'look'){ restArms(); const u = t * 0.9;                                                                  /* 👀 head: turn · nod · tilt, neck shares a little */
    o.head[1] = sn(u) * 0.85; o.neck[1] = sn(u) * 0.25; o.head[0] = sn(u * 1.7) * 0.35; o.neck[0] = sn(u * 1.7) * 0.1; o.head[2] = sn(u * 0.8 + 1) * 0.25; o.chest[1] = sn(u) * 0.12; }
  if(p === 'walk' || p === 'run'){ const r = p === 'run', ph = t * (r ? 10 : 6.2), a = r ? 0.95 : 0.5;
    for(const [S2, sg] of [['L', 1], ['R', -1]]){ const sw = sn(ph) * sg, swing = sn(ph - 1.25) * sg;   /* swing > 0 while the leg travels back→front */
      o['leg' + S2][0] = sw * a; o['knee' + S2][0] = 0.08 + Math.max(0, swing) * (r ? 1.6 : 0.8);
      o['ankle' + S2][0] = -Math.max(0, -sw) * 0.3 + Math.max(0, sw) * Math.max(0, swing) * 0.6;                       /* heel strike → push-off */
      o['foot' + S2][0] = -Math.max(0, sw) * (r ? 0.6 : 0.45);                                                         /* toes bend up at push-off */
      o['arm' + S2][0] = -sw * (r ? 0.9 : 0.45); o['elbow' + S2][0] = r ? -1.35 : -0.45; o['wrist' + S2][0] = r ? -0.2 : -0.1; }
    o.armL[2] = -0.14; o.armR[2] = 0.14;
    o.body[0] = r ? 0.1 : 0.02; o.chest[0] = r ? 0.14 : 0.03; o.body[1] = sn(ph) * (r ? 0.08 : 0.04); o.chest[1] = sn(ph) * (r ? 0.1 : 0.05); o.head[1] = -sn(ph) * (r ? 0.15 : 0.08); o.head[0] = r ? -0.18 : 0;
    o.air = r ? Math.abs(Math.cos(ph)) * 0.03 : 0; }
  if(p === 'jump'){ const u = (t % 1.6) / 1.6;
    if(u < 0.22 || u > 0.78){ const k = u < 0.22 ? u / 0.22 : (1 - u) / 0.22, c = Math.sin(Math.min(1, k) * Math.PI / 2);
      o.legL[0] = o.legR[0] = -0.75 * c; o.kneeL[0] = o.kneeR[0] = 1.45 * c; o.ankleL[0] = o.ankleR[0] = -0.7 * c; o.body[0] = 0.2 * c; o.chest[0] = 0.2 * c; o.head[0] = -0.2 * c;
      o.armL[0] = o.armR[0] = 0.6 * c; o.elbowL[0] = o.elbowR[0] = -0.4; }
    else { const v = (u - 0.22) / 0.56; o.air = Math.sin(v * Math.PI) * 0.42;
      o.legL[0] = -0.5; o.legR[0] = -0.2; o.kneeL[0] = 1.1; o.kneeR[0] = 0.6; o.ankleL[0] = o.ankleR[0] = 0.45; o.footL[0] = o.footR[0] = 0.2;     /* toes point */
      o.armL[0] = o.armR[0] = -2.6; o.armL[2] = -0.3; o.armR[2] = 0.3; o.elbowL[0] = o.elbowR[0] = -0.2; o.wristL[0] = o.wristR[0] = 0.3; o.chest[0] = -0.12; o.head[0] = -0.2; } }
  if(p === 'sit'){ o.seat = true; o.legL[0] = o.legR[0] = -1.45; o.legL[2] = -0.12; o.legR[2] = 0.12; o.kneeL[0] = o.kneeR[0] = 0.35; o.ankleL[0] = o.ankleR[0] = -0.3; o.footL[0] = o.footR[0] = -0.2;
    o.body[0] = -0.04; o.chest[0] = -0.06; o.armL[0] = o.armR[0] = 0.35; o.armL[2] = -0.35; o.armR[2] = 0.35; o.elbowL[0] = o.elbowR[0] = -0.2; o.wristL[0] = o.wristR[0] = 0.5;
    o.head[2] = br * 0.08; o.head[1] = sn(t * 0.7) * 0.3; }
  if(p === 'crouch'){ o.legL[0] = o.legR[0] = -1.15; o.legL[2] = -0.15; o.legR[2] = 0.15; o.kneeL[0] = o.kneeR[0] = 2.1; o.ankleL[0] = o.ankleR[0] = -0.95; o.footL[0] = o.footR[0] = -0.5;
    o.body[0] = 0.25; o.chest[0] = 0.25; o.neck[0] = -0.25; o.head[0] = -0.2;
    o.armL[0] = o.armR[0] = -0.9; o.elbowL[0] = o.elbowR[0] = -0.9; o.armL[2] = -0.1; o.armR[2] = 0.1; o.wristL[0] = o.wristR[0] = 0.3; }
  if(p === 'wave'){ restArms(); o.armR[2] = 2.5; o.armR[0] = -0.15; o.elbowR[0] = -0.35; o.elbowR[2] = 0.25; o.wristR[2] = sn(t * 11) * 0.55;   /* the wave is in the wrist */
    o.head[2] = -0.12; o.head[1] = 0.15; o.neck[2] = -0.04; o.chest[2] = -0.05; o.kneeL[0] = 0.05; }
  if(p === 'bend'){ restArms(); const b = sn(t * 1.3); o.chest[0] = b > 0 ? b * 0.65 : b * 0.55; o.body[0] = b * 0.12; o.neck[0] = -b * 0.15; o.head[0] = -b * 0.2;   /* 🙇 bow ↔ 🙆 back arch, pivot on the spine */
    o.armL[0] = o.armR[0] = b < 0 ? b * 1.2 : 0; o.kneeL[0] = o.kneeR[0] = b < 0 ? -b * 0.2 : 0.05; }
  if(p === 'tpose'){ o.armL[2] = -1.5; o.armR[2] = 1.5; }
  return o; }
/* 🦶 kick (3d-a2b): 5 beats — ready · anticipation · contact · flick follow-through · settle */
const KICK = [
  [0.0, {}], [0.22, {legR: -0.05, kneeL: 0.08}],
  [0.42, {legR: 0.6, kneeR: 1.25, ankleR: 0.35, footR: 0.1, kneeL: 0.22, legL: -0.08, body: 0.06, chest: -0.08, armL: -0.55, armR: 0.45, head: 0.08}],
  [0.52, {legR: -0.95, kneeR: 0.2, ankleR: 0.3, footR: -0.35, kneeL: 0.14, body: -0.06, chest: -0.12, armL: 0.5, armR: -0.4, head: -0.05}],
  [0.64, {legR: -1.3, kneeR: 0.05, ankleR: 0.55, footR: 0.5, kneeL: 0.1, body: -0.1, chest: -0.15, armL: 0.6, armR: -0.5, head: -0.1}],
  [0.86, {legR: -0.1, kneeR: 0.3, ankleR: 0.05, footR: 0.05, kneeL: 0.08}], [1.0, {}]];
function kickTarget(t, adv){ const o = target('idle', t, adv), u = (t % 1.7) / 1.7; let i = 0; while(i < KICK.length - 2 && KICK[i + 1][0] <= u) i++;
  const [t0, a] = KICK[i], [t1, b] = KICK[i + 1], k = SS(0, 1, (u - t0) / (t1 - t0)), keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for(const n of keys) o[n][0] += (a[n] || 0) + ((b[n] || 0) - (a[n] || 0)) * k;
  o.armL[2] = -0.25; o.armR[2] = 0.25; return o; }
/* ✋ 3d-a3 hold layer: the grip card shapes the arm that holds it (never bends the base grip for one pose — G10) */
const CARRY = new Set(['idle', 'look', 'walk', 'run', 'kick', 'wave']);
/* 🤝 3d-i1 interaction acts (each 3–5 beats: ready · anticipation · contact · follow-through · settle) — played with CH.act(A, p, sec, onContact, at, onEnd) */
const IPOSES = {pickup: 1.1, putdown: 1.1, use: 1.0, peer: 1.6, nod: 0.9, slash: 0.95};
const bellW = (u, a, b, c, d) => SS(a, b, u) * (1 - SS(c, d, u));
function downPose(o, w){ if(w <= 0) return; const d = target('crouch', 0, false); d.armR[0] = -1.05; d.armR[2] = 0.12; d.elbowR[0] = -0.15; d.wristR[0] = 0.25; d.head[0] = 0.3; d.neck[0] = 0.1;   /* right hand to the ground in front */
  JNAMES.forEach(n => { for(let i = 0; i < 3; i++) o[n][i] += (d[n][i] - o[n][i]) * w; }); }
function carryArm(o, w){ if(w <= 0) return; const L = (n, i, v) => { o[n][i] += (v - o[n][i]) * w; };   /* ✋ carried in the RIGHT hand: forearm forward, palm up, held in front of the belly */
  L('armR', 0, -0.55); L('armR', 1, 0); L('armR', 2, 0.1); L('elbowR', 0, -1.2); L('elbowR', 2, 0); L('wristR', 0, 0.35); L('wristR', 2, 0); }
function targetI(A, p, t, o){ const u = t;
  if(p === 'pickup' || p === 'putdown'){ if(u < 0.12) o.chest[0] -= 0.05 * SS(0, 0.12, u);   /* ready: a tiny look down-back */
    downPose(o, bellW(u, 0.1, 0.45, 0.62, 0.95)); o.body[0] += Math.sin(clampU((u - 0.9) / 0.2) * Math.PI) * 0.06; }   /* anticipation dip · contact low · rise · settle bob */
  if(p === 'use'){ const a = bellW(u, 0, 0.12, 0.14, 0.26), w = bellW(u, 0.18, 0.4, 0.6, 0.95); o.armR[0] += 0.35 * a; o.chest[0] += -0.08 * a + 0.12 * w;   /* pull back · reach out · tap · back */
    o.armR[0] += (-1.5 - o.armR[0]) * w; o.armR[2] += (0.05 - o.armR[2]) * w; o.elbowR[0] += (-0.25 - o.elbowR[0]) * w; o.wristR[0] += (-0.3 - o.wristR[0]) * w; }
  if(p === 'peer'){ const w = bellW(u, 0.1, 0.35, 1.25, 1.55); o.armR[0] += (-2.35 - o.armR[0]) * w; o.armR[2] += (0.35 - o.armR[2]) * w; o.elbowR[0] += (-2.0 - o.elbowR[0]) * w;   /* 👀 hand over the eyes, lean in */
    o.chest[0] += 0.1 * w; o.head[0] += 0.12 * w; o.head[1] += Math.sin(u * 3) * 0.15 * w; }
  if(p === 'nod') o.head[0] += Math.sin(clampU(u / 0.9) * Math.PI * 2) * 0.18;
  /* 🗡️ 3d-isp slash: ready (0–0.06) · windup up + back (→ 0.3) · STRIKE down-across (0.3–0.4, 100 ms) · follow-through low across + overshoot (→ 0.6) · settle (→ 0.95) */
  if(p === 'slash'){ const wd = bellW(u, 0.06, 0.28, 0.3, 0.37), st = bellW(u, 0.3, 0.39, 0.55, 0.92), L = (n, i, v, w) => { o[n][i] += (v - o[n][i]) * w; };
    for(const [n, i, v] of [['armR', 0, -2.55], ['armR', 2, 0.55], ['elbowR', 0, -1.25], ['wristR', 0, 0.45], ['chest', 1, 0.38], ['chest', 0, -0.08], ['head', 1, -0.15], ['legL', 0, -0.25], ['kneeL', 0, 0.2]]) L(n, i, v, wd);
    for(const [n, i, v] of [['armR', 0, -0.45], ['armR', 2, -0.42], ['elbowR', 0, -0.12], ['wristR', 0, -0.55], ['chest', 1, -0.42], ['chest', 0, 0.2], ['head', 1, 0.1], ['legL', 0, -0.45], ['kneeL', 0, 0.35], ['legR', 0, 0.25]]) L(n, i, v, st);
    o.body[0] += 0.06 * st; }
  return o; }
const clampU = v => v < 0 ? 0 : v > 1 ? 1 : v;
function targetA3(A, p, t){ const oc = card(A, 'off'), mc = card(A, 'main'), adv = !!oc || A.L.off !== 'none', ip = IPOSES[p], o = p === 'kick' ? kickTarget(t, adv) : target(ip ? 'idle' : p, t, adv);
  if(oc && oc.hold === 'fore' && CARRY.has(p)){ const sw = p === 'walk' || p === 'run' ? o.armL[0] * 0.25 : 0;   /* 📘 carried in front: forearm forward, palm turned up-in, small swing */
    o.armL[0] = -0.3 + sw; o.armL[1] = 0; o.armL[2] = -0.16; o.elbowL[0] = -1.35; o.elbowL[1] = 0; o.wristL[0] = 0; o.wristL[1] = 0; o.wristL[2] = 0; }
  if(oc && oc.hold === 'back' && (p === 'idle' || p === 'look' || p === 'wave')){ o.armL[2] = -0.34; o.elbowL[0] = -0.8; o.elbowL[1] = 0.25; }   /* 🛡️ forearm a little forward, face out */
  if(mc && mc.weight === 'heavy' && CARRY.has(p) && p !== 'wave'){ if(p === 'idle' || p === 'look' || p === 'kick'){ o.armR[2] = 0.3; o.elbowR[0] = -0.28; o.wristR[0] = 0.05; }   /* 🔨 heavy: arm straighter, head low */
    if(p === 'walk'){ o.armR[0] *= 0.7; o.armR[2] = 0.22; o.elbowR[0] = -0.3; }
    if(p === 'run'){ o.armR[0] *= 0.6; o.armR[2] = 0.24; o.elbowR[0] = -0.75; } }   /* heavy = slower, lower swing (G5) */
  if(p === 'sit' && (mc || oc)){ o.armL[0] = o.armR[0] = 0.05; o.armL[2] = -0.55; o.armR[2] = 0.55; o.elbowL[0] = o.elbowR[0] = -0.15; o.wristL[0] = o.wristR[0] = 0.1; o.armL[1] = 0; o.wristL[1] = 0; }   /* hands beside the hips */
  if(p === 'crouch'){ if(oc){ o.armL[2] = -0.45; o.elbowL[0] = -0.6; }                                             /* off item outside the left knee */
    if(OUTFITS[A.L.body].skirt){ o.armR[0] = -1.15; o.armR[2] = 0.42; o.elbowR[0] = -0.55; if(!oc){ o.armL[0] = -1.15; o.armL[2] = -0.42; o.elbowL[0] = -0.55; } } }   /* 👗 3d-a3: hands outside the skirt hem */
  if(ip) targetI(A, p, t, o);
  if(A.carry && p !== 'sit' && p !== 'crouch') carryArm(o, p === 'pickup' ? SS(0.5, 0.85, t) : p === 'putdown' ? 1 - SS(0.1, 0.4, t) : 1);   /* 🤝 3d-i1 carry layer */
  return o; }
const _w = new T.Vector3(), _qa = new T.Quaternion(), _qb = new T.Quaternion(), _qd = new T.Quaternion(), _va = new T.Vector3(), _vb = new T.Vector3();
const _cw = new T.Vector3(), _cf = new T.Vector3();
const DROP_Q = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, -0.5));
/* 🗡️ 3d-a3b edge roll: a card with `edge` (the cutting side, item space) rolls about its own axis so that edge faces the cut way = forward-down, every pose (either edge of a 2-edged blade) */
const _vc = new T.Vector3(), _vd = new T.Vector3(), _ve = new T.Vector3(), CUT = new T.Vector3(0, -0.8, 1).normalize();
function edgeRoll(A, qb, c){ _vc.fromArray(c.axis || [0, 1, 0]).normalize().applyQuaternion(qb); A.root.getWorldQuaternion(_qa);
  _vd.copy(CUT).applyQuaternion(_qa); _vd.addScaledVector(_vc, -_vd.dot(_vc)); if(_vd.lengthSq() < 0.04) return; _vd.normalize();
  _ve.fromArray(c.edge).applyQuaternion(qb); _ve.addScaledVector(_vc, -_ve.dot(_vc)); if(_ve.lengthSq() < 1e-6) return; _ve.normalize();
  if(_ve.dot(_vd) < 0) _vd.negate(); _qd.setFromUnitVectors(_ve, _vd); qb.premultiply(_qd); }
/* the held item turns its OWN axis (card.axis) to a per-pose aim — the minimal turn from its grip */
function aimItem(A, g, gr, p, e, defAim){ const c = gr.card, aim = c && (c.aim && c.aim[p] !== undefined ? c.aim[p] : defAim && defAim[p]); let q = gr.q;
  if(aim || (c && c.edge)){ g.parent.getWorldQuaternion(_qa); _qb.copy(_qa).multiply(gr.q);
    if(aim){ _va.fromArray(c.axis || [0, 1, 0]).normalize().applyQuaternion(_qb);
      A.root.getWorldQuaternion(_qa); _vb.fromArray(aim).normalize().applyQuaternion(_qa); _qd.setFromUnitVectors(_va, _vb); _qb.premultiply(_qd); }
    if(c.edge) edgeRoll(A, _qb, c);
    g.parent.getWorldQuaternion(_qa); q = _qa.invert().multiply(_qb); }
  g.position.lerp(gr.p, e); g.quaternion.slerp(q, e); }
/* poseAvatar(A, pose, t, dt) — call every frame: joints ease to the pose · feet on the ground · held items aim · 🏮 hangs · 🧣 sways · 😊 blinks · 🔵 dots follow */
function poseAvatar(A, p, t, dt){ if(A.once){ const O = A.once; O.t += dt; if(O.fn && !O.fired && O.t >= O.at){ O.fired = true; try { O.fn(); } catch(e){ console.warn('act contact', e); } }   /* 3d-i1: contact beat */
    if(O.t >= O.len){ A.once = null; if(O.end) try { O.end(); } catch(e){ console.warn('act end', e); } } else { p = O.p; t = O.t; } }
  const o = targetA3(A, p, t), k = 1 - Math.exp(-dt * (p === 'kick' ? 22 : p === 'slash' ? 26 : 14));
  if(A.face){ if(p === 'walk' || p === 'run') A.face = null; else { const F = A.face; F.t += dt;   /* 🤝 3d-i1 face: head first, then the body (≈ 5.5 rad/s after 0.12 s) */
    const want = F.x != null ? Math.atan2(F.x - A.root.position.x, F.z - A.root.position.z) : F.yaw, d = Math.atan2(Math.sin(want - A.root.rotation.y), Math.cos(want - A.root.rotation.y));
    o.head[1] -= Math.max(-0.7, Math.min(0.7, d)) * 0.8; if(F.t > 0.12) A.root.rotation.y += Math.sign(d) * Math.min(Math.abs(d), 5.5 * dt);
    if(Math.abs(d) < 0.03 && F.t > 0.3 && !F.hold) A.face = null; } }
  JNAMES.forEach(n => { const r = A.J[n].rotation, g = o[n]; r.x += (g[0] - r.x) * k; r.y += (-g[1] - r.y) * k; r.z += (-g[2] - r.z) * k; });   /* 3d-a3b: tables are written for the old sides → y / z mirrored here */
  A.root.position.y = 0; A.root.updateMatrixWorld(true); const s = A.root.scale.y, inv = A.root.parent ? A.root.parent.matrixWorld.clone().invert() : null;
  const wy = obj => { obj.getWorldPosition(_w); if(inv) _w.applyMatrix4(inv); return _w.y; };
  let low = 9; for(const S2 of ['L', 'R']){ low = Math.min(low, wy(A.J['ankle' + S2]) - (0.09 - ANK_D) * s, wy(A.J['foot' + S2]) - 0.065 * s); }
  if(o.seat) low = Math.min(low, wy(A.J.hip) - 0.075 * s);
  const base = A.baseY || 0; A.gY = (A.gY === undefined ? base - low : A.gY + (base - low - A.gY) * k);
  A.root.position.y = A.gY + o.air * s; A.root.updateMatrixWorld(true);
  const e = 1 - Math.exp(-dt * 10);
  if(A.sw){ const gs = A.sw.userData.gs;
    if(A.held.main){ if(gs && gs.base) A.sw.quaternion.copy(gs.base); aimItem(A, A.sw, A.grip, p, e, AIM_MAIN);   /* 🔗 3d-isp: aim the un-sprung pose, keep it, then the grip spring on top */
      if(gs) gs.base = A.sw.quaternion.clone(); gripSpring(A, A.sw, A.grip && A.grip.card, dt); }
    else { if(gs){ A.sw.userData.gs = null; A.sw.scale.set(1, 1, 1); } A.sw.position.lerp(A.dropAt, e); A.sw.quaternion.slerp(DROP_Q, e); } }
  if(A.ow && A.gripOff && A.gripOff.card.hold !== 'hang') aimItem(A, A.ow, A.gripOff, p, e, null);
  if(A.carry){ const C = A.carry; C.t += dt; A.J.handR.getWorldPosition(_cw); A.root.getWorldDirection(_cf); _cw.y += C.lift; _cw.addScaledVector(_cf, 0.03);   /* 🤝 3d-i1: the carried thing rides on the RIGHT palm */
    if(C.obj.parent) C.obj.parent.worldToLocal(_cw); C.obj.position.lerp(_cw, C.t < 0.3 ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 40)); C.obj.rotation.y = A.root.rotation.y; }
  if(A.drop){ const D = A.drop; D.t += dt; D.obj.position.lerp(D.to, 1 - Math.exp(-dt * 12)); if(D.t > 0.5){ D.obj.position.copy(D.to); A.drop = null; } }
  const pr = A.parts;
  if(pr.lantern){ pr.lantern.parent.getWorldQuaternion(_qa); pr.lantern.quaternion.copy(_qa.invert());   /* G7: hangs world-down */
    pr.lantern.rotateX(Math.sin(t * 1.7) * 0.12); pr.lantern.rotateZ(Math.sin(t * 1.3) * 0.1); }
  if(pr.scarf) pr.scarf.rotation.z = Math.sin(t * 2.6) * 0.18;
  swingHair(A, dt);   /* 🌬️ h1s */
  { const fl = (A.root.parent ? A.root.parent.matrixWorld.elements[13] : 0) + (A.baseY || 0) + 0.02; for(const sl in A.gear){ const it = A.gear[sl]; if(it && it.spring) springStep(it.spring, dt, A.springOff, fl); } }   /* 🔗 3d-isp items */
  A.blink -= dt; A.F.t.offset.x = A.blink < 0 ? 0.5 : 0; if(A.blink < -0.12) A.blink = 2 + Math.random() * 3;
  if(A.mk && A.mk.visible){ const pa = A.lines.geometry.attributes.position, ri = A.root.matrixWorld.clone().invert();
    JNAMES.forEach(n => { A.J[n].getWorldPosition(_w); _w.applyMatrix4(ri); A.dots[n].position.copy(_w); });
    PAIRS.forEach(([a, b], i) => { pa.setXYZ(i * 2, ...A.dots[a].position.toArray()); pa.setXYZ(i * 2 + 1, ...A.dots[b].position.toArray()); }); pa.needsUpdate = true; } }
/* act(A, pose, sec, onContact, at, onEnd) — play one pose for sec seconds, then back to whatever the game asks (3d-i1: onContact fires once at `at` s · onEnd when it ends) */
function act(A, p, sec, fn, at, end){ A.once = {p, t: 0, len: sec || IPOSES[p] || (p === 'kick' ? 1.7 : p === 'jump' ? 1.6 : 1.2), fn: fn || null, at: at || 0, end: end || null, fired: false}; }
const faceTo = (A, x, z, hold) => { A.face = {x, z, t: 0, hold: !!hold}; return A.face; };

/* ---------- 🤝 3d-i1 CH.interact(K, A, {walk(x, z, stop), stop(), free(x, z), pet: P, petAt: {x, z, yaw}, kit: {…more K.things.setup options}}) → I
   the BODY half of K.things: faces the target (head first) · ✋ pick up → carry in the RIGHT hand (main item tucked away) → ⬇️ put down on a free spot in front · 🔧 use · 👀 look (hand over the eyes + caption + camera lean)
   · 🗣️ talk (both turn to face, the other one waves, the kit bubble shows the game's lines) · 🐘 the pet looks at the target + trots beside it · sits while you talk · happy hop on a pick up.
   Call I.update(dt, t) every frame (moves + poses the pet; the game keeps calling CH.poseAvatar for the hero). Thing hooks: on(ctx) · onPick(ctx) · onDrop(ctx). ---------- */
function interact(K, A, o){ o = o || {}; const TH = K.things; if(!TH) return null;
  const I = {A, P: o.pet || null, pt: o.petAt || null, mode: 'idle', happy: 0, talk: null, n: {pick: 0, drop: 0, talk: 0, use: 0, look: 0}, y0: 0};
  const hp = () => A.root.position, busy = v => { TH.busy = v; };
  const doer = (th, ctx) => { const p = th.pos; busy(true); faceTo(A, p.x, p.z); const fin = () => { busy(false); };
    if(th.kind === 'pick'){ if(TH.carry){ fin(); return true; }
      act(A, 'pickup', IPOSES.pickup, () => { const ob = th.obj, bb = new T.Box3().setFromObject(ob); th.carried = true; I.y0 = ob.position.y; A.carry = {obj: ob, th, t: 0, lift: Math.max(0.05, (bb.max.y - bb.min.y) * 0.42)}; TH.carry = th;
        if(A.sw && A.held.main){ A.sw.visible = false; A.stowed = true; } I.happy = 0.9; K.sound && K.sound('pop'); if(th.on) th.on(ctx); if(th.onPick) th.onPick(ctx); I.n.pick++; }, 0.5, fin); return true; }
    if(th.kind === 'use'){ act(A, 'use', IPOSES.use, () => { if(th.on) th.on(ctx); I.n.use++; }, 0.42, fin); return true; }
    if(th.kind === 'look'){ act(A, 'peer', IPOSES.peer, null, 0, fin); const r = th.on ? th.on(ctx) : null; if(typeof r === 'string') TH.caption(r); TH.lean.at.copy(p); TH.lean.want = 1; clearTimeout(I.leanT); I.leanT = setTimeout(() => { TH.lean.want = 0; }, 2400); I.n.look++; return true; }
    if(th.kind === 'talk'){ const B = th.obj.userData.av, lines = th.on ? th.on(ctx) : null; if(B && th.yaw0 == null) th.yaw0 = th.obj.rotation.y; A.face.hold = true; I.talk = th; I.n.talk++;
      if(B){ B.face = {x: hp().x, z: hp().z, t: -0.15, hold: true}; }
      I.talkT = setTimeout(() => { if(B) act(B, 'wave', 1.0); TH.say(th, lines && lines.length ? lines : ['🙂'], () => { I.talk = null; if(B) B.face = {yaw: th.yaw0, t: 0}; A.face = null; act(A, 'nod'); fin(); }); }, 380); return true; }
    fin(); return false; };
  const drop = () => { if(!A.carry || TH.busy) return; const C = A.carry, ob = C.obj, y = A.root.rotation.y, h = hp(); let to = null;
    for(const [a, d] of [[0, 0.5], [0.5, 0.5], [-0.5, 0.5], [0, 0.75], [1, 0.55], [-1, 0.55], [Math.PI, 0.55]]){ const x = h.x + Math.sin(y + a) * d, z = h.z + Math.cos(y + a) * d; if(!o.free || o.free(x, z)){ to = new T.Vector3(x, 0, z); break; } }
    if(!to){ TH.caption('🚧 No room to put it down'); return; } if(ob.parent) ob.parent.worldToLocal(to); to.y = I.y0; busy(true);
    act(A, 'putdown', IPOSES.putdown, () => { A.carry = null; A.drop = {obj: ob, to, t: 0}; K.sound && K.sound('tap'); }, 0.55, () => { C.th.carried = false; TH.carry = null; if(A.stowed && A.sw){ A.sw.visible = true; A.stowed = false; }
      if(C.th.onDrop) C.th.onDrop({thing: C.th, obj: ob, K: TH}); I.n.drop++; busy(false); }); };
  TH.setup(Object.assign({hero: () => ({x: hp().x, z: hp().z, yaw: A.root.rotation.y}), act: doer, drop}, o.kit || {}, {walk: o.walk, stop: o.stop}));
  /* 🐘 the pet: sits beside you while you talk · looks at the target and trots beside it · happy hop on a pick up · else follows behind */
  I.update = (dt, t) => { I.happy = Math.max(0, I.happy - dt); if(!I.P || !I.pt) return; const P = I.P, S = I.pt, h = hp(), yaw = A.root.rotation.y, tg = TH.target;
    const sx = Math.cos(yaw), sz = -Math.sin(yaw); let gx, gz, fx = null, fz = null, sit = false;
    if(I.talk){ gx = h.x + sx * 0.6 - Math.sin(yaw) * 0.15; gz = h.z + sz * 0.6 - Math.cos(yaw) * 0.15; const q = I.talk.pos; fx = q.x; fz = q.z; sit = true; }
    else if(tg && !TH.busy && !A.carry){ const q = tg.pos; gx = q.x + (h.x - q.x) * 0.5 + sx * 0.5; gz = q.z + (h.z - q.z) * 0.5 + sz * 0.5; fx = q.x; fz = q.z; }
    else { gx = h.x - Math.sin(yaw) * 0.8; gz = h.z - Math.cos(yaw) * 0.8; }
    const d = Math.hypot(gx - S.x, gz - S.z), mv = d > 0.25 && !(I.talk && d < 0.35);
    if(mv){ const sp = Math.min(d, 3.2 * dt), nx = S.x + (gx - S.x) / d * sp, nz = S.z + (gz - S.z) / d * sp; if(!o.free || o.free(nx, nz)){ S.x = nx; S.z = nz; } S.yaw = Math.atan2(gx - S.x, gz - S.z); }
    else if(fx != null){ const w = Math.atan2(fx - S.x, fz - S.z), dd = Math.atan2(Math.sin(w - S.yaw), Math.cos(w - S.yaw)); S.yaw += Math.sign(dd) * Math.min(Math.abs(dd), 5 * dt); }
    const pose = mv ? 'walk' : I.happy > 0 ? 'happy' : sit ? 'sit' : A.once ? PET_POSE_OF[A.once.p] || 'idle' : 'idle'; I.mode = pose;
    P.root.position.set(S.x, 0, S.z); P.root.rotation.y = S.yaw; petPose(P, pose, t, dt); };
  return I; }
/* ✊ grab(A, on) — drop the main item on the ground / take it back (keeps world pose, eases into the grip) */
function grab(A, on){ if(!A.sw || !A.root.parent || A.held.main === on) return; A.held.main = on;
  if(on) A.grip.par.attach(A.sw);
  else { A.root.parent.attach(A.sw); A.root.updateMatrixWorld(true); A.dropAt = new T.Vector3(-0.32, 0.03, 0.22).applyMatrix4(A.root.matrix); A.dropAt.y = (A.baseY || 0) + 0.03; } }

/* ---------- 🐘 pets on the SAME rig method: joint list + blend list + build → live + ghost + ONE skinned mesh + ink ----------
   pet slots use the avatar rules: body (saddle cloth) = skinned → rebake · head (topper) = rigid → no rebake. Trunklet: 17 bones. */
const TRUNK_AX = [0, -0.9, 0.44];
const PETDEFS = {
  trunklet: {name: '🐘 Trunklet',
    joints: [['body', null, [0, 0.25, 0]], ['head', 'body', [0, 0.12, 0.2]], ['earL', 'head', [-0.14, 0.03, -0.02]], ['earR', 'head', [0.14, 0.03, -0.02]],
      ['trunk1', 'head', [0, -0.04, 0.15]], ['trunk2', 'trunk1', [0, -0.045, 0]], ['trunk3', 'trunk2', [0, -0.045, 0]], ['trunk4', 'trunk3', [0, -0.045, 0]], ['tail', 'body', [0, 0.0, -0.235]],
      ...[['FL', -1, 1], ['FR', 1, 1], ['BL', -1, -1], ['BR', 1, -1]].flatMap(([n, x, z]) => [['leg' + n, 'body', [x * 0.1, -0.1, z * 0.12]], ['knee' + n, 'leg' + n, [0, -0.065, 0]]])],
    blend: [['head', 'body', [0, 0.25, 0.97], 0.06], ['trunk1', 'head', TRUNK_AX, 0.03], ['trunk2', 'trunk1', TRUNK_AX, 0.025], ['trunk3', 'trunk2', TRUNK_AX, 0.022], ['trunk4', 'trunk3', TRUNK_AX, 0.02],
      ...['FL', 'FR', 'BL', 'BR'].map(n => ['knee' + n, 'leg' + n, [0, -1, 0], 0.03])],
    build(G, add){ const J = G.J, G0 = '#A8A3BE', EAR = '#F3A9BC';
      add(J.body, LG.Sphere(0.2, 40, 28), G0, null, null, [1, 0.9, 1.2]);
      for(const n of ['FL', 'FR', 'BL', 'BR']){ add(J['leg' + n], LG.Capsule(0.055, 0.04, 6, 14), G0, [0, -0.035, 0]);
        add(J['knee' + n], LG.Capsule(0.055, 0.02, 6, 14), G0, [0, -0.02, 0]); add(J['knee' + n], LG.Sphere(0.058, 14, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#F1EADA', [0, -0.055, 0]); }
      add(J.tail, LG.Capsule(0.012, 0.07, 4, 8), G0, [0, 0, -0.005], [-0.8, 0, 0]); add(J.tail, LG.Sphere(0.018, 8, 6), '#8E88A5', [0, -0.03, -0.035]);
      add(J.head, LG.Sphere(0.16, 48, 28), G0, null, null, [1.05, 0.98, 1]);
      for(const [S2, s] of [['L', -1], ['R', 1]]){ add(J['ear' + S2], LG.Sphere(1, 28, 18), G0, [s * 0.07, 0, 0], null, [0.11, 0.13, 0.025]);
        add(J['ear' + S2], LG.Sphere(1, 20, 14), EAR, [s * 0.075, 0, 0.012], null, [0.08, 0.1, 0.014]);
        add(J.head, LG.Sphere(0.026, 16, 12), '#2A2233', [s * 0.065, 0.03, 0.14], null, [1, 1.2, 0.7], 'gloss');
        add(J.head, LG.Sphere(0.022, 12, 8), '#FF9DB0', [s * 0.1, -0.03, 0.125], null, [1, 0.6, 0.4]); }
      for(let i = 1; i <= 4; i++) add(J['trunk' + i], LG.Sphere(0.042 - i * 0.006, 16, 12), G0, [0, -0.02, 0]);
      add(J.trunk4, LG.Torus(0.02, 0.008, 6, 14), '#8E88A5', [0, -0.045, 0], [Math.PI / 2, 0, 0]); },
    slots: {
      body: {thai: {name: '🇹🇭 Cloth', build(G, add){ const b = G.J.body;
          add(b, new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, 0.9), '#C0392B', [0, 0.0, 0], null, [0.205, 0.19, 0.24]);
          add(b, LG.Torus(0.17, 0.012, 8, 36), '#E8B923', [0, 0.115, 0], [Math.PI / 2, 0, 0], [1, 1.2, 1], 'metal');
          add(b, LG.Sphere(0.03, 12, 8), '#E8B923', [0, 0.19, 0], null, null, 'metal'); }},
        blue: {name: '💙 Blanket', build(G, add){ const b = G.J.body;
          add(b, new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, 0.75), '#2E86DE', [0, 0.0, 0], null, [0.206, 0.19, 0.241]);
          add(b, LG.Torus(0.14, 0.014, 8, 36), '#F4F4F4', [0, 0.135, 0], [Math.PI / 2, 0, 0], [1, 1.2, 1]); }},
        none: {name: '🚫 None', build(){}}},
      head: {none: {name: '🚫 None'},
        flower: {name: '🌸 Flower', build(g, add){ const f = grp(g, [-0.07, 0.15, 0.02]); f.rotation.set(0.3, 0, 0.4);
          for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; add(f, new T.SphereGeometry(1, 10, 8), '#FF9DC2', [Math.cos(a) * 0.03, 0, Math.sin(a) * 0.03], null, [0.028, 0.012, 0.028], 'gloss'); }
          add(f, new T.SphereGeometry(0.018, 10, 8), '#FFD23F'); }},
        crown: {name: '👑 Crown', build(g, add){ const h = grp(g, [0, 0.16, 0.0]); h.rotation.set(-0.15, 0, 0.1);
          add(h, new T.CylinderGeometry(0.07, 0.065, 0.035, 16), '#E8B923', null, null, null, 'metal');
          for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; add(h, new T.ConeGeometry(0.016, 0.05, 6), '#E8B923', [Math.sin(a) * 0.065, 0.04, Math.cos(a) * 0.065], null, null, 'metal'); }
          add(h, new T.SphereGeometry(0.014, 8, 6), '#FF4D6D', [0, 0, 0.068], null, null, 'gloss'); }}}}}};
/* makePet(kind, load) → P (add P.root to your world) · petSlot(P, 'body' | 'head', key) */
function makePet(kind, load){ const D = PETDEFS[kind]; if(!D) return null; const root = new T.Group(), names = D.joints.map(j => j[0]); root.userData.ink = true;
  const mkJ = r => { const J = {}; for(const [n, p, pos] of D.joints){ const g = grp(p ? J[p] : r, pos); g.name = n; J[n] = g; } return {J}; };
  const live = mkJ(root), gr = new T.Group(), ghost = mkJ(gr); ghost.root = gr; gr.updateMatrixWorld(true);
  const JP = {}; names.forEach(n => JP[n] = new T.Vector3().setFromMatrixPosition(ghost.J[n].matrixWorld));
  const bones = names.map(n => { const b = new T.Bone(); b.name = 'b_' + n; live.J[n].add(b); return b; });
  const skel = new T.Skeleton(bones, names.map(n => new T.Matrix4().copy(ghost.J[n].matrixWorld).invert()));
  const P = {kind, D, root, J: live.J, ghost, JP, skel, names, blend: D.blend, add: mkAdd(), C: PAL0, L: Object.assign({body: Object.keys(D.slots.body)[0], head: 'none'}, load), gear: {}, hold: {head: live.J.head}, rebakes: 0};
  petSlot(P, 'body', P.L.body, true); petSlot(P, 'head', P.L.head, true); root.userData.pet = P; root.userData.head = 0.75; root.userData.kitTarget = on => lineSwap(root, on); return P; }
function petSlot(P, slot, key, first){ const S2 = P.D.slots[slot] && P.D.slots[slot][key]; if(!S2) return null; P.L[slot] = key; const t0 = performance.now();
  if(slot === 'body'){ if(P.body){ P.root.remove(P.body.mesh); P.body.mesh.geometry.dispose(); } P.body = bakeSkin(P, (G, add) => { P.D.build(G, add); S2.build(G, add); }); if(!first) P.rebakes++; }
  else { drop(P.gear[slot]); P.gear[slot] = S2.build ? bakeRigid(P.hold[slot], S2.build) : null; }
  return {slot, key, ms: +(performance.now() - t0).toFixed(1), rebake: slot === 'body'}; }
function disposePet(P){ if(P.root.parent) P.root.parent.remove(P.root); P.body.mesh.geometry.dispose(); Object.values(P.gear).forEach(drop); P.gear = {}; }
/* petPose(P, pose, t, dt): idle (breathe · ear flap · trunk sway) · walk / run = trot (diagonal pairs) · happy (trunk up toot, hop) · sit — feet (or tail) kept on the ground.
   PET_POSE_OF[avatarPose] = the pet pose that mirrors it (walk/run → trot · jump/wave → happy · sit/crouch → sit) */
const PET_POSES = ['idle', 'walk', 'run', 'happy', 'sit'], PET_POSE_OF = {walk: 'walk', run: 'run', jump: 'happy', wave: 'happy', kick: 'happy', sit: 'sit', crouch: 'sit'};
const _pw = new T.Vector3();
function petPose(P, p, t, dt){ const o = {}, sn = Math.sin; P.names.forEach(n => o[n] = [0, 0, 0]); let air = 0, sit = false;
  o.earL[1] = -(0.15 + Math.max(0, sn(t * 3.1 - 1)) * 0.35); o.earR[1] = 0.15 + Math.max(0, sn(t * 3.1 + 1)) * 0.35;
  for(let i = 1; i <= 4; i++) o['trunk' + i][0] = -0.25 - sn(t * 1.6 - i * 0.6) * 0.12;
  o.tail[2] = sn(t * 4) * 0.35; o.head[0] = sn(t * 1.9) * 0.03;
  if(p === 'walk' || p === 'run'){ const r = p === 'run', ph = t * (r ? 11 : 7), a = r ? 0.6 : 0.4;
    for(const [n, sg] of [['FL', 1], ['BR', 1], ['FR', -1], ['BL', -1]]){ const sw = sn(ph) * sg, lift = sn(ph - 1.25) * sg;
      o['leg' + n][0] = -sw * a; o['knee' + n][0] = (n[0] === 'F' ? -1 : 1) * Math.max(0, lift) * (r ? 0.9 : 0.6); }
    o.body[2] = sn(ph) * 0.04; o.head[1] = sn(ph) * 0.08; o.head[0] = sn(ph * 2) * 0.04; air = r ? Math.abs(sn(ph)) * 0.03 : 0;
    for(let i = 1; i <= 4; i++) o['trunk' + i][0] += sn(ph - i * 0.7) * 0.15; }
  if(p === 'happy'){ const u = (t % 1.6) / 1.6, up = sn(Math.min(1, u * 3) * Math.PI / 2);
    o.head[0] = -0.25 * up; for(let i = 1; i <= 4; i++) o['trunk' + i][0] = -0.25 - up * (0.75 + i * 0.12);
    o.earL[1] = -0.6 * up - 0.15; o.earR[1] = 0.6 * up + 0.15; air = Math.max(0, sn(u * Math.PI * 2)) * 0.06 * (u < 0.5 ? 1 : 0); }
  if(p === 'sit'){ sit = true; o.body[0] = -0.45; o.legBL[0] = o.legBR[0] = -1.1; o.kneeBL[0] = o.kneeBR[0] = 0.4; o.legFL[0] = o.legFR[0] = 0.45; o.head[0] = 0.3; }
  const k = 1 - Math.exp(-dt * 12);
  P.names.forEach(n => { const r = P.J[n].rotation, g = o[n]; r.x += (g[0] - r.x) * k; r.y += (g[1] - r.y) * k; r.z += (g[2] - r.z) * k; });
  P.root.position.y = P.baseY || 0; P.root.updateMatrixWorld(true); const inv = P.root.parent ? P.root.parent.matrixWorld.clone().invert() : new T.Matrix4();
  let low = 9; for(const n of ['FL', 'FR', 'BL', 'BR']){ P.J['knee' + n].getWorldPosition(_pw).applyMatrix4(inv); low = Math.min(low, _pw.y - 0.11 * P.root.scale.y); }
  if(sit){ P.J.tail.getWorldPosition(_pw).applyMatrix4(inv); low = Math.min(low, _pw.y - 0.04 * P.root.scale.y); }
  const gy = (P.baseY || 0) - low; P.gY = P.gY === undefined ? gy : P.gY + (gy - P.gY) * k; P.root.position.y = P.gY + air; }

/* the grip cards as a read-only table (for the 3D Grip Guide + game chats) */
const GRIPS = {}; for(const [s, tab] of [['main', MAIN], ['off', OFF]]) for(const [k, d] of Object.entries(tab)) if(d.grip) GRIPS[k] = Object.assign({slot: s}, JSON.parse(JSON.stringify(d.grip)));
return {RIG: Object.assign({}, RIG), PROP: Object.assign({}, PROP), JNAMES: JNAMES.slice(), BONES: BONES.slice(), PAIRS: PAIRS.map(p => p.slice()), SLOTS, SLOT_ORDER, PRESETS, PAL0: Object.assign({}, PAL0), GRIPS, AIM_MAIN, POSES, CARRY,
  palette, makeAvatar, setSlot, poseAvatar, act, grab, showJoints, setMood, avStats, disposeAvatar, setFace, IPOSES, faceTo, interact, lineSwap, BAKE_OT, LINE,
  PETDEFS, PET_POSES, PET_POSE_OF, makePet, petSlot, petPose, disposePet, rigLight: LV, BAKE_M, BAKE_O,
  HAIRDOS, HAIR_KEYS, HL_KEYS, setHair, HAIR_SWING, swingStats, ITEM_SPRING, GRIP_SPRING, springStats}; }

window.ThreeChibi = {version: '3d-i1', make(K){
const {T, G, M, R, Bld, BASIC, TAU, clamp, lerp, seg, E} = K;

/* ================= 🧑 chibi avatar — BUILT IN CODE: a Group of parts (hip · legs · body · head (+ eyes) · far arm · near arm · held item), no skeleton file,
   so the 🎬 3–5 beat rule + AvatarKit looks carry over. Palettes = a read-only copy of AvatarKit's tables (SKINS · HAIR_COLS · OUTFIT_COLS · MY_COLS). ================= */
const AVK = {SKINS: ['#FFE0C7', '#F5C9A5', '#E3A87C', '#C68654', '#8D5A3B', '#5C3A26', '#E8B923', '#7ED957', '#4FA3E0', '#C9A7F5', '#2B2F6B'],
  HAIR: ['short', 'long', 'puffs', 'spiky', 'bun', 'curly', 'mohawk', 'braids', 'ponytail', 'puffs', 'spacebuns', 'afro', 'spiky'],
  HAIR_COLS: ['#2B1B12', '#5A3A22', '#A0612B', '#E8B04B', '#F2E3B3', '#C0392B', '#7B5CFA', '#2EC4B6', '#B9BEC7', '#F1EADA', '#F7A8C8', '#B9A2E8', '#9FE3C7', '#8CCBF2', '#1E9E9A', '#6A2FB0', '#D9692A', '#8E2F1F'],
  OUTFIT_COLS: ['#FF4D6D', '#FF9F1C', '#FFD23F', '#4CB963', '#2CA6DE', '#4361EE', '#7B5FE0', '#FF6FA5', '#2B2D42', '#F4F4F4', '#F7F7F7', '#3A2A7A', '#E2481B', '#FF8FB8', '#1B1B3A', '#5B7F3A', '#E8B923', '#FF4D6D'],
  MY_COLS: ['#FF4D6D', '#E2481B', '#FF9F1C', '#FFD23F', '#C6E33B', '#4CB963', '#1E9E9A', '#2EC4B6', '#8CCBF2', '#2CA6DE', '#4361EE', '#1E2A4A', '#7B5FE0', '#B9A2E8', '#C04BD6', '#FF6FA5', '#F7A8C8', '#8A5A33', '#C8A878', '#F4F4F4', '#B9BEC7', '#5B5F6E', '#2B2D42', '#111111'],
  OUTFIT: ['tee', 'dress', 'hoodie', 'overalls', 'tee', 'tee', 'dress', 'hoodie', 'dress', 'tee', 'tee', 'tee', 'dress', 'hoodie', 'dress', 'tee', 'tee', 'dress', 'overalls', 'hoodie']};
function lookOf(a){ a = a || {}; const pick = (arr, i, d) => arr[(i >= 0 && i < arr.length) ? i : d];
  const top = pick(AVK.OUTFIT_COLS, a.outfitColor, 4), o2 = a.oc2 > 0 ? AVK.MY_COLS[a.oc2 - 1] : null, kind = pick(AVK.OUTFIT, a.outfit, 0);
  return {skin: pick(AVK.SKINS, a.skin, 1), hair: pick(AVK.HAIR, a.hair, 8), hairCol: pick(AVK.HAIR_COLS, a.hairColor, 1), outfit: kind, top,
    bottom: kind === 'dress' ? top : kind === 'overalls' ? top : (o2 || '#3A4A6B'), trim: o2 || (kind === 'overalls' ? '#F4F4F4' : '#FFFFFF'), shoe: '#FFFFFF', item: 'sword',
    hairdo: HAIR_KEYS_AK[a.hair] || 'short', hl: a.hl > 0 && a.hl < 6 ? a.hl : 0, hlCol: pick(AVK.HAIR_COLS, a.hlColor, 4)}; }
const HAIR_KEYS_AK = ['short', 'long', 'puffs', 'spiky', 'bun', 'curly', 'mohawk', 'braids', 'ponytail', 'pigtails', 'spacebuns', 'afro', 'rainbow'];   /* 💇 h1a: AvatarKit HAIR_STYLES order */
const SAMPLES = [null, {skin: 3, hair: 2, hairColor: 0, outfit: 1, outfitColor: 7, oc2: 20}, {skin: 0, hair: 3, hairColor: 3, outfit: 2, outfitColor: 3, oc2: 12}, {skin: 4, hair: 11, hairColor: 1, outfit: 3, outfitColor: 5, oc2: 4}, {skin: 9, hair: 10, hairColor: 10, outfit: 0, outfitColor: 6, oc2: 3}];
function hairOn(B, L){ const hc = L.hairCol, j = 0.06, h = L.hair;
  if(h === 'bald') return;
  if(h === 'curly' || h === 'afro'){ const n = h === 'afro' ? 12 : 9, s = h === 'afro' ? 0.2 : 0.16; for(let i = 0; i < n; i++){ const a = i / n * TAU; B.add(G.ico0, hc, M(Math.cos(a) * 0.27, 0.44 + Math.sin(i * 1.7) * 0.08, -0.05 + Math.sin(a) * 0.22, R(), R(), R(), s * 2.2), j); }
    B.add(G.ico1, hc, M(0, 0.4, -0.06, 0, 0, 0, 0.62, 0.42, 0.6), j); return; }
  B.add(G.ico1, hc, M(0, 0.375, -0.055, 0, 0, 0, 0.66, 0.5, 0.64), j);                       /* the cap of hair (top + back) */
  for(let i = -2; i <= 2; i++) B.add(G.cone4, hc, M(i * 0.075, 0.42, 0.24, -2.5, 0, i * 0.2, 0.13, 0.2, 0.08), j);   /* fringe */
  if(h === 'long' || h === 'braids') B.add(G.cyl6, hc, M(0, 0.18, -0.16, 0.12, 0, 0, 0.56, 0.42, 0.28), j);
  if(h === 'braids') for(const s of [-1, 1]) for(let k = 0; k < 3; k++) B.add(G.ico0, hc, M(s * 0.25, 0.12 - k * 0.1, -0.02, 0, 0, 0, 0.11), j);
  if(h === 'puffs') for(const s of [-1, 1]) B.add(G.ico1, hc, M(s * 0.31, 0.45, -0.06, 0, 0, 0, 0.26), j);
  if(h === 'spacebuns') for(const s of [-1, 1]) B.add(G.ico1, hc, M(s * 0.17, 0.62, -0.03, 0, 0, 0, 0.22), j);
  if(h === 'bun') B.add(G.ico1, hc, M(0, 0.62, -0.13, 0, 0, 0, 0.24), j);
  if(h === 'spiky') for(let i = 0; i < 7; i++){ const a = i / 7 * Math.PI - Math.PI / 2; B.add(G.cone4, hc, M(Math.sin(a) * 0.18, 0.6, -0.05 - Math.cos(a) * 0.06, -0.2, 0, -Math.sin(a) * 0.7, 0.14, 0.26, 0.14), j); }
  if(h === 'mohawk') for(let i = 0; i < 5; i++) B.add(G.cone4, hc, M(0, 0.63 - Math.abs(i - 2) * 0.03, 0.14 - i * 0.09, -0.3 + i * 0.12, 0, 0, 0.1, 0.24, 0.16), j);
  if(h === 'ponytail'){ B.add(G.cone6, hc, M(0, 0.32, -0.38, -2.5, 0, 0, 0.2, 0.42, 0.2), j); B.add(new T.TorusGeometry(0.06, 0.025, 4, 8), '#FF4D6D', M(0, 0.47, -0.31, 0.6, 0, 0)); } }
function makeChibi(L, opt){ opt = opt || {};
  const root = new T.Group(), hip = new T.Group(); hip.position.y = 0.3; root.add(hip); root.userData.ink = true;
  const part = (b, parent, x, y, z, mat, out) => { const m = b.mesh(mat, out); m.position.set(x, y, z); parent.add(m); return m; };
  const robe = L.outfit === 'robe', dress = L.outfit === 'dress' || robe;
  const leg = () => { const b = new Bld(); b.add(G.cyl8, dress ? L.skin : L.bottom, M(0, -0.12, 0, 0, 0, 0, 0.15, 0.24, 0.15), 0.04); b.add(G.box, robe ? '#6B4A2E' : L.shoe, M(0, -0.265, 0.035, 0, 0, 0, 0.16, 0.085, 0.22), 0.04);
    if(!robe) b.add(G.box, L.trim === '#FFFFFF' ? '#E2481B' : L.trim, M(0, -0.235, 0.035, 0, 0, 0, 0.165, 0.025, 0.225)); return b; };
  const legL = part(leg(), hip, -0.085, 0, 0), legR = part(leg(), hip, 0.085, 0, 0);
  const bb = new Bld();
  bb.add(new T.CylinderGeometry(0.155, 0.2, 0.36, 8), L.top, M(0, 0.17, 0), 0.05);
  if(dress) bb.add(new T.CylinderGeometry(0.19, robe ? 0.27 : 0.3, robe ? 0.34 : 0.2, 8), L.top, M(0, robe ? -0.1 : 0.02, 0), 0.05);
  if(robe) bb.add(G.box, '#C9661C', M(0.02, 0.2, 0.0, 0, 0, -0.62, 0.08, 0.5, 0.41));
  else if(L.outfit === 'overalls'){ bb.add(G.box, L.top, M(0, 0.14, 0.16, 0, 0, 0, 0.22, 0.22, 0.05)); bb.add(G.cyl6, L.trim, M(0, 0.25, 0, 0, 0, 0, 0.33, 0.14, 0.33)); }
  else bb.add(G.cyl8, L.trim, M(0, 0.01, 0, 0, 0, 0, 0.41, 0.05, 0.41));
  if(L.outfit === 'hoodie') bb.add(G.ico1, L.top, M(0, 0.33, -0.15, 0.4, 0, 0, 0.36, 0.22, 0.2), 0.05);
  const body = part(bb, hip, 0, 0, 0);
  const neck = new T.Group(); neck.position.set(0, 0.34, 0); body.add(neck);
  const hb = new Bld(); hb.add(G.ico1, L.skin, M(0, 0.28, 0, 0, 0, 0, 0.64, 0.6, 0.62), 0.03); hairOn(hb, L);
  for(const s of [-1, 1]){ hb.add(G.disc7, '#FF9DB0', M(s * 0.175, 0.215, 0.245, Math.PI / 2 - 0.2, 0, -s * 0.5, 0.11, 0.01, 0.07)); }
  hb.add(G.ico0, '#B34A5C', M(0, 0.165, 0.3, 0, 0, 0, 0.07, 0.035, 0.03));
  if(L.hair === 'bald') for(const s of [-1, 1]) hb.add(G.box, '#F1EADA', M(s * 0.11, 0.37, 0.285, 0.2, 0, s * 0.2, 0.1, 0.025, 0.02));
  const head = part(hb, neck, 0, 0, 0);
  const eb = new Bld(); for(const s of [-1, 1]){ eb.add(G.ico1, '#2A2233', M(s * 0.112, 0.285, 0.272, 0, s * 0.3, 0, 0.12, 0.155, 0.06)); eb.add(G.ico0, '#FFFFFF', M(s * 0.112 + 0.022, 0.31, 0.3, 0, 0, 0, 0.045)); }
  const eyes = new T.Mesh(eb.geo(), BASIC); head.add(eyes); eyes.position.set(0, 0.285, 0); eyes.geometry.translate(0, -0.285, 0);
  const arm = () => { const b = new Bld(); b.add(G.cyl8, L.top, M(0, -0.07, 0, 0, 0, 0, 0.12, 0.15, 0.12), 0.04); b.add(G.cyl8, robe ? L.top : L.skin, M(0, -0.17, 0, 0, 0, 0, 0.09, 0.1, 0.09), 0.04); b.add(G.ico1, L.skin, M(0, -0.245, 0, 0, 0, 0, 0.12)); return b; };
  const armL = part(arm(), body, -0.205, 0.31, 0), armR = part(arm(), body, 0.205, 0.31, 0);
  const hand = new T.Group(); hand.position.set(0, -0.25, 0); armR.add(hand);
  let item = null;
  if(L.item === 'sword'){ const b = new Bld(); b.add(G.box, '#6B4A2E', M(0, 0.0, 0, 0, 0, 0, 0.05, 0.12, 0.05)); b.add(G.box, '#8E5B36', M(0, 0.075, 0, 0, 0, 0, 0.16, 0.04, 0.06)); b.add(G.box, '#E3BE86', M(0, 0.29, 0, 0, 0, 0, 0.065, 0.4, 0.025), 0.05); b.add(G.cone4, '#E3BE86', M(0, 0.52, 0, 0, Math.PI / 4, 0, 0.065, 0.08, 0.04)); item = part(b, hand, 0, 0, 0); item.rotation.x = 2.1; }
  if(L.item === 'broom'){ const b = new Bld(); b.add(G.cyl6, '#B57B4A', M(0, 0.15, 0, 0, 0, 0, 0.04, 0.9, 0.04)); b.add(G.cone6, '#E8C66A', M(0, -0.38, 0, Math.PI, 0, 0, 0.2, 0.26, 0.2), 0.1); item = part(b, hand, 0, 0, 0); item.rotation.x = 0.35; }
  root.scale.setScalar(opt.scale || 1);
  const c = {root, hip, body, neck, head, eyes, armL, armR, legL, legR, hand, item, L, st: {phase: 0, spd: 0, air: false, act: null, blink: 1 + R() * 3, gim: 4 + R() * 4, gimK: '', gimT: 0, look: 0, face: 0, squash: 1}};
  return c; }
function disposeTree(o){ o.traverse(n => { if(n.geometry && !Object.values(G).includes(n.geometry)) n.geometry.dispose(); }); }

/* 🎬 actions = 3–5 beats each (ready · anticipation (opposite move) · contact (held) · follow-through (overshoot) · settle) — events fire on contact */
const ACTS = {
  wai:   {len: 0.86, b: [0.08, 0.28, 0.38, 0.66]},
  wave:  {len: 1.1, b: [0.08, 0.22, 0.3, 0.9]},
  cheer: {len: 0.9, b: [0.06, 0.2, 0.32, 0.62]},
  slash: {len: 0.83, b: [0.08, 0.3, 0.39, 0.65]},
  hurt:  {len: 1.2, b: [0.0, 0.0, 0.09, 0.45]},
  sweep: {len: 1.6, b: [0.1, 0.4, 0.55, 1.2]},
  look:  {len: 1.6, b: [0.1, 0.5, 0.9, 1.3]},
  hop:   {len: 0.8, b: [0.05, 0.2, 0.3, 0.55]},
  pet:   {len: 0.9, b: [0.06, 0.24, 0.36, 0.7]}};
function play(c, k, onContact){ c.st.act = {k, t: 0, fired: false, on: onContact}; }
// 🐞 pb-sq (🧩 Puzzle Box chat 2026-12-04, Aowu "body flattens and expands"): W() starts every act at 0, so absolute values (squash 1, sword 2.1) began at 0 → hip scale y ≈ 0 and x/z = 1/√y up to ×18 for the first frames of cheer · hurt · hop. Squash + sword now go as offsets (1 + W(0,…)), and squash is clamped 0.7–1.3.
// 🧊 RULE for new acts (3d-sq): W() starts AND settles at 0 — a value whose rest is not 0 goes as rest + W(0, …). Guard: tests/threechibi.test.mjs (CI · every act × 120 · 60 · 30 · 15 · 8 fps).
function poseChibi(c, dt, time){ const s = c.st, P = {hipY: 0.3, bx: 0, by: 0, bz: 0, hx: 0, hy: s.look, aLx: 0, aLz: -0.12, aRx: 0, aRz: 0.12, lL: 0, lR: 0, sw: 2.1, sq: 1, blink: 1};
  const k = clamp(s.spd, 0, 1.5); s.phase += dt * (3 + k * 7.5);
  if(s.air){ P.aLz = -1.15; P.aRz = 1.15; P.aLx = -0.3; P.aRx = -0.3; P.lL = -0.55; P.lR = 0.25; P.bx = -0.08; }
  else if(k > 0.05){ const w = Math.sin(s.phase), q = Math.min(1, k); P.lL = w * 0.72 * q; P.lR = -w * 0.72 * q; P.aLx = -w * 0.6 * q; P.aRx = w * 0.6 * q; P.hipY += Math.abs(Math.cos(s.phase)) * 0.035 * q; P.bx = 0.06 + (k > 1 ? 0.1 : 0); P.by = w * 0.08 * q; P.hy = -w * 0.06 * q; }
  else { const br = Math.sin(time * 2.3 + c.root.id); P.sq = 1 + br * 0.012; P.hx = br * 0.025; P.aLz = -0.12 - br * 0.03; P.aRz = 0.12 + br * 0.03;   /* 🫁 alive idle: breathing */
    s.gim -= dt; if(s.gim < 0 && !s.act){ s.gim = 5 + R() * 5; if(c.idle) c.idle(c); } }
  s.blink -= dt; if(s.blink < 0){ P.blink = 0.12; if(s.blink < -0.11) s.blink = 2 + R() * 3.5; }
  if(s.land > 0){ s.land -= dt; const t = 1 - s.land / 0.32; P.sq *= t < 0.3 ? lerp(1, 0.82, t / 0.3) : t < 0.65 ? lerp(0.82, 1.06, (t - 0.3) / 0.35) : lerp(1.06, 1, (t - 0.65) / 0.35); }
  if(s.crouch > 0){ P.sq *= 0.86; P.hipY -= 0.05; P.aLz = -0.45; P.aRz = 0.45; }
  const a = s.act; if(a){ a.t += dt; const D = ACTS[a.k], b = D.b, t = a.t;
    const ph = t < b[0] ? 0 : t < b[1] ? 1 : t < b[2] ? 2 : t < b[3] ? 3 : 4, u = ph === 0 ? t / b[0] : ph === 1 ? seg(t, b[0], b[1]) : ph === 2 ? seg(t, b[1], b[2]) : ph === 3 ? seg(t, b[2], b[3]) : seg(t, b[3], D.len);
    if(ph >= 2 && !a.fired){ a.fired = true; if(a.on) a.on(c); }
    const W = (pre, ant, con, fol) => ph === 0 ? lerp(0, pre, u) : ph === 1 ? lerp(pre, ant, E.out(u)) : ph === 2 ? lerp(ant, con, E.in(u)) : ph === 3 ? lerp(con, fol, E.out(u)) : lerp(fol, 0, E.io(u));
    if(a.k === 'wai'){ P.bx = W(0, -0.1, 0.52, -0.07); P.hx = W(0, -0.05, 0.28, -0.04); const hx = W(0, -1.0, -1.55, -1.25), hz = W(0, 0.5, 0.78, 0.6); P.aLx = P.aRx = hx; P.aLz = hz; P.aRz = -hz; P.lL = P.lR = 0; }
    if(a.k === 'wave'){ P.aRz = W(0.12, -0.15, 2.5, 2.4) ; P.aRx = ph >= 2 && ph < 4 ? Math.sin(t * 16) * 0.32 - 0.2 : 0; P.hy = W(0, -0.1, 0.12, 0.08); P.bz = W(0, 0.04, -0.08, -0.05); }
    if(a.k === 'cheer'){ P.aLz = W(-0.12, 0.3, -2.6, -2.4); P.aRz = -P.aLz; P.sq *= 1 + W(0, -0.14, 0.1, 0); P.hipY += Math.max(0, W(0, -0.05, 0.22, 0.04)); }
    if(a.k === 'slash'){ P.aRx = W(0, -1.0, -1.45, -1.62); P.aRz = W(0.12, 1.25, -0.75, -1.0); P.by = W(0, 0.45, -0.5, -0.62); P.sw = 2.1 + W(0, 0.75, -0.75, -0.9); P.bx = W(0, -0.05, 0.12, 0.06); P.lL = W(0, 0.25, -0.2, -0.15); P.lR = -P.lL; }
    if(a.k === 'hurt'){ P.bx = W(0, 0, -0.5, -0.28); P.hx = W(0, 0, -0.35, -0.1) + (ph === 4 ? Math.sin(t * 9) * 0.12 : 0); P.hy = ph === 4 ? Math.sin(t * 7) * 0.25 : 0; P.aLz = W(-0.12, -0.12, -1.3, -0.6); P.aRz = -P.aLz; P.sq *= 1 + W(0, 0, -0.2, 0.04); }
    if(a.k === 'sweep'){ P.aRx = W(0, 0.3, -0.5, 0.25); P.aLx = P.aRx * 0.8; P.bx = W(0, -0.04, 0.16, 0.05); P.by = W(0, 0.25, -0.3, -0.1); }
    if(a.k === 'look'){ P.hy = W(0, 0.55, -0.55, -0.4); P.hx = W(0, -0.12, -0.18, -0.1); }
    if(a.k === 'hop'){ P.hipY += Math.max(0, W(0, -0.05, 0.3, 0.05)); P.sq *= 1 + W(0, -0.15, 0.1, 0); P.aLz = W(-0.12, 0.2, -1.5, -0.6); P.aRz = -P.aLz; }
    if(a.k === 'pet'){ P.aRx = W(0, -0.6, -1.35, -1.1) + (ph === 3 ? Math.sin(t * 20) * 0.1 : 0); P.bx = W(0, -0.05, 0.25, 0.15); }
    if(t >= D.len) s.act = null; }
  const r = s.act ? 1 - Math.exp(-dt * 40) : 1 - Math.exp(-dt * 16), Lp = (o, key, v) => { o[key] = lerp(o[key], v, r); };
  Lp(c.hip.position, 'y', P.hipY); Lp(c.body.rotation, 'x', P.bx); Lp(c.body.rotation, 'y', P.by); Lp(c.body.rotation, 'z', P.bz); Lp(c.neck.rotation, 'x', P.hx); Lp(c.neck.rotation, 'y', P.hy);
  Lp(c.armL.rotation, 'x', P.aLx); Lp(c.armL.rotation, 'z', P.aLz); Lp(c.armR.rotation, 'x', P.aRx); Lp(c.armR.rotation, 'z', P.aRz); Lp(c.legL.rotation, 'x', P.lL); Lp(c.legR.rotation, 'x', P.lR);
  if(c.item && c.L.item === 'sword') Lp(c.item.rotation, 'x', P.sw);
  s.squash = clamp(lerp(s.squash, P.sq, r), 0.7, 1.3); c.hip.scale.set(1 / Math.sqrt(s.squash), s.squash, 1 / Math.sqrt(s.squash)); c.eyes.scale.y = P.blink; }
return Object.assign({AVK, lookOf, SAMPLES, hairOn, makeChibi, disposeTree, ACTS, play, poseChibi}, rigKit(K)); }};
})();
