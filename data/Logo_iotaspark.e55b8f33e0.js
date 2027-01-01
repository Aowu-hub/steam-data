// 🏷️ LOGO iotaspark START — 💓 Iotaspark, drawn in code (gl-r40, from Aowu's picture `Iotaspark logo (Gemini).jpeg` = the style guide)
// Iota + spark: the O is an iron ring in a copper coil with the gold spark alive inside, cyan field lines reach out of it. Aowu 2027-01-01 16:47
// "check all base materials to add in to the logo" → the ten bases of the Iotas are all in the word: the O is Ferrio (iron) + Cuprio (copper), then
// I neon · T limestone · A carbon · S sulfur · P water · A salt · R sand · K olivine, each in the same copper rim; the spark is IO, pure light.
// kinds main (cover) · wide (no field lines) · badge (the coil) · one look: a base material for each letter (Aowu 2027-01-01 17:10; the calm steel version he did not choose: project logo/gl-r40p)
GameLogos.add('iotaspark', (function () {
  var TAU = Math.PI * 2, CX = 421, CY = 335;
  var BOX = { main: [820, 246], wide: [820, 150], badge: [400, 400] };
  var L0 = { line: '#0B0D12', copper: ['#3A160A', '#8A4424', '#C9754A', '#F0A878', '#FFE2C4'], steel: ['#2B2F35', '#5A6068', '#8A9098', '#BCC2C8', '#F4F7FA'], cyan: '64,214,240', life: ['#FFFDEB', '#FFE27A', '#FFB82B', '#FF7A12'] };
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
  function inset(p, w) { if (p.raw) { var q0 = inset(p.raw, w); var o0 = round(q0, Math.max(2, (p.rad || 7) - w * 0.5)); o0.raw = q0; o0.rad = Math.max(2, (p.rad || 7) - w * 0.5); return o0; } var N = p.length; return p.map(function (q, i) { var a = nrm(p[(i + N - 1) % N], q), b = nrm(q, p[(i + 1) % N]), k = w / Math.max(0.16, 1 + a[0] * b[0] + a[1] * b[1]); return [q[0] - (a[0] + b[0]) * k, q[1] - (a[1] + b[1]) * k]; }); }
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

  function round(p, r) {   // soft corners, like cast letters
    var o = [], N = p.length; p.forEach(function (q, i) { var a = p[(i + N - 1) % N], b = p[(i + 1) % N], la = Math.hypot(a[0] - q[0], a[1] - q[1]), lb = Math.hypot(b[0] - q[0], b[1] - q[1]), c = ((a[0] - q[0]) * (b[0] - q[0]) + (a[1] - q[1]) * (b[1] - q[1])) / (la * lb);
      if (c < -0.94) { o.push(q); return; } var d = Math.min(r, la * 0.45, lb * 0.45), s = [q[0] + (a[0] - q[0]) * d / la, q[1] + (a[1] - q[1]) * d / la], e = [q[0] + (b[0] - q[0]) * d / lb, q[1] + (b[1] - q[1]) * d / lb];
      for (var k = 0; k <= 5; k++) { var u = k / 5, v = 1 - u; o.push([v * v * s[0] + 2 * v * u * q[0] + u * u * e[0], v * v * s[1] + 2 * v * u * q[1] + u * u * e[1]]); } }); return o; }
  function shape(a) { return a.map(function (s, i) { var q = turn(flat(s), i > 0), o = round(q, i ? 5 : 7); o.raw = q; o.rad = i ? 5 : 7; return o; }); }

  // ---- the letters ----
  var AA = function (x) { function p(a, y) { return (a + x) + ' ' + y; } return [[p(757, 231), p(805, 231), p(879, 439), p(824, 439), p(809, 396), p(749, 396), p(734, 439), p(680, 439)].join(' L'), [p(780, 282), p(806, 357), p(753, 357)].join(' L')]; };
  var LET = [
    ['226 231 L273 231 L273 439 L226 439'],
    ['536 231 L697 231 L697 275 L640 275 L640 439 L593 439 L593 275 L536 275'],
    AA(0),
    ['1040 262 L1016 292 C1000 276 982 270 966 270 C946 270 940 282 944 292 C948 302 962 306 978 311 C1022 324 1048 344 1048 380 C1048 420 1014 442 972 442 C938 442 908 428 889 404 L916 376 C932 394 950 402 970 402 C990 402 1002 393 1002 380 C1002 366 986 360 966 354 C924 342 894 326 894 288 C894 250 926 229 966 229 C996 229 1022 240 1040 262'],
    ['1073 231 L1154 231 C1202 231 1229 258 1229 301 C1229 344 1200 371 1154 371 L1119 371 L1119 439 L1073 439', '1119 271 L1152 271 C1172 271 1183 282 1183 301 C1183 321 1172 332 1152 332 L1119 332'],
    AA(533),
    ['1433 231 L1518 231 C1562 231 1588 256 1588 296 C1588 326 1572 348 1543 358 L1597 439 L1541 439 L1500 366 L1480 366 L1480 439 L1433 439', '1480 271 L1514 271 C1532 271 1542 280 1542 297 C1542 315 1532 325 1514 325 L1480 325'],
    ['1620 231 L1667 231 L1667 320 L1730 231 L1789 231 L1716 322 L1792 439 L1735 439 L1684 356 L1667 377 L1667 439 L1620 439']].map(shape);

  // ---- ten materials: [edge ramp, body colour behind the letter, face painter(g, box, T, small)] ----
  function box(p) { var a = [1e9, 1e9, -1e9, -1e9]; p.forEach(function (q) { a[0] = Math.min(a[0], q[0]); a[1] = Math.min(a[1], q[1]); a[2] = Math.max(a[2], q[0]); a[3] = Math.max(a[3], q[1]); }); return a; }
  function facets(g, T, b, seed, cw, ch, R, lo, hi, edge) {   // cut crystal: a loose net of triangles, each with its own tilt
    var r = T.rng(seed), nx = Math.ceil((b[2] - b[0]) / cw) + 2, ny = Math.ceil((b[3] - b[1]) / ch) + 2, P = [], x, y;
    for (y = 0; y <= ny; y++) { P.push([]); for (x = 0; x <= nx; x++) P[y].push([b[0] - cw + (x + (y % 2) * 0.5) * cw + (r() - 0.5) * cw * 0.7, b[1] - ch + y * ch + (r() - 0.5) * ch * 0.7]); }
    for (y = 0; y < ny; y++) for (x = 0; x < nx; x++) { var q = P[y][x], s = P[y][x + 1], t = P[y + 1][x], u = P[y + 1][x + 1]; (y % 2 ? [[q, s, u], [q, u, t]] : [[q, s, t], [s, u, t]]).forEach(function (f, i) { g.beginPath(); g.moveTo(f[0][0], f[0][1]); g.lineTo(f[1][0], f[1][1]); g.lineTo(f[2][0], f[2][1]); g.closePath(); g.fillStyle = ramp(R, lo + (hi - lo) * (r() * 0.8 + (i ? 0 : 0.2))); g.fill(); g.lineWidth = 1; g.strokeStyle = edge; g.stroke(); }); }
  }
  var MAT = {
    neon: [['#3A0A0A', '#8A1E14', '#E0482A', '#FF9A6A', '#FFE0CC'], '#3A0F10', function (g, b, T, small) {
      var x = (b[0] + b[2]) / 2; g.fillStyle = T.lin(g, b[0], 0, b[2], 0, [0, '#5A1210', 0.5, '#C2341C', 1, '#4A0E10']); g.fillRect(b[0], b[1], b[2] - b[0], 220);
      g.save(); g.lineCap = 'round'; g.shadowColor = '#FF5A26'; g.shadowBlur = small ? 8 : 16; [[17, '#FF4A1E'], [11, '#FF8A4A'], [5, '#FFF0DC']].forEach(function (q) { g.beginPath(); g.moveTo(x, b[1] + 24); g.lineTo(x, b[3] - 24); g.lineWidth = q[0]; g.strokeStyle = q[1]; g.stroke(); }); g.restore();
      [b[1] + 1, b[3] - 15].forEach(function (y) { g.fillStyle = T.lin(g, b[0], 0, b[2], 0, [0, '#4A4E54', 0.4, '#D8DCE0', 1, '#3A3E44']); g.fillRect(b[0], y, b[2] - b[0], 14); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(b[0], y + 6, b[2] - b[0], 1.5); });
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(b[0] + 4, b[1] + 18, 3, 170); }],
    lime: [['#6E5A3E', '#A98F68', '#D8C39A', '#F2E4C4', '#FFFBEC'], '#6A573C', function (g, b, T, small) {
      var r = T.rng(4), y = b[1] - 4, i; g.fillStyle = '#E4D2AC'; g.fillRect(b[0], b[1], b[2] - b[0], 220);
      while (y < b[3] + 8) { var h = 9 + r() * 15, am = 2 + r() * 2.5, ph = r() * 6; g.beginPath(); g.moveTo(b[0] - 2, y + h); for (i = b[0] - 2; i <= b[2] + 4; i += 6) g.lineTo(i, y + Math.sin(i / 26 + ph) * am); g.lineTo(b[2] + 4, y + h + 6); g.lineTo(b[0] - 2, y + h + 6); g.closePath(); g.fillStyle = ['#F3E8CC', '#D9C498', '#E9DAB6', '#C9B084', '#EFE0BE'][Math.floor(r() * 5)]; g.fill(); g.lineWidth = 1.3; g.strokeStyle = 'rgba(112,88,54,.5)'; g.stroke(); y += h; }
      if (!small) for (i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(104,80,46,.4)' : 'rgba(255,253,240,.7)'; g.beginPath(); g.arc(b[0] + r() * (b[2] - b[0]), b[1] + r() * 208, 0.7 + r() * 1.3, 0, TAU); g.fill(); }
      [[616, 330, 15, 0], [567, 254, 11, 2], [668, 252, 10, 4]].slice(0, small ? 1 : 3).forEach(function (q) { g.save(); g.translate(q[0], q[1]); g.rotate(q[3]); g.beginPath(); g.arc(0, 0, q[2] + 1, 0, TAU); g.fillStyle = '#B8996A'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#6E5230'; g.stroke(); g.beginPath(); for (var k = 0; k <= 46; k++) { var a = k / 46 * TAU * 2.4, d = q[2] * (1 - k / 50); g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); } g.lineWidth = 2; g.strokeStyle = '#7A5C36'; g.stroke(); g.lineWidth = 1; for (k = 0; k < 14; k++) { var c = k / 14 * TAU; g.beginPath(); g.moveTo(Math.cos(c) * q[2] * 0.66, Math.sin(c) * q[2] * 0.66); g.lineTo(Math.cos(c) * q[2], Math.sin(c) * q[2]); g.stroke(); } g.restore(); }); }],
    carbon: [['#101216', '#2E323A', '#5A606C', '#9AA4B4', '#F0F6FF'], '#15171C', function (g, b, T, small) {
      facets(g, T, b, 12, 30, 27, ['#14161B', '#2B2F38', '#4A515E', '#7C8698', '#C8D4E6'], 0.05, 0.66, 'rgba(170,186,210,.28)');
      [[781, 254, 15], [716, 398, 13], [840, 396, 13], [822, 322, 10], [738, 326, 10]].slice(0, small ? 3 : 5).forEach(function (q) { var x = q[0], y = q[1], s = q[2]; g.save(); g.shadowColor = '#BFE6FF'; g.shadowBlur = 8; g.fillStyle = '#DFF3FF'; path(g, [[[x - s, y - s * 0.3], [x - s * 0.55, y - s * 0.8], [x + s * 0.55, y - s * 0.8], [x + s, y - s * 0.3], [x, y + s]]]); g.fill(); g.restore(); g.fillStyle = '#FFFFFF'; path(g, [[[x - s * 0.4, y - s * 0.3], [x - s * 0.55, y - s * 0.8], [x + s * 0.2, y - s * 0.8]]]); g.fill(); g.fillStyle = 'rgba(96,160,214,.7)'; path(g, [[[x + s * 0.4, y - s * 0.3], [x + s, y - s * 0.3], [x, y + s]]]); g.fill(); g.fillStyle = 'rgba(150,200,236,.6)'; path(g, [[[x - s * 0.4, y - s * 0.3], [x + s * 0.4, y - s * 0.3], [x, y + s]]]); g.fill(); }); }],
    sulfur: [['#7A5200', '#C08A00', '#F2C61A', '#FFEC6E', '#FFFDD0'], '#7A5606', function (g, b, T) { facets(g, T, b, 5, 27, 25, ['#9A6400', '#CC9404', '#F2C41A', '#FFE65C', '#FFFBC8'], 0.04, 0.9, 'rgba(150,100,0,.4)'); }],
    water: [['#0A3A78', '#1F74C0', '#4FB4EA', '#A6E6FA', '#FFFFFF'], '#0E3C74', function (g, b, T, small) {
      g.fillStyle = T.lin(g, 0, b[1], 0, b[3], [0, '#8EE2F8', 0.35, '#3FAEE8', 0.75, '#2274C8', 1, '#1C4FA4']); g.fillRect(b[0], b[1], b[2] - b[0], 220);
      for (var k = 0; k < (small ? 3 : 7); k++) { var y = b[1] + 34 + k * (small ? 62 : 28); g.beginPath(); for (var x = b[0]; x <= b[2] + 4; x += 5) g.lineTo(x, y + Math.sin(x / 15 + k * 1.9) * 5 + Math.sin(x / 7 + k) * 1.4); g.lineWidth = k % 2 ? 2 : 3.6; g.strokeStyle = 'rgba(226,250,255,' + (k % 2 ? 0.45 : 0.6) + ')'; g.stroke(); }
      if (!small) [[1092, 412, 6], [1101, 394, 3.6], [1086, 376, 4.6], [1206, 318, 5], [1196, 338, 3], [1097, 340, 3], [1210, 280, 3.4]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); g.beginPath(); g.arc(q[0] - q[2] * 0.3, q[1] - q[2] * 0.35, q[2] * 0.25, 0, TAU); g.fillStyle = '#fff'; g.fill(); }); }],
    salt: [['#8A7C8C', '#BDB0C0', '#E6DCE8', '#FAF4FA', '#FFFFFF'], '#6E6072', function (g, b, T, small) {
      g.fillStyle = '#E9DEE8'; g.fillRect(b[0], b[1], b[2] - b[0], 220); var r = T.rng(9), s = small ? 34 : 24, h = s * 0.5, w = s * 0.87;
      for (var j = -1; j < 20; j++) for (var i = -1; i < 14; i++) { var x = b[0] + (i * 2 + (j % 2 ? 1 : 0)) * w, y = b[1] + j * s * 1.5 - 6, v = r() * 0.14; if (y > b[3] + s || x > b[2] + w) continue;
        [[[[x, y - s], [x + w, y - h], [x, y], [x - w, y - h]], 0.97], [[[x - w, y - h], [x, y], [x, y + s], [x - w, y + h]], 0.66], [[[x + w, y - h], [x, y], [x, y + s], [x + w, y + h]], 0.36]].forEach(function (f) { path(g, [f[0]]); g.fillStyle = ramp(['#A68FA8', '#CDB6CC', '#EBD9E6', '#FFF6FA', '#FFFFFF'], f[1] - v); g.fill(); g.lineWidth = 1.1; g.strokeStyle = 'rgba(255,255,255,.75)'; g.stroke(); }); } }],
    sand: [['#7A4A1E', '#B87F3C', '#E4B468', '#F8DC9E', '#FFF6DC'], '#6E441E', function (g, b, T, small) {
      var r = T.rng(6), i, k; g.fillStyle = T.lin(g, 0, b[1], 0, b[3], [0, '#F7D894', 1, '#D2944A']); g.fillRect(b[0], b[1], b[2] - b[0], 220);
      for (k = 0; k < 6; k++) { var y = b[1] + 12 + k * 38, ph = k * 2.1; g.beginPath(); g.moveTo(b[0], y + 60); for (i = b[0]; i <= b[2] + 6; i += 6) g.lineTo(i, y + Math.sin(i / 44 + ph) * 13); g.lineTo(b[2] + 6, y + 60); g.closePath(); g.fillStyle = T.lin(g, 0, y - 12, 0, y + 46, [0, ['#FBE2A6', '#EDBE72'][k % 2], 1, ['#D69C52', '#C08440'][k % 2]]); g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,244,208,.85)'; g.beginPath(); for (i = b[0]; i <= b[2] + 6; i += 6) g.lineTo(i, y + Math.sin(i / 44 + ph) * 13); g.stroke(); if (!small) for (var w = 1; w < 4; w++) { g.beginPath(); for (i = b[0]; i <= b[2] + 6; i += 6) g.lineTo(i, y + w * 8 + Math.sin(i / 44 + ph) * (13 - w * 2)); g.lineWidth = 1; g.strokeStyle = 'rgba(132,80,28,.35)'; g.stroke(); } }
      if (!small) for (i = 0; i < 260; i++) { g.fillStyle = ['rgba(122,72,24,.5)', 'rgba(255,250,226,.8)', 'rgba(190,120,54,.6)'][i % 3]; g.fillRect(b[0] + r() * (b[2] - b[0]), b[1] + r() * 208, 1.6, 1.6); } }],
    olivine: [['#1E3A08', '#4A7A14', '#86B82C', '#CDEB74', '#FAFFDC'], '#1E3A0C', function (g, b, T) { facets(g, T, b, 21, 28, 30, ['#1C3A06', '#3F6E10', '#72A622', '#B2DE52', '#F0FFC0'], 0.04, 0.88, 'rgba(28,62,4,.4)'); }]
  };
  var ORDER = ['neon', 'lime', 'carbon', 'sulfur', 'water', 'salt', 'sand', 'olivine'];

  function letter(g, T, L, l, mat, small) {
    var M = MAT[mat], b = box(l[0]);
    slope(g, l, 0, 3.6, L.copper, 1, 0.04); slope(g, l, 3.4, 7, L.copper, -1, 0.02);   // the copper wire round every letter
    var F = ins(l, 6.8), K = ins(l, small ? 9 : 12);
    path(g, F); g.save(); g.clip('evenodd'); M[2](g, b, T, small); g.fillStyle = T.lin(g, 0, b[1], 0, b[3], [0, 'rgba(255,255,255,.14)', 0.34, 'rgba(255,255,255,0)', 0.6, 'rgba(16,10,34,.1)', 1, 'rgba(16,10,34,.46)']); g.fillRect(b[0], b[1], b[2] - b[0], 220); g.restore();
    g.save(); g.globalAlpha = mat === 'neon' ? 0.5 : 0.78; slope(g, F, 0, small ? 3.4 : 5.4, M[0], 1, 0.12); g.restore();
    g.save(); path(g, F); g.lineJoin = 'round'; g.lineWidth = 1.6; g.strokeStyle = 'rgba(20,8,4,.75)'; g.stroke(); g.restore();
  }
  function filings(g, T, list, n) { var r = T.rng(14); g.lineCap = 'round'; list.forEach(function (q) { for (var i = 0; i < n; i++) { var x = q[0] + (q[2] - q[0]) * r(), y = q[1] + (q[3] - q[1]) * r() + 1, a = -Math.PI / 2 + (r() - 0.5) * 1.7, l = 5 + r() * 15; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.lineWidth = 1 + r() * 0.8; g.strokeStyle = r() < 0.5 ? '#9AA2AA' : '#565C64'; g.stroke(); } }); }

  // small things that grow out of each matter, sitting on the letters
  function crystal(g, R, x, y, w, h, a) { g.save(); g.translate(x, y); g.rotate(a); var p = [[-w, 4], [-w, -h * 0.6], [-w * 0.1, -h], [w, -h * 0.55], [w, 4]]; path(g, [p]); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0B0D12'; g.stroke(); g.fillStyle = R[2]; g.fill(); path(g, [[[-w, 4], [-w, -h * 0.6], [-w * 0.1, -h], [-w * 0.1, 4]]]); g.fillStyle = R[3]; g.fill(); path(g, [[[-w, -h * 0.6], [-w * 0.1, -h], [-w * 0.3, -h * 0.5]]]); g.fillStyle = R[4]; g.fill(); path(g, [[[w, -h * 0.55], [w * 0.45, -h * 0.5], [w * 0.45, 4], [w, 4]]]); g.fillStyle = R[1]; g.fill(); g.restore(); }
  function cube(g, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); var w = s * 0.87, h = s / 2; path(g, [[[0, -s], [w, -h], [w, h], [0, s], [-w, h], [-w, -h]]]); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0B0D12'; g.stroke(); g.fillStyle = '#FFFFFF'; g.fill(); path(g, [[[-w, -h], [0, 0], [0, s], [-w, h]]]); g.fillStyle = '#EAD6E4'; g.fill(); path(g, [[[w, -h], [0, 0], [0, s], [w, h]]]); g.fillStyle = '#BEA4BE'; g.fill(); g.restore(); }
  function drop(g, T, x, y, r) { g.beginPath(); g.arc(x, y, r + 3, 0, TAU); g.fillStyle = '#0B0D12'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.4, 1, r * 1.3, [0, '#E9FCFF', 0.5, '#6CC8F0', 1, '#2468C0']); g.fill(); g.beginPath(); g.arc(x - r * 0.35, y - r * 0.4, r * 0.24, 0, TAU); g.fillStyle = '#fff'; g.fill(); }

  // ---- the coil O with the spark ----
  function coil(g, T, L, small) {
    function wire(a, w, c, r0, r1, dx) { g.beginPath(); var A = [CX + Math.cos(a) * r0, CY + Math.sin(a) * r0], B = [CX + Math.cos(a + dx) * r1, CY + Math.sin(a + dx) * r1]; g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    var n = small ? 9 : 17, sp = 1.02, i, s, W = small ? 13 : 7.4, lay = [];
    g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 12; g.shadowOffsetY = 6; g.beginPath(); g.arc(CX, CY, 92, 0, TAU); g.lineWidth = 54; g.strokeStyle = L.line; g.stroke(); g.restore();
    g.beginPath(); g.arc(CX, CY, 66, 0, TAU); g.fillStyle = '#15110C'; g.fill();
    spark(g, T, L, small);
    // the iron ring, lit from the top and warmed by the spark inside
    for (i = 0; i < 160; i++) { var a = i / 160 * TAU, lg = Math.cos(a + 2.0); [[69, 76, -0.3], [76, 105, 0], [105, 113, 0.34]].forEach(function (q) { var v = 0.5 + 0.2 * Math.cos(2 * a + 0.9) + (q[2] ? q[2] * lg * 1.2 : 0); g.beginPath(); g.arc(CX, CY, q[1], a, a + TAU / 156); g.arc(CX, CY, q[0], a + TAU / 156, a, true); g.closePath(); g.fillStyle = ramp(L.steel, v); g.fill(); }); }
    g.beginPath(); g.arc(CX, CY, 72.5, 0, TAU); g.lineWidth = 7; g.strokeStyle = T.rad(g, CX, CY, 60, 80, [0, 'rgba(255,214,110,1)', 1, 'rgba(255,170,50,.25)']); g.stroke();
    g.beginPath(); g.arc(CX, CY, 105, 0, TAU); g.lineWidth = 1.4; g.strokeStyle = 'rgba(20,24,30,.6)'; g.stroke();
    for (s = 0; s < 2; s++) for (i = 0; i < n; i++) { var t = (i / (n - 1) - 0.5) * 2 * sp; lay.push(s ? Math.PI + t : t); }
    lay.push(-Math.PI / 2 - 0.01, Math.PI / 2); g.lineCap = 'round';
    lay.forEach(function (a) { var d = 0.045; wire(a, W + (small ? 6 : 3.6), '#2A0E06', 66, 119, d); });
    lay.forEach(function (a) { var d = 0.045, v = 0.5 + 0.22 * Math.cos(a + 2.1), A = CX + Math.cos(a) * 66, B = CY + Math.sin(a) * 66, C = CX + Math.cos(a) * 119, D = CY + Math.sin(a) * 119;
      wire(a, W, T.lin(g, A, B, C, D, [0, '#FFD890', 0.16, ramp(L.copper, v + 0.16), 0.5, ramp(L.copper, v), 0.8, ramp(L.copper, v + 0.1), 1, L.copper[1]]), 66, 119, d); if (!small) { g.save(); g.translate(-Math.sin(a) * -1.5, Math.cos(a) * -1.5); wire(a, 1.7, 'rgba(255,232,206,.75)', 70, 115, d); g.restore(); } });
  }
  function spark(g, T, L, small) {
    g.save(); g.beginPath(); g.arc(CX, CY, 74, 0, TAU); g.clip();
    g.fillStyle = T.rad(g, CX, CY, 2, 74, [0, 'rgba(255,214,110,1)', 0.3, 'rgba(255,168,48,.78)', 0.7, 'rgba(190,96,20,.55)', 1, 'rgba(110,52,12,.6)']); g.fillRect(CX - 76, CY - 76, 152, 152); g.restore();
    var r = T.rng(31); g.save(); g.lineCap = 'round'; g.shadowColor = '#FFC040'; g.shadowBlur = small ? 3 : 7; for (var i = 0; i < (small ? 6 : 12); i++) { var a = i * TAU / (small ? 6 : 12) + 0.15 + r() * 0.2, d = 30 + r() * 24, x = CX, y = CY; g.beginPath(); g.moveTo(x, y); for (var k = 1; k <= 4; k++) { var q = d * k / 4, b = a + (r() - 0.5) * 0.42; g.lineTo(CX + Math.cos(b) * q, CY + Math.sin(b) * q); } g.lineWidth = small ? 4 : 1.9; g.strokeStyle = '#FFE9A0'; g.stroke(); } g.restore();
    T.spark(g, CX, CY, small ? 52 : 44, '#FFF6CC', 1); g.fillStyle = T.rad(g, CX, CY, 1, 24, [0, '#FFFFFF', 0.4, 'rgba(255,250,220,.95)', 1, 'rgba(255,214,100,0)']); g.beginPath(); g.arc(CX, CY, 24, 0, TAU); g.fill();
  }
  function field(g, T, L, small) {   // magnet force: cyan, never gold
    g.save(); g.lineCap = 'round'; g.shadowColor = 'rgba(' + L.cyan + ',.8)'; g.shadowBlur = small ? 5 : 9;
    [-1, 1].forEach(function (v) { [[1, 482, 236, 560, 92, 800, 62, 944, 226], [1, 490, 250, 560, 150, 740, 136, 806, 220], [-1, 360, 236, 330, 150, 262, 98, 198, 104], [-1, 352, 250, 322, 184, 262, 150, 198, 176]].forEach(function (c) {
      function y(q) { return v > 0 ? 670 - q : q; } g.beginPath(); g.moveTo(c[1], y(c[2])); g.bezierCurveTo(c[3], y(c[4]), c[5], y(c[6]), c[7], y(c[8])); var gr = T.lin(g, c[1], 0, c[7], 0, [0, 'rgba(' + L.cyan + ',1)', 0.45, 'rgba(' + L.cyan + ',.85)', 1, 'rgba(' + L.cyan + ',0)']); g.lineWidth = small ? 6 : 4; g.strokeStyle = gr; g.stroke(); g.lineWidth = small ? 2.4 : 1.4; g.strokeStyle = T.lin(g, c[1], 0, c[7], 0, [0, 'rgba(235,255,255,.95)', 0.5, 'rgba(235,255,255,.4)', 1, 'rgba(235,255,255,0)']); g.stroke(); }); }); g.restore();
  }
  function word(g, T, L, small, fld) {
    var w = small ? 8 : 5.5, s, M = function (i) { return ORDER[i]; };
    if (fld) field(g, T, L, small);
    g.save(); var gr = fld ? 215 : 150; g.fillStyle = T.rad(g, CX, CY, 90, gr, [0, 'rgba(255,176,60,.5)', 0.5, 'rgba(255,150,40,.16)', 1, 'rgba(255,140,30,0)']); g.beginPath(); g.arc(CX, CY, gr, 0, TAU); g.fill(); g.restore();
    { g.save(); g.translate(250, CY); g.scale(0.42, 1); g.fillStyle = T.rad(g, 0, 0, 30, 145, [0, 'rgba(255,80,34,.62)', 1, 'rgba(255,70,30,0)']); g.fillRect(-150, -145, 300, 290); g.restore(); }
    g.save(); g.shadowColor = 'rgba(4,6,12,.6)'; g.shadowBlur = small ? 7 : 14; g.shadowOffsetY = 6; LET.forEach(function (l) { rim(g, l, L.line, w); }); g.restore();
    LET.forEach(function (l, i) { rim(g, l, L.line, w, 7, 8); for (s = 7; s > 0; s--) rim(g, l, MAT[M(i)][1], 0.5, s, s * 1.1); rim(g, l, L.line, 1.2); });
    {
      if (!small) filings(g, T, [[540, 231, 694, 231], [229, 231, 270, 231]], 22);
      crystal(g, MAT.sulfur[0], 935, 238, 7, 27, -0.5); crystal(g, MAT.sulfur[0], 956, 233, 9, 36, -0.12); crystal(g, MAT.sulfur[0], 978, 234, 7, 24, 0.3);
      crystal(g, MAT.olivine[0], 1634, 236, 7, 26, -0.25); crystal(g, MAT.olivine[0], 1651, 236, 8, 35, 0.14); crystal(g, MAT.olivine[0], 1764, 236, 7, 24, 0.3);
      cube(g, 1302, 219, 12, 0.1); cube(g, 1325, 221, 10, -0.2); cube(g, 1314, 201, 8, 0.25);
      drop(g, T, 1210, 226, 9); drop(g, T, 1224, 205, 6); drop(g, T, 1229, 187, 4);
    }
    LET.forEach(function (l, i) { letter(g, T, L, l, M(i), small); });
    coil(g, T, L, small);
    g.save(); path(g, LET[1]); g.clip('evenodd'); g.fillStyle = T.rad(g, CX, CY, 110, 210, [0, 'rgba(255,190,80,.5)', 1, 'rgba(255,180,70,0)']); g.fillRect(530, 226, 120, 220); g.restore();
    T.spark(g, 1786, 234, small ? 20 : 15, '#FFFFFF', 0.9); T.spark(g, 896, 292, small ? 18 : 12, '#FFFFFF', 0.85);
  }
  function paint(g, kind, L, px, T) {
    var small = px < (kind === 'badge' ? 110 : 330);
    if (kind === 'badge') { var k = 1.52; g.translate(200 - CX * k, 200 - CY * k); g.scale(k, k); g.beginPath(); g.fillStyle = T.rad(g, CX, CY, 100, 130, [0, 'rgba(255,176,60,.5)', 1, 'rgba(255,140,30,0)']); g.arc(CX, CY, 130, 0, TAU); g.fill(); coil(g, T, L, small); return; }
    g.scale(0.5, 0.5); g.translate(-186, kind === 'wide' ? -176 : -90); word(g, T, L, small, kind === 'main');
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO iotaspark END
