// 🏷️ LOGO gridrone START — 🛸 Gridrone, drawn in code (gl-r31, from Aowu's picture Drive `Gridrone — logo picture.png` = the style guide only)
// Grid + Drone: Pip (Grandma Mira's drone: a tea-tin body, an old ship compass for a heart, a weather-balloon patch) flies over a round sea chart
// with its grid lines (latitude bands + curved longitudes, gold Equator + Prime meridian), a lighthouse islet + a red X pin, inside a rope ring.
// The O of the word is a compass rose (true North up). kinds main (cover) · wide (title row) · badge (the chart medallion) · one look
GameLogos.add('gridrone', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#173345', rim: '#FFF7E4', teal: ['#7FD3DE', '#2E9AAE', '#1F7A8C', '#145866'], gold: ['#FFE6A6', '#E8B04B', '#B57F22'], paper: ['#FBF0D4', '#E9D3A0'],
    rope: ['#E9C98A', '#B98A45'], sea: ['#58C0CF', '#2A93A8', '#1B6E82'], grid: 'rgba(225,250,255,.35)', metal: ['#E4EAF0', '#A5B2C0', '#6E7C8C'], red: '#E5383B', pink: '#F29AB8' };
  var LOOK = { classic: L0 };
  function wordParts(g, T, L, parts, cx, base, sz, o2) {
    o2 = o2 || {}; var sp = sz * (o2.sp || 0.02);
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * sz; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1), x = cx - W / 2, at = [];
    parts.forEach(function (p, i) { at.push(x + ws[i] / 2); x += ws[i] + sp; });
    function opt(halo) { var q = { spacing: sp, dark: L.dark, ring: L.gold[1], outline: sz * 0.22, depth: sz * 0.08, face: function () { return [0, L.teal[0], 0.5, L.teal[1], 1, L.teal[3]]; } };
      if (halo) { q.dark = L.rim; q.ring = null; q.outline = sz * 0.36; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(true)); else if (p.halo) p.halo(at[i], base); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt()); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(), 0.55); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base); });
    return { x0: cx - W / 2, x1: cx + W / 2, at: at };
  }
  function rose(g, T, L, x, y, r, n) {   // compass rose: 4 long + 4 short points, red North
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    for (var i = 0; i < 8; i++) { var a = i * TAU / 8 - Math.PI / 2, R = i % 2 ? r * 0.55 : r, w = i % 2 ? r * 0.12 : r * 0.18;
      [[1, i % 2 ? L.teal[2] : L.dark], [-1, i % 2 ? L.teal[0] : (i === 0 ? L.red : L.gold[1])]].forEach(function (h) {
        g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + h[0] * Math.PI / 2) * w, Math.sin(a + h[0] * Math.PI / 2) * w); g.closePath();
        g.fillStyle = i === 0 && h[0] === 1 ? '#9E1F22' : h[1]; g.fill(); g.lineWidth = Math.max(0.8, r * 0.025); g.strokeStyle = L.dark; g.stroke(); }); }
    g.beginPath(); g.arc(0, 0, r * 0.1, 0, TAU); g.fillStyle = L.gold[0]; g.fill(); g.stroke();
    if (n) { g.fillStyle = L.dark; g.font = '700 ' + (r * 0.32) + 'px ' + T.FONT; g.textAlign = 'center'; g.fillText('N', 0, -r * 1.02); }
    g.restore(); }
  // the O: a compass in a brass ring
  function compassO(g, T, L, x, base, s, halo) {
    var r = s * 0.37, cy = base - r;
    if (halo) { g.beginPath(); g.arc(x, cy, r + s * 0.18, 0, TAU); g.fillStyle = L.rim; g.fill(); return; }
    g.beginPath(); g.arc(x, cy, r + s * 0.1, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, cy, r + s * 0.05, 0, TAU); g.fillStyle = T.lin(g, x - r, cy - r, x + r, cy + r, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
    g.beginPath(); g.arc(x, cy, r * 0.9, 0, TAU); g.fillStyle = L.paper[0]; g.fill(); g.lineWidth = s * 0.015; g.strokeStyle = L.dark; g.stroke();
    rose(g, T, L, x, cy, r * 0.82);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(x - r * 0.4, cy - r * 0.45, r * 0.25, r * 0.12, -0.7, 0, TAU); g.fill();
  }
  // Pip the drone (x, y = centre, s = scale: tin 100 wide)
  function pip(g, T, L, x, y, s, tilt, spin) {
    g.save(); g.translate(x, y); g.rotate(tilt || 0); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    var arms = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    function rotor(ax, ay, back) { var hx = ax * 108, hy = ay * 48 - 20;
      g.strokeStyle = L.dark; g.lineWidth = 16; g.beginPath(); g.moveTo(ax * 40, ay * 22); g.lineTo(hx, hy + 14); g.stroke(); g.strokeStyle = L.metal[1]; g.lineWidth = 9; g.stroke();
      T.rr(g, hx - 12, hy, 24, 26, 6); g.fillStyle = L.dark; g.fill(); T.rr(g, hx - 8, hy + 3, 16, 20, 4); g.fillStyle = T.lin(g, hx - 8, 0, hx + 8, 0, [0, L.metal[0], 1, L.metal[2]]); g.fill();
      g.beginPath(); g.ellipse(hx, hy - 2, 52, 12, 0, 0, TAU); g.fillStyle = 'rgba(230,245,255,.38)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(23,51,69,.5)'; g.stroke();
      var a = spin || 0.3; g.save(); g.translate(hx, hy - 2); g.scale(1, 0.24); g.rotate(a + ax);
      g.fillStyle = L.metal[1]; g.strokeStyle = L.dark; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 50, 9, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
      g.beginPath(); g.arc(hx, hy - 2, 6, 0, TAU); g.fillStyle = L.dark; g.fill(); }
    rotor(-1, -1); rotor(1, -1);
    // tin body (a short cylinder seen from the front)
    function tin() { g.beginPath(); g.moveTo(-52, -40); g.lineTo(-50, 44); g.ellipse(0, 44, 50, 14, 0, Math.PI, 0, true); g.lineTo(52, -40); g.ellipse(0, -40, 52, 16, 0, 0, Math.PI, true); g.closePath(); }
    tin(); g.lineWidth = 10; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -52, 0, 52, 0, [0, L.teal[3], 0.25, L.teal[1], 0.55, L.teal[0], 1, L.teal[2]]); g.fill();
    g.beginPath(); g.ellipse(0, -40, 52, 16, 0, 0, TAU); g.fillStyle = T.lin(g, 0, -56, 0, -24, [0, L.teal[0], 1, L.teal[1]]); g.fill(); g.lineWidth = 5; g.strokeStyle = L.dark; g.stroke();
    // gold bands
    [-18, 34].forEach(function (yy) { g.beginPath(); g.ellipse(0, yy, 51, 14, 0, 0.05, Math.PI - 0.05); g.lineWidth = 7; g.strokeStyle = L.dark; g.stroke(); g.lineWidth = 4; g.strokeStyle = L.gold[1]; g.stroke(); });
    // face on the top band
    [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(k * 16, -28, 8, 9.5, 0, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = L.dark; g.stroke();
      g.beginPath(); g.arc(k * 16 + 2, -27, 5, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(k * 16, -29.5, 2, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill();
      g.beginPath(); g.ellipse(k * 30, -20, 6, 3.5, 0, 0, TAU); g.fillStyle = 'rgba(255,120,130,.55)'; g.fill(); });
    g.beginPath(); g.arc(0, -22, 7, 0.15, Math.PI - 0.15); g.fillStyle = '#C8323A'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = L.dark; g.stroke();
    // the compass heart
    g.beginPath(); g.arc(0, 12, 21, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(0, 12, 18, 0, TAU); g.fillStyle = L.gold[1]; g.fill();
    g.beginPath(); g.arc(0, 12, 14, 0, TAU); g.fillStyle = L.paper[0]; g.fill(); rose(g, T, L, 0, 12, 12);
    // the weather-balloon patch
    g.save(); g.translate(36, 4); g.rotate(0.15); g.beginPath(); g.ellipse(0, 0, 7, 8.5, 0, 0, TAU); g.fillStyle = L.pink; g.fill(); g.lineWidth = 2; g.strokeStyle = L.dark; g.stroke();
    g.beginPath(); g.moveTo(-3, 8); g.lineTo(-2, 13); g.lineTo(2, 13); g.lineTo(3, 8); g.stroke(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.4)'; T.rr(g, -40, -14, 8, 44, 4); g.fill();
    rotor(-1, 1); rotor(1, 1);
    g.restore(); }
  function rope(g, T, L, x, y, r, w) {
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.lineWidth = w + 6; g.strokeStyle = L.dark; g.stroke(); g.lineWidth = w; g.strokeStyle = L.rope[0]; g.stroke();
    var n = Math.round(r * TAU / (w * 0.7)); g.strokeStyle = L.rope[1]; g.lineWidth = Math.max(1, w * 0.16); g.lineCap = 'round';
    for (var i = 0; i < n; i++) { var a = i * TAU / n, c = Math.cos(a), s = Math.sin(a), ax = x + c * (r - w * 0.42), ay = y + s * (r - w * 0.42), bx = x + Math.cos(a + 0.6 / (r / w)) * (r + w * 0.42), by = y + Math.sin(a + 0.6 / (r / w)) * (r + w * 0.42);
      g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); }
  }
  function lighthouse(g, T, L, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    g.beginPath(); g.ellipse(0, 4, 30, 10, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
    g.beginPath(); g.ellipse(0, 0, 24, 9, 0, 0, TAU); g.fillStyle = '#6FC25A'; g.fill(); g.lineWidth = 3; g.strokeStyle = L.dark; g.stroke();
    g.beginPath(); g.moveTo(-8, 0); g.lineTo(-5, -38); g.lineTo(5, -38); g.lineTo(8, 0); g.closePath(); g.fillStyle = '#FFFFFF'; g.fill(); g.stroke();
    g.fillStyle = L.red; [[-7.2, -8, 14.4, 7], [-6, -24, 12, 7]].forEach(function (b) { g.fillRect(b[0], b[1], b[2], b[3]); });
    g.beginPath(); g.moveTo(-8, 0); g.lineTo(-5, -38); g.lineTo(5, -38); g.lineTo(8, 0); g.closePath(); g.stroke();
    T.rr(g, -6, -48, 12, 10, 2); g.fillStyle = '#FFE680'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-8, -48); g.lineTo(0, -56); g.lineTo(8, -48); g.closePath(); g.fillStyle = L.red; g.fill(); g.stroke();
    g.restore(); }
  function pinX(g, L, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; g.strokeStyle = L.dark; g.lineWidth = 9; g.beginPath(); g.moveTo(-10, -2); g.lineTo(10, 14); g.moveTo(10, -2); g.lineTo(-10, 14); g.stroke();
    g.strokeStyle = L.red; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.moveTo(0, 2); g.bezierCurveTo(-14, -14, -12, -30, 0, -30); g.bezierCurveTo(12, -30, 14, -14, 0, 2); g.fillStyle = L.red; g.fill(); g.lineWidth = 3; g.strokeStyle = L.dark; g.stroke();
    g.beginPath(); g.arc(0, -19, 4.5, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.restore(); }
  function waves(g, x, y, s) { g.save(); g.strokeStyle = 'rgba(235,252,255,.5)'; g.lineWidth = 2.2 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 12 * s, y); g.quadraticCurveTo(x - 6 * s, y - 5 * s, x, y); g.quadraticCurveTo(x + 6 * s, y - 5 * s, x + 12 * s, y); g.stroke(); g.restore(); }
  // the round sea chart (x, y = centre, r = outer radius of the rope)
  function chart(g, T, L, x, y, r, o) {
    o = o || {}; var rs = r * 0.8;
    if (o.halo) { g.beginPath(); g.arc(x, y, r + 14, 0, TAU); g.fillStyle = L.rim; g.fill(); return; }
    g.beginPath(); g.arc(x, y, r * 0.95, 0, TAU); g.fillStyle = T.lin(g, 0, y - r, 0, y + r, [0, L.paper[0], 1, L.paper[1]]); g.fill();
    g.save(); g.strokeStyle = 'rgba(120,80,30,.55)'; g.lineWidth = Math.max(1, r * 0.012); for (var i = 0; i < 24; i++) { var a = i * TAU / 24; g.beginPath(); g.moveTo(x + Math.cos(a) * rs, y + Math.sin(a) * rs); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.stroke(); } g.restore();
    g.save(); g.beginPath(); g.arc(x, y, rs, 0, TAU); g.clip();
    g.fillStyle = T.rad(g, x - rs * 0.3, y - rs * 0.35, rs * 0.1, rs * 1.3, [0, L.sea[0], 0.6, L.sea[1], 1, L.sea[2]]); g.fillRect(x - rs, y - rs, 2 * rs, 2 * rs);
    g.strokeStyle = L.grid; g.lineWidth = Math.max(1, r * 0.012);
    for (i = -2; i <= 2; i++) { if (!i) continue; var yy = y + i * rs * 0.36; g.beginPath(); g.moveTo(x - rs, yy); g.lineTo(x + rs, yy); g.stroke(); }
    for (i = 1; i <= 3; i++) { [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(x, y, rs * i * 0.3, rs * 1.02, 0, k > 0 ? -Math.PI / 2 : Math.PI / 2, k > 0 ? Math.PI / 2 : Math.PI * 1.5); g.stroke(); }); }
    g.strokeStyle = L.gold[1]; g.lineWidth = Math.max(1.5, r * 0.02); g.beginPath(); g.moveTo(x - rs, y); g.lineTo(x + rs, y); g.moveTo(x, y - rs); g.lineTo(x, y + rs); g.stroke();
    if (!o.small) { [[-0.55, -0.15], [0.3, -0.7], [-0.2, 0.68], [-0.1, -0.62], [0.62, 0.05]].forEach(function (w) { waves(g, x + w[0] * rs, y + w[1] * rs, r / 160); });
      lighthouse(g, T, L, x + rs * 0.5, y + rs * 0.5, r / 170); pinX(g, L, x - rs * 0.56, y + rs * 0.5, r / 170); }
    g.restore();
    g.beginPath(); g.arc(x, y, rs, 0, TAU); g.lineWidth = Math.max(1.5, r * 0.02); g.strokeStyle = L.dark; g.stroke();
    rope(g, T, L, x, y, r * 0.95, r * 0.09);
  }
  function word(g, T, L, cx, base, sz) {
    return wordParts(g, T, L, [{ s: 'GRIDR' }, { w: 0.86, halo: function (x, b) { compassO(g, T, L, x, b, sz, true); }, put: function (x, b) { compassO(g, T, L, x, b, sz); } }, { s: 'NE' }], cx, base, sz, { sp: 0.02 });
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(10,30,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      g.beginPath(); g.arc(200, 200, 186, 0, TAU); g.fillStyle = L.rim; g.fill(); if (big) g.restore();
      chart(g, T, L, 200, 200, 176, { small: !big });
      pip(g, T, L, 200, 204, big ? 1.05 : 1.25, -0.12);
      return;
    }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    if (wide) {
      var w = word(g, T, L, 470, 150, 112);
      pip(g, T, L, 86, 72, 0.5, -0.15);
      if (!small) { g.save(); g.setLineDash([3, 7]); g.strokeStyle = 'rgba(23,51,69,.45)'; g.lineWidth = 3; g.beginPath(); g.moveTo(112, 110); g.quadraticCurveTo(130, 150, 92, 176); g.stroke(); g.restore(); pinX(g, L, 86, 172, 0.7); }
      return;
    }
    chart(g, T, L, 380, 168, 152, { halo: 1 });
    chart(g, T, L, 380, 168, 152, { small: small });
    pip(g, T, L, 372, 164, 0.92, -0.14);
    word(g, T, L, 380, 404, 104);
    if (!small) [[150, 80, 12], [620, 70, 10], [640, 250, 8]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, FIT: { main: [0, 7, 0, 10] }, paint: paint };
})());
// 🏷️ LOGO gridrone END
