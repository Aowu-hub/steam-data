// 🏷️ LOGO creatursue START — 🔭 Creatursue, drawn in code (gl-r37, no picture: designed from the game's own story)
// Creature + pursue: every letter wears the coat of a real forest animal you can go and find. The C is the explorer's old brass camera lens with an eye looking back;
// Tokay the gecko, the keeper of the field book, holds on to the U; the camera strap runs under the word with a trail of footprints to follow.
// kinds main (cover) · wide (title row) · badge (Tokay in the lens) · one look. Drawn as own shapes, no web font needed.
GameLogos.add('creatursue', (function () {
  var BOX = { main: [760, 218], wide: [820, 206], badge: [400, 400] };
  var TAU = Math.PI * 2, H = 150, SW = 40;
  var L0 = { dark: '#2E1A10', cream: '#FFF6DC', side: '#C79A5C', brass: ['#FFF2B8', '#EDBB52', '#BE8026', '#74440F'], glass: ['#3FC4B4', '#12606E', '#062B3A'], eye: ['#FFF7A8', '#FFC93A', '#E07C12'],
    strap: ['#B06A38', '#8A4B22', '#5F2F12'], gecko: ['#A9CBDD', '#6F9DBA', '#46708F'], spot: '#F0813C', leaf: ['#7CC452', '#3E8E3C', '#1F5E30'] };
  var LOOK = { classic: L0 };
  function sheet(g, W, HH) { var m = g.getTransform(), k = Math.max(0.05, Math.hypot(m.a, m.b)), c = document.createElement('canvas'); c.width = Math.ceil(W * k) + 2; c.height = Math.ceil(HH * k) + 2; var h = c.getContext('2d'); h.scale(k, k); h.lineJoin = h.lineCap = 'round'; h.lay = function (to) { to.drawImage(c, 0, 0, c.width / k, c.height / k); }; return h; }
  function disc(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }
  function rim(g, f, c, w) { g.strokeStyle = c; g.lineWidth = w * 2; g.stroke(); g.fillStyle = f; g.fill(); }

  // ---- the letters: one centre line each (0..w, 0..150), drawn wide ----
  var GL = {
    R: [62, function (g) { g.moveTo(0, H); g.lineTo(0, 0); g.lineTo(26, 0); g.bezierCurveTo(74, 0, 74, 78, 26, 78); g.lineTo(2, 78); g.moveTo(30, 80); g.lineTo(64, H); }],
    E: [52, function (g) { g.moveTo(52, 0); g.lineTo(0, 0); g.lineTo(0, H); g.lineTo(54, H); g.moveTo(0, 74); g.lineTo(44, 74); }],
    A: [84, function (g) { g.moveTo(0, H); g.lineTo(42, 0); g.lineTo(84, H); g.moveTo(16, 106); g.lineTo(68, 106); }],
    T: [80, function (g) { g.moveTo(0, 0); g.lineTo(80, 0); g.moveTo(40, 0); g.lineTo(40, H); }],
    U: [92, function (g) { g.moveTo(0, 0); g.lineTo(0, 100); g.bezierCurveTo(0, 168, 92, 168, 92, 100); g.lineTo(92, 0); }],
    u: [68, function (g) { g.moveTo(0, 0); g.lineTo(0, 104); g.bezierCurveTo(0, 166, 68, 166, 68, 104); g.lineTo(68, 0); }],
    S: [62, function (g) { g.moveTo(60, 20); g.bezierCurveTo(48, -10, 0, -10, 2, 34); g.bezierCurveTo(4, 78, 62, 66, 62, 112); g.bezierCurveTo(62, 162, 8, 160, 0, 126); }] };
  // each coat paints the letter's own box: x, y = top left, w, h (soft edge = the letter cuts it)
  function dots(h, R, x, y, w, hh, step, r, c, ring) { for (var j = 0, v = y; v < y + hh + step; v += step * 0.86, j++) for (var u = x + (j % 2) * step / 2; u < x + w + step; u += step) { var X = u + R() * step * 0.3, Y = v + R() * step * 0.3, q = r * (0.75 + R() * 0.5); h.beginPath(); h.ellipse(X, Y, q * 1.15, q * 0.85, R() * 3, 0, TAU); if (ring) { h.lineWidth = r * 0.55; h.strokeStyle = c; h.setLineDash([q * 1.5, q * 0.6]); h.stroke(); h.setLineDash([]); } else { h.fillStyle = c; h.fill(); } } }
  var COAT = {
    tiger: { f: ['#FFB03E', '#F07A1C', '#D95F10'], p: function (h, R, x, y, w, hh) { h.fillStyle = '#3A1A0C'; for (var i = 0, v = y + 14; v < y + hh; v += 25, i++) [0, 1].forEach(function (s) { var X = s ? x + w : x, d = s ? -1 : 1, l = w * (0.34 + R() * 0.2), Y = v + s * 12; h.beginPath(); h.moveTo(X, Y - 6); h.quadraticCurveTo(X + d * l * 0.5, Y - 9, X + d * l, Y + 5); h.quadraticCurveTo(X + d * l * 0.5, Y + 3, X, Y + 6); h.fill(); }); } },
    frog: { f: ['#B9E84C', '#62BD36', '#2F8E34'], p: function (h, R, x, y, w, hh) { dots(h, R, x, y, w, hh, 27, 4.2, '#F6F08A'); dots(h, R, x + 12, y + 10, w, hh, 46, 3, '#1D5A2C'); } },
    tapir: { f: ['#4A4552', '#2E2A36', '#1E1B26'], p: function (h, R, x, y, w, hh) { h.fillStyle = '#F6F1E8'; h.beginPath(); h.moveTo(x, y + hh * 0.36); h.quadraticCurveTo(x + w / 2, y + hh * 0.28, x + w, y + hh * 0.36); h.lineTo(x + w, y + hh * 0.8); h.quadraticCurveTo(x + w / 2, y + hh * 0.74, x, y + hh * 0.8); h.fill(); } },
    hornbill: { f: ['#FFE04A', '#FFA324', '#E8421E'], p: function (h, R, x, y, w, hh, T) { h.fillStyle = T.lin(h, x, 0, x + w, 0, [0, '#FFD23A', 0.55, '#FF8A1E', 1, '#E23A1A']); h.fillRect(x, y, w, hh * 0.34); h.fillStyle = '#241C26'; h.fillRect(x, y + hh * 0.36, w, hh * 0.32); h.fillStyle = '#FFF6E6'; h.fillRect(x, y + hh * 0.68, w, hh * 0.18); h.fillStyle = '#241C26'; h.fillRect(x, y + hh * 0.86, w, hh * 0.2); h.strokeStyle = 'rgba(120,30,8,.6)'; h.lineWidth = 3; h.beginPath(); h.moveTo(x, y + hh * 0.17); h.quadraticCurveTo(x + w * 0.5, y + hh * 0.1, x + w, y + hh * 0.2); h.stroke(); } },
    leopard: { f: ['#FFD873', '#F3B541', '#D78A22'], p: function (h, R, x, y, w, hh) { dots(h, R, x, y, w, hh, 25, 6.2, '#5A2C10', true); } },
    pitta: { f: ['#5FC8F5', '#2C8FDD', '#1F5DB0'], p: function (h, R, x, y, w, hh) { h.lineCap = 'round'; for (var j = 0, v = y + 8; v < y + hh; v += 15, j++) for (var u = x + (j % 2) * 11; u < x + w; u += 22) { h.beginPath(); h.arc(u, v, 9, 0.3, Math.PI - 0.3); h.lineWidth = 2.6; h.strokeStyle = j % 3 ? 'rgba(12,42,110,.55)' : 'rgba(190,240,255,.8)'; h.stroke(); } } },
    pangolin: { f: ['#D9A066', '#A86C38', '#7A451E'], p: function (h, R, x, y, w, hh, T) { for (var j = 15, v; j >= 0; j--) { v = y - 12 + j * 15; for (var u = x - 10 + (j % 2) * 13; u < x + w + 14; u += 26) { h.beginPath(); h.moveTo(u - 13, v); h.quadraticCurveTo(u - 12, v + 18, u, v + 25); h.quadraticCurveTo(u + 12, v + 18, u + 13, v); h.closePath(); h.save(); h.globalCompositeOperation = 'source-atop'; h.fillStyle = T.lin(h, 0, v, 0, v + 25, [0, '#8A5226', 0.55, '#C08448', 1, '#EFC088']); h.fill(); h.restore(); h.lineWidth = 2.4; h.strokeStyle = 'rgba(66,32,12,.75)'; h.stroke(); } } } },
    mantis: { f: ['#FFE9F2', '#FBAACB', '#E8679C'], p: function (h, R, x, y, w, hh) { h.strokeStyle = 'rgba(206,62,122,.6)'; h.lineWidth = 3; for (var v = y - 20; v < y + hh; v += 30) { h.beginPath(); h.moveTo(x, v + 34); h.quadraticCurveTo(x + w * 0.5, v + 2, x + w, v + 34); h.stroke(); } dots(h, R, x, y + 8, w, hh, 40, 3.2, '#FFFFFF'); } },
    tokay: { f: ['#A8DADF', '#5EA7B6', '#34788E'], p: function (h, R, x, y, w, hh) { dots(h, R, x, y, w, hh, 25, 5, '#F27F36'); dots(h, R, x + 12, y + 9, w, hh, 37, 2.8, '#E4F8F6'); } } };
  var W0 = [['R', 'tiger'], ['E', 'frog'], ['A', 'tapir'], ['T', 'hornbill'], ['U', 'leopard'], ['R', 'pitta'], ['S', 'pangolin'], ['u', 'mantis'], ['E', 'tokay']];

  function word(g, T, L, o) {   // o: x, y (top centre line of the letters), W, H (sheet), small → the letters' places
    var x = o.x, small = o.small, KERN = { 2: -10, 3: -16, 4: -4 };
    var P = W0.map(function (q, i) { x += (KERN[i] || 0); var w = GL[q[0]][0], u = (i - 4) / 4, p = { c: q[0], coat: COAT[q[1]], x: x, w: w, y: o.y + 9 * u * u + (i % 2 ? 3 : -3), a: (i % 2 ? 0.02 : -0.024) }; x += w + SW + 13; return p; });
    function each(h, lw, c, dy) { P.forEach(function (p) { h.save(); h.translate(p.x + p.w / 2, p.y + H / 2 + (dy || 0)); h.rotate(p.a); h.translate(-p.w / 2, -H / 2); h.lineCap = h.lineJoin = 'round'; h.lineWidth = lw; h.strokeStyle = c; h.beginPath(); GL[p.c][1](h); h.stroke(); h.restore(); }); }
    var B = sheet(g, o.W, o.H), s; for (s = 0; s <= 1; s += 0.25) each(B, SW + (small ? 32 : 28), L.dark, 13 * s);
    g.save(); g.shadowColor = 'rgba(12,20,8,.55)'; g.shadowBlur = small ? 5 : 12; B.lay(g); g.restore();
    for (s = 1; s > 0.1; s -= 0.25) each(g, SW + 15, L.side, 10 * s);
    each(g, SW + 15, L.cream, 0); each(g, SW + 4, L.dark, 0);
    P.forEach(function (p, i) { var F = sheet(g, o.W, o.H); F.translate(p.x + p.w / 2, p.y + H / 2); F.rotate(p.a); F.translate(-p.w / 2, -H / 2); F.lineWidth = SW - 2; F.strokeStyle = '#000'; F.beginPath(); GL[p.c][1](F); F.stroke(); F.globalCompositeOperation = 'source-atop';
      var X = -SW / 2, Y = -SW / 2, w = p.w + SW, hh = H + SW + 4; F.fillStyle = T.lin(F, 0, Y, 0, Y + hh, [0, p.coat.f[0], 0.5, p.coat.f[1], 1, p.coat.f[2]]); F.fillRect(X - 6, Y - 6, w + 12, hh + 12);
      if (small && !/[AT]/.test(p.c)) F.globalAlpha = 0.5; p.coat.p(F, T.rng(17 + i * 7), X, Y, w, hh, T); F.globalAlpha = 1;   // small: softer coats, so the word reads first
      if (!small) { var E = sheet(g, o.W, o.H); [0, 1].forEach(function (k) { E.save(); E.globalCompositeOperation = k ? 'destination-out' : 'source-over'; E.translate(p.x + p.w / 2 + k * 4, p.y + H / 2 + k * 6); E.rotate(p.a); E.translate(-p.w / 2, -H / 2); E.lineWidth = SW - 6; E.strokeStyle = '#fff'; E.beginPath(); GL[p.c][1](E); E.stroke(); E.restore(); }); F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 0.62; F.drawImage(E.canvas, 0, 0); F.globalAlpha = 1; }   // lit top-left edge
      F.lay(g); });
    return P;
  }

  function lens(g, T, L, x, y, r, o) {   // the camera lens; o.gap = open on the right, so it reads as a C
    var small = o.small, a0 = o.gap ? 0.62 : 0, a1 = o.gap ? TAU - 0.62 : TAU, mid = r * 0.78, w = r * 0.4;
    function ring(R2, lw, c, dy) { g.beginPath(); g.arc(x, y + (dy || 0), R2, a0, a1); g.lineCap = o.gap ? 'round' : 'butt'; g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
    if (o.gap) { g.save(); g.shadowColor = 'rgba(12,20,8,.55)'; g.shadowBlur = small ? 5 : 12; ring(mid, w + 28, L.dark); g.restore(); for (var s = 0; s <= 1; s += 0.25) ring(mid, w + 28, L.dark, 13 * s); for (s = 1; s > 0.1; s -= 0.25) ring(mid, w + 15, L.side, 10 * s); ring(mid, w + 15, L.cream); }
    ring(mid, w + 4, L.dark); ring(mid, w - 2, T.lin(g, x - r, y - r, x + r * 0.7, y + r, [0, L.brass[0], 0.3, L.brass[1], 0.65, L.brass[2], 0.85, L.brass[1], 1, L.brass[3]]));
    if (!small) { for (var i = 0; i < 44; i++) { var a = i * TAU / 44; if (o.gap && (a < a0 + 0.03 || a > a1 - 0.03)) continue; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.lineTo(x + Math.cos(a) * r * 0.96, y + Math.sin(a) * r * 0.96); g.lineWidth = r * 0.022; g.lineCap = 'butt'; g.strokeStyle = 'rgba(84,46,8,.75)'; g.stroke(); }
      g.lineCap = 'round'; ring(r * 0.84, r * 0.022, 'rgba(84,46,8,.7)'); ring(r * 0.67, r * 0.05, 'rgba(84,46,8,.55)'); g.beginPath(); g.arc(x, y, r * 0.78, Math.PI * 1.06, Math.PI * 1.46); g.lineWidth = r * 0.045; g.strokeStyle = 'rgba(255,255,240,.9)'; g.stroke(); }
    // the glass
    var q = r * (o.gap ? 0.49 : 0.585); disc(g, x, y, q + r * 0.05, L.dark); disc(g, x, y, q, T.rad(g, x - q * 0.3, y - q * 0.35, q * 0.1, q * 1.4, [0, L.glass[0], 0.5, L.glass[1], 1, L.glass[2]]));
    if (o.gap) { disc(g, x, y, q * 0.7, L.dark); disc(g, x, y, q * 0.62, T.rad(g, x, y, 0, q * 0.64, [0, L.eye[0], 0.5, L.eye[1], 1, L.eye[2]])); g.beginPath(); g.ellipse(x, y, q * (small ? 0.2 : 0.16), q * 0.54, 0, 0, TAU); g.fillStyle = L.dark; g.fill(); }
    return q;
  }
  function shine(g, x, y, q) { g.save(); g.beginPath(); g.arc(x, y, q, 0, TAU); g.clip(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x - q * 0.42, y - q * 0.46, q * 0.24, q * 0.14, -0.7, 0, TAU); g.fill(); disc(g, x + q * 0.45, y + q * 0.5, q * 0.09, 'rgba(255,255,255,.7)'); g.restore(); }

  function face(g, T, L, x, y, k, small) {   // Tokay from the front: wide head, big gold eyes, orange spots
    g.save(); g.translate(x, y); g.scale(k, k); var o = small ? 7 : 5;
    function head() { g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(22, -34, 50, -30, 56, -4); g.bezierCurveTo(60, 20, 34, 38, 0, 38); g.bezierCurveTo(-34, 38, -60, 20, -56, -4); g.bezierCurveTo(-50, -30, -22, -34, 0, -30); g.closePath(); }
    [-1, 1].forEach(function (s) { disc(g, s * 33, -21, 22 + o, L.dark); }); head(); rim(g, T.lin(g, 0, -34, 0, 38, [0, L.gecko[0], 0.55, L.gecko[1], 1, '#D7E6EC']), L.dark, o);
    [-1, 1].forEach(function (s) { disc(g, s * 33, -21, 22, L.gecko[1]); disc(g, s * 33, -21, 17.5, L.dark); disc(g, s * 33, -21, 15.5, T.rad(g, s * 33, -21, 1, 17, [0, L.eye[0], 0.55, L.eye[1], 1, L.eye[2]])); g.beginPath(); g.ellipse(s * 33, -21, 5, 12.5, 0, 0, TAU); g.fillStyle = L.dark; g.fill(); disc(g, s * 33 - 5, -27, 4, '#fff'); });
    if (!small) { [[0, -20, 4.6], [-9, -7, 3.6], [10, -8, 3.8], [-46, 6, 3.6], [46, 6, 3.6], [0, -1, 3], [-24, 7, 3], [24, 7, 3]].forEach(function (q) { disc(g, q[0], q[1], q[2], L.spot); }); disc(g, -6, 9, 1.8, L.dark); disc(g, 6, 9, 1.8, L.dark); }
    g.beginPath(); g.moveTo(-34, 12); g.quadraticCurveTo(0, 34, 34, 12); g.lineWidth = small ? 6 : 4; g.lineCap = 'round'; g.strokeStyle = L.dark; g.stroke();
    if (!small) { g.fillStyle = 'rgba(255,120,110,.5)'; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * 42, 17, 7, 4.5, 0, 0, TAU); g.fill(); }); }
    g.restore();
  }
  function hand(g, L, x, y, k, a, small) {   // five fingers with round climbing pads
    g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); var F = [-1.15, -0.55, 0, 0.55, 1.15]; g.lineCap = 'round';
    function all(e, c) { g.strokeStyle = g.fillStyle = c; F.forEach(function (f) { var X = Math.sin(f) * 21, Y = Math.cos(f) * 21; g.beginPath(); g.moveTo(0, 0); g.lineTo(X, Y); g.lineWidth = 7 + e; g.stroke(); g.beginPath(); g.arc(X, Y, 6.2 + e / 2, 0, TAU); g.fill(); }); g.beginPath(); g.arc(0, 0, 9 + e / 2, 0, TAU); g.fill(); }
    all(small ? 12 : 9, L.dark); all(0, L.gecko[0]); if (!small) { disc(g, 0, 0, 3.4, L.spot); } g.restore();
  }
  function ribbon(g, p, w0, w1, c) { var n = 40, A = [], B = []; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t, X = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], Y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7], dx = 3 * u * u * (p[2] - p[0]) + 6 * u * t * (p[4] - p[2]) + 3 * t * t * (p[6] - p[4]), dy = 3 * u * u * (p[3] - p[1]) + 6 * u * t * (p[5] - p[3]) + 3 * t * t * (p[7] - p[5]), d = Math.hypot(dx, dy) || 1, h = (w0 + (w1 - w0) * t) / 2; A.push([X - dy / d * h, Y + dx / d * h, X, Y, Math.atan2(dy, dx)]); B.unshift([X + dy / d * h, Y - dx / d * h]); }
    g.beginPath(); A.concat(B).forEach(function (q) { g.lineTo(q[0], q[1]); }); g.closePath(); return A; }
  function leaf(g, T, L, x, y, len, a, small) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * 0.25, -len * 0.34, len * 0.75, -len * 0.3, len, 0); g.bezierCurveTo(len * 0.75, len * 0.3, len * 0.25, len * 0.34, 0, 0); g.closePath(); g.lineJoin = 'round'; rim(g, T.lin(g, 0, -len * 0.25, 0, len * 0.25, [0, L.leaf[0], 0.5, L.leaf[1], 1, L.leaf[2]]), L.dark, small ? 8 : 6);
    if (!small) { g.strokeStyle = 'rgba(224,250,170,.75)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(len * 0.08, 0); g.lineTo(len * 0.92, 0); for (var i = 1; i < 5; i++) { var u = len * i * 0.17 + 6; g.moveTo(u, 0); g.lineTo(u + len * 0.13, -len * 0.13); g.moveTo(u, 0); g.lineTo(u + len * 0.13, len * 0.13); } g.stroke(); } g.restore(); }
  function paw(g, x, y, k, a, c) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.fillStyle = c; g.beginPath(); g.ellipse(-3, 0, 6.5, 7.5, 0, 0, TAU); g.fill(); [[4, -8.5], [9.5, -3.2], [9.5, 3.2], [4, 8.5]].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], 3.6, 2.7, 0, 0, TAU); g.fill(); }); g.restore(); }

  function strap(g, T, L, y, small) {   // the leather strap with the trail pressed in gold
    var p = [70, y - 60, 170, y + 74, 800, y + 28, 1290, y - 6];
    g.save(); g.lineJoin = 'round'; g.shadowColor = 'rgba(12,20,8,.5)'; g.shadowBlur = small ? 4 : 10; ribbon(g, p, 34, 34); g.lineWidth = small ? 17 : 14; g.strokeStyle = L.dark; g.stroke(); g.restore();
    var A = ribbon(g, p, 34, 34); g.fillStyle = T.lin(g, 0, y - 60, 0, y + 50, [0, L.strap[1], 0.55, L.strap[0], 1, L.strap[1]]); g.fill();
    if (!small) { g.save(); g.setLineDash([9, 7]); g.lineWidth = 2.6; g.strokeStyle = '#F2CE96'; ribbon(g, p, 24, 24); g.stroke(); g.restore(); }
    for (var i = 5, n = 0; i < 38; i += small ? 3 : 2, n++) paw(g, A[i][2], A[i][3] + (n % 2 ? 4 : -4) * (small ? 0 : 1), small ? 1.25 : 0.92, A[i][4], '#FFDD84');
    // brass end
    var e = A[40]; g.save(); g.translate(e[2] + 4, e[3]); g.rotate(e[4]); T.rr(g, -16, -24, 34, 48, 9); rim(g, T.lin(g, 0, -24, 0, 24, [0, L.brass[0], 0.4, L.brass[1], 1, L.brass[2]]), L.dark, 7); disc(g, 1, 0, 6, L.brass[3]); disc(g, 0, -1, 4, L.brass[0]); g.restore();
  }
  function tokayOn(g, T, L, u, small) {   // on the U: body in the bowl, tail out below, hands round both arms
    var cx = u.x + u.w / 2, y = u.y;
    return { back: function () { g.beginPath(); g.moveTo(cx - 26, y); g.lineTo(cx - 25, y + 100); g.bezierCurveTo(cx - 22, y + 134, cx + 22, y + 134, cx + 25, y + 100); g.lineTo(cx + 26, y); g.closePath(); g.lineJoin = 'round'; g.fillStyle = T.lin(g, cx - 28, 0, cx + 28, 0, [0, L.gecko[2], 0.5, L.gecko[1], 1, L.gecko[2]]); g.lineWidth = 9; g.strokeStyle = L.dark; g.save(); g.clip(); g.fill(); g.stroke(); if (!small) [[-9, 52], [9, 62], [-6, 80], [10, 90], [0, 104]].forEach(function (q) { disc(g, cx + q[0], y + q[1], 4.4, L.spot); }); g.restore(); },
      front: function () { [-1, 1].forEach(function (s) { g.beginPath(); g.moveTo(cx + s * 28, y + 16); g.quadraticCurveTo(cx + s * 44, y + 22, cx + s * 50, y + 40); g.lineCap = 'round'; g.lineWidth = small ? 30 : 27; g.strokeStyle = L.dark; g.stroke(); g.lineWidth = 16; g.strokeStyle = L.gecko[1]; g.stroke(); hand(g, L, cx + s * 50, y + 42, 0.86, -s * 0.16, small); }); face(g, T, L, cx, y - 24, 1.02, small); },
      tail: function (dy) { var p = [cx + 4, y + H + 26, cx + 14, y + H + 74, cx + 92, y + H + 92 + dy, cx + 104, y + H + 50 + dy]; g.save(); g.lineJoin = 'round'; ribbon(g, p, 26, 7); rim(g, L.gecko[1], L.dark, small ? 7 : 6); g.clip(); if (!small) { g.lineWidth = 7; g.strokeStyle = L.gecko[2]; var A = ribbon(g, p, 26, 7); A.forEach(function (q, i) { if (i % 7 !== 3) return; g.beginPath(); g.moveTo(q[2] + Math.sin(q[4]) * 16, q[3] - Math.cos(q[4]) * 16); g.lineTo(q[2] - Math.sin(q[4]) * 16, q[3] + Math.cos(q[4]) * 16); g.stroke(); }); } g.restore(); } };
  }

  function paint(g, kind, L, px, T) {
    g.lineCap = g.lineJoin = 'round'; var small, P, q, t;
    if (kind === 'badge') {
      var big = px >= 90; if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.dark; g.fill(); if (big) g.restore();
      T.rr(g, 32, 32, 336, 336, 70); g.fillStyle = T.lin(g, 0, 32, 0, 368, [0, L.leaf[0], 0.5, L.leaf[1], 1, L.leaf[2]]); g.fill();
      if (big) { g.save(); g.clip(); leaf(g, T, L, 214, 214, 200, -0.78, false); leaf(g, T, L, 186, 214, 200, -2.36, false); leaf(g, T, L, 214, 190, 200, 0.78, false); leaf(g, T, L, 186, 190, 200, 2.36, false); g.restore(); }
      disc(g, 200, 200, big ? 146 : 156, L.dark); q = lens(g, T, L, 200, 200, big ? 140 : 150, { small: !big });
      g.save(); g.beginPath(); g.arc(200, 200, q, 0, TAU); g.clip(); g.fillStyle = L.dark; T.rr(g, 160, 230, 80, 90, 20); g.fill(); g.fillStyle = L.gecko[1]; T.rr(g, 167, 230, 66, 90, 18); g.fill(); face(g, T, L, 200, 212, big ? 1.12 : 1.36, !big); g.restore();
      if (big) { g.beginPath(); g.arc(200, 200, q * 0.88, Math.PI * 1.1, Math.PI * 1.36); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); }
      return;
    }
    var main = kind === 'main'; small = px < (main ? 300 : 420);
    if (main) { g.scale(0.553, 0.553); g.translate(2, 14); } else { g.scale(0.6, 0.6); g.translate(22, -8); }
    var y = 98, W = 1380, HH = 400;
    if (main) { leaf(g, T, L, 1290, 150, 96, -1.0, small); leaf(g, T, L, 1240, 110, 70, -1.9, small); leaf(g, T, L, 90, 150, 104, -2.05, small); leaf(g, T, L, 150, 90, 74, -1.05, small); }
    if (main) strap(g, T, L, y + H + 72, small);
    P = word(g, T, L, { x: 262, y: y, W: W, H: HH, small: small });
    lens(g, T, L, 126, y + 72, 106, { gap: true, small: small }); shine(g, 126, y + 72, 52);
    t = tokayOn(g, T, L, P[4], small); t.back(); t.tail(main ? 0 : -14); t.front();
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO creatursue END
