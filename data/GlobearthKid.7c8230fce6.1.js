
(function(){
'use strict';
const SRC = {}, ORDER = ['ThreeKit', 'ThreeChibi', 'ThreeChibiHair', 'ThreeChibiIdle', 'ThreeChibiCloth', 'ThreeChibiShoulder', 'ThreeChibiShapes', 'ThreeChibiPony', 'ThreeChibiFace', 'ThreeChibiBodies', 'ThreeGear', 'ThreeGear_hold', 'ThreeGear_hold2', 'ThreeGear_extras', 'ThreeGear_back', 'ThreeGear_back2'];
const STAND = {fem: 'f03', masc: 'm03'};   /* idles with the face up */
let K = null, CH = null, T = null, cam = null, cv = null, M = null, state = 'off', going = null, got = null, last = 0, ms = 0;
function script(q, url){ return new Promise((ok, bad) => { const e = document.createElement('script'); e.src = url; if(q.integrity) e.integrity = q.integrity; e.crossOrigin = 'anonymous'; e.charset = 'utf-8'; e.async = false; e.onload = ok; e.onerror = () => { e.remove(); bad(new Error('file')); }; document.head.appendChild(e); }); }
/* the kit goes first, then the rest side by side (async = false keeps the running order); a file that fails comes from its copy */
function files(){ if(got) return got; const one = async n => { const q = SRC[n]; if(!q || q.done) return; if(q.css && !q.css.done){ q.css.done = true; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = q.css.src; if(q.css.integrity) l.integrity = q.css.integrity; l.crossOrigin = 'anonymous'; document.head.appendChild(l); }
    try { await script(q, q.src); } catch(e){ if(!q.alt) throw e; await script(q, q.alt); } q.done = true; };
  got = Promise.all(ORDER.map(one)).then(() => { if(!window.ThreeKit || !window.ThreeChibi) throw new Error('no 3D body on this page'); return true; }); got.catch(() => { got = null; }); return got; }
const keyOf = (av, name) => name + '|' + JSON.stringify(av || {});
function off(e){ state = 'off'; try { console.warn('[globearth kid]', e && e.message || e); } catch(x){} return false; }
function boot(){ if(K) return Promise.resolve(K); const ld = UI.loading, done = UI.loaded, back = () => { UI.loading = ld; UI.loaded = done; };
  cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;left:-9999px;top:0;width:200px;height:240px;pointer-events:none'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); UI.loading = () => {}; UI.loaded = () => {};   /* the kit's own full-screen loader stays away */
  return window.ThreeKit.boot({canvas: cv, root: document.body, store: 'globearthkid', page: 'Globearth', meter: false, surf: false, solid: false}).then(k => { back(); if(!k) throw new Error('kit'); K = k; T = K.T; CH = window.ThreeChibi.make(K); K.scene.background = null; K.preset('softcel', 'high'); K.inkBold(1);
    cam = new T.PerspectiveCamera(20, 1, 0.1, 40); return K; }, e => { back(); throw e; }); }
/* 🎭 the four moves of Globearth for the 3D body (same names and same contact moment, 0.22 s, as the drawn ones in AvatarActs). jump = how high the feet leave the table, turn = how far the kid turns to the globe */
const ez = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, bw = (u, a, b, c, d) => ez((u - a) / (b - a)) * (1 - ez((u - c) / (d - c)));
const hop = (u, a, b, h) => u > a && u < b ? 4 * h * (u - a) * (b - u) / (b - a) / (b - a) : 0;
let side = 1;
const EXTRA = {'globearth.point': {turn: u => 0.25 * bw(u, 0, 0.2, 0.75, 1.1)}, 'globearth.found': {jump: u => hop(u, 0.2, 0.5, 0.09)}, 'globearth.cheer': {jump: u => hop(u, 0.2, 0.58, 0.15) + hop(u, 0.74, 1.06, 0.09)}};
const both = (a, b, c, d) => [['armR', 0, a], ['armR', 2, b], ['elbowR', 0, c], ['armL', 0, a], ['armL', 2, -b], ['elbowL', 0, d == null ? c : d]], crouch = k => [['legL', 0, -0.62 * k], ['legR', 0, -0.62 * k], ['kneeL', 0, 1.15 * k], ['kneeR', 0, 1.15 * k], ['ankleL', 0, -0.52 * k], ['ankleR', 0, -0.52 * k], ['chest', 0, 0.24 * k]];
function moves(){ if(!CH.addAct || CH.XACTS().includes('globearth.cheer')) return; const go = f => (o, u, A, L) => f(u, (w, xs) => { if(w > 0) for(const [n, i, v] of xs) L(n, i, v, w); });
  /* the hand on the globe's side plants the flag */
  CH.addAct('globearth.point', {fit: false, len: 1.15, at: 0.22, ease: 18, face: [[0, 'focused'], [0.22, 'joy'], [0.8, 'happy']], fn: go((u, l) => { const p = side > 0 ? 'L' : 'R', q = side > 0 ? 'R' : 'L', k = side > 0 ? -1 : 1; l(bw(u, 0, 0.12, 0.12, 0.22), [['arm' + p, 0, 0.7], ['arm' + p, 2, 0.35 * k], ['elbow' + p, 0, -0.9], ['chest', 1, -0.3 * k], ['chest', 0, -0.08]]);
    l(bw(u, 0.12, 0.24, 0.72, 1.1), [['arm' + p, 0, -1.7], ['arm' + p, 2, 0.5 * k], ['elbow' + p, 0, -0.05], ['chest', 0, 0.14], ['chest', 1, 0.2 * k], ['head', 0, -0.2], ['arm' + q, 0, 0.45], ['arm' + q, 2, -0.35 * k], ['elbow' + q, 0, -0.5], ['leg' + q, 0, 0.22], ['leg' + p, 0, -0.3], ['knee' + p, 0, 0.3]]); })});
  CH.addAct('globearth.found', {fit: false, len: 1.2, at: 0.22, ease: 18, face: [[0, 'focused'], [0.22, 'joy'], [0.95, 'happy']], fn: go((u, l) => { l(bw(u, 0, 0.13, 0.15, 0.24), crouch(0.8).concat([['armR', 0, 0.4], ['elbowR', 0, -1.4]]));
    l(bw(u, 0.15, 0.27, 0.8, 1.15), [['armR', 0, -0.5], ['armR', 2, 2.45], ['elbowR', 0, -0.25], ['armL', 0, 0.15], ['armL', 2, -0.6], ['elbowL', 0, -1.5], ['head', 0, -0.18], ['head', 2, 0.1], ['chest', 2, -0.08]]); l(bw(u, 0.24, 0.32, 0.38, 0.5), [['kneeL', 0, 0.9], ['legL', 0, -0.35]]); })});
  CH.addAct('globearth.oops', {fit: false, len: 1.6, at: 0.22, ease: 12, face: [[0, 'surprised'], [0.3, 'sad'], [0.7, 'thinking'], [1.3, 'happy']], fn: go((u, l) => { l(bw(u, 0, 0.2, 0.4, 0.65), [['chest', 0, 0.3], ['head', 0, 0.3], ['armR', 0, -0.25], ['armL', 0, -0.25], ['kneeL', 0, 0.2], ['kneeR', 0, 0.2], ['legL', 0, -0.1], ['legR', 0, -0.1]]);
    l(bw(u, 0.42, 0.68, 1.2, 1.55), [['armR', 0, -0.95], ['armR', 2, -0.12], ['elbowR', 0, -1.75], ['armL', 0, -0.5], ['armL', 2, 0.22], ['elbowL', 0, -1.25], ['head', 2, 0.2 + Math.sin(u * 12) * 0.05], ['head', 0, -0.1], ['chest', 2, 0.06]]); })});
  CH.addAct('globearth.cheer', {fit: false, len: 1.7, at: 0.22, ease: 18, face: [[0, 'happy'], [0.2, 'joy'], [1.4, 'happy']], fn: go((u, l) => { l(bw(u, 0, 0.14, 0.15, 0.24), crouch(1).concat(both(0.55, 0.3, -0.5)));
    l(bw(u, 0.15, 0.28, 1.25, 1.65), both(-0.3, 2.35 + Math.sin(u * 17) * 0.13, -0.15).concat([['head', 0, -0.2], ['chest', 0, -0.08]])); l(Math.max(bw(u, 0.24, 0.32, 0.44, 0.56), bw(u, 0.78, 0.84, 0.94, 1.03)), [['kneeL', 0, 0.85], ['kneeR', 0, 0.6], ['legL', 0, -0.25], ['legR', 0, 0.1], ['ankleL', 0, 0.4], ['ankleR', 0, 0.4]]); l(Math.max(bw(u, 0.56, 0.62, 0.66, 0.75), bw(u, 1.03, 1.09, 1.13, 1.3)), crouch(0.5)); })}); }
function build(av, name){ moves(); const L = CH.loadOf(av || {}), base = CH.baseOf(av || {}, name);
  const A = CH.makeAvatar(Object.assign({}, L.load || {}, {main: 'none', off: 'none'}), Object.assign({}, L.opt || {}, {look: L.look || CH.lookOf(av || {})}, base, {idle: STAND[base.build] || STAND.fem, idleSeed: 7}));
  const H = new T.Group(); H.add(A.root); K.scene.add(H); CH.poseAvatar(A, 'tpose', 0, 0.5); const b = new T.Box3(), hat = (L.load || {}).head; if(hat && hat !== 'none') CH.setSlot(A, 'head', 'none'); A.root.updateMatrixWorld(true); const h = Math.max(0.6, b.setFromObject(A.root).max.y); if(hat && hat !== 'none') CH.setSlot(A, 'head', hat);
  H.scale.setScalar(1 / h); try { if(CH.wearGear) CH.wearGear(A, av || {}, {ride: false}); } catch(e){ console.warn('[globearth kid] gear', e); }
  for(let i = 0; i < 10; i++) CH.poseAvatar(A, 'idle', i * 0.05, 0.05); return {A, H, t: 0.5, act: null, yaw: 0.4}; }
function drop(){ if(!M) return; K.scene.remove(M.H); try { CH.gearOff && CH.gearOff(M.A); CH.disposeAvatar && CH.disposeAvatar(M.A); } catch(e){} M = null; }
/* build the body; the same kid again = at once */
function start(av, name){ const key = keyOf(av, name); if(M && M.key === key){ state = 'ready'; return Promise.resolve(true); } if(going) return going; state = 'loading'; const t0 = performance.now();
  going = files().then(boot).then(() => { drop(); M = build(av, name); M.key = key; light(); size(120, 140, 1); cam.updateMatrixWorld(); K.render(cam); state = 'ready'; ms = Math.round(performance.now() - t0); return true; }).catch(off).then(r => { going = null; return r; }); return going; }
function light(){ const s = K.sun, t = s.target.position; s.position.set(t.x - 4, t.y + 7, t.z + 7); s.color.set('#ffe6bd'); s.updateMatrixWorld(); if(K.hemi && !(K.hemi.intensity > 2.3)) K.hemi.intensity = 2.3; }   /* the workshop lamp: warm, from the upper left */
let up = 0;   /* a jump moves the camera, not the body: a skirt would fly up to the waist */
const BODY = 0.76, FEET = 6;   /* the body is this part of the picture's height; the rest = room for arms and a jump */
function size(w, h, dp){ const W = Math.round(w * dp), Hh = Math.round(h * dp); if(cv._w !== W || cv._h !== Hh){ cv._w = W; cv._h = Hh; K.resize(W, Hh); }
  const d = 6, el = 0.13, span = 1 / BODY, a = 2 * Math.atan(span / 2 / d) * 180 / Math.PI, mid = span / 2 - FEET / h * span - up; cam.fov = a; cam.aspect = w / h; cam.position.set(0, mid + d * Math.sin(el), d * Math.cos(el)); cam.lookAt(0, mid, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
function draw(g, o){ if(state !== 'ready' || !M) return false; const n = performance.now(), dt = Math.min(0.066, last ? (n - last) / 1000 : 0.033); last = n; M.t += dt;
  try { if(o.act && M.act !== o.act){ M.act = o.act; side = Math.sign(o.yaw || 1); M.x = EXTRA[o.act.key] || {}; M.at = M.t; CH.XACTS().includes(o.act.key) ? CH.act(M.A, o.act.key) : CH.playBeats(M.A, o.act.key, {who: o.who}); } else if(!o.act) M.act = null;
    M.yaw += ((o.yaw || 0) - M.yaw) * (1 - Math.exp(-dt * 6)); const u = M.t - (M.at || -9), x = M.x || {}; M.H.rotation.y = M.yaw + (x.turn ? x.turn(u) * Math.sign(o.yaw || 1) : 0); up = x.jump ? x.jump(u) : 0; CH.poseAvatar(M.A, 'idle', M.t, dt); size(o.w, o.h, o.dp); K.render(cam); g.drawImage(cv, 0, 0, o.w, o.h); return true; }
  catch(e){ return off(e); } }
function dispose(){ if(K) drop(); state = 'off'; }
window.GlobearthKid = {sources(o){ Object.keys(o).forEach(n => { SRC[n] = SRC[n] || o[n]; }); }, files, start, draw, dispose, info: () => ({state, ms, tri: K ? K.renderer.info.render.triangles : 0, calls: K ? K.renderer.info.render.calls : 0}), get state(){ return state; }};
})();
