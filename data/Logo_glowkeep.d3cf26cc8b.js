// 🏷️ LOGO glowkeep START — 🏮 Glowkeep TD, drawn in code (gl-r36, from Aowu's picture `Glowkeep TD logo (Gemini).png` = the style guide)
// Glow + keep: letters carved into one snowy plank with lamp light in the grooves; the O is the paper lantern that shows the way home. The little keep
// stands on its hill above, the fog-folk peep out under the plank in their scarves, and the big brass bell carries TD.
// kinds main (cover) · wide (title row) · badge (lantern + one fog-folk) · one look. Drawn as own shapes in the picture's units, no web font needed.
GameLogos.add('glowkeep', (function () {
  var BOX = { main: [760, 566], wide: [780, 212], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#41190A', plank: ['#A4582E', '#87421F', '#6A2F15'], plankSide: '#55220E', wood: ['#C47A3E', '#A65F2C', '#8A481F'], woodSide: '#5E2A10', groove: '#7C2F08',
    lit: ['#FF9A2A', '#FFD25C', '#FFF6C8'], snow: ['#FFFFFF', '#E9F3FF', '#B5CFF0'], snowRim: '#5F86B8', night: ['#26406F', '#4A73AC'], paper: ['#FFF7C4', '#FFD873', '#FF9A4E', '#EE6A48'],
    brass: ['#FFF0AE', '#EBB648', '#BC7F22', '#7C4A12'], stone: ['#BDB2A6', '#958A80', '#6D645E'], roof: ['#CC7440', '#9C4A22'], green: ['#A9D65C', '#6FAE3A', '#4A8428'], frost: ['#EEF8FF', '#BBDCF4', '#86B2D8'], ink: '#2A1C22' };
  var LOOK = { classic: L0 };
  function sheet(g, W, H) { var m = g.getTransform(), k = Math.max(0.05, Math.hypot(m.a, m.b)), c = document.createElement('canvas'); c.width = Math.ceil(W * k) + 2; c.height = Math.ceil(H * k) + 2; var h = c.getContext('2d'); h.scale(k, k); h.lineJoin = h.lineCap = 'round'; h.lay = function (to) { to.drawImage(c, 0, 0, c.width / k, c.height / k); }; return h; }
  function blob(g, p) { g.beginPath(); p.forEach(function (q, i) { var n = p[(i + 1) % p.length], mx = (q[0] + n[0]) / 2, my = (q[1] + n[1]) / 2; if (!i) { var z = p[p.length - 1]; g.moveTo((z[0] + q[0]) / 2, (z[1] + q[1]) / 2); } g.quadraticCurveTo(q[0], q[1], mx, my); }); g.closePath(); }
  function poly(g, p) { g.beginPath(); p.forEach(function (q) { g.lineTo(q[0], q[1]); }); g.closePath(); }
  function rim(g, f, c, w) { g.strokeStyle = c; g.lineWidth = w * 2; g.stroke(); g.fillStyle = f; g.fill(); }   // dark line outside, face on top
  function snow(g, T, L, p, y0, y1) { blob(g, p); rim(g, T.lin(g, 0, y0, 0, y1, [0, L.snow[0], 0.55, L.snow[1], 1, L.snow[2]]), L.snowRim, 5); }

  // ---- the word: every letter is one line (its light); the wood round it is the same line drawn wider ----
  var LET = [
    function (g) { g.moveTo(352, 988); g.bezierCurveTo(334, 954, 306, 940, 276, 940); g.bezierCurveTo(206, 940, 166, 1020, 166, 1106); g.bezierCurveTo(166, 1204, 212, 1264, 276, 1264); g.bezierCurveTo(306, 1264, 332, 1256, 346, 1242); g.lineTo(346, 1130); g.lineTo(290, 1130); },
    function (g) { g.moveTo(445, 988); g.lineTo(445, 1220); g.lineTo(528, 1220); },
    function (g) { g.moveTo(806, 984); g.lineTo(864, 1212); g.lineTo(914, 1062); g.lineTo(964, 1212); g.lineTo(1020, 984); },
    function (g) { g.moveTo(1092, 984); g.lineTo(1092, 1216); g.moveTo(1202, 988); g.lineTo(1106, 1104); g.lineTo(1206, 1214); },
    function (g) { g.moveTo(1376, 994); g.lineTo(1294, 994); g.lineTo(1294, 1218); g.lineTo(1376, 1218); g.moveTo(1294, 1104); g.lineTo(1360, 1104); },
    function (g) { g.moveTo(1546, 1000); g.lineTo(1464, 1000); g.lineTo(1464, 1226); g.lineTo(1546, 1226); g.moveTo(1464, 1111); g.lineTo(1530, 1111); },
    function (g) { g.moveTo(1640, 1272); g.lineTo(1640, 952); g.lineTo(1680, 952); g.bezierCurveTo(1744, 952, 1776, 994, 1776, 1050); g.bezierCurveTo(1776, 1108, 1744, 1148, 1680, 1148); g.lineTo(1640, 1148); }];
  function run(g, w, c, cap, join) { g.save(); g.lineCap = cap; g.lineJoin = join || 'round'; g.miterLimit = 3; g.lineWidth = w; g.strokeStyle = c; LET.forEach(function (f) { g.beginPath(); f(g); g.stroke(); }); g.restore(); }
  function plank(g, w, c, dy) { g.save(); g.translate(0, dy); run(g, w, c, 'round'); g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; g.lineWidth = w - 90;
    g.beginPath(); g.arc(661, 1092, 122 + w / 2 - 18, 0, TAU); g.fill(); poly(g, [[230, 1010], [1700, 1010], [1700, 1200], [230, 1200]]); g.fill(); g.stroke(); g.restore(); }
  function grain(h, col, seed, x0, y0, x1, y1, step) { var R = GameLogos.tools.rng(seed); h.lineCap = 'round'; for (var y = y0; y < y1; y += step) for (var x = x0 - R() * 160; x < x1; x += 120 + R() * 190) { var l = 70 + R() * 190, d = R() * 10 - 5, yy = y + R() * step; h.strokeStyle = R() < 0.72 ? col : 'rgba(255,214,160,.2)'; h.lineWidth = 2 + R() * 2.6; h.beginPath(); h.moveTo(x, yy); h.bezierCurveTo(x + l * 0.3, yy + d, x + l * 0.6, yy - d, x + l, yy + d * 0.6); h.stroke(); } }

  function lantern(g, T, L, x, y, r, small) {   // the O: a round paper lantern on its hook
    var k = r / 120; g.save(); g.translate(x, y); g.scale(k, k);
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = T.rad(g, 0, 0, 90, 215, [0, 'rgba(255,170,60,.62)', 0.5, 'rgba(255,140,40,.22)', 1, 'rgba(255,120,30,0)']); g.beginPath(); g.arc(0, 0, 215, 0, TAU); g.fill(); g.restore();
    if (!small) { g.strokeStyle = 'rgba(255,214,120,.75)'; g.lineWidth = 6; for (var i = 0; i < 16; i++) { var a = i * TAU / 16 + 0.2; if (Math.abs(Math.cos(a)) < 0.35) continue; g.beginPath(); g.moveTo(Math.cos(a) * 142, Math.sin(a) * 142); g.lineTo(Math.cos(a) * 158, Math.sin(a) * 158); g.stroke(); } }
    function bar(w, c) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(0, -206); g.lineTo(0, -168); g.stroke(); g.beginPath(); g.arc(0, -134, 30, Math.PI, TAU); g.stroke(); }
    bar(small ? 24 : 20, L.dark); bar(small ? 10 : 9, L.brass[1]);
    g.lineWidth = 16; g.strokeStyle = L.dark; g.beginPath(); g.moveTo(0, 120); g.lineTo(0, 172); g.stroke(); g.lineWidth = 6; g.strokeStyle = L.brass[1]; g.stroke();   // tassel
    poly(g, [[-9, 168], [9, 168], [20, 228], [0, 236], [-20, 228]]); rim(g, T.lin(g, 0, 165, 0, 235, [0, L.brass[0], 1, L.brass[2]]), L.dark, 6);
    g.beginPath(); g.ellipse(0, 0, 122, 116, 0, 0, TAU); rim(g, T.rad(g, 0, 8, 6, 128, [0, '#FFFFF0', 0.22, L.paper[0], 0.5, L.paper[1], 0.8, L.paper[2], 1, L.paper[3]]), L.dark, small ? 11 : 8);
    g.save(); g.clip(); g.strokeStyle = 'rgba(190,66,24,.62)'; g.lineWidth = small ? 7 : 5; [38, 84].forEach(function (e) { g.beginPath(); g.ellipse(0, 0, e, 118, 0, 0, TAU); g.stroke(); });
    (small ? [-40, 40] : [-78, -40, 0, 40, 78]).forEach(function (v) { g.beginPath(); g.moveTo(-124, v * 0.86); g.quadraticCurveTo(0, v * 1.16, 124, v * 0.86); g.stroke(); });
    g.fillStyle = T.rad(g, 0, 8, 0, 74, [0, 'rgba(255,255,240,.95)', 0.5, 'rgba(255,246,190,.55)', 1, 'rgba(255,240,170,0)']); g.fillRect(-124, -118, 248, 236); g.restore();
    g.beginPath(); g.ellipse(0, 0, 106, 100, 0, Math.PI * 1.08, Math.PI * 1.32); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,.65)'; g.stroke();
    [-1, 1].forEach(function (s) { T.rr(g, -48, s * 114 - 14, 96, 28, 9); rim(g, T.lin(g, -48, 0, 48, 0, [0, L.brass[2], 0.35, L.brass[0], 0.6, L.brass[1], 1, L.brass[3]]), L.dark, small ? 8 : 6); });
    g.restore();
  }

  function word(g, T, L, small, W, H) {
    var s, S = sheet(g, W, H), D = 26;
    for (s = 0; s <= 1; s += 0.2) plank(S, small ? 186 : 180, L.dark, D * s);
    g.save(); g.shadowColor = 'rgba(30,14,8,.4)'; g.shadowBlur = small ? 4 : 9; S.lay(g); g.restore();
    for (s = 1; s > 0.1; s -= 0.2) plank(g, 164, L.plankSide, D * s);
    var F = sheet(g, W, H); plank(F, 164, '#000', 0); F.globalCompositeOperation = 'source-atop'; F.fillStyle = T.lin(F, 0, 860, 0, 1360, [0, L.plank[0], 0.5, L.plank[1], 1, L.plank[2]]); F.fillRect(0, 0, W, H);
    if (!small) grain(F, 'rgba(60,20,6,.34)', 5, 80, 860, 1860, 1360, 17);
    F.lay(g);
    if (!small) { var E = sheet(g, W, H); plank(E, 164, 'rgb(236,160,98)', 0); E.globalCompositeOperation = 'destination-out'; plank(E, 164, '#000', 5); E.globalAlpha = 1; g.save(); g.globalAlpha = 0.75; E.lay(g); g.restore(); }   // lit top edge
    // the carved letters: dark rim, thick side, wood face, groove, light
    for (s = 1; s >= 0; s -= 0.25) { g.save(); g.translate(0, 17 * s); run(g, 80, L.dark, 'square', 'miter'); g.restore(); }
    for (s = 1; s > 0.1; s -= 0.25) { g.save(); g.translate(0, 13 * s); run(g, 68, L.woodSide, 'square', 'miter'); g.restore(); }
    var B = sheet(g, W, H); run(B, 67, '#000', 'square', 'miter'); B.globalCompositeOperation = 'source-atop'; B.fillStyle = T.lin(B, 0, 900, 0, 1290, [0, '#D98E4C', 0.5, L.wood[1], 1, L.wood[2]]); B.fillRect(0, 0, W, H); if (!small) grain(B, 'rgba(84,32,8,.42)', 9, 90, 890, 1840, 1320, 13); B.lay(g);
    if (!small) { var N = sheet(g, W, H); run(N, 67, 'rgb(255,204,140)', 'square', 'miter'); N.globalCompositeOperation = 'destination-out'; N.translate(3, 5); run(N, 67, '#000', 'square', 'miter'); g.save(); g.globalAlpha = 0.85; N.lay(g); g.restore(); }
    run(g, small ? 44 : 40, L.groove, 'square', 'miter');
    g.save(); g.shadowColor = '#FF8A1E'; g.shadowBlur = small ? 4 : 9; run(g, small ? 36 : 29, L.lit[0], 'square', 'miter'); g.restore();
    run(g, small ? 30 : 22, L.lit[1], 'square', 'miter'); run(g, small ? 17 : 11, L.lit[2], 'square', 'miter');
    lantern(g, T, L, 661, 1092, 120, small);
    // snow lying on the plank
    snow(g, T, L, [[122, 975], [150, 905], [205, 862], [285, 842], [360, 862], [400, 906], [378, 926], [330, 908], [290, 896], [262, 914], [222, 908], [196, 940], [160, 958]], 850, 975);
    snow(g, T, L, [[402, 944], [428, 906], [474, 896], [520, 914], [540, 948], [506, 958], [470, 944], [440, 960]], 900, 960);
    snow(g, T, L, [[752, 944], [774, 902], [822, 888], [872, 904], [892, 930], [856, 940], [822, 930], [786, 952]], 890, 955);
    snow(g, T, L, [[972, 926], [1004, 892], [1070, 884], [1136, 900], [1150, 932], [1116, 930], [1080, 944], [1040, 928], [1000, 944]], 885, 945);
    snow(g, T, L, [[1186, 922], [1230, 896], [1320, 890], [1400, 902], [1424, 934], [1384, 942], [1340, 930], [1290, 950], [1240, 932], [1206, 944]], 890, 950);
    snow(g, T, L, [[1440, 938], [1478, 912], [1530, 912], [1566, 938], [1560, 962], [1520, 948], [1482, 954]], 910, 962);
    snow(g, T, L, [[1568, 900], [1602, 862], [1680, 846], [1760, 872], [1812, 926], [1822, 976], [1790, 968], [1764, 930], [1724, 938], [1690, 908], [1650, 918], [1610, 898]], 850, 980);
  }

  // ---- the bell with TD (own slab letters) ----
  function bell(g, T, L, x, y, k, small) {   // x, y = the ring's top; about 372 wide, 408 high × k
    g.save(); g.translate(x, y); g.scale(k, k); var o = small ? 13 : 9, br = T.lin(g, -170, 0, 175, 0, [0, L.brass[2], 0.22, '#F6CC62', 0.4, L.brass[0], 0.62, L.brass[1], 1, L.brass[3]]);
    function body(e) { g.beginPath(); g.moveTo(-70, 62); g.quadraticCurveTo(0, 26, 70, 62); g.bezierCurveTo(126, 84, 124, 128, 128, 180); g.bezierCurveTo(132, 232, 150, 262, 184, 300); g.lineTo(184, 332); g.quadraticCurveTo(0, 384, -184, 332); g.lineTo(-184, 300); g.bezierCurveTo(-150, 262, -132, 232, -128, 180); g.bezierCurveTo(-124, 128, -126, 84, -70, 62); g.closePath(); }
    g.beginPath(); g.arc(0, 372, 42, 0, TAU); rim(g, T.rad(g, -12, 358, 4, 52, [0, L.brass[0], 0.5, L.brass[1], 1, L.brass[3]]), L.dark, o);
    g.beginPath(); g.arc(0, 36, 30, 0, TAU); g.lineWidth = 18 + o * 2; g.strokeStyle = L.dark; g.stroke(); g.lineWidth = 18; g.strokeStyle = L.brass[1]; g.stroke();
    body(); rim(g, br, L.dark, o);
    g.save(); g.clip(); g.fillStyle = T.lin(g, 0, 60, 0, 350, [0, 'rgba(255,250,200,.35)', 0.4, 'rgba(255,240,170,0)', 1, 'rgba(110,56,6,.4)']); g.fillRect(-190, 0, 380, 400);
    g.strokeStyle = 'rgba(96,50,8,.75)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-140, 118); g.quadraticCurveTo(0, 82, 140, 118); g.moveTo(-180, 276); g.quadraticCurveTo(0, 322, 180, 276); g.stroke();
    g.strokeStyle = 'rgba(255,246,190,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-140, 125); g.quadraticCurveTo(0, 89, 140, 125); g.moveTo(-180, 283); g.quadraticCurveTo(0, 329, 180, 283); g.stroke(); g.restore();
    if (!small) [[-88, 84], [-46, 72], [0, 67], [46, 72], [88, 84], [-142, 312], [-74, 328], [0, 334], [74, 328], [142, 312]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], 8, 0, TAU); g.fillStyle = L.brass[3]; g.fill(); g.beginPath(); g.arc(q[0] - 1.5, q[1] - 2, 5.5, 0, TAU); g.fillStyle = L.brass[0]; g.fill(); });
    function td(w, c, dy) { g.save(); g.translate(0, dy); g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = c; g.lineWidth = w;
      function p(f) { g.beginPath(); f(); g.stroke(); } var e = (w - 24) / 2;
      p(function () { g.moveTo(-104 - e, 150); g.lineTo(-10 + e, 150); }); p(function () { g.moveTo(-57, 146); g.lineTo(-57, 254 + e); });
      p(function () { g.moveTo(-101, 141 - e * 0.2); g.lineTo(-101, 174 + e); g.moveTo(-13, 141 - e * 0.2); g.lineTo(-13, 174 + e); }); p(function () { g.moveTo(-82 - e, 246); g.lineTo(-32 + e, 246); });
      p(function () { g.moveTo(30, 138 - e); g.lineTo(30, 258 + e); }); p(function () { g.moveTo(14 - e, 150); g.lineTo(56, 150); g.bezierCurveTo(112, 150, 112, 246, 56, 246); g.lineTo(14 - e, 246); }); g.restore(); }
    td(small ? 44 : 38, '#5E300A', 0); td(small ? 44 : 38, '#5E300A', 5); td(small ? 28 : 24, small ? '#FFF6C4' : T.lin(g, 0, 138, 0, 258, [0, '#FFFAD6', 0.5, '#FFE48E', 1, '#F6C04C']), 0);
    g.beginPath(); g.moveTo(-104, 108); g.bezierCurveTo(-112, 170, -112, 210, -134, 254); g.lineWidth = 11; g.strokeStyle = 'rgba(255,255,236,.6)'; g.stroke();
    g.restore();
  }

  // ---- the fog-folk: a furry ball with ears, a scarf and two paws over the snow ----
  function folk(g, T, L, x, y, r, col, sc, o) {   // o: ear (1 = long), a, smile, small
    o = o || {}; var k = r / 80; g.save(); g.translate(x, y); g.rotate(o.a || 0); g.scale(k, k); var C = L[col], R = T.rng(o.seed || 3), lw = o.small ? 9 : 6;
    [-1, 1].forEach(function (s) { g.save(); g.translate(s * 54, -66); g.rotate(s * (o.ear ? 0.6 : 0.5)); g.beginPath(); g.ellipse(0, o.ear ? -10 : 0, 21, o.ear ? 40 : 29, 0, 0, TAU); rim(g, C[1], L.dark, lw); g.beginPath(); g.ellipse(0, o.ear ? -8 : 2, 11, o.ear ? 26 : 17, 0, 0, TAU); g.fillStyle = '#F2A79C'; g.fill(); g.restore(); });
    function fur(n, a, b) { g.beginPath(); for (var i = 0; i < n * 2; i++) { var q = i / (n * 2) * TAU - Math.PI / 2, d = i % 2 ? a : b + R() * 2; g.lineTo(Math.cos(q) * d * 1.04, Math.sin(q) * d * 0.94); } g.closePath(); }
    if (o.small) { g.beginPath(); g.ellipse(0, 0, 84, 76, 0, 0, TAU); } else fur(30, 79, 84.5);
    rim(g, T.rad(g, -22, -30, 8, 108, [0, C[0], 0.55, C[1], 1, C[2]]), L.dark, lw);
    if (!o.small) { g.lineWidth = 4; g.strokeStyle = C[0]; for (var i = 0; i < 15; i++) { var a = -Math.PI * (0.08 + 0.84 * R()), d = 44 + R() * 26, X = Math.cos(a) * d, Y = Math.sin(a) * d * 0.9; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * 11, Y + Math.sin(a) * 11); g.stroke(); }
      g.strokeStyle = C[0]; g.lineWidth = 7; [-14, 0, 14].forEach(function (d) { g.beginPath(); g.moveTo(d * 0.6, -66); g.quadraticCurveTo(d, -84, d * 1.6 + 5, -90); g.stroke(); }); }
    g.fillStyle = 'rgba(255,120,110,.62)'; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * 48, 14, 14, 9, 0, 0, TAU); g.fill(); });
    g.fillStyle = L.ink; [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(s * 29, -7, o.small ? 12 : 10.5, o.small ? 16 : 14, 0, 0, TAU); g.fill(); });
    g.fillStyle = '#fff'; [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * 29 - 3, -12, 4.6, 0, TAU); g.fill(); });
    g.lineWidth = o.small ? 7 : 5; g.strokeStyle = L.ink; g.beginPath(); if (o.smile) { g.arc(0, 6, 13, 0.3, Math.PI - 0.3); g.stroke(); } else { g.moveTo(-16, 10); g.quadraticCurveTo(0, 14, 16, 10); g.quadraticCurveTo(13, 34, 0, 34); g.quadraticCurveTo(-13, 34, -16, 10); g.closePath(); g.stroke(); g.fillStyle = '#A8323A'; g.fill(); }
    // scarf + its loose end
    var sd = o.side || 1; g.save(); g.translate(sd * 58, 62); g.rotate(-sd * (o.fly ? 1.25 : 0.12)); T.rr(g, -17, -6, 34, 66, 6); rim(g, sc[0], L.dark, lw); g.save(); g.clip(); g.strokeStyle = sc[1]; g.lineWidth = 7; [8, 26, 44].forEach(function (v) { g.beginPath(); g.moveTo(-20, v); g.lineTo(20, v); g.stroke(); }); g.restore(); g.restore();
    g.beginPath(); g.moveTo(-76, 38); g.quadraticCurveTo(0, 72, 76, 38); g.lineTo(74, 66); g.quadraticCurveTo(0, 100, -74, 66); g.closePath(); rim(g, sc[0], L.dark, lw); g.save(); g.clip(); g.strokeStyle = sc[1]; g.lineWidth = 7; for (var v = -60; v <= 60; v += 24) { g.beginPath(); g.moveTo(v, 30); g.lineTo(v * 0.94, 100); g.stroke(); } if (!o.small) { g.lineWidth = 5; g.beginPath(); g.moveTo(-80, 50); g.quadraticCurveTo(0, 86, 80, 50); g.stroke(); } g.restore();
    g.restore();
  }
  function paws(g, T, L, x, y, col, d) { [-1, 1].forEach(function (s) { g.beginPath(); g.ellipse(x + s * d, y, 19, 14, s * 0.2, 0, TAU); rim(g, L[col][1], L.dark, 5); g.fillStyle = L[col][0]; g.beginPath(); g.ellipse(x + s * d - 3, y - 4, 10, 5, 0, 0, TAU); g.fill(); }); }

  // ---- the keep on its hill ----
  function stones(g, L, list) { g.lineJoin = 'round'; list.forEach(function (q, i) { GameLogos.tools.rr(g, q[0], q[1], q[2], q[3], 7); g.fillStyle = ['rgba(255,250,240,.32)', 'rgba(80,68,62,.3)', 'rgba(214,190,160,.36)'][i % 3]; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(66,46,40,.6)'; g.stroke(); }); }
  function arch(g, x, y, w, h) { g.beginPath(); g.moveTo(x - w, y + h); g.lineTo(x - w, y); g.bezierCurveTo(x - w, y - w * 1.35, x + w, y - w * 1.35, x + w, y); g.lineTo(x + w, y + h); g.closePath(); }
  function keep(g, T, L, small) {
    var o = small ? 9 : 6, st = function (a, b) { return T.lin(g, a, 0, b, 0, [0, L.stone[0], 0.45, L.stone[1], 1, L.stone[2]]); };
    // chimney + smoke
    if (!small) { g.beginPath(); [[985, 326, 17], [1010, 308, 24], [1046, 288, 31], [1090, 264, 26]].forEach(function (q) { g.moveTo(q[0] + q[2], q[1]); g.arc(q[0], q[1], q[2], 0, TAU); }); g.fillStyle = T.lin(g, 975, 335, 1115, 245, [0, 'rgba(255,250,246,.95)', 1, 'rgba(236,240,250,.5)']); g.fill(); }
    poly(g, [[958, 360], [1000, 360], [1000, 470], [958, 470]]); rim(g, st(958, 1000), L.dark, o); T.rr(g, 950, 346, 58, 22, 5); rim(g, L.stone[0], L.dark, o);
    // low keep with battlements
    poly(g, [[990, 588], [1150, 588], [1156, 745], [990, 745]]); rim(g, st(980, 1170), L.dark, o);
    if (!small) stones(g, L, [[1118, 600, 34, 20], [1106, 660, 28, 18], [1128, 690, 30, 22], [1010, 606, 36, 18], [1006, 700, 26, 18]]);
    poly(g, [[978, 532], [1024, 532], [1024, 556], [1056, 556], [1056, 532], [1104, 532], [1104, 556], [1132, 556], [1132, 532], [1172, 532], [1168, 594], [982, 594]]); rim(g, st(970, 1180), L.dark, o);
    arch(g, 1076, 668, 50, 78); g.lineWidth = 6; rim(g, L.stone[0], L.dark, 4); arch(g, 1076, 672, 35, 74); rim(g, T.lin(g, 0, 640, 0, 745, [0, '#B4703C', 1, '#7A401C']), L.dark, 4);
    if (!small) { g.strokeStyle = 'rgba(66,26,8,.7)'; g.lineWidth = 4; [1058, 1076, 1094].forEach(function (x) { g.beginPath(); g.moveTo(x, 650); g.lineTo(x, 745); g.stroke(); }); g.beginPath(); g.arc(1086, 700, 7, 0, TAU); g.strokeStyle = L.dark; g.stroke(); }
    [[976, 1028], [1052, 1108], [1128, 1176]].forEach(function (q) { snow(g, T, L, [[q[0] - 4, 540], [q[0] + 4, 520], [(q[0] + q[1]) / 2, 514], [q[1] - 4, 520], [q[1] + 4, 540], [(q[0] + q[1]) / 2, 548]], 516, 546); });
    // the round tower
    poly(g, [[812, 470], [986, 470], [1006, 758], [790, 758]]); rim(g, st(796, 1006), L.dark, o);
    if (!small) stones(g, L, [[818, 520, 40, 22], [944, 500, 38, 20], [952, 540, 34, 24], [808, 620, 46, 22], [806, 652, 34, 24], [916, 640, 40, 24], [962, 600, 30, 20], [870, 668, 40, 20], [796, 706, 54, 42], [856, 704, 60, 44], [922, 704, 56, 44]]);
    var lg = T.rad(g, 880, 560, 4, 74, [0, '#FFFDE0', 0.45, '#FFD763', 1, '#F58A25']); g.save(); g.shadowColor = '#FFB03A'; g.shadowBlur = small ? 5 : 14; arch(g, 880, 552, 36, 52); g.fillStyle = '#F6A63A'; g.fill(); g.restore();
    arch(g, 880, 552, 36, 52); rim(g, L.stone[0], L.dark, 4); arch(g, 880, 556, 23, 46); rim(g, lg, L.dark, 4); T.rr(g, 838, 600, 84, 18, 6); rim(g, L.stone[0], L.dark, 4);
    // roof
    [[806, 480], [850, 490], [900, 494], [948, 490], [990, 480]].forEach(function (q) { poly(g, [[q[0] - 9, q[1] - 14], [q[0] + 9, q[1] - 14], [q[0] + 6, q[1] + 22], [q[0] - 6, q[1] + 22]]); rim(g, '#8A4A22', L.dark, 4); });
    g.beginPath(); g.moveTo(898, 322); g.quadraticCurveTo(940, 410, 1024, 466); g.quadraticCurveTo(1012, 482, 996, 484); g.quadraticCurveTo(898, 510, 800, 484); g.quadraticCurveTo(784, 482, 772, 466); g.quadraticCurveTo(856, 410, 898, 322); g.closePath(); rim(g, T.lin(g, 780, 0, 1020, 0, [0, L.roof[0], 0.45, '#D88650', 1, L.roof[1]]), L.dark, o);
    if (!small) { g.save(); g.clip(); g.strokeStyle = 'rgba(76,28,8,.65)'; g.lineWidth = 4; for (var r = 0; r < 5; r++) { var y = 372 + r * 27, w = 34 + r * 27; g.beginPath(); g.moveTo(898 - w - 14, y - 8); g.quadraticCurveTo(898, y + 16, 898 + w + 14, y - 8); g.stroke(); var n = 3 + r * 2; for (var i = 0; i < n; i++) { var u = (i + (r % 2) * 0.5) / n * 2 - 0.85; g.beginPath(); g.moveTo(898 + u * w, y + 4 - u * u * 11); g.lineTo(898 + u * (w + 22), y + 29 - u * u * 13); g.stroke(); } } g.restore(); }
    snow(g, T, L, [[852, 374], [880, 334], [898, 310], [918, 334], [940, 372], [922, 382], [904, 364], [882, 384]], 312, 384);
    snow(g, T, L, [[786, 466], [812, 424], [850, 392], [866, 404], [862, 428], [884, 440], [862, 452], [836, 444], [812, 466]], 396, 466);
    if (!small) snow(g, T, L, [[952, 432], [978, 422], [1010, 446], [1022, 464], [1000, 466], [976, 452]], 424, 466);
  }
  function bellStone(g, T, L, x, y, k, small) { g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(-44, 44); g.lineTo(-38, -34); g.quadraticCurveTo(0, -76, 38, -34); g.lineTo(44, 44); g.closePath(); rim(g, T.lin(g, -44, 0, 44, 0, [0, L.stone[0], 1, L.stone[2]]), L.dark, small ? 9 : 6);
    g.beginPath(); g.moveTo(-9, -26); g.quadraticCurveTo(0, -34, 9, -26); g.quadraticCurveTo(16, 2, 24, 14); g.lineTo(-24, 14); g.quadraticCurveTo(-16, 2, -9, -26); g.closePath(); rim(g, T.lin(g, -20, 0, 20, 0, [0, L.brass[0], 0.5, L.brass[1], 1, L.brass[2]]), L.dark, small ? 6 : 4); g.beginPath(); g.arc(0, 21, 6, 0, TAU); g.fillStyle = L.brass[1]; g.fill();
    snow(g, T, L, [[-46, -30], [-34, -56], [0, -72], [34, -56], [46, -30], [22, -38], [0, -32], [-24, -40]], -70, -30); if (!small) { blob(g, [[-60, 50], [-44, 36], [-18, 44], [8, 38], [34, 42], [52, 36], [62, 50], [0, 60]]); g.fillStyle = '#F4F9FF'; g.fill(); } g.restore(); }
  function flake(g, x, y, r) { g.save(); g.translate(x, y); g.strokeStyle = '#D9F1FF'; g.shadowColor = '#8FCBFF'; g.shadowBlur = 5; g.lineWidth = r * 0.15; for (var i = 0; i < 6; i++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r); g.moveTo(-r * 0.28, -r * 0.86); g.lineTo(0, -r * 0.58); g.lineTo(r * 0.28, -r * 0.86); g.stroke(); } g.restore(); }
  function mound(g, T, L, p, y0, y1) { g.beginPath(); p(g); rim(g, T.lin(g, 0, y0, 0, y1, [0, '#FFFFFF', 0.4, '#EAF3FF', 1, '#A9C6EC']), L.snowRim, 6); }

  function hill(g, T, L, small) {   // glow, snow hill, cobbled path, keep, bell stones
    g.save(); g.translate(965, 790); g.scale(1, 0.62); g.fillStyle = T.rad(g, 0, 0, 40, 660, [0, 'rgba(255,214,120,.95)', 0.5, 'rgba(255,198,104,.72)', 0.8, 'rgba(255,190,96,.28)', 1, 'rgba(255,186,90,0)']); g.beginPath(); g.arc(0, 0, 660, 0, TAU); g.fill(); g.restore();
    mound(g, T, L, function (h) { h.moveTo(330, 1010); h.bezierCurveTo(420, 860, 640, 760, 830, 742); h.bezierCurveTo(960, 728, 1080, 728, 1180, 744); h.bezierCurveTo(1360, 780, 1520, 850, 1610, 1010); h.closePath(); }, 735, 960);
    // the path home
    g.beginPath(); g.moveTo(1042, 742); g.bezierCurveTo(1110, 790, 1080, 820, 960, 850); g.bezierCurveTo(880, 872, 850, 900, 836, 980); g.lineTo(1010, 980); g.bezierCurveTo(1010, 910, 1050, 880, 1110, 858); g.bezierCurveTo(1200, 820, 1210, 772, 1106, 742); g.closePath(); g.lineWidth = 7; g.strokeStyle = '#7D6247'; g.stroke(); g.fillStyle = '#A88A66'; g.fill();
    if (!small) { g.save(); g.clip(); var R = T.rng(4); for (var y = 748; y < 960; y += 21) for (var x = 820 + (y / 21 % 2) * 20; x < 1200; x += 44) { g.beginPath(); g.ellipse(x + R() * 8, y + R() * 5, 19 + R() * 3, 9 + R() * 2, 0, 0, TAU); g.fillStyle = ['#E3CBA0', '#D2B586', '#C4A678'][R() * 3 | 0]; g.fill(); g.lineWidth = 2.6; g.strokeStyle = 'rgba(92,64,40,.7)'; g.stroke(); } g.restore(); }
    [[742, 736, 1], [1204, 740, -1]].forEach(function (q) { blob(g, [[q[0] - 54, q[1] + 16], [q[0] - 40, q[1] - 26], [q[0], q[1] - 50], [q[0] + 40, q[1] - 26], [q[0] + 54, q[1] + 16], [q[0], q[1] + 24]]); rim(g, '#4F7B45', '#2B4A2C', 5); snow(g, T, L, [[q[0] - 52, q[1] + 2], [q[0] - 38, q[1] - 32], [q[0], q[1] - 56], [q[0] + 38, q[1] - 32], [q[0] + 52, q[1] + 2], [q[0] + 18, q[1] - 8], [q[0] - 14, q[1] + 2]], q[1] - 52, q[1] + 6); });
    keep(g, T, L, small);
    snow(g, T, L, [[762, 766], [782, 744], [820, 752], [868, 744], [920, 754], [972, 744], [1016, 750], [1034, 764], [1000, 778], [900, 782], [800, 780]], 744, 782); if (!small) snow(g, T, L, [[1104, 752], [1128, 736], [1164, 738], [1182, 752], [1150, 764], [1118, 764]], 736, 764);
    bellStone(g, T, L, 628, 806, 0.98, small); bellStone(g, T, L, 790, 850, 0.9, small); bellStone(g, T, L, 1326, 812, 1, small);
    if (!small) { flake(g, 690, 560, 32); flake(g, 1262, 548, 42); flake(g, 1382, 676, 25); flake(g, 560, 700, 22);
      var Q = T.rng(21); for (var i = 0; i < 26; i++) { var a = Math.PI * (1.08 + Q() * 0.84), d = 0.35 + Q() * 0.45; g.beginPath(); g.arc(965 + Math.cos(a) * 640 * d, 800 + Math.sin(a) * 420 * d, 3 + Q() * 5, 0, TAU); g.fillStyle = i % 3 ? 'rgba(255,255,255,.9)' : 'rgba(255,170,60,.9)'; if (Math.abs(965 + Math.cos(a) * 640 * d - 975) > 215) g.fill(); } }
  }
  var RED = ['#D2413A', '#7E1F22'], GOLD = ['#EFB04A', '#A65F1E'], BLUE = ['#4D92B8', '#22506E'], ORA = ['#EE9440', '#A34E1A'];
  function under(g, T, L, small) {   // the snow hollow below the plank where the fog-folk wait
    g.beginPath(); g.moveTo(300, 1290); g.bezierCurveTo(400, 1490, 660, 1566, 965, 1570); g.bezierCurveTo(1270, 1566, 1530, 1490, 1630, 1290); g.closePath(); rim(g, T.lin(g, 0, 1290, 0, 1540, [0, L.night[0], 1, L.night[1]]), L.snowRim, 6);
    if (!small) { var R = T.rng(5); g.fillStyle = 'rgba(255,255,255,.85)'; for (var i = 0; i < 16; i++) { g.beginPath(); g.arc(640 + R() * 660, 1370 + R() * 80, 3 + R() * 4, 0, TAU); g.fill(); } }
    function f(x, y, c, sc, o) { o.small = small; folk(g, T, L, x, y, 72, c, sc, o); }
    f(528, 1428, 'green', RED, { side: -1, fly: 1, seed: 3 }); f(716, 1456, 'frost', GOLD, { seed: 6 }); f(1214, 1454, 'green', BLUE, { ear: 1, side: -1, seed: 9 }); f(1404, 1426, 'frost', ORA, { smile: 1, fly: 1, seed: 12 });
    mound(g, T, L, function (h) { h.moveTo(316, 1330); h.bezierCurveTo(380, 1420, 440, 1482, 600, 1508); h.bezierCurveTo(700, 1534, 800, 1540, 965, 1540); h.bezierCurveTo(1130, 1540, 1230, 1534, 1330, 1510); h.bezierCurveTo(1490, 1478, 1550, 1420, 1614, 1330); h.bezierCurveTo(1530, 1530, 1270, 1600, 965, 1604); h.bezierCurveTo(660, 1600, 400, 1530, 316, 1330); h.closePath(); }, 1400, 1610);
    if (!small) { paws(g, T, L, 536, 1504, 'green', 44); paws(g, T, L, 706, 1534, 'frost', 40); paws(g, T, L, 1232, 1532, 'green', 40); paws(g, T, L, 1406, 1500, 'frost', 44); }
  }

  function paint(g, kind, L, px, T) {
    g.lineCap = g.lineJoin = 'round'; var small;
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.dark; g.fill(); if (big) g.restore();
      T.rr(g, 31, 31, 338, 338, 71); g.fillStyle = T.lin(g, 0, 31, 0, 369, [0, '#D98E4C', 0.5, L.wood[1], 1, L.wood[2]]); g.fill();
      if (big) { g.save(); g.clip(); g.scale(0.5, 0.5); grain(g, 'rgba(84,32,8,.5)', 3, 50, 50, 760, 760, 14); g.restore(); }
      T.rr(g, 51, 51, 298, 298, 54); g.lineWidth = 7; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, 51, 0, 349, [0, '#1C2F5E', 0.6, '#3A5C98', 1, '#7FA5D6']); g.fill();
      g.save(); g.clip();
      if (big) { var R = T.rng(8); for (var i = 0; i < 24; i++) { g.beginPath(); g.arc(58 + R() * 284, 58 + R() * 220, 1.4 + R() * 2.4, 0, TAU); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); } }
      g.fillStyle = T.rad(g, 200, 172, 40, 190, [0, 'rgba(255,190,90,.85)', 0.5, 'rgba(255,160,70,.35)', 1, 'rgba(255,150,60,0)']); g.fillRect(40, 40, 320, 320);
      mound(g, T, L, function (h) { h.moveTo(20, 312); h.bezierCurveTo(110, 276, 290, 276, 380, 312); h.lineTo(380, 400); h.lineTo(20, 400); h.closePath(); }, 280, 350);
      if (big) { folk(g, T, L, 108, 296, 37, 'green', RED, { side: -1, seed: 3 }); folk(g, T, L, 292, 296, 37, 'frost', GOLD, { ear: 1, seed: 6 }); }
      g.restore(); lantern(g, T, L, 200, big ? 172 : 192, big ? 82 : 104, !big);
      return;
    }
    if (kind === 'wide') { small = px < 420; g.scale(0.373, 0.373); g.translate(-50, -834); word(g, T, L, small, 1900, 1400); bell(g, T, L, 1944, 910, 0.93, small); return; }
    small = px < 300; g.scale(0.41, 0.41); g.translate(-44, -272);
    g.save(); g.translate(975, 760); g.scale(0.88, 0.88); g.translate(-975, -760); hill(g, T, L, small); g.restore();
    under(g, T, L, small); word(g, T, L, small, 1900, 1400);
    if (px < 200) bell(g, T, L, 965, 1236, 0.92, small); else bell(g, T, L, 965, 1256, 0.86, small);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO glowkeep END
