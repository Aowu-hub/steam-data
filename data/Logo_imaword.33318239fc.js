// 🏷️ LOGO imaword START — 🖼️ ImaWord: IwLogo (iw-r0) moved word for word from ImaWord.html
// by rounds/gl-r27/gen_imaword_logo.py (gl-r27, 🎴 gr-18) · kinds main · wide · badge · looks classic · night
GameLogos.add('imaword', (function () {
  'use strict';
  var FONT = "'Fredoka', 'Nunito', 'Arial Rounded MT Bold', system-ui, sans-serif";
  var BOX = {main: [100, 64], wide: [100, 31], badge: [40, 40]};
  var LOOK = {   // the logo keeps its own colours in every app look (only the 🎚️ cover look switches the outline glow)
    classic: {dark: '#1D2A5C', glow: 'rgba(255,214,110,.55)', tile: '#FFF3D6', tileEdge: '#E9C98E', tileInk: '#7A4A1E'},
    night:   {dark: '#141C40', glow: 'rgba(255,190,120,.7)',  tile: '#FFF0CC', tileEdge: '#DDB87A', tileInk: '#6E3F16'}
  };
  var WORD = 'IMAWORD', TILES = 'SUNFLOWER';
  // gold → coral down the word, like the picture (I M A gold · W orange · O R D coral)
  var FACE = [['#FFE36A', '#FFB61E'], ['#FFE06A', '#FFAE1F'], ['#FFD45E', '#FFA021'], ['#FFC04E', '#FF8A22'], ['#FFB07A', '#FF7A3A'], ['#FFAE8E', '#FF7550'], ['#FFB39A', '#FF6E5A']];
  var cache = {}, ready = false;

  function rr(g, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  /* ---------- 🖼️ picture painters (unit box: centre 0,0, radius 1) ---------- */
  function face(g, s, cheek){   // a little happy face: eyes · smile · blush
    g.fillStyle = '#4A2A12'; g.beginPath(); g.ellipse(-0.3 * s, -0.08 * s, 0.075 * s, 0.1 * s, 0, 0, 7); g.ellipse(0.3 * s, -0.08 * s, 0.075 * s, 0.1 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.28 * s, -0.12 * s, 0.025 * s, 0, 7); g.arc(0.32 * s, -0.12 * s, 0.025 * s, 0, 7); g.fill();
    g.strokeStyle = '#4A2A12'; g.lineWidth = 0.07 * s; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0.06 * s, 0.2 * s, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
    if(cheek !== false){ g.fillStyle = 'rgba(255,110,110,.45)'; g.beginPath(); g.ellipse(-0.5 * s, 0.14 * s, 0.11 * s, 0.07 * s, 0, 0, 7); g.ellipse(0.5 * s, 0.14 * s, 0.11 * s, 0.07 * s, 0, 0, 7); g.fill(); }
  }
  function sun(g, x, y, r, t){
    g.save(); g.translate(x, y); g.rotate((t || 0) * 0.4);
    g.fillStyle = '#FFB321'; g.strokeStyle = '#E07A10'; g.lineWidth = r * 0.06; g.lineJoin = 'round'; g.beginPath();
    for(var i = 0; i < 24; i++){ var a = i * Math.PI / 12, q = i % 2 ? r * 0.72 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    g.closePath(); g.fill(); g.stroke(); g.rotate(-(t || 0) * 0.4);
    var gr = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.62); gr.addColorStop(0, '#FFF27A'); gr.addColorStop(1, '#FFC92E');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); g.fill(); g.strokeStyle = '#E8951A'; g.lineWidth = r * 0.04; g.stroke();
    face(g, r * 0.55); g.restore();
  }
  function petals(g, r, n, c1, c2, edge){
    for(var i = 0; i < n; i++){ g.save(); g.rotate(i * 2 * Math.PI / n); var gr = g.createLinearGradient(0, -r, 0, -r * 0.3); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr;
      g.strokeStyle = edge; g.lineWidth = r * 0.04; g.beginPath(); g.ellipse(0, -r * 0.62, r * 0.17, r * 0.38, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  }
  function stem(g, r){
    g.strokeStyle = '#3E9B3A'; g.lineWidth = r * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, r * 0.3); g.lineTo(0, r * 1.55); g.stroke();
    g.fillStyle = '#56B947'; g.strokeStyle = '#2E7D2A'; g.lineWidth = r * 0.04;
    [[-1, 1.15], [1, 1.0]].forEach(function(l){ g.save(); g.translate(0, r * l[1]); g.scale(l[0], 1); g.rotate(-0.5); g.beginPath(); g.ellipse(r * 0.32, 0, r * 0.32, r * 0.13, 0, 0, 7); g.fill(); g.stroke(); g.restore(); });
  }
  function sunflower(g, x, y, r, t){   // the MERGE picture: sun-face centre + a ring of golden petals
    g.save(); g.translate(x, y + r * 0.08 * Math.sin((t || 0) * 2)); stem(g, r * 0.62); g.translate(0, -r * 0.22);
    petals(g, r * 0.95, 14, '#FFC62A', '#FFE36A', '#D98A0C'); petals(g, r * 0.8, 14, '#FFB21C', '#FFD54A', '#C9790A');
    var gr = g.createRadialGradient(-r * 0.1, -r * 0.12, r * 0.04, 0, 0, r * 0.42); gr.addColorStop(0, '#A9652E'); gr.addColorStop(1, '#6E3B17');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.42, 0, 7); g.fill(); g.strokeStyle = '#4A2410'; g.lineWidth = r * 0.04; g.stroke();
    g.fillStyle = 'rgba(255,220,160,.22)'; for(var i = 0; i < 12; i++){ var a = i * 2.4, d = r * 0.12 * Math.sqrt(i + 1) * 0.75; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.03, 0, 7); g.fill(); }
    g.scale(0.82, 0.82); face(g, r * 0.42); g.restore();
  }
  function flower(g, x, y, r, t){   // a plain pink flower (the "FLOWER" half of SUN + FLOWER)
    g.save(); g.translate(x, y); stem(g, r * 0.62); g.translate(0, -r * 0.22); petals(g, r * 0.8, 6, '#FF86B4', '#FFC2DA', '#D9467E');
    g.fillStyle = '#FFD84A'; g.beginPath(); g.arc(0, 0, r * 0.26, 0, 7); g.fill(); g.strokeStyle = '#D9961A'; g.lineWidth = r * 0.04; g.stroke(); g.restore();
  }
  // a picture card: cream face, rainbow / green edge like the picture, soft shadow; paint(g, r) draws the picture inside
  function card(g, x, y, s, rot, edge, paint, glow){
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    if(glow){ g.shadowColor = glow; g.shadowBlur = s * 0.35; }
    var ge = g.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2); (edge || ['#FF8A5C', '#B06CFF', '#5CC8FF']).forEach(function(c, i, a){ ge.addColorStop(i / (a.length - 1), c); });
    g.fillStyle = ge; rr(g, -s / 2, -s / 2, s, s, s * 0.16); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#FFF8E8'; rr(g, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.11); g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)'; rr(g, -s * 0.38, -s * 0.4, s * 0.76, s * 0.18, s * 0.08); g.fill();
    g.save(); rr(g, -s * 0.42, -s * 0.42, s * 0.84, s * 0.84, s * 0.11); g.clip(); if(paint) paint(g, s * 0.3); g.restore();
    g.restore();
  }
  function plus(g, x, y, s, dark){
    g.save(); g.translate(x, y); g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-s * 0.16, -s / 2); g.lineTo(s * 0.16, -s / 2); g.lineTo(s * 0.16, -s * 0.16); g.lineTo(s / 2, -s * 0.16); g.lineTo(s / 2, s * 0.16); g.lineTo(s * 0.16, s * 0.16);
    g.lineTo(s * 0.16, s / 2); g.lineTo(-s * 0.16, s / 2); g.lineTo(-s * 0.16, s * 0.16); g.lineTo(-s / 2, s * 0.16); g.lineTo(-s / 2, -s * 0.16); g.lineTo(-s * 0.16, -s * 0.16); g.closePath();
    g.strokeStyle = dark; g.lineWidth = s * 0.16; g.stroke(); var gr = g.createLinearGradient(0, -s / 2, 0, s / 2); gr.addColorStop(0, '#FFE680'); gr.addColorStop(1, '#FFAE1F'); g.fillStyle = gr; g.fill(); g.restore();
  }
  function sparkle(g, x, y, r, col){
    g.save(); g.translate(x, y); g.fillStyle = col || '#FFF6C8'; g.beginPath();
    for(var i = 0; i < 8; i++){ var a = i * Math.PI / 4, q = i % 2 ? r * 0.28 : r; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); g.restore();
  }

  /* ---------- 🔤 the bubbly word + the tile row ---------- */
  function word(g, cx, base, size, L, fit){
    g.save(); g.font = '700 ' + size + 'px ' + FONT; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    var ws = [], W = 0, sp = -size * 0.02, i; for(i = 0; i < WORD.length; i++){ ws.push(g.measureText(WORD[i]).width); W += ws[i] + (i ? sp : 0); }
    var sx = fit ? Math.min(1.25, fit / W) : 1; g.translate(cx, base); g.scale(sx, 1);
    var xs = [], x = -W / 2; for(i = 0; i < WORD.length; i++){ xs.push(x); x += ws[i] + sp; }
    var lift = function(j){ return -Math.sin((j + 0.5) / WORD.length * Math.PI) * size * 0.08; };   // a gentle arch like the picture
    var ow = size * 0.26, d = size * 0.1;
    g.strokeStyle = L.dark; g.fillStyle = L.dark; g.lineWidth = ow;   // deep outline + 3D depth
    for(var s = d; s >= 0; s -= Math.max(1, d / 5)) for(i = 0; i < WORD.length; i++){ g.strokeText(WORD[i], xs[i], lift(i) + s); g.fillText(WORD[i], xs[i], lift(i) + s); }
    g.lineWidth = size * 0.07; g.strokeStyle = 'rgba(255,255,255,.18)'; for(i = 0; i < WORD.length; i++) g.strokeText(WORD[i], xs[i], lift(i) - size * 0.02);
    for(i = 0; i < WORD.length; i++){
      var gr = g.createLinearGradient(0, lift(i) - size * 0.75, 0, lift(i)); gr.addColorStop(0, FACE[i][0]); gr.addColorStop(1, FACE[i][1]); g.fillStyle = gr;
      g.fillText(WORD[i], xs[i], lift(i));
      g.save(); g.beginPath(); g.rect(xs[i] - 2, lift(i) - size, ws[i] + 4, size * 0.48); g.clip(); var gl = g.createLinearGradient(0, lift(i) - size * 0.75, 0, lift(i) - size * 0.35); gl.addColorStop(0, 'rgba(255,255,255,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillText(WORD[i], xs[i], lift(i)); g.restore();   // glossy top, fading
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(xs[i] + ws[i] * 0.2, lift(i) - size * 0.6, size * 0.05, size * 0.035, -0.5, 0, 7); g.fill();   // shine dot
    }
    g.restore(); return W * sx;
  }
  // 9 cream tiles in a smile arc; show = how many letters are up (0..9, fractional = the next tile mid-flip) — the play screen / title rows animate it
  function tiles(g, cx, top, w, L, show){
    var n = TILES.length, gap = w * 0.012, tw = (w - gap * (n - 1)) / n, th = tw * 1.08; show = show == null ? n : show;
    g.save(); g.font = '700 ' + (tw * 0.62) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    for(var i = 0; i < n; i++){
      var u = (i + 0.5) / n - 0.5, x = cx - w / 2 + i * (tw + gap), y = top + u * u * th * 1.3, rot = u * 0.22;
      var f = Math.max(0, Math.min(1, show - i)), sy = f > 0 && f < 1 ? Math.abs(Math.cos(f * Math.PI)) : 1, up = f >= 0.5;
      g.save(); g.translate(x + tw / 2, y + th / 2); g.rotate(rot); g.scale(1, Math.max(0.06, sy));
      g.fillStyle = L.dark; rr(g, -tw / 2 - tw * 0.06, -th / 2 - tw * 0.06, tw * 1.12, th * 1.12 + tw * 0.08, tw * 0.2); g.fill();
      g.fillStyle = L.tileEdge; rr(g, -tw / 2, -th / 2 + tw * 0.08, tw, th, tw * 0.16); g.fill();
      var gr = g.createLinearGradient(0, -th / 2, 0, th / 2); gr.addColorStop(0, '#FFFDF4'); gr.addColorStop(1, L.tile); g.fillStyle = gr; rr(g, -tw / 2, -th / 2, tw, th * 0.94, tw * 0.16); g.fill();
      if(up){ g.fillStyle = L.tileInk; g.fillText(TILES[i], 0, -th * 0.02); }
      g.restore();
    }
    g.restore();
  }

  /* ---------- 🖌️ the kinds ---------- */
  function paint(g, kind, px, look, show){
    var L = LOOK[look] || LOOK.classic, b = BOX[kind] || BOX.main, u = px / b[0];
    if(kind === 'badge'){
      var s = 40 * u; card(g, s * 0.36, s * 0.42, s * 0.5, -0.12, null, function(c, r){ sun(c, 0, 0, r * 1.05); });
      card(g, s * 0.64, s * 0.55, s * 0.5, 0.12, ['#7BE06A', '#3FB8E0'], function(c, r){ sunflower(c, 0, r * 0.15, r * 1.05); });
      plus(g, s * 0.5, s * 0.2, s * 0.16, L.dark); return;
    }
    if(kind === 'wide'){
      g.translate(50 * u * 0.05, 0.3 * u); g.scale(0.95, 0.95);   // gl-r38: the tile row was cut at the bottom
      var tw = word(g, 50 * u, 19 * u, 18 * u, L, 66 * u);
      card(g, 8 * u, 13 * u, 13 * u, -0.14, null, function(c, r){ sun(c, 0, 0, r * 1.05); });
      card(g, 92 * u, 13 * u, 13 * u, 0.14, ['#7BE06A', '#3FB8E0'], function(c, r){ sunflower(c, 0, r * 0.15, r * 1.05); });
      tiles(g, 50 * u, 23.5 * u, Math.min(tw * 0.8, 52 * u), L, show); return;
    }
    // main: cards up top, trails into the word, tile row under it
    // glowing trails: each card pours a soft ribbon down into the word (like the picture's light streams)
    [[37, 23, 1], [63, 22.5, -1]].forEach(function(p){ for(var j = 0; j < 3; j++){
      var x0 = (p[0] + (j - 1) * 2.4) * u, y0 = p[1] * u, x1 = (50 + p[2] * (2 - j * 1.6)) * u, y1 = 39 * u, gr = g.createLinearGradient(0, y0, 0, y1);
      gr.addColorStop(0, 'rgba(255,246,214,' + (0.7 - j * 0.15) + ')'); gr.addColorStop(1, 'rgba(255,214,150,0)');
      g.save(); g.strokeStyle = gr; g.lineCap = 'round'; g.shadowColor = 'rgba(255,220,150,.8)'; g.shadowBlur = 3 * u; g.lineWidth = (1.9 - j * 0.45) * u;
      g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + p[2] * 3 * u, y0 + 7 * u, x1 - p[2] * 5 * u, y1 - 9 * u, x1, y1); g.stroke(); g.restore(); } });
    card(g, 37 * u, 14 * u, 19 * u, -0.12, null, function(c, r){ sun(c, 0, 0, r * 1.05); }, 'rgba(255,200,120,.6)');
    card(g, 63 * u, 13.5 * u, 19 * u, 0.1, ['#7BE06A', '#3FB8E0'], function(c, r){ sunflower(c, 0, r * 0.15, r * 1.05); }, 'rgba(160,255,200,.5)');
    plus(g, 50 * u, 12.5 * u, 6.5 * u, L.dark);
    [[24, 30, 1.6], [77, 10, 1.4], [30, 6, 1], [84, 34, 1.2], [14, 44, 1.4], [88, 52, 1], [47, 2.5, 0.9]].forEach(function(p){ sparkle(g, p[0] * u, p[1] * u, p[2] * u); });
    var ww = word(g, 50 * u, 47 * u, 21 * u, L, 84 * u);
    tiles(g, 50 * u, 50.5 * u, Math.min(ww * 0.84, 74 * u), L, show);
  }

  /* 🆕 gl-r27 (🏷️ logo chat): the kit door. GameLogos hands a canvas already sized px × dpr; IwLogo paints a fresh canvas of that size
     (scaled canvas px ÷ CSS px, = IwLogo.pic) with its own maths, then it is copied over. Tiles always all up (show = 9). */
  function kitPaint(g, kind, T, px){
    var look = 'classic'; for(var n in LOOK) if(LOOK[n] === T) look = n;
    var cv = g.canvas, c = document.createElement('canvas'), b = BOX[kind]; c.width = cv.width; c.height = Math.ceil(px * b[1] / b[0] * cv.width / px);   // = IwLogo.pic's size (height rounded up)
    var x = c.getContext('2d'); x.scale(cv.width / px, cv.width / px); paint(x, kind, px, look);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }
  return {BOX: BOX, LOOK: LOOK, paint: function (g, kind, T, px) { kitPaint(g, kind, T, px); }};
})());
// 🏷️ LOGO imaword END
