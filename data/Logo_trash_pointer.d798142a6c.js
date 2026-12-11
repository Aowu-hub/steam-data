// 🏷️ LOGO trash-pointer START — ♻️ Trash Pointer, drawn in code (gl-r32, from its game + card scene; Aowu 2026-12-11 22:00 "ok go" → 22:05 "ok" on the gl-r32p look test)
// TRASH / POINTER, the O is a recycle badge; the pointer flicks a bottle along a dotted arc into the blue bin (blue · green · grey bins). badge = bin + bottle + pointer.
// kinds main (cover) · wide (title row) · badge · one look (classic)
GameLogos.add('trash-pointer', (function () {
  var TAU = Math.PI * 2;
  // gl-r32 word helper: parts = [{s:'TEXT'} | {w: width × sz, halo(x, base), put(x, base)}], cols(j) → [top, mid, bottom] per letter (global index),
  // dy(j) → letter lift; fits inside maxW (size shrinks). Halos for every piece first, then letters, gloss, drawn pieces. Returns {x0, x1, at[], sz}.
  function wordParts(g, T, L, parts, cx, base, sz, cols, o2) {
    o2 = o2 || {}; var N = 0; parts.forEach(function (p) { p.j0 = N; N += p.s ? p.s.length : 1; });
    function measure(z) { var sp = z * (o2.sp || 0.02); g.save(); g.font = '700 ' + z + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * z; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
      return { ws: ws, sp: sp, W: ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1) }; }
    var M = measure(sz); if (o2.maxW && M.W > o2.maxW) { sz = sz * o2.maxW / M.W; M = measure(sz); }
    var x = cx - M.W / 2, at = []; parts.forEach(function (p, i) { at.push(x + M.ws[i] / 2); x += M.ws[i] + M.sp; });
    function opt(p, halo) { var q = { spacing: M.sp, dark: L.dark, outline: sz * 0.19, depth: sz * (o2.depth || 0.08), wave: function (j) { return o2.dy ? o2.dy(j + p.j0) * sz : 0; },
      face: function (j) { var c = cols(j + p.j0); return [0, c[0], 0.5, c[1], 1, c[2]]; } };
      if (halo) { q.dark = L.rim; q.outline = sz * 0.36; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p, true)); else if (p.halo) p.halo(at[i], base, sz); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p)); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(p), 0.55); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base, sz); });
    return { x0: cx - M.W / 2, x1: cx + M.W / 2, at: at, sz: sz };
  }
  function tri(c) { return [T0.shade(c, 0.45), c, T0.shade(c, -0.25)]; }
  var T0 = GameLogos.tools;
  // badge frame: rounded square in the game's two colours, cream rim, dark edge; paint(fn) inside a clip
  function badge(g, T, L, px, inside) { var big = px >= 90;
    if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
    T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.rim; g.fill(); if (big) g.restore();
    T.rr(g, 38, 38, 324, 324, 66); g.fillStyle = T.lin(g, 0, 38, 0, 362, [0, L.bg[0], 1, L.bg[1]]); g.fill();
    g.save(); T.rr(g, 38, 38, 324, 324, 66); g.clip(); inside(big); g.restore();
    T.rr(g, 38, 38, 324, 324, 66); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); }
  function blob(g, T, L, x, y, r, col, sh) {   // a soft round shape with dark rim + shine (sh: 'c' circle · 's' square · 't' triangle · 'h' heart · 'p' star)
    function path(k) { g.beginPath(); if (sh === 's') T.rr(g, x - r * k, y - r * k, 2 * r * k, 2 * r * k, r * 0.3 * k); else if (sh === 't') { g.moveTo(x, y - r * 1.1 * k); g.lineTo(x + r * 1.05 * k, y + r * 0.8 * k); g.lineTo(x - r * 1.05 * k, y + r * 0.8 * k); g.closePath(); }
      else if (sh === 'p') T.star(g, x, y + r * 0.08, r * 1.15 * k, r * 0.55 * k, 5); else g.arc(x, y, r * k, 0, TAU); }
    g.save(); g.lineJoin = 'round'; path(1); g.lineWidth = Math.max(2, r * 0.22); g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.35, r * 0.1, r * 1.3, [0, T.shade(col, 0.45), 0.5, col, 1, T.shade(col, -0.2)]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.12, -0.6, 0, TAU); g.fill(); g.restore(); }
  function haloShape(g, L, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = L.rim; g.fill(); }
  function sparks(g, T, pts) { pts.forEach(function (p) { T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.95); }); }
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var L0 = { dark: '#173A2A', rim: '#F4FFF2', bg: ['#D9F7C9', '#7ED957'], bins: ['#3D7DD8', '#22A04A', '#6B7280'], bottle: ['#BDE9FF', '#7DD3FC', '#2563EB'], grass: '#5CC45A',
    letters: ['#7ED957', '#2FA36B'], recycle: '#22A04A' };
  var LOOK = { classic: L0 };
  function binShape(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w / 2, y - h); g.lineTo(x + w / 2, y - h); g.lineTo(x + w * 0.4, y); g.lineTo(x - w * 0.4, y); g.closePath(); }
  function bin(g, T, L, x, y, w, c, sym, halo) { var h = w * 0.95; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (halo) { binShape(g, x, y, w + 28, h + 30); g.fillStyle = L.rim; g.fill(); g.restore(); return; }
    binShape(g, x, y, w, h); g.lineWidth = w * 0.07; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, x - w / 2, 0, x + w / 2, 0, [0, T.shade(c, 0.3), 0.5, c, 1, T.shade(c, -0.25)]); g.fill();
    T.rr(g, x - w * 0.58, y - h - w * 0.2, w * 1.16, w * 0.2, w * 0.08); g.fillStyle = L.dark; g.fill(); T.rr(g, x - w * 0.54, y - h - w * 0.17, w * 1.08, w * 0.13, w * 0.06); g.fillStyle = T.shade(c, -0.15); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = w * 0.04; [-0.18, 0.18].forEach(function (k) { g.beginPath(); g.moveTo(x + k * w, y - h * 0.82); g.lineTo(x + k * w * 0.85, y - h * 0.12); g.stroke(); });
    if (sym === 'r') recycle(g, L, x, y - h * 0.48, w * 0.22, '#FFFFFF'); else if (sym === 'l') { g.fillStyle = '#BBF7D0'; g.beginPath(); g.moveTo(x - w * 0.1, y - h * 0.3); g.quadraticCurveTo(x - w * 0.2, y - h * 0.72, x + w * 0.12, y - h * 0.74); g.quadraticCurveTo(x + w * 0.16, y - h * 0.4, x - w * 0.1, y - h * 0.3); g.fill(); }
    else { g.beginPath(); g.arc(x, y - h * 0.5, w * 0.12, 0, TAU); g.fillStyle = '#D1D5DB'; g.fill(); }
    g.restore(); }
  function recycle(g, L, x, y, r, col) { g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = r * 0.28; g.lineCap = 'round';
    for (var i = 0; i < 3; i++) { var a0 = -Math.PI / 2 + i * TAU / 3 + 0.35, a1 = a0 + TAU / 3 - 0.7; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke();
      var ex = x + Math.cos(a1) * r, ey = y + Math.sin(a1) * r, t = a1 + Math.PI / 2; g.beginPath(); g.moveTo(ex + Math.cos(t) * r * 0.42, ey + Math.sin(t) * r * 0.42); g.lineTo(ex + Math.cos(t - 2.3) * r * 0.34, ey + Math.sin(t - 2.3) * r * 0.34); g.lineTo(ex + Math.cos(t + 2.3) * r * 0.34, ey + Math.sin(t + 2.3) * r * 0.34); g.closePath(); g.fill(); }
    g.restore(); }
  // the O of POINTER: a green recycle badge
  function recO(g, T, L, x, base, s, halo) { var r = s * 0.37, cy = base - r; if (halo) { haloShape(g, L, x, cy, r + s * 0.17); return; }
    g.beginPath(); g.arc(x, cy, r + s * 0.07, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(x, cy, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, cy - r * 0.3, r * 0.1, r * 1.2, [0, '#8FE48A', 0.6, L.recycle, 1, '#16743A']); g.fill();
    recycle(g, L, x, cy + r * 0.04, r * 0.56, '#FFFFFF'); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - r * 0.45, cy - r * 0.5, r * 0.2, r * 0.1, -0.7, 0, TAU); g.fill(); }
  function bottle(g, T, L, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
    function sh() { g.beginPath(); g.moveTo(-14, -18); g.quadraticCurveTo(-14, -30, -6, -36); g.lineTo(-6, -46); g.lineTo(6, -46); g.lineTo(6, -36); g.quadraticCurveTo(14, -30, 14, -18); g.lineTo(14, 30); g.quadraticCurveTo(14, 36, 8, 36); g.lineTo(-8, 36); g.quadraticCurveTo(-14, 36, -14, 30); g.closePath(); }
    sh(); g.lineWidth = 18; g.strokeStyle = L.rim; g.stroke(); sh(); g.lineWidth = 5; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -14, 0, 14, 0, [0, L.bottle[0], 0.5, L.bottle[1], 1, '#4FA9D8']); g.fill();
    T.rr(g, -8, -56, 16, 12, 3); g.fillStyle = L.bottle[2]; g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.6; T.rr(g, -8, -14, 5, 36, 2.5); g.fill(); g.restore(); }
  // the pointer: a fat arrow cursor (the game's pointer) — tip at x, y
  function pointer(g, T, L, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
    function sh() { g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 74); g.lineTo(18, 58); g.lineTo(30, 86); g.lineTo(44, 80); g.lineTo(32, 52); g.lineTo(54, 52); g.closePath(); }
    sh(); g.lineWidth = 22; g.strokeStyle = L.rim; g.stroke(); sh(); g.lineWidth = 7; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = '#FFFFFF'; g.fill(); g.restore(); }
  function arc(g, L, p, w) { g.save(); g.setLineDash([w * 1.2, w * 1.6]); g.strokeStyle = 'rgba(23,58,42,.55)'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); g.restore(); }
  function col(j) { return tri(L0.letters[j % 2]); }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    var oRec = { w: 0.86, halo: function (x, b, z) { recO(g, T, L, x, b, z, true); }, put: function (x, b, z) { recO(g, T, L, x, b, z); } };
    if (kind === 'badge') { badge(g, T, L, px, function (big) { bin(g, T, L, 200, 336, 190, L.bins[0], 'r'); bottle(g, T, L, 214, 104, big ? 1.2 : 1.4, 0.5); if (big) { pointer(g, T, L, 86, 76, 0.9, -0.3); arc(g, L, [120, 150, 170, 70, 200, 120], 7); } }); return; }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    if (wide) { wordParts(g, T, L, [{ s: 'TRASH' }, { w: 0.2, put: function () {} }, { s: 'P' }, oRec, { s: 'INTER' }], 410, 150, 130, function (j) { return col(j); }, { sp: 0.03, maxW: 760 }); return; }
    g.save(); g.translate(380, 230); g.scale(1, 0.62); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(126,217,87,.25)', 1, 'rgba(126,217,87,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    // the three bins on the right of TRASH, the bottle flying into the blue one
    var bx = [520, 610, 700]; bx.forEach(function (x, i) { bin(g, T, L, x, 214, 76, L.bins[i], ['r', 'l', 'g'][i], true); }); bx.forEach(function (x, i) { bin(g, T, L, x, 214, 76, L.bins[i], ['r', 'l', 'g'][i]); });
    if (!small) { arc(g, L, [110, 70, 330, -20, 500, 80], 6); pointer(g, T, L, 58, 40, 0.75, -0.25); }
    bottle(g, T, L, 486, 74, 0.9, 0.6);
    wordParts(g, T, L, [{ s: 'TRASH' }], 230, 210, 150, col, { sp: 0.03, maxW: 390 });
    wordParts(g, T, L, [{ s: 'P' }, oRec, { s: 'INTER' }], 380, 370, 150, function (j) { return col(j + 1); }, { sp: 0.03, maxW: 690 });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO trash-pointer END
