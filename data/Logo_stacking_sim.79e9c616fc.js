// 🏷️ LOGO stacking-sim START — 📦 Stack It!, drawn in code (gl-r32, from its game + card scene; Aowu 2026-12-11 22:00 "ok go" → 22:05 "ok" on the gl-r32p look test)
// STACK IT with a leaning tower of shapes (box · roof · small box · flag) for the "!" on a wood floor; letters in the block colours, a little wobble. badge = the tower.
// kinds main (cover) · wide (title row) · badge · one look (classic)
GameLogos.add('stacking-sim', (function () {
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
  var L0 = { dark: '#3B2A20', rim: '#FFF6E6', bg: ['#FFE1B8', '#FFB45E'], ground: ['#C08A58', '#9A6B43', '#704A2C'], flag: '#22C55E',
    blocks: ['#FFB45E', '#EF5F67', '#7C6CF2', '#2EC4B6', '#FFC93A'] };
  var LOOK = { classic: L0 };
  // the tower: a box, a roof, a small box, a flag — leaning a little (the wobble); x, y = the foot, s = scale (1 ≈ 200 tall)
  function tower(g, T, L, x, y, s, lean, halo) {
    g.save(); g.translate(x, y); g.rotate(lean || 0); g.scale(s, s); g.lineJoin = 'round';
    var P = [['r', -46, -60, 92, 60, L.blocks[0]], ['t', 0, -118, 50, 58, L.blocks[1]], ['r', -24, -170, 48, 50, L.blocks[2]]];
    function shp(p, grow) { g.beginPath(); if (p[0] === 'r') T.rr(g, p[1] - grow, p[2] - grow, p[3] + grow * 2, p[4] + grow * 2, 10 + grow); else { g.moveTo(p[1], p[2] - grow * 1.6); g.lineTo(p[1] + p[3] + grow * 1.4, p[2] + p[4] + grow); g.lineTo(p[1] - p[3] - grow * 1.4, p[2] + p[4] + grow); g.closePath(); } }
    if (halo) { g.fillStyle = L.rim; P.forEach(function (p) { shp(p, 16); g.fill(); }); g.strokeStyle = L.rim; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -168); g.lineTo(0, -230); g.lineTo(36, -218); g.lineTo(2, -206); g.stroke(); g.restore(); return; }
    // flag
    g.strokeStyle = L.dark; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -168); g.lineTo(0, -230); g.stroke(); g.strokeStyle = '#E8E2D6'; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.moveTo(2, -230); g.quadraticCurveTo(24, -224, 40, -218); g.quadraticCurveTo(22, -210, 2, -204); g.closePath(); g.fillStyle = L.flag; g.fill(); g.lineWidth = 4; g.strokeStyle = L.dark; g.stroke();
    P.forEach(function (p) { shp(p, 5); g.fillStyle = L.dark; g.fill(); shp(p, 0); g.fillStyle = T.lin(g, 0, p[2], 0, p[2] + p[4], [0, T.shade(p[5], 0.35), 0.5, p[5], 1, T.shade(p[5], -0.2)]); g.fill();
      g.fillStyle = 'rgba(255,255,255,.45)'; if (p[0] === 'r') { T.rr(g, p[1] + 8, p[2] + 7, p[3] * 0.4, 8, 4); g.fill(); } else { g.beginPath(); g.ellipse(p[1] - 8, p[2] + 26, 5, 12, 0.5, 0, TAU); g.fill(); } });
    g.restore();
  }
  function wobble(g, L, x, y, s) { g.save(); if (s < 0) { g.translate(x, y); g.scale(-1, 1); g.translate(-x, -y); s = -s; } g.strokeStyle = L.dark; g.lineWidth = 5 * s; g.lineCap = 'round'; [[0, 0, 22], [-12, -6, 36]].forEach(function (q) { g.beginPath(); g.arc(x + q[0] * s, y + q[1] * s, q[2] * s, Math.PI * 0.75, Math.PI * 1.25); g.stroke(); }); g.restore(); }
  function ground(g, T, L, x0, x1, y, th) { T.rr(g, x0 - 6, y - 6, x1 - x0 + 12, th + 12, th * 0.5); g.fillStyle = L.rim; g.fill();
    T.rr(g, x0, y, x1 - x0, th, th * 0.35); g.fillStyle = L.dark; g.fill(); T.rr(g, x0 + 4, y + 3, x1 - x0 - 8, th - 9, th * 0.3); g.fillStyle = T.lin(g, 0, y, 0, y + th, [0, L.ground[0], 1, L.ground[2]]); g.fill(); }
  var COL = ['#FFB45E', '#EF5F67', '#7C6CF2', '#2EC4B6', '#FFC93A', '#FFB45E', '#EF5F67'];
  function word(g, T, L, cx, base, sz, maxW) {   // STACK IT + a tower for the "!" (its dot = the base box)
    return wordParts(g, T, L, [{ s: 'STACK' }, { w: 0.2, put: function () {} }, { s: 'IT' }, { w: 0.9, halo: function (x, b, z) { tower(g, T, L, x, b, z / 125, 0.06, true); }, put: function (x, b, z) { tower(g, T, L, x, b, z / 125, 0.06); } }],
      cx, base, sz, function (j) { return tri(COL[j % COL.length]); }, { sp: 0.03, maxW: maxW, dy: function (j) { return [0, -0.04, 0.02, -0.05, 0.01, 0, -0.03, 0.01, 0][j] || 0; } });
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') { badge(g, T, L, px, function (big) { ground(g, T, L, 20, 380, 320, 40); tower(g, T, L, 200, 320, 1.15, -0.07); if (big) { wobble(g, L, 108, 200, 1.6); sparks(g, T, [[300, 110, 16]]); } }); return; }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    if (wide) { ground(g, T, L, 40, 780, 156, 22); word(g, T, L, 400, 160, 112, 700); return; }
    g.save(); g.translate(380, 250); g.scale(1, 0.6); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(255,180,94,.22)', 1, 'rgba(255,180,94,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    ground(g, T, L, 40, 720, 330, 34);
    word(g, T, L, 370, 350, 180, 670);
    if (!small) sparks(g, T, [[90, 110, 14], [660, 70, 10], [420, 60, 8]]);
  }
  return { BOX: BOX, LOOK: LOOK, FIT: { wide: [0, 65, 0, 0] }, paint: paint };
})());
// 🏷️ LOGO stacking-sim END
