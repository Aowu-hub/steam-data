// 🏷️ LOGO gearide START — ⚙️ Gearide, drawn in code (gl-r39, from Aowu's picture `Gearide logo (Gemini).jpeg` = the style guide; Aowu 2027-01-01 16:50
// "so player know at a glance" + 16:55 card → the red nameplate CLOCKWORK BATTLE RIDES, small logos say BATTLE RIDES)
// Gear + ride: the G is a cog wound up by its key, the letters are gunmetal plates in chiselled brass frames that lean forward, the glass tube
// under them carries the mix, and the last E has grown a dragon's wing fins. Own shapes in the picture's units, no web font needed.
// kinds main (cover, front page) · wide (title row: no tube) · badge (the cog G with its key) · one look
GameLogos.add('gearide', (function () {
  var TAU = Math.PI * 2, X0 = 146, Y0 = 122;
  var BOX = { main: [860, 270], wide: [860, 212], badge: [400, 400] };
  var L0 = { line: '#14100E', brass: ['#2C1B0B', '#604120', '#9C7037', '#D6AB60', '#FFEAB4'], gun: ['#7C828B', '#565B64', '#3A3E46'], gunLit: '#AEB8C4', gunDark: '#1B1D22', steel: ['#2C333C', '#56616D', '#8793A0', '#C3CDD8', '#F4F9FF'],
    liq: ['#0C6F6A', '#17C7A4', '#7BFFE0'], glow: '30,232,190', rust: '150,78,34', tag: ['CLOCKWORK BATTLE RIDES', 'BATTLE RIDES'], red: ['#E2452F', '#B52A20', '#7A1715'] };
  var LOOK = { classic: L0 };

  // ---- shapes: "x y L x y Q cx cy x y C …" → points; every edge can then carry its own light, like real chiselled metal ----
  function flat(s) {
    var o = [], t = s.match(/[LQC]|-?[\d.]+/g), i = 0, c = 'L', p;
    function n() { return +t[i++]; }
    while (i < t.length) {
      if (/[LQC]/.test(t[i])) c = t[i++];
      if (c === 'L') { p = [n(), n()]; o.push(p); continue; }
      var a = p, b = [n(), n()], d = c === 'C' ? [n(), n()] : null, e = [n(), n()], N = 30;
      for (var k = 1; k <= N; k++) { var u = k / N, v = 1 - u; o.push(d ? [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * d[0] + u * u * u * e[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * d[1] + u * u * u * e[1]] : [v * v * a[0] + 2 * v * u * b[0] + u * u * e[0], v * v * a[1] + 2 * v * u * b[1] + u * u * e[1]]); }
      p = e;
    }
    return o.filter(function (q, j) { var z = o[(j + 1) % o.length]; return Math.hypot(z[0] - q[0], z[1] - q[1]) > 0.5; });
  }
  function area(p) { return p.reduce(function (s, q, i) { var n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0); }
  function turn(p, hole) { return (area(p) > 0) === !hole ? p : p.slice().reverse(); }   // solid on the right-hand side, always
  function nrm(a, b) { var x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; }   // points out of the metal
  function inset(p, w) { var N = p.length; return p.map(function (q, i) { var a = nrm(p[(i + N - 1) % N], q), b = nrm(q, p[(i + 1) % N]), k = w / Math.max(0.16, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] - (a[0] + b[0]) * k, q[1] - (a[1] + b[1]) * k]; }); }
  function path(g, rings) { g.beginPath(); rings.forEach(function (p) { p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); }); }
  function mix(a, b, f) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); return 'rgb(' + [16, 8, 0].map(function (s) { var x = A >> s & 255, y = B >> s & 255; return Math.round(x + (y - x) * f); }).join(',') + ')'; }
  function ramp(R, v) { v = Math.max(0, Math.min(0.999, v)) * (R.length - 1); var i = Math.floor(v); return mix(R[i], R[i + 1], v - i); }
  // one sloped edge all round a shape: from w0 to w1 inside its line. up = 1 looks out, -1 looks in
  function slope(g, rings, w0, w1, R, up, add) {
    rings.forEach(function (p) { var a = w0 ? inset(p, w0) : p, b = inset(p, w1), N = p.length;
      for (var i = 0; i < N; i++) { var j = (i + 1) % N, n = nrm(p[i], p[j]), v = 0.47 + (add || 0) + up * (n[0] * -0.36 + n[1] * -0.52); g.beginPath(); g.moveTo(a[i][0], a[i][1]); g.lineTo(a[j][0], a[j][1]); g.lineTo(b[j][0], b[j][1]); g.lineTo(b[i][0], b[i][1]); g.closePath(); g.fillStyle = g.strokeStyle = ramp(R, v); g.lineWidth = 0.7; g.fill(); g.stroke(); } });
  }
  function ins(rings, w) { return rings.map(function (p) { return inset(p, w); }); }
  function rim(g, rings, c, w, dx, dy) { g.save(); g.translate(dx || 0, dy || 0); path(g, rings); g.lineJoin = 'round'; g.lineWidth = w * 2; g.strokeStyle = g.fillStyle = c; g.stroke(); g.fill('evenodd'); g.restore(); }

  // ---- the plates: outline first, then holes ----
  var E1 = ['520 197 L735 197 L704 265 L607 265 L601 297 L684 297 L661 360 L588 360 L582 396 L693 396 L659 460 L484 460 Q498 440 502 416 L531 246 Q533 222 520 197'],
    A = ['776 197 L878 197 L919 460 L848 460 L838 414 L773 414 L749 460 L674 460 L768 268 Q788 228 776 197', '826 300 L834 348 L805 348'],
    R = ['952 197 L1084 197 C1136 197 1160 236 1159 280 C1157 322 1136 352 1101 364 L1138 460 L1060 460 L1027 377 L1012 377 L996 460 L925 460 L961 250 Q964 222 952 197', '1030 266 L1066 266 C1092 268 1092 312 1052 312 L1022 312'],
    I = ['1177 197 L1265 197 L1222 460 L1147 460 L1186 246 Q1189 220 1177 197'],
    D = ['1272 197 L1372 197 C1450 197 1490 244 1489 306 C1487 396 1434 460 1346 460 L1243 460 L1281 246 Q1284 220 1272 197', '1351 266 L1370 266 C1396 268 1410 288 1409 318 C1407 360 1380 394 1344 394 L1329 394'],
    E2 = ['1502 197 L1735 197 L1692 265 L1584 265 L1578 297 L1677 297 L1645 360 L1568 360 L1562 396 L1695 396 L1655 460 L1452 460 Q1474 440 1479 412 L1510 246 Q1514 220 1502 197'];
  function shape(a) { return a.map(function (s, i) { return turn(flat(s), i > 0); }); }
  var LET = [E1, A, R, I, D, E2].map(shape);
  var BAR = shape(['376 303 L502 303 L474 440 L470 500 L380 500 L400 420 Q414 412 418 400 L424 368 L376 368']);
  var FIN = [shape(['1690 197 L1834 197 Q1806 264 1740 265 L1660 265']), shape(['1640 297 L1767 297 Q1738 359 1676 360 L1612 360'])];

  function screw(g, T, L, x, y, r, a, big) {
    g.beginPath(); g.arc(x + r * 0.14, y + r * 0.2, r * 1.2, 0, TAU); g.fillStyle = 'rgba(8,8,10,.75)'; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.45, 0.5, r * 1.35, [0, L.brass[4], 0.4, L.brass[3], 0.75, L.brass[2], 1, L.brass[0]]); g.fill();
    if (a != null && big) { var c = Math.cos(a) * r * 0.86, s = Math.sin(a) * r * 0.86; g.lineWidth = r * 0.3; g.strokeStyle = '#2A1A0A'; g.beginPath(); g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); g.stroke(); }
  }
  function gun(g, T, L, rings, seed, small) {   // the gunmetal face inside its frame
    path(g, rings); g.save(); g.clip('evenodd'); var y0 = 197, y1 = 460;
    g.fillStyle = T.lin(g, 0, y0, 0, y1, [0, L.gun[0], 0.45, L.gun[1], 1, L.gun[2]]); g.fillRect(150, 180, 1700, 300);
    var xs = rings[0].map(function (q) { return q[0]; }), a = Math.min.apply(0, xs), b = Math.max.apply(0, xs);
    g.fillStyle = T.lin(g, a, 200, b, 330, [0, 'rgba(220,232,246,0)', 0.3, 'rgba(220,232,246,.2)', 0.42, 'rgba(220,232,246,0)', 0.7, 'rgba(220,232,246,.13)', 0.85, 'rgba(220,232,246,0)']); g.fillRect(150, 180, 1700, 300);
    if (!small) { var r = T.rng(seed), i, x, y;
      for (i = 0; i < 5; i++) { x = a + r() * (b - a); y = 400 + r() * 60; g.fillStyle = T.rad(g, x, y, 1, 30, [0, 'rgba(' + L.rust + ',.42)', 1, 'rgba(' + L.rust + ',0)']); g.fillRect(x - 30, y - 30, 60, 60); }
      for (i = 0; i < 26; i++) { x = a + r() * (b - a); y = 200 + r() * 260; var l = 6 + r() * 26, n = -0.9 + r() * 0.7; g.lineWidth = 0.7 + r() * 0.8; g.strokeStyle = r() < 0.55 ? 'rgba(214,226,240,.3)' : 'rgba(10,12,16,.5)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(n) * l, y + Math.sin(n) * l); g.stroke(); }
      for (i = 0; i < 30; i++) { g.fillStyle = 'rgba(12,13,17,.45)'; g.beginPath(); g.arc(a + r() * (b - a), 200 + r() * 260, 0.6 + r() * 1.5, 0, TAU); g.fill(); } }
    g.restore();
    // thin lit edge where the plate drops into the frame
    g.save(); path(g, rings); g.clip('evenodd'); g.lineJoin = 'miter'; path(g, rings); g.lineWidth = small ? 7 : 5; g.strokeStyle = L.gunDark; g.stroke(); g.translate(1.6, 2); g.lineWidth = small ? 5 : 3.4; path(g, ins(rings, small ? 3.4 : 2.6)); g.globalAlpha = 0.8; g.lineWidth = 1.5; g.strokeStyle = L.gunLit; g.stroke(); g.restore();
  }
  function plate(g, T, L, rings, seed, small) {
    slope(g, rings, 0, 10, L.brass, 1, 0); slope(g, rings, 9.6, 14.4, L.brass, 1, 0.3); slope(g, rings, 14, 17, L.brass, 1, -0.34);
    gun(g, T, L, ins(rings, 16.5), seed, small);
    g.save(); path(g, rings); g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,240,196,.35)'; g.stroke(); g.restore();
  }
  function seam(g, pts) { [[0, 2.2, 'rgba(206,220,236,.55)', 1.5], [0, 0, '#101216', 2.8]].forEach(function (q) { g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1] + q[1]); }); g.lineWidth = q[3]; g.strokeStyle = q[2]; g.lineJoin = 'round'; g.stroke(); }); }
  function nick(g, x, y, a, l) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -3.4); g.quadraticCurveTo(l * 0.5, -1.2, l, 0); g.quadraticCurveTo(l * 0.5, 1.6, 0, 3.4); g.closePath(); g.fillStyle = '#15130F'; g.fill(); g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(l * 0.5, 2.4, l, 0.6); g.lineWidth = 1.3; g.strokeStyle = 'rgba(236,240,246,.7)'; g.stroke(); g.restore(); }

  // ---- the cog G ----
  var CX = 352, CY = 333, A0 = -0.72, A1 = Math.PI * 2 - 5.62;   // the ring is open between A0 (upper tip) and the gunmetal bar
  function P(r, a) { return [CX + Math.cos(a) * r, CY + Math.sin(a) * r]; }
  function arc(r, a, b, n) { var o = []; for (var i = 0; i <= n; i++) o.push(P(r, a + (b - a) * i / n)); return o; }
  var TEETH = (function () { var S = TAU / 16, o = []; for (var i = 3; i <= 13; i++) { var a = i * S; o.push(turn([P(150, a - 0.15), P(165, a - 0.128), P(190, a - 0.074), P(190, a + 0.074), P(165, a + 0.128), P(150, a + 0.15)], false)); } o.push(turn([P(150, -S * 2 - 0.15), P(165, -S * 2 - 0.128), P(190, -S * 2 - 0.074), P(190, -S * 2 + 0.074), P(165, -S * 2 + 0.128), P(150, -S * 2 + 0.15)], false)); return o; })();
  var RING = [turn([].concat(arc(165, -0.64, 0.74 - TAU, 170), [[502, 303], [376, 303], [376, 368], [424, 368]], arc(90, 0.84 - TAU, -0.74, 120), [[432, 277]]), false)];   // the G: cog ring and crossbar in one brass rim
  function key(g, T, L, small) {
    var o = small ? 8 : 5;
    function body(w) { g.beginPath(); g.moveTo(330, 312); g.quadraticCurveTo(326, 333, 330, 356); g.moveTo(334, 334); g.lineTo(378, 334); }
    function loops(r) { g.beginPath(); [298, 370].forEach(function (y) { g.moveTo(319 + r, y); g.arc(319, y, r, 0, TAU); }); }
    g.lineCap = 'butt'; g.lineJoin = 'round';
    function blade(e) { g.beginPath(); g.moveTo(305 - e, 312); g.quadraticCurveTo(314 - e, 334, 305 - e, 356); g.lineTo(336 + e, 358); g.quadraticCurveTo(338, 349 + e, 352, 348 + e); g.lineTo(352, 320 - e); g.quadraticCurveTo(338, 319 - e, 336 + e, 310); g.closePath(); }
    g.fillStyle = L.line; blade(o); g.fill(); g.strokeStyle = L.line; loops(17.5); g.lineWidth = 11 + o * 2; g.stroke(); g.fillRect(326 - o, 321 - o, 54 + o, 25 + o * 2);
    var br = T.lin(g, 300, 276, 340, 392, [0, L.brass[4], 0.25, L.brass[3], 0.6, L.brass[2], 1, L.brass[1]]);
    g.fillStyle = br; blade(0); g.fill(); g.strokeStyle = br; loops(17.5); g.lineWidth = 11; g.stroke();
    loops(21.5); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,244,206,.8)'; g.stroke(); loops(12.4); g.strokeStyle = 'rgba(40,22,6,.7)'; g.stroke();
    var sh = T.lin(g, 0, 321, 0, 346, [0, L.brass[2], 0.28, L.brass[4], 0.55, L.brass[2], 1, L.brass[0]]); g.fillStyle = sh; g.fillRect(326, 321, 36, 25); g.fillStyle = T.lin(g, 0, 317, 0, 350, [0, L.brass[1], 0.3, L.brass[3], 0.6, L.brass[1], 1, L.brass[0]]); g.fillRect(360, 318, 8, 31); g.fillRect(370, 320, 8, 27);
    g.fillStyle = 'rgba(20,10,4,.7)'; g.fillRect(325, 321, 1.6, 25);
  }
  function geeBack(g, L, w, dx, dy) { TEETH.forEach(function (t) { rim(g, [t], L.line, w, dx, dy); }); rim(g, RING, L.line, w, dx, dy); }
  function gee(g, T, L, small) {
    TEETH.forEach(function (t) { path(g, [t]); g.fillStyle = T.rad(g, 300, 210, 20, 340, [0, '#D6AC60', 0.5, '#A0763A', 1, '#5B3E1C']); g.fill(); slope(g, [t], 0, 5, L.brass, 1, 0.06); });
    path(g, RING); g.fillStyle = L.brass[2]; g.fill();
    slope(g, RING, 0, 9, L.brass, 1, -0.05); slope(g, RING, 8.6, 15, L.brass, 1, 0.2); slope(g, RING, 14.6, 18, L.brass, -1, -0.16);
    var F = ins(RING, 17.5); path(g, F); g.save(); g.clip();
    // brushed brass: light turns round the wheel
    for (var i = 0; i < 120; i++) { var a = i / 120 * TAU, v = 0.44 + 0.2 * Math.cos(2 * (a + 2.25)) - 0.1 * Math.sin(a); g.beginPath(); g.moveTo(CX, CY); g.arc(CX, CY, 170, a, a + TAU / 118); g.closePath(); g.fillStyle = ramp(L.brass, v); g.fill(); }
    if (!small) { var r = T.rng(8); for (i = 0; i < 70; i++) { var q = 108 + r() * 42, b = r() * TAU; g.beginPath(); g.arc(CX, CY, q, b, b + 0.08 + r() * 0.3); g.lineWidth = 0.8 + r(); g.strokeStyle = r() < 0.5 ? 'rgba(255,236,186,.22)' : 'rgba(48,26,8,.3)'; g.stroke(); } }
    path(g, BAR); g.save(); g.clip(); gun(g, T, L, F, 3, small); g.fillStyle = T.lin(g, 440, 420, 408, 462, [0, 'rgba(120,84,40,0)', 1, 'rgba(120,84,40,1)']); g.fillRect(370, 395, 130, 110); g.restore();
    path(g, F); g.lineWidth = small ? 7 : 5; g.strokeStyle = 'rgba(30,20,12,.8)'; g.stroke(); g.restore();
    [[353, 210], [268, 246], [232, 333], [268, 421], [353, 457], [434, 239], [405, 334], [436, 426]].forEach(function (s, i) { screw(g, T, L, s[0], s[1], small ? 9 : 7.6, i === 1 ? 0.8 : null, !small); });
    key(g, T, L, small);
  }

  // ---- the glass tube with the mix ----
  function tube(g, T, L, small) {
    var y0 = 474, y1 = 508, m = (y0 + y1) / 2, e = small ? 7 : 5, br = T.lin(g, 0, y0 - 6, 0, y1 + 6, [0, L.brass[1], 0.25, L.brass[4], 0.5, L.brass[2], 1, L.brass[0]]);
    function elbow(w, c) { g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'butt'; g.beginPath(); g.moveTo(436, 470); g.quadraticCurveTo(446, 491, 484, 491); g.stroke(); g.beginPath(); g.moveTo(1556, 491); g.quadraticCurveTo(1604, 491, 1606, 456); g.stroke(); }
    elbow(20 + e * 2, L.line); elbow(20, L.brass[1]); g.save(); g.translate(-1, -3); elbow(9, L.brass[2]); g.translate(-1, -2); elbow(3, L.brass[3]); g.restore();
    g.save(); g.shadowColor = 'rgba(' + L.glow + ',.85)'; g.shadowBlur = small ? 12 : 20; g.fillStyle = L.liq[0]; g.fillRect(498, y0 + 3, 1046, y1 - y0 - 6); g.restore();
    g.fillStyle = L.line; g.fillRect(496, y0 - e + 2, 1050, y1 - y0 + e * 2 - 4);
    g.fillStyle = T.lin(g, 0, y0, 0, y1, [0, '#9FD6DA', 0.1, '#4E8F9B', 0.3, '#3A7F8C', 1, '#2C6A78']); g.fillRect(496, y0, 1050, y1 - y0);
    g.save(); g.beginPath(); g.rect(498, y0 + 4, 1046, y1 - y0 - 8); g.clip();   // liquid with a rolling top
    g.beginPath(); g.moveTo(496, y1); for (var x = 496; x <= 1548; x += 8) g.lineTo(x, y0 + 9.5 + Math.sin(x / 92) * 3.6 + Math.sin(x / 41 + 1) * 1.2); g.lineTo(1548, y1); g.closePath(); g.fillStyle = T.lin(g, 498, 0, 1544, 0, [0, '#18A79A', 0.2, '#22D9B2', 0.38, '#15A894', 0.55, '#2BEBBE', 0.72, '#17B49D', 0.88, '#27E0B6', 1, '#1394A0']); g.fill(); g.lineWidth = 2.4; g.strokeStyle = 'rgba(206,255,240,.85)'; g.stroke();
    g.fillStyle = T.lin(g, 0, y0, 0, y1, [0, 'rgba(0,40,50,0)', 0.6, 'rgba(0,40,50,0)', 1, 'rgba(0,44,58,.55)']); g.fillRect(496, y0, 1050, 40);
    if (!small) { g.lineWidth = 1.5; g.strokeStyle = 'rgba(220,255,246,.9)'; [[591, 493, 5], [574, 488, 2.6], [579, 484, 2], [660, 497, 2.4], [789, 497, 3.2], [846, 492, 2], [1020, 495, 3.4], [1106, 492, 2.6], [1146, 499, 2.4], [1290, 496, 2.6], [1434, 492, 4.6], [1446, 498, 2.4], [1416, 490, 2], [1510, 490, 3]].forEach(function (b) { g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.stroke(); }); }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.62)'; g.fillRect(500, y0 + 3, 1042, 2.6); g.fillStyle = 'rgba(190,255,240,.5)'; g.fillRect(500, y1 - 4, 1042, 1.6);
    [[480, 20], [911, 25], [1209, 23], [1540, 20]].forEach(function (c, i) { T.rr(g, c[0] - e, y0 - 5 - e, c[1] + e * 2, y1 - y0 + 10 + e * 2, 6); g.fillStyle = L.line; g.fill(); T.rr(g, c[0], y0 - 5, c[1], y1 - y0 + 10, 4); g.fillStyle = br; g.fill(); g.fillStyle = 'rgba(255,240,196,.5)'; g.fillRect(c[0] + 1.5, y0 - 3, 2, y1 - y0 + 6); g.fillStyle = 'rgba(30,16,4,.5)'; g.fillRect(c[0] + c[1] - 3.5, y0 - 3, 2.5, y1 - y0 + 6); if (i % 3 === 0) screw(g, T, L, c[0] + c[1] / 2, m, 3.6, null); });
    [[468, 12], [1560, 12]].forEach(function (c) { g.fillStyle = L.line; g.fillRect(c[0] - 2, y0 - 1, c[1] + 4, y1 - y0 + 2); g.fillStyle = br; g.fillRect(c[0], y0 + 2, c[1], y1 - y0 - 4); });
    g.fillStyle = L.line; T.rr(g, 1586 - e, 458, 40 + e * 2, 12, 3); g.fill(); g.fillStyle = br; g.fillRect(1586, 458, 40, 7);
  }

  // ---- the nameplate: says what you play. Own letters, one centre line each, 60 × 100 units ----
  var ABC = { A: 'M4 100L30 0L56 100M14 66L46 66', B: 'M6 0L6 100M6 0L34 0Q54 2 54 24Q54 46 34 48L6 48M34 48Q58 50 58 74Q58 98 34 100L6 100', C: 'M56 22Q52 0 31 0Q5 0 5 50Q5 100 31 100Q52 100 56 78', D: 'M6 0L6 100M6 0L26 0Q57 2 57 50Q57 98 26 100L6 100', E: 'M54 0L6 0L6 100L54 100M6 49L46 49', F: 'M54 0L6 0L6 100M6 50L46 50', G: 'M56 20Q52 0 31 0Q5 0 5 50Q5 100 31 100Q57 100 57 56L34 56', I: 'M8 0L8 100', K: 'M6 0L6 100M55 0L8 58M24 42L57 100', L: 'M6 0L6 100L52 100', M: 'M5 100L5 0L36 62L67 0L67 100', N: 'M6 100L6 0L54 100L54 0', O: 'M31 0Q57 0 57 50Q57 100 31 100Q5 100 5 50Q5 0 31 0', P: 'M6 100L6 0L34 0Q57 2 57 28Q57 54 34 56L6 56', R: 'M6 100L6 0L34 0Q56 2 56 26Q56 52 34 54L6 54M32 54L57 100', S: 'M54 18Q50 0 30 0Q6 0 6 24Q6 44 30 49Q57 54 57 76Q57 100 30 100Q8 100 4 80', T: 'M30 0L30 100M0 0L60 0', U: 'M6 0L6 68Q6 100 31 100Q56 100 56 68L56 0', W: 'M2 0L20 100L38 18L56 100L74 0', X: 'M4 0L56 100M56 0L4 100', '.': 'M7 99L7 100', '!': 'M8 0L8 64M8 99L8 100' };
  var WID = { I: 16, W: 76, M: 72, '.': 14, '!': 16, L: 54, ' ': 26 };
  function tagW(s, gap) { return s.split('').reduce(function (w, c) { return w + (WID[c] || 61) + gap; }, -gap); }
  function tagDraw(g, s, x, y, k, gap) { g.beginPath(); s.split('').forEach(function (c) { var t = (ABC[c] || '').match(/[MLQ]|-?[\d.]+/g) || [], i = 0, m; function X() { return x + (+t[i++]) * k; } function Y() { return y + (+t[i++]) * k; } while (i < t.length) { m = t[i++]; if (m === 'M') g.moveTo(X(), Y()); else if (m === 'L') g.lineTo(X(), Y()); else g.quadraticCurveTo(X(), Y(), X(), Y()); } x += ((WID[c] || 61) + gap) * k; }); }
  function tag(g, T, L, small) {
    var s = L.tag[small ? 1 : 0], ch = small ? 86 : 54, k = ch / 100, gap = small ? 26 : 30, w = tagW(s, gap) * k, x = 1066 - w / 2, pad = small ? 34 : 46, y0 = 519, h = ch + (small ? 32 : 34), e = small ? 8 : 5.5;
    [923, 1221].forEach(function (c) { g.fillStyle = L.line; g.fillRect(c - 13, 500, 26, 34); g.fillStyle = T.lin(g, c - 9, 0, c + 9, 0, [0, L.brass[1], 0.4, L.brass[3], 1, L.brass[0]]); g.fillRect(c - 8, 500, 16, 34); });
    var a = x - pad, b = x + w + pad, c = 15, p = [turn([[a + c, y0], [b - c, y0], [b, y0 + c], [b, y0 + h - c], [b - c, y0 + h], [a + c, y0 + h], [a, y0 + h - c], [a, y0 + c]], false)];
    g.save(); g.shadowColor = 'rgba(6,8,14,.55)'; g.shadowBlur = 10; g.shadowOffsetY = 4; rim(g, p, L.line, e); g.restore(); rim(g, p, L.line, e, 2, 4);
    slope(g, p, 0, 5.5, L.brass, 1, 0.06); slope(g, p, 5.2, 8.5, L.brass, -1, 0);
    path(g, ins(p, 8)); g.fillStyle = T.lin(g, 0, y0, 0, y0 + h, [0, L.red[0], 0.5, L.red[1], 1, L.red[2]]); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(40,6,4,.8)'; g.stroke();
    g.save(); path(g, ins(p, 9)); g.clip(); g.fillStyle = 'rgba(255,214,190,.2)'; g.fillRect(a, y0, b - a, h * 0.36); g.restore();
    g.lineJoin = 'round'; var ty = y0 + (h - ch) / 2, lw = ch * (small ? 0.2 : 0.185);
    function run(d, wd, col) { tagDraw(g, s, x, ty + d, k, gap); g.lineWidth = wd; g.strokeStyle = col; g.lineCap = 'round'; g.stroke(); }
    run(3, lw + 5, 'rgba(50,6,4,.9)'); run(0, lw + 4, '#4A0C0A'); run(0, lw, T.lin(g, 0, ty, 0, ty + ch, [0, '#FFFDF0', 0.5, '#FFF0C4', 1, '#F0C878']));
    if (!small) { screw(g, T, L, a + 24, y0 + h / 2, 6.5, 0.8, true); screw(g, T, L, b - 24, y0 + h / 2, 6.5, 2.1, true); }
  }

  function word(g, T, L, small, noTube) {
    var w = small ? 9 : 6.5;
    g.save(); g.shadowColor = 'rgba(6,8,14,.55)'; g.shadowBlur = small ? 8 : 15; g.shadowOffsetY = 6; geeBack(g, L, w, 0, 0); FIN.forEach(function (f) { rim(g, f, L.line, w); }); LET.forEach(function (l) { rim(g, l, L.line, w); }); g.restore();
    geeBack(g, L, w, 3, 5); LET.forEach(function (l) { rim(g, l, L.line, w, 3, 5); }); FIN.forEach(function (f) { rim(g, f, L.line, w, 2, 4); });
    if (!noTube) { tag(g, T, L, small); tube(g, T, L, small); }
    FIN.forEach(function (f, i) {
      slope(g, f, 0, 9, L.steel, 1, 0.12); var F = ins(f, 8.6), y = f[0][0][1]; path(g, F); g.fillStyle = T.lin(g, 1660, 200 + i * 100, 1800, 262 + i * 100, [0, '#39414B', 0.4, '#77838F', 0.62, '#A9B5C0', 0.78, '#6C7782', 1, '#98A4B0']); g.fill();
      if (!small) { g.lineWidth = 1.3; g.strokeStyle = 'rgba(240,248,255,.6)'; [[1768, 226], [1752, 236], [1716, 322], [1700, 328]].slice(i * 2, i * 2 + 2).forEach(function (q) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[0] + 15, q[1] - 11); g.stroke(); }); }
    });
    rim(g, LET[5], L.line, small ? 7 : 5);
    gee(g, T, L, small);
    LET.forEach(function (l, i) { plate(g, T, L, l, 11 + i * 7, small); });
    if (!noTube) { g.save(); path(g, [].concat.apply([], LET)); g.clip('evenodd'); [[600, 110], [840, 90], [985, 90], [1190, 120], [1390, 130], [1560, 110]].forEach(function (q) { g.save(); g.translate(q[0], 466); g.scale(q[1] / 40, 1); g.fillStyle = T.rad(g, 0, 0, 0, 40, [0, 'rgba(' + L.glow + ',.5)', 0.45, 'rgba(' + L.glow + ',.2)', 1, 'rgba(' + L.glow + ',0)']); g.fillRect(-40, -40, 80, 40); g.restore(); }); g.restore(); }
    if (!small) {
      seam(g, [[737, 336], [762, 336], [770, 318], [782, 313]]); seam(g, [[820, 396], [824, 386], [862, 370], [866, 322], [884, 319], [892, 320]]);
      seam(g, [[956, 309], [980, 309], [988, 285], [1008, 284]]); seam(g, [[1172, 352], [1204, 340], [1211, 304], [1229, 293], [1244, 286]]);
      seam(g, [[1267, 332], [1334, 333]]); seam(g, [[1424, 347], [1444, 340], [1452, 321], [1482, 318]]);
      nick(g, 645, 198, 2.2, 32); nick(g, 517, 358, -0.45, 36); nick(g, 536, 282, 0.9, 22); nick(g, 1602, 214, 2.0, 24); nick(g, 1646, 212, 2.3, 30); nick(g, 1500, 390, -0.55, 42); nick(g, 1424, 420, -2.4, 28); nick(g, 1074, 214, 2.2, 22);
      [[762, 325], [752, 346], [875, 332], [976, 299], [972, 321], [1194, 337], [1224, 309], [1292, 323], [1288, 345], [1461, 330]].forEach(function (q) { screw(g, T, L, q[0], q[1], 3.8, null); });
    }
    [[562, 226, 2.2], [682, 226, 1.1], [637, 326, 0.7], [528, 428, 2.3], [637, 428, 0.9], [811, 226], [851, 226], [720, 428, 2.2], [880, 428], [995, 226, 0.5], [962, 428, 2.0], [1091, 428, 0.9], [1223, 226, 0.5], [1189, 428, 0.6], [1316, 226, 0.7], [1283, 428, 2.4], [1547, 226, 0.5], [1679, 226, 2.2], [1624, 326, 0.8], [1513, 428, 0.4], [1634, 428, 0.7]].forEach(function (q) { screw(g, T, L, q[0], q[1], small ? 9 : 7.4, q[2], !small); });
    // a few clean glints
    T.spark(g, 300, 184, small ? 26 : 20, '#FFF8DC', 0.9); T.spark(g, 1812, 203, small ? 24 : 18, '#FFFFFF', 0.9); T.spark(g, 776, 202, small ? 20 : 14, '#FFF8DC', 0.8);
  }

  function paint(g, kind, L, px, T) {
    var small = px < (kind === 'badge' ? 110 : 300);
    if (kind === 'badge') {
      var k = 372 / 400; g.translate(200 - 340 * k, 200 - 333 * k); g.scale(k, k);
      g.save(); g.shadowColor = 'rgba(6,8,14,.5)'; g.shadowBlur = 12; g.shadowOffsetY = 5; geeBack(g, L, small ? 10 : 7, 0, 0); g.restore(); geeBack(g, L, small ? 9 : 7, 2, 4); gee(g, T, L, small); T.spark(g, 300, 184, 20, '#FFF8DC', 0.9); return;
    }
    g.scale(0.5, 0.5); g.translate(-X0, -Y0); word(g, T, L, small, kind === 'wide');
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO gearide END
