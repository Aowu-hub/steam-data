// 🏷️ LOGO globearth START — 🌋 Globearth, drawn in code (gl-r34, from Aowu's picture `Globearth — logo picture.png` = the style guide)
// Globe + Earth: chunky clay letters in the ground's own colours, lava → rock → green land → sea; the O is the relief globe with the REAL coast lines
// (Natural Earth, simplified, no borders), a tiny volcano puffs one cloud on its top, Zirky's honey-gold zircon sparkles on the H.
// kinds main (cover) · wide (title row) · badge (the globe) · one look
GameLogos.add('globearth', (function () {
  var BOX = { main: [760, 316], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2, D = Math.PI / 180;
  var L0 = { dark: '#122A45', rim: '#FFE3AE', lava: ['#FF8A4A', '#F0602A', '#C9421A'], rock: ['#D39A6C', '#B57A4F', '#8A5633'], land: ['#86CF62', '#52AE46', '#33802F'], sea: ['#5FBDEE', '#2E90D2', '#1B65A6'],
    sand: '#E3BC7C', snow: '#FFFFFF', cone: ['#A77B5C', '#6B4632'], gold: ['#FFF3B8', '#FFC93C', '#E89A16', '#A8620A'] };
  var LOOK = { classic: L0 };
  // coast lines [lon, lat, …]: Antarctica · Madagascar · North + South America · two arctic islands · Eurasia + Africa · Ellesmere · Greenland
  var LAND = [[-59,-64,-66,-68,-61,-74,-77,-77,-74,-78,-78,-79,-58,-83,-29,-80,-35,-78,-7,-71,34,-68,39,-70,55,-66,69,-68,68,-72,70,-72,88,-66,117,-67,135,-65,170,-71,164,-76,167,-79,160,-81,180,-85,180,-90,-180,-90,-179,-84,-143,-85,-154,-84,-153,-82,-157,-81,-146,-80,-158,-77,-101,-75,-104,-73,-75,-74,-67,-72,-68,-67,-59,-64],[50,-14,47,-25,44,-25,44,-16,49,-12,50,-14],[-91,70,-87,67,-86,70,-81,68,-93,62,-95,59,-92,57,-82,55,-80,51,-80,55,-77,57,-78,62,-74,62,-68,58,-65,60,-56,52,-71,47,-65,49,-64,46,-60,46,-76,40,-76,36,-81,31,-80,25,-84,30,-97,28,-98,22,-96,19,-87,22,-89,16,-83,15,-84,11,-81,9,-72,12,-72,9,-70,12,-62,11,-51,4,-50,0,-35,-7,-41,-22,-48,-25,-54,-34,-58,-34,-57,-37,-65,-41,-63,-43,-71,-54,-75,-52,-70,-20,-76,-15,-81,-6,-81,-1,-77,4,-78,8,-81,7,-87,13,-104,18,-114,32,-110,23,-124,40,-125,48,-123,47,-123,49,-134,58,-147,61,-152,59,-151,61,-165,54,-157,59,-166,62,-161,65,-168,66,-162,66,-167,68,-157,71,-109,67,-106,69,-96,67,-95,72,-91,70],[-114,73,-105,73,-101,70,-116,69,-112,70,-119,72,-114,73],[-87,73,-62,67,-64,65,-68,66,-65,63,-69,64,-66,62,-79,65,-74,65,-73,68,-89,70,-90,72,-87,73],[107,77,114,76,109,74,127,74,131,71,140,73,161,69,179,69,180,65,177,65,179,63,164,60,157,51,156,57,164,63,155,59,142,59,135,55,141,52,138,46,128,40,129,35,126,34,125,40,118,39,122,37,119,35,122,28,116,23,106,20,109,13,105,9,100,13,99,9,104,1,98,8,97,17,94,16,91,23,80,16,78,8,73,21,48,30,52,24,56,26,60,22,55,17,43,13,35,30,34,28,32,30,43,12,45,10,51,12,51,9,40,-3,41,-15,35,-20,35,-24,29,-32,18,-34,12,-17,14,-11,9,4,4,6,-9,5,-17,12,-17,22,-6,36,11,37,10,34,19,30,22,33,34,31,36,37,26,39,42,42,37,45,39,47,34,44,31,47,29,41,23,40,22,36,20,42,13,46,18,40,16,38,9,44,3,43,-2,37,-9,37,-9,43,-1,44,-5,49,8,54,11,58,11,54,20,54,24,57,23,59,29,60,21,61,25,65,22,66,18,63,19,60,16,56,13,55,5,62,25,71,40,68,40,66,33,67,37,64,44,66,43,69,46,67,60,68,61,70,69,68,67,71,73,73,72,66,75,68,73,71,75,73,76,71,82,72,81,74,107,77],[-68,83,-62,82,-77,79,-75,79,-78,77,-88,78,-82,80,-92,82,-68,83],[-27,84,-21,83,-31,82,-12,81,-20,80,-18,80,-20,79,-18,77,-22,77,-19,74,-26,70,-22,70,-40,65,-46,61,-54,66,-51,70,-55,70,-51,71,-56,72,-57,75,-73,78,-66,79,-68,80,-63,82,-27,84]];
  var KIND = ['snow', 'land', 'land', 'snow', 'land', 'land', 'snow', 'snow'];
  // land that is not green: dry North Africa + Arabia, the Kalahari, the Andes, the Rockies (painted inside the coast only)
  var PATCH = [['sand', [-18, 15, -18, 28, -8, 36, 10, 38, 34, 32, 60, 30, 60, 12, 45, 12, 30, 14, 10, 13]], ['sand', [11, -17, 14, -30, 20, -34, 27, -30, 26, -20, 18, -16]], ['rock', [-82, 0, -76, 8, -73, 4, -74, -12, -66, -20, -68, -38, -72, -54, -78, -50, -76, -20, -82, -8]], ['rock', [-130, 58, -118, 54, -108, 42, -102, 28, -100, 18, -108, 20, -120, 34, -132, 50]]];
  function clayPaper(g) {   // a second sheet with the same scale: paint clay there, then lay it on the logo
    var m = g.getTransform(), k = Math.max(0.05, Math.hypot(m.a, m.b)), W = 860, Hh = 440;
    function cv() { var c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(Hh * k); var h = c.getContext('2d'); h.scale(k, k); h.lineJoin = 'round'; h.lineCap = 'round'; return h; }
    return { cv: cv, k: k, lay: function (to, h, dx, dy) { to.drawImage(h.canvas, dx || 0, dy || 0, h.canvas.width / k, h.canvas.height / k); }, W: W, H: Hh };
  }
  // soft clay: draw(h) paints the shape once (a mask); box = [x, y, w, h] round it, for the colour and the thumb dents
  function clay(g, P, col, draw, box, seed, small, T) {
    var M = P.cv(); M.fillStyle = M.strokeStyle = '#000'; draw(M);
    function shape(h, c) { P.lay(h, M); h.save(); h.globalCompositeOperation = 'source-in'; h.fillStyle = c; h.fillRect(-9, -9, P.W + 18, P.H + 18); h.restore(); }
    var B = P.cv(); shape(B, T.lin(B, 0, box[1], 0, box[1] + box[3], [0, col[0], 0.3, col[1], 0.7, col[1], 1, T.shade(col[1], -0.14)]));
    B.globalCompositeOperation = 'source-atop';
    if (!small) { var R = T.rng(seed), n = Math.round(box[2] * box[3] / 520);
      for (var i = 0; i < n; i++) { var x = box[0] + R() * box[2], y = box[1] + R() * box[3], r = 10 + R() * 17, up = i % 2; B.save(); B.translate(x, y); B.rotate(-0.9 + R() * 0.8); B.scale(1, 0.5 + R() * 0.3);
        B.beginPath(); B.moveTo(-r, 0); B.quadraticCurveTo(-r * 0.4, -r, r * 0.5, -r * 0.7); B.quadraticCurveTo(r * 1.1, 0, r * 0.3, r * 0.7); B.quadraticCurveTo(-r * 0.6, r * 0.9, -r, 0); B.fillStyle = up ? T.rad(B, -r * 0.3, -r * 0.4, 0, r * 1.3, [0, 'rgba(255,255,255,.2)', 1, 'rgba(255,255,255,0)']) : T.rad(B, r * 0.3, r * 0.4, 0, r * 1.3, [0, 'rgba(50,15,0,.17)', 1, 'rgba(50,15,0,0)']); B.fill(); B.restore(); } }
    // rounded edge: light from the top left, shade at the bottom right
    function edge(dx, dy, c) { var E = P.cv(); shape(E, c); E.globalCompositeOperation = 'destination-out'; P.lay(E, M, dx, dy); P.lay(B, E); }
    var q = small ? 1.5 : 1; [1, 2.2, 3.6, 5.2].forEach(function (d) { edge(-d * q, -d * 1.3 * q, 'rgba(45,12,0,.17)'); }); [1, 2.2, 3.4].forEach(function (d) { edge(d * q, d * 1.2 * q, 'rgba(255,245,220,.17)'); });
    P.lay(g, B);
  }
  function bx(a, b, c, d) { return [[a, b], [c, b], [c, d], [a, d]]; }
  var HOLES = { B: { f: [0.15, -0.56, 0.4, -0.12], h: [bx(0.225, -0.525, 0.35, -0.45), bx(0.225, -0.245, 0.37, -0.155)] }, R: { f: [0.15, -0.56, 0.4, -0.34], h: [bx(0.225, -0.52, 0.355, -0.415)] }, A: { mid: 1, h: [[[0, -0.44], [0.045, -0.3], [-0.045, -0.3]]] } };
  function word(g, T, L, P, cx, base, sz, v, arch, gap, globeR, small) {
    var S = 'GL@BEARTH', C = ['lava', 'lava', 0, 'rock', 'rock', 'land', 'land', 'sea', 'sea'], fat = sz * 0.045;
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = S.split('').map(function (c) { return c === '@' ? globeR * 2 - sz * 0.02 : g.measureText(c).width; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + gap * 8, x = cx - W / 2, at = ws.map(function (w, i) { var m = x + w / 2, u = (m - cx) / (W / 2); x += w + gap; return { c: S[i], x: m, w: w, y: base + arch * u * u, a: arch * u * 0.0038, col: C[i] }; });
    function put(h, q, fill, line) { h.save(); h.translate(q.x, q.y); h.rotate(q.a); h.scale(1, v); h.font = '700 ' + sz + 'px ' + T.FONT; h.textAlign = 'center'; h.textBaseline = 'alphabetic'; h.lineJoin = 'round';
      if (line) { h.lineWidth = line; h.strokeText(q.c, 0, 0); } if (fill) { h.fillText(q.c, 0, 0);
        var ho = HOLES[q.c]; if (ho) { var X = ho.mid ? 0 : -q.w / 2; if (ho.f) h.fillRect(X + ho.f[0] * sz, ho.f[1] * sz, (ho.f[2] - ho.f[0]) * sz, (ho.f[3] - ho.f[1]) * sz);   // clean, open holes: the font's own are too small for clay
          h.save(); h.globalCompositeOperation = 'destination-out'; h.lineWidth = sz * 0.05; ho.h.forEach(function (p) { h.beginPath(); p.forEach(function (c, i) { h[i ? 'lineTo' : 'moveTo'](X + c[0] * sz, c[1] * sz); }); h.closePath(); h.fill(); h.stroke(); }); h.restore(); } } h.restore(); }
    var let8 = at.filter(function (q) { return q.col; }), o = at[2], G = [o.x, o.y - sz * 0.35 * v, globeR];
    function back(c, e, dy) { g.strokeStyle = g.fillStyle = c; let8.forEach(function (q) { g.save(); g.translate(0, dy); put(g, q, false, fat + e); g.restore(); }); g.beginPath(); g.arc(G[0], G[1] + dy, G[2] + e / 2, 0, TAU); g.fill(); }
    g.save(); g.shadowColor = 'rgba(255,190,110,.95)'; g.shadowBlur = small ? 7 : 14; back(L.rim, sz * 0.215, sz * 0.03); g.restore();
    for (var s = 0; s <= 1; s += 0.25) back(L.dark, sz * 0.145, sz * 0.06 * s);
    let8.forEach(function (q, i) { clay(g, P, L[q.col], function (h) { put(h, q, true, fat); }, [q.x - q.w / 2 - 6, q.y - sz * 0.76 * v, q.w + 12, sz * 0.8 * v], 31 + i * 17, small, T); });
    if (!small) let8.forEach(function (q) { var x0 = q.x - q.w / 2, y0 = q.y - sz * 0.7 * v, k = sz / 100;   // one wet shine at each letter's top left
      if (q.c === 'G') x0 += 7 * k; if (q.c === 'A') x0 += 19 * k; if (q.c === 'T') x0 -= 2 * k; g.save(); g.lineCap = 'round'; g.lineWidth = 4 * k; g.strokeStyle = 'rgba(255,255,255,.72)'; g.beginPath(); if (q.c === 'G') { g.moveTo(x0 + 5 * k, y0 + 25 * k); g.quadraticCurveTo(x0 + 9 * k, y0 + 12 * k, x0 + 19 * k, y0 + 7 * k); } else { g.moveTo(x0 + 9 * k, y0 + (q.c === 'T' ? 12 : 18) * k); g.quadraticCurveTo(x0 + 9 * k, y0 + 4 * k, x0 + 18 * k, y0 + 4 * k); } g.stroke(); g.restore(); });
    return { G: G, H: at[8], at: at };
  }
  // the relief globe seen from over the Atlantic
  var LON0 = -47, LAT0 = 14;
  function geo(G, lon, lat) { var a = (lon - LON0) * D, b = lat * D, c = LAT0 * D, x = Math.cos(b) * Math.sin(a), y = Math.cos(c) * Math.sin(b) - Math.sin(c) * Math.cos(b) * Math.cos(a), z = Math.sin(c) * Math.sin(b) + Math.cos(c) * Math.cos(b) * Math.cos(a);
    if (z < 0) { var d = Math.hypot(x, y) || 1; x /= d; y /= d; } return [G[0] + x * G[2], G[1] - y * G[2], z]; }
  function poly(g, G, p) { for (var i = 0; i < p.length; i += 2) { var n = (i + 2) % p.length, st = Math.max(1, Math.ceil(Math.hypot(p[n] - p[i], p[n + 1] - p[i + 1]) / 12)); for (var s = 0; s < st; s++) { var q = geo(G, p[i] + (p[n] - p[i]) * s / st, p[i + 1] + (p[n + 1] - p[i + 1]) * s / st); g[i || s ? 'lineTo' : 'moveTo'](q[0], q[1]); } } g.closePath(); }
  function peak(g, T, L, x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-13, 4); g.lineTo(-2, -20); g.quadraticCurveTo(0, -23, 2, -20); g.lineTo(13, 4); g.closePath(); g.lineWidth = 4.5; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -12, 0, 12, 0, [0, L.cone[0], 1, L.cone[1]]); g.fill();
    g.beginPath(); g.moveTo(-7, -9); g.lineTo(-2, -20); g.quadraticCurveTo(0, -23, 2, -20); g.lineTo(7, -9); g.lineTo(3, -12); g.lineTo(0, -7); g.lineTo(-3, -12); g.closePath(); g.fillStyle = L.snow; g.fill(); g.restore(); }
  function globe(g, T, L, G, small) {
    var x = G[0], y = G[1], r = G[2], w = r / 80;
    if (!small) [[-50, 0.3], [-61, 0.21], [48, 0.29], [59, 0.2]].forEach(function (p) { var a = p[0] * D; peak(g, T, L, x + Math.sin(a) * r * 0.99, y - Math.cos(a) * r * 0.99, p[1] * r / 24, a * 0.8); });
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.45, [0, L.sea[0], 0.5, L.sea[1], 1, L.sea[2]]); g.fill(); g.clip(); g.lineJoin = 'round';
    if (!small) { var R = T.rng(9); for (var i = 0; i < 26; i++) { var a = R() * TAU, d = Math.sqrt(R()) * r, s = r * (0.1 + R() * 0.14); g.save(); g.translate(x + Math.cos(a) * d, y + Math.sin(a) * d); g.rotate(-0.6); g.scale(1, 0.45); g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,30,70,.09)'; g.fill(); g.restore(); } }
    LAND.forEach(function (p, i) {   // raised clay land: pale shallow water, dark foot, the top a little higher
      var c = KIND[i]; g.beginPath(); poly(g, G, p); g.strokeStyle = 'rgba(150,225,250,.5)'; g.lineWidth = 6 * w; g.stroke();
      g.save(); g.translate(1.5 * w, 2.4 * w); g.beginPath(); poly(g, G, p); g.fillStyle = g.strokeStyle = c === 'snow' ? '#8FB3CC' : L.land[2]; g.lineWidth = 1.5 * w; g.fill(); g.stroke(); g.restore();
      g.beginPath(); poly(g, G, p); g.fillStyle = c === 'snow' ? L.snow : T.lin(g, x - r, y - r, x + r, y + r, [0, L.land[0], 0.6, L.land[1], 1, L.land[1]]); g.fill();
      if (c === 'land') { g.save(); g.clip(); PATCH.forEach(function (q) { g.beginPath(); poly(g, G, q[1]); g.fillStyle = q[0] === 'sand' ? L.sand : L.rock[0]; g.fill(); }); g.restore(); }
      if (!small) { g.beginPath(); poly(g, G, p); g.strokeStyle = 'rgba(255,255,235,.4)'; g.lineWidth = 1.1 * w; g.stroke(); }
    });
    g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.4, r * 0.3, r * 1.4, [0, 'rgba(5,25,60,0)', 0.6, 'rgba(5,25,60,.06)', 1, 'rgba(5,25,60,.55)']); g.fillRect(x - r, y - r, 2 * r, 2 * r);
    g.restore();
    g.beginPath(); g.arc(x, y, r * 0.9, Math.PI * 1.08, Math.PI * 1.32); g.lineWidth = r * 0.055; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke();
  }
  function volcano(g, T, L, x, y, s, small) {   // x, y = middle of its foot
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; var O = small ? 8 : 5.5;
    // one cloud
    var B = [[3, -52, 8], [9, -65, 11], [25, -74, 15], [44, -80, 17], [62, -71, 13], [38, -66, 12]]; g.fillStyle = L.dark; B.forEach(function (b) { g.beginPath(); g.arc(b[0], b[1], b[2] + O * 0.55, 0, TAU); g.fill(); });
    B.forEach(function (b) { g.beginPath(); g.arc(b[0], b[1], b[2], 0, TAU); g.fillStyle = '#D5DFEA'; g.fill(); }); B.forEach(function (b) { g.beginPath(); g.arc(b[0] - 1, b[1] - 1.8, b[2] * 0.9, 0, TAU); g.fillStyle = T.rad(g, b[0] - b[2] * 0.3, b[1] - b[2] * 0.5, 0, b[2] * 1.2, [0, '#FFFFFF', 0.65, '#FFFFFF', 1, 'rgba(255,255,255,0)']); g.fill(); });
    g.beginPath(); g.moveTo(-38, 8); g.bezierCurveTo(-24, -2, -17, -20, -13, -40); g.quadraticCurveTo(0, -46, 13, -40); g.bezierCurveTo(17, -20, 24, -2, 38, 8); g.quadraticCurveTo(0, -2, -38, 8); g.closePath(); g.lineWidth = O * 1.5; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -26, 0, 26, 0, [0, L.cone[0], 0.5, '#8A5F47', 1, L.cone[1]]); g.fill();
    if (!small) { g.strokeStyle = 'rgba(50,22,10,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -14); g.lineTo(-20, -1); g.moveTo(16, -14); g.lineTo(23, 0); g.moveTo(1, -10); g.lineTo(1, 0); g.stroke(); }
    g.beginPath(); g.moveTo(-14, -40); g.quadraticCurveTo(-18, -22, -14, -20); g.quadraticCurveTo(-9, -19, -8, -28); g.quadraticCurveTo(-5, -31, -4, -24); g.quadraticCurveTo(-4, -9, 1, -9); g.quadraticCurveTo(6, -9, 5, -25); g.quadraticCurveTo(7, -30, 9, -24); g.quadraticCurveTo(11, -15, 15, -17); g.quadraticCurveTo(18, -20, 14, -40); g.closePath(); g.fillStyle = T.lin(g, 0, -42, 0, -8, [0, '#FFB03A', 0.4, L.lava[0], 1, L.lava[1]]); g.fill();
    g.beginPath(); g.ellipse(0, -40, 13.5, 4.6, 0, 0, TAU); g.fillStyle = L.lava[2]; g.fill(); g.beginPath(); g.ellipse(0, -39.6, 9.5, 2.8, 0, 0, TAU); g.fillStyle = '#FFD65A'; g.fill();
    g.beginPath(); g.moveTo(1, -40); g.quadraticCurveTo(0, -46, 3, -54); g.lineWidth = 7; g.strokeStyle = '#F4F7FA'; g.stroke();
    g.restore(); }
  function crystal(g, T, L, x, y, s, a, small) {   // the zircon: a six-sided bar with a point at both ends
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
    function f(p, c) { g.beginPath(); p.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.fillStyle = c; g.fill(); }
    var out = [[-2, -40], [17, -21], [18, 18], [2, 40], [-17, 20], [-18, -18]];
    g.save(); g.shadowColor = 'rgba(255,205,80,.95)'; g.shadowBlur = small ? 8 : 18; g.beginPath(); out.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); g.closePath(); g.lineWidth = 8; g.strokeStyle = L.dark; g.stroke(); g.restore();
    f(out, L.gold[1]); f([[-2, -40], [-18, -18], [-6, -14]], L.gold[0]); f([[-2, -40], [-6, -14], [9, -16], [17, -21]], '#FFDF75'); f([[-18, -18], [-6, -14], [-6, 17], [-17, 20]], '#FFD85E'); f([[-6, -14], [9, -16], [9, 15], [-6, 17]], L.gold[1]); f([[9, -16], [17, -21], [18, 18], [9, 15]], L.gold[2]); f([[-17, 20], [-6, 17], [2, 40]], L.gold[2]); f([[-6, 17], [9, 15], [2, 40]], '#F2AE28'); f([[9, 15], [18, 18], [2, 40]], '#C97A10');
    if (!small) { g.strokeStyle = 'rgba(255,250,215,.8)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-2, -40); g.lineTo(-6, -14); g.lineTo(-6, 17); g.lineTo(2, 40); g.moveTo(-18, -18); g.lineTo(-6, -14); g.lineTo(9, -16); g.lineTo(17, -21); g.moveTo(9, -16); g.lineTo(9, 15); g.stroke(); }
    f([[-3, -8], [3, -9], [-1, 8], [-4, 9]], 'rgba(255,255,255,.75)'); g.restore(); }
  function sparks(g, T, p) { p.forEach(function (q) { g.save(); g.shadowColor = '#FFC84A'; g.shadowBlur = 8; T.spark(g, q[0], q[1], q[2], '#FFE9A0', 1); g.restore(); }); }
  function row(g, T, L, cx, base, sz, v, arch, gap, R, small, vs, cs) {
    var P = clayPaper(g), w = word(g, T, L, P, cx, base, sz, v, arch, gap, R, small), G = w.G, H = w.H, cy = H.y - sz * 0.66 * v, cX = H.x + H.w * 0.46;
    globe(g, T, L, G, small); volcano(g, T, L, G[0], G[1] - R * 0.955, vs, small); crystal(g, T, L, cX, cy, cs, 0.32, small);
    if (!small) sparks(g, T, [[cX - 30 * cs, cy - 38 * cs, 11 * cs], [cX + 29 * cs, cy + 30 * cs, 9 * cs], [cX + 27 * cs, cy - 32 * cs, 5 * cs]]);
  }
  // ge-logo1 (Aowu 2026-12-25 "desktop logo cut"): the letters are wider in Nunito or the computer's own font than in Fredoka, so the row is measured
  // in the font that is really there and made smaller until the outline and the glow fit; it also sits in the middle of its box
  function fit(g, T, boxW, cx, base, sz, gap, R, most) {
    g.font = '700 ' + sz + 'px ' + T.FONT; var w = R * 2 - sz * 0.02 + gap * 8; 'GLBEARTH'.split('').forEach(function (c) { w += g.measureText(c).width; });
    var k = Math.min(most, boxW / (w + sz * 0.26 + 64)); g.translate(boxW / 2, base); g.scale(k, k); g.translate(-cx, -base);
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.dark; g.fill(); if (big) g.restore();
      T.rr(g, 30, 30, 340, 340, 72); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, L.lava[1], 0.33, L.rock[1], 0.66, L.land[1], 1, L.sea[1]]); g.fill();
      T.rr(g, 47, 47, 306, 306, 57); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.rad(g, 200, 215, 60, 220, [0, '#3F6C9A', 1, '#16304F']); g.fill();
      if (big) { var R = T.rng(5); for (var i = 0; i < 22; i++) { g.beginPath(); g.arc(62 + R() * 276, 62 + R() * 276, 1.2 + R() * 1.8, 0, TAU); g.fillStyle = 'rgba(255,240,205,' + (0.4 + R() * 0.5) + ')'; g.fill(); } }
      var G = big ? [196, 234, 100] : [200, 236, 108];
      g.save(); g.shadowColor = 'rgba(255,200,120,.9)'; g.shadowBlur = big ? 26 : 10; g.beginPath(); g.arc(G[0], G[1], G[2] + 5, 0, TAU); g.fillStyle = L.dark; g.fill(); g.restore();
      globe(g, T, L, G, !big); volcano(g, T, L, G[0], G[1] - G[2] * 0.955, big ? 0.82 : 0.95, !big);
      if (big) { crystal(g, T, L, 304, 296, 0.95, 0.32, false); sparks(g, T, [[270, 332, 9], [328, 252, 8]]); }
      return;
    }
    if (kind === 'wide') { fit(g, T, 820, 400, 162, 110, 8, 57, 0.95); row(g, T, L, 400, 166, 110, 1.18, 0, 8, 57, px < 420, 0.62, 0.78); return; }
    fit(g, T, 760, 368, 262, 98, 7, 78, 1); row(g, T, L, 368, 262, 98, 1.66, 12, 7, 78, px < 300, 1.05, 1);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO globearth END
