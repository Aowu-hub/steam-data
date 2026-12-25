// 🏷️ LOGO sortopus START — 🐙 Sortopus, drawn in code (gl-r31, from the sort-b1 logo prompt + Aowu's Gemini picture `Sortopus logo - Gemini reference.png` = the style guide only)
// Sort + Octopus: the word stands like a tidy shop shelf — every letter a sand-wood crate on ONE plank, the first O is Sortopus's round teal head
// (kind eyes, small smile), the second O a glass jar of sand + a shell; a coral arm curls under the plank and pokes up after the last S; the plank's
// front edge carries the 4 Thai bin dots (green · yellow · blue · red). kinds main (cover) · wide (title row) · badge (head + arm on the plank) · one look
GameLogos.add('sortopus', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#134A46', rim: '#FFF6E0', teal: ['#7FE3D6', '#1FB5A8', '#0F7F76'], coral: ['#FFB49C', '#FF7A59', '#D2502F'],
    wood: ['#F8DFAE', '#E3B26C', '#B97E3E'], plank: ['#EDC283', '#CF9350', '#9C6532'], seam: 'rgba(122,70,26,.42)',
    bins: ['#2DB34A', '#F7C928', '#2F7FE0', '#E5383B'], glass: 'rgba(205,240,245,.55)', sand: ['#F7E2B4', '#E2C185'], cheek: 'rgba(255,120,130,.55)' };
  var LOOK = { classic: L0 };
  // the word in parts: text pieces get halo → letters → wood seams → gloss; drawn pieces get their halo in the halo pass, then put() on top
  function wordParts(g, T, L, parts, cx, base, sz, o2) {
    o2 = o2 || {}; var sp = sz * (o2.sp || 0.02);
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * sz; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1), x = cx - W / 2, at = [];
    parts.forEach(function (p, i) { at.push(x + ws[i] / 2); x += ws[i] + sp; });
    function opt(halo) { var q = { spacing: sp, dark: L.dark, outline: sz * 0.17, depth: sz * 0.07, face: function () { return [0, L.wood[0], 0.5, L.wood[1], 1, L.wood[2]]; } };
      if (halo) { q.dark = L.rim; q.outline = sz * 0.34; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(true)); else if (p.halo) p.halo(at[i], base); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt()); });
    parts.forEach(function (p, i) { if (p.s) seams(g, T, L, p.s, at[i], base, sz, sp); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(), 0.55); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base); });
    return { x0: cx - W / 2, x1: cx + W / 2, at: at };
  }
  // crate boards: two seams + soft grain, painted only inside the letters (same layout as T.word)
  function seams(g, T, L, str, cx, base, sz, sp) {
    var c = document.createElement('canvas'), pad = 20; c.width = Math.ceil(sz * str.length * 1.1 + pad * 2); c.height = Math.ceil(sz * 1.4);
    var h = c.getContext('2d'); h.font = '700 ' + sz + 'px ' + T.FONT; h.textBaseline = 'alphabetic';
    var ws = [], W = 0, i; for (i = 0; i < str.length; i++) { ws.push(h.measureText(str[i]).width); W += ws[i] + (i < str.length - 1 ? sp : 0); }
    var by = sz * 1.1, x = pad; h.strokeStyle = L.seam; h.lineCap = 'round';
    h.lineWidth = Math.max(1, sz * 0.022); [0.27, 0.5].forEach(function (f) { h.beginPath(); h.moveTo(0, by - sz * 0.72 * f * 1.5 + sz * 0.02); h.lineTo(c.width, by - sz * 0.72 * f * 1.5 + sz * 0.02); h.stroke(); });
    h.lineWidth = Math.max(0.6, sz * 0.008); h.strokeStyle = 'rgba(150,90,40,.28)'; var R = T.rng(7);
    for (i = 0; i < 9; i++) { var y = by - R() * sz * 0.72, x0 = pad + R() * W; h.beginPath(); h.moveTo(x0, y); h.bezierCurveTo(x0 + sz * 0.15, y - 2, x0 + sz * 0.3, y + 2, x0 + sz * 0.45, y); h.stroke(); }
    h.fillStyle = 'rgba(110,70,40,.55)'; x = pad; for (i = 0; i < str.length; i++) { [[0.2, 0.62], [0.8, 0.62], [0.2, 0.1], [0.8, 0.1]].forEach(function (q) { h.beginPath(); h.arc(x + ws[i] * q[0], by - sz * q[1], Math.max(0.8, sz * 0.016), 0, TAU); h.fill(); }); x += ws[i] + sp; }
    h.globalCompositeOperation = 'destination-in'; h.fillStyle = '#fff'; x = pad; for (i = 0; i < str.length; i++) { h.fillText(str[i], x, by); x += ws[i] + sp; }
    g.drawImage(c, cx - W / 2 - pad, base - by);
  }
  // a soft tube along a Catmull-Rom path: r(t) radius → dark rim, coral, a top highlight
  function spline(P, n) { var out = []; for (var i = 0; i < P.length - 1; i++) { var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (var k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
    out.push(P[P.length - 1]); return out; }
  function tube(g, L, P, r0, r1, pass) {   // pass: 'halo' | 'body'
    var Q = spline(P, 18), N = Q.length - 1;
    function rr(i) { var t = i / N; return r0 + (r1 - r0) * Math.pow(t, 1.2); }
    function chain(extra, col, dy, k) { g.strokeStyle = col; g.lineCap = 'round'; for (var i = 0; i < N; i++) { var r = rr(i), o = (dy || 0) * r; g.lineWidth = 2 * (r * (k || 1) + extra); g.beginPath(); g.moveTo(Q[i][0], Q[i][1] + o); g.lineTo(Q[i + 1][0], Q[i + 1][1] + (dy || 0) * rr(i + 1)); g.stroke(); } }
    if (pass === 'halo') { chain(r0 * 0.55 + 6, L.rim); return; }
    chain(r0 * 0.24, L.dark); chain(0, L.coral[1]); chain(0, L.coral[0], -0.4, 0.38);
    g.fillStyle = 'rgba(255,236,222,.9)'; for (var i = 14; i < N - 30; i += 30) { var a = Q[i], b = Q[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, r = rr(i), sg = dx < 0 ? -1 : 1;
      g.beginPath(); g.arc(a[0] - dy / d * r * 0.5 * sg, a[1] + dx / d * r * 0.5 * sg, r * 0.17, 0, TAU); g.fill(); }
  }
  function plank(g, T, L, x0, x1, y, th, halo) {
    if (halo) { T.rr(g, x0 - 8, y - 8, x1 - x0 + 16, th + 16, th * 0.4); g.fillStyle = L.rim; g.fill(); return; }
    T.rr(g, x0, y, x1 - x0, th, th * 0.25); g.fillStyle = L.dark; g.fill();
    T.rr(g, x0 + th * 0.12, y + th * 0.1, x1 - x0 - th * 0.24, th * 0.45, th * 0.12); g.fillStyle = T.lin(g, 0, y, 0, y + th * 0.55, [0, L.plank[0], 1, L.plank[1]]); g.fill();
    T.rr(g, x0 + th * 0.12, y + th * 0.52, x1 - x0 - th * 0.24, th * 0.38, th * 0.12); g.fillStyle = T.lin(g, 0, y + th * 0.5, 0, y + th, [0, L.plank[1], 1, L.plank[2]]); g.fill();
    g.strokeStyle = 'rgba(122,70,26,.35)'; g.lineWidth = Math.max(0.8, th * 0.04); var R = T.rng(3);
    for (var i = 0; i < 7; i++) { var gx = x0 + 20 + R() * (x1 - x0 - 80), gy = y + th * (0.18 + R() * 0.2); g.beginPath(); g.moveTo(gx, gy); g.quadraticCurveTo(gx + 25, gy - 2, gx + 50, gy); g.stroke(); }
  }
  function bins(g, L, cx, y, r, gap) { L.bins.forEach(function (c, i) { var x = cx + (i - 1.5) * gap; g.beginPath(); g.arc(x, y, r * 1.28, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill();
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.32, r * 0.32, 0, TAU); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(); }); }
  // Sortopus's head: x = centre, base = where it sits, s = letter size (the O's height ≈ 0.72 s)
  function headShape(g, x, base, s, grow) { var r = s * 0.37 + grow, y0 = base - s * 0.45;
    g.beginPath(); g.arc(x, y0, r, Math.PI * 0.86, Math.PI * 0.14, false);
    var R = s * 0.5 + grow, lx = [1, 0.5, 0, -0.5, -1];
    g.quadraticCurveTo(x + r * 0.95, base - s * 0.12, x + R, base - s * 0.06 + grow * 0.3);   // right leg tip flares out
    g.quadraticCurveTo(x + R + s * 0.02, base + grow * 0.7, x + R * 0.78, base + grow * 0.7);
    for (var i = 1; i < 4; i++) { var xm = x + R * (1 - i * 0.5) + R * 0.22, xb = x + R * (1 - i * 0.5) - R * 0.22; g.quadraticCurveTo(x + R * (1 - i * 0.5) + R * 0.25 - R * 0.25, base - s * 0.1 - grow * 0.2, xb + R * 0.0, base + grow * 0.7); g.lineTo(xb - R * 0.06, base + grow * 0.7); }
    g.quadraticCurveTo(x - R - s * 0.02, base + grow * 0.7, x - R, base - s * 0.06 + grow * 0.3);
    g.quadraticCurveTo(x - r * 0.95, base - s * 0.12, x + Math.cos(Math.PI * 0.86) * r, y0 + Math.sin(Math.PI * 0.86) * r); g.closePath(); }
  function head(g, T, L, x, base, s, halo, mood) {
    if (halo) { headShape(g, x, base, s, s * 0.17); g.fillStyle = L.rim; g.fill(); return; }
    headShape(g, x, base, s, s * 0.075); g.fillStyle = L.dark; g.fill();
    headShape(g, x, base, s, 0); g.fillStyle = T.rad(g, x - s * 0.14, base - s * 0.62, s * 0.05, s * 0.6, [0, L.teal[0], 0.45, L.teal[1], 1, L.teal[2]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - s * 0.17, base - s * 0.7, s * 0.09, s * 0.045, -0.6, 0, TAU); g.fill();
    var ey = base - s * 0.46, ex = s * 0.14, er = s * 0.08;
    [-1, 1].forEach(function (k) { g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x + k * ex, ey, er, er * 1.15, 0, 0, TAU); g.fill(); g.lineWidth = s * 0.018; g.strokeStyle = L.dark; g.stroke();
      g.fillStyle = L.dark; g.beginPath(); g.arc(x + k * ex + s * 0.012, ey + s * 0.016, er * 0.68, 0, TAU); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x + k * ex - s * 0.012, ey - s * 0.022, er * 0.28, 0, TAU); g.fill();
      g.fillStyle = L.cheek; g.beginPath(); g.ellipse(x + k * s * 0.25, ey + s * 0.1, s * 0.06, s * 0.035, 0, 0, TAU); g.fill(); });
    g.strokeStyle = L.dark; g.lineWidth = s * 0.026; g.lineCap = 'round'; g.beginPath(); g.arc(x, ey + s * 0.07, s * 0.065, 0.25, Math.PI - 0.25); g.stroke();
  }
  // the second O: a round glass jar of sand + a shell, sand-wood lid
  function jar(g, T, L, x, base, s, halo) {
    var r = s * 0.37, cy = base - r - s * 0.02;
    if (halo) { g.beginPath(); g.arc(x, cy, r + s * 0.17, 0, TAU); g.fillStyle = L.rim; g.fill(); T.rr(g, x - r * 0.72 - s * 0.12, cy - r - s * 0.26, r * 1.44 + s * 0.24, s * 0.3, s * 0.1); g.fill(); return; }
    g.beginPath(); g.arc(x, cy, r + s * 0.06, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.save(); g.beginPath(); g.arc(x, cy, r, 0, TAU); g.clip(); g.fillStyle = L.glass; g.fillRect(x - r, cy - r, 2 * r, 2 * r);
    g.fillStyle = T.lin(g, 0, cy, 0, cy + r, [0, L.sand[0], 1, L.sand[1]]); g.beginPath(); g.moveTo(x - r, cy + r * 0.15); g.quadraticCurveTo(x, cy - r * 0.05, x + r, cy + r * 0.2); g.lineTo(x + r, cy + r); g.lineTo(x - r, cy + r); g.fill();
    // a little shell on the sand
    g.save(); g.translate(x + r * 0.15, cy + r * 0.3); g.fillStyle = L.coral[0]; g.strokeStyle = L.coral[2]; g.lineWidth = s * 0.012; g.beginPath(); g.moveTo(-r * 0.28, 0); g.quadraticCurveTo(0, -r * 0.45, r * 0.28, 0); g.closePath(); g.fill(); g.stroke();
    for (var k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(k * r * 0.11, -r * 0.24 + Math.abs(k) * r * 0.05); g.stroke(); } g.restore();
    g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(x - r * 0.5, cy - r * 0.35, r * 0.13, r * 0.32, 0.5, 0, TAU); g.fill(); g.restore();
    g.beginPath(); g.arc(x, cy, r * 0.88, -0.2, 0.9); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = s * 0.02; g.stroke();
    // lid
    var lw = r * 1.44, ly = cy - r - s * 0.14; T.rr(g, x - lw / 2 - s * 0.03, ly - s * 0.03, lw + s * 0.06, s * 0.2, s * 0.07); g.fillStyle = L.dark; g.fill();
    T.rr(g, x - lw / 2, ly, lw, s * 0.14, s * 0.05); g.fillStyle = T.lin(g, 0, ly, 0, ly + s * 0.14, [0, L.wood[0], 1, L.wood[2]]); g.fill();
  }
  function word(g, T, L, cx, base, sz) {
    return wordParts(g, T, L, [{ s: 'S' }, { w: 0.92, halo: function (x, b) { head(g, T, L, x, b, sz, true); }, put: function (x, b) { head(g, T, L, x, b, sz); } },
      { s: 'RT' }, { w: 0.84, halo: function (x, b) { jar(g, T, L, x, b, sz, true); }, put: function (x, b) { jar(g, T, L, x, b, sz); } }, { s: 'PUS' }], cx, base, sz, { sp: 0.03 });
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(10,40,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.rim; g.fill(); if (big) g.restore();
      T.rr(g, 38, 38, 324, 324, 66); g.fillStyle = T.lin(g, 0, 38, 0, 362, [0, '#BFF1EA', 1, '#5CCFC3']); g.fill();
      g.save(); T.rr(g, 38, 38, 324, 324, 66); g.clip();
      head(g, T, L, 200, 284, 250);
      var arm = [[96, 300], [150, 270], [210, 268], [262, 282], [300, 272], [318, 246], [304, 230], [292, 244]];
      tube(g, L, arm, 24, 9, 'body');
      plank(g, T, L, 20, 380, 292, 52); bins(g, L, 200, 320, big ? 9 : 13, big ? 34 : 46);
      g.restore(); T.rr(g, 38, 38, 324, 324, 66); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke();
      return;
    }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    var cx = wide ? 400 : 380, base = wide ? 146 : 282, sz = wide ? 116 : 112;
    var py = base + 2, th = wide ? 30 : 44, x0 = wide ? 52 : 50, x1 = wide ? 760 : 710;
    var armR = wide ? [[150, py + th - 4], [190, py + th + 12], [330, py + th + 10], [520, py + th + 16], [700, py + th + 8], [778, py - 6], [786, py - 44], [768, py - 58], [754, py - 44]]
      : [[150, py + th - 6], [196, py + th + 20], [360, py + th + 16], [540, py + th + 26], [690, py + th + 14], [738, py - 12], [736, py - 62], [712, py - 76], [694, py - 58]];
    var armL = [[112, py + th - 6], [76, py + th + 16], [36, py + th + 4], [22, py - 12], [36, py - 30], [50, py - 20]];
    if (!wide) { g.save(); g.translate(380, 250); g.scale(1, 0.55); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(31,181,168,.18)', 1, 'rgba(31,181,168,0)']); g.fillRect(-380, -380, 760, 760); g.restore(); }
    var ar = wide ? 11 : 14;
    tube(g, L, armR, ar, ar * 0.42, 'halo'); if (!small) tube(g, L, armL, ar * 0.9, ar * 0.4, 'halo'); plank(g, T, L, x0, x1, py, th, true);
    plank(g, T, L, x0, x1, py, th);
    var w = word(g, T, L, cx, base, sz);
    tube(g, L, armR, ar, ar * 0.42, 'body'); if (!small) tube(g, L, armL, ar * 0.9, ar * 0.4, 'body');
    bins(g, L, (w.at[2] + w.at[4]) / 2, py + th * 0.62, wide ? 6.5 : 8.5, wide ? 26 : 34);
    if (!small && !wide) [[70, 120, 12], [690, 110, 10], [610, 60, 7]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, FIT: { main: [6, 0, 11, 0], wide: [0, -15, 0, 23] }, paint: paint };
})());
// 🏷️ LOGO sortopus END
