// 🏷️ LOGO nogshot START — ⛳ Nogshot: the golf bay word mark (nog-ui10) + the meadow look before it, drawn in code from Aowu's picture (gl-r28, Drive `Nogshot — logo picture.png` = the style guide only)
// green glossy NOGSHOT on a red under-layer, the first O = a smiling golf ball on a wooden tee (Nog = the tee peg), a dotted arc to a hole with a red "1" flag.
// kinds main (cover) · wide (title row) · badge (the ball on its tee in a fairway tile, reads at 40 px) · one look (classic)
GameLogos.add('nogshot', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#161A2C', rim: '#EFFFE0', side: '#D8382E', ball: ['#FFFFFF', '#EEF2F6', '#BCC8D4'], tee: ['#F6CD86', '#DE9C46', '#A9662A'], ink: '#2B1A14',
    arc: '#FFF0A8', flag: ['#FF6A52', '#E8352A'], grass: ['#A6EA62', '#4FB52C', '#2F7E1C'], hole: '#0D160F', star: ['#FFF0A8', '#C8FF8A', '#FFFFFF'] };
  var LOOK = { classic: { bay: 1, dark: '#0E141B' }, meadow: L0 };   // 🔦 nog-ui10 (Aowu 2026-12-25 08:36 "Yes, and the Gameroom card too"): classic = the golf bay word mark (the first O is the ball, it flies into the second O, the target ring) · meadow = the green one before
  var G = ['#D8FF96', '#86DC3E', '#3E9E22'];
  var COLS = [G, G, G, G, G, G, G];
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
  // ⚪ the ball on its tee (x, cy = ball centre, r = radius) — dark rim + cream halo, dimples, happy face; the peg points down
  function ball(g, T, L, x, cy, r, halo) {
    g.save(); g.lineJoin = 'round';
    function peg(grow) { g.beginPath(); g.moveTo(x - r * 0.5 - grow, cy + r * 0.82 - grow); g.lineTo(x + r * 0.5 + grow, cy + r * 0.82 - grow); g.lineTo(x + r * 0.16 + grow, cy + r * 1.1); g.lineTo(x + r * 0.1 + grow, cy + r * 1.72); g.lineTo(x, cy + r * 1.86 + grow); g.lineTo(x - r * 0.1 - grow, cy + r * 1.72); g.lineTo(x - r * 0.16 - grow, cy + r * 1.1); g.closePath(); }
    if (halo !== false) { peg(r * 0.3); g.fillStyle = L.rim; g.fill(); g.beginPath(); g.arc(x, cy, r + r * 0.3, 0, TAU); g.fill(); }
    peg(r * 0.13); g.fillStyle = L.dark; g.fill(); peg(0); g.fillStyle = T.lin(g, x - r * 0.5, 0, x + r * 0.5, 0, [0, L.tee[0], 0.5, L.tee[1], 1, L.tee[2]]); g.fill();
    g.beginPath(); g.arc(x, cy, r + r * 0.13, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, cy, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.35, cy - r * 0.4, r * 0.1, r * 1.1, [0, L.ball[0], 0.6, L.ball[1], 1, L.ball[2]]); g.fill();
    g.fillStyle = 'rgba(120,140,165,.28)';   // dimples
    for (var i = 0; i < 14; i++) { var a = i * 2.4, d = r * (0.35 + 0.5 * ((i * 37) % 10) / 10); var dx = x + Math.cos(a) * d, dy = cy + Math.sin(a) * d; if (Math.abs(dx - x) < r * 0.55 && dy > cy - r * 0.3 && dy < cy + r * 0.55) continue; g.beginPath(); g.arc(dx, dy, r * 0.075, 0, TAU); g.fill(); }
    g.fillStyle = L.ink; g.beginPath(); g.ellipse(x - r * 0.3, cy - r * 0.08, r * 0.1, r * 0.15, 0, 0, TAU); g.ellipse(x + r * 0.3, cy - r * 0.08, r * 0.1, r * 0.15, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.27, cy - r * 0.14, r * 0.04, 0, TAU); g.arc(x + r * 0.33, cy - r * 0.14, r * 0.04, 0, TAU); g.fill();
    g.fillStyle = L.ink; g.beginPath(); g.moveTo(x - r * 0.26, cy + r * 0.16); g.quadraticCurveTo(x, cy + r * 0.6, x + r * 0.26, cy + r * 0.16); g.closePath(); g.fill();
    g.fillStyle = '#FF7A8A'; g.beginPath(); g.ellipse(x, cy + r * 0.34, r * 0.12, r * 0.08, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,140,160,.45)'; g.beginPath(); g.arc(x - r * 0.55, cy + r * 0.14, r * 0.12, 0, TAU); g.arc(x + r * 0.55, cy + r * 0.14, r * 0.12, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x - r * 0.45, cy - r * 0.55, r * 0.18, r * 0.1, -0.6, 0, TAU); g.fill();
    g.restore();
  }
  // ⛳ the hole on a grass patch + the red "1" flag (x, y = the hole)
  function hole(g, T, L, x, y, s, flag) {
    g.save(); g.lineJoin = 'round';
    g.beginPath(); g.ellipse(x, y, s * 0.9, s * 0.3, 0, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.ellipse(x, y - s * 0.03, s * 0.82, s * 0.24, 0, 0, TAU); g.fillStyle = T.lin(g, 0, y - s * 0.3, 0, y + s * 0.25, [0, L.grass[0], 0.6, L.grass[1], 1, L.grass[2]]); g.fill();
    g.fillStyle = L.grass[0]; for (var i = 0; i < 5; i++) { var bx = x - s * 0.7 + i * s * 0.35; g.beginPath(); g.moveTo(bx - s * 0.05, y - s * 0.12); g.lineTo(bx, y - s * 0.32 - (i % 2) * s * 0.08); g.lineTo(bx + s * 0.05, y - s * 0.12); g.fill(); }
    g.beginPath(); g.ellipse(x + s * 0.06, y - s * 0.02, s * 0.3, s * 0.1, 0, 0, TAU); g.fillStyle = L.hole; g.fill();
    if (flag !== false) {
      var px = x + s * 0.22, top = y - s * 2.1;
      g.strokeStyle = L.dark; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, y - s * 0.02); g.lineTo(px, top); g.stroke();
      g.strokeStyle = '#F4F4F4'; g.lineWidth = s * 0.06; g.stroke();
      g.beginPath(); g.moveTo(px + s * 0.03, top); g.quadraticCurveTo(px + s * 0.55, top + s * 0.08, px + s * 0.85, top + s * 0.2); g.quadraticCurveTo(px + s * 0.5, top + s * 0.35, px + s * 0.03, top + s * 0.55); g.closePath();
      g.lineWidth = s * 0.1; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, px, top, px + s * 0.8, top + s * 0.5, [0, L.flag[0], 1, L.flag[1]]); g.fill();
      g.fillStyle = '#FFF6E0'; g.font = '700 ' + Math.round(s * 0.36) + 'px ' + T.FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', px + s * 0.36, top + s * 0.27);
    }
    g.restore();
  }
  function word(g, T, L, cx, base, sz) {
    var r = sz * 0.36, b = null;
    var res = wordParts(g, T, L, [{ s: 'N' }, { w: 0.84, put: function (x, bs, dy) { b = { x: x, y: bs + dy - sz * 0.37 }; ball(g, T, L, x, b.y, r); } }, { s: 'GSHOT' }], cx, base, sz, COLS, { side: true, depth: 0.12, arch: 0.05 });
    res.ball = b; res.r = r; return res;
  }
  // 🔦 the golf bay word mark: a 460 × 124 drawing, the same shapes as LOGO in NogshotStart.html
  function bayBall(g, T, x, y, r) {
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.45, r * 0.1, r * 1.5, [0, '#FFFFFF', 0.6, '#EEF2F3', 1, '#AEBBC3']); g.fill(); g.fillStyle = 'rgba(160,176,186,.75)';
    [[-12, -10], [2, -14], [15, -8], [-20, 3], [-6, 1], [8, 1], [21, 4], [-13, 14], [1, 14], [14, 14]].forEach(function (p) { g.beginPath(); g.arc(x + p[0] * r / 33, y + p[1] * r / 33, r * 0.1, 0, TAU); g.fill(); });
  }
  function bayRing(g, x, y, r, back) {   // the target ring with its flag
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; function pole() { g.beginPath(); g.moveTo(x, y + r * 0.22); g.lineTo(x, y - r * 2); }
    if (back) { g.strokeStyle = back; g.lineWidth = r * 0.86; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = r * 0.48; pole(); g.stroke(); }
    else { g.strokeStyle = '#35F0B0'; g.lineWidth = r * 0.41; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.fillStyle = 'rgba(53,240,176,.55)'; g.beginPath(); g.ellipse(x, y + r * 0.26, r * 0.37, r * 0.15, 0, 0, TAU); g.fill(); g.strokeStyle = '#F8F6F0'; g.lineWidth = r * 0.17; pole(); g.stroke();
      g.fillStyle = '#E9A46E'; g.beginPath(); g.moveTo(x + r * 0.08, y - r * 2.04); g.lineTo(x + r * 1.04, y - r * 1.7); g.lineTo(x + r * 0.08, y - r * 1.33); g.closePath(); g.fill(); }
    g.restore();
  }
  function bayWord(g, T, x, y, k) {
    g.save(); g.translate(x, y); g.scale(k, k); g.lineJoin = 'round';
    function letters() { g.beginPath(); g.moveTo(7, 108); g.lineTo(7, 45); g.lineTo(43, 107); g.lineTo(43, 44); g.moveTo(190, 59); g.arc(164.5, 76, 30.5, -0.6, 0.1, true); g.lineTo(167, 79); g.moveTo(249, 58); g.bezierCurveTo(243, 46, 217, 46, 217, 61); g.bezierCurveTo(217, 77, 251, 72, 251, 91); g.bezierCurveTo(251, 107, 220, 107, 213, 93); g.moveTo(273, 44); g.lineTo(273, 108); g.moveTo(311, 44); g.lineTo(311, 108); g.moveTo(273, 76); g.lineTo(311, 76); g.moveTo(392, 50.5); g.lineTo(446, 50.5); g.moveTo(419, 50); g.lineTo(419, 108); }
    g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14 * k; g.shadowOffsetY = 4 * k; g.lineCap = 'round'; g.strokeStyle = '#0E141B'; g.lineWidth = 24; letters(); g.stroke(); g.beginPath(); g.arc(87, 76, 38.5, 0, TAU); g.fillStyle = '#0E141B'; g.fill(); bayRing(g, 353, 76, 27, '#0E141B'); g.restore();
    g.beginPath(); g.moveTo(92, 34); g.bezierCurveTo(150, -16, 292, -18, 343, 48); g.lineCap = 'round'; g.lineWidth = 10; g.strokeStyle = T.lin(g, 92, 0, 343, 0, [0, 'rgba(14,20,27,0)', 0.45, 'rgba(14,20,27,.8)', 1, '#0E141B']); g.stroke(); g.lineWidth = 5; g.strokeStyle = T.lin(g, 92, 0, 343, 0, [0, 'rgba(53,240,176,0)', 0.45, 'rgba(53,240,176,.85)', 1, '#6BFFD0']); g.stroke();
    g.lineCap = 'butt'; g.strokeStyle = '#F8F6F0'; g.lineWidth = 13.5; letters(); g.stroke(); bayBall(g, T, 87, 76, 33); bayRing(g, 353, 76, 27); g.restore();
  }
  function bay(g, kind, px, T) {
    if (kind === 'wide') { bayWord(g, T, 112, 28, 1.32); return; }
    if (kind !== 'badge') { bayWord(g, T, 40, 128, 1.51); return; }
    g.save(); g.shadowColor = 'rgba(5,10,14,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; T.rr(g, 30, 30, 340, 340, 84); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#33424F', 0.6, '#18212A', 1, '#0D1117']); g.fill(); g.restore();
    g.save(); T.rr(g, 30, 30, 340, 340, 84); g.clip(); g.fillStyle = 'rgba(255,255,255,.06)'; for (var a = 0; a < 13; a++) for (var c = 0; c < 13; c++) { g.beginPath(); g.arc(40 + c * 28 + (a % 2) * 14, 40 + a * 28, 5, 0, TAU); g.fill(); } g.restore();
    T.rr(g, 36, 36, 328, 328, 78); g.lineWidth = 10; g.strokeStyle = '#35F0B0'; g.stroke(); if (px < 110) { bayBall(g, T, 200, 200, 104); return; }
    bayRing(g, 282, 262, 40); g.beginPath(); g.moveTo(140, 128); g.bezierCurveTo(170, 60, 236, 66, 268, 214); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = T.lin(g, 140, 0, 268, 0, [0, 'rgba(53,240,176,.2)', 1, '#6BFFD0']); g.stroke(); bayBall(g, T, 146, 216, 74);
  }
  function paint(g, kind, L, px, T) {
    if (L.bay) return bay(g, kind, px, T);
    if (kind === 'badge') {
      g.save(); g.shadowColor = 'rgba(10,20,10,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; T.rr(g, 30, 30, 340, 340, 84); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#9BE35A', 0.55, '#3FA63A', 1, '#1F6E2E']); g.fill(); g.restore();
      g.save(); T.rr(g, 30, 30, 340, 340, 84); g.clip(); g.fillStyle = 'rgba(255,255,255,.10)'; for (var i = -4; i < 8; i += 2) { g.beginPath(); g.moveTo(30 + i * 60, 370); g.lineTo(90 + i * 60, 370); g.lineTo(330 + i * 60, 30); g.lineTo(270 + i * 60, 30); g.fill(); } g.restore();   // mown stripes
      T.rr(g, 30, 30, 340, 340, 84); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke(); T.rr(g, 44, 44, 312, 312, 72); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke();
      if (px >= 110) { dash(g, [168, 118, 250, 10, 300, 236], L.arc, 9); hole(g, T, L, 296, 254, 58, true); T.spark(g, 92, 92, 18, '#FFFFFF', 0.95); }
      ball(g, T, L, px >= 110 ? 168 : 200, px >= 110 ? 196 : 176, px >= 110 ? 78 : 96, false);
      return;
    }
    if (kind === 'wide') {
      var w = word(g, T, L, 368, 150, 98);
      var hx = Math.min(764, w.x1 + 46), q = [w.ball.x, w.ball.y - w.r * 1.15, (w.ball.x + hx) / 2, -38, hx - 6, 156];
      if (px >= 320) dash(g, q, L.arc, 6);
      hole(g, T, L, hx, 162, 36, true);
      return;
    }
    g.save(); g.translate(380, 230); g.scale(1, 0.55); g.fillStyle = T.rad(g, 0, 0, 20, 340, [0, 'rgba(140,230,110,.20)', 0.6, 'rgba(255,120,90,.08)', 1, 'rgba(0,0,0,0)']); g.fillRect(-340, -340, 680, 680); g.restore();
    var m = word(g, T, L, 350, 290, 126), small = px < 260;
    var hx2 = Math.min(724, m.x1 + 52), q2 = [m.ball.x + 10, m.ball.y - m.r * 1.2, (m.ball.x + hx2) / 2 + 20, -40, hx2 - 8, 300];
    dash(g, q2, L.arc, small ? 9 : 7);
    hole(g, T, L, hx2, 308, 48, true);
    if (!small) [[70, 130, 14, 0], [180, 70, 10, 2], [560, 54, 11, 1], [92, 372, 10, 1], [620, 380, 9, 0], [702, 150, 10, 2]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], L.star[p[3]], 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO nogshot END
