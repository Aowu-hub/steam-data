// 🏷️ LOGO stellore START — ☄️ Stellore, drawn in code (gl-r35, same idea as the st-r5 card sticker Aowu approved)
// Stella (star) + ore: letters cut from starlight ore (gold facets, dark night rim); the O is the world three rocks fuse into, with its gold ring;
// a space rock falls towards it from the right, and one little lost star rides the light home from the left.
// kinds main (cover) · wide (title row) · badge (world + star) · one look
GameLogos.add('stellore', (function () {
  var BOX = { main: [760, 352], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#17173F', halo: '#8FA8FF', face: [0, '#FFFBE6', 0.5, '#FFE27A', 1, '#FF9E3D'], side: '#A8501C', sea: ['#8FD3FF', '#4FA8F0', '#2260B8'], land: ['#8BDD7A', '#4DB862', '#2C8450'], cloud: '#EAF8FF',
    ring: ['#FFF3B0', '#FFD23E', '#E89A1C'], tail: '#CDEBFF', star: ['#FFF6B8', '#FFDD55', '#F5B52E'], rock: ['#B99AE8', '#7E5FC0', '#4E3789'] };
  var LOOK = { classic: L0 };
  function sheet(g, W, H) { var m = g.getTransform(), k = Math.max(0.05, Math.hypot(m.a, m.b)), c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k); var h = c.getContext('2d'); h.scale(k, k); h.lineJoin = h.lineCap = 'round'; h.lay = function (to) { to.drawImage(c, 0, 0, c.width / k, c.height / k); }; return h; }

  function word(g, T, L, o) {   // o: cx, base, sz, v (letter stretch), arch, gap, R (world), small, W, H (box)
    var S = 'STELL@RE', sz = o.sz, fat = sz * 0.035; g.save(); g.font = '700 ' + sz + 'px ' + T.FONT;
    var ws = S.split('').map(function (c) { return c === '@' ? o.R * 2 + sz * 0.2 : g.measureText(c).width; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + o.gap * 7, x = o.cx - W / 2;
    var at = ws.map(function (w, i) { var m = x + w / 2, u = (m - o.cx) / (W / 2); x += w + o.gap; return { c: S[i], x: m, w: w, y: o.base + o.arch * u * u, a: o.arch * u * 0.0042 }; });
    var ab = at.filter(function (q) { return q.c !== '@'; }), P = at[5], G = [P.x, P.y - sz * 0.36 * o.v, o.R];
    function each(h, dy, line, fill) { ab.forEach(function (q) { h.save(); h.translate(q.x, q.y + dy); h.rotate(q.a); h.scale(1, o.v); h.font = '700 ' + sz + 'px ' + T.FONT; h.textAlign = 'center'; h.textBaseline = 'alphabetic'; h.lineJoin = 'round'; if (line) { h.lineWidth = line; h.strokeText(q.c, 0, 0); } if (fill) h.fillText(q.c, 0, 0); h.restore(); }); }
    function back(e, dy, c) { g.strokeStyle = g.fillStyle = c; each(g, dy, fat + e); g.beginPath(); g.arc(G[0], G[1] + dy, G[2] + e / 2, 0, TAU); g.fill(); }
    var B = sheet(g, o.W, o.H), gs = g; g = B; for (var s = 0; s <= 1; s += 0.2) back(sz * 0.2, sz * 0.09 * s, L.dark); g = gs;
    g.save(); g.shadowColor = L.halo; g.shadowBlur = o.small ? 8 : 16; B.lay(g); g.restore();
    g.strokeStyle = L.side; for (s = 0.2; s <= 1; s += 0.2) each(g, sz * 0.055 * s, fat);
    // the faces, cut like ore
    var F = sheet(g, o.W, o.H), top = o.base - sz * 0.72 * o.v; F.fillStyle = F.strokeStyle = T.lin(F, 0, 0, 0, 1, [0, '#000', 1, '#000']); each(F, 0, fat, true); F.globalCompositeOperation = 'source-atop';
    F.fillStyle = T.lin(F, 0, top, 0, o.base + o.arch, L.face); F.fillRect(0, 0, o.W, o.H);
    if (!o.small) { var R = T.rng(12);
      ab.forEach(function (q) { var x0 = q.x - q.w / 2 - 4, y0 = q.y - sz * 0.76 * o.v, w = q.w + 8, h = sz * 0.8 * o.v, mx = x0 + w * (0.35 + R() * 0.3), my = y0 + h * (0.42 + R() * 0.16);
        [[x0, y0, x0 + w * 0.6, y0, mx, my, 'rgba(255,255,255,.5)'], [x0 + w * 0.6, y0, x0 + w, y0 + h * 0.25, mx, my, 'rgba(255,214,90,.35)'], [x0 + w, y0 + h * 0.25, x0 + w, y0 + h, mx, my, 'rgba(226,110,20,.34)'], [x0 + w, y0 + h, x0 + w * 0.35, y0 + h, mx, my, 'rgba(200,80,20,.2)'], [x0 + w * 0.35, y0 + h, x0, y0 + h * 0.55, mx, my, 'rgba(255,190,70,.4)'], [x0, y0 + h * 0.55, x0, y0, mx, my, 'rgba(255,244,190,.4)']].forEach(function (p) { F.beginPath(); F.moveTo(p[0], p[1]); F.lineTo(p[2], p[3]); F.lineTo(p[4], p[5]); F.closePath(); F.fillStyle = p[6]; F.fill(); }); }); }
    F.lay(g);
    if (!o.small) { var E = sheet(g, o.W, o.H); E.drawImage(F.canvas, 0, 0, o.W * F.canvas.width / F.canvas.width, F.canvas.height * o.W / F.canvas.width); E.globalCompositeOperation = 'source-in'; E.fillStyle = 'rgba(255,255,255,.85)'; E.fillRect(0, 0, o.W, o.H); E.globalCompositeOperation = 'destination-out'; E.drawImage(F.canvas, sz * 0.013, sz * 0.022, o.W, F.canvas.height * o.W / F.canvas.width); E.lay(g); }   // bright top-left edge
    return { G: G, at: at };
  }

  function world(g, T, L, G, small, rx) {   // the fused world with its ring; rx = ring reach (× radius)
    var x = G[0], y = G[1], r = G[2], t = -20 * Math.PI / 180, ry = r * 0.46, lw = r * (small ? 0.2 : 0.17);
    rx = r * rx;
    function ring(a, b) { g.save(); g.translate(x, y); g.rotate(t); g.lineCap = 'butt'; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a, b); g.strokeStyle = L.dark; g.lineWidth = lw * 2.1; g.stroke();
      g.beginPath(); g.ellipse(0, 0, rx, ry, 0, a, b); g.strokeStyle = T.lin(g, -rx, 0, rx, 0, [0, L.ring[2], 0.3, L.ring[1], 0.5, L.ring[0], 0.75, L.ring[1], 1, L.ring[2]]); g.lineWidth = lw; g.stroke();
      if (!small) { g.beginPath(); g.ellipse(0, 0, rx * 0.985, ry * 0.97, 0, a, b); g.strokeStyle = 'rgba(160,85,15,.55)'; g.lineWidth = lw * 0.14; g.stroke(); } g.restore(); }
    ring(Math.PI, TAU);
    g.beginPath(); g.arc(x, y, r + r * 0.09, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.45, [0, L.sea[0], 0.5, L.sea[1], 1, L.sea[2]]); g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.translate(x, y); g.scale(r / 50, r / 50); g.lineJoin = g.lineCap = 'round';
    [[[-46, -14], [-38, -36], [-12, -48], [4, -38], [-6, -26], [-18, -22], [-24, -8], [-38, -2]], [[20, -44], [42, -26], [50, -4], [34, -8], [24, -20], [14, -30]], [[-6, 12], [14, 8], [26, 18], [16, 34], [6, 48], [-6, 34]]].forEach(function (p) {
      function path(dy) { g.beginPath(); p.forEach(function (q, i) { var n = p[(i + 1) % p.length], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2 + dy; if (!i) { var z = p[p.length - 1]; g.moveTo((z[0] + q[0]) / 2, (z[1] + q[1]) / 2 + dy); } g.quadraticCurveTo(q[0], q[1] + dy, mx, my); }); g.closePath(); }
      path(2.5); g.fillStyle = L.land[2]; g.fill(); path(0); g.fillStyle = T.lin(g, -30, -40, 30, 40, [0, L.land[0], 1, L.land[1]]); g.fill(); });
    g.strokeStyle = L.cloud; g.lineWidth = small ? 7 : 5.5; g.beginPath(); g.moveTo(-34, -20); g.quadraticCurveTo(-18, -30, -4, -20); g.moveTo(8, -6); g.quadraticCurveTo(22, -14, 38, -8); if (!small) { g.moveTo(-42, 26); g.quadraticCurveTo(-28, 34, -14, 28); } g.stroke();
    g.fillStyle = T.rad(g, -17, -20, 15, 70, [0, 'rgba(10,15,60,0)', 0.6, 'rgba(10,15,60,.05)', 1, 'rgba(10,15,60,.6)']); g.fillRect(-50, -50, 100, 100); g.restore();
    g.beginPath(); g.arc(x, y, r * 0.87, Math.PI * 1.08, Math.PI * 1.34); g.lineWidth = r * 0.07; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke();
    ring(-0.06, Math.PI + 0.06);
  }

  function kid(g, T, L, x, y, r, a, small) {   // the little star, happy to be nearly home
    g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = g.lineCap = 'round';
    function path() { g.beginPath(); for (var i = 0; i < 10; i++) { var b = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.5 : r * 0.86; g.lineTo(Math.cos(b) * q, Math.sin(b) * q); } g.closePath(); }
    g.save(); g.shadowColor = '#FFE98A'; g.shadowBlur = r * 0.55; path(); g.strokeStyle = L.dark; g.lineWidth = r * 0.62; g.stroke(); g.restore();
    path(); g.strokeStyle = g.fillStyle = T.lin(g, 0, -r, 0, r, [0, L.star[0], 0.5, L.star[1], 1, L.star[2]]); g.lineWidth = r * 0.36; g.stroke(); g.fill();
    g.fillStyle = L.dark; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * r * 0.27, -r * 0.04, r * 0.105, r * 0.16, 0, 0, TAU); g.fill(); });
    if (!small) { g.fillStyle = '#fff'; [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * r * 0.27 - r * 0.03, -r * 0.1, r * 0.045, 0, TAU); g.fill(); }); g.fillStyle = 'rgba(255,120,90,.6)'; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * r * 0.5, r * 0.17, r * 0.12, r * 0.08, 0, 0, TAU); g.fill(); }); }
    g.beginPath(); g.arc(0, r * 0.16, r * 0.17, 0.25, Math.PI - 0.25); g.strokeStyle = L.dark; g.lineWidth = r * 0.09; g.stroke();
    g.restore(); }

  function streak(g, T, p, w, c0, c1) {   // a light ribbon along a curve: thin + clear at p0, wide at the end. p = [x0,y0, cx,cy, x1,y1]
    var n = 40, a = [], b = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t, x = u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], y = u * u * p[1] + 2 * u * t * p[3] + t * t * p[5], dx = 2 * u * (p[2] - p[0]) + 2 * t * (p[4] - p[2]), dy = 2 * u * (p[3] - p[1]) + 2 * t * (p[5] - p[3]), d = Math.hypot(dx, dy) || 1, h = w * t / 2; a.push([x - dy / d * h, y + dx / d * h]); b.unshift([x + dy / d * h, y - dx / d * h]); }
    g.beginPath(); a.concat(b).forEach(function (q) { g.lineTo(q[0], q[1]); }); g.closePath(); g.fillStyle = T.lin(g, p[0], p[1], p[4], p[5], [0, c0, 1, c1]); g.fill(); }

  function rock(g, T, L, x, y, r, small) {   // a violet space rock with two cut faces
    var p = [[-0.95, -0.1], [-0.6, -0.8], [0.15, -1], [0.85, -0.55], [1, 0.2], [0.5, 0.9], [-0.35, 0.95]];
    function f(q, c) { g.beginPath(); q.forEach(function (v) { g.lineTo(x + v[0] * r, y + v[1] * r); }); g.closePath(); g.fillStyle = c; g.fill(); }
    g.save(); g.lineJoin = 'round'; g.beginPath(); p.forEach(function (v) { g.lineTo(x + v[0] * r, y + v[1] * r); }); g.closePath(); g.strokeStyle = L.dark; g.lineWidth = r * (small ? 0.7 : 0.5); g.stroke();
    f(p, L.rock[1]); f([p[0], p[1], p[2], [0.05, -0.15]], '#E4D2FF'); f([p[2], p[3], [0.05, -0.15]], L.rock[0]); f([p[4], p[5], p[6], [0.05, -0.15]], L.rock[2]); f([p[0], [0.05, -0.15], p[6]], '#9478D2'); g.restore(); }

  function sparks(g, T, p) { p.forEach(function (q) { g.save(); g.shadowColor = '#FFE27A'; g.shadowBlur = 8; T.spark(g, q[0], q[1], q[2], '#FFF3C4', 1); g.restore(); }); }

  function plate(g, T, L, txt, cx, cy, h, small) {   // the night-blue sign with the kind of game on it: gold frame, a crystal tower tip at each end
    var sz = h * (txt.length > 3 ? 0.66 : 0.78), sp = sz * (txt.length > 3 ? 0.1 : 0.06); g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    var W = 0, ws = txt.split('').map(function (c, i) { var w = g.measureText(c).width; W += w + (i ? sp : 0); return w; }), w = W + h * 1.1, x = cx - w / 2, y = cy - h / 2, c = h * 0.32;
    function shape(e) { g.beginPath(); [[x + c - e * 0.4, y - e], [x + w - c + e * 0.4, y - e], [x + w + c * 0.5 + e, cy], [x + w - c + e * 0.4, y + h + e], [x + c - e * 0.4, y + h + e], [x - c * 0.5 - e, cy]].forEach(function (q) { g.lineTo(q[0], q[1]); }); g.closePath(); }
    g.save(); g.shadowColor = L.halo; g.shadowBlur = small ? 5 : 10; shape(h * 0.13); g.lineWidth = h * 0.12; g.fillStyle = g.strokeStyle = L.dark; g.fill(); g.stroke(); g.restore();
    shape(h * 0.06); g.fillStyle = T.lin(g, 0, y, 0, y + h, [0, L.ring[0], 0.5, L.ring[1], 1, '#F08A2E']); g.fill();
    shape(-h * 0.045); g.fillStyle = T.lin(g, 0, y, 0, y + h, [0, '#4A55C8', 0.5, '#36379A', 1, '#28256E']); g.fill();
    if (!small) { g.save(); shape(-h * 0.045); g.clip(); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x - h, y, w + 2 * h, h * 0.42); g.restore(); }
    var px = cx - W / 2; txt.split('').forEach(function (ch, i) { var by = cy + sz * 0.35; g.strokeStyle = L.dark; g.lineWidth = sz * 0.16; g.strokeText(ch, px, by); g.fillStyle = '#FFF6CF'; g.fillText(ch, px, by); px += ws[i] + sp; });
    if (!small && txt.length > 3) [-1, 1].forEach(function (s) { rock(g, T, L, cx + s * (w / 2 + c * 0.35), cy, h * 0.27, false); });
    g.restore(); return w; }

  function paint(g, kind, L, px, T) {
    g.lineCap = g.lineJoin = 'round'; var small, w, G;
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.dark; g.fill(); if (big) g.restore();
      T.rr(g, 31, 31, 338, 338, 71); g.fillStyle = T.lin(g, 0, 31, 0, 369, [0, L.ring[0], 0.5, L.ring[1], 1, '#F08A2E']); g.fill();
      T.rr(g, 49, 49, 302, 302, 55); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 60, 49, 340, 351, [0, '#2C2F7A', 0.55, '#4A3690', 1, '#7A4BB0']); g.fill();
      g.save(); g.clip();
      if (big) { var R = T.rng(8); for (var i = 0; i < 26; i++) { g.beginPath(); g.arc(56 + R() * 288, 56 + R() * 288, 1.2 + R() * 2, 0, TAU); g.fillStyle = 'rgba(255,248,215,' + (0.4 + R() * 0.5) + ')'; g.fill(); } }
      streak(g, T, [40, 300, 60, 130, 142, 116], big ? 46 : 54, 'rgba(255,240,170,0)', 'rgba(255,236,150,.85)'); g.restore();
      G = big ? [214, 238, 80] : [212, 240, 84]; g.save(); g.shadowColor = '#8FD3FF'; g.shadowBlur = big ? 30 : 12; g.beginPath(); g.arc(G[0], G[1], G[2] + 6, 0, TAU); g.fillStyle = L.dark; g.fill(); g.restore();
      world(g, T, L, G, !big, 1.56); kid(g, T, L, 142, 118, big ? 48 : 54, -0.16, !big);
      if (big) sparks(g, T, [[292, 108, 13], [318, 314, 9]]);
      return;
    }
    if (kind === 'wide') { small = px < 420;
      w = word(g, T, L, { cx: 337, base: 152, sz: 110, v: 1.0, arch: 0, gap: 3, R: 50, small: small, W: 820, H: 200 }); G = w.G;
      if (!small) streak(g, T, [G[0] + 176, 14, G[0] + 110, 22, G[0] + 42, 60], 26, 'rgba(205,235,255,0)', 'rgba(235,248,255,.95)');
      world(g, T, L, G, small, 1.42); if (!small) rock(g, T, L, G[0] + 46, 56, 13, small);
      kid(g, T, L, w.at[0].x - w.at[0].w * 0.42, 50, small ? 25 : 25, -0.25, small); if (!small) sparks(g, T, [[w.at[3].x + 26, 34, 8]]); plate(g, T, L, 'TD', 727, 112, 58, small); return; }
    small = px < 300;
    w = word(g, T, L, { cx: 380, base: 258, sz: 126, v: 1.3, arch: 10, gap: 2, R: 70, small: small, W: 760, H: 316 }); G = w.G;
    world(g, T, L, G, small, 1.4);
  // the light path: the little star rides it over the word to the world
    streak(g, T, [70, 118, 110, 40, 246, 56], small ? 34 : 30, 'rgba(255,236,150,0)', 'rgba(255,240,170,.95)');
    kid(g, T, L, 262, 58, small ? 44 : 40, 0.14, small);
    streak(g, T, [738, 14, 640, 40, G[0] + 82, G[1] - 88], small ? 40 : 34, 'rgba(205,235,255,0)', 'rgba(235,248,255,.95)'); rock(g, T, L, G[0] + 76, G[1] - 82, small ? 24 : 21, small);
    plate(g, T, L, px < 200 ? 'TD' : 'TOWER DEFENSE', 380, px < 200 ? 300 : small ? 306 : 310, px < 200 ? 68 : small ? 56 : 46, small);   // tiny: just TD, so it stays readable
    if (!small) sparks(g, T, [[700, 84, 11], [390, 34, 9], [40, 96, 9], [322, 92, 6]]);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO stellore END
