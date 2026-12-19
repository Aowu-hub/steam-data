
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
const LV = {value: new T.Vector3(0.4, 0.8, 0.45)}, LINE = K.OUTU && K.OUTU.uWr ? K.OUTU.uWr : {value: 2.2}, RES = K.OUTU ? K.OUTU.uRes : {value: new T.Vector2(1, 1)};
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
/* 💇 3d-av3: LGQ = 1 while a Tripo head piece bakes (hair · hat · head bits sit on a ~0.6× head → about a third of the segments, same shapes) */
let LGQ = 0;
const LG = {
  Sphere: (r, w = 32, h = 16, ...a) => LGQ && !a.length && w < 48 ? (w >= 10 ? new T.IcosahedronGeometry(r, 1) : new T.SphereGeometry(r, 6, 4)) : LGQ ? new T.SphereGeometry(r, w >= 48 ? 14 : Math.min(w, 8), w >= 48 ? 9 : Math.min(h, 5), ...a) : new T.SphereGeometry(r, w >= 48 ? 24 : Math.min(w, 12), w >= 48 ? 15 : Math.min(h, 8), ...a),
  Capsule: (r, l, cs = 4, rs = 8) => new T.CapsuleGeometry(r, l, Math.min(cs, LGQ ? 2 : 3), Math.min(rs, LGQ ? 8 : 12)),
  Torus: (R, t, rs = 12, ts = 48, arc) => new T.TorusGeometry(R, t, Math.min(rs, LGQ ? 4 : 5), Math.min(ts, LGQ ? 12 : 18), arc),
  Cylinder: (a, b, h, rs = 32, ...x) => new T.CylinderGeometry(a, b, h, Math.min(rs, LGQ ? 10 : 16), ...x)};
/* the same pieces with ~half the round segments while LGQ (chibi: exactly as before) */
const GQ = {S: (r, w, h, ...a) => new T.SphereGeometry(r, LGQ ? Math.max(6, Math.round(w * 0.5)) : w, LGQ ? Math.max(4, Math.round(h * 0.55)) : h, ...a),
  C: (a, b, h, rs, ...x) => new T.CylinderGeometry(a, b, h, LGQ ? Math.max(8, Math.round(rs * 0.5)) : rs, ...x),
  T: (R, t, rs, ts, ...x) => new T.TorusGeometry(R, t, LGQ ? Math.max(3, Math.round(rs * 0.6)) : rs, LGQ ? Math.max(8, Math.round(ts * 0.5)) : ts, ...x),
  K: (r, h, rs, ...x) => new T.ConeGeometry(r, h, LGQ ? Math.max(5, Math.round(rs * 0.7)) : rs, ...x)};
const lowQ = (A, fn) => { const q = LGQ; LGQ = A && A.tri ? 1 : 0; try { return fn(); } finally { LGQ = q; } };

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
const BAKE_F = `uniform vec3 uL, uTint; uniform float uEdge, uK, uRim, uDim; varying vec3 vN; varying vec3 vV; varying vec3 vC; varying vec3 vM;
void main(){ vec3 N = normalize(vN), V = normalize(-vV), L = normalize(uL), H = normalize(L + V);
  float uSpec = vM.x, uMetal = vM.z; float ndl = dot(N, L), w = uEdge + fwidth(ndl);
  vec3 sh = pow(vC, vec3(uK * vM.y)) * uTint, lit = vC, c = mix(sh, lit, smoothstep(0.02 - w, 0.02 + w, ndl));
  if(uMetal > 0.5){ c = mix(c, lit * 1.25, smoothstep(0.55 - w, 0.55 + w, ndl) * 0.6); }
  float fr = 1.0 - max(dot(N, V), 0.0);
  c += uRim * (1.0 + uMetal) * smoothstep(0.62, 0.72, fr) * smoothstep(-0.1, 0.3, ndl) * vec3(1.0, 0.93, 0.86) * 0.55;
  float sp = pow(max(dot(N, H), 0.0), uSpec > 0.6 ? 60.0 : 150.0); c += uSpec * smoothstep(0.5 - w * 4.0, 0.5 + w * 4.0, sp) * vec3(1.0);
  float gy = dot(c, vec3(0.3, 0.59, 0.11)); c = uDim > 0.0 ? mix(c, vec3(gy) * vec3(0.74, 0.78, 0.92) * 0.62, uDim) : mix(c, vec3(1.0, 0.98, 0.9), -uDim * 0.8);   /* 🌑 3d-tg dim / ⚡ flash */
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
const BAKE_M = new T.ShaderMaterial({vertexShader: BAKE_V, fragmentShader: BAKE_F, uniforms: {uL: LV, uTint: {value: new T.Vector3(...S.tint)}, uEdge: {value: S.edge}, uK: {value: S.k}, uRim: {value: S.rim}, uDim: {value: 0}}});
const BAKE_O = new T.ShaderMaterial({vertexShader: BAKE_OV, fragmentShader: BAKE_OF, side: T.BackSide, uniforms: {uW: LINE, uRes: RES, uInk: {value: new T.Vector3(...S.ink)}}});
/* 🤝 3d-i1: the target twin of the rig line — SAME program (same shader text), width + ink point at ThreeKit's pulsing target line (K.OUTU.uWt / uInkT = the map's K.things.tint) */
const BAKE_OT = K.OUTU && K.OUTU.uWt ? (() => { const m = BAKE_O.clone(); m.uniforms = {uW: K.OUTU.uWt, uRes: RES, uInk: K.OUTU.uInkT}; return m; })() : null;
/* 🎯 3d-sel: the K.select twin of the rig line (same program) — width K.OUTU.uWsR, ink K.OUTU.uInkS · ✏️ the rig line width itself = K.OUTU.uWr (K.inkThin) */
const BAKE_OS = K.OUTU && K.OUTU.uWsR ? (() => { const m = BAKE_O.clone(); m.uniforms = {uW: K.OUTU.uWsR, uRes: RES, uInk: K.OUTU.uInkS}; return m; })() : null;
if(BAKE_OS && K.inkRig){ K.inkRig(BAKE_O, BAKE_OS); if(BAKE_OT) BAKE_OT.userData.rigLine = BAKE_O; }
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
const RIG0 = Object.freeze({hipY: 0.448, legX: 0.093, thigh: 0.18, shin: 0.168, waist: 0.16, spineZ: -0.12, chest: 0.175, shoulderX: 0.183, shoulderY: 0.13, upper: 0.13, fore: 0.15, palm: 0.035, neckLen: 0.05});
/* 🦵 3d-limb1: RIG = the rig being built / posed NOW (RIG0 unless withRig swaps in an avatar's own lengths — every bake + the ride layer run inside withRig) */
const RIG = Object.assign({}, RIG0);
/* 🦵 limb presets: arms / legs × the locked chibi length (head · torso · limb thickness · face stay) — a GAME picks one (Aowu 2026-12-18 12:43) */
const LIMBS = {chibi: {arms: 1, legs: 1}, sporty: {arms: 1.15, legs: 1.25}, tall: {arms: 1.3, legs: 1.5}};
function rigOf(l){ if(l && typeof l === 'object' && l.rig) return Object.assign({}, RIG0, l.rig, {name: 'own', arms: 1, legs: 1});   /* 🧍 3d-av1: {rig} = an avatar's own bone lengths (Tripo body) */
  const nm = typeof l === 'string' && LIMBS[l] ? l : l && typeof l === 'object' ? 'own' : 'chibi', k = nm === 'own' ? l : LIMBS[nm];
  const cl = v => Math.max(1, Math.min(1.6, +v || 1)), a = cl(k.arms), g = cl(k.legs);
  const r = Object.assign({}, RIG0, {thigh: RIG0.thigh * g, shin: RIG0.shin * g, upper: RIG0.upper * a, fore: RIG0.fore * a});
  r.hipY = RIG0.hipY + (RIG0.thigh + RIG0.shin) * (g - 1); r.name = nm; r.arms = a; r.legs = g; return r; }   /* the hip rises by the extra leg → feet stay on the floor */
function withRig(r, fn){ if(!r || r === RIG) return fn(); const prev = Object.assign({}, RIG); Object.assign(RIG, r); try{ return fn(); } finally { for(const k in RIG) if(!(k in prev)) delete RIG[k]; Object.assign(RIG, prev); } }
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
  tunic: '#2F8F6B', tunicTrim: '#F2D16B', cape: '#E04A3A', capeTrim: '#F2D16B', shorts: '#7A5230', belt: '#5B3A22', buckle: '#E8B923', bag: '#B5783E', bagFlap: '#9A6232', robe: '#E0861E', hem: '#2B2D42', sash: '#C8423A', sole2: '#3D6FB6', scarf: '#E2481B', boot: '#6B4A2E', bootCuff: '#C8A878',
  hat: '#D8B27A', hatBand: '#B5452E', lanternMetal: '#C9A24A', lanternGlass: '#FFD27A', charm: '#E8B923', feather: '#2EC4B6', teeTop: '#FFC93C', teeTrim: '#F4F4F4', teeShorts: '#3D5A99', bottom: '#3D6FB6', jacket: '#5B86C7', cap: '#2E86DE', acc: '#FF4D8D'};   /* 👗 h1b: bottom · jacket · 🔗 h1c: cap · 🎧 h1c2: acc */
function palette(look){ const C = Object.assign({}, PAL0); look = look || {};
  Object.keys(PAL0).forEach(k => { if(isHex(look[k])) C[k] = look[k]; });
  if(isHex(look.hairCol)) C.hair = look.hairCol;
  if(isHex(look.top) && !isHex(look.teeTop)) C.teeTop = look.top;
  if(isHex(look.bottom) && look.outfit !== 'dress' && !isHex(look.teeShorts)) C.teeShorts = look.bottom;
  return C; }

/* ---------- 🧑 the body: skin + head + hair cap (always) + the outfit (body slot) ---------- */
function buildSkin(G, add, O, C){ const {J, hs} = G;
  for(const S2 of ['L', 'R']){ if(!O.legs){ add(J['leg' + S2], LG.Capsule(0.073, RIG.thigh - 0.1, 8, 20), C.skin, [0, -RIG.thigh / 2, 0]);   /* 👗 h1b: skin under long sleeves / long pant legs is not built (O.arms / O.legs) */
    add(J['knee' + S2], LG.Sphere(0.07, 18, 12), C.skin); add(J['knee' + S2], LG.Capsule(0.068, RIG.shin - 0.09, 8, 20), C.skin, [0, -RIG.shin / 2, 0]); }
    add(J['arm' + S2], LG.Sphere(O.arms ? 0.068 : 0.085, 24, 16), C[O.sleeve], [0, -0.02, 0], null, O.arms ? [1, 1.05, 1] : [1, 0.92, 1]);   /* 👗 h1b: long sleeves = a set-in shoulder, not a puff */
    if(!O.arms){ add(J['arm' + S2], LG.Capsule(0.047, RIG.upper - 0.07, 6, 16), C.skin, [0, -RIG.upper / 2 - 0.01, 0]);
    add(J['elbow' + S2], LG.Sphere(0.047, 16, 12), C.skin); add(J['elbow' + S2], LG.Capsule(0.045, RIG.fore - 0.09, 6, 16), C.skin, [0, -RIG.fore / 2, 0]); }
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
/* ---------- 👗 h1b (🧊 3DKit chat, 2026-12-05) AvatarKit TOPS × BOTTOMS parts kit — the 20 outfits = their real top + bottom pairs (AvatarKit FASHION table) ----------
   body slot key 'fit<n>' (n = the AvatarKit outfit index) · top in C.top (outfit colour) · bottom in C.bottom (2nd colour, else the set's b2, else = top) · open jacket in C.jacket
   skinned like every outfit (one rebake ≈ 8 ms) · plaid / denim = per-triangle vertex colour (no textures) · pleats = a wavy hem (no extra parts) · skirts set `skirt` → hands outside the hem.
   LOOK TEST: fit12 🧶 Sweater + plaid skirt · fit13 🧥 Denim jacket + jeans — the other 9 tops / 5 bottoms roll out after Aowu's OK. */
const dkHex = (h, f) => { const c = new T.Color(); c.setStyle(isHex(h) ? h : '#888888', T.LinearSRGBColorSpace); c.multiplyScalar(f); return '#' + c.getHexString(T.LinearSRGBColorSpace); };
/* lathe with an opening at the front (+z): gap = half-width in rad → an open jacket */
const latheOpen = (pts, seg, gap) => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(x, y)), seg, gap, Math.PI * 2 - gap * 2);
/* thin ring along a lathe (a tube profile) — works with a front gap too */
function ringGeo(r, y, tube, seg, gap){ const P = []; for(let i = 0; i <= 6; i++){ const a = Math.PI / 2 - i * Math.PI / 6; P.push([r + Math.cos(a) * tube, y + Math.sin(a) * tube]); }
  return gap ? latheOpen(P, seg, gap) : lathe(P, seg); }
/* per-triangle colour: fn(angle 0..2π from front, y, cx, cz) → hex  (non-indexed so cells stay crisp) */
function paintTris(geo, fn){ const g = geo.index ? geo.toNonIndexed() : geo; geo !== g && geo.dispose(); const P = g.attributes.position, n = P.count, col = new Float32Array(n * 3), cache = {};
  for(let i = 0; i < n; i += 3){ const cx = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, cy = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, cz = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
    const h = fn((Math.atan2(cx, cz) + Math.PI * 2) % (Math.PI * 2), cy, cx, cz), c = cache[h] || (cache[h] = col3(h));
    for(let q = 0; q < 3; q++){ col[(i + q) * 3] = c.x; col[(i + q) * 3 + 1] = c.y; col[(i + q) * 3 + 2] = c.z; } }
  g.setAttribute('col', new T.BufferAttribute(col, 3)); return g; }
/* 🎀 pleats: radius waves round the skirt, growing to the hem (y0 = waistband, y1 = hem) */
function pleat(geo, n, amp, y0, y1){ const P = geo.attributes.position; for(let i = 0; i < P.count; i++){ const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), t = SS(y0, y1, y);
    const k = 1 + amp * t * (Math.abs(Math.sin(a * n / 2)) - 0.5); P.setX(i, x * k); P.setZ(i, z * k); } geo.computeVertexNormals(); return geo; }
/* ✋ long sleeve over the skin arm (arm + elbow joints, the elbow blend stretches it) + a cuff at the wrist */
function sleeves(G, add, col, cuff, puff){ const {J} = G, p = puff || 1;
  for(const S2 of ['L', 'R']){ add(J['arm' + S2], LG.Capsule(0.057 * p, RIG.upper - 0.05, 6, 16), col, [0, -RIG.upper / 2 + 0.005, 0]);
    add(J['elbow' + S2], LG.Sphere(0.056 * p, 16, 12), col); add(J['elbow' + S2], LG.Capsule(0.054 * p, RIG.fore - 0.07, 6, 16), col, [0, -RIG.fore / 2 + 0.01, 0]);
    add(J['wrist' + S2], LG.Torus(0.05 * p, 0.016, 8, 20), cuff, [0, 0.02, 0], [Math.PI / 2, 0, 0]); } }
/* 👖 pant legs over the skin legs (leg + knee joints) — long: to the ankle with a hem · short: shorts cuff above the knee */
function pantLegs(G, add, col, hem, long, wide){ const {J} = G, w = wide || 1;
  for(const S2 of ['L', 'R']){ add(J['leg' + S2], LG.Capsule(0.084 * w, RIG.thigh - 0.04, 8, 20), col, [0, -RIG.thigh / 2 + 0.01, 0]);
    if(!long){ add(J['leg' + S2], LG.Torus(0.084 * w, 0.012, 8, 20), hem, [0, -0.085, 0], [Math.PI / 2, 0, 0]); continue; }
    add(J['knee' + S2], LG.Sphere(0.08 * w, 18, 12), col); add(J['knee' + S2], LG.Capsule(0.077 * w, RIG.shin - 0.07, 8, 20), col, [0, -RIG.shin / 2 + 0.005, 0]);
    add(J['knee' + S2], LG.Torus(0.078 * w, 0.015, 8, 22), hem, [0, -RIG.shin + 0.045, 0], [Math.PI / 2, 0, 0]); } }
const SWEATER = [[0.178, 0.02], [0.176, 0.09], [0.166, 0.16], [0.158, 0.25], [0.146, 0.31], [0.104, 0.336], [0.0, 0.342]];
const TEE = [[0.172, 0.03], [0.168, 0.09], [0.158, 0.16], [0.152, 0.25], [0.142, 0.31], [0.1, 0.33], [0.0, 0.335]];
const BIG = [[0.2, -0.04], [0.198, 0.05], [0.186, 0.16], [0.172, 0.25], [0.158, 0.31], [0.108, 0.336], [0.0, 0.342]];
const from = (P, y0, r0) => [[r0, y0], ...P.filter(([, y]) => y > y0 + 0.01)];   /* a torso profile cut to start at y0 */
const shortSleeves = (G, add, col, hem, r) => { for(const S2 of ['L', 'R']){ add(G.J['arm' + S2], LG.Capsule(r || 0.064, 0.03, 6, 14), col, [0, -0.045, 0]); add(G.J['arm' + S2], LG.Torus(r || 0.064, 0.011, 6, 18), hem, [0, -0.072, 0], [Math.PI / 2, 0, 0]); } };
const collar = (G, add, col, w) => { for(const s of [-1, 1]) add(G.chestIn, new T.BoxGeometry(0.06 * (w || 1), 0.012, 0.05), col, [s * 0.045, 0.158, 0.085], [0.5, s * 0.5, s * 0.25]); };
const buttonsDown = (G, add, col, ys, z) => ys.forEach(y => add(G.body, LG.Sphere(0.011, 6, 4), col, [0, y, z || 0.162], null, [1, 1, 0.5]));
/* sleeve stripes (tracksuit / varsity): a thin white line down the outside of each arm */
const armStripe = (G, add, col) => { for(const [S2, s] of [['L', 1], ['R', -1]]){ add(G.J['arm' + S2], new T.BoxGeometry(0.012, RIG.upper - 0.02, 0.022), col, [s * 0.058, -RIG.upper / 2, 0]); add(G.J['elbow' + S2], new T.BoxGeometry(0.012, RIG.fore - 0.04, 0.022), col, [s * 0.055, -RIG.fore / 2 + 0.01, 0]); } };
const legStripe = (G, add, col) => { for(const [S2, s] of [['L', 1], ['R', -1]]){ add(G.J['leg' + S2], new T.BoxGeometry(0.012, RIG.thigh - 0.02, 0.024), col, [s * 0.086, -RIG.thigh / 2, 0]); add(G.J['knee' + S2], new T.BoxGeometry(0.012, RIG.shin - 0.05, 0.024), col, [s * 0.079, -RIG.shin / 2 + 0.01, 0]); } };
/* 🔵 polka dots: small flat white discs ON a lathe profile (P = [[r, y]…]) — golden-angle spread, y in [y0, y1] */
const rAt = (P, y) => { for(let i = 1; i < P.length; i++){ const [r0, a] = P[i - 1], [r1, b] = P[i]; if((y - a) * (y - b) <= 0) return r0 + (r1 - r0) * (b === a ? 0 : (y - a) / (b - a)); } return P[0][0]; };
const dotsOn = (par, add, P, y0, y1, n) => { for(let i = 0; i < n; i++){ const a = i * 2.39996, y = y0 + (y1 - y0) * ((i * 0.618034) % 1), r = rAt(P, y) + 0.002;
  add(par, LG.Sphere(0.013, 6, 4), '#FFFFFF', [Math.sin(a) * r, y, Math.cos(a) * r], [0, a, 0], [1, 1, 0.35]); } };
/* an open front (jacket · cardigan · varsity): inner tee + open lathe + edge strips + collar */
function openFront(G, add, C, F, o){ const {chestIn, body} = G, jc = o.col, inner = o.inner, gap = o.gap || 0.36;
  add(body, lathe(densify(from(TEE, 0.03, 0.166).map(([r, y]) => [Math.max(0, r - 0.004), y]), 0.04), 14), inner);
  add(chestIn, LG.Torus(0.1, 0.016, 8, 28), inner, [0, 0.168, 0], [Math.PI / 2, 0, 0]);
  const JK = [[0.186, 0.0], [0.184, 0.09], [0.172, 0.16], [0.164, 0.25], [0.152, 0.31], [0.112, 0.334], [0.08, 0.342]];
  add(body, latheOpen(densify(JK, 0.03), 18, gap), jc);
  add(body, ringGeo(0.188, 0.012, 0.016, 20, gap), o.hem);
  for(const s of [-1, 1]){ const a = s * gap; add(body, new T.BoxGeometry(0.03, 0.3, 0.02), jc, [Math.sin(a) * 0.17, 0.16, Math.cos(a) * 0.17], [-0.06, a, 0]);
    if(o.lapel){ const a2 = s * (gap + 0.13); add(body, new T.BoxGeometry(0.06, 0.1, 0.014), jc, [Math.sin(a2) * 0.158, 0.272, Math.cos(a2) * 0.158], [-0.2, a2, s * 0.5]); }
    if(o.btn && (s > 0 || o.btn2)) for(const y of o.btnY || [0.08, 0.15, 0.22]) add(body, LG.Sphere(0.011, 6, 4), o.btn, [Math.sin(a) * 0.18, y, Math.cos(a) * 0.18], null, [1, 1, 0.5], o.btnK); }
  add(chestIn, LG.Torus(0.118, o.collar || 0.026, 8, 28, Math.PI * 1.55), o.collarCol || jc, [0, 0.162, -0.005], [Math.PI / 2 - 0.25, 0, Math.PI * 0.5 + Math.PI * 0.225]);
  sleeves(G, add, jc, o.cuff); }
const TOPS = {
  tee: {name: '👕 Tee', sleeve: 'top', build(G, add, C){ add(G.body, lathe(densify(TEE, 0.025), 16), C.top); add(G.chestIn, LG.Torus(0.1, 0.017, 8, 28), dkHex(C.top, 0.82), [0, 0.168, 0], [Math.PI / 2, 0, 0]); }},
  crop: {name: '👚 Crop top', sleeve: 'top', build(G, add, C, F){ const {body, chestIn} = G;
    add(body, lathe([[0.17, -0.02], [0.168, 0.09], [0.162, 0.19], [0.0, 0.2]], 16), C.skin);                    /* bare belly */
    add(body, LG.Sphere(0.007, 6, 4), dkHex(C.skin, 0.6), [0, 0.1, 0.167]);
    const CP = from(TEE, 0.17, 0.164); add(body, lathe(densify(CP, 0.025), 18), C.top); if(F && F.dots) dotsOn(body, add, CP, 0.19, 0.3, 11);
    add(body, ringGeo(0.164, 0.172, 0.012, 20), dkHex(C.top, 0.85)); add(chestIn, LG.Torus(0.1, 0.016, 8, 28), dkHex(C.top, 0.85), [0, 0.168, 0], [Math.PI / 2, 0, 0]); }},
  blouse: {name: '👚 Blouse', sleeve: 'top', build(G, add, C){ add(G.body, lathe(densify(TEE, 0.025), 16), C.top); collar(G, add, '#FFFFFF', 1.15);
    add(G.chestIn, LG.Torus(0.1, 0.014, 8, 28), '#FFFFFF', [0, 0.168, 0], [Math.PI / 2, 0, 0]); buttonsDown(G, add, '#FFFFFF', [0.27, 0.21, 0.15], 0.157); }},
  zip: {name: '🏃 Track top', sleeve: 'top', arms: 1, build(G, add, C, F){ const {body, chestIn} = G, rib = dkHex(C.top, 0.8);
    add(body, lathe(densify(SWEATER, 0.025), 18), C.top); add(body, ringGeo(0.178, 0.022, 0.015, 20), rib);
    add(body, new T.BoxGeometry(0.012, 0.3, 0.01), '#F4F4F4', [0, 0.18, 0.168], [-0.06, 0, 0]);
    add(body, LG.Sphere(0.012, 6, 4), '#D9DCE3', [0, 0.31, 0.15], null, [1, 1.4, 0.6], 'metal');
    add(chestIn, LG.Cylinder(0.108, 0.112, 0.04, 20, 1, true), rib, [0, 0.18, 0]);                                     /* stand collar */
    sleeves(G, add, C.top, rib); if(F && F.stripe) armStripe(G, add, '#F4F4F4'); }},
  polo: {name: '👕 Polo', sleeve: 'top', build(G, add, C){ const dk = dkHex(C.top, 0.78); add(G.body, lathe(densify(TEE, 0.025), 16), C.top); collar(G, add, dk);
    add(G.chestIn, LG.Torus(0.1, 0.014, 8, 28), dk, [0, 0.168, 0], [Math.PI / 2, 0, 0]); buttonsDown(G, add, '#F4F4F4', [0.29, 0.25], 0.152); shortSleeves(G, add, C.top, dk, 0.062); }},
  sweater: {name: '🧶 Sweater', sleeve: 'top', arms: 1, build(G, add, C){ const {chestIn, body} = G, rib = dkHex(C.top, 0.82);
    add(body, lathe(densify(SWEATER, 0.025), 18), C.top);
    add(body, ringGeo(0.178, 0.022, 0.017, 20), rib);
    for(let i = 0; i < 18; i++){ const a = i / 18 * Math.PI * 2; add(body, new T.BoxGeometry(0.006, 0.03, 0.006), dkHex(C.top, 0.7), [Math.sin(a) * 0.192, 0.022, Math.cos(a) * 0.192], [0, a, 0]); }
    add(chestIn, LG.Torus(0.102, 0.022, 8, 28), rib, [0, 0.168, 0], [Math.PI / 2, 0, 0]);
    sleeves(G, add, C.top, rib); }},
  jacket: {name: '🧥 Jacket', sleeve: 'jacket', arms: 1, build(G, add, C, F){ const jc = C.jacket, dk = dkHex(jc, 0.8), hem = dkHex(jc, 0.9);
    if(F && F.varsity){ openFront(G, add, C, F, {col: jc, inner: '#FFFFFF', hem: '#FFFFFF', cuff: '#FFFFFF', btn: '#FFFFFF', btn2: 1, collar: 0.024, collarCol: '#FFFFFF'});
      add(G.body, ringGeo(0.188, 0.036, 0.006, 20, 0.36), dkHex(jc, 0.6)); armStripe(G, add, '#FFFFFF');
      add(G.body, starGeo(0.03, 0.01), '#FFFFFF', [0.095, 0.24, 0.135], [-0.15, 0.55, 0], null, 'gloss'); return; }
    openFront(G, add, C, F, {col: jc, inner: C.top, hem, cuff: hem, lapel: 1, btn: '#C9A24A', btn2: 1, btnK: 'metal'});
    const body = G.body; add(body, ringGeo(0.167, 0.2, 0.005, 20, 0.42), dkHex(jc, 1.35));
    for(const s of [-1, 1]){ add(body, new T.BoxGeometry(0.05, 0.045, 0.012), dk, [s * 0.085, 0.24, 0.142], [-0.18, s * 0.5, 0]); add(body, new T.BoxGeometry(0.052, 0.018, 0.016), jc, [s * 0.085, 0.262, 0.146], [-0.18, s * 0.5, 0]); } }},
  cardigan: {name: '🧶 Cardigan', sleeve: 'top', arms: 1, build(G, add, C){ const rib = dkHex(C.top, 0.82);
    openFront(G, add, C, null, {col: C.top, inner: '#FFFFFF', hem: rib, cuff: rib, btn: dkHex(C.top, 0.6), btnY: [0.06, 0.12, 0.18, 0.24], gap: 0.3, collar: 0.016, collarCol: rib}); }},
  big: {name: '👕 Oversized tee', sleeve: 'top', build(G, add, C){ const rib = dkHex(C.top, 0.82); add(G.body, lathe(densify(BIG, 0.03), 18), C.top);
    add(G.body, ringGeo(0.2, -0.035, 0.014, 22), rib); add(G.chestIn, LG.Torus(0.104, 0.018, 8, 28), rib, [0, 0.172, 0], [Math.PI / 2, 0, 0]); shortSleeves(G, add, C.top, rib, 0.072); }},
  shirt: {name: '👔 Shirt', sleeve: 'top', arms: 1, build(G, add, C, F){ const dk = dkHex(C.top, 0.8); add(G.body, lathe(densify(TEE, 0.025), 16), C.top); collar(G, add, dk);
    add(G.chestIn, LG.Torus(0.1, 0.014, 8, 28), dk, [0, 0.168, 0], [Math.PI / 2, 0, 0]); add(G.body, new T.BoxGeometry(0.022, 0.28, 0.008), dk, [0, 0.18, 0.157], [-0.06, 0, 0]);
    buttonsDown(G, add, '#F4F4F4', [0.29, 0.23, 0.17, 0.11], 0.163); sleeves(G, add, C.top, dk, 0.96); }},
  strap: {name: '🎽 Strap top', sleeve: 'skin', build(G, add, C){ const {body, chestIn} = G;
    add(body, lathe([[0.15, 0.255], [0.142, 0.31], [0.1, 0.33], [0.0, 0.335]], 16), C.skin);                   /* bare shoulders + neck line */
    add(body, lathe(densify([[0.172, 0.03], [0.168, 0.09], [0.158, 0.16], [0.153, 0.25], [0.148, 0.27], [0.0, 0.275]], 0.025), 16), C.top);
    add(body, ringGeo(0.15, 0.268, 0.008, 20), dkHex(C.top, 0.8));
    for(const s of [-1, 1]) add(chestIn, LG.Torus(0.13, 0.008, 6, 16, Math.PI), dkHex(C.top, 0.85), [s * 0.085, 0.045, 0], [0, Math.PI / 2, 0], [1, 1.05, 0.85]); }},
  hoodie: {name: '🧥 Hoodie', sleeve: 'top', arms: 1, build(G, add, C){ const {body, chestIn} = G, rib = dkHex(C.top, 0.8);
    add(body, lathe(densify(SWEATER, 0.025), 18), C.top); add(body, ringGeo(0.178, 0.022, 0.017, 20), rib);
    add(body, new T.BoxGeometry(0.16, 0.08, 0.02), dkHex(C.top, 0.9), [0, 0.1, 0.168], [-0.04, 0, 0]);         /* kangaroo pocket */
    add(chestIn, LG.Sphere(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), C.top, [0, 0.16, -0.07], [-0.55, 0, 0], [1, 0.75, 1]);   /* hood down on the back */
    add(chestIn, LG.Torus(0.106, 0.024, 8, 28), rib, [0, 0.168, 0], [Math.PI / 2, 0, 0]);
    for(const s of [-1, 1]) add(chestIn, LG.Capsule(0.006, 0.06, 2, 6), '#F4F4F4', [s * 0.03, 0.12, 0.112], [0.2, 0, 0]);
    sleeves(G, add, C.top, rib); }}};
/* bottoms: hip piece on the body + legs on the leg / knee joints · cloth ones (skirt · midi · dress) are their own spring mesh (CLOTH) */
function hips(G, add, b, F, top){ const y1 = top || 0.075, HP = [[0.0, -0.08], [0.188, -0.08], [0.186, -0.02], [0.176, 0.03], [0.168, y1]]; add(G.body, lathe(HP, 18), b);
  if(F && F.dots) dotsOn(G.body, add, HP, -0.06, 0.02, 7);
  add(G.body, ringGeo(0.166, y1 - 0.012, 0.012, 24), dkHex(b, 0.85)); }   /* waistband hides under a long top, shows on a crop / tucked tee */
function clothGeo(g, add, b, F, PR, pl, ring){ let geo = pleat(lathe(PR, 32), pl[0], pl[1], 0.04, ring.yH);
  if(F && F.plaid){ const d1 = dkHex(b, 0.62), d2 = dkHex(b, 0.4), ln = dkHex(b, 1.6); geo = paintTris(geo, (a, y) => { const u = Math.floor(a / (Math.PI * 2) * 16) % 2, v = Math.floor((y + 0.11) / 0.034) % 2, line = Math.floor(a / (Math.PI * 2) * 32) % 4 === 1;
    return line ? ln : u && v ? d2 : u || v ? d1 : b; }); }
  add(g, geo, b);
  const lin = pleat(lathe(PR.map(([r, y]) => [r * 0.965, y]).reverse(), 32), pl[0], pl[1], 0.04, ring.yH), NL = lin.attributes.normal;
  for(let i = 0; i < NL.count; i++) NL.setXYZ(i, -NL.getX(i), -NL.getY(i), -NL.getZ(i));   /* lining faces the legs, but its normals point OUT → its ink sits behind the skirt (no black flaps) */
  add(g, lin, dkHex(b, 0.86));
  add(g, ringGeo(0.183, 0.05, 0.013, 24), F && F.belt ? F.belt : dkHex(b, 0.75));
  return ring; }
const BOTTOMS = {
  shorts: {name: '🩳 Shorts', build(G, add, C, F){ hips(G, add, C.bottom, F); pantLegs(G, add, C.bottom, dkHex(C.bottom, 0.85), false); }},
  pants: {name: '👖 Pants', legs: 1, build(G, add, C, F){ const {body} = G, b = C.bottom, hem = F && F.denim ? dkHex(b, 1.35) : dkHex(b, 0.8);
    hips(G, add, b, F, F && F.high ? 0.13 : 0.075);
    if(F && F.denim){ add(body, ringGeo(0.175, F.high ? 0.105 : 0.05, 0.004, 24), hem);
      for(const s of [-1, 1]) add(body, new T.BoxGeometry(0.06, 0.055, 0.01), dkHex(b, 0.85), [s * 0.08, 0.0, -0.17], [0.05, s * 0.35 + Math.PI, 0]);
      add(body, LG.Sphere(0.01, 8, 6), '#C9A24A', [0, F.high ? 0.118 : 0.062, 0.184], null, null, 'metal'); }
    if(F && F.jump) add(body, ringGeo(0.176, 0.06, 0.018, 24), '#3A2A1A');
    pantLegs(G, add, b, hem, true); if(F && F.stripe) legStripe(G, add, '#F4F4F4'); }},
  joggers: {name: '🏃 Joggers', legs: 1, build(G, add, C){ const b = C.bottom, dk = dkHex(b, 0.78); hips(G, add, b);
    for(const s of [-1, 1]) add(G.body, LG.Capsule(0.006, 0.05, 2, 6), '#F4F4F4', [s * 0.025, 0.035, 0.175]);
    pantLegs(G, add, b, dk, true, 1.07); for(const S2 of ['L', 'R']) add(G.J['knee' + S2], LG.Cylinder(0.07, 0.07, 0.04, 16, 1, true), dk, [0, -RIG.shin + 0.04, 0]); }},
  cargo: {name: '🪖 Cargo pants', legs: 1, build(G, add, C){ const b = C.bottom, dk = dkHex(b, 0.78); hips(G, add, b); pantLegs(G, add, b, dk, true, 1.05);
    for(const [S2, s] of [['L', 1], ['R', -1]]){ add(G.J['leg' + S2], new T.BoxGeometry(0.03, 0.07, 0.07), dk, [s * 0.082, -0.1, 0.0]); add(G.J['leg' + S2], new T.BoxGeometry(0.034, 0.016, 0.074), b, [s * 0.084, -0.062, 0.0]); } }},
  overalls: {name: '👖 Overalls', legs: 1, build(G, add, C, F){ const b = C.bottom, dk = dkHex(b, 0.8), {body} = G; hips(G, add, b, null, 0.09); pantLegs(G, add, b, dk, true);
    add(body, new T.BoxGeometry(0.2, 0.15, 0.03), b, [0, 0.17, 0.152], [-0.07, 0, 0]); add(body, new T.BoxGeometry(0.08, 0.05, 0.012), dk, [0, 0.17, 0.17], [-0.07, 0, 0]);   /* bib + pocket */
    for(const s of [-1, 1]){ add(body, new T.BoxGeometry(0.03, 0.2, 0.012), b, [s * 0.07, 0.3, 0.12], [-0.6, 0, 0]); add(body, new T.BoxGeometry(0.03, 0.22, 0.012), b, [s * 0.07, 0.25, -0.14], [0.2, 0, 0]);
      add(body, LG.Sphere(0.013, 8, 6), '#C9A24A', [s * 0.07, 0.235, 0.168], null, [1, 1, 0.6], 'metal'); } }},
  skirt: {name: '🎀 Skirt', skirt: 0.3, build(){}, clothKey: 'skirt',
    cloth: (g, add, C, F) => clothGeo(g, add, C.bottom, F, [[0.29, -0.112], [0.3, -0.1], [0.27, -0.05], [0.222, 0.0], [0.186, 0.04], [0.18, 0.06]], [16, F && F.pleats ? 0.1 : 0.07], {yP: 0.04, rP: 0.186, yH: -0.105, rH: 0.298})},
  midi: {name: '👗 Midi skirt', skirt: 0.33, build(){}, clothKey: 'midi',
    cloth: (g, add, C, F) => clothGeo(g, add, C.bottom, F, [[0.325, -0.255], [0.33, -0.24], [0.3, -0.15], [0.252, -0.05], [0.212, 0.01], [0.186, 0.04], [0.18, 0.06]], [12, 0.05], {yP: 0.04, rP: 0.186, yH: -0.25, rH: 0.33})},
  dress: {name: '👗 Dress', skirt: 0.31, build(){}, clothKey: 'dress',
    cloth: (g, add, C, F) => clothGeo(g, add, C.bottom, F, [[0.305, -0.162], [0.31, -0.148], [0.27, -0.07], [0.222, 0.0], [0.186, 0.04], [0.18, 0.06]], [12, 0.05], {yP: 0.04, rP: 0.186, yH: -0.158, rH: 0.31})}};
/* AvatarKit outfits (read-only copy of AvatarKit.html OUTFITS + FASHION, line ~58) — 0–3 basics · 4–19 fashion sets: top · bottom · flags */
const FITS = {0: {top: 'tee', bottom: 'pants'}, 1: {top: 'tee', bottom: 'dress'}, 2: {top: 'hoodie', bottom: 'pants'}, 3: {top: 'tee', bottom: 'overalls', tee: 'trim'},
  4: {top: 'crop', bottom: 'shorts'}, 5: {top: 'tee', bottom: 'pants', denim: 1}, 6: {top: 'blouse', bottom: 'skirt', pleats: 1}, 7: {top: 'zip', bottom: 'pants', stripe: 1}, 8: {top: 'strap', bottom: 'dress'},
  9: {top: 'polo', bottom: 'pants'}, 10: {top: 'crop', bottom: 'pants', denim: 1, high: 1}, 11: {top: 'tee', bottom: 'cargo'}, 12: {top: 'sweater', bottom: 'skirt', plaid: 1},
  13: {top: 'jacket', bottom: 'pants', denim: 1}, 14: {top: 'cardigan', bottom: 'midi'}, 15: {top: 'crop', bottom: 'shorts', dots: 1}, 16: {top: 'big', bottom: 'joggers'},
  17: {top: 'shirt', bottom: 'dress', buttons: 1, belt: '#3A2A1A'}, 18: {top: 'shirt', bottom: 'pants', jump: 1}, 19: {top: 'jacket', bottom: 'pants', stripe: 1, varsity: 1}};
for(const [n, F] of Object.entries(FITS)){ const tp = TOPS[F.top], bt = BOTTOMS[F.bottom];
  OUTFITS['fit' + n] = {name: tp.name + ' + ' + bt.name, sleeve: F.tee || tp.sleeve, skirt: bt.skirt, arms: tp.arms, legs: bt.legs, fit: +n, clothKey: bt.clothKey,
    build(G, add, C){ bt.build(G, add, C, F); tp.build(G, add, F.tee ? Object.assign({}, C, {top: C[F.tee]}) : C, F); },
    cloth: bt.cloth ? (g, add, C) => { const r = bt.cloth(g, add, C, F); if(F.buttons) [[0.0, 0.228], [-0.06, 0.268], [-0.12, 0.296]].forEach(([y, z]) => add(g, LG.Sphere(0.011, 6, 4), dkHex(C.top, 0.6), [0, y, z], null, [1, 1, 0.5])); return r; } : null}; }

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
    add(h, GQ.C(0.42, 0.44, 0.03, 32), C.hat);
    add(h, GQ.S(0.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.hat, [0, 0.01, 0], null, [1.05, 0.85, 1.05]);
    add(h, GQ.C(0.287, 0.287, 0.05, 32, 1, true), C.hatBand, [0, 0.04, 0]);
    add(h, new T.CapsuleGeometry(0.022, 0.16, 4, 8), C.feather, [0.25, 0.12, -0.05], [0.2, 0, -0.55], [1, 1, 0.35], 'gloss'); }},
  cap: {name: '🧢 Cap', buns: 'low', build(g, add, C){ const h = grp(g, [0, 0.135, -0.03]); h.rotation.set(-0.3, 0, 0); const cc = C && isHex(C.cap) ? C.cap : '#2E86DE';   /* 🔗 h1c: the kid's own cap colour (C.cap) */
    add(h, GQ.S(0.352, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), cc, null, null, [1.03, 0.9, 1.04]);
    add(h, GQ.C(0.25, 0.25, 0.022, 20, 1, false, -Math.PI / 2, Math.PI), cc, [0, 0.005, 0.2], [0.18, 0, 0], [1.05, 1, 1.05]);
    add(h, GQ.S(0.035, 10, 8), '#FFD23F', [0, 0.32, 0], null, [1, 0.6, 1]);
    add(h, starGeo(0.07, 0.014), '#FFD23F', [0, 0.17, 0.3], [-0.55, 0, 0], null, 'gloss'); }},
  crown: {name: '👑 Crown', buns: 'high', build(g, add){ const h = grp(g, [0, 0.315, -0.03]); h.rotation.set(-0.22, 0, 0.05); const GOLD = '#E8B923';
    add(h, GQ.C(0.16, 0.15, 0.065, 24), GOLD, null, null, null, 'metal');
    for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2; add(h, GQ.K(0.035, 0.1, 8), GOLD, [Math.sin(a) * 0.15, 0.075, Math.cos(a) * 0.15], null, null, 'metal');
      add(h, GQ.S(0.018, 8, 6), '#FFF4C9', [Math.sin(a) * 0.15, 0.13, Math.cos(a) * 0.15], null, null, 'gloss'); }
    add(h, GQ.S(0.03, 12, 8), '#FF4D6D', [0, 0.0, 0.158], null, [1, 1, 0.5], 'gloss'); }}};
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
let CAPFR = true;   /* 💇 3d-av4: false while a fringe add-on (look.fringe) is on → the cap's own 4 locks step aside */
function hairCap(g, add, C){
  add(g, LG.Sphere(0.325, 48, 32, 0, Math.PI * 2, 0, 1.75), C.hair, [0, 0.015, -0.025], [-0.42, 0, 0], [1.06, 1, 1.02], 'hair');
  if(CAPFR) [[-0.17, 0.115, 0.215, 0.5], [-0.06, 0.15, 0.245, 0.15], [0.06, 0.15, 0.245, -0.15], [0.17, 0.115, 0.215, -0.5]].forEach(([x, y, z, r]) =>
    add(g, LG.Sphere(1, 24, 16), C.hair, [x, y, z], [0.5, 0, r], [0.085, 0.06, 0.05], 'hair')); }
/* one plait: 6 fat beads that lean left / right in turn + a bow + a soft tuft (hangs from the group's origin, down its -y) */
function plait(g, add, C, s){
  add(g, LG.Sphere(1, 10, 7), C.hair, [0, 0.0, 0], null, [0.08, 0.085, 0.08], 'hair');
  for(let i = 0; i < 6; i++){ const w = i % 2 ? 1 : -1, r = 0.068 - i * 0.004;
    add(g, LG.Sphere(1, 8, 6), C.hair, [w * 0.014, -0.075 - i * 0.068, 0], [0, 0, w * 0.5], [r, r * 1.05, r * 0.92], 'hair'); }
  const yB = -0.075 - 6 * 0.068 + 0.03;
  add(g, LG.Torus(0.036, 0.017, 8, 18), TIE, [0, yB, 0], [Math.PI / 2, 0, 0], null, 'gloss');
  for(const b of [-1, 1]) add(g, LG.Sphere(1, 8, 6), TIE, [b * 0.045, yB, 0.03], [0, 0, b * 0.5], [0.04, 0.026, 0.018], 'gloss');
  add(g, GQ.K(0.045, 0.09, 10), C.hair, [0, yB - 0.055, 0], [Math.PI, 0, 0], [1, 1, 0.85], 'hair'); }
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
    for(const s of [-1, 1]){ add(g, GQ.S(0.135, 20, 14), C.hair, [s * 0.255, low ? 0.12 : 0.2, low ? -0.09 : -0.05], null, low ? [0.9, 0.9, 0.9] : null, 'hair');
      add(g, GQ.T(0.06, 0.016, 8, 20), TIE, [s * 0.19, low ? 0.09 : 0.16, low ? -0.06 : -0.02], [0, s * 0.9, 0.3], null, 'gloss'); } }},
  /* 🪢 Braids (AvatarKit 7): cap with a middle part + a plait from behind each ear, draped over the front of the shoulders */
  braids: {name: '🪢 Braids', long: true, build(g, add, C){ hairCap(g, add, C);
    add(g, LG.Sphere(0.31, 20, 10, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.4), C.hair, [0, 0.0, -0.035], [-0.25, 0, 0], [1.06, 1.05, 1.0], 'hair');   /* nape */
    for(const s of [-1, 1]){ const b = strand(g, [s * 0.25, -0.05, 0.05], 'braid', null, [-0.42, 0, s * 0.05]); plait(b, add, C, s); } }},   /* 🌬️ swings */
  /* 🌀 Afro (AvatarKit 11): a big round cloud behind + above the face, puffy edge, curly hairline · under a brim it squashes down */
  afro: {name: '🌀 Afro', build(g, add, C, o){ const low = o.low, c = grp(g, [0, low ? -0.01 : 0.06, -0.14]); if(low) c.scale.set(1.04, 0.74, 1.04);
    add(c, LG.Sphere(0.4, 12, 8), C.hair, null, null, [1.12, 1, 1.02], 'hair');
    const N = LGQ ? 18 : 26, GA = Math.PI * (3 - Math.sqrt(5));
    for(let i = 0; i < N; i++){ const y = 1 - (i + 0.5) / N * 2, rr = Math.sqrt(1 - y * y), a = i * GA, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      if(z > 0.35 && y < 0.55) continue;                                   /* keep the face open */
      add(c, LG.Sphere(1, 10, 7), C.hair, [x * 0.415, y * 0.375, z * 0.385], null, [0.12, 0.11, 0.11], 'hair'); }
    for(let i = -3; i <= 3; i++){ const a = i * 0.27;                    /* curly hairline over the forehead */
      add(g, LG.Sphere(1, 8, 6), C.hair, [Math.sin(a) * 0.29, 0.17 + Math.cos(a * 1.6) * 0.035 - (low ? 0.02 : 0), Math.cos(a) * 0.215], null, [0.075, 0.07, 0.06], 'hair'); } }}};
/* ---- the other 11 AvatarKit hairdos (h1a roll-out, Aowu 23:24 "go") — small pieces = LG.Sphere(1, 10, 7) / (1, 8, 6) to keep ≤ HAIR_BUDGET ---- */
const ball = (g, add, C, pos, scl, rot) => add(g, LG.Sphere(1, 10, 7), C.hair, pos, rot || null, scl, 'hair');
const tie = (g, add, pos, rot, r) => add(g, LG.Torus(r || 0.05, 0.016, 8, 18), TIE, pos, rot || [0, 0, 0], null, 'gloss');
/* curls on a dome (golden spiral) — curly · rainbow; keeps the face open */
function curls(g, add, C, n, R, sz, yMin, low){ const GA = Math.PI * (3 - Math.sqrt(5));   if(LGQ){ n = Math.round(n * 0.68); sz *= 1.16; }   /* 💇 3d-av3: Tripo head = fewer, rounder curls (same cover) */   /* low (brim on top) = only the curls below the brim line */
  for(let i = 0; i < n; i++){ const y = 1 - (i + 0.5) / n * (1 - yMin), rr = Math.sqrt(Math.max(0, 1 - y * y)), a = i * GA, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if(z > 0.45 && y < 0.6) continue; if(low && y > 0.3) continue; ball(g, add, C, [x * R * 1.06, y * R + 0.03, z * R - 0.03], [sz, sz * 0.92, sz]); } }
/* a tail of tapering beads from `from` along dir (unit-ish), n beads */
function tail(g, add, C, from, dir, n, r0, step){ for(let i = 0; i < n; i++){ const r = r0 * (1 - i * 0.12), k = i * step;
  ball(g, add, C, [from[0] + dir[0] * k, from[1] + dir[1] * k, from[2] + dir[2] * k], [r, r * 1.15, r]); }
  const e = n * step; add(g, GQ.K(r0 * 0.55, step * 1.2, 8), C.hair, [from[0] + dir[0] * e, from[1] + dir[1] * e, from[2] + dir[2] * e], [Math.PI, 0, 0], null, 'hair'); }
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
    for(let i = 0; i < 7; i++){ const a = (i - 3) * 0.36; add(g, GQ.K(0.1, 0.3 * k, 6), C.hair, [Math.sin(a) * 0.2, 0.27 + Math.cos(a) * 0.05 * k, -0.02 - (i % 2) * 0.08], [-0.3, 0, -a * 1.15], null, 'hair'); }
    for(let i = 0; i < 4; i++) add(g, GQ.K(0.085, 0.24 * k, 6), C.hair, [(i - 1.5) * 0.1, 0.1 + Math.abs(i - 1.5) * -0.03, -0.27], [-2.0, 0, (i - 1.5) * 0.35], null, 'hair'); }},
  /* 🍩 Bun (4): one bun on top (at the back under a brim) */
  bun: {name: '🍩 Bun', build(g, add, C, o){ hairCap(g, add, C); const p = o.low ? [0, 0.08, -0.31] : [0, 0.33, -0.1];
    add(g, LG.Sphere(0.14, 24, 12), C.hair, p, null, [1, 0.9, 1], 'hair'); tie(g, add, [p[0], p[1] - (o.low ? 0 : 0.08), p[2] + (o.low ? 0.07 : 0.02)], o.low ? [0, 0, 0] : [Math.PI / 2, 0, 0], 0.07); }},
  /* 🌀 Curly (5): a dome of curls */
  curly: {name: '➰ Curly', build(g, add, C, o){ hairCap(g, add, C); curls(g, add, C, o.low ? 34 : 22, 0.33, 0.1, -0.15, o.low); }},
  /* 🦔 Mohawk (6): a buzz cap + a crest of fins front to back (flat under a brim) */
  mohawk: {name: '🦔 Mohawk', build(g, add, C, o){ add(g, LG.Sphere(0.31, 48, 32, 0, Math.PI * 2, 0, 1.7), C.hair, [0, 0.01, -0.02], [-0.42, 0, 0], [1.03, 1, 1.01], 'hair');
    for(let i = 0; i < 6; i++){ const a = 0.5 - i * 0.4, h = (o.low ? 0.08 : 0.28) - Math.abs(i - 2) * 0.025; add(g, GQ.K(0.075, h, 6), C.hair, [0, Math.cos(a) * (0.3 + h * 0.35) + 0.02, Math.sin(a) * (0.3 + h * 0.35) - 0.02], [a, 0, 0], [0.5, 1, 1.6], 'hair'); } }},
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
/* 💇 3d-av4: sculpted hairdos + the 🎀 fringe add-on slot = window.ThreeChibiHair (ThreeChibiHair.html, comes with every include('ThreeChibi')) — none on the page → the old hairdos only */
const HRK = typeof window !== 'undefined' && window.ThreeChibiHair ? window.ThreeChibiHair({T, col3, SS, q: () => LGQ, strand}) : null;
const HREDO = !!(HRK && HRK.REDO && (typeof window.CHIBI_HAIR_REDO === 'boolean' ? window.CHIBI_HAIR_REDO : HRK.REDO_ON));   /* 🔁 3d-av5: the 13 old hairdos rebuilt (held until Aowu's OK) */
if(HRK){ Object.assign(HAIRDOS, HRK.HAIRDOS); if(HREDO) Object.assign(HAIRDOS, HRK.REDO); HRK.KEYS.forEach(k => { if(HAIR_KEYS.indexOf(k) < 0 && !HAIRDOS[k].hidden) HAIR_KEYS.push(k); }); }   /* hidden = built, off the pick list (story use / held for Aowu) */
const FRINGES = HRK ? HRK.FRINGES : {none: {name: '— No fringe', build(){}}}, FRINGE_KEYS = Object.keys(FRINGES);
const fringeOf = k => typeof k === 'string' && FRINGES[k] ? k : null;   /* null = the hairdo's own fringe */
/* look → hair state (key · highlight · highlight colour · 🎀 fringe) */
function hairOf(look){ look = look || {}; const key = HAIRDOS[look.hairdo] ? look.hairdo : 'classic';
  const hl = typeof look.hl === 'string' ? Math.max(0, HL_KEYS.indexOf(look.hl)) : (look.hl | 0);
  return {key, hl: hl > 0 && hl < HL_KEYS.length ? hl : 0, hlCol: isHex(look.hlCol) ? look.hlCol : '#F2E3B3', fringe: fringeOf(look.fringe)}; }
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
  list.forEach(o => { const cg = o.geometry, cv = cg.attributes.cel, oc = cg.attributes.col;
    if(mode === 5 && cv && oc){ const n = cv.count, col = new Float32Array(n * 3), bs = base.x + base.y + base.z + 1e-4;   /* 🌈 3d-av5d: one colour per curl cell, soft blend at the edges, curl shading kept */
      for(let i = 0; i < n; i++){ const c = RB[cv.getX(i) % 6], k = Math.min(1.25, (oc.getX(i) + oc.getY(i) + oc.getZ(i)) / bs); col[i * 3] = c.x * k; col[i * 3 + 1] = c.y * k; col[i * 3 + 2] = c.z * k; }
      cg.setAttribute('col', new T.BufferAttribute(col, 3)); return; }
    const hard = mode === 1 || mode === 4 || mode === 5, tris = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, big = tris > 250;   /* big = the cap / nape (≥ 250 triangles) */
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
function bakeHair(A){ const r = lowQ(A, () => bakeHair0(A)); if(A.tri && A.headFit && A.L) for(const sl of ['head', 'acc']) triHeadKey(A, sl, A.L[sl]); return r; }   /* 🧐 mc-2: a hat's lift follows the hairdo */
function bakeHair0(A){ if(A.swing && A.swing.skel) A.swing.skel.dispose(); drop(A.gear.hair); const H = A.hair || (A.hair = hairOf(null)), D = HAIRDOS[H.key] || HAIRDOS.classic, low = (HEAD[A.L.head] || {}).buns === 'low' || !!(ACC[A.L.acc] || {}).low;   /* 🎧 h1c2: headphones squash the hair like a brim */
  const t0 = performance.now(), tmp = new T.Group(), fk = D.noFringe ? null : H.fringe || D.fringe || null, add = mkAdd();   /* 🧐 mc-16: noFringe hairdos (shaved · wig) never take a fringe */
  CAPFR = !H.fringe; try { D.build(tmp, add, A.C, {low, fringe: fk}); } finally { CAPFR = true; }
  if(fk && FRINGES[fk]) FRINGES[fk].build(tmp, add, A.C, {low, hairdo: H.key});   /* 🎀 3d-av4 fringe add-on */
  paintHair(tmp, H, col3(A.C.hair));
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
function swingMesh(A, g, geo, ST){ const r = springMesh(g, geo, ST, A.swing ? A.swing.on : true); r.W.tri = !!A.tri; A.swing = r.W; return r.mesh; }
/* 🌬️ the spring: each strand point is a Verlet particle in WORLD space (so run / jump / turn / a slash leaves it behind), pulled back to where the rigid holder
   would put it (spring f Hz), air-damped, pulled down (g), kept at its length, held in a cone (max · max2 per joint) and off the face / body (fwd), above the floor → bone quaternions */
const _s0 = new T.Vector3(), _sd = new T.Vector3(), _sl = new T.Vector3(), _sq = new T.Quaternion(), _sQ = new T.Quaternion(), _sQi = new T.Quaternion(), _sI = new T.Quaternion(), _smi = new T.Matrix4(), _sv = new T.Vector3(), _sa = new T.Vector3(), _so = new T.Vector3(), _sp = new T.Vector3();
const fwdCap = (d, z) => { if(d.z <= z) return; const q = d.x * d.x + d.y * d.y; if(q < 1e-9 || Math.abs(z) >= 1){ d.z = z; d.normalize(); return; } const k = Math.sqrt((1 - z * z) / q); d.set(d.x * k, d.y * k, z); };   /* 🧐 mc-2: hold z, rescale the rest (normalize would push z back up) */
function coneLimit(d, rest, max, fwd){ fwdCap(d, rest.z + fwd); if(max >= Math.PI) return d;
  _sq.setFromUnitVectors(rest, d); const a = 2 * Math.acos(Math.min(1, Math.abs(_sq.w))); if(a > max){ _sq.copy(_sI.identity().slerp(_sq, max / a)); d.copy(rest).applyQuaternion(_sq); fwdCap(d, rest.z + fwd); } return d; }   /* 🧐 mc-2: the cone's arc can bulge forward → clamp once more */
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
    for(let k = 0; k < n; k++){ const d = _sl.copy(s.x[k]).applyMatrix4(_smi).sub(_sp).normalize(); coneLimit(d, _sa, (k ? (O.max2 || O.max * 0.8) : O.max) * (W.tri ? TRI_SWING.max : 1), W.tri ? Math.min(O.fwd, TRI_SWING.fwd) : O.fwd);
      _sa.copy(d); _sQi.copy(_sQ).invert(); s.b[k].quaternion.setFromUnitVectors(s.dir, _sv.copy(d).applyQuaternion(_sQi)); _sQ.multiply(s.b[k].quaternion);
      _sp.addScaledVector(d, s.seg); s.x[k].copy(_sp).applyMatrix4(M); } }
  W.ms = performance.now() - t0; }
/* 🧐 mc-2: Tripo heads are smaller over a real chest + face → hair strands swing in a tighter cone and never forward past the cheek line */
const TRI_SWING = {max: 0.55, fwd: 0.06};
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
  if(isHex(opt.hlCol)) H.hlCol = opt.hlCol; if(isHex(opt.col)) A.C.hair = opt.col; if(opt.fringe !== undefined) H.fringe = fringeOf(opt.fringe);   /* 🎀 3d-av4 */
  A.hair = H; A.swaps++; const r = bakeHair(A); if(A.L.acc === 'headphones') setSlot(A, 'acc', 'headphones', true);   /* 🎧 band follows the new hairdo */ A.stat.last = {slot: 'hair', key: H.key, ms: +r.ms.toFixed(1), rebake: false}; if(A.lod) lodRefresh(A); return r; }

/* ---------- ✋ 3d-a3 held items: each has its OWN grip card (3D Grip Guide §3) — mesh built in ITEM space (handle centre at the origin), the card places it in the palm ----------
   hold: fore (in the palm) · back (strapped to the back of the forearm) · hang (dangles, stays world-down) · two (later)
   pos / rot = the grip in palm space (m · rad) · axis = the action end in item space · rest = where the action end points at rest · weight = light | mid | heavy
   aim = per-pose root-space direction for the axis (main items default to G6: wave up + out · sit forward on the ground · crouch forward past the knees) */
const AIM_MAIN = {wave: [-0.5, 1, -0.15], sit: [-0.55, -0.05, 1], crouch: [-0.35, 0.45, 1]};   /* 3d-a3b: main = the RIGHT hand (-x) */
/* 🏹 3d-tg3 bow shape (item space: grip at 0, limbs ±y, back +z, string on the -z side) · arrow = toy suction light-arrow, nock at 0 → tip +y */
const BOW = {limb: [[-0.27, -0.1], [-0.16, -0.026], [0, 0], [0.16, -0.026], [0.27, -0.1]], tipY: 0.27, tipZ: -0.1, arrow: 0.4};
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
      const cn = add(b, new T.ConeGeometry(0.02, 0.05, 6), '#C9D3DE', [v.x * 0.075, v.y * 0.075, v.z * 0.075], null, null, 'metal'); cn.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v); } }},
  /* 🏹 3d-tg3 toy bow (Tagout ②, 📖 story card "3DKit — 3d-tg3 bow story.md", law M26): hold 'bow' = the BOW hand is the LEFT one (archer: left holds the bow, right draws the string) —
     still the MAIN slot (it IS the action item) · the off slot hides while a bow is held · limbs up / down, the back (axis +z) faces the target · string + 💡 light-arrow are live parts (bowTick) */
  bow: {name: '🏹 Bow', grip: {hold: 'bow', hand: 'L', pos: [0, 0, 0.012], rot: [0, 0, 0], axis: [0, 0, 1], rest: 'up', weight: 'light'}, build(s, add){
    const cv = new T.CatmullRomCurve3(BOW.limb.map(([y, z]) => new T.Vector3(0, y, z)));
    add(s, new T.TubeGeometry(cv, 32, 0.015, 8, false), '#2CA6DE', null, null, null, 'gloss');
    add(s, new T.CylinderGeometry(0.023, 0.023, 0.085, 12), '#FFD23F');   /* grip wrap = where the fist goes */
    for(const y of [-1, 1]) add(s, new T.SphereGeometry(0.021, 12, 8), '#FF6F61', [0, y * BOW.tipY, BOW.tipZ], null, null, 'gloss'); }}};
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
/* ---------- 🎧 h1c2 acc slot = AvatarKit's own accessories (rigid on the head, own holder → never rebakes the body) ----------
   👓 glasses (always — under a hat too, like 2D) · 🎀 bow · 🎧 headphones · 🌸 flower (hidden under a head item, like 2D) · colour = C.acc (the kid's accC) else each one's own.
   🎧 squashes the hair like a brim (low) and its band sizes to the hairdo (ACC_BAND) · eye spot = the face texture's eyes (u 0.25 ± 0.362 · v 0.517). */
const ACC_BAND = {afro: 0.5, curly: 0.41, puffs: 0.38, mohawk: 0.4, spiky: 0.41, rainbow: 0.41, bun: 0.38, spacebuns: 0.38};
const outward = (g, pos) => { const n = new T.Vector3(...pos).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n); const h = grp(g, pos); h.quaternion.copy(q); return h; };
const ACC = {
  none: {name: '🚫 None'},
  glasses: {name: '👓 Glasses', always: 1, build(g, add){ const F = '#2B2D42';
    for(const s of [-1, 1]){ add(g, GQ.T(0.062, 0.012, 6, 24), F, [s * 0.112, 0.014, 0.302], [0, s * 0.36, 0]);
      add(g, new T.CircleGeometry(0.054, 20), '#E4F3FF', [s * 0.112, 0.014, 0.297], [0, s * 0.36, 0], [1, 1, 1], 'gloss');   /* faint lens (light, so the eyes still read) */
      add(g, new T.BoxGeometry(0.012, 0.014, 0.27), F, [s * 0.238, 0.025, 0.14], [0, -s * 0.48, 0]); }   /* temple arm hugging the head back to the ear */
    add(g, GQ.T(0.03, 0.009, 5, 10, Math.PI), F, [0, 0.02, 0.322], null, [1, 0.6, 1]); }},   /* bridge */
  bow: {name: '🎀 Bow', build(g, add, C){ const c = isHex(C.acc) ? C.acc : '#FF4D8D', dk = dkHex(c, 0.8), h = outward(g, [-0.2, 0.3, 0.1]); h.scale.setScalar(1.8); h.rotation.z += 0.25;
    for(const s of [-1, 1]){ add(h, LG.Sphere(0.062, 14, 10), c, [s * 0.062, 0, 0.012], [0, 0, s * 0.3], [1, 0.68, 0.42], 'gloss');
      add(h, new T.BoxGeometry(0.03, 0.07, 0.012), dk, [s * 0.026, -0.05, 0.016], [0, 0, s * 0.35]); }
    add(h, LG.Sphere(0.026, 12, 8), dk, [0, 0, 0.026], null, [1, 1, 0.7], 'gloss'); }},
  headphones: {name: '🎧 Headphones', low: 1, build(g, add, C, o){ const c = isHex(C.acc) ? C.acc : '#FF4D8D', ink = '#2B2D42', R = ACC_BAND[o && o.hair] || 0.36, y0 = -0.03;
    add(g, GQ.T(R, 0.02, 6, 28, Math.PI), ink, [0, y0, -0.01]);
    add(g, GQ.T(R - 0.016, 0.011, 5, 24, Math.PI * 0.8), c, [0, y0, -0.01], [0, 0, Math.PI * 0.1], null, 'gloss');
    for(const s of [-1, 1]){ add(g, LG.Cylinder(0.088, 0.088, 0.06, 20), c, [s * (R + 0.012), y0, -0.01], [0, 0, Math.PI / 2], null, 'gloss');
      add(g, LG.Cylinder(0.078, 0.07, 0.03, 20), ink, [s * (R - 0.028), y0, -0.01], [0, 0, Math.PI / 2]);
      add(g, LG.Sphere(0.022, 10, 6), '#FFFFFF', [s * (R + 0.044), y0 + 0.03, 0.02], null, [0.4, 1, 0.7], 'gloss'); } }},
  flower: {name: '🌸 Flower', build(g, add, C){ const c = isHex(C.acc) ? C.acc : '#FF9EC4', h = outward(g, [-0.27, 0.17, 0.17]); h.scale.setScalar(1.7);
    for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + 0.3; add(h, LG.Sphere(0.036, 12, 8), c, [Math.cos(a) * 0.04, Math.sin(a) * 0.04, 0.008], [0, 0, a], [1, 0.62, 0.32], 'gloss'); }
    add(h, LG.Sphere(0.022, 10, 8), '#FFD23F', [0, 0, 0.018], null, [1, 1, 0.6], 'gloss'); }}};
const CHARM = {
  none: {name: '🚫 None'},
  coin: {name: '🪙 Coin', build(g, add, C){ add(g, new T.CylinderGeometry(0.035, 0.035, 0.012, 20), C.charm, null, [Math.PI / 2, 0, 0], null, 'metal');
    add(g, starGeo(0.018, 0.004), '#FFF4C9', [0, 0, 0.008], null, null, 'gloss'); }},
  star: {name: '⭐ Star', build(g, add){ add(g, starGeo(0.045, 0.014), '#FFD23F', null, null, null, 'gloss'); }},
  lotus: {name: '🪷 Lotus', build(g, add){ for(let i = 0; i < 5; i++){ const a = i / 5 * Math.PI * 2 + Math.PI / 2; add(g, new T.SphereGeometry(1, 10, 8), '#FF9DC2', [Math.cos(a) * 0.022, Math.sin(a) * 0.022, 0], [0, 0, a - Math.PI / 2], [0.016, 0.03, 0.008], 'gloss'); }
    add(g, new T.SphereGeometry(0.013, 10, 8), '#FFD23F', [0, 0, 0.008], null, null, 'gloss'); }}};
/* ---------- 🧵 h1b+ (🧊 3DKit chat, 2026-12-05, Aowu 00:22 "go" = A + B) skirt cloth: the knee pushes the skirt, like a player vs the world ----------
   The skirt is its OWN small skinned mesh on the body joint (not in the body bake): n strands round the waist (2 bones each, smooth blend between neighbours).
   🦵 A drape (Aowu 00:28 "skirt should sit on the leg, not lift up"): the hanging rest points that end up inside / under a leg move onto the leg's TOP → sit = skirt lies on the lap, crouch = over the knees.
   🧲 B cloth + colliders: on top, every strand point is a world-space spring (same maths as the 3d-isp cape) kept on top of / beside 4 capsules (thighs + shins) and above the floor → flare on run / turn, sway after a jump, never through a knee.
   A.springOff = true → A only (no wobble, still never through the lap). CH.clothStats(A) → {strands, bones, ms, push}. */
/* cloth ink = the same line program + uniforms, pushed back in depth: a thin sheet seen from its inside never gets the line drawn over it */
const CLOTH_O = new T.ShaderMaterial({vertexShader: BAKE_OV, fragmentShader: BAKE_OF, side: T.BackSide, uniforms: BAKE_O.uniforms, polygonOffset: true, polygonOffsetFactor: 30, polygonOffsetUnits: 60});
if(BAKE_OS && K.inkRig){ const m = CLOTH_O.clone(); m.uniforms = BAKE_OS.uniforms; K.inkRig(CLOTH_O, m); }   /* 🎯 3d-sel cloth line select twin */
const CLOTH = {skirt: {n: 16, bones: 2, f: 2.4, d: 0.88, g: 3, max: 1.0, max2: 0.9, lift: 0.7, pad: 0.025},
  dress: {n: 16, bones: 2, f: 2.1, d: 0.88, g: 3, max: 1.0, max2: 0.9, lift: 0.7, pad: 0.025},
  midi: {n: 16, bones: 3, f: 1.9, d: 0.88, g: 3, max: 1.0, max2: 0.8, lift: 0.6, pad: 0.025, legs: 0.3}};
CLOTH.dress.legs = 0.3;   /* 👖 3d-skirt1: legs = how loose the cloth sits round a leg when it follows the legs (0 = tight on the leg · 1 = as wide as the standing skirt) */
const _cq = new T.Quaternion(), _cq2 = new T.Quaternion(), _cH = new T.Quaternion(), _cv = new T.Vector3(), _cA = new T.Vector3(), _cB = new T.Vector3(), _cd = new T.Vector3(), _cp = new T.Vector3(), _cmi = new T.Matrix4(), _cr = new T.Vector3();
const _up = new T.Vector3(0, 1, 0), angDiff = (a, b) => { const d = Math.abs(a - b) % (Math.PI * 2); return d > Math.PI ? Math.PI * 2 - d : d; };
/* geo (holder space = body-joint space) + ring {yP, rP, yH, rH} → skinned mesh + strand state */
function clothMesh(g, geo, ring, O){ const root = new T.Bone(), bones = [root], ST = []; g.add(root); const n = O.n, nb = O.bones;
  for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, sn = Math.sin(a), cs = Math.cos(a);
    const p0 = new T.Vector3(sn * ring.rP, ring.yP, cs * ring.rP), hem = new T.Vector3(sn * ring.rH, ring.yH, cs * ring.rH), len = hem.distanceTo(p0), dir = hem.sub(p0).normalize();
    const s = {a, p0, dir, len, seg: len / nb, n: nb, b: [], bi: [], T: [], ra: dir.clone()}; let par = root;
    for(let k = 0; k < nb; k++){ const b = new T.Bone(); if(k) b.position.copy(dir).multiplyScalar(s.seg); else b.position.copy(p0); par.add(b); s.b.push(b); s.bi.push(bones.push(b) - 1); s.T.push(new T.Vector3()); par = b; }
    ST.push(s); }
  const ring0 = []; for(let k = 0; k < nb; k++) ring0.push(ST[0].dir.clone().multiplyScalar(ST[0].seg * (k + 1)).add(ST[0].p0).distanceTo(ST[1].dir.clone().multiplyScalar(ST[1].seg * (k + 1)).add(ST[1].p0)));   /* 🧵 side spacing at each bone end */
  const P = geo.attributes.position, nv = P.count, si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4), span = ring.yP - ring.yH;
  for(let k = 0; k < nv; k++){ const x = P.getX(k), y = P.getY(k), z = P.getZ(k), t = (ring.yP - y) / span;
    if(t <= 0 || x * x + z * z < 1e-6){ sw[k * 4] = 1; continue; }   /* waistband (above the pivot ring) stays on the body */
    const f = ((Math.atan2(x, z) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2) * n, i0 = Math.floor(f) % n, i1 = (i0 + 1) % n, fa = f - Math.floor(f);
    const fb = O.legs && nb > 2 ? Math.max(0, Math.min(nb - 1.001, t * nb - 0.5)) : 0, b0 = Math.floor(fb);   /* 👖 3d-skirt1: a leg-following strand bends at EVERY bone (thigh → knee → shin), not just the first */
    const u = nb > 1 ? SS(0, 1, Math.max(0, Math.min(1, (O.legs && nb > 2 ? fb - b0 : t * nb - 0.5)))) : 0, W = [[ST[i0].bi[b0], (1 - fa) * (1 - u)], [ST[i1].bi[b0], fa * (1 - u)]];
    if(nb > 1) W.push([ST[i0].bi[b0 + 1], (1 - fa) * u], [ST[i1].bi[b0 + 1], fa * u]);
    W.forEach(([b, w], q) => { si[k * 4 + q] = b; sw[k * 4 + q] = w; }); }
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4));
  g.updateMatrixWorld(true); const skel = new T.Skeleton(bones);   /* g not in the scene yet → inverses = holder space */
  const mesh = lit(new T.SkinnedMesh(geo, BAKE_M)), ol = new T.SkinnedMesh(geo, CLOTH_O); mesh.frustumCulled = ol.frustumCulled = false; mesh.castShadow = true;
  mesh.add(ol); g.add(mesh); mesh.bind(skel, new T.Matrix4()); ol.bind(skel, new T.Matrix4());
  return {mesh, W: {g, S: ST, skel, O, ms: 0, push: 0, ring0}}; }
function bakeCloth(A, D){ if(A.cloth){ drop(A.cloth); A.cloth = null; } if(!D.cloth) return null;
  const t0 = performance.now(), tmp = new T.Group(), ring = D.cloth(tmp, mkAdd(), A.C), M = mergeParts(tmp), g = new T.Group(), r = clothMesh(g, M.geo, ring, CLOTH[D.clothKey || 'skirt']);
  A.hold.cloth.add(g); if(r.W.O.legs) clothLegBind(A, r.W); return A.cloth = {g, mesh: r.mesh, parts: M.parts, tris: M.tris, ms: performance.now() - t0, spring: r.W}; }
/* 👖 3d-skirt1 (🧊 3DKit chat, 2026-12-19, Aowu picked "Follow the legs like trousers"): a long skirt (pha sin · sarong · robe · midi · dress) in a sit / crouch is SKINNED to the legs.
   Bind once on the ghost at rest: every strand point → its 2 nearest leg bones (thigh / shin, L / R, weight 1/d⁴) + its offset in each bone, pulled in towards the leg (O.legs: 0 tight … 1 as wide as standing).
   clothStep: both thighs flat (|y| < 0.6, blend from 0.8) → the strand points ride those bones like trousers (no spring, no tent, no wings, no lap bridge); standing → back to the cloth spring, eased. */
const LEGB = /^(hip|body|leg[LR]|knee[LR])$/;   /* the bones a skirt may ride */
function clothLegBind(A, W){ const G = A.ghost, O = W.O; G.root.updateMatrixWorld(true); A.hold.cloth.updateMatrix();
  const Hm = new T.Matrix4().multiplyMatrices(G.J.body.matrixWorld, A.hold.cloth.matrix), sc = A.hold.cloth.scale, rk = Math.min(sc.x, sc.z) / sc.y;
  const P = n => new T.Vector3().setFromMatrixPosition(G.J[n].matrixWorld), seg = [];
  for(const S2 of ['L', 'R']) seg.push({j: 'leg' + S2, a: P('leg' + S2), b: P('knee' + S2), R: (0.073 * rk + O.pad) * sc.y}, {j: 'knee' + S2, a: P('knee' + S2), b: P('ankle' + S2), R: (0.068 * rk + O.pad) * sc.y});
  for(const q of seg) q.inv = new T.Matrix4().copy(G.J[q.j].matrixWorld).invert();
  const p = new T.Vector3(), c = new T.Vector3(), ab = new T.Vector3();
  /* 🧍 Tripo: the cloth rides the body's OWN skin (6 nearest skin points below the waist, their bone weights) → the seat, hips and thighs carry it exactly like the clothes cut from the skin */
  const D = A.tri && A.triSkel ? A.tri : null, TV = D && D.skirtTV ? D.skirtTV : [];   /* the rest skin list is the same for every avatar of one body → cached on the body data */
  if(D && !D.skirtTV){ D.skirtTV = TV; const inv = A.triSkel.boneInverses, HmI = new T.Matrix4().copy(Hm).invert(), bm = BONES.map((n, i) => new T.Matrix4().multiplyMatrices(G.J[n].matrixWorld, inv[i])), yTop = P('legL').y + 0.12 * sc.y, v = new T.Vector3(), r = new T.Vector3();
    for(let i = 0; i < D.n; i++){ v.fromArray(D.pos, i * 3); r.set(0, 0, 0); for(let q = 0; q < 4; q++){ const w = D.sw[i * 4 + q]; if(w) r.addScaledVector(c.copy(v).applyMatrix4(bm[D.si[i * 4 + q]]), w); }
      let mb = 0; for(let q = 1; q < 4; q++) if(D.sw[i * 4 + q] > D.sw[i * 4 + mb]) mb = q; const nm = BONES[D.si[i * 4 + mb]];
      if(r.y < yTop && LEGB.test(nm)){ const h = r.clone().applyMatrix4(HmI); TV.push({i, p: r.clone(), a: Math.atan2(h.x, h.z), r: Math.hypot(h.x, h.z), y: h.y}); } } }   /* hip · thigh · shin skin only (no hands hanging by the hips · a hem on the feet would poke the toes through) */
  for(const s of W.S){ s.lg = [];
    for(let k = 0; k < s.n; k++){ p.copy(s.p0).addScaledVector(s.dir, s.seg * (k + 1)).applyMatrix4(Hm);
      const ds = seg.map(q => { ab.subVectors(q.b, q.a); const tt = Math.max(0, Math.min(1, c.subVectors(p, q.a).dot(ab) / ab.lengthSq())); return Math.max(1e-4, c.copy(q.a).addScaledVector(ab, tt).distanceTo(p)); });
      const ord = [0, 1, 2, 3].sort((i, j) => ds[i] - ds[j]).slice(0, 2), w = ord.map(i => ds[i] ** -4), ws = w[0] + w[1];
      const loose = O.legs + (1 - O.legs) * SS(0.2, -0.9, Math.cos(s.a)) * (k < s.n - 1 ? 1 : 0.5);   /* the BACK keeps its full width: the seat swings out behind in a crouch and stays under the cloth */
      if(TV.length){ const near = [], bw = {}, va = new T.Vector3(); let tw = 0;
        for(const t of TV){ const d2 = t.p.distanceToSquared(p); if(near.length < 6 || d2 < near[5][0]){ let q = Math.min(near.length, 5); while(q > 0 && near[q - 1][0] > d2) q--; near.splice(q, 0, [d2, t]); if(near.length > 6) near.pop(); } }   /* 6 nearest, no full sort */
        for(const [d2, t] of near){ const w = 1 / (d2 + 1e-6); tw += w; va.addScaledVector(t.p, w); for(let q = 0; q < 4; q++){ const sw = D.sw[t.i * 4 + q], n = BONES[D.si[t.i * 4 + q]]; if(sw && LEGB.test(n)) bw[n] = (bw[n] || 0) + sw * w; } }
        va.divideScalar(tw); ab.subVectors(p, va); const d = ab.length(), pad = 0.012 * sc.y; if(d > 1e-6) p.copy(va).addScaledVector(ab, Math.max(pad, loose * d) / d);
        const top = Object.entries(bw).sort((x, y) => y[1] - x[1]).slice(0, 4), tt = top.reduce((m, x) => m + x[1], 0);
        s.lg.push(top.map(([n, w]) => ({j: n, w: w / tt, o: p.clone().applyMatrix4(new T.Matrix4().copy(G.J[n].matrixWorld).invert())})));
        /* 🍑 clearance: the skin point nearest the middle of this cloth segment (the seat · belly · knee bulge) — clothStep keeps the segment outside it */
        const mk = k || Math.cos(s.a) > 0.3 ? [] : TV.filter(t => t.y < 0.06 && t.y > -0.2 && angDiff(t.a, s.a) < Math.PI / W.S.length * 1.6).sort((x, y) => y.r - x.r).slice(0, 4).map(t => t.i);   /* 🍑 the seat / hip / belly apex in this strand's slice */
        if(k < s.n - 1) for(const f of [0.2, 0.45, 0.7, 0.95]){ ab.copy(s.p0).addScaledVector(s.dir, s.seg * (k + f)).applyMatrix4(Hm); let bi = 0, bd = 1e9; for(const t of TV){ const d2 = t.p.distanceToSquared(ab); if(d2 < bd){ bd = d2; bi = t.i; } } if(!mk.includes(bi)) mk.push(bi); }
        (s.mid = s.mid || []).push(mk); continue; }
      s.lg.push(ord.map((i, m) => { const q = seg[i], o = p.clone().applyMatrix4(q.inv), rr = Math.hypot(o.x, o.z), Rl = q.R;   /* leg bone local: the bone runs down −y */
        if(rr > Rl){ const nr = Rl + loose * (rr - Rl); o.x *= nr / rr; o.z *= nr / rr; }
        return {j: q.j, w: w[m] / ws, o}; }));
      const wb = SS(-0.3, -0.9, Math.cos(s.a)) * (k === 0 ? 0.7 : 0);   /* 🧐 mc-17: chibi back near the seat rides the HIP too → the wrap stays over the thigh tops from behind (no capsule seat to clear) */
      if(wb > 0){ s.lg[k].forEach(b => b.w *= 1 - wb); s.lg[k].push({j: 'hip', w: wb, o: p.clone().applyMatrix4(new T.Matrix4().copy(G.J.hip.matrixWorld).invert())}); } } } }
/* 🍑 3d-skirt1: the cloth segment a→b must pass OUTSIDE skin vertex vi (Tripo LBS, same maths as the GPU) → move b out by twice the gap (a lever from a) */
const _ka = new T.Vector3(), _kb = new T.Vector3(), _kv = new T.Vector3(), _km = new T.Matrix4();
function clearSkin(A, a, b, vi, pad, floorY, out, cap){ const D = A.tri, inv = A.triSkel.boneInverses; _kv.set(0, 0, 0);
  for(let q = 0; q < 4; q++){ const w = D.sw[vi * 4 + q]; if(!w) continue; const bi = D.si[vi * 4 + q]; _km.multiplyMatrices(A.J[BONES[bi]].matrixWorld, inv[bi]); _kv.addScaledVector(_kb.fromArray(D.pos, vi * 3).applyMatrix4(_km), w); }
  _ka.subVectors(b, a); const l2 = _ka.lengthSq(); if(l2 < 1e-10) return; const t = Math.max(0.15, Math.min(0.85, _kb.subVectors(_kv, a).dot(_ka) / l2));
  _kb.copy(a).addScaledVector(_ka, t); _kv.sub(_kb);   /* line point → skin point */
  const gap = _kv.dot(out) + pad; if(gap <= 0) return;   /* out = the strand's own outward side (its waist angle, turned with the hips) */
  b.addScaledVector(out, Math.min(gap / t, cap)); if(b.y < floorY) b.y = floorY; }
/* every frame, after the pose: A rest dirs → targets → Verlet → (length · push out of the leg capsules · floor) ×3 → bone quaternions */
function clothStep(A, dt){ const C = A.cloth, W = C && C.spring; if(!W) return; const t0 = performance.now(), O = W.O, J = A.J;
  W.g.updateWorldMatrix(true, false); const M = W.g.matrixWorld; _cmi.copy(M).invert(); const MS = new T.Vector3().setFromMatrixScale(M), sc = MS.y, rk = Math.min(MS.x, MS.z) / MS.y;   /* rk: 3d-av3b — the Tripo holder is squeezed (slim legs) → leg capsules shrink with it (chibi rk = 1) */
  const caps = []; for(const S2 of ['L', 'R']){ const a = new T.Vector3(), k = new T.Vector3(), f = new T.Vector3(); J['leg' + S2].getWorldPosition(a); J['knee' + S2].getWorldPosition(k); J['ankle' + S2].getWorldPosition(f);
    caps.push([a, k, (0.073 * rk + O.pad) * sc], [k, f, (0.068 * rk + O.pad) * sc]); }
  const lap = caps.length === 4 && [0, 2].every(i => Math.abs(_cA.subVectors(caps[i][1], caps[i][0]).normalize().y) < 0.65);
  /* 👖 3d-skirt1: how much the cloth follows the legs (0 standing → 1 both thighs flat), eased so a sit-down / stand-up doesn't pop */
  _cB.set(M.elements[8], 0, M.elements[10]).normalize();   /* the hips' forward, flat */
  const lwT = O.legs !== undefined && W.S[0].lg ? SS(0.8, 0.6, Math.max(...[0, 2].map(i => Math.abs(_cA.subVectors(caps[i][1], caps[i][0]).normalize().y)))) * SS(0.1, 0.45, Math.min(...[0, 2].map(i => _cA.subVectors(caps[i][1], caps[i][0]).normalize().dot(_cB)))) : 0;   /* both thighs flat AND both forward (a run's back leg is not a lap) */
  W.lw = A.springOff || !(dt > 0) || W.lw === undefined ? lwT : W.lw + (lwT - W.lw) * (1 - Math.exp(-Math.min(dt, 0.1) * 9)); const lw = W.lw < 0.002 ? 0 : W.lw > 0.998 ? 1 : W.lw;
  const floorY = (A.root.parent ? A.root.parent.matrixWorld.elements[13] : 0) + (A.baseY || 0) + 0.012;
  const off = A.springOff || !(dt > 0); dt = Math.min(dt || 0, 0.1); const sub = Math.min(6, Math.max(1, Math.ceil(dt * 60 - 0.01))), h = dt / sub; let push = 0;
  /* 🧲 a cloth point may not be inside or UNDER a leg: a lying leg (thigh / shin flatter than ~50°) puts the point on its TOP (keeps its side offset) · a standing leg pushes it out sideways */
  const pushOut = x => { for(const [a, b, R] of caps){ _cd.subVectors(b, a); const l2 = Math.max(1e-9, _cd.lengthSq()), tt = _cv.subVectors(x, a).dot(_cd) / l2; if(tt < 0.02 || tt > 1.05) continue;
      _cp.copy(a).addScaledVector(_cd, Math.min(1, tt)); _cv.subVectors(x, _cp); const ax = _cd.normalize();
      if(Math.abs(ax.y) > 0.65){ const d = _cv.length(); if(d < R){ _cv.y = 0; const h2 = _cv.length(); if(h2 < 1e-6) _cv.set(0, 0, 1); else _cv.divideScalar(h2); const oy = x.y; x.copy(_cp).addScaledVector(_cv, R).y = oy; push++; } continue; }   /* a steep leg pushes sideways only (no wings) */
      _cr.crossVectors(ax, _up).normalize(); const lat = _cv.dot(_cr); if(Math.abs(lat) >= R) continue; const top = Math.sqrt(R * R - lat * lat);
      if(_cv.y < top && _cv.y > -0.35 * sc){ x.copy(_cp).addScaledVector(_cr, lat).y += top; push++; } }
    /* 🧺 3d-av3b (🧐 mc-1 MC-POKE): both thighs lying (sit · crouch) → a LAP between them: a point between the thighs, along their length, can't sink under the cloth line laid across both thigh tops (it sags a little in the middle) — the skirt drapes over the knees instead of splitting into two wings */
    if(lap){ const [a1, b1, R1] = caps[0], [a2, b2, R2] = caps[2]; _cd.subVectors(b1, a1); _cA.subVectors(b2, a2); const l1 = _cd.lengthSq(), l2 = _cA.lengthSq();
      const t1 = _cv.subVectors(x, a1).dot(_cd) / l1, t2 = _cv.subVectors(x, a2).dot(_cA) / l2, tt = (t1 + t2) / 2;
      if(tt > -0.05 && tt < 1.12){ const q = Math.min(1, Math.max(0, tt)); _cp.copy(a1).addScaledVector(_cd, q); _cB.copy(a2).addScaledVector(_cA, q); _cB.sub(_cp); const w2 = _cB.lengthSq();
        if(w2 > 1e-8){ const ss = _cv.subVectors(x, _cp).dot(_cB) / w2; if(ss > 0 && ss < 1){ const R = R1 + (R2 - R1) * ss, top = _cp.y + _cB.y * ss + R * (1 - 0.45 * Math.sin(Math.PI * ss));
          if(x.y < top && x.y > top - 0.4 * sc){ x.y = top; push++; } } } } }
    if(x.y < floorY){ x.y = floorY; push++; } };
  /* 👖 3d-skirt1: a leg-skinned point stays OUTSIDE every leg (pushed straight out from the bone, never 'on top') and above the floor */
  const legOut = x => { for(const [a, b, R] of caps){ _cd.subVectors(b, a); const l2 = Math.max(1e-9, _cd.lengthSq()), tt = Math.max(0, Math.min(1, _cB.subVectors(x, a).dot(_cd) / l2));
      _cp.copy(a).addScaledVector(_cd, tt); _cB.subVectors(x, _cp); const d = _cB.length(); if(d < R){ if(d < 1e-6) _cB.set(0, 1, 0); else _cB.divideScalar(d); x.copy(_cp).addScaledVector(_cB, R); push++; } }
    if(x.y < floorY){ x.y = floorY; push++; } };
  const S = W.S, N = S.length, R0 = W.ring0.map(d => d * sc);
  for(const s of S){ /* 🦵 A drape: the hanging rest pose, then every rest point that is under / inside a leg moves onto the leg's top → the spring's target lies ON the lap */
    const P0 = s.P0 = s.P0 || new T.Vector3(); P0.copy(s.p0).applyMatrix4(M); s.L = s.seg * sc;
    for(let k = 0; k < s.n; k++){ s.T[k].copy(s.p0).addScaledVector(s.dir, s.seg * (k + 1)).applyMatrix4(M); pushOut(s.T[k]); }
    { let pr = P0; for(let k = 0; k < s.n; k++){ s.T[k].sub(pr).setLength(s.L).add(pr); pushOut(s.T[k]); pr = s.T[k]; } }
    if(lw){ s.LG = s.LG || s.T.map(() => new T.Vector3()); for(let k = 0; k < s.n; k++){ const v = s.LG[k].set(0, 0, 0); for(const b of s.lg[k]) v.addScaledVector(_cv.copy(b.o).applyMatrix4(J[b.j].matrixWorld), b.w); legOut(v); }
      if(!s.mid){ const a0 = P0, b0 = s.LG[0]; for(const f of [0.3, 0.55, 0.8]){ _ka.lerpVectors(a0, b0, f); _kb.copy(_ka); legOut(_kb); if(_kb.distanceToSquared(_ka) > 1e-10) b0.addScaledVector(_kb.sub(_ka), 1 / f); } }   /* 🧐 mc-17b chibi: the waist → thigh segment passes OVER the thigh tops at the lap fold (no skin strip between the waistband and the lap) */
      if(s.mid){ _cr.set(Math.sin(s.a), 0, Math.cos(s.a)).transformDirection(M); for(let k = 0; k < s.n; k++){ for(const vi of s.mid[k]) clearSkin(A, k ? s.LG[k - 1] : P0, s.LG[k], vi, 0.022 * sc, floorY, _cr, (k ? 0.06 : 0.12) * sc); legOut(s.LG[k]); } }
      for(let k = 0; k < s.n; k++) s.T[k].lerp(s.LG[k], lw); }
    s.ra.copy(s.T[0]).applyMatrix4(_cmi).sub(s.p0).normalize();
    if(off || !s.x || s.x[0].distanceTo(s.T[0]) > s.L * s.n * 3){ s.x = s.T.map(v => v.clone()); s.q = s.T.map(v => v.clone()); s.py = s.vy = undefined; } }
  /* 🧵 one solve for the whole skirt: each strand its own length · legs · floor, then neighbours can't split apart (side spacing ≤ ×1.5) or pile up (≥ ×0.45) */
  /* 🧺 3d-av3b: a strand is a ROPE near the floor (may get shorter, never longer) → a long skirt pools on the floor in a crouch instead of folding up into wings */
  const solve = () => { for(const s of S){ let pr = s.P0; for(let k = 0; k < s.n; k++){ const d = s.x[k].distanceTo(pr); if(d > s.L || !(s.x[k].y < floorY + 0.03 * sc) || d < s.L * 0.3) s.x[k].sub(pr).setLength(d < s.L * 0.3 ? s.L * 0.3 : s.L).add(pr); pushOut(s.x[k]); pr = s.x[k]; } }
    for(let k = 0; k < S[0].n; k++) for(let i = 0; i < N; i++){ const a = S[i].x[k], b = S[(i + 1) % N].x[k], d = a.distanceTo(b), lo = R0[k] * 0.45, hi = R0[k] * 1.5;
      if(d > hi || (d < lo && d > 1e-6)){ const m = (d - (d > hi ? hi : lo)) / d * 0.5; _cv.subVectors(b, a).multiplyScalar(m); a.add(_cv); b.sub(_cv); } } };
  if(lw === 1){ for(const s of S) for(let k = 0; k < s.n; k++){ s.x[k].copy(s.LG[k]); s.q[k].copy(s.LG[k]); } }   /* 👖 3d-skirt1: fully on the legs = trousers (no spring), and it stands up from here with no kick */
  else if(off){ for(let rep = 0; rep < 4; rep++) solve(); }   /* A only: still on the legs, still one piece */
  else { const w2 = (2 * Math.PI * O.f) ** 2, dmp = Math.pow(O.d, h * 60), gy = -O.g * sc;
    for(const s of S){ const vy = s.py === undefined ? 0 : (s.P0.y - s.py) / dt, ay = s.vy === undefined ? 0 : Math.max(-40, Math.min(40, (vy - s.vy) / dt)); s.py = s.P0.y; s.vy = vy;
      s.out = (s.out || new T.Vector3()).subVectors(s.T[0], s.P0).setY(0); if(s.out.lengthSq() > 1e-8) s.out.normalize().multiplyScalar(-ay * O.lift * h * h * (ay > 0 ? 0.2 : 1));   /* 🧵 3d-fx: a fast spring UP (relight · jump) only pulls the hem in a little (was: the skirt cinched in, dark lining showed for 1–2 frames) */ else s.out.set(0, 0, 0); }
    for(let it = 0; it < sub; it++){
      for(const s of S) for(let k = 0; k < s.n; k++){ const x = s.x[k], q = s.q[k]; _cv.subVectors(x, q).multiplyScalar(dmp); q.copy(x); x.add(_cv).addScaledVector(_cd.subVectors(s.T[k], x), w2 * h * h).add(s.out); x.y += gy * h * h; if(x.y <= floorY + 0.004 * sc){ q.x = x.x; q.z = x.z; } }   /* floor friction: the hem stops sliding out */
      for(let rep = 0; rep < 3; rep++) solve(); } }
  for(const s of S){ const P0 = s.P0;
    /* → bone quaternions (cone round the A rest, then round the bone above) */
    _cp.copy(s.p0); _cq.identity(); _cr.copy(s.ra);
    for(let k = 0; k < s.n; k++){ if(lw && lw < 1) s.x[k].lerp(s.LG[k], lw);   /* 👖 3d-skirt1: half way = spring ↔ legs */
      const d = _cd.copy(s.x[k]).applyMatrix4(_cmi).sub(_cp), lk = k < s.n - 1 ? Math.min(1 + lw, Math.max(0.3, d.length() / s.seg)) : 1, lh = k === s.n - 1 && lw ? Math.min(1 + lw, Math.max(1, d.length() / s.seg)) : 1; d.normalize();
      if(k === s.n - 1) s.b[k].scale.setScalar(lh);   /* 👖 the hem bone may stretch too (only on the legs) → the hem reaches the shin, never cuts into it */   /* 👖 on the legs the cloth may stretch over a bent knee (≤ ×2) */
      const cm = k ? (lap ? 1.7 : O.max2) : (lap ? Math.max(O.max, 1.3) : O.max); coneLimit(d, _cr, cm + (Math.PI - cm) * Math.min(1, lw * 2), 9);   /* 🧺 3d-av3b: over a lap the cloth may fold down past the knee · 👖 on the legs: the leg bones say where (the cone opens smoothly, no snap) */
      _cr.copy(d); _cq2.copy(_cq).invert(); s.b[k].quaternion.setFromUnitVectors(s.dir, _cv.copy(d).applyQuaternion(_cq2)); _cq.multiply(s.b[k].quaternion);
      if(k < s.n - 1) s.b[k + 1].position.copy(s.dir).multiplyScalar(s.seg * lk);   /* 🧺 3d-av3b: a rope that got shorter (pooled on the floor) draws shorter */
      _cp.addScaledVector(d, s.seg * lk * lh); s.x[k].copy(_cp).applyMatrix4(M); } }
  W.push = push; W.ms = performance.now() - t0; }
function clothStats(A){ const W = A.cloth && A.cloth.spring; return W ? {strands: W.S.length, bones: W.skel.bones.length, ms: +W.ms.toFixed(3), push: W.push, tris: A.cloth.tris} : null; }
/* ---------- 🧑‍🌾 3d-vp villagers (🧊 3DKit chat, 2026-12-06 — 🧳 av-3d3a ③ + av-3d2a ①): 🧘 bald + 🟠 monk robe · Thai village clothes · 👵 elder · 🧒 child ----------
   all built from the same parts kit as h1b (lathe + cloth spring + paintTris) → no new materials, same 1 body call + 1 ink */
const SAFFRON = '#E0861E';
/* 🔲 pha khao ma check (ผ้าขาวม้า): per-triangle cells — base + dark + light lines */
const checkPaint = (b, n) => { const d1 = dkHex(b, 0.62), d2 = dkHex(b, 0.42), ln = '#F4EFE6';
  return (a, y) => { const u = Math.floor(a / (Math.PI * 2) * n) % 2, v = Math.floor((y + 0.5) / 0.04) % 2, line = Math.floor(a / (Math.PI * 2) * n * 2) % 4 === 1;
    return line ? ln : u && v ? d2 : u || v ? d1 : b; }; };
/* 🪡 pha sin bands (ผ้าซิ่น): soft mudmee stripes down the body + a wide teen sin hem band (ตีนซิ่น) in a second colour with a thin gold line */
const sinPaint = (b, hem, yHem) => { const d = dkHex(b, 0.72), lt = dkHex(b, 1.25);
  return (a, y) => { if(y < yHem + 0.012 && y > yHem - 0.002) return '#E8B923'; if(y < yHem) return Math.floor(a / (Math.PI * 2) * 24) % 3 === 0 ? dkHex(hem, 0.7) : hem;
    const v = Math.floor((y + 0.6) / 0.045) % 3; return v === 0 ? d : v === 1 ? b : (Math.floor(a / (Math.PI * 2) * 20) % 2 ? lt : b); }; };
/* a long straight tube cloth (pha sin · sarong · robe) — few pleats, own paint */
function tubeCloth(g, add, col, PR, ring, paint, belt){ let geo = pleat(lathe(PR, 32), 10, 0.03, 0.04, ring.yH); if(paint) geo = paintTris(geo, paint);
  add(g, geo, col);
  const lin = pleat(lathe(PR.map(([r, y]) => [r * 0.965, y]).reverse(), 32), 10, 0.03, 0.04, ring.yH), NL = lin.attributes.normal;
  for(let i = 0; i < NL.count; i++) NL.setXYZ(i, -NL.getX(i), -NL.getY(i), -NL.getZ(i)); add(g, lin, dkHex(col, 0.8));
  if(belt) add(g, ringGeo(0.183, 0.05, 0.014, 24), belt); return ring; }
const LONG = (rH, yH) => [[rH, yH - 0.008], [rH + 0.004, yH + 0.01], [rH - 0.01, yH + 0.12], [0.24, -0.12], [0.215, -0.03], [0.19, 0.03], [0.18, 0.06]];
Object.assign(CLOTH, {long: {n: 16, bones: 3, f: 2.6, d: 0.86, g: 3, max: 0.38, max2: 0.3, lift: 0.25, pad: 0.03, legs: 0.3}});
Object.assign(TOPS, {
  /* 👚 เสื้อคอกระเช้า scoop-neck blouse with a white lace edge + short puff sleeves (auntie · grandma) */
  krachao: {name: '👚 Scoop-neck blouse', sleeve: 'top', build(G, add, C){ const {body, chestIn} = G;
    add(body, lathe([[0.135, 0.29], [0.11, 0.322], [0.0, 0.33]], 16), C.skin);
    add(body, lathe(densify([[0.172, 0.03], [0.168, 0.09], [0.158, 0.16], [0.152, 0.25], [0.142, 0.285], [0.0, 0.29]], 0.025), 16), C.top);
    add(body, ringGeo(0.141, 0.285, 0.011, 22), '#FFFFFF');
    for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; add(body, LG.Sphere(0.012, 6, 4), '#FFFFFF', [Math.sin(a) * 0.145, 0.272, Math.cos(a) * 0.145], null, [1, 0.7, 0.6]); }
    shortSleeves(G, add, C.top, '#FFFFFF', 0.07); }},
  /* 👔 เสื้อม่อฮ่อม indigo farmer shirt: loose, stand collar, 3 cloth knots, long-ish loose sleeves to the elbow (uncle · grandpa) */
  mohom: {name: '👔 Mo hom shirt', sleeve: 'top', build(G, add, C){ const {body, chestIn} = G, dk = dkHex(C.top, 0.7);
    add(body, lathe(densify(BIG, 0.03), 18), C.top); add(body, ringGeo(0.2, -0.035, 0.012, 22), dk);
    add(chestIn, LG.Cylinder(0.1, 0.106, 0.035, 20, 1, true), dk, [0, 0.178, 0]);
    add(body, new T.BoxGeometry(0.014, 0.3, 0.008), dk, [0, 0.17, 0.168], [-0.07, 0, 0]);
    buttonsDown(G, add, '#F4EFE6', [0.28, 0.2, 0.12], 0.172);
    for(const S2 of ['L', 'R']){ add(G.J['arm' + S2], LG.Capsule(0.068, RIG.upper - 0.04, 6, 14), C.top, [0, -RIG.upper / 2 + 0.005, 0]);
      add(G.J['arm' + S2], LG.Torus(0.068, 0.011, 6, 18), dk, [0, -RIG.upper + 0.02, 0], [Math.PI / 2, 0, 0]); } }},
  /* 🎽 white vest (fisher · kids) */
  vest: {name: '🎽 Vest', sleeve: 'skin', build(G, add, C){ const {body, chestIn} = G, w = '#F4F1EA';
    add(body, lathe([[0.15, 0.255], [0.142, 0.31], [0.1, 0.33], [0.0, 0.335]], 16), C.skin);
    add(body, lathe(densify([[0.172, 0.03], [0.168, 0.09], [0.158, 0.16], [0.153, 0.25], [0.148, 0.27], [0.0, 0.275]], 0.025), 16), w);
    for(const s of [-1, 1]) add(chestIn, LG.Torus(0.13, 0.016, 6, 16, Math.PI), w, [s * 0.085, 0.045, 0], [0, Math.PI / 2, 0], [1, 1.05, 0.85]); }}});
Object.assign(BOTTOMS, {
  /* 🪡 ผ้าซิ่น tube skirt to the ankle (teen sin hem band) */
  phasin: {name: '🪡 Pha sin', skirt: 0.27, build(){}, clothKey: 'long',
    cloth: (g, add, C) => tubeCloth(g, add, C.bottom, LONG(0.25, -0.43), {yP: 0.04, rP: 0.186, yH: -0.43, rH: 0.25}, sinPaint(C.bottom, C.hem || '#2B2D42', -0.37), '#E8B923')},
  /* 🔲 โสร่ง checked sarong to the shin, rolled waist */
  sarong: {name: '🔲 Sarong', skirt: 0.27, build(){}, clothKey: 'long',
    cloth: (g, add, C) => { const r = tubeCloth(g, add, C.bottom, LONG(0.255, -0.34), {yP: 0.04, rP: 0.186, yH: -0.34, rH: 0.255}, checkPaint(C.bottom, 14));
      add(g, ringGeo(0.19, 0.045, 0.024, 24), dkHex(C.bottom, 0.8)); add(g, LG.Sphere(0.03, 8, 6), dkHex(C.bottom, 0.8), [0.05, 0.03, 0.19], null, [1.3, 0.9, 0.7]); return r; }},
  /* 👖 กางเกงเล wide fisherman pants to mid-shin + pha khao ma tied at the waist (knot + tail on the left hip) */
  lay: {name: '👖 Fisherman pants', build(G, add, C){ const {J, body} = G, b = C.bottom, dk = dkHex(b, 0.78), pk = C.sash || '#C8423A';
    hips(G, add, b, null, 0.08);
    for(const S2 of ['L', 'R']){ add(J['leg' + S2], LG.Capsule(0.1, RIG.thigh - 0.04, 8, 20), b, [0, -RIG.thigh / 2 + 0.01, 0]);
      add(J['knee' + S2], LG.Sphere(0.094, 16, 10), b); add(J['knee' + S2], LG.Cylinder(0.094, 0.1, RIG.shin * 0.55, 16, 1, true), b, [0, -RIG.shin * 0.27, 0]);
      add(J['knee' + S2], LG.Torus(0.099, 0.011, 6, 20), dk, [0, -RIG.shin * 0.55, 0], [Math.PI / 2, 0, 0]); }
    add(body, paintTris(ringGeo(0.186, 0.07, 0.026, 28), checkPaint(pk, 10)), pk);
    const k = grp(body, [0.12, 0.06, 0.15]); k.rotation.y = 0.65; add(k, LG.Sphere(0.032, 8, 6), pk, null, null, [1.2, 1, 0.8]);
    add(k, paintTris(new T.BoxGeometry(0.06, 0.13, 0.012), checkPaint(pk, 4)), pk, [0.012, -0.075, 0], [0, 0, 0.12]); }}});
/* 🟠 จีวร monk robe (ห่มดอง — temple wrap, RIGHT shoulder bare): saffron tube to the shin + the upper wrap from the right armpit over the LEFT shoulder + the folded สังฆาฏิ band on the left shoulder */
OUTFITS.robe = {name: '🟠 Monk robe', sleeve: 'skin', skirt: 0.27, clothKey: 'long', mono: true,
  build(G, add, C){ const {J, body, chestIn} = G, s = C.robe || SAFFRON, dk = dkHex(s, 0.78), lt = dkHex(s, 1.12);
    const line = a => 0.215 + 0.12 * Math.sin(a);                                                     /* +x (left) high over the shoulder · -x (right) under the armpit */
    add(body, paintTris(lathe(densify(TEE, 0.02), 24), (a, y) => y < line(a) + (Math.sin(a) > 0.55 ? 0.2 : 0) ? s : C.skin), s);
    add(body, LG.Torus(0.17, 0.022, 8, 36), dk, [0, 0.07, 0], [Math.PI / 2, 0, 0]);                  /* ประคด waist cord */
    const P = []; for(let i = 0; i <= 24; i++){ const a = -Math.PI / 2 + i / 24 * Math.PI * 2, y = Math.min(line(a), 0.318), r = rAt(TEE, y) + 0.008; P.push(new T.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)); }
    add(body, new T.TubeGeometry(new T.CatmullRomCurve3(P), 40, 0.017, 6, false), lt);               /* the wrap's rolled edge */
    add(J.armL, LG.Sphere(0.09, 18, 12), s, [0, -0.015, 0], null, [1, 0.95, 1]);                     /* left shoulder covered */
    add(J.armL, LG.Capsule(0.064, RIG.upper - 0.03, 6, 14), s, [0, -RIG.upper / 2 + 0.005, 0]);
    add(J.armL, LG.Torus(0.063, 0.012, 6, 18), lt, [0, -RIG.upper + 0.025, 0], [Math.PI / 2, 0, 0]);
    add(chestIn, new T.BoxGeometry(0.075, 0.03, 0.4), dk, [0.11, 0.155, -0.01], [0, 0, -0.5]);        /* สังฆาฏิ folded band over the left shoulder, front to back */
    add(body, new T.BoxGeometry(0.075, 0.3, 0.025), dk, [0.07, 0.15, 0.162], [-0.06, 0, 0.12]);
    add(body, new T.BoxGeometry(0.075, 0.3, 0.025), dk, [0.07, 0.15, -0.162], [0.06, 0, 0.12]); },
  cloth: (g, add, C) => { const s = C.robe || SAFFRON; return tubeCloth(g, add, s, LONG(0.26, -0.36), {yP: 0.04, rP: 0.186, yH: -0.36, rH: 0.26},
    (a, y) => Math.floor(a / (Math.PI * 2) * 6) % 2 ? dkHex(s, 0.95) : s); }};   /* the patchwork panels of the robe = soft vertical stripes */
/* village outfits = top + bottom pairs like h1b */
const VFITS = {phasin: {top: 'krachao', bottom: 'phasin'}, farmer: {top: 'mohom', bottom: 'lay'}, sarong: {top: 'vest', bottom: 'sarong'}, kidlay: {top: 'vest', bottom: 'lay'}};
for(const [k, F] of Object.entries(VFITS)){ const tp = TOPS[F.top], bt = BOTTOMS[F.bottom];
  OUTFITS[k] = {name: tp.name + ' + ' + bt.name, sleeve: tp.sleeve, skirt: bt.skirt, arms: tp.arms, legs: bt.legs, clothKey: bt.clothKey,
    build(G, add, C){ bt.build(G, add, C, F); tp.build(G, add, C, F); }, cloth: bt.cloth ? (g, add, C) => bt.cloth(g, add, C, F) : null}; }
/* 🩴 flip-flops (รองเท้าแตะ): bare foot on a sole + a Y strap */
FEET.sandal = {name: '🩴 Sandals', build(G, add, C){ FEET.bare.build(G, add, C); const sl = C.sole2 || '#3D6FB6';
  for(const S2 of ['L', 'R']){ add(G.J['foot' + S2], new T.BoxGeometry(0.12, 0.022, 0.2), sl, [0, -0.045, 0.0], null, [1, 1, 1]);
    add(G.J['foot' + S2], LG.Torus(0.045, 0.008, 6, 14, Math.PI), sl, [0, -0.025, 0.02], [0, 0, 0], [1.1, 0.8, 1]); } }};
/* 👒 งอบ farmer hat (optional — villagers default to NO hat) */
HEAD.ngob = {name: '👒 Ngob farmer hat', buns: 'low', build(g, add){ const h = grp(g, [0, 0.27, -0.02]); h.rotation.set(-0.12, 0, 0);
  add(h, new T.ConeGeometry(0.5, 0.24, 24, 1, true), '#D9B56A', [0, 0.06, 0]); add(h, new T.ConeGeometry(0.5, 0.24, 24, 1, true), '#B8924A', [0, 0.055, 0], [Math.PI, 0, 0], [1, 0.05, 1]);
  add(h, new T.CylinderGeometry(0.2, 0.2, 0.09, 16, 1, true), '#8A6A3A', [0, -0.03, 0]); }};
/* 🦯 elder's cane (main) */
MAIN.cane = {name: '🦯 Cane', grip: {hold: 'fore', pos: [0, 0, 0.01], rot: [Math.PI - 0.1, 0, 0], axis: [0, 1, 0], rest: 'down', weight: 'light'}, build(s, add){
  add(s, new T.CylinderGeometry(0.016, 0.016, 0.5, 8), '#7A5230', [0, 0.25, 0]); add(s, LG.Torus(0.04, 0.016, 6, 12, Math.PI), '#7A5230', [0.04, 0.0, 0], [0, 0, Math.PI]); }};
/* 💈 hair: 🧘 bald (shaved — a faint shade cap so it reads as shaved, no hair) · 👴 thin (bald top, a ring round the back) */
Object.assign(HAIRDOS, {
  bald: {name: '🧘 Bald', build(g, add, C){ add(g, LG.Sphere(0.303, 48, 32, 0, Math.PI * 2, 0, 1.5), dkHex(C.skin, 0.965), [0, 0.005, -0.02], [-0.42, 0, 0], [1.04, 0.95, 1.0]); }},
  thin: {name: '👴 Thin', build(g, add, C){ add(g, LG.Sphere(0.312, 48, 32, Math.PI / 2 + 1.7, Math.PI * 2 - 3.4, 1.42, 0.95), C.hair, [0, 0.0, -0.015], [0, 0, 0], [1.06, 1, 1.02], 'hair');
    for(const s of [-1, 1]) ball(g, add, C, [s * 0.292, -0.02, -0.06], [0.045, 0.075, 0.07]); }}});
/* 👵 elder stance: a soft stoop (chest + neck forward, head back up), slight knees, shorter stride — added on top of any pose */
function elderPose(o, p){ const k = p === 'run' || p === 'jump' ? 0.5 : 1;
  if(o.body) o.body[0] += 0.22 * k; if(o.chest) o.chest[0] += 0.12 * k; if(o.neck) o.neck[0] -= 0.12 * k; if(o.head) o.head[0] -= 0.14 * k;
  for(const S2 of ['L', 'R']){ if(o['knee' + S2]) o['knee' + S2][0] += 0.12; if(o['leg' + S2]) o['leg' + S2][0] *= 0.7; } }
/* 🧑‍🌾 CH.VILLAGERS — presets (no hat, no weapon) · CH.villager(key, {seed, child, look}) → {load, opt} for makeAvatar */
const VSKIN = ['#E8B48C', '#D79E74', '#C68654', '#A8693F', '#8D5A3B'], VHAIR = ['#1E1410', '#2B1B12', '#3A2418'], GREY = ['#B9B6B0', '#A9A7A2', '#C4C1BA'];
const VCOL = {sin: ['#7B2D5B', '#2F5A8F', '#5B3A7A', '#8A2F2F', '#2F6B4F'], hem: ['#E8B923', '#2B2D42', '#C8423A'], top: ['#F7E7C6', '#F6C6D6', '#CFE6F2', '#FFFFFF'],
  pk: ['#C8423A', '#2F7FB8', '#3C8F5A', '#B5452E'], sarong: ['#2F5A8F', '#3C6B4A', '#6B3A5A', '#7A5230'], indigo: ['#2E3D6B', '#24305A', '#3A4A7A'], lay: ['#1F2433', '#7A5230', '#3E5C8A'], sole: ['#3D6FB6', '#E2481B', '#2F8F6B', '#7A5230']};
const VILLAGERS = {
  monk:    {name: '🧘 Monk (Luang Ta)', load: {preset: 'adv', head: 'none', body: 'robe', main: 'none', off: 'none', feet: 'bare', charm: 'none'}, look: {hairdo: 'bald'}, age: 'elder'},
  novice:  {name: '🧘 Novice (nen)',    load: {preset: 'adv', head: 'none', body: 'robe', main: 'none', off: 'none', feet: 'bare', charm: 'none'}, look: {hairdo: 'bald'}, child: true},
  auntie:  {name: '👩 Auntie (pa)',     load: {preset: 'adv', head: 'none', body: 'phasin', main: 'none', off: 'none', feet: 'sandal', charm: 'none'}, look: {hairdo: 'bun'}},
  uncle:   {name: '👨 Uncle (lung)',    load: {preset: 'adv', head: 'none', body: 'farmer', main: 'none', off: 'none', feet: 'sandal', charm: 'none'}, look: {hairdo: 'short'}},
  fisher:  {name: '🎣 Fisher',          load: {preset: 'adv', head: 'none', body: 'sarong', main: 'none', off: 'none', feet: 'bare', charm: 'none'}, look: {hairdo: 'short'}},
  grandma: {name: '👵 Grandma (yai)',   load: {preset: 'adv', head: 'none', body: 'phasin', main: 'cane', off: 'none', feet: 'sandal', charm: 'none'}, look: {hairdo: 'bun'}, age: 'elder'},
  grandpa: {name: '👴 Grandpa (ta)',    load: {preset: 'adv', head: 'none', body: 'farmer', main: 'cane', off: 'none', feet: 'sandal', charm: 'none'}, look: {hairdo: 'thin'}, age: 'elder'},
  kid:     {name: '🧒 Village kid',     load: {preset: 'adv', head: 'none', body: 'kidlay', main: 'none', off: 'none', feet: 'bare', charm: 'none'}, look: {hairdo: 'short'}, child: true}};
function villager(key, o){ o = o || {}; const V = VILLAGERS[key] || VILLAGERS.uncle; let s = (o.seed | 0) * 2654435761 >>> 0; const r = a => { s = (s * 1664525 + 1013904223) >>> 0; return a[s % a.length]; };
  const look = Object.assign({skin: r(VSKIN), hairCol: V.age ? r(GREY) : r(VHAIR), top: r(V.load.body === 'farmer' ? VCOL.indigo : VCOL.top), bottom: r(V.load.body === 'phasin' ? VCOL.sin : V.load.body === 'sarong' ? VCOL.sarong : VCOL.lay),
    hem: r(VCOL.hem), sash: r(VCOL.pk), sole2: r(VCOL.sole)}, V.look, o.look || {});
  const load = Object.assign({}, V.load, {age: V.age || null, size: (o.child != null ? o.child : V.child) ? 'child' : null}, o.load || {});
  return {load, opt: {look, lod: o.lod}}; }
const SLOTS = {head: HEAD, body: OUTFITS, main: MAIN, off: OFF, feet: FEET, charm: CHARM, back: BACK, acc: ACC};
const SLOT_ORDER = ['body', 'feet', 'head', 'main', 'off', 'charm', 'back', 'acc'];
const PRESETS = {adv: {head: 'hat', body: 'adv', main: 'sword', off: 'lantern', feet: 'boots', charm: 'coin'},
  dress: {head: 'none', body: 'dress', main: 'sword', off: 'none', feet: 'sneak', charm: 'none'},
  tee: {head: 'cap', body: 'tee', main: 'mallet', off: 'shield', feet: 'rain', charm: 'star'}};
const BODY_OF = {dress: 'dress', robe: 'dress', tee: 'tee', hoodie: 'tee', overalls: 'tee'};

/* ✋ 3d-av1b gesture fit (Aowu 01:38 "animation and body gesture need some tweak since model and limitation is different"): every act table was written for the chibi
   (big round head, wide body). Per frame, per arm: the SAME table pose is run on a chibi rig and on this Tripo rig (two small joint trees, no mesh) →
   where the chibi hand touches / points at its head (eyes, mouth, ears, top) or its chest / belly, the Tripo hand goes to the SAME spot on the Tripo head / chest
   (head-local, scaled by head size · chest-local, scaled by body width) → 2-bone fix on the Tripo arm (elbow bend for the distance, shoulder swing for the aim).
   Hands out in free space keep the table angles. A.fit = false turns it off (a game's own arm code). */
const _fv = new T.Vector3(), _fa = new T.Vector3(), _fb = new T.Vector3(), _fq = new T.Quaternion(), _fq2 = new T.Quaternion(), _fe = new T.Euler();
function fitTrees(A){ if(A.fitT) return A.fitT; const mk = r => withRig(r, () => { const root = new T.Group(), J = makeJoints(root); J.root = root; return J; });
  const D = A.carryB.head, chibiR = 0.3 * PROP.H;
  return A.fitT = {c: mk(RIG0), t: mk(A.rig), hc: {c: [0, 0.03 + 0.24 * PROP.H - RIG0.neckLen, 0], r: [chibiR * 1.04, chibiR * 0.95, chibiR]}, ht: D,
    tk: (A.carryB.RT || 0.1) / 0.2, ty: (A.rig.waist + A.rig.chest) / (RIG0.waist + RIG0.chest)}; }
function fitApply(F, o){ for(const n of JNAMES){ const r = F.J[n].rotation, g = o[n]; r.set(g[0], -g[1], -g[2]); } F.root.updateMatrixWorld(true); }
function triFit(A, o){ const F = fitTrees(A); fitApply(F.c, o); fitApply(F.t, o);
  for(const S2 of ['L', 'R']){ const Jc = F.c.J, Jt = F.t.J; Jc['hand' + S2].getWorldPosition(_fa); const Hc = _fa.clone(); Jt['hand' + S2].getWorldPosition(_fb); const Ht = _fb.clone();
    /* head: chibi hand in chibi head space (unit = head radii) → same spot on the Tripo head */
    const hcL = Jc.head.worldToLocal(Hc.clone()).sub(_fv.fromArray(F.hc.c)), nH = Math.hypot(hcL.x / F.hc.r[0], hcL.y / F.hc.r[1], hcL.z / F.hc.r[2]);
    const wH = SS(1.9, 1.3, nH);
    let tgt = Ht.clone();
    if(wH > 0){ const p2 = new T.Vector3(F.ht.c[0] + hcL.x / F.hc.r[0] * F.ht.r[0], F.ht.c[1] + hcL.y / F.hc.r[1] * F.ht.r[1], F.ht.c[2] + hcL.z / F.hc.r[2] * F.ht.r[2]);
      Jt.head.localToWorld(p2); tgt.lerp(p2, wH); }
    /* chest / belly: chibi hand in chest space (x z × body width, y × torso length) */
    const ccL = F.c.chestIn.worldToLocal(Hc.clone()), hz = Math.hypot(ccL.x, ccL.z), wT = SS(0.36, 0.25, hz) * SS(-0.42, -0.3, ccL.y) * SS(0.3, 0.2, ccL.y) * (1 - wH);
    if(wT > 0){ const p3 = new T.Vector3(ccL.x * F.tk, ccL.y * F.ty, ccL.z * F.tk); F.t.chestIn.localToWorld(p3); tgt.lerp(p3, wT); }
    if(tgt.distanceTo(Ht) < 0.004) continue;
    /* 2-bone: elbow bend sets shoulder→hand distance (bisection on the table's elbow x), then the shoulder swings the hand onto the target */
    const arm = Jt['arm' + S2], el = Jt['elbow' + S2], hand = Jt['hand' + S2], S = arm.getWorldPosition(new T.Vector3()), want = Math.min(S.distanceTo(tgt), 0.999 * (A.rig.upper + A.rig.fore + A.rig.palm));
    const dist = ex => { el.rotation.x = ex; arm.updateMatrixWorld(true); return hand.getWorldPosition(_fv).distanceTo(S); };
    let lo = -2.7, hi = 0.05; if(dist(lo) > dist(hi)){ const q = lo; lo = hi; hi = q; }   /* lo = most bent (shortest) */
    for(let i = 0; i < 22; i++){ const m = (lo + hi) / 2; if(dist(m) < want) lo = m; else hi = m; }
    el.rotation.x = (lo + hi) / 2; arm.updateMatrixWorld(true); hand.getWorldPosition(_fa);
    _fq.setFromUnitVectors(_fa.sub(S).normalize(), _fb.copy(tgt).sub(S).normalize());                      /* world swing */
    arm.parent.getWorldQuaternion(_fq2); const loc = _fq2.clone().invert().multiply(_fq).multiply(_fq2);       /* → parent space */
    arm.quaternion.premultiply(loc); _fe.setFromQuaternion(arm.quaternion, 'XYZ');
    o['arm' + S2] = [_fe.x, -_fe.y, -_fe.z]; o['elbow' + S2] = [el.rotation.x, o['elbow' + S2][1], o['elbow' + S2][2]]; } }
/* ================= 🧍 3d-av1 Tripo base bodies (🧊 3DKit chat, Aowu 2026-12-19 00:54 "ok" on the 3d-av1p sheet) =================
   OPT-IN: page includes ThreeChibiBodies after ThreeChibi → CH.makeAvatar(load, {body: 'tripo', build: 'fem' | 'masc', look}). Default (no body) = the recipe chibi, unchanged.
   ONE welded 5k △ skinned mesh (bones = our 22, weights from the Tripo auto-rig) on the avatar's OWN rig made from Tripo's joint lengths (opt.limbs is ignored).
   The skin is bound in Tripo's A-pose: the ghost is aimed into it once → own Skeleton (A.triSkel: same bones, own inverses). Face = the Tripo face triangles lifted 1.5 mm with the 2D face painter (setMood works).
   For now: bare body (outfits + shoes build nothing until the clothing round) · hair / hats / head bits hidden (hair round) · no far LOD body (lod() is a no-op). */
const TRI = {S: 1.1, cache: {}, FACE: {fem: {y: 0.79, w: 0.16}, masc: {y: 0.823, w: 0.16}}};
function triData(kind){ kind = kind === 'masc' ? 'masc' : 'fem'; if(TRI.cache[kind]) return TRI.cache[kind];
  const B = typeof window !== 'undefined' ? window.ThreeChibiBodies : null, p = B && B[kind]; if(!p) return null;
  const raw = s => { const b = atob(s), u = new Uint8Array(b.length); for(let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
  const n = p.nv, q = new Uint16Array(raw(p.P).buffer), pos0 = new Float32Array(n * 3), pos = new Float32Array(n * 3);
  for(let i = 0; i < n * 3; i++){ const c = i % 3; pos0[i] = p.lo[c] + q[i] / 65535 * (p.hi[c] - p.lo[c]); pos[i] = pos0[i] * TRI.S; }
  const I = raw(p.I), idx = new Uint32Array(p.nt * 3); let prev = 0, d = 0, sh = 0, k = 0;
  for(let i = 0; i < I.length; i++){ const b = I[i]; d |= (b & 127) << sh; if(b & 128){ sh += 7; continue; } prev += d & 1 ? -(d + 1) / 2 : d / 2; idx[k++] = prev; d = 0; sh = 0; }
  const W = raw(p.W), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), bi = p.bones.map(b => BONES.indexOf(b));
  for(let v = 0; v < n; v++){ let t = 0; for(let j = 0; j < 4; j++){ const w = W[v * 8 + 4 + j]; if(w && bi[W[v * 8 + j]] >= 0){ si[v * 4 + j] = bi[W[v * 8 + j]]; sw[v * 4 + j] = w; t += w; } }
    for(let j = 0; j < 4; j++) sw[v * 4 + j] = t ? sw[v * 4 + j] / t : j ? 0 : 1; }   /* weights always sum to 1 (a short sum pulls a vertex to the origin = spikes) */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos0, 3)); g.setIndex(new T.BufferAttribute(idx, 1)); g.computeVertexNormals();
  const nor = g.attributes.normal.array; g.dispose();
  return TRI.cache[kind] = {kind, jp: p.jp, n, nt: p.nt, pos0, pos, nor, idx, si, sw, top: p.hi[1] * TRI.S}; }
/* the rig numbers from Tripo's joints (× S) — same names as RIG0 */
function triRig(D){ const s = TRI.S, V = n => new T.Vector3(...D.jp[n]), d = (a, b) => V(a).distanceTo(V(b)) * s;
  return {hipY: V('LeftUpLeg').y * s, legX: Math.abs(V('LeftUpLeg').x) * s, thigh: d('LeftUpLeg', 'LeftLeg'), shin: d('LeftLeg', 'LeftFoot') - ANK_D,
    waist: (V('Spine2').y - V('LeftUpLeg').y) * s, chest: (V('Neck').y - V('Spine2').y) * s, shoulderX: Math.abs(V('LeftArm').x) * s, shoulderY: (V('LeftArm').y - V('Spine2').y) * s,
    upper: d('LeftArm', 'LeftForeArm'), fore: d('LeftForeArm', 'LeftHand'), palm: d('LeftHand', 'LeftHandMiddle1') * 0.6, neckLen: (V('Head').y - V('Neck').y) * s}; }
/* own skeleton: the ghost aimed into Tripo's A-pose (each bone's −y along the mesh's bone) → inverses → ghost back to rest */
function triSkel(A){ const D = A.tri, s = TRI.S, GJ = A.ghost.J, keep = {}, V = n => new T.Vector3(...D.jp[n]).multiplyScalar(s);
  for(const n in GJ) keep[n] = GJ[n].quaternion.clone();
  const NY = new T.Vector3(0, -1, 0), wq = new T.Quaternion();
  const aim = (n, a, b) => { A.ghost.root.updateMatrixWorld(true); const want = new T.Quaternion().setFromUnitVectors(NY, V(b).sub(V(a)).normalize()); GJ[n].parent.getWorldQuaternion(wq); GJ[n].quaternion.copy(wq.invert().multiply(want)); };
  const flat = n => { A.ghost.root.updateMatrixWorld(true); GJ[n].parent.getWorldQuaternion(wq); GJ[n].quaternion.copy(wq.invert()); };
  for(const [S2, s2] of [['Left', 'L'], ['Right', 'R']]){ aim('arm' + s2, S2 + 'Arm', S2 + 'ForeArm'); aim('elbow' + s2, S2 + 'ForeArm', S2 + 'Hand'); aim('wrist' + s2, S2 + 'Hand', S2 + 'HandMiddle1');
    aim('leg' + s2, S2 + 'UpLeg', S2 + 'Leg'); aim('knee' + s2, S2 + 'Leg', S2 + 'Foot'); flat('ankle' + s2); }
  A.ghost.root.updateMatrixWorld(true);
  const sk = new T.Skeleton(A.skel.bones, BONES.map(n => new T.Matrix4().copy(GJ[n].matrixWorld).invert()));
  for(const n in keep) GJ[n].quaternion.copy(keep[n]); A.ghost.root.updateMatrixWorld(true); return sk; }
function triBody(A){ const t0 = performance.now(), D = A.tri; if(!A.triSkel) A.triSkel = triSkel(A);
  const geo = new T.BufferGeometry(), c3 = col3(A.C.skin), col = new Float32Array(D.n * 3), mk = new Float32Array(D.n * 3);
  for(let v = 0; v < D.n; v++){ col[v * 3] = c3.x; col[v * 3 + 1] = c3.y; col[v * 3 + 2] = c3.z; mk[v * 3 + 1] = 1; }
  geo.setAttribute('position', new T.BufferAttribute(D.pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(D.nor, 3)); geo.setIndex(new T.BufferAttribute(D.idx, 1));
  geo.setAttribute('col', new T.BufferAttribute(col, 3)); geo.setAttribute('mk', new T.BufferAttribute(mk, 3));
  geo.setAttribute('skinIndex', new T.Uint16BufferAttribute(D.si, 4)); geo.setAttribute('skinWeight', new T.Float32BufferAttribute(D.sw, 4)); geo.computeBoundingSphere();
  const mesh = lit(new T.SkinnedMesh(geo, BAKE_M)), ol = new T.SkinnedMesh(geo, BAKE_O); mesh.name = 'tripoBody'; mesh.castShadow = true; mesh.frustumCulled = ol.frustumCulled = false;
  mesh.add(ol); A.root.add(mesh); mesh.bind(A.triSkel, new T.Matrix4()); ol.bind(A.triSkel, new T.Matrix4());
  return {mesh, parts: 1, tris: D.nt, ms: performance.now() - t0, tripo: D.kind}; }
/* after the slots: 🙂 face decal on the Tripo face triangles (planar UV front-on, all on the head bone) · sole offset · bubble height */
/* 💇 3d-av3: the chibi head (head space ±0.335 x · ±0.285 y · ±0.298 z) → the Tripo head box (skin ≥ 90 % head, measured at rest in head space) */
const CHIBI_HEAD = {c: [0, 0, 0], h: [0.335, 0.285, 0.298]};
function triHeadFit(A, live){ const hb = BONES.indexOf('head'), m = A.body.mesh, g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
  A.root.updateMatrixWorld(true); const inv = new T.Matrix4().copy(live.hs.matrixWorld).invert(), v = new T.Vector3(), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for(let i = 0; i < P.count; i++){ let w = 0; for(let k = 0; k < 4; k++) if(si.getComponent(i, k) === hb) w += sw.getComponent(i, k); if(w < 0.9) continue;
    v.fromBufferAttribute(P, i); m.applyBoneTransform(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv); [v.x, v.y, v.z].forEach((x, c) => { mn[c] = Math.min(mn[c], x); mx[c] = Math.max(mx[c], x); }); }
  const c = mn.map((x, i) => (x + mx[i]) / 2), h = mn.map((x, i) => (mx[i] - x) / 2), F = TRI_HEADFIT[A.tri.kind] || {};
  const sc = h.map((x, i) => x / CHIBI_HEAD.h[i] * (F.s ? F.s[i] : 1)), pos = c.map((x, i) => x - CHIBI_HEAD.c[i] * sc[i] + (F.d ? F.d[i] : 0));
  A.headFit = {c, h, sc, pos}; for(const k of ['hair', 'head', 'acc']){ A.hold[k].position.set(...pos); A.hold[k].scale.set(...sc); } triHeadKey(A, 'head', A.L.head); triHeadKey(A, 'acc', A.L.acc); }
/* per piece on the Tripo head: d = extra move (head space, after the box fit) · k = extra size about the head centre */
const TRI_HEADKEY = {acc: {glasses: {d: [0, -0.07, -0.01], k: 0.98}, bow: {d: [0.02, -0.03, 0], k: 0.88}, flower: {k: 0.9}, headphones: {}}, head: {ngob: {d: [0, -0.045, 0], k: 1.05, up: {afro: 0.095, spiky: 0.03, curly: 0.025, mohawk: 0.025, rainbow: 0.025, bun: 0.01, bob: 0.03}}, crown: {up: {afro: 0.08, curly: 0.03, puffs: 0.02, bob: -0.018}}}};   /* 🧐 mc-2: up = lift over big hairdos (hat rides on the hair, never sinks in) */
function triHeadKey(A, slot, key){ const F = A.headFit, o = (typeof window !== 'undefined' && window.TRIK && window.TRIK[slot] && window.TRIK[slot][key]) || (TRI_HEADKEY[slot] || {})[key] || {}, pf = slot === 'acc' && (key === 'bow' || key === 'flower') && A.hair && HAIRDOS[A.hair.key] ? HAIRDOS[A.hair.key].puff || 0 : 0, k = (o.k || 1) * (1 + pf), d = (o.d || [0, 0, 0]).slice(); const hu = slot === 'head' && A.hair && HAIRDOS[A.hair.key] && HAIRDOS[A.hair.key].hatUp; if(hu && hu[key] != null) d[1] += hu[key]; else if(o.up && A.hair) d[1] += o.up[A.hair.key] || 0;   /* 🔁 3d-av5: a rebuilt hairdo carries its own hat lift (hatUp) */   /* 💇 3d-av4: puff = a thick sculpted hairdo pushes the bow / flower out onto it */
  A.hold[slot].scale.set(...F.sc.map(x => x * k)); A.hold[slot].position.set(...F.pos.map((x, i) => F.c[i] + (x - F.c[i]) * k + d[i])); }
const TRI_HEADFIT = {fem: {s: [1, 1, 1], d: [0, 0, 0]}, masc: {s: [1, 1, 1], d: [0, 0, 0]}};
function triAfter(A, live){ const D = A.tri, s = TRI.S, F = TRI.FACE[D.kind], W0 = F.w, H0 = W0 * 0.917, hb = BONES.indexOf('head'), fm = A.faceMesh;
  const P = D.pos0, N = D.nor, u = v => 0.25 + P[v * 3] / W0 * 0.29, w = v => 0.5 + (P[v * 3 + 1] - F.y) / H0 * 0.56;
  const inF = v => P[v * 3 + 2] > 0 && N[v * 3 + 2] > 0.05 && u(v) > -0.05 && u(v) < 0.55 && w(v) > -0.02 && w(v) < 1.02;
  const map = new Map(), fp = [], fu = [], ti = [];
  for(let t = 0; t < D.idx.length; t += 3){ const tri = [D.idx[t], D.idx[t + 1], D.idx[t + 2]]; if(!tri.every(inF)) continue;
    for(const v of tri){ if(!map.has(v)){ map.set(v, fp.length / 3); for(let c = 0; c < 3; c++) fp.push((P[v * 3 + c] + N[v * 3 + c] * 0.0015) * s); fu.push(u(v), w(v)); } ti.push(map.get(v)); } }
  const g = new T.BufferGeometry(), n = fp.length / 3; g.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); g.setIndex(ti);
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(new Uint16Array(n * 4).map((x, i) => i % 4 ? 0 : hb), 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(new Float32Array(n * 4).map((x, i) => i % 4 ? 0 : 1), 4));
  const fd = new T.SkinnedMesh(g, fm.material); fd.name = 'tripoFace'; fd.renderOrder = 2; fd.frustumCulled = false; A.root.add(fd); fd.bind(A.triSkel, new T.Matrix4());
  live.hs.remove(fm); fm.geometry.dispose(); A.faceMesh = fd;
  triHeadFit(A, live);   /* 💇 3d-av3: hair · hats · head bits = the chibi pieces on holders fitted to the Tripo head box */   /* every faceMesh user (setMood · dim · LOD · dispose) now gets the decal */
  /* feet: the ground solve guesses the sole from the chibi ankle (−5 cm) / toe (−6.5 cm) → shift by the Tripo sole (rest pose, legs nearly straight in A-pose) */
  const G = A.ghost; G.root.updateMatrixWorld(true); const y = n2 => new T.Vector3().setFromMatrixPosition(G.J[n2].matrixWorld).y;
  let low = 9, sole = 9; for(const S2 of ['L', 'R']) low = Math.min(low, y('ankle' + S2) - (0.09 - ANK_D), y('foot' + S2) - 0.065);
  for(let v = 0; v < D.n; v++) sole = Math.min(sole, D.pos[v * 3 + 1]);
  A.footY = sole - low;
  /* 🎒 carry body (the Carry Book solver): torso radius + leg radius + head box from the mesh, measured on the ghost at rest (chibi = 0.2 / 0.085 / head sphere) */
  const dom = v => { let b = -1, w = 0; for(let j = 0; j < 4; j++) if(D.sw[v * 4 + j] > w){ w = D.sw[v * 4 + j]; b = D.si[v * 4 + j]; } return BONES[b]; };
  const hipW = new T.Vector3().setFromMatrixPosition(G.J.hip.matrixWorld), hdW = new T.Vector3().setFromMatrixPosition(G.J.head.matrixWorld), tr = [], bk = [], lr = [], hlo = [9, 9, 9], hhi = [-9, -9, -9];
  const arW = new T.Vector3().setFromMatrixPosition(G.J.armL.matrixWorld); let SH = 0;
  const lw = {legL: G.J.legL, legR: G.J.legR, kneeL: G.J.kneeL, kneeR: G.J.kneeR};
  for(let v = 0; v < D.n; v++){ const x = D.pos[v * 3], y2 = D.pos[v * 3 + 1], z = D.pos[v * 3 + 2], b = dom(v);
    if(Math.abs(Math.abs(x) - arW.x) < 0.03 && Math.abs(z - arW.z) < 0.04 && y2 > arW.y - 0.05 && b !== 'head') SH = Math.max(SH, y2 - arW.y);   /* shoulder top over the arm joint (the pole rests there) */
    if(b === 'body' || b === 'chest' || b === 'hip'){ tr.push(Math.hypot(x - hipW.x, z - hipW.z)); if(b === 'chest') bk.push(hipW.z - z); }
    else if(lw[b]){ const j = new T.Vector3().setFromMatrixPosition(lw[b].matrixWorld); lr.push(Math.hypot(x - j.x, z - j.z)); }
    else if(b === 'head'){ const q = [x - hdW.x, y2 - hdW.y, z - hdW.z]; for(let c = 0; c < 3; c++){ hlo[c] = Math.min(hlo[c], q[c]); hhi[c] = Math.max(hhi[c], q[c]); } } }
  const pct = (a, p) => { a.sort((m, n) => m - n); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * p))] : 0; };
  A.carryB = {RT: pct(tr, 0.98), BK: pct(bk, 0.98), LR: pct(lr, 0.95), SH: SH + 0.004, head: {c: hlo.map((m, c) => (m + hhi[c]) / 2), r: hlo.map((m, c) => (hhi[c] - m) / 2)}}; }

/* 👕 3d-av2: Tripo clothes + shoes = window.ThreeChibiWear in ThreeChibiBodies (cut from the body's own skin) — null when that part is not on the page */
const TWR = typeof window !== 'undefined' && window.ThreeChibiWear ? window.ThreeChibiWear({T, TRI, BONES, SS, KIND, col3, lit, BAKE_M, BAKE_O, mergeParts, LG, dkHex, starGeo, FITS, VFITS, OUTFITS, BOTTOMS}) : null;
/* 🧍 3d-idle1: 40 idle stands (20 Fem + 20 Masc, kid → old) = window.ThreeChibiIdle (ThreeChibiIdle.html, comes with every include('ThreeChibi')) — none on the page → the plain idle */
const IDK = typeof window !== 'undefined' && window.ThreeChibiIdle ? window.ThreeChibiIdle({T, BONES, RIG0, SS, setFace, ghost: A => withRig(A.rig || RIG0, () => { const root = new T.Group(), J = makeJoints(root); J.root = root; return J; }), holds: (A, sl) => !!card(A, sl)}) : null;
/* ---------- 🧑 makeAvatar(load, {look}) — load = {preset?, head, body, main, off, feet, charm} · look = lookOf(avatar) or palette keys ---------- */
function makeAvatar0(load, opt){ if(load && load.load && load.opt && !opt){ opt = load.opt; load = load.load; }   /* 🔗 h1c: makeAvatar(CH.loadOf(avatar, gear)) */
  opt = opt || {}; load = load || {}; const look = opt.look || null, root = new T.Group(); root.userData.ink = true;   /* ✏️ 3d-k2: characters + held items keep their ink under K.inkRule('key') */
  const L = Object.assign({}, PRESETS[load.preset] || PRESETS.adv, look && BODY_OF[look.outfit] ? {body: BODY_OF[look.outfit]} : {}, opt.own && look && OUTFITS['fit' + look.fit] ? {body: 'fit' + look.fit} : {}, load); delete L.preset;   /* 👗 h1b: {look, own: true} → the kid's own AvatarKit outfit (opt-in, so games that dress the avatar in a costume keep it) */
  const live = makeJoints(root), ghostRoot = new T.Group(), ghost = makeJoints(ghostRoot); ghost.root = ghostRoot; ghostRoot.updateMatrixWorld(true);
  const JP = {}; BONES.forEach(n => JP[n] = new T.Vector3().setFromMatrixPosition(ghost.J[n].matrixWorld));
  const bones = BONES.map(n => { const b = new T.Bone(); b.name = 'b_' + n; live.J[n].add(b); return b; });
  const skel = new T.Skeleton(bones, BONES.map(n => new T.Matrix4().copy(ghost.J[n].matrixWorld).invert()));
  const A = {root, J: live.J, live, ghost, JP, skel, L, C: palette(look), add: mkAdd(), parts: {}, gear: {}, held: {}, stat: {}, blink: 2 + Math.random() * 2, swaps: 0, rebakes: 0, mood: 'happy', mk: null, once: null, hair: hairOf(look)};
  A.hold = {cloth: grp(live.J.body), head: grp(live.hs), hair: grp(live.hs), main: live.J.item, off: live.J.handL, charm: grp(live.chestIn, [0.075, 0.08, 0.14]), back: grp(live.chestIn, [0, 0.15, -0.18]), acc: grp(live.hs)};
  A.hold.charm.rotation.x = -0.25;
  if(opt.body === 'tripo'){ A.tri = triData(opt.build); if(!A.tri) console.warn('ThreeChibi: body tripo needs the ThreeChibiBodies include (after ThreeChibi) → recipe body'); else if(TWR) A.hold.cloth.scale.set(...TWR.TW_CLOTH[A.tri.kind]); }   /* 🧍 3d-av1 */
  A.parts.scarf = live.J.scarf; A.parts.head = live.J.head;
  const F = faceTex(); const fm = new T.Mesh(facePatch(0.316, 0.29, 0.305), new T.MeshBasicMaterial({map: F.t, transparent: true, alphaTest: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2}));
  fm.renderOrder = 2; live.hs.add(fm); setFace(F, 'happy'); A.F = F; A.faceMesh = fm;
  for(const s of SLOT_ORDER) setSlot(A, s, L[s], true);
  if(A.tri) triAfter(A, live);
  if(opt.joints) showJoints(A, true);
  if(L.size === 'child') root.scale.setScalar(0.8);   /* 🧒 3d-vp */
  if(opt.lod) lod(A, opt.lod, {ink: opt.lodInk});   /* 👥 3d-lod */
  root.userData.av = A; root.userData.head = 1.22; root.userData.kitTarget = on => lineSwap(root, on);   /* 🤝 3d-i1: K.things target line + bubble height */
  return A; }
/* 🦵 3d-limb1: opt.limbs = 'chibi' (default, = before) | 'sporty' | 'tall' | {arms, legs} (each 1–1.6) → A.rig = this avatar's own bone lengths (skin + clothes are BUILT at that length, not stretched) */
function makeAvatar(load, opt){ const o = load && load.load && load.opt && !opt ? load.opt : opt || {}, TD = o.body === 'tripo' ? triData(o.build) : null, rig = TD ? rigOf({rig: triRig(TD)}) : rigOf(o.limbs);
  const A = withRig(rig, () => makeAvatar0(load, opt)); A.rig = rig; if(o.idle) setIdle(A, o.idle, o.idleSeed); if(A.tri) A.root.userData.head = A.tri.top + 0.02; else A.root.userData.head += rig.hipY - RIG0.hipY; return A; }
function setSlot(A, ...a){ return withRig(A.rig, () => setSlot0(A, ...a)); }
/* 🧍 3d-idle1: CH.setIdle(A, key | null, seed) — one of CH.IDLES for poseAvatar(A, 'idle') · CH.idleFor({build, age, seed}) picks one by body + age */
function setIdle(A, key, seed){ A.idle = IDK && key && IDK.IDLES[key] ? key : null; if(seed != null) A.idleSeed = seed; if(!A.idle && A.J) A.J.hip.position.x = A.J.hip.position.z = 0; return A; }
function idleFor(o){ return IDK ? IDK.pick(o) : null; }
function bakeFar(A, ...a){ return withRig(A.rig, () => bakeFar0(A, ...a)); }
function rideLayer(A, ...a){ return withRig(A.rig, () => rideLayer0(A, ...a)); }
/* 🦵 CH.limbs(A) → the numbers a game needs: stride (× walk / run speed so feet don't slide) · reach (shoulder → palm m) · height (head m, = root.userData.head) */
function limbs(A){ const r = A && A.rig || rigOf(); return {name: r.name, arms: r.arms, legs: r.legs, stride: (r.thigh + r.shin) / (RIG0.thigh + RIG0.shin),
  reach: r.upper + r.fore + r.palm, height: A ? A.root.userData.head : 1.22}; }
/* 🔵 joint dots + bone sticks (made on first use, drawn on top) */
function showJoints(A, on){ if(!A.mk && on){ const mk = new T.Group(); A.root.add(mk); A.mk = mk; A.dots = {};
    const JC = {hip: '#FF3B6B', body: '#FF8A3B', chest: '#FFB13B', neck: '#FFD23F', head: '#FFF27A', item: '#B388FF'}, dg = new T.SphereGeometry(0.02, 12, 8);
    JNAMES.forEach(n => { const d = new T.Mesh(dg, new T.MeshBasicMaterial({color: JC[n] || (/L$/.test(n) ? '#3BC8FF' : '#4BE38A'), depthTest: false, transparent: true})); d.renderOrder = 20; mk.add(d); A.dots[n] = d; });
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(PAIRS.length * 6), 3));
    A.lines = new T.LineSegments(lg, new T.LineBasicMaterial({color: 0xffffff, depthTest: false, transparent: true, opacity: 0.9})); A.lines.renderOrder = 19; A.lines.frustumCulled = false; mk.add(A.lines); }
  if(A.mk) A.mk.visible = !!on; }

/* ---------- 🔁 setSlot(A, slot, key) — swap one slot live (works mid-walk: skinned bakes use the ghost, rigid items their holder) ---------- */
function setSlot0(A, slot, key, first){ const D = SLOTS[slot] && SLOTS[slot][key]; if(!D) return null; A.L[slot] = key; let r;
  if(slot === 'body'){ if(A.body){ A.root.remove(A.body.mesh); A.body.mesh.geometry.dispose(); }
    if(A.tri){ r = A.body = triBody(A); if(TWR){ TWR.triWear(A, key); bakeCloth(A, TWR.twCloth(key, D, A.C)); } } else { r = A.body = bakeSkin(A, (G, add, C) => buildSkin(G, add, D, C)); bakeCloth(A, D); } if(!first) A.rebakes++; }   /* 🧍 3d-av1: Tripo body = bare skin (outfits refit in a later round) */   /* 🧵 h1b+: skirt cloth rides along */
  else if(slot === 'feet'){ if(A.feet){ A.root.remove(A.feet.mesh); A.feet.mesh.geometry.dispose(); } r = A.feet = A.tri && TWR ? TWR.triShoes(A, key) : bakeSkin(A, A.tri ? () => {} : D.build); }
  else { if(slot === 'main' && A.sw && A.held.main === false){ A.sw.parent && A.sw.parent.remove(A.sw); }
    drop(A.gear[slot]); A.gear[slot] = r = D.build ? lowQ(['head', 'acc'].includes(slot) && A, () => bakeRigid(slot === 'main' && D.grip && D.grip.hand === 'L' ? A.J.handL : A.hold[slot], slot === 'acc' ? (g, add, C) => D.build(g, add, C, {hair: A.hair && A.hair.key}) : D.build, A.C)) : null;
    if(slot === 'acc' && !first && A.gear.hair) bakeHair(A);   /* 🎧 low hair on / off */
    const gp = D.grip; if(r && gp){ r.g.position.fromArray(gp.pos); r.g.rotation.fromArray(gp.rot); }
    if(slot === 'head') bakeHair(A);
    if(A.tri && A.headFit && (slot === 'head' || slot === 'acc')) triHeadKey(A, slot, key);
    if(slot === 'head' || slot === 'acc') accVis(A);
    if(slot === 'main' || slot === 'off'){ A.held[slot] = !!r; A[slot === 'main' ? 'sw' : 'ow'] = r ? r.g : null;
      A['grip' + (slot === 'main' ? '' : 'Off')] = r ? {p: r.g.position.clone(), q: r.g.quaternion.clone(), par: r.g.parent, card: gp || null} : null; }
    if(slot === 'off') A.parts.lantern = gp && gp.hold === 'hang' && r ? r.g : null;
    if(slot === 'main') bowParts(A, r, gp);
    if(slot === 'main' || slot === 'off') offVis(A); }
  if(!first) A.swaps++;
  if(!first && A.lod) lodRefresh(A);   /* 👥 3d-lod */
  A.stat.last = {slot, key, ms: r ? +r.ms.toFixed(1) : 0, rebake: slot === 'body'};
  return r; }
function accVis(A){ const r = A.gear.acc, D = ACC[A.L.acc]; if(r && r.g) r.g.visible = !!(D && (D.always || !A.L.head || A.L.head === 'none')); }   /* 2D rule: a hat covers 🎀 🎧 🌸, never 👓 */
function card(A, slot){ if(slot === 'off' && A.bow) return null; const D = SLOTS[slot][A.L[slot]]; return D && D.grip && A.held[slot] ? D.grip : null; }   /* 🏹 a bow takes the left hand */
/* 🏹 3d-tg3 the bow's live parts: 2 string halves (unit cylinders, stretched each frame) + the 💡 light-arrow (shown only in 'draw') — all baked, so CH.dim greys them too */
function bowParts(A, r, gp){ if(A.bow){ A.bow.parts.forEach(drop); A.bow = null; }
  if(!r || !gp || gp.hold !== 'bow') return;
  const seg = () => bakeRigid(r.g, (g, add) => add(g, new T.CylinderGeometry(0.006, 0.006, 1, 6), '#FFF6D8', [0, 0.5, 0])), L = BOW.arrow;
  const arrow = bakeRigid(r.g, (g, add) => { add(g, new T.CylinderGeometry(0.009, 0.009, L, 8), '#F4F4F4', [0, L / 2, 0]);
    add(g, new T.CylinderGeometry(0.03, 0.012, 0.02, 14), '#FF6F61', [0, L + 0.006, 0], null, null, 'gloss');   /* suction cup (toy) */
    for(let i = 0; i < 3; i++){ const a = i * Math.PI * 2 / 3; add(g, new T.BoxGeometry(0.004, 0.06, 0.03), '#FFD23F', [Math.sin(a) * 0.017, 0.05, Math.cos(a) * 0.017], [0, a, 0]); }   /* fletching */
    const gl = glow('#FFE27A', 0.2); gl.position.set(0, L + 0.01, 0); g.add(gl); });   /* 💡 the light the tag game is about */
  arrow.g.visible = false;
  A.bow = {s1: seg(), s2: seg(), arrow, nock: new T.Vector3(0, 0, BOW.tipZ), dir: new T.Vector3(0, 0, 1), dirW: new T.Vector3(), snap: 0, pulled: false}; A.bow.parts = [A.bow.s1, A.bow.s2, arrow]; }
function offVis(A){ const o = A.gear.off; if(o && o.g) o.g.visible = !A.bow; }
function avStats(A){ const g = Object.values(A.gear).filter(Boolean); return {bodyTris: A.body.tris, feetTris: A.feet.tris, gearTris: g.reduce((s, x) => s + x.tris, 0),
  calls: 2 + 2 + 1 + g.reduce((s, x) => s + 2 + x.g.children.filter(c => c.isSprite).length, 0), bones: A.skel.bones.length, bodyParts: A.body.parts, rebakes: A.rebakes, swaps: A.swaps}; }
function setMood(A, key){ A.mood = key; setFace(A.F, key); }
function disposeAvatar(A){ if(A.root.parent) A.root.parent.remove(A.root); if(A.dimM){ A.dimM.dispose(); A.dimM = null; } if(A.sw && A.sw.parent) A.sw.parent.remove(A.sw);
  [A.body, A.feet, A.wear].forEach(b => b && b.mesh.geometry.dispose()); Object.values(A.gear).forEach(drop); A.gear = {}; if(A.cloth){ drop(A.cloth); A.cloth = null; }
  A.F.t.dispose(); A.faceMesh.geometry.dispose(); A.faceMesh.material.dispose();
  if(A.mk){ A.mk.traverse(o => { if(o.material) o.material.dispose(); }); A.lines.geometry.dispose(); A.dots.hip.geometry.dispose(); }
  if(A.lod){ dropFar(A); LOD.set.delete(A); A.lod = null; } if(A.triSkel) A.triSkel.dispose(); A.skel.dispose(); }   /* 👥 3d-lod far body · 🐞 3d-lod (📨 🎉 db-r0b4): the bone texture was never freed */

/* ================= 👥 3d-lod people LOD (📨 🧳 av-3d3a ① + 🎉 Dashboree lite, Aowu ok 2026-12-06 00:23) =================
   A far body = ONE low-poly skinned mesh on the avatar's OWN skeleton (same bones → walk / acts / ride move the same, only the detail swaps).
   Colours come from the real meshes (most common vertex colour per bone · hair · hat · skirt), so every outfit / look needs no table. */
const LOD = {set: new Set(), hooked: false, LAYER: 31, IN: 1.5, MAXTRIS: 600}, _lc = new T.Vector3(), _la = new T.Vector3();
const hexOf = (r, g, b) => '#' + ((Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255)).toString(16).padStart(6, '0');
function topCol(geo, keep){ const C = geo && geo.attributes.col; if(!C) return null; const n = new Map(); let best = null, bn = 0;
  for(let i = 0; i < C.count; i++){ if(keep && !keep(i)) continue; const h = hexOf(C.getX(i), C.getY(i), C.getZ(i)), v = (n.get(h) || 0) + 1; n.set(h, v); if(v > bn){ bn = v; best = h; } } return best; }
function areaCols(g){ const P = g.attributes.position, C = g.attributes.col, I = g.index, n = I ? I.count : P.count, out = [], a = new T.Vector3(), b2 = new T.Vector3(), c = new T.Vector3();   /* every triangle: centre + area + colour */
  for(let t = 0; t < n; t += 3){ const i0 = I ? I.getX(t) : t, i1 = I ? I.getX(t + 1) : t + 1, i2 = I ? I.getX(t + 2) : t + 2; a.fromBufferAttribute(P, i0); b2.fromBufferAttribute(P, i1); c.fromBufferAttribute(P, i2);
    const x = (a.x + b2.x + c.x) / 3, y = (a.y + b2.y + c.y) / 3, z = (a.z + b2.z + c.z) / 3; b2.sub(a); c.sub(a); out.push([x, y, z, b2.cross(c).length() / 2, hexOf(C.getX(i0), C.getY(i0), C.getZ(i0))]); }
  return out; }
function farCols(A){ const skin = A.C.skin.toLowerCase(), hy = RIG.hipY, tris = A.body.mesh.geometry.attributes.col ? areaCols(A.body.mesh.geometry) : [];   /* colours by REGION of the rest body (root space), by visible AREA */
  const at = (y0, y1, x0, x1, front) => { const m = new Map(); let tot = 0; for(const [x, y, z, ar, h] of tris){ const ax = Math.abs(x); if(y < y0 || y > y1 || ax < x0 || ax > x1 || (front && z < 0)) continue; m.set(h, (m.get(h) || 0) + ar); tot += ar; }
    let best = null, bv = 0; m.forEach((v, h) => { if(h !== skin && v > bv){ bv = v; best = h; } }); return best && bv >= tot * 0.22 ? best : tot ? skin : null; };   /* clothes win when they cover ≥ 22 % (skin hides under them) */
  const top = at(hy + 0.08, hy + 0.32, 0, 0.16, true) || A.C.top, low = at(hy - 0.06, hy + 0.06, 0, 0.21, true) || top;
  return {skin: A.C.skin, top, low, thigh: at(hy - 0.17, hy - 0.06, 0.03, 0.17) || low, shin: at(hy - 0.36, hy - 0.2, 0.03, 0.15) || A.C.skin,
    upper: at(hy + 0.2, hy + 0.32, 0.17, 0.32) || top, fore: at(hy + 0.04, hy + 0.17, 0.17, 0.32) || A.C.skin, feet: (A.feet && topCol(A.feet.mesh.geometry)) || A.C.shoe,
    hair: (A.gear.hair && topCol(A.gear.hair.mesh.geometry)) || A.C.hair, hat: A.gear.head ? topCol(A.gear.head.mesh.geometry) : null, skirt: A.cloth ? topCol(A.cloth.mesh.geometry) : null}; }
function buildFar(G, add, F){ const {J, hs, chestIn, body} = G;
  for(const S2 of ['L', 'R']){ add(J['leg' + S2], new T.CylinderGeometry(0.078, 0.07, RIG.thigh, 6), F.thigh, [0, -RIG.thigh / 2, 0]);
    add(J['knee' + S2], new T.CylinderGeometry(0.068, 0.06, RIG.shin + 0.02, 6), F.shin, [0, -RIG.shin / 2, 0]);
    add(J['foot' + S2], new T.BoxGeometry(0.13, 0.08, 0.2), F.feet, [0, 0.025, -0.03]);
    add(J['arm' + S2], new T.CylinderGeometry(0.062, 0.052, RIG.upper + 0.03, 5), F.upper, [0, -RIG.upper / 2, 0]);
    add(J['elbow' + S2], new T.CylinderGeometry(0.05, 0.045, RIG.fore, 5), F.fore, [0, -RIG.fore / 2, 0]);
    add(J['hand' + S2], new T.IcosahedronGeometry(0.055, 0), F.skin); }
  add(body, new T.CylinderGeometry(0.17, 0.205, 0.2, 6), F.low, [0, 0.0, 0]);   /* shorts / skirt top */
  add(chestIn, new T.CylinderGeometry(0.15, 0.17, 0.22, 6), F.top, [0, 0.06, 0]);
  if(F.skirt) add(body, new T.CylinderGeometry(0.17, 0.27, 0.24, 8, 1, true), F.skirt, [0, -0.08, 0]);
  add(hs, new T.IcosahedronGeometry(0.3, 1), F.skin, null, null, [1.04, 0.95, 1]);
  add(hs, new T.SphereGeometry(0.325, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.55), F.hair, [0, 0.03, -0.03], [-0.4, 0, 0], [1.04, 0.95, 1.02]);   /* hair cap: top + back, the face stays skin */
  for(const s of [-1, 1]) add(hs, new T.BoxGeometry(0.05, 0.08, 0.02), '#2B1B12', [s * 0.1, -0.02, 0.285]);   /* 2 eye dots: which way they face still reads */
  if(F.hat) add(hs, new T.CylinderGeometry(0.3, 0.36, 0.16, 8), F.hat, [0, 0.3, 0]); }
const TBF = typeof window !== 'undefined' && window.ThreeChibiBase ? window.ThreeChibiBase({T, BONES, hexOf, topCol, areaCols}) : null;
function bakeFar0(A, ink){ const t0 = performance.now(), G = A.ghost; if(A.tri && TBF) TBF.buildFarTri(A, G, A.add, TBF.farColsTri(A)); else buildFar(G, A.add, farCols(A));   /* 👥 3d-base1: the Tripo far body lives in ThreeChibiBodies (ThreeChibiBase) */
  const M = mergeParts(G.root, {G, names: A.names || BONES, JP: A.JP, blend: A.blend});
  const mesh = lit(new T.SkinnedMesh(M.geo, BAKE_M)); mesh.name = 'lodFar'; mesh.castShadow = true; mesh.frustumCulled = false; A.root.add(mesh); mesh.bind(A.skel, new T.Matrix4());
  if(ink){ const ol = new T.SkinnedMesh(M.geo, BAKE_O); ol.frustumCulled = false; mesh.add(ol); ol.bind(A.skel, new T.Matrix4()); }
  return {mesh, tris: M.tris, parts: M.parts, ms: performance.now() - t0}; }
function dropFar(A){ const B = A.lod && A.lod.body; if(!B) return; lodShow(A, false); if(B.mesh.parent) B.mesh.parent.remove(B.mesh); B.mesh.geometry.dispose(); A.lod.body = null; }
function nearParts(A){ const L = [A.body && A.body.mesh, A.feet && A.feet.mesh, A.wear && A.wear.mesh, A.faceMesh, A.cloth && A.cloth.g, A.sw, A.ow]; Object.values(A.gear).forEach(it => it && L.push(it.g)); return L.filter(Boolean); }
const layerAll = (o, l) => o.traverse(x => x.layers.set(l));
function lodShow(A, on){ if(!A.lod || !A.lod.body || !!A.lodOn === !!on) return; A.lodOn = !!on; A.lod.body.mesh.visible = !!on; nearParts(A).forEach(o => layerAll(o, on ? LOD.LAYER : 0)); A.lod.flips++; }
function lodCheck(A){ const L = A.lod, cam = K.LAST && K.LAST.cam; if(!L || !L.body || !cam || !A.root.parent) return; A.root.getWorldPosition(_la); cam.getWorldPosition(_lc);
  const d = _la.distanceTo(_lc); L.d = d; if(!A.lodOn && d > L.far + LOD.IN) lodShow(A, true); else if(A.lodOn && d < L.far - LOD.IN) lodShow(A, false); }
function lodRefresh(A){ if(!A.lod) return; const on = A.lodOn; dropFar(A); A.lod.body = bakeFar(A, A.lod.ink); A.lod.body.mesh.visible = false; A.lodOn = false; if(on) lodShow(A, true); }   /* a look / gear change → new colours (and new gear hides too) */
function lod(A, far, o){ o = o || {};   /* 👥 3d-base1: Tripo bodies get their own far body too (buildFarTri) */
  if(!(far > 0)){ if(A.lod){ dropFar(A); LOD.set.delete(A); A.lod = null; } return A; }
  if(A.lod && !!A.lod.ink === !!o.ink){ A.lod.far = far; lodCheck(A); return A; } if(A.lod) dropFar(A);
  A.lod = {far, ink: !!o.ink, flips: 0, d: 0, body: null}; A.lod.body = bakeFar(A, o.ink); A.lod.body.mesh.visible = false; A.lodOn = false; LOD.set.add(A);
  if(!LOD.hooked && K.LOOP && K.LOOP.hooks){ LOD.hooked = true; K.LOOP.hooks.push(() => LOD.set.forEach(lodCheck)); }   /* also catches avatars a game doesn't pose every frame */
  lodCheck(A); return A; }
function lodStats(A){ const L = A.lod; return L && L.body ? {on: !!A.lodOn, far: L.far, d: +L.d.toFixed(2), tris: L.body.tris, parts: L.body.parts, calls: L.ink ? 2 : 1, flips: L.flips, ms: +L.body.ms.toFixed(1)} : null; }

/* ---------- 🎬 poses: every joint gets a target, eased; feet (or seat) kept on the ground ---------- */
const TRI_FREE = {idle: 1, look: 1, walk: 1, run: 1};   /* 🧍 3d-av5: rest poses touch nothing → no hand fit (it pulled the idle hands onto the hip front = bent elbows) */
const TRI_REST = {arm: 0.17, advArm: -0.2, twist: 0, elbow: -0.12, advElbow: -0.4, wrist: 0, walkElbow: -0.22};   /* 🧍 3d-av5 Tripo rest arms (window.TRIREST overrides in the lab) */
const POSES = ['idle', 'look', 'walk', 'run', 'jump', 'kick', 'sit', 'crouch', 'bend', 'wave', 'tpose', 'ride'];
const ZERO = () => { const o = {}; JNAMES.forEach(n => o[n] = [0, 0, 0]); o.seat = false; o.rideSeat = false; o.air = 0; return o; };
function target(p, t, adv, tri){ const o = ZERO(), sn = Math.sin, br = sn(t * 2.2);
  /* 🧍 3d-av5 (Aowu 12-19 08:10 "standing pose is weird"): the long Tripo arms hang relaxed by the sides (small gap from the hips), elbows almost straight, wrists neutral — the chibi's bent rest made them look like a wrestler */
  const restArms = () => { if(tri){ const R = TRI_REST; o.armL[2] = adv ? R.advArm : -R.arm; o.armR[2] = R.arm; o.armL[1] = -R.twist; o.armR[1] = R.twist; o.elbowL[0] = adv ? R.advElbow : R.elbow; o.elbowR[0] = R.elbow; o.wristR[0] = o.wristL[0] = R.wrist; return; }
    o.armL[2] = adv ? -0.3 : -0.16; o.armR[2] = 0.16; o.elbowL[0] = adv ? -0.7 : -0.45; o.elbowR[0] = -0.5; o.wristR[0] = -0.15; };
  if(p === 'idle'){ restArms(); o.head[0] = br * 0.04; o.chest[0] = br * 0.015; o.kneeL[0] = o.kneeR[0] = 0.05; }
  if(p === 'look'){ restArms(); const u = t * 0.9;                                                                  /* 👀 head: turn · nod · tilt, neck shares a little */
    o.head[1] = sn(u) * 0.85; o.neck[1] = sn(u) * 0.25; o.head[0] = sn(u * 1.7) * 0.35; o.neck[0] = sn(u * 1.7) * 0.1; o.head[2] = sn(u * 0.8 + 1) * 0.25; o.chest[1] = sn(u) * 0.12; }
  if(p === 'walk' || p === 'run'){ const r = p === 'run', ph = t * (r ? 10 : 6.2), a = r ? 0.95 : 0.5;
    for(const [S2, sg] of [['L', 1], ['R', -1]]){ const sw = sn(ph) * sg, swing = sn(ph - 1.25) * sg;   /* swing > 0 while the leg travels back→front */
      o['leg' + S2][0] = sw * a; o['knee' + S2][0] = 0.08 + Math.max(0, swing) * (r ? 1.6 : 0.8);
      o['ankle' + S2][0] = -Math.max(0, -sw) * 0.3 + Math.max(0, sw) * Math.max(0, swing) * 0.6;                       /* heel strike → push-off */
      o['foot' + S2][0] = -Math.max(0, sw) * (r ? 0.6 : 0.45);                                                         /* toes bend up at push-off */
      o['arm' + S2][0] = -sw * (r ? 0.9 : 0.45); o['elbow' + S2][0] = r ? -1.35 : tri ? TRI_REST.walkElbow : -0.45; o['wrist' + S2][0] = r ? -0.2 : tri ? 0 : -0.1; }
    o.armL[2] = tri && !r ? -TRI_REST.arm : -0.14; o.armR[2] = tri && !r ? TRI_REST.arm : 0.14;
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
  if(p === 'ride'){ o.armL[0] = o.armR[0] = -0.6; o.armL[2] = 0.45; o.armR[2] = -0.45; o.elbowL[0] = o.elbowR[0] = -1.05; o.wristL[0] = o.wristR[0] = 0.25; o.head[1] = sn(t * 0.5) * 0.12; }   /* 🐎 3d-rd reins */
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
const IPOSES = {pickup: 1.1, putdown: 1.1, use: 1.0, peer: 1.6, nod: 0.9, slash: 0.95, draw: 1.5, throw: 1.0, tagged: 1.2, relight: 1.4};
/* 🏷️ 3d-tg (Taglight tg-r0): the contact second of each tag act — CH.act(A, 'throw', null, fire) fires at ACT_AT[p] by itself */
const ACT_AT = {draw: 1.05, throw: 0.45, tagged: 0.15, relight: 0.62, slash: 0.35, use: 0.42}, FASTP = {draw: 1, throw: 1, tagged: 1, relight: 1};
/* 📖 3d-tg2 story throws (law M26): CH.act(A, 'throw.ball', null, fire) · the thing in the hand picks the act (CH.throwOf(kind)) · body = the ThrowKit body to fly it (stand = live stand-in until 🎯 adds it)
   hand R | both (release point = CH.throwFrom(A, kind, v3)) · deg / v = a starting launch for a game that doesn't solve() · face = [[t, mood] …] the story's face, mood restored at the end · ease = joint follow speed (soft acts ease slower) */
const THROWS = {
  ball:    {len: 1.0, at: 0.42, hand: 'R',    body: 'ball',    deg: 14, v: 24, face: [[0.3, 'happy'], [0.6, 'joy'], [0.95, 'happy']]},
  waterballoon: {len: 1.4, at: 0.55, hand: 'R', body: 'waterballoon', stand: 'blob', deg: 48, v: 10, face: [[0.05, 'happy'], [0.6, 'joy'], [1.0, 'shock'], [1.25, 'joy']]},
  dart:    {len: 0.8, at: 0.3, hand: 'R', body: 'dart', stand: 'arrow', deg: 6, v: 14, face: [[0.05, 'happy'], [0.6, 'joy']]},
  bubble:  {len: 1.4, at: 0.55, hand: 'R', body: 'bubble', stand: null, deg: 30, v: 1.2, ease: 14, face: [[0.05, 'happy'], [0.7, 'joy']]},
  balloon: {len: 1.6, at: 0.68, hand: 'both', body: 'balloon', stand: 'blob', deg: 40, v: 7, ease: 14, face: [[0.1, 'happy'], [0.7, 'joy']]}};
const EASE = {};
for(const k in THROWS){ const R = THROWS[k], a = 'throw.' + k; IPOSES[a] = R.len; ACT_AT[a] = R.at; FASTP[a] = 1; if(R.ease) EASE[a] = R.ease; }
const throwOf = kind => THROWS[kind] ? 'throw.' + kind : 'throw';
const DRAW_TURN = 0.6;   /* 🏹 3d-tg3: measured — 0.6 rad puts the nock → grip line on the facing (±3°, 7° up) */
const bellW = (u, a, b, c, d) => SS(a, b, u) * (1 - SS(c, d, u));
function downPose(o, w){ if(w <= 0) return; const d = target('crouch', 0, false); d.armR[0] = -1.05; d.armR[2] = 0.12; d.elbowR[0] = -0.15; d.wristR[0] = 0.25; d.head[0] = 0.3; d.neck[0] = 0.1;   /* right hand to the ground in front */
  JNAMES.forEach(n => { for(let i = 0; i < 3; i++) o[n][i] += (d[n][i] - o[n][i]) * w; }); }
function carryArm(o, w){ if(w <= 0) return; const L = (n, i, v) => { o[n][i] += (v - o[n][i]) * w; };   /* ✋ carried in the RIGHT hand: forearm forward, palm up, held in front of the belly */
  L('armR', 0, -0.55); L('armR', 1, 0); L('armR', 2, 0.1); L('elbowR', 0, -1.2); L('elbowR', 2, 0); L('wristR', 0, 0.35); L('wristR', 2, 0); }
/* 🎬 mo-51 (Motion chat): OUTSIDE acts — CH.addAct(name, {len, at, ease, face: [[t, mood] …], fn(o, u, A, L, bellW), fit: false = skip the 3d-av1b Tripo hand fit}) → CH.act(A, name, null, onContact) plays it like an IPOSE:
   o = the joint target (idle under it, carry layer after it) · u = seconds in · L(joint, axis, value, weight) eases one joint toward a value · contact at `at` (FASTP) · MotionFarm adds its acts here */
const XACT = {};
/* 🎒 3d-av1c (🕵 PC-READ): no fit while carrying — the Carry Book places the hands on the load (fit pulled 'back' strap hands up to the mouth) */
/* ✋ 3d-av1b (🕵 PC-HAND): built-in wind-up / swing acts keep their own arcs on the Tripo body (the fit pulled the wind-up hand onto the small head + the other into the belly) — touch acts (peer · nod · use · pickup · bubble · balloon) keep the fit */
const NOFIT = {slash: 1, draw: 1, throw: 1, relight: 1, tagged: 1, 'throw.ball': 1, 'throw.waterballoon': 1, 'throw.dart': 1};
function addAct(name, d){ XACT[name] = d; IPOSES[name] = d.len; ACT_AT[name] = d.at; FASTP[name] = 1; if(d.ease) EASE[name] = d.ease; return name; }
function targetI(A, p, t, o){ const u = t; const XA = XACT[p]; if(XA){ XA.fn(o, u, A, (n, i, v, w) => { if(w > 0) o[n][i] += (v - o[n][i]) * Math.min(1, w); }, bellW); return; }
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
  /* 🏷️ 3d-tg tag acts (Taglight tg-r0, pitch §3) — 3–5 beats, ONE contact each (ACT_AT) */
  const L = (n, i, v, w) => { if(w > 0) o[n][i] += (v - o[n][i]) * w; }, LL = (w, list) => { for(const [n, i, v] of list) L(n, i, v, w); };
  /* 🏹 draw: ready · nock (both hands meet in front) · PULL to the cheek (side stance) + tiny shiver hold · RELEASE 1.05 (string hand flies back) · settle */
  if(p === 'draw'){ const nk = bellW(u, 0.1, 0.4, 1.12, 1.42), pl = bellW(u, 0.38, 0.85, 1.03, 1.07), rl = bellW(u, 1.03, 1.1, 1.18, 1.45), hd = bellW(u, 0.85, 0.9, 1.0, 1.05);
    LL(nk, [['armL', 0, -1.45], ['armL', 2, -0.08], ['elbowL', 0, -0.08], ['wristL', 0, 0], ['armR', 0, -1.25], ['armR', 2, 0.1], ['elbowR', 0, -0.55], ['legL', 0, -0.22], ['legR', 0, 0.14], ['kneeL', 0, 0.14], ['kneeR', 0, 0.1], ['chest', 1, 0.3], ['head', 1, -0.3]]);
    LL(pl, [['armR', 0, 0.2], ['armR', 1, -0.8], ['armR', 2, 1.55], ['elbowR', 0, -2.0],   /* 🏹 3d-tg3 anchor at the cheek, elbow up + back */
      ['wristR', 0, 0.3], ['chest', 1, 0.45], ['head', 1, -0.45], ['chest', 0, -0.04]]);
    L('elbowR', 0, -2.2, bellW(u, 0.34, 0.52, 1.03, 1.07) * (1 - pl));   /* 🏹 3d-tg3 */
    const tg = bellW(u, 0.95, 1.02, 1.045, 1.07); o.armR[1] += 0.3 * tg; o.chest[1] += 0.12 * tg; o.armL[0] -= 0.04 * tg;   /* 🏹 3d-tg3 last TUG: shoulders open, hand 5 cm further back, aim held → RELEASE */
    o.armR[2] += Math.sin(u * 47) * 0.025 * hd; o.body[1] += DRAW_TURN * bellW(u, 0.08, 0.42, 1.22, 1.46);   /* 🏹 3d-tg3 side-on: the arrow line = where the kid faces */
    LL(rl, [['armR', 0, 0.3], ['armR', 2, 1.55], ['elbowR', 0, -0.95], ['wristR', 0, 0.45], ['armL', 0, -1.3], ['chest', 0, -0.07]]); }
  /* ⚾ throw: ready · WIND-UP (arm back over the shoulder, twist, step) · RELEASE 0.45 (whip across) · follow-through low · settle */
  if(p === 'throw'){ const wd = bellW(u, 0.04, 0.33, 0.4, 0.47), st = bellW(u, 0.4, 0.5, 0.66, 0.96);
    LL(wd, [['armR', 0, -2.3], ['armR', 2, 0.75], ['elbowR', 0, -1.75], ['wristR', 0, 0.5], ['chest', 1, 0.5], ['chest', 0, -0.12], ['head', 1, -0.4], ['armL', 0, -1.25], ['armL', 2, -0.3], ['elbowL', 0, -0.25], ['legL', 0, -0.35], ['kneeL', 0, 0.2], ['legR', 0, 0.22], ['kneeR', 0, 0.12]]);
    LL(st, [['armR', 0, -0.55], ['armR', 2, -0.3], ['elbowR', 0, -0.15], ['wristR', 0, -0.5], ['chest', 1, -0.45], ['chest', 0, 0.28], ['head', 1, 0.2], ['armL', 0, 0.35], ['armL', 2, -0.4], ['elbowL', 0, -0.5], ['legL', 0, -0.48], ['kneeL', 0, 0.38], ['legR', 0, 0.3], ['kneeR', 0, 0.22]]);
    o.body[0] += 0.08 * st; }
  /* 💡 tagged: ready · FLASH 0.15 (jolt back, arms fly out) · dim slump (knees go, head drops) + wobble · settle */
  if(p === 'tagged'){ const j = bellW(u, 0.1, 0.17, 0.28, 0.5), sl = bellW(u, 0.32, 0.62, 0.98, 1.2), wb = sl * Math.max(0, 1.15 - u);
    LL(j, [['chest', 0, -0.32], ['head', 0, -0.38], ['armL', 2, -1.15], ['armR', 2, 1.15], ['elbowL', 0, -0.25], ['elbowR', 0, -0.25], ['wristL', 0, -0.4], ['wristR', 0, -0.4], ['kneeL', 0, 0.12], ['kneeR', 0, 0.12]]);
    LL(sl, [['chest', 0, 0.36], ['head', 0, 0.34], ['neck', 0, 0.12], ['armL', 2, -0.04], ['armR', 2, 0.04], ['armL', 0, 0.12], ['armR', 0, 0.12], ['elbowL', 0, -0.12], ['elbowR', 0, -0.12], ['legL', 0, -0.32], ['legR', 0, -0.32], ['kneeL', 0, 0.62], ['kneeR', 0, 0.62], ['ankleL', 0, -0.3], ['ankleR', 0, -0.3]]);
    o.chest[2] += Math.sin(u * 9) * 0.14 * wb; o.head[2] -= Math.sin(u * 9 - 0.6) * 0.16 * wb; }
  /* ✨ relight: ready · CROUCH small (hug, head down) · GLOW BACK 0.62 (spring up, arms burst open) · stand · settle */
  if(p === 'relight'){ const cr = bellW(u, 0.04, 0.42, 0.56, 0.72), bu = bellW(u, 0.58, 0.7, 0.86, 1.3), d = target('crouch', 0, false);
    JNAMES.forEach(n => { for(let i = 0; i < 3; i++) o[n][i] += (d[n][i] - o[n][i]) * cr; });
    LL(cr, [['armL', 0, -1.25], ['armR', 0, -1.25], ['armL', 2, 0.25], ['armR', 2, -0.25], ['elbowL', 0, -1.6], ['elbowR', 0, -1.6], ['head', 0, 0.35]]);
    LL(bu, [['armR', 2, 2.3], ['armL', 2, -2.3], ['armR', 0, -0.25], ['armL', 0, -0.25], ['elbowL', 0, -0.15], ['elbowR', 0, -0.15], ['wristL', 2, 0.3], ['wristR', 2, -0.3], ['chest', 0, -0.2], ['head', 0, -0.3]]);
    o.air += Math.sin(clampU((u - 0.6) / 0.28) * Math.PI) * 0.07; }
  /* 📖 3d-tg2 story throws (law M26, Motion rules §131 · cards: Drive "3DKit — 3d-tg2 throw stories.md") — throw.<object>, plain 'throw' above never changes */
  /* ⚾ throw.ball — small paintball, 1 hand, far + fast: side-on, ball behind the ear · step + twist · WHIP in order hips → chest → arm → wrist, RELEASE 0.42 high · arm across, back foot through · nod */
  if(p === 'throw.ball'){ const rd = bellW(u, 0, 0.1, 0.3, 0.4), an = bellW(u, 0.08, 0.3, 0.35, 0.41),
      hp = bellW(u, 0.27, 0.34, 0.6, 0.92), ch = bellW(u, 0.3, 0.37, 0.6, 0.92), wh = bellW(u, 0.31, 0.37, 0.44, 0.52), fo = bellW(u, 0.43, 0.56, 0.72, 0.98);
    LL(rd, [['body', 1, 0.3], ['chest', 1, 0.3], ['head', 1, -0.5], ['armR', 0, -1.2], ['armR', 2, 1.3], ['elbowR', 0, -1.9], ['wristR', 0, 0.3], ['armL', 0, -0.9], ['legR', 0, 0.12], ['kneeR', 0, 0.2]]);
    LL(an, [['body', 1, 0.45], ['chest', 1, 0.6], ['chest', 0, -0.12], ['head', 1, -0.85], ['armR', 0, -0.75], ['armR', 1, 1.0], ['armR', 2, 1.6], ['elbowR', 0, -1.85], ['wristR', 0, 0.6],
      ['armL', 0, -1.55], ['armL', 2, -0.25], ['elbowL', 0, -0.1], ['legL', 0, -0.42], ['kneeL', 0, 0.18], ['legR', 0, 0.2], ['kneeR', 0, 0.32], ['ankleR', 0, 0.15]]);
    LL(hp, [['body', 1, -0.35], ['legL', 0, -0.4], ['kneeL', 0, 0.3]]);   /* 1 hips lead … */
    LL(ch, [['chest', 1, -0.5], ['chest', 0, 0.22], ['head', 1, 0.45], ['armL', 0, 0.2], ['armL', 2, -0.35], ['elbowL', 0, -0.7]]);   /* 2 … chest … */
    LL(wh, [['armR', 0, -3.0], ['armR', 1, 0], ['armR', 2, 0.22], ['elbowR', 0, -0.15], ['wristR', 0, -0.7]]);   /* 3 … arm high + wrist snap = release */
    LL(fo, [['armR', 0, -0.45], ['armR', 1, 0], ['armR', 2, -0.6], ['elbowR', 0, -0.35], ['wristR', 0, -0.45], ['chest', 0, 0.34], ['chest', 1, -0.55], ['head', 1, 0.5], ['head', 0, -0.12],
      ['legR', 0, -0.3], ['kneeR', 0, 0.45], ['ankleR', 0, 0.35], ['legL', 0, -0.35], ['kneeL', 0, 0.35]]);   /* arm across, back foot comes through on its toes */
    o.head[0] += Math.sin(clampU((u - 0.84) / 0.14) * Math.PI) * 0.12; }   /* settle: a quick happy nod */
  /* 🎈 throw.balloon — big + light, 2 hands, soft: held at the chest, elbows out · small knee dip · slow two-hand PUSH up-and-out, RELEASE 0.68 · arms stay up on the toes · float down */
  if(p === 'throw.balloon'){ const hd = bellW(u, -1, 0, 0.56, 0.74), dp = bellW(u, 0.1, 0.34, 0.42, 0.58), pu = bellW(u, 0.42, 0.7, 1.02, 1.5), lk = bellW(u, 0.6, 0.85, 1.25, 1.58);
    LL(hd, [['armL', 0, -0.55], ['armR', 0, -0.55], ['armL', 1, 0.9], ['armR', 1, -0.9], ['armL', 2, -0.7], ['armR', 2, 0.7], ['elbowL', 0, -1.6], ['elbowR', 0, -1.6], ['wristL', 0, 0.15], ['wristR', 0, 0.15], ['chest', 0, -0.05]]);
    LL(dp, [['kneeL', 0, 0.42], ['kneeR', 0, 0.42], ['legL', 0, -0.24], ['legR', 0, -0.24], ['ankleL', 0, -0.18], ['ankleR', 0, -0.18], ['chest', 0, 0.12], ['head', 0, 0.12],
      ['armL', 0, -0.48], ['armR', 0, -0.48]]);   /* gathering: the balloon sinks to the belly */
    LL(pu, [['armL', 0, -1.85], ['armR', 0, -1.85], ['armL', 1, 0], ['armR', 1, 0], ['armL', 2, -0.1], ['armR', 2, 0.1], ['elbowL', 0, -0.12], ['elbowR', 0, -0.12], ['wristL', 0, -0.55], ['wristR', 0, -0.55],
      ['chest', 0, -0.04], ['ankleL', 0, 0.3], ['ankleR', 0, 0.3]]);   /* slow push, fingers open, palms out */
    LL(lk, [['head', 0, -0.32], ['neck', 0, -0.08]]);   /* chin up, watching it float */
    o.air += pu * 0.035; }
  /* 💦 throw.waterballoon — wobbly water balloon, cradled in the palm, LOB so it drops + splashes (Taglight): cradle at the belly, other hand steadies · arm swings low + back, knees bend, step
     · swing forward + UP, open palm, NO wrist snap (it would burst), RELEASE 0.55 at the chest · arm keeps rising, on the toes, chin up watching the arc · hands to the cheeks — "splash!" */
  if(p === 'throw.waterballoon'){ const cd = bellW(u, -1, 0, 0.14, 0.3), bk = bellW(u, 0.12, 0.36, 0.4, 0.5), sw = bellW(u, 0.4, 0.5, 0.58, 0.68), fo = bellW(u, 0.55, 0.7, 0.86, 1.0), ck = bellW(u, 0.92, 1.05, 1.2, 1.38);
    LL(cd, [['armR', 0, -0.5], ['armR', 1, -0.35], ['armR', 2, 0.3], ['elbowR', 0, -1.45], ['wristR', 0, 0.25], ['armL', 0, -0.45], ['armL', 1, 0.5], ['armL', 2, -0.25], ['elbowL', 0, -1.75], ['wristL', 0, 0.3],
      ['head', 0, 0.22], ['chest', 0, 0.06]]);   /* careful: both hands, eyes on it */
    LL(bk, [['armR', 0, 0.85], ['armR', 1, 0], ['armR', 2, 0.22], ['elbowR', 0, -0.35], ['wristR', 0, 0.45], ['armL', 0, -1.3], ['armL', 1, 0], ['armL', 2, -0.2], ['elbowL', 0, -0.15],
      ['chest', 1, 0.25], ['chest', 0, 0.12], ['head', 1, -0.25], ['legL', 0, -0.32], ['kneeL', 0, 0.25], ['legR', 0, 0.1], ['kneeR', 0, 0.38], ['ankleR', 0, -0.12]]);
    LL(sw, [['armR', 0, -1.55], ['armR', 2, 0.15], ['elbowR', 0, -0.25], ['wristR', 0, 0.2], ['chest', 1, -0.12], ['chest', 0, -0.02], ['head', 1, 0], ['head', 0, -0.1], ['armL', 0, -0.4],
      ['legL', 0, -0.3], ['kneeL', 0, 0.12], ['kneeR', 0, 0.1]]);   /* swing up, open palm — no snap */
    LL(fo, [['armR', 0, -2.35], ['armR', 2, 0.25], ['elbowR', 0, -0.15], ['wristR', 0, 0.1], ['head', 0, -0.32], ['neck', 0, -0.08], ['chest', 0, -0.08], ['armL', 0, -0.2], ['armL', 2, -0.35],
      ['ankleL', 0, 0.25], ['ankleR', 0, 0.3]]);   /* arm keeps rising, chin up on the arc */
    LL(ck, [['armL', 0, -0.75], ['armR', 0, -0.75], ['armL', 1, 0.6], ['armR', 1, -0.6], ['armL', 2, -0.3], ['armR', 2, 0.3], ['elbowL', 0, -2.35], ['elbowR', 0, -2.35], ['head', 0, 0], ['head', 2, 0.1]]);   /* hands to the cheeks */
    o.air += fo * 0.025; }
  /* 🎯 throw.dart — tiny foam dart, pinch, AIMED: square on, dart at the eye-line, elbow up + STILL · tiny forearm pull · FLICK forearm + wrist, RELEASE 0.30, shoulder + body still · hand points, aim held · down */
  if(p === 'throw.dart'){ const rd = bellW(u, -1, 0.1, 0.6, 0.78), pb = bellW(u, 0.1, 0.22, 0.24, 0.29), fl = bellW(u, 0.23, 0.29, 0.58, 0.76);
    LL(rd, [['armR', 0, -1.7], ['armR', 1, -0.25], ['armR', 2, 0.42], ['elbowR', 0, -1.95], ['wristR', 0, 0.2], ['head', 2, 0.1], ['head', 0, 0.04], ['armL', 2, -0.35], ['elbowL', 0, -0.6]]);
    if(A && A.tri) LL(rd, [['armR', 2, 0.55], ['armR', 0, -1.7], ['armR', 1, 0.1]]);   /* 🧍 3d-av1b (🕵 PC-HAND): the slim Tripo arm sits closer to the small head → dart hand out beside the eye, not on the cheek */
    LL(pb, [['elbowR', 0, A && A.tri ? -2.0 : -2.3], ['wristR', 0, 0.55]]);   /* tiny pull back: forearm only */
    LL(fl, [['elbowR', 0, -0.55], ['wristR', 0, -0.45]]);   /* flick … then the aim is HELD */
    o.head[0] += Math.sin(clampU((u - 0.62) / 0.14) * Math.PI) * 0.08; }   /* small nod */
  /* 🫧 throw.bubble — glow bubble on the open palm, GENTLE: palm up, chin down · soft breath in (chest lifts) · palm lift + a blow, NO snap, RELEASE 0.55 · hand stays open, eyes follow it up · happy wobble */
  if(p === 'throw.bubble'){ const pm = bellW(u, -1, 0.12, 0.95, 1.2), br = bellW(u, 0.12, 0.38, 0.44, 0.56), bl = bellW(u, 0.44, 0.56, 0.62, 0.78), lf = bellW(u, 0.48, 0.7, 0.95, 1.25), wb = bellW(u, 0.95, 1.05, 1.2, 1.38);
    LL(pm, [['armR', 0, -0.75], ['armR', 1, -0.3], ['armR', 2, 0.12], ['elbowR', 0, -1.3], ['wristR', 0, 0.3], ['head', 0, 0.25]]);
    LL(br, [['chest', 0, -0.1], ['neck', 0, -0.04], ['head', 0, 0.12], ['armL', 2, -0.22], ['armR', 2, 0.2]]);   /* breath in: shoulders up a little */
    LL(bl, [['chest', 0, 0.08], ['neck', 0, 0.12], ['head', 0, 0.12]]);   /* the blow: head + chest push forward a touch */
    LL(lf, [['armR', 0, -1.35], ['elbowR', 0, -0.85], ['wristR', 0, 0.15], ['head', 0, -0.38], ['neck', 0, -0.06]]);   /* palm lifts + stays open, eyes go up */
    o.chest[2] += Math.sin(u * 14) * 0.09 * wb; o.head[2] += Math.sin(u * 14 - 0.5) * 0.1 * wb; }
  return o; }
const clampU = v => v < 0 ? 0 : v > 1 ? 1 : v;
/* 🎬 3d-pb (🎬 mo-41 beat map): a flat 2D Acting pose → the 3D rig target, every frame. 2D 'fwd' = toward the facing side → sagittal turns:
   armR.x = −armR · armL.x = +armL · elbowR.x = −elbowR · elbowL.x = +elbowL · legL.x = −legL · legR.x = +legR · knee.x = +knee · ankle.x = −foot · wrist like its arm
   bend → chest pitch · rot / rotFull → whole-body pitch · hipYaw / chestYaw / headYaw → y turns · dy < 0 (up) → air (1 unit ≈ 1/60 of the body). sx / sy · holdRot · atk / lfront / grip: not on the 3D rig yet */
const FLAT_K = ['armR', 'armL', 'elbowR', 'elbowL', 'wristR', 'wristL', 'legL', 'legR', 'kneeL', 'kneeR', 'footL', 'footR', 'bend', 'rot', 'rotFull', 'hipYaw', 'chestYaw', 'headYaw', 'dy'];
function flatPose(P, adv){ const o = target('idle', 0, !!adv), v = k => +(P && P[k]) || 0;
  o.armR[0] = -v('armR'); o.armL[0] = v('armL'); o.elbowR[0] = -v('elbowR'); o.elbowL[0] = v('elbowL'); o.wristR[0] = -v('wristR'); o.wristL[0] = v('wristL');
  o.legL[0] = -v('legL'); o.legR[0] = v('legR'); o.kneeL[0] = v('kneeL'); o.kneeR[0] = v('kneeR'); o.ankleL[0] = -v('footL'); o.ankleR[0] = -v('footR');
  o.chest[0] = v('bend'); o.body[0] = v('rot') + v('rotFull'); o.body[1] = v('hipYaw'); o.chest[1] = v('chestYaw'); o.head[1] = v('headYaw'); o.head[0] = 0;
  o.air = Math.max(0, -v('dy')) / 60 * 0.75; return o; }
/* CH.playBeats(A, run | actKey, opt) — play a 🎬 2D beat act on the 3D rig: run = Acting.play(who, key, {t0: 0, …}) (or give the act key + opt.who; needs AvatarActing on the page)
   the run fires its own onContact / onBeat (opt.onContact … passed to Acting.play) · opt.onEnd · returns the run or null */
function playBeats(A, run, opt){ opt = opt || {}; if(typeof run === 'string'){ if(!window.Acting || !Acting.act(run)) return null; run = Acting.play(opt.who || {name: '', av: {}}, run, Object.assign({t0: 0}, opt)); }
  if(!run || typeof run.at !== 'function') return null;
  A.once = {p: 'flat', t: 0, len: (run.total || 400) / 1000 + 0.05, run, fn: null, at: 0, end: opt.onEnd || null, fired: true}; return run; }
/* 🐎 3d-rd ride layer (📖 "3DKit — 3d-tg3 … 3d-rd ride story.md"): legs astride a barrel `wide` m from the middle (thighs open round it, knees bent, shins down the sides, toes up) ·
   the seat bobs with the gait, the body follows a beat late, the head stays steady · acts keep the legs astride and turn the CHEST (not the hips) · hands give a little on the reins */
const RIDE_GAITS = {stand: [0, 0, 0], walk: [1.7, 0.012, 0.03], trot: [2.7, 0.03, 0.05], gallop: [1.9, 0.05, 0.12]};   /* [steps a second, seat bob m, body rock rad] */
const RIDE0 = {wide: 0.17, gait: 'trot', speed: 1};
function ride(A, opt){ A.ride = opt ? Object.assign({}, RIDE0, opt) : null; return A.ride; }
function rideLayer0(A, o, p, t){ const R = A.ride || RIDE0, G = RIDE_GAITS[R.gait] || RIDE_GAITS.trot, sp = R.speed == null ? 1 : R.speed, ph = t * G[0] * Math.PI * 2;
  const bob = R.gait === 'trot' ? Math.abs(Math.sin(ph)) : 0.5 + 0.5 * Math.sin(ph), late = Math.sin(ph - 0.9);
  const a = Math.min(1.15, Math.asin(Math.min(0.95, Math.max(0, (R.wide - RIG.legX + 0.035) / RIG.thigh))));   /* how far the thighs open round the barrel */
  o.seat = o.rideSeat = true; o.air = G[1] * sp * bob;
  o.legL[0] = o.legR[0] = -0.5; o.legL[1] = o.legR[1] = 0; o.legL[2] = -a; o.legR[2] = a;
  o.kneeL[0] = o.kneeR[0] = 1.2 + late * 0.08 * sp; o.kneeL[2] = a * 0.75; o.kneeR[2] = -a * 0.75;   /* shins hang down the barrel sides (measured: ankle 0.18 out) */ o.ankleL[0] = o.ankleR[0] = -0.3; o.footL[0] = o.footR[0] = -0.25;
  if(o.body[1]){ o.chest[1] += o.body[1]; o.body[1] = 0; }   /* acts turn the top half — the hips stay square on the saddle */
  o.body[0] = (R.gait === 'gallop' ? 0.16 : 0.06) + late * G[2] * sp; o.chest[0] += 0.03 - late * G[2] * 0.5 * sp; o.head[0] -= late * G[2] * 0.6 * sp;   /* body a beat late, head steady */
  if(p === 'ride'){ o.armL[0] += late * 0.06 * sp; o.armR[0] += late * 0.06 * sp; } }   /* hands give on the reins */
function targetA3(A, p, t){ if(p === 'flat' && A.once && A.once.run){ const f = A.once.run.at((A.once.run.t0 || 0) + t); return flatPose(f && f.pose, !!card(A, 'off')); }
  const oc = card(A, 'off'), mc = card(A, 'main'), adv = !!oc || A.L.off !== 'none', ip = IPOSES[p], o = p === 'kick' ? kickTarget(t, adv) : target(ip ? 'idle' : p, t, adv, !ip && !!A.tri);   /* 🕵 3d-av5b: acts keep the old bent base (their follow-through blends from it — a straight base dropped the slash / throw fist into the crotch) */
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
  if(A.ride || p === 'ride') rideLayer(A, o, p, t);
  if(p !== 'sit' && p !== 'crouch') carryLayer(A, o, p, t);   /* 🤝 3d-i1 carry layer → 🎒 3d-cr2 Carry Book (type arms + body + 💫 gimmick) */
  return o; }
const _w = new T.Vector3(), _eq = new T.Euler(), QE_ARMS = {armL: 1, armR: 1}, _qa = new T.Quaternion(), _qb = new T.Quaternion(), _qd = new T.Quaternion(), _va = new T.Vector3(), _vb = new T.Vector3();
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
/* 🏹 3d-tg3 bowTick — the bow in the left fist stays upright in ROOT space (limbs up, back to the target, top a touch forward = ready), sways a little with the bow arm,
   lies forward on the ground for sit, leans forward for crouch · 'draw': upright + canted · the string's nock follows the RIGHT hand from the nock beat to RELEASE (1.05), then snaps + quivers ·
   the light-arrow pops into the right hand, rides the string, points nock → grip, gone at release (the game flies its own from CH.arrowFrom) */
const _bq = new T.Quaternion(), _be = new T.Euler(), _bv = new T.Vector3(), _bw = new T.Vector3(), _by = new T.Vector3(0, 1, 0), _bt = new T.Vector3(), _bb = new T.Vector3();
function bowSeg(sg, a, b){ _bv.subVectors(b, a); const l = _bv.length(); sg.g.position.copy(a); sg.g.scale.set(1, Math.max(l, 1e-4), 1); sg.g.quaternion.setFromUnitVectors(_by, _bv.multiplyScalar(1 / Math.max(l, 1e-4))); }
function bowTick(A, p, e, dt){ const B = A.bow, g = A.sw, O = A.once, u = O && O.p === 'draw' ? O.t * IPOSES.draw / O.len : -1;
  const dw = u < 0 ? 0 : bellW(u, 0.05, 0.3, 1.3, 1.48);
  let x = 0.14 + A.J.armL.rotation.x * 0.35, y = 0, z = 0;
  if(p === 'sit'){ x = Math.PI / 2; y = 0.45; } else if(p === 'crouch'){ x = 0.85; y = 0.4; }   /* lies forward + out beside the left hip / leans out past the knee (G6) */
  x += (0.02 - x) * dw; y -= y * dw; z += 0.16 * dw;   /* draw: straight up, top canted to the right */
  A.root.getWorldQuaternion(_bq); _bq.multiply(_qa.setFromEuler(_be.set(x, y, z, 'YXZ')));
  g.parent.getWorldQuaternion(_qb); _qb.invert().multiply(_bq); g.quaternion.slerp(_qb, dw > 0 ? 1 - Math.exp(-dt * 24) : e); g.position.lerp(A.grip.p, e);
  g.updateMatrixWorld(true);
  const pw = u < 0 || u >= 1.05 ? 0 : SS(0.33, 0.43, u);
  if(B.pulled && !pw){ B.snap = 0.28; } B.pulled = pw > 0;
  A.J.handR.getWorldPosition(_bw); g.worldToLocal(_bw);
  B.nock.set(0, 0, BOW.tipZ).lerp(_bw, pw);
  if(B.snap > 0){ B.snap -= dt; B.nock.z += Math.sin(B.snap * 70) * 0.03 * Math.max(0, B.snap / 0.28); }   /* twang */
  _bt.set(0, BOW.tipY, BOW.tipZ); _bb.set(0, -BOW.tipY, BOW.tipZ); bowSeg(B.s1, _bt, B.nock); bowSeg(B.s2, _bb, B.nock);
  const show = u >= 0.08 && u < 1.05, ar = B.arrow.g; ar.visible = show;
  if(show){ const on = SS(0.3, 0.42, u);   /* in the right hand pointing ahead → nocked on the string, pointing through the grip */
    A.root.getWorldDirection(_bv); g.getWorldQuaternion(_bq); _bv.applyQuaternion(_bq.invert());
    B.dir.copy(_bv).lerp(_bt.set(0, 0, 0).sub(B.nock).normalize(), on).normalize();
    ar.position.copy(on < 1 ? _bw.clone().lerp(B.nock, on) : B.nock); ar.quaternion.setFromUnitVectors(_by, B.dir); ar.scale.setScalar(SS(0.08, 0.16, u));
    B.dirW.copy(B.dir).transformDirection(g.matrixWorld); } }
/* CH.arrowFrom(A, v3, d3) → v3 = where the arrow leaves (the bow grip, world) · d3 = its flight direction (nock → grip at release; no bow = right palm + facing) */
function arrowFrom(A, v, d){ v = v || new T.Vector3(); A.root.updateMatrixWorld(true);
  if(A.bow && A.sw && A.held.main){ A.sw.getWorldPosition(v); if(d){ if(A.bow.dirW.lengthSq() > 0.5) d.copy(A.bow.dirW); else A.root.getWorldDirection(d); } }
  else { A.J.handR.getWorldPosition(v); if(d) A.root.getWorldDirection(d); } return v; }
/* poseAvatar(A, pose, t, dt) — call every frame: joints ease to the pose · feet on the ground · held items aim · 🏮 hangs · 🧣 sways · 😊 blinks · 🔵 dots follow */
function poseAvatar(A, p, t, dt){ if(A.lod) lodCheck(A);   /* 👥 3d-lod */
  if(A.once){ const O = A.once; O.t += dt; if(O.fn && !O.fired && O.t >= O.at){ O.fired = true; try { O.fn(); } catch(e){ console.warn('act contact', e); } }   /* 3d-i1: contact beat */
    if(O.faces){ while(O.faces.length && O.t >= O.faces[0][0]) setFace(A.F, O.faces.shift()[1]); }   /* 📖 3d-tg2 the story's face */
    if(O.t >= O.len){ A.once = null; if(O.faces) setFace(A.F, A.mood || 'happy'); if(O.end) try { O.end(); } catch(e){ console.warn('act end', e); } } else { p = O.p; t = O.t; } }
  const o = targetA3(A, p, t), idl = IDK && A.idle && p === 'idle'; if(A.L.age === 'elder' && !idl) elderPose(o, p); if(idl) IDK.apply(A, o, t);   /* 🧍 3d-idle1: the idle's own stance (its own stoop for elders) */ if(A.tri && !idl && A.fit !== false && !NOFIT[p] && !TRI_FREE[p] && !A.carry && !(XACT[p] && XACT[p].fit === false)) triFit(A, o);   /* 🧍 3d-av1b: hands find the Tripo head / chest (a styled idle solves its own hands on the Tripo mesh → no triFit) */ const k = 1 - Math.exp(-dt * (EASE[p] || (p === 'flat' ? 30 : p === 'kick' || FASTP[p] ? 22 : p === 'slash' ? 26 : 14)));
  if(A.face){ if(p === 'walk' || p === 'run') A.face = null; else { const F = A.face; F.t += dt;   /* 🤝 3d-i1 face: head first, then the body (≈ 5.5 rad/s after 0.12 s) */
    const want = F.x != null ? Math.atan2(F.x - A.root.position.x, F.z - A.root.position.z) : F.yaw, d = Math.atan2(Math.sin(want - A.root.rotation.y), Math.cos(want - A.root.rotation.y));
    o.head[1] -= Math.max(-0.7, Math.min(0.7, d)) * 0.8; if(F.t > 0.12) A.root.rotation.y += Math.sign(d) * Math.min(Math.abs(d), 5.5 * dt);
    if(Math.abs(d) < 0.03 && F.t > 0.3 && !F.hold) A.face = null; } }
  const qe = o.qe || (A.qeT > 0 ? QE_ARMS : null); if(o.qe) A.qeT = 0.8; else if(A.qeT > 0) A.qeT -= dt;   /* …and for 0.8 s after, so the next pose leaves the idle the short way */
  JNAMES.forEach(n => { const r = A.J[n].rotation, g = o[n]; if(qe && qe[n]){ _qa.setFromEuler(_eq.set(g[0], -g[1], -g[2], 'XYZ')); A.J[n].quaternion.slerp(_qa, k); return; } r.x += (g[0] - r.x) * k; r.y += (-g[1] - r.y) * k; r.z += (-g[2] - r.z) * k; });   /* 🧍 3d-idle1: o.qe = joints eased as quaternions (idle hands near the head pass the Euler gimbal) */
  { const hp = A.J.hip.position, sh = o.shift, hy = (A.rig || RIG0).hipY; if(sh || hp.x || hp.z || hp.y !== hy){ const ks = sh ? k : Math.min(1, k * 1.5); hp.x += ((sh ? sh[0] : 0) - hp.x) * ks; hp.z += ((sh ? sh[2] : 0) - hp.z) * ks; hp.y += (hy + (sh ? sh[1] : 0) - hp.y) * ks; if(Math.abs(hp.x) < 1e-5 && Math.abs(hp.z) < 1e-5 && Math.abs(hp.y - hy) < 1e-5){ hp.x = hp.z = 0; hp.y = hy; } } }   /* 🧍 3d-idle1: o.shift = pelvis over the standing leg (eases back to 0 in every other pose) */   /* 3d-a3b: tables are written for the old sides → y / z mirrored here */
  A.root.position.y = 0; A.root.updateMatrixWorld(true); const s = A.root.scale.y, inv = A.root.parent ? A.root.parent.matrixWorld.clone().invert() : null;
  const wy = obj => { obj.getWorldPosition(_w); if(inv) _w.applyMatrix4(inv); return _w.y; };
  let low = 9; for(const S2 of ['L', 'R']){ low = Math.min(low, wy(A.J['ankle' + S2]) - (0.09 - ANK_D) * s, wy(A.J['foot' + S2]) - 0.065 * s); }
  if(o.rideSeat) low = wy(A.J.hip) - 0.075 * s;   /* 🐎 3d-rd: on the saddle only the seat counts (the legs hang below it) */
  else if(o.seat) low = Math.min(low, wy(A.J.hip) - 0.075 * s);
  if(A.footY && !o.rideSeat && !o.seat) low += A.footY - (A.shoeT || 0);   /* 👟 3d-av2: a shoe sole lifts the Tripo body */   /* 🧍 3d-av1: Tripo soles sit lower / higher than the chibi foot */
  const base = A.baseY || 0, gk = 1 - Math.exp(-dt * 40); A.gY = (A.gY === undefined ? base - low : Math.max(base - low, A.gY + (base - low - A.gY) * gk));   /* 🦶 3d-av1b (🕵 PC-FOOT): never under the floor, fast settle (was eased with the joints = double lag → 4–5 cm dip / lift in pickup) */
  A.root.position.y = A.gY + o.air * s; A.root.updateMatrixWorld(true);
  const e = 1 - Math.exp(-dt * 10);
  if(A.sw){ const gs = A.sw.userData.gs;
    if(A.held.main && A.bow) bowTick(A, p, e, dt);
    else if(A.held.main){ if(gs && gs.base) A.sw.quaternion.copy(gs.base); aimItem(A, A.sw, A.grip, p, e, AIM_MAIN);   /* 🔗 3d-isp: aim the un-sprung pose, keep it, then the grip spring on top */
      if(gs) gs.base = A.sw.quaternion.clone(); gripSpring(A, A.sw, A.grip && A.grip.card, dt); }
    else { if(gs){ A.sw.userData.gs = null; A.sw.scale.set(1, 1, 1); } A.sw.position.lerp(A.dropAt, e); A.sw.quaternion.slerp(DROP_Q, e); } }
  if(A.ow && A.gripOff && A.gripOff.card.hold !== 'hang') aimItem(A, A.ow, A.gripOff, p, e, null);
  carryTick(A, p, dt);   /* 🎒 3d-cr2: the carried thing sits where its TYPE says, pushed clear of the body from the live joints (was: always on the right palm) */
  if(A.drop){ const D = A.drop; D.t += dt; D.obj.position.lerp(D.to, 1 - Math.exp(-dt * 12)); if(D.q) D.obj.quaternion.slerp(D.q, 1 - Math.exp(-dt * 12)); if(D.t > 0.5){ D.obj.position.copy(D.to); A.drop = null; } }
  const pr = A.parts;
  if(pr.lantern){ pr.lantern.parent.getWorldQuaternion(_qa); pr.lantern.quaternion.copy(_qa.invert());   /* G7: hangs world-down */
    pr.lantern.rotateX(Math.sin(t * 1.7) * 0.12); pr.lantern.rotateZ(Math.sin(t * 1.3) * 0.1); }
  if(pr.scarf) pr.scarf.rotation.z = Math.sin(t * 2.6) * 0.18;
  if(!A.lodOn){ swingHair(A, dt);   /* 🌬️ h1s · 👥 3d-lod: far = no hair / item / cloth springs, no blink */
  { const fl = (A.root.parent ? A.root.parent.matrixWorld.elements[13] : 0) + (A.baseY || 0) + 0.02; for(const sl in A.gear){ const it = A.gear[sl]; if(it && it.spring) springStep(it.spring, dt, A.springOff, fl); } }   /* 🔗 3d-isp items */
  clothStep(A, dt);   /* 🧵 h1b+ skirt cloth */
  A.blink -= dt; A.F.t.offset.x = A.blink < 0 ? 0.5 : 0; if(A.blink < -0.12) A.blink = 2 + Math.random() * 3; }
  dimStep(A, dt);   /* 🌑 3d-tg */
  if(A.mk && A.mk.visible){ const pa = A.lines.geometry.attributes.position, ri = A.root.matrixWorld.clone().invert();
    JNAMES.forEach(n => { A.J[n].getWorldPosition(_w); _w.applyMatrix4(ri); A.dots[n].position.copy(_w); });
    PAIRS.forEach(([a, b], i) => { pa.setXYZ(i * 2, ...A.dots[a].position.toArray()); pa.setXYZ(i * 2 + 1, ...A.dots[b].position.toArray()); }); pa.needsUpdate = true; } }
/* 🌑 3d-tg dim(A, on, opt): a tagged avatar goes grey + dark (Taglight tg-r0) · on = true | false | seconds (then back by itself) · opt.flash = a ⚡ white flash first (~0.15 s)
   · 0.25 s fade · its own twin of the rig material (same program, own uDim) only while dimmed · face goes grey too · A.dimV = now (−1 flash … 0 … 1 dim) */
function dim(A, on, opt){ opt = opt || {}; A.dimTo = on ? 1 : 0; A.dimLeft = typeof on === 'number' ? on : 0; if(opt.flash) { A.dimV = -1; A.dimFl = 0.15; } if(A.dimV === undefined) A.dimV = 0; return A; }
function dimStep(A, dt){ if(A.dimV === undefined || (!A.dimV && !A.dimTo && !A.dimOn)) return;
  if(A.dimFl > 0) A.dimFl -= dt; else { if(A.dimLeft > 0 && (A.dimLeft -= dt) <= 0){ A.dimLeft = 0; A.dimTo = 0; }
    const d = A.dimTo - A.dimV, st = dt / 0.25; A.dimV = Math.abs(d) <= st ? A.dimTo : A.dimV + Math.sign(d) * st; }
  const on = A.dimV !== 0; if(on && !A.dimM){ A.dimM = BAKE_M.clone(); A.dimM.uniforms = Object.assign({}, BAKE_M.uniforms, {uDim: {value: 0}}); }
  if(A.dimM) A.dimM.uniforms.uDim.value = A.dimV;
  if(on || A.dimOn) A.root.traverse(m => { if(!m.material) return;
    if(m.material === (on ? BAKE_M : A.dimM)) m.material = on ? A.dimM : BAKE_M;
    else if(m.isSprite){ const u = m.userData; if(u.op0 === undefined) u.op0 = m.material.opacity; m.material.opacity = u.op0 * (1 - 0.85 * Math.max(0, A.dimV)); }   /* 🏮 3d-fx glows (lantern · light-arrow) fade while dimmed, flash leaves them */
    else if(m.material.map === A.F.t){ const g = A.dimV > 0 ? 1 - A.dimV * 0.45 : 1; m.material.color.setRGB(g * (1 - Math.max(0, A.dimV) * 0.12), g * (1 - Math.max(0, A.dimV) * 0.08), g); } });
  A.dimOn = on; }
/* act(A, pose, sec, onContact, at, onEnd) — play one pose for sec seconds, then back to whatever the game asks (3d-i1: onContact fires once at `at` s · onEnd when it ends) */
function act(A, p, sec, fn, at, end){ const sc = sec && IPOSES[p] ? sec / IPOSES[p] : 1, R = p.startsWith('throw.') ? THROWS[p.slice(6)] : null;
  if(A.once && A.once.faces) setFace(A.F, A.mood || 'happy');
  A.once = {p, t: 0, len: sec || IPOSES[p] || (p === 'kick' ? 1.7 : p === 'jump' ? 1.6 : 1.2), fn: fn || null, at: at != null ? at : FASTP[p] ? ACT_AT[p] * sc : 0, end: end || null, fired: false,
    faces: (R && R.face || XACT[p] && XACT[p].face) && A.F ? (R ? R.face : XACT[p].face).map(([t, m]) => [t * sc, m]) : null}; }
/* 📖 3d-tg2 CH.throwFrom(A, kind, v3) → v3 = where the thing leaves the hand (world): the right palm, or between both palms for 'both' */
const _ta = new T.Vector3();
function throwFrom(A, kind, v){ v = v || new T.Vector3(); const R = THROWS[kind]; A.root.updateMatrixWorld(true); A.J.handR.getWorldPosition(v);
  if(R && R.hand === 'both'){ A.J.handL.getWorldPosition(_ta); v.add(_ta).multiplyScalar(0.5); } return v; }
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
      act(A, 'pickup', IPOSES.pickup, () => { const ob = th.obj; th.carried = true; I.y0 = ob.position.y; carryBegin(A, ob, th); TH.carry = th;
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
    act(A, 'putdown', IPOSES.putdown, () => { A.carry = null; A.drop = {obj: ob, to, t: 0, q: new T.Quaternion().setFromEuler(new T.Euler(0, A.root.rotation.y, 0)).multiply(C.q0)}; K.sound && K.sound('tap'); }, 0.55, () => { C.th.carried = false; carryEnd(A, C); { const cd = CARRY_BOOK[C.type]; if(cd && cd.drop) A.after = {k: cd.drop, u: 0, side: C.side}; } TH.carry = null; if(A.stowed && A.sw){ A.sw.visible = true; A.stowed = false; }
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
/* ================= 🎒 3d-cr2 CARRY BOOK (🧊 3DKit chat, 2026-12-06, Aowu 07:08 + 07:37 "ok") — Drive `3D Carry Book.md` + `3D Grip Guide.md` G6b
   every picked-up thing carries by its TYPE (14 types) — anchor · arms · body · 💫 an alive gimmick — and NEVER goes through the body:
   carrySolve() pushes it out along the type's direction until it is ≥ 3 cm off the body (or just resting on it: head · shoulder · hip · back), every frame, from the live joints.
   CH.CARRY (the 15 cards) · CH.carryOf(obj, thing) (tag → name words → G6b size rule) · CH.carryGimmick(A) · CH.carrySpeed(A) (walk speed × for heavy / careful) · CH.carryGap(A) (cm, tests)
   K.things.add(obj, {kind: 'pick', carry: 'sack'}) or obj.userData.carry = 'sack' picks the type; untagged → words in the label / name, then size. Pure math (no three.js) = carryBody / carrySolve → CI tests/threechibi-carry.test.mjs */
const CARRY_BOOK = {
  box:     {n: 'C1', name: '📦 Box',          at: 'front', y: 0.62, dir: [0, 0, 1],  arms: 'two',    gim: 'peek',    pick: 'lift',  step: 0.9},
  sack:    {n: 'C2', name: '🌾 Sack',         at: 'sack',  y: 0.62, tilt: -1.1, dir: [0, 0, -1], arms: 'sack',   gim: 'pat',     pick: 'heave', drop: 'wipe', rest: 1, lean: 0.12, step: 0.85},
  head:    {n: 'C3', name: '🧺 On the head',  at: 'head',  dir: [0, 1, 0],          arms: 'free',   gim: 'steady',  rest: 1, step: 0.95},
  pole:    {n: 'C4', name: '🎋 Shoulder pole', at: 'pole', rod: 1, dir: [-1, 0, 0],         arms: 'pole',   gim: 'shrug',   rest: 1, bounce: 0.03, step: 0.9},
  hang:    {n: 'C5', name: '🪣 One hand',     at: 'hand',  dir: [-1, 0, 0],         arms: 'hang',   gim: 'slosh',   drop: 'shake', lz: 0.12},
  hip:     {n: 'C6', name: '🏺 On the hip',   at: 'hip',   y: 0.5, dir: [1, 0, 0],  arms: 'hip',    gim: 'hitch',   rest: 1, hz: 0.1},
  back:    {n: 'C7', name: '🪵 On the back',  at: 'back',  y: 0.64, dir: [0, 0, -1], arms: 'straps', gim: 'hitch',  rest: 1, lean: 0.14, step: 0.9},
  under:   {n: 'C8', name: '⚽ Under the arm', at: 'under', y: 0.58, dir: [-0.55, 0, 0.84], arms: 'under', gim: 'spin'},
  palm:    {n: 'C9', name: '🥭 In the palm',  at: 'palm',                           arms: 'palm',   gim: 'toss'},
  hug:     {n: 'C10', name: '📘 Hug to chest', at: 'front', y: 0.66, dir: [0, 0, 1], arms: 'hug',   gim: 'squeeze'},
  pet:     {n: 'C11', name: '🐾 Living thing', at: 'front', y: 0.58, dir: [0, 0, 1], arms: 'cradle', gim: 'nuzzle', step: 0.9},
  long:    {n: 'C12', name: '🎋 Long thing',   at: 'pole', rod: 1, dir: [-1, 0, 0],          arms: 'pole',   gim: 'duck',   rest: 1, tilt: 0.3, step: 0.9},
  careful: {n: 'C13', name: '🍲 Careful thing', at: 'front', y: 0.55, dir: [0, 0, 1], arms: 'two',   gim: 'wobble', step: 0.6},
  heavy:   {n: 'C14', name: '🪨 Too heavy',    at: 'ground', dir: [0, 0, 1],         arms: 'push',   gim: 'strain', drop: 'wipe', lean: 0.3, step: 0.45},
  basket:  {n: 'C15', name: '🧺 Basket by the rim', at: 'front', y: 0.5, dir: [0, 0, 1], arms: 'rim', gim: 'peek', pick: 'lift', step: 0.9}};   /* 🧊 3d-pr22 (🎬 mo-52 ask): a handled basket (fm-basket1) held low in front, both hands ON the rim at the sides — the box card left the hands beside it */
const CARRY_GAP = 0.03, CARRY_REST = 0.004, CARRY_GIM = 1.2, CARRY_EVERY = 8;
/* words in a thing's label / name → type (whole words; a game's own tag always wins) */
const CARRY_WORDS = {box: 'crate chest parcel gift box package', sack: 'sack rice flour sandbag charcoal net', head: 'basket tray laundry', pole: 'pole', hang: 'bucket pail can kettle bag lantern', hip: 'jar jug pitcher',
  back: 'bundle firewood backpack mat quiver', under: 'ball melon watermelon', palm: 'mango coconut egg key coin seed shell fruit apple balloon', hug: 'book letter pillow plush plushie teddy flowers bouquet',
  pet: 'pet pudding chick kitten puppy baby', long: 'bamboo oar broom plank rod ladder stick', careful: 'soup cake potion candle bowl tray-of', heavy: 'boulder rock log barrel cart statue'};
const CARRY_WORD = {}; for(const k in CARRY_WORDS) for(const w of CARRY_WORDS[k].split(' ')) CARRY_WORD[w] = k;
/* size → type (G6b): e = [x, y, z] FULL sizes in metres */
function carryBySize(e, heavy){ const s = e.slice().sort((a, b) => b - a), L = s[0], m = s[1];
  if(heavy) return 'heavy'; if(L > 0.5 && L >= 3 * m) return 'long'; if(L > 0.9) return 'heavy'; if(L <= 0.28) return 'palm'; return 'box'; }
function carryOfName(tag, words, e, heavy){ if(CARRY_BOOK[tag]) return tag;
  for(const w of String(words || '').toLowerCase().split(/[^a-z]+/)) if(CARRY_WORD[w]) return CARRY_WORD[w];
  return carryBySize(e, heavy); }
/* ---- pure body model + solver (root space, metres of the rig — no three.js) ----
   B = {hip, neck: [x,y,z], RT (torso radius), hc: head centre, hr: head radii [x,y,z], legs: [[a, b], [a, b]] (hip → knee), arm: {R, L} shoulders, hand: {R, L}} */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function segGap(p, a, b, r, rb){ const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))), q = [a[0] + ab[0] * t, a[1] + ab[1] * t, a[2] + ab[2] * t], d = sub(p, q), L = Math.sqrt(dot(d, d));
  if(rb && d[2] < 0 && L > 1e-6){ const c = d[0] / L, z = d[2] / L; r = 1 / Math.sqrt((c / r) ** 2 + (z / rb) ** 2); }   /* 🧍 3d-av1b: behind = ellipse to the back depth rb (Tripo back is flatter than the body is wide) */
  return L - r; }
function bodyGap(B, p){ const h = sub(p, B.hc), n = Math.sqrt((h[0] / B.hr[0]) ** 2 + (h[1] / B.hr[1]) ** 2 + (h[2] / B.hr[2]) ** 2);
  let g = Math.min(segGap(p, B.hip, B.neck, B.RT), (n - 1) * Math.min(B.hr[0], B.hr[1], B.hr[2]));
  for(const [a, b] of B.legs) g = Math.min(g, segGap(p, a, b, B.LR || 0.085)); return g; }
/* the 14 sample points of a box (8 corners + 6 faces) at centre c, half sizes h, turned by the 3×3 row matrix R (null = no turn) */
function boxPts(c, h, R){ const out = [], P = (x, y, z) => { const v = R ? [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z] : [x, y, z]; out.push([c[0] + v[0], c[1] + v[1], c[2] + v[2]]); };
  for(const x of [-1, 1]) for(const y of [-1, 1]) for(const z of [-1, 1]) P(x * h[0], y * h[1], z * h[2]);
  P(h[0], 0, 0); P(-h[0], 0, 0); P(0, h[1], 0); P(0, -h[1], 0); P(0, 0, h[2]); P(0, 0, -h[2]); return out; }
function boxGap(B, c, h, R){ let g = 9; for(const p of boxPts(c, h, R)) g = Math.min(g, bodyGap(B, p)); return g; }
const tiltX = a => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
/* where the thing sits (before the push) — side = -1 right (main) · +1 left · h = half sizes in root space */
function carryStart(B, card, h, side){ const s = side || -1, k = (B.RT || 0.2) / 0.2;   /* 🧍 3d-av1: k = body width vs the chibi (1 = chibi, unchanged) */
  switch(card.at){
    case 'front':  return [0, card.y, B.hip[2] + 0.12 * k + h[2]];
    case 'sack':   return [s * 0.1 * k, card.y, B.hip[2] - 0.12 * k - h[2]];                       /* over the shoulder, down the back — the chibi head hangs over the shoulder top */
    case 'head':   return [B.hc[0], B.hc[1] + B.hr[1] * 0.8 + h[1], B.hc[2]];
    case 'pole':   return [B.arm[s < 0 ? 'R' : 'L'][0] + s * 0.02, B.arm[s < 0 ? 'R' : 'L'][1] + (B.SH || 0.055) + h[1], B.arm[s < 0 ? 'R' : 'L'][2]];
    case 'hand':   { const q = B.hand[s < 0 ? 'R' : 'L']; return [q[0], q[1] - 0.02 - h[1], q[2]]; }
    case 'hip':    return [-s * (0.16 * k + h[0]), card.y, B.hip[2] + 0.03];
    case 'back':   return [0, card.y, B.hip[2] - 0.12 * k - h[2]];
    case 'under':  { const q = B.hand[s < 0 ? 'R' : 'L']; return [q[0], q[1] - h[1] - 0.015, q[2]]; }   /* pressed to the side-front under the hand */
    case 'ground': return [0, h[1] + 0.005, B.hip[2] + 0.2 + h[2]];
    default:       { const q = B.hand.R; return [q[0], q[1] + h[1] * 0.85, q[2] + 0.03]; } } }
/* push out along the card's direction until clear → {c, gap}. Rest-on types may touch (≥ CARRY_REST), the rest keep CARRY_GAP. */
function carrySolve(B, type, h0, side){ const card = CARRY_BOOK[type] || CARRY_BOOK.box, s = side || -1, R = card.tilt ? tiltX(card.tilt) : null;
  const h = card.rod ? [0.03, 0.03, h0[2]] : h0;   /* 🎋 a pole rests by its ROD (the top 6 cm of the thing) — loads hang below it */
  const he = R ? [0, 1, 2].map(i => Math.abs(R[i * 3]) * h[0] + Math.abs(R[i * 3 + 1]) * h[1] + Math.abs(R[i * 3 + 2]) * h[2]) : h;   /* turned things start from their turned size */
  const c = carryStart(B, card, he, s), want = card.rest ? CARRY_REST : CARRY_GAP, d = card.dir ? card.dir.slice() : null;
  if(d && d[0]) d[0] = d[0] < 0 ? s : -s;   /* x pushes follow the side: out from that shoulder (pole · hand · under) or from the other hip */
  let g = boxGap(B, c, h, R);
  if(d) for(let i = 0; i < 24 && g < want; i++){ const k = Math.max(0.004, want - g + 0.002); c[0] += d[0] * k; c[1] += d[1] * k; c[2] += d[2] * k; g = boxGap(B, c, h, R); }
  if(B.BK && card.rest && d && g > want + 0.01){ let lo = 0, hi = Math.min(0.1, g - want), c0 = c.slice();   /* 🧍 3d-av1b (🕵 PC-FLOAT): the slim Tripo body starts the load too far out → slide it back in along the push line */
    for(let i = 0; i < 16; i++){ const m = (lo + hi) / 2, cc = c0.map((x, j) => x - d[j] * m); if(boxGap(B, cc, h, R) >= want) lo = m; else hi = m; }
    for(let j = 0; j < 3; j++) c[j] = c0[j] - d[j] * lo; g = boxGap(B, c, h, R); }
  if(card.rod) c[1] -= h0[1] - 0.03;
  return {c, gap: g, R}; }
/* arms + body per type (joint TABLE values; R = the main side — mirrored for side +1) */
function carryPose(o, type, w, side, big){ if(w <= 0) return; const card = CARRY_BOOK[type] || CARRY_BOOK.box, M = side > 0, a = M ? 'L' : 'R', b = M ? 'R' : 'L', oz = M ? -1 : 1;
  const L = (n, i, v) => { o[n][i] += (v - o[n][i]) * w; }, arm = (S2, x, z, el, wr) => { const f = S2 === 'R' ? 1 : -1; L('arm' + S2, 0, x); L('arm' + S2, 1, 0); L('arm' + S2, 2, z * f); L('elbow' + S2, 0, el); L('elbow' + S2, 2, 0); L('wrist' + S2, 0, wr || 0); L('wrist' + S2, 2, 0); };
  switch(card.arms){
    case 'two':    arm('R', big ? -0.62 : -0.95, big ? 0.42 : 0.1, big ? -0.35 : -0.6, 0.2); arm('L', big ? -0.62 : -0.95, big ? 0.42 : 0.1, big ? -0.35 : -0.6, 0.2); break;
    case 'rim':    arm('R', -0.72, 0.13, -0.42, 0.5); arm('L', -0.72, 0.13, -0.42, 0.5); break;   /* hands down-forward + out to the rim's sides */
    case 'hug':    arm('R', -0.45, -0.3, -1.7, 0.1); arm('L', -0.45, -0.3, -1.7, 0.1); break;
    case 'cradle': arm('R', -0.6, -0.05, -1.35, 0.3); arm('L', -0.6, -0.05, -1.35, 0.3); break;
    case 'sack':   arm(a, -2.75, 0.05, -1.9, 0.4); break;                                  /* hand up over the shoulder, holding the neck of the sack */
    case 'pole':   arm(a, -2.2, 0.2, -1.25, 0.2); break;                                   /* hand on the front end, just above the shoulder */
    case 'hang':   arm(a, 0.04, 0.24, -0.05, 0); arm(b, -0.1, 0.65, -0.2, 0); break;       /* straight down + free arm out for balance */
    case 'hip':    arm(b, -0.2, 0.42, -1.35, 0.2); break;                                  /* the other arm wraps it */
    case 'straps': arm('R', -0.55, 0.05, -1.95, 0); arm('L', -0.55, 0.05, -1.95, 0); break;
    case 'under':  arm(a, -0.3, 0.38, -1.45, 0.35); break;
    case 'push':   arm('R', -1.35, 0.12, -0.35, -0.3); arm('L', -1.35, 0.12, -0.35, -0.3); break;
    case 'palm':   carryArm(o, w); break; }
  if(card.lean || big) o.body[0] += ((card.lean || 0) + (big && card.arms === 'two' ? -0.14 : 0)) * w;   /* big box = lean BACK */
  if(card.lz) o.chest[2] += card.lz * oz * w;     /* lean away from the load */
  if(card.hz) o.body[2] -= card.hz * oz * w; }    /* hip pops to the load */
/* 💫 the alive gimmick on top (u 0…1) → body offsets in o, thing offset in off [x, y, z, spinY, rollZ] */
function carryGim(o, g, u, side, off){ const bell = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI), a = side > 0 ? 'L' : 'R', b = side > 0 ? 'R' : 'L';
  switch(g){
    case 'peek':    o.head[1] += 0.45 * bell; o.chest[1] += 0.12 * bell; o.head[2] += 0.15 * bell; break;
    case 'lift':    o.kneeL[0] += 0.5 * bell; o.kneeR[0] += 0.5 * bell; o.legL[0] -= 0.25 * bell; o.legR[0] -= 0.25 * bell; off[1] -= 0.05 * bell; break;
    case 'heave':   off[1] += 0.07 * Math.abs(Math.sin(u * Math.PI * 2)); o.body[0] += 0.08 * bell; o.kneeL[0] += 0.3 * Math.abs(Math.sin(u * Math.PI * 2)); o.kneeR[0] += 0.3 * Math.abs(Math.sin(u * Math.PI * 2)); break;
    case 'pat':     o['arm' + b][0] += (-1.5 - o['arm' + b][0]) * bell; o['elbow' + b][0] += (-1.6 - o['elbow' + b][0]) * bell; o['wrist' + b][0] += Math.sin(u * Math.PI * 6) * 0.3 * bell; o.head[1] += (side > 0 ? 0.3 : -0.3) * bell; break;
    case 'wipe':    o['arm' + a][0] += (-2.35 - o['arm' + a][0]) * bell; o['arm' + a][2] += (0.05 - o['arm' + a][2]) * bell; o['elbow' + a][0] += (-2.3 - o['elbow' + a][0]) * bell; o.head[0] -= 0.15 * bell; o.chest[0] -= 0.06 * bell; break;
    case 'steady':  o['arm' + a][0] += (-2.7 - o['arm' + a][0]) * bell; o['arm' + a][2] += (0.32 - o['arm' + a][2]) * bell; o['elbow' + a][0] += (-0.35 - o['elbow' + a][0]) * bell; off[4] += Math.sin(u * Math.PI * 3) * 0.06 * (1 - u); break;
    case 'shrug':   o.chest[0] -= 0.05 * bell; o.kneeL[0] += 0.25 * bell; o.kneeR[0] += 0.25 * bell; off[1] += 0.05 * Math.abs(Math.sin(u * Math.PI * 2)); o.head[2] += (side > 0 ? -0.15 : 0.15) * bell; break;   /* shrug + 2 bounces to re-settle (a shoulder SWAP would pass the pole through the big chibi head) */
    case 'slosh':   off[4] += Math.sin(u * Math.PI * 4) * 0.22 * (1 - u); o.chest[2] += Math.sin(u * Math.PI * 4) * 0.04; break;
    case 'shake':   o['wrist' + a][0] += Math.sin(u * Math.PI * 10) * 0.5 * bell; o['arm' + a][2] += 0.3 * bell; o['elbow' + a][0] -= 0.6 * bell; break;
    case 'hitch':   o.kneeL[0] += 0.35 * bell; o.kneeR[0] += 0.35 * bell; off[1] += 0.05 * Math.sin(Math.max(0, u - 0.3) / 0.7 * Math.PI); break;
    case 'spin':    off[3] += u * Math.PI * 4; o.head[0] += 0.12 * bell; o.head[1] += (side > 0 ? 0.25 : -0.25) * bell; break;
    case 'toss':    off[1] += 0.32 * Math.sin(Math.max(0, Math.min(1, (u - 0.15) / 0.7)) * Math.PI); off[3] += u * Math.PI * 2; o['arm' + a][0] -= 0.35 * Math.sin(Math.min(1, u / 0.3) * Math.PI); o.head[0] -= 0.35 * bell; break;
    case 'squeeze': o.elbowL[0] -= 0.25 * bell; o.elbowR[0] -= 0.25 * bell; o.head[0] += 0.2 * bell; o.head[2] += 0.15 * bell; o.chest[0] += 0.05 * bell; break;
    case 'nuzzle':  o.head[0] += 0.35 * bell; o.head[2] += 0.2 * Math.sin(u * Math.PI * 3) * bell; off[4] += 0.1 * Math.sin(u * Math.PI * 4) * bell; break;
    case 'duck':    o.kneeL[0] += 0.45 * bell; o.kneeR[0] += 0.45 * bell; o.legL[0] -= 0.22 * bell; o.legR[0] -= 0.22 * bell; o.head[0] += 0.3 * bell; o.chest[0] += 0.1 * bell; break;
    case 'wobble':  off[4] += Math.sin(u * Math.PI * 5) * 0.2 * (1 - u); o.chest[2] -= Math.sin(u * Math.PI * 5) * 0.06 * (1 - u); o.head[0] += 0.15 * bell; if(u > 0.75) o.chest[0] -= 0.08 * Math.sin((u - 0.75) / 0.25 * Math.PI); break;
    case 'strain':  o.body[0] += 0.08 * bell; o.chest[2] += Math.sin(u * Math.PI * 14) * 0.03 * bell; o.kneeL[0] += 0.3 * bell; o.kneeR[0] += 0.3 * bell; off[2] += 0.03 * bell; break; } }
/* ---- three.js glue: live joints → B, pick up → card, every frame → place + gimmick timers ---- */
const _kcb = new T.Vector3(), _kcm = new T.Matrix4(), _kcq = new T.Quaternion(), _kcq2 = new T.Quaternion(), _kce = new T.Euler(), _kcbox = new T.Box3(), _kcs = new T.Vector3(), _kcc = new T.Vector3();
function carryBody(A, C){ _kcm.copy(A.root.matrixWorld).invert(); const at = n => { A.J[n].getWorldPosition(_kcb).applyMatrix4(_kcm); return [_kcb.x, _kcb.y, _kcb.z]; };
  _kcb.fromArray(C.head.c); A.J.head.localToWorld(_kcb).applyMatrix4(_kcm); const hc = [_kcb.x, _kcb.y, _kcb.z];
  return {hip: at('hip'), neck: at('neck'), RT: A.carryB ? A.carryB.RT : 0.2, BK: A.carryB ? A.carryB.BK : 0, LR: A.carryB ? A.carryB.LR : 0.085, SH: A.carryB ? A.carryB.SH : 0, hc, hr: C.head.r, legs: [[at('legL'), at('kneeL')], [at('legR'), at('kneeR')]], arm: {R: at('armR'), L: at('armL')}, hand: {R: at('handR'), L: at('handL')}}; }
function carryOf(obj, th){ th = th || {}; const ud = (obj && obj.userData) || {}; let e = [0.3, 0.3, 0.3];
  if(obj){ const q = obj.quaternion.clone(); obj.quaternion.identity(); obj.updateMatrixWorld(true); _kcbox.setFromObject(obj); obj.quaternion.copy(q); obj.updateMatrixWorld(true); if(!_kcbox.isEmpty()) e = _kcbox.getSize(_kcs).toArray(); }
  return carryOfName(th.carry || ud.carry, [th.label, th.name, obj && obj.name, ud.name, ud.kind].filter(Boolean).join(' '), e, th.heavy || ud.heavy); }
/* start carrying obj (called at the pick-up contact) → A.carry */
function carryBegin(A, obj, th, type){ type = CARRY_BOOK[type] ? type : carryOf(obj, th); const q0 = obj.quaternion.clone(); obj.quaternion.identity(); obj.updateMatrixWorld(true);
  _kcbox.setFromObject(obj); const s = A.root.getWorldScale(_kcs).y || 1, size = _kcbox.getSize(new T.Vector3()), ctr = _kcbox.getCenter(new T.Vector3()); obj.getWorldPosition(_kcc);
  const co = ctr.sub(_kcc); obj.quaternion.copy(q0); obj.updateMatrixWorld(true);
  const hb = new T.Box3(); A.root.updateMatrixWorld(true); A.J.head.traverse(o => { if(o.isMesh && o.visible && o.layers.mask & 1) hb.expandByObject(o); }); _kcm.copy(A.J.head.matrixWorld).invert(); hb.applyMatrix4(_kcm);
  if(A.carryB){ hb.min.fromArray(A.carryB.head.c).sub(_kcs.fromArray(A.carryB.head.r)); hb.max.fromArray(A.carryB.head.c).add(_kcs.fromArray(A.carryB.head.r)); }   /* 🧍 3d-av1: the Tripo head (its mesh is not under the head joint) */
  const hc = hb.isEmpty() ? [0, 0.3, 0] : hb.getCenter(new T.Vector3()).toArray(), hr = hb.isEmpty() ? [0.33, 0.28, 0.33] : hb.getSize(new T.Vector3()).multiplyScalar(0.5).toArray();
  const big = type === 'box' && Math.max(size.x, size.y, size.z) > 0.6, two = ['two', 'rim', 'hug', 'cradle', 'straps', 'push', 'hip'].includes(CARRY_BOOK[type].arms), stow = [];
  for(const g of [A.sw, two ? A.ow : null]) if(g && g.visible){ g.visible = false; stow.push(g); }   /* hands are busy: put the held items away (back at put-down) */
  A.carry = {obj, th, t: 0, type, side: -1, big, h: [size.x / 2 / s, size.y / 2 / s, size.z / 2 / s], co, s, q0, head: {c: hc, r: hr}, g: null, idle: 0, last: 0, picked: false, off: [0, 0, 0, 0, 0], gap: 9, lift: size.y * 0.42, stow};
  return A.carry; }
function carryEnd(A, C){ C = C || A.carry; if(!C) return; for(const g of C.stow || []) g.visible = true; C.stow = []; if(A.carry === C) A.carry = null; }
function carryGimmick(A, k){ const C = A.carry; if(!C) return false; const card = CARRY_BOOK[C.type]; C.g = {k: k || card.gim, u: 0, flip: false}; C.last = C.t; return true; }
const carrySpeed = A => A.carry ? (CARRY_BOOK[A.carry.type].step || 1) * (A.carry.big ? 0.85 : 1) : 1;
const carryGap = A => A.carry ? Math.round(A.carry.gap * 1000) / 10 : null;
/* targetA3 layer: arms + body + gimmick (+ the drop gimmick after the thing is put down) */
function carryLayer(A, o, p, t){ const C = A.carry;
  if(C){ C.off.fill(0); const w = p === 'pickup' ? SS(0.5, 0.85, t) : p === 'putdown' ? 1 - SS(0.1, 0.4, t) : 1; carryPose(o, C.type, w, C.side, C.big);
    if(A.carryB && ['two', 'rim', 'cradle'].includes(CARRY_BOOK[C.type].arms)){ const r = A.rig, z = Math.asin(Math.max(0, Math.min(0.9, (C.h[0] + 0.012 - r.shoulderX) / (r.upper + r.fore + r.palm))));   /* 🧍 3d-av1: slim Tripo arms open to the thing's sides (hands on it, not in it) */
      o.armR[2] += (Math.max(o.armR[2], z) - o.armR[2]) * w; o.armL[2] += (Math.min(o.armL[2], -z) - o.armL[2]) * w; }
    const card = CARRY_BOOK[C.type]; if(card.bounce && (p === 'walk' || p === 'run')) C.off[1] += card.bounce * Math.abs(Math.sin(t * (p === 'run' ? 13 : 9)));
    if(C.g) carryGim(o, C.g.k, C.g.u, C.side, C.off); }
  else if(A.after) carryGim(o, A.after.k, A.after.u, A.after.side, [0, 0, 0, 0, 0]); }
/* poseAvatar: timers + place the thing (solved from the live joints, every frame) */
function carryTick(A, p, dt){ if(A.after){ A.after.u += dt / CARRY_GIM; if(A.after.u >= 1 || A.carry) A.after = null; }
  const C = A.carry; if(!C) return; C.t += dt; const card = CARRY_BOOK[C.type];
  if(!C.picked && !A.once){ C.picked = true; if(card.pick) carryGimmick(A, card.pick); }
  if(C.g){ C.g.u += dt / CARRY_GIM; if(C.g.u >= 1) C.g = null; }
  else if(!A.once && p === 'idle'){ C.idle += dt; if(C.idle > 2.5 && C.t - C.last > CARRY_EVERY){ carryGimmick(A); C.idle = 0; } } else C.idle = 0;
  const S = carrySolve(carryBody(A, C), C.type, C.h, C.side); C.gap = S.gap; const c = S.c, f = C.off;
  _kcb.set(c[0] + f[0], c[1] + f[1], c[2] + f[2]); A.root.localToWorld(_kcb);
  A.root.getWorldQuaternion(_kcq); if(card.tilt) _kcq.multiply(_kcq2.setFromEuler(_kce.set(card.tilt, 0, 0)));
  if(f[3] || f[4]) _kcq.multiply(_kcq2.setFromEuler(_kce.set(0, f[3], f[4])));
  _kcq.multiply(C.q0); _kcc.copy(C.co).applyQuaternion(_kcq); _kcb.sub(_kcc);   /* box centre → the thing's own origin */
  const ob = C.obj; if(ob.parent){ ob.parent.updateMatrixWorld(true); ob.parent.worldToLocal(_kcb); ob.parent.getWorldQuaternion(_kcq2); _kcq.premultiply(_kcq2.invert()); }
  ob.position.lerp(_kcb, C.t < 0.3 ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 40)); ob.quaternion.slerp(_kcq, C.t < 0.3 ? 1 - Math.exp(-dt * 14) : 1); }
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
/* 🐞 3d-pf (🧊 3DKit chat, 2026-12-05, 📨 🧳 av-3d1c): the knees are measured with the root at y 0 (like poseAvatar) → P.baseY = the floor works on a raised floor (it sank by baseY before).
   petPose(P, pose, t, dt): idle (breathe · ear flap · trunk sway) · walk / run = trot (diagonal pairs) · happy (trunk up toot, hop) · sit — feet (or tail) kept on the ground.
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
  P.root.position.y = 0; P.root.updateMatrixWorld(true); const inv = P.root.parent ? P.root.parent.matrixWorld.clone().invert() : new T.Matrix4();
  let low = 9; for(const n of ['FL', 'FR', 'BL', 'BR']){ P.J['knee' + n].getWorldPosition(_pw).applyMatrix4(inv); low = Math.min(low, _pw.y - 0.11 * P.root.scale.y); }
  if(sit){ P.J.tail.getWorldPosition(_pw).applyMatrix4(inv); low = Math.min(low, _pw.y - 0.04 * P.root.scale.y); }
  const gy = (P.baseY || 0) - low; P.gY = P.gY === undefined ? gy : P.gY + (gy - P.gY) * k; P.root.position.y = P.gY + air; }

const PTAU = Math.PI * 2;
/* ================= 🐎 3d-hb PONY — Tagout ④ ride body (🧊 3DKit chat, 2026-12-05 · 📖 "3DKit — 3d-hb horse pitch.md" §1, law M26) — on the SAME pet rig method
   (joint list + blend list + build → live + ghost + ONE skinned mesh + ink). A friendly toy pony: big head + kind eyes, round barrel, chunky hooves, bouncy mane + tail.
   CH.makeRide('pony', {coat: 'chestnut' | 'toy', team: '#hex', head: 'none' | 'plume' | 'flower'}) → R (add R.root to your world; R.root.rotation.y = heading)
   CH.mount(R, A, {wide}) puts the kid on the saddle (A.root moves under R.seat, A.baseY = saddle, CH.ride on) · CH.mount(R, null) = off (A.root back to R.root.parent)
   CH.rideTick(R, t, dt) EVERY frame = pony + rider on ONE clock (it calls poseAvatar(A, 'ride', t, dt) for the rider — don't call it again) · reins bit → hands (dropped on the neck while 🏹 draw / throw)
   R.st = {gait: 'stand' | 'walk' | 'trot' | 'gallop' (CH.gaitOf(m/s) picks it), turn: -1…1 (leans in), aim: true = smooth back ×0.4 (auto while the rider plays draw / throw.*)}
   CH.rideFx(R, 'stop' | 'startle' | 'toss') = 3–5 beat moments (stop: hind legs tuck + skid · startle: ears back + side hop when the rider is tagged · toss: happy head toss on relight)
   CH.PONY = numbers (built ×1.4: saddle 0.86 m · wide 0.2 · nose to tail ≈ 1.6 m · the kid's feet hang at the pony's sides) · CH.PCOATS · CH.disposeRide(R). Same gait table as CH.ride (RIDE_GAITS) → the seat bob and the hooves never drift. */
const PONY = {S: 1.4, saddle: 0.86, wide: 0.2, bodyY: 0.44, stopLen: 0.7, startleLen: 0.8, tossLen: 0.75};
const PCOATS = {chestnut: {name: '🐴 Chestnut', coat: '#C98B4E', mane: '#5A3A22', hoof: '#4A3426', muzzle: '#EBCBA8', mark: '#FFF6EA', kind: 'matte', mk: 'hair', hk: 'matte', trim: '#E8B923'},
  toy: {name: '🎠 Painted wood', coat: '#FBF4E8', mane: '#E8B923', hoof: '#E8B923', muzzle: '#FBF4E8', mark: '#F7A8C8', kind: 'gloss', mk: 'metal', hk: 'metal', trim: '#E8B923'}};
let PCUR = {coat: 'chestnut', team: '#2E86DE'};
const PLEGS = [['FL', 1, 1], ['FR', -1, 1], ['BL', 1, -1], ['BR', -1, -1]];   /* L = +x (the pony faces +z, like the avatar) */
const NECK_D = [0, 0.928, 0.371], NECK_B = [0, 0.371, -0.928];
PETDEFS.pony = {name: '🐎 Pony',
  joints: [['body', null, [0, PONY.bodyY, 0]], ['neck', 'body', [0, 0.06, 0.2]], ['head', 'neck', [0, 0.2, 0.08]], ['earL', 'head', [0.055, 0.1, -0.025]], ['earR', 'head', [-0.055, 0.1, -0.025]],
    ['tail1', 'body', [0, 0.06, -0.32]], ['tail2', 'tail1', [0, -0.1, -0.03]], ['tail3', 'tail2', [0, -0.1, 0]],
    ...PLEGS.flatMap(([n, x, z]) => [['leg' + n, 'body', [x * 0.085, -0.07, z * 0.2]], ['knee' + n, 'leg' + n, [0, -0.15, 0]], ['hoof' + n, 'knee' + n, [0, -0.14, 0]]])],
  blend: [['neck', 'body', NECK_D, 0.07], ['head', 'neck', NECK_D, 0.05], ['tail1', 'body', [0, 0.3, -0.95], 0.03], ['tail2', 'tail1', [0, -1, 0], 0.03], ['tail3', 'tail2', [0, -1, 0], 0.03],
    ...PLEGS.map(([n]) => ['leg' + n, 'body', [0, -1, 0], 0.03]), ...PLEGS.map(([n]) => ['knee' + n, 'leg' + n, [0, -1, 0], 0.035]), ...PLEGS.map(([n]) => ['hoof' + n, 'knee' + n, [0, -1, 0], 0.02])],
  build(G, add){ const J = G.J, C = PCOATS[PCUR.coat] || PCOATS.chestnut, toy = PCUR.coat === 'toy', k = C.kind;
    add(J.body, LG.Sphere(1, 48, 28), C.coat, [0, 0, 0], null, [0.14, 0.16, 0.3], k);                                   /* barrel (narrow: the kid's thighs fit round it) */
    add(J.body, LG.Sphere(1, 48, 28), C.coat, [0, 0.012, 0.165], null, [0.142, 0.162, 0.15], k);                          /* chest */
    add(J.body, LG.Sphere(1, 48, 28), C.coat, [0, 0.018, -0.17], null, [0.15, 0.165, 0.16], k);                           /* round rump */
    add(J.neck, LG.Capsule(0.078, 0.15, 6, 14), C.coat, [0, 0.1, 0.04], [0.38, 0, 0], [1, 1, 0.92], k);                   /* neck, leans forward */
    add(J.head, LG.Sphere(0.125, 48, 28), C.coat, [0, 0.02, 0], null, [0.94, 1, 1.02], k);                                /* BIG chibi head */
    add(J.head, LG.Sphere(0.085, 48, 28), C.muzzle, [0, -0.058, 0.1], null, [1, 0.84, 1.15], k);                          /* soft muzzle */
    add(J.head, LG.Torus(0.026, 0.006, 6, 18, Math.PI * 0.75), '#5A2E2A', [0, -0.088, 0.172], [0.45, 0, Math.PI * 1.125]);   /* little smile */
    for(const s of [1, -1]){
      add(J.head, LG.Sphere(0.013, 12, 8), '#4A2E28', [s * 0.034, -0.048, 0.193], null, [1, 1.3, 0.6]);                   /* nostrils */
      add(J.head, LG.Sphere(0.036, 16, 12), '#2A2233', [s * 0.067, 0.035, 0.088], [0, s * 0.55, 0], [0.92, 1.28, 0.6], 'gloss');   /* big kind eyes */
      add(J.head, LG.Sphere(0.011, 8, 6), '#FFFFFF', [s * 0.074, 0.058, 0.108]);                                         /* eye light */
      add(J.head, LG.Sphere(0.02, 12, 8), '#FF9DB0', [s * 0.088, -0.022, 0.07], null, [1, 0.6, 0.4]);                     /* blush */
      const e = J[s > 0 ? 'earL' : 'earR'];
      add(e, new T.ConeGeometry(0.036, 0.1, 8), C.coat, [0, 0.04, 0], [0, 0, -s * 0.15], null, k);
      add(e, new T.ConeGeometry(0.02, 0.066, 6), '#F3A9BC', [s * 0.002, 0.034, 0.014], [0, 0, -s * 0.15]); }
    if(!toy) add(J.head, LG.Sphere(1, 16, 12), C.mark, [0, 0.055, 0.113], [-0.32, 0, 0], [0.026, 0.075, 0.02]);         /* white blaze */
    for(let i = -1; i <= 1; i++) add(J.head, new T.ConeGeometry(0.032, 0.1, 6), C.mane, [i * 0.03, 0.125, 0.045 - Math.abs(i) * 0.01], [0.95, 0, i * 0.35], null, C.mk);   /* forelock */
    for(let i = 0; i < 6; i++){ const u = 0.08 + i * 0.19, x = (i % 2 ? 1 : -1) * 0.012;                                  /* mane tufts down the back of the neck */
      add(J.neck, LG.Sphere(1, 16, 10), C.mane, [x, NECK_D[1] * 0.22 * u + NECK_B[1] * 0.066, NECK_D[2] * 0.22 * u + NECK_B[2] * 0.066], [0.38 - 0.5, 0, x * 8], [0.034, 0.062, 0.045], C.mk); }
    add(J.tail1, LG.Sphere(1, 16, 10), C.mane, [0, -0.03, -0.01], null, [0.045, 0.072, 0.05], C.mk);                        /* tail = 3 fluffy beads */
    add(J.tail2, LG.Sphere(1, 16, 10), C.mane, [0, -0.05, 0], null, [0.062, 0.085, 0.06], C.mk);
    add(J.tail3, new T.ConeGeometry(0.058, 0.13, 10), C.mane, [0, -0.055, 0], [Math.PI, 0, 0], null, C.mk);
    for(const [n] of PLEGS){ const sock = !toy && (n === 'FR' || n === 'BL');
      add(J['leg' + n], LG.Capsule(0.054, 0.09, 6, 12), C.coat, [0, -0.065, 0], null, null, k);
      add(J['knee' + n], LG.Capsule(0.041, 0.1, 6, 12), sock ? C.mark : C.coat, [0, -0.07, 0], null, null, k);
      add(J['hoof' + n], LG.Cylinder(0.047, 0.057, 0.06, 14), C.hoof, [0, -0.044, 0.006], null, null, C.hk); }
    if(toy){ const dots = [[0.1, 0.04, -0.2], [0.13, -0.05, -0.12], [0.14, 0.05, -0.05], [0.12, -0.03, 0.17], [0.09, 0.07, 0.2]];   /* 🎠 painted dapples + a flower garland */
      for(const s of [1, -1]) dots.forEach(([x, y, z], i) => { const nx = s * x / 0.14, ny = y / 0.16, nz = z / 0.3, L = Math.hypot(nx, ny, nz);
        add(J.body, LG.Sphere(1, 12, 8), i % 2 ? '#C9A7F5' : C.mark, [s * x / L * 1.01, y / L * 1.01, z / L * 1.01], [0, s * Math.PI / 2, 0], [0.042, 0.042, 0.008]); });
      for(let i = 0; i < 9; i++){ const a = i / 9 * PTAU; add(J.neck, LG.Sphere(0.022, 12, 8), ['#FF6FA5', '#FFD23F', '#8CCBF2'][i % 3], [Math.cos(a) * 0.083, 0.035 + Math.sin(a) * 0.035, Math.sin(a) * 0.075], null, null, 'gloss'); } } },
  slots: {
    body: {saddle: {name: '🪑 Team saddle', build(G, add){ const b = G.J.body, h = G.J.head, C = PCOATS[PCUR.coat] || PCOATS.chestnut, tm = PCUR.team, LE = '#7A4B2A';
        add(b, new T.SphereGeometry(1, 24, 12, 0, PTAU, 0, 0.95), tm, [0, 0, -0.01], null, [0.148, 0.168, 0.2]);                 /* team cloth */
        add(b, LG.Torus(0.141, 0.008, 6, 36), C.trim, [0, 0.098, -0.01], [Math.PI / 2, 0, 0], [0.86, 1.16, 1], 'metal');            /* gold trim */
        add(b, new T.SphereGeometry(1, 20, 10, 0, PTAU, 0, 0.62), LE, [0, 0, -0.005], null, [0.145, 0.177, 0.13], 'gloss');        /* seat */
        add(b, LG.Sphere(0.027, 12, 8), LE, [0, 0.168, 0.105], null, null, 'gloss');                                             /* pommel */
        add(b, LG.Sphere(1, 12, 8), LE, [0, 0.172, -0.11], null, [0.075, 0.03, 0.026], 'gloss');                                 /* cantle */
        for(const s of [1, -1]){ add(b, LG.Sphere(1, 12, 8), LE, [s * 0.141, 0.02, 0.0], [0, 0, s * 0.35], [0.012, 0.07, 0.05], 'gloss');   /* knee flaps (no stirrups: the kid's legs hang free) */
          add(h, LG.Torus(0.016, 0.005, 5, 12), C.trim, [s * 0.076, -0.07, 0.125], [0, Math.PI / 2, 0], null, 'metal'); }        /* bit rings */
        add(h, LG.Torus(0.078, 0.011, 6, 24), PCUR.coat === 'toy' ? C.trim : tm, [0, -0.045, 0.09], [-0.25, 0, 0], [1, 0.86, 1], PCUR.coat === 'toy' ? 'metal' : 'matte');   /* noseband */
        add(h, LG.Torus(0.126, 0.011, 6, 28), PCUR.coat === 'toy' ? C.trim : tm, [0, 0.0, -0.035], [0.15, 0, 0], [1.02, 1.04, 1], PCUR.coat === 'toy' ? 'metal' : 'matte'); }},   /* head strap */
      none: {name: '🚫 Bare', build(){}}},
    head: {none: {name: '🚫 None'},
      plume: {name: '🪶 Plume', build(g, add){ const f = grp(g, [0, 0.13, -0.06]); f.rotation.set(-1.05, 0, 0);   /* a carousel plume that sweeps BACK (never reads as a horn) */
        add(f, LG.Cylinder(0.02, 0.026, 0.03, 10), '#E8B923', null, null, null, 'metal');
        for(let i = -2; i <= 2; i++) add(f, LG.Sphere(1, 12, 8), i % 2 ? '#FFFFFF' : PCUR.team, [i * 0.022, 0.06, -Math.abs(i) * 0.012], [0, 0, -i * 0.38], [0.026, 0.065, 0.018], 'gloss'); }},
      flower: {name: '🌸 Flower', build(g, add){ const f = grp(g, [0.06, 0.12, 0.02]); f.rotation.set(0.3, 0, -0.5);
        for(let i = 0; i < 5; i++){ const a = i / 5 * PTAU; add(f, new T.SphereGeometry(1, 10, 8), '#FF9DC2', [Math.cos(a) * 0.028, 0, Math.sin(a) * 0.028], null, [0.026, 0.011, 0.026], 'gloss'); }
        add(f, new T.SphereGeometry(0.017, 10, 8), '#FFD23F'); }}}}};
/* the footfall table (📖 §1): stance centre per leg (fraction of the gait cycle, same clock as RIDE_GAITS) · A = leg swing rad · K = knee fold on the lift.
   trot = diagonal pairs at the seat's LOW points (cycle 0 and ½) · gallop = BR · BL · FR · FL then the float at ¼ (= the seat's high point) · walk = 4 beats */
const PSTEP = {walk: {c: {BL: 0, FL: 0.25, BR: 0.5, FR: 0.75}, A: 0.3, K: 0.75, neck: 0.06, rock: 0, sway: 0.035},
  trot: {c: {FL: 0, BR: 0, FR: 0.5, BL: 0.5}, A: 0.42, K: 1.15, neck: 0.035, rock: 0.02, sway: 0},
  gallop: {c: {BR: 0.52, BL: 0.62, FR: 0.78, FL: 0.88}, A: 0.6, K: 1.45, neck: 0.15, rock: 0.07, sway: 0}};
const gaitOf = v => v < 0.15 ? 'stand' : v < 2.5 ? 'walk' : v < 5 ? 'trot' : 'gallop';
const _ra = new T.Vector3(), _rb = new T.Vector3(), _rq = new T.Quaternion(), UPV = new T.Vector3(0, 1, 0);
let REIN_M = null;
function makeRide(kind, opt){ opt = opt || {}; if(kind !== 'pony') return null;
  PCUR = {coat: PCOATS[opt.coat] ? opt.coat : 'chestnut', team: isHex(opt.team) ? opt.team : '#2E86DE'};
  const P = makePet('pony', {body: opt.saddle === false ? 'none' : 'saddle', head: opt.head || 'none'}), R = P;
  R.coat = PCUR.coat; R.team = PCUR.team; R.st = {gait: 'stand', turn: 0, aim: false}; R.fx = null; R.rider = null; R.t = 0;
  P.root.scale.setScalar(PONY.S); R.seat = grp(P.J.body, [0, -PONY.bodyY, 0]); R.seat.scale.setScalar(1 / PONY.S); R.seat.name = 'seat';   /* the rider stays kid-size */
  R.bits = [1, -1].map(s => grp(P.J.head, [s * 0.076, -0.07, 0.125])); R.slack = grp(P.J.neck, [0, 0.13, -0.02]);
  R.root.userData.ride = R; R.root.userData.head = 0.95; return R; }
function mount(R, A, opt){ opt = opt || {};
  if(R.rider && R.rider !== A){ const B = R.rider; ride(B, false); B.baseY = 0; if(R.root.parent) R.root.parent.attach(B.root); R.reins && R.reins.forEach(m => m.visible = false); R.rider = null; }
  if(!A) return null; R.rider = A; R.seat.add(A.root); A.root.position.set(0, 0, 0); A.root.rotation.set(0, 0, 0); A.baseY = PONY.saddle; A.gY = undefined;
  ride(A, {wide: opt.wide || PONY.wide, gait: R.st.gait === 'stand' ? 'stand' : R.st.gait});
  if(!R.reins){ REIN_M = REIN_M || new T.MeshBasicMaterial({color: '#3B2A1E'}); const g = new T.CylinderGeometry(0.0055, 0.0055, 1, 5); g.translate(0, 0.5, 0);
    R.reins = [0, 1].map(() => { const m = new T.Mesh(g, REIN_M); m.frustumCulled = false; R.root.add(m); return m; }); }
  R.reins.forEach(m => m.visible = true); return R; }
function rideFx(R, k){ R.fx = {k, t: 0, len: PONY[k + 'Len'] || 0.7}; }
function disposeRide(R){ if(R.rider) mount(R, null); if(R.reins) R.reins.forEach(m => m.parent && m.parent.remove(m)); disposePet(R); }
function rideTick(R, t, dt){ const P = R, st = R.st, A = R.rider, sn = Math.sin, cs = Math.cos, o = {};
  P.names.forEach(n => o[n] = [0, 0, 0]);
  const F = R.fx; let fu = 0, fe = 0; if(F){ F.t += dt; fu = F.t / F.len; fe = SS(0, 0.22, fu) * (1 - SS(0.6, 1, fu)); if(fu >= 1) R.fx = null; }
  const stopping = F && F.k === 'stop', gait = stopping && fu > 0.15 ? 'stand' : st.gait, Gt = RIDE_GAITS[gait] || RIDE_GAITS.stand, S = PSTEP[gait];
  const aimAct = A && A.once && (A.once.p === 'draw' || /^throw/.test(A.once.p || '')), sp = (st.aim || aimAct) ? 0.4 : 1, ph = t * Gt[0] * PTAU;
  if(A && A.ride){ A.ride.gait = gait; A.ride.speed = sp; }
  const bob = gait === 'trot' ? Math.abs(sn(ph)) : 0.5 + 0.5 * sn(ph), late = sn(ph - 0.9);
  if(S){ for(const n of ['FL', 'FR', 'BL', 'BR']){ const q = ph - S.c[n] * PTAU, sw = sn(q), lift = Math.max(0, -cs(q)), fr = n[0] === 'F';
      o['leg' + n][0] = S.A * sw * (gait === 'gallop' && !fr ? 1.1 : 1) - (fr ? 0 : lift * 0.25); o['knee' + n][0] = S.K * lift * (fr ? 1 : 0.75); o['hoof' + n][0] = lift * (fr ? 0.7 : 0.4) - Math.max(0, sw) * 0.25; }
    o.neck[0] = (gait === 'walk' ? sn(ph * 2) : gait === 'trot' ? sn(ph * 2) : sn(ph - 0.3)) * S.neck; o.head[0] = -o.neck[0] * 0.65;
    o.body[0] = -S.rock * sp * late; o.body[2] = S.sway * sn(ph);
    o.earL[0] = o.earR[0] = -0.15;   /* ears forward when going */
    const gal = gait === 'gallop' ? 1 : gait === 'trot' ? 0.45 : 0.15;
    o.tail1[0] = -0.5 - gal * 0.7; o.tail2[0] = -0.25 * gal + sn(ph - 0.8) * 0.12 * sp; o.tail3[0] = -0.15 * gal + sn(ph - 1.6) * 0.16 * sp; o.tail2[2] = sn(ph * 0.5) * 0.12; }
  else {   /* 🧍 idle: 3 legs + a resting hind hoof · ear flick · head dip + snort · tail swish */
    const u = (t % 4.2) / 4.2, dip = SS(0.58, 0.68, u) - SS(0.78, 0.95, u), fl = SS(0.25, 0.3, u) - SS(0.32, 0.4, u);
    o.legBR[0] = -0.1; o.kneeBR[0] = 0.45; o.hoofBR[0] = 0.5; o.body[2] = -0.025; o.body[0] = sn(t * 1.6) * 0.008;
    o.neck[0] = 0.28 * dip + sn(t * 1.1) * 0.02; o.head[0] = 0.12 * dip - 0.04; o.head[1] = sn(t * 0.45) * 0.12;
    o.earL[0] = -0.1 + fl * 0.7; o.earR[0] = -0.1; o.earR[2] = sn(t * 0.8) * 0.1;
    o.tail1[0] = -0.35; o.tail2[2] = sn(t * 2.4) * 0.3; o.tail3[2] = sn(t * 2.4 - 0.8) * 0.4; }
  if(st.turn){ const tr = Math.max(-1, Math.min(1, st.turn)), lean = gait === 'gallop' ? 0.16 : gait === 'trot' ? 0.11 : 0.06;
    o.body[2] += -tr * lean; o.neck[1] = tr * 0.28; o.head[1] += tr * 0.22; o.tail2[1] = -tr * 0.3;
    for(const n of ['FL', 'FR', 'BL', 'BR']) o['leg' + n][2] = (n[1] === 'L' ? 1 : -1) * tr * -0.07; }
  let hop = 0;
  if(F && F.k === 'stop'){ o.legBL[0] = o.legBR[0] = -0.5 * fe; o.kneeBL[0] = o.kneeBR[0] = 0.55 * fe; o.legFL[0] = o.legFR[0] += -0.32 * fe; o.kneeFL[0] *= 1 - fe; o.kneeFR[0] *= 1 - fe;
    o.body[0] += -0.13 * fe; o.neck[0] += -0.3 * fe; o.head[0] += 0.12 * fe; o.tail1[0] += -0.3 * fe; }
  if(F && F.k === 'startle'){ o.earL[0] = o.earR[0] = 0.85 * fe; o.neck[0] += -0.3 * fe; o.head[0] += -0.1 * fe; o.body[1] = sn(fu * Math.PI * 3) * 0.16 * fe;
    o.legFL[2] = 0.12 * fe; o.legFR[2] = -0.12 * fe; hop = Math.max(0, sn(Math.min(1, fu * 2.2) * Math.PI)) * 0.035; o.tail1[0] += -0.6 * fe; }
  if(F && F.k === 'toss'){ const up = SS(0, 0.3, fu) - SS(0.3, 0.55, fu), dn = SS(0.35, 0.55, fu) - SS(0.65, 1, fu);
    o.neck[0] += -0.5 * up + 0.22 * dn; o.head[0] += -0.25 * up + 0.1 * dn; o.earL[0] = o.earR[0] = -0.35 * up; o.tail2[2] += sn(fu * 18) * 0.5 * (1 - fu); o.tail1[0] += -0.4 * up; }
  const k = 1 - Math.exp(-dt * 20);
  P.names.forEach(n => { const r = P.J[n].rotation, g = o[n]; r.x += (g[0] - r.x) * k; r.y += (g[1] - r.y) * k; r.z += (g[2] - r.z) * k; });
  const by = (Gt[1] * sp * bob + hop) / PONY.S;   /* world bob = the rider's bob */ P.J.body.position.y = PONY.bodyY + by; R.seat.position.y = -(PONY.bodyY + by) + hop / PONY.S;
  R.root.updateMatrixWorld(true);
  if(A){ poseAvatar(A, 'ride', t, dt);
    const drop = !!aimAct; for(let i = 0; i < 2; i++){ const m = R.reins[i]; R.bits[i].getWorldPosition(_ra);
      if(drop) R.slack.getWorldPosition(_rb); else A.J[i ? 'handR' : 'handL'].getWorldPosition(_rb);
      R.root.worldToLocal(_ra); R.root.worldToLocal(_rb); m.position.copy(_ra); _rb.sub(_ra); const L = _rb.length(); m.scale.set(1, L, 1);
      _rq.setFromUnitVectors(UPV, _rb.multiplyScalar(1 / Math.max(L, 1e-6))); m.quaternion.copy(_rq); } }
  return R; }
/* the grip cards as a read-only table (for the 3D Grip Guide + game chats) */
const GRIPS = {}; for(const [s, tab] of [['main', MAIN], ['off', OFF]]) for(const [k, d] of Object.entries(tab)) if(d.grip) GRIPS[k] = Object.assign({slot: s}, JSON.parse(JSON.stringify(d.grip)));
return {tripoReady: kind => !!triData(kind), tripoTop: kind => { const D = triData(kind); return D ? D.top : null; }, TRI_S: TRI.S, RIG: Object.assign({}, RIG0), LIMBS: JSON.parse(JSON.stringify(LIMBS)), limbs, rigOf, PROP: Object.assign({}, PROP), JNAMES: JNAMES.slice(), BONES: BONES.slice(), PAIRS: PAIRS.map(p => p.slice()), SLOTS, SLOT_ORDER, PRESETS, PAL0: Object.assign({}, PAL0), GRIPS, AIM_MAIN, POSES, CARRY,
  palette, makeAvatar, setSlot, poseAvatar, act, addAct, XACTS: () => Object.keys(XACT), dim, flatPose, playBeats, FLAT_K: FLAT_K.slice(), ACT_AT: Object.assign({}, ACT_AT), TAG_ACTS: ['draw', 'throw', 'tagged', 'relight'], THROW_ACTS: Object.keys(THROWS).map(k => 'throw.' + k), THROWS: JSON.parse(JSON.stringify(THROWS)), throwOf, throwFrom, arrowFrom, ride, RIDE_GAITS: JSON.parse(JSON.stringify(RIDE_GAITS)), BOW: JSON.parse(JSON.stringify(BOW)), grab, showJoints, setMood, avStats, disposeAvatar, lod, lodStats, CARRY_BOOK: JSON.parse(JSON.stringify(CARRY_BOOK)), carryOf, carryBegin, carryEnd, carryGimmick, carrySpeed, carryGap, carrySolve, carryBody, CARRY_GAP, LOD_LAYER: LOD.LAYER, setFace, IPOSES, faceTo, interact, lineSwap, BAKE_OT, LINE,
  PETDEFS, PET_POSES, PET_POSE_OF, makePet, petSlot, petPose, disposePet,
  PONY: Object.assign({}, PONY), PCOATS, RIDE_KINDS: ['pony'], makeRide, mount, rideTick, rideFx, gaitOf, disposeRide, PSTEP: JSON.parse(JSON.stringify(PSTEP)), rigLight: LV, BAKE_M, BAKE_O, BAKE_OS, LINE,
  OUTFITS, TOPS, BOTTOMS, FITS, CLOTH, clothStats,
  VILLAGERS, villager, elderPose, setIdle, idleFor, IDLES: IDK ? IDK.LIST.map(x => Object.assign({}, x)) : [], IDLE_AGES: IDK ? IDK.AGES.slice() : [], HAIRDOS, HAIR_KEYS, FRINGES, FRINGE_KEYS, HL_KEYS, setHair, HAIR_SWING, HAIR_REDO: HREDO, swingStats, ITEM_SPRING, GRIP_SPRING, springStats}; }

window.ThreeChibi = {version: '3d-lod', make(K){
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
    hairdo: HAIR_KEYS_AK[a.hair] || 'short', hl: a.hl > 0 && a.hl < 6 ? a.hl : 0, hlCol: pick(AVK.HAIR_COLS, a.hlColor, 4), ...fitLook(a, top, o2)}; }
/* 👗 h1b: AvatarKit outfit n (0–3 basics · 4–19 fashion sets) → fit n · bottom = 2nd colour, else the set's b2, else the top colour (same) · jacket = the set's jacket colour (varsity = the top colour) */
const AK_FASHION = {0: {b2: '#3B4A6B'}, 1: {same: 1}, 2: {b2: '#3B4A6B'}, 3: {same: 1}, 4: {b2: '#3D6FB6'}, 5: {b2: '#3D6FB6'}, 6: {b2: '#2B3A67'}, 7: {same: 1}, 8: {same: 1}, 9: {b2: '#C8A878'}, 10: {b2: '#3D6FB6'}, 11: {b2: '#6B7A4A'}, 12: {b2: '#B5302E'},
  13: {b2: '#3D6FB6', jacket: '#5B86C7'}, 14: {b2: '#E8D7C3'}, 15: {same: 1}, 16: {b2: '#5B5F6E'}, 17: {same: 1}, 18: {same: 1}, 19: {b2: '#1E2A4A', varsity: 1}};
function fitLook(a, top, o2){ const F = AK_FASHION[a.outfit]; if(!F) return {}; const r = {fit: a.outfit, bottom: o2 || (F.same ? top : F.b2)};
  if(F.jacket || F.varsity) r.jacket = F.varsity ? top : F.jacket; return r; }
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
/* 🔗 h1c (🧊 3DKit chat, 2026-12-05): the kid's OWN avatar on the 3D rig in one call — skin · hair (hairdo + highlights) · colours · own outfit (own: true) · own hat + the game's gear.
   CH.loadOf(avatar, gear) → {load, opt, look, skipped}   avatar = AvatarKit's saved avatar (getMazeData().avatars[name]) · gear = what THIS game hands out:
     {main, off, head, feet, charm, back, body, own, preset}   a key must be in CH.SLOTS[slot] (else it is left out and named in .skipped — never a crash) · false = 'none' ('bare' feet)
     own (default): the kid as drawn = own outfit + nothing in the hands, sneakers, no hat (CH.OWN_BASE) — then the game's gear on top
       head: the game's hat wins; else the kid's AvatarKit acc 👑 Crown → 'crown' · 🧢 Cap → 'cap' in the kid's 2D cap colour
       acc: 👓 → 'glasses' · 🎀 → 'bow' · 🎧 → 'headphones' · 🌸 → 'flower' (CH.SLOTS.acc, colour = accC) — a hat covers 🎀 🎧 🌸 (2D rule), glasses stay
     own: false = a costume: preset (default 'adv') with ITS body + gear — skin · hair · colours still the kid's
   CH.avatarOf(avatar, gear, extra) = CH.makeAvatar(...loadOf) → A   (extra = more makeAvatar options, e.g. {joints: true})
   CH.makeAvatar(CH.loadOf(avatar, gear)) works too. A game swaps gear later with CH.setSlot(A, slot, key) as before. */
const ACC_HEAD = {2: 'crown', 3: 'cap'}, ACC_SLOT = {1: 'glasses', 4: 'bow', 5: 'headphones', 6: 'flower'}, OWN_BASE = {head: 'none', main: 'none', off: 'none', feet: 'sneak', charm: 'none', back: 'none', acc: 'none'};
function loadOf(av, gear){ const RK = rk; gear = gear || {}; const look = lookOf(av), own = gear.own !== false, skipped = [];
  let load = {};
  if(own){ load = Object.assign({}, OWN_BASE);   /* the kid as drawn: no preset gear leaks in (no adv hat / sword / lantern) — the game's gear goes on top */
    const hk = av && ACC_HEAD[av.acc]; if(hk && RK.SLOTS.head[hk]) load.head = hk;
    const ak = av && ACC_SLOT[av.acc]; if(ak && RK.SLOTS.acc[ak]){ load.acc = ak; if(/^#[0-9a-f]{6}$/i.test(av.accC || '')) look.acc = av.accC; }   /* 🎧 h1c2: 👓 🎀 🎧 🌸 */
    if(av && av.acc === 3) look.cap = /^#[0-9a-f]{6}$/i.test(av.accC || '') ? av.accC : AVK.OUTFIT_COLS[((av.outfitColor | 0) + 3) % 10]; }   /* = AvatarKit's 2D cap colour */
  else { const pk = gear.preset != null ? gear.preset : 'adv'; if(RK.PRESETS[pk]){ load.preset = pk; load.body = RK.PRESETS[pk].body; } else skipped.push('preset:' + pk); }   /* costume: the preset's own body (not the kid's tee / dress) */
  if(own && gear.preset != null) skipped.push('preset:' + gear.preset + ' (own)');
  for(const s of RK.SLOT_ORDER){ if(!(s in gear) || gear[s] == null) continue; const k = gear[s] === false ? (s === 'feet' ? 'bare' : 'none') : String(gear[s]);
    if(RK.SLOTS[s][k]) load[s] = k; else skipped.push(s + ':' + k); }
  return {load, opt: {look, own}, look, skipped}; }
function avatarOf(av, gear, extra){ const r = loadOf(av, gear), A = rk.makeAvatar(r.load, Object.assign({}, r.opt, extra || {})); A.loadOf = r; return A; }
const rk = rigKit(K);
/* ================= 🧍 3d-base1 ONE family body (🧊 3DKit chat, Aowu 2026-12-19 08:35 Bangkok "All 13 games on Tripo" · 08:36 "if any game see and need to fix its one fix for all games") =================
   Every 3D game makes the player with CH.makeAvatar(load, Object.assign({look}, CH.baseOf(av))) → the SAME Tripo Fem / Masc body the kid picked once, in every game.
   Body fixes live HERE (ThreeChibi + ThreeChibiBodies), never in a game. The pick, first found wins:
     ① this device's pick (localStorage 'sp_b3:<player>', CH.baseSet) · ② av.b3 = the pick kept on the server in the kid's avatar record (Code.gs saveBody3d, every avatar getter carries it)
     ③ 🧳 Avateer's own save (G.save.build, any of the 3 files on this device) · else not picked yet → a steady guess by name (CH.baseGet = null, so a game may ask with CH.basePick)
   No ThreeChibiBodies on the page → baseOf = {} (the recipe chibi, never a crash). */
const BASE = {KEY: 'sp_b3:', fns: [], card: null};
const okB = b => b === 'fem' || b === 'masc' ? b : null;
const lsGet = k => { try { return typeof localStorage !== 'undefined' && localStorage ? localStorage.getItem(k) : null; } catch(e){ return null; } };
const lsSet = (k, v) => { try { if(typeof localStorage !== 'undefined' && localStorage) localStorage.setItem(k, v); } catch(e){} };
function baseWho(name){ return String(name || (typeof window !== 'undefined' && window.CURRENT_PLAYER) || 'guest'); }
function avateerBuild(who){ let best = null, at = -1; for(let s = 1; s <= 3; s++){ try { const f = JSON.parse(lsGet('sp_save:avateer:' + who + ':' + s) || 'null'), d = f && f.data, t = Number(f && f.at || d && d.at || 0);
    if(d && okB(d.build) && t >= at){ at = t; best = d.build; } } catch(e){} } return best; }   /* the newest Avateer file with a body pick */
function baseGet(av, name){ const who = baseWho(name); return okB(lsGet(BASE.KEY + who)) || okB(av && av.b3) || avateerBuild(who) || null; }
function baseGuess(who){ let h = 7; for(const c of String(who)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 2 ? 'masc' : 'fem'; }
function baseOf(av, name){ if(!rk.tripoReady('fem')) return {}; const who = baseWho(name); return {body: 'tripo', build: baseGet(av, who) || baseGuess(who)}; }
function baseSet(name, b){ b = okB(b); if(!b) return null; const who = baseWho(name); lsSet(BASE.KEY + who, b);
  try { const run = typeof google !== 'undefined' && google.script && google.script.run; if(run && who !== 'guest') run.withFailureHandler(() => {}).saveBody3d(who, b); } catch(e){}   /* server copy = the other devices (no avatar record yet → this device only) */
  BASE.fns.slice().forEach(fn => { try { fn(b, who); } catch(e){} }); return b; }
function onBase(fn){ if(typeof fn === 'function') BASE.fns.push(fn); return () => { const i = BASE.fns.indexOf(fn); if(i >= 0) BASE.fns.splice(i, 1); }; }
/* 🪞 the pick card + its pictures live in ThreeChibiBodies (ThreeChibiBaseCard: Tripo-only, keeps ThreeChibi ≤ 300 KB) */
const BCARD = typeof window !== 'undefined' && window.ThreeChibiBaseCard ? window.ThreeChibiBaseCard({T, K, rk, loadOf, BASE, baseGet, baseSet, baseGuess, baseWho}) : null;
const basePic = (...a) => BCARD ? BCARD.basePic(...a) : '';
function basePick(av, o){ const who = baseWho(o && o.name), cur = baseGet(av, who); return BCARD ? BCARD.basePick(av, o) : Promise.resolve(cur || baseGuess(who)); }
return Object.assign({AVK, lookOf, baseOf, baseGet, baseSet, basePick, basePic, onBase, BASE_KEY: BASE.KEY, SAMPLES, hairOn, makeChibi, disposeTree, ACTS, play, poseChibi, loadOf, avatarOf, ACC_HEAD: Object.assign({}, ACC_HEAD), ACC_SLOT: Object.assign({}, ACC_SLOT), OWN_BASE: Object.assign({}, OWN_BASE)}, rk); }};
})();
