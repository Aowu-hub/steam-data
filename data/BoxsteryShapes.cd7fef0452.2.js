
/* ================= page part (the 3D chest · the mini model · the shelf row) ================= */
(function(){
if(typeof document === 'undefined') return;
const SH_ICON = k => (BXE.SHELF.find(s => s.k === k) || BXE.SHELF[0]);
window.shapeNow = function(){ if(window.BXM && BXM.run && BXM.run.kind === 'daily') return 'cube'; const k = PICK.shape || 'cube'; return BXE.SHAPES[k] && !shapeLocked(k) ? k : 'cube'; };
/* 🔒 pb-r4d 🔷 after a 🐣 box · 🛢 after a 🔦 box · 💎 after a ⚡ box (the levels this player has cleared) */
window.shapeOpenFor = function(names){ const u = Math.min.apply(null, names.map(n => (progressOf(n).unlocked || 0))); return BXE.SHELF.filter(m => !m.soon && !(BXE.SHAPE_NEED[m.k] > u)).map(m => m.k); };   /* 🎲 pb-rnd1 the shapes every one of these players has opened */
window.shapeLocked = function(k){ const need = BXE.SHAPE_NEED[k]; if(!need) return false; const u = (window.progressOf && S && S.player ? progressOf(S.player).unlocked : 0) || 0; return u < need; };
function shapeNeedTxt(k){ const L = LEVELS[BXE.SHAPE_NEED[k] - 1]; return 'Open a ' + L.emoji + ' ' + L.name + ' box first'; }   /* 📬 one parcel for every kid: the Daily stays a cube */
window.shapeLevel = function(L){ const k = shapeNow(), S = BXE.shapeOf(k); L.shape = k; if(k === 'cube') return L;
  L.sizeMult = (L.sizeMult || 1) * (S.mult || 1); L.theme = L.theme.replace(/ cube$/, ' ' + k); return L; };   /* the shape goes in the Archive Theme column too (no server change) */
window.shapeSetup = function(){ const bl = $('box-list'); if(!bl) return; let hd = $('shape-head'), row = $('shape-list');
  if(!row){ hd = document.createElement('div'); hd.className = 'section-head'; hd.id = 'shape-head'; hd.textContent = '🗺️ Tock\'s travel shelf · which shape?';
    row = document.createElement('div'); row.className = 'cards shapes'; row.id = 'shape-list'; const nt = document.createElement('div'); nt.id = 'shape-note'; bl.after(hd, row, nt); }
  row.innerHTML = ''; if(!BXE.SHAPES[PICK.shape]) PICK.shape = 'cube';
  if(shapeLocked(PICK.shape)) PICK.shape = 'cube';
  const rb = document.createElement('button'); rb.className = 'pick card shape'; rb.dataset.k = 'rnd'; rb.setAttribute('data-sound', 'pop'); rb.innerHTML = '<div class="big">🎲</div><div class="nm">Surprise</div><div class="sub">any open shape</div>';
  rb.onclick = () => { PICK.rshape = true; ls.set('rshape', 1); markPicks(); }; row.appendChild(rb);   /* 🎲 pb-rnd1 */
  BXE.SHELF.forEach(m => { const lk = shapeLocked(m.k), b = document.createElement('button'); b.className = 'pick card shape' + (m.soon || lk ? ' soon' : ''); b.dataset.k = m.k; b.setAttribute('data-sound', m.soon || lk ? 'none' : 'pop');
    b.innerHTML = '<div class="big">' + (lk ? '🔒' : m.icon) + '</div><div class="nm">' + m.name + '</div><div class="sub">' + (m.soon ? '🔒 Tock is still carving it' : lk ? '🔒 ' + shapeNeedTxt(m.k) : m.sub) + '</div>';
    b.onclick = () => { if(m.soon){ UISound.play('error'); UI.toast(m.icon + ' Tock is still carving the ' + m.name + ' — soon!'); return; }
      if(lk){ UISound.play('error'); UI.toast('🔒 ' + m.icon + ' ' + m.name + ': ' + shapeNeedTxt(m.k) + '!'); return; } PICK.shape = m.k; PICK.rshape = false; ls.set('rshape', 0); ls.set('shape', m.k); markPicks(); };
    row.appendChild(b); });
  shapeMark(); };
window.shapeMark = function(){ document.querySelectorAll('#shape-list .shape').forEach(b => gfPick(b, b.dataset.k === (PICK.rshape ? 'rnd' : PICK.shape)));
  const s = SH_ICON(shapeNow()), nt = $('shape-note'); if(nt) nt.textContent = PICK.rshape ? '🎲 Surprise · 🐭 Pip picks an open shape' : s.icon + ' ' + s.name + ' · ' + s.sub; document.querySelectorAll('#box-list .box .sub').forEach(d => { d.textContent = d.textContent.replace(new RegExp('· (' + BXE.SHELF.map(x => x.name).join('|') + '|🎲 any shape)( · ×[\\d.]+)?$'), PICK.rshape ? '· 🎲 any shape' : '· ' + s.name + ' · ×' + (BXE.shapeOf(s.k).mult || 1)); }); };
window.shapeTag = function(){ if(PICK.rshape) return PICK.rbox ? '' : ' · 🎲 any shape'; const s = SH_ICON(shapeNow()); return s.k === 'cube' ? '' : ' ' + s.icon + ' ' + s.name; };

/* 🧊 the mini model (top right): the cube keeps its CSS cube · the chest = a long CSS box (60 × 40 × 40) */
window.shapeMini = function(c){ const k = G && G.M ? G.M.shape : 'cube'; if(R4SHELLS[k]) return r4Mini(c, k);   /* 🔷🛢💎 pb-r4d */
  if(k !== 'chest'){ c.style.width = c.style.height = c.style.left = c.style.top = ''; return false; }
  const W2 = 30, H2 = 20, D2 = 20; c.style.width = '60px'; c.style.height = '40px'; c.style.left = '12px'; c.style.top = '22px';
  const T = [[60, 40, 'translateZ(' + D2 + 'px)'], [40, 40, 'rotateY(90deg) translateZ(' + W2 + 'px)'], [60, 40, 'rotateY(180deg) translateZ(' + D2 + 'px)'], [40, 40, 'rotateY(-90deg) translateZ(' + W2 + 'px)'],
    [60, 40, 'rotateX(90deg) translateZ(' + H2 + 'px)'], [60, 40, 'rotateX(-90deg) translateZ(' + H2 + 'px)']];
  BXE.FACES.forEach((f, i) => { const d = document.createElement('div'); d.className = 'fc' + (i === 4 ? ' lid' : ''); d.dataset.f = i; d.textContent = f.glyph;
    d.style.cssText = 'width:' + T[i][0] + 'px;height:' + T[i][1] + 'px;left:' + (60 - T[i][0]) / 2 + 'px;top:0;right:auto;bottom:auto;transform:' + T[i][2]; c.appendChild(d); });
  return true; };

/* 🧰 the chest shell — B = {core, lidB, mos, lidMos, pods, box} (buildBox) · same quality helpers + season paint as the cube */
function plank(B, geo, col, m, fi, gl){ if(window.BoxGlass && BoxGlass.on()){ if(gl) gl.block(geo, m); return; }   /* 🔮 pb-gl2 glass planks, no solid heart */ if(BQ.on) B.paintV(geo, thPaint('core', col), m); else B.add(geo, thC('core', col), m); }
function segGeo(R, y0, a, t){ const T = K.T, s = new T.Shape(), n = 10;   /* the barrel's end board: a circle slice (chord at y 1) */
  for(let i = 0; i <= n; i++){ const q = -a + 2 * a * i / n; s[i ? 'lineTo' : 'moveTo'](R * Math.sin(q), y0 + R * Math.cos(q)); } s.lineTo(-R * Math.sin(a), y0 + R * Math.cos(a));
  const g = new T.ExtrudeGeometry(s, {depth: t, bevelEnabled: false, curveSegments: 1}); g.translate(0, 0, -t / 2); g.rotateY(Math.PI / 2); return g; }
window.shapeShell = function(M, B){ return (R4SHELLS[M.shape] || chestShell)(M, B); };   /* 🔷🛢💎 pb-r4d */
function chestShell(M, B){ const {T, G: GE, M: MX} = K, {core, lidB, mos, lidMos, pods} = B, E = 0.13, XW = 1.5, R = 1.25, Y0 = 0.25, A = Math.asin(1 / R);
  // body: walnut core + 12 ebony edge bars + 8 brass corner caps
  if(window.BoxGlass && BoxGlass.on()) BXE.FACES.forEach((f, fi) => { if(fi !== 4) mos.pane(fi); });   /* 🔮 pb-gl2 */
  plank(core, GE.box, WOOD.walnut, MX(0, -0.02, 0, 0, 0, 0, XW * 2 - 0.03, 1.95, 1.97));
  const bar = (b, x, y, z, sx, sy, sz) => { if(BQ.on) b.paintV(bqBev(sx, sy, sz, 0.035), thPaint('edge', WOOD.ebony, {sun: 0.1}), MX(x, y, z)); else b.add(GE.box, WOOD.ebony, MX(x, y, z, 0, 0, 0, sx, sy, sz), 0.04); };
  [-1, 1].forEach(a => { bar(core, a * XW, 0, 1, E, 1.8, E); bar(core, a * XW, 0, -1, E, 1.8, E); bar(core, a * XW, -1, 0, E, E, 1.8); bar(core, a * XW, 1, 0, E, E, 1.8);
    bar(core, 0, -1, a, XW * 2 - 0.2, E, E); bar(core, 0, 1, a, XW * 2 - 0.2, E, E); });
  const cap = BQ.on ? bqBev(0.22, 0.22, 0.22, 0.06) : null;
  [-1, 1].forEach(x => [-1, 1].forEach(y => [-1, 1].forEach(z => { if(BQ.on) core.paintV(cap, bqBrass(WOOD.brass), MX(x * XW, y, z)); else core.add(GE.box, WOOD.brass, MX(x * XW, y, z, 0, 0, 0, 0.2, 0.2, 0.2)); })));
  // 🪵 the barrel lid: a flat crown band (the lid's locks) + 2 planks a side + 2 end boards + the lid's floor
  const tk = 0.14, rr = R - tk / 2, pk = [[0, 0.8], [0.475, 0.38], [0.775, 0.38]], lpal = thC('pal', FACE_PAL)[4];
  pk.forEach(([q, wd], j) => [-1, 1].forEach(sg => { if(!j && sg > 0) return; const th = q * sg;
    plank(lidB, GE.box, j ? lpal[j % 3] : WOOD.walnut, MX(0, Y0 + rr * Math.cos(th), rr * Math.sin(th), th, 0, 0, XW * 2 - 0.1, tk, wd), 4, lidMos); }));
  const seg = segGeo(R, Y0, A, 0.12); [-1, 1].forEach(sx => { if(BQ.on) lidB.paintV(seg, thPaint('edge', WOOD.ebony, {sun: 0.1}), MX(sx * (XW - 0.04), 0, 0)); else lidB.add(seg, WOOD.ebony, MX(sx * (XW - 0.04), 0, 0)); });
  plank(lidB, GE.box, WOOD.walnut, MX(0, 1.0, 0, 0, 0, 0, XW * 2 - 0.08, 0.04, 1.96));
  // brass rims along the barrel's foot (front + back) + 2 hinges on the back
  [-1, 1].forEach(z => { if(BQ.on) lidB.paintV(bqBev(XW * 2 - 0.1, 0.07, 0.07, 0.02), bqBrass(WOOD.brass, {n: [0, 0, z]}), MX(0, 1.04, z * 1.0)); else lidB.add(GE.box, WOOD.brass, MX(0, 1.04, z, 0, 0, 0, XW * 2 - 0.1, 0.07, 0.07)); });
  [-0.8, 0.8].forEach(hx => { if(BQ.on){ core.paintV(W.PR.rod(0.3, 0.055, 8), bqBrass(WOOD.brass, {n: [0, 0, -1]}), MX(hx - 0.15, 1, -1.03, 0, 0, -Math.PI / 2)); core.paintV(bqBev(0.3, 0.2, 0.03, 0.01), bqBrass(WOOD.brass, {n: [0, 0, -1]}), MX(hx, 0.88, -1.0)); }
    else core.add(GE.box, WOOD.brass, MX(hx, 0.92, -1.02, 0, 0, 0, 0.3, 0.2, 0.03)); });
  // 🎨 yosegi on the 5 flat sides + the crown band (no mosaic under a lock pod)
  BXE.FACES.forEach((f, fi) => { const pal = thC('pal', FACE_PAL)[fi], N = thC('N', 8), s = 1.9 / N, nx = Math.max(1, Math.round((f.w - 0.06) * 2 / s)), ny = Math.max(1, Math.round((f.h - (fi === 4 ? 0.02 : 0.06)) * 2 / s)), Bm = fi === 4 ? lidMos : mos, cx = (nx - 1) / 2, cy = (ny - 1) / 2;
    for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++){ const x = (i - cx) * s, y = (j - cy) * s;
      if(pods.some(p => p.f === fi && Math.abs(x - p.u) < p.r + 0.1 && Math.abs(y - p.v) < p.r + 0.1)) continue;
      if(fi === 0 && Math.abs(x) < 0.56 && y > -0.36) continue;   /* the hasp plate hangs here */
      const d = Math.abs(i - cx) + Math.abs(j - cy), col = BQ.on ? W.PR.tone(pal[Math.floor(d) % 3], (bqHash(i, j, fi) - 0.5) * 0.08) : pal[Math.floor(d) % 3];
      Bm.add(GE.box, thTile(col, fi, x / f.w, y / f.h), onFace(fi, MX(x, y, 0.012, 0, 0, 0, s * 0.94, s * 0.94, 0.03)), 0.06); }
    glyph(fi === 4 ? lidB : core, fi, fi === 4 ? -1.32 : -f.w + 0.3, fi === 4 ? 0 : f.h - 0.3); });
  // 🔗 the hasp: a brass strap hanging from the lid over the last lock (it swings up with the lid)
  const hp = M.locks.find(l => l.hasp); if(hp){ const hy = hp.v, hr = hp.r + 0.13, z = 1.03, br = (x, y, sx, sy) => { if(BQ.on) lidB.paintV(bqBev(sx, sy, 0.05, 0.015), bqBrass(WOOD.brass, {n: [0, 0, 1]}), MX(x, y, z)); else lidB.add(GE.box, WOOD.brass, MX(x, y, z, 0, 0, 0, sx, sy, 0.05)); };
    if(1.0 - hy - hr > 0.04) br(0, (1.0 + hy + hr) / 2, hr * 2 + 0.2, 1.0 - hy - hr);   /* the strap above the lock */
    br(-hr - 0.05, (1.0 + hy - hr) / 2, 0.1, 1.0 - hy + hr); br(hr + 0.05, (1.0 + hy - hr) / 2, 0.1, 1.0 - hy + hr); br(0, hy - hr - 0.04, hr * 2 + 0.2, 0.09);
    if(BQ.on){ lidB.paintV(W.PR.rod(hr * 2 + 0.2, 0.06, 8), bqBrass(WOOD.brass, {n: [0, 0, 1]}), MX(-hr - 0.1, 1.04, z, 0, 0, -Math.PI / 2)); [[-1, hy - hr - 0.04], [1, hy - hr - 0.04], [-1, (1.0 + hy + hr) / 2], [1, (1.0 + hy + hr) / 2]].forEach(([a, y]) => lidB.paintV(bqHead(0.05), bqBrass(WOOD.brassD, {pat: 0, n: [0, 0, 1]}), MX(a * (hr + 0.05), y, z + 0.03))); }
    else lidB.add(GE.cyl8, WOOD.brass, MX(0, 1.04, z, 0, 0, Math.PI / 2, 0.12, hr * 2 + 0.2, 0.12)); }
  W.inner.scale.set(XW * 0.95, 1, 1);
}
/* ================= 🔷🛢💎 pb-r4d shells (lantern · letter tube · star gem) — one hull from the faces' outlines + yosegi on every face + edge bars + each shape's own pieces ================= */
function r4Pts(f){ const w = f.w || 1, h = f.h || 1; return f.poly || [[-w, -h], [w, -h], [w, h], [-w, h]]; }
function r4World(f, x, y, z){ const c = f.c || f.n; z = z || 0; return [0, 1, 2].map(i => c[i] + f.u[i] * x + f.v[i] * y + f.n[i] * z); }
function r4In(P, x, y, m){ let a = 0; for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } const sg = a > 0 ? 1 : -1;
  for(let i = 0; i < P.length; i++){ const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], L = Math.hypot(ex, ey) || 1;
    if(sg * (ex * (y - p[1]) - ey * (x - p[0])) / L < m) return false; } return true; }
const R4TEX = {};
function r4Tok(glyph){ const D = bxDisc(), key = (D.k || '') + glyph; return R4TEX[key] || (R4TEX[key] = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), C = 48;
  const gr = g.createRadialGradient(C * 0.8, C * 0.72, 4, C, C, 44); gr.addColorStop(0, D.hi); gr.addColorStop(0.55, D.mid); gr.addColorStop(1, D.lo);
  g.fillStyle = gr; g.beginPath(); g.arc(C, C, 44, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = D.rim; g.stroke();
  g.font = '800 ' + (glyph.length > 1 ? 36 : 46) + "px Fredoka, 'Nunito', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = D.shine; g.fillText(glyph, C + 1.5, C + 4); g.fillStyle = D.dark; g.fillText(glyph, C, C + 2);
  const t = new K.T.CanvasTexture(c); t.colorSpace = K.T.SRGBColorSpace; return new K.T.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.4}); })()); }
function r4Groups(B){ const lh = B.box.children[0]; return {box: B.box, lid: lh.children[0], hinge: lh}; }
function r4Token(Gs, fi, x, y, sz){ const m = new K.T.Mesh(new K.T.PlaneGeometry(sz, sz), r4Tok(BXE.FACES[fi].glyph)); m.matrixAutoUpdate = false; m.matrix.copy(onFace(fi, K.M(x, y, 0.04))); m.raycast = () => {}; (fi === 4 ? Gs.lid : Gs.box).add(m); return m; }
function r4Bar(B, a, b, n, t, paint, col){ const T = K.T, A = new T.Vector3(...a), Bv = new T.Vector3(...b), X = Bv.clone().sub(A), L = X.length(); X.normalize();
  const Z = new T.Vector3(...n).normalize(), Y = Z.clone().cross(X).normalize(); Z.copy(X.clone().cross(Y));
  const m = new T.Matrix4().makeBasis(X, Y, Z).setPosition(A.add(Bv).multiplyScalar(0.5));
  if(BQ.on) B.paintV(bqBev(L + t * 0.6, t, t, Math.min(0.03, t * 0.3)), paint, m); else B.add(K.G.box, col, m.multiply(new T.Matrix4().makeScale(L + t * 0.6, t, t))); }
/* the hull: every face's outline in one solid (the lid face rides the lid) · edge bars on every edge · a brass cap on every corner (o.caps) */
function r4Hull(M, B, o){ const T = K.T, F = BXE.FACES, cp = [], lp = [], E = {};
  F.forEach((f, fi) => { const P = r4Pts(f).map(q => r4World(f, q[0], q[1], 0)), dst = fi === 4 ? lp : cp, n = new T.Vector3(...f.n);
    for(let i = 1; i < P.length - 1; i++){ let a = P[0], b = P[i], c = P[i + 1]; const ab = new T.Vector3(...b).sub(new T.Vector3(...a)), ac = new T.Vector3(...c).sub(new T.Vector3(...a));
      if(ab.cross(ac).dot(n) < 0){ const s = b; b = c; c = s; } dst.push(...a, ...b, ...c); }
    P.forEach((p, i) => { const q = P[(i + 1) % P.length], ka = p.map(v => v.toFixed(3)).join(','), kb = q.map(v => v.toFixed(3)).join(','), k = ka < kb ? ka + '|' + kb : kb + '|' + ka;
      (E[k] = E[k] || {a: p, b: q, f: []}).f.push(fi); }); });
  (o.extra || []).forEach(t => cp.push(...t));
  if(window.BoxGlass && BoxGlass.on()) F.forEach((f, fi) => (fi === 4 ? B.lidMos : B.mos).pane(fi)); else   /* 🔮 pb-gl2 one thick pane a side */
  [[cp, B.core], [lp, B.lidB]].forEach(([arr, Bd]) => { if(!arr.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); g.computeVertexNormals();
    if(BQ.on) Bd.paintV(g, thPaint('core', o.core || WOOD.walnut), null); else Bd.add(g, thC('core', o.core || WOOD.walnut)); });
  const V = {}; Object.values(E).forEach(e => { const n = e.f.reduce((s, fi) => s.add(new T.Vector3(...F[fi].n)), new T.Vector3()), lidE = e.f.includes(4), Bd = lidE ? B.lidB : B.core, brass = o.brassEdge && o.brassEdge(e);
    r4Bar(Bd, e.a, e.b, n.toArray(), brass ? o.bt || 0.08 : o.et || 0.12, brass ? bqBrass(WOOD.brass) : thPaint('edge', WOOD.ebony, {sun: 0.1}), brass ? WOOD.brass : WOOD.ebony);
    [e.a, e.b].forEach(p => { const k = p.map(v => v.toFixed(3)).join(','); V[k] = V[k] || {p, lid: false}; if(lidE) V[k].lid = true; }); });
  if(o.caps) Object.values(V).forEach(({p, lid}) => { const Bd = lid ? B.lidB : B.core; if(BQ.on) Bd.paintV(bqBev(o.caps, o.caps, o.caps, o.caps * 0.3), bqBrass(WOOD.brass), K.M(p[0], p[1], p[2])); else Bd.add(K.G.box, WOOD.brass, K.M(p[0], p[1], p[2], 0, 0, 0, o.caps, o.caps, o.caps)); }); }
/* 🎨 yosegi on every face, inside its outline (no inlay under a lock pod, nor where o.skip says) */
function r4Mosaic(M, B, o){ const F = BXE.FACES, N = thC('N', 8), s = 1.9 / N;
  F.forEach((f, fi) => { const P = r4Pts(f), w = f.w || 1, h = f.h || 1, pal = thC('pal', FACE_PAL)[fi % 6], nx = Math.max(1, Math.floor((w * 2 - 0.1) / s)), ny = Math.max(1, Math.floor((h * 2 - 0.1) / s)), cx = (nx - 1) / 2, cy = (ny - 1) / 2, Bm = fi === 4 ? B.lidMos : B.mos;
    for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++){ const x = (i - cx) * s, y = (j - cy) * s;
      if(!r4In(P, x, y, s * 0.5 + 0.05)) continue;
      if(B.pods.some(p => p.f === fi && Math.abs(x - p.u) < p.r + 0.1 && Math.abs(y - p.v) < p.r + 0.1)) continue;
      if(o.skip && o.skip(fi, x, y)) continue;
      const d = Math.abs(i - cx) + Math.abs(j - cy), col = BQ.on ? W.PR.tone(pal[Math.floor(d) % 3], (bqHash(i, j, fi) - 0.5) * 0.08) : pal[Math.floor(d) % 3];
      Bm.add(K.G.box, thTile(col, fi % 6, x / w * 0.95, y / h * 0.95), onFace(fi, K.M(x, y, 0.012, 0, 0, 0, s * 0.94, s * 0.94, 0.03)), 0.06); } }); }
function r4Lid(B, at, rotZ){ const T = K.T, Gs = r4Groups(B), lh = Gs.hinge, lid = Gs.lid;   /* move the lid's hinge (it still opens by turning on its own x) */
  if(!rotZ){ lh.position.set(...at); lid.position.set(-at[0], -at[1], -at[2]); return; }
  const P = new T.Group(); P.position.set(...at); P.rotation.z = rotZ; B.box.remove(lh); B.box.add(P); P.add(lh); lh.position.set(0, 0, 0); P.updateMatrix();
  const inv = P.matrix.clone().invert(); inv.decompose(lid.position, lid.quaternion, lid.scale); }
/* 🔷 the lighthouse lantern */
function lanternShell(M, B){ const T = K.T, S = BXE.shapeOf('lantern'), Gs = r4Groups(B), F = BXE.FACES, LH = F[4].c[1];
  r4Hull(M, B, {caps: 0.16, et: 0.11, bt: 0.1, brassEdge: e => Math.abs(e.a[1] - e.b[1]) > 1});   /* the 8 tall corner posts = brass (the lamp room's frame) */
  r4Mosaic(M, B, {skip: (fi, x, y) => (fi === 4 || fi === 5) ? Math.max(Math.abs(x), Math.abs(y)) > 0.7 : Math.abs(y) > 1.18});
  F.forEach((f, fi) => { if(fi === 4) return; if(fi === 5) r4Token(Gs, fi, 0, -0.9, 0.2); else r4Token(Gs, fi, 0, -1.3, 0.17); });
  // 🧭 the compass deck on the lid: a brass ring with the 8 side names (N = the front), the middle stays yosegi
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'), U = 512 / 2.6, C = 256, oct = (r, f) => { g.beginPath(); for(let i = 0; i < 8; i++){ const a = (i + 0.5) * Math.PI / 4, rr = r / Math.cos(Math.PI / 8); g[i ? 'lineTo' : 'moveTo'](C + Math.cos(a) * rr * U, C + Math.sin(a) * rr * U); } g.closePath(); f(); };
  oct(1.09, () => { g.fillStyle = '#C99A3E'; g.fill(); }); oct(1.02, () => { g.fillStyle = '#3A2418'; g.fill(); }); oct(0.8, () => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(); g.restore(); });
  oct(0.8, () => { g.lineWidth = 6; g.strokeStyle = '#E2B65A'; g.stroke(); });
  [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]].forEach(([t, deg]) => { const a = deg * Math.PI / 180, x = C + Math.sin(a) * 0.92 * U, y = C + Math.cos(a) * 0.92 * U;
    g.font = '800 ' + (t.length > 1 ? 30 : 40) + "px Fredoka, 'Nunito', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t === 'N' ? '#FF7A5A' : '#F6DC8C'; g.fillText(t, x, y + 2); });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const deck = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({map: tex, transparent: true, alphaTest: 0.5}));
  deck.matrixAutoUpdate = false; deck.matrix.copy(onFace(4, K.M(0, 0, 0.02))); deck.raycast = () => {}; Gs.lid.add(deck);
  // 🗼 the gallery rail round the lid: 8 posts + 8 rails (brass)
  const top = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i + 0.5) * Math.PI / 4, r = 1.1 / Math.cos(Math.PI / 8) - 0.05; return [Math.sin(a) * r, LH, Math.cos(a) * r]; });
  top.forEach((p, i) => { const q = top[(i + 1) % 8], up = 0.3; if(BQ.on) B.lidB.paintV(bqBev(0.06, up, 0.06, 0.02), bqBrass(WOOD.brass), K.M(p[0], p[1] + up / 2, p[2])); else B.lidB.add(K.G.box, WOOD.brass, K.M(p[0], p[1] + up / 2, p[2], 0, 0, 0, 0.06, up, 0.06));
    r4Bar(B.lidB, [p[0], p[1] + up, p[2]], [q[0], q[1] + up, q[2]], [p[0] + q[0], 0, p[2] + q[2]], 0.05, bqBrass(WOOD.brass), WOOD.brass); });
  r4Lid(B, S.lidAt);
  W.inner.scale.set(1, 1, 1); }
/* 🛢 the letter tube: 5 brass letter rings round the middle (the last lock) · brass collars at both ends */
function tubeShell(M, B){ const T = K.T, S = BXE.shapeOf('cryptex'), Gs = r4Groups(B), F = BXE.FACES, RG = S.rings, hp = B.pods.findIndex(p => M.locks.some(l => l.hasp && l.face === p.f && l.u === p.u && l.v === p.v));
  if(hp >= 0) B.pods.splice(hp, 1);   /* the rings ARE the last lock: no pod there */
  r4Hull(M, B, {et: 0.08});
  r4Mosaic(M, B, {skip: (fi, x) => fi !== 4 && fi !== 5 && x > RG.x0 - 0.1 && x < RG.x1 + 0.1});
  F.forEach((f, fi) => { if(fi === 4 || fi === 5) r4Token(Gs, fi, 0, -0.86, 0.18); else r4Token(Gs, fi, -0.8, 0, 0.17); });
  const oct = (ap, wd, x, B2, paint, col) => { const g = new T.CylinderGeometry(ap / Math.cos(Math.PI / 8), ap / Math.cos(Math.PI / 8), wd, 8, 1, false, -Math.PI / 8); g.rotateZ(-Math.PI / 2);
    if(BQ.on) B2.paintV(g, paint, K.M(x, 0, 0)); else B2.add(g, col, K.M(x, 0, 0)); };
  // brass collars: at both ends (the right one rides the lid) + either side of the rings
  oct(1.06, 0.14, -CLX + 0.07, B.core, bqBrass(WOOD.brass), WOOD.brass); oct(1.06, 0.14, CLX - 0.07, B.lidB, bqBrass(WOOD.brass), WOOD.brass);
  oct(1.13, 0.06, RG.x0 - 0.04, B.core, bqBrass(WOOD.brass), WOOD.brass); oct(1.13, 0.06, RG.x1 + 0.04, B.core, bqBrass(WOOD.brass), WOOD.brass);
  // 🔤 the 5 rings: the word's letter on the front row, other letters round the ring
  const WL = M.locks.find(l => l.word), RS = BXE.RING_N, word = WL ? WL.word.w : 'MAPLE', NR = word.length, wd = (RG.x1 - RG.x0) / NR;
  const RD = bxDisc(), RN = RD.ring || {lo: '#9C6E22', hi: '#EBC56A', seam: 'rgba(58,36,24,.55)', ink: '#3A2418', shine: 'rgba(255,246,214,.7)'};   /* 🔮 neon rings on Glass Tech */
  for(let k = 0; k < NR; k++){ const cv = document.createElement('canvas'); cv.width = RS * 128; cv.height = 128; const g = cv.getContext('2d');
    for(let c = 0; c < RS; c++){ const x0 = c * 128, gr = g.createLinearGradient(x0, 0, x0 + 128, 0); gr.addColorStop(0, RN.lo); gr.addColorStop(0.5, RN.hi); gr.addColorStop(1, RN.lo);
      g.fillStyle = gr; g.fillRect(x0, 0, 128, 128); g.fillStyle = RN.seam; g.fillRect(x0, 0, 3, 128);
      const ch = WL ? WL.word.rings[k][c] : word[k]; g.save(); g.translate(x0 + 64, 64); g.rotate(-Math.PI / 2); g.scale(1.9, 1); g.font = "800 104px Fredoka, 'Nunito', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle';
      if(RN.glow){ g.shadowColor = RN.glow; g.shadowBlur = 14; } else { g.fillStyle = RN.shine; g.fillText(ch, 2, 6); } g.fillStyle = RN.ink; g.fillText(ch, 0, 4); g.restore(); }
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const ap = 1.09, geo = new T.CylinderGeometry(ap / Math.cos(Math.PI / RS), ap / Math.cos(Math.PI / RS), wd - 0.03, RS, 1, true, -Math.PI / RS); geo.rotateZ(-Math.PI / 2);
    const ring = new T.Mesh(geo, RD.ring ? new T.MeshBasicMaterial({map: tex}) : new T.MeshToonMaterial({map: tex, gradientMap: K.TOON.gradientMap})); ring.position.x = RG.x0 + wd * (k + 0.5); ring.userData.ring = k; ring.userData.part = 'ring' + k; if(WL) ring.userData.lockId = WL.id; Gs.box.add(ring);
    oct(1.0, wd - 0.03, RG.x0 + wd * (k + 0.5), B.core, bqBrass(WOOD.brassD, {pat: 0}), WOOD.brassD); }
  // the reading line: 2 brass rails along the front row + a red arrow at each end
  [-1, 1].forEach(sy => r4Bar(B.core, [RG.x0 - 0.1, sy * 0.25, 1.12], [RG.x1 + 0.1, sy * 0.25, 1.12], [0, 0, 1], 0.05, bqBrass(WOOD.brass), WOOD.brass));
  [-1, 1].forEach(sx => B.core.add(K.G.prism, '#C0392B', K.M(sx * (RG.x1 + 0.16), 0, 1.1, 0, 0, sx * Math.PI / 2, 0.16, 0.14, 0.04)));
  r4Wire(); r4Lid(B, [CLX, 0, -1.0], Math.PI / 2);
  W.inner.scale.set(0.6, 1, 0.6); }
const CLX = 2.0;
/* 💎 the star gem: brass claw setting (girdle band + 6 claws) + a stem and a round foot · the table's crystal window */
function gemShell(M, B){ const T = K.T, S = BXE.shapeOf('gem'), Gs = r4Groups(B), F = BXE.FACES, tb = F[4], cr = F[0], GR = cr.w * 2, GGY = 0.09, GCY = 1.95, GTY = tb.c[1];
  const vtx = k => { const a = Math.PI / 6 + k * Math.PI / 3; return [Math.sin(a), Math.cos(a)]; }, girdle = [];
  for(let k = 0; k < 6; k++){ const [s0, c0] = vtx(k), [s1, c1] = vtx(k + 1), A = [s0 * GR, GGY, c0 * GR], Bp = [s1 * GR, GGY, c1 * GR], Cp = [s1 * GR, -GGY, c1 * GR], D = [s0 * GR, -GGY, c0 * GR]; girdle.push([...A, ...D, ...Cp], [...A, ...Cp, ...Bp]); }
  r4Hull(M, B, {et: 0.06, brassEdge: () => true, bt: 0.055});
  const gb = new T.BufferGeometry(); gb.setAttribute('position', new T.Float32BufferAttribute(girdle.flat(), 3)); gb.computeVertexNormals(); if(BQ.on) B.core.paintV(gb, bqBrass(WOOD.brass), null); else B.core.add(gb, WOOD.brass);
  r4Mosaic(M, B, {});
  F.forEach((f, fi) => r4Token(Gs, fi, 0, fi === 4 ? -0.86 : fi >= 7 ? -0.1 : f.h - 0.17, fi === 4 ? 0.2 : 0.17));
  // 6 claws: up the girdle + over the crown's corner
  for(let k = 0; k < 6; k++){ const [s, c] = vtx(k), o = 0.05, a = [s * (GR + o), -0.32, c * (GR + o)], b = [s * (GR + o), GGY + 0.05, c * (GR + o)], up = [s * (GR - 0.42) + s * o, GGY + 0.5, c * (GR - 0.42) + c * o];
    r4Bar(B.core, a, b, [s, 0, c], 0.1, bqBrass(WOOD.brass), WOOD.brass); r4Bar(B.core, b, up, [s, 0.6, c], 0.09, bqBrass(WOOD.brass), WOOD.brass);
    if(BQ.on) B.core.paintV(bqHead(0.12), bqBrass(WOOD.brassD, {pat: 0}), K.M(up[0], up[1], up[2], -Math.PI / 2 + 0.6, 0, 0)); }
  // the stem + round foot under the point
  if(W.PR){ const st = bqUp([[0, 0], [0.75, 0], [0.78, 0.07], [0.55, 0.12], [0.2, 0.2], [0.13, 0.42], [0.22, 0.47], [0.24, 0.52], [0, 0.52]], 12);
    const G2 = window.BoxGlass && BoxGlass.on(); if(G2) B.core.finish('satin'); if(BQ.on) B.core.paintV(st, G2 ? BoxGlass.steel('#46558C') : bqBrass(WOOD.brass), K.M(0, -GCY - 0.32, 0)); else B.core.add(st, WOOD.brass, K.M(0, -GCY - 0.32, 0)); if(G2) B.core.finish('chrome'); }
  // ✨ the table's crystal window (the light comes out here) — when no lock sits in the middle
  if(!B.pods.some(p => p.f === 4 && Math.abs(p.u) < 0.3 && Math.abs(p.v) < 0.3)){ const lens = new T.CylinderGeometry(0.26, 0.3, 0.06, 6); lens.rotateX(Math.PI / 2);
    const m = new T.Mesh(lens, new T.MeshBasicMaterial({color: 0xBFF3EC, transparent: true, opacity: 0.85})); m.matrixAutoUpdate = false; m.matrix.copy(onFace(4, K.M(0, 0, 0.04))); m.raycast = () => {}; Gs.lid.add(m);
    const glow = new T.Mesh(new T.CircleGeometry(0.42, 6), new T.MeshBasicMaterial({color: 0xFFE9A0, transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending})); glow.matrixAutoUpdate = false; glow.matrix.copy(onFace(4, K.M(0, 0, 0.075))); glow.raycast = () => {}; Gs.lid.add(glow); }
  r4Lid(B, S.lidAt);
  W.inner.scale.set(1, 1, 1); }
const R4SHELLS = {lantern: lanternShell, cryptex: tubeShell, gem: gemShell};
/* 🧊 the mini model for 🔷🛢💎: every face = a CSS div placed by its own u / v / n (clip-path = its outline) */
function r4Mini(c, k){ const F = BXE.FACES, ext = {lantern: 1.45, cryptex: 2.05, gem: 2.2}[k] || 1.5, S = 24 / ext, fl = a => [a[0], -a[1], a[2]];
  c.style.width = c.style.height = '0px'; c.style.left = '42px'; c.style.top = '42px';
  F.forEach((f, i) => { const w = (f.w || 1) * S, h = (f.h || 1) * S, u = fl(f.u), v = fl(f.v).map(x => -x), n = fl(f.n), t = fl(f.c || f.n).map(x => x * S), d = document.createElement('div');
    d.className = 'fc' + (i === 4 ? ' lid' : ''); d.dataset.f = i; d.textContent = f.glyph;
    const P = r4Pts(f), clip = f.poly ? 'clip-path:polygon(' + P.map(q => ((q[0] / (f.w || 1) + 1) * 50).toFixed(1) + '% ' + ((1 - q[1] / (f.h || 1)) * 50).toFixed(1) + '%').join(',') + ');border-radius:0;' : '';
    d.style.cssText = 'inset:auto;right:auto;bottom:auto;left:' + (-w).toFixed(1) + 'px;top:' + (-h).toFixed(1) + 'px;width:' + (2 * w).toFixed(1) + 'px;height:' + (2 * h).toFixed(1) + 'px;font-size:' + Math.max(7, Math.min(16, Math.min(w, h) * 1.3)).toFixed(0) + 'px;' + clip +
      'transform:matrix3d(' + [...u, 0, ...v, 0, ...n, 0, ...t, 1].map(x => (Math.round(x * 1e4) / 1e4)).join(',') + ')';
    c.appendChild(d); });
  return true; }

/* 🔤 the letter rings play (pb-r4d): tap a ring = it rolls one letter up · the right letter clicks + stays (no wrong move) · 💡 names the ring + its letter ·
   a lock that hid a letter pops a brass letter tag when it opens (ring 1's letter first) */
function r4LetterTex(ch, k){ const D = bxDisc(), key = 'L' + (D.k || '') + ch + k; return R4TEX[key] || (R4TEX[key] = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), C = 48;
  g.fillStyle = D.dark; g.beginPath(); g.arc(C, C, 45, 0, 7); g.fill(); const gr = g.createRadialGradient(C * 0.8, C * 0.7, 4, C, C, 40); gr.addColorStop(0, D.hi); gr.addColorStop(1, D.mid); g.fillStyle = gr; g.beginPath(); g.arc(C, C, 40, 0, 7); g.fill();
  g.font = "800 52px Fredoka, 'Nunito', sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = D.dark; g.fillText(ch, C, C - 2);
  g.font = "800 19px Fredoka, 'Nunito', sans-serif"; g.fillStyle = D.red; g.fillText(String(k + 1), C, C + 31);
  const t = new K.T.CanvasTexture(c); t.colorSpace = K.T.SRGBColorSpace; return new K.T.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.4}); })()); }
function r4LetterTag(P){ const l = P.l; if(!l.letter || P.letterTag) return; const m = new K.T.Mesh(new K.T.PlaneGeometry(l.r * 1.05, l.r * 1.05), r4LetterTex(l.letter.ch, l.letter.k)); m.position.set(l.r * 0.55, -l.r * 0.55, 0.33); m.raycast = () => {}; P.g.add(m); P.letterTag = m; }
function r4Ring(P, k){ return P.parts['ring' + k]; }
function r4RingSet(P, k){ return P.l.steps.slice(0, P.l.step).some(s => s.k === k); }
function r4Roll(P, k){ const rg = r4Ring(P, k); if(!rg) return; const want = P.ringAt[k] * Math.PI * 2 / BXE.RING_N, from = rg.rotation.x, t0 = performance.now();
  const step = () => { const q = Math.min(1, (performance.now() - t0) / 170); rg.rotation.x = from + (want - from) * (1 - Math.pow(1 - q, 3)); if(q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
function r4Wire(){ if(r4Wire.done) return; r4Wire.done = 1;
  const mk = window.makeLock; window.makeLock = function(l, parent){ if(l.mod !== 'word'){ const P = mk(l, parent); if(l.letter && l.open) r4LetterTag(P); return P; }
    const P = mk(Object.assign({}, l, {mod: 'button', steps: [{v: 'press'}]}), parent); P.l = l; P.g.children.slice().forEach(c => { P.g.remove(c); W.CH && W.CH.disposeTree && W.CH.disposeTree(c); }); W.parts = W.parts.filter(o => o !== P.g);   /* 🐞 pb-fix1: the stand-in red button came back (the loop shows it again): it covered the middle letter, and a tap on it was a wrong move */ P.ringBusy = []; P.parts = {}; P.ringAt = l.word.rings.map(() => 0);
    parent.children.forEach(c => { const k = c.userData.ring; if(k === undefined) return; P.parts['ring' + k] = c; W.parts.push(c);
      if(r4RingSet(P, k)){ P.ringAt[k] = l.word.at[k]; c.rotation.x = P.ringAt[k] * Math.PI * 2 / BXE.RING_N; c.material.color.set('#FFE7A0'); } });   /* ⏩ a saved box: the set rings stay set */
    return P; };
  const tp = window.tapPart; window.tapPart = function(h){ const P = W.locks[h.id]; if(!P || P.l.mod !== 'word' || !/^ring\d/.test(h.part)) return tp(h);
    if(!lockActive(h.id)){ ENG.input(G.M, h.id, {v: 'press'}); flushEvents(); return; }
    const k = Number(h.part.slice(4)); if(r4RingSet(P, k) || P.ringBusy[k]){ sfx('press'); return; }   /* 🐞 pb-fix1 a quick extra tap never turns a ring past the letter it just found */
    P.ringAt[k] = (P.ringAt[k] + 1) % BXE.RING_N; r4Roll(P, k); sfx('turn'); if(P.ringAt[k] === P.l.word.at[k]){ P.ringBusy[k] = 1; setTimeout(() => { P.ringBusy[k] = 0; if(W.locks[h.id] === P) move(h.id, {v: 'ring', k}); }, 190); } };
  const pf = window.partFor; window.partFor = function(P, n){ if(P && P.l.mod === 'word' && n.v === 'ring') return r4Ring(P, n.k) || P.g; return pf(P, n); };
  const tw = window.tipWord; window.tipWord = function(n){ const P = W.locks[n.lock]; if(P && P.l.mod === 'word' && n.v === 'ring') return '🔤 Turn ring ' + (n.k + 1) + ' till it shows ' + P.l.word.w[n.k]; return tw(n); };
  const oe = window.onEvent; window.onEvent = function(e){ oe.apply(this, arguments); const P = e && e.lock !== undefined ? W.locks[e.lock] : null; if(!P) return;
    if(e.type === 'open' && P.l.letter){ r4LetterTag(P); const L = P.l.letter; setTimeout(() => { if(G && !G.M.over) say('🔤 Letter ' + (L.k + 1) + ' of the word: ' + L.ch, 'good'); }, 1500); }
    if(e.type === 'open' && e.next >= 0 && G.M.locks[e.next].word) setTimeout(() => { if(G && !G.M.over) say('🔤 The letter tube! Spell the word on the rings — its letters hid on the locks you opened', 'good'); }, 3200);
    if(e.type === 'step' && P.l.mod === 'word'){ const rg = r4Ring(P, e.k); if(rg){ rg.material.color.set('#FFE7A0'); burst(rg, 6, 0.05); } } }; }
})();
