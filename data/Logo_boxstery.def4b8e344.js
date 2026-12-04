// 🏷️ LOGO boxstery START — 🗝️ Boxstery, drawn in code from Aowu's picture (gl-r29, Drive `Boxstery — logo picture.png` = the style guide only)
// honey wood-gold BOXSTERY on a riveted brass plate, the O = a round brass keyhole lock with teal magic light, a key with a teal tassel,
// gears + little clock dials peeking from behind, teal sparkles. kinds main (cover) · wide (title row) · badge (the keyhole lock, reads at 40 px) · one look
GameLogos.add('boxstery', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#1E1A2E', rim: '#A49CC4', brass: ['#FFF1B8', '#E6B84E', '#A8741E', '#6E4A12'], teal: '#3FF0D8', tealDeep: '#0E6E78', gear: ['#C9A05A', '#7A5A2A'],
    dial: ['#FFF8E6', '#E9DCC0'], tassel: '#2EC9B8', star: ['#7FFFE8', '#FFE7A0', '#FFFFFF'] };
  var LOOK = { classic: L0 };
  var W0 = ['#FFE7A6', '#FFB84A', '#D9761E'];
  var COLS = [W0, W0, W0, W0, W0, W0, W0, W0];
  // gl-r28 word helper: parts = [{s:'TEXT', j0}, {w: width × sz, put(x, base, dy)}] → halos for every text piece first, then the letters, then gloss,
  // then the drawn pieces — no letter's rim ever cuts its neighbour. cols[j] = [top, mid, bottom] per letter (global index). Returns {x0, x1, at[]}.
  function wordParts(g, T, L, parts, cx, base, sz, cols, o2) {
    o2 = o2 || {}; var sp = sz * (o2.sp || 0.01), N = 0; parts.forEach(function (p) { if (p.s) { p.j0 = N; N += p.s.length; } else { p.j0 = N; N += 1; } });
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var ws = parts.map(function (p) { if (!p.s) return p.w * sz; var w = 0; for (var k = 0; k < p.s.length; k++) w += g.measureText(p.s[k]).width + (k ? sp : 0); return w; }); g.restore();
    var W = ws.reduce(function (a, b) { return a + b; }, 0) + sp * (parts.length - 1), x = cx - W / 2, at = [];
    var wave = function (j) { return o2.arch ? -Math.sin((j + 0.5) / N * Math.PI) * sz * o2.arch : 0; };
    parts.forEach(function (p, i) { at.push(x + ws[i] / 2); x += ws[i] + sp; });
    function opt(p, halo) { var j0 = p.j0, q = { clean: o2.clean, spacing: sp, dark: L.dark, outline: sz * 0.2, depth: sz * (o2.depth || 0.1), side: o2.side ? L.side : null, wave: function (j) { return wave(j + j0); },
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
  function rivet(g, T, L, x, y, r) { g.beginPath(); g.arc(x, y, r * 1.3, 0, TAU); g.fillStyle = L.brass[3]; g.fill(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.4, r * 0.1, r * 1.1, [0, L.brass[0], 0.6, L.brass[1], 1, L.brass[2]]); g.fill(); }
  function plate(g, T, L, x, y, w, h) {   // the riveted brass name plate behind the word
    g.save(); T.rr(g, x - 6, y - 6, w + 12, h + 12, 22); g.fillStyle = L.dark; g.fill();
    T.rr(g, x, y, w, h, 18); g.fillStyle = T.lin(g, 0, y, 0, y + h, [0, L.brass[0], 0.25, L.brass[1], 0.8, L.brass[2], 1, L.brass[3]]); g.fill();
    g.save(); T.rr(g, x, y, w, h, 18); g.clip(); var R = T.rng(7); g.fillStyle = 'rgba(110,70,20,.16)'; for (var i = 0; i < 70; i++) { g.beginPath(); g.arc(x + R() * w, y + R() * h, 2 + R() * 6, 0, TAU); g.fill(); }   // hammered dents
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y + 4, w, h * 0.12); g.restore();
    T.rr(g, x + 8, y + 8, w - 16, h - 16, 12); g.lineWidth = 3; g.strokeStyle = 'rgba(120,80,20,.5)'; g.stroke();
    var n = Math.max(3, Math.round(w / 110)); for (var k = 0; k < n; k++) { var rx = x + 24 + k * (w - 48) / (n - 1); rivet(g, T, L, rx, y + 20, 6); rivet(g, T, L, rx, y + h - 20, 6); }
    g.restore();
  }
  function lock(g, T, L, x, y, r, glow) {   // the O: brass ring + teal-lit keyhole
    g.save();
    if (glow) { g.fillStyle = T.rad(g, x, y, r * 0.3, r * 2.2, [0, 'rgba(63,240,216,.45)', 1, 'rgba(63,240,216,0)']); g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(x, y, r * 1.12, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.lin(g, x - r, y - r, x + r, y + r, [0, L.brass[0], 0.45, L.brass[1], 1, L.brass[3]]); g.fill();
    g.beginPath(); g.arc(x, y, r * 0.78, 0, TAU); g.fillStyle = T.lin(g, x + r, y + r, x - r, y - r, [0, L.brass[0], 0.5, L.brass[1], 1, L.brass[2]]); g.fill(); g.lineWidth = r * 0.04; g.strokeStyle = L.brass[3]; g.stroke();
    for (var i = 0; i < 4; i++) { var a = Math.PI / 4 + i * Math.PI / 2; rivet(g, T, L, x + Math.cos(a) * r * 0.89, y + Math.sin(a) * r * 0.89, r * 0.055); }
    function hole(k) { g.beginPath(); g.arc(x, y - r * 0.14, r * 0.26 * k, Math.PI * 0.72, Math.PI * 2.28); g.lineTo(x + r * 0.2 * k, y + r * 0.5 * k); g.lineTo(x - r * 0.2 * k, y + r * 0.5 * k); g.closePath(); }
    hole(1.28); g.fillStyle = L.dark; g.fill();
    g.save(); g.shadowColor = L.teal; g.shadowBlur = r * 0.5; hole(1); g.fillStyle = T.rad(g, x, y - r * 0.05, r * 0.02, r * 0.55, [0, '#E8FFFB', 0.35, L.teal, 1, L.tealDeep]); g.fill(); g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - r * 0.45, y - r * 0.5, r * 0.2, r * 0.09, -0.7, 0, TAU); g.fill();
    g.restore();
  }
  function key(g, T, L, x, y, s, rot) {   // a little brass key + teal tassel (x, y = the bow centre)
    g.save(); g.translate(x, y); g.rotate(rot); g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = L.tassel; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(0, s * 0.2); g.quadraticCurveTo(s * 0.12, s * 0.45, s * 0.05, s * 0.6); g.stroke();
    g.fillStyle = L.tassel; g.beginPath(); g.moveTo(-s * 0.06, s * 0.6); g.lineTo(s * 0.16, s * 0.6); g.lineTo(s * 0.24, s * 1.0); g.lineTo(-s * 0.14, s * 1.0); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = s * 0.02; for (var i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-s * 0.02 + i * s * 0.05, s * 0.64); g.lineTo(-s * 0.08 + i * s * 0.09, s * 0.98); g.stroke(); }
    function shape() { g.beginPath(); g.arc(0, 0, s * 0.2, 0, TAU); g.moveTo(s * 0.18, -s * 0.04); g.lineTo(s * 0.95, -s * 0.04); g.lineTo(s * 0.95, s * 0.04); g.lineTo(s * 0.18, s * 0.04); g.moveTo(s * 0.72, s * 0.04); g.lineTo(s * 0.72, s * 0.2); g.moveTo(s * 0.86, s * 0.04); g.lineTo(s * 0.86, s * 0.16); }
    shape(); g.strokeStyle = L.dark; g.lineWidth = s * 0.16; g.stroke(); shape(); g.strokeStyle = L.brass[1]; g.lineWidth = s * 0.08; g.stroke();
    g.beginPath(); g.arc(0, 0, s * 0.08, 0, TAU); g.fillStyle = L.dark; g.fill(); g.restore();
  }
  function dial(g, T, L, x, y, r, h) { g.save(); g.beginPath(); g.arc(x, y, r * 1.14, 0, TAU); g.fillStyle = L.dark; g.fill(); g.beginPath(); g.arc(x, y, r * 1.06, 0, TAU); g.fillStyle = L.brass[1]; g.fill();
    g.beginPath(); g.arc(x, y, r * 0.9, 0, TAU); g.fillStyle = T.rad(g, x, y, r * 0.1, r, [0, L.dial[0], 1, L.dial[1]]); g.fill();
    g.strokeStyle = L.dark; g.lineCap = 'round'; g.lineWidth = r * 0.05; for (var i = 0; i < 12; i++) { var a = i * TAU / 12; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.lineTo(x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82); g.stroke(); }
    g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(h) * r * 0.45, y + Math.sin(h) * r * 0.45); g.moveTo(x, y); g.lineTo(x + Math.cos(h * 2.3) * r * 0.65, y + Math.sin(h * 2.3) * r * 0.65); g.stroke(); g.restore(); }
  function motes(g, T, L, cx, cy, rx, ry, n, seed) { var R = T.rng(seed); g.save(); for (var i = 0; i < n; i++) { var a = R() * TAU, d = 0.55 + R() * 0.5; g.globalAlpha = 0.4 + R() * 0.5; g.fillStyle = R() < 0.7 ? L.teal : L.brass[0]; g.beginPath(); g.arc(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, 1 + R() * 2.4, 0, TAU); g.fill(); } g.restore(); }
  function word(g, T, L, cx, base, sz) {
    var r = sz * 0.42, at = null;
    var res = wordParts(g, T, L, [{ s: 'B' }, { w: 0.92, put: function (x, bs, dy) { at = { x: x, y: bs + dy - sz * 0.36 }; } }, { s: 'XSTERY' }], cx, base, sz, COLS, { depth: 0.1, arch: 0.03, clean: true });
    lock(g, T, L, at.x, at.y, r, true); res.lock = at; res.r = r; return res;
  }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      g.save(); if (px >= 110) { g.shadowColor = 'rgba(63,240,216,.45)'; g.shadowBlur = 30; } T.rr(g, 30, 30, 340, 340, 84); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#2C2A44', 1, '#141226']); g.fill(); g.restore();
      T.rr(g, 30, 30, 340, 340, 84); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke(); T.rr(g, 44, 44, 312, 312, 72); g.lineWidth = 6; g.strokeStyle = L.brass[1]; g.stroke();
      if (px >= 110) { T.gear(g, 312, 96, 46, 10, 0.2, L.gear[0], L.dark, 'rgba(255,255,255,.25)'); motes(g, T, L, 200, 200, 150, 150, 22, 3); }
      lock(g, T, L, 200, 204, px >= 110 ? 120 : 138, px >= 110);
      if (px >= 110) { key(g, T, L, 300, 300, 70, -0.9); T.spark(g, 90, 92, 18, L.star[0], 0.95); }
      return;
    }
    if (kind === 'wide') {
      var w = word(g, T, L, 392, 150, 100); motes(g, T, L, 392, 100, 360, 90, px >= 320 ? 20 : 0, 5);
      if (px >= 320) { key(g, T, L, Math.min(790, w.x1 + 40), 120, 50, 2.4); T.spark(g, 30, 60, 10, L.star[0], 0.9); T.spark(g, w.lock.x + 70, 30, 9, L.star[1], 0.9); }
      return;
    }
    var small = px < 260, base = 280, sz = 118;
    g.save(); g.translate(380, 225); g.scale(1, 0.6); g.fillStyle = T.rad(g, 0, 0, 20, 340, [0, 'rgba(63,240,216,.16)', 0.6, 'rgba(255,190,80,.07)', 1, 'rgba(0,0,0,0)']); g.fillRect(-340, -340, 680, 680); g.restore();
    if (!small) { T.gear(g, 300, 108, 40, 10, 0.3, L.gear[1], L.dark); T.gear(g, 460, 112, 34, 9, 0.1, L.gear[1], L.dark); dial(g, T, L, 382, 100, 38, -1.1);
      T.gear(g, 270, 352, 30, 8, 0.4, L.gear[1], L.dark); T.gear(g, 470, 350, 36, 10, 0.2, L.gear[1], L.dark); dial(g, T, L, 370, 352, 34, 0.9); }
    plate(g, T, L, 140, 150, 480, 184);
    motes(g, T, L, 380, 225, 330, 170, small ? 0 : 46, 11);
    var m = word(g, T, L, 380, base, sz);
    key(g, T, L, Math.min(724, m.x1 + 34), 330, 62, 2.35);
    if (!small) [[156, 130, 12, 0], [620, 120, 11, 1], [110, 330, 9, 0], [650, 380, 9, 2], [560, 84, 8, 0]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], L.star[p[3]], 0.95); });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO boxstery END
