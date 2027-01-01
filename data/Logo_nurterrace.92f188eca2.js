// 🏷️ LOGO nurterrace START — 🪴 Nurterrace, drawn in code (gl-r41, from Aowu's picture `Nurterrace logo (Gemini).jpeg` = the style guide)
// Nurture + terrace: letters of warm clay climb nine mossy garden steps. A sprout grows in the N like in a pot, an egg sleeps in a nest in the u,
// a vine winds round the t, a friend left its paw in the a, and somebody hides behind the last e: only its tail looks out, with a flower.
// kinds main (cover) · wide (title row, steps level) · badge (the nest on its stone) · one look. Own shapes, no web font needed.
GameLogos.add('nurterrace', (function () {
  var TAU = Math.PI * 2;
  var BOX = { main: [898, 256], wide: [890, 218], badge: [400, 400] };
  var L0 = { line: '#5E2413', clay: ['#FFD0A0', '#F5A068', '#E77B45', '#D2623A', '#A9432A'], stone: ['#E3DEB0', '#C4C08E', '#A39C7E', '#857F68', '#5F5A48'], stoneLine: '#453821', moss: ['#C9DE62', '#94B83A', '#63882A', '#3F5E1E'], leaf: ['#D6EC84', '#8CC04A', '#4F8A34', '#2F5524'], petal: ['#FFD6D2', '#F59AA0', '#D9626E', '#A03E50'], twig: ['#E8C088', '#C18E54', '#8F5F32', '#5A3619', '#3A200E'], tail: ['#F0FAEC', '#A9DCCC', '#62B0A4', '#3A7C7C'] };
  var LOOK = { classic: L0 };
  function sheet(g, W, H) { var m = g.getTransform(), k = Math.max(0.05, Math.hypot(m.a, m.b)), c = document.createElement('canvas'); c.width = Math.ceil(W * k) + 2; c.height = Math.ceil(H * k) + 2; var h = c.getContext('2d'); h.scale(k, k); h.lineJoin = h.lineCap = 'round'; h.lay = function (to) { to.drawImage(c, 0, 0, c.width / k, c.height / k); }; return h; }
  function blob(g, p) { g.beginPath(); p.forEach(function (q, i) { var n = p[(i + 1) % p.length], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2; if (!i) { var z = p[p.length - 1]; g.moveTo((z[0] + q[0]) / 2, (z[1] + q[1]) / 2); } g.quadraticCurveTo(q[0], q[1], mx, my); }); g.closePath(); }
  function rim(g, f, c, w) { g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w * 2; g.stroke(); g.fillStyle = f; g.fill(); }

  // ---- the word: one centre line per piece + how thick it is; clay is that line drawn wide and round ----
  var LET = [
    [[62, 'M238 482L238 700'], [60, 'M242 486L374 696'], [62, 'M384 482L384 698']],
    [[57, 'M467 560L467 628C467 694 572 694 572 628L572 556']],
    [[56, 'M656 545L656 682'], [52, 'M656 612C658 560 684 545 717 547']],
    [[56, 'M810 428L810 628C810 664 832 672 854 656'], [50, 'M766 494L858 494']],
    [[50, 'M918 594L1007 577C1010 530 988 510 962 510C926 510 916 556 916 586C916 630 940 654 966 654C986 654 1002 644 1010 630', 168]],
    [[55, 'M1087 505L1087 638'], [51, 'M1087 570C1089 516 1116 500 1146 503']],
    [[55, 'M1222 491L1222 624'], [51, 'M1222 556C1224 504 1252 489 1282 492']],
    [[54, 'M1356 480C1380 456 1438 450 1438 522L1438 588C1438 602 1444 608 1452 611'], [0, '']],
    [[56, 'M1594 474C1566 442 1511 456 1511 528C1511 600 1566 612 1598 578']],
    [[50, 'M1667 529L1757 511C1760 464 1738 444 1712 444C1676 444 1665 488 1665 520C1665 562 1690 585 1716 585C1736 585 1750 576 1758 564', 168]]];
  function trace(g, s) { var t = s.match(/[MLC]|-?[\d.]+/g) || [], i = 0; function n() { return +t[i++]; } g.beginPath(); while (i < t.length) { var m = t[i++]; if (m === 'M') g.moveTo(n(), n()); else if (m === 'L') g.lineTo(n(), n()); else g.bezierCurveTo(n(), n(), n(), n(), n(), n()); } }
  function run(g, l, k, add, c, only) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = c; l.forEach(function (q) { if (!q[0]) { g.beginPath(); g.ellipse(1384, 582, Math.max(1, 60 * k + add / 2), Math.max(1, 51 * k + add / 2), 0, 0, TAU); if (only) { g.lineWidth = only; g.stroke(); } else g.fill(); return; } trace(g, q[1]); g.lineWidth = Math.max(1, q[0] * k + add); g.stroke(); }); }
  var X0 = [206, 437, 627, 740, 892, 1058, 1194, 1322, 1482, 1640];
  function clay(g, T, L, W, H, small) {
    var S = sheet(g, W, H), r = T.rng(7), i; LET.forEach(function (l) { run(S, l, 1, 0, L.clay[4]); });
    S.globalCompositeOperation = 'source-atop';
    // body: dark low right → warm middle → pale high left, each a little narrower, so it reads round like rolled clay
    [[1, 0, -3, -4, L.clay[3]], [0.86, 0, -4, -5, L.clay[2]], [0.64, 0, -6, -7, '#EC8850'], [0.4, 0, -9, -10, L.clay[1]]].forEach(function (q, n) { var P = sheet(g, W, H); P.translate(q[2], q[3]); LET.forEach(function (l) { run(P, l, q[0], q[1], q[4]); }); S.globalAlpha = [1, 1, 0.75, 0.6][n]; if (!small && n) { try { S.filter = 'blur(' + (n * 1.6 * S.getTransform().a).toFixed(2) + 'px)'; } catch (e) {} } P.lay(S); try { S.filter = 'none'; } catch (e) {} });
    S.globalAlpha = 1;
    // the ground colour climbs into the feet of the letters
    X0.forEach(function (x, n) { var y = [730, 720, 712, 694, 680, 666, 652, 638, 626, 610][n]; S.fillStyle = T.lin(S, 0, y - 90, 0, y, [0, 'rgba(160,52,24,0)', 1, 'rgba(150,46,22,.5)']); S.fillRect(x - 6, y - 90, (X0[n + 1] || 1790) - x, 96); });
    if (!small) { for (i = 0; i < 620; i++) { var x = 200 + r() * 1590, y = 400 + r() * 330; S.fillStyle = r() < 0.5 ? 'rgba(255,214,166,.34)' : 'rgba(140,48,22,.26)'; S.beginPath(); S.ellipse(x, y, 0.8 + r() * 2.6, 0.7 + r() * 1.6, r() * 3, 0, TAU); S.fill(); }
      [[402, 530], [400, 566], [242, 676], [236, 692], [390, 674], [594, 585], [832, 662], [848, 656], [1018, 528], [1084, 634], [1306, 470], [1510, 520], [1516, 560], [1758, 452], [1222, 614], [716, 540]].forEach(function (q) { S.fillStyle = 'rgba(146,50,24,.7)'; S.beginPath(); S.ellipse(q[0], q[1], 2.6, 5, 0.4, 0, TAU); S.fill(); }); }
    S.globalCompositeOperation = 'source-over'; S.lay(g);
    // gloss: a soft line high on the left of every piece
    var G = sheet(g, W, H); LET.forEach(function (l) { l.forEach(function (q) { if (!q[0]) return; G.save(); G.translate(-q[0] * 0.27, -q[0] * 0.25); trace(G, q[1]); G.lineWidth = small ? 7 : 6; G.strokeStyle = 'rgba(255,232,200,.78)'; G.setLineDash([q[0] * 1.5, 900]); G.lineDashOffset = -(q[2] || q[0] * 0.12); G.stroke(); G.restore(); }); });
    G.globalCompositeOperation = 'destination-in'; var M = sheet(g, W, H); LET.forEach(function (l) { run(M, l, 0.8, 0, '#000'); }); M.lay(G); g.save(); g.globalAlpha = 0.72; G.lay(g); g.restore();
  }

  // ---- the nine steps: [x0, x1, y of the back edge, y of the front edge, bottom] ----
  var STEP = [[152, 420, 712, 750, 812], [426, 614, 702, 738, 800], [620, 776, 690, 724, 786], [780, 944, 672, 708, 770], [950, 1184, 656, 692, 752], [1190, 1338, 636, 674, 730], [1344, 1520, 618, 654, 714], [1526, 1656, 602, 638, 698], [1662, 1832, 594, 626, 684]];
  function stone(g, T, L, s, i, small) {
    var x0 = s[0], x1 = s[1], yb = s[2], yf = s[3], y1 = s[4], r = T.rng(20 + i * 5), w = small ? 7 : 5, c = i ? 34 : 22;
    function front() { g.beginPath(); g.moveTo(x0 + 8, yf); g.quadraticCurveTo((x0 + x1) / 2, yf + 4, x1 - 8, yf - 1); g.quadraticCurveTo(x1, yf, x1, yf + 10); g.lineTo(x1 - 1, y1 - 10); g.quadraticCurveTo(x1 - 2, y1 - 2, x1 - 12, y1 - 2); g.quadraticCurveTo(x0 + (x1 - x0) * 0.66, y1 - 5, (x0 + x1) / 2, y1); g.quadraticCurveTo(x0 + 40, y1 + 3, x0 + 12, y1); g.quadraticCurveTo(x0, y1, x0, y1 - 12); g.lineTo(x0 - 1, yf + 10); g.quadraticCurveTo(x0, yf, x0 + 8, yf); g.closePath(); }
    function top() { g.beginPath(); g.moveTo(x0 - 2, yf + 8); g.lineTo(x0 - c + 2 + (i ? 0 : 44), yb + 10); g.quadraticCurveTo(x0 - c + 4 + (i ? 0 : 50), yb + 2, x0 - c + 16 + (i ? 0 : 50), yb + 2); g.quadraticCurveTo((x0 + x1) / 2 - 20, yb - 3, x1 - 44, yb); g.quadraticCurveTo(x1 - 34, yb, x1 - 26, yb + 6); g.lineTo(x1 + 1, yf + 8); g.closePath(); }
    top(); rim(g, L.stone[1], L.stoneLine, w); front(); rim(g, L.stone[2], L.stoneLine, w);
    top(); g.fillStyle = T.lin(g, x0, yb, x0 + 20, yf + 6, [0, '#A9AC78', 0.5, L.stone[1], 1, '#DAD6A6']); g.fill();
    front(); g.save(); g.fillStyle = T.lin(g, 0, yf, 0, y1, [0, '#BDB493', 0.25, L.stone[2], 0.8, L.stone[3], 1, L.stone[4]]); g.fill(); g.clip();
    if (!small) for (var k = 0; k < 22; k++) { var x = x0 + r() * (x1 - x0), y = yf + r() * (y1 - yf); g.fillStyle = ['rgba(122,140,64,.26)', 'rgba(214,204,168,.2)', 'rgba(90,110,116,.16)', 'rgba(84,72,50,.13)'][k % 4]; g.beginPath(); g.ellipse(x, y, 12 + r() * 26, 6 + r() * 11, r(), 0, TAU); g.fill(); }
    g.restore();
    g.lineCap = 'round'; g.lineWidth = small ? 4 : 2.6; g.strokeStyle = 'rgba(69,56,33,.85)'; g.beginPath(); g.moveTo(x0 + 10, yf + 6); g.quadraticCurveTo(x0 + (x1 - x0) * 0.3, yf + 9, x0 + (x1 - x0) * 0.46, yf + 5); g.moveTo(x0 + (x1 - x0) * 0.55, yf + 6); g.quadraticCurveTo(x0 + (x1 - x0) * 0.8, yf + 7, x1 - 12, yf + 5); g.stroke();
    if (!small && i % 3 !== 1) { var cx = x0 + (x1 - x0) * (0.36 + r() * 0.3); g.beginPath(); g.moveTo(cx + 16, yf + 7); g.lineTo(cx + 5, yf + 20); g.lineTo(cx + 9, yf + 32); g.lineTo(cx - 3, y1 - 6); g.lineWidth = 2; g.stroke(); }
  }
  function moss(g, T, L, x, y, w, h, seed, small) {   // soft cushions that hang a little over the edge
    var r = T.rng(seed), c = [], n = Math.max(5, Math.round(w / (small ? 7 : 4.2))), i; for (i = 0; i < n; i++) { var a = i / n * TAU, q = 0.62 + r() * 0.3; c.push([x + Math.cos(a) * w * q, y + Math.sin(a) * h * q + (Math.sin(a) > 0.4 ? h * 0.7 * r() : 0), Math.min(w, h * 1.5) * (0.34 + r() * 0.22)]); }
    function puffs(e) { g.beginPath(); g.ellipse(x, y, w * 0.72 + e, h * 0.72 + e, 0, 0, TAU); g.fill(); c.forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2] + e, 0, TAU); g.fill(); }); }
    g.fillStyle = L.moss[3]; puffs(small ? 3.4 : 2.3); g.fillStyle = T.lin(g, 0, y - h, 0, y + h * 1.3, [0, L.moss[0], 0.45, L.moss[1], 1, L.moss[2]]); puffs(0);
    if (small) return; for (i = 0; i < w * 0.8; i++) { var b = r() * TAU, d = Math.sqrt(r()) * 0.72; g.fillStyle = r() < 0.6 ? 'rgba(226,242,132,.75)' : 'rgba(70,104,30,.45)'; g.beginPath(); g.arc(x + Math.cos(b) * w * d, y + Math.sin(b) * h * d, 1.1 + r() * 1.5, 0, TAU); g.fill(); }
  }
  function leaf(g, T, L, x, y, l, a, w, small) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.2, -w, l * 0.7, -w, l, -w * 0.12); g.bezierCurveTo(l * 0.72, w * 0.9, l * 0.25, w * 0.8, 0, 0); g.closePath(); rim(g, T.lin(g, 0, -w, 0, w, [0, L.leaf[0], 0.5, L.leaf[1], 1, L.leaf[2]]), L.leaf[3], small ? 4 : 2.8); g.beginPath(); g.moveTo(l * 0.08, 0); g.quadraticCurveTo(l * 0.5, -w * 0.14, l * 0.84, -w * 0.1); g.lineWidth = 1.8; g.strokeStyle = 'rgba(47,85,36,.75)'; g.stroke(); g.restore(); }
  function stem(g, L, s, w, small) { trace(g, s); g.lineCap = g.lineJoin = 'round'; g.lineWidth = w + (small ? 8 : 5.6); g.strokeStyle = L.leaf[3]; g.stroke(); g.lineWidth = w; g.strokeStyle = L.leaf[2]; g.stroke(); g.save(); g.translate(-0.8, -1); trace(g, s); g.lineWidth = w * 0.42; g.strokeStyle = L.leaf[1]; g.stroke(); g.restore(); }
  function tulip(g, T, L, x, y, k, a, small) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); var o = small ? 4.4 : 3; [[-9, -0.32, 1], [9, 0.32, 1], [0, 0, 0]].forEach(function (q) { g.save(); g.translate(q[0], 0); g.rotate(q[1]); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-15, 8, -11, -12, 0, -22); g.bezierCurveTo(11, -12, 15, 8, 0, 14); g.closePath(); rim(g, T.lin(g, 0, -22, 0, 14, [0, L.petal[0], 0.55, L.petal[1], 1, L.petal[q[2] ? 2 : 1]]), L.petal[3], o); g.restore(); }); g.restore(); }
  function sprout(g, T, L, small) {
    g.beginPath(); g.ellipse(384, 463, 21, 8, 0, 0, TAU); g.fillStyle = '#4A1B0E'; g.fill(); g.beginPath(); g.ellipse(384, 463.5, 15, 4, 0, 0, TAU); g.fillStyle = '#6B3A1C'; g.fill();
    stem(g, L, 'M380 462C383 444 378 432 379 416', small ? 9 : 7, small); leaf(g, T, L, 378, 418, 74, -2.66, 24, small); leaf(g, T, L, 380, 414, 78, -0.76, 25, small);
  }
  function nest(g, T, L, x, y, k, small) {
    g.save(); g.translate(x, y); g.scale(k, k); var r = T.rng(5), i, o = small ? 7 : 4.6;
    function bowl() { g.beginPath(); g.moveTo(-78, -12); g.bezierCurveTo(-74, 34, -40, 46, 0, 46); g.bezierCurveTo(40, 46, 74, 34, 78, -12); g.bezierCurveTo(60, 4, -60, 4, -78, -12); g.closePath(); }
    g.beginPath(); g.ellipse(0, -14, 74, 22, 0, 0, TAU); rim(g, L.twig[3], L.twig[4], o); g.beginPath(); g.ellipse(0, -12, 62, 15, 0, 0, TAU); g.fillStyle = '#3A200E'; g.fill();
    if (!small) for (i = 0; i < 12; i++) { var b = Math.PI + (i + 0.5) / 12 * Math.PI; g.beginPath(); g.ellipse(0, -14, 70 - r() * 8, 19 - r() * 5, (r() - 0.5) * 0.12, b - 0.4, b + 0.3); g.lineWidth = 3.4; g.strokeStyle = L.twig[1 + i % 2]; g.stroke(); }
    // egg
    g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(22, -84, 36, -46, 36, -24); g.bezierCurveTo(36, 2, 20, 12, 0, 12); g.bezierCurveTo(-20, 12, -36, 2, -36, -24); g.bezierCurveTo(-36, -46, -22, -84, 0, -84); g.closePath();
    rim(g, T.rad(g, -12, -50, 4, 66, [0, '#FFFFFF', 0.55, '#FBF3DC', 1, '#DCC9A0']), '#6B4A2A', o * 0.8); g.save(); g.clip();
    [[-17, -60, 11, 8, 'P'], [17, -56, 7, 6, 'P'], [-2, -40, 7, 6, 'M'], [-28, -28, 9, 10, 'P'], [18, -26, 11, 11, 'P'], [6, -70, 4, 3, 'M'], [-10, -24, 3.4, 3, 'M'], [26, -42, 4, 4, 'M'], [-20, -44, 3, 3, 'M']].forEach(function (q) { g.fillStyle = q[4] === 'P' ? 'rgba(240,150,170,.8)' : 'rgba(120,206,184,.85)'; g.beginPath(); g.ellipse(q[0], q[1], q[2], q[3], 0.3, 0, TAU); g.fill(); }); g.fillStyle = 'rgba(120,80,40,.28)'; g.beginPath(); g.ellipse(6, 8, 40, 16, 0, 0, TAU); g.fill(); g.restore();
    g.beginPath(); g.ellipse(-13, -60, 4, 11, 0.45, 0, TAU); g.fillStyle = 'rgba(255,255,255,.9)'; g.fill();
    // woven front
    bowl(); rim(g, T.lin(g, 0, -12, 0, 48, [0, L.twig[1], 0.5, L.twig[2], 1, L.twig[3]]), L.twig[4], o); g.save(); g.lineCap = 'round';
    var n = small ? 9 : 34; for (i = 0; i < n; i++) { var v = i / (n - 1), y0 = -12 + v * 48 + (r() - 0.5) * 8, hw = 80 - v * v * 40, a = (r() - 0.5) * 0.34, l = hw * (0.55 + r() * 0.5), c = (r() - 0.5) * hw * 0.9; if (small) { a *= 0.5; l = hw; c = 0; }
      g.save(); g.translate(c * 0.6, y0); g.rotate(a); g.beginPath(); g.moveTo(-l, -l * l * 0.0026); g.quadraticCurveTo(0, 13, l, -l * l * 0.0026); g.lineWidth = small ? 8 : 5.4; g.strokeStyle = L.twig[4]; g.stroke(); g.lineWidth = small ? 4.6 : 3.2; g.strokeStyle = L.twig[i % 3]; g.stroke(); g.restore(); }
    if (!small) [[-76, -10, -2.9], [-72, 4, 2.9], [76, -8, -0.3], [74, 8, 0.25], [-58, -18, -2.3], [60, -18, -0.75], [-66, 16, 2.7]].forEach(function (q) { g.save(); g.translate(q[0], q[1]); g.rotate(q[2]); g.beginPath(); g.moveTo(-16, 0); g.lineTo(13, 0); g.lineWidth = 5.4; g.strokeStyle = L.twig[4]; g.stroke(); g.lineWidth = 2.8; g.strokeStyle = L.twig[1]; g.stroke(); g.restore(); });
    g.restore(); g.restore();
  }
  function vine(g, T, L, small) {
    var w = small ? 9 : 7; stem(g, L, 'M776 536C760 516 772 502 796 494C828 484 846 468 858 448', w, small); stem(g, L, 'M786 650C772 626 790 606 816 596C840 586 850 572 846 548', w, small);
    [[806, 490, 30, -1.45, 11], [818, 486, 28, 0.25, 10], [802, 602, 32, -1.45, 11], [828, 590, 32, 0.12, 11], [846, 562, 32, -0.95, 11], [782, 632, 34, -2.25, 13]].forEach(function (q) { leaf(g, T, L, q[0], q[1], q[2], q[3], q[4], small); });
    leaf(g, T, L, 860, 452, 16, -2.3, 7, small); tulip(g, T, L, 867, 434, 0.92, 0.42, small);
  }
  function tail(g, T, L, small) {
    var o = small ? 9 : 6, p = [[1776, 590, 15], [1796, 582, 16], [1812, 566, 16.5], [1820, 544, 16.5], [1822, 520, 16.5], [1826, 496, 17], [1838, 476, 17], [1856, 466, 15.5]];
    function body(e, c, dx) { g.lineCap = g.lineJoin = 'round'; for (var i = 0; i < p.length - 1; i++) for (var k = 0; k < 6; k++) { var u = k / 6, a = p[i], b = p[i + 1]; g.beginPath(); g.arc(a[0] + (b[0] - a[0]) * u + (dx || 0), a[1] + (b[1] - a[1]) * u + (dx || 0), Math.max(1, a[2] + (b[2] - a[2]) * u + e), 0, TAU); g.fillStyle = c; g.fill(); } }
    stem(g, L, 'M1822 496C1808 474 1812 454 1819 438', small ? 7 : 5, small); leaf(g, T, L, 1811, 466, 28, -2.1, 9, small);
    body(o, '#1F4A4C'); body(0, T.lin(g, 1800, 595, 1856, 450, [0, L.tail[3], 0.45, L.tail[2], 0.75, L.tail[1], 1, L.tail[0]])); body(-10, 'rgba(255,255,255,.07)', -4); tulip(g, T, L, 1822, 420, 1.05, 0.12, small);
  }
  function paw(g, L, small) { var q = [[1368, 568, 9, 12, -0.5], [1385, 553, 8.5, 12, -0.05], [1403, 556, 8.5, 12, 0.35], [1415, 573, 8, 10.5, 0.75]];
    function pad() { g.beginPath(); g.moveTo(1366, 606); g.bezierCurveTo(1362, 592, 1380, 588, 1386, 578); g.bezierCurveTo(1394, 574, 1400, 584, 1404, 592); g.bezierCurveTo(1414, 600, 1408, 612, 1398, 610); g.bezierCurveTo(1388, 606, 1374, 616, 1366, 606); g.closePath(); }
    g.save(); g.translate(1388, 582); g.scale(1.12, 1.12); g.translate(-1390, -582); [[1.6, 2.2, 'rgba(255,206,160,.85)'], [0, 0, '#6E2A16'], [1.1, 1.8, '#B14D2C']].forEach(function (s, i) { g.save(); g.translate(s[0], s[1]); g.fillStyle = s[2]; q.forEach(function (e) { g.beginPath(); g.ellipse(e[0], e[1], e[2] - (i === 2 ? 2.4 : 0), e[3] - (i === 2 ? 2.6 : 0), e[4], 0, TAU); g.fill(); }); g.save(); if (i === 2) { g.translate(1387, 597); g.scale(0.84, 0.84); g.translate(-1387, -597); } pad(); g.fill(); g.restore(); g.restore(); }); g.restore(); }

  function word(g, T, L, W, H, small) {
    var w = small ? 15 : 11;
    g.save(); g.shadowColor = 'rgba(50,30,14,.42)'; g.shadowBlur = small ? Math.min(8, 44 * Math.hypot(g.getTransform().a, g.getTransform().b)) : 15; g.shadowOffsetY = 7; STEP.forEach(function (s, i) { stone(g, T, L, s, i, small); }); g.restore();
    STEP.forEach(function (s, i) { stone(g, T, L, s, i, small); });
    [[222, 738, 60, 12, 2], [240, 758, 24, 15, 12], [744, 732, 34, 12, 4], [918, 752, 24, 13, 5], [1030, 702, 32, 8, 6], [1294, 672, 38, 12, 7], [1496, 698, 24, 11, 8], [1772, 622, 24, 8, 9], [1776, 634, 9, 12, 14], [1632, 684, 18, 10, 11], [392, 794, 20, 11, 13]].forEach(function (q) { moss(g, T, L, q[0], q[1], q[2], q[3], q[4], small); });
    g.fillStyle = 'rgba(58,44,20,.34)'; [[240, 734, 44], [384, 732, 44], [658, 716, 42], [842, 696, 52], [968, 684, 60], [1088, 670, 42], [1222, 656, 42], [1396, 642, 76], [1560, 628, 60], [1716, 612, 60]].forEach(function (q) { g.beginPath(); g.ellipse(q[0] + 5, q[1], q[2], 9, 0, 0, TAU); g.fill(); });
    tail(g, T, L, small);
    var S = sheet(g, W, H); LET.forEach(function (l) { run(S, l, 1, w, L.line); }); g.save(); g.shadowColor = 'rgba(70,24,10,.5)'; g.shadowBlur = small ? 3 : 7; g.shadowOffsetY = 4; S.lay(g); g.restore(); g.save(); g.translate(2.5, 4.5); S.lay(g); g.restore();
    clay(g, T, L, W, H, small); paw(g, L, small);
    moss(g, T, L, 650, 524, 20, 11, 15, small); moss(g, T, L, 634, 536, 9, 13, 16, small); moss(g, T, L, 994, 494, 26, 10, 17, small); moss(g, T, L, 1018, 508, 11, 11, 18, small); if (!small) { moss(g, T, L, 646, 572, 6, 8, 19); moss(g, T, L, 580, 566, 4, 5, 20); }
    sprout(g, T, L, small); nest(g, T, L, 520, 694, 1, small); vine(g, T, L, small);
  }
  function paint(g, kind, L, px, T) {
    var small = px < (kind === 'badge' ? 110 : 330);
    if (kind === 'badge') { g.translate(200, 200); g.scale(1.56, 1.56); g.translate(-88, -236);
      var s = [0, 196, 246, 276, 326]; g.save(); g.shadowColor = 'rgba(50,30,14,.4)'; g.shadowBlur = 10; stone(g, T, L, s, 1, small); g.restore(); moss(g, T, L, 160, 288, 26, 12, 7, small); moss(g, T, L, 24, 308, 16, 10, 5, small); g.fillStyle = 'rgba(58,44,20,.34)'; g.beginPath(); g.ellipse(94, 268, 70, 12, 0, 0, TAU); g.fill();
      leaf(g, T, L, 128, 192, 56, -0.95, 18, small); leaf(g, T, L, 58, 194, 50, -2.2, 17, small); nest(g, T, L, 92, 224, 1, small); return; }
    g.scale(0.5, 0.5);
    if (kind === 'wide') { g.translate(890, 218); g.scale(0.9, 0.9); g.translate(-890, -218); g.translate(-82, -399); g.rotate(0.055); } else g.translate(-108, -344);
    // sheets are laid out in the picture's own units, so they turn and scale with the page
    word(g, T, L, 1920, 860, small);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO nurterrace END
