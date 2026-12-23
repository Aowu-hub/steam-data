
(function(){
'use strict';
if(window.SortopusItems) return;
const VERSION = 'si-4a';
const COLOURS = {red: '#E8453C', orange: '#FF8A2A', yellow: '#FFC928', green: '#3DBE55', blue: '#2F8CFF', purple: '#9A5BE8', pink: '#FF6FAE', white: '#F4F1EA', brown: '#9A6A3C', black: '#3A3633'};
const COL_TH = {red: 'แดง', orange: 'ส้ม', yellow: 'เหลือง', green: 'เขียว', blue: 'น้ำเงิน', purple: 'ม่วง', pink: 'ชมพู', white: 'ขาว', brown: 'น้ำตาล', black: 'ดำ'};
/* ♻️ the 4 real Thai bins (BMA colours): green = food / wet · yellow = recycle · blue = general · red = dangerous */
const BINS = {
  food:    {col: '#2FA84F', dark: '#1D7A37', th: 'ขยะเปียก', en: 'Food scraps'},
  recycle: {col: '#FFC21A', dark: '#C98F00', th: 'ขยะรีไซเคิล', en: 'Recycle'},
  general: {col: '#2F7FE0', dark: '#1D57A8', th: 'ขยะทั่วไป', en: 'General'},
  danger:  {col: '#E23B32', dark: '#A8231D', th: 'ขยะอันตราย', en: 'Dangerous'}};
const SIZE = {s: 0.72, m: 1, l: 1.3};
const DEFS = {}, ORDER = {}, CACHE = new Map();
let K = null, T = null;

function hex(c){ return COLOURS[c] || c; }
function mixHex(a, b, t){ const p = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
/* lighter / darker shade of a colour (for the second tone of one-colour items) */
function shade(c, k){ const C = new T.Color(hex(c)); if(k > 0) C.lerp(new T.Color('#ffffff'), k); else C.multiplyScalar(1 + k); return '#' + C.getHexString(); }

/* 🧱 the small kit every item builder gets: a Bld plus helpers that keep parts low-poly */
/* 🧸 3d-up1 (Aowu 2026-12-23 "rework Sortopus … to new 3DKit model"): every plain part gets soft on its way in, so all items share one hand:
   a box thicker than 4.5 cm gets round edges · a closed cylinder gets a turned edge and enough steps to look round · balls and rings get more steps.
   lv = 2 everything · 1 fewer steps · 0 as drawn (geoFor goes down a step when an item would pass the 3000 △ cap) */
const WOODS = new Set(['#8C6440', '#6B4A2A', '#C98E5A', '#9A6538', '#E7C08E', '#E0A872', '#E0A15A', '#C9965E', '#B98A5A', '#7A5228', '#A9774A', '#B57A48', '#C99A62', '#D9A877', '#A8743F']), CANES = new Set(['#DDAE6E', '#B98448']);
const CAP = 3000;
function kit(lv, clean){ lv = lv == null ? 2 : lv;
  const b = new K.Bld(), M = K.M, cc = new Map();
  const C = c => { c = hex(c); let v = cc.get(c); if(!v){ v = new T.Color(c); cc.set(c, v); } return v; };
  const api = {b, M, T, C, hex, shade,
    add(geo, col, m){ const g0 = geo; [geo, m] = soften(geo, m); if(geo !== g0 && !Object.values(K.G).includes(g0)) api._own.push(g0);
      if(api._auto){ const h = hex(col), w = api._cl ? 'cloth' : WOODS.has(h) ? 'teak' : CANES.has(h) ? 'rattan' : h === '#EFE3C4' || h === '#E9D6A8' ? 'rope' : 'none'; if(w !== api._sf){ b.surf(w); b.finish(w === 'none' ? 'satin' : w === 'teak' ? 'satin' : 'matte'); api._sf = w; } }
      b.add(geo, hex(col), m || null, 0); if(!Object.values(K.G).includes(geo)) api._own.push(geo); if(api._back && m) decal(geo, col, m); return api; },
    /* one colour per face from its centre: fn(x, y, z, faceIndex) → colour */
    /* colours are read in the part's OWN units (before m moves it), so a pattern sticks to the part however it is turned */
    paint(geo, fn, m){ const ng = geo.index ? geo.toNonIndexed() : geo, p = ng.attributes.position.array, cols = [];
      for(let i = 0; i < p.length; i += 9) cols.push(C(fn((p[i] + p[i + 3] + p[i + 6]) / 3, (p[i + 1] + p[i + 4] + p[i + 7]) / 3, (p[i + 2] + p[i + 5] + p[i + 8]) / 3, i / 9)));
      b.paint(ng, f => cols[f], m || null); api._own.push(geo); if(ng !== geo) api._own.push(ng); return api; },
    /* a round rod from point a to point b */
    rod(a, bb, r, col, seg){ const A = new T.Vector3(...a), B = new T.Vector3(...bb), d = B.clone().sub(A), L = d.length(), g = new T.CylinderGeometry(r, r, L, seg || 6);
      const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()), m = new T.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new T.Vector3(1, 1, 1)); return api.add(g, col, m); },
    /* 3d-up1 shapes: round = a box with soft round edges (n = steps on the flat part) · tube = a soft rope / handle through points */
    round(W, H, D, r, n){ if(n === 0.5 || !lv) return api.cut(W, H, D, Math.min(r * 0.8, 0.3 * Math.min(W, H, D))); n = Math.min(n || 2, lv); const g = new T.BoxGeometry(W, H, D, n + 2, n + 2, n + 2), p = g.attributes.position, h = [W / 2, H / 2, D / 2], q = new T.Vector3(), i0 = new T.Vector3(); r = Math.min(r, ...h.map(v => v * 0.98));
      for(let i = 0; i < p.count; i++){ const c = [p.getX(i), p.getY(i), p.getZ(i)].map((v, a) => { const m = Math.round((v + h[a]) / (2 * h[a] / (n + 2))); return m === 0 ? -h[a] : m === n + 2 ? h[a] : -h[a] + r + (m - 1) * (2 * h[a] - 2 * r) / n; }); q.set(...c); i0.set(...c.map((v, a) => Math.max(-h[a] + r, Math.min(h[a] - r, v)))); q.sub(i0); if(q.lengthSq() > 0) q.setLength(r); q.add(i0); p.setXYZ(i, q.x, q.y, q.z); }
      const ng = new T.BufferGeometry(); ng.setIndex(g.index); ng.setAttribute('position', p); ng.setAttribute('uv', g.attributes.uv); ng.computeVertexNormals(); const N = ng.attributes.normal, P2 = p, map = new Map();   /* one normal per corner point, so the edges read soft, not faceted */
      for(let i = 0; i < P2.count; i++){ const k = [P2.getX(i), P2.getY(i), P2.getZ(i)].map(v => Math.round(v * 1e4)).join(); const e = map.get(k) || [0, 0, 0]; e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); map.set(k, e); }
      for(let i = 0; i < P2.count; i++){ const e = map.get([P2.getX(i), P2.getY(i), P2.getZ(i)].map(v => Math.round(v * 1e4)).join()), L = Math.hypot(...e) || 1; N.setXYZ(i, e[0] / L, e[1] / L, e[2] / L); } ng._soft = 1; return ng; },
    /* a box with its 12 edges cut (44 △), the light version of round */
    cut(W, H, D, r){ const x = W / 2, y = H / 2, z = D / 2, V = [], S = [-1, 1]; const quad = (a, b, c, d, n) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], k = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2]; (k > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).forEach(q => q && V.push(...q)); };
      S.forEach(s => { quad([s * x, -y + r, -z + r], [s * x, y - r, -z + r], [s * x, y - r, z - r], [s * x, -y + r, z - r], [s, 0, 0]); quad([-x + r, s * y, -z + r], [x - r, s * y, -z + r], [x - r, s * y, z - r], [-x + r, s * y, z - r], [0, s, 0]); quad([-x + r, -y + r, s * z], [x - r, -y + r, s * z], [x - r, y - r, s * z], [-x + r, y - r, s * z], [0, 0, s]); });
      S.forEach(a => S.forEach(b => { quad([a * x, b * (y - r), -z + r], [a * x, b * (y - r), z - r], [a * (x - r), b * y, z - r], [a * (x - r), b * y, -z + r], [a, b, 0]); quad([a * x, -y + r, b * (z - r)], [a * x, y - r, b * (z - r)], [a * (x - r), y - r, b * z], [a * (x - r), -y + r, b * z], [a, 0, b]); quad([-x + r, a * y, b * (z - r)], [x - r, a * y, b * (z - r)], [x - r, a * (y - r), b * z], [-x + r, a * (y - r), b * z], [0, a, b]);
        S.forEach(c => { const p1 = [a * x, b * (y - r), c * (z - r)], p2 = [a * (x - r), b * y, c * (z - r)], p3 = [a * (x - r), b * (y - r), c * z]; V.push(...(a * b * c > 0 ? [p1, p2, p3] : [p1, p3, p2]).flat()); }); }));
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); g.computeVertexNormals(); g._soft = 1; return g; },
    tube(P, r, col, n, seg, m){ if(!lv){ n = Math.min(n || 10, 10); seg = Math.min(seg || 7, 7); } return api.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(a => new T.Vector3(...a))), n || 10, r, seg || 7, false), col, m); },
    /* 🧼 3d-up1 pens (an item with `clean: 1` starts with surf('none') + a soft shine, never the kit's colour guess): surf(name) · fin(kind) · smooth(geo, fn(x, y, z, nx, ny, nz) → colour, m) = one colour per corner in the part's OWN units */
    surf(n, q){ api._auto = false; b.surf(n || 'none', q); return api; }, fin(k){ api._auto = false; b.finish(k); return api; },
    smooth(geo, fn, m){ const inv = m ? m.clone().invert() : null, v = new T.Vector3(), c = new T.Color(); b.paintV(geo, (x, y, z, nx, ny, nz) => { v.set(x, y, z); if(inv) v.applyMatrix4(inv); return c.set(fn(v.x, v.y, v.z, nx, ny, nz)); }, m || null); api._own.push(geo); return api; },
    shape(pts){ const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); return s; },
    extrude(s, depth, bevel){ const g = new T.ExtrudeGeometry(s, {depth, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: lv > 1 ? 2 : 1, curveSegments: 8}); g.translate(0, 0, -depth / 2); return g; },
    lathe(pts, seg){ return new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), lv > 1 ? Math.max(seg || 10, 18) : lv ? seg || 10 : Math.min(seg || 10, 16)); },
    /* 👕 si-2a cloth: a soft slab from an outline (x, y in own units), rounded edges · o = {col, depth, bevel, m, pattern, second, rows: {y0, h}, bandFn(i) → colour, dotGap, dotR}
       stripes = thin flat band prints (clipped from the outline) on front + back of one slab → crisp straight stripe edges, never a per-face zigzag · dots = small flat buttons on the front */
    cloth(P, o){ o = o || {}; P = softP(P); api._cl = true; if(!api._auto) b.surf('cloth'), b.finish('matte'); const bev = o.bevel == null ? 0.04 : o.bevel, sz = bev * 0.8, dep = o.depth == null ? 0.07 : o.depth;
      const ex = pts => { const g = new T.ExtrudeGeometry(api.shape(pts), {depth: dep, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: sz, bevelSegments: lv > 1 ? 3 : 2, curveSegments: 6}); g.translate(0, 0, -dep / 2); return calmCaps(g, pts, dep / 2 + bev); };
      const ys = P.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys);
      api.add(ex(P), o.col, o.m);   /* 🧵 si-3e: ONE soft slab, bands = thin flat prints on its front AND back → a stripe reads as print, not stacked slabs, even big in the look-closer view */
      if((o.pattern === 'stripes' && o.second) || o.bandFn){ const h = (o.rows && o.rows.h) || (hi - lo) / 8, zf = dep / 2 + bev, pd = 0.012; let y = (o.rows && o.rows.y0 != null) ? o.rows.y0 : lo, i = 0; while(y > lo + 1e-6) y -= h;
        for(; y < hi - 1e-6; y += h, i++){ const a = Math.max(y, lo), b = Math.min(y + h, hi); if(b - a < 1e-4) continue; const c = o.bandFn ? o.bandFn(i, a, b) : (i % 2 ? o.second : o.col); if(c === o.col) continue;
          const pc = clipBand(P, a, b); if(pc.length < 3 || polyArea(pc) < 1e-4) continue;
          for(const sd of [1, -1]){ const g = new T.ExtrudeGeometry(api.shape(pc), {depth: pd, bevelEnabled: false, curveSegments: 6}); g.translate(0, 0, sd > 0 ? zf - 0.004 : -zf - pd + 0.004); api.add(g, c, o.m); } } }
      if(o.pattern === 'check' && o.second){ const h = ((o.rows && o.rows.h) || (hi - lo) / 8) * 2, w = h * 0.5, zf = dep / 2 + bev, pd = 0.01, xs = P.map(p => p[0]), xl = Math.min(...xs), xh = Math.max(...xs);
        /* 🟥 sort-b4g check (gingham): thin flat bands across + down on the front AND back of one slab · 1 band = half a cell, 0.42 of the way base→second · where they cross = 0.82 · the trait colour still owns ¼ of the cloth + tints the rest */
        const band = mixHex(hex(o.col), hex(o.second), 0.42), cross = mixHex(hex(o.col), hex(o.second), 0.82), y00 = (o.rows && o.rows.y0 != null) ? o.rows.y0 : lo, x00 = -h / 4;
        const ys = [], xsB = []; for(let y = y00 - Math.ceil((y00 - lo) / h) * h; y < hi; y += h) ys.push([y, y + w]); for(let x = x00 - Math.ceil((x00 - xl) / h) * h; x < xh; x += h) xsB.push([x, x + w]);
        const flat = (pc, c, z) => { if(pc.length < 3 || polyArea(pc) < 1e-4) return; for(const sd of [1, -1]){ const g = new T.ShapeGeometry(api.shape(sd > 0 ? pc : pc.map(p => [-p[0], p[1]])), 2); if(sd < 0) g.rotateY(Math.PI); g.translate(0, 0, sd * (zf + 0.002 + z)); api.add(g, c, o.m); } };   /* flat prints (2 △ a square, not 12) → the △ cap holds */
        ys.forEach(([a, b]) => flat(clipRect(P, null, null, a, b), band, 0)); xsB.forEach(([a, b]) => flat(clipRect(P, a, b, null, null), band, 0.003));
        ys.forEach(([a, b]) => xsB.forEach(([c, d]) => flat(clipRect(P, c, d, a, b), cross, 0.006))); }
      if(o.pattern === 'dots' && o.second){ const gap = o.dotGap || 0.2, r = o.dotR || 0.045, xs = P.map(p => p[0]); let row = 0;
        for(let y = lo + gap * 0.6; y < hi - gap * 0.3; y += gap * 0.87, row++) for(let x = Math.min(...xs) + (row % 2 ? gap : gap / 2); x < Math.max(...xs); x += gap)
          if(inPoly(P, x, y) && edgeDist(P, x, y) > r * 1.6) for(const zz of [1]) api.add(new T.SphereGeometry(r, 8, 3), o.second, (o.m ? o.m.clone() : new T.Matrix4()).multiply(M(x, y, zz * (dep / 2 + bev * 0.9), 0, 0, 0, 1, 1, 0.3))); }
      return api; },
    /* 🩹 a flat patch ON the cloth front (pocket · print · trim · cuff band): a thin slab of an outline at z (the cloth front) · o = {z, d, m} */
    patch(P, col, o){ o = o || {}; if(!P || P.length < 3 || polyArea(P) < 1e-4) return api; const g = new T.ExtrudeGeometry(api.shape(P), {depth: o.d || 0.016, bevelEnabled: false, curveSegments: 8}); g.translate(0, 0, (o.z == null ? 0.085 : o.z) - 0.004); return api.add(g, col, o.m); },
    _own: [], _back: 0, _auto: clean !== false, _cl: false, _sf: null};
  if(api._auto){ b.surf('none'); b.finish('satin'); api._sf = 'none'; }
  const _s = new T.Vector3(), _p = new T.Vector3(), _q = new T.Quaternion();
  function soften(geo, m){ if(!lv && geo.type === 'SphereGeometry' && geo.parameters && geo.parameters.widthSegments > 12){ const P = geo.parameters, g = new T.SphereGeometry(P.radius, 12, Math.min(P.heightSegments, 8), P.phiStart, P.phiLength, P.thetaStart, P.thetaLength); return [g, m]; } if(!lv || geo._soft || !geo.parameters) return [geo, m]; const P = geo.parameters, ty = geo.type;
    let sx = 1, sy = 1, sz = 1; if(m){ m.decompose(_p, _q, _s); sx = _s.x; sy = _s.y; sz = _s.z; if(sx <= 0 || sy <= 0 || sz <= 0 || m.determinant() <= 0) return [geo, m]; }
    if(ty === 'BoxGeometry'){ const W = P.width * sx, H = P.height * sy, D = P.depth * sz, lo = Math.min(W, H, D), hi = Math.max(W, H, D); if(lo < 0.045 || hi < 0.1) return [geo, m];
      const g = api.round(W, H, D, Math.min(0.24 * lo, 0.04), lv > 1 ? 1 : 0.5); return [g, m ? new T.Matrix4().compose(_p, _q, new T.Vector3(1, 1, 1)) : m]; }
    if(ty === 'CylinderGeometry'){ const a = P.radiusTop, c = P.radiusBottom, h = P.height, R = Math.max(a, c) * Math.max(sx, sz), n0 = P.radialSegments; if(n0 < 8 || P.openEnded || P.heightSegments > 1 || (P.thetaLength != null && P.thetaLength < 6.28) || Object.values(K.G).includes(geo)) return [geo, m];
      const n = Math.max(n0, lv > 1 ? (R > 0.2 ? 24 : R > 0.09 ? 18 : 12) : (R > 0.2 ? 18 : 12)); if(R < 0.045 || h * sy < 0.035){ if(n === n0) return [geo, m]; const g = new T.CylinderGeometry(a, c, h, n, 1); g._soft = 1; return [g, m]; }
      const e = Math.min(0.022, h * 0.25), pt = []; if(c > e){ pt.push([0, -h / 2], [c - e, -h / 2]); } else pt.push([0, -h / 2]); pt.push([c + (a - c) * e / h, -h / 2 + e], [a + (c - a) * e / h, h / 2 - e]); if(a > e) pt.push([a - e, h / 2]); pt.push([0, h / 2]);
      const g = new T.LatheGeometry(pt.map(q => new T.Vector2(Math.max(0, q[0]), q[1])), n); g._soft = 1; return [g, m]; }
    if(ty === 'SphereGeometry' && lv > 1){ const R = P.radius * Math.max(sx, sy, sz), w = Math.max(P.widthSegments, R > 0.2 ? 20 : R > 0.08 ? 14 : 8), h = Math.max(P.heightSegments, Math.round((R > 0.2 ? 14 : R > 0.08 ? 10 : 6) * (P.thetaLength || Math.PI) / Math.PI)); if(w === P.widthSegments && h === P.heightSegments) return [geo, m];
      const g = new T.SphereGeometry(P.radius, w, h, P.phiStart, P.phiLength, P.thetaStart, P.thetaLength); g._soft = 1; return [g, m]; }
    if(ty === 'TorusGeometry' && lv > 1){ const R = P.radius * Math.max(sx, sy), w = Math.max(P.tubularSegments, Math.round((R > 0.2 ? 28 : R > 0.08 ? 18 : 12) * P.arc / (Math.PI * 2))), n = Math.max(P.radialSegments, P.tube * sx > 0.03 ? 8 : 6); if(w === P.tubularSegments && n === P.radialSegments) return [geo, m];
      const g = new T.TorusGeometry(P.radius, P.tube, n, w, P.arc); g._soft = 1; return [g, m]; }
    if(ty === 'CapsuleGeometry' && lv > 1 && P.radialSegments < 12 && P.radius * sx > 0.05){ const g = new T.CapsuleGeometry(P.radius, P.height != null ? P.height : P.length, 4, 12); g._soft = 1; return [g, m]; }
    return [geo, m]; }
  /* 🔄 si-3c (Aowu 11:55 "turn around in 3D"): an item with def.back = 2 | 4 repeats its thin FRONT decals (labels · stencils · prints: a part < 0.07 deep whose centre sits in front, z > 0.05)
     on the back (2) or on all 4 sides (4), so a turned item still reads at a glance · only opt-in items, so clothes keep plain backs */
  const _bb = new T.Box3(), _c = new T.Vector3();
  function decal(geo, col, m){ if(!geo.boundingBox) geo.computeBoundingBox(); _bb.copy(geo.boundingBox).applyMatrix4(m); _bb.getCenter(_c);
    if(_bb.max.z - _bb.min.z > 0.07 || _c.z < 0.05 || Math.abs(_c.z) < Math.abs(_c.x)) return;
    for(let i = 1; i < 4; i++){ if(api._back === 2 && i !== 2) continue; b.add(geo, hex(col), new T.Matrix4().makeRotationY(i * Math.PI / 2).multiply(m), 0); } }
  return api; }

/* stripes / dots on any round part (a cylinder / lathe / sphere): rows + sectors follow the part's OWN segments, so both triangles of a quad always
   get the same colour (a band edge inside a row = a zigzag). rows = {y0, h} (first row bottom + row height) · seg = radial segments */
function patternFn(pattern, base, second, rows, seg){ const row = y => Math.floor((y - rows.y0) / rows.h + 1e-4), sec = (x, z) => Math.floor((Math.atan2(z, x) + Math.PI) / (Math.PI * 2 / seg) + 1e-4);
  if(pattern === 'stripes') return (x, y) => row(y) % 2 ? second : base;
  if(pattern === 'check') return (x, y, z) => (row(y) + sec(x, z)) % 2 ? second : base;
  if(pattern === 'dots') return (x, y, z) => (row(y) % 2 && sec(x, z) % 2 === 0) ? second : base;
  return () => base; }

/* polygon helpers (cloth): clip an outline to a horizontal band (Sutherland–Hodgman) · area · point inside · distance to the edge */
/* the flat front + back of a cloth slab get a narrow rim of their own: without it the soft edge light ran across whole long triangles (a dark wedge on the jeans) */
function calmCaps(g, P, zf){ if(polyArea(P) < 0.02) return g; let A = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; A += p[0] * q[1] - q[0] * p[1]; }); const s = A > 0 ? 1 : -1, n = P.length, d = 0.028;
  const I = P.map((p, i) => { const a = P[(i + n - 1) % n], c = P[(i + 1) % n], la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lc = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1, n1 = [-(p[1] - a[1]) / la * s, (p[0] - a[0]) / la * s], n2 = [-(c[1] - p[1]) / lc * s, (c[0] - p[0]) / lc * s], k = Math.max(0.5, 1 + n1[0] * n2[0] + n1[1] * n2[1]); return [p[0] + (n1[0] + n2[0]) / k * d, p[1] + (n1[1] + n2[1]) / k * d]; });
  if(polyArea(I) < polyArea(P) * 0.4 || I.some(p => !inPoly(P, p[0], p[1]))) return g;
  const src = (g.index ? g.toNonIndexed() : g).attributes.position.array, V = []; for(let i = 0; i < src.length; i += 9) if(!(Math.abs(Math.abs(src[i + 2]) - zf) < 1e-4 && Math.abs(src[i + 2] - src[i + 5]) < 1e-5 && Math.abs(src[i + 2] - src[i + 8]) < 1e-5)) for(let j = 0; j < 9; j++) V.push(src[i + j]);
  const T3 = (a, b, c) => { [1, -1].forEach(q => { const o = (q > 0) === (s > 0) ? [a, b, c] : [a, c, b]; o.forEach(p => V.push(p[0], p[1], q * zf)); }); };
  for(let i = 0; i < n; i++){ const j = (i + 1) % n; T3(P[i], P[j], I[j]); T3(P[i], I[j], I[i]); }
  T.ShapeUtils.triangulateShape(I.map(p => new T.Vector2(p[0], p[1])), []).forEach(t => { const [a, b, c] = t.map(i => I[i]), w = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); (w > 0) === (s > 0) ? T3(a, b, c) : T3(a, c, b); });
  g.dispose(); const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(V, 3)); o.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(V.length / 3 * 2), 2)); o.computeVertexNormals(); return o; }
/* an outline with its sharp corners rounded off a little (cloth never has points) */
function softP(P){ if(P.length > 40) return P; const out = []; P.forEach((p, i) => { const a = P[(i + P.length - 1) % P.length], c = P[(i + 1) % P.length], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lc = Math.hypot(c[0] - p[0], c[1] - p[1]), dot = ((a[0] - p[0]) * (c[0] - p[0]) + (a[1] - p[1]) * (c[1] - p[1])) / (la * lc || 1); if(dot < -0.93){ out.push(p); return; }
  const ra = Math.min(0.035, la * 0.3) / (la || 1), rc = Math.min(0.035, lc * 0.3) / (lc || 1), A = [p[0] + (a[0] - p[0]) * ra, p[1] + (a[1] - p[1]) * ra], B = [p[0] + (c[0] - p[0]) * rc, p[1] + (c[1] - p[1]) * rc]; out.push(A, [(A[0] + B[0] + 2 * p[0]) / 4, (A[1] + B[1] + 2 * p[1]) / 4], B); }); return out; }
function clipHalf(P, nx, ny, c){ const out = [], f = p => p[0] * nx + p[1] * ny - c;   /* keep nx·x + ny·y ≥ c */
  for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b); if(fa >= 0) out.push(a); if((fa >= 0) !== (fb >= 0)){ const u = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } return out; }
function clipRect(P, x0, x1, y0, y1){ let R = P; if(x0 != null) R = clipHalf(R, 1, 0, x0); if(x1 != null) R = clipHalf(R, -1, 0, -x1); if(y0 != null) R = clipHalf(R, 0, 1, y0); if(y1 != null) R = clipHalf(R, 0, -1, -y1); return dedupe(R); }
function dedupe(R){ return R.filter((p, i) => { const q = R[(i + 1) % R.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-5; }); }
function clipBand(P, y0, y1){
  const R = clipHalf(clipHalf(P, 0, 1, y0), 0, -1, -y1); return R.filter((p, i) => { const q = R[(i + 1) % R.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-5; }); }   /* no repeated points (a bevel on one = NaN) */
function polyArea(P){ let a = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return Math.abs(a / 2); }
function inPoly(P, x, y){ let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++){ const a = P[i], b = P[j]; if((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function edgeDist(P, x, y){ let d = 1e9; for(let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)); d = Math.min(d, Math.hypot(a[0] + u * dx - x, a[1] + u * dy - y)); } return d; }
function M(){ return K.M.apply(null, arguments); }

function add(world, defs){ ORDER[world] = ORDER[world] || []; Object.keys(defs).forEach(id => { if(DEFS[id] && DEFS[id].world !== world){ console.warn('SortopusItems: id ' + id + ' is taken by ' + DEFS[id].world); return; }   /* ids are unique across worlds (si-2c) */
  if(!DEFS[id]) ORDER[world].push(id); DEFS[id] = Object.assign({world}, defs[id]); }); return api; }
/* 📇 si-3d (Aowu 12:08 "click → expand the model + some written detail"): one short kid fact per item for the inspect card · facts({id: [th, en]}) fills only items that have none */
function facts(map){ Object.keys(map).forEach(id => { const d = DEFS[id]; if(d && !d.fact) d.fact = {th: map[id][0], en: map[id][1]}; }); return api; }
function traitsOf(id, t){ const d = DEFS[id]; return Object.assign({size: 'm', pattern: 'plain'}, d.traits || {}, t || {}); }
function card(id){ const d = DEFS[id]; if(!d) return null; return {id, world: d.world, en: d.name.en, th: d.name.th, name: d.name, traits: traitsOf(id), fact: d.fact || null}; }
function ids(world){ return world ? (ORDER[world] || []).slice() : Object.keys(ORDER).reduce((a, w) => a.concat(ORDER[w]), []); }
function list(world){ return ids(world).map(card); }   /* the engine's item rows: [{id, en, th, traits: {colour, shape, trash, kind, pair, size, pattern}, fact}] */

/* the geometry for one id + traits (cached: the same key never builds twice) */
function geoFor(id, t){ const key = id + '|' + t.colour + '|' + t.pattern + '|' + (t.side || '') + '|' + (t.shape || '');   /* si-3a: + shape (🚀 crates wear their port's shape) */
  let g = CACHE.get(key); if(g) return g;
  const d = DEFS[id]; let k; for(let lv = 2; lv >= 0; lv--){ k = kit(lv); k._back = d.back || 0; d.build(k, t); g = k.b.geo(); k._own.forEach(x => { try { x.dispose(); } catch(e){} }); if((g.index ? g.index.count : g.attributes.position.count) / 3 <= CAP || !lv) break; g.dispose(); }
  g.computeBoundingBox(); const bb = g.boundingBox, c = new T.Vector3(); bb.getCenter(c);
  const span = Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z) || 1, s = 1 / span;   /* size m = fits a 1 m box */
  g.applyMatrix4(new T.Matrix4().makeScale(s, s, s).multiply(new T.Matrix4().makeTranslation(-c.x, -bb.min.y, -c.z)));
  g.computeBoundingBox(); g.computeBoundingSphere(); CACHE.set(key, g); return g; }

function make(id, traits){ if(!K) throw new Error('SortopusItems.use(K) first'); const d = DEFS[id]; if(!d) throw new Error('SortopusItems: no item ' + id);
  const t = traitsOf(id, traits), geo = geoFor(id, t), mesh = new T.Mesh(geo, K.TOON), line = new T.Mesh(geo, inkMats().thin);
  line.name = 'ink'; mesh.add(line); mesh.name = 'item:' + id;
  const g = new T.Group(); g.add(mesh); const s = SIZE[t.size] || 1; mesh.scale.setScalar(s);
  const bb = geo.boundingBox, h = (bb.max.y - bb.min.y) * s, r = Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) * s / 2;
  g.userData.item = {id, world: d.world, traits: t, h, r: Math.max(r, h / 2), line}; return g; }

/* ✏️ si-1b (Aowu 09:13 "lower thickness line of the outline, a selection has a bit thicker line"): items draw their OWN thin ink (× INK_THIN of the kit line,
   follows the kit's pixel-ratio width every frame) · select(g, true) swaps in a thicker gold line (× INK_SEL), select(g, false) = back to thin.
   Own clones of the kit's px-constant outline program (K.OUT) — the kit's inkApply leaves them alone, so the game decides which item is selected. */
const INK_THIN = 0.55, INK_SEL = 1.6;
/* 🎯 si-1c (Aowu 09:16 "selection color vs background"): the selection line colour is picked per world AGAINST its ground — gold vanished on sand.
   sea (sand + sea-glass teal) → hot pink · the later worlds get theirs when they are built (each checked on its own ground) */
const SEL_COL = {sea: '#FF2E93', laundry: '#FF2E93', market: '#7B3CFF', toys: '#00D2F0', home: '#1F9BFF', space: '#FFE14A', _: '#FF2E93'};   /* si-3a: toys cyan vs warm floor + night blue · home bright blue vs warm wood floor + cream walls (pink read like the pink dresser) · space yellow vs dark steel */
let INKM = null;
function inkMats(){ if(INKM) return INKM; const O = K.OUT, U = K.OUTU;
  const mk = (k, col) => { const m = O.clone(); m.uniforms = Object.assign({}, O.uniforms, {uW: {get value(){ return U.uW.value * k; }, set value(v){}}}, col ? {uCol: {value: new T.Color(col)}} : {}); m.fog = O.fog; return m; };
  INKM = {thin: mk(INK_THIN), sel: {}, mk}; return INKM; }
function selMat(world){ const I = inkMats(), c = SEL_COL[world] || SEL_COL._; return I.sel[c] || (I.sel[c] = I.mk(INK_SEL, c)); }
function select(g, on){ const it = g && (g.userData.item || g.userData.target); if(!it) return g; const m = on ? selMat(it.world) : inkMats().thin; (it.lines || [it.line]).forEach(l => { l.material = m; }); it.selected = !!on; return g; }

function use(k){ K = k; T = k.T0 || k.T; return api; }
function dispose(){ CACHE.forEach(g => g.dispose()); CACHE.clear(); if(INKM){ INKM.thin.dispose(); Object.values(INKM.sel).forEach(m => m.dispose()); INKM = null; } TGT.forEach(x => x.dispose()); TGT.clear(); LIVE.clear(); }

/* 🗑️ si-1c (Aowu 09:16 "can the trash be 3D too"): the 4 Thai bins as 3D targets, dressed by the 🌊 Tide Pool Shop's origin
   (old cargo-crate shop by the sea): a REAL Thai bin shape (tapered body, lid, the bin's own colour) standing on a driftwood plank, a sea rope tied round it,
   and the round white badge Sortopus painted on the front = the same picture as the 2D sticker. The lid is hinged open (a mouth that says "drop here").
   SortopusItems.target('trash', 'recycle') → Group (~1.15 tall, on y = 0, faces +z) · userData.target = {kind, value, world, h, r, lid, mouth, line}
   lid = the hinge joint (driven by hover / gulp / tick below — don't set it yourself) · mouth = the drop point (local V3) · select(g, on) works on targets too. */
const TGT = new Map();
function badgeTex(kind, name){ const key = 'badge:' + kind + ':' + name; let t = TGT.get(key); if(t) return t;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.scale(2.56, 2.56); g.lineJoin = g.lineCap = 'round';
  g.beginPath(); g.arc(50, 50, 46, 0, 7); g.fillStyle = '#FFFDF6'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#2A2430'; g.stroke();
  g.save(); if(kind === 'trash'){ g.translate(50, 50); g.scale(2.05, 2.05); g.translate(-50, -59); if(BINPIC[name]) BINPIC[name](g); } else { g.translate(50, 50); g.scale(0.92, 0.92); g.translate(-50, -50); const f = PIC[kind + ':' + name]; f && f(g); } g.restore();
  t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; TGT.set(key, t); return t; }
/* 🎯 si-2a other targets: parts register them — SortopusItems.addTarget(kind, (value, o, TK) → Group with userData.target = {h, r, mouth, spots?, body, lines, …})
   TK = {kit, solid(k) → Mesh + own ink, badge(kind, value, r) → round picture disc, M} · the core fills kind · value · world · the hover / gulp springs (no lid = the body leans + hops; t.onTick(t, a, hop) moves its own parts) */
const TDEF = {};
function addTarget(kind, fn){ TDEF[kind] = fn; return api; }
function solid(k){ const geo = k.b.geo(); k._own.forEach(x => { try { x.dispose(); } catch(e){} }); const m = new T.Mesh(geo, K.TOON), line = new T.Mesh(geo, inkMats().thin); line.name = 'ink'; m.add(line); m.userData.line = line; return m; }
function badge(kind, value, r){ const m = new T.Mesh(new T.CircleGeometry(r || 0.2, 28), new T.MeshBasicMaterial({map: badgeTex(kind, value), transparent: true, fog: false})); m.renderOrder = 2; return m; }
const TK = {kit: lv => kit(lv), solid, badge, M: (...a) => M(...a)};
function target(kind, value, o){ if(!K) throw new Error('SortopusItems.use(K) first'); if(kind === 'bin') kind = 'trash'; o = o || {};
  const tf = TDEF[kind + '@' + (o.world || '')] || TDEF[kind];   /* si-3a: a world may dress a shared kind its own way: addTarget('lineup@toys', …) */
  if(kind !== 'trash' && tf){ const g = tf(value, o, TK), t = g.userData.target; g.name = 'target:' + kind + ':' + value;
    Object.assign(t, {kind, value, world: o.world || t.world || 'sea', st: 'shut', a: 0, v: 0, gulp: null, lid: null}); t.body = t.body || g.children[0]; t.lines = t.lines || [t.body.userData.line]; t.line = t.lines[0];
    g.traverse(m => { if(m.isMesh) m.userData.target = g; }); LIVE.add(g); return g; }
  const B = BINS[value]; if(kind !== 'trash' || !B) throw new Error('SortopusItems.target: no ' + kind + ':' + value);
  const k = kit(), M = K.M, wood = '#B98A5A', rope = '#E9D6A8';
  k.add(new T.BoxGeometry(1.05, 0.1, 0.8, 3, 1, 2), wood, M(0, 0.05, 0));   /* driftwood plank */
  [-0.3, 0, 0.3].forEach(x => k.add(new T.BoxGeometry(0.02, 0.012, 0.78), '#8C6440', M(x + 0.15, 0.104, 0)));   /* plank seams */
  k.add(k.lathe([[0, 0.1], [0.34, 0.1], [0.37, 0.14], [0.45, 0.92], [0.47, 0.95]], 20), B.col);   /* tapered bin body, open top */
  k.add(k.lathe([[0.455, 0.95], [0.43, 0.92], [0.35, 0.3]], 20), B.dark); k.add(new T.CylinderGeometry(0.39, 0.39, 0.01, 20), B.dark, M(0, 0.32, 0));   /* the inside wall (faces in) + floor = a dark open mouth */
  k.add(new T.TorusGeometry(0.44, 0.025, 6, 24), B.dark, M(0, 0.9, 0, Math.PI / 2));   /* top lip */
  k.add(new T.TorusGeometry(0.4, 0.022, 5, 22), rope, M(0, 0.55, 0, Math.PI / 2, 0, 0, 1, 1, 1));   /* sea rope tied round */
  k.add(new T.SphereGeometry(0.05, 6, 5), rope, M(0.33, 0.52, 0.25));   /* the knot */
  [-1, 1].forEach(s => k.add(new T.BoxGeometry(0.08, 0.06, 0.16), B.dark, M(s * 0.46, 0.8, 0)));   /* side handles */
  const geo = k.b.geo(); k._own.forEach(x => { try { x.dispose(); } catch(e){} });
  const body = new T.Mesh(geo, K.TOON), line = new T.Mesh(geo, inkMats().thin); body.add(line);
  const lk = kit(); lk.add(new T.CylinderGeometry(0.5, 0.5, 0.07, 22), B.col, M(0, 0, 0.47)); lk.add(new T.BoxGeometry(0.22, 0.06, 0.08), B.dark, M(0, 0.05, 0.86));   /* lid + front grip */
  const lgeo = lk.b.geo(); lk._own.forEach(x => { try { x.dispose(); } catch(e){} });
  const lidM = new T.Mesh(lgeo, K.TOON); lidM.add(new T.Mesh(lgeo, inkMats().thin));
  const under = new T.Mesh(new T.CircleGeometry(0.47, 22), new T.MeshBasicMaterial({color: new T.Color(shade(B.col, -0.12)), fog: false}));   /* an open lid faces away from the sun: its underside is flat-lit in the bin's colour, never a dark hole */
  under.rotation.x = Math.PI / 2; under.position.set(0, -0.037, 0.47); lidM.add(under);
  const lid = new T.Group(); lid.position.set(0, 0.96, -0.47); lid.rotation.x = LID.shut; lid.add(lidM);   /* hinged at the back, shut at rest */
  const badge = new T.Mesh(new T.CircleGeometry(0.21, 28), new T.MeshBasicMaterial({map: badgeTex(kind, value), transparent: true, fog: false}));
  badge.position.set(0, 0.56, 0.445); badge.rotation.x = 0.1; badge.renderOrder = 2;   /* on the sloped front, just in front of the body */
  const g = new T.Group(); g.add(body, lid, badge); g.name = 'target:' + kind + ':' + value;
  g.userData.target = {kind, value, world: o.world || 'sea', h: 1.15, r: 0.55, lid, mouth: new T.Vector3(0, 1.05, 0), line, en: B.en, th: B.th, st: 'shut', a: LID.shut, v: 0, gulp: null};
  [body, lidM, badge].forEach(m => m.userData.target = g); LIVE.add(g); return g; }

/* 🗑️ si-1d (Aowu 09:21 "open and close on drag drop too"): the lid follows the drag, spring-driven (soft, never snaps)
   hover(g, true)  an item is dragged near → the lid swings open + a small wobble ("I'm ready")   · hover(g, false) → swings shut again
   gulp(g, onIn, onEnd)  on a right drop, 4 beats: ① lid flies wide (0–0.12 s) ② item falls in → onIn() (0.16 s: the scene hides the item, sound + ✨)
                         ③ lid SLAMS shut (0.28 s) ④ bin hops + squash, settles (0.28–0.6 s) → onEnd()
   tick(dt)  once per frame for every live target (cheap: a few numbers each) · a wrong drop never touches the lid (the item floats back, the 🐙 scene's job) */
const LID = {shut: 0, open: -1.15, wide: -1.75}, LIVE = new Set();
function hover(g, on){ const t = g && g.userData.target; if(!t || t.gulp) return g; if(on && t.st !== 'open') t.v -= 4; t.st = on ? 'open' : 'shut'; return g; }
function gulp(g, onIn, onEnd){ const t = g && g.userData.target; if(!t) return g; t.gulp = {t: 0, onIn, onEnd, inDone: false}; return g; }
function tick(dt){ dt = Math.min(dt || 0.016, 0.05);
  LIVE.forEach(g => { const t = g.userData.target; if(!g.parent && !t.gulp){ return; }
    if(!t.lid){ let goal = t.st === 'open' ? 1 : 0, hop = 0;   /* no lid: the body leans in on hover · gulp = take it (0.1 s onIn) → hop + squash → settle (0.45 s) */
      if(t.gulp){ const q = t.gulp; q.t += dt; goal = q.t < 0.12 ? 1.3 : 0; if(q.t >= 0.1 && !q.inDone){ q.inDone = true; q.onIn && q.onIn(g); }
        if(q.t >= 0.12 && q.t < 0.45){ const u = (q.t - 0.12) / 0.33; hop = Math.sin(u * Math.PI) * (1 - u); }
        if(q.t >= 0.45){ t.gulp = null; t.st = 'shut'; q.onEnd && q.onEnd(g); } }
      t.v += ((goal - t.a) * 120 - t.v * 13) * dt; t.a += t.v * dt;
      const w = t.st === 'open' && !t.gulp ? Math.sin(performance.now() / 140) * 0.012 : 0;
      t.body.scale.set(1 + 0.05 * hop, 1 - 0.09 * hop + 0.025 * t.a, 1 + 0.05 * hop); t.body.rotation.z = w; t.onTick && t.onTick(t, t.a, hop, dt); return; }
    let goal = LID[t.st], body = 0;
    if(t.gulp){ const q = t.gulp; q.t += dt;
      goal = q.t < 0.28 ? LID.wide : LID.shut;
      if(q.t >= 0.16 && !q.inDone){ q.inDone = true; q.onIn && q.onIn(g); }
      if(q.t >= 0.28 && q.t < 0.6){ const u = (q.t - 0.28) / 0.32; body = Math.sin(u * Math.PI) * (1 - u); }   /* hop + squash after the slam */
      if(q.t >= 0.28 && !q.slam){ q.slam = true; t.v += 9; }
      if(q.t >= 0.6){ t.gulp = null; t.st = 'shut'; q.onEnd && q.onEnd(g); } }
    const k = t.gulp ? 260 : 90, damp = t.gulp ? 16 : 11;   /* spring: stiffer during the gulp */
    t.v += ((goal - t.a) * k - t.v * damp) * dt; t.a += t.v * dt; if(t.a > 0.04){ t.a = 0.04; t.v = -t.v * 0.35; }   /* the lid bounces on the rim */
    if(t.st === 'open' && !t.gulp) t.a += Math.sin(performance.now() / 120) * 0.004;   /* tiny "ready" wobble */
    t.lid.rotation.x = t.a; const sy = 1 - 0.1 * body * (body > 0 ? 1 : 0); g.children[0].scale.set(1 + 0.06 * body, sy, 1 + 0.06 * body); g.children[0].position.y = 0.06 * body; t.lid.position.y = 0.96 * sy + 0.06 * body; });
  return api; }

/* 🏷️ stickers: flat pictures drawn in code (canvas 2D) — a thick white edge + ONE big picture + optional word */
const STICK = {};
function sticker(key, o, o2){ if(typeof o === 'string'){ key = key + ':' + o; o = o2; }   /* sticker('trash', 'recycle') = sticker('trash:recycle') */
  o = Object.assign({px: 256, words: null}, o || {}); const px = o.px, c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'), u = px / 100; g.save(); g.scale(u, u); g.lineJoin = g.lineCap = 'round';
  let [kind, name] = String(key).split(':'); if(kind === 'bin') kind = 'trash'; const fn = STICK[kind];
  const pk = kind + ':' + name;
  if(fn) fn(g, name, o); else if(PIC[pk]){ g.fillStyle = (PICW[pk] && PICW[pk].bg) || '#FFFDF6'; rr(g, 4, 4, 92, 92, 18); g.fill(); ink(g, 2.4); g.save(); if(o.words){ g.translate(50, 44); g.scale(0.84, 0.84); g.translate(-50, -50); } PIC[pk](g); g.restore(); }
  else { g.fillStyle = '#ddd'; rr(g, 6, 6, 88, 88, 14); g.fill(); }
  if(o.words){ const w = kind === 'trash' && BINS[name] ? BINS[name][o.words] : kind === 'colour' ? (o.words === 'th' ? COL_TH[name] : name) : PICW[pk] ? PICW[pk][o.words] : null;
    if(w){ g.font = '700 11px Sarabun, Mitr, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#fff'; g.strokeText(w, 50, 93); g.fillStyle = '#2A2430'; g.fillText(w, 50, 93); } }
  g.restore(); return c; }
function rr(g, x, y, w, h, r){ g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function ink(g, w){ g.lineWidth = w || 3.2; g.strokeStyle = '#2A2430'; g.stroke(); }
STICK.colour = (g, name) => { g.fillStyle = '#fff'; rr(g, 4, 4, 92, 92, 18); g.fill(); ink(g, 2.4);
  g.beginPath(); g.moveTo(50, 16); g.bezierCurveTo(74, 34, 80, 52, 70, 68); g.arc(50, 60, 22, 0.38, Math.PI - 0.38); g.bezierCurveTo(20, 52, 26, 34, 50, 16); g.fillStyle = hex(name); g.fill(); ink(g);   /* a big paint drop */
  g.beginPath(); g.ellipse(41, 50, 4, 7, -0.5, 0, 7); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); };
STICK.shape = (g, name) => { g.fillStyle = '#FFF6E2'; rr(g, 4, 4, 92, 92, 18); g.fill(); ink(g, 2.4); const S = STICK._shapes[name]; if(S) S(g); };
STICK._shapes = {
  fan(g){ g.beginPath(); g.moveTo(50, 78); for(let i = 0; i <= 8; i++){ const a = Math.PI * (1.08 + i * 0.105); g.lineTo(50 + Math.cos(a) * 34, 66 + Math.sin(a) * 40); } g.closePath(); g.fillStyle = '#FFA98A'; g.fill(); ink(g);
    for(let i = 1; i < 8; i++){ const a = Math.PI * (1.08 + i * 0.105); g.beginPath(); g.moveTo(50, 76); g.lineTo(50 + Math.cos(a) * 30, 66 + Math.sin(a) * 36); ink(g, 2); } g.fillStyle = '#FFA98A'; rr(g, 40, 72, 20, 10, 3); g.fill(); ink(g, 2.4); },
  spiral(g){ g.beginPath(); for(let t = 0; t < 15.5; t += 0.15){ const r = 3 + t * 2.3; g.lineTo(50 + Math.cos(t) * r, 50 + Math.sin(t) * r); } g.lineWidth = 9; g.strokeStyle = '#C9864A'; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#2A2430'; g.stroke(); },
  star(g){ g.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 37; g.lineTo(50 + Math.cos(a) * r, 53 + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#FF8A2A'; g.fill(); ink(g); },
  circle(g){ g.beginPath(); g.arc(50, 51, 31, 0, 7); g.fillStyle = '#2F8CFF'; g.fill(); ink(g); },
  square(g){ rr(g, 21, 22, 58, 58, 5); g.fillStyle = '#3DBE55'; g.fill(); ink(g); },
  triangle(g){ g.beginPath(); g.moveTo(50, 17); g.lineTo(84, 79); g.lineTo(16, 79); g.closePath(); g.fillStyle = '#FFC928'; g.fill(); ink(g); },
  heart(g){ g.beginPath(); g.moveTo(50, 82); g.bezierCurveTo(10, 56, 14, 18, 38, 20); g.bezierCurveTo(46, 21, 50, 28, 50, 32); g.bezierCurveTo(50, 28, 54, 21, 62, 20); g.bezierCurveTo(86, 18, 90, 56, 50, 82); g.closePath(); g.fillStyle = '#FF5C8A'; g.fill(); ink(g); }};
/* ♻️ a Thai bin: the bin's own colour body + lid, the picture of what goes in on its front, the colour readable even without the picture */
STICK.trash = (g, name) => { const B = BINS[name] || BINS.general;
  g.fillStyle = '#fff'; rr(g, 3, 3, 94, 94, 18); g.fill(); ink(g, 2.4);
  g.beginPath(); g.moveTo(24, 30); g.lineTo(76, 30); g.lineTo(70, 88); g.lineTo(30, 88); g.closePath(); g.fillStyle = B.col; g.fill(); ink(g);   /* bin body */
  g.fillStyle = B.dark; rr(g, 18, 20, 64, 12, 5); g.fill(); ink(g); rr(g, 42, 13, 16, 8, 3); g.fill(); ink(g, 2.6);   /* lid + handle */
  g.save(); g.beginPath(); g.arc(50, 59, 21, 0, 7); g.fillStyle = '#fff'; g.fill(); ink(g, 2.6); g.restore();   /* white badge on the front */
  BINPIC[name] && BINPIC[name](g); };
const BINPIC = {
  food(g){ /* banana peel + leaf */ g.save(); g.translate(50, 60);
    g.fillStyle = '#FFD23A'; [[-1, -0.5], [1, -0.5], [-0.45, 1], [0.45, 1]].forEach(([dx, k]) => { g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(dx * 9, -2 + k * 2, dx * 14, 9 + k * 3); g.quadraticCurveTo(dx * 7, 4, 0, 2); g.closePath(); g.fill(); ink(g, 2); });
    g.beginPath(); g.ellipse(0, -6, 4.5, 8, 0, 0, 7); g.fill(); ink(g, 2); g.fillStyle = '#6B4A2A'; g.beginPath(); g.rect(-2, -16, 4, 4); g.fill(); ink(g, 1.6);
    g.fillStyle = '#4CB13A'; g.beginPath(); g.ellipse(11, -11, 7, 3.5, -0.6, 0, 7); g.fill(); ink(g, 2); g.restore(); },
  recycle(g){ /* bottle + can */ g.save(); g.translate(50, 59);
    g.fillStyle = '#9FDcff'; g.beginPath(); g.moveTo(-12, 15); g.lineTo(-12, -4); g.quadraticCurveTo(-12, -9, -8.5, -11); g.lineTo(-8.5, -15); g.lineTo(-3.5, -15); g.lineTo(-3.5, -11); g.quadraticCurveTo(0, -9, 0, -4); g.lineTo(0, 15); g.closePath(); g.fill(); ink(g, 2);
    g.fillStyle = '#2F8CFF'; g.fillRect(-9.5, -18, 7, 4); g.strokeRect(-9.5, -18, 7, 4); g.fillStyle = '#fff'; g.fillRect(-12, 1, 12, 6); g.strokeRect(-12, 1, 12, 6);
    g.fillStyle = '#E8453C'; rr(g, 3, -6, 12, 21, 2.5); g.fill(); ink(g, 2); g.fillStyle = '#D8DCE2'; g.fillRect(3, -6, 12, 3.5); g.strokeRect(3, -6, 12, 3.5); g.restore(); },
  general(g){ /* snack bag */ g.save(); g.translate(50, 59); g.rotate(-0.18);
    g.fillStyle = '#FF8A2A'; g.beginPath(); g.moveTo(-11, -13); g.quadraticCurveTo(-14, 0, -11, 13); g.lineTo(11, 13); g.quadraticCurveTo(14, 0, 11, -13); g.closePath(); g.fill(); ink(g, 2);
    g.fillStyle = '#C9CED6'; for(const y of [-15, 12]){ g.beginPath(); g.moveTo(-12, y); for(let i = 0; i <= 6; i++) g.lineTo(-12 + i * 4, y + (i % 2 ? 3.5 : 0)); g.lineTo(12, y + 3.5); g.lineTo(-12, y + 3.5); g.closePath(); g.fill(); ink(g, 1.6); }
    g.fillStyle = '#FFE14A'; g.beginPath(); g.arc(0, 0, 5.5, 0, 7); g.fill(); ink(g, 1.8); g.restore(); },
  danger(g){ /* battery + warning triangle */ g.save(); g.translate(50, 59);
    g.fillStyle = '#3A3633'; rr(g, -15, -6, 22, 12, 2); g.fill(); ink(g, 2); g.fillStyle = '#E8A93A'; g.fillRect(-1, -6, 8, 12); g.strokeRect(-1, -6, 8, 12); g.fillStyle = '#D8DCE2'; g.fillRect(7, -3, 3, 6); g.strokeRect(7, -3, 3, 6);
    g.fillStyle = '#FFD23A'; g.beginPath(); g.moveTo(9, -19); g.lineTo(19, -2); g.lineTo(-1, -2); g.closePath(); g.fill(); ink(g, 1.8); g.fillStyle = '#2A2430'; g.fillRect(8.2, -14, 1.8, 6.5); g.fillRect(8.2, -6, 1.8, 1.8); g.restore(); }};

/* 🖼️ si-2a pictures for the new targets: parts add them — addPic('aisle:fruit', g => …, {th, en, bg}) · drawn in a 100 box (centre 50, 50, keep inside 14…86)
   used by sticker('aisle', 'fruit') (white card + picture + word) and by the round badge on a 3D target */
const PIC = {}, PICW = {};
function addPic(key, fn, w){ PIC[key] = fn; if(w) PICW[key] = w; return api; }
/* 🧺 laundry wash group from a colour: white → whites · black / brown → darks · else colours (a card may fix it with traits.wash) */
function washOf(t){ t = typeof t === 'string' ? {colour: t} : (t || {}); return t.wash || (t.colour === 'white' ? 'whites' : (t.colour === 'black' || t.colour === 'brown') ? 'darks' : 'colours'); }
const api = {version: VERSION, PATTERNS: ['plain', 'stripes', 'dots', 'check'], use, init: use, add, facts, make, select, target, hover, gulp, tick, LID, card, list, ids, worlds: () => Object.keys(ORDER), sticker, dispose, addTarget, addPic, washOf, clipBand, clipRect, polyArea, inPoly, rr, ink, COLOURS, COL_TH, BINS, SIZE, patternFn, _defs: DEFS, _stick: STICK, _pic: PIC, _tdef: TDEF, _T: () => T};
window.SortopusItems = api;
})();
