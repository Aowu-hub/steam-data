
window.DBH = (function(){
'use strict';
const GAP = 40, RAD = 14;
function make(K, P){
const T = K.T, G = K.G, M = K.M, at = P.at;
const H = {W: null, GAP, RAD};
const geo = fn => P.geoOf(fn);
/* ---------- 🏖️ Sunny Beach ---------- */
function beach(I){ const parts = [];
  parts.push([geo(b => { b.add(new T.CylinderGeometry(RAD, RAD + 1.6, 1.2, 40), '#E8C98E', M(0, -0.65, 0)); b.add(new T.CylinderGeometry(RAD - 0.3, RAD, 0.3, 40), '#F6DFAA', M(0, -0.12, 0));
    for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; b.add(G.ico1, '#F1D49A', M(Math.cos(a) * (RAD - 1.2), -0.08, Math.sin(a) * (RAD - 1.2), 0, a, 0, 2.6, 0.32, 1.6)); } }), at(0, 0, 0)]);
  const ring = (n, r, fn) => { for(let i = 0; i < n; i++){ const a = (i + 0.5) / n * Math.PI * 2; fn(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
  /* palms + umbrellas round the edge, kept out of the arena (|x| < 7.5, |z| < 10) and the path (x < -8, |z| < 2.5 / x > 8) */
  const free = (x, z) => !(Math.abs(x - 1) < 7.6 && Math.abs(z) < 10.6) && !(Math.abs(z) < 2.6) && !(z < -2 && Math.abs(x - 1) < 10.5);   /* nothing tall between the chase cam (−z) and the arena */
  ring(11, RAD - 2.2, (x, z, a, i) => { if(free(x, z)) parts.push([P.palmG(2.8 + (i % 3) * 0.5), M(x, 0, z, 0, a * 3, 0.06 * Math.sin(i))]); });
  [[-9, 6], [10.5, 6.5], [-10.5, -7.5]].forEach(([x, z], i) => parts.push([P.umbrellaG(i % 2 ? '#39C6E8' : '#FF5DA2', '#FFFFFF'), at(x, 0, z, i)]));
  ring(16, RAD - 0.9, (x, z, a, i) => { if(free(x, z) && i % 2) parts.push([P.shellG(['#FFB3C7', '#FFD8A8', '#E0C3FF'][i % 3]), at(x, 0, z, a)]); });
  [[-12.2, -2.6], [-12.2, 2.6], [12.2, -2.6], [12.2, 2.6]].forEach(([x, z], i) => parts.push([P.flagG(['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0'][i]), at(x, 0, z, Math.PI / 2)]));
  parts.push([P.archG('#FF5DA2', '#39C6E8'), M(-11.4, 0, 0, 0, Math.PI / 2, 0)]);
  [[-10.5, 7], [9.5, 9.5], [-6, 11]].forEach(([x, z], i) => parts.push([P.rockG('#B9A58A', 0.9 + i * 0.3), at(x, 0, z, i)]));
  [[11.2, -5.2], [11.6, -4.2]].forEach(([x, z], i) => parts.push([P.crateG(), at(x, 0, z, i * 0.6)]));
  return parts; }
/* ---------- 🌋 Volcano Ridge ---------- */
function volcano(I){ const parts = [];
  parts.push([geo(b => { b.add(new T.CylinderGeometry(RAD, RAD + 1.8, 1.3, 36), '#5A4740', M(0, -0.7, 0), 0.04); b.add(new T.CylinderGeometry(RAD - 0.2, RAD, 0.3, 36), '#7A645A', M(0, -0.12, 0), 0.05);
    for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; b.add(G.ico0, '#6B5850', M(Math.cos(a) * (RAD - 1), -0.05, Math.sin(a) * (RAD - 1), 0.3, a, 0, 2.4, 0.5, 1.7), 0.06); }
    /* 🔥 lava cracks (bright, read as glow) */
    [[-11, 7, 0.4], [10, -6, -0.7], [-9.5, -8.5, 1.1], [11.5, 6.5, 2.0]].forEach(([x, z, r]) => { for(let k = 0; k < 4; k++) b.add(G.box, k % 2 ? '#FF8A2E' : '#FFB347', M(x + Math.cos(r) * k * 0.7, 0.04, z + Math.sin(r) * k * 0.7, 0, r + k * 0.5, 0, 0.9, 0.06, 0.18)); });
    /* the cone behind the arena (+z = far side from the chase cam) */
    b.add(new T.CylinderGeometry(1.6, 6.2, 7.5, 14, 3), '#6E5148', M(2, 3.4, 17.5), 0.05); b.add(new T.CylinderGeometry(1.75, 1.6, 0.6, 14), '#4A3A35', M(2, 7.3, 17.5));
    b.add(new T.CylinderGeometry(1.35, 1.35, 0.1, 14), '#FF7A2E', M(2, 7.55, 17.5)); for(let k = 0; k < 5; k++) b.add(G.box, '#FF9A3C', M(2 + Math.cos(k * 1.3) * 2.5, 4.8 - k * 0.6, 15.6 + Math.sin(k) * 0.4, 0.2, k, 0.4, 0.3, 1.8, 0.12));
    b.add(new T.CylinderGeometry(1.4, 4.0, 4.2, 12, 2), '#5F463E', M(-9, 1.8, 15), 0.05); }), at(0, 0, 0)]);
  const free = (x, z) => !(Math.abs(x - 1) < 7.8 && Math.abs(z) < 9.5) && !(Math.abs(z) < 2.6) && !(z < -2 && Math.abs(x - 1) < 10.5);
  for(let i = 0; i < 12; i++){ const a = (i + 0.3) / 12 * Math.PI * 2, x = Math.cos(a) * (RAD - 2.3), z = Math.sin(a) * (RAD - 2.3); if(free(x, z)) parts.push([P.rockG(i % 2 ? '#4E3F3A' : '#6A5148', 0.8 + (i % 3) * 0.4), at(x, 0, z, a)]); }
  [[-12.2, -2.6], [-12.2, 2.6], [12.2, -2.6], [12.2, 2.6]].forEach(([x, z], i) => parts.push([P.flagG(['#FF7A45', '#FFC93C', '#FF5DA2', '#FFE45C'][i]), at(x, 0, z, Math.PI / 2)]));
  parts.push([P.archG('#FF7A45', '#FFC93C'), M(-11.4, 0, 0, 0, Math.PI / 2, 0)]);
  return parts; }
/* ---------- 🌴 Jungle Falls (🤾 Dodge Ball's island) ---------- */
function jungle(I){ const parts = [];
  parts.push([geo(b => { b.add(new T.CylinderGeometry(RAD, RAD + 1.6, 1.2, 40), '#8A6A48', M(0, -0.65, 0)); b.add(new T.CylinderGeometry(RAD - 0.3, RAD, 0.3, 40), '#79BF5E', M(0, -0.12, 0));
    for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; b.add(G.ico1, i % 2 ? '#6FB356' : '#86C96A', M(Math.cos(a) * (RAD - 1.2), -0.05, Math.sin(a) * (RAD - 1.2), 0, a, 0, 2.6, 0.36, 1.6)); }
    /* 🏞️ the falls behind the court (+z): a mossy cliff, a white-blue cascade, a pool */
    b.add(G.box, '#6E7F66', M(1, 3.2, 13.6, 0, 0, 0, 12, 7, 2.4), 0.05); b.add(G.box, '#5E9A4E', M(1, 6.8, 13.6, 0, 0, 0, 12.4, 0.5, 2.8));
    for(let k = 0; k < 7; k++) b.add(G.box, k % 2 ? '#BFEFFF' : '#E8FAFF', M(-1 + k * 0.6, 3.4, 12.25, 0, 0, 0, 0.5, 6.6, 0.12));
    b.add(new T.CylinderGeometry(3.2, 3.2, 0.12, 20), '#3CC4D9', M(0.8, 0.06, 11.4));
    for(let k = 0; k < 6; k++) b.add(G.ico1, '#FFFFFF', M(-0.6 + k * 0.5, 0.25, 11.8, 0, 0, 0, 0.45)); }), at(0, 0, 0)]);
  const free = (x, z) => !(Math.abs(x - 1) < 7.4 && Math.abs(z) < 10.2) && !(Math.abs(z) < 2.6) && !(z < -2 && Math.abs(x - 1) < 10.5) && !(z > 9 && Math.abs(x - 1) < 7);
  for(let i = 0; i < 13; i++){ const a = (i + 0.4) / 13 * Math.PI * 2, x = Math.cos(a) * (RAD - 2.1), z = Math.sin(a) * (RAD - 2.1); if(free(x, z)) parts.push([P.palmG(3.0 + (i % 3) * 0.6), M(x, 0, z, 0, a * 2, 0.05 * Math.sin(i))]); }
  const bush = (c) => geo(b => { for(let k = 0; k < 4; k++) b.add(G.ico1, k % 2 ? c : '#3E9A4C', M(Math.cos(k * 1.7) * 0.35, 0.35 + (k % 2) * 0.15, Math.sin(k * 1.7) * 0.3, 0, 0, 0, 0.75)); b.add(G.ico1, '#FF7AA8', M(0.2, 0.75, 0.2, 0, 0, 0, 0.16)); b.add(G.ico1, '#FFD23F', M(-0.25, 0.65, 0.1, 0, 0, 0, 0.14)); });
  for(let i = 0; i < 16; i++){ const a = i / 16 * Math.PI * 2 + 0.2, r = RAD - 0.9 - (i % 2) * 1.3, x = Math.cos(a) * r, z = Math.sin(a) * r; if(free(x, z)) parts.push([bush(i % 3 ? '#4FB35A' : '#5CC466'), at(x, 0, z, a)]); }
  [[-12.2, -2.6], [-12.2, 2.6], [12.2, -2.6], [12.2, 2.6]].forEach(([x, z], i) => parts.push([P.flagG(['#2EC4B6', '#FFC93C', '#FF5DA2', '#7B5FE0'][i]), at(x, 0, z, Math.PI / 2)]));
  parts.push([P.archG('#2EC4B6', '#FFC93C'), M(-11.4, 0, 0, 0, Math.PI / 2, 0)]);
  [[-10.5, 7], [10.5, 6.5], [11, -6]].forEach(([x, z], i) => parts.push([P.rockG('#8C9A84', 0.9 + i * 0.3), at(x, 0, z, i)]));
  return parts; }
const BUILD = {beach, volcano, jungle};
/* ---------- 🌉 rope bridge between two islands ---------- */
function bridge(a, b){ const parts = [], n = 22, A = a.clone(), B = b.clone(), path = [];
  const pt = t => new T.Vector3(A.x + (B.x - A.x) * t, 0.22 - Math.sin(Math.PI * t) * 0.85, A.z + (B.z - A.z) * t);
  parts.push([geo(bb => { for(let i = 0; i <= n; i++){ const t = i / n, p = pt(t); bb.add(G.box, i % 2 ? '#B07A45' : '#9C6A3A', M(p.x, p.y, p.z, 0, 0, 0, 0.36, 0.1, 1.5)); }
    for(const s of [-0.85, 0.85]){ for(let i = 0; i < n; i++){ const p0 = pt(i / n), p1 = pt((i + 1) / n), mid = p0.clone().add(p1).multiplyScalar(0.5), d = p1.clone().sub(p0), L = d.length();
        bb.add(G.cyl6, '#E8D2A6', M(mid.x, mid.y + 0.75, mid.z + s, 0, 0, Math.atan2(d.y, d.x) - Math.PI / 2, 0.06, L, 0.06)); if(i % 3 === 0) bb.add(G.cyl6, '#E8D2A6', M(p0.x, p0.y + 0.38, p0.z + s, 0, 0, 0, 0.04, 0.75, 0.04)); }
      for(const e of [A, B]) bb.add(G.cyl8, '#8A5A32', M(e.x, 0.8, e.z + s, 0, 0, 0, 0.26, 1.9, 0.26)); } }), at(0, 0, 0)]);
  for(let i = 0; i <= 16; i++) path.push(pt(i / 16).add(new T.Vector3(0, 0.05, 0)));
  return {mesh: P.merge(parts), path}; }

function build(chain){ dispose(); const root = new T.Group(); K.scene.add(root); const W = {root, isl: [], links: [], fx: P.fx(120), t: 0};
  root.add(W.fx.mesh);
  const sea = new T.Mesh(P.geoOf(b => { b.add(new T.CylinderGeometry(1, 1, 0.1, 48), '#38BFD6', M(0, 0, 0)); }), K.TOON);   /* one sea under the whole chain */
  sea.scale.set(GAP * chain.length + 60, 1, 70); sea.position.set(GAP * (chain.length - 1) / 2, -0.42, 0); root.add(sea); W.sea = sea;
  chain.forEach((type, k) => { const c = new T.Vector3(k * GAP, 0, 0), r = new T.Group(); r.position.copy(c); root.add(r);
    const parts = (BUILD[type] || beach)({k, type}); const me = P.merge(parts); r.add(me);
    W.isl.push({k, type, c, root: r, mesh: me, meta: (window.DBE && DBE.ISLANDS[type]) || {}}); });
  for(let k = 0; k + 1 < chain.length; k++){ const a = new T.Vector3(k * GAP + RAD - 0.4, 0, 0), b = new T.Vector3((k + 1) * GAP - RAD + 0.4, 0, 0), L = bridge(a, b); root.add(L.mesh); W.links.push({kind: 'rope', path: L.path, a, b}); }
  H.W = W; return W; }
function local(k, x, y, z){ const I = H.W.isl[k]; return new T.Vector3(I.c.x + x, I.c.y + (y || 0), I.c.z + z); }
function pads(k, pts, col){ const I = H.W.isl[k], parts = pts.map(([x, z], i) => [P.padG(col || ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0'][i % 4], 0.95), at(x, 0, z)]);
  const me = P.merge(parts); I.root.add(me); (I.pads = I.pads || []).push(me); return pts.map(([x, z]) => local(k, x, 0.37, z)); }
/* ---------- 🌅 the day passes ---------- */
const SKY = {dawn: ['#FFB78A', '#FFD9B8', '#FFF2DE'], night: ['#1C2550', '#36407A', '#6C5C96']};
const mix = (a, b, t) => { const A = new T.Color(a), B = new T.Color(b); return '#' + A.lerp(B, t).getHexString(); };
function day(f, type){ const m = (window.DBE && DBE.ISLANDS[type]) || {sky: ['#6FC8F2', '#A8E1FA', '#FFF2D2'], sun: '#FFF1DA'};
  const base = m.sky, dawnT = f < 0.2 ? 1 - f / 0.2 : 0, duskT = f > 0.55 ? Math.min(1, (f - 0.55) / 0.3) : 0, nightT = f > 0.85 ? (f - 0.85) / 0.15 : 0;
  let s = base.map((c, i) => mix(c, SKY.dawn[i], Math.max(dawnT * 0.7, duskT * 0.75))); s = s.map((c, i) => mix(c, SKY.night[i], nightT));
  K.sun.color.set(mix(mix(m.sun, '#FFB070', Math.max(dawnT, duskT) * 0.8), '#9FB0FF', nightT)); K.sun.intensity = 2.35 * (1 - 0.45 * nightT) * (1 - 0.15 * duskT);
  const el = Math.PI * (0.15 + 0.7 * Math.min(1, f / 0.85)); K.sun.position.set(-Math.cos(el) * 12, 4 + Math.sin(el) * 10, 7);
  K.hemi.intensity = 1.25 * (1 - 0.35 * nightT);
  return 'linear-gradient(180deg,' + s[0] + ' 0%,' + s[1] + ' 52%,' + s[2] + ' 100%)'; }
let smokeT = 0;
function tick(t, dt){ const W = H.W; if(!W) return; W.t = t; W.sea.position.y = -0.42 + Math.sin(t * 1.1) * 0.03;
  smokeT -= dt; if(smokeT <= 0){ smokeT = 0.35; W.isl.forEach(I => { if(I.type === 'volcano') W.fx.burst(I.c.x + 2, 7.9, I.c.z + 17.5, ['#8C7F7A', '#A39690', '#6E625D'], 2, {up: 1.6, spread: 0.5, life: 3.2, size: 0.55, g: -0.2, puff: true}); }); }
  W.fx.tick(dt); }
function dispose(){ if(!H.W) return; const W = H.W; K.scene.remove(W.root); W.root.traverse(o => { if(o.isMesh && o.geometry && !Object.values(K.G).includes(o.geometry) && !o.userData.keep) try { o.geometry.dispose(); } catch(e){} }); H.W = null; }
return Object.assign(H, {build, local, pads, day, tick, dispose, bridge}); }
return {make, GAP, RAD};
})();
