// 🏷️ LOGO flingdom START — 🎯 Flingdom, drawn in code from Aowu's picture (gl-r28, Drive `Flingdom — logo picture.png` = the style guide only)
// FLING grass green + DOM sunny gold, a gold crown on the D; above: a golf ball, a javelin and an arrow hop target → target → the flag green on dotted arcs.
// kinds main (cover) · wide (title row) · badge (crown over a target with an arrow, reads at 40 px) · one look (classic)
GameLogos.add('flingdom', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#122046', rim: '#DDF4FF', gold: ['#FFF3A0', '#FFC93A', '#E08A14'], ruby: '#E2344A', red: '#E8423A', white: '#FFF8EE', steel: ['#F4F8FC', '#AEB9C6', '#6E7B8C'],
    wood: ['#D9A066', '#9C6232'], grass: ['#9BE35A', '#3E9E22'], arc: 'rgba(200,220,255,.75)', star: ['#FFF3A0', '#FFFFFF', '#BFF0FF'] };
  var LOOK = { classic: L0 };
  var GR = ['#D6FF8E', '#7ED63A', '#3C9A22'], GD = ['#FFF2A0', '#FFC83A', '#E8901A'];
  var COLS = [GR, GR, GR, GR, GR, GD, GD, GD];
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
  function crown(g, T, L, x, y, s, tilt) {   // x, y = the band's bottom centre · s = width
    g.save(); g.translate(x, y); g.rotate(tilt || 0); g.lineJoin = 'round';
    function shape() { g.beginPath(); g.moveTo(-s * 0.5, 0); g.lineTo(-s * 0.56, -s * 0.62); g.lineTo(-s * 0.26, -s * 0.34); g.lineTo(0, -s * 0.78); g.lineTo(s * 0.26, -s * 0.34); g.lineTo(s * 0.56, -s * 0.62); g.lineTo(s * 0.5, 0); g.closePath(); }
    shape(); g.lineWidth = s * 0.2; g.strokeStyle = L.rim; g.stroke(); g.lineWidth = s * 0.1; g.strokeStyle = L.dark; g.stroke();
    g.fillStyle = T.lin(g, 0, -s * 0.78, 0, 0, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
    g.fillStyle = T.lin(g, 0, -s * 0.2, 0, 0, [0, L.gold[1], 1, L.gold[2]]); T.rr(g, -s * 0.52, -s * 0.2, s * 1.04, s * 0.2, s * 0.05); g.fill(); g.lineWidth = s * 0.04; g.strokeStyle = L.dark; g.stroke();
    [[-0.56, -0.62], [0, -0.78], [0.56, -0.62]].forEach(function (p) { g.beginPath(); g.arc(p[0] * s, p[1] * s, s * 0.07, 0, TAU); g.fillStyle = L.gold[0]; g.fill(); g.lineWidth = s * 0.03; g.stroke(); });
    g.fillStyle = L.ruby; g.beginPath(); g.moveTo(0, -s * 0.2); g.lineTo(s * 0.08, -s * 0.1); g.lineTo(0, 0); g.lineTo(-s * 0.08, -s * 0.1); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-s * 0.38, -s * 0.28); g.lineTo(-s * 0.44, -s * 0.5); g.lineTo(-s * 0.32, -s * 0.36); g.fill();
    g.restore();
  }
  function pad(g, T, L, x, y, s, green) {   // a round target (or the flag green) seen from the side: top ellipse + its thickness
    g.save(); var ry = s * 0.36;
    g.fillStyle = L.dark; g.beginPath(); g.ellipse(x, y + s * 0.1, s * 1.06, ry * 1.2, 0, 0, TAU); g.fill();
    g.fillStyle = green ? L.grass[1] : '#A8222A'; g.beginPath(); g.ellipse(x, y + s * 0.1, s, ry, 0, 0, TAU); g.fill();
    if (green) { g.fillStyle = L.grass[0]; g.beginPath(); g.ellipse(x, y, s, ry, 0, 0, TAU); g.fill(); g.fillStyle = '#0E1A10'; g.beginPath(); g.ellipse(x + s * 0.1, y, s * 0.24, s * 0.08, 0, 0, TAU); g.fill();
      g.strokeStyle = L.dark; g.lineWidth = s * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * 0.3, y); g.lineTo(x + s * 0.3, y - s * 1.5); g.stroke(); g.strokeStyle = '#F4F4F4'; g.lineWidth = s * 0.05; g.stroke();
      g.fillStyle = L.white; g.strokeStyle = L.dark; g.lineWidth = s * 0.06; g.beginPath(); g.moveTo(x + s * 0.32, y - s * 1.5); g.lineTo(x + s * 0.95, y - s * 1.3); g.lineTo(x + s * 0.32, y - s * 1.08); g.closePath(); g.stroke(); g.fill(); }
    else [1, 0.7, 0.42, 0.16].forEach(function (k, i) { g.fillStyle = i % 2 ? L.white : L.red; g.beginPath(); g.ellipse(x, y, s * k, ry * k, 0, 0, TAU); g.fill(); });
    g.restore();
  }
  function golfBall(g, T, L, x, y, r) { g.save(); g.beginPath(); g.arc(x, y, r * 1.18, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.4, r * 0.1, r * 1.1, [0, '#fff', 1, '#C2CCD8']); g.fill();
    g.fillStyle = 'rgba(110,130,160,.35)'; [[0.3, 0.2], [-0.2, 0.35], [0.1, -0.3], [-0.35, -0.05]].forEach(function (d) { g.beginPath(); g.arc(x + d[0] * r, y + d[1] * r, r * 0.12, 0, TAU); g.fill(); }); g.restore(); }
  function javelin(g, T, L, x, y, a, len) { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    g.strokeStyle = L.dark; g.lineWidth = len * 0.07; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len * 0.38, 0); g.stroke();
    g.strokeStyle = T.lin(g, -len / 2, 0, len / 2, 0, [0, L.wood[1], 1, L.wood[0]]); g.lineWidth = len * 0.035; g.stroke();
    g.fillStyle = L.dark; g.beginPath(); g.moveTo(len * 0.56, 0); g.lineTo(len * 0.34, -len * 0.06); g.lineTo(len * 0.34, len * 0.06); g.closePath(); g.fill();
    g.fillStyle = T.lin(g, 0, -len * 0.04, 0, len * 0.04, [0, L.steel[0], 1, L.steel[2]]); g.beginPath(); g.moveTo(len * 0.53, 0); g.lineTo(len * 0.36, -len * 0.035); g.lineTo(len * 0.36, len * 0.035); g.closePath(); g.fill();
    g.strokeStyle = L.red; g.lineWidth = len * 0.05; g.beginPath(); g.moveTo(-len * 0.05, 0); g.lineTo(len * 0.06, 0); g.stroke(); g.restore(); }
  function arrow(g, T, L, x, y, a, len) { g.save(); g.translate(x, y); g.rotate(a); g.lineCap = 'round';
    g.strokeStyle = L.dark; g.lineWidth = len * 0.08; g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len * 0.4, 0); g.stroke(); g.strokeStyle = L.wood[0]; g.lineWidth = len * 0.04; g.stroke();
    [[1], [-1]].forEach(function (s) { s = s[0]; g.fillStyle = L.dark; g.beginPath(); g.moveTo(-len * 0.5, 0); g.lineTo(-len * 0.38, 0); g.lineTo(-len * 0.46, s * len * 0.13); g.lineTo(-len * 0.58, s * len * 0.13); g.closePath(); g.fill();
      g.fillStyle = L.red; g.beginPath(); g.moveTo(-len * 0.49, s * len * 0.015); g.lineTo(-len * 0.4, s * len * 0.015); g.lineTo(-len * 0.46, s * len * 0.105); g.lineTo(-len * 0.54, s * len * 0.105); g.closePath(); g.fill(); });
    g.fillStyle = L.dark; g.beginPath(); g.moveTo(len * 0.58, 0); g.lineTo(len * 0.36, -len * 0.09); g.lineTo(len * 0.36, len * 0.09); g.closePath(); g.fill();
    g.fillStyle = L.steel[1]; g.beginPath(); g.moveTo(len * 0.54, 0); g.lineTo(len * 0.39, -len * 0.05); g.lineTo(len * 0.39, len * 0.05); g.closePath(); g.fill(); g.restore(); }
  function streak(g, x, y, a, len, w) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(0, -w); g.lineTo(-len, -w * 0.3); g.lineTo(-len, w * 0.3); g.lineTo(0, w); g.closePath(); g.fill(); g.restore(); }
  // the three throws over the word: pads at xs (y = py), arcs peak at py - h
  function flights(g, T, L, xs, py, h, s, small) {
    var A = [];
    for (var i = 0; i < 3; i++) { var q = [xs[i] + s * 0.3, py - s * 0.2, (xs[i] + xs[i + 1]) / 2, py - h * 2, xs[i + 1] - s * 0.3, py - s * 0.2]; A.push(q); dash(g, q, L.arc, s * 0.13); }
    pad(g, T, L, xs[0], py, s); pad(g, T, L, xs[1], py, s); pad(g, T, L, xs[2], py, s); pad(g, T, L, xs[3], py, s, true);
    var p0 = onQ(A[0], 0.28); if (!small) streak(g, p0.x, p0.y, p0.a, s * 1.4, s * 0.26); golfBall(g, T, L, p0.x, p0.y, s * 0.3);
    var p1 = onQ(A[1], 0.42); javelin(g, T, L, p1.x, p1.y, p1.a, s * 3.2);
    var p2 = onQ(A[2], 0.4); arrow(g, T, L, p2.x, p2.y, p2.a, s * 2.4);
    if (!small) { T.spark(g, xs[1], py - s * 0.15, s * 0.32, L.star[0], 0.95); T.spark(g, xs[2], py - s * 0.15, s * 0.32, L.star[0], 0.95); T.spark(g, xs[3] - s * 0.4, py - s * 0.5, s * 0.3, L.star[1], 0.95); }
  }
  function word(g, T, L, cx, base, sz) { return wordParts(g, T, L, [{ s: 'FLINGDOM' }], cx, base, sz, COLS, { depth: 0.11, arch: 0.04 }); }
  function dX(g, T, cx, sz, W) {   // the D's centre (FLING + half a D) for the crown
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var a = 0; for (var i = 0; i < 5; i++) a += g.measureText('FLINGDOM'[i]).width + sz * 0.01; var d = g.measureText('D').width; g.restore(); return cx - W / 2 + a + d / 2;
  }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      g.save(); g.shadowColor = 'rgba(10,10,40,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.beginPath(); g.arc(200, 210, 170, 0, TAU); g.fillStyle = T.lin(g, 30, 40, 370, 380, [0, '#3D7BE6', 1, '#1A3A8A']); g.fill(); g.restore();
      g.beginPath(); g.arc(200, 210, 170, 0, TAU); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke(); g.beginPath(); g.arc(200, 210, 156, 0, TAU); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.stroke();
      [1, 0.75, 0.5, 0.25].forEach(function (k, i) { g.beginPath(); g.arc(200, 250, 104 * k, 0, TAU); g.fillStyle = i % 2 ? L.white : L.red; g.fill(); }); g.beginPath(); g.arc(200, 250, 104, 0, TAU); g.lineWidth = 8; g.strokeStyle = L.dark; g.stroke();
      if (px >= 110) { arrow(g, T, L, 172, 228, 0.62, 150); T.spark(g, 320, 110, 20, '#FFFFFF', 0.95); }
      crown(g, T, L, 200, 150, 150, -0.06);
      return;
    }
    var wide = kind === 'wide', sz = wide ? 92 : 118, base = wide ? 178 : 330, cx = wide ? 410 : 380;
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var W = 0; for (var i = 0; i < 8; i++) W += g.measureText('FLINGDOM'[i]).width + (i ? sz * 0.01 : 0); g.restore();
    var dx = dX(g, T, cx, sz, W);
    if (!wide) { g.save(); g.translate(380, 250); g.scale(1, 0.55); g.fillStyle = T.rad(g, 0, 0, 20, 340, [0, 'rgba(120,200,255,.20)', 0.6, 'rgba(255,210,90,.08)', 1, 'rgba(0,0,0,0)']); g.fillRect(-340, -340, 680, 680); g.restore(); }
    var small = px < (wide ? 320 : 260);
    if (wide) flights(g, T, L, [cx - W / 2 + 10, cx - W / 4, cx + W * 0.02, cx + W / 2 + 6], 54, 22, 22, small);
    else flights(g, T, L, [cx - W / 2 + 20, cx - W / 4, cx + W * 0.02, cx + W / 2 + 10], 150, 42, 34, small);
    word(g, T, L, cx, base, sz);
    crown(g, T, L, dx + sz * 0.04, base - sz * 0.76 + (wide ? 0 : -6), sz * (wide ? 0.62 : 0.6), 0.1);
    if (!wide && !small) [[60, 380, 10, 1], [700, 370, 11, 0], [36, 240, 9, 2], [730, 228, 9, 1]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], L.star[p[3]], 0.9); });
  }
  return { BOX: BOX, LOOK: LOOK, FIT: { wide: [0, -10, 0, 12] }, paint: paint };
})());
// 🏷️ LOGO flingdom END
