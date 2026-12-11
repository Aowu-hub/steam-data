// 🏷️ LOGO color-match START — 🎨 Color Match, drawn in code (gl-r32, from its game + card scene; Aowu 2026-12-11 22:00 "ok go" → 22:05 "ok" on the gl-r32p look test)
// COLOR over MATCH, both words in the same colour order so every letter has its twin; a paintbrush, shape blobs (circle · square · triangle · star). badge = 4 coloured shapes.
// kinds main (cover) · wide (title row) · badge · one look (classic)
GameLogos.add('color-match', (function () {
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
  var L0 = { dark: '#3A1F3D', rim: '#FFF6FA', bg: ['#FFD3E1', '#FF8FB1'], wood: ['#E2AE7A', '#B7794A'], paint: ['#EF4444', '#FFC21A', '#3D7DD8', '#22C55E', '#A35CF0'] };
  var LOOK = { classic: L0 };
  // the paintbrush: tip at x, y, angle a, s = scale; col = the paint on the tip
  function brush(g, T, L, x, y, a, s, col, halo) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
    function handle() { T.rr(g, -9, 46, 18, 110, 9); } function ferrule() { T.rr(g, -14, 22, 28, 30, 5); } function tip() { g.beginPath(); g.moveTo(-14, 24); g.quadraticCurveTo(-16, -4, 0, -26); g.quadraticCurveTo(16, -4, 14, 24); g.closePath(); }
    if (halo) { g.fillStyle = L.rim; g.lineWidth = 26; g.strokeStyle = L.rim; [handle, ferrule, tip].forEach(function (f) { f(); g.fill(); g.stroke(); }); g.restore(); return; }
    handle(); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -9, 0, 9, 0, [0, L.wood[0], 1, L.wood[1]]); g.fill();
    ferrule(); g.stroke(); g.fillStyle = T.lin(g, -14, 0, 14, 0, [0, '#F1F4F8', 0.5, '#B9C2CE', 1, '#8792A2']); g.fill();
    tip(); g.stroke(); g.fillStyle = T.lin(g, 0, -26, 0, 24, [0, T.shade(col, 0.3), 1, T.shade(col, -0.2)]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-5, 2, 3, 10, 0.2, 0, TAU); g.fill(); g.restore(); }
  function splat(g, T, L, x, y, r, col, seed) { var R = T.rng(seed); g.save(); g.lineJoin = 'round';
    function sh(k) { g.beginPath(); for (var i = 0; i <= 12; i++) { var a = i * TAU / 12, q = r * (0.85 + R.v[i % 12] * 0.3) * k; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); }
    R.v = []; for (var i = 0; i < 12; i++) R.v.push(R());
    sh(1); g.lineWidth = r * 0.2; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = col; g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.35, r * 0.22, r * 0.12, -0.6, 0, TAU); g.fill(); g.restore(); }
  // letters: COLOR and MATCH share the same colour order — every letter has its twin (the game: match the colours)
  function col(j) { return tri(L0.paint[(j % 5)]); }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') { badge(g, T, L, px, function (big) {
      var S = [['c', 0], ['s', 1], ['t', 2], ['p', 3]]; S.forEach(function (q, i) { var x = 140 + (i % 2) * 120, y = 140 + Math.floor(i / 2) * 120; blob(g, T, L, x, y, big ? 40 : 48, L.paint[q[1]], q[0]); });
      if (big) brush(g, T, L, 312, 96, 0.7, 0.9, L.paint[0]); }); return; }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    if (wide) { var w1 = wordParts(g, T, L, [{ s: 'COLOR' }, { w: 0.25, put: function () {} }, { s: 'MATCH' }], 410, 150, 130, function (j) { return col(j > 5 ? j - 6 : j); }, { sp: 0.03, maxW: 740 });
      if (!small) { blob(g, T, L, 30, 44, 14, L.paint[2], 't'); blob(g, T, L, 792, 150, 14, L.paint[4], 'p'); } return; }
    g.save(); g.translate(380, 230); g.scale(1, 0.62); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(255,143,177,.22)', 1, 'rgba(255,143,177,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    if (!small) { [[70, 80, 26, 0, 'c'], [700, 360, 30, 3, 'p'], [56, 330, 24, 2, 't'], [690, 250, 20, 1, 's']].forEach(function (b) { blob(g, T, L, b[0], b[1], b[2], L.paint[b[3]], b[4]); }); }
    brush(g, T, L, 650, 100, 0.6, 1.25, L.paint[4], true); brush(g, T, L, 650, 100, 0.6, 1.25, L.paint[4]);
    if (!small) { g.save(); g.strokeStyle = L.paint[4]; g.lineWidth = 12; g.globalAlpha = 0.85; g.beginPath(); g.moveTo(626, 70); g.quadraticCurveTo(590, 36, 546, 52); g.stroke(); g.restore(); }
    wordParts(g, T, L, [{ s: 'COLOR' }], 340, 196, 150, col, { sp: 0.03, maxW: 520 });
    wordParts(g, T, L, [{ s: 'MATCH' }], 400, 360, 150, col, { sp: 0.03, maxW: 560 });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO color-match END
