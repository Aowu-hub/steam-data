// 🏷️ LOGO closecret START — 🌡️ Closecret, drawn in code from Aowu's picture (gl-r27, Drive `Closecret — logo picture.jpg` = the style guide only)
// CL + a smiling thermometer for the O + SECRET (cold blue → hot red, like the game's hot / cold), 🐶 Sniffy peeking over the word, ? marks + sparkles.
// kinds main (cover) · wide (title row) · badge (the thermometer in a round tile, reads at 40 px) · one look (classic)
GameLogos.add('closecret', (function () {
  var BOX = { main: [760, 430], wide: [820, 200], badge: [400, 400] };
  var TAU = Math.PI * 2;
  var L0 = { dark: '#17193A', rim: '#FFF3E2', ink: '#3A1E12', glass: ['#EAF8FF', '#BFE6FF'], red: ['#FF8A70', '#F23A2E', '#B81E1E'],
    fur: '#F2E3C6', ear: '#B07A45', patch: '#C98A4E', furLine: '#5A3B22', q: ['#7FD8FF', '#FF9A5A', '#FF7A4A'], star: ['#8FF0FF', '#FFE27A', '#FF9A5A'] };
  var LOOK = { classic: L0 };
  // one face per letter: C L blue · S cool lilac · E C R E T warm orange → red (cold → hot)
  var FACE = { C0: ['#C8F2FF', '#6CCBFF', '#2E86EF'], L: ['#C8F2FF', '#62C2FF', '#2F7FE6'], S: ['#E6E2FF', '#9FB6FF', '#6E8CF0'], E0: ['#FFF0A0', '#FFC63A', '#FF9A1E'],
    C1: ['#FFE08A', '#FFAE3A', '#FF861E'], R: ['#FFC68A', '#FF8A3A', '#F26420'], E1: ['#FFB88A', '#FF7440', '#EE4E22'], T: ['#FFA48A', '#FF5A3E', '#DE2E22'] };
  function face(c) { return function () { return [0, c[0], 0.45, c[1], 1, c[2]]; }; }
  // the thermometer = the O: glass tube + red bulb with a happy face, ticks, bubbles (x, base = where an O would sit; s = letter size)
  function thermo(g, T, L, x, base, s, tall) {
    var tw = s * 0.36, top = base - s * (tall ? 1.18 : 0.86), br = s * 0.3, by = base - s * 0.16;
    g.save(); g.lineJoin = 'round';
    function shape(grow) { g.beginPath(); g.moveTo(x - tw / 2 - grow, by - br * 0.6); g.lineTo(x - tw / 2 - grow, top + tw / 2); g.arc(x, top + tw / 2, tw / 2 + grow, Math.PI, 0); g.lineTo(x + tw / 2 + grow, by - br * 0.6); g.arc(x, by, br + grow, -Math.PI / 2 + 0.62, Math.PI * 1.5 - 0.62); g.closePath(); }
    shape(s * 0.16); g.fillStyle = L.rim; g.fill();                            // cream outer rim
    shape(s * 0.09); g.fillStyle = L.dark; g.fill();                           // dark outline
    shape(0); g.fillStyle = T.lin(g, x - tw, 0, x + tw, 0, [0, L.glass[1], 0.5, L.glass[0], 1, L.glass[1]]); g.fill();   // glass
    // mercury column + bulb
    var mt = top + (base - top) * 0.3;
    g.fillStyle = T.lin(g, 0, mt, 0, by, [0, L.red[0], 0.5, L.red[1], 1, L.red[2]]); T.rr(g, x - tw * 0.26, mt, tw * 0.52, by - mt, tw * 0.26); g.fill();
    g.beginPath(); g.arc(x, by, br * 0.86, 0, TAU); g.fillStyle = T.rad(g, x - br * 0.3, by - br * 0.35, br * 0.05, br * 0.9, [0, L.red[0], 0.55, L.red[1], 1, L.red[2]]); g.fill();
    // ticks
    g.strokeStyle = 'rgba(40,60,110,.55)'; g.lineWidth = Math.max(1, s * 0.018); g.lineCap = 'round';
    for (var i = 0; i < 6; i++) { var ty = top + tw * 0.9 + i * (mt - top + (by - br - mt) * 0.6) / 6; g.beginPath(); g.moveTo(x + tw * 0.12, ty); g.lineTo(x + tw * (i % 2 ? 0.3 : 0.42), ty); g.stroke(); }
    // glass shine + bubbles
    g.fillStyle = 'rgba(255,255,255,.75)'; T.rr(g, x - tw * 0.38, top + tw * 0.45, tw * 0.14, (by - top) * 0.5, tw * 0.07); g.fill();
    g.beginPath(); g.ellipse(x - br * 0.42, by - br * 0.42, br * 0.17, br * 0.1, -0.7, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,190,170,.95)'; [[0.05, -0.06, 0.06], [-0.04, -0.12, 0.04], [0.03, -0.18, 0.03]].forEach(function (b) { g.beginPath(); g.arc(x + b[0] * s, mt + b[1] * s + s * 0.12, b[2] * s, 0, TAU); g.fill(); });
    // happy face on the bulb
    g.fillStyle = L.ink; g.beginPath(); g.ellipse(x - br * 0.3, by - br * 0.05, br * 0.09, br * 0.12, 0, 0, TAU); g.ellipse(x + br * 0.3, by - br * 0.05, br * 0.09, br * 0.12, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - br * 0.27, by - br * 0.1, br * 0.035, 0, TAU); g.arc(x + br * 0.33, by - br * 0.1, br * 0.035, 0, TAU); g.fill();
    g.strokeStyle = L.ink; g.lineWidth = br * 0.08; g.beginPath(); g.arc(x, by + br * 0.12, br * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = 'rgba(255,170,190,.6)'; g.beginPath(); g.arc(x - br * 0.5, by + br * 0.16, br * 0.1, 0, TAU); g.arc(x + br * 0.5, by + br * 0.16, br * 0.1, 0, TAU); g.fill();
    g.restore();
    return tw + s * 0.32;   // the width it takes in the word
  }
  // 🐶 Sniffy's head + 2 paws, peeking over the word (Closecret's own puppy colours)
  function sniffy(g, T, L, x, y, s, part) {   // part 'head' (behind the word) · 'paws' (drawn after the word, so they rest on it)
    g.save(); g.translate(x, y); g.lineJoin = 'round'; g.lineWidth = s * 0.05; g.strokeStyle = L.furLine;
    if (part !== 'paws') {
    function ear(sx) { g.save(); g.scale(sx, 1); g.fillStyle = L.ear; g.beginPath(); g.ellipse(-s * 0.46, -s * 0.06, s * 0.2, s * 0.38, 0.42, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    // tail wag behind (right)
    g.save(); g.translate(s * 0.75, -s * 0.05); g.rotate(0.55); g.fillStyle = L.fur; g.beginPath(); g.ellipse(0, -s * 0.24, s * 0.1, s * 0.3, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
    // head
    g.fillStyle = L.fur; g.beginPath(); g.ellipse(0, -s * 0.1, s * 0.5, s * 0.44, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = L.patch; g.beginPath(); g.ellipse(s * 0.2, -s * 0.32, s * 0.18, s * 0.12, 0.3, 0, TAU); g.fill();
    ear(1); ear(-1);
    // tuft
    g.fillStyle = L.fur; g.beginPath(); g.moveTo(-s * 0.12, -s * 0.5); g.quadraticCurveTo(-s * 0.02, -s * 0.72, s * 0.06, -s * 0.52); g.quadraticCurveTo(s * 0.14, -s * 0.68, s * 0.16, -s * 0.48); g.fill(); g.stroke();
    // muzzle + face
    g.fillStyle = '#FFF8EC'; g.beginPath(); g.ellipse(0, s * 0.06, s * 0.24, s * 0.17, 0, 0, TAU); g.fill();
    g.fillStyle = L.ink; g.beginPath(); g.ellipse(-s * 0.18, -s * 0.12, s * 0.06, s * 0.08, 0, 0, TAU); g.ellipse(s * 0.18, -s * 0.12, s * 0.06, s * 0.08, 0, 0, TAU); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-s * 0.16, -s * 0.15, s * 0.022, 0, TAU); g.arc(s * 0.2, -s * 0.15, s * 0.022, 0, TAU); g.fill();
    g.fillStyle = L.ink; g.beginPath(); g.ellipse(0, s * 0.0, s * 0.08, s * 0.055, 0, 0, TAU); g.fill();
    g.strokeStyle = L.ink; g.lineWidth = s * 0.035; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, s * 0.05); g.lineTo(0, s * 0.1); g.arc(-s * 0.06, s * 0.1, s * 0.06, 0, Math.PI * 0.9); g.moveTo(0, s * 0.1); g.arc(s * 0.06, s * 0.1, s * 0.06, Math.PI, Math.PI * 0.1, true); g.stroke();
    g.fillStyle = '#FF7A8A'; g.beginPath(); g.ellipse(0, s * 0.19, s * 0.06, s * 0.07, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,150,150,.45)'; g.beginPath(); g.arc(-s * 0.32, s * 0.04, s * 0.06, 0, TAU); g.arc(s * 0.32, s * 0.04, s * 0.06, 0, TAU); g.fill();
    }
    if (part !== 'head') {   // paws over the letters
    g.strokeStyle = L.furLine; g.lineWidth = s * 0.05; g.fillStyle = L.fur;
    [-0.3, 0.3].forEach(function (px) { g.beginPath(); g.ellipse(px * s, s * 0.36, s * 0.15, s * 0.1, 0, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(px * s - s * 0.04, s * 0.31); g.lineTo(px * s - s * 0.04, s * 0.38); g.moveTo(px * s + s * 0.04, s * 0.31); g.lineTo(px * s + s * 0.04, s * 0.38); g.lineWidth = s * 0.025; g.stroke(); g.lineWidth = s * 0.05; });
    }
    g.restore();
  }
  function qmark(g, T, L, x, y, sz, col, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.font = '700 ' + sz + 'px ' + T.FONT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = sz * 0.22; g.strokeStyle = L.dark; g.strokeText('?', 0, 0); g.fillStyle = col; g.fillText('?', 0, 0); g.restore(); }
  // the whole word: C L [thermo] S E C R E T, centred on cx. Each piece (CL · SECRET) is ONE T.word call, so every rim / outline sits under every
  // face (no letter cuts into its neighbour): pass 1 the cream halos, pass 2 the letters, then the thermometer between them.
  function word(g, T, L, cx, base, sz, tall) {
    var cols = [FACE.C0, FACE.L, FACE.S, FACE.E0, FACE.C1, FACE.R, FACE.E1, FACE.T], sp = sz * 0.01;
    g.save(); g.font = '700 ' + sz + 'px ' + T.FONT; var wid = function (str) { var w = 0; for (var i = 0; i < str.length; i++) w += g.measureText(str[i]).width + (i ? sp : 0); return w; }; var wA = wid('CL'), wB = wid('SECRET'); g.restore();
    var th = sz * 0.36 + sz * 0.3, W = wA + th + wB, xA = cx - W / 2 + wA / 2, thX = cx - W / 2 + wA + th / 2, xB = cx + W / 2 - wB / 2;
    var arc = function (j0) { return function (j) { return -Math.sin((j + j0 + 0.5) / 9 * Math.PI) * sz * 0.06; }; };
    function o(j0) { return { spacing: sp, dark: L.dark, outline: sz * 0.2, depth: sz * 0.09, wave: arc(j0), face: function (j) { var c = cols[j + (j0 ? 2 : 0)]; return [0, c[0], 0.45, c[1], 1, c[2]]; } }; }
    function halo(j0) { var q = o(j0); q.dark = L.rim; q.outline = sz * 0.38; q.face = function () { return [0, L.rim, 1, L.rim]; }; return q; }
    T.word(g, 'CL', xA, base, sz, halo(0)); T.word(g, 'SECRET', xB, base, sz, halo(3));
    var oA = o(0), oB = o(3); T.word(g, 'CL', xA, base, sz, oA); T.word(g, 'SECRET', xB, base, sz, oB);
    T.gloss(g, 'CL', xA, base, sz, oA, 0.55); T.gloss(g, 'SECRET', xB, base, sz, oB, 0.55);
    thermo(g, T, L, thX, base + arc(0)(2), sz, tall);
    return { x0: cx - W / 2, x1: cx + W / 2, thX: thX };
  }
  function paint(g, kind, L, px, T) {
    if (kind === 'badge') {
      var S = 400, c = S / 2;
      g.save(); g.shadowColor = 'rgba(10,10,40,.45)'; g.shadowBlur = 24; g.shadowOffsetY = 8; T.rr(g, 30, 30, 340, 340, 84); g.fillStyle = T.lin(g, 30, 30, 370, 370, [0, '#4FB8FF', 0.5, '#7A7CF0', 1, '#FF6A4A']); g.fill(); g.restore();
      T.rr(g, 30, 30, 340, 340, 84); g.lineWidth = 12; g.strokeStyle = L.dark; g.stroke(); T.rr(g, 44, 44, 312, 312, 72); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke();
      g.fillStyle = T.rad(g, c - 50, c - 70, 10, 230, [0, 'rgba(255,255,255,.35)', 1, 'rgba(255,255,255,0)']); T.rr(g, 30, 30, 340, 340, 84); g.fill();
      thermo(g, T, L, c, 300, 236, false);
      if (px >= 110) { qmark(g, T, L, 304, 110, 74, '#FFE27A', 0.2); T.spark(g, 100, 96, 22, '#FFFFFF', 0.95); T.spark(g, 300, 300, 14, '#FFE27A', 0.9); }
      return;
    }
    if (kind === 'wide') {
      var r = word(g, T, L, 410, 150, 104, false);
      if (px >= 320) { qmark(g, T, L, 30, 66, 46, L.q[0], -0.25); qmark(g, T, L, 792, 60, 46, L.q[2], 0.25); T.spark(g, 26, 150, 10, L.star[0], 0.9); T.spark(g, 798, 150, 10, L.star[1], 0.9); }
      return;
    }
    // main
    g.save(); g.translate(380, 230); g.scale(1, 0.55); g.fillStyle = T.rad(g, 0, 0, 20, 340, [0, 'rgba(120,150,255,.22)', 0.6, 'rgba(255,140,90,.10)', 1, 'rgba(0,0,0,0)']); g.fillRect(-340, -340, 680, 680); g.restore();   // a soft oval glow (never cut by a box)
    var small = px < 260, base = 300;
    sniffy(g, T, L, 462, 168, 112, 'head');
    var w = word(g, T, L, 380, base, 116, true);
    sniffy(g, T, L, 462, 168, 112, 'paws');
    if (!small) {
      qmark(g, T, L, 112, 120, 52, L.q[0], -0.25); qmark(g, T, L, 650, 96, 50, L.q[1], 0.18); qmark(g, T, L, 704, 132, 40, L.q[2], 0.3); qmark(g, T, L, 724, 312, 34, L.q[1], 0.2);
      [[70, 150, 14, 0], [250, 96, 12, 0], [345, 116, 11, 1], [606, 120, 12, 2], [690, 196, 11, 1], [104, 372, 10, 0], [248, 364, 8, 0]].forEach(function (p) { T.spark(g, p[0], p[1], p[2], L.star[p[3]], 0.95); });
    }
  }
  return { BOX: BOX, LOOK: LOOK, paint: paint };
})());
// 🏷️ LOGO closecret END
