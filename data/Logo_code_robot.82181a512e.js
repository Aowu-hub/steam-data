// 🏷️ LOGO code-robot START — 🤖 Code the Robot (🎈 mini game), drawn in code (gl-r32, from its game + card scene; Aowu 2026-12-11 22:00 "ok go" → 22:05 "ok" on the gl-r32p look test)
// CODE THE (gold) over ROBOT, the O is the robot's screen face; arrow cards on a dashed path to the star. badge = robot head + star + arrow cards.
// kinds main (cover) · wide (title row) · badge · one look (classic)
GameLogos.add('code-robot', (function () {
  var TAU = Math.PI * 2;
  // gl-r32 word helper: parts = [{s:'TEXT'} | {w: width × sz, halo(x, base), put(x, base)}], cols(j) → [top, mid, bottom] per letter (global index),
  // dy(j) → letter lift; fits inside maxW (size shrinks). Halos for every piece first, then letters, gloss, drawn pieces. Returns {x0, x1, at[], sz}.
  function wordParts(g, T, L, parts, cx, base, sz, cols, o2) {
    o2 = o2 || {}; var N = 0; parts.forEach(function (p) { p.j0 = N; N += p.s ? p.s.length : 1; });
    function measure(z) { var sp = z * (o2.sp || 0.02); g.save(); g.font = '700 ' + z + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * z; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
      return { ws: ws, sp: sp, W: ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1) }; }
    var M = measure(sz); if (o2.maxW && M.W > o2.maxW) { sz = sz * o2.maxW / M.W; M = measure(sz); }
    var x = cx - M.W / 2, at = []; parts.forEach(function (p, i) { at.push(x + M.ws[i] / 2); x += M.ws[i] + M.sp; });
    function opt(p, halo) { var q = { spacing: M.sp, dark: L.dark, outline: sz * 0.19, depth: sz * (o2.depth || 0.08), wave: function (j) { return o2.dy ? o2.dy(j + p.j0) * sz : 0; },
      face: function (j) { var c = cols(j + p.j0); return [0, c[0], 0.5, c[1], 1, c[2]]; } };
      if (halo) { q.dark = L.rim; q.outline = sz * 0.36; q.face = function () { return [0, L.rim, 1, L.rim]; }; } return q; }
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p, true)); else if (p.halo) p.halo(at[i], base, sz); });
    parts.forEach(function (p, i) { if (p.s) T.word(g, p.s, at[i], base, sz, opt(p)); });
    parts.forEach(function (p, i) { if (p.s) T.gloss(g, p.s, at[i], base, sz, opt(p), 0.55); });
    parts.forEach(function (p, i) { if (!p.s) p.put(at[i], base, sz); });
    return { x0: cx - M.W / 2, x1: cx + M.W / 2, at: at, sz: sz };
  }
  function tri(c) { return [T0.shade(c, 0.45), c, T0.shade(c, -0.25)]; }
  var T0 = GameLogos.tools;
  // badge frame: rounded square in the game's two colours, cream rim, dark edge; paint(fn) inside a clip
  function badge(g, T, L, px, inside) { var big = px >= 90;
    if (big) { g.save(); g.shadowColor = 'rgba(20,20,40,.35)'; g.shadowBlur = 20; g.shadowOffsetY = 8; }
    T.rr(g, 24, 24, 352, 352, 78); g.fillStyle = L.rim; g.fill(); if (big) g.restore();
    T.rr(g, 38, 38, 324, 324, 66); g.fillStyle = T.lin(g, 0, 38, 0, 362, [0, L.bg[0], 1, L.bg[1]]); g.fill();
    g.save(); T.rr(g, 38, 38, 324, 324, 66); g.clip(); inside(big); g.restore();
    T.rr(g, 38, 38, 324, 324, 66); g.lineWidth = 6; g.strokeStyle = L.dark; g.stroke(); }
  function blob(g, T, L, x, y, r, col, sh) {   // a soft round shape with dark rim + shine (sh: 'c' circle · 's' square · 't' triangle · 'h' heart · 'p' star)
    function path(k) { g.beginPath(); if (sh === 's') T.rr(g, x - r * k, y - r * k, 2 * r * k, 2 * r * k, r * 0.3 * k); else if (sh === 't') { g.moveTo(x, y - r * 1.1 * k); g.lineTo(x + r * 1.05 * k, y + r * 0.8 * k); g.lineTo(x - r * 1.05 * k, y + r * 0.8 * k); g.closePath(); }
      else if (sh === 'p') T.star(g, x, y + r * 0.08, r * 1.15 * k, r * 0.55 * k, 5); else g.arc(x, y, r * k, 0, TAU); }
    g.save(); g.lineJoin = 'round'; path(1); g.lineWidth = Math.max(2, r * 0.22); g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.35, r * 0.1, r * 1.3, [0, T.shade(col, 0.45), 0.5, col, 1, T.shade(col, -0.2)]); g.fill();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.4, r * 0.22, r * 0.12, -0.6, 0, TAU); g.fill(); g.restore(); }
  function haloShape(g, L, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = L.rim; g.fill(); }
  function sparks(g, T, pts) { pts.forEach(function (p) { T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.95); }); }
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var L0 = { dark: '#2A1F5C', rim: '#F7F4FF', bg: ['#E3DEFF', '#8C7CF0'], card: ['#A99CF8', '#8C7CF0', '#5B4BC4'], path: '#FFC21A', star: ['#FFF3A0', '#FFC21A', '#E09A0A'],
    robot: ['#E9EEF6', '#B8C4D6', '#7F8DA6'], eye: '#3EE6C8', cheek: 'rgba(255,120,150,.6)', letters: ['#B4A8FF', '#8C7CF0', '#5B4BC4'] };
  var LOOK = { classic: L0 };
  // the robot's head as an O: a rounded screen face, antenna, ear bolts
  function head(g, T, L, x, base, s, halo) { var w = s * 0.74, h = s * 0.66, y = base - h; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
    if (halo) { T.rr(g, x - w / 2 - s * 0.18, y - s * 0.32, w + s * 0.36, h + s * 0.46, s * 0.26); g.fillStyle = L.rim; g.fill(); g.restore(); return; }
    g.strokeStyle = L.dark; g.lineWidth = s * 0.07; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - s * 0.16); g.stroke(); g.beginPath(); g.arc(x, y - s * 0.2, s * 0.07, 0, TAU); g.fillStyle = L.path; g.fill(); g.lineWidth = s * 0.03; g.stroke();
    [-1, 1].forEach(function (k) { T.rr(g, x + k * w / 2 - s * 0.07, base - h * 0.62, s * 0.14, h * 0.34, s * 0.05); g.fillStyle = L.dark; g.fill(); });
    T.rr(g, x - w / 2 - s * 0.04, y - s * 0.04, w + s * 0.08, h + s * 0.08, s * 0.2); g.fillStyle = L.dark; g.fill();
    T.rr(g, x - w / 2, y, w, h, s * 0.17); g.fillStyle = T.lin(g, 0, y, 0, base, [0, L.robot[0], 0.6, L.robot[1], 1, L.robot[2]]); g.fill();
    T.rr(g, x - w * 0.36, y + h * 0.18, w * 0.72, h * 0.56, s * 0.1); g.fillStyle = '#20264A'; g.fill();
    [-1, 1].forEach(function (k) { g.beginPath(); g.ellipse(x + k * w * 0.16, y + h * 0.42, s * 0.055, s * 0.075, 0, 0, TAU); g.fillStyle = L.eye; g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(x + k * w * 0.16 - s * 0.015, y + h * 0.38, s * 0.018, 0, TAU); g.fill();
      g.fillStyle = L.cheek; g.beginPath(); g.ellipse(x + k * w * 0.29, y + h * 0.6, s * 0.04, s * 0.022, 0, 0, TAU); g.fill(); });
    g.strokeStyle = L.eye; g.lineWidth = s * 0.03; g.beginPath(); g.arc(x, y + h * 0.54, s * 0.06, 0.3, Math.PI - 0.3); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; T.rr(g, x - w * 0.4, y + h * 0.06, w * 0.3, s * 0.04, s * 0.02); g.fill(); g.restore(); }
  function arrowCard(g, T, L, x, y, s, ang) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; T.rr(g, x - s * 0.62, y - s * 0.62, s * 1.24, s * 1.24, s * 0.3); g.fillStyle = L.rim; g.fill();
    T.rr(g, x - s * 0.5, y - s * 0.5, s, s, s * 0.22); g.fillStyle = L.dark; g.fill(); T.rr(g, x - s * 0.43, y - s * 0.43, s * 0.86, s * 0.86, s * 0.18); g.fillStyle = T.lin(g, 0, y - s * 0.4, 0, y + s * 0.4, [0, L.card[0], 1, L.card[2]]); g.fill();
    g.translate(x, y); g.rotate(ang); g.strokeStyle = '#FFFFFF'; g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(0, s * 0.24); g.lineTo(0, -s * 0.24); g.moveTo(-s * 0.18, -s * 0.06); g.lineTo(0, -s * 0.25); g.lineTo(s * 0.18, -s * 0.06); g.stroke(); g.restore(); }
  function star(g, T, L, x, y, r) { g.save(); g.lineJoin = 'round'; T.star(g, x, y, r * 1.25, r * 0.62, 5); g.fillStyle = L.rim; g.fill(); T.star(g, x, y, r, r * 0.48, 5); g.lineWidth = r * 0.16; g.strokeStyle = L.dark; g.stroke();
    g.fillStyle = T.lin(g, x - r, y - r, x + r, y + r, [0, L.star[0], 0.5, L.star[1], 1, L.star[2]]); g.fill(); g.restore(); }
  function dash(g, L, pts, w) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([w * 1.2, w * 1.4]); g.strokeStyle = L.path; g.lineWidth = w; g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); g.restore(); }
  function col(j) { return tri(L0.letters[1]); }
  function paint(g, kind, L, px, T) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    var oHead = { w: 0.86, halo: function (x, b, z) { head(g, T, L, x, b, z, true); }, put: function (x, b, z) { head(g, T, L, x, b, z); } };
    if (kind === 'badge') { badge(g, T, L, px, function (big) { if (big) dash(g, L, [[120, 320], [210, 320], [210, 250], [300, 250]], 10); head(g, T, L, 170, 250, 230); star(g, T, L, 300, 110, big ? 40 : 52);
      if (big) { arrowCard(g, T, L, 112, 318, 58, Math.PI / 2); arrowCard(g, T, L, 210, 318, 58, 0); arrowCard(g, T, L, 306, 318, 58, Math.PI / 2); } }); return; }
    var wide = kind === 'wide', small = px < (wide ? 360 : 260);
    var cG = function (j) { return tri(j < 7 ? L.letters[0] : L.letters[1]); };
    if (wide) { var w = wordParts(g, T, L, [{ s: 'CODE' }, { w: 0.18, put: function () {} }, { s: 'THE' }, { w: 0.18, put: function () {} }, { s: 'R' }, oHead, { s: 'BOT' }], 400, 150, 118, function (j) { return j < 9 ? tri('#FFC21A') : cG(j); }, { sp: 0.03, maxW: 700 });
      star(g, T, L, w.x1 + 30, 70, 22); return; }
    g.save(); g.translate(380, 230); g.scale(1, 0.62); g.fillStyle = T.rad(g, 0, 0, 20, 360, [0, 'rgba(140,124,240,.22)', 1, 'rgba(140,124,240,0)']); g.fillRect(-380, -380, 760, 760); g.restore();
    if (!small) dash(g, L, [[120, 388], [330, 388], [330, 372], [560, 372], [640, 300], [670, 120]], 9);
    var w2 = wordParts(g, T, L, [{ s: 'CODE' }, { w: 0.18, put: function () {} }, { s: 'THE' }], 340, 150, 108, function () { return tri('#FFC21A'); }, { sp: 0.03, maxW: 520 });
    wordParts(g, T, L, [{ s: 'R' }, oHead, { s: 'BOT' }], 340, 330, 170, cG, { sp: 0.03, maxW: 560 });
    star(g, T, L, 666, 110, 44);
    if (!small) { arrowCard(g, T, L, 150, 392, 48, Math.PI / 2); arrowCard(g, T, L, 250, 392, 48, Math.PI / 2); arrowCard(g, T, L, 350, 392, 48, 0); arrowCard(g, T, L, 450, 392, 48, Math.PI / 2); sparks(g, T, [[716, 60, 12], [610, 60, 8]]); }
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO code-robot END
