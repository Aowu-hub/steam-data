// 🏷️ LOGO taglight START — 💡 Taglight, drawn in code from Aowu's picture (gl-r28, Drive `Taglight — logo picture.png` = the style guide only)
// neon TAGLIGHT (light cyan → glow pink), a glowing bulb over the I, a cyan + pink light trail swooping through, a soft star splat by the T,
// and glowing friends behind (a kid on a horse · a giraffe · a surfer on a wave). Kid-safe: light tags only, no weapons.
// kinds main (cover) · wide (title row) · badge (the glowing bulb in a neon tile, reads at 40 px) · one look (classic)
GameLogos.add('taglight', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#1B2160', rim: '#D9F6FF', cyan: '#6FF0FF', pink: '#FF63B8', bulb: ['#FFFBE0', '#FFE36A', '#FFB030'], glass: '#FFF6C8', base: ['#C9D2E6', '#7D8AA8'],
    ghost: 'rgba(150,235,255,.55)', star: ['#BFF8FF', '#FFC2E6', '#FFFFFF'] };
  var LOOK = { classic: L0 };
  var C0 = ['#E6FDFF', '#7EEBFF', '#2EB4F0'], C1 = ['#FFE3F2', '#FF8CCB', '#EE3E98'];
  var COLS = []; for (var i = 0; i < 8; i++) { var t = Math.max(0, Math.min(1, (i - 3) / 3.5)); COLS.push([0, 1, 2].map(function (k) { return mix(C0[k], C1[k], t); })); }
  // gl-r28 word helper: parts = [{s:'TEXT', j0}, {w: width × sz, put(x, base, dy)}] → halos for every text piece first, then the letters, then gloss,
  // then the drawn pieces — no letter's rim ever cuts its neighbour. cols[j] = [top, mid, bottom] per letter (global index). Returns {x0, x1, at[]}.
  function wordParts(g, T, L, parts, cx, base, sz, cols, o2) {
    o2 = o2 || {}; var sp = sz * (o2.sp || 0.01), N = 0; parts.forEach(function (p) { if (p.s) { p.j0 = N; N += p.s.length; } else { p.j0 = N; N += 1; } });
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * sz; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1), x = cx - W / 2, at = [];
    var wave = function (j) { return o2.arch ? -Math.sin((j + 0.5) / N * Math.PI) * sz * o2.arch : 0; };
    parts.forEach(function (p, i) { at.push(x + ws[i] / 2); x += ws[i] + sp; });
    function opt(p, halo) { var j0 = p.j0, q = { spacing: sp, dark: L.dark, outline: sz * 0.2, depth: sz * (o2.depth || 0.1), side: o2.side ? L.side : null, wave: function (j) { return wave(j + j0); },
      face: function (j) { var c = cols[j + j0]; return [0, c[0], 0.45, c[1], 1, c[2]]; } };
      if (o2.glow && !halo) { q.glow = o2.glow; q.glowN = 2; q.glowBlur = 0.3; }
      if (halo) { q.dark = L.rim; q.outline = sz * 0.36; q.side = null; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p, true)); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p)); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(p), 0.6); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base, wave(p.j0)); });
    return { x0: cx - W / 2, x1: cx + W / 2, at: at, W: W };
  }
  function mix(a, b, t) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); function c(s) { return Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t); } return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')'; }
  function dash(g, pts, col, w, gap) {   // a dotted flight arc through a quadratic (x0, y0, cx, cy, x1, y1)
    g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([w * 1.6, gap || w * 2.4]); g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.stroke(); g.restore();
  }
  function onQ(p, t) { var u = 1 - t; return { x: u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], y: u * u * p[1] + 2 * u * t * p[3] + t * t * p[5], a: Math.atan2(2 * u * (p[3] - p[1]) + 2 * t * (p[5] - p[3]), 2 * u * (p[2] - p[0]) + 2 * t * (p[4] - p[2])) }; }
  function bulb(g, T, L, x, y, s, rays) {   // x, y = the glass centre · s = glass radius
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = T.rad(g, x, y, s * 0.2, s * 2.6, [0, 'rgba(255,230,120,.55)', 1, 'rgba(255,230,120,0)']); g.beginPath(); g.arc(x, y, s * 2.6, 0, TAU); g.fill();
    if (rays) { g.strokeStyle = L.bulb[1]; g.lineWidth = s * 0.16; for (var i = 0; i < 5; i++) { var a = -Math.PI / 2 + (i - 2) * 0.55; g.beginPath(); g.moveTo(x + Math.cos(a) * s * 1.45, y + Math.sin(a) * s * 1.45); g.lineTo(x + Math.cos(a) * s * 1.9, y + Math.sin(a) * s * 1.9); g.stroke(); } }
    function glass(grow) { g.beginPath(); g.arc(x, y, s + grow, Math.PI * 0.78, Math.PI * 2.22); g.lineTo(x + s * 0.42 + grow * 0.6, y + s * 1.05); g.lineTo(x - s * 0.42 - grow * 0.6, y + s * 1.05); g.closePath(); }
    glass(s * 0.16); g.fillStyle = L.dark; g.fill();
    glass(0); g.fillStyle = T.rad(g, x - s * 0.25, y - s * 0.3, s * 0.1, s * 1.3, [0, L.bulb[0], 0.55, L.bulb[1], 1, L.bulb[2]]); g.fill();
    g.strokeStyle = '#C46A10'; g.lineWidth = s * 0.09; g.beginPath(); g.moveTo(x - s * 0.24, y + s * 0.9); g.lineTo(x - s * 0.18, y + s * 0.15); g.lineTo(x - s * 0.06, y + s * 0.4); g.lineTo(x + s * 0.06, y + s * 0.15); g.lineTo(x + s * 0.18, y + s * 0.4); g.lineTo(x + s * 0.24, y + s * 0.9); g.stroke();   // filament
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(x - s * 0.45, y - s * 0.35, s * 0.16, s * 0.3, 0.5, 0, TAU); g.fill();
    g.fillStyle = L.dark; T.rr(g, x - s * 0.56, y + s * 1.0, s * 1.12, s * 0.78, s * 0.14); g.fill();
    g.fillStyle = T.lin(g, x - s * 0.45, 0, x + s * 0.45, 0, [0, L.base[1], 0.5, L.base[0], 1, L.base[1]]); T.rr(g, x - s * 0.44, y + s * 1.08, s * 0.88, s * 0.58, s * 0.1); g.fill();
    g.strokeStyle = L.base[1]; g.lineWidth = s * 0.07; [1.27, 1.45].forEach(function (k) { g.beginPath(); g.moveTo(x - s * 0.42, y + s * k); g.lineTo(x + s * 0.42, y + s * k); g.stroke(); });
    g.restore();
  }
  function splat(g, T, L, x, y, s, rot) {   // a soft glowing star stamp with a few drops
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.shadowColor = L.cyan; g.shadowBlur = s * 0.6;
    T.star(g, 0, 0, s, s * 0.6, 5); g.fillStyle = L.dark; g.lineJoin = 'round'; g.lineWidth = s * 0.18; g.strokeStyle = L.dark; g.stroke(); g.shadowBlur = 0;
    T.star(g, 0, 0, s, s * 0.6, 5); g.fillStyle = T.rad(g, -s * 0.2, -s * 0.3, s * 0.1, s * 1.1, [0, '#F4FFFF', 0.6, '#9DF2FF', 1, '#4CC8F0']); g.fill();
    g.fillStyle = '#9DF2FF'; [[-1.15, -0.7, 0.14], [1.2, -0.45, 0.11], [0.9, 1.05, 0.1], [-1.25, 0.6, 0.08]].forEach(function (d) { g.beginPath(); g.arc(d[0] * s, d[1] * s, d[2] * s, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(-s * 0.25, -s * 0.3, s * 0.18, s * 0.1, -0.6, 0, TAU); g.fill(); g.restore();
  }
  function ribbon(g, pts, col, w, glow) {   // a glowing light trail through cubic points [x0,y0, c1x,c1y, c2x,c2y, x1,y1]
    g.save(); g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = glow;
    g.strokeStyle = col; g.globalAlpha = 0.45; g.lineWidth = w * 2.2; g.beginPath(); g.moveTo(pts[0], pts[1]); g.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]); g.stroke();
    g.globalAlpha = 1; g.lineWidth = w; g.stroke(); g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = w * 0.35; g.stroke(); g.restore();
  }
  // glowing friend silhouettes (one flat colour + glow) — x, y = feet line centre, s = height
  function ghost(g, L, fn, x, y, s) { g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.shadowColor = L.cyan; g.shadowBlur = 14; g.fillStyle = L.ghost; g.strokeStyle = L.ghost; g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); g.restore(); }
  function horse(g) {   // facing right, a kid with a waving arm on top
    g.beginPath(); g.ellipse(0, -46, 34, 17, 0, 0, TAU); g.fill();
    g.lineWidth = 8; [[-24, -36, -28, 0], [-12, -34, -10, 0], [14, -34, 18, 0], [24, -36, 30, -2]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.lineWidth = 14; g.beginPath(); g.moveTo(26, -52); g.lineTo(40, -78); g.stroke(); g.beginPath(); g.ellipse(48, -80, 15, 9, 0.5, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(37, -90); g.lineTo(40, -100); g.lineTo(44, -89); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-33, -50); g.quadraticCurveTo(-50, -44, -46, -24); g.stroke();
    g.beginPath(); g.ellipse(-2, -78, 10, 16, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(-2, -102, 10, 0, TAU); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-8, -86); g.lineTo(-24, -110); g.stroke(); g.beginPath(); g.moveTo(6, -84); g.lineTo(18, -70); g.stroke();
  }
  function giraffe(g) {
    g.beginPath(); g.ellipse(0, -44, 26, 15, 0, 0, TAU); g.fill();
    g.lineWidth = 7; [[-18, -36, -20, 0], [-8, -34, -8, 0], [10, -34, 10, 0], [19, -36, 21, 0]].forEach(function (l) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.stroke(); });
    g.lineWidth = 12; g.beginPath(); g.moveTo(16, -50); g.lineTo(28, -108); g.stroke(); g.beginPath(); g.ellipse(36, -112, 14, 8, 0.3, 0, TAU); g.fill();
    g.lineWidth = 4; g.beginPath(); g.moveTo(26, -118); g.lineTo(25, -130); g.moveTo(32, -119); g.lineTo(33, -131); g.stroke(); g.beginPath(); g.arc(25, -131, 3, 0, TAU); g.arc(33, -132, 3, 0, TAU); g.fill();
    g.lineWidth = 4; g.beginPath(); g.moveTo(-25, -48); g.lineTo(-34, -30); g.stroke();
  }
  function surfer(g) {
    g.beginPath(); g.ellipse(0, -8, 46, 8, -0.12, 0, TAU); g.fill();
    g.lineWidth = 8; g.beginPath(); g.moveTo(-12, -14); g.lineTo(-4, -40); g.lineTo(10, -14); g.stroke();
    g.lineWidth = 12; g.beginPath(); g.moveTo(-2, -40); g.lineTo(2, -66); g.stroke(); g.beginPath(); g.arc(4, -80, 10, 0, TAU); g.fill();
    g.lineWidth = 6; g.beginPath(); g.moveTo(-26, -66); g.lineTo(0, -60); g.lineTo(28, -70); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(-70, 10); g.quadraticCurveTo(-20, -2, 30, 6); g.quadraticCurveTo(70, 10, 62, -28); g.quadraticCurveTo(56, -46, 44, -30); g.stroke();
  }
  function word(g, T, L, cx, base, sz, b) {
    return wordParts(g, T, L, [{ s: 'TAGL' }, { w: 0.34, put: function () {} }, { s: 'GHT' }], cx, base, sz, COLS, { depth: 0.1, arch: 0.05, glow: 'rgba(120,230,255,.75)' });
  }
  function iStem(g, T, L, x, base, sz, dy) {   // the I as ONE tall rounded bar in the word's style (its own rim + outline), so the bulb can sit on top
    var w = sz * 0.2, h = sz * 0.7, y = base + dy - h, c = COLS[4];
    g.save(); T.rr(g, x - w / 2 - sz * 0.18, y - sz * 0.18, w + sz * 0.36, h + sz * 0.36 + sz * 0.1, sz * 0.2); g.fillStyle = L.rim; g.fill();
    for (var s = sz * 0.1; s >= 0; s -= sz * 0.02) { T.rr(g, x - w / 2 - sz * 0.1, y - sz * 0.1 + s, w + sz * 0.2, h + sz * 0.2, sz * 0.14); g.fillStyle = L.dark; g.fill(); }
    T.rr(g, x - w / 2, y, w, h, w * 0.45); g.fillStyle = T.lin(g, 0, y, 0, y + h, [0, c[0], 0.45, c[1], 1, c[2]]); g.fill();
    T.rr(g, x - w / 2, y, w, h * 0.42, w * 0.45); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill(); g.restore();
  }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      g.save(); g.shadowColor = 'rgba(255,90,190,.55)'; g.shadowBlur = 30; T.rr(g, 30, 30, 340, 340, 84); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#1D2A78', 1, '#3A1460']); g.fill(); g.restore();
      T.rr(g, 30, 30, 340, 340, 84); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke();
      g.save(); g.shadowColor = L.cyan; g.shadowBlur = 14; T.rr(g, 46, 46, 308, 308, 70); g.lineWidth = 7; g.strokeStyle = T.lin(g, 46, 46, 354, 354, [0, L.cyan, 1, L.pink]); g.stroke(); g.restore();
      if (px >= 110) { ribbon(g, [60, 300, 140, 380, 260, 360, 340, 250], L.pink, 10, 18); ribbon(g, [70, 250, 150, 330, 270, 320, 345, 190], L.cyan, 9, 18); T.spark(g, 300, 96, 18, '#FFFFFF', 0.95); }
      bulb(g, T, L, 200, 176, px >= 110 ? 74 : 92, px >= 110);
      return;
    }
    if (kind === 'wide') {
      var res = word(g, T, L, 420, 160, 104);
      if (px >= 320) ribbon(g, [res.x0 - 10, 176, res.x0 + 200, 206, res.x1 - 200, 206, res.x1 + 22, 168], L.pink, 5, 12);
      iStem(g, T, L, res.at[1], 160, 104, -Math.sin(4.5 / 8 * Math.PI) * 104 * 0.05);
      bulb(g, T, L, res.at[1], 32, 20, px >= 320);
      if (px >= 320) { splat(g, T, L, res.x0 + 4, 54, 28, -0.2); T.spark(g, res.x1 + 24, 50, 10, L.star[1], 0.9); }
      return;
    }
    g.save(); g.translate(380, 240); g.scale(1, 0.55); g.fillStyle = T.rad(g, 0, 0, 20, 350, [0, 'rgba(110,230,255,.22)', 0.6, 'rgba(255,100,190,.10)', 1, 'rgba(0,0,0,0)']); g.fillRect(-350, -350, 700, 700); g.restore();
    var small = px < 260, sz = 128, base = 320;
    if (!small) { ghost(g, L, horse, 230, 218, 92); ghost(g, L, giraffe, 336, 214, 92); ghost(g, L, surfer, 570, 200, 80); }
    var cy = [base - 6, base + 46];
    ribbon(g, [40, base - 40, 200, base + 70, 520, base + 50, 730, base - 70], L.cyan, small ? 9 : 7, 20);
    var m = word(g, T, L, 380, base, sz);
    iStem(g, T, L, m.at[1], base, sz, -Math.sin(4.5 / 8 * Math.PI) * sz * 0.05);
    bulb(g, T, L, m.at[1], base - sz * 1.12, 30, !small);
    ribbon(g, [50, base + 30, 260, base + 100, 540, base + 80, 726, base + 2], L.pink, small ? 9 : 7, 20);
    splat(g, T, L, m.x0 + 22, base - sz * 0.92, 44, -0.2);
    if (!small) [[690, 120, 12, 0], [150, 90, 10, 2], [470, 72, 9, 1], [80, 380, 10, 1], [720, 380, 9, 0]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], L.star[p[3]], 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, FIT: { wide: [0, 13, 0, 9] }, paint: paint };
})());
// 🏷️ LOGO taglight END
