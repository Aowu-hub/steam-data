
/* ================= 🧊 ThreeKit 3d-k1 ================= */
(function(){
'use strict';
const VERSION = '3d-tex1';
const THREE_FULL = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
const $ = id => document.getElementById(id);
/* 🛡️ 3d-safe1 the last line of every fragment shader (see GUARD in start) */
function guardFS(src, mark){ if(typeof src !== 'string' || src.indexOf('out highp vec4 pc_fragColor') < 0 || src.indexOf('kitMain0') >= 0) return src; const re = /\bvoid\s+main\s*\(\s*(?:void)?\s*\)/; if(!re.test(src)) return src;
  return src.replace(re, 'void kitMain0()') + '\nvoid main(){ kitMain0(); uvec4 kb = floatBitsToUint(pc_fragColor) & uvec4(0x7f800000u); if(kb.r == 0x7f800000u || kb.g == 0x7f800000u || kb.b == 0x7f800000u || kb.a == 0x7f800000u) pc_fragColor = vec4(' + (mark ? '9.0, 0.0, 9.0' : '0.0, 0.0, 0.0') + ', 1.0); else pc_fragColor = clamp(pc_fragColor, -60000.0, 60000.0); }\n'; }
/* the kit's own overlays: made once, inside the game's root, if the page has none */
function ensureUi(root){ root = root || $('app') || document.body; const mk = (id, cls, html) => { if($(id)) return; const d = document.createElement('div'); d.id = id; if(cls) d.className = cls; if(html) d.innerHTML = html; root.appendChild(d); };
  mk('meter', 'hidden', '📊 …'); mk('perf', 'hidden'); mk('toast', 'k-toast');
  mk('card', 'hidden', '<div><div class="big" id="card-i">🧊</div><h3 id="card-h"></h3><p id="card-p"></p><button class="chip on" id="card-b" data-sound="tap">🔁 Try again</button></div>'); }
function card(icon, h, p, btn, fn){ $('card-i').textContent = icon; $('card-h').textContent = h; $('card-p').textContent = p; const b = $('card-b'); b.textContent = btn || '🔁 Try again'; b.onclick = fn || (() => location.reload()); $('card').classList.remove('hidden'); }

/* ================= 🧱 polygon ladder: round primitives get more segments (×√step each way); boxes, pyramids (< 6 sides), gems, extrudes + FX planes keep their shape.
   Each primitive remembers how it was made (WeakMap), so a step change rebuilds every builder IN PLACE — no page reload (the Apps Script frame can't reload itself). ================= */
function polyT(T0, POLY){
  const T = Object.assign({}, T0), s = () => Math.sqrt(POLY.f), r = (n, min) => Math.max(min || 1, Math.round(n * s()));
  const FIX = {
    CylinderGeometry: a => { if((a[3] == null ? 32 : a[3]) >= 6) a[3] = r(a[3] == null ? 32 : a[3]); return a; },
    ConeGeometry: a => { if((a[2] == null ? 32 : a[2]) >= 6) a[2] = r(a[2] == null ? 32 : a[2]); return a; },
    IcosahedronGeometry: a => { a[1] = Math.max(0, Math.round(((a[1] || 0) + 1) * s()) - 1); return a; },
    TorusGeometry: a => { a[2] = r(a[2] == null ? 12 : a[2]); a[3] = r(a[3] == null ? 48 : a[3]); return a; },
    LatheGeometry: a => { a[1] = r(a[1] == null ? 12 : a[1]); return a; },
    SphereGeometry: a => { a[1] = r(a[1] == null ? 32 : a[1], 3); a[2] = r(a[2] == null ? 16 : a[2], 2); return a; }};
  Object.keys(FIX).forEach(name => { const Base = T0[name];
    T[name] = class extends Base { constructor(...a){ super(...FIX[name](a.slice())); POLY.pm.set(this, {name, a, ops: []}); }
      applyMatrix4(m){ const p = POLY.pm.get(this); if(p) p.ops.push(m.clone()); return super.applyMatrix4(m); }
      copy(src, rec){ super.copy(src, rec); const p = POLY.pm.get(src); if(p) POLY.pm.set(this, {name: p.name, a: p.a, ops: p.ops.slice()}); return this; } }; });
  T.polyRegen = g => { const p = POLY.pm.get(g); if(!p) return g; let n = POLY.cache.get(g); if(n) return n;
    n = new T[p.name](...p.a); p.ops.forEach(m => T0.BufferGeometry.prototype.applyMatrix4.call(n, m)); POLY.pm.set(n, {name: p.name, a: p.a, ops: p.ops.slice()}); POLY.cache.set(g, n); return n; };
  T.Base = T0; return T; }

/* ================= ▶ boot: load three.js (the page's importmap) behind the UiKit loader · 3 s "slow" line · friendly cards → start() ================= */
function boot(o){ o = Object.assign({store: 'threekit', kind: ['🧊', 'Building the 3D world', 'bob'], page: '', player: ''}, o || {});
  const PERF = {pageMs: performance.now(), threeMs: 0, buildMs: 0, firstMs: 0, fps: [], worst: 0, heat: '', sent: false, pr: 1};
  ensureUi(o.root);
  /* ⏳ 3d-load1: one loading screen for every 3D game (ThreeLoad.html): real 0–100 %, off only when engine + models + surface pictures + shaders are ready. LD = null (a page that hides the loader itself, boot({load: false})) → the old way */
  let ld0 = null; try { ld0 = window.ThreeLoad && o.load !== false ? ThreeLoad.open(o) : null; } catch(e){ console.warn('[3dload]', e); }
  const TL = window.ThreeLoad, LD = PERF.LD = ld0, TP = window.ThreeProps, PIC = window.ThreeSurf && o.surf !== false && window.ThreeSurf.stack;
  try { UI.KINDS[o.kindKey || 'lab3d'] = o.kind; } catch(e){} if(!LD) try { UI.loading(o.kindKey || 'lab3d'); } catch(e){}
  const slowT = LD ? 0 : setTimeout(() => { const t = document.querySelector('.ui-loader-text'); if(t) t.innerHTML = '🐢 Still loading the 3D engine… (slow internet?)'; }, 3000);   /* house rule: the "taking long" line after 3 s */
  function fail(kind, err){ clearTimeout(slowT); try { console.warn('[3dkit]', kind, err); } catch(e){}
    if(LD && kind === 'net' && TL.fail(LD)) return; if(LD) TL.close(LD); else try { UI.loaded(); } catch(e){}
    if(kind === 'gl') card('🧊', 'This device can’t draw 3D', 'Its browser has 3D pictures (WebGL) turned off — the rest of STEAM Playground still works.', '◀ Back', () => history.back());
    else card('📡', 'Can’t load the 3D engine', 'The 3D engine comes from the internet (jsDelivr). Check the Wi-Fi and try again.'); }
  const t0 = performance.now();
  /* everything from the internet comes side by side: engine · the model families this game named · the 3 surface pictures (not on 🪶 Low) */
  let low = false; try { const st = JSON.parse(sessionStorage.getItem(o.store + '.look') || 'null'), au = JSON.parse(localStorage.getItem(o.store + '.auto') || 'null'); low = st && st.preset ? st.preset === 'low' : !!(au && au.pick === 'low'); const q = (/[?&]shading=(high|mid|low)\b/.exec(location.search) || [])[1] || localStorage.getItem(o.store + '.shading'); if(q === 'low') low = true; } catch(e){}
  const add = (n, p, w) => LD ? TL.part(LD, n, p, w) : p, eng = add('engine', import('three').catch(() => import(THREE_FULL)), 3), fams = !TP || !TP.need ? [] : o.props ? [].concat(o.props) : ['all'];
  const fam = Promise.all(fams.map(f => add(f, TP.need(f), f === 'all' ? 3 : 1))).then(r => r.every(Boolean)); fam.catch(() => {});
  const pics = PIC && !low ? add('pictures', PIC().catch(() => null), 2) : Promise.resolve(null);
  return new Promise(res => { eng.then(T => { PERF.threeMs = performance.now() - t0; let K = null;
    try { K = start(T, o, PERF, slowT, fail); } catch(e){ console.error(e); fail('gl', e); return; } if(!K) return;
    window.ThreeKit.kit = K; try { document.dispatchEvent(new Event('threekit')); } catch(e){}   /* 🐾 3d-cs1: the last booted kit, so a builder called with no K (CreatursueCreatures.make(id)) can find it */
    /* ✂️ 3d-pr7: the 3D pool's families come in BEFORE the game starts (still behind this loader) · boot({props: ['fm', 'gd']}) = just those · no props = every family · the whole file (offline / tests) answers at once */
    fam.then(async ok => { if(!ok) return fail('net', new Error('ThreeProps families did not load: ' + [].concat(o.props || 'all').join(' ')));
      if(LD){ const got = await Promise.race([pics, new Promise(r => setTimeout(() => r(0), 10000))]);   /* ⏳ 3d-load1: the surface pictures are in before the first model is built (they used to pop in seconds later) · at most 10 s, then they fade in later like before */
        if(got && K.SURF && K.SURF.load && !(K.LOOK && K.LOOK.preset === 'low')){ await K.SURF.load(); K.SURF.show(1); }
        TL.stage(LD, 'build'); await TL.painted(); }
      res(K); }); }, e => fail('net', e)); }); }

function start(T0, o, PERF, slowT, fail){
const POLY = {f: 1, pm: new WeakMap(), cache: new Map()};
const T = polyT(T0, POLY), polyRegen = T.polyRegen;
/* ================= 🎨 presets + look state (read BEFORE the world is built, so a saved 🧱 step builds once at that step) ================= */
const LAYERS = [['smooth', '🫧', 'Smooth'], ['warm', '🌗', 'Warm/cool'], ['paint', '🎨', 'Painted'], ['facets', '🧩', 'Facets'], ['ao', '🌑', 'Soft AO'], ['fog', '🌫️', 'Fog'], ['sky', '🌅', 'Sky'],
  ['motes', '✨', 'Motes'], ['grass', '🌾', 'Meadow'], ['sway', '🍃', 'Sway'], ['outline', '✏️', 'Outline'], ['rim', '💡', 'Rim'], ['glow', '🌟', 'Glow']];
/* 3d-t1b (Aowu D10, 2026-11-29 02:32): 🌟 High = default (all but 🧩 facets · 🧱 ×3 · 🔍 ×2) · 🌿 Med = battery saver (High without 🌾 meadow · ✨ motes · 🌟 glow) · 🪶 Low = old phones (×1 · core layers · 🔍 ×1); pr 0 = the device's own start sharpness */
const PRESETS = {
  t0:   {name: '🧊 T0',   poly: 1, pr: 0, L: {facets: 1, outline: 1}},
  low:  {name: '🪶 Low',  poly: 1, pr: 1, L: {smooth: 1, warm: 1, paint: 1, ao: 1, fog: 1, outline: 1}},
  med:  {name: '🌿 Med',  poly: 3, pr: 2, L: {smooth: 1, warm: 1, paint: 1, ao: 1, fog: 1, sky: 1, sway: 1, outline: 1, rim: 1}},
  high: {name: '🌟 High', poly: 3, pr: 2, L: {smooth: 1, warm: 1, paint: 1, ao: 1, fog: 1, sky: 1, motes: 1, grass: 1, sway: 1, outline: 1, rim: 1, glow: 1}}};
const DEF_PRE = 'high', QS = new URLSearchParams(location.search), AUTO_Q = QS.get('auto') || '';   /* ?auto=0 = never auto-pick · ?auto=watch = skip the device check, only the fps watch (tests) */
const KEY_LOOK = o.store + '.look', KEY_AUTO = o.store + '.auto';
const LOOK = {L: {}, preset: DEF_PRE, poly: 3, pr: 2, cost: null, busy: false, auto: null, chosen: false};
(function restore(){ let st = null, au = null; try { st = JSON.parse(sessionStorage.getItem(KEY_LOOK) || 'null'); } catch(e){} try { au = JSON.parse(localStorage.getItem(KEY_AUTO) || 'null'); } catch(e){}
  const pq = QS.get('look'), pp = +QS.get('poly');
  LOOK.chosen = !!(PRESETS[pq] || st); if(!LOOK.chosen && au && au.pick === 'low' && AUTO_Q !== '0') LOOK.auto = au;   /* 🪶 an earlier visit found this device weak */
  const pre = PRESETS[pq] ? pq : st && st.preset ? st.preset : LOOK.auto ? 'low' : DEF_PRE, P = PRESETS[pre === 'custom' ? DEF_PRE : pre];
  LOOK.preset = pre; LOOK.L = Object.assign({}, st && !PRESETS[pq] && st.L ? st.L : P.L);
  LOOK.poly = [1, 2, 3, 4, 6, 8, 10, 16].includes(pp) ? pp : st && st.poly ? st.poly : P.poly;
  LOOK.pr = st && !PRESETS[pq] && st.pr ? st.pr : P.pr; })();
POLY.f = LOOK.poly;
/* ================= helpers ================= */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sm = t => t * t * (3 - 2 * t);
const E = {out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, back: t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }};
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
let seed = 20261128; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   /* ONE seeded random for the whole game: same world every visit */
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const V3 = (x, y, z) => new T.Vector3(x, y, z);
const med = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1]; };
const isPhone = (() => { try { return matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820; } catch(e){ return false; } })();
const isDesk = (() => { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch(e){ return false; } })();
function sound(k){ try { if(window.UISound) UISound.play(k); } catch(e){} }
function tone(f, d, o){ try { if(window.UISound && UISound.tone) UISound.tone(f, d, o || {}); } catch(e){} }
function toast(s, ms){ const el = $('toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms || 2200); HITCH.mark('💬 toast'); }

/* ================= 🖥️ renderer — phone rules (plan §5) ================= */
const cv = o.canvas || $('gl'); let renderer;
try { renderer = new T.WebGLRenderer({canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance'}); } catch(e){ fail('gl', e); return null; }
/* 🛡️ 3d-safe1 no black squares, ever (Aowu 2026-12-20 08:48 "black square and glitcher shouldnt happen in any game"): one broken pixel (NaN / infinite: pow of a tiny negative, normalize of a zero
   normal, too-bright light) is spread by a glow pass into a big black square on phone chips. EVERY fragment shader of the page (kit · looks · a game's own · .glb) gets the same last line here:
   a broken value → 0, a huge one → capped. Bits are compared (not isnan: phone compilers drop that). The normals chunk never normalizes zero. ThreeKit.guardFS / K.GUARD for tests · ?guard=0 = off · ?guard=mark = broken pixels glow magenta (look tests). */
const GUARD = {on: QS.get('guard') !== '0', n: 0};
if(GUARD.on){ try { const gl0 = renderer.getContext(), ss0 = gl0.shaderSource; gl0.shaderSource = function(sh, src){ const g = guardFS(src, QS.get('guard') === 'mark'); if(g !== src) GUARD.n++; return ss0.call(gl0, sh, g); }; } catch(e){ console.warn('[3dkit] guard', e); }
  const nb = T0.ShaderChunk && T0.ShaderChunk.normal_fragment_begin; if(nb && nb.indexOf('normalize( vNormal )') > 0) T0.ShaderChunk.normal_fragment_begin = nb.replace('normalize( vNormal )', '( dot( vNormal, vNormal ) > 1e-12 ? normalize( vNormal ) : vec3( 0.0, 0.0, 1.0 ) )'); }
renderer.setClearColor(0x000000, 0);
/* 🪶 weak device → the Low look, picked BEFORE the world is built (software 3D · old phone GPUs · ≤ 2 GB / ≤ 2 cores); the live fps watch (K.watchFrame) catches the rest */
const GPU = (() => { try { const gl = renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info'); return String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || ''); } catch(e){ return ''; } })();
function weakWhy(){ if(/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(GPU)) return 'software 3D'; if(/Mali-(4\d\d|T[67]\d\d)|Adreno \(TM\) [34]\d\d|PowerVR SGX/i.test(GPU)) return 'old GPU';
  const mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency; if(mem && mem <= 2) return mem + ' GB memory'; if(cores && cores <= 2) return cores + ' CPU cores'; return ''; }
function autoLow(why){ LOOK.auto = {pick: 'low', why, at: new Date().toISOString().slice(0, 16)}; try { localStorage.setItem(KEY_AUTO, JSON.stringify(LOOK.auto)); } catch(e){}
  LOOK.preset = 'low'; LOOK.L = Object.assign({}, PRESETS.low.L); LOOK.pr = PRESETS.low.pr; }
function forgetAuto(){ LOOK.auto = null; try { localStorage.removeItem(KEY_AUTO); } catch(e){} }
if(!LOOK.chosen && !LOOK.auto && AUTO_Q !== '0' && AUTO_Q !== 'watch'){ const w = weakWhy(); if(w){ autoLow(w); LOOK.poly = POLY.f = 1; } }
/* 📐 3d-k2 K.resize(w, h) = draw into a box (not the whole window) · K.resize(el) = follow an element's size · K.resize(null) = the window again */
/* 📐 3d-rs (📨 🏷️ Tagout tg-r0c, Aowu 2026-12-05 "it needs a rule"): with no K.resize the kit draws at the canvas's OWN CSS box (fit 'box', default), never the window → no squeeze under a game bar / stage / notch.
   🛟 unstyled canvas (its CSS box follows its buffer — 3d-rs2: probed once by growing the buffer 64 px on the first non-zero box, before any setSize; catches height: 100% of a parent with no height too) or a box bigger than the window → the old window way · boot({fit: 'window'}) = the old way on purpose · a hidden canvas (0 box) is skipped */
const BOX = {w: 0, h: 0, el: null, fit: o.fit === 'window' ? 'window' : 'box', own: null, big: false};
function ownBox(){ if(BOX.fit !== 'box' || BOX.own === false) return false; const w = cv.clientWidth, h = cv.clientHeight;
  if(BOX.own === null){ if(w < 1 || h < 1) return true; const W0 = cv.width, H0 = cv.height; cv.width = W0 + 64; cv.height = H0 + 64; const dep = cv.clientWidth !== w || cv.clientHeight !== h; cv.width = W0; cv.height = H0;   /* 3d-rs2: probe once, before any setSize — does the CSS box follow the buffer? */
    BOX.own = !dep; if(dep) console.warn('[3dkit] 📐 the canvas width / height follows its buffer (no CSS size, or height: 100% of a parent with no height) → drawing at the window size (give the canvas a real CSS box)'); }
  /* 🐞 st-r32 (Aowu 2026-12-31 "when change landscape + portrait … a press move up 1 space"): a turning phone tells the old window size for a moment, so the box looks too big. Asked again every time, never remembered: before, one such moment kept the window size until a reload, the picture was squeezed by the game bar and every tap landed too high */
  const big = w > innerWidth + 2 || h > innerHeight + 2; if(BOX.own && big && !BOX.big) console.warn('[3dkit] 📐 canvas box ' + w + '×' + h + ' is bigger than the window → window size'); BOX.big = big;
  return BOX.own !== false && !big; }
const vw = () => BOX.el ? BOX.el.clientWidth : BOX.w || (ownBox() ? cv.clientWidth : innerWidth), vh = () => BOX.el ? BOX.el.clientHeight : BOX.h || (ownBox() ? cv.clientHeight : innerHeight);
const SHARP = [1, 1.5, 2], devSharp = () => isPhone ? 1.5 : 2, VIEW = {sharp: LOOK.pr || devSharp()};
function pixelRatio(){ const d = window.devicePixelRatio || 1, W = vw(), H = vh(); let p = Math.min(Math.max(d, QL.over), QL.id === 'low' ? Math.min(QL.sharp, VIEW.sharp) : QL.sharp || VIEW.sharp); if(W * H * p * p > QL.mp) p = Math.max(1, Math.sqrt(QL.mp / (W * H))); return Math.round(p * 100) / 100; }   /* av-int1 lesson: cap big canvases at ≈ 3 MP */
function saveLook(){ try { sessionStorage.setItem(KEY_LOOK, JSON.stringify({preset: LOOK.preset, L: LOOK.L, poly: LOOK.poly, pr: VIEW.sharp})); } catch(e){} }
const scene = new T.Scene();
const hemi = new T.HemisphereLight(0xEAF6FF, 0xB8A07C, 1.25); scene.add(hemi);
const sun = new T.DirectionalLight(0xFFF1DA, 2.35); sun.position.set(-6, 12, 7); scene.add(sun);

/* ================= 🎨 the ONE toon material (3-step ramp, soft edge) + the ONE outline (inverted hull, same px width everywhere)
   every 🎨 appeal layer = a shared uniform on it (instant toggles, no recompile — plan §6c):
   🫧 smooth · 🌗 warm-light / cool-shadow ramp · 🎨 painted (part gradient + world noise) · 🧩 facets (T0 jitter) · 🌑 baked AO · 💡 rim · 🍃 sway · 🌫️ height haze ================= */
const U = {uBake: {value: 0}, uTime: {value: 0}, uSmooth: {value: 0}, uJit: {value: 1}, uGrad: {value: 0}, uAO: {value: 0}, uPaint: {value: 0}, uRimAll: {value: 0}, uSway: {value: 0}, uRimSky: {value: new T.Color(0xFFE2B8)}, uHaze: {value: 0}, uHazeCol: {value: new T.Color(0xF6E9E2)}, uHazeY: {value: -1.2}, uHazeL: {value: 12}};   /* 🌫️ 3d-sh1: haze starts below uHazeY over uHazeL (K.haze) */
/* 🎨 3d-k2 'soft' = Anime Soft: lifted lilac shade · two wider soft steps (the light never goes muddy; baked light gives the shape) */
function rampData(warm){ const n = 64, d = new Uint8Array(n * 4), soft = warm === 'soft';
  const S = soft ? [0.62, 0.62, 0.84] : warm ? [0.40, 0.43, 0.72] : [0.52, 0.52, 0.52], Mi = soft ? [0.90, 0.86, 0.92] : warm ? [0.86, 0.80, 0.86] : [0.79, 0.79, 0.79], L = soft ? [1.0, 0.96, 0.86] : warm ? [1.0, 0.94, 0.80] : [1, 1, 1];
  const e1 = soft ? 0.36 : 0.42, e2 = soft ? 0.62 : 0.66, w = soft ? 0.13 : 0.07;
  for(let i = 0; i < n; i++){ const x = i / (n - 1), st = (e, w) => sm(clamp((x - e) / w + 0.5, 0, 1)), a = st(e1, w), b = st(e2, w);
    for(let c = 0; c < 3; c++) d[i * 4 + c] = Math.round(clamp(S[c] + (Mi[c] - S[c]) * a + (L[c] - Mi[c]) * b, 0, 1) * 255); d[i * 4 + 3] = 255; }
  return d; }
function rampTex(){ const t = new T.DataTexture(rampData(false), 64, 1, T.RGBAFormat); t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; }
const RAMP = rampTex();
function setRamp(warm){ RAMP.image.data.set(rampData(warm)); RAMP.needsUpdate = true; }
/* 3d-t1a2: per-pixel hash noise cost +2.4 ms on Intel UHD → ONE lookup in a baked 128² tileable noise picture (R = big blotches, G = fine grain) */
const NOISE_TEX = (() => { const N = 128, d = new Uint8Array(N * N * 4), hh = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, vn = (P, x, y) => { const h = (i, j) => hh(((i % P) + P) % P * 57 + ((j % P) + P) % P * 131 + P * 7), xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v); };
  for(let y = 0; y < N; y++) for(let x = 0; x < N; x++){ const i = (y * N + x) * 4; d[i] = Math.round(vn(8, x / N * 8, y / N * 8) * 255); d[i + 1] = Math.round(vn(32, x / N * 32, y / N * 32) * 255); d[i + 2] = 0; d[i + 3] = 255; }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; })();
U.uNoise = {value: NOISE_TEX};
const SH = {name: 'softcel', st: {name: '🎨 Soft Cel', kit: true}, saved: null, fit: null, fitDirty: false, env: null, dep: null, unit: 1, dir: null, at: null, c: null, r: 0, grow: false, fitT: 0, aims: []}, LITE = {n: 0, k: 0, sharp: 0}, HZ = {off: false, fog: false}, QL = {id: '', def: 'mid', map: 1024, cast: true, sharp: 0, over: 0, mp: 3.2e6, said: 0, busy: false};   /* 🎨 3d-sh1 state (early: Bld.mesh + applyLayers read it) */
/* 🪵 3d-tex1 SURFACES (Aowu 2026-12-23 11:12 "every game has its own look but the quality should be this level textured and model"): one picture stack (ThreeSurf) shared by every material.
   A corner carries its layer + place in `srf` (x = layer, 0 = none · yz = uv × 512). The picture is divided by its own mean colour, so the painted vertex colour stays the colour of the part.
   uSfK = how much picture · uSfB = bump · uSfR = shine + metal: each look sets its own three (ThreeSurf LOOKS), so cel stays cel and toy stays toy. uSfT = 0 until the pictures are here. */
const SFU = {uSfC: {value: null}, uSfN: {value: null}, uSfP: {value: Array.from({length: 40}, () => new T.Vector4(1, 1, 1, 0))}, uSfT: {value: 0}, uSfK: {value: 0.8}, uSfB: {value: 0.35}, uSfR: {value: 0}};
const SF_FS = `uniform mediump sampler2DArray uSfC, uSfN; uniform vec4 uSfP[40]; uniform float uSfT, uSfK, uSfB, uSfR; varying vec3 vSrf;
`, SF_COL = `
 int sfL = int(vSrf.x + 0.5); vec2 sfT = vec2(0.0), sfX = dFdx(vSrf.yz), sfY = dFdy(vSrf.yz);
 if(sfL > 0 && uSfT > 0.0){ vec3 sq = vec3(vSrf.yz, float(sfL - 1)); vec4 sp = uSfP[sfL], sb = textureGrad(uSfN, sq, sfX, sfY);
  diffuseColor.rgb = min(diffuseColor.rgb * max(mix(vec3(1.0), textureGrad(uSfC, sq, sfX, sfY).rgb / sp.rgb, uSfK * uSfT), 0.0), max(diffuseColor.rgb, vec3(1.0))); sfT = (sb.xy * 2.0 - 1.0) * uSfB * uSfT;
#ifdef SF_FIN
  if(vFin < 0.5){ FN.x = mix(FN.x, max(sb.b, 0.12), uSfR * uSfT); FN.y = mix(FN.y, sp.a, uSfR * uSfT); }
#endif
 }`, SF_NRM = `
 if(sfT.x != 0.0 || sfT.y != 0.0){ vec3 a0 = dFdx(-vViewPosition), a1 = dFdy(-vViewPosition), p1 = cross(a1, normal), p0 = cross(normal, a0), tt = p1 * sfX.x + p0 * sfY.x, bb = p1 * sfX.y + p0 * sfY.y;
  float sd = max(dot(tt, tt), dot(bb, bb)); if(sd > 1e-20) normal = normalize((tt * sfT.x + bb * sfT.y) * inversesqrt(sd) + normal); }`;
/* 🌙 3d-night1 (ThreeNight.html owns the values): uNight = the colour the lighter looks' painted people are multiplied with (white by day) · lamps = up to 8 warm lights: uNLp = place seen from the camera + reach, uNLc = colour × strength, uNLn = how many (0 by day = one check, no work) */
Object.assign(U, {uNight: {value: new T.Color(1, 1, 1)}, uNLn: {value: 0}, uNLp: {value: Array.from({length: 8}, () => new T.Vector4(0, 0, 0, 1))}, uNLc: {value: Array.from({length: 8}, () => new T.Vector3())}});
const NL_FS = 'uniform float uNLn; uniform vec4 uNLp[8]; uniform vec3 uNLc[8];\n', NL_ADD = '\n if(uNLn > 0.0){ vec3 nl = vec3(0.0); for(int i = 0; i < 8; i++){ if(float(i) >= uNLn) break; vec3 ld = uNLp[i].xyz + vViewPosition; float lq = max(0.0, 1.0 - dot(ld, ld) / (uNLp[i].w * uNLp[i].w)); nl += uNLc[i] * lq * lq * (0.3 + 0.7 * max(dot(normal, normalize(ld + 1e-5)), 0.0)); } float lm = max(nl.r, max(nl.g, nl.b)); gl_FragColor.rgb = gl_FragColor.rgb * mix(vec3(1.0), nl / max(lm, 1e-4), min(lm, 1.0) * 0.75) + diffuseColor.rgb * nl; }\n';   /* close to a lamp its own colour wins over the blue of the night (blue + orange alone = pink) */
function patchToon(sh, rim){ Object.keys(U).forEach(k => sh.uniforms[k] = U[k]); Object.assign(sh.uniforms, SFU);
  sh.vertexShader = 'uniform float uTime, uSmooth, uJit, uGrad, uAO, uSway, uBake;\nattribute vec3 snorm; attribute float jit; attribute float grd; attribute float ao; attribute vec3 bk; attribute vec4 srf;\nvarying vec3 vWp;\nvarying vec3 vSrf;\n' + sh.vertexShader
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( normal );\nif(uSmooth > 0.5 && dot(snorm, snorm) > 0.25) objectNormal = snorm;\n#ifdef USE_TANGENT\n vec3 objectTangent = vec3( tangent.xyz );\n#endif')
    .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef USE_COLOR\n vColor.rgb *= 1.0 + jit * uJit;\n { float gt = grd > 0.5 ? grd - 1.5 : 0.0; vColor.rgb *= mix(vec3(1.0), gt > 0.0 ? vec3(1.07, 1.04, 0.94) : vec3(0.90, 0.94, 1.08), abs(gt) * 2.0 * uGrad) * (1.0 + gt * 0.26 * uGrad); }\n vColor.rgb *= 1.0 - ao * uAO;\n vColor.rgb *= 1.0 + bk * uBake;\n#endif')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n vSrf = vec3(srf.x, srf.yz / 512.0);\n#ifdef USE_SWAY\n{ float hh = max(position.y, 0.0); vec3 ip = vec3(0.0);\n#ifdef USE_INSTANCING\n ip = instanceMatrix[3].xyz;\n#endif\n float ph = uTime * 1.7 + ip.x * 0.71 + ip.z * 0.93; transformed.x += (sin(ph) * 0.05 + sin(ph * 2.3) * 0.015) * hh * hh * uSway; transformed.z += cos(ph * 0.83) * 0.04 * hh * hh * uSway; }\n#endif')
    .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n w4 = instanceMatrix * w4;\n#endif\n vWp = (modelMatrix * w4).xyz; }');
  sh.fragmentShader = 'uniform float uPaint, uRimAll, uHaze, uHazeY, uHazeL; uniform vec3 uRimSky, uHazeCol; uniform sampler2D uNoise; varying vec3 vWp;\n' + NL_FS + SF_FS + sh.fragmentShader
    .replace('#include <gradientmap_pars_fragment>', '#ifdef USE_GRADIENTMAP\n uniform sampler2D gradientMap;\n#endif\nvec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ){ float dotNL = dot( normal, lightDirection ); vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );\n#ifdef USE_GRADIENTMAP\n return texture2D( gradientMap, coord ).rgb;\n#else\n vec2 fw = fwidth( coord ) * 0.5; return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );\n#endif\n}')
    .replace('#include <color_fragment>', '#include <color_fragment>\nif(uPaint > 0.0){ vec2 nt = texture2D(uNoise, vWp.xz * 0.04 + vec2(vWp.y * 0.013, vWp.y * 0.021)).rg; float pn = nt.r * 0.6 + nt.g * 0.4; diffuseColor.rgb *= 1.0 + (pn - 0.5) * 0.36 * uPaint;\n diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.84, 0.89, 1.1), clamp(-vWp.y / 8.0, 0.0, 1.0) * uPaint); }' + SF_COL)
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>' + SF_NRM)
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>' + NL_ADD + '{ vec3 vd = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition); float rr = pow(1.0 - clamp(dot(normal, vd), 0.0, 1.0), 3.0); gl_FragColor.rgb += uRimSky * rr * uRimAll * 0.32;' + (rim ? ' float rm = pow(1.0 - clamp(dot(normal, vd), 0.0, 1.0), 2.6); gl_FragColor.rgb += uRimCol * rm * uRim;' : '') + ' }\n gl_FragColor.rgb = mix(gl_FragColor.rgb, uHazeCol, clamp((uHazeY - vWp.y) / uHazeL, 0.0, 0.5) * uHaze);'); }
const TOON = new T.MeshToonMaterial({vertexColors: true, gradientMap: RAMP});
TOON.onBeforeCompile = sh => patchToon(sh); TOON.customProgramCacheKey = () => 'toon3';
const SWAYM = new T.MeshToonMaterial({vertexColors: true, gradientMap: RAMP}); SWAYM.defines = {USE_SWAY: ''};   /* 🍃 trees · palms · bushes · grass (style rule: plants breathe in the wind) */
SWAYM.onBeforeCompile = sh => patchToon(sh); SWAYM.customProgramCacheKey = () => 'toonsway3';
/* 🪵 3d-sk1 subtle surface feel (Aowu 2026-12-18 09:53 "props need subtle bump maps too"): Bld pen `b.skin('bark')` marks the next parts → b.mesh() picks K.SKIN.
   ONE toon program (still 1 draw call per chunk) · triplanar K.NOISE_TEX at the OBJECT position (moves with the mesh) · soft bump + a light cavity shade · fades out
   where the pattern gets smaller than a pixel · K.SKINS[kind] = [freq per metre, bump, cavity] (live uniforms: change → K.skinTune()) · K.SKINU.uSkOn = 0 turns it off. */
const SKIN_KINDS = ['none', 'bark', 'leaf', 'stone', 'wood', 'canvas', 'soil', 'paint'];
const SKINS = {bark: [1.7, 0.16, 0.12], leaf: [2.6, 0.12, 0.1], stone: [1.1, 0.26, 0.2], wood: [2.2, 0.12, 0.09], canvas: [12, 0.1, 0.1], soil: [3.0, 0.18, 0.14], paint: [1.4, 0.05, 0.04]};
const SKINU = {uSkOn: {value: 1}, uSkP: {value: SKIN_KINDS.map(() => new T.Vector3())}};
function skinTune(){ SKIN_KINDS.forEach((k, i) => { const v = SKINS[k] || [1, 0, 0]; SKINU.uSkP.value[i].set(v[0], v[1], v[2]); }); return SKINS; }
skinTune();
const SKIN_GLSL = `uniform float uSkOn; uniform vec3 uSkP[8]; varying vec3 vOp; varying vec3 vOn; varying float vSk;
vec3 kW(){ vec3 w = pow(abs(vOn) / max(length(vOn), 1e-6) + 1e-4, vec3(4.0)); return w / (w.x + w.y + w.z); }
float kN(vec3 p, vec3 w){ return texture2D(uNoise, p.yz).g * w.x + texture2D(uNoise, p.xz + 0.37).g * w.y + texture2D(uNoise, p.xy + 0.71).g * w.z; }
float kR(vec3 p, vec3 w){ return texture2D(uNoise, p.yz).r * w.x + texture2D(uNoise, p.xz + 0.37).r * w.y + texture2D(uNoise, p.xy + 0.71).r * w.z; }
float kRidge(float r){ return 1.0 - abs(r * 2.0 - 1.0); }
float kH(int t, vec3 p, vec3 w){
  if(t == 1) return 1.0 - smoothstep(0.78, 0.97, kRidge(kR(p * vec3(1.0, 0.16, 1.0), w))) * 0.8 - kN(p * 2.0, w) * 0.2;   /* bark: long up-down furrows */
  if(t == 2) return kN(p, w) * 0.7 + kN(p * 2.7, w) * 0.3;   /* leaf: soft mottle */
  if(t == 3) return kR(p, w) * 0.55 + kN(p * 3.0, w) * 0.3 + (1.0 - smoothstep(0.9, 0.99, kRidge(kR(p * 0.7 + 0.3, w)))) * 0.15;   /* stone: lumps + hairline cracks */
  if(t == 4) return 1.0 - smoothstep(0.7, 0.95, kRidge(kR(p * vec3(1.0, 2.8, 1.0), w))) * 0.6 - kN(p * 3.0, w) * 0.2;   /* wood: grain lines */
  if(t == 5){ vec2 q = fract(p.xy + p.yz * w.x + p.xz * w.y) - 0.5; return 0.5 + 0.25 * (sign(q.x * q.y) * min(abs(q.x), abs(q.y)) * 4.0) + kN(p * 0.1, w) * 0.25; }   /* canvas: weave */
  if(t == 6) return kN(p, w) * 0.6 + kR(p * 2.0, w) * 0.4;   /* soil: crumbs */
  return kN(p, w); }   /* paint: faint orange peel */
vec3 kBump(vec3 sp, vec3 sn, float h, float k){ vec3 sx = dFdx(sp), sy = dFdy(sp), R1 = cross(sy, sn), R2 = cross(sn, sx); float det = dot(sx, R1);
  vec2 dH = vec2(dFdx(h), dFdy(h)) * k; vec3 g = sign(det) * (dH.x * R1 + dH.y * R2); return normalize(abs(det) * sn - g); }
`;
const SKIN = new T.MeshToonMaterial({vertexColors: true, gradientMap: RAMP}); SKIN.name = 'kit-skin';
SKIN.onBeforeCompile = sh => { patchToon(sh); Object.assign(sh.uniforms, SKINU);
  sh.vertexShader = 'attribute float skk; varying vec3 vOp; varying vec3 vOn; varying float vSk;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOp = position; vOn = normal; vSk = skk;');
  sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vWp;\n', 'varying vec3 vWp;\n' + SKIN_GLSL)
    .replace('#include <color_fragment>', '#include <color_fragment>\n int skt = int(vSk + 0.5); vec3 skp = uSkP[skt]; float skf = 0.0, skh = 1.0;\n if(skt > 0 && uSkOn > 0.0){ vec3 p = vOp * skp.x, w = kW(); skf = uSkOn * (1.0 - smoothstep(0.25, 0.7, length(fwidth(p)))); if(skf > 0.0){ skh = kH(skt, p, w); diffuseColor.rgb *= 1.0 - (1.0 - skh) * skp.z * skf; } }')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if(skf > 0.0) normal = kBump(-vViewPosition, normal, skh, skp.y * skf * 0.012);'); };
SKIN.customProgramCacheKey = () => 'skin1';
function rimMat(col, k){ const m = TOON.clone(); m.userData.rim = {value: k}; m.userData.rimCol = {value: new T.Color(col)};   /* rim light = bosses · magic · loot only (style rule §4) */
  m.onBeforeCompile = sh => { patchToon(sh, true); sh.uniforms.uRim = m.userData.rim; sh.uniforms.uRimCol = m.userData.rimCol; sh.fragmentShader = 'uniform float uRim; uniform vec3 uRimCol;\n' + sh.fragmentShader; };
  m.customProgramCacheKey = () => 'rim3'; return m; }
const OUTU = {uW: {value: 2.2}, uWb: {value: 2.2}, uRes: {value: new T.Vector2(1, 1)}, uCol: {value: new T.Color(0x3A2B36)}, uWt: {value: 3.2}, uColT: {value: new T.Color(0xFFB020)}, uInkT: {value: new T.Vector3(1, 0.76, 0.2)},
  uWn: {value: 2.2}, uWr: {value: 2.2}, uWs: {value: 3.5}, uWsR: {value: 3.5}, uColS: {value: new T.Color(0xFF2E93)}, uInkS: {value: new T.Vector3(1, 0.18, 0.58)}};   /* ✏️ 3d-sel: uWn = the kit line × K.inkThin (uW stays the BASE width) · uWr = ThreeChibi's rig line × thin · uWs / uWsR / uColS / uInkS = the 🎯 K.select line (kit / rig) */   /* 3d-i1: uWt / uColT / uInkT = the 🤝 target's pulsing line (kit outline + ThreeChibi's rig line) */   /* uWb = the ✏️ bold character line (3d-k2b: = uW until softcel asks for bold) */
function outMat(sway){ const m = new T.ShaderMaterial({side: T.BackSide, uniforms: {uW: OUTU.uWn, uRes: OUTU.uRes, uCol: OUTU.uCol, uTime: U.uTime, uSway: U.uSway, uHaze: U.uHaze, uHazeCol: U.uHazeCol, uHazeY: U.uHazeY, uHazeL: U.uHazeL},
  vertexShader: 'attribute vec3 onorm; uniform float uW, uTime, uSway; uniform vec2 uRes; varying float vHy;\nvoid main(){ vec4 p = vec4(position, 1.0); vec3 n = onorm;\n#ifdef USE_SWAY\n{ float hh = max(position.y, 0.0); vec3 ip = vec3(0.0);\n#ifdef USE_INSTANCING\n ip = instanceMatrix[3].xyz;\n#endif\n float ph = uTime * 1.7 + ip.x * 0.71 + ip.z * 0.93; p.x += (sin(ph) * 0.05 + sin(ph * 2.3) * 0.015) * hh * hh * uSway; p.z += cos(ph * 0.83) * 0.04 * hh * hh * uSway; }\n#endif\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; n = mat3(instanceMatrix) * n;\n#endif\n vHy = (modelMatrix * p).y; vec4 c = projectionMatrix * modelViewMatrix * p; vec3 vn = mat3(modelViewMatrix) * n; vec2 d = vn.xy; float L = length(d); d = L > 1e-5 ? d / L : vec2(0.0);\n c.xy += d * uW * 2.0 / uRes * c.w; gl_Position = c; }',
  fragmentShader: 'uniform vec3 uCol, uHazeCol; uniform float uHaze, uHazeY, uHazeL; varying float vHy; void main(){ gl_FragColor = vec4(mix(uCol, uHazeCol, clamp((uHazeY - vHy) / uHazeL, 0.0, 0.5) * uHaze), 1.0);\n#include <colorspace_fragment>\n}'}); if(sway) m.defines = {USE_SWAY: ''}; return m; }
const OUT = outMat(false), OUT_SW = outMat(true);
/* 🦴 3d-pr3: the kit line for a SKINNED .glb (Pudding …): same screen-px width + ink colour, bones move it too (the OUT shader has no skinning). K.select swaps it via inkRig. */
function outSkin(uW, uCol){ return new T.ShaderMaterial({side: T.BackSide, uniforms: {uW, uRes: OUTU.uRes, uCol},
  vertexShader: '#include <common>\n#include <skinning_pars_vertex>\nuniform float uW; uniform vec2 uRes;\nvoid main(){\n#include <skinbase_vertex>\n#include <beginnormal_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\n vec4 c = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0); vec2 d = (projectionMatrix * vec4(normalize(normalMatrix * objectNormal), 0.0)).xy; float L = length(d); if(L > 1e-5) c.xy += d / L * uW * 2.0 / uRes * c.w; gl_Position = c; }',
  fragmentShader: 'uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 1.0);\n#include <colorspace_fragment>\n}'}); }
const outFor = mat => { const own = mat && mat.userData && mat.userData.out; return own && own.isMaterial ? own : mat === SWAYM ? OUT_SW : OUT; };   /* 3d-sl5: a model whose shader moves its parts brings its own line (userData.out = K.ownLine(…)) */
const BASIC = new T.MeshBasicMaterial({vertexColors: true});
/* 🪶 3d-k2 Clay: ONE matcap (a 64-px painted clay ball, drawn here — no file) on the same patched shader = no light maths, keeps the baked light + AO + paint + sway */
const CLAYTEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = '#D9D0E0'; g.fillRect(0, 0, 64, 64);   /* soft: a warm-white top-left light, a gentle lilac turn at the rim (never muddy — the baked light does the shaping) */
  let gr = g.createRadialGradient(24, 20, 2, 30, 30, 34); gr.addColorStop(0, '#FFFBF2'); gr.addColorStop(0.5, '#F7EFE6'); gr.addColorStop(0.85, '#E4DCE8'); gr.addColorStop(1, '#D3CADF'); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 32, 0, TAU); g.fill();
  gr = g.createRadialGradient(32, 32, 26, 32, 32, 32); gr.addColorStop(0, 'rgba(255,226,190,0)'); gr.addColorStop(1, 'rgba(255,226,190,.35)'); g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 32, 0, TAU); g.fill();   /* warm rim bounce */
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const CLAY = new T.MeshMatcapMaterial({vertexColors: true, matcap: CLAYTEX}); CLAY.onBeforeCompile = sh => patchToon(sh); CLAY.customProgramCacheKey = () => 'clay3';
const CLAY_SW = new T.MeshMatcapMaterial({vertexColors: true, matcap: CLAYTEX}); CLAY_SW.defines = {USE_SWAY: ''}; CLAY_SW.onBeforeCompile = sh => patchToon(sh); CLAY_SW.customProgramCacheKey = () => 'claysway3';
/* 🌫️ fog: always there so nothing recompiles; "off" = pushed far away. The outline gets the same fog. */
scene.fog = new T.Fog(new T.Color('#F4E6DA'), 1e5, 2e5);
[OUT, OUT_SW].forEach(m => { m.fog = true; Object.assign(m.uniforms, {fogColor: {value: new T.Color()}, fogNear: {value: 1}, fogFar: {value: 2000}, fogDensity: {value: 0}});
  m.vertexShader = m.vertexShader.replace('void main(){', '#include <fog_pars_vertex>\nvoid main(){').replace(' gl_Position = c; }', ' gl_Position = c; vec4 mvPosition = modelViewMatrix * p;\n#include <fog_vertex>\n}');
  m.fragmentShader = '#include <fog_pars_fragment>\n' + m.fragmentShader.replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n#include <fog_fragment>'); m.needsUpdate = true; });
/* ✏️ 3d-k2b bold twins: the SAME program (same shader text), only uW points at the bold width — characters under K.inkRule('key') */
const OUT_B = OUT.clone(), OUT_SWB = OUT_SW.clone(); [OUT_B, OUT_SWB].forEach((m, i) => { const src = i ? OUT_SW : OUT; m.uniforms = Object.assign({}, src.uniforms, {uW: OUTU.uWb}); m.fog = true; });
/* 🤝 3d-i1 target twins: SAME program again — only the width + colour point at the pulsing target line */
const OUT_T = OUT.clone(), OUT_SWT = OUT_SW.clone(); [OUT_T, OUT_SWT].forEach((m, i) => { const src = i ? OUT_SW : OUT; m.uniforms = Object.assign({}, src.uniforms, {uW: OUTU.uWt, uCol: OUTU.uColT}); m.fog = true; });
/* 🎯 3d-sel select twins: SAME program once more — width + colour point at the K.select line (thicker, pulsing, a colour that stands out from the ground) */
const OUT_S = OUT.clone(), OUT_SWS = OUT_SW.clone(); [OUT_S, OUT_SWS].forEach((m, i) => { const src = i ? OUT_SW : OUT; m.uniforms = Object.assign({}, src.uniforms, {uW: OUTU.uWs, uCol: OUTU.uColS}); m.fog = true; });
/* 🏃 3d-sl5 own lines: a model that moves in its shader needs a line that moves the same way. K.ownLine(vs => vs changed, name, more uniforms) → its plain line for mat.userData.out, with its own bold, target and select twins (same widths + colours as the kit's four) */
const OWNL = new Map(), ownLine = (move, name, uni, col) => { const Q = [OUT, OUT_B, OUT_T, OUT_S].map((src, i) => { const m = src.clone(); m.uniforms = Object.assign({}, src.uniforms, uni); m.vertexShader = move(src.vertexShader); if(m.vertexShader === src.vertexShader) console.error('ThreeKit.ownLine: the line shader did not change'); m.fog = true; m.name = (name || 'own') + '-line'; Object.defineProperty(m, 'visible', {get: () => src.visible, set(){}}); return m; }); if(col) for(const m of Q.slice(0, 2)) m.uniforms.uCol = {value: new T.Color(col)}; Q.forEach(m => OWNL.set(m, Q)); return Q[0]; };   /* col (3d-se1) = a colour of its own for the plain + bold line; target and select keep theirs */
/* the kit's half of a look: every shared layer → its uniform (the game adds its own objects: sky · motes · meadow · glow …) */
function applyLayers(L){ U.uSmooth.value = L.smooth ? 1 : 0; U.uJit.value = L.facets ? 1 : 0; U.uGrad.value = L.paint ? 1 : 0; U.uPaint.value = L.paint ? 1 : 0; U.uAO.value = L.ao ? 1 : 0;
  U.uRimAll.value = L.rim ? 1 : 0; U.uSway.value = L.sway ? 1 : 0; setRamp(SOFT.on && SOFT.tier !== 'clay' ? 'soft' : !!L.warm); OUT.visible = OUT_SW.visible = OUT_B.visible = OUT_SWB.visible = !!L.outline;   /* 🎯 OUT_S stays on: a selection always shows */
  if(!L.fog){ scene.fog.near = 1e5; scene.fog.far = 2e5; } U.uHaze.value = L.fog && !HZ.off ? 1 : 0;
  sun.color.set(L.warm ? 0xFFE6C2 : 0xFFF1DA); hemi.color.set(L.warm ? 0xE4F0FF : 0xEAF6FF); hemi.groundColor.set(L.warm ? 0x9C8FB0 : 0xB8A07C);
  OUTU.uCol.value.set(L.warm ? 0x3B2A3E : 0x3A2B36); HZ.fog = !!L.fog; shadeRe(['ao', 'rim', 'ink', 'inkCol', 'sunCol', 'hemiSky', 'hemiGround']); }   /* 🎨 3d-sh1: a style stays on top */
/* distance fog only for the perspective cameras (iso = height haze only) */
function fogFor(cam, on){ if(!on || cam.isOrthographicCamera){ scene.fog.near = 1e5; scene.fog.far = 2e5; } else { scene.fog.near = 20; scene.fog.far = 80; } }

/* ================= 🧱 merge builder: every part = ONE mesh with vertex colours.
   Attributes: onorm (smooth, for the hull) · normal (flat = the T0 low-poly look) · snorm (creased smooth ≤ 50° = 🫧) · jit (T0 face colour jitter) · grd (height in its part = 🎨 gradient) · ao (🌑 baked AO).
   Every builder keeps its recipe (ops), so the 🧱 polygon ladder can rebuild it in place with more segments. 3d-k1: a translate / rotate / scale done on the
   finished geometry is part of the recipe too (was lost on a rebuild — chibi + Pudding eyes floated 0.29 / 0.11 up after a live 🧱 step). ================= */
const _q = new T.Quaternion(), _e = new T.Euler(), _v = new T.Vector3(), _s = new T.Vector3();
function M(x, y, z, rx, ry, rz, sx, sy, sz){ return new T.Matrix4().compose(_v.set(x || 0, y || 0, z || 0), _q.setFromEuler(_e.set(rx || 0, ry || 0, rz || 0)), _s.set(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz)); }
/* 3d-k1b: vertex keys are NUMBERS (3 × 17-bit grid cells of 1/400 m, ±163 m) — the old 'x,y,z' strings made ~1 string per vertex per build = most of the 🧱 rebuild garbage.
   Same cells as before, so the same vertices weld; a vertex outside ±163 m falls back to the string key. Same number types (smooth sums in doubles, crease faces in Float32) and the same face order → the same normals, bit for bit. */
const pkey = (p, i) => { const x = Math.round(p[i] * 400), y = Math.round(p[i + 1] * 400), z = Math.round(p[i + 2] * 400);
  return (x > -65536 && x < 65536 && y > -65536 && y < 65536 && z > -65536 && z < 65536) ? ((x + 65536) * 131072 + (y + 65536)) * 131072 + (z + 65536) : x + ',' + y + ',' + z; };
function slots(p){ const map = new Map(), nv = p.length / 3, sl = new Int32Array(nv); let n = 0;   /* vertex → its weld slot (one Map lookup per vertex, no arrays per key) */
  for(let v = 0; v < nv; v++){ const k = pkey(p, v * 3); let s = map.get(k); if(s === undefined){ s = n++; map.set(k, s); } sl[v] = s; } return {sl, n}; }
function smoothN(p){ const {sl, n: ns} = slots(p), acc = new Float64Array(ns * 3), n = new Float32Array(p.length);
  for(let i = 0; i < p.length; i += 9){ const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx;
    for(let v = 0; v < 3; v++){ const q = sl[i / 3 + v] * 3; acc[q] += cx; acc[q + 1] += cy; acc[q + 2] += cz; } }
  for(let v = 0, i = 0; i < p.length; v++, i += 3){ const q = sl[v] * 3, L = Math.hypot(acc[q], acc[q + 1], acc[q + 2]) || 1; n[i] = acc[q] / L; n[i + 1] = acc[q + 1] / L; n[i + 2] = acc[q + 2] / L; }
  return n; }
function creaseN(p, cosT){ const nF = p.length / 9, fa = new Float32Array(nF * 3), fu = new Float32Array(nF * 3), out = new Float32Array(p.length), {sl, n: ns} = slots(p);
  const head = new Int32Array(ns).fill(-1), tail = new Int32Array(ns).fill(-1), next = new Int32Array(nF * 3).fill(-1);   /* faces per weld slot, as linked lists in face order (was a Map of arrays) */
  for(let f = 0, i = 0; f < nF; f++, i += 9){ const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
    const cx = ay * bz - az * by, cy = az * bx - ax * bz, cz = ax * by - ay * bx, L = Math.hypot(cx, cy, cz) || 1;
    fa[f * 3] = cx; fa[f * 3 + 1] = cy; fa[f * 3 + 2] = cz; fu[f * 3] = cx / L; fu[f * 3 + 1] = cy / L; fu[f * 3 + 2] = cz / L;
    for(let v = 0; v < 3; v++){ const e = f * 3 + v, s = sl[e]; if(tail[s] < 0) head[s] = e; else next[tail[s]] = e; tail[s] = e; } }
  for(let f = 0, i = 0; f < nF; f++, i += 9) for(let v = 0; v < 3; v++){ let sx = 0, sy = 0, sz = 0;
    for(let e = head[sl[f * 3 + v]]; e >= 0; e = next[e]){ const g = (e / 3) | 0; if(fu[f * 3] * fu[g * 3] + fu[f * 3 + 1] * fu[g * 3 + 1] + fu[f * 3 + 2] * fu[g * 3 + 2] >= cosT){ sx += fa[g * 3]; sy += fa[g * 3 + 1]; sz += fa[g * 3 + 2]; } }
    const L = Math.hypot(sx, sy, sz) || 1; out[i + v * 3] = sx / L; out[i + v * 3 + 1] = sy / L; out[i + v * 3 + 2] = sz / L; }
  return out; }
const mb = b => Math.round(b / 1048576);
const _c = new T.Color(), hash1 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* 📦 3d-pool1 (🐞 Bug Sweep hk-lag1): BLDS = geometry → its builder (for the 🧱 rebuild), a Map that does not keep its shapes alive: a shape nobody shows any more (merged into another, never disposed) leaves by itself.
   No WeakRef in the browser → a plain Map, as before. holdOf(ob).deref() = the thing, or nothing once it is gone. */
const WEAK = typeof WeakRef === 'function' && typeof FinalizationRegistry === 'function';
function holdOf(ob){ return WEAK ? new WeakRef(ob) : {deref: () => ob}; }   /* its own function, so nothing round it can hold ob */
/* a Set that does not keep its things alive (🎉 Dashboree: a selection nobody took back kept a whole old party, 37 to 66 MB) */
function weakSet(){ if(!WEAK) return new Set(); const by = new WeakMap(), refs = new Set(), live = () => { const out = []; for(const r of [...refs]){ const o = r.deref(); if(o) out.push(o); else refs.delete(r); } return out; };
  const S = {has: o => by.has(o), add(o){ if(!by.has(o)){ const r = holdOf(o); by.set(o, r); refs.add(r); } return S; }, delete(o){ refs.delete(by.get(o)); return by.delete(o); }, clear(){ live().forEach(o => by.delete(o)); refs.clear(); }, forEach(f){ live().forEach(o => f(o, o)); }, [Symbol.iterator]: () => live()[Symbol.iterator](), get size(){ return refs.size && live().length; }};
  return S; }
const BLDS = WEAK ? (() => {
  const by = new WeakMap(), refs = new Set(), end = new FinalizationRegistry(r => refs.delete(r)), all = function*(){ for(const r of [...refs]){ const g = r.deref(); if(g && by.has(g)) yield [g, by.get(g)[0]]; } };
  return {has: g => by.has(g), get: g => { const e = by.get(g); return e && e[0]; }, set(g, b){ this.delete(g); const r = new WeakRef(g); by.set(g, [b, r]); refs.add(r); end.register(g, r); return this; },
    delete(g){ const e = by.get(g); if(!e) return false; refs.delete(e[1]); return by.delete(g); }, forEach(f){ for(const [g, b] of all()) f(b, g); }, entries: all, [Symbol.iterator]: all, get size(){ return refs.size; }}; })() : new Map();
const unBld = e => { BLDS.delete(e.target); };   /* 🐞 av-lag2: a thrown-away geometry leaves the list too. It used to stay for ever: Avateer kept ~80 MB per islet crossing, and every Bld.bake() painted the dead ones as well (12 → 298 ms) */
const _am = T0.BufferGeometry.prototype.applyMatrix4;
/* 🧱 3d-k1b: the builder writes straight into growing Float32Arrays (was 6 plain push-arrays of doubles + a copy into typed arrays at geo()) and lets go of
   them once its geometry is made — every builder stays in BLDS for the 🧱 rebuild, so the old arrays used to stay on the heap forever (30 → 141 MB). */
class FB { constructor(n){ this.a = new Float32Array(n); this.n = 0; }
  room(k){ const want = this.n + k; if(want > this.a.length){ let L = this.a.length * 2; while(L < want) L *= 2; const b = new Float32Array(L); b.set(this.a.subarray(0, this.n)); this.a = b; } }
  push3(x, y, z){ const a = this.a, n = this.n; a[n] = x; a[n + 1] = y; a[n + 2] = z; this.n = n + 3; }
  done(){ return this.n === this.a.length ? this.a : this.a.slice(0, this.n); } }
/* 🪵 3d-tex1: the surface names live here (ThreeSurf fills them; without it every part stays plain). SURF.of(r, g, b, shape) = the automatic pick for pool props. */
const SURF = {ids: {}, meta: [null], on: false, of: null, all: false, made: null};
const _sfs = [0, 0, 0], _sfe = [0, 0, 0];
function triSpan(p, s){ let m = 0; for(let i = 0; i < p.length; i += 9) for(let a = 0; a < 3; a++){ const x = p[i + a], y = p[i + 3 + a], z = p[i + 6 + a], d = (Math.max(x, y, z) - Math.min(x, y, z)) * s[a]; if(d > m) m = d; } return m; }   /* widest triangle of a part, in metres */
class Bld { constructor(o){ this.W = new FB(256); this.sf = 0; this.so = null; this.au = this.au0 = SURF.all && !(o && o.plain) ? SURF.of : null; this.P = new FB(576); this.C = new FB(576); this.N = new FB(576); this.J = new FB(192); this.A = new FB(192); this.Y = new FB(192); this.S = new FB(192); this.F = new FB(192); this.sk = 0; this.usk = false; this.fk = 0; this.ufin = false; this.ops = []; this.post = []; this.rb = false; this.nf = 0; this.made = false; }
  skin(kind){ this._open(); this.ops.push(['skin', kind]); const i = SKIN_KINDS.indexOf(kind || 'none'); if(i < 0) throw new Error('Bld.skin: unknown kind ' + kind + ' (' + SKIN_KINDS.join(' · ') + ')'); this.sk = i; if(i) this.usk = true; return this; }   /* 🪵 3d-sk1 pen: the next parts get this surface feel ('none' = smooth) */
  surf(name, o){ this._open(); this.ops.push(['surf', name, o]); this.sf = name === 'auto' || !name ? 0 : name === 'none' ? -1 : SURF.ids[name] || 0; if(SURF.on && this.sf === 0 && name && name !== 'auto') throw new Error('Bld.surf: unknown surface ' + name + ' (' + Object.keys(SURF.ids).join(' · ') + ')'); this.so = o || null; if(name === 'auto') this.au = SURF.of; return this; }   /* 🪵 pen: the next parts are made of this ('auto' = by colour + shape · 'none' = plain) · o = {s: scale, rot: 1, uv: 'own', k: [ku, kv]} */
  pen(sf, so){ this._open(); this.ops.push(['pen', sf, so]); this.sf = sf; this.so = so; return this; }   /* put an earlier pen back (the pool, between recipes) */
  auto(fn){ this._open(); this.ops.push(['auto', fn]); this.au = fn || null; return this; }
  /* where the picture sits on a part: each triangle takes the flattest side of the part's OWN box (so a tilted plank keeps its grain) · grain runs along the longest side · 'up' pictures (roof tiles, bricks) stand up */
  _surf(l, C, c0, nv){ this.W.room(nv * 4); const W = this.W.a; let w = this.W.n; this.W.n += nv * 4; if(!l || !SURF.on){ W.fill(0, w, w + nv * 4); return; }
    const p = l.p, e = l.m ? l.m.elements : null, o = this.so || {}; for(let a = 0; a < 3; a++){ let lo = 1e9, hi = -1e9; for(let i = a; i < p.length; i += 3){ if(p[i] < lo) lo = p[i]; if(p[i] > hi) hi = p[i]; } _sfs[a] = e ? Math.hypot(e[a * 4], e[a * 4 + 1], e[a * 4 + 2]) : 1; _sfe[a] = (hi - lo) * _sfs[a]; }
    let id = this.sf; if(id === 0 && this.au){ let r = 0, g = 0, b = 0; for(let i = 0; i < nv; i++){ r += C[c0 + i * 3]; g += C[c0 + i * 3 + 1]; b += C[c0 + i * 3 + 2]; } id = this.au(r / nv, g / nv, b / nv, l.type, _sfe, l.h) || 0; }
    const Q = id > 0 ? SURF.meta[id] : null; if(!Q){ W.fill(0, w, w + nv * 4); return; }
    const L = Math.max(_sfe[0], _sfe[1], _sfe[2]) || 1, long = _sfe.indexOf(L), t0 = (this.sf > 0 ? Q.tile : clamp(Q.tile, Math.min(L / 6, Q.tile * 2.2), L * 1.4)) / (o.s || 1), t = L / 60 > t0 ? Math.max(t0, triSpan(p, _sfs) / 60) : t0   /* a corner number holds 64 repeats per TRIANGLE: ground cut small keeps its picture size (3d-tex1c) */, U = o.uv === 'own' ? l.u : null, K0 = o.k || [1, 1], ou = hash1(this.ops.length * 3 + 1), ov = hash1(this.ops.length * 5 + 2);
    const up = a => e ? e[a * 4 + 1] / _sfs[a] : a === 1 ? 1 : 0;
    for(let i = 0; i < nv; i += 3){ const a = i * 3; let ax = 0; if(!U){ const x1 = (p[a + 3] - p[a]) * _sfs[0], y1 = (p[a + 4] - p[a + 1]) * _sfs[1], z1 = (p[a + 5] - p[a + 2]) * _sfs[2], x2 = (p[a + 6] - p[a]) * _sfs[0], y2 = (p[a + 7] - p[a + 1]) * _sfs[1], z2 = (p[a + 8] - p[a + 2]) * _sfs[2];
        const cx = Math.abs(y1 * z2 - z1 * y2), cy = Math.abs(z1 * x2 - x1 * z2), cz = Math.abs(x1 * y2 - y1 * x2); ax = cx >= cy && cx >= cz ? 0 : cy >= cz ? 1 : 2; }
      let b1 = (ax + 1) % 3, b2 = (ax + 2) % 3, sg = 1; if(Q.grain ? b1 === long || (b2 !== long && _sfe[b1] > _sfe[b2]) : Math.abs(up(b1)) > Math.abs(up(b2)) + 0.01 || (Math.abs(up(b1) - up(b2)) < 0.01 && b1 === 1)){ const q = b1; b1 = b2; b2 = q; } if(!Q.grain && up(b2) < 0) sg = -1; if(o.rot){ const q = b1; b1 = b2; b2 = q; }
      let u0 = 1e9, v0 = 1e9; for(let v = 0; v < 3; v++){ const j = (i + v) * 3, u = U ? U[(i + v) * 2] * K0[0] : p[j + b1] * _sfs[b1] / t + ou, z = U ? -U[(i + v) * 2 + 1] * K0[1] : -sg * p[j + b2] * _sfs[b2] / t + ov; W[w + v * 4 + 1] = u; W[w + v * 4 + 2] = z; if(u < u0) u0 = u; if(z < v0) v0 = z; }
      u0 = Math.floor(u0); v0 = Math.floor(v0); for(let v = 0; v < 3; v++, w += 4){ W[w] = id; W[w + 1] = clamp((W[w + 1] - u0) * 512, 0, 32767); W[w + 2] = clamp((W[w + 2] - v0) * 512, 0, 32767); W[w + 3] = 0; } }
    this.W.any = true; }
  _loc(g, m, h){ return SURF.on && (this.sf > 0 || (this.sf === 0 && this.au)) ? {p: g.attributes.position.array.slice(), m, type: g.type === 'BufferGeometry' ? this._gt : g.type, u: g.attributes.uv && g.attributes.uv.array, h} : null; }
  finish(kind){ this._open(); this.ops.push(['finish', kind]); const i = FIN_KINDS.indexOf(kind || 'auto'); if(i < 0) throw new Error('Bld.finish: unknown kind ' + kind + ' (' + FIN_KINDS.join(' · ') + ')'); this.fk = i; if(i) this.ufin = true; return this; }   /* 🎨 3d-sh1 pen: what the next parts are made of (K.shade styles read it; Soft Cel ignores it) */
  _k(jit){ if(!jit) return 0; const r = this.rb ? hash1(this.nf++) : R(); return (r - 0.5) * jit; }   /* first build uses R() like T0 (same world); a rebuild uses a hash */
  _open(){ if(this.made) throw new Error('Bld: add() after geo()'); }   /* checked BEFORE the op joins the recipe */
  _room(nv){ this.P.room(nv * 3); this.C.room(nv * 3); this.N.room(nv * 3); this.J.room(nv); this.Y.room(nv); this.A.room(nv); this.S.room(nv); this.F.room(nv); }
  _part(g, col, jit, colFn, vFn, loc){ const p = g.attributes.position.array, on = smoothN(p), nv = p.length / 3; let y0 = 1e9, y1 = -1e9; for(let i = 1; i < p.length; i += 3){ if(p[i] < y0) y0 = p[i]; if(p[i] > y1) y1 = p[i]; }
    const rg = y1 - y0, flat = rg < 0.04; this._room(nv); const C = this.C, J = this.J, c0 = C.n;
    if(vFn) for(let i = 0; i < p.length; i += 3){ const c = vFn(p[i], p[i + 1], p[i + 2], on[i], on[i + 1], on[i + 2]); C.push3(c.r, c.g, c.b); J.a[J.n++] = 0; }   /* 🏺 3d-pr1: one colour per VERTEX (painted grime blends smoothly — per-face wear made saw-teeth on the sample pot) */
    else for(let f = 0; f < p.length; f += 9){ const k = this._k(jit), c = colFn ? colFn(f) : _c.set(col); for(let v = 0; v < 3; v++){ C.push3(c.r, c.g, c.b); J.a[J.n++] = k; } }
    this._surf(loc, this.C.a, c0, nv);
    const P = this.P.a, N = this.N.a, Y = this.Y.a, A = this.A.a; let o3 = this.P.n, o1 = this.Y.n;
    for(let i = 0; i < p.length; i += 3, o3 += 3, o1++){ const t = flat ? 1 : (p[i + 1] - y0) / rg; P[o3] = p[i]; P[o3 + 1] = p[i + 1]; P[o3 + 2] = p[i + 2]; N[o3] = on[i]; N[o3 + 1] = on[i + 1]; N[o3 + 2] = on[i + 2];
      Y[o1] = flat ? 0 : 1 + t; A[o1] = clamp(0.46 * (1 - t) * (1 - t) + 0.3 * Math.max(0, -on[i + 1]), 0, 0.72); }
    this.P.n = this.N.n = o3; this.Y.n = this.A.n = o1; this.S.a.fill(this.sk, this.S.n, o1); this.S.n = o1; this.F.a.fill(this.fk, this.F.n, o1); this.F.n = o1; }
  add(geo, col, m, jit){ this._open(); this.ops.push(['add', geo, col, m ? m.clone() : null, jit]); const g = geo.index ? geo.toNonIndexed() : geo.clone(); this._gt = geo.type; const loc = this._loc(g, m, col); if(m) g.applyMatrix4(m); this._part(g, col, jit, null, null, loc); g.dispose(); return this; }
  split(geo, top, bot, m, cut, jit){ this._open(); this.ops.push(['split', geo, top, bot, m ? m.clone() : null, cut, jit]); const g = geo.index ? geo.toNonIndexed() : geo.clone(); this._gt = geo.type; const loc = this._loc(g, m); if(m) g.applyMatrix4(m);   /* two colours by height (naga jade back + pale belly) */
    const q = g.attributes.position.array, ty = m ? m.elements[13] : 0, ct = new T.Color(top), cb = new T.Color(bot);
    this._part(g, top, jit, f => ((q[f + 1] + q[f + 4] + q[f + 7]) / 3 - ty) < cut ? cb : ct, null, loc); g.dispose(); return this; }
  paint(geo, colFn, m){ this._open(); this.ops.push(['paint', geo, colFn, m ? m.clone() : null]); const g = geo.index ? geo.toNonIndexed() : geo.clone(); this._gt = geo.type; const loc = this._loc(g, m); if(m) g.applyMatrix4(m); this._part(g, '#fff', 0, f => colFn(f / 9, g), null, loc); g.dispose(); return this; }   /* 🗃️ 3d-s0: one colour per face (models) */
  paintV(geo, vFn, m){ this._open(); this.ops.push(['paintV', geo, vFn, m ? m.clone() : null]); const g = geo.index ? geo.toNonIndexed() : geo.clone(); this._gt = geo.type; const loc = this._loc(g, m, vFn.hex); if(m) g.applyMatrix4(m); this._part(g, '#fff', 0, null, vFn, loc); g.dispose(); return this; }   /* 🏺 3d-pr1: vFn(x, y, z, nx, ny, nz) → Color (world position + smooth normal) */
  tri(a, b, c, col, jit){ this._open(); this.ops.push(['tri', a.clone(), b.clone(), c.clone(), col, jit]); const k = this._k(jit); _c.set(col); this._room(3);
    for(const q of [a, b, c]){ this.P.push3(q.x, q.y, q.z); this.C.push3(_c.r, _c.g, _c.b); this.N.push3(0, 0, 0); this.J.a[this.J.n++] = k; this.Y.a[this.Y.n++] = 0; this.A.a[this.A.n++] = 0; this.S.a[this.S.n++] = this.sk; this.F.a[this.F.n++] = this.fk; } if(SURF.on){ const w = this.C.n - 9; this._surf(this.sf > 0 || (this.sf === 0 && this.au) ? {p: this.P.a.slice(this.P.n - 9, this.P.n), m: null, type: 'tri', u: null} : null, this.C.a, w, 3); } return this; }
  get count(){ return this.made ? this.nv : this.P.n / 3; }   /* vertices (3d-k1b: the arrays are gone after geo()) */
  geo(){ if(this.made) return this.replay().geo();   /* a 2nd geo() = a fresh build of the same recipe */
    const pos = this.P.done(), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(this.C.done(), 3));
    g.setAttribute('onorm', new T.BufferAttribute(this.N.done(), 3)); g.setAttribute('snorm', new T.BufferAttribute(creaseN(pos, 0.64), 3));
    g.setAttribute('jit', new T.BufferAttribute(this.J.done(), 1)); g.setAttribute('grd', new T.BufferAttribute(this.Y.done(), 1)); g.setAttribute('ao', new T.BufferAttribute(this.A.done(), 1)); if(this.usk) g.setAttribute('skk', new T.BufferAttribute(this.S.done(), 1)); if(this.ufin) g.setAttribute('fin', new T.BufferAttribute(this.F.done(), 1));
    if(SURF.on && this.W.n){ g.setAttribute('srf', new T.BufferAttribute(new Int16Array(this.W.a.subarray(0, this.W.n)), 4)); }   /* on every builder once ThreeSurf is here (games that merge geometries need the same attributes everywhere) */
    g.setAttribute('bk', new T.BufferAttribute(bakeArr(g.attributes.onorm.array, g.attributes.ao.array), 3, true));   /* ☀️ 3d-k2 baked light (Int8, 0 = unchanged) */
    g.computeVertexNormals(); this.post.forEach(m => _am.call(g, m)); g.computeBoundingSphere(); BLDS.set(g, this); g.addEventListener('dispose', unBld); if(this.W.any && SURF.made) SURF.made(g);
    this.nv = pos.length / 3; this.made = true; this.P = this.C = this.N = this.J = this.A = this.Y = this.S = this.F = this.W = null;   /* the geometry owns the arrays now; the builder keeps only its recipe */
    const b = this; g.applyMatrix4 = function(m){ b.post.push(m.clone()); return _am.call(this, m); };   /* translate / rotateX / scale go through here → remembered */
    return g; }
  replay(){ const b = new Bld(); b.rb = true; b.au = this.au0; b.post = this.post.slice(); for(const o of this.ops){ if(o[0] === 'add') b.add(polyRegen(o[1]), o[2], o[3], o[4]); else if(o[0] === 'split') b.split(polyRegen(o[1]), o[2], o[3], o[4], o[5], o[6]); else if(o[0] === 'paint') b.paint(o[1], o[2], o[3]); else if(o[0] === 'paintV') b.paintV(polyRegen(o[1]), o[2], o[3]); else if(o[0] === 'skin') b.skin(o[1]); else if(o[0] === 'finish') b.finish(o[1]); else if(o[0] === 'surf') b.surf(o[1], o[2]); else if(o[0] === 'auto') b.auto(o[1]); else if(o[0] === 'pen') b.pen(o[1], o[2]); else b.tri(o[1], o[2], o[3], o[4], o[5]); } return b; }
  mesh(mat, outline){ mat = mat || (this.usk ? SKIN : TOON); const m = new T.Mesh(this.geo(), shadeMat(mat)); if(outline !== false) m.add(new T.Mesh(m.geometry, outFor(mat))); if(m.material !== mat){ SH.grow = true; SH0.set(m, mat); SHF.set(m, [false, false]); m.castShadow = m.receiveShadow = true; if(m.material === SHADE_SW) m.customDepthMaterial = shadeDepth(); } return m; }   /* 🎨 3d-sh1: under K.shade a kit material comes out as the style's one material */   /* 🪵 a builder that used skin() → K.SKIN */
  /* ☀️ 3d-k2: ONE sun + sky/ground bounce for the whole kit; every Bld geometry (old ones rebaked in place, new ones at geo()) · shown by K.U.uBake (0 = off, the old look) */
  static bake(sun, sky, ground, o){ if(sun) BAKE.sun.copy(sun).normalize(); if(sky) BAKE.sky.set(sky); if(ground) BAKE.ground.set(ground); if(o) Object.assign(BAKE, o); BAKE.n++;
    let k = 0; BLDS.forEach((b, g) => { const a = g.attributes.bk; if(!a) return; a.array.set(bakeArr(g.attributes.onorm.array, g.attributes.ao.array)); a.needsUpdate = true; k++; }); return k; } }
/* sun-facing = warm light · facing away = the sky / ground bounce colours · AO darkens the creases (half strength: the 🌑 layer still adds its own) */
const BAKE = {sun: new T.Vector3(-0.42, 0.78, 0.46).normalize(), sky: new T.Color(0xDDE7FF), ground: new T.Color(0xD8B89A), sunK: 0.42, ao: 0.55, n: 0};
function bakeArr(on, ao){ const n = on.length / 3, out = new Int8Array(n * 3), sx = BAKE.sun.x, sy = BAKE.sun.y, sz = BAKE.sun.z, S = BAKE.sky, Gd = BAKE.ground;
  for(let v = 0, i = 0; v < n; v++, i += 3){ const nx = on[i], ny = on[i + 1], nz = on[i + 2], t = ny * 0.5 + 0.5, s = Math.max(0, nx * sx + ny * sy + nz * sz), occ = 1 - (ao ? ao[v] : 0) * BAKE.ao;
    const lr = (Gd.r + (S.r - Gd.r) * t) * 0.86 + s * BAKE.sunK * 1.02, lg = (Gd.g + (S.g - Gd.g) * t) * 0.86 + s * BAKE.sunK * 0.97, lb = (Gd.b + (S.b - Gd.b) * t) * 0.86 + s * BAKE.sunK * 0.86;
    out[i] = Math.round(clamp(lr * occ - 1, -1, 1) * 127); out[i + 1] = Math.round(clamp(lg * occ - 1, -1, 1) * 127); out[i + 2] = Math.round(clamp(lb * occ - 1, -1, 1) * 127); }
  return out; }
function outlined(mesh){ mesh.add(new T.Mesh(mesh.geometry, outFor(mesh.material))); return mesh; }
function instanced(geo, mat, n, outline){ const im = new T.InstancedMesh(geo, mat || TOON, n); im.frustumCulled = false; im.instanceMatrix.setUsage(T.DynamicDrawUsage);
  im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);   /* 3d-k1: white per-instance colour from the start — a first setColorAt() mid-game used to need a NEW shader (a hitch) */
  if(outline !== false){ const o = new T.InstancedMesh(geo, outFor(mat || TOON), n); o.instanceMatrix = im.instanceMatrix; o.frustumCulled = false; im.add(o); im.userData.out = o; } return im; }
function setCount(im, n){ im.count = n; im.visible = n > 0; if(im.userData.out) im.userData.out.count = n; }   /* an empty layer costs no draw call */
const G = {box: new T.BoxGeometry(1, 1, 1), cyl6: new T.CylinderGeometry(0.5, 0.5, 1, 6), cyl8: new T.CylinderGeometry(0.5, 0.5, 1, 8), ico0: new T.IcosahedronGeometry(0.5, 0), ico1: new T.IcosahedronGeometry(0.5, 1),
  cone6: new T.ConeGeometry(0.5, 1, 6), cone5: new T.ConeGeometry(0.5, 1, 5), cone4: new T.ConeGeometry(0.5, 1, 4), oct: new T.OctahedronGeometry(0.5, 0), disc7: new T.CylinderGeometry(0.5, 0.5, 1, 7)};
function prism(){ const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 1); s.lineTo(-0.5, 0); const g = new T.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.translate(0, 0, -0.5); return g; }
G.prism = prism();
function radialTex(stops){ const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  stops.forEach(s => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
/* 🧱 step change: every builder + every round primitive rebuilt IN PLACE (the game adds its own extras after, e.g. the meadow's count) */
function repoly(step){ POLY.f = step; POLY.cache.clear(); LOOK.poly = step;
  Object.keys(G).forEach(k => { G[k] = polyRegen(G[k]); });
  const swap = new Map(), olds = [...BLDS.entries()]; olds.forEach(([g, b]) => { swap.set(g, b.replay().geo()); BLDS.delete(g); });   /* snapshot first: geo() adds the new builders to BLDS */
  scene.traverse(o => { if(!o.geometry) return; const n = swap.get(o.geometry) || (POLY.pm.has(o.geometry) ? polyRegen(o.geometry) : null); if(n && n !== o.geometry) o.geometry = n; });
  swap.forEach((n, g) => g.dispose()); }

/* ================= 🌑 3d-k2 blob shadows: ONE instanced soft disc per layer (1 draw call) · followers update inside K.render (no frame lag)
   K.blobs(cap, {ground: (x, z) => y}) → layer {follow(obj, size, {ground, land, k, at, yaw, lift, fade}) → handle {remove()} · put(x, y, z, size, k, yaw) (this frame only) · clear() · mesh}
   size = a number (round) or [w, d] (an oval: boats, catapults) · at = a local point of obj (a long piece's middle) · yaw: true = turns with obj
   a follower high above its ground = smaller + lighter (a jump) · land: () => V3 | null adds a 🎯 "lands here" blob (things in flight) ================= */
const BLOBU = {uCol: {value: new T.Color(0x2B2442)}, uK: {value: 0.42}};
const BLOBM = new T.ShaderMaterial({uniforms: BLOBU, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  vertexShader: 'attribute float bs; varying vec2 vUv; varying float vS; void main(){ vUv = uv * 2.0 - 1.0; vS = bs; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform vec3 uCol; uniform float uK; varying vec2 vUv; varying float vS; void main(){ float r = length(vUv); float a = (1.0 - smoothstep(0.35, 1.0, r)) * vS * uK; if(a < 0.004) discard; gl_FragColor = vec4(uCol, a); }'});
const BLOBG = (() => { const g = new T.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); return g; })();
const BLOBS = [];
function blobs(cap, o){ o = o || {}; cap = cap || 64; const mesh = new T.InstancedMesh(BLOBG, BLOBM, cap); mesh.frustumCulled = false; mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); mesh.renderOrder = 2;
  const bs = new T.InstancedBufferAttribute(new Float32Array(cap), 1); bs.setUsage(T.DynamicDrawUsage); mesh.geometry = BLOBG.clone(); mesh.geometry.setAttribute('bs', bs); mesh.count = 0; mesh.name = 'blob'; mesh.userData.blob = true; mesh.userData.ink = false;
  (o.parent || scene).add(mesh);
  const L = {mesh, cap, list: [], extra: [], ground: o.ground || null, n: 0,
    follow(obj, size, fo){ const h = {size: size || 0.8, o: fo || {}, remove: () => { const i = L.list.indexOf(h); if(i >= 0) L.list.splice(i, 1); }}, hold = holdOf(obj); Object.defineProperty(h, 'obj', {get: () => hold.deref()}); L.list.push(h); return h; },   /* 📦 3d-pool1: a shadow never keeps its owner in memory; when a game drops the owner without remove(), the handle goes by itself */
    put(x, y, z, size, k, yaw){ L.extra.push([x, y, z, size || 0.6, k == null ? 1 : k, yaw || 0]); },
    clear(){ L.list.length = 0; L.extra.length = 0; },
    remove(){ const i = BLOBS.indexOf(L); if(i >= 0) BLOBS.splice(i, 1); if(mesh.parent) mesh.parent.remove(mesh); mesh.geometry.dispose(); }};
  L.update = () => { let n = 0; const m4 = _bm, a = bs.array;
    const put = (x, y, z, sz, k, yaw) => { const w = Array.isArray(sz) ? sz[0] : sz, d = Array.isArray(sz) ? sz[1] : sz; if(n >= cap || !(w > 0) || !(d > 0) || !(k > 0.01)) return;
      _bq.setFromAxisAngle(_by, yaw || 0); _bs.set(w, 1, d); _bv2.set(x, y + 0.012, z); m4.compose(_bv2, _bq, _bs); mesh.setMatrixAt(n, m4); a[n++] = k; };
    for(let i = L.list.length - 1; i >= 0; i--) if(!L.list[i].obj) L.list.splice(i, 1);
    for(const h of L.list){ const ob = h.obj; if(!ob || !ob.parent) continue; let vis = true; for(let p = ob; p; p = p.parent) if(!p.visible){ vis = false; break; } if(!vis) continue;
      if(h.o.at) ob.localToWorld(_bv.copy(h.o.at)); else ob.getWorldPosition(_bv); let yw = 0; if(h.o.yaw){ ob.getWorldQuaternion(_bq); _be.setFromQuaternion(_bq, 'YXZ'); yw = _be.y; } const gf = h.o.ground || L.ground, gy = gf ? gf(_bv.x, _bv.z) : (h.o.y != null ? h.o.y : 0), up = Math.max(0, _bv.y - gy - (h.o.lift || 0));
      const f = clamp(up / (h.o.fade || 2.6), 0, 1), sh = 1 - f * 0.45; put(_bv.x, gy, _bv.z, Array.isArray(h.size) ? [h.size[0] * sh, h.size[1] * sh] : h.size * sh, (h.o.k == null ? 1 : h.o.k) * (1 - f * 0.62), yw);
      if(h.o.land){ const lp = h.o.land(); if(lp){ const ls = (Array.isArray(h.size) ? h.size[0] : h.size) * (0.75 + Math.sin(performance.now() / 160) * 0.08); put(lp.x, lp.y != null ? lp.y : gy, lp.z, ls, 0.55); } } }
    for(const e of L.extra) put(e[0], e[1], e[2], e[3], e[4], e[5]); L.extra.length = 0;
    mesh.count = n; mesh.visible = n > 0; mesh.instanceMatrix.needsUpdate = true; bs.needsUpdate = true; L.n = n; };
  BLOBS.push(L); return L; }
const _bm = new T.Matrix4(), _bv = new T.Vector3(), _bv2 = new T.Vector3(), _bq = new T.Quaternion(), _bs = new T.Vector3(), _be = new T.Euler(), _by = new T.Vector3(0, 1, 0);
let BLOB0 = null;
function blob(obj, size, o){ if(!BLOB0) BLOB0 = blobs(160); return BLOB0.follow(obj, size, o); }

/* ================= ✏️ 3d-k2 ink rule: K.ink(obj, true | false | null) tags a subtree (nearest tag wins) · K.inkRule('key') = outlines only on tagged things
   (characters · pets · pieces · held items), 'all' = every outline (the old look). Hides the kit's own outline meshes per mesh, so a busy island saves ~30–40 % calls. ================= */
const INK = {rule: 'all', dirty: true, tick: 0, n: 0, hid: 0, bold: 1, tgt: null, thin: o.inkThin ? o.inkThin[0] : 0.55, thinR: o.inkThin ? o.inkThin[1] : 0.8, sel: weakSet(),   /* ✏️ 3d-sel DEFAULT (Aowu 11:37 pick C): props 0.55 · rig 0.8 · boot({inkThin: [1, 1]}) = the old width */ selK: 1.6, rig: []};
function ink(obj, on){ if(obj){ obj.userData.ink = on; INK.dirty = true; } return obj; }
function inkRule(r){ INK.rule = r === 'key' ? 'key' : 'all'; INK.dirty = true; return INK.rule; }
const isOut = m => m === OUT || m === OUT_SW || m === OUT_B || m === OUT_SWB || m === OUT_T || m === OUT_SWT || m === OUT_S || m === OUT_SWS || OWNL.has(m);
/* 3d-k2b: K.inkBold(k) = tagged things draw their kit outline k × wider (1 = the old width) · 3d-i1: ThreeChibi's rig line no longer follows it (it keeps the 3d-a0d 2.2 px Aowu picked) */
function inkBold(k){ INK.bold = k > 0 ? k : 1; OUTU.uWb.value = OUTU.uWn.value * INK.bold; INK.dirty = true; return INK.bold; }
/* ✏️ 3d-sel (Aowu 2026-12-11 "every 3D needs to follow the 3D kit thinner line and selection", rule first made in 🧊 Sortopus Items si-1b):
   K.inkThin(k, kRig) = every kit outline k × the base width + ThreeChibi's rig line (chibis · creatures · bosses · bot helmets) kRig × its 2.2 px · (1) = the old width.
   Width only (a uniform) — no new shader. The bold character line (softcel ×1.45) rides on top of the thin width. */
function inkWidths(){ const s = INK.selK; OUTU.uWn.value = OUTU.uW.value * INK.thin; OUTU.uWb.value = OUTU.uWn.value * INK.bold; OUTU.uWr.value = 2.2 * INK.thinR; OUTU.uWs.value = OUTU.uW.value * s; OUTU.uWsR.value = OUTU.uWs.value; }   /* 3d-sel2 (🎉 db-sel1): the rig select line = the SAME width as the kit select line (was 2.2 × 1.6 = thinner on runners + bot helmets) */   /* 🎯 the selection = SEL_K × the BASE line (si-1b: thin 0.55 vs select 1.6 → ≈ 3× the plain line) */
function inkThin(k, kRig){ INK.thin = k > 0 ? k : 1; INK.thinR = kRig > 0 ? kRig : INK.thin; inkWidths(); return {thin: INK.thin, rig: INK.thinR}; }
/* 🎯 3d-sel K.select(obj, on, colour?) = obj's whole subtree draws the SELECTION line: SEL_K (1.6) × the thin line, a gentle pulse, in the selection colour
   (kit outlines → OUT_S twins · ThreeChibi rig lines → its BAKE_OS twin) · shown even where K.inkRule('key') hides plain lines · K.select(obj, false) = back to the plain line
   colour: '#hex' · a tint name (pink · violet · sky · lime · gold · white · yellow · cyan) · or K.selFor(groundColours) = the one that stands out most from EVERY ground colour given
   ONE selection colour per scene (default pink — set it once from the map's ground) · K.selected() → [objs] · K.selClear() */
const SELC = {pink: '#FF2E93', violet: '#7B3CFF', cyan: '#00B8D9', yellow: '#FFE14A', sky: '#1FCDEB', lime: '#7DFF2E', gold: '#FFB020', white: '#FFFFFF'};
const _sc = new T.Color(), _sr = {r: 0, g: 0, b: 0};
function oklab(hex){ _sc.set(hex); const r = _sc.r, g = _sc.g, b = _sc.b;   /* linear sRGB → OKLab (Björn Ottosson) */
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s]; }
function selFor(grounds, pool){ grounds = [].concat(grounds || []).filter(Boolean); pool = pool || ['pink', 'violet', 'cyan', 'yellow', 'lime'];
  let best = pool[0], bd = -1; const G = grounds.map(oklab);
  for(const n of pool){ const c = oklab(SELC[n] || n); let d = 9; for(const g of G) d = Math.min(d, Math.hypot(c[0] - g[0], c[1] - g[1], c[2] - g[2])); if(d > bd){ bd = d; best = n; } }
  return SELC[best] || best; }
function selColor(c){ if(c == null) return '#' + OUTU.uColS.value.getHexString(); const hex = SELC[c] || c; OUTU.uColS.value.set(hex); OUTU.uColS.value.getRGB(_sr, T.SRGBColorSpace); OUTU.uInkS.value.set(_sr.r, _sr.g, _sr.b); return hex; }
function select(obj, on, col){ if(!obj) return obj; if(col) selColor(col); if(on === false) INK.sel.delete(obj); else INK.sel.add(obj); INK.dirty = true; return obj; }
function selected(){ return [...INK.sel]; }
function selClear(){ INK.sel.clear(); INK.dirty = true; }
/* ThreeChibi (or any rig) registers its plain line + its select twin: K.inkRig(plain, sel) */
function inkRig(plain, sel){ if(plain && sel && !INK.rig.some(r => r[0] === plain)){ INK.rig.push([plain, sel]); if(!SH.st.kit) plain.visible = !!SH.st.ink; } }
const OUT_SK = outSkin(OUTU.uWn, OUTU.uCol), OUT_SKS = outSkin(OUTU.uWs, OUTU.uColS); inkRig(OUT_SK, OUT_SKS);   /* 🦴 3d-pr3 skinned .glb line + its 🎯 selection twin */
function selPulse(){ if(!INK.sel.size) return; const s = Math.sin(performance.now() / 1000 * 5.5), k = INK.selK * (1 + 0.09 * s); OUTU.uWs.value = OUTU.uW.value * k; OUTU.uWsR.value = OUTU.uWs.value; }
function inkApply(){ INK.dirty = false; let n = 0, hid = 0;
  const walk = (o, tag) => { if((o.userData.ink === true || o.userData.ink === false) && tag !== 'S') tag = o.userData.ink;   /* 3d-sel2 (🎉 db-sel1): a selected wrapper stays selected through a chibi root's own ink tag */ if(o === INK.tgt) tag = 'T';   /* 🤝 3d-i1: the target always shows its pulsing line */
    if(INK.sel.size && INK.sel.has(o)) tag = 'S';   /* 🎯 3d-sel: a selection wins over everything */
    if(o.material && isOut(o.material)){ n++; const v = tag === true || tag === 'T' || tag === 'S' || (tag == null && INK.rule === 'all'); if(o.visible !== v){ o.visible = v; } if(!v) hid++;
      const own = OWNL.get(o.material), sw = o.material === OUT_SW || o.material === OUT_SWB || o.material === OUT_SWT || o.material === OUT_SWS, want = own ? own[tag === 'S' ? 3 : tag === 'T' ? 2 : tag === true && INK.bold !== 1 ? 1 : 0] : tag === 'S' ? (sw ? OUT_SWS : OUT_S) : tag === 'T' ? (sw ? OUT_SWT : OUT_T) : tag === true && INK.bold !== 1 ? (sw ? OUT_SWB : OUT_B) : (sw ? OUT_SW : OUT); if(o.material !== want) o.material = want; }
    else if(o.material && INK.rig.length){ for(const r of INK.rig){ if(tag === 'S' && o.material !== r[1] && (o.material === r[0] || o.material.userData.rigLine === r[0])){ o.userData.rigWas = o.material; o.material = r[1]; break; }
        if(tag !== 'S' && o.material === r[1]){ o.material = o.userData.rigWas || r[0]; delete o.userData.rigWas; break; } } }
    const ch = o.children; for(let i = 0; i < ch.length; i++) walk(ch[i], tag); };
  walk(scene, null); INK.n = n; INK.hid = hid; return {outlines: n, hidden: hid}; }

/* ================= 🎨 3d-k2 Soft Cel preset: K.preset('softcel', 'high' | 'med' | 'clay', {bake, inkRule}) · K.preset('high' | 'med' | 'low') = the old kit looks · K.preset('off') = LOOK.L again
   Everything is a uniform / a material swap on shared programs, so after K.warm (which also compiles the 🪶 Clay twins once softcel was asked for) a switch makes NO new shader. ================= */
const SOFT = {on: false, tier: '', used: false, clay: false};
const SOFTCEL = {high: {base: 'high', bake: 0.5}, med: {base: 'med', bake: 0.5}, clay: {base: 'low', bake: 1, clay: true}};
function clayOn(on){ SOFT.clay = !!on; scene.traverse(x => { const m = x.material; if(!m || Array.isArray(m)) return;
    if(on){ if(m === TOON || m === SKIN){ x.material = CLAY; x.userData.mat0 = m; } else if(m === SWAYM){ x.material = CLAY_SW; x.userData.mat0 = SWAYM; } }
    else if((m === CLAY || m === CLAY_SW) && x.userData.mat0){ x.material = x.userData.mat0; delete x.userData.mat0; } }); }
function preset(name, tier, o){ o = o || {}; let L;
  if(name === 'softcel'){ const S = SOFTCEL[tier] || SOFTCEL.high; tier = SOFTCEL[tier] ? tier : 'high'; SOFT.on = true; SOFT.used = true; SOFT.tier = tier;
    L = Object.assign({}, PRESETS[S.base].L, o.L || {}); if(tier === 'clay'){ L.rim = 0; } applyLayers(L);
    U.uBake.value = o.bake != null ? o.bake : S.bake; inkRule(o.inkRule || 'key'); inkBold(o.bold != null ? o.bold : 1.45); clayOn(!!S.clay); BLOBU.uK.value = o.blob != null ? o.blob : tier === 'clay' ? 0.36 : 0.42; if(!SH.st.kit && SH.saved) SH.saved.clay = SOFT.clay; shadeRe(['bake'], true); }
  else { SOFT.on = false; SOFT.tier = ''; L = name === 'off' || !PRESETS[name] ? LOOK.L : PRESETS[name].L; applyLayers(L); U.uBake.value = 0; inkRule('all'); inkBold(1); clayOn(false); if(SH.saved) SH.saved.clay = false; shadeRe(['bake'], true); }
  SOFT.L = L; return {name, tier: SOFT.tier, L}; }

/* ================= 🔎 3d-k2b soft test at load (Aowu 15:48 "if weak phone, after open let it run a soft test on loading"): behind the loader, after K.warm,
   K.softAuto(cams, {start: 'high', fast, ok}) draws the real scene 3 × 8 GPU-synced frames per tier → the first tier whose median frame fits wins
   (🌟 ≤ fast ms · 🌿 ≤ ok ms · else 🪶 Clay). Kept per device (localStorage <store>.soft, 14 days) · a hand-picked look or ?auto=0 skips it · ?soft=high|med|clay forces one.
   After that the live fps watch steps DOWN one tier (🌟 → 🌿 → 🪶) when a softcel game runs under 40 fps for 3 s. Returns {tier, why, ms:{high, med, clay}, cached} ================= */
const KEY_SOFT = o.store + '.soft', SOFTW = {on: false, t: 0, n: 0, ms: 0, onStep: null};
function softAuto(cams, so){ so = Object.assign({start: 'high', fast: 9, ok: 13, days: 14}, so || {}); cams = Array.isArray(cams) ? cams : [cams];
  const q = QS.get('soft'), ret = (tier, why, ms, cached) => { preset('softcel', tier); SOFT.auto = {tier, why, ms: ms || {}, cached: !!cached, at: new Date().toISOString().slice(0, 16)}; SOFTW.on = AUTO_Q !== '0' && tier !== 'clay'; SOFTW.t = SOFTW.n = SOFTW.ms = 0; return SOFT.auto; };
  if(SOFTCEL[q]) return ret(q, '?soft=' + q);
  if(AUTO_Q === '0') return ret(so.start, '?auto=0');
  if(LOOK.chosen) return ret(LOOK.preset === 'low' ? 'clay' : LOOK.preset === 'med' ? 'med' : so.start, 'your pick');
  if(LOOK.auto) return ret('clay', LOOK.auto.why);   /* the device check already said "weak" */
  let c = null; try { c = JSON.parse(localStorage.getItem(KEY_SOFT) || 'null'); } catch(e){}
  if(c && c.tier && SOFTCEL[c.tier] && Date.now() - (c.t || 0) < so.days * 864e5) return ret(c.tier, c.why, c.ms, true);
  const t0 = performance.now(), ms = {}, order = ['high', 'med', 'clay'].slice(['high', 'med', 'clay'].indexOf(so.start)); let pick = 'clay', why = '';
  for(const tier of order){ preset('softcel', tier); const runs = []; for(let i = 0; i < 3; i++){ let s = 0; cams.forEach(cm => { s += timedBatch(8, cm).ms; }); runs.push(s); }
    ms[tier] = Math.round(med(runs) * 10) / 10; const lim = tier === 'high' ? so.fast : so.ok;
    if(tier === 'clay' || ms[tier] <= lim){ pick = tier; why = ms[tier] + ' ms a frame at ' + tier; break; } }
  HITCH.mark('🔎 soft test ' + Math.round(performance.now() - t0) + ' ms'); try { localStorage.setItem(KEY_SOFT, JSON.stringify({tier: pick, why, ms, t: Date.now()})); } catch(e){}
  return ret(pick, why, ms); }
function softForget(){ try { localStorage.removeItem(KEY_SOFT); } catch(e){} }
function softWatch(rawMs){ if(QL.id === 'high' || QL.id === 'mid') return qualSlow(rawMs); if(!SOFTW.on || LOOK.busy || (!SOFT.on && SH.st.kit) || (keeps() && PERF.LD && !PERF.LD.closed)) return; SOFTW.t += Math.min(rawMs, 50) / 1000; if(SOFTW.t < 1.5) return; SOFTW.n++; SOFTW.ms += rawMs;
  if(SOFTW.t > 4.5){ const fps = Math.round(SOFTW.n * 1000 / SOFTW.ms); SOFTW.t = SOFTW.n = SOFTW.ms = 0;
    if(fps < 40 && keeps()) liteStep(fps);   /* 🌙 3d-keep1: the look stays, only the picture gets cheaper */
    else if(fps < 40 && !SH.st.kit){ const was = SH.st.name; shade('softcel'); SOFTW.on = SOFT.on; toast('🎨 Lighter look for this device (' + fps + ' fps, was ' + was + ')', 3200); if(SOFTW.onStep) SOFTW.onStep('softcel', fps); }   /* 🎨 3d-sh1 */
    else if(fps < 40 && SOFT.on){ const nx = SOFT.tier === 'high' ? 'med' : 'clay'; preset('softcel', nx); SOFT.auto = Object.assign({}, SOFT.auto || {}, {tier: nx, why: 'slow: ' + fps + ' fps'}); try { localStorage.setItem(KEY_SOFT, JSON.stringify({tier: nx, why: 'slow: ' + fps + ' fps', ms: (SOFT.auto && SOFT.auto.ms) || {}, t: Date.now()})); } catch(e){}
      toast(nx === 'clay' ? '🪶 Clay look for this device (' + fps + ' fps)' : '🌿 Lighter look for this device (' + fps + ' fps)', 3200); if(SOFTW.onStep) SOFTW.onStep(nx, fps); if(nx === 'clay') SOFTW.on = false; }
    else SOFTW.on = false; } }   /* one good 3 s window = settled */

/* ================= 🎨 3d-sh1 shading styles per game (Aowu 2026-12-18 "pinball doesn't need chibi, a switch of a button … for the game to choose"; 21:45 Bangkok picked ALL 3 new styles)
   ONE line: ThreeKit.boot({shade: 'toy'}) or K.shade('painted', {fit, unit}) · 'softcel' (default) = the kit look exactly as before (nothing swapped).
   🧸 toy = glossy plastic + chrome, crisp real shadows, rim light · 🖌️ painted = brush strokes, 3 soft paint tones, lilac shade, brown ink, paper · 🌤️ rich = matte satin, warm sun, very soft shadows, no ink · 🔆 bright = rich made lighter + the thin brown line (search games).
   Parts say what they are made of: Bld pen b.finish('gloss') or K.finish(obj, kind | fn(x, y, z, r, g, b) → kind) → attr fin · kinds auto matte satin gloss metal chrome rubber glow.
   How: TOON / SWAYM / SKIN / CLAY swap to ONE MeshStandard program (+ its sway twin) that keeps the kit patch (bake · AO · sway · haze · rim) · a studio light-box env made here (no file) gives the
   gloss its highlights; env DIFFUSE kept tiny (uEnvD) or it fills every shadow · ONE sun shadow map 1024 (PCF, r187 has no PCFSoft) fitted to opts.fit (Object3D · [minX, minY, minZ, maxX, maxY, maxZ] ·
   {follow: obj, r}) — big worlds pass follow · blobs hide while real shadows draw · too slow (< 40 fps for 3 s) → back to Soft Cel by itself (softWatch). Lab + sheet: Drive Test Harness/labs/3d-sh0p.
   Phone budget (Aowu 12-18 showcase): ≤ ~500k △ drawn + ≤ ~150 draws INCLUDING the shadow pass (each caster draws twice) · K.shadeCast(obj, false) keeps small things out of it. ================= */
const FIN_KINDS = ['auto', 'matte', 'satin', 'gloss', 'metal', 'chrome', 'rubber', 'glow'];
const FINS = {auto: [0.78, 0, 0], matte: [0.92, 0, 0], satin: [0.55, 0, 0], gloss: [0.2, 0, 0], metal: [0.34, 1, 0], chrome: [0.1, 1, 0], rubber: [0.72, 0, 0], glow: [0.5, 0, 1.1]};   /* [roughness, metalness, glow] */
const SHU = {uFin: {value: FIN_KINDS.map(() => new T.Vector3())}, uUnit: {value: 1}, uSunL: {value: new T.Color()}, uTint: {value: new T.Color(1, 1, 1)}, uEnvD: {value: 1}, uAmb: {value: 1}, uSat: {value: 1},
  uBrush: {value: 0}, uPost: {value: 0}, uSpecDab: {value: 0}, uPaper: {value: 0}, uEdge: {value: 0}, uSnap: {value: new T.Vector2(160, 120)}, uSunD: {value: new T.Vector3(0, 1, 0)}};   /* 🎨 3d-look2: uSnap = the retro-pixel corner snap grid (ThreeLooks) */
const SHADES = {
  softcel: SH.st,
  toy: {name: '🧸 Toy Gloss', fin: {auto: [0.36, 0, 0], satin: [0.3, 0, 0], gloss: [0.14, 0, 0]}, sunCol: '#FFFFFF', sunDir: [-0.5, 0.72, 0.48], sunK: 3.4, hemiK: 0.45, env: 0.9, envD: 0.05, sat: 1.2,
    tone: 'neutral', exp: 1.08, bake: 0.12, ao: 1, rim: 1.4, rimCol: '#FFF4E8', ink: 0, shadow: 2.5, tint: '#E8E4FF'},
  painted: {name: '🖌️ Painted', amb: 2.6, fin: {auto: 'matte', gloss: [0.5, 0, 0], chrome: [0.35, 0.6, 0], metal: [0.5, 0.5, 0]}, sunCol: '#FFF0D8', sunDir: [-0.55, 0.7, 0.45], sunK: 3.2, hemiK: 0.5, env: 0.35, envD: 0.08, sat: 1.1,
    tone: 'none', exp: 1, bake: 0.18, ao: 1, rim: 0, ink: 1, inkCol: '#4A3226', shadow: 2.5, tint: '#C8B8E8', brush: 0.35, post: 0.6, dab: 1, paper: 0.6, edge: 1 /* 🖌️ 3d-gf2c (Aowu 2026-12-23 12:16 "stroke is too thick, can it be more subtle?"): was brush 1 · post 1 · paper 1 */},
  rich: {name: '🌤️ Rich Soft', fin: {auto: 'matte', gloss: [0.38, 0, 0], chrome: [0.22, 1, 0]}, sunCol: '#FFE2BC', sunDir: [-0.45, 0.75, 0.5], sunK: 2.9, hemiK: 0.55, env: 0.8, envD: 0.1, sat: 1.05,
    tone: 'neutral', exp: 1, bake: 0.08, ao: 1.4, rim: 0, ink: 0, shadow: 4.5, tint: '#FFF0E4'}};
/* 🔆 3d-br1 (Aowu 2026-12-24 picked it in 🔍 Pokadif, "B, new engine + thin line"): Rich Soft made lighter, with the thin brown line, for games where kids look for small things. envD is higher than the other styles on purpose: shade sides stay readable. */
SHADES.bright = Object.assign({}, SHADES.rich, {name: '🔆 Bright Soft', hemiK: 1, env: 1.1, envD: 0.24, exp: 1.06, sunK: 3, sunDir: [-0.55, 0.72, 0.7], sat: 1.06, ink: 1, inkCol: '#4A3226', tint: '#FFF4EA'});
function shadeEnv(){ if(SH.env) return SH.env; const es = new T.Scene(), g = new T.SphereGeometry(10, 24, 12), c = [], p = g.attributes.position, top = new T.Color('#FFF6EA'), mid = new T.Color('#B8B0C8'), low = new T.Color('#3A3040');
  for(let i = 0; i < p.count; i++){ const y = p.getY(i) / 10, col = y > 0 ? mid.clone().lerp(top, Math.pow(y, 0.7)) : mid.clone().lerp(low, Math.min(1, -y * 1.6)); c.push(col.r, col.g, col.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); es.add(new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide})));
  [['#FFF0DC', 6, [-4, 7, 4], [5, 3, 1]], ['#DCE8FF', 3, [5, 3, -5], [8, 1.2, 1]], ['#FFE2C8', 2.5, [6, 5, 5], [2, 2, 1]]].forEach(([col, k, pos, sc]) => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide})); m.position.set(...pos); m.scale.set(...sc); m.lookAt(0, 0, 0); es.add(m); });   /* warm key softbox · cool rim strip · small warm fill */
  const pm = new T.PMREMGenerator(renderer); SH.env = pm.fromScene(es, 0.03).texture; pm.dispose(); es.traverse(x => { if(x.geometry) x.geometry.dispose(); if(x.material) x.material.dispose(); }); return SH.env; }
function shadeStd(sway){ const m = new T.MeshStandardMaterial({vertexColors: true, roughness: 0.7, metalness: 0}); if(sway) m.defines = {USE_SWAY: ''}; m.name = 'kit-shade' + (sway ? '-sway' : '');
  m.onBeforeCompile = shadeFX;
  m.customProgramCacheKey = () => 'shade1' + (sway ? 's' : '') + shadeKey(); return m; }
const shadeKey = () => SH.st.glsl ? SH.st.key || SH.name : '';
function shadeFX(sh){ if(sh.fragmentShader.indexOf('varying vec3 vWp;') < 0) patchToon(sh); Object.assign(sh.uniforms, SHU);
    sh.vertexShader = 'attribute float fin; varying float vFin;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFin = fin;');
    sh.fragmentShader = '#define SF_FIN\nuniform vec3 uFin[8]; uniform float uUnit, uEnvD, uAmb, uSat, uBrush, uPost, uSpecDab, uPaper, uEdge; uniform vec3 uSunL, uTint; varying float vFin;\n' + sh.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', () => T0.ShaderChunk.shadowmap_pars_fragment.replace('interleavedGradientNoise( gl_FragCoord.xy ) * PI2', '0.6').replace('return mix( 1.0, shadow, shadowIntensity );', 'vec2 se = abs(shadowCoord.xy - 0.5); shadow = mix(shadow, 1.0, smoothstep(0.42, 0.495, max(se.x, se.y))); return mix( 1.0, shadow, shadowIntensity );'))   /* 🌗 3d-look3: soft shadow edges without the per-pixel random turn (it drew a dotted screen pattern on floors, caps and faces) */
      .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 FN = uFin[int(vFin + 0.5)]; diffuseColor.rgb = max(mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, uSat), 0.0);\n'
        + ' if(uBrush > 0.0){ vec3 bp = vWp / uUnit, aw = abs(cross(dFdx(vWp), dFdy(vWp))); aw /= max(length(aw), 1e-12); aw = pow(aw + 1e-3, vec3(3.0)); aw /= aw.x + aw.y + aw.z;'
        + '  float st = texture2D(uNoise, vec2(bp.z * 1.3, bp.y * 9.0)).r * aw.x + texture2D(uNoise, vec2(bp.x * 9.0, bp.z * 1.3)).r * aw.y + texture2D(uNoise, vec2(bp.x * 1.3, bp.y * 9.0)).r * aw.z;'
        + '  float bl = texture2D(uNoise, bp.xz * 0.35 + bp.y * 0.2).r; diffuseColor.rgb *= 1.0 + (st - 0.5) * 0.34 * uBrush + (bl - 0.5) * 0.16 * uBrush; }')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = FN.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = FN.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * FN.z;')
      .replace('#include <lights_fragment_end>', ' irradiance *= uAmb; iblIrradiance *= uEnvD;\n#include <lights_fragment_end>\n'   /* 🌗 3d-safe1: the sky light (hemi) keeps its own strength (uAmb); only the studio env is kept tiny — it was cut to 5–10 % too, so every shadow side went BLACK (Nogshot flag, trees, dusk holes) */
        + ' if(uPost > 0.0){ float dl = dot(reflectedLight.directDiffuse, vec3(0.3, 0.59, 0.11)) / max(dot(diffuseColor.rgb * uSunL, vec3(0.3, 0.59, 0.11)) * 0.32, 1e-4);'
        + '  float q = smoothstep(0.08, 0.2, dl) * 0.55 + smoothstep(0.42, 0.56, dl) * 0.45; reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, diffuseColor.rgb * uSunL * 0.32 * q, uPost);'
        + '  float sl = dot(reflectedLight.directSpecular, vec3(0.33)); reflectedLight.directSpecular = mix(reflectedLight.directSpecular, vec3(smoothstep(0.25, 0.32, sl) * 0.7), uSpecDab); }'
        + ' reflectedLight.indirectDiffuse *= uTint;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n'
        + ' if(uEdge > 0.0){ float ed = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.2); gl_FragColor.rgb *= 1.0 - ed * 0.28 * uEdge; }'
        + ' if(uPaper > 0.0){ float pg = texture2D(uNoise, gl_FragCoord.xy / 128.0).g; gl_FragColor.rgb *= 1.0 + (pg - 0.5) * 0.07 * uPaper; }'); shadeGLSL(sh); }
/* 🎨 3d-look2: a style may carry its own GLSL (ThreeLooks registers 13 looks as K.SHADES entries): st.glsl = {vpre, fpre, vbody, snap, color, normal, final} on the SAME
   one-program swap (one program per look, kept in three's cache → switching back is instant). vpre / fpre land after the kit's uniforms · vOp = object position · uSnap = pixel corner grid. */
function shadeGLSL(sh){ const g = SH.st.glsl; if(!g) return; const V = 'varying vec3 vWp;\n', own = sh.fragmentShader.indexOf('varying vec3 vOp;') >= 0;   /* a follower's own patch may bring vOp already */
  sh.vertexShader = sh.vertexShader.replace(V, V + 'uniform vec2 uSnap;' + (own ? '' : ' varying vec3 vOp;') + '\n' + (g.vpre || '') + '\n')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n vOp = position;\n' + (g.vbody || ''))
    .replace('#include <project_vertex>', '#include <project_vertex>\n' + (g.snap ? ' gl_Position.xy = floor(gl_Position.xy / gl_Position.w * uSnap + 0.5) / uSnap * gl_Position.w;\n' : ''));
  sh.fragmentShader = sh.fragmentShader.replace(V, V + 'uniform float uTime;' + (own ? '' : ' varying vec3 vOp;') + '\n' + (g.fpre || '') + '\n')
    .replace('#include <alphamap_fragment>', (g.color || '') + '\n#include <alphamap_fragment>')
    .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (g.normal || ''))
    .replace('#include <opaque_fragment>', (g.final || '') + '\n#include <opaque_fragment>'); }
const SHADE = shadeStd(false), SHADE_SW = shadeStd(true);
const isOutM = m => !!m && (m === OUT || m === OUT_SW || m === OUT_B || m === OUT_SWB || m === OUT_T || m === OUT_SWT || m === OUT_S || m === OUT_SWS || (m.isShaderMaterial && m.side === T.BackSide));
const SH0 = new WeakMap(), SHF = new WeakMap();   /* mesh → its kit material · mesh → its own [cast, receive] (WeakMaps: mesh.clone() JSON-copies userData, a Material there would break) */
function shadeMat(m){ if(SH.st.kit) return m; return m === TOON || m === SKIN || m === CLAY ? SHADE : m === SWAYM || m === CLAY_SW ? SHADE_SW : m; }
function shadeDepth(){ if(SH.dep) return SH.dep; const d = new T.MeshDepthMaterial(); d.defines = {USE_SWAY: ''};   /* 🍃 sway meshes cast a shadow that sways WITH them (default depth has no sway) */
  d.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.uniforms.uSway = U.uSway; sh.vertexShader = 'uniform float uTime, uSway;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float hh = max(position.y, 0.0); vec3 ip = vec3(0.0);\n#ifdef USE_INSTANCING\n ip = instanceMatrix[3].xyz;\n#endif\n float ph = uTime * 1.7 + ip.x * 0.71 + ip.z * 0.93; transformed.x += (sin(ph) * 0.05 + sin(ph * 2.3) * 0.015) * hh * hh * uSway; transformed.z += cos(ph * 0.83) * 0.04 * hh * hh * uSway; }'); };
  d.customProgramCacheKey = () => 'shdep1'; return (SH.dep = d); }
function shadeSwap(root, on){ (root || scene).traverse(x => shadeOne(x, on)); }
function shadeOne(x, on){ if(!x.isMesh) return; const m = x.material, mine = m === SHADE || m === SHADE_SW;
    if(on){ if(!mine && SH0.has(x)) SH0.delete(x);   /* the game set its own material since → keep it */
      const nm = shadeMat(mine ? SH0.get(x) : m); if(!mine && nm !== m){ SH0.set(x, m); x.material = nm; } if(x.material === SHADE_SW && !x.customDepthMaterial) x.customDepthMaterial = shadeDepth();
      if(!SHF.has(x)) SHF.set(x, [x.castShadow, x.receiveShadow]);
      const out = isOutM(x.material), keep = x.userData.shadeCast === false; x.castShadow = !out && !keep && !(x.material && x.material.transparent) && x.material !== BLOBM; x.receiveShadow = !out && x.material !== BLOBM; }
    else { if(mine) x.material = SH0.has(x) ? SH0.get(x) : m === SHADE_SW ? SWAYM : TOON; SH0.delete(x);   /* a clone made under a style has no entry → the plain kit material */
      if(x.customDepthMaterial === SH.dep) x.customDepthMaterial = undefined;
      const f = SHF.get(x); if(f){ x.castShadow = f[0]; x.receiveShadow = f[1]; SHF.delete(x); } } }
/* ================= 🎨 3d-look3 ONE LOOK (🧊 3DKit chat, Aowu 2026-12-20 09:16 Bangkok "every own game choose there look right then prop / model / character anything inside should follow the same look")
   A game picks its look ONCE (ThreeLooks.make(K).use('toy') or K.shade('toy')) — nothing else to call. While a look draws, everything in K.scene follows it by itself:
     · kit props added later (no K.shade() / L.apply() needed any more) · avatars, hair, clothes, pets, pony, creatures, bosses (material userData.look = 'rig': `col` + `mk` attributes)
     · skinned / morphing .glb models · a game's own MeshToon / Lambert / Phong materials, with their maps, colours, fades and shader patches.
   How: just before each draw (scene.onBeforeRender) a follower's material is swapped for its look twin (same lit shader as the props), right after the draw it gets its own back, so game code
   that compares or changes materials never notices. Soft Cel = no twins, nothing changes. The rig's ink line shows only in a look that has ink (K.select's line always shows).
   Leave one out: material.userData.look = false. Unlit things (MeshBasic glows, sprites, water, FX shaders) and MeshStandard / look:'raw' models keep their own material. ================= */
const LKT = {map: new WeakMap(), v: 0, stack: [], n: 0};
const lookable = m => !!m && !Array.isArray(m) && m.userData.look !== false && (m.userData.look === 'rig' || m.isMeshToonMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial) && shadeMat(m) === m;
const LK_BASE = ['visible', 'opacity', 'transparent', 'side', 'shadowSide', 'alphaTest', 'alphaHash', 'depthTest', 'depthWrite', 'depthFunc', 'colorWrite', 'blending', 'blendSrc', 'blendDst', 'blendEquation', 'premultipliedAlpha', 'polygonOffset', 'polygonOffsetFactor', 'polygonOffsetUnits', 'forceSinglePass', 'dithering', 'clippingPlanes',
  'stencilWrite', 'stencilFunc', 'stencilRef', 'stencilFail', 'stencilZFail', 'stencilZPass'];
const LK_LIT = ['color', 'map', 'alphaMap', 'emissive', 'emissiveMap', 'emissiveIntensity', 'normalMap', 'normalScale', 'bumpMap', 'bumpScale', 'aoMap', 'aoMapIntensity', 'vertexColors', 'fog', 'wireframe'];
function lookSync(m, t){ const rig = m.userData.look === 'rig'; for(const k of LK_BASE) t[k] = m[k]; if(!rig) for(const k of LK_LIT) if(m[k] !== undefined) t[k] = m[k];   /* colours are the SAME objects: a tween on the game's material shows at once */
  t.flatShading = !!SH.st.flat || (!rig && !!m.flatShading); t.envMap = SH.env; t.envMapIntensity = SH.st.env; if(t.userData.v !== LKT.v || t.userData.mv !== m.version){ t.userData.v = LKT.v; t.userData.mv = m.version; t.needsUpdate = true; } return t; }
function lookTwin(m){ let t = LKT.map.get(m); if(t) return lookSync(m, t); const rig = m.userData.look === 'rig'; t = new T.MeshStandardMaterial({roughness: 0.7, metalness: 0}); t.name = 'look:' + (m.name || m.type); if(m.defines && !rig) t.defines = Object.assign({}, t.defines, m.defines);
  t.onBeforeCompile = (sh, r) => { if(!rig && m.onBeforeCompile) m.onBeforeCompile(sh, r); shadeFX(sh); if(!rig) return;
    sh.uniforms.uDim = m.uniforms && m.uniforms.uDim || {value: 0};
    sh.vertexShader = 'uniform vec3 uSunD; attribute vec3 col; attribute vec3 mk; varying vec3 vRC;\n' + sh.vertexShader
      .replace('#include <shadowmap_vertex>', () => T0.ShaderChunk.shadowmap_vertex.replace('worldPosition + vec4( shadowWorldNormal * directional', 'worldPosition + vec4( uSunD * 1.2 * length(modelMatrix[1].xyz) + shadowWorldNormal * directional'))   /* 🌳 a body stands in the shade of trees and roofs, never in its own (one shadow map covers the whole world: its dots are bigger than a face → speckled caps) */
      .replace('vFin = fin;', 'vRC = col; vFin = mk.z > 0.5 ? 4.0 : mk.x > 0.6 ? 3.0 : mk.x > 0.15 ? 2.0 : 0.0;');   /* shine kind → the look's own metal / gloss / satin / plain */
    sh.fragmentShader = 'uniform float uDim; varying vec3 vRC;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = pow(max(vRC, 0.0), vec3(2.2));').replace(' irradiance *= uAmb;', ' irradiance *= uAmb * 1.6;')   /* rig colours are painted as screen colours */
      .replace('#include <tonemapping_fragment>', '{ float gy = dot(gl_FragColor.rgb, vec3(0.3, 0.59, 0.11)); gl_FragColor.rgb = uDim > 0.0 ? mix(gl_FragColor.rgb, vec3(gy) * vec3(0.5, 0.56, 0.82) * 0.4, uDim) : mix(gl_FragColor.rgb, vec3(1.0, 0.95, 0.8), -uDim * 0.8); }\n#include <tonemapping_fragment>'); };
  t.customProgramCacheKey = () => 'lk3' + (rig ? 'rig' : ':' + m.customProgramCacheKey()) + '|' + shadeKey();
  m.addEventListener('dispose', () => { t.dispose(); LKT.map.delete(m); }); LKT.map.set(m, t); LKT.n++; return lookSync(m, t); }
function lookIn(root, all){ const L = []; LKT.stack.push(L); if(SH.st.kit || root.overrideMaterial) return;
  root[all ? 'traverse' : 'traverseVisible'](x => { if(!x.isMesh || !x.material) return; let m = x.material;
    const arr = Array.isArray(m), kit = !arr && shadeMat(m) !== m;
    if(kit || (!SHF.has(x) && (arr ? m.some(lookable) : lookable(m)))){ shadeOne(x, true); m = x.material; if(kit) SH.grow = true; }   /* added since the look was picked → it follows, and the shadow box looks again */
    if(arr){ if(m.some(q => lookable(q) || shadeMat(q) !== q)){ L.push(x, m); x.material = m.map(q => lookable(q) ? lookTwin(q) : shadeMat(q)); } } else if(lookable(m)){ L.push(x, m); x.material = lookTwin(m); } }); }
function lookOut(){ const L = LKT.stack.pop(); if(L) for(let i = 0; i < L.length; i += 2) L[i].material = L[i + 1]; }
function lookClear(){ while(LKT.stack.length) lookOut(); }   /* a draw that threw left its twins on */
scene.onBeforeRender = () => lookIn(scene); scene.onAfterRender = lookOut;
{ const rc = renderer.compile; renderer.compile = function(s, c, t){ if(s !== scene) return rc.call(this, s, c, t); lookIn(s, true); try { return rc.call(this, s, c, t); } finally { lookOut(); } }; }   /* K.warm + ThreeLooks.use precompile the twins too */
function rigInk(){ const on = !!SH.st.kit || !!SH.st.ink; INK.rig.forEach(r => { r[0].visible = on; }); }
function shadeFit(){ return shadeBox() && shadeAim(); }
function shadeBox(){ const f = SH.fit, box = new T.Box3(); let c, r;
  if(f && f.follow){ c = f.follow.isObject3D ? f.follow.getWorldPosition(new T.Vector3()) : new T.Vector3().copy(f.follow); r = f.r || 20; }
  else { if(f && f.isObject3D) box.setFromObject(f); else if(Array.isArray(f)) box.set(new T.Vector3(f[0], f[1], f[2]), new T.Vector3(f[3], f[4], f[5]));
    else scene.traverse(x => { if(x.isMesh && (x.material === SHADE || x.material === SHADE_SW)) box.expandByObject(x); });
    if(box.isEmpty()) return false; c = box.getCenter(new T.Vector3()); r = Math.max(0.5, box.getSize(new T.Vector3()).length() / 2); }
  SH.c = c; SH.r = r; SH.y0 = c.y; if(!f){ const ys = []; scene.traverse(x => { if(x.isMesh && (x.material === SHADE || x.material === SHADE_SW)) ys.push(x.matrixWorld.elements[13]); }); if(ys.length) SH.y0 = ys.sort((a, b) => a - b)[ys.length >> 1]; }   /* ground height = where most things stand (never the box: pieces parked at y -40 or a deep island pulled the aim far past the players) */
  SH.big = !f && r > 25 * SH.unit ? r : 0; if(SH.big) shadeNear(true); return true; }
/* 🌗 3d-look3 (📨 🧳 Avateer): a big world shares ONE 1024 shadow map — fitted round a 284 m island one dot was 28 cm, so people and props had no shadow at all. Without an own opts.fit a world wider than
   ~50 m now keeps the shadows round what the camera looks at: size follows the view (near = sharp, map view = the whole hole), moves in steps on the map's own dots (no swimming), fades out at the edge. */
const _sp = new T.Vector3(), _sd = new T.Vector3(), _sx = new T.Vector3(), _sy = new T.Vector3();
function shadeNear(first){ const cam = SH.cam, u = SH.unit; if(!cam) return false; cam.updateMatrixWorld(); _sp.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(_sd);
  const h = Math.max(_sp.y - SH.y0, u), t = Math.min(_sd.y < -0.05 ? h / -_sd.y : Infinity, 12 * u + h * 2.5); _sp.addScaledVector(_sd, t);
  let want = Math.max(16 * u, cam.isOrthographicCamera ? Math.max(cam.right - cam.left, cam.top - cam.bottom) / 2 / cam.zoom * 1.4 : t * 0.95); want = Math.min(SH.big, 16 * u * Math.pow(1.4, Math.ceil(Math.log(want / (16 * u)) / Math.log(1.4) - 1e-6)));
  const keep = !first && SH.r >= want * 0.99 && SH.r <= want * 1.5; if(keep && _sp.distanceTo(SH.c) < SH.r * 0.2) return false;
  if(!keep) SH.r = want; SH.c = (SH.c || new T.Vector3()).copy(_sp); return true; }
function shadeBlobs(){ BLOBM.visible = SH.blobs === undefined ? LITE.n > 1 && !!(SH.saved && SH.saved.L.blob) || !!(SH.saved && SH.saved.L.blob) && (SH.r * 2 / 1024 > 0.1 * SH.unit || !QL.cast) : !!SH.blobs; }   /* dots over 10 cm lose a person's shadow → the soft contact blob stays (opts.blobs true / false = always / never) */
/* ☀️ 3d-safe1: aim the sun + its shadow box at the fitted world. A game that moves K.sun itself (dusk, day clock) keeps ITS direction: shadeTick sees the new position, reads it as a direction and
   re-aims (before: the shadow box stayed behind and painted light went to 0 = a black map). A sun under the horizon is held just above it. K.sunFrom([x, y, z]) = the same by direction. */
function shadeAim(){ const s = sun.shadow, c = SH.c, r = SH.r; if(!c) return false;
  const d = SH.dir ? SH.dir.clone() : new T.Vector3(...(SH.st.sunDir || [-0.5, 0.75, 0.45])); d.normalize(); if(d.y < 0.2){ d.y = 0; if(d.lengthSq() < 1e-6) d.x = 1; d.normalize().multiplyScalar(0.98).setY(0.2).normalize(); } if(sun.target.parent !== scene) scene.add(sun.target);
  if(SH.big || (SH.fit && SH.fit.follow)){ const px = r * 2 / QL.map; _sx.set(d.z, 0, -d.x); if(_sx.lengthSq() < 1e-9) _sx.set(1, 0, 0); _sx.normalize(); _sy.crossVectors(d, _sx); const a = c.dot(_sx), b = c.dot(_sy); c.addScaledVector(_sx, Math.round(a / px) * px - a).addScaledVector(_sy, Math.round(b / px) * px - b); }   /* on the map's own dots → shadows do not swim while it follows */
  shadeBlobs(); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(d, r * 2); const cam = s.camera; cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = r * 0.5; cam.far = r * 3.5; cam.updateProjectionMatrix();
  s.mapSize.set(QL.map, QL.map); s.bias = -0.0004; s.normalBias = r * 0.0025 * (1024 / QL.map) * Math.max(1, Math.min(2.5, Math.pow(0.75 / d.y, 1.5)));   /* a low sun needs more, else flat ground gets thin stripes (av-farm9a evening) */ s.radius = SH.st.shadow || 2.5; sun.castShadow = QL.cast; s.intensity = 1; (SH.at = SH.at || new T.Vector3()).copy(sun.position); if(!SH.dir && !SH.aims.some(p => p.equals(sun.position))){ SH.aims.push(sun.position.clone()); if(SH.aims.length > 6000) SH.aims.shift(); } return true; }
function sunFrom(d){ d = Array.isArray(d) ? new T.Vector3(...d) : d.clone(); if(SH.st.kit){ sun.position.copy(sun.target.position).addScaledVector(d.normalize(), 20); return; } SH.dir = d; if(!shadeAim()) SH.fitDirty = true; }
const SHL = {ao: [() => U.uAO.value, v => U.uAO.value = v], rim: [() => U.uRimAll.value, v => U.uRimAll.value = v], rimCol: [() => U.uRimSky.value.clone(), v => U.uRimSky.value.copy(v)],
  ink: [() => OUT.visible, v => { OUT.visible = OUT_SW.visible = OUT_B.visible = OUT_SWB.visible = v; }], inkCol: [() => OUTU.uCol.value.clone(), v => OUTU.uCol.value.copy(v)],
  sunCol: [() => sun.color.clone(), v => sun.color.copy(v)], hemiSky: [() => hemi.color.clone(), v => hemi.color.copy(v)], hemiGround: [() => hemi.groundColor.clone(), v => hemi.groundColor.copy(v)], bake: [() => U.uBake.value, v => U.uBake.value = v], blob: [() => BLOBM.visible, v => BLOBM.visible = v]};   /* the look layers' own values: kept aside while a style draws, given back by Soft Cel */
function shadeVals(st){ sun.intensity = st.sunK; sun.color.set(st.sunCol); hemi.intensity = st.hemiK; renderer.toneMapping = st.tone === 'neutral' ? T.NeutralToneMapping : st.tone === 'aces' ? T.ACESFilmicToneMapping : T.NoToneMapping; renderer.toneMappingExposure = st.exp;
  if(SH.saved){ hemi.color.copy(st.hemiSky ? new T.Color(st.hemiSky) : SH.saved.L.hemiSky); hemi.groundColor.copy(st.hemiGround ? new T.Color(st.hemiGround) : SH.saved.L.hemiGround); }   /* a style without its own colours gets the kit's back (review 3d-look2) */ SHADE.flatShading = SHADE_SW.flatShading = !!st.flat;   /* 🎨 3d-look2: ACES · hemisphere colours · flat facets (ThreeLooks) */
  U.uBake.value = st.bake; U.uAO.value = st.ao; U.uRimAll.value = st.rim; if(st.rimCol) U.uRimSky.value.set(st.rimCol);
  SHU.uSunL.value.copy(sun.color).multiplyScalar(sun.intensity); SHU.uTint.value.set(st.tint); SHU.uEnvD.value = st.envD; SHU.uAmb.value = st.amb == null ? 1 : st.amb; SHU.uSat.value = st.sat;
  SHU.uBrush.value = st.brush || 0; SHU.uPost.value = st.post || 0; SHU.uSpecDab.value = st.dab || 0; SHU.uPaper.value = st.paper || 0; SHU.uEdge.value = st.edge || 0;
  SHL.ink[1](!!st.ink); if(st.ink) OUTU.uCol.value.set(st.inkCol); shadeBlobs(); }
/* a preset / look-layer change WHILE a style draws: keep its new values aside (Soft Cel gets them back), the style stays on top · clay tier swaps are re-shaded */
function shadeRe(keys, swap){ if(SH.st.kit || !SH.saved) return; keys.forEach(k => SH.saved.L[k] = SHL[k][0]()); shadeVals(SH.st); if(swap) shadeSwap(null, true); }
function shade(name, so){ so = so || {}; if(name == null){ if(!SH.st.kit) shadeSwap(null, true); SH.fitDirty = true; return SH.name; }   /* K.shade() = re-apply to things added since (instanced / models / own meshes) */
  const st = SHADES[name]; if(!st) throw new Error('K.shade: unknown style ' + name + ' (' + Object.keys(SHADES).join(' · ') + ')');
  if(so.fit !== undefined) SH.fit = so.fit; if(so.unit) SH.unit = so.unit; if(so.blobs !== undefined) SH.blobs = so.blobs; if(so.keep !== undefined) keepLook(so.keep); SHU.uUnit.value = SH.unit;
  if(!SH.saved){ const L = {}; Object.keys(SHL).forEach(k => L[k] = SHL[k][0]()); SH.saved = {L, sunI: sun.intensity, hemiI: hemi.intensity, sunPos: sun.position.clone(), tgtPos: sun.target.position.clone(), tgtPar: sun.target.parent,
    tone: renderer.toneMapping, exp: renderer.toneMappingExposure, clay: SOFT.clay}; }
  const S0 = SH.saved; SH.name = name; if(SH.st.kit || st.kit) SH.dir = null; SH.st = st; SH.at = st.kit ? null : sun.position.clone();   /* a sun move between shade() and the first draw counts too */
  if(st.kit){ shadeSwap(null, false); Object.keys(SHL).forEach(k => SHL[k][1](S0.L[k])); sun.intensity = S0.sunI; hemi.intensity = S0.hemiI; sun.position.copy(S0.sunPos); sun.target.position.copy(S0.tgtPos);
    if(sun.target.parent !== S0.tgtPar){ if(S0.tgtPar) S0.tgtPar.add(sun.target); else if(sun.target.parent) sun.target.parent.remove(sun.target); } sun.target.updateMatrixWorld();
    sun.castShadow = false; renderer.shadowMap.enabled = false; renderer.toneMapping = S0.tone; renderer.toneMappingExposure = S0.exp; if(S0.clay || (SOFT.on && SOFT.tier === 'clay')) clayOn(true); SH.saved = null; rigInk(); if(SH.onLook) SH.onLook(SH.name); return SH.name; }
  if(SOFT.clay) clayOn(false);
  FIN_KINDS.forEach((k, i) => { const v = st.fin && st.fin[k], t = Array.isArray(v) ? v : FINS[typeof v === 'string' ? v : k]; SHU.uFin.value[i].set(t[0], t[1], t[2]); });
  shadeSwap(null, true); SHADE.envMap = SHADE_SW.envMap = shadeEnv(); SHADE.envMapIntensity = SHADE_SW.envMapIntensity = st.env; shadeVals(st);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap; if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map = null; } SH.fitDirty = true;
  if(!QL.cast) sun.castShadow = false; else if(!sun.castShadow){ sun.castShadow = true; sun.shadow.intensity = 0; }   /* 🔥 3d-warm1: every lit shader is built FOR the shadow from the start (it used to switch on in the first frame, so K.warm built shaders nobody used) · unseen until shadeAim has placed it */
  SHADE.needsUpdate = SHADE_SW.needsUpdate = true; LKT.v++; rigInk(); if(AUTO_Q !== '0'){ SOFTW.on = true; SOFTW.t = SOFTW.n = SOFTW.ms = 0; } if(SH.onLook) SH.onLook(SH.name); return SH.name; }
function shadeTick(cam){ if(cam) SH.cam = cam; if(SH.st.kit) return; SHU.uSunD.value.copy(sun.position).sub(sun.target.position).normalize(); SHU.uSunL.value.copy(sun.color).multiplyScalar(sun.intensity);   /* the painted steps are measured against the sun as it is NOW */
  if(SH.at && !sun.position.equals(SH.at)){ const own = SH.aims.some(p => p.equals(sun.position));   /* the game gives back the place the style had aimed (it saved it under the style) → the style's own sun again */
    SH.dir = own ? null : sun.position.clone().sub(SH.saved.tgtPos); if(SH.dir && SH.dir.lengthSq() < 1e-6) SH.dir = null; if(!own) SH.saved.sunPos.copy(sun.position); if(!shadeAim()) SH.fitDirty = true; }
  if(SH.grow && !SH.fitDirty && performance.now() - SH.fitT > 800){ SH.grow = false; SH.fitT = performance.now(); if(!SH.fit){ const c0 = SH.c && SH.c.clone(), r0 = SH.r; if(shadeBox() && !SH.big && c0 && SH.c.distanceTo(c0) < r0 * 0.1 && Math.abs(SH.r - r0) < r0 * 0.15){ SH.c = c0; SH.r = r0; } else shadeAim(); } }   /* a new hole / level was built → the shadow box follows (small changes keep it, no shadow jumps) */
  if(SH.fitDirty){ SH.fitDirty = !shadeFit(); SH.grow = false; SH.fitT = performance.now(); } else if(SH.fit && SH.fit.follow) shadeFit(); else if(SH.big && shadeNear()) shadeAim(); liteTick(); }
/* ================= 🌙 3d-keep1 (Creatursue maps, 2026-12-26) "keep my look": a slow device normally falls back to Soft Cel, which also gives back the kit's own DAY light. A game whose night, cave or colours
   live in its look says so once: boot({shade, shadeOpt: {keep: true}}) or K.keepLook(true) (it stays on through later K.shade(name) calls) · K.keepLook(false) = the normal way again, full picture.
   Then each slow window (under 40 fps for 3 s) takes ONE step and never touches a colour, a light or a material: 1 = sharpness 1 + shadows drawn every 3rd frame · 2 = no real shadows (a game's own K.blob spots show) ·
   3 = sharpness 0.75. No step builds a shader. SOFTW.onStep('keep1' | 'keep2' | 'keep3', fps) lets the game thin its own far things. ================= */
const keeps = () => SH.keep && !SH.st.kit;
function liteStep(fps){ if(LITE.n >= 3){ SOFTW.on = false; return; } const n0 = LITE.n, n = LITE.n = QL.id === 'low' ? 3 : n0 + 1; if(!n0) LITE.sharp = VIEW.sharp; VIEW.sharp = Math.min(VIEW.sharp, n < 3 ? 1 : 0.75); SZ.w = 0;   /* the next frame resizes before it draws (a resize here, after the draw, would show one empty picture) */
  shadeBlobs(); if(!n0) toast('🪶 Lighter picture for this device (' + fps + ' fps)', 3200); if(n >= 3) SOFTW.on = false; if(SOFTW.onStep) SOFTW.onStep('keep' + n, fps); }
function liteTick(){ if(!LITE.n) return; const s = sun.shadow; s.autoUpdate = false; if(LITE.n > 1) s.intensity = 0; if(!s.map || (LITE.n === 1 && ++LITE.k % 3 === 0)) s.needsUpdate = true; }   /* sun.castShadow stays on: switching it off would build every shader again in the middle of play */
function keepLook(on){ SH.keep = on !== false; if(!SH.keep && LITE.n){ LITE.n = 0; VIEW.sharp = LITE.sharp; resize(); sun.shadow.autoUpdate = true; SH.fitDirty = true; if(!SH.st.kit) shadeBlobs(); } return SH.keep; }
/* ================= 🎚️ 3d-q1 SHADING QUALITY, the player's own High · Mid · Low (Aowu 2026-12-26 13:14 "3 switch in setting for high, mid, low in the gear … reload the maps but do not clear any current game" · 13:15 "this is for quality of shading")
   Mid = the picture every game had before (nothing changes for a player who never touches it) · High = sharper picture, 4 × finer sun shadows, deeper surfaces, soft contact shade where things meet (AOP below) · Low = soft spots instead of sun shadows, plain painted surfaces, less sharp.
   It never touches a colour, the time of day, a cave, the map, an animal or the game's own numbers: the look (K.shade / ThreeLooks) stays, only how finely it is drawn. A game turns the ⚙️ row on with UI.gameBar({shading: true}).
     K.quality() → 'high' | 'mid' | 'low' · K.quality(id) = set it now (shaders may build in the next frame) · K.repaint(id) → Promise: the game stands still behind the loading screen, the picture is made again, then the SAME game goes on
     K.onQuality(fn(id)) = the game's own extra (far things, water) · kept per game on this device (localStorage <store>.shading) · ?shading=high|mid|low = look tests
   A picked level is the player's: the slow-device watch no longer changes High / Mid, it only says once that Mid / Low would run smoother. */
const QUALS = {high: {map: 4096, phone: 2048, cast: true, sharp: 3, over: 1.5, mp: 5e6, ao: true}, mid: {map: 1024, cast: true, sharp: 0, over: 0, mp: 3.2e6, ao: false}, low: {map: 1024, cast: false, sharp: 1, over: 0, mp: 3.2e6, ao: false}}, QFN = [], qualKey = () => o.store + '.shading';
function qualRead(){ const q = QS.get('shading'); if(QUALS[q]) return q; try { const v = localStorage.getItem(qualKey()); return QUALS[v] ? v : ''; } catch(e){ return ''; } }
function quality(id, keep){ if(id == null) return QL.id || QL.def; if(!QUALS[id]) throw new Error('K.quality: ' + id + ' (high · mid · low)');
  const q = QUALS[id]; if(LITE.n && id !== 'low'){ LITE.n = 0; VIEW.sharp = LITE.sharp; sun.shadow.autoUpdate = true; } QL.id = id; Object.assign(QL, q); if(isPhone && q.phone) QL.map = q.phone; if(!q.ao) aoFree(); QL.t = QL.n = QL.ms = 0; WATCH.on = false; if(keep !== false) try { localStorage.setItem(qualKey(), id); } catch(e){}
  if(!SH.st.kit){ if(sun.shadow.map){ sun.shadow.map.dispose(); sun.shadow.map = null; } sun.castShadow = QL.cast; SH.fitDirty = true; shadeBlobs(); }
  if(KIT.SURF && KIT.SURF.level) KIT.SURF.level(id); if(SZ.w) resize(); QFN.forEach(f => { try { f(id); } catch(e){ console.warn('[3dkit] onQuality', e); } }); return id; }
function onQuality(fn){ QFN.push(fn); if(QL.id) fn(QL.id); return fn; }
function qualSlow(rawMs){ if(QL.said || QL.busy || !LOOP.on || document.hidden || (PERF.LD && !PERF.LD.closed)) return; QL.t += Math.min(rawMs, 50); QL.n++; QL.ms += rawMs; if(QL.t < 6000) return; const fps = QL.n * 1000 / QL.ms; QL.t = QL.n = QL.ms = 0;
  if(fps < 30){ QL.said = 1; toast('🎚️ This picture is heavy for this device. ⚙️ → Shading → ' + (QL.id === 'high' ? 'Mid' : 'Low') + ' runs smoother', 4200); } }
/* the game's step is not called while the picture is made again: no second passes, nothing moves, nothing is built or cleared. K.loading brings the game's own loading screen with its real number */
function repaint(id){ if(QL.busy || !LOOP.fn) return Promise.resolve(false); QL.busy = true; const fn = LOOP.fn, still = () => { if(LAST.cam) render(LAST.cam); }; LOOP.fn = still; const slept = !LOOP.run; if(slept) renderer.setAnimationLoop(frame);   /* the game stopped its 3D for the pause: our own frames run until the picture is ready */
  return new Promise(ok => { let done = false; const back = () => { if(done) return; done = true; if(LOOP.fn === still) LOOP.fn = fn; if(slept && !LOOP.run) renderer.setAnimationLoop(null); QL.busy = false; QL.t = QL.n = QL.ms = 0; LOOP.last = performance.now(); ok(true); };
    try { const TL = window.ThreeLoad, ready = (TL && TL.painted ? TL.painted() : Promise.resolve()).then(() => id !== 'low' && KIT.SURF && KIT.SURF.load && KIT.SURF.used && KIT.SURF.used() ? Promise.race([KIT.SURF.load(), new Promise(r => setTimeout(r, 10000))]) : 0);
    const lp = loading(ready), j = PERF.LD; if(j && !j.closed && j.sk){ const w = ['Painting the map again', 'กำลังวาดแผนที่ใหม่'], n = ['Your game goes on', 'เล่นต่อได้เลย']; j.sk = Object.assign({}, j.sk, {says: Object.assign({}, j.sk.says, {files: w, build: w, models: w, show: n})}); if(j.sayEl){ j.said = ''; j.sayEl.innerHTML = w[0] + '<small lang="th">' + w[1] + '</small>'; } }   /* the same trip, not a new one */
    lp.catch(() => 0).then(() => { try { quality(id); if(LAST.cam) warm([LAST.cam]); } catch(e){ console.warn('[3dkit] repaint', e); }
      const t0 = performance.now(), wait = setInterval(() => { if(PERF.LD && !PERF.LD.closed && performance.now() - t0 < 15000) return; clearInterval(wait); back(); }, 60); }); } catch(e){ console.warn('[3dkit] repaint', e); try { quality(id); } catch(e2){} back(); } }); }   /* 🛟 whatever fails in here, the game goes on */
/* 🌑 High only: contact shade. Things get a soft dark edge where they touch or stand close (feet on the path, a stem in the grass, folds of a leaf). The near world (AO_FAR m) is drawn once more as plain depth (half size on a screen with fine dots),
   the shade is worked out from that and laid OVER the finished picture (a multiply), so no shader, colour or see-through thing of a game changes. The dot pattern is fixed to the screen and fully smoothed: nothing crawls. */
const AO_FAR = 26, AOP = {on: false, rt: null, ao: null, mat: null, mix: null, dep: null, cam: null, sc: null, tri: null, ocam: null, hid: [], k: 1};
function aoMake(){ const V = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', H = 'varying vec2 vUv; uniform sampler2D tD; uniform vec2 uPx; uniform vec4 uP; float zOf(float d){ return uP.z * uP.w / (uP.w - d * (uP.w - uP.z)); }\n';
  const rt = new T.WebGLRenderTarget(4, 4, {minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthTexture: new T.DepthTexture(4, 4, T.UnsignedIntType)}); AOP.rt = rt; AOP.ao = new T.WebGLRenderTarget(4, 4, {depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter});
  const U0 = {tD: {value: rt.depthTexture}, uPx: {value: new T.Vector2()}, uP: {value: new T.Vector4()}, uUnit: {value: 1}, tA: {value: AOP.ao.texture}, uK: {value: 1}}; AOP.U = U0;
  /* the surface's own direction comes from its neighbours (the nearer one on each side, so an edge never bends it) · 12 looks round the point in a 0.45 m bowl (at least 3, at most 60 dots wide) */
  AOP.mat = new T.ShaderMaterial({uniforms: U0, vertexShader: V, depthTest: false, depthWrite: false, fragmentShader: 'precision highp float;\n' + H + `uniform float uUnit;
 vec3 pos(vec2 u){ float z = zOf(texture2D(tD, u).r); return vec3((u * 2.0 - 1.0) * uP.xy * z, -z); }
 void main(){ float d0 = texture2D(tD, vUv).r; if(d0 >= 0.99999){ gl_FragColor = vec4(1.0); return; } vec3 p = pos(vUv);
  vec3 r = pos(vUv + vec2(uPx.x, 0.0)) - p, l = p - pos(vUv - vec2(uPx.x, 0.0)), t = pos(vUv + vec2(0.0, uPx.y)) - p, b = p - pos(vUv - vec2(0.0, uPx.y));
  vec3 n = cross(abs(r.z) < abs(l.z) ? r : l, abs(t.z) < abs(b.z) ? t : b); n /= max(length(n), 1e-9);
  float R = 0.45 * uUnit, pr = clamp(R / (-p.z * uP.y * 2.0 * uPx.y), 3.0, 60.0); vec2 q = floor(mod(gl_FragCoord.xy, 4.0)); float a0 = (q.x * 4.0 + q.y) * 0.3926991, j = fract((q.x + q.y * 2.0) * 0.4375 + 0.13), s = 0.0;
  for(int i = 0; i < 12; i++){ float k = (float(i) + 0.4 + j * 0.6) / 12.0, a = a0 + float(i) * 2.3999632; vec2 u = vUv + vec2(cos(a), sin(a)) * k * pr * uPx; if(u.x < 0.0 || u.y < 0.0 || u.x > 1.0 || u.y > 1.0) continue;
   vec3 v = pos(u) - p; float L = dot(v, v); s += max(0.0, dot(v, n) / sqrt(L + 1e-6) - 0.12 + p.z / uUnit * 0.012) * max(0.0, 1.0 - L / (R * R)); }
  float z = -p.z; gl_FragColor = vec4(vec3(1.0 - clamp(s / 12.0 * 4.0, 0.0, 0.8) * (1.0 - smoothstep(${(AO_FAR * 0.55).toFixed(1)}, ${(AO_FAR * 0.95).toFixed(1)}, z / uUnit))), 1.0); }`});
  AOP.mix = new T.ShaderMaterial({uniforms: U0, vertexShader: V, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
   fragmentShader: 'precision highp float;\n' + H + `uniform sampler2D tA; uniform float uK;
 void main(){ float z = zOf(texture2D(tD, vUv).r), w = 0.0, s = 0.0; vec2 c = floor(vUv / uPx - 1.5) * uPx + uPx * 0.5; for(int y = 0; y < 4; y++) for(int x = 0; x < 4; x++){ vec2 u = c + vec2(float(x), float(y)) * uPx; float g = 1.0 / (0.02 + abs(zOf(texture2D(tD, u).r) - z) / z * 12.0); s += texture2D(tA, u).r * g; w += g; }
  float a = mix(1.0, s / w, uK); gl_FragColor = vec4(a * mix(1.0, 0.94 + 0.06 * a, uK), a, mix(a, 1.0, 0.12 * (1.0 - a) * uK), 1.0); }`});
  AOP.dep = new T.MeshDepthMaterial(); AOP.dep.side = T.DoubleSide; AOP.dep.colorWrite = false; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  AOP.sc = new T.Scene(); AOP.tri = new T.Mesh(g, AOP.mat); AOP.tri.frustumCulled = false; AOP.sc.add(AOP.tri); AOP.ocam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
const aoSkip = x => { const m = Array.isArray(x.material) ? x.material[0] : x.material; return !x.isMesh || !m || m.transparent || m.isShaderMaterial && !m.lights && m.userData.look !== 'rig' || m.depthWrite === false || m.colorWrite === false || isOutM(m) || m === BLOBM || x.userData.csSkip || x.userData.noAO; };
function aoDraw(cam){ if(!QL.ao || !cam.isPerspectiveCamera || renderer.getRenderTarget() || (cam.view && cam.view.enabled)) return; if(!AOP.rt) aoMake(); const v = renderer.getDrawingBufferSize(AOP.v || (AOP.v = new T.Vector2())), half = PERF.pr > 1.6 ? 2 : 1, w = Math.max(2, Math.floor(v.x / half)), h = Math.max(2, Math.floor(v.y / half)); if(AOP.rt.width !== w || AOP.rt.height !== h){ AOP.rt.setSize(w, h); AOP.ao.setSize(w, h); }
  const far = cam.far, inf = renderer.info, c = inf.render.calls, tr = inf.render.triangles, auto = inf.autoReset, bg = scene.background, sh = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, ac = renderer.autoClear, H = AOP.hid; H.length = 0;
  scene.traverseVisible(x => { if((x.isMesh || x.isPoints || x.isLine || x.isSprite) && aoSkip(x)) H.push(x, x.layers.mask); }); for(let i = 0; i < H.length; i += 2) H[i].layers.mask = 0;
  try { cam.far = Math.min(far, AO_FAR * SH.unit); cam.updateProjectionMatrix(); const e = cam.projectionMatrix.elements, un = AOP.U; un.uP.value.set(1 / e[0], 1 / e[5], cam.near, cam.far); un.uPx.value.set(1 / w, 1 / h); un.uUnit.value = SH.unit; un.uK.value = AOP.k;
    inf.autoReset = false; scene.background = null; scene.overrideMaterial = AOP.dep; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(AOP.rt); renderer.clear(); renderer.render(scene, cam);
    scene.overrideMaterial = null; AOP.tri.material = AOP.mat; renderer.setRenderTarget(AOP.ao); renderer.render(AOP.sc, AOP.ocam); AOP.tri.material = AOP.mix; renderer.setRenderTarget(null); renderer.autoClear = false; renderer.render(AOP.sc, AOP.ocam); }
  finally { for(let i = 0; i < H.length; i += 2) H[i].layers.mask = H[i + 1]; H.length = 0; scene.overrideMaterial = null; scene.background = bg; renderer.shadowMap.autoUpdate = sh; renderer.shadowMap.needsUpdate = nu; renderer.autoClear = ac; renderer.setRenderTarget(null); cam.far = far; cam.updateProjectionMatrix(); inf.autoReset = auto; } }
function aoFree(){ if(!AOP.rt) return; AOP.rt.depthTexture.dispose(); [AOP.rt, AOP.ao, AOP.mat, AOP.mix, AOP.dep, AOP.tri.geometry].forEach(x => x.dispose()); AOP.rt = null; }
function finish(obj, kind){ if(typeof kind !== 'function' && FIN_KINDS.indexOf(kind || 'auto') < 0) throw new Error('K.finish: unknown kind ' + kind + ' (' + FIN_KINDS.join(' · ') + ')');
  obj.traverse(x => { if(!x.isMesh || !x.geometry || !x.geometry.attributes.position || isOutM(x.material)) return; const g = x.geometry, p = g.attributes.position, c = g.attributes.color, a = new Float32Array(p.count);
    for(let i = 0; i < p.count; i++){ const k = typeof kind === 'function' ? kind(p.getX(i), p.getY(i), p.getZ(i), c ? c.getX(i) : 1, c ? c.getY(i) : 1, c ? c.getZ(i) : 1) : kind; a[i] = Math.max(0, FIN_KINDS.indexOf(k || 'auto')); }
    g.setAttribute('fin', new T.BufferAttribute(a, 1)); }); return obj; }   /* a shared geometry gets ONE finish for every mesh that uses it · a K.repoly() rebuild drops it → use the Bld pen b.finish() for meshes that repoly */
function shadeCast(obj, on){ obj.traverse(x => { if(x.isMesh){ x.userData.shadeCast = on !== false; if(!SH.st.kit && on === false) x.castShadow = false; } }); return obj; }
/* 🌫️ K.haze(y, len) = the under-ground haze starts below y (default -1.2 m) and fills over len · K.haze(false) = off for this page (a cm-scale table went milky) */
function haze(y, len){ if(y === false){ HZ.off = true; U.uHaze.value = 0; return HZ; } HZ.off = false; U.uHaze.value = HZ.fog ? 1 : 0; if(typeof y === 'number') U.uHazeY.value = y; if(typeof len === 'number') U.uHazeL.value = len; return HZ; }
/* ================= 👆 3d-k2 K.pick(clientX, clientY, list, cam?) → the list item under a finger (raycast; outlines + blobs skipped) · same thing a tap would hit ================= */
const RAY = new T.Raycaster(), _pv = new T.Vector2(), LAST = {cam: null};
function pick(x, y, list, cam){ cam = cam || LAST.cam; if(!cam || !list || !list.length) return null; const r = cv.getBoundingClientRect(); if(r.width < 1 || r.height < 1) return null;
  _pv.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); RAY.setFromCamera(_pv, cam); const set = new Set(list);
  const hits = RAY.intersectObjects(list, true);
  for(const h of hits){ const m = h.object; if(!m.visible || isOut(m.material) || m.material === BLOBM || (m.material && m.material.side === T.BackSide)) continue;
    let ok = true; for(let p = m; p; p = p.parent) if(!p.visible){ ok = false; break; } if(!ok) continue;
    let a = m; while(a && !set.has(a)) a = a.parent; if(a) return {obj: a, hit: m, point: h.point.clone(), instanceId: h.instanceId, distance: h.distance}; }
  return null; }

/* ================= 🗃️ 3d-s0 models: K.models (🧊 3DKit chat, 2026-12-04 — pitch "3DKit — s0 steam-models pitch.md", Aowu "go" = all ⭐)
   .glb files live on aowu-hub/steam-models (public; written ONLY by steam-source CI tools/models/models.mjs: hashed names, sha384 in manifest.json, WebP ≤ 1024, meshopt).
     K.models.load('props/chest', {height: 0.8, ink: false, look: 'kit' | 'raw', ground: true, fallback: () => obj}) → Promise<Group> (a fresh copy every call; geometry shared)
       look 'kit' (default) = every mesh re-made as a kit geometry: texture colour → ONE colour per face (vertex colours), baked light + AO, the ONE toon material + outline
         → Soft Cel / Clay / presets / ink / blobs / polygon ladder treat it like anything built in code · 'raw' = the file's own materials (needs lights; skinned meshes always keep theirs, toon-ised)
     K.models.preload(['props/chest', …]) (behind the loader, BEFORE K.warm = no first-use hitch) · .info(name) · .manifest() · .anims(obj) = its animation clips · .bases · .stat
   Where from: GitHub Pages → jsDelivr (same file, every copy sha384-checked) → the device cache 'steam-models-v1' (kept after the first play = works offline; the manifest's last good copy too).
   Not reachable + not cached → `fallback()` or a small 📦 box (userData.modelMissing = name) — a game never breaks on a missing model. Nothing loads until a game calls K.models. ================= */
const MD = {bases: ['https://aowu-hub.github.io/steam-models/', 'https://cdn.jsdelivr.net/gh/aowu-hub/steam-models@main/'], cacheName: 'steam-models-v1',
  addons: 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/', man: null, manP: null, manFrom: '', fly: 0, asked: 0, loader: null, protos: new Map(), log: [],
  stat: {net: 0, cache: 0, bad: 0, miss: 0, loads: 0, ms: 0}};
const mdKey = rel => 'https://steam-models.cache/' + rel;   /* Cache Storage needs a URL key — one fake host for every copy, wherever it came from */
async function mdCache(){ try { return self.caches && self.isSecureContext ? await caches.open(MD.cacheName) : null; } catch(e){ return null; } }
async function mdSha(buf){ if(!(self.crypto && crypto.subtle)) return null; const h = new Uint8Array(await crypto.subtle.digest('SHA-384', buf)); let s = ''; for(let i = 0; i < h.length; i++) s += String.fromCharCode(h[i]); return 'sha384-' + btoa(s); }
function mdManifest(){ if(MD.manP) return MD.manP;
  return (MD.manP = (async () => { const c = await mdCache(); let last = null;
    for(const b of MD.bases){ try { const r = await fetch(b + 'manifest.json', {cache: 'no-cache'}); if(!r.ok){ last = new Error('manifest ' + r.status); continue; }
      const txt = await r.text(), j = JSON.parse(txt); if(!j.models) throw new Error('manifest: no models'); MD.man = j; MD.manFrom = b;
      if(c) c.put(mdKey('manifest.json'), new Response(txt, {headers: {'content-type': 'application/json'}})).catch(() => {}); return j; } catch(e){ last = e; } }
    const r = c && await c.match(mdKey('manifest.json')); if(r){ MD.man = await r.json(); MD.manFrom = 'cache'; return MD.man; }
    MD.manP = null; throw last || new Error('manifest: no copy'); })()); }
async function mdBytes(info){ const c = await mdCache(), key = mdKey(info.file);
  if(c){ const r = await c.match(key); if(r){ MD.stat.cache++; MD.log.push(['cache', info.file]); return r.arrayBuffer(); } }
  let last = null;
  for(const b of MD.bases){ try { const r = await fetch(b + info.file); if(!r.ok){ last = new Error(info.file + ' ' + r.status); continue; }
    const buf = await r.arrayBuffer(), h = await mdSha(buf); if(h && h !== info.sha384){ MD.stat.bad++; MD.log.push(['bad', b + info.file]); last = new Error(info.file + ': sha384 differs'); continue; }
    MD.stat.net++; MD.log.push(['net', b + info.file]); if(c) c.put(key, new Response(buf.slice(0), {headers: {'content-type': 'model/gltf-binary'}})).catch(() => {}); return buf; } catch(e){ last = e; } }
  throw last || new Error(info.file + ': no copy'); }
async function mdLoader(){ if(MD.loader) return MD.loader;
  const [{GLTFLoader}, {MeshoptDecoder}] = await Promise.all([import(MD.addons + 'loaders/GLTFLoader.js'), import(MD.addons + 'libs/meshopt_decoder.module.js')]);
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); return (MD.loader = L); }
/* one texture → a pixel reader (glTF UV: v down, same as the canvas) */
function mdTex(tex){ const im = tex && tex.image; if(!im || !(im.width > 0)) return null; const cv2 = document.createElement('canvas'); cv2.width = im.width; cv2.height = im.height;
  const g = cv2.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, cv2.width, cv2.height).data, W = cv2.width, H = cv2.height, fy = !!tex.flipY;
  return (u, v, out) => { u -= Math.floor(u); v -= Math.floor(v); const x = Math.min(W - 1, u * W | 0), y = Math.min(H - 1, (fy ? 1 - v : v) * H | 0), i = (y * W + x) * 4;
    return out.setRGB(d[i] / 255, d[i + 1] / 255, d[i + 2] / 255, T.SRGBColorSpace); }; }
/* any glTF geometry → plain non-indexed Float32 position / uv / color (quantized · interleaved · normalized all read through getX) */
function mdFloat(g){ const src = g.index ? g.toNonIndexed() : g, out = new T.BufferGeometry();
  for(const [n, k] of [['position', 3], ['uv', 2], ['color', 3]]){ const a = src.attributes[n]; if(!a) continue; const f = new Float32Array(a.count * k);
    for(let i = 0; i < a.count; i++){ f[i * k] = a.getX(i); f[i * k + 1] = a.getY(i); if(k === 3) f[i * k + 2] = a.getZ(i); } out.setAttribute(n, new T.BufferAttribute(f, k)); }
  for(const gr of src.groups) out.addGroup(gr.start, gr.count, gr.materialIndex); if(src !== g) src.dispose(); return out; }
const _mc = new T.Color(), _mw = new T.Color(1, 1, 1);
const mdLum = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
/* 🪼 3d-rn4: the material a .glb calls 'jelly': one clear body. _FX of every point = how milky · how much more at the outline · how much it mirrors the light; white in its picture = milky, blue = clear. Lit softly as if light came through it, so nothing inside looks hard */
function mdJelly(s){ const m = new T.MeshStandardMaterial({map: s.map, transparent: true, depthWrite: false, side: T.DoubleSide, forceSinglePass: true, roughness: 1, metalness: 0}); m.name = 'jelly'; m.userData.look = false;
  m.onBeforeCompile = sh => { sh.vertexShader = 'attribute vec3 _fx;\nvarying vec3 vFx;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx = _fx;');
    sh.fragmentShader = 'varying vec3 vFx;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nvec3 jn = normal; normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);')
      .replace('#include <opaque_fragment>', `vec3 jv = normalize(vViewPosition), jr = inverseTransformDirection(reflect(-jv, jn), viewMatrix); float jm = diffuseColor.r, je = 1.0 - abs(dot(jn, jv));
  float jh = 0.95 * smoothstep(0.93, 0.99, dot(jr, normalize(vec3(-0.42, 0.86, 0.30)))) + 0.7 * smoothstep(0.982, 0.998, dot(jr, normalize(vec3(0.35, 0.80, 0.48)))) + 0.16 * smoothstep(0.35, 1.0, jr.y); jh = clamp(jh, 0.0, 1.0) * vFx.z;
  vec3 jl = outgoingLight / max(diffuseColor.rgb, vec3(0.05)); float jw = dot(jl, vec3(0.3333)); jl = mix(jl, vec3(jw), 0.8); outgoingLight = mix(diffuseColor.rgb * jl * 1.15, jl * 1.4, jh); diffuseColor.a = clamp(vFx.x * (0.25 + 0.95 * jm) + vFx.y * je * je * je, 0.0, 0.92); diffuseColor.a = max(diffuseColor.a, jh * 0.88) * opacity;
  #include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'kjelly2';
  const thin = q => { Object.defineProperty(q, 'depthWrite', {get: () => false, set(){}, enumerable: true, configurable: true}); q.clone = function(){ return thin(T.MeshStandardMaterial.prototype.clone.call(this)); }; return q; }; return thin(m); }   /* a copy (a game that fades it out) never writes depth: its bell would hide its own inside */
/* 🌈 cs-r23: the material a .glb calls 'glow' has a second picture of what shines by itself (lines, stars, edges of the fins). K.models.glow(obj, {k: 0 … 1 how bright, wave: 0 … 1 strength of a band of light, at: where it is, 0 = head … 1 = tail (start at -0.3, end at 1.3), width: 0.14}); each value stays until it is set again · false = this model has no glow */
function mdGlow(m, s, g){ g.computeBoundingBox(); const b = g.boundingBox; m.name = 'glow'; m.emissiveMap = s.emissiveMap; m.emissive = new T.Color(1, 1, 1);
  const arm = (q, U) => { q.userData.glow = true; q.glowU = U; q.onBeforeCompile = sh => { Object.assign(sh.uniforms, q.glowU); sh.vertexShader = 'varying float vGz;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGz = position.z;');
      sh.fragmentShader = 'uniform vec4 uGlow; uniform vec2 uGlowZ; varying float vGz;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float gd = ((uGlowZ.x - vGz) / uGlowZ.y - uGlow.z) / uGlow.w; totalEmissiveRadiance *= uGlow.x + uGlow.y * exp(-gd * gd); }'); };
    q.customProgramCacheKey = () => 'kglow1'; q.clone = function(){ const c = T.MeshToonMaterial.prototype.clone.call(this); return arm(c, q.glowU); }; q.glowOwn = () => arm(T.MeshToonMaterial.prototype.clone.call(q), {uGlow: {value: new T.Vector4(1, 0, 0, 0.14)}, uGlowZ: q.glowU.uGlowZ}); return q; };   /* a clone of the material (a game that fades or dyes one animal) is the SAME animal: it shares the glow · glowOwn = another animal */
  return arm(m, {uGlow: {value: new T.Vector4(1, 0, 0, 0.14)}, uGlowZ: {value: new T.Vector2(b.max.z, Math.max(1e-3, b.max.z - b.min.z))}}); }
function mdShine(obj, o){ let hit = false; obj.traverse(x => { if(!x.isMesh) return; for(const m of Array.isArray(x.material) ? x.material : [x.material]) if(m && m.glowU){ const v = m.glowU.uGlow.value; hit = true; if(o.k != null) v.x = o.k; if(o.wave != null) v.y = o.wave; if(o.at != null) v.z = o.at; if(o.width > 0) v.w = o.width; } }); return hit; }
function mdKit(root, tint){ const meshes = [], readers = new Map(), TC = tint ? new T.Color(tint) : null; let lumS = 0, lumN = 0;   /* 🎨 3d-s1 tint: hue + strength from `tint`, light / dark from the face */ root.traverse(m => { if(m.isMesh) meshes.push(m); });
  const rdOf = mat => { if(!readers.has(mat)) readers.set(mat, mat && mat.map ? mdTex(mat.map) : null); return readers.get(mat); };
  for(const m of meshes){
    if(m.isSkinnedMesh || m.morphTargetInfluences){ const s = Array.isArray(m.material) ? m.material[0] : m.material; if(s && s.name === 'jelly' && m.geometry.attributes._fx){ m.material = mdJelly(s); m.castShadow = false; continue; }   /* skinned / morphing: keep the geometry, toon-ise the material */
      m.material = new T.MeshToonMaterial({map: s && s.map || null, color: s && s.color ? s.color : 0xffffff, gradientMap: RAMP, vertexColors: !!m.geometry.attributes.color});
      if(s && s.normalMap){ m.material.normalMap = s.normalMap; if(s.normalScale) m.material.normalScale.copy(s.normalScale); }   /* 🐘 3d-an1: a baked bump picture (skin folds, feathers) stays */   /* 🦅 3d-sky1: painted (vertex-colour) skinned models keep their paint */
      if(s && s.name === 'glow' && s.emissiveMap) mdGlow(m.material, s, m.geometry);   /* 🌈 cs-r23 */
      const glass = !!(s && s.transparent && s.opacity < 1); if(glass){ m.material.transparent = true; m.material.opacity = s.opacity; }   /* 🔍 3d-rn1: a part the .glb calls see-through (alphaMode BLEND: glass catfish, clear jellyfish) stays see-through and gets no ink hull, which would show from inside */
      if(!glass && m.isSkinnedMesh && m.geometry.attributes.normal){ const ol = new T.SkinnedMesh(m.geometry, OUT_SK); ol.name = (m.name || 'skin') + ':ink'; ol.userData.skinInk = true; ol.frustumCulled = false;   /* 🦴 3d-pr3: skinned models get the kit line too */
        ol.position.copy(m.position); ol.quaternion.copy(m.quaternion); ol.scale.copy(m.scale); m.parent.add(ol); ol.bind(m.skeleton, m.bindMatrix); }
      continue; }
    const mats = Array.isArray(m.material) ? m.material : [m.material], fg = mdFloat(m.geometry);
    const matOf = f => { if(mats.length < 2 || !fg.groups.length) return mats[0]; const v = f * 3; for(const gr of fg.groups) if(v >= gr.start && v < gr.start + gr.count) return mats[gr.materialIndex] || mats[0]; return mats[0]; };
    const colFn = (f, gg) => { const mat = matOf(f), rd = rdOf(mat), U = gg.attributes.uv, C = gg.attributes.color, base = mat && mat.color || _mw, v = f * 3;
      if(rd && U) rd((U.getX(v) + U.getX(v + 1) + U.getX(v + 2)) / 3, (U.getY(v) + U.getY(v + 1) + U.getY(v + 2)) / 3, _mc);   /* the face's UV centre → one swatch colour */
      else if(C) _mc.setRGB((C.getX(v) + C.getX(v + 1) + C.getX(v + 2)) / 3, (C.getY(v) + C.getY(v + 1) + C.getY(v + 2)) / 3, (C.getZ(v) + C.getZ(v + 1) + C.getZ(v + 2)) / 3); else _mc.setRGB(1, 1, 1);
      return _mc.setRGB(_mc.r * base.r, _mc.g * base.g, _mc.b * base.b); };
    m.userData._fg = fg; m.userData._col = colFn; if(TC){ const nf = fg.attributes.position.count / 3; for(let f = 0; f < nf; f++){ lumS += mdLum(colFn(f, fg)); lumN++; } } }
  const ref = TC ? Math.max(1e-4, lumS / Math.max(1, lumN)) : 1;
  for(const m of meshes){ if(!m.userData._col) continue; const fg = m.userData._fg, base = m.userData._col; delete m.userData._fg; delete m.userData._col;
    const colFn = TC ? (f, gg) => { const c = base(f, gg), k = Math.min(1.5, Math.max(0.5, mdLum(c) / ref)); return c.setRGB(TC.r * k, TC.g * k, TC.b * k); } : base;
    const nm = new Bld().paint(fg, colFn).mesh(); nm.name = m.name; nm.position.copy(m.position); nm.quaternion.copy(m.quaternion); nm.scale.copy(m.scale); nm.userData.model = true;
    while(m.children.length) nm.add(m.children[0]);
    const p = m.parent, i = p.children.indexOf(m); p.children[i] = nm; nm.parent = p; m.parent = null; m.geometry.dispose(); }
  for(const r of readers.keys()) if(r && r.map) r.map.dispose();
  return root; }
function mdBox(name){ const b = new Bld().add(G.box, '#C9A27A', M(0, 0.3, 0, 0, 0, 0, 0.6, 0.6, 0.6), 0.03).mesh(), g = new T.Group(); g.add(b); g.userData.modelMissing = name; return g; }
async function mdProto(name, look, tint){ const k = name + '|' + look + '|' + (tint || ''); if(MD.protos.has(k)) return MD.protos.get(k);
  const P = (async () => { MD.fly++; MD.asked++; const t0 = performance.now(), man = await mdManifest(), info = man.models[name]; if(!info) throw new Error('🗃️ no model "' + name + '" in steam-models');
    const [buf, L] = await Promise.all([mdBytes(info), mdLoader()]);
    const gl = await new Promise((ok, no) => L.parse(buf, '', ok, no)), sc = gl.scene || gl.scenes[0];
    if(look !== 'raw') mdKit(sc, tint);
    const holder = new T.Group(); holder.name = 'model:' + name; holder.add(sc); holder.userData.clips = gl.animations || []; holder.userData.model = name; holder.userData.info = info;
    MD.stat.loads++; MD.stat.ms += performance.now() - t0; return holder; })();
  MD.protos.set(k, P); P.then(() => { MD.fly--; }, () => { MD.fly--; MD.protos.delete(k); }); return P; }   /* MD.fly = models on their way (the ⏳ loading screen waits for them) */
/* 🦴 3d-pr3 (🐞 from 🧳 Avateer farm, Pudding .glb): Object3D.clone keeps a SkinnedMesh bound to the PROTOTYPE's bones (not in the scene → drawn at the origin, never bends).
   mdCopy = clone + re-bind every skinned mesh to the copy's own bones (what SkeletonUtils.clone does) · skinned models are NOT frustum-culled (bones move them out of the bind box). */
function mdCopy(proto){ const obj = proto.clone(true); let skin = false; proto.traverse(n => { if(n.isSkinnedMesh) skin = true; }); if(!skin) return obj;
  const map = new Map(), walk = (a, c) => { map.set(a, c); for(let i = 0; i < a.children.length; i++) walk(a.children[i], c.children[i]); }; walk(proto, obj);
  map.forEach((c, a) => { if(!a.isSkinnedMesh) return; c.bind(new T.Skeleton(a.skeleton.bones.map(x => map.get(x) || x), a.skeleton.boneInverses.map(m => m.clone())), a.bindMatrix.clone()); c.frustumCulled = false; if(c.material && c.material.glowOwn) c.material = c.material.glowOwn(); });   /* 🌈 cs-r23: every copy has its own glow */
  return obj; }
async function mdLoad(name, o){ o = o || {}; let obj;
  try { const proto = await mdProto(name, o.look || 'kit', o.look === 'raw' ? null : o.tint); obj = mdCopy(proto); obj.userData = {...proto.userData}; }
  catch(e){ MD.stat.miss++; MD.log.push(['miss', name, String(e && e.message || e)]); obj = o.fallback ? o.fallback(e) : mdBox(name); if(!obj.userData.modelMissing) obj.userData.modelMissing = name; return obj; }
  const box = new T.Box3().setFromObject(obj), sz = new T.Vector3(); box.getSize(sz);
  if(o.height > 0 && sz.y > 0){ const k = o.height / sz.y; obj.children[0].scale.multiplyScalar(k); box.min.multiplyScalar(k); const inf = obj.userData.info; if(inf && inf.speed) obj.userData.info = {...inf, speed: Object.fromEntries(Object.entries(inf.speed).map(q => [q[0], q[1] * k]))}; }   /* 3d-mv1: metres a second at the size it is shown */
  if(o.ground !== false) obj.children[0].position.y -= box.min.y;
  if(o.ink != null) ink(obj, !!o.ink); else INK.dirty = true;
  return obj; }
/* 🗃️ 3d-s1 preload lists per game (the game chats wire the calls; a name not in the manifest yet just falls back) */
const MD_GROUPS = {dashboree: ['nature/palm_a', 'nature/palm_b', 'nature/palm_c', 'nature/rock_a', 'nature/rock_b', 'nature/rock_c', 'nature/rock_d', 'nature/rock_e', 'props/crate_a', 'props/crate_b', 'nature/bush_a', 'nature/bush_b', 'nature/flower_a',
    'nature/flower_b', 'nature/tree_a', 'nature/tree_b', 'nature/waterlily', 'nature/cloud_big', 'props/pillow_a', 'props/pillow_b', 'food/apple', 'food/banana', 'food/orange', 'food/cherry'],
  boxstery: ['props/lamp_table', 'props/book_set', 'props/candle_triple', 'items/key', 'items/keyring', 'items/jar_a', 'items/jar_b', 'items/jar_c', 'items/jar_d']};
const MODELS = {load: mdLoad, copy: mdCopy, glow: (obj, o) => mdShine(obj, o || {}), kitLook: mdKit, preload: names => Promise.all(names.map(n => mdProto(n, 'kit').catch(() => null))), groups: MD_GROUPS,
  group: (id, only) => { const L = (MD_GROUPS[id] || []).filter(n => !only || only.some(o => n.startsWith(o))); return Promise.all(L.map(n => mdProto(n, 'kit').catch(() => null))); }, manifest: mdManifest, info: n => MD.man && MD.man.models[n] || null,
  anims: obj => obj && obj.userData.clips || [], get bases(){ return MD.bases; }, set bases(v){ MD.bases = v.slice(); MD.manP = null; MD.protos.clear(); }, stat: MD.stat, log: MD.log, MD,
  forget: async () => { MD.man = MD.manP = null; MD.protos.clear(); try { if(self.caches) await caches.delete(MD.cacheName); } catch(e){} }};

/* ================= 🤝 3d-i1 interaction layer: K.things (🧊 3DKit chat, 2026-12-04 — pitch "3DKit — i1 Interaction pitch.md", Aowu "go" = all ⭐)
   ONE way for every 3D game: register what can be talked to / picked up / used / looked at → the kit finds the TARGET each frame (nearest within reach AND in front of the hero, ≈ 100° cone,
   distance first, cone after) → the target gets the ✏️ bold line + a soft gold pulse (twin materials on the SAME programs = no new shader) + ONE big action button (bottom right) ·
   desk key E · or tap the thing itself (K.pick; a far tap walks there on the game's A* path, then acts). Talk = the kit draws a kid-size bubble that follows the 3D point, the game gives the lines.
     K.things.setup({hero: () => ({x, z, yaw}), walk(x, z, stop) → false if no way, stop(), act(th, ctx) (a body doer, e.g. ThreeChibi CH.interact), drop() (put the carried thing down),
                     cone: 100, key: 'KeyE', tap: true, btn: {right, bottom} px, onMiss(clientX, clientY, ev),
                     say(head, lines, done) (3d-vp: your own talk scene — every talk goes there; K.things.sayKit = the kit's bubble)})
     K.things.add(obj, {kind: 'talk'|'pick'|'use'|'look', r: 1.2, label: '🗣️ Talk', on(ctx) → lines[] (talk) | caption text (look) | anything, head: 1.2 (bubble height), line: true})  → th
     K.things.tint(name | '#hex') — the target colour per game / map (setup({tint}) too): ⭐ 'sky' grass · forest · stone · night · 'pink' sand · desert · wood · 'lime' snow · water · 'gold' dark caves · 'white' · 'violet' yellow maps
     K.things.remove(obj|th) · .list · .target · .press() (= button = E) · .tap(x, y) · .say(head, lines, done) · .caption(text, sec) · .lean {k, at} (camera lean while looking) · .carry · .busy
   Nothing happens on a page until a game calls K.things.setup / add (old pages: no button, no listener, no cost). ================= */
const TKIND = {talk: '🗣️ Talk', pick: '✋ Pick up', use: '🔧 Use', look: '👀 Look'};
const TH = {list: [], target: null, on: false, busy: false, carry: null, pend: null, frame: -1, t: 0, lastNow: 0, lean: {k: 0, at: new T.Vector3(), want: 0}, sayS: null, cap: null, ate: 0,
  opt: {cone: 100, key: 'KeyE', tap: true}, el: {}, n: {acts: 0, presses: 0, taps: 0, walks: 0}};
const _tp = new T.Vector3(), _tq = new T.Vector3();
function thUi(){ if(TH.el.btn) return; const root = cv.parentElement || document.body, st = document.createElement('style');
  st.textContent = '#k-act{position:absolute;z-index:34;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border:none;border-radius:50%;cursor:pointer;'
    + 'width:clamp(72px,17vmin,96px);height:clamp(72px,17vmin,96px);background:radial-gradient(circle at 35% 30%,#FFE58A,#FFB020 70%,#F08C00);color:#3B2A3E;box-shadow:0 5px 0 rgba(120,70,0,.45),0 8px 22px rgba(30,20,40,.35);'
    + 'font:800 clamp(11px,2.6vmin,14px)/1.05 SPThai,Fredoka,system-ui,sans-serif;text-align:center;padding:6px;-webkit-user-select:none;user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .12s;}'
    + '#k-act b{font-size:clamp(24px,6vmin,34px);line-height:1;} #k-act:active{transform:translateY(3px) scale(.96);} #k-act.hidden{display:none !important;} #k-act i{position:absolute;top:-6px;left:-6px;font:800 11px/1 ui-monospace,monospace;'
    + 'background:#2B2D42;color:#fff;border-radius:7px;padding:3px 5px;font-style:normal;} body.k-touch #k-act i{display:none;}'
    + '#k-bub{position:absolute;z-index:35;max-width:min(270px,72vw);background:#fff;color:#2B2D42;border-radius:18px;padding:10px 14px 12px;font:700 clamp(15px,2.4vmin,19px)/1.3 SPThai,Fredoka,system-ui,sans-serif;'
    + 'box-shadow:0 6px 0 rgba(43,45,66,.12),0 10px 26px rgba(30,20,40,.3);border:3px solid #2B2D42;-webkit-user-select:none;user-select:none;cursor:pointer;pointer-events:auto;}'
    + '#k-bub.hidden,#k-cap.hidden{display:none !important;} #k-bub:after{content:"";position:absolute;bottom:-12px;left:var(--tail,50%);margin-left:-10px;border:10px solid transparent;border-top-color:#2B2D42;border-bottom:0;}'
    + '#k-bub small{display:block;margin-top:4px;font-size:.72em;color:#8A8FA8;text-align:right;}'
    + '#k-cap{position:absolute;z-index:35;left:50%;transform:translateX(-50%);bottom:calc(16px + var(--home-b, 0px));max-width:calc(100% - 150px);background:rgba(43,45,66,.9);color:#fff;border-radius:16px;'
    + 'padding:9px 16px;font:700 clamp(14px,2.3vmin,18px)/1.3 SPThai,Fredoka,system-ui,sans-serif;text-align:center;pointer-events:none;}';
  document.head.appendChild(st);
  const b = document.createElement('button'); b.id = 'k-act'; b.className = 'hidden'; b.setAttribute('data-sound', 'tap'); b.innerHTML = '<i>E</i><b>✋</b><span>Pick up</span>'; root.appendChild(b);
  b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', e => { e.stopPropagation(); TH.n.presses++; press(); });
  const s = document.createElement('div'); s.id = 'k-bub'; s.className = 'hidden'; root.appendChild(s); s.addEventListener('click', e => { e.stopPropagation(); sayNext(); });
  const c = document.createElement('div'); c.id = 'k-cap'; c.className = 'hidden'; root.appendChild(c);
  if(isPhone || matchMedia('(pointer: coarse)').matches) document.body.classList.add('k-touch');
  TH.el = {btn: b, bub: s, cap: c, root}; }
function thPlace(){ const b = TH.el.btn, o = TH.opt.btn || {}; b.style.right = 'calc(' + (o.right != null ? o.right : 18) + 'px + env(safe-area-inset-right))'; b.style.bottom = 'calc(' + (o.bottom != null ? o.bottom : 18) + 'px + var(--home-b, 0px))'; }
function thSetup(o){ Object.assign(TH.opt, o || {}); TH.on = true; thUi(); thPlace(); if(TH.opt.tint) tint(TH.opt.tint);
  if(!TH.keyOn){ TH.keyOn = true; addEventListener('keydown', e => { if(!TH.on || e.repeat || e.code !== TH.opt.key || /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; e.preventDefault(); TH.n.presses++; press(); }); }
  if(TH.opt.tap && !TH.tapOn){ TH.tapOn = true; let d = null;
    cv.addEventListener('pointerdown', e => { d = {x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId}; });
    cv.addEventListener('pointerup', e => { if(!d || d.id !== e.pointerId) return; const q = d; d = null; if(Math.hypot(e.clientX - q.x, e.clientY - q.y) > 12 || performance.now() - q.t > 600) return; tap(e.clientX, e.clientY, e); }); }
  return THINGS; }
function thAdd(obj, o){ o = Object.assign({kind: 'look', r: 1.2, line: true}, o || {}); const th = Object.assign(o, {obj, label: o.label || TKIND[o.kind] || '✋ Use', pos: new T.Vector3(), off: false, carried: false});
  if(o.line) obj.traverse(m => { if(!m.isMesh || isOut(m.material) || m.material === BLOBM || m.material === BASIC || !(m.material && (m.material.isMeshToonMaterial || m.material === CLAY || m.material === CLAY_SW || m.material === SWAYM))) return;
    if(!m.children.some(c => c.material && isOut(c.material))) outlined(m); });   /* a prop with no line gets one (hidden by K.inkRule('key') until it is the target) */
  obj.userData.thing = th; TH.list.push(th); INK.dirty = true; return th; }
function thRemove(x){ const th = x && x.obj ? x : TH.list.find(t => t.obj === x); if(!th) return; TH.list.splice(TH.list.indexOf(th), 1); if(TH.target === th) setTarget(null); if(TH.pend === th) TH.pend = null; }
function thPos(th){ th.obj.updateWorldMatrix(true, false); th.pos.setFromMatrixPosition(th.obj.matrixWorld); return th.pos; }
function alive(th){ if(th.off || th.carried || !th.obj.parent) return false; for(let p = th.obj; p; p = p.parent) if(!p.visible) return false; return true; }
/* 👀 near-check: distance first (cheap), the cone after · the current target keeps a little slack (r × 1.1, 60°) so it never flickers on the edge */
function nearest(h){ let best = null, bd = 1e9; const fx = Math.sin(h.yaw), fz = Math.cos(h.yaw), c0 = Math.cos((TH.opt.cone || 100) / 2 * Math.PI / 180), c1 = Math.cos(Math.min(170, (TH.opt.cone || 100) / 2 + 10) * Math.PI / 180);
  for(const th of TH.list){ if(!alive(th)) continue; const p = thPos(th), dx = p.x - h.x, dz = p.z - h.z, d = Math.hypot(dx, dz), keep = th === TH.target; if(d > th.r * (keep ? 1.1 : 1)) continue;
    if(d > 0.3 && (dx * fx + dz * fz) / d < (keep ? c1 : c0)) continue; if(d < bd){ bd = d; best = th; } }
  return best; }
function setTarget(th){ if(TH.target === th) return; const old = TH.target; TH.target = th; INK.tgt = th ? th.obj : null; INK.dirty = true;
  if(old && old.obj.userData.kitTarget) old.obj.userData.kitTarget(false); if(th && th.obj.userData.kitTarget) th.obj.userData.kitTarget(true);
  if(TH.opt.onTarget) TH.opt.onTarget(th, old); }
function btnShow(){ const b = TH.el.btn; if(!b) return; let ic = '', tx = '';
  if(TH.sayS){ const last = TH.sayS.i >= TH.sayS.lines.length - 1; ic = last ? '👋' : '▶'; tx = last ? 'Bye' : 'Next'; }
  else if(!TH.busy && TH.carry && (!TH.target || TH.target.kind === 'pick')){ ic = '⬇️'; tx = 'Put down'; }
  else if(!TH.busy && TH.target){ const m = TH.target.label.match(/^(\S+)\s+(.*)$/) || [0, '✋', TH.target.label]; ic = m[1]; tx = m[2]; }
  const want = ic ? ic + '|' + tx : ''; if(b.dataset.k === want) return; b.dataset.k = want; b.classList.toggle('hidden', !ic); if(ic){ b.querySelector('b').textContent = ic; b.querySelector('span').textContent = tx; } }
function ctxOf(th){ return {thing: th, kind: th.kind, obj: th.obj, K: THINGS, hero: TH.opt.hero ? TH.opt.hero() : null, say: (l, d) => say(th.head != null ? th : th.obj, l, d), caption, toast}; }
/* the act itself: the game's body doer (ThreeChibi) or the kit's plain default */
function act(th){ if(!th || TH.busy) return false; TH.n.acts++; HITCH.mark('🤝 ' + th.kind); const ctx = ctxOf(th);
  if(TH.opt.act && TH.opt.act(th, ctx) !== false) return true;
  const r = th.on ? th.on(ctx) : null;
  if(th.kind === 'talk' && r && r.length){ TH.busy = true; say(th, r, () => { TH.busy = false; }); }
  else if(th.kind === 'look'){ if(typeof r === 'string') caption(r); TH.lean.at.copy(thPos(th)); TH.lean.want = 1; clearTimeout(TH.leanT); TH.leanT = setTimeout(() => TH.lean.want = 0, 2200); }
  return true; }
function press(){ if(!TH.on) return false; if(TH.sayS){ sayNext(); return true; }
  if(!TH.busy && TH.carry && (!TH.target || TH.target.kind === 'pick') && TH.opt.drop){ TH.n.acts++; HITCH.mark('🤝 drop'); TH.opt.drop(TH.carry); return true; }
  return TH.target ? act(TH.target) : false; }
/* 👆 tap the thing itself: near → act now · far → walk there on the game's path, then act (stops facing it) */
function tap(x, y, ev){ if(!TH.on) return false; if(TH.sayS){ sayNext(); TH.ate = performance.now(); return true; }
  const live = TH.list.filter(alive), hit = live.length ? pick(x, y, live.map(t => t.obj)) : null; TH.n.taps++;
  if(!hit){ if(TH.opt.onMiss) TH.opt.onMiss(x, y, ev); return false; }
  TH.ate = performance.now(); const th = hit.obj.userData.thing; if(TH.busy) return true;
  const h = TH.opt.hero ? TH.opt.hero() : null, p = thPos(th);
  if(th === TH.target || !h || Math.hypot(p.x - h.x, p.z - h.z) <= th.r * 0.9 || !TH.opt.walk) return act(th);
  if(TH.opt.walk(p.x, p.z, Math.max(0.35, th.r * 0.6)) === false){ toast('🚧 Can’t get there'); return true; }
  TH.pend = th; TH.n.walks++; return true; }
/* 🗣️ bubble: follows a 3D point (the head), always inside the canvas box, tap / E / button = next line, the last one closes it */
/* 🗣️ 3d-vp (🧳 av-3d2a ②): setup({say(head, lines, done)}) routes every talk to the game's own scene · K.things.sayKit = the kit's bubble (call it from your say to keep it) */
function say(head, lines, done){ return TH.opt.say ? TH.opt.say(head, lines, done) : sayKit(head, lines, done); }
function sayKit(head, lines, done){ thUi(); lines = (lines || []).filter(Boolean); if(!lines.length){ if(done) done(); return; }
  TH.sayS = {head, lines, i: 0, done}; sayShow(); }
function sayShow(){ const S = TH.sayS, b = TH.el.bub; b.innerHTML = ''; b.appendChild(document.createTextNode(S.lines[S.i])); const sm = document.createElement('small'); sm.textContent = S.i < S.lines.length - 1 ? '▶ ' + (S.i + 1) + '/' + S.lines.length : '👋'; b.appendChild(sm);
  b.classList.remove('hidden'); sayPlace(); btnShow(); }
function sayNext(){ const S = TH.sayS; if(!S) return; if(S.i < S.lines.length - 1){ S.i++; sound('tap'); sayShow(); return; }
  TH.sayS = null; TH.el.bub.classList.add('hidden'); btnShow(); if(S.done) S.done(); }
function headAt(h, out){ if(h && h.isVector3) return out.copy(h); if(typeof h === 'function') return out.copy(h()); const th = h && h.obj ? h : null, o = th ? th.obj : h;
  o.updateWorldMatrix(true, false); out.setFromMatrixPosition(o.matrixWorld); out.y += th && th.head != null ? th.head : (o.userData.head || 1.2); return out; }
function sayPlace(){ const S = TH.sayS; if(!S || !LAST.cam) return; const b = TH.el.bub, r = cv.getBoundingClientRect(), pr = TH.el.root.getBoundingClientRect();
  headAt(S.head, _tp).project(LAST.cam); const px = (_tp.x + 1) / 2 * r.width + r.left - pr.left, py = (1 - _tp.y) / 2 * r.height + r.top - pr.top;
  const w = b.offsetWidth, hh = b.offsetHeight, m = 8, L0 = r.left - pr.left + m, T0b = r.top - pr.top + m + 4;
  let left = Math.min(Math.max(px - w / 2, L0), r.right - pr.left - w - m), top = Math.min(Math.max(py - hh - 16, T0b), r.bottom - pr.top - hh - m);
  b.style.left = Math.round(left) + 'px'; b.style.top = Math.round(top) + 'px'; b.style.setProperty('--tail', Math.round(Math.min(Math.max(px - left, 18), w - 18)) + 'px'); }
function caption(text, sec){ thUi(); const c = TH.el.cap; c.textContent = text; c.classList.remove('hidden'); clearTimeout(TH.capT); TH.capT = setTimeout(() => c.classList.add('hidden'), (sec || 2.6) * 1000); }
/* the per-frame tick (inside K.render, once per frame): target · pulse · walk-then-act · bubble follows · lean eases */
function thTick(){ const f = renderer.info.render.frame; if(f === TH.frame) return; TH.frame = f; const now = performance.now(), dt = Math.min(0.05, (now - (TH.lastNow || now)) / 1000); TH.lastNow = now; TH.t += dt;
  const h = TH.opt.hero ? TH.opt.hero() : null;
  if(TH.pend && h){ const p = thPos(TH.pend); if(!alive(TH.pend)) TH.pend = null; else if(Math.hypot(p.x - h.x, p.z - h.z) <= TH.pend.r * 0.85){ const th = TH.pend; TH.pend = null; if(TH.opt.stop) TH.opt.stop(); act(th); } }
  setTarget(h && !TH.sayS ? nearest(h) : TH.sayS ? TH.target : null);
  const s = Math.sin(TH.t * 5.5), k = 0.5 + 0.5 * s, mx = 0.62 + 0.38 * k;   /* ✨ the soft pulse: width + the map's tint glow on the target's line (never fades back to dark) */
  OUTU.uWt.value = TLINE * (1.3 + 0.12 * s);   /* gentle: ≈ 2.6–3.1 px (the rig line is 2.2 px) — the gold does most of the showing */ OUTU.uColT.value.copy(TCOL0).lerp(TCOL1, mx); TCOL1.getRGB(_ts, T.SRGBColorSpace); OUTU.uInkT.value.set(0.13 + (_ts.r - 0.13) * mx, 0.09 + (_ts.g - 0.09) * mx, 0.16 + (_ts.b - 0.16) * mx);   /* the rig line writes sRGB as is */
  TH.lean.k += (TH.lean.want - TH.lean.k) * (1 - Math.exp(-dt * 5));
  if(TH.sayS) sayPlace(); btnShow(); }
const TCOL0 = new T.Color(0x3B2A3E), TLINE = 2.2, _ts = {r: 0, g: 0, b: 0};
/* 🎨 3d-i1b (Aowu 16:49 "gold blends in — a colour set, so a sand map can pick another"): the target colour is the game's / map's pick — K.things.tint(name | '#hex')
   ⭐ sky = grass · forest · stone · night · pink = sand · desert · wood · lime = snow · water · ice · gold = dark caves / purple maps · white = dark / busy maps · violet = bright yellow / orange maps */
const TINTS = {sky: '#1FCDEB', pink: '#FF3FD0', lime: '#7DFF2E', gold: '#FFB020', white: '#FFFFFF', violet: '#9B5CFF'};
const TCOL1 = new T.Color(TINTS.sky); TH.tint = 'sky';
function tint(t){ if(t == null) return TH.tint; const hex = TINTS[t] || (/^#[0-9a-f]{6}$/i.test(t) ? t : null); if(!hex) return TH.tint; TCOL1.set(hex); TH.tint = TINTS[t] ? t : hex; return TH.tint; }   /* = ThreeChibi's rig line (3d-a0d Bold, drawing-buffer px) */
const THINGS = {setup: thSetup, tint, TINTS, add: thAdd, remove: thRemove, press, tap, act, say, sayKit, sayNext, caption, TH, KINDS: TKIND,
  get list(){ return TH.list; }, get target(){ return TH.target; }, get busy(){ return TH.busy; }, set busy(v){ TH.busy = !!v; }, get carry(){ return TH.carry; }, set carry(v){ TH.carry = v || null; },
  get lean(){ return TH.lean; }, get saying(){ return TH.sayS; }, get on(){ return TH.on; }};

/* ================= 🔄 3d-k2 K.orbit(cam, {target, yaw, pitch, dist, minPitch, maxPitch, minYaw, maxYaw, minDist, maxDist, minZoom, maxZoom, el, speed, onChange})
   1 finger / mouse drag = turn · 2 fingers = twist + pinch · wheel = zoom (ortho: cam.zoom · perspective: distance) — always clamped. Returns O {yaw, pitch, dist, zoom, moved, apply(), set(o), dispose(), enabled} ================= */
function orbit(cam, op){ op = Object.assign({target: new T.Vector3(), yaw: Math.PI / 4, pitch: 0.55, dist: null, minPitch: 0.12, maxPitch: 1.4, minYaw: -Infinity, maxYaw: Infinity, minDist: 2, maxDist: 60, minZoom: 0.5, maxZoom: 3, speed: 0.008, el: cv}, op || {});
  const O = {yaw: op.yaw, pitch: op.pitch, dist: op.dist || cam.position.distanceTo(op.target) || 10, zoom: cam.zoom || 1, target: op.target, enabled: true, moved: 0, dragging: false};
  O.clamp = () => { O.pitch = clamp(O.pitch, op.minPitch, op.maxPitch); O.yaw = clamp(O.yaw, op.minYaw, op.maxYaw); O.dist = clamp(O.dist, op.minDist, op.maxDist); O.zoom = clamp(O.zoom, op.minZoom, op.maxZoom); };
  O.apply = () => { O.clamp(); const cp = Math.cos(O.pitch); cam.position.set(O.target.x + Math.sin(O.yaw) * cp * O.dist, O.target.y + Math.sin(O.pitch) * O.dist, O.target.z + Math.cos(O.yaw) * cp * O.dist); cam.lookAt(O.target);
    if(cam.isOrthographicCamera){ cam.zoom = O.zoom; } cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if(op.onChange) op.onChange(O); return O; };
  O.set = s => { Object.assign(O, s || {}); return O.apply(); };
  const P = new Map(); let last = null;
  const zoomBy = f => { if(cam.isOrthographicCamera) O.zoom *= f; else O.dist /= f; };
  const two = () => { const [a, b] = [...P.values()]; return {d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x)}; };
  const down = e => { if(!O.enabled) return; P.set(e.pointerId, {x: e.clientX, y: e.clientY}); try { op.el.setPointerCapture(e.pointerId); } catch(_){} O.dragging = true; if(P.size === 1) O.moved = 0; last = P.size === 2 ? two() : null; };
  const move = e => { const p = P.get(e.pointerId); if(!p || !O.enabled) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if(P.size === 1){ O.yaw -= dx * op.speed; O.pitch += dy * op.speed; O.moved += Math.abs(dx) + Math.abs(dy); }
    else if(P.size === 2){ const t = two(); if(last){ if(last.d > 4) zoomBy(t.d / last.d); O.yaw -= angDiff(t.ang, last.ang); } last = t; O.moved += 99; }
    O.apply(); };
  const up = e => { P.delete(e.pointerId); last = P.size === 2 ? two() : null; if(!P.size) O.dragging = false; };
  const wheel = e => { if(!O.enabled) return; e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); O.apply(); };
  op.el.addEventListener('pointerdown', down); op.el.addEventListener('pointermove', move); op.el.addEventListener('pointerup', up); op.el.addEventListener('pointercancel', up); op.el.addEventListener('wheel', wheel, {passive: false});
  O.dispose = () => { op.el.removeEventListener('pointerdown', down); op.el.removeEventListener('pointermove', move); op.el.removeEventListener('pointerup', up); op.el.removeEventListener('pointercancel', up); op.el.removeEventListener('wheel', wheel); };
  O.op = op; return O.apply(); }

/* ================= 🧭 A* path-finder on a grid of the game's own "can I stand here?" test (built once, binary heap, 8 ways, no corner cutting)
   K.nav({free: (x, z) => bool, half: 13.5, cell: 0.2}) → {path(fromX, fromZ, toX, toZ, stop) → [[x, z] …] | null, grid()} ================= */
function nav(o){ const S = o.cell || 0.2, O = Math.ceil((o.half || 13.5) / S), N = O * 2 + 1; let free = null;
  const grid = () => { if(free) return free; const t = performance.now(); free = new Uint8Array(N * N); for(let j = 0; j < N; j++) for(let i = 0; i < N; i++) free[j * N + i] = o.free((i - O) * S, (j - O) * S) ? 1 : 0; HITCH.mark('🧭 nav grid ' + Math.round(performance.now() - t) + ' ms'); return free; };
  function path(fx, fz, x, z, stop){ const fr = grid(), cell = (px, pz) => [Math.round(px / S) + O, Math.round(pz / S) + O], ok = (i, j) => i >= 0 && j >= 0 && i < N && j < N && fr[j * N + i];
    let [si, sj] = cell(fx, fz); if(!ok(si, sj)){ let b = null, bd = 9; for(let dj = -3; dj <= 3; dj++) for(let di = -3; di <= 3; di++) if(ok(si + di, sj + dj) && Math.hypot(di, dj) < bd){ bd = Math.hypot(di, dj); b = [si + di, sj + dj]; } if(!b) return null; [si, sj] = b; }
    const g = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), st = sj * N + si, hp = [], hf = [];
    const push = (f, c) => { hp.push(c); hf.push(f); let i = hp.length - 1; while(i){ const p = (i - 1) >> 1; if(hf[p] <= hf[i]) break; [hp[p], hp[i]] = [hp[i], hp[p]]; [hf[p], hf[i]] = [hf[i], hf[p]]; i = p; } };
    const pop = () => { const top = hp[0], lc = hp.pop(), lf = hf.pop(); if(hp.length){ hp[0] = lc; hf[0] = lf; let i = 0; for(;;){ const a = i * 2 + 1, b = a + 1; let m = i; if(a < hp.length && hf[a] < hf[m]) m = a; if(b < hp.length && hf[b] < hf[m]) m = b; if(m === i) break; [hp[m], hp[i]] = [hp[i], hp[m]]; [hf[m], hf[i]] = [hf[i], hf[m]]; i = m; } } return top; };
    g[st] = 0; push(0, st); let goal = -1;
    while(hp.length){ const c = pop(), ci = c % N, cj = (c / N) | 0;
      if(Math.hypot((ci - O) * S - x, (cj - O) * S - z) <= stop){ goal = c; break; }
      for(let dj = -1; dj <= 1; dj++) for(let di = -1; di <= 1; di++){ if(!di && !dj) continue; const ni = ci + di, nj = cj + dj; if(!ok(ni, nj) || (di && dj && (!ok(ci + di, cj) || !ok(ci, cj + dj)))) continue;
        const k = nj * N + ni, ng = g[c] + (di && dj ? 1.414 : 1); if(ng < g[k]){ g[k] = ng; from[k] = c; push(ng + Math.hypot((ni - O) * S - x, (nj - O) * S - z) / S, k); } } }
    if(goal < 0) return null; const pts = []; for(let k = goal; k !== st && k >= 0; k = from[k]) pts.push([(k % N - O) * S, (Math.floor(k / N) - O) * S]); return pts.reverse(); }
  return {path, grid, S, N}; }
/* follow a path like a kid on the stick: next corner within 0.45 m → aim at the one after (shared by the kids' tap-walk and the 🤖 autopilot) */
function pathAim(path, k, x, z){ while(k < path.length - 1 && Math.hypot(path[k][0] - x, path[k][1] - z) < 0.45) k++; return k; }

/* ================= 🔎 hitch finder: what was playing in the slowest frames.
   Every frame keeps a few tags: 🧪 new shader (renderer.info.programs grew) · 📦 upload (geometries / textures grew) · 🗑️ GC (JS heap dropped, Chrome) · 💬 toast · 🎥 camera … +
   whatever the game marks (K.hitch.mark('🐉 stage on')) and its current "doing" line (K.hitch.ctx). A frame's time is the gap since the frame BEFORE it, so the tags of
   the frame before are the ones charged with it. K.hitch.top(5) → the 5 worst [{ms, tags, ctx, step}] since K.hitch.reset().
   🗑️ 3d-k1b heap watch: the heap is read at the START of every frame too (a GC that ran in the gap between frames — the ~950 ms freezes with JS 0–2 ms —
   is charged to THAT long frame, not the next one) · a drop seen up to 3 frames late (Chrome updates the number lazily) still tags the slow frame it belongs to ·
   ≥ 20 MB = '🗑️ big GC' · K.hitch.heapStat() → {now, peak, low, gcs, gcMB, bigMB} since K.hitch.heapReset() (ThreeBench resets it every 🧱 step). ================= */
const HITCH = {on: true, ctx: '', step: '', cur: [], prev: [], worst: [], n: 0, p: 0, g: 0, x: 0, heap: 0, js: 0, calls: 0, fid: 0, slow: [], hs: null,
  mark(t){ if(this.cur.length < 8 && !this.cur.includes(t)) this.cur.push(t); },
  reset(){ this.worst = []; this.n = 0; this.slow = []; },
  heapReset(){ this.hs = null; this.heapRead(true); },
  heapStat(){ const h = this.hs; return h ? {now: mb(h.now), peak: mb(h.peak), low: mb(h.low), gcs: h.gcs, gcMB: mb(h.gcB), bigMB: mb(h.bigB)} : null; },
  heapRead(quiet){ let h = 0; try { h = performance.memory ? performance.memory.usedJSHeapSize : 0; } catch(e){} if(!h) return;
    const st = this.hs || (this.hs = {now: h, peak: h, low: h, gcs: 0, gcB: 0, bigB: 0}); st.now = h; if(h > st.peak) st.peak = h; if(h < st.low) st.low = h;
    const d = this.heap ? this.heap - h : 0; this.heap = h; if(quiet || d < 1.5e6) return;
    const big = d >= 20 * 1048576, t = (big ? '🗑️ big GC ' : '🗑️ GC ') + mb(d) + ' MB'; st.gcs++; st.gcB += d; if(big) st.bigB += d; this.mark(t);
    const late = this.slow.find(w => this.fid - w.fid <= 3 && !w.tags.some(x => x.startsWith('🗑️')));   /* seen late: tag the slow frame just before it too */
    if(late) late.tags.push(t + ' (seen ' + (this.fid - late.fid) + ' fr later)'); },
  frame(rawMs, rec){ this.fid++; this.heapRead(); const tags = this.cur; this.prev = tags; this.cur = []; if(!rec) return; this.n++;
    const e = {ms: Math.round(rawMs), js: Math.round(this.js), calls: this.calls, tags: tags.slice(), ctx: this.ctx, step: this.step, fid: this.fid};
    if(rawMs > 150){ this.slow.push(e); if(this.slow.length > 4) this.slow.shift(); }
    const w = this.worst; if(w.length < 5 || rawMs > w[w.length - 1].ms){ w.push(e); w.sort((a, b) => b.ms - a.ms); if(w.length > 5) w.pop(); } },
  after(){ const inf = renderer.info, p = inf.programs ? inf.programs.length : 0, g = inf.memory.geometries, x = inf.memory.textures;
    if(this.p && p > this.p) this.mark('🧪 +' + (p - this.p) + ' shader' + (p - this.p > 1 ? 's' : '')); if(this.g && g > this.g + 2) this.mark('📦 +' + (g - this.g) + ' geo'); if(this.x && x > this.x) this.mark('🖼️ +' + (x - this.x) + ' tex');
    this.p = p; this.g = g; this.x = x;
    this.heapRead(); },
  rec: null,
  top(n){ return this.worst.slice(0, n || 5); },
  line(w){ return w.ms + ' ms (JS ' + (w.js || 0) + ')' + (w.step ? ' ×' + w.step : '') + (w.ctx ? ' ' + w.ctx : '') + (w.tags.length ? ' · ' + w.tags.join(' ') : ' · no game event') + (w.js < w.ms / 3 ? ' → GPU / browser' : ''); }};   /* JS = our code in the frame before; small JS on a long frame = the GPU / browser waited */

/* ================= 🔥 warm-up: compile EVERY shader + upload every buffer while the loader still shows, for every camera the game uses —
   hidden things (FX rings · smear · stars · spikes · the stage) used to compile the first time they appeared = a hitch mid-game ================= */
/* 🔥 3d-warm1 (📨 🏷️ Taglight): under a look the warm-up draws like the game will. warmSun places the shadow box (so shadow shaders of hidden casters build too); the first real frame still fits it again.
   ThreeLooks gives K.warmLook: looks with screen passes draw into their own target = other shaders than the plain screen, so they warm up through their own passes */
function warmSun(cam){ if(SH.st.kit) return; const d = SH.fitDirty; shadeTick(cam); SH.fitDirty = d || SH.fitDirty; }
function warm(cams, extra){ const t = performance.now(), hid = [], cnt = [], s0 = !SH.st.kit && SH.fitDirty ? [sun.position.clone(), sun.target.position.clone(), SH.at && SH.at.clone(), SH.dir && SH.dir.clone()] : null;   /* not aimed yet → the sun goes back after the warm-up: a game that places it now must look the same to the first real frame */ if(!LAST.cam) LAST.cam = cams[0];   /* ThreeLooks.use() after K.warm knows the camera */
  scene.traverse(o => { if(!o.visible){ hid.push(o); o.visible = true; } if(o.isInstancedMesh && o.count === 0){ cnt.push(o); o.count = 1; } });
  (extra || []).forEach(o => { if(o && !o.parent) scene.add(o); });
  const sz = new T.Vector2(); renderer.getDrawingBufferSize(sz); const ac = renderer.getRenderTarget();
  const clay0 = SOFT.clay, draw = () => cams.forEach(c => { renderer.setScissorTest(true); renderer.setScissor(0, 0, 1, 1); if(KIT.warmLook && KIT.warmLook(c, warmSun)) return; renderer.compile(scene, c); warmSun(c); renderer.render(scene, c); });
  try { draw(); if(SOFT.used && SH.st.kit){ clayOn(!clay0); draw(); clayOn(clay0); } }   /* 3d-k2: once softcel was asked for, the 🪶 Clay twins compile now too (a preset switch = no new shader) */   /* a 1-pixel draw also uploads every buffer + texture */
  finally { if(s0){ sun.position.copy(s0[0]); sun.target.position.copy(s0[1]); SH.at = s0[2]; SH.dir = s0[3]; } renderer.setScissorTest(false); renderer.setScissor(0, 0, sz.x, sz.y); hid.forEach(o => o.visible = false); cnt.forEach(o => o.count = 0); (extra || []).forEach(o => { if(o && o.parent === scene) scene.remove(o); }); }
  if(PERF.LD && !PERF.LD.closed) window.ThreeLoad.warmed();
  HITCH.p = renderer.info.programs ? renderer.info.programs.length : 0; HITCH.g = renderer.info.memory.geometries; HITCH.x = renderer.info.memory.textures;
  return {ms: Math.round(performance.now() - t), programs: HITCH.p}; }

/* ================= 📊 meter: fps · worst frame · draw calls · triangles · sharpness · load · size → 📋 copy · 📤 send ================= */
const MT = {n: 0, t0: 0, worst: 0, fps: 0, calls: 0, tris: 0, open: false, start: 0, heatAsked: false, skip: 0, drawMs: 0, block: false, label: null, onSecond: null};
function sizes(){ const r = performance.getEntriesByType('resource'), nav = performance.getEntriesByType('navigation')[0] || {}; let three = 0, threeDec = 0, site = 0, siteN = 0, total = (nav.transferSize || 0), dec = (nav.decodedBodySize || 0), threeN = 0;
  const pg = o.page ? new RegExp('(' + o.page + '|Three(Kit|Chibi|Bench))\\.') : /Three(Kit|Chibi|Bench)\./;
  r.forEach(e => { total += e.transferSize || 0; dec += e.decodedBodySize || 0; if(/three@0\.187/.test(e.name)){ three += e.transferSize || 0; threeDec += e.decodedBodySize || 0; threeN++; } if(pg.test(e.name)){ site += e.transferSize || e.decodedBodySize || 0; siteN++; } });
  return {three, threeDec, threeN, site, siteN, total, dec}; }
const kb = (b, n) => b ? (b / 1024 < 1000 ? Math.round(b / 1024) + ' KB' : (b / 1048576).toFixed(2) + ' MB') : n ? 'cached' : '—';
function devName(){ const u = navigator.userAgent, m = u.match(/(iPhone|iPad)[^;]*;[^)]*OS (\d+[_\d]*)/), a = u.match(/Android [\d.]+; ([^;)]+)/); return m ? m[1] + ' iOS ' + m[2].replace(/_/g, '.') : a ? 'Android ' + a[1] : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'device'; }
function avg(a){ return a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0; }
const REP = {title: '🧊 3DKit report', card: '📊 3D look test — speed', send: '📤 Send to 🧊 3DKit chat', sentToast: '📤 Sent! The 🧊 3DKit chat reads it from 💬 Feedback.', view: () => '', rows: () => []};
function report(){ const S = sizes(), el = (performance.now() - MT.start) / 1000, f30 = PERF.fps.slice(0, 30), f5 = PERF.fps.slice(-60);
  return {rows: [['📱 Device', devName() + ' · ' + innerWidth + '×' + innerHeight + ' @' + (window.devicePixelRatio || 1) + ' · sharp ×' + PERF.pr], ['⏱️ Load', 'page → first 3D frame ' + (PERF.firstMs / 1000).toFixed(1) + ' s (three.js ' + (PERF.threeMs / 1000).toFixed(1) + ' s · build ' + Math.round(PERF.buildMs) + ' ms' + (PERF.warmMs ? ' · 🔥 warm-up ' + PERF.warmMs + ' ms' : '') + ')'],
    ['📦 Size', 'three.js ' + (S.three ? kb(S.three) + ' sent (' + kb(S.threeDec) + ' unzipped)' : S.threeN ? 'cached on this device' : '—') + ' · page code ' + kb(S.site, S.siteN) + ' · all ' + kb(S.total)], ['🎞️ FPS', 'now ' + MT.fps + ' · first 30 s ' + avg(f30) + ' · last min ' + avg(f5) + ' · lowest ' + (PERF.fps.length ? Math.min(...PERF.fps) : 0) + ' · worst frame ' + Math.round(PERF.worst) + ' ms'],
    ['🧱 Draw', MT.calls + ' draw calls · ' + Math.round(MT.tris / 1000) + 'k triangles' + (REP.view() ? ' · ' + REP.view() : '')], ['🔥 5-min test', el >= 300 ? 'done' + (PERF.heat ? ' · phone felt ' + PERF.heat : '') : Math.floor(el / 60) + ':' + String(Math.floor(el % 60)).padStart(2, '0') + ' of 5:00'], ...REP.rows()].concat(HITCH.worst.length && !REP.noHitchRow ? [['🔎 Worst frames', HITCH.top(3).map(w => HITCH.line(w)).join(' | ')]] : []), el}; }   /* the game's rows LAST (the 990-char send keeps the kit rows first) */
function reportText(){ const r = report(); return (REP.title + ' (' + VERSION + ')\n' + r.rows.map(x => x[0] + ' ' + x[1]).join('\n')).slice(0, 990); }
function send(text, onOk){ try { google.script.run.withSuccessHandler(() => { toast(REP.sentToast); PERF.sent = true; if(onOk) onOk(); }).withFailureHandler(e => toast('📤 ' + (e && e.message || 'Could not send'), 3000))
    .sendFeedback({kind: 'idea', player: o.player, text}); } catch(e){ toast('📤 Sending works inside the app only'); } }
function copy(text){ try { navigator.clipboard.writeText(text).then(() => toast('📋 Copied'), () => toast('📋 Copy blocked — use 📤 Send')); } catch(e){ toast('📋 Copy blocked — use 📤 Send'); } }
function perfCard(){ const r = report(), el = $('perf'); el.dataset.kind = 'perf'; el.innerHTML = '<h3>' + REP.card + '</h3><table>' + r.rows.filter(x => x[0] !== '⏱️ Layer cost').map(x => '<tr><td>' + x[0] + '</td><td>' + x[1] + '</td></tr>').join('') + '</table>' +
  '<div class="bar"><i style="width:' + Math.min(100, r.el / 3) + '%"></i></div><div class="row"><button class="chip" id="pf-copy">📋 Copy</button><button class="chip on" id="pf-send">' + REP.send + '</button><button class="chip" id="pf-x">✕ Close</button></div>';
  el.classList.remove('hidden'); MT.open = true;
  $('pf-x').onclick = () => { el.classList.add('hidden'); MT.open = false; };
  $('pf-copy').onclick = () => copy(reportText()); $('pf-send').onclick = () => send(reportText()); }
$('meter').onclick = () => MT.block ? null : MT.open ? ($('perf').classList.add('hidden'), MT.open = false) : perfCard();
/* 3d-k2: boot({meter: false}) = never shown (the game keeps 📊 in its own menu: K.perfCard()) · 'corner' = small, top-right corner */
$('meter').classList.toggle('off', o.meter === false); $('meter').classList.toggle('corner', o.meter === 'corner');
/* 🧊 3d-heat (📨 ⛳ Golf nog-r1b-2, Aowu 20:13 "bring this out in deploy"): the 🔥 "5 minutes! How warm is the phone?" card is OPT-IN — only with ?debug · ?perf · ?heat in the URL or boot({heat: true}); real games never see it */
MT.heatAsked = !(o.heat || /[?&](debug|perf|heat)(=|&|$)/.test(location.search));
function heatAsk(){ MT.heatAsked = true; const el = $('perf'); el.dataset.kind = 'heat'; el.innerHTML = '<h3>🔥 5 minutes! How warm is the phone?</h3><div class="row"><button class="chip" data-h="🙂 cool">🙂 Cool</button><button class="chip" data-h="😐 warm">😐 Warm</button><button class="chip" data-h="🥵 hot">🥵 Hot</button></div>';
  el.classList.remove('hidden'); MT.open = true; el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { PERF.heat = b.dataset.h; perfCard(); }); }
function meter(now, dt){ MT.n++; if(now - MT.start > 2000 && !(MT.skip > 0)) PERF.worst = Math.max(PERF.worst, dt * 1000); MT.worst = Math.max(MT.worst, dt * 1000);
  if(now - MT.t0 >= 1000){ MT.fps = Math.round(MT.n * 1000 / (now - MT.t0)); if(MT.skip > 0) MT.skip--; else PERF.fps.push(MT.fps); if(PERF.fps.length > 400) PERF.fps.shift();
    $('meter').textContent = (MT.label && MT.label()) || (innerWidth < 760 || innerHeight < 500 ? '📊 ' + MT.fps + ' fps · ' + MT.calls + ' · ' + Math.round(MT.tris / 1000) + 'k△' : '📊 ' + MT.fps + ' fps · ' + Math.round(MT.worst) + ' ms · ' + MT.calls + ' calls · ' + Math.round(MT.tris / 1000) + 'k △ · ×' + PERF.pr);
    if(MT.onSecond) MT.onSecond();
    MT.n = 0; MT.t0 = now; MT.worst = 0; if(MT.open && $('perf').dataset.kind === 'perf') perfCard(); if(!MT.heatAsked && !MT.block && !(MT.open && $('perf').dataset.kind === 'auto') && (now - MT.start) / 1000 >= 300) heatAsk(); } }

/* ================= 🪶 live fps watch: the default look on a slow device (under 40 fps 3 s after the first 1.5 s) → Low; the game applies it in onLow(why) ================= */
const WATCH = {on: !LOOK.chosen && !LOOK.auto && AUTO_Q !== '0' && LOOK.preset !== 'low', t: 0, n: 0, ms: 0, said: false, clock: 0, onLow: null, paused: () => false};
function watchFrame(rawMs){ const dt = Math.min(rawMs, 50) / 1000; WATCH.clock += dt;
  if(LOOK.auto && !WATCH.said && WATCH.clock > 4.2){ WATCH.said = true; toast('🪶 Low look picked for this device (' + LOOK.auto.why + ') · 🎛️ Look to change', 3800); }
  if(PERF.LD && !PERF.LD.closed) window.ThreeLoad.frame(PERF.LD, KIT, rawMs, MD.fly, MD.asked);
  if(WATCH.on && !WATCH.paused() && !LOOK.busy && !(PERF.LD && !PERF.LD.closed)){ WATCH.t += dt; if(WATCH.t > 1.5){ WATCH.n++; WATCH.ms += rawMs; }
    if(LOOK.chosen || LOOK.preset !== DEF_PRE) WATCH.on = false;
    else if(WATCH.t > 4.5 && WATCH.n){ WATCH.on = false; const fps = Math.round(WATCH.n * 1000 / WATCH.ms);
      if(fps < 40){ autoLow('slow: ' + fps + ' fps at 🌟 High'); VIEW.sharp = 1; if(WATCH.onLow) WATCH.onLow(LOOK.auto.why); WATCH.said = false; } } } }

/* ================= ⏱️ GPU-synced frame timing: n renders between two 1-pixel reads (Safari rounds timers to 1 ms; a batch of 8 gets ≈ 0.1 ms) ================= */
const _px = new Uint8Array(4);
function timedBatch(n, cam){ const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); const a = performance.now();
  for(let i = 0; i < n; i++) renderer.render(scene, cam); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, _px); return {ms: (performance.now() - a) / n, calls: renderer.info.render.calls, tris: renderer.info.render.triangles}; }

/* ================= 🔁 the loop: dt (≤ 50 ms) · ⏸️ pause when hidden · 🧊 context lost card · 🧹 dispose on exit · first frame → loader off + meter on ================= */
const LOOP = {fn: null, last: 0, first: true, on: false, run: false, hooks: [], onFirst: null};
function render(cam){ LAST.cam = cam; fitCam(cam); if(LKT.stack.length) lookClear(); shadeTick(cam); if(TH.on) thTick(); if(INK.dirty || (INK.rule === 'key' && ++INK.tick % 30 === 0)) inkApply(); selPulse(); for(let i = 0; i < BLOBS.length; i++) BLOBS[i].update();
  const t = performance.now(); try { renderer.render(scene, cam); if(QL.ao) aoDraw(cam); } finally { if(KIT.night) KIT.night.undo(); }   /* 🌙 a draw that breaks half way must not leave the night colours on */
  MT.drawMs = (MT.drawMs || 0) * 0.9 + (performance.now() - t) * 0.1; MT.calls = renderer.info.render.calls; MT.tris = renderer.info.render.triangles; HITCH.after(); }
/* 🌙 3d-night1: the step is measured with the frame's OWN time (the browser's, one per screen refresh), not with the moment our code happened to start: a late start no longer makes one step long and the next one short */
function frame(ts){ const now = ts > 0 ? ts : performance.now(), rawMs = Math.max(0, now - LOOP.last), dt = Math.min(0.05, rawMs / 1000); LOOP.last = now;
  HITCH.frame(rawMs, HITCH.rec ? HITCH.rec() : (now - MT.start > 2000 && !(MT.skip > 0) && !LOOK.busy && !LOOP.first));
  sizeWatch(); const j0 = performance.now(); LOOP.fn(dt, rawMs, now); LOOP.hooks.forEach(h => h(rawMs, now)); watchFrame(rawMs); softWatch(rawMs); HITCH.js = performance.now() - j0; HITCH.calls = MT.calls;
  if(LOOP.first){ LOOP.first = false; PERF.firstMs = performance.now(); MT.start = MT.t0 = performance.now(); clearTimeout(slowT); if(!PERF.LD) try { UI.loaded(); } catch(e){} $('meter').classList.remove('hidden'); if(LOOP.onFirst) LOOP.onFirst(); }
  meter(now, dt); }
/* ⏳ 3d-load1 K.loading(promise).then(build) = the loading screen again for a later wait (the next walk, a new island); still up from boot → it just stays. It goes when the promise, its models, the build, the shaders and three quick frames are done */
function loading(p){ const TL = window.ThreeLoad; if(!TL || o.load === false) return Promise.resolve(p); let j = PERF.LD && !PERF.LD.closed ? PERF.LD : null; if(!j && !TL.on){ j = PERF.LD = TL.open(o, true); if(j) j.n0 = MD.asked; } return j ? TL.wait(j, p) : Promise.resolve(p); }
function loop(fn){ LOOP.fn = fn; LOOP.last = performance.now(); LOOP.on = LOOP.run = true; renderer.setAnimationLoop(frame); }
function pause(){ if(PERF.LD && !PERF.LD.closed && !document.hidden) window.ThreeLoad.close(PERF.LD);   /* ⏳ the game stops the 3D (menu, other view): no frame would ever end the loading screen */
  LOOP.run = false; renderer.setAnimationLoop(null); }
function resume(){ LOOP.run = true; LOOP.last = performance.now(); MT.n = 0; MT.t0 = LOOP.last; MT.worst = 0; MT.skip = 2; HITCH.cur = []; renderer.setAnimationLoop(frame); }   /* the paused gap never counts as a slow frame */
document.addEventListener('visibilitychange', () => { if(!LOOP.on) return; if(document.hidden) pause(); else resume(); });
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); card('🧊', 'The 3D picture took a nap', 'The phone needed its graphics memory back. Tap to wake the 3D world up.', '🔁 Wake it up'); });
cv.addEventListener('webglcontextrestored', () => { $('card').classList.add('hidden'); if(LOOP.on) resume(); });
addEventListener('pagehide', () => { try { pause(); scene.traverse(x => { if(x.geometry) x.geometry.dispose(); if(x.material){ (Array.isArray(x.material) ? x.material : [x.material]).forEach(m => { if(m.map) m.map.dispose(); m.dispose(); }); } }); RAMP.dispose(); NOISE_TEX.dispose(); CLAYTEX.dispose(); CLAY.dispose(); CLAY_SW.dispose(); BLOBM.dispose(); renderer.dispose(); renderer.forceContextLoss(); } catch(e){} });
/* 📐 3d-a2: the kit checks the size EVERY frame (Apps Script iframes, rotate, expand-to-full often send no resize event) · a 0-size frame (hidden tab / collapsed card) is skipped, never rendered at 0 px · games add K.onResize((w, h) => …) for their camera */
const SZ = {w: 0, h: 0, fns: [], n: 0};
/* 📐 3d-rs: a perspective camera always gets the box's aspect (games that set it once from the window are fixed too) · opt-out cam.userData.ownAspect = true (split screen / render target) */
function fitCam(cam){ if(!cam || !cam.isPerspectiveCamera || !SZ.w || (cam.userData && cam.userData.ownAspect)) return; const a = SZ.w / SZ.h; if(Math.abs(cam.aspect - a) > a * 0.002){ cam.aspect = a; cam.updateProjectionMatrix(); } }
/* 🔎 3d-rs K.fitInfo(cam?) → {mode, buf, css, cam, ok} · ok = drawing buffer, CSS box and camera all the same shape (±1 %) — the CI 📐 guard reads this */
function fitInfo(cam){ cam = cam || LAST.cam; const r = cv.getBoundingClientRect(), b = new T.Vector2(); renderer.getDrawingBufferSize(b); const ca = r.width / Math.max(1, r.height), ba = b.x / Math.max(1, b.y),
  ka = cam && cam.isPerspectiveCamera ? cam.aspect : ca, near = (x, y) => Math.abs(x / y - 1) <= 0.01;
  return {mode: BOX.el ? 'el' : BOX.w ? 'wh' : BOX.fit === 'window' || BOX.own === false || BOX.big ? 'window' : 'box', buf: [b.x, b.y], css: [Math.round(r.width), Math.round(r.height)], cam: +ka.toFixed(4), ok: near(ba, ca) && near(ka, ca)}; }
function sizeWatch(){ const w = vw(), h = vh(); if(w < 10 || h < 10 || (w === SZ.w && h === SZ.h)) return false; SZ.w = w; SZ.h = h; SZ.n++; resize(); SZ.fns.forEach(f => { try { f(w, h); } catch(e){ console.warn('onResize', e); } }); return true; }
function onResize(fn){ SZ.fns.push(fn); if(SZ.w) fn(SZ.w, SZ.h); return fn; }
function resize(w, h){ if(w === null){ BOX.w = BOX.h = 0; BOX.el = null; cv.style.width = cv.style.height = ''; SZ.w = SZ.h = 0; } else if(w && w.nodeType === 1){ BOX.el = w; BOX.w = BOX.h = 0; SZ.w = SZ.h = 0; } else if(w > 0 && h > 0){ BOX.w = w; BOX.h = h; BOX.el = null; SZ.w = SZ.h = 0; }
  const W = vw(), H = vh(); if(W < 10 || H < 10) return PERF.pr || 1; const p = pixelRatio(); renderer.setPixelRatio(p); renderer.setSize(W, H, !!(BOX.w || BOX.el)); const v = new T.Vector2(); renderer.getDrawingBufferSize(v); OUTU.uRes.value.copy(v); OUTU.uW.value = 1.9 * p + 0.3; inkWidths(); PERF.pr = p; return p; }

if(o.haze === false) haze(false); else if(o.haze && typeof o.haze === 'object') haze(o.haze.y, o.haze.len);
if(o.shade && o.shade !== 'softcel') shade(o.shade, o.shadeOpt);   /* 🎨 3d-sh1 boot({shade: 'toy', shadeOpt: {fit, unit}}) */
const KIT = {VERSION, holdOf, T, T0, polyRegen, POLY, PERF, LOOK, LAYERS, PRESETS, DEF_PRE, AUTO_Q, QS, GPU, weakWhy, autoLow, forgetAuto, saveLook, VIEW, SHARP, devSharp, pixelRatio, resize, onResize, sizeWatch, SZ, fitInfo, fitCam,
  TAU, clamp, lerp, sm, E, seg, R, hash1, angDiff, V3, med, isPhone, isDesk, sound, tone, toast, card, $, cv, renderer, scene, sun, hemi,
  U, RAMP, setRamp, NOISE_TEX, patchToon, TOON, SWAYM, SKIN, SKINS, SKINU, SKIN_KINDS, skinTune, rimMat, OUTU, OUT, OUT_SW, outFor, ownLine, outMat, BASIC, applyLayers, fogFor,
  M, Bld, BLDS, SURF, SFU, bakeArr, outlined, instanced, setCount, G, radialTex, repoly, nav, pathAim, hitch: HITCH, warm, loading, timedBatch,
  BAKE, CLAY, CLAY_SW, CLAYTEX, clayOn, blobs, blob, BLOBS, BLOBM, BLOBU, ink, inkRule, inkApply, inkBold, INK, inkThin, inkWidths, select, selected, selClear, selColor, selFor, SELC, inkRig, OUT_SK, OUT_S, OUT_SWS, OUT_B, OUT_SWB, softAuto, softForget, SOFTW, preset, SOFT, SOFTCEL, pick, orbit, BOX, vw, vh, LAST, things: THINGS, OUT_T, OUT_SWT, lookTwin, lookable, LKT, models: MODELS,
  shade, SHADES, SH, SHU, SHADE, SHADE_SW, FIN_KINDS, FINS, finish, shadeCast, sunFrom, GUARD, haze, HZ, keepLook, LITE, quality, repaint, onQuality, QUALS, QL, AOP,
  MT, REP, report, reportText, perfCard, heatAsk, send, copy, devName, sizes, kb, avg, WATCH, render, loop, pause, resume, LOOP, player: o.player};
if(window.ThreeSurf && o.surf !== false) window.ThreeSurf.make(KIT, o.surf);   /* 🪵 3d-tex1: boot({surf: false}) = no pictures · 'pool' = only pool models (default: every Bld part, by colour + shape) */
if(window.ThreeSolid && o.solid !== false) window.ThreeSolid.of(KIT);   /* 🧱 3d-solid1 K.solid: pool models in the scene are solid by themselves · K.solid.move(me, nx, nz) · opt out boot({solid: false}) */
if(window.ThreeNight) window.ThreeNight.of(KIT);   /* 🌙 3d-night1 K.night(0 … 1) = night light in any look */
{ const q = qualRead(); if(q) quality(q, false); }   /* 🎚️ 3d-q1 the player's own shading level, before the world is built */
return KIT; }

window.ThreeKit = {version: VERSION, boot, guardFS};
})();
