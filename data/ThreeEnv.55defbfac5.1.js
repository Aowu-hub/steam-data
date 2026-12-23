
/* 🌌 ThreeEnv (3d-env1, 🧊 3DKit chat, Aowu 2026-12-18 22:46 Bangkok "go") — kit worlds beyond the island: ☁️ sky · 🪐 space · 🐠 undersea, on the kit's PUBLIC API.
   Page: <?!= include('ThreeKit') ?> + <?!= include('ThreeSea') ?> (optional: shared sky colours + the per-device picture level) + <?!= include('ThreeEnv') ?>.
   Two looks that live together, like ThreeSea / ThreeLand:  'cel' 🎨 Soft Cel = flat colour bands, crisp edges · 'tide' 🌊 Tidelantern = smooth light, soft glows.
   E = ThreeEnv.make(K)
   E.sky({look, time: 'dawn' | 'day' | 'dusk', clouds: n, box: [w, h], y: [lo, hi], wind: [x, z], light: true})
       sunrise / sunset dome (colours also go to ThreeSea's water mirror) · fly-through cloud puffs (1 draw, wrap round the camera, melt away as you fly in) · light rays from the sun (sky streaks + beams under the clouds)
   E.space({look, stars: n, nebula: [colA, colB], planet: {pos, r, kind: 'earth' | 'gas', col, col2, atm, ring}, light: true})
       twinkling stars (1 draw) · glowing nebula dome · planet lit by the sun with an atmosphere rim (+ ring with the planet's shadow) · sun halo with corona
   E.undersea({look, surface: y, floor: (x, z) => y, size, shallow, deep, clear (m you can see), shafts: n, bubbles: n, vents: [[x, z] …], light: true})
       blue depth fog (darker as you dive) · light shafts from the surface · sun light net on the floor (ThreeSea's ridge caustics) · drifting bubbles + vents · wavy surface mirror seen from below (Snell window)
     every world → {group, setLook, setLevel, step, dispose} · E.caustics(material) = the light net on any kit material (undersea props)
   E.step(t, cam) every frame · E.setLook(look) all worlds · E.setLevel(1…5) (follows ThreeSea's per-device level by itself via W.onPic) · E.budget() △ / draws it adds
   🎨 LOOK HOOK (for 3d-look2 "Fold 13 looks"): E.LOOKS[name] = {base: 'cel' | 'tide', defines: {LOOK_TOY: ''}} — every shader here gets base + defines, so a new kit look plugs in without touching the worlds */
(function(){
window.ThreeEnv = {make(K){ if(K.ENV_KIT) return K.ENV_KIT; return (K.ENV_KIT = mk(K)); }, version: '3d-look2b'};
function mk(K){
  const {T, scene, sun, hemi} = K, TAU = Math.PI * 2, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const W = window.ThreeSea ? window.ThreeSea.make(K) : null;
  const g9 = v => { const t = (+v).toPrecision(9); return /[.e]/.test(t) ? t : t + '.0'; };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  /* ---------- shared: one clock, one sun, one camera for every shader here ---------- */
  const SH = {uTime: {value: 0}, uSunDir: {value: new T.Vector3(0, 1, 0)}, uSunCol: {value: new T.Color(1, 1, 1)}, uSunK: {value: 1}, uCam: {value: new T.Vector3()}, uFogNF: {value: new T.Vector2(1e5, 2e5)}};
  function syncSun(){ SH.uSunDir.value.copy(sun.position).sub(sun.target.position).normalize(); SH.uSunCol.value.copy(sun.color); SH.uSunK.value = sun.intensity / 2.35; }
  const NOISE = 'float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }\n'
    + 'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }\n'
    + 'float fbm3(vec2 p){ return 0.5 * vn(p) + 0.25 * vn(p * 2.03 + 7.1) + 0.125 * vn(p * 4.1 + 3.3); }\n'
    + 'float ridge(vec2 p){ return 1.0 - abs(vn(p) * 2.0 - 1.0); }\n'
    + 'float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }\n';   /* screen-door dither: clouds + soft edges stay opaque (no sorting) */
  const TONE = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
  /* ---------- 🎨 looks: base + extra defines (the open hook for the kit look switch) ---------- */
  const LOOKS = {cel: {base: 'cel'}, tide: {base: 'tide'}};
  const kitLook = id => LOOKS[id] || (LOOKS[id] = {base: id === 'neon' ? 'tide' : 'cel', defines: {['LOOK_' + String(id).toUpperCase().replace(/[^A-Z0-9]/g, '')]: ''}});   /* a ThreeLooks id with no own entry yet */
  const defsFor = lk => { const L = LOOKS[lk] || (lk ? kitLook(lk) : LOOKS.cel); return Object.assign(L.base === 'tide' ? {} : {LOOK_CEL: ''}, L.defines || {}); };
  const setDefs = (m, lk) => { m.defines = defsFor(lk); m.needsUpdate = true; };
  /* ---------- 🖼️ picture levels (follow ThreeSea's per-device level) ---------- */
  const LVL = [null,
    {cloud: 0.35, cdet: 1, stars: 0.35, rays: 0, beams: 0, bub: 0.25, shaft: 0.4, snow: 0, caus: 0, det: 0, pseg: 32},
    {cloud: 0.55, cdet: 1, stars: 0.55, rays: 1, beams: 0.5, bub: 0.5, shaft: 0.6, snow: 0, caus: 1, det: 0, pseg: 48},
    {cloud: 0.75, cdet: 2, stars: 0.75, rays: 1, beams: 0.75, bub: 0.7, shaft: 0.8, snow: 0.6, caus: 1, det: 1, pseg: 64},
    {cloud: 0.9, cdet: 2, stars: 1, rays: 1, beams: 1, bub: 1, shaft: 1, snow: 1, caus: 1, det: 1, pseg: 96},
    {cloud: 1, cdet: 2, stars: 1, rays: 1, beams: 1, bub: 1, shaft: 1, snow: 1, caus: 1, det: 1, pseg: 128}];
  const ST = {level: K.isPhone ? 3 : 4, worlds: [], keep: null, look: null};
  /* save the kit's own sky / fog / lights once, so dispose() puts them back */
  function keepKit(){ if(ST.keep) return; ST.keep = {bg: scene.background, fogC: scene.fog && scene.fog.color.clone(), fogN: scene.fog && scene.fog.near, fogF: scene.fog && scene.fog.far,
    sunC: sun.color.clone(), sunI: sun.intensity, sunP: sun.position.clone(), hS: hemi.color.clone(), hG: hemi.groundColor.clone(), hI: hemi.intensity, wZ: W && W.SKY.zen.clone(), wH: W && W.SKY.hor.clone()}; }
  function restoreKit(){ const k = ST.keep; if(!k || ST.worlds.length) return; scene.background = k.bg; if(scene.fog){ scene.fog.color.copy(k.fogC); scene.fog.near = k.fogN; scene.fog.far = k.fogF; }
    sun.color.copy(k.sunC); sun.intensity = k.sunI; sun.position.copy(k.sunP); hemi.color.copy(k.hS); hemi.groundColor.copy(k.hG); hemi.intensity = k.hI; if(W && k.wZ){ W.SKY.zen.copy(k.wZ); W.SKY.hor.copy(k.wH); } ST.keep = null; }
  function setSun(dir, col, k){ sun.color.set(col); sun.intensity = 2.35 * k; if(K.sunFrom && K.SH && !K.SH.st.kit){ K.sunFrom(dir); return; } const d = sun.position.distanceTo(sun.target.position) || 20; sun.position.copy(sun.target.position).addScaledVector(new T.Vector3(...dir).normalize(), d); sun.color.set(col); sun.intensity = 2.35 * k; }
  function dome(r, fs, U, lk){ const m = new T.ShaderMaterial({side: T.BackSide, depthWrite: false, fog: false, defines: defsFor(lk), uniforms: Object.assign({}, SH, U),
      vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }', fragmentShader: fs});
    const d = new T.Mesh(new T.SphereGeometry(r, 32, 16), m); d.frustumCulled = false; d.renderOrder = -10; return d; }
  /* ---------- ✨ beams: long camera-facing strips along an axis (sky rays under the clouds · undersea light shafts) — instanced, 2 △ each, 1 draw ---------- */
  function beams(n, o){ const q = new T.PlaneGeometry(1, 1, 1, 4); q.translate(0, 0.5, 0); const g = new T.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position);
    const P = new Float32Array(n * 4), D = new Float32Array(n * 4); for(let i = 0; i < n; i++){ const a = o.place(i, rnd); P.set(a.p, i * 4); D.set(a.d, i * 4); }
    g.setAttribute('aP', new T.InstancedBufferAttribute(P, 4)); g.setAttribute('aD', new T.InstancedBufferAttribute(D, 4)); g.instanceCount = n; g.userData.n = n;
    const U = Object.assign({}, SH, {uAxis: {value: o.axis}, uCol: {value: new T.Color(o.col)}, uK: {value: o.k}, uBox: {value: o.box || 0}, uFade: {value: o.fade || 0}});
    const m = new T.ShaderMaterial({uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, defines: defsFor(o.look),
      vertexShader: 'uniform vec3 uAxis, uCam; uniform float uTime, uBox; attribute vec4 aP, aD; varying vec2 vU; varying float vA, vDist;\n'
        + 'void main(){ vec3 base = aP.xyz; if(uBox > 0.0){ vec2 r = mod(base.xz - uCam.xz + uBox * 0.5, uBox) - uBox * 0.5; base.xz = uCam.xz + r; }\n'
        + ' base.xz += vec2(sin(uTime * 0.21 + aP.w * 6.0), cos(uTime * 0.17 + aP.w * 4.0)) * aD.z; vec3 dir = normalize(uAxis); vec3 mid = base + dir * aD.x * 0.5;\n'
        + ' vec3 tc = normalize(cameraPosition - mid); vec3 side = normalize(cross(dir, tc)); vec3 wp = base + dir * position.y * aD.x + side * position.x * aD.y * (1.0 + position.y * 0.8);\n'
        + ' vU = vec2(position.x + 0.5, position.y); vA = (0.55 + 0.45 * sin(uTime * (0.4 + aD.w) + aP.w * 20.0)) * (1.0 - abs(dot(dir, tc)) * 0.7); vDist = length(wp - cameraPosition);\n'
        + ' if(uBox > 0.0) vA *= 1.0 - smoothstep(uBox * 0.3, uBox * 0.5, length(base.xz - uCam.xz)); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: 'uniform vec3 uCol; uniform float uK, uFade; uniform vec2 uFogNF; varying vec2 vU; varying float vA, vDist;\n'
        + 'void main(){ float x = 1.0 - abs(vU.x * 2.0 - 1.0); float a = x * x * smoothstep(0.0, 0.12, vU.y) * (1.0 - smoothstep(0.35, 1.0, vU.y)) * vA * uK;\n'
        + '#ifdef LOOK_CEL\n a = step(0.15 * uK, a) * 0.3 * uK + step(0.4 * uK, a) * 0.18 * uK;\n#endif\n'
        + ' a *= 1.0 - smoothstep(uFogNF.x, uFogNF.y, vDist) * uFade; a *= smoothstep(0.5, 3.0, vDist); gl_FragColor = vec4(uCol * a, 1.0);' + TONE + '}'});
    const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'envBeams'; return {mesh, m, g, U}; }
  /* ================= ☁️ SKY ================= */
  const TIMES = {
    dawn: {zen: '#5A6CC0', hor: '#FFC09A', glow: '#FF8E70', low: '#C89AB8', sun: '#FFC89E', k: 0.85, dir: [12, 1.6, -6], shade: '#9C8CC8', hemi: ['#C9B8E8', '#8E6E8A', 1.05]},
    day: {zen: '#3E8EE0', hor: '#D9F1F6', glow: '#FFF6DE', low: '#BFE0EE', sun: '#FFF1DA', k: 1, dir: [-6, 12, 7], shade: '#B4C8E4', hemi: ['#EAF6FF', '#B8A07C', 1.25]},
    dusk: {zen: '#2C3474', hor: '#FF9C5C', glow: '#FF5A3C', low: '#8C5A7A', sun: '#FF9A5A', k: 0.8, dir: [-12, 1.3, -8], shade: '#7E6AA8', hemi: ['#B898C8', '#6A4A5A', 1.0]}};
  function sky(o){ o = Object.assign({look: 'cel', time: 'dawn', clouds: 64, box: 220, y: [6, 30], wind: [1.2, 0.3], light: true, r: 600, rays: true}, o || {}); keepKit();
    const P = Object.assign({}, TIMES[o.time] || TIMES.dawn, o.pal || {}), C = k => new T.Color(P[k]);
    if(o.light){ setSun(P.dir, P.sun, P.k); hemi.color.set(P.hemi[0]); hemi.groundColor.set(P.hemi[1]); hemi.intensity = P.hemi[2]; }
    if(W){ W.SKY.zen.set(P.zen); W.SKY.hor.set(P.hor); }   /* the water mirrors the sunset too */
    const grp = new T.Group(); grp.name = 'envSky'; scene.add(grp); const U = {uZen: {value: C('zen')}, uHor: {value: C('hor')}, uGlow: {value: C('glow')}, uLow: {value: C('low')}, uRays: {value: 1}, uDet: {value: 1}};
    const sd = dome(o.r, 'uniform vec3 uZen, uHor, uGlow, uLow, uSunDir, uSunCol; uniform float uTime, uRays, uDet; varying vec3 vD;\n' + NOISE + `
      void main(){ vec3 d = normalize(vD), L = normalize(uSunDir); float h = d.y, sd = max(dot(d, L), 0.0);
        vec2 az = normalize(d.xz + 1e-4), laz = normalize(L.xz + 1e-4); float side = pow(max(dot(az, laz), 0.0), 2.0), band = exp(-max(h, 0.0) * 5.0);
        float ang = atan(dot(cross(d, L), vec3(0.0, 1.0, 0.0)), dot(d - L * dot(d, L), normalize(cross(L, vec3(0.0, 0.0, 1.0))) + 1e-4));
        float ray = uRays * pow(vn(vec2(ang * 9.0, uTime * 0.05)), 3.0) * pow(sd, 16.0) * smoothstep(-0.05, 0.2, h);
        float cir = uDet * smoothstep(0.55, 0.85, fbm3(d.xz / (max(h, 0.0) + 0.25) * vec2(0.6, 2.4) + vec2(uTime * 0.004, 0.0))) * smoothstep(0.02, 0.25, h);
      #ifdef LOOK_CEL
        float b = smoothstep(0.06, 0.08, h) * 0.45 + smoothstep(0.24, 0.26, h) * 0.55; vec3 col = mix(uHor, uZen, b);
        col = mix(col, uGlow, step(0.35, side * band) * 0.55 + step(0.7, side * band) * 0.3);
        col = mix(col, uGlow * 1.15, step(0.5, cir) * 0.35 * smoothstep(0.0, 0.3, side + 0.2));
        { float hd = min(h, -0.002); float dk = fbm3(d.xz / -hd * 0.9 + vec2(uTime * 0.01, 0.0)); vec3 deck = mix(uLow, mix(vec3(1.0), uGlow, 0.45), step(0.5, dk + side * 0.12) * 0.7 + step(0.62, dk) * 0.3);
          col = mix(col, mix(uHor, deck, smoothstep(-0.01, -0.12, h)), step(h, 0.0)); }
        col += uSunCol * (smoothstep(0.9975, 0.998, sd) * 1.2 + smoothstep(0.985, 0.986, sd) * 0.22 + step(0.4, ray) * 0.12);
      #else
        vec3 col = mix(uHor, uZen, 1.0 - exp(-max(h, 0.0) * 3.2)); col = mix(col, uGlow, side * band * 0.85);
        col = mix(col, mix(uGlow, uSunCol, 0.4) * 1.1, cir * 0.4 * (0.3 + 0.7 * side));
        { float hd = min(h, -0.002); float dk = fbm3(d.xz / -hd * 0.9 + vec2(uTime * 0.01, 0.0)); vec3 deck = mix(uLow * 0.9, mix(vec3(1.0), uGlow, 0.5), smoothstep(0.38, 0.7, dk) * (0.6 + 0.4 * side));
          col = mix(col, mix(uHor, deck, smoothstep(0.0, -0.15, h)), step(h, 0.0)); }
        col += uSunCol * (pow(sd, 1600.0) * 8.0 + pow(sd, 60.0) * 0.3 + pow(sd, 6.0) * 0.12 + ray * 0.35);
      #endif
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`, U, o.look); sd.name = 'envSkyDome'; grp.add(sd);
    /* ☁️ cloud puffs: each cloud = 5–9 blobs; aC = cloud centre + size, aB = blob offset + radius. Wrap round the camera on x/z (endless fly-through) */
    const nC = o.clouds, blobs = [], cen = [];
    for(let c = 0; c < nC; c++){ const lowL = rnd() < 0.35, s = (lowL ? 2.6 : 1.6) + rnd() * 2.6, cx = (rnd() - 0.5) * o.box, cz = (rnd() - 0.5) * o.box, cy = lowL ? o.y[0] - 3 - rnd() * 4 : o.y[0] + rnd() * (o.y[1] - o.y[0]), nb = 4 + Math.floor(rnd() * 4), ord = rnd();
      for(let b = 0; b < nb; b++){ const a = b / nb * TAU + rnd(), rr = b === 0 ? 0 : 0.7 + rnd() * 0.9, bx = Math.cos(a) * rr * 1.3, bz = Math.sin(a) * rr * 0.8, br = (b === 0 ? 1.35 : 0.65 + rnd() * 0.55) * (1 - rr * 0.18);
        blobs.push([cx, cy, cz, s, bx, (b === 0 ? 0.25 : rnd() * 0.5) + br * 0.3, bz, br, ord]); } }
    blobs.sort((a, b) => a[8] - b[8]);   /* by cloud, in a random order → lower levels drop whole clouds evenly */
    const AC = new Float32Array(blobs.length * 4), AB = new Float32Array(blobs.length * 4); blobs.forEach((b, i) => { AC.set(b.slice(0, 4), i * 4); AB.set(b.slice(4, 8), i * 4); });
    const aC = new T.InstancedBufferAttribute(AC, 4), aB = new T.InstancedBufferAttribute(AB, 4);
    const geo = det => { const s = new T.IcosahedronGeometry(1, det), g = new T.InstancedBufferGeometry(); g.setAttribute('position', s.attributes.position); g.setAttribute('normal', s.attributes.normal); if(s.index) g.index = s.index; g.setAttribute('aC', aC); g.setAttribute('aB', aB); g.instanceCount = blobs.length; return g; };
    const CG = {1: geo(1), 2: geo(2)};
    const CU = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), SH, {uBox: {value: o.box}, uWind: {value: new T.Vector2(...o.wind)}, uShade: {value: C('shade')}, uHor: U.uHor, uZen: U.uZen, uGlow: U.uGlow, uLow: U.uLow});
    const cm = new T.ShaderMaterial({uniforms: CU, fog: false, defines: defsFor(o.look),
      vertexShader: 'uniform vec3 uCam; uniform float uTime, uBox; uniform vec2 uWind; attribute vec4 aC, aB; varying vec3 vN; varying vec3 vWp; varying float vHy, vFade;\n\n'
        + 'void main(){ vec2 r = mod(aC.xz + uWind * uTime - uCam.xz + uBox * 0.5, uBox) - uBox * 0.5; vec3 c = vec3(uCam.x + r.x, aC.y, uCam.z + r.y);\n'
        + ' vec3 p = position; float w = sin(p.x * 3.1 + aB.x * 5.0 + uTime * 0.3) * sin(p.y * 2.7 + aB.z * 3.0) * sin(p.z * 3.3 + uTime * 0.2); p *= 1.0 + 0.09 * w; p.y *= 0.82;\n'
        + ' vec3 wp = c + (aB.xyz + p * aB.w) * aC.w; vN = normalize(normal * vec3(1.0, 1.22, 1.0)); vWp = wp; vHy = (wp.y - c.y) / aC.w;\n'
        + ' vFade = 1.0 - smoothstep(uBox * 0.44, uBox * 0.5, length(r));   /* hidden in the fog by then (fog far = box × 0.45) */ gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
      fragmentShader: 'uniform vec3 uSunDir, uSunCol, uShade, uHor, uZen, uGlow, uLow; uniform float uSunK; uniform vec2 uFogNF; varying vec3 vN; varying vec3 vWp; varying float vHy, vFade;\n' + NOISE + `
        void main(){ vec3 n = normalize(vN), L = normalize(uSunDir), V = normalize(cameraPosition - vWp); float dist = length(cameraPosition - vWp);
          float a = vFade * smoothstep(3.0, 9.0, dist);   /* 🛫 melt away as the camera flies in */
          float fr = 1.0 - max(dot(n, V), 0.0), back = pow(max(dot(-V, L), 0.0), 3.0), ndl = dot(n, L), low = smoothstep(0.6, -0.4, vHy);
        #ifdef LOOK_CEL
          float lit = step(0.0, ndl + 0.55 - low * 0.5); vec3 sh = mix(uShade, uHor, 0.25), top = mix(vec3(1.0), uSunCol, 0.35) * (0.9 + 0.2 * uSunK);
          vec3 col = mix(sh, top, lit); col = mix(col, uGlow * 1.25, step(0.84, fr) * step(0.12, back) * 0.8);
          if(a < ign(gl_FragCoord.xy)) discard;
        #else
          float w = clamp(ndl * 0.5 + 0.5, 0.0, 1.0); vec3 sh = mix(uShade, uHor * 0.9, 0.35 + 0.3 * low), top = mix(vec3(1.0), uSunCol, 0.45) * (0.85 + 0.25 * uSunK);
          vec3 col = mix(sh, top, smoothstep(0.15, 0.95, w * (1.0 - low * 0.45))) + mix(uZen, vec3(1.0), 0.6) * n.y * 0.06;
          col += uGlow * uSunCol * back * pow(fr, 1.5) * 1.4;   /* silver lining when the sun is behind */
          if(a * (1.0 - smoothstep(0.8, 0.98, fr) * 0.7) < ign(gl_FragCoord.xy)) discard;   /* soft, fuzzy edges */
        #endif
          /* far clouds melt into the sky behind them (the dome's own horizon colours), so the wrap edge never shows */
          vec3 dv = -V; vec2 az = normalize(dv.xz + 1e-4), laz = normalize(L.xz + 1e-4); float side = pow(max(dot(az, laz), 0.0), 2.0), band = exp(-max(dv.y, 0.0) * 5.0);
          vec3 skyc = mix(uHor, uGlow, side * band * 0.7); skyc = mix(skyc, mix(uLow * 0.9, mix(vec3(1.0), uGlow, 0.5), 0.35), smoothstep(0.0, -0.12, dv.y));
          col = mix(col, skyc, smoothstep(uFogNF.x, uFogNF.y, dist));
          gl_FragColor = vec4(col, 1.0);` + TONE + `
        }`});
    const clouds = new T.Mesh(CG[2], cm); clouds.frustumCulled = false; clouds.name = 'envClouds'; grp.add(clouds);
    /* ✨ light rays under the clouds: beams along the sun, scattered round the camera */
    const rayAx = new T.Vector3(); const RB = beams(16, {look: o.look, axis: rayAx, col: P.glow, k: 0.22, box: 90, fade: 1, place: (i, r) => ({p: [(r() - 0.5) * 90, o.y[1] - r() * 6, (r() - 0.5) * 90, r()], d: [30 + r() * 20, 3 + r() * 4, 1.5, r() * 0.4]})});
    grp.add(RB.mesh);
    const ms = [sd.material, cm, RB.m];
    const S = {group: grp, kind: 'sky', o, U, clouds, rays: RB, time: o.time,
      setLook(lk){ ms.forEach(m => setDefs(m, lk)); S.look = lk; },
      setLevel(q){ clouds.geometry = CG[q.cdet]; CG[q.cdet].instanceCount = Math.round(blobs.length * q.cloud); U.uRays.value = o.rays ? q.rays : 0; U.uDet.value = q.det; RB.g.instanceCount = o.rays ? Math.round(RB.g.userData.n * q.beams) : 0; },
      step(t, cam){ sd.position.copy(cam.position); rayAx.copy(SH.uSunDir.value).negate(); RB.U.uK.value = 0.22 * clamp((SH.uSunDir.value.y - 0.15) / 0.35, 0, 1); if(scene.fog){ scene.fog.color.copy(U.uHor.value).lerp(U.uLow.value, 0.25); scene.fog.near = o.box * 0.1; scene.fog.far = o.box * 0.45; SH.uFogNF.value.set(scene.fog.near, scene.fog.far); } },
      dispose(){ drop(S); [1, 2].forEach(k => CG[k].dispose()); }};
    return add(S, o.look); }
  /* ================= 🪐 SPACE ================= */
  function space(o){ o = Object.assign({look: 'cel', stars: 2600, nebula: ['#7A4ACF', '#2FB6C8'], light: true, r: 600, sunDir: [-8, 3, -6], planet: {pos: [30, 4, -60], r: 22, kind: 'earth', col: '#2F7FD0', col2: '#7DBE5A', atm: '#8FD8FF', ring: false}}, o || {}); keepKit();
    if(o.light){ setSun(o.sunDir, '#FFF4E2', 1.15); hemi.color.set('#5A5E9A'); hemi.groundColor.set('#1A1430'); hemi.intensity = 0.7; }
    scene.background = new T.Color('#05040F');
    const grp = new T.Group(); grp.name = 'envSpace'; scene.add(grp); const U = {uA: {value: new T.Color(o.nebula[0])}, uB: {value: new T.Color(o.nebula[1])}, uDet: {value: 1}, uBand: {value: new T.Vector3(0.3, 0.9, 0.35).normalize()}};
    const sd = dome(o.r, 'uniform vec3 uA, uB, uBand, uSunDir, uSunCol; uniform float uTime, uDet; varying vec3 vD;\n' + NOISE + `
      float f3(vec3 d, float k){ return (fbm3(d.xy * k + 1.7) + fbm3(d.yz * k + 5.1) + fbm3(d.zx * k + 9.3)) / 3.0; }
      void main(){ vec3 d = normalize(vD); float bd = dot(d, normalize(uBand)), band = exp(-bd * bd * 7.0);
        float n1 = f3(d, 2.2), n2 = f3(d, 4.7 + uDet), dust = smoothstep(0.5, 0.66, f3(d, 7.0)) * uDet;
        float neb = smoothstep(0.38, 0.62, n1 * 0.75 + band * 0.4) * band; vec3 nc = mix(uA, uB, smoothstep(0.35, 0.65, n2));
        vec3 col = vec3(0.012, 0.012, 0.04) + vec3(0.05, 0.045, 0.09) * band;
      #ifdef LOOK_CEL
        float q = step(0.18, neb) * 0.35 + step(0.42, neb) * 0.35 + step(0.68, neb) * 0.3; col += nc * q * 0.45 * (1.0 - step(0.5, dust) * 0.5);
        col += mix(nc, vec3(1.0), 0.5) * step(0.8, neb * n2 * 1.6) * 0.25;
      #else
        col += nc * pow(neb, 1.4) * 0.85 * (1.0 - dust * 0.7) + mix(nc, vec3(1.0), 0.5) * pow(neb * n2, 3.0) * 0.9;
      #endif
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`, U, o.look); sd.name = 'envSpaceDome'; grp.add(sd);
    /* ⭐ stars: one Points draw; size, colour (blue-white → warm), twinkle speed per star; bright ones get a sparkle cross */
    const n = o.stars, SP = new Float32Array(n * 3), SA = new Float32Array(n * 4); for(let i = 0; i < n; i++){ const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u), rr = o.r * 0.9;
      SP.set([Math.cos(a) * s * rr, u * rr, Math.sin(a) * s * rr], i * 3); const big = Math.pow(rnd(), 9); SA.set([1.8 + big * 8, rnd() * TAU, 0.6 + rnd() * 2.4, rnd()], i * 4); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(SP, 3)); sg.setAttribute('aS', new T.BufferAttribute(SA, 4)); sg.setDrawRange(0, n);
    const SU = Object.assign({}, SH, {uPx: {value: 1}});
    const sm = new T.ShaderMaterial({uniforms: SU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, defines: defsFor(o.look),
      vertexShader: 'uniform float uTime, uPx; attribute vec4 aS; varying float vB, vS; varying vec3 vC;\nvoid main(){ float tw = 0.65 + 0.35 * sin(uTime * aS.z + aS.y) * sin(uTime * aS.z * 0.37 + aS.y * 2.0);\n'
        + ' vB = tw; vS = aS.x; vC = mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.85, 0.65), aS.w); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; gl_PointSize = aS.x * uPx * (0.75 + 0.5 * tw); }',
      fragmentShader: 'varying float vB, vS; varying vec3 vC;\nvoid main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float r = length(p), cr = max(0.0, 1.0 - abs(p.x) * 6.0) * max(0.0, 1.0 - abs(p.y)) + max(0.0, 1.0 - abs(p.y) * 6.0) * max(0.0, 1.0 - abs(p.x));\n'
        + '#ifdef LOOK_CEL\n float a = step(r, 0.42) + step(2.5, vS) * step(0.5, cr) * 0.9;\n#else\n float a = exp(-r * r * 9.0) + exp(-r * r * 2.0) * 0.15 + step(2.5, vS) * pow(cr, 2.0) * 0.6;\n#endif\n'
        + ' gl_FragColor = vec4(vC * a * vB, 1.0); }'});
    const stars = new T.Points(sg, sm); stars.frustumCulled = false; stars.renderOrder = -9; stars.name = 'envStars'; grp.add(stars);
    /* 🪐 planet: lit by the sun (terminator), continents + cloud wisps (earth) or bands (gas), atmosphere rim shell, optional ring with the planet's shadow */
    const pl = o.planet, PU = Object.assign({}, SH, {uC1: {value: new T.Color(pl.col)}, uC2: {value: new T.Color(pl.col2)}, uAtm: {value: new T.Color(pl.atm)}, uPC: {value: new T.Vector3(...pl.pos)}, uPR: {value: pl.r}, uDet: U.uDet});
    const pm = new T.ShaderMaterial({uniforms: PU, defines: Object.assign(defsFor(o.look), pl.kind === 'gas' ? {GAS: ''} : {}),
      vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vWp; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uC1, uC2, uAtm, uSunDir, uSunCol; uniform float uTime, uDet, uSunK; varying vec3 vN; varying vec3 vP; varying vec3 vWp;\n' + NOISE + `
        float f3(vec3 d, float k){ return (fbm3(d.xy * k + 1.7) + fbm3(d.yz * k + 5.1) + fbm3(d.zx * k + 9.3)) / 3.0; }
        void main(){ vec3 n = normalize(vN), L = normalize(uSunDir), V = normalize(cameraPosition - vWp); float ndl = dot(n, L), fr = 1.0 - max(dot(n, V), 0.0);
        #ifdef GAS
          float b = sin(vP.y * 14.0 + f3(vP, 3.0) * 6.0) * 0.5 + 0.5; vec3 base = mix(uC1, uC2, b); base = mix(base, uC2 * 1.2, smoothstep(0.72, 0.8, f3(vP + vec3(uTime * 0.004, 0.0, 0.0), 6.0)) * 0.6); float spec = 0.0;
        #else
          float land = smoothstep(0.47, 0.5, f3(vP, 2.6)); vec3 base = mix(uC1, uC2 * mix(1.0, 0.8, f3(vP, 9.0)), land);
          float cl = smoothstep(0.55, 0.64, f3(vP * 1.3 + vec3(uTime * 0.003, 0.0, uTime * 0.002), 6.5)) * uDet; base = mix(base, vec3(1.0), cl * 0.85);
          vec3 R = reflect(-L, n); float spec = pow(max(dot(R, V), 0.0), 40.0) * (1.0 - land) * (1.0 - cl);
        #endif
        #ifdef LOOK_CEL
          float lit = step(0.0, ndl) * 0.6 + step(0.35, ndl) * 0.4; vec3 col = base * mix(vec3(0.05, 0.06, 0.14), uSunCol * (0.95 + 0.15 * uSunK), lit) + uSunCol * step(0.6, spec) * 0.5;
          col = mix(col, uAtm, step(0.72, fr) * smoothstep(-0.2, 0.2, ndl) * 0.55);
        #else
          float lit = smoothstep(-0.12, 0.45, ndl); vec3 col = base * mix(vec3(0.03, 0.035, 0.08), uSunCol * (0.9 + 0.2 * uSunK), lit) + uSunCol * spec * 0.6;
          col = mix(col, uAtm, pow(fr, 2.5) * smoothstep(-0.25, 0.3, ndl) * 0.8);
        #endif
          gl_FragColor = vec4(col, 1.0);` + TONE + '}'});
    const PG = {}; const pgeo = s => PG[s] || (PG[s] = new T.SphereGeometry(1, s, Math.round(s / 2)));
    const planet = new T.Mesh(pgeo(96), pm); planet.scale.setScalar(pl.r); planet.position.set(...pl.pos); planet.name = 'envPlanet'; planet.rotation.z = 0.25; grp.add(planet);
    const am = new T.ShaderMaterial({uniforms: PU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, defines: defsFor(o.look),
      vertexShader: 'varying vec3 vN; varying vec3 vWp; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform vec3 uAtm, uSunDir, uSunCol; varying vec3 vN; varying vec3 vWp;\nvoid main(){ vec3 n = normalize(vN), V = normalize(cameraPosition - vWp), L = normalize(uSunDir); float c = max(dot(n, V), 0.0), s = smoothstep(-0.35, 0.45, dot(n, L));\n'
        + ' float rim = pow(smoothstep(0.0, 0.3, c), 2.0) * (1.0 - smoothstep(0.3, 0.5, c));\n#ifdef LOOK_CEL\n rim = step(0.3, rim) * 0.5 + step(0.7, rim) * 0.35;\n#endif\n'
        + ' vec3 col = mix(uAtm * 0.3, uAtm * (0.6 + 0.4 * uSunCol), s) * rim * (0.1 + 0.9 * s); gl_FragColor = vec4(col, 1.0);' + TONE + '}'});
    const atm = new T.Mesh(pgeo(64), am); atm.scale.setScalar(pl.r * 1.05); atm.position.copy(planet.position); atm.name = 'envAtmos'; atm.renderOrder = 3; grp.add(atm);
    let ring = null; if(pl.ring){ const rg = new T.RingGeometry(1.35, 2.25, 128, 1), rm = new T.ShaderMaterial({uniforms: PU, transparent: true, depthWrite: false, side: T.DoubleSide, defines: defsFor(o.look),
        vertexShader: 'varying vec3 vWp; varying float vR; void main(){ vR = length(position.xy); vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform vec3 uC2, uSunDir, uSunCol, uPC; uniform float uPR; varying vec3 vWp; varying float vR;\n' + NOISE + `
          void main(){ vec3 L = normalize(uSunDir), oc = vWp - uPC; float b = dot(oc, L), c = dot(oc, oc) - uPR * uPR, sh = (b < 0.0 && b * b - c > 0.0) ? 0.25 : 1.0;   /* the planet's shadow on the ring */
            float t = (vR - 1.35) / 0.9, bands = vn(vec2(t * 40.0, 0.5)) * 0.6 + vn(vec2(t * 9.0, 2.0)) * 0.4, gap = smoothstep(0.55, 0.6, t) * (1.0 - smoothstep(0.62, 0.67, t));
          #ifdef LOOK_CEL
            float a = step(0.35, bands) * 0.75 * (1.0 - gap);
          #else
            float a = smoothstep(0.15, 0.85, bands) * 0.8 * (1.0 - gap * 0.9);
          #endif
            a *= smoothstep(0.0, 0.05, t) * (1.0 - smoothstep(0.92, 1.0, t)); gl_FragColor = vec4(uC2 * mix(vec3(0.15), uSunCol, sh) * (0.8 + 0.4 * bands), a);` + TONE + '}'});
      ring = new T.Mesh(rg, rm); ring.scale.setScalar(pl.r); ring.position.copy(planet.position); ring.rotation.set(-1.25, 0.25, 0.3); ring.name = 'envRing'; ring.renderOrder = 4; grp.add(ring); }
    /* ☀️ sun halo: one camera-facing quad far along the sun: core · glow · corona streaks that turn slowly */
    const hm = new T.ShaderMaterial({uniforms: SH, transparent: true, depthWrite: false, blending: T.AdditiveBlending, defines: defsFor(o.look),
      vertexShader: 'varying vec2 vU; void main(){ vU = position.xy; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * 90.0; vec4 p = projectionMatrix * c; gl_Position = p.xyww; }',
      fragmentShader: 'uniform vec3 uSunCol; uniform float uTime; varying vec2 vU;\n' + NOISE + `
        void main(){ float r = length(vU), a = atan(vU.y, vU.x), cor = pow(vn(vec2(a * 6.0 / 3.14159 * 3.0 + uTime * 0.05, uTime * 0.1)), 2.0) * vn(vec2(a * 3.0, 7.0 + uTime * 0.03));
        #ifdef LOOK_CEL
          float v = step(r, 0.07) * 1.6 + step(r, 0.13) * 0.45 + step(r, 0.24 + cor * 0.2) * 0.18 + step(r, 0.5) * 0.06;
        #else
          float v = smoothstep(0.075, 0.06, r) * 2.2 + exp(-r * 18.0) * 0.9 + exp(-r * 5.0) * 0.25 * (0.6 + cor) + exp(-r * 2.2) * 0.06;
        #endif
          gl_FragColor = vec4(mix(uSunCol, vec3(1.0), smoothstep(0.12, 0.0, r)) * v * (1.0 - smoothstep(0.8, 1.0, r)), 1.0);` + TONE + '}'});
    const halo = new T.Mesh(new T.PlaneGeometry(2, 2), hm); halo.frustumCulled = false; halo.renderOrder = -8; halo.name = 'envSun'; grp.add(halo);
    const ms = [sd.material, sm, pm, am, hm].concat(ring ? [ring.material] : []);
    const S = {group: grp, kind: 'space', o, U, planet, atm, ring, stars, halo,
      setLook(lk){ ms.forEach(m => setDefs(m, lk)); if(pl.kind === 'gas') pm.defines.GAS = ''; S.look = lk; },
      setLevel(q){ sg.setDrawRange(0, Math.round(n * q.stars)); U.uDet.value = q.det; planet.geometry = pgeo(q.pseg); },
      step(t, cam){ sd.position.copy(cam.position); stars.position.copy(cam.position); halo.position.copy(cam.position).addScaledVector(SH.uSunDir.value, o.r * 0.8); halo.lookAt(cam.position);
        SU.uPx.value = (K.renderer.getPixelRatio ? K.renderer.getPixelRatio() : 1); if(scene.fog){ scene.fog.near = 1e5; scene.fog.far = 2e5; } planet.rotation.y = t * 0.01; },
      dispose(){ drop(S); Object.values(PG).forEach(g => g.dispose()); }};
    return add(S, o.look); }
  /* ================= 🐠 UNDERSEA ================= */
  function causGLSL(){ return 'float envCaus(vec2 p, float t){ vec2 c1 = p * 1.25 + vec2(t * 0.35, t * 0.12), c2 = p * 1.7 - vec2(t * 0.18, -t * 0.31); float r = min(ridge(c1), ridge(c2)); return pow(r, 7.0) * 1.6; }\n'; }   /* = ThreeSea's sea-floor net */
  function undersea(o){ o = Object.assign({look: 'cel', surface: 8, floor: null, size: 80, seg: 110, shallow: '#3FB8CF', deep: '#0B3466', clear: 30, shafts: 14, bubbles: 260, vents: [], light: true, sunDir: [-4, 12, -3], sand: '#E6D2A2', rock: '#A39A88'}, o || {}); keepKit();
    const look0 = o.look; if(o.light){ setSun(o.sunDir, '#C8F4FF', 0.9); hemi.color.set('#8FDCEB'); hemi.groundColor.set('#123A5A'); hemi.intensity = 1.15; }
    const grp = new T.Group(); grp.name = 'envSea'; scene.add(grp);
    const U = Object.assign({}, SH, {uShal: {value: new T.Color(o.shallow)}, uDeep: {value: new T.Color(o.deep)}, uFogC: {value: new T.Color()}, uSurf: {value: o.surface}, uCaus: {value: 1}, uDet: {value: 1}});
    const floorAt = o.floor || (() => o.surface - 12), camDepth = cam => clamp((o.surface - cam.position.y) / Math.max(4, o.surface - floorAt(cam.position.x, cam.position.z) + 2), 0, 1);
    /* background: bright toward the surface, dark below */
    const sd = dome(400, 'uniform vec3 uShal, uDeep, uFogC, uSunDir, uSunCol; uniform float uTime; varying vec3 vD;\n' + NOISE + `
      void main(){ vec3 d = normalize(vD); float h = d.y, sd = max(dot(d, normalize(uSunDir)), 0.0);
      #ifdef LOOK_CEL
        vec3 col = mix(uFogC, mix(uShal, vec3(1.0), 0.15), step(0.35, h) * 0.6 + step(0.75, h) * 0.4); col = mix(col, uDeep * 0.7, step(h, -0.25) * 0.6);
      #else
        vec3 col = mix(uFogC, mix(uShal, vec3(1.0), 0.2), smoothstep(0.0, 1.0, h)); col = mix(col, uDeep * 0.6, smoothstep(0.0, -0.8, h));
      #endif
        col += uSunCol * pow(sd, 18.0) * 0.25 * smoothstep(0.0, 0.5, h); gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`, U, o.look); sd.name = 'envSeaDome'; grp.add(sd);
    /* 🌫️ water body = fog that thickens + darkens as you dive (kit fog, re-set every frame so presets can't undo it) */
    const fogNow = cam => { const k = camDepth(cam); U.uFogC.value.copy(U.uShal.value).lerp(U.uDeep.value, 0.25 + k * 0.6); if(scene.fog){ scene.fog.color.copy(U.uFogC.value); scene.fog.near = 0.5; scene.fog.far = o.clear * (1.1 - k * 0.35); SH.uFogNF.value.set(scene.fog.near, scene.fog.far); } };
    /* 🏖️ the sea floor: sand ripples + rock on steep parts + ThreeSea's light net, 1 draw */
    let floor = null; if(o.floor){ const g = new T.PlaneGeometry(o.size, o.size, o.seg, o.seg); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for(let i = 0; i < p.count; i++) p.setY(i, o.floor(p.getX(i), p.getZ(i))); g.computeVertexNormals();
      const FU = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), U, {uSand: {value: new T.Color(o.sand)}, uRock: {value: new T.Color(o.rock)}});
      const fm = new T.ShaderMaterial({uniforms: FU, fog: true, defines: defsFor(o.look),
        vertexShader: 'varying vec3 vWp; varying vec3 vN;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); vWp = w.xyz; vN = normal; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
        fragmentShader: 'uniform vec3 uSand, uRock, uSunDir, uSunCol, uShal, uDeep; uniform float uTime, uSunK, uCaus, uDet, uSurf; varying vec3 vWp; varying vec3 vN;\n#include <fog_pars_fragment>\n' + NOISE + causGLSL() + `
          void main(){ vec3 n = normalize(vN), L = normalize(uSunDir); float n1 = fbm3(vWp.xz * 0.3), slope = 1.0 - n.y;
            float rip = sin(dot(vWp.xz, vec2(2.2, 1.3)) + n1 * 6.0) * 0.5 + 0.5, rock = smoothstep(0.3, 0.45, slope + (n1 - 0.5) * 0.3);
            vec3 base = mix(uSand * (0.9 + rip * 0.12 * uDet + vn(vWp.xz * 6.0) * 0.06 * uDet), uRock * (0.85 + vn(vWp.xz * 2.0) * 0.3), rock);
            float dep = max(uSurf - vWp.y, 0.0), cz = uCaus * envCaus(vWp.xz + n.xz * 0.5, uTime) * exp(-dep * 0.045) * smoothstep(-0.2, 0.6, n.y);
            float ndl = dot(n, L);
          #ifdef LOOK_CEL
            float b = step(0.2, ndl) * 0.5 + step(0.55, ndl) * 0.5; vec3 col = base * mix(uDeep * 0.9 + 0.25, uSunCol * (0.75 + 0.2 * uSunK), b * 0.85 + 0.15); col += uSunCol * (step(0.28, cz) * 0.3 + step(0.6, cz) * 0.3);
          #else
            vec3 col = base * (mix(uDeep, uShal, 0.6) * 0.55 + uSunCol * max(ndl, 0.0) * 0.55 * uSunK + 0.12); col += uSunCol * cz * 0.55;
          #endif
            gl_FragColor = vec4(col, 1.0);` + TONE + `
            #include <fog_fragment>
          }`});
      floor = new T.Mesh(g, fm); floor.name = 'envSeaFloor'; floor.receiveShadow = true; grp.add(floor); }
    /* 🪞 the surface seen from below: Snell's window (sky + sun shimmer straight up) · past ~48° the water mirrors itself (total reflection) · ripples move */
    const surfG = new T.PlaneGeometry(o.size * 3, o.size * 3, 1, 1); surfG.rotateX(-Math.PI / 2);
    const SUf = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), U);
    const sfm = new T.ShaderMaterial({uniforms: SUf, fog: true, side: T.DoubleSide, defines: defsFor(o.look),
      vertexShader: 'uniform vec3 uCam; uniform float uSurf; varying vec3 vWp;\n#include <fog_pars_vertex>\nvoid main(){ vec4 w = modelMatrix * vec4(position, 1.0); w.xz += uCam.xz; w.y = uSurf; vWp = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform vec3 uShal, uDeep, uFogC, uSunDir, uSunCol; uniform float uTime, uSunK, uDet; varying vec3 vWp;\n#include <fog_pars_fragment>\n' + NOISE + `
        void main(){ vec2 p = vWp.xz * 0.35; float e = 0.25, a0 = fbm3(p + vec2(uTime * 0.12, uTime * 0.05)), b0 = vn(p * 2.7 - vec2(uTime * 0.2, -uTime * 0.16)) * uDet;
          vec2 g = vec2(fbm3(p + vec2(e, 0.0) + vec2(uTime * 0.12, uTime * 0.05)) - a0, fbm3(p + vec2(0.0, e) + vec2(uTime * 0.12, uTime * 0.05)) - a0) / e;
          g += vec2(vn(p * 2.7 + vec2(e, 0.0) - vec2(uTime * 0.2, -uTime * 0.16)) * uDet - b0, vn(p * 2.7 + vec2(0.0, e) - vec2(uTime * 0.2, -uTime * 0.16)) * uDet - b0) / e * 0.35;
          vec3 n = normalize(vec3(g.x * 0.35, -1.0, g.y * 0.35)), I = normalize(vWp - cameraPosition), R = refract(I, n, 1.33);
          float win = dot(R, R) > 0.0 ? 1.0 : 0.0, up = max(-dot(I, n), 0.0), sunS = win * pow(max(dot(normalize(R + vec3(0.0001)), normalize(uSunDir)), 0.0), 60.0);
          vec3 skyc = mix(uShal * 1.6 + 0.25, vec3(1.0), 0.45), mirror = mix(uFogC * 0.85, uDeep, 0.3) + uShal * 0.15 * a0;
          float lines = ridge(p * 3.0 + g * 0.2 + uTime * 0.1);
        #ifdef LOOK_CEL
          float edge = smoothstep(0.0, 0.08, up - 0.65); vec3 col = mix(mirror, skyc, win); col = mix(col, vec3(1.0), win * step(0.93, lines) * 0.35 + step(0.6, sunS) * 0.8);
          col = mix(col, uShal * 1.4 + 0.2, win * (1.0 - step(0.12, edge)) * 0.6);
        #else
          vec3 col = mix(mirror + uShal * pow(lines, 8.0) * 0.25, skyc * (0.85 + 0.3 * pow(lines, 6.0)), win); col += uSunCol * uSunK * sunS * 2.2 * win;
        #endif
          gl_FragColor = vec4(col, 1.0);` + TONE + `
          #include <fog_fragment>
        }`});
    const surf = new T.Mesh(surfG, sfm); surf.frustumCulled = false; surf.name = 'envSeaSurface'; grp.add(surf);
    /* ✨ light shafts from the surface, bent toward the sun's angle, swaying (wrap round the camera) */
    const sDir = new T.Vector3(); const SB = beams(o.shafts, {look: o.look, axis: sDir, col: '#CFF6FF', k: 0.42, box: 46, fade: 0.55, place: (i, r) => ({p: [(r() - 0.5) * 46, o.surface + 0.2, (r() - 0.5) * 46, r()], d: [(o.surface - floorAt(0, 0)) * 1.4 + 4, 0.8 + r() * 2.2, 0.9, r() * 0.5]})});
    grp.add(SB.mesh);
    /* 🫧 bubbles: camera-facing rings that wobble up and pop at the surface; columns from vents + loose ones round the camera, 1 draw */
    const nb = o.bubbles, q = new T.PlaneGeometry(1, 1), bg = new T.InstancedBufferGeometry(); bg.index = q.index; bg.setAttribute('position', q.attributes.position);
    const BA = new Float32Array(nb * 4), BB = new Float32Array(nb * 4); for(let i = 0; i < nb; i++){ const v = o.vents.length && i % 3 !== 2 ? o.vents[i % o.vents.length] : null;
      const x = v ? v[0] + (rnd() - 0.5) * 0.35 : (rnd() - 0.5) * 36, z = v ? v[1] + (rnd() - 0.5) * 0.35 : (rnd() - 0.5) * 36; BA.set([x, z, v ? floorAt(x, z) + 0.1 : NaN, rnd()], i * 4); BB.set([v ? 0.05 + rnd() * 0.08 : 0.03 + rnd() * 0.06, 0.7 + rnd() * 0.9, v ? 1 : 0, rnd() * TAU], i * 4); }
    for(let i = 0; i < nb; i++) if(isNaN(BA[i * 4 + 2])) BA[i * 4 + 2] = floorAt(BA[i * 4], BA[i * 4 + 1]) + 0.1;
    bg.setAttribute('aA', new T.InstancedBufferAttribute(BA, 4)); bg.setAttribute('aB', new T.InstancedBufferAttribute(BB, 4)); bg.instanceCount = nb;
    const BU = Object.assign(T.UniformsUtils.clone(T.UniformsLib.fog), U);
    const bm = new T.ShaderMaterial({uniforms: BU, fog: true, transparent: true, depthWrite: false, defines: defsFor(o.look),
      vertexShader: 'uniform vec3 uCam; uniform float uTime, uSurf; attribute vec4 aA, aB; varying vec2 vU; varying float vA;\n#include <fog_pars_vertex>\n'
        + 'void main(){ vec2 xz = aA.xy; if(aB.z < 0.5){ xz = uCam.xz + mod(xz - uCam.xz + 18.0, 36.0) - 18.0; } float H = max(uSurf - aA.z, 0.5), y = aA.z + mod(aA.w * H + uTime * aB.y, H);\n'
        + ' float k = (y - aA.z) / H; vec3 c = vec3(xz.x + sin(uTime * 2.1 + aB.w + y * 2.0) * 0.08 * (0.3 + k), y, xz.y + cos(uTime * 1.7 + aB.w * 2.0 + y * 1.6) * 0.08 * (0.3 + k));\n'
        + ' float r = aB.x * (1.0 + k * 0.6); vA = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.93, 1.0, k)); vU = position.xy * 2.0;\n'
        + ' vec4 mvPosition = viewMatrix * vec4(c, 1.0); mvPosition.xy += position.xy * r * 2.0 * vec2(1.0 + 0.08 * sin(uTime * 9.0 + aB.w), 1.0 - 0.08 * sin(uTime * 9.0 + aB.w)); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: 'uniform vec3 uShal, uSunCol; varying vec2 vU; varying float vA;\n#include <fog_pars_fragment>\nvoid main(){ float r = length(vU); if(r > 1.0) discard; float hl = 1.0 - smoothstep(0.0, 0.22, length(vU - vec2(-0.38, 0.38)));\n'
        + '#ifdef LOOK_CEL\n float a = step(0.72, r) * 0.95 + step(0.5, hl) * 0.95 + 0.12; vec3 col = mix(uShal * 1.3 + 0.3, vec3(1.0), step(0.72, r) * 0.6 + step(0.5, hl));\n'
        + '#else\n float a = pow(r, 4.0) * 0.85 + hl * 0.9 + 0.06; vec3 col = mix(uShal * 1.2 + 0.35, vec3(1.0), clamp(hl + pow(r, 6.0), 0.0, 1.0));\n#endif\n'
        + ' gl_FragColor = vec4(col, a * vA);' + TONE + '\n#include <fog_fragment>\n}'});
    const bubbles = new T.Mesh(bg, bm); bubbles.frustumCulled = false; bubbles.renderOrder = 6; bubbles.name = 'envBubbles'; grp.add(bubbles);
    /* ❄️ drifting specks (sea snow) round the camera — level 3+ */
    const ns = 700, SPn = new Float32Array(ns * 3); for(let i = 0; i < ns; i++) SPn.set([(rnd() - 0.5) * 30, rnd() * 30, (rnd() - 0.5) * 30], i * 3);
    const sng = new T.BufferGeometry(); sng.setAttribute('position', new T.BufferAttribute(SPn, 3));
    const snm = new T.ShaderMaterial({uniforms: Object.assign({}, U, {uPx: {value: 1}}), transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'uniform vec3 uCam; uniform float uTime, uPx; varying float vA; void main(){ vec3 p = position; p.y -= uTime * 0.08; p += vec3(sin(uTime * 0.3 + p.y), 0.0, cos(uTime * 0.27 + p.x)) * 0.2; p = uCam + mod(p - uCam + 15.0, 30.0) - 15.0;\n'
        + ' vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z; vA = smoothstep(0.3, 2.0, d) * (1.0 - smoothstep(6.0, 15.0, d)); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * 9.0 / max(d, 0.5); }',
      fragmentShader: 'uniform vec3 uShal; varying float vA; void main(){ float r = length(gl_PointCoord * 2.0 - 1.0); gl_FragColor = vec4((uShal + 0.5) * (1.0 - smoothstep(0.3, 1.0, r)) * vA * 0.35, 1.0); }'});
    snm.userData.noLook = true;   /* specks look the same in every look */
    const snow = new T.Points(sng, snm); snow.frustumCulled = false; snow.name = 'envSnow'; grp.add(snow);
    const ms = [sd.material, sfm, SB.m, bm].concat(floor ? [floor.material] : []), caus = [];
    const S = {group: grp, kind: 'undersea', o, U, floor, surf, shafts: SB, bubbles, snow, caus,
      setLook(lk){ ms.forEach(m => setDefs(m, lk)); S.look = lk; },
      setLevel(q){ bg.instanceCount = Math.round(nb * q.bub); SB.g.instanceCount = Math.round(SB.g.userData.n * q.shaft); sng.setDrawRange(0, Math.round(ns * q.snow)); U.uCaus.value = q.caus; U.uDet.value = q.det; },
      step(t, cam){ sd.position.copy(cam.position); fogNow(cam); const L = SH.uSunDir.value; sDir.set(-L.x * 0.35, -1, -L.z * 0.35).normalize(); snm.uniforms.uPx.value = K.renderer.getPixelRatio ? K.renderer.getPixelRatio() : 1; scene.background = U.uFogC.value; },
      dispose(){ caus.forEach(m => { m.onBeforeCompile = m.userData.envPrev || (() => {}); m.customProgramCacheKey = m.userData.envKey || (() => ''); delete m.userData.envCaus; delete m.userData.envPrev; delete m.userData.envKey; m.needsUpdate = true; }); drop(S); }};
    ST.sea = S; return add(S, look0); }
  /* 💡 the light net on any kit material (props on the sea floor): chains the material's own onBeforeCompile, adds ThreeSea's ridge caustics by world position */
  function caustics(mat, k = 0.45){ const S = ST.sea; if(!S || mat.userData.envCaus) return mat; mat.userData.envCaus = true; mat.userData.envPrev = mat.onBeforeCompile; mat.userData.envKey = mat.customProgramCacheKey;
    const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey;
    mat.onBeforeCompile = (sh, r) => { if(prev) prev.call(mat, sh, r); sh.uniforms.uEnvTime = SH.uTime; sh.uniforms.uEnvSunCol = SH.uSunCol; sh.uniforms.uEnvSurf = S.U.uSurf; sh.uniforms.uEnvCaus = S.U.uCaus; sh.uniforms.uEnvCausK = {value: k};   /* own names: the kit's uTime (sway) stays the kit's */
      sh.vertexShader = 'varying vec3 vEnvWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vEnvWp = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\n vEnvWp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif');
      const at = sh.fragmentShader.includes('#include <tonemapping_fragment>') ? '#include <tonemapping_fragment>' : '#include <dithering_fragment>';   /* before tone mapping + fog, like the floor */
      sh.fragmentShader = 'varying vec3 vEnvWp; uniform float uEnvTime, uEnvSurf, uEnvCaus, uEnvCausK; uniform vec3 uEnvSunCol;\n' + (NOISE + causGLSL()).replace(/\b(h21|vn|fbm3|ridge|ign|envCaus)\b/g, 'env_$1')
        + sh.fragmentShader.replace(at, '{ vec3 envN = normalize(cross(dFdx(vEnvWp), dFdy(vEnvWp))); float envD = max(uEnvSurf - vEnvWp.y, 0.0); gl_FragColor.rgb += uEnvSunCol * env_envCaus(vEnvWp.xz, uEnvTime) * exp(-envD * 0.045) * smoothstep(0.2, 0.8, abs(envN.y)) * uEnvCaus * uEnvCausK; }\n' + at); };
    mat.customProgramCacheKey = () => (key ? key.call(mat) : '') + '|envcaus'; mat.needsUpdate = true; S.caus.push(mat); return mat; }
  /* ---------- the add-on's own bookkeeping ---------- */
  function add(S, lk){ S.look = lk; ST.worlds.push(S); S.setLevel(LVL[ST.level]); if(ST.look && !S.o.lookFixed && ST.look !== lk) S.setLook(ST.look); return S; }
  function drop(S){ const i = ST.worlds.indexOf(S); if(i >= 0) ST.worlds.splice(i, 1); scene.remove(S.group); S.group.traverse(m => { if(m.geometry) m.geometry.dispose(); if(m.material) m.material.dispose(); }); if(ST.sea === S) ST.sea = null; restoreKit(); }
  function setLevel(lv){ ST.level = clamp(Math.round(lv), 1, 5); ST.worlds.forEach(S => S.setLevel(LVL[ST.level])); return ST.level; }
  function setLook(lk){ ST.look = lk; ST.worlds.forEach(S => S.setLook(lk)); }
  function look(id){ kitLook(id); ST.look = id; ST.worlds.forEach(S => { if(!S.o.lookFixed) S.setLook(id); }); return id; }   /* 🎨 the ThreeLooks switch */
  const KEEP_LINE = {envSeaFloor: 1, envPlanet: 1};
  function lineHide(){ const out = []; ST.worlds.forEach(S => S.group.traverse(m => { if((m.isMesh || m.isPoints) && !KEEP_LINE[m.name]) out.push(m); })); return out; }
  function step(t, cam){ cam = cam || K.LAST.cam; if(!cam) return; SH.uTime.value = t; SH.uCam.value.copy(cam.position); syncSun(); if(scene.fog) SH.uFogNF.value.set(scene.fog.near, scene.fog.far); ST.worlds.forEach(S => S.step(t, cam)); }
  function budget(){ let tris = 0, draws = 0; ST.worlds.forEach(S => S.group.traverse(m => { if(!m.isMesh && !m.isPoints) return; if(!m.visible) return; draws++; const g = m.geometry, ic = g.isInstancedBufferGeometry ? g.instanceCount : 1;
      if(m.isPoints) return; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * ic; })); return {tris: Math.round(tris), draws}; }
  if(W) W.onPic(lv => setLevel(lv));   /* one per-device level for water, land and these worlds */
  syncSun();
  if(K.LOOK_KIT && K.LOOK_KIT.look) look(K.LOOK_KIT.id);   /* 🎨 ThreeLooks picked before the env kit was made */
  return {sky, space, undersea, caustics, step, setLevel, setLook, look, lineHide, budget, LOOKS, LVL, TIMES, ST, SH}; }
})();
