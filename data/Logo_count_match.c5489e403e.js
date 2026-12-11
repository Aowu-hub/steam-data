// 🏷️ LOGO count-match START — 🔢 Count & Match, drawn in code (gl-r32, from its game + card scene; Aowu 2026-12-11 22:00 "ok go" → 22:05 "ok" on the gl-r32p look test)
// COUNT & / MATCH, the O of COUNT is an apple; a basket of 3 apples + number cards 2 and 3 ✓. badge = 3 apples over the ✓ 3 card.
// kinds main (cover) · wide (title row) · badge · one look (classic)
GameLogos.add('count-match', (function () {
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
  var L0 = { dark: '#16304F', rim: '#F4FBFF', bg: ['#CFEFFF', '#5BC0F8'], apple: ['#FF8A80', '#EF3B3B', '#B71C1C'], leaf: '#3CB04A', stem: '#5B3A1A',
    basket: ['#E4B57E', '#C98E55', '#8E5E2E'], card: '#FFFFFF', ok: '#22C55E', letters: ['#5BC0F8', '#2D7FD3', '#FFC21A', '#22C55E'] };
  var LOOK = { classic: L0 };
  function apple(g, T, L, x, y, r, halo) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    function body(k) { g.beginPath(); g.moveTo(x, y - r * 0.7); g.bezierCurveTo(x + r * 0.5, y - r * 1.1, x + r * 1.15, y - r * 0.6, x + r * 0.95, y + r * 0.2); g.bezierCurveTo(x + r * 0.8, y + r * 0.9, x + r * 0.3, y + r * 1.05, x, y + r * 0.85);
      g.bezierCurveTo(x - r * 0.3, y + r * 1.05, x - r * 0.8, y + r * 0.9, x - r * 0.95, y + r * 0.2); g.bezierCurveTo(x - r * 1.15, y - r * 0.6, x - r * 0.5, y - r * 1.1, x, y - r * 0.7); g.closePath(); }
    if (halo) { body(); g.lineWidth = r * 0.7; g.strokeStyle = L.rim; g.stroke(); g.fillStyle = L.rim; g.fill(); g.beginPath(); g.arc(x + r * 0.2, y - r * 1.1, r * 0.45, 0, TAU); g.fill(); g.restore(); return; }
    g.strokeStyle = L.dark; g.lineWidth = r * 0.24; g.beginPath(); g.moveTo(x, y - r * 0.6); g.quadraticCurveTo(x + r * 0.05, y - r * 1.05, x + r * 0.25, y - r * 1.25); g.stroke(); g.strokeStyle = L.stem; g.lineWidth = r * 0.12; g.stroke();
    g.beginPath(); g.moveTo(x + r * 0.1, y - r * 0.95); g.quadraticCurveTo(x + r * 0.6, y - r * 1.45, x + r * 0.95, y - r * 1.05); g.quadraticCurveTo(x + r * 0.5, y - r * 0.75, x + r * 0.1, y - r * 0.95); g.fillStyle = L.leaf; g.fill(); g.lineWidth = r * 0.09; g.strokeStyle = L.dark; g.stroke();
    body(); g.lineWidth = r * 0.2; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.3, r * 0.1, r * 1.3, [0, L.apple[0], 0.5, L.apple[1], 1, L.apple[2]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x - r * 0.45, y - r * 0.25, r * 0.14, r * 0.26, 0.4, 0, TAU); g.fill(); g.restore(); }
  function card(g, T, L, x, y, s, n, good) { g.save(); g.lineJoin = 'round'; T.rr(g, x - s * 0.62, y - s * 0.62, s * 1.24, s * 1.24, s * 0.26); g.fillStyle = L.rim; g.fill();
    T.rr(g, x - s * 0.5, y - s * 0.5, s, s, s * 0.2); g.fillStyle = L.dark; g.fill(); T.rr(g, x - s * 0.43, y - s * 0.43, s * 0.86, s * 0.86, s * 0.16); g.fillStyle = good ? '#BBF7D0' : L.card; g.fill();
    g.fillStyle = L.dark; g.font = '700 ' + s * 0.7 + 'px ' + T.FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, y + s * 0.04);
    if (good) { g.beginPath(); g.arc(x + s * 0.45, y - s * 0.45, s * 0.24, 0, TAU); g.fillStyle = L.ok; g.fill(); g.lineWidth = s * 0.06; g.strokeStyle = L.dark; g.stroke(); g.strokeStyle = '#FFFFFF'; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(x + s * 0.34, y - s * 0.45); g.lineTo(x + s * 0.43, y - s * 0.36); g.lineTo(x + s * 0.57, y - s * 0.55); g.stroke(); }
    g.restore(); }
  function basket(g, T, L, x, y, w) { g.save(); g.lineJoin = 'round'; function sh() { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w * 0.4, y + w * 0.34); g.quadraticCurveTo(x, y + w * 0.42, x - w * 0.4, y + w * 0.34); g.closePath(); }
    sh(); g.lineWidth = w * 0.1; g.strokeStyle = L.rim; g.stroke(); sh(); g.lineWidth = w * 0.04; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, y, 0, y + w * 0.4, [0, L.basket[0], 1, L.basket[2]]); g.fill();
    g.strokeStyle = 'rgba(90,50,20,.45)'; g.lineWidth = w * 0.016; for (var i = 1; i < 3; i++) { g.beginPath(); g.moveTo(x - w * (0.5 - i * 0.03), y + i * w * 0.11); g.lineTo(x + w * (0.5 - i * 0.03), y + i * w * 0.11); g.stroke(); } g.restore(); }
  function col(j) { return tri(L0.letters[j % 2]); }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') { badge(g, T, L, px, function (big) { basket(g, T, L, 200, 196, 250); [[136, 178], [200, 160], [264, 178]].forEach(function (p) { apple(g, T, L, p[0], p[1], 40); }); card(g, T, L, 200, 300, 86, '3', true); }); return; }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    var oApple = function (big) { return { w: 0.8, halo: function (x, b, z) { apple(g, T, L, x, b - z * 0.36, z * 0.36, true); }, put: function (x, b, z) { apple(g, T, L, x, b - z * 0.36, z * 0.36); } }; };
    if (wide) { wordParts(g, T, L, [{ s: 'C' }, oApple(), { s: 'UNT' }, { w: 0.12, put: function () {} }, { s: '&' }, { w: 0.12, put: function () {} }, { s: 'MATCH' }], 410, 150, 130, function (j) { return j === 6 ? tri(L.letters[2]) : col(j); }, { sp: 0.03, maxW: 760 }); return; }
    g.save(); g.translate(380, 230); g.scale(1, 0.62); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(91,192,248,.22)', 1, 'rgba(91,192,248,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    // right: a basket of 3 apples + the matching number card
    basket(g, T, L, 600, 150, 200); [[548, 140], [600, 124], [652, 140]].forEach(function (p) { apple(g, T, L, p[0], p[1], 30); });
    if (!small) { card(g, T, L, 560, 300, 70, '2'); card(g, T, L, 660, 300, 76, '3', true); }
    wordParts(g, T, L, [{ s: 'C' }, oApple(), { s: 'UNT' }, { w: 0.12, put: function () {} }, { s: '&' }], 270, 196, 140, function (j) { return j === 6 ? tri(L.letters[2]) : col(j); }, { sp: 0.03, maxW: 470 });
    wordParts(g, T, L, [{ s: 'MATCH' }], 270, 360, 140, function (j) { return col(j + 1); }, { sp: 0.03, maxW: 470 });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO count-match END
