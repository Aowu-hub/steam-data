// 🏷️ LOGO typonster START — 👾 Typonster, drawn in code (gl-r31, from Aowu's picture Drive `Typonster — logo picture.png` = the style guide only)
// Type + Monster: Qwerty, an old ink-blue typewriter that came alive (brass roller + paper sheet on its head, two big eyes, key-teeth), gulps the
// letters you type; its red ribbon tongue rolls out under the word as the Letter Line (cream ties = one rail per letter it ate). Chirrup the cricket
// conductor rides the bell. The O of the word is Qwerty's watching eye. kinds main (cover) · wide (title row) · badge (Qwerty's face) · one look
GameLogos.add('typonster', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#1E2A44', rim: '#FFF8E8', blue: ['#5E9BE0', '#2F6FB5', '#24578F'], gold: ['#FFE9A0', '#F2B134', '#C98F1E'], paper: '#FFF8E8', cream: '#F5E9CC',
    rib: '#C8323A', ribD: '#8E1F2A', mouth: '#5A1622', roller: ['#56607A', '#2A3350'], green: ['#9BE07A', '#4FB548', '#2E7A31'] };
  var LOOK = { classic: L0 };
  // the word in parts (gl-r28 helper idea): halos → letters → gloss → drawn pieces
  function wordParts(g, T, L, parts, cx, base, sz, o2) {
    o2 = o2 || {}; var sp = sz * (o2.sp || 0.02);
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * sz; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1), x = cx - W / 2, at = [];
    parts.forEach(function (p, i) { at.push(x + ws[i] / 2); x += ws[i] + sp; });
    function opt(halo) { var q = { spacing: sp, dark: L.dark, outline: sz * 0.18, depth: sz * 0.08, face: function () { return [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]; } };
      if (halo) { q.dark = L.rim; q.outline = sz * 0.34; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(true)); else if (p.halo) p.halo(at[i], base); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt()); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(), 0.6); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base); });
    return { x0: cx - W / 2, x1: cx + W / 2, at: at };
  }
  // the O: Qwerty's eye in a brass ring
  function eyeO(g, T, L, x, base, s, halo) {
    var r = s * 0.37, cy = base - r - s * 0.005;
    if (halo) { g.beginPath(); g.arc(x, cy, r + s * 0.17, 0, TAU); g.fillStyle = L.rim; g.fill(); return; }
    g.beginPath(); g.arc(x, cy, r + s * 0.08, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, cy, r, 0, TAU); g.fillStyle = T.lin(g, x - r, cy - r, x + r, cy + r, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
    g.beginPath(); g.arc(x, cy, r * 0.74, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, cy, r * 0.68, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.2, cy - r * 0.25, r * 0.1, r * 0.8, [0, '#FFFFFF', 1, '#DCE6F2']); g.fill();
    g.beginPath(); g.arc(x + r * 0.06, cy + r * 0.04, r * 0.38, 0, TAU); g.fillStyle = T.rad(g, x, cy, r * 0.05, r * 0.4, [0, '#3A64B8', 1, L.dark]); g.fill();
    g.beginPath(); g.arc(x + r * 0.06, cy + r * 0.04, r * 0.2, 0, TAU); g.fillStyle = '#0C1222'; g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - r * 0.08, cy - r * 0.12, r * 0.12, 0, TAU); g.fill(); g.beginPath(); g.arc(x + r * 0.2, cy + r * 0.2, r * 0.05, 0, TAU); g.fill();
  }
  // a band along a Catmull-Rom path (the ribbon): rim, navy edge, red middle, cream ties
  function spline(P, n) { var out = []; for (var i = 0; i < P.length - 1; i++) { var p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (var k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
    out.push(P[P.length - 1]); return out; }
  function line(g, Q) { g.beginPath(); Q.forEach(function (q, i) { g[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); }
  function ribbon(g, T, L, P, w, pass, ties) {
    var Q = spline(P, 16); g.lineCap = 'butt'; g.lineJoin = 'round';
    if (pass === 'halo') { line(g, Q); g.strokeStyle = L.rim; g.lineWidth = w + 16; g.lineCap = 'round'; g.stroke(); return; }
    line(g, Q); g.strokeStyle = L.dark; g.lineWidth = w + 5; g.stroke();
    line(g, Q); g.strokeStyle = '#2C3E6A'; g.lineWidth = w; g.stroke();
    line(g, Q); g.strokeStyle = L.rib; g.lineWidth = w * 0.5; g.stroke();
    line(g, Q); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = w * 0.14; g.save(); g.translate(0, -w * 0.12); g.stroke(); g.restore();
    if (ties) { g.save(); line(g, Q); g.setLineDash([w * 0.16, w * 0.55]); g.strokeStyle = L.cream; g.lineWidth = w * 0.86; g.stroke(); g.restore();
      g.save(); line(g, Q); g.setLineDash([w * 0.3, w * 0.4]); g.strokeStyle = 'rgba(255,248,232,.55)'; g.lineWidth = Math.max(1, w * 0.06); g.translate(0, w * 0.34); g.stroke(); g.restore();
      g.save(); line(g, Q); g.setLineDash([w * 0.3, w * 0.4]); g.strokeStyle = 'rgba(255,248,232,.55)'; g.lineWidth = Math.max(1, w * 0.06); g.translate(0, -w * 0.34); g.stroke(); g.restore(); }
  }
  // banner tails at both ends (a notched flag end)
  function tail(g, L, x, y, w, dir) { g.save(); g.lineJoin = 'round';
    function sh() { g.beginPath(); g.moveTo(x, y - w * 0.5); g.lineTo(x + dir * w * 1.3, y - w * 0.62); g.lineTo(x + dir * w * 0.95, y + w * 0.05); g.lineTo(x + dir * w * 1.35, y + w * 0.62); g.lineTo(x, y + w * 0.5); g.closePath(); }
    sh(); g.strokeStyle = L.rim; g.lineWidth = 16; g.stroke(); sh(); g.strokeStyle = L.dark; g.lineWidth = 5; g.stroke(); g.fillStyle = L.ribD; g.fill(); g.restore(); }
  // Qwerty: x = centre, y = bottom of the body, s = scale (1 = body 300 wide)
  function qwerty(g, T, L, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    function body() { g.beginPath(); g.moveTo(-150, -8); g.quadraticCurveTo(-154, 0, -140, 0); g.lineTo(140, 0); g.quadraticCurveTo(154, 0, 150, -8); g.lineTo(122, -132); g.quadraticCurveTo(118, -146, 102, -146); g.lineTo(-102, -146); g.quadraticCurveTo(-118, -146, -122, -132); g.closePath(); }
    if (o.halo) { g.lineWidth = 34; g.strokeStyle = L.rim; g.fillStyle = L.rim; body(); g.stroke(); g.fill(); T.rr(g, -170, -206, 340, 64, 30); g.fill(); g.stroke(); g.fillRect(-92, -262, 184, 80); g.strokeRect(-92, -262, 184, 80); g.restore(); return; }
    // paper sheet behind the roller
    g.save(); g.beginPath(); g.moveTo(-86, -180); g.lineTo(-86, -244); g.quadraticCurveTo(-86, -256, -70, -258); g.lineTo(78, -254); g.quadraticCurveTo(92, -250, 90, -236); g.lineTo(86, -180); g.closePath();
    g.fillStyle = L.dark; g.lineWidth = 9; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = L.paper; g.fill();
    g.strokeStyle = 'rgba(30,42,68,.35)'; g.lineWidth = 4; [-236, -222, -208].forEach(function (yy, i) { g.beginPath(); g.moveTo(-66, yy); g.lineTo(i === 2 ? 10 : 60, yy); g.stroke(); });
    g.fillStyle = L.dark; g.font = '700 22px ' + T.FONT; g.textAlign = 'center'; g.fillText('a s d f', -10, -216); g.restore();
    // body
    body(); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, -146, 0, 0, [0, L.blue[0], 0.35, L.blue[1], 1, L.blue[2]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; T.rr(g, -100, -138, 120, 12, 6); g.fill();
    // roller + brass knobs (its head)
    T.rr(g, -150, -200, 300, 50, 25); g.fillStyle = L.dark; g.fill(); T.rr(g, -144, -195, 288, 40, 20); g.fillStyle = T.lin(g, 0, -195, 0, -155, [0, L.roller[0], 1, L.roller[1]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.3)'; T.rr(g, -130, -190, 260, 8, 4); g.fill();
    [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(k * 160, -176, 22, 30, 0, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.ellipse(k * 160, -176, 16, 24, 0, 0, TAU); g.fillStyle = T.lin(g, k * 160 - 16, -200, k * 160 + 16, -150, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
      g.strokeStyle = 'rgba(150,100,20,.6)'; g.lineWidth = 2.5; for (var j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(k * 160 - 12, -176 + j * 8); g.lineTo(k * 160 + 12, -176 + j * 8); g.stroke(); } });
    // eyes on the front panel
    [-1, 1].forEach(function (k) { var ex = k * 52, ey = -112; g.beginPath(); g.arc(ex, ey, 27, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(ex, ey, 21, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill();
      g.beginPath(); g.arc(ex + k * 3 + 3, ey + 4, 11, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(ex + k * 3, ey, 4.5, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill();
      g.strokeStyle = L.dark; g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 22, ey - 34 + k * 3); g.lineTo(ex + 18, ey - 36 - k * 3); g.stroke(); });
    // the mouth with key-teeth
    function mouth() { g.beginPath(); g.moveTo(-112, -74); g.quadraticCurveTo(0, -90, 112, -74); g.quadraticCurveTo(116, -18, 0, -12); g.quadraticCurveTo(-116, -18, -112, -74); g.closePath(); }
    mouth(); g.lineWidth = 9; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = L.mouth; g.fill();
    g.save(); mouth(); g.clip();
    for (var i = 0; i < 7; i++) { var tx = -96 + i * 28; T.rr(g, tx, -88, 24, 26, 6); g.fillStyle = L.dark; g.fill(); T.rr(g, tx + 2, -86, 20, 20, 5); g.fillStyle = L.cream; g.fill(); g.fillStyle = '#FFFFFF'; T.rr(g, tx + 5, -84, 12, 5, 2.5); g.fill(); }
    for (i = 0; i < 6; i++) { if (i === 2 || i === 3) continue; tx = -82 + i * 28; T.rr(g, tx, -30, 24, 24, 6); g.fillStyle = L.dark; g.fill(); T.rr(g, tx + 2, -28, 20, 18, 5); g.fillStyle = L.cream; g.fill(); }
    g.restore();
    // feet
    [-1, 1].forEach(function (k) { T.rr(g, k * 110 - 24, -4, 48, 16, 8); g.fillStyle = L.dark; g.fill(); });
    g.restore();
  }
  function bell(g, T, L, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    function sh() { g.beginPath(); g.moveTo(-30, 0); g.quadraticCurveTo(-30, -40, 0, -42); g.quadraticCurveTo(30, -40, 30, 0); g.closePath(); }
    sh(); g.lineWidth = 8; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -30, -40, 30, 0, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
    T.rr(g, -38, -2, 76, 10, 5); g.fillStyle = L.dark; g.fill(); T.rr(g, -35, 0, 70, 6, 3); g.fillStyle = L.gold[2]; g.fill();
    g.beginPath(); g.arc(0, -46, 6, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-12, -26, 5, 10, 0.4, 0, TAU); g.fill();
    g.strokeStyle = L.gold[1]; g.lineWidth = 4; g.lineCap = 'round'; [-1, 1].forEach(function (k) { g.beginPath(); g.arc(0, -20, 48, k > 0 ? -0.5 : Math.PI - 0.0, k > 0 ? 0.0 : Math.PI + 0.5); g.stroke(); });
    g.restore(); }
  // Chirrup the cricket conductor (sits on the bell): x, y = seat
  function chirrup(g, T, L, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    g.strokeStyle = L.dark; g.lineWidth = 5; g.beginPath(); g.moveTo(-14, -4); g.lineTo(-30, -26); g.lineTo(-40, 2); g.moveTo(10, -2); g.lineTo(22, 6); g.stroke();   // back leg + front leg
    g.strokeStyle = L.green[2]; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -4); g.lineTo(-30, -26); g.lineTo(-40, 2); g.stroke();
    g.beginPath(); g.ellipse(-4, -12, 20, 12, -0.2, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.ellipse(-4, -12, 16, 9, -0.2, 0, TAU); g.fillStyle = L.green[1]; g.fill();
    g.beginPath(); g.arc(14, -30, 15, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(14, -30, 12, 0, TAU); g.fillStyle = L.green[0]; g.fill();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(19, -31, 5.5, 0, TAU); g.fill(); g.fillStyle = L.dark; g.beginPath(); g.arc(20, -30, 3, 0, TAU); g.fill();
    g.strokeStyle = L.dark; g.lineWidth = 2; g.beginPath(); g.arc(16, -24, 4, 0.2, Math.PI - 0.4); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(10, -42); g.quadraticCurveTo(4, -64, -10, -70); g.moveTo(16, -42); g.quadraticCurveTo(20, -64, 32, -68); g.stroke();
    // conductor cap
    g.fillStyle = L.dark; T.rr(g, 0, -48, 28, 12, 4); g.fill(); g.fillStyle = '#2C3E6A'; T.rr(g, 2, -46, 24, 8, 3); g.fill(); g.fillStyle = L.dark; T.rr(g, 18, -38, 16, 4, 2); g.fill();
    g.fillStyle = L.gold[1]; g.beginPath(); g.arc(14, -42, 2.5, 0, TAU); g.fill();
    g.restore(); }
  function flyLetters(g, T, L, pts, sz) { g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; g.textAlign = 'center'; g.lineJoin = 'round';
    pts.forEach(function (p) { g.save(); g.translate(p[0], p[1]); g.rotate(p[3] || 0); g.lineWidth = sz * 0.3; g.strokeStyle = L.rim; g.strokeText(p[2], 0, 0); g.lineWidth = sz * 0.14; g.strokeStyle = L.dark; g.strokeText(p[2], 0, 0); g.fillStyle = L.gold[1]; g.fillText(p[2], 0, 0); g.restore(); });
    g.restore(); }
  function word(g, T, L, cx, base, sz) {
    return wordParts(g, T, L, [{ s: 'TYP' }, { w: 0.86, halo: function (x, b) { eyeO(g, T, L, x, b, sz, true); }, put: function (x, b) { eyeO(g, T, L, x, b, sz); } }, { s: 'NSTER' }], cx, base, sz, { sp: 0.02 });
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(10,20,50,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.rim; g.fill(); if (big) g.restore();
      T.rr(g, 38, 38, 324, 324, 66); g.fillStyle = T.lin(g, 0, 38, 0, 362, [0, '#FFF3D0', 1, '#F6D58A']); g.fill();
      g.save(); T.rr(g, 38, 38, 324, 324, 66); g.clip();
      ribbon(g, T, L, [[200, 300], [210, 340], [170, 372], [120, 380]], 40, 'body', big);
      qwerty(g, T, L, 200, 312, 0.92);
      if (big) { bell(g, T, L, 112, 140, 0.7); chirrup(g, T, L, 112, 108, 0.75); }
      g.restore(); T.rr(g, 38, 38, 324, 324, 66); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke();
      return;
    }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    if (wide) {
      var bw = [[96, 172], [250, 160], [410, 176], [570, 162], [724, 172]];
      ribbon(g, T, L, bw, 26, 'halo'); tail(g, L, 96, 172, 26, -1); tail(g, L, 724, 172, 26, 1); ribbon(g, T, L, bw, 26, 'body', !small);
      word(g, T, L, 410, 150, 118);
      if (!small) flyLetters(g, T, L, [[770, 66, 'a', -0.2], [790, 34, 'b', 0.15], [52, 50, 'e', -0.15]], 34);
      return;
    }
    g.save(); g.translate(380, 230); g.scale(1, 0.6); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(242,177,52,.20)', 1, 'rgba(242,177,52,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    var base = 362, sz = 110, qy = 262, qs = 0.82;
    var tongue = [[380, qy - 22], [388, qy + 20], [372, 352], [380, 398]];
    var band = [[86, 392], [220, 380], [380, 402], [540, 384], [676, 396]];
    // halos first, then ribbon + Qwerty behind the word
    qwerty(g, T, L, 380, qy, qs, { halo: 1 }); ribbon(g, T, L, band, 30, 'halo'); ribbon(g, T, L, tongue, 30, 'halo');
    tail(g, L, 86, 392, 30, -1); tail(g, L, 676, 396, 30, 1); ribbon(g, T, L, band, 30, 'body', !small);
    qwerty(g, T, L, 380, qy, qs); ribbon(g, T, L, tongue, 30, 'body', false);
    if (!small) { bell(g, T, L, 290, qy - 152 * qs - 18, 0.8); chirrup(g, T, L, 292, qy - 152 * qs - 50, 0.9);
      flyLetters(g, T, L, [[560, 150, 'a', -0.2], [600, 104, 'b', 0.15], [592, 190, 'e', 0.1]], 40); }
    word(g, T, L, 380, base, sz);
    if (!small) [[90, 90, 12], [680, 60, 10], [150, 200, 8]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO typonster END
