
(function(){
'use strict';
function make(K, C){
  const {T, Bld, M} = K, E = window.StackIt3DEngine, KINDS = E.KINDS, cache = {}, PR = window.ThreeProps ? ThreeProps.make(K) : null;
  const SEE = k => { const K0 = KINDS.seesaw, [w, h, d] = K0.s, r = K0.r; return {w, h, d, r, ry: -(h / 2 + r)}; };
  /* 📦 the look: (0, 0, 0) = the balance point (cannon-es spins a body about its origin). No pool (its file didn't load) → a plain wooden box, so the room still plays */
  function geo(k, room){ room = room || 'workshop'; const key = room + ':' + k; if(cache[key]) return cache[key]; let g = null;
    try { if(PR && ThreeProps.has('sb')) g = PR.stack(k, room); } catch(e){ console.warn('stackit3d block', k, e); }
    if(!g){ const s = KINDS[k].s, r = s.length < 3; g = new Bld().surf('auto').add(new T.BoxGeometry(1, 1, 1), '#C8955A', M(0, 0, 0, 0, 0, 0, r ? s[0] * 1.6 : s[0], r ? s[1] || s[0] * 1.6 : s[1], r ? s[0] * 1.6 : s[2])).geo(); }
    return (cache[key] = g); }
  /* ⚙️ physics shapes (cannon-es): boxes where we can (fast), convex prisms for wedges / roofs / hexes, a sphere for the ball */
  const V = (x, y, z) => new C.Vec3(x, y, z);
  function prism(pts2, d){ const n = pts2.length, verts = [], faces = []; pts2.forEach(([x, y]) => verts.push(V(x, y, -d / 2))); pts2.forEach(([x, y]) => verts.push(V(x, y, d / 2)));
    faces.push([...Array(n).keys()].reverse()); faces.push([...Array(n).keys()].map(i => i + n)); for(let i = 0; i < n; i++){ const j = (i + 1) % n; faces.push([i, j, j + n, i + n]); }
    return new C.ConvexPolyhedron({vertices: verts, faces}); }
  function cylY(r0, r1, h, n){ const verts = [], faces = []; for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; verts.push(V(Math.cos(a) * r0, -h / 2, Math.sin(a) * r0)); }
    if(r1 > 0){ for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; verts.push(V(Math.cos(a) * r1, h / 2, Math.sin(a) * r1)); } faces.push([...Array(n).keys()]); faces.push([...Array(n).keys()].map(i => i + n).reverse()); for(let i = 0; i < n; i++){ const j = (i + 1) % n; faces.push([j, i, i + n, j + n]); } }
    else { verts.push(V(0, h / 2, 0)); faces.push([...Array(n).keys()]); for(let i = 0; i < n; i++){ const j = (i + 1) % n; faces.push([j, i, n]); } }
    return new C.ConvexPolyhedron({vertices: verts, faces}); }
  /* c3-st4 a convex hull from rings of points: faces are turned to face outward from the middle (no hand-wound lists) */
  function hull(verts, faces){ const c = verts.reduce((a, v) => a.vadd(v), V(0, 0, 0)).scale(1 / verts.length);
    faces = faces.map(f => { const a = verts[f[0]], b = verts[f[1]], d = verts[f[2]], n = b.vsub(a).cross(d.vsub(a)), m = f.reduce((s, i) => s.vadd(verts[i]), V(0, 0, 0)).scale(1 / f.length); return n.dot(m.vsub(c)) < 0 ? f.slice().reverse() : f; });
    return new C.ConvexPolyhedron({vertices: verts, faces}); }
  function lathe(rings, n){ const verts = [], faces = []; rings.forEach(([r, y]) => { if(r < 1e-3){ verts.push(V(0, y, 0)); return; } for(let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; verts.push(V(Math.cos(a) * r, y, Math.sin(a) * r)); } });
    let o = 0; const idx = rings.map(([r]) => { const s0 = o; o += r < 1e-3 ? 1 : n; return {s0, pt: r < 1e-3}; });
    for(let k = 0; k + 1 < idx.length; k++){ const A = idx[k], B = idx[k + 1]; for(let i = 0; i < n; i++){ const j = (i + 1) % n;
      if(A.pt) faces.push([A.s0, B.s0 + j, B.s0 + i]); else if(B.pt) faces.push([A.s0 + i, A.s0 + j, B.s0]); else faces.push([A.s0 + i, A.s0 + j, B.s0 + j, B.s0 + i]); } }
    if(!idx[0].pt) faces.push([...Array(n).keys()].map(i => idx[0].s0 + i)); const L = idx[idx.length - 1]; if(!L.pt) faces.push([...Array(n).keys()].map(i => L.s0 + i));
    return hull(verts, faces); }
  function shapes(k){ const K0 = KINDS[k], s = K0.s, out = [], box = (x, y, z, ox, oy, oz) => out.push([new C.Box(V(x / 2, y / 2, z / 2)), V(ox || 0, oy || 0, oz || 0)]);
    switch(K0.shape){
      case 'box': box(s[0], s[1], s[2]); break;
      case 'cyl': if(k === 'tyre'){ out.push([cylY(s[0], s[0], s[1], 10), V(0, 0, 0)]); } else out.push([cylY(s[0], s[0], s[1], K0.n), V(0, 0, 0)]); break;
      case 'cone': out.push([cylY(s[0], 0, s[1], 8), V(0, 0, 0)]); break;
      case 'sphere': out.push([new C.Sphere(s[0]), V(0, 0, 0)]); break;
      case 'tri': out.push([prism([[-s[0] / 2, -s[1] / 2], [s[0] / 2, -s[1] / 2], [0, s[1] / 2]], s[2]), V(0, 0, 0)]); break;
      case 'wedge': out.push([prism([[-s[0] / 2, -s[1] / 2], [s[0] / 2, -s[1] / 2], [s[0] / 2, s[1] / 2]], s[2]), V(0, 0, 0)]); break;
      case 'stairs': { const sw = s[0] / 3, sh = s[1] / 3; for(let i = 0; i < 3; i++) box(sw, sh * (i + 1), s[2], -s[0] / 2 + sw * (i + 0.5), -s[1] / 2 + sh * (i + 1) / 2, 0); break; }
      case 'table': box(s[0], 0.1, 0.26, 0, s[1] / 2 - 0.05, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => box(0.07, s[1] - 0.1, 0.07, a * (s[0] / 2 - 0.08), -0.05, c * 0.16)); break;
      case 'arch': box(s[0], 0.14, s[2], 0, s[1] / 2 - 0.07, 0); [-1, 1].forEach(q => box(0.18, s[1] - 0.14, s[2], q * (s[0] / 2 - 0.09), -0.07, 0)); break;
      case 'lblock': box(s[0] / 2, s[1], s[2], -s[0] / 4, 0, 0); box(s[0] / 2, s[1] / 2, s[2], s[0] / 4, -s[1] / 4, 0); break;
      case 'pyr': { const a = s[0] / 2, y0 = -s[1] / 4; out.push([hull([V(-a, y0, -a), V(a, y0, -a), V(a, y0, a), V(-a, y0, a), V(0, y0 + s[1], 0)], [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), V(0, 0, 0)]); break; }
      case 'egg': { const r = s[0], h = s[1], R = []; for(let i = 0; i <= 6; i++){ const y = -h + 2 * h * i / 6, q = Math.sqrt(Math.max(0, 1 - Math.pow(y / h, 2))); R.push([r * q * (1 - 0.1 * y / h), y]); } out.push([lathe(R, 10), V(0, 0, 0)]); break; }
      case 'dome': { const r = s[0], y0 = -3 * r / 8, R = []; for(let i = 0; i <= 4; i++){ const a = i / 4 * Math.PI / 2; R.push([r * Math.cos(a), y0 + r * Math.sin(a)]); } out.push([lathe(R, 10), V(0, 0, 0)]); break; }
      case 'seesaw': { const S = SEE(), P8 = []; for(let i = 0; i < 8; i++){ const a = (i / 8 + 0.25) * Math.PI * 2; P8.push([Math.cos(a) * S.r, Math.sin(a) * S.r]); }
        box(S.w, S.h, S.d); out.push([prism(P8, S.d * 0.9), V(0, S.ry, 0)]); break; }   /* a plank on a roller (along z): balanced above the roller = it tips to one end, like a real seesaw */
      default: box(0.4, 0.4, 0.4); }
    return out; }
  return {geo, shapes};
}
window.StackIt3DBlocks = {version: 'c3-st10', make};
})();
