// 🏷️ LOGO crackaword START — 🔐 Crackaword, drawn in code from Aowu's picture (gl-r27, Drive `Crackaword — logo picture.jpg` = the style guide only)
// a round steel vault door cracking open (gold light in the crack, dial, bolts, hinge) behind the rainbow CRACKAWORD, flying letter tiles + sparks.
// kinds main (cover) · wide (title row) · badge (the vault door with its glowing crack, reads at 40 px) · one look (classic)
GameLogos.add('crackaword', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#141626', steel: ['#F2F5FA', '#B9C2CF', '#7D8796', '#5A6372'], rim: '#3A4150', gold: ['#FFF8C8', '#FFD45A', '#FF9E1E'], bolt: ['#FFFFFF', '#AEB7C4', '#5C6574'],
    bits: ['#5FD35A', '#FFD23A', '#9AA4B2', '#FF8A3A'] };
  var LOOK = { classic: L0 };
  // the rainbow: C R A C K A W O R D — red · orange · yellow · green · blue · purple
  var RB = [['#FF9A8A', '#F2382E', '#C21E26'], ['#FFB08A', '#FF6A2A', '#E0481A'], ['#FFC98A', '#FF8E1E', '#EE6A12'], ['#FFE48A', '#FFB81E', '#F09412'], ['#FFF39A', '#FFDE2A', '#E8B812'],
    ['#C8F59A', '#6AD43A', '#2E9E26'], ['#A8E0FF', '#3CA8FF', '#1E6EE0'], ['#A8C8FF', '#4A86FF', '#2A56D8'], ['#D8B8FF', '#9A62FF', '#6E36E0'], ['#E8B8FF', '#B45AF2', '#8A2ED0']];
  function bolt(g, T, L, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [0, L.bolt[0], 0.5, L.bolt[1], 1, L.bolt[2]]); g.fill(); g.lineWidth = r * 0.22; g.strokeStyle = 'rgba(30,34,48,.55)'; g.stroke(); }
  function dial(g, T, L, x, y, r) {
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = T.rad(g, x - r * 0.3, y - r * 0.35, r * 0.1, r, [0, L.steel[0], 0.6, L.steel[2], 1, L.steel[3]]); g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = L.rim; g.stroke();
    g.strokeStyle = 'rgba(30,34,48,.7)'; g.lineWidth = r * 0.06; for (var i = 0; i < 24; i++) { var a = i * TAU / 24, q = i % 3 ? 0.78 : 0.66; g.beginPath(); g.moveTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); g.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); g.stroke(); }
    g.beginPath(); g.arc(x, y, r * 0.34, 0, TAU); g.fillStyle = T.lin(g, x, y - r * 0.34, x, y + r * 0.34, [0, L.steel[1], 1, L.steel[3]]); g.fill(); g.stroke();
    g.fillStyle = '#FFD45A'; g.beginPath(); g.moveTo(x, y - r * 0.98); g.lineTo(x - r * 0.08, y - r * 1.16); g.lineTo(x + r * 0.08, y - r * 1.16); g.closePath(); g.fill(); g.restore();
  }
  // the vault door, centre (x, y), radius R: left half on the hinge side stays, the right half swings out a little → a gold crack of light between them
  function vault(g, T, L, x, y, R, gap, gk) {   // gk = how far the light reaches (× R), kept inside the box
    g.save(); gk = gk || 1.3;
    // light pouring out of the crack (behind the door): a warm halo + rays fanning out of the gap
    var cxl = x + gap * 0.5;
    g.fillStyle = T.rad(g, cxl, y, 4, R * gk, [0, 'rgba(255,226,130,.75)', 0.5, 'rgba(255,170,60,.28)', 1, 'rgba(255,150,40,0)']); g.beginPath(); g.arc(cxl, y, R * gk, 0, TAU); g.fill();
    g.save(); g.globalAlpha = 0.5; for (var ri = 0; ri < 9; ri++) { var ra = -Math.PI / 2 + (ri - 4) * 0.16, rb = Math.PI / 2 + (ri - 4) * 0.16;
      [ra, rb].forEach(function (a) { g.fillStyle = T.lin(g, cxl, y, cxl + Math.cos(a) * R * (gk + 0.05), y + Math.sin(a) * R * (gk + 0.05), [0, 'rgba(255,230,150,.9)', 1, 'rgba(255,200,90,0)']); g.beginPath(); g.moveTo(cxl, y); g.arc(cxl, y, R * (gk + 0.05), a - 0.035, a + 0.035); g.closePath(); g.fill(); }); } g.restore();
    // frame ring
    g.beginPath(); g.arc(x, y, R * 1.08, 0, TAU); g.fillStyle = T.lin(g, x - R, y - R, x + R, y + R, [0, L.steel[1], 0.5, L.steel[3], 1, L.steel[2]]); g.fill(); g.lineWidth = R * 0.05; g.strokeStyle = L.dark; g.stroke();
    for (var i = 0; i < 16; i++) { var a = i * TAU / 16 + 0.1; bolt(g, T, L, x + Math.cos(a) * R * 1.0, y + Math.sin(a) * R * 1.0, R * 0.04); }
    // the crack glow inside the frame
    g.save(); g.beginPath(); g.arc(x, y, R * 0.94, 0, TAU); g.clip(); g.fillStyle = T.lin(g, x - R * 0.12, 0, x + gap + R * 0.12, 0, [0, 'rgba(255,190,60,0)', 0.3, L.gold[1], 0.5, '#FFFDF0', 0.7, L.gold[1], 1, 'rgba(255,190,60,0)']); g.fillRect(x - R * 0.12, y - R, gap + R * 0.24, R * 2); g.restore();
    // left half (with the dial)
    function half(sx, dx, w) {
      g.save(); g.beginPath(); g.rect(sx < 0 ? x - R : x + dx, y - R, R, R * 2); g.clip();
      g.beginPath(); g.arc(x + dx, y, R * 0.9, 0, TAU); g.fillStyle = T.lin(g, x - R + dx, y - R, x + R + dx, y + R, [0, L.steel[0], 0.35, L.steel[1], 0.75, L.steel[2], 1, L.steel[3]]); g.fill();
      g.lineWidth = R * 0.04; g.strokeStyle = L.rim; g.stroke();
      g.beginPath(); g.arc(x + dx, y, R * 0.7, 0, TAU); g.lineWidth = R * 0.03; g.strokeStyle = 'rgba(40,46,60,.45)'; g.stroke();
      for (var j = 0; j < 10; j++) { var a = j * TAU / 10; bolt(g, T, L, x + dx + Math.cos(a) * R * 0.8, y + Math.sin(a) * R * 0.8, R * 0.035); }
      g.restore();
    }
    half(-1, 0); dial(g, T, L, x - R * 0.36, y - R * 0.08, R * 0.24);
    bolt(g, T, L, x - R * 0.4, y + R * 0.42, R * 0.1);
    half(1, gap);
    // hinge + locking bars on the right half
    g.fillStyle = T.lin(g, 0, y - R, 0, y + R, [0, L.steel[1], 1, L.steel[3]]);
    [-0.46, 0.46].forEach(function (k) { T.rr(g, x + gap + R * 0.52, y + k * R - R * 0.1, R * 0.36, R * 0.2, R * 0.05); g.fill(); g.lineWidth = R * 0.03; g.strokeStyle = L.dark; g.stroke(); });
    T.rr(g, x + gap + R * 0.3, y - R * 0.22, R * 0.14, R * 0.44, R * 0.05); g.fill(); g.stroke();
    // the zig-zag crack line on the left half's edge
    g.strokeStyle = L.gold[1]; g.lineWidth = R * 0.03; g.lineJoin = 'round'; g.shadowColor = L.gold[0]; g.shadowBlur = R * 0.1; g.beginPath();
    [[0.02, -0.86], [-0.06, -0.5], [0.02, -0.2], [-0.07, 0.15], [0.01, 0.5], [-0.04, 0.86]].forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](x + p[0] * R, y + p[1] * R); }); g.stroke();
    [[-0.9, 0.9], [0.92, 0.7], [-0.75, 0.45], [0.8, 0.5]].forEach(function (p) { T.spark(g, cxl + (p[0] > 0 ? 1 : -1) * R * 0.08, y + p[0] * R, R * 0.09 * p[1], '#FFF2A8', 0.95); });   // sparks out of the crack ends
    g.restore();
  }
  function bits(g, T, L, cx, cy, sx, sy, seed, n) {
    var r = T.rng(seed);
    for (var i = 0; i < n; i++) { var a = r() * TAU, d = 0.75 + r() * 0.35, x = cx + Math.cos(a) * sx * d, y = cy + Math.sin(a) * sy * d, s = 12 + r() * 16;
      g.save(); g.translate(x, y); g.rotate(r() * 1.2 - 0.6);
      if (i % 3 === 2) { T.spark(g, 0, 0, s * 0.8, '#FFE27A', 0.9); g.restore(); continue; }
      T.rr(g, -s / 2, -s / 2, s, s, s * 0.22); g.fillStyle = L.bits[i % 4]; g.fill(); g.lineWidth = s * 0.14; g.strokeStyle = L.dark; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.45)'; T.rr(g, -s * 0.34, -s * 0.36, s * 0.4, s * 0.18, s * 0.08); g.fill(); g.restore(); }
  }
  function word(g, T, L, cx, base, sz, fit) {
    var o = { spacing: sz * 0.005, dark: L.dark, outline: sz * 0.21, depth: sz * 0.1, fit: fit, wave: function (j, n) { return -Math.sin((j + 0.5) / n * Math.PI) * sz * 0.04; },
      face: function (j) { var c = RB[j]; return [0, c[0], 0.45, c[1], 1, c[2]]; } };
    T.word(g, 'CRACKAWORD', cx, base, sz, o); T.gloss(g, 'CRACKAWORD', cx, base, sz, o, 0.5);
  }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      vault(g, T, L, 200, 200, 158, 26, 1.18);
      if (px >= 110) { bits(g, T, L, 210, 200, 186, 186, 7, 6); }
      return;
    }
    if (kind === 'wide') {
      vault(g, T, L, 410, 100, 90, 16, 1.06);
      if (px >= 320) bits(g, T, L, 410, 100, 380, 92, 3, 10);
      word(g, T, L, 410, 140, 104, 760);
      return;
    }
    var small = px < 260;
    if (!small) bits(g, T, L, 380, 215, 300, 170, 11, 18);
    vault(g, T, L, 380, 215, 170, 30);
    word(g, T, L, 380, 262, small ? 120 : 112, 700);
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO crackaword END
