// 🏷️ LOGO dashboree START — 🎉 Dashboree, drawn in code from Aowu's picture (gl-r30, Drive `Dashboree — logo picture.png` = the style guide only)
// bubbly glossy DASH (party pink) BOREE (splash blue), a glowing dotted party path looping round the word past little stations (🌧️ rain cloud ·
// 🌋 lava tile · 📦 box tower · 🎵 beat pad), tiny runners dashing along it, a 🥇 medal + whistle at the finish, confetti + streamers.
// kinds main (cover) · wide (title row) · badge (the gold medal on the path loop, reads at 40 px) · one look (classic)
GameLogos.add('dashboree', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#18205A', rim: '#BFE6FF', path: '#7FD0FF', dot: '#FFF4C8', gold: ['#FFF3A0', '#FFC93A', '#D98A14'], ribbon: ['#FF6FAE', '#4FB8FF'],
    cloud: ['#C9D3E6', '#7C8AA8'], rain: '#7FD8FF', lava: ['#FFE07A', '#FF7A2A', '#C8321A'], box: ['#FF6FAE', '#FFC93A', '#4FB8FF', '#7ED957'], beat: ['#C9A2FF', '#8A5CF0'],
    skin: ['#F6D2B0', '#D9A57A', '#A8714A', '#6E4A30'], shirt: ['#FF6FAE', '#FFC93A', '#4FB8FF', '#7ED957'], conf: ['#FF6FAE', '#FFC93A', '#4FB8FF', '#7ED957', '#C9A2FF'] };
  var LOOK = { classic: L0 };
  var P = ['#FFD6EA', '#FF7AB8', '#E83E8C'], B = ['#D6F4FF', '#5CC8F2', '#1E86D8'];
  var COLS = [P, P, P, P, B, B, B, B, B];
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
  // the party path: a rounded loop round the word (cx, cy, rx, ry) — a soft glow band + cream dots
  function loop(g, T, L, cx, cy, rx, ry, k) {
    function shape() { g.beginPath(); g.ellipse(cx, cy, rx, ry, -0.06, 0, TAU); }
    g.save(); shape(); g.strokeStyle = 'rgba(80,170,255,.25)'; g.lineWidth = 18 * k; g.shadowColor = L.path; g.shadowBlur = 16 * k; g.stroke(); g.shadowBlur = 0;
    shape(); g.strokeStyle = 'rgba(120,200,255,.55)'; g.lineWidth = 7 * k; g.stroke();
    var n = Math.round((rx + ry) * 0.16); g.fillStyle = L.dot; for (var i = 0; i < n; i++) { var a = i * TAU / n, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry; var c = Math.cos(-0.06), s = Math.sin(-0.06), dx = x - cx, dy = y - cy; g.beginPath(); g.arc(cx + dx * c - dy * s, cy + dx * s + dy * c, 2.6 * k, 0, TAU); g.fill(); }
    g.restore();
  }
  function onLoop(cx, cy, rx, ry, a) { var x = Math.cos(a) * rx, y = Math.sin(a) * ry, c = Math.cos(-0.06), s = Math.sin(-0.06); return { x: cx + x * c - y * s, y: cy + x * s + y * c }; }
  function cloud(g, T, L, x, y, s) { g.save(); g.fillStyle = L.dark; [[0, 0, 0.5], [-0.42, 0.1, 0.36], [0.42, 0.12, 0.34]].forEach(function (c) { g.beginPath(); g.arc(x + c[0] * s, y + c[1] * s, c[2] * s + s * 0.08, 0, TAU); g.fill(); });
    g.fillStyle = T.lin(g, 0, y - s * 0.5, 0, y + s * 0.4, [0, L.cloud[0], 1, L.cloud[1]]); [[0, 0, 0.5], [-0.42, 0.1, 0.36], [0.42, 0.12, 0.34]].forEach(function (c) { g.beginPath(); g.arc(x + c[0] * s, y + c[1] * s, c[2] * s, 0, TAU); g.fill(); });
    g.strokeStyle = L.rain; g.lineWidth = s * 0.07; g.lineCap = 'round'; for (var i = 0; i < 4; i++) { var rx = x - s * 0.45 + i * s * 0.3; g.beginPath(); g.moveTo(rx, y + s * 0.5); g.lineTo(rx - s * 0.08, y + s * 0.78); g.stroke(); } g.restore(); }
  function lava(g, T, L, x, y, s) { g.save(); g.translate(x, y); g.transform(1, 0, -0.35, 0.6, 0, 0);
    T.rr(g, -s * 0.55, -s * 0.55, s * 1.1, s * 1.1, s * 0.14); g.fillStyle = L.dark; g.fill(); T.rr(g, -s * 0.48, -s * 0.48, s * 0.96, s * 0.96, s * 0.1); g.fillStyle = T.rad(g, 0, 0, s * 0.05, s * 0.7, [0, L.lava[0], 0.5, L.lava[1], 1, L.lava[2]]); g.fill();
    g.fillStyle = 'rgba(140,20,10,.55)'; [[-0.2, -0.15, 0.14], [0.22, 0.1, 0.12], [-0.05, 0.25, 0.1], [0.2, -0.25, 0.08]].forEach(function (b) { g.beginPath(); g.arc(b[0] * s, b[1] * s, b[2] * s, 0, TAU); g.fill(); }); g.restore();
  }
  function boxes(g, T, L, x, y, s) { [[-0.5, 0, 0], [0.5, 0, 1], [0, -1, 2], [1.3, 0.05, 3]].forEach(function (b, i) { if (i === 3 && s < 20) return; var bx = x + b[0] * s, by = y + b[1] * s - s;
    T.rr(g, bx - s * 0.5, by - s * 0.5, s, s, s * 0.14); g.fillStyle = L.dark; g.fill(); T.rr(g, bx - s * 0.42, by - s * 0.42, s * 0.84, s * 0.84, s * 0.1); g.fillStyle = L.box[b[2]]; g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; T.rr(g, bx - s * 0.42, by - s * 0.42, s * 0.84, s * 0.22, s * 0.08); g.fill(); T.star(g, bx, by + s * 0.05, s * 0.22, s * 0.1, 5); g.fillStyle = '#FFF3A0'; g.fill(); }); }
  function beat(g, T, L, x, y, s) { g.save(); g.fillStyle = L.dark; g.beginPath(); g.ellipse(x, y + s * 0.12, s * 0.75, s * 0.3, 0, 0, TAU); g.fill(); g.fillStyle = L.beat[1]; g.beginPath(); g.ellipse(x, y + s * 0.08, s * 0.68, s * 0.24, 0, 0, TAU); g.fill();
    g.fillStyle = L.beat[0]; g.beginPath(); g.ellipse(x, y, s * 0.68, s * 0.24, 0, 0, TAU); g.fill();
    g.fillStyle = '#FFFFFF'; g.strokeStyle = '#FFFFFF'; g.lineWidth = s * 0.08; g.lineCap = 'round'; g.beginPath(); g.ellipse(x - s * 0.15, y - s * 0.2, s * 0.12, s * 0.09, -0.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - s * 0.05, y - s * 0.22); g.lineTo(x - s * 0.05, y - s * 0.72); g.lineTo(x + s * 0.22, y - s * 0.6); g.stroke(); g.restore(); }
  function medal(g, T, L, x, y, r, ribbon) {   // x, y = the disc centre
    g.save(); g.lineJoin = 'round';
    if (ribbon) { [[-1, 0], [1, 1]].forEach(function (q) { g.beginPath(); g.moveTo(x + q[0] * r * 0.15, y - r * 0.7); g.lineTo(x + q[0] * r * 0.85, y - r * 2.1); g.lineTo(x + q[0] * r * 0.35, y - r * 2.1); g.lineTo(x - q[0] * r * 0.25, y - r * 0.8); g.closePath(); g.fillStyle = L.dark; g.lineWidth = r * 0.16; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = L.ribbon[q[1]]; g.fill(); }); }
    g.beginPath(); g.arc(x, y, r * 1.14, 0, TAU); g.fillStyle = L.dark; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.lin(g, x - r, y - r, x + r, y + r, [0, L.gold[0], 0.5, L.gold[1], 1, L.gold[2]]); g.fill();
    g.beginPath(); g.arc(x, y, r * 0.74, 0, TAU); g.lineWidth = r * 0.07; g.strokeStyle = 'rgba(160,90,10,.6)'; g.stroke();
    T.star(g, x, y + r * 0.04, r * 0.5, r * 0.22, 5); g.fillStyle = L.gold[0]; g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = L.gold[2]; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x - r * 0.45, y - r * 0.5, r * 0.2, r * 0.1, -0.7, 0, TAU); g.fill(); g.restore(); }
  function whistle(g, T, L, x, y, s, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round';
    function shape() { g.beginPath(); g.arc(0, 0, s * 0.42, Math.PI * 0.25, Math.PI * 1.75); g.lineTo(s * 0.95, -s * 0.3); g.lineTo(s * 0.95, s * 0.02); g.lineTo(s * 0.3, s * 0.02); g.closePath(); }
    shape(); g.lineWidth = s * 0.16; g.strokeStyle = L.dark; g.stroke(); g.fillStyle = T.lin(g, 0, -s * 0.4, 0, s * 0.4, [0, '#F4F8FC', 1, '#8C99AA']); g.fill();
    g.beginPath(); g.arc(0, 0, s * 0.14, 0, TAU); g.fillStyle = L.dark; g.fill(); g.restore(); }
  // a tiny runner (one piece, flat colours): x, y = feet, s = height, dir ±1, i picks skin + shirt
  function runner(g, T, L, x, y, s, dir, i) {
    g.save(); g.translate(x, y); g.scale(dir * s / 100, s / 100); g.lineCap = 'round'; g.lineJoin = 'round';
    var sk = L.skin[i % 4], sh = L.shirt[i % 4];
    function limbs(col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-4, -40); g.lineTo(-18, -18); g.lineTo(-30, -6); g.moveTo(4, -40); g.lineTo(14, -20); g.lineTo(24, -2); g.moveTo(-2, -66); g.lineTo(-22, -56); g.lineTo(-30, -70); g.moveTo(4, -66); g.lineTo(22, -58); g.lineTo(32, -46); g.stroke(); }
    limbs(L.dark, 15); g.fillStyle = L.dark; g.beginPath(); g.ellipse(0, -55, 15, 21, 0.15, 0, TAU); g.fill(); g.beginPath(); g.arc(4, -88, 17, 0, TAU); g.fill();
    limbs(sk, 8); g.strokeStyle = '#3A4A7A'; g.lineWidth = 9; g.beginPath(); g.moveTo(-4, -40); g.lineTo(-18, -18); g.moveTo(4, -40); g.lineTo(14, -20); g.stroke();
    g.fillStyle = sh; g.beginPath(); g.ellipse(0, -55, 11, 17, 0.15, 0, TAU); g.fill();
    g.fillStyle = sk; g.beginPath(); g.arc(4, -88, 13, 0, TAU); g.fill();
    g.fillStyle = L.skin[3]; g.beginPath(); g.arc(4, -93, 13, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.fillStyle = L.dark; g.beginPath(); g.arc(9, -87, 2, 0, TAU); g.fill(); g.strokeStyle = L.dark; g.lineWidth = 2.4; g.beginPath(); g.arc(9, -82, 4, 0.1, Math.PI * 0.8); g.stroke();
    g.restore();
  }
  function confetti(g, T, L, x0, y0, w, h, n, seed, avoid) { var R = T.rng(seed); g.save(); for (var i = 0; i < n; i++) { var x = x0 + R() * w, y = y0 + R() * h, k = R(), col = L.conf[Math.floor(R() * 5)];
    if (avoid && x > avoid[0] && x < avoid[2] && y > avoid[1] && y < avoid[3]) continue; g.save(); g.translate(x, y); g.rotate(R() * TAU); g.fillStyle = col; g.strokeStyle = col; g.lineCap = 'round';
    if (k < 0.45) g.fillRect(-4, -2, 8, 4); else if (k < 0.7) { g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill(); } else if (k < 0.85) { T.star(g, 0, 0, 5, 2.2, 5); g.fill(); } else { g.lineWidth = 2.6; g.beginPath(); g.moveTo(-9, 0); g.bezierCurveTo(-4, -7, 2, 7, 9, 0); g.stroke(); }
    g.restore(); } g.restore(); }
  function word(g, T, L, cx, base, sz) { return wordParts(g, T, L, [{ s: 'DASH' }, { s: 'BOREE' }], cx, base, sz, COLS, { depth: 0.11, arch: 0.06, sp: 0.02, glow: 'rgba(110,200,255,.55)' }); }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      var big = px >= 110;
      if (big) { g.save(); g.shadowColor = 'rgba(10,10,40,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; }
      g.beginPath(); g.arc(200, 200, 170, 0, TAU); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#FF5DA2', 1, '#39C6E8']); g.fill(); if (big) g.restore();
      g.beginPath(); g.arc(200, 200, 170, 0, TAU); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke();
      if (big) { loop(g, T, L, 200, 214, 130, 120, 1.4); confetti(g, T, L, 60, 50, 280, 290, 26, 4, [120, 120, 280, 330]); }
      medal(g, T, L, 200, big ? 236 : 222, big ? 84 : 104, true);
      if (big) T.spark(g, 300, 104, 20, '#FFFFFF', 0.95);
      return;
    }
    var wide = kind === 'wide', small = px < (wide ? 320 : 260);
    var cx = wide ? 410 : 380, base = wide ? 146 : 268, sz = wide ? 98 : 100;
    var lp = wide ? [410, 104, 384, 80] : [380, 222, 346, 160];
    if (!wide) { g.save(); g.translate(380, 220); g.scale(1, 0.6); g.fillStyle = T.rad(g, 0, 0, 20, 340, [0, 'rgba(255,110,180,.16)', 0.6, 'rgba(80,180,255,.10)', 1, 'rgba(0,0,0,0)']); g.fillRect(-340, -340, 680, 680); g.restore(); }
    if (!small) confetti(g, T, L, 10, 6, wide ? 800 : 740, wide ? 188 : 410, wide ? 40 : 70, 9, wide ? [70, 40, 750, 160] : [60, 150, 700, 300]);
    if (!small || !wide) loop(g, T, L, lp[0], lp[1], lp[2], lp[3], wide ? 0.8 : 1);
    var S = wide ? 0.5 : 1;
    if (!small && !wide) {
      var c = onLoop(lp[0], lp[1], lp[2], lp[3], -2.25); cloud(g, T, L, c.x + 6 * S, c.y - 20 * S, 44 * S);
      var lv = onLoop(lp[0], lp[1], lp[2], lp[3], -2.8); lava(g, T, L, lv.x + 30 * S, lv.y - 4 * S, 44 * S);
      var bx = onLoop(lp[0], lp[1], lp[2], lp[3], 2.3); boxes(g, T, L, bx.x - 6 * S, bx.y + 22 * S, 30 * S);
      var bt = onLoop(lp[0], lp[1], lp[2], lp[3], 0.85); beat(g, T, L, bt.x, bt.y + 10 * S, 52 * S);
      [[-1.75, 1, 0], [-1.25, 1, 1], [1.45, -1, 2], [1.9, -1, 3]].forEach(function (r) { var p = onLoop(lp[0], lp[1], lp[2], lp[3], r[0]); runner(g, T, L, p.x, p.y + 4 * S, 58 * S, r[1], r[2]); });
    }
    word(g, T, L, cx, base, sz);
    var md = onLoop(lp[0], lp[1], lp[2], lp[3], -0.55);
    if (!small || !wide) { medal(g, T, L, md.x + 6 * S, md.y + 4 * S, 30 * S + (wide ? 4 : 0), true); whistle(g, T, L, md.x + 56 * S, md.y + 40 * S, 30 * S, 0.3); }
    if (!small) [[90, 70, 12], [660, 380, 10], [56, 330, 9]].forEach(function (p) { if (!wide) T.spark(g, p[0], p[1], p[2], '#FFFFFF', 0.9); });
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO dashboree END
