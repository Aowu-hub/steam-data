// 🏷️ LOGO pultrick START — 🪝 Pultrick, drawn in code (gl-r33, from Aowu's picture `Pultrick — logo picture.jpg` = the style guide)
// Pulley + trick: plank letters with brass edges hang from ONE rope that runs over a big and a small pulley wheel; the dot of the i is a crane hook
// that really carries its letter; the yellow-cap kid of the cover pulls the free end. Letters are drawn as shapes, no web font needed.
// kinds main (cover) · wide (title row) · badge (the big wheel lifts a P block) · one look
GameLogos.add('pultrick', (function () {
  var BOX = { main: [760, 410], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#3B1D0C', glow: '#FFD978', side: ['#8A4A20', '#5E2E12'], wood: ['#D68B48', '#BE7036', '#A0562A'], steel: ['#5B9AC4', '#3D78A3', '#2C5B80'],
    brass: ['#FFF0B0', '#F2C557', '#C98A2B', '#8E5A18'], rope: ['#EFD39A', '#C99B58', '#7B4F22'], skin: ['#FFD9B8', '#F2B48A'], hair: ['#7A4526', '#5A2F18'],
    cap: ['#FFE07A', '#F5BC35', '#D8921C'], denim: ['#5E93C4', '#3F6F9F', '#2F557E'], shirt: ['#FFFAEC', '#E8DABD'], ink: '#3A2014' };
  var LOOK = { classic: L0 };
  // letters: w = width, H = 130 high, d(g) = outline (evenodd holes), r = rivet spots, b = steel blue face
  var H = 130;
  var GL = {
    P: { w: 82, d: function (g) { g.moveTo(0, 0); g.lineTo(46, 0); g.bezierCurveTo(70, 0, 82, 16, 82, 41); g.bezierCurveTo(82, 66, 70, 83, 46, 83); g.lineTo(30, 83); g.lineTo(30, H); g.lineTo(0, H); g.closePath();
      g.moveTo(30, 27); g.lineTo(30, 56); g.lineTo(42, 56); g.bezierCurveTo(50, 56, 52, 50, 52, 41.5); g.bezierCurveTo(52, 33, 50, 27, 42, 27); g.closePath(); }, r: [[15, 14], [15, 66], [15, 116], [66, 41]] },
    U: { w: 82, b: 1, d: function (g) { g.moveTo(0, 0); g.lineTo(29, 0); g.lineTo(29, 82); g.bezierCurveTo(29, 106, 53, 106, 53, 82); g.lineTo(53, 0); g.lineTo(82, 0); g.lineTo(82, 84); g.bezierCurveTo(82, 116, 66, 132, 41, 132); g.bezierCurveTo(16, 132, 0, 116, 0, 84); g.closePath(); }, r: [[14.5, 14], [67.5, 14], [14.5, 68], [67.5, 68], [41, 116]] },
    L: { w: 66, b: 1, d: function (g) { g.moveTo(0, 0); g.lineTo(30, 0); g.lineTo(30, 100); g.lineTo(66, 100); g.lineTo(66, H); g.lineTo(0, H); g.closePath(); }, r: [[15, 14], [15, 65], [15, 115], [53, 115]] },
    T: { w: 82, d: function (g) { g.moveTo(0, 0); g.lineTo(82, 0); g.lineTo(82, 31); g.lineTo(56, 31); g.lineTo(56, H); g.lineTo(26, H); g.lineTo(26, 31); g.lineTo(0, 31); g.closePath(); }, r: [[13, 15], [69, 15], [41, 66], [41, 116]] },
    R: { w: 84, d: function (g) { g.moveTo(0, 0); g.lineTo(48, 0); g.bezierCurveTo(71, 0, 81, 15, 81, 38); g.bezierCurveTo(81, 56, 74, 68, 62, 74); g.lineTo(86, H); g.lineTo(54, H); g.lineTo(34, 81); g.lineTo(30, 81); g.lineTo(30, H); g.lineTo(0, H); g.closePath();
      g.moveTo(30, 27); g.lineTo(30, 54); g.lineTo(42, 54); g.bezierCurveTo(49, 54, 51, 48, 51, 40.5); g.bezierCurveTo(51, 33, 49, 27, 42, 27); g.closePath(); }, r: [[15, 14], [15, 66], [15, 116], [65, 38], [66, 116]] },
    i: { w: 30, d: function (g) { g.moveTo(0, 50); g.lineTo(30, 50); g.lineTo(30, H); g.lineTo(0, H); g.closePath(); }, r: [[15, 65], [15, 116]] },
    C: { w: 80, b: 1, d: function (g) { g.moveTo(80, 42); g.bezierCurveTo(76, 14, 62, -2, 42, -2); g.bezierCurveTo(14, -2, 0, 26, 0, 65); g.bezierCurveTo(0, 104, 14, 132, 42, 132); g.bezierCurveTo(62, 132, 76, 116, 80, 88); g.lineTo(52, 84); g.bezierCurveTo(50, 98, 47, 102, 42, 102); g.bezierCurveTo(33, 102, 30, 88, 30, 65); g.bezierCurveTo(30, 42, 33, 28, 42, 28); g.bezierCurveTo(47, 28, 50, 32, 52, 46); g.closePath(); }, r: [[14.5, 65], [40, 13], [40, 117], [65, 31], [65, 99]] },
    K: { w: 86, d: function (g) { g.moveTo(0, 0); g.lineTo(30, 0); g.lineTo(30, 44); g.lineTo(52, 0); g.lineTo(86, 0); g.lineTo(57, 60); g.lineTo(89, H); g.lineTo(55, H); g.lineTo(30, 77); g.lineTo(30, H); g.lineTo(0, H); g.closePath(); }, r: [[15, 14], [15, 66], [15, 116], [63, 14], [68, 116]] }
  };
  function at(g, p, fn) { g.save(); g.translate(p.x, p.y); g.rotate(p.a || 0); g.scale(p.k, p.k); g.translate(-GL[p.c].w / 2, 0); fn(GL[p.c]); g.restore(); }
  // where every letter stands: cx = middle, top = top line, k = scale, gap, arch = the middle rides higher, fan = the ends lean out
  function layout(cx, top, k, v, gap, arch, fan) {
    var S = 'PULTRiCK'.split(''), KERN = [0, 0, -15, 0, 7, 7, 0, 0], W = S.reduce(function (a, c, i) { return a + GL[c].w + KERN[i]; }, 0) * k + gap * 7, x = cx - W / 2;
    return S.map(function (c, i) { var w = GL[c].w * k, m = x + w / 2, u = (m - cx) / (W / 2); x += w + gap + KERN[i] * k; return { c: c, x: m, y: top + arch * u * u, k: k, v: v, a: fan * u }; });
  }
  function spot(p, x, y) { var dx = (x - GL[p.c].w / 2) * p.k, dy = y * p.k * (p.v || 1), c = Math.cos(p.a || 0), s = Math.sin(p.a || 0); return [p.x + dx * c - dy * s, p.y + dx * s + dy * c]; }   // a letter point → logo point
  function rivet(g, T, L, x, y, r) { g.beginPath(); g.arc(x, y, r * 1.35, 0, TAU); g.fillStyle = 'rgba(50,22,6,.6)'; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.4, 0, r * 1.2, [0, '#FFFBE0', 0.4, L.brass[1], 1, L.brass[2]]); g.fill(); }
  function letters(g, T, L, ps, small) {
    var dep = small ? 7 : 11, bw = small ? 11 : 12;
    var V = 1;   // V stretches a letter's shape only; edges and rivets keep theirs
    function path(q) { g.save(); g.scale(1, V); g.beginPath(); q.d(g); g.restore(); }
    g.lineJoin = 'round';
    // one glow + one dark rim behind the whole word
    g.save(); g.shadowColor = L.glow; g.shadowBlur = small ? 8 : 13; ps.forEach(function (p) { V = p.v || 1; at(g, p, function (q) { path(q); g.lineWidth = bw + 17; g.strokeStyle = L.glow; g.stroke(); g.translate(dep * 0.55, dep); path(q); g.stroke(); }); }); g.restore();
    ps.forEach(function (p) { V = p.v || 1; at(g, p, function (q) { g.strokeStyle = L.dark; g.lineWidth = bw + 9; for (var s = 0; s <= 1.001; s += 0.25) { g.save(); g.translate(dep * 0.55 * s, dep * s); path(q); g.stroke(); g.restore(); } }); });
    ps.forEach(function (p, i) { V = p.v || 1; at(g, p, function (q) {
      var W = q.w, HH = H * V, col = q.b ? L.steel : L.wood, sd = T.lin(g, 0, 0, 0, HH, [0, L.side[0], 1, L.side[1]]);
      g.strokeStyle = L.dark; g.lineWidth = bw + 7; path(q); g.stroke();
      for (var s = 1; s > 0.05; s -= 0.12) { g.save(); g.translate(dep * 0.55 * s, dep * s); path(q); g.strokeStyle = sd; g.lineWidth = bw + 1; g.stroke(); g.restore(); }   // the plank's side
      g.lineWidth = bw + 3.5; g.strokeStyle = L.dark; path(q); g.stroke();
      g.lineWidth = bw; g.strokeStyle = T.lin(g, 0, -8, W * 0.35, HH + 8, [0, L.brass[0], 0.22, L.brass[1], 0.6, '#E0A83F', 1, L.brass[2]]); g.stroke();
      if (!small) { g.save(); g.translate(-1.2, -1.6); g.lineWidth = bw - 6.5; g.strokeStyle = 'rgba(255,244,190,.55)'; g.stroke(); g.restore(); }
      path(q); g.lineWidth = small ? 3 : 3.4; g.strokeStyle = L.brass[3]; g.stroke();
      g.fillStyle = T.lin(g, 0, 0, W * 0.2, HH, [0, col[0], 0.5, col[1], 1, col[2]]); g.fill('evenodd');
      g.save(); path(q); g.clip('evenodd');
      if (!small) {   // wood grain: long wavy lines + a knot
        var R = T.rng(71 + i * 13); g.lineCap = 'round';
        for (var n = 0; n < W / 6; n++) { var x = n * 6 + R() * 4, b = 3 + R() * 4, y0 = -8 + R() * 30, y1 = HH * (0.6 + R() * 0.5); g.strokeStyle = n % 3 ? (q.b ? 'rgba(18,48,78,.3)' : 'rgba(92,40,12,.32)') : 'rgba(255,236,200,.2)'; g.lineWidth = 1.1 + R() * 1.1; g.beginPath(); g.moveTo(x, y0); g.bezierCurveTo(x + b, y0 + 40, x - b, y0 + 70, x + b * 0.5, y1); g.stroke(); }
        g.strokeStyle = q.b ? 'rgba(18,48,78,.35)' : 'rgba(92,40,12,.36)'; g.lineWidth = 1.2; [[2.4, 4.5], [4.8, 9]].forEach(function (e) { g.beginPath(); g.ellipse(15, HH * (0.72 + R() * 0.1), e[0], e[1], 0.1, 0, TAU); g.stroke(); });
      }
      g.lineWidth = 7; g.strokeStyle = 'rgba(40,16,4,.28)'; g.save(); g.translate(2, 3); path(q); g.stroke(); g.restore();   // the brass edge throws a soft shade on the plank
      g.restore();
      if (!small) q.r.forEach(function (r) { rivet(g, T, L, r[0], r[1] * V, 4.6); });
    }); });
  }
  // twisted rope along a line of points (smooth: list from curve())
  function curve(p, n) { var o = []; n = n || 24; for (var i = 0; i <= n; i++) { var t = i / n, u = 1 - t; o.push(p.length === 6 ? [u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]] : [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]); } return o; }
  function arcPts(x, y, r, a0, a1) { var o = []; for (var i = 0; i <= 20; i++) { var a = a0 + (a1 - a0) * i / 20; o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } return o; }
  function rope(g, L, pts, w, small, flat) {   // flat = no round end where it joins the rope before it
    function line(c, lw) { g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
    g.save(); g.lineCap = flat ? 'butt' : 'round'; g.lineJoin = 'round'; line(L.dark, w + (small ? 5 : 4.5)); line(L.rope[1], w); line(L.rope[0], w * 0.62); g.lineCap = 'round';
    if (!small) { g.strokeStyle = L.rope[2]; g.lineWidth = Math.max(1.2, w * 0.17); var step = w * 0.78, left = step * 0.5;
      for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (!d) continue; dx /= d; dy /= d; var s = left; for (; s < d; s += step) { var x = a[0] + dx * s, y = a[1] + dy * s, h = w * 0.48, f = w * 0.42; g.beginPath(); g.moveTo(x - dx * f - dy * h, y - dy * f + dx * h); g.quadraticCurveTo(x - dx * f * 0.1, y - dy * f * 0.1, x + dx * f + dy * h, y + dy * f - dx * h); g.stroke(); } left = s - d; } }
    g.restore();
  }
  function disc(g, x, y, r, f) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); }
  function wheel(g, T, L, x, y, r, big, small) {
    var o = small ? 3.5 : 3, bz = T.lin(g, x - r, y - r, x + r, y + r, [0, L.brass[0], 0.35, L.brass[1], 0.75, L.brass[2], 1, L.brass[3]]);
    disc(g, x + r * 0.09, y + r * 0.09, r + o, L.dark); disc(g, x + r * 0.09, y + r * 0.09, r - 1, L.brass[3]);   // the back rim
    disc(g, x, y, r + o * 0.7, L.dark); disc(g, x, y, r, bz); disc(g, x, y, r * 0.79, L.dark);
    disc(g, x, y, r * 0.75, T.rad(g, x - r * 0.3, y - r * 0.3, 0, r * 1.1, [0, L.wood[0], 1, L.side[0]]));
    if (big) { for (var i = 0; i < 6; i++) { var a = i * TAU / 6, a0 = a + 0.2, a1 = a + TAU / 6 - 0.2; g.beginPath(); g.arc(x, y, r * 0.66, a0, a1); g.arc(x, y, r * 0.36, a1 - 0.12, a0 + 0.12, true); g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * 0.07; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = '#2A1408'; g.fill(); } }
    else if (!small) { g.strokeStyle = 'rgba(80,34,10,.4)'; g.lineWidth = 1.3; [-0.35, 0, 0.35].forEach(function (k) { var q = Math.sqrt(0.5 - k * k) * r; g.beginPath(); g.moveTo(x - q, y + k * r); g.quadraticCurveTo(x, y + k * r - 3, x + q, y + k * r); g.stroke(); }); }
    g.beginPath(); g.arc(x, y, r * 0.93, Math.PI * 1.02, Math.PI * 1.55); g.lineWidth = r * 0.06; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,235,.85)'; g.stroke();
    var h = big ? 0.27 : 0.36; disc(g, x, y, r * h + 2, L.dark); disc(g, x, y, r * h, bz); disc(g, x, y, r * h * 0.55, L.brass[3]); disc(g, x - 0.5, y - 0.5, r * h * 0.45, T.rad(g, x - r * 0.05, y - r * 0.06, 0, r * 0.14, [0, '#FFFBE0', 1, L.brass[1]]));
  }
  function metal(g, T, L, w, draw, box) {   // a bent brass bar: dark rim, brass, shine
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); draw(g); g.lineWidth = w + 4.5; g.strokeStyle = L.dark; g.stroke(); g.lineWidth = w; g.strokeStyle = T.lin(g, box[0], box[1], box[2], box[3], [0, L.brass[0], 0.4, L.brass[1], 1, L.brass[2]]); g.stroke();
    g.translate(-w * 0.16, -w * 0.18); g.lineWidth = w * 0.24; g.strokeStyle = 'rgba(255,252,225,.85)'; g.stroke(); g.restore(); }
  function ring(g, T, L, x, y, r) { metal(g, T, L, r * 0.55, function (h) { h.arc(x, y, r, 0, TAU); }, [x - r, y - r, x + r, y + r]); }
  function knot(g, L, x, y, w) { [-1, 0, 1].forEach(function (k) { g.save(); g.translate(x, y + k * w * 0.5); g.rotate(-0.25); g.beginPath(); g.ellipse(0, 0, w * 0.88, w * 0.42, 0, 0, TAU); g.fillStyle = k < 0 ? L.rope[0] : L.rope[1]; g.fill(); g.lineWidth = Math.max(1.4, w * 0.16); g.strokeStyle = L.dark; g.stroke(); g.restore(); }); }
  function clamp(g, T, L, x, y, s) { T.rr(g, x - 13 * s, y - 11 * s, 26 * s, 22 * s, 4 * s); g.lineWidth = 4.5; g.lineJoin = 'round'; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, y - 11 * s, 0, y + 11 * s, [0, L.brass[0], 0.45, L.brass[1], 1, L.brass[2]]); g.fill(); g.fillStyle = 'rgba(255,255,235,.75)'; T.rr(g, x - 9 * s, y - 7 * s, 18 * s, 3.4 * s, 1.7 * s); g.fill(); }
  // the crane hook (x, y = the eye on top, s: about 60 high): shank, big curve that opens left, sharp tip; its bowl is at y + 47
  function hook(g, T, L, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    function body() { g.beginPath(); g.moveTo(-5, 8); g.lineTo(5, 8); g.bezierCurveTo(5, 16, 9, 19, 15, 25); g.bezierCurveTo(25, 36, 20, 60, -1, 60); g.bezierCurveTo(-17, 60, -25, 49, -23, 34); g.bezierCurveTo(-22, 31, -19, 31, -18, 34); g.bezierCurveTo(-14, 45, -9, 48, -2, 48); g.bezierCurveTo(8, 48, 10, 38, 4, 31); g.bezierCurveTo(-1, 25, -5, 20, -5, 8); g.closePath(); }
    body(); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, -20, 8, 18, 60, [0, L.brass[0], 0.4, L.brass[1], 1, L.brass[2]]); g.fill();
    g.lineCap = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(255,252,225,.9)'; g.beginPath(); g.moveTo(-1.5, 12); g.bezierCurveTo(-1, 20, 4, 24, 8.5, 29); g.moveTo(-19.5, 40); g.bezierCurveTo(-17, 49, -10, 53, -4, 53.5); g.stroke(); g.restore();
    ring(g, T, L, x, y + 3 * s, 7 * s);
  }
  // the kid of the cover: yellow cap, dungarees, yellow boots; leans back on the rope. Origin = ground under the hips, ~190 high; the hands hold (-46, -128) and (-39, -101).
  var HANDS = [[-46, -128], [-39, -101]];
  function kid(g, T, L, x, y, s, ropeIn, small) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round'; var O = small ? 4.5 : 3.2;
    function sh(fn, f) { g.beginPath(); fn(); g.lineWidth = O * 2; g.strokeStyle = L.ink; g.stroke(); g.fillStyle = f; g.fill(); }
    function bar(p, w0, w1, c) { var q = curve(p, 14); function go(e, col) { g.fillStyle = col; q.forEach(function (a, i) { var w = (w0 + (w1 - w0) * i / 14) / 2 + e; g.beginPath(); g.arc(a[0], a[1], w, 0, TAU); g.fill(); }); } go(O, L.ink); go(0, c); }
    function boot(bx, by, a) { g.save(); g.translate(bx, by); g.rotate(a); sh(function () { g.moveTo(-9, -20); g.lineTo(10, -20); g.lineTo(11, 3); g.quadraticCurveTo(11, 6, 8, 6); g.lineTo(-23, 6); g.bezierCurveTo(-30, 4, -26, -9, -12, -9); g.closePath(); }, T.lin(g, 0, -20, 0, 6, [0, L.cap[0], 0.6, L.cap[1], 1, L.cap[2]])); g.lineWidth = 2.4; g.strokeStyle = L.cap[2]; g.beginPath(); g.moveTo(-8, -15); g.lineTo(9, -15); g.stroke(); g.restore(); }
    // far arm (upper hand), far leg
    bar([4, -98, -20, -96, -43, -125], 15, 11, L.skin[1]); bar([6, -98, -6, -95, -17, -102], 20, 18, L.shirt[1]);
    boot(33, -7, -0.05); bar([10, -54, 30, -44, 33, -26], 27, 21, L.denim[2]);
    // near leg braced forward
    boot(-34, -8, 0.22); bar([-2, -54, -24, -48, -31, -28], 28, 22, L.denim[1]);
    // body: shirt, then dungarees with bib
    sh(function () { g.moveTo(-14, -98); g.bezierCurveTo(-8, -112, 22, -112, 28, -96); g.bezierCurveTo(32, -78, 26, -58, 22, -48); g.quadraticCurveTo(4, -40, -14, -48); g.bezierCurveTo(-18, -62, -18, -84, -14, -98); g.closePath(); }, T.lin(g, 0, -110, 0, -46, [0, L.shirt[0], 1, L.shirt[1]]));
    g.beginPath(); g.moveTo(-12, -90); g.lineTo(13, -90); g.quadraticCurveTo(16, -74, 28, -70); g.lineTo(22, -46); g.quadraticCurveTo(4, -38, -14, -46); g.quadraticCurveTo(-18, -68, -12, -90); g.closePath(); g.fillStyle = T.lin(g, 0, -90, 0, -42, [0, L.denim[0], 1, L.denim[1]]); g.fill(); g.lineWidth = 2; g.strokeStyle = L.denim[2]; g.stroke();
    g.beginPath(); g.moveTo(9, -88); g.quadraticCurveTo(16, -98, 20, -106); g.lineWidth = 7; g.strokeStyle = L.denim[1]; g.stroke(); disc(g, 9, -85, 3.4, L.brass[1]);
    if (!small) { T.rr(g, -9, -76, 15, 12, 3); g.lineWidth = 2; g.strokeStyle = L.denim[2]; g.stroke(); }
    // head
    var hx = 10, hy = -142; g.save(); g.translate(hx, hy); g.rotate(0.12);
    sh(function () { g.moveTo(-14, 26); g.bezierCurveTo(4, 40, 38, 30, 39, 4); g.bezierCurveTo(42, -18, 24, -34, 4, -34); g.lineTo(-20, -26); g.closePath(); }, T.lin(g, 0, -30, 0, 32, [0, L.hair[0], 1, L.hair[1]]));   // back hair
    sh(function () { g.moveTo(-32, 0); g.bezierCurveTo(-36, 20, -20, 33, -2, 32); g.bezierCurveTo(16, 31, 25, 18, 25, 0); g.bezierCurveTo(24, -20, 10, -28, -4, -28); g.bezierCurveTo(-20, -28, -30, -16, -32, 0); g.closePath(); }, T.rad(g, -8, -4, 6, 40, [0, L.skin[0], 1, L.skin[1]]));
    sh(function () { g.ellipse(25, 6, 6.5, 8.5, 0.1, 0, TAU); }, L.skin[1]); g.beginPath(); g.arc(25, 6, 3, -1.2, 1.8); g.lineWidth = 1.8; g.strokeStyle = '#B8714A'; g.stroke();
    [-20, 3].forEach(function (e, i) { g.beginPath(); g.ellipse(e, 0, small ? 5 : 4.6, small ? 7.5 : 7, 0, 0, TAU); g.fillStyle = L.ink; g.fill(); disc(g, e - 1.6, -2.8, 2.1, '#FFFFFF'); disc(g, e + 1.4, 2.6, 1, 'rgba(255,255,255,.8)'); g.beginPath(); g.moveTo(e - 6, -12 + i); g.quadraticCurveTo(e, -16, e + 6, -12 + i * 0.5); g.lineWidth = 2.8; g.strokeStyle = L.hair[1]; g.stroke(); });
    [-25, 12].forEach(function (e) { g.beginPath(); g.ellipse(e, 11, 5.5, 3.6, 0, 0, TAU); g.fillStyle = 'rgba(240,110,90,.45)'; g.fill(); });
    g.beginPath(); g.arc(-12, 6, 2.6, 0.3, 2.6); g.lineWidth = 2; g.strokeStyle = '#B8714A'; g.stroke();
    g.beginPath(); g.moveTo(-20, 13); g.quadraticCurveTo(-8, 15, 5, 11); g.bezierCurveTo(4, 25, -14, 30, -20, 13); g.closePath(); g.fillStyle = '#7C241C'; g.fill(); g.save(); g.clip(); g.beginPath(); g.ellipse(-7, 25, 8, 5, 0, 0, TAU); g.fillStyle = '#F0786A'; g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(-20, 12); g.quadraticCurveTo(-8, 15, 5, 10); g.lineTo(4, 14.5); g.quadraticCurveTo(-8, 19, -19, 16.5); g.fill(); g.restore(); g.lineWidth = 2; g.strokeStyle = L.ink; g.stroke();
    // fringe + side lock, cap
    g.beginPath(); g.moveTo(-32, -4); g.quadraticCurveTo(-29, -13, -22, -18); g.quadraticCurveTo(-18, -12, -20, -9); g.quadraticCurveTo(-10, -14, -8, -19); g.quadraticCurveTo(-2, -14, 0, -10); g.quadraticCurveTo(8, -14, 10, -19); g.quadraticCurveTo(17, -10, 19, 3); g.quadraticCurveTo(28, -4, 29, -16); g.lineTo(10, -30); g.lineTo(-24, -26); g.closePath(); g.fillStyle = L.hair[0]; g.fill();
    var cp = T.lin(g, -20, -52, 20, -12, [0, L.cap[0], 0.55, L.cap[1], 1, L.cap[2]]);
    sh(function () { g.moveTo(-29, -20); g.bezierCurveTo(-28, -48, -6, -58, 12, -53); g.bezierCurveTo(34, -48, 43, -28, 39, -10); g.bezierCurveTo(22, -21, -6, -26, -29, -20); g.closePath(); }, cp);
    g.lineWidth = 2; g.strokeStyle = L.cap[2]; g.beginPath(); g.moveTo(6, -54); g.quadraticCurveTo(-8, -42, -9, -25); g.moveTo(8, -54); g.quadraticCurveTo(22, -40, 22, -20); g.stroke(); disc(g, 7, -54, 4, L.ink); disc(g, 7, -54, 2.6, L.cap[1]);
    sh(function () { g.moveTo(-28, -23); g.bezierCurveTo(-42, -27, -54, -24, -55, -18); g.bezierCurveTo(-46, -13, -24, -16, -4, -23); g.closePath(); }, T.lin(g, 0, -27, 0, -13, [0, L.cap[1], 1, L.cap[2]]));
    g.beginPath(); g.ellipse(-12, -42, 8, 3.6, -0.7, 0, TAU); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
    g.restore();
    // the rope goes between the arms, near arm + both fists over it
    g.restore(); ropeIn(); g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    function fist(p, a) { g.save(); g.translate(p[0], p[1]); g.rotate(a); sh(function () { T.rr(g, -10, -8.5, 20, 17, 8); }, T.lin(g, 0, -8, 0, 8, [0, L.skin[0], 1, L.skin[1]])); if (!small) { g.lineWidth = 1.6; g.strokeStyle = '#B8714A'; [-3, 2].forEach(function (k) { g.beginPath(); g.moveTo(-8, k); g.lineTo(0, k + 0.5); g.stroke(); }); } g.restore(); }
    fist(HANDS[0], 0.25); bar([19, -92, -6, -76, -34, -98], 16, 12, L.skin[0]); bar([19, -94, 8, -84, -3, -84], 22, 20, L.shirt[0]); fist(HANDS[1], 0.3);
    g.restore();
  }
  function hand(x, y, s, i) { return [x + HANDS[i][0] * s, y + HANDS[i][1] * s]; }
  function tail(L, g, x, y, s, w, small) {   // the free end behind the fists: hangs, swings back, frays
    var b = hand(x, y, s, 1), e = [x - 50 * s, y - 52 * s], p = curve([b[0], b[1], b[0] + 10 * s, b[1] + 22 * s, e[0] + 14 * s, e[1] - 14 * s, e[0], e[1]]);
    g.save(); g.lineCap = 'round'; [[L.dark, 5], [L.rope[0], 2]].forEach(function (c) { [-0.5, 0, 0.5].forEach(function (k) { g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[0] - 7 * s + k * 9 * s, e[1] + 9 * s + k * 5 * s); g.lineWidth = c[1]; g.strokeStyle = c[0]; g.stroke(); }); }); g.restore();
    rope(g, L, p, w, small);
  }
  // the whole rig: letters ps, big wheel A [x, y, r], small wheel B, kid K [x, y, s], w = rope width
  function rig(g, T, L, ps, A, B, K, w, small) {
    var P = ps[0], Lt = ps[2], I = ps[5], Kt = ps[7];
    var eP = spot(P, 24, -7), eL = spot(Lt, 15, -7), eI = spot(I, 15, 50), eK = spot(Kt, 15, -7), rr = 7 * Math.max(0.8, P.k), cs = w / 9.5;
    A = [eP[0] + A[2] + w * 0.2, A[1], A[2]]; B = [eK[0], B[1], B[2]];   // both wheels stand right over what they carry
    var y0 = A[1] - A[2] - w * 0.2, y1 = B[1] - B[2] - w * 0.2, x0 = A[0], x1 = B[0], sag = w * 0.9;
    function over(x) { var t = (x - x0) / (x1 - x0); return y0 + (y1 - y0) * t + 4 * sag * t * (1 - t); }
    // K hangs from the small wheel's own axle strap
    metal(g, T, L, w * 0.8, function (h) { h.moveTo(B[0], B[1]); h.lineTo(eK[0], eK[1] - rr * 1.2); }, [B[0] - 8, 0, B[0] + 8, 0]);
    ring(g, T, L, eP[0], eP[1], rr); ring(g, T, L, eL[0], eL[1], rr); ring(g, T, L, eK[0], eK[1], rr);
    // hangers
    rope(g, L, [[eL[0], over(eL[0])], [eL[0], eL[1] - rr]], w * 0.92, small); if (!small) knot(g, L, eL[0], eL[1] - rr - w * 0.7, w);
    var hs = Math.max(0.7, P.k) * (small ? 1.12 : 1.05), ir = rr * 1.25, hy; eI = [eI[0], eI[1] - 6 * P.k - ir]; hy = eI[1] - 55 * hs; ring(g, T, L, eI[0], eI[1], ir);
    rope(g, L, [[eI[0] + 2 * hs, over(eI[0])], [eI[0] + 2 * hs, hy]], w * 0.92, small);
    // the one rope: P → up → over the big wheel → over the small wheel → down to the kid
    wheel(g, T, L, A[0], A[1], A[2], true, small); wheel(g, T, L, B[0], B[1], B[2], false, small);
    var h0 = hand(K[0], K[1], K[2], 0), h1 = hand(K[0], K[1], K[2], 1), span = []; for (var i = 0; i <= 30; i++) { var x = x0 + (x1 - x0) * i / 30; span.push([x, over(x)]); }
    var out = Math.atan2(h0[1] - B[1], h0[0] - B[0]) - Math.acos(Math.min(1, B[2] / Math.hypot(h0[0] - B[0], h0[1] - B[1])));
    var main = [[eP[0], eP[1] - rr]].concat(arcPts(A[0], A[1], A[2] + w * 0.2, Math.PI, Math.PI * 1.5), span, arcPts(B[0], B[1], B[2] + w * 0.2, -Math.PI / 2, out));
    rope(g, L, main, w, small, true); if (!small) knot(g, L, eP[0], eP[1] - rr - w * 0.7, w);
    clamp(g, T, L, eL[0], over(eL[0]), cs); clamp(g, T, L, eI[0], over(eI[0]), cs);
    letters(g, T, L, ps, small);
    // the hook's bowl and the rings sit in front of the letters' glow
    [eP, eL, eK].forEach(function (e) { g.save(); g.beginPath(); g.rect(e[0] - 40, e[1] - rr * 2.2, 80, rr * 2.4); g.clip(); ring(g, T, L, e[0], e[1], rr); g.restore(); });
    ring(g, T, L, eI[0], eI[1], ir); hook(g, T, L, eI[0] + 2 * hs, hy, hs);
    kid(g, T, L, K[0], K[1], K[2], function () { tail(L, g, K[0], K[1], K[2], w, small); rope(g, L, [main[main.length - 1], h0, h1], w, small, true); }, small);
  }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (kind === 'badge') {
      var big = px >= 90;
      if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
      T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.dark; g.fill(); if (big) g.restore();
      T.rr(g, 29, 29, 342, 342, 73); g.fillStyle = T.lin(g, 29, 29, 371, 371, [0, L.brass[0], 0.4, L.brass[1], 1, L.brass[2]]); g.fill();
      T.rr(g, 45, 45, 310, 310, 58); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, 45, 0, 355, [0, '#8FD0E8', 0.6, '#D9EEF0', 1, '#FBE6BC']); g.fill();
      g.save(); T.rr(g, 45, 45, 310, 310, 58); g.clip();
      if (big) { g.fillStyle = T.lin(g, 0, 318, 0, 356, [0, '#C98B4F', 1, '#8E5A2C']); g.fillRect(40, 320, 330, 40); g.fillStyle = L.dark; g.fillRect(40, 317, 330, 4); [100, 160, 220, 280, 330].forEach(function (x) { g.fillRect(x, 320, 2.5, 40); }); }
      var A = big ? [178, 118, 56] : [222, 134, 74], w = big ? 12 : 24, p = big ? { c: 'P', x: A[0] - A[2] + 14, y: 210, k: 0.72 } : { c: 'P', x: 162, y: 208, k: 1.08 }, e = spot(p, big ? 20 : 26, -7);
      metal(g, T, L, w * 0.9, function (h) { h.moveTo(A[0], 30); h.lineTo(A[0], A[1]); }, [A[0] - 8, 0, A[0] + 8, 0]);
      wheel(g, T, L, A[0], A[1], A[2], true, !big); metal(g, T, L, w * 0.9, function (h) { h.moveTo(A[0], 30); h.lineTo(A[0], A[1] - 4); }, [A[0] - 8, 0, A[0] + 8, 0]); disc(g, A[0], A[1], A[2] * 0.2, L.dark); disc(g, A[0], A[1], A[2] * 0.15, L.brass[1]);
      var K = [290, 330, 1.0], end = big ? hand(K[0], K[1], K[2], 0) : [308, 380], R = A[2] + w * 0.15, a = Math.atan2(end[1] - A[1], end[0] - A[0]) - Math.acos(R / Math.hypot(end[0] - A[0], end[1] - A[1]));
      ring(g, T, L, e[0], e[1], big ? 8 : 12);
      var arc = arcPts(A[0], A[1], R, Math.PI, Math.PI * 2 + a); rope(g, L, [[e[0], e[1] - 8]].concat(arc, big ? [] : [end]), w, !big, true);
      letters(g, T, L, [p], !big); ring(g, T, L, e[0], e[1] - (big ? 4 : 6), big ? 8 : 12);
      if (big) kid(g, T, L, K[0], K[1], K[2], function () { tail(L, g, K[0], K[1], K[2], w, false); rope(g, L, [arc[arc.length - 1], end, hand(K[0], K[1], K[2], 1)], w, false, true); }, false);
      g.restore(); return;
    }
    if (kind === 'wide') { rig(g, T, L, layout(350, 77, 0.8, 0.96, 21, 0, 0), [0, 35, 26], [0, 33, 20], [761, 190, 0.83], 7.5, px < 420); return; }
    rig(g, T, L, layout(329, 170, 0.86, 1.36, 14, 24, 0.12), [0, 70, 54], [0, 74, 33], [696, 394, 1.08], 11, px < 300);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO pultrick END
