
(function(){
'use strict'; if(typeof window !== 'undefined' && window.CreatursueLean) return;
function make({T, K, root}){
  const list = [], D = new T.Vector3(), A = new T.Vector3(), I = new T.Matrix3(); let last = null;
  /* a new geometry with only the triangles in `tris` (no index: three points each) */
  function pick(g, tris){ const q = new T.BufferGeometry(); for(const k in g.attributes){ const a = g.attributes[k], s = a.itemSize * 3, out = new a.array.constructor(tris.length * s); for(let j = 0; j < tris.length; j++) out.set(a.array.subarray(tris[j] * s, (tris[j] + 1) * s), j * s); q.setAttribute(k, new T.BufferAttribute(out, a.itemSize, a.normalized)); } q.computeBoundingSphere(); return q; }
  const plain = g => !g.groups.length && Object.keys(g.attributes).every(k => g.attributes[k].isBufferAttribute && !g.attributes[k].isInstancedBufferAttribute);
  function split(m, size){ const g = m.geometry; if(!g || g.index || !plain(g)) return [m]; const P = g.attributes.position.array, n = P.length / 9, cells = new Map();
    for(let i = 0; i < n; i++){ const k = i * 9, c = Math.floor((P[k] + P[k + 3] + P[k + 6]) / 3 / size) + '|' + Math.floor((P[k + 2] + P[k + 5] + P[k + 8]) / 3 / size); let L = cells.get(c); if(!L) cells.set(c, L = []); L.push(i); }
    if(cells.size < 2) return [m]; const out = [], up = m.parent; let first = true;
    for(const [c, L] of cells){ const q = first ? m : m.clone(false), g2 = pick(g, L); if(!first){ m.children.forEach(x => q.add(x.clone(false))); q.name = m.name + '-' + c.replace('|', '_'); up.add(q); } q.userData = first ? m.userData : Object.assign({}, m.userData); q.geometry = g2; out.push(q); first = false; }
    out.forEach(q => q.children.forEach(x => { if(x.isMesh) x.geometry = q.geometry; })); g.dispose(); return out; }
  /* away from the sun first; returns how many of them there are (a little over the edge too: leaves sway) */
  function sort(g, d){ const ix = g.index, P = g.attributes.position.array, n = (ix ? ix.count : P.length / 3) / 3, away = new Uint8Array(n); let many = 0;
    for(let i = 0; i < n; i++){ let a = i * 3, b = a + 1, c = a + 2; if(ix){ a = ix.array[a]; b = ix.array[b]; c = ix.array[c]; } a *= 3; b *= 3; c *= 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z); if(l > 0 && x * d.x + y * d.y + z * d.z < 0.06 * l){ away[i] = 1; many++; } }
    /* swap only the ones that stand on the wrong side of the line */
    const L = [], R = []; for(let i = 0; i < many; i++) if(!away[i]) L.push(i); for(let i = many; i < n; i++) if(away[i]) R.push(i);
    if(L.length) for(const a of ix ? [ix] : Object.values(g.attributes)){ const s = a.itemSize * 3, A = a.array; for(let k = 0; k < L.length; k++){ let p = L[k] * s, q = R[k] * s; for(let e = 0; e < s; e++, p++, q++){ const v = A[p]; A[p] = A[q]; A[q] = v; } } a.needsUpdate = true; }
    return many * 3; }
  /* 🫘 small parts: mud balls, crumbs, pebbles */
  const FINE = [];
  function fine(L, far){ L.forEach(m => { const g = m.geometry; if(!g.boundingSphere) g.computeBoundingSphere(); const s = g.boundingSphere; FINE.push({m, x: s.center.x, z: s.center.z, r: s.radius, far}); }); }
  function crumbs(b, k){ const R = [], add = b.add; if(!b.P || !b.P.a) return {R, cut: () => null};
    b.add = function(){ const n0 = this.P.n; add.apply(this, arguments); const A = this.P.a, n1 = this.P.n; if(n1 - n0 < 9 || n0 % 9) return this; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for(let i = n0; i < n1; i++){ const c = i % 3; if(A[i] < lo[c]) lo[c] = A[i]; if(A[i] > hi[c]) hi[c] = A[i]; } if(Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) < k) R.push([n0 / 9, n1 / 9]); return this; };
    return {R, cut(m, far, size){ const g = m.geometry; if(!R.length || g.index || !plain(g)) return null; const n = g.attributes.position.count / 3, is = new Uint8Array(n); R.forEach(([p, q]) => is.fill(1, p, q)); const S = [], B = []; for(let i = 0; i < n; i++) (is[i] ? S : B).push(i); if(!B.length || !S.length) return null;
      const q = m.clone(false); q.geometry = pick(g, S); m.children.forEach(x => { const c = x.clone(false); if(c.isMesh) c.geometry = q.geometry; q.add(c); }); m.geometry = pick(g, B); m.children.forEach(x => { if(x.isMesh) x.geometry = m.geometry; }); g.dispose(); q.name = 'crumbs'; q.userData = Object.assign({}, m.userData); root.add(q); fine(split(q, size || 9), far); return q; }}; }
  function near(x, z, zoom){ for(const q of FINE) q.m.visible = Math.hypot(q.x - x, q.z - z) < q.far * (zoom || 1) + q.r; }
  /* only still things made of plain one-sided triangles, each with a shape of its own */
  function find(){ list.length = 0; const seen = new Map(); root.updateMatrixWorld(true); root.traverse(m => { if(m.isMesh && m.geometry && m.castShadow) seen.set(m.geometry, (seen.get(m.geometry) || 0) + 1); });
    root.traverse(m => { const g = m.geometry; if(!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || !g || !m.castShadow || m.userData.moves || seen.get(g) !== 1 || !plain(g) || g.morphAttributes.position || Array.isArray(m.material) || m.material.side !== T.FrontSide || m.material.shadowSide != null || m.matrixWorld.determinant() <= 0) return; if((g.index ? g.index.count : g.attributes.position.count) < 600) return; list.push({m, g, n: 0}); }); }
  function sun(){ const s = K.sun; if(!s || !s.target) return false; D.copy(s.position).sub(s.target.position); if(D.lengthSq() < 1e-6) return false; D.normalize(); if(last && last.dot(D) > 0.9998) return false; if(!last) find(); last = (last || new T.Vector3()).copy(D);
    for(const q of list){ const {m, g} = q; m.updateWorldMatrix(true, false); I.setFromMatrix4(m.matrixWorld).transpose(); A.copy(D).applyMatrix3(I).normalize(); q.n = sort(g, A);
      m.onBeforeShadow = () => { g.setDrawRange(0, q.n); }; m.onAfterShadow = () => { g.setDrawRange(0, Infinity); }; }
    return true; }
  return {split, sun, list, fine, crumbs, near, stats: () => ({tris: list.reduce((a, q) => a + (q.g.index ? q.g.index.count : q.g.attributes.position.count) / 3, 0), cast: list.reduce((a, q) => a + q.n / 3, 0)})};
}
window.CreatursueLean = {version: 'cs-r20', make};
})();
