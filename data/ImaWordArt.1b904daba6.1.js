
var IwArt = (function(){
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ez = q => 1 - Math.pow(1 - q, 3), ezIn = q => q * q;
  const FONT = () => (typeof EMOJI_FONT !== 'undefined' ? EMOJI_FONT : '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif');

  /* ---------- 🎯 centred pictures ---------- */
  const PIC = new Map();
  function picSprite(ch, px){
    const q = Math.min(256, Math.max(16, Math.ceil(px / 16) * 16)), key = ch + '|' + q; let c = PIC.get(key);
    if(c) return c;
    if(PIC.size > 300) PIC.clear();
    const S = Math.ceil(q * 1.4); c = document.createElement('canvas'); c.width = c.height = S; c.q = q;
    // a roomy scratch canvas (3 × 2.2 q) catches a glyph that lands far from where the text box says
    const W = q * 3, H = Math.ceil(q * 2.2), sc = document.createElement('canvas'); sc.width = W; sc.height = H;
    const x = sc.getContext('2d', {willReadFrequently: true}); x.font = q + 'px ' + FONT(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(ch, W / 2, H / 2 + q * 0.05);
    let bx = -1, by = -1, bx2 = -1, by2 = -1;
    try { const d = x.getImageData(0, 0, W, H).data;
      for(let yy = 0; yy < H; yy++) for(let xx = 0; xx < W; xx++) if(d[(yy * W + xx) * 4 + 3] > 10){ if(bx < 0 || xx < bx) bx = xx; if(xx > bx2) bx2 = xx; if(by < 0) by = yy; by2 = yy; } } catch(e){ bx = -1; }
    const o = c.getContext('2d');
    if(bx < 0){ o.font = q + 'px ' + FONT(); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(ch, S / 2, S / 2 + q * 0.05); c.box = null; }
    else { const bw = bx2 - bx + 1, bh = by2 - by + 1, f = Math.min(1, (S * 0.98) / Math.max(bw, bh)), dw = bw * f, dh = bh * f;
      o.drawImage(sc, bx, by, bw, bh, (S - dw) / 2, (S - dh) / 2, dw, dh); c.box = {off: [(bx + bx2) / 2 - W / 2, (by + by2) / 2 - H / 2], w: bw, h: bh}; }
    PIC.set(key, c); return c;
  }
  function pic(g, ch, x, y, size, alpha){
    if(!ch || !(size > 0.5)) return;
    const m = g.getTransform ? g.getTransform() : null, sc = m ? Math.hypot(m.a, m.b) || 1 : 1, sp = picSprite(ch, size * sc), d = sp.width * size / sp.q;
    const a0 = g.globalAlpha; if(alpha != null) g.globalAlpha = a0 * alpha; g.drawImage(sp, x - d / 2, y - d / 2, d, d); g.globalAlpha = a0;
  }

  /* ---------- ✏️ iw-r4b: pictures DRAWN in code for words whose emoji is only a stand-in (Aowu's Tell us 2026-11-30: "some need drawing
     of its own") — 🏖️ is a beach, not SAND · 🥤 is a soda, not a CUP. Keyed by the part's WORD (the emoji stays in the data for text
     places: lab tray · journal · review page). Each drawing works in a 100-unit box centred on 0,0 (≈ ±48, the size an emoji fills).
     🧪 look test: SAND + CUP first → Aowu's OK → the other weak pictures (WORK · BLUE · BOARD · GREEN · STICK · NIGHT …). ---------- */
  const INK = '#3B2410';
  function blob(g, pts){ g.beginPath(); g.moveTo(pts[0], pts[1]); for(let i = 2; i < pts.length; i += 6) g.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); g.closePath(); }
  function sand(g){
    // a golden sand pile with a toy spade stuck in it, wind ripples and sparkly grains
    g.lineJoin = g.lineCap = 'round';
    g.save(); g.translate(14, -2); g.rotate(0.32);   // 🪏 the spade handle behind the pile
    g.fillStyle = '#E0483C'; g.strokeStyle = INK; g.lineWidth = 3.2; g.beginPath(); g.roundRect ? g.roundRect(-3.5, -44, 7, 40, 3) : g.rect(-3.5, -44, 7, 40); g.fill(); g.stroke();
    g.fillStyle = '#FFD23F'; g.beginPath(); g.roundRect ? g.roundRect(-9, -50, 18, 9, 4) : g.rect(-9, -50, 18, 9); g.fill(); g.stroke(); g.restore();
    const gr = g.createLinearGradient(0, -22, 0, 40); gr.addColorStop(0, '#FFE39A'); gr.addColorStop(0.55, '#F4C25B'); gr.addColorStop(1, '#D99A35');
    g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 3.6;
    blob(g, [-47, 36, -40, 14, -24, -20, -3, -22, 14, -24, 34, 2, 47, 36]); g.lineTo(-47, 36); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.45)'; blob(g, [-30, 10, -22, -6, -12, -16, -3, -17, -12, -10, -20, 4, -30, 10]); g.fill();   // light on the top
    g.strokeStyle = 'rgba(150,92,24,.55)'; g.lineWidth = 2.6;   // wind ripples
    [[-34, 26, -14, 20, 4, 27], [-8, 12, 10, 6, 26, 13], [8, 30, 24, 24, 38, 30]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
    const dots = [[-26, 18], [-18, 30], [-6, 22], [4, 2], [12, 20], [20, 32], [30, 18], [-36, 32], [-2, 34], [16, 8], [-14, 6], [36, 26]];
    dots.forEach(([x, y], i) => { g.fillStyle = i % 3 ? 'rgba(160,98,26,.7)' : '#FFF6D8'; g.beginPath(); g.arc(x, y, i % 3 ? 1.6 : 2.1, 0, 7); g.fill(); });
    g.save(); g.translate(14, -2); g.rotate(0.32);   // 🪏 the blade, half buried in the sand
    g.fillStyle = '#3FA7E0'; g.strokeStyle = INK; g.lineWidth = 3.2; blob(g, [-11, -5, -12, 8, -6, 15, 0, 17, 6, 15, 12, 8, 11, -5]); g.lineTo(-11, -5); g.fill(); g.stroke(); g.restore();
    g.fillStyle = gr; blob(g, [2, 12, 10, 6, 20, 6, 28, 12, 22, 20, 10, 20, 2, 12]); g.fill();   // sand heaped over the blade
  }
  function cup(g){
    // a plain cup with a handle on its saucer — a CUP, not a soda (🥤) and not tea (🍵 is TEA)
    g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 3.6;
    g.fillStyle = '#B8E2F8'; g.beginPath(); g.ellipse(0, 33, 44, 11, 0, 0, 7); g.fill(); g.stroke();   // saucer
    g.fillStyle = '#E3F4FD'; g.beginPath(); g.ellipse(0, 31, 30, 6.5, 0, 0, 7); g.fill();
    g.fillStyle = '#FFFFFF'; g.lineWidth = 3.6; g.beginPath(); g.ellipse(31, 4, 13, 13, 0, -1.25, 1.25); g.stroke();   // handle (outer)
    g.lineWidth = 7.5; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.ellipse(31, 4, 9.5, 9.5, 0, -1.2, 1.2); g.stroke();
    g.lineWidth = 3.2; g.strokeStyle = INK; g.beginPath(); g.ellipse(31, 4, 6, 6, 0, -1.2, 1.2); g.stroke();
    const gr = g.createLinearGradient(-32, 0, 32, 0); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.7, '#F1F6FA'); gr.addColorStop(1, '#C9D8E4');
    g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = 3.6;   // the cup body: wide rim, rounded bottom
    g.beginPath(); g.moveTo(-33, -22); g.lineTo(33, -22); g.bezierCurveTo(33, 4, 24, 28, 0, 29); g.bezierCurveTo(-24, 28, -33, 4, -33, -22); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3FA7E0'; g.beginPath(); g.moveTo(-32, -8); g.lineTo(32, -8); g.lineTo(31, -1); g.lineTo(-31, -1); g.closePath(); g.fill();   // a blue band
    g.fillStyle = '#FFD23F'; [-18, 0, 18].forEach(x => { g.beginPath(); g.arc(x, -4.5, 2.4, 0, 7); g.fill(); });
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, -22, 33, 8, 0, 0, 7); g.fill(); g.stroke();   // the open rim
    g.fillStyle = '#DCE8F1'; g.beginPath(); g.ellipse(0, -21, 27, 5, 0, 0, 7); g.fill();   // inside: empty
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, -12); g.quadraticCurveTo(-25, 8, -14, 20); g.stroke();   // shine
  }
  const D21 = (function(){
  // ✏️ iw-r5: 21 more drawn pictures (Aowu "go" on the SAND + CUP look test, 2026-12-04 08:06). Same 100-unit box, same ink + style.
  function rr(g, x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function ln(g, pts){ g.beginPath(); g.moveTo(pts[0], pts[1]); for(let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); }
  function lineSet(g, col, w){ g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; }
  function shine(g, x, y, rx, ry, rot){ g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); }
  // 🎨 BLUE / GREEN: a splash of paint in that colour (💙 💚 are hearts, not colours)
  function splat(c1, c2){ return g => {
    const P = [[0, -40], [10, -27], [27, -36], [26, -16], [44, -12], [30, 2], [42, 20], [20, 22], [18, 42], [2, 28], [-14, 44], [-18, 24], [-40, 30], [-30, 10], [-46, -6], [-26, -12], [-30, -34], [-10, -26]];
    const gr = g.createRadialGradient(-8, -10, 4, 0, 0, 48); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    g.fillStyle = gr; lineSet(g, INK, 3.4); g.beginPath();
    P.forEach(([x, y], i) => { const [nx, ny] = P[(i + 1) % P.length], mx = (x + nx) / 2, my = (y + ny) / 2; if(!i) g.moveTo(mx, my); else g.quadraticCurveTo(x, y, mx, my); });
    const [x0, y0] = P[0], [x1, y1] = P[1]; g.quadraticCurveTo(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2); g.closePath(); g.fill(); g.stroke();
    [[38, -32, 5], [-42, -30, 4], [44, 36, 3.5]].forEach(([x, y, r]) => { g.fillStyle = c2; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    shine(g, -12, -14, 11, 6, -0.5); }; }
  // 🪵 BOARD: a flat wooden plank with grain and nails
  function board(g){
    g.save(); g.rotate(-0.18); const gr = g.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, '#E7B370'); gr.addColorStop(1, '#B9783A');
    g.fillStyle = gr; lineSet(g, INK, 3.6); rr(g, -47, -15, 94, 30, 4); g.fill(); g.stroke();
    lineSet(g, 'rgba(110,62,20,.55)', 2); [[-40, -6, -10, -9, 20, -5], [-30, 5, 0, 8, 38, 4]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
    g.beginPath(); g.ellipse(6, -1, 6, 3, 0, 0, 7); g.stroke();
    g.fillStyle = '#8A8F99'; [[-39, -8], [-39, 8], [39, -8], [39, 8]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); });
    g.restore(); }
  // 🌿 STICK: a bare wooden stick from a tree, with one little leaf (🏒 is a hockey stick)
  function stick(g){
    lineSet(g, INK, 13); ln(g, [-40, 38, 38, -36]); g.stroke(); ln(g, [4, 4, 22, 10]); g.stroke();
    lineSet(g, '#9A6232', 8); ln(g, [-40, 38, 38, -36]); g.stroke(); ln(g, [4, 4, 22, 10]); g.stroke();
    lineSet(g, 'rgba(255,220,170,.6)', 2.4); ln(g, [-34, 28, 30, -32]); g.stroke();
    g.fillStyle = '#6CC24A'; lineSet(g, INK, 3); g.beginPath(); g.moveTo(22, 10); g.quadraticCurveTo(38, 0, 44, 16); g.quadraticCurveTo(32, 24, 22, 10); g.fill(); g.stroke();
    g.fillStyle = '#D9A066'; g.beginPath(); g.ellipse(38, -36, 4.5, 4.5, 0, 0, 7); g.fill(); g.stroke(); }
  // 🌙 NIGHT: a dark sky over sleepy hills, a crescent moon and stars (🌃 was a city)
  function night(g){
    const gr = g.createLinearGradient(0, -46, 0, 46); gr.addColorStop(0, '#16134A'); gr.addColorStop(1, '#3A3B8C');
    g.fillStyle = gr; lineSet(g, INK, 3.6); rr(g, -46, -46, 92, 92, 18); g.fill(); g.stroke();
    g.save(); rr(g, -46, -46, 92, 92, 18); g.clip();
    g.fillStyle = '#FFE58A'; g.beginPath(); g.arc(14, -16, 17, 0, 7); g.fill(); g.fillStyle = gr; g.beginPath(); g.arc(22, -22, 15, 0, 7); g.fill();
    g.fillStyle = '#FFF6C8'; [[-28, -28, 3], [-10, -36, 2], [-32, -6, 2.4], [32, 10, 2], [-6, -12, 1.8], [36, -38, 2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    g.fillStyle = '#1B2A5E'; g.beginPath(); g.moveTo(-50, 50); g.quadraticCurveTo(-20, 8, 12, 30); g.quadraticCurveTo(34, 18, 50, 26); g.lineTo(50, 50); g.closePath(); g.fill();
    g.fillStyle = '#FFD76A'; rr(g, -22, 22, 7, 7, 1.5); g.fill();
    g.restore(); }
  // 🏚️ FARM: a red barn with a fence (🚜 was a tractor)
  function farm(g){
    lineSet(g, INK, 3.4); g.fillStyle = '#9ED36A'; g.beginPath(); g.ellipse(0, 40, 48, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#D9443A'; ln(g, [-30, 36, -30, -6, -18, -26, 18, -26, 30, -6, 30, 36]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7A2A22'; ln(g, [-34, -4, -20, -30, 20, -30, 34, -4]); g.stroke();
    g.fillStyle = '#FFFFFF'; rr(g, -12, 8, 24, 28, 2); g.fill(); g.stroke();
    lineSet(g, INK, 2.6); ln(g, [-12, 8, 12, 36]); g.stroke(); ln(g, [12, 8, -12, 36]); g.stroke();
    g.fillStyle = '#FFE08A'; lineSet(g, INK, 3); rr(g, -6, -16, 12, 10, 2); g.fill(); g.stroke();
    g.fillStyle = '#F3E6C8'; lineSet(g, INK, 2.6);
    [-46, -38, 38, 46].forEach(x => { rr(g, x - 2.5, 16, 5, 24, 1.5); g.fill(); g.stroke(); });
    [[-48, -32], [32, 48]].forEach(([a, b]) => { rr(g, a, 22, b - a, 4, 1); g.fill(); g.stroke(); rr(g, a, 31, b - a, 4, 1); g.fill(); g.stroke(); }); }
  // 🧍 BACK: a child seen from behind, an arrow pointing at their back (🔙 was a sign)
  function back(g){
    lineSet(g, INK, 3.4);
    g.fillStyle = '#4FA3E0'; g.beginPath(); g.moveTo(-24, 44); g.quadraticCurveTo(-26, 4, 0, 2); g.quadraticCurveTo(26, 4, 24, 44); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#F2C29A'; rr(g, -5, -6, 10, 10, 3); g.fill(); g.stroke();
    g.fillStyle = '#6B3E1E'; g.beginPath(); g.arc(0, -22, 17, 0, 7); g.fill(); g.stroke();
    lineSet(g, 'rgba(255,255,255,.25)', 2.4); g.beginPath(); g.arc(0, -22, 11, 3.6, 5.2); g.stroke();
    lineSet(g, '#FF5A3C', 5); g.beginPath(); g.moveTo(44, -30); g.quadraticCurveTo(42, 6, 18, 20); g.stroke();
    g.fillStyle = '#FF5A3C'; ln(g, [12, 24, 24, 12, 23, 26]); g.closePath(); g.fill(); }
  // 🌡️ HOT: a thermometer full to the top with heat waves (🌶️ was a chili)
  function hot(g){
    lineSet(g, '#FF7A3C', 3.6); [-30, 30].forEach(x => { g.beginPath(); g.moveTo(x, 22); g.bezierCurveTo(x - 8, 10, x + 8, 0, x, -12); g.bezierCurveTo(x - 8, -24, x + 8, -32, x, -42); g.stroke(); });
    lineSet(g, INK, 3.6); g.fillStyle = '#FFFFFF'; rr(g, -8, -44, 16, 66, 8); g.fill(); g.stroke();
    g.fillStyle = '#F2392E'; g.beginPath(); g.arc(0, 30, 13, 0, 7); g.fill(); g.stroke(); rr(g, -3.5, -38, 7, 62, 3.5); g.fill();
    lineSet(g, INK, 2.2); [-28, -18, -8, 2].forEach(y => { ln(g, [8, y, 3, y]); g.stroke(); });
    shine(g, -4, 26, 3.5, 5, 0); }
  // 💇 HAIR: a long, wavy lock of hair (💇 was a person at the hairdresser)
  function hair(g){
    const gr = g.createLinearGradient(-30, -40, 30, 44); gr.addColorStop(0, '#9A5A2A'); gr.addColorStop(1, '#5A3014');
    g.fillStyle = gr; lineSet(g, INK, 3.4); g.beginPath();
    g.moveTo(-14, -44); g.bezierCurveTo(16, -46, 30, -30, 14, -14); g.bezierCurveTo(0, 0, 30, 10, 18, 28); g.bezierCurveTo(10, 40, -6, 44, -16, 38);
    g.bezierCurveTo(0, 30, -10, 18, -18, 10); g.bezierCurveTo(-30, -4, -12, -12, -16, -22); g.bezierCurveTo(-18, -30, -24, -38, -14, -44); g.closePath(); g.fill(); g.stroke();
    lineSet(g, 'rgba(255,214,160,.65)', 2.4);
    [[-8, -36, 14, -30, 2, -14], [4, -6, 18, 6, 10, 24], [-12, -2, -4, 12, -8, 28]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); }); }
  // 🪵 POST: a wooden post standing in the ground (📮 was a mailbox)
  function post(g){
    lineSet(g, INK, 3.4); g.fillStyle = '#8FCB5E'; g.beginPath(); g.ellipse(0, 40, 34, 8, 0, 0, 7); g.fill(); g.stroke();
    const gr = g.createLinearGradient(-12, 0, 12, 0); gr.addColorStop(0, '#C88A4A'); gr.addColorStop(1, '#8A5526');
    g.fillStyle = gr; ln(g, [-12, 40, -12, -32, 0, -44, 12, -32, 12, 40]); g.closePath(); g.fill(); g.stroke();
    lineSet(g, 'rgba(90,50,18,.6)', 2); ln(g, [-4, -26, -3, 30]); g.stroke(); ln(g, [5, -20, 4, 10]); g.stroke();
    g.fillStyle = '#5FA83A'; [[-22, 38], [-14, 36], [16, 36], [24, 38]].forEach(([x, y]) => { ln(g, [x - 3, y + 3, x, y - 8, x + 3, y + 3]); g.fill(); }); }
  // ☁️ SKY: a bright blue sky with soft clouds and a bird (🌤️ was the weather)
  function sky(g){
    const gr = g.createLinearGradient(0, -46, 0, 46); gr.addColorStop(0, '#3E9BEA'); gr.addColorStop(1, '#BFE6FF');
    g.fillStyle = gr; lineSet(g, INK, 3.6); rr(g, -46, -46, 92, 92, 18); g.fill(); g.stroke();
    g.save(); rr(g, -46, -46, 92, 92, 18); g.clip(); g.fillStyle = '#FFFFFF';
    [[-20, 16, 1], [24, -14, 0.8]].forEach(([x, y, k]) => { [[-12, 2, 10], [0, -5, 13], [13, 2, 10]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * k, y + b * k, r * k, 0, 7); g.fill(); }); rr(g, x - 20 * k, y + 2 * k, 40 * k, 10 * k, 5 * k); g.fill(); });
    lineSet(g, '#22305A', 2.6); g.beginPath(); g.moveTo(-14, -26); g.quadraticCurveTo(-9, -32, -4, -26); g.quadraticCurveTo(1, -32, 6, -26); g.stroke();
    g.restore(); }
  // 🏰 TOWER: a tall round stone tower with a pointed roof (🗼 is one famous tower in Tokyo)
  function tower(g){
    lineSet(g, INK, 3.4); const gr = g.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, '#D8D2C4'); gr.addColorStop(1, '#9C9384');
    g.fillStyle = gr; rr(g, -16, -18, 32, 62, 2); g.fill(); g.stroke();
    g.fillStyle = '#C9C1B0'; ln(g, [-20, -18, -20, -26, -12, -26, -12, -20, -4, -20, -4, -26, 4, -26, 4, -20, 12, -20, 12, -26, 20, -26, 20, -18]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#4F7BD9'; ln(g, [-18, -26, 0, -48, 18, -26]); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#FF5A3C'; ln(g, [0, -48, 0, -56]); g.stroke(); ln(g, [0, -56, 10, -53, 0, -50]); g.fill();
    g.fillStyle = '#3B2A1E'; rr(g, -5, -10, 10, 14, 5); g.fill(); rr(g, -7, 26, 14, 18, 7); g.fill();
    lineSet(g, 'rgba(80,70,60,.45)', 1.8); [[-16, 10, 0, 10], [4, 18, 16, 18], [-16, 32, -8, 32], [6, 2, 16, 2]].forEach(p => { ln(g, p); g.stroke(); }); }
  // 💧 DROP: one drop falling, with a splash where it lands (💧 alone is WATER)
  function drop(g){
    lineSet(g, '#7CC6F2', 3); [[-14, -40, -14, -24], [14, -44, 14, -30]].forEach(p => { ln(g, p); g.stroke(); });
    const gr = g.createLinearGradient(0, -34, 0, 16); gr.addColorStop(0, '#9AD8FF'); gr.addColorStop(1, '#2F86D8');
    g.fillStyle = gr; lineSet(g, INK, 3.4); g.beginPath(); g.moveTo(0, -40); g.bezierCurveTo(8, -22, 20, -10, 20, 2); g.arc(0, 2, 20, 0, Math.PI); g.bezierCurveTo(-20, -10, -8, -22, 0, -40); g.closePath(); g.fill(); g.stroke();
    shine(g, -8, -2, 4, 8, 0.3);
    g.fillStyle = '#BFE6FF'; g.beginPath(); g.ellipse(0, 38, 30, 6, 0, 0, 7); g.fill(); g.stroke();
    lineSet(g, '#2F86D8', 3); [[-30, 30, -36, 22], [30, 30, 36, 22], [-18, 30, -20, 24], [18, 30, 20, 24]].forEach(p => { ln(g, p); g.stroke(); }); }
  // 🂡 CARD: a plain card with a heart (🃏 was a joker)
  function card(g){
    g.save(); g.rotate(-0.12); lineSet(g, INK, 3.6); g.fillStyle = '#FFFFFF'; rr(g, -28, -40, 56, 80, 8); g.fill(); g.stroke();
    g.fillStyle = '#E8F1FB'; rr(g, -22, -34, 44, 68, 5); g.fill();
    g.fillStyle = '#F2392E'; const hrt = (x, y, k) => { g.beginPath(); g.moveTo(x, y + 9 * k); g.bezierCurveTo(x - 16 * k, y - 2 * k, x - 9 * k, y - 14 * k, x, y - 6 * k); g.bezierCurveTo(x + 9 * k, y - 14 * k, x + 16 * k, y - 2 * k, x, y + 9 * k); g.closePath(); g.fill(); };
    hrt(0, 0, 1.4); hrt(-16, -24, 0.45); hrt(16, 26, 0.45); g.restore(); }
  // 🪜 STEP: three steps going up (👣 were footprints)
  function step(g){
    lineSet(g, INK, 3.4); const C = ['#F2C27A', '#E3A85A', '#CF8E3E'];
    [[-42, 14, 84, 28], [-16, -14, 58, 28], [10, -42, 32, 28]].forEach(([x, y, w, h], i) => { g.fillStyle = C[i]; rr(g, x, y, w, h + (2 - i) * 0, 2); g.fill(); g.stroke(); });
    g.fillStyle = 'rgba(255,255,255,.45)'; [[-42, 14, 84], [-16, -14, 58], [10, -42, 32]].forEach(([x, y, w]) => { g.fillRect(x + 3, y + 3, w - 6, 4); });
    lineSet(g, '#FF5A3C', 4); g.beginPath(); g.moveTo(-34, 4); g.quadraticCurveTo(-24, -16, -8, -22); g.stroke(); g.fillStyle = '#FF5A3C'; ln(g, [-12, -28, -2, -22, -12, -16]); g.closePath(); g.fill(); }
  // 💡 LAMP: a table lamp with a shade (🪔 is an oil lamp)
  function lamp(g){
    g.fillStyle = 'rgba(255,230,120,.45)'; g.beginPath(); g.moveTo(-26, -6); g.lineTo(26, -6); g.lineTo(40, 26); g.lineTo(-40, 26); g.closePath(); g.fill();
    lineSet(g, INK, 3.4); g.fillStyle = '#6E7BD9'; rr(g, -22, 36, 44, 9, 4); g.fill(); g.stroke();
    g.fillStyle = '#8C97E8'; rr(g, -4, -6, 8, 44, 3); g.fill(); g.stroke();
    g.fillStyle = '#FFD23F'; ln(g, [-16, -42, 16, -42, 28, -6, -28, -6]); g.closePath(); g.fill(); g.stroke();
    lineSet(g, 'rgba(255,255,255,.6)', 3); ln(g, [-10, -36, -18, -12]); g.stroke();
    lineSet(g, INK, 2.4); ln(g, [12, -6, 12, 6]); g.stroke(); g.fillStyle = '#FF7A3C'; g.beginPath(); g.arc(12, 8, 2.6, 0, 7); g.fill(); }
  // 🫙 SHAKE: a bottle being shaken hard — motion lines on both sides (🫨 was a shaking face)
  function shake(g){
    g.save(); g.rotate(0.28); lineSet(g, INK, 3.4);
    const gr = g.createLinearGradient(-16, 0, 16, 0); gr.addColorStop(0, '#FFC2DC'); gr.addColorStop(1, '#F07AAE');
    g.fillStyle = gr; rr(g, -16, -24, 32, 62, 10); g.fill(); g.stroke();
    g.fillStyle = '#B8C3D6'; rr(g, -11, -40, 22, 18, 5); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; [[-6, 0, 3], [6, 12, 2.5], [-4, 22, 2], [5, -12, 2.2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    shine(g, -9, 6, 3, 12, 0); g.restore();
    lineSet(g, '#22305A', 3.4); [[-30, -24], [-36, -6], [-30, 12]].forEach(([x, y]) => { g.beginPath(); g.arc(x + 26, y, 26, 2.6, 3.5); g.stroke(); });
    [[34, -14], [40, 4], [34, 22]].forEach(([x, y]) => { g.beginPath(); g.arc(x - 26, y, 26, -0.45, 0.45); g.stroke(); }); }
  // 🌾 STRAW: a bundle of dry golden straw tied with string (🌾 alone read as rice / wheat)
  function straw(g){
    lineSet(g, INK, 3); const S = [];
    for(let i = 0; i < 11; i++){ const a = -0.5 + i * 0.1; S.push([Math.sin(a) * -46, -42 + Math.abs(a) * 10, Math.sin(a) * 40, 42 - Math.abs(a) * 8]); }
    S.forEach(([x1, y1, x2, y2]) => { lineSet(g, INK, 6.4); ln(g, [x1, y1, x2, y2]); g.stroke(); });
    S.forEach(([x1, y1, x2, y2], i) => { lineSet(g, i % 2 ? '#F2CF6A' : '#E5B84A', 3.6); ln(g, [x1, y1, x2, y2]); g.stroke(); });
    g.fillStyle = '#C0392B'; lineSet(g, INK, 3); rr(g, -14, -6, 28, 10, 3); g.fill(); g.stroke(); }
  // 🍪 CRACKER: a square cracker with little holes (🍘 was a rice cracker)
  function cracker(g){
    g.save(); g.rotate(0.1); lineSet(g, INK, 3.6);
    const gr = g.createLinearGradient(-36, -36, 36, 36); gr.addColorStop(0, '#F6D28A'); gr.addColorStop(1, '#D9A24E');
    g.fillStyle = gr; g.beginPath();
    for(let i = 0; i < 4; i++){ const s = i < 2 ? -1 : 1; }
    const pts = []; for(let k = 0; k < 36; k++){ const t = k / 36, side = Math.floor(t * 4), q = (t * 4) % 1, w = 38 + (k % 2 ? -2.2 : 0);
      const xy = [[-38 + 76 * q, -w], [w, -38 + 76 * q], [38 - 76 * q, w], [-w, 38 - 76 * q]][side]; pts.push(xy); }
    pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9A6224'; [-20, 0, 20].forEach(x => [-20, 0, 20].forEach(y => { g.beginPath(); g.arc(x, y, 2.8, 0, 7); g.fill(); }));
    g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, -32, -32, 26, 7, 3.5); g.fill(); g.restore(); }
  // ♨️ STEAM: white puffs of steam rising from a pipe (♨️ means a hot spring)
  function steam(g){
    lineSet(g, INK, 3.4); g.fillStyle = '#8A93A6'; rr(g, -14, 22, 28, 22, 3); g.fill(); g.stroke(); g.fillStyle = '#A9B2C4'; rr(g, -18, 16, 36, 9, 3); g.fill(); g.stroke();
    g.fillStyle = '#FFFFFF'; lineSet(g, 'rgba(59,36,16,.5)', 2.6);
    [[0, 4, 12], [-8, -14, 14], [10, -24, 12], [-4, -38, 10], [16, -42, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#FFFFFF'; [[0, 4, 10], [-8, -14, 12], [10, -24, 10], [-4, -38, 8]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
  // 👷 WORK: a yellow hard hat in front of a turning gear (💼 is only office work)
  function work(g){
    lineSet(g, INK, 3.4); g.fillStyle = '#9AA3B5';
    g.beginPath(); for(let i = 0; i < 16; i++){ const a = i * Math.PI / 8, r = i % 2 ? 30 : 38; const x = 14 + Math.cos(a) * r, y = -12 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5C6478'; g.beginPath(); g.arc(14, -12, 9, 0, 7); g.fill(); g.stroke();
    const gr = g.createLinearGradient(0, -14, 0, 30); gr.addColorStop(0, '#FFE15A'); gr.addColorStop(1, '#F2B01E');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-40, 26); g.bezierCurveTo(-40, -14, 20, -14, 20, 26); g.closePath(); g.fill(); g.stroke();
    rr(g, -48, 22, 76, 10, 5); g.fill(); g.stroke();
    g.fillStyle = '#F2B01E'; rr(g, -15, -8, 10, 30, 4); g.fill(); g.stroke();
    shine(g, -26, 6, 4, 9, 0.3); }
    return {BLUE: splat('#8FD0FF', '#1F6FE0'), GREEN: splat('#B6F27A', '#2E9E3A'), BOARD: board, STICK: stick, NIGHT: night, FARM: farm, BACK: back, HOT: hot, HAIR: hair, POST: post,
      SKY: sky, TOWER: tower, DROP: drop, CARD: card, STEP: step, LAMP: lamp, SHAKE: shake, STRAW: straw, CRACKER: cracker, STEAM: steam, WORK: work};
  })();
  const D6 = (function(){
  // ✏️ iw-r6c: batch-2 parts drawn (Aowu OK on look test 2, 2026-12-04). Same 100-unit box, same ink + style as iw-r5.
  function rr(g, x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function lineSet(g, col, w){ g.strokeStyle = col; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; }
  function shine(g, x, y, rx, ry, rot){ g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, 7); g.fill(); }
  // 🙂 HEAD: a head only — round face, hair, ears, a short neck (👤 is a grey "user" shape, it reads PERSON)
  function head(g){
    g.save(); g.translate(-6, 2); g.scale(1.12, 1.12); lineSet(g, INK, 3.4);
    const sk = g.createRadialGradient(-10, -8, 4, 0, 0, 40); sk.addColorStop(0, '#FFE0C2'); sk.addColorStop(1, '#F2B48A');
    g.fillStyle = sk; rr(g, -10, 26, 20, 18, 5); g.fill(); g.stroke();   // neck
    g.fillStyle = sk; [[-34, 4], [34, 4]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 8, 10, 0, 0, 7); g.fill(); g.stroke(); });   // ears
    g.beginPath(); g.ellipse(0, 0, 33, 36, 0, 0, 7); g.fill(); g.stroke();   // face
    g.fillStyle = '#6B3E1F'; g.beginPath(); g.moveTo(-34, -2); g.bezierCurveTo(-40, -40, 30, -52, 35, -6); g.quadraticCurveTo(26, -20, 8, -20);
    g.quadraticCurveTo(14, -12, 4, -10); g.quadraticCurveTo(-4, -22, -20, -18); g.quadraticCurveTo(-30, -14, -34, -2); g.closePath(); g.fill(); g.stroke();   // hair
    g.fillStyle = INK; [[-12, 4], [12, 4]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 3.6, 4.6, 0, 0, 7); g.fill(); });   // eyes
    g.fillStyle = '#FFFFFF'; [[-11, 2.5], [13, 2.5]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); });
    g.fillStyle = 'rgba(240,110,110,.45)'; [[-21, 14], [21, 14]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, 7); g.fill(); });
    lineSet(g, INK, 3); g.beginPath(); g.moveTo(-9, 17); g.quadraticCurveTo(0, 25, 9, 17); g.stroke();   // smile
    shine(g, -16, -12, 7, 4, -0.5); g.restore();
    // ➜ an arrow points AT the head (like BACK) — so it reads HEAD, not KID 🧒
    const ax = 46, ay = -46, bx = 30, by = -30;   // shaft (ink, then orange) + a fat head
    [[INK, 10], ['#FF8A3D', 5.5]].forEach(([c, w]) => { lineSet(g, c, w); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx + 4, by - 4); g.stroke(); });
    g.fillStyle = '#FF8A3D'; lineSet(g, INK, 3); g.beginPath(); g.moveTo(bx - 6, by + 6); g.lineTo(bx + 12, by - 2); g.lineTo(bx + 2, by - 12); g.closePath(); g.fill(); g.stroke();
  }
  // 🌻 SEED: three striped sunflower seeds and two beans (🌱 is a SPROUT — it already looks like PLANT 🪴)
  function seed(g){
    const one = (x, y, rot, s) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
      g.beginPath(); g.moveTo(0, -26); g.bezierCurveTo(16, -18, 16, 14, 0, 24); g.bezierCurveTo(-16, 14, -16, -18, 0, -26); g.closePath();
      g.fillStyle = '#3B3546'; lineSet(g, INK, 3.4 / s); g.fill(); g.stroke(); g.save(); g.clip();
      lineSet(g, '#EDE7DA', 3.2 / s); [-7, 0, 7].forEach(dx => { g.beginPath(); g.moveTo(dx * 0.8, -24); g.quadraticCurveTo(dx * 1.6, 0, dx * 0.7, 24); g.stroke(); });
      g.restore(); shine(g, -4, -10, 3, 7, 0.2); g.restore(); };
    const bean = (x, y, rot) => { g.save(); g.translate(x, y); g.rotate(rot); const gr = g.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#D99A55'); gr.addColorStop(1, '#A8662C');
      g.fillStyle = gr; lineSet(g, INK, 3.2); g.beginPath(); g.ellipse(0, 0, 15, 10.5, 0, 0, 7); g.fill(); g.stroke();
      lineSet(g, 'rgba(90,48,14,.7)', 2.4); g.beginPath(); g.moveTo(-3, -9); g.quadraticCurveTo(-6, 0, -3, 9); g.stroke(); shine(g, 5, -4, 4, 2.4, 0.3); g.restore(); };
    g.fillStyle = 'rgba(120,80,40,.18)'; g.beginPath(); g.ellipse(0, 36, 44, 8, 0, 0, 7); g.fill();   // a little shadow
    g.save(); g.scale(1.18, 1.18); bean(-28, 22, -0.3); bean(28, 24, 0.4);
    one(-16, 2, -0.45, 1); one(16, 4, 0.5, 1); one(0, -8, 0.05, 1.12); g.restore();
  }
  // iw-r6d (Aowu "go" on look test 3, 2026-12-04 10:47): AIR · BAR · TAP · YARD
  // 🌬️ AIR: the air around us — a round patch of pale sky with three wind curls (💨 is a dash / a puff, it reads FAST)
  function air(g){
    const gr = g.createRadialGradient(-12, -14, 6, 0, 0, 50); gr.addColorStop(0, '#F2FBFF'); gr.addColorStop(1, '#A9DDF7');
    g.fillStyle = gr; lineSet(g, INK, 3.4); g.beginPath(); g.arc(0, 0, 45, 0, 7); g.fill(); g.stroke();
    // a wind curl = a long line that ends in a little spiral
    const curl = (y, x0, x1, r, up) => {   // straight, then 1.2 turns that shrink inwards (up = curls over the top, else under)
      const cy = up ? y - r : y + r, a0 = up ? Math.PI / 2 : -Math.PI / 2, dir = up ? -1 : 1;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y);
      for(let i = 1; i <= 40; i++){ const t = i / 40, a = a0 + dir * t * Math.PI * 2.4, R = r * (1 - t * 0.6); g.lineTo(x1 + Math.cos(a) * R, cy + Math.sin(a) * R); } };
    [[-16, -34, 12, 13, true], [6, -38, 20, 11, false], [26, -30, 6, 9, true]].forEach(([y, a, b, r, up]) => {
      lineSet(g, INK, 11); curl(y, a, b, r, up); g.stroke();
      lineSet(g, '#FFFFFF', 6.2); curl(y, a, b, r, up); g.stroke(); });
    g.fillStyle = '#FFFFFF'; lineSet(g, 'rgba(59,36,16,.35)', 1.6);   // 3 tiny bubbles of air floating
    [[-26, 30, 4], [-14, 36, 2.6], [30, -30, 3.2]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    shine(g, -20, -26, 10, 5, -0.6);
  }
  // 📏 BAR: a long straight metal bar (🍫 is chocolate) — BARBELL · SANDBAR · SPACEBAR · SALADBAR · BARKING
  function bar(g){
    g.save(); g.rotate(-0.42);
    g.fillStyle = 'rgba(60,40,20,.16)'; rr(g, -46, 16, 94, 16, 8); g.fill();   // its shadow
    const gr = g.createLinearGradient(0, -16, 0, 16); gr.addColorStop(0, '#EEF2F7'); gr.addColorStop(0.45, '#B4BECC'); gr.addColorStop(1, '#6E7A8C');
    g.fillStyle = gr; lineSet(g, INK, 3.6); rr(g, -48, -15, 96, 30, 5); g.fill(); g.stroke();
    // the cut ends: a lighter square face on each end
    g.fillStyle = '#D9E0E9'; lineSet(g, INK, 3); rr(g, 37, -15, 11, 30, 4); g.fill(); g.stroke();
    lineSet(g, 'rgba(255,255,255,.95)', 3.2); g.beginPath(); g.moveTo(-40, -7); g.lineTo(30, -7); g.stroke();   // shine stripe
    lineSet(g, 'rgba(60,70,90,.45)', 2); g.beginPath(); g.moveTo(-40, 8); g.lineTo(30, 8); g.stroke();
    g.restore();
  }
  // 🚰 TAP: a kitchen tap with a drop falling (🚰 is the "water you can drink" sign)
  function tap(g){
    lineSet(g, INK, 3.4);
    g.fillStyle = '#8A93A6'; rr(g, -46, -30, 14, 30, 4); g.fill(); g.stroke();   // the wall pipe
    const gr = g.createLinearGradient(0, -40, 0, 0); gr.addColorStop(0, '#F4F7FB'); gr.addColorStop(1, '#9FAAB9');
    g.fillStyle = gr;   // the spout: out from the wall, then bending down
    g.beginPath(); g.moveTo(-32, -24); g.lineTo(8, -24); g.quadraticCurveTo(30, -24, 30, -2); g.lineTo(30, 4); g.lineTo(18, 4); g.lineTo(18, -2);
    g.quadraticCurveTo(18, -12, 8, -12); g.lineTo(-32, -12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#C9D2DE'; rr(g, 15, 2, 18, 7, 3); g.fill(); g.stroke();   // the spout tip
    g.fillStyle = '#9FAAB9'; rr(g, -14, -34, 8, 12, 2); g.fill(); g.stroke();   // the stem
    g.fillStyle = '#E0483C'; rr(g, -26, -44, 32, 11, 5.5); g.fill(); g.stroke();   // the handle (red = hot side, like a home tap)
    shine(g, -18, -41, 6, 2, 0);
    lineSet(g, 'rgba(255,255,255,.9)', 3); g.beginPath(); g.moveTo(-26, -21); g.lineTo(6, -21); g.stroke();
    const dr = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#3FA7E0'; lineSet(g, INK, 3 / s);
      g.beginPath(); g.moveTo(0, -11); g.bezierCurveTo(7, -2, 8, 3, 8, 5); g.arc(0, 5, 8, 0, Math.PI); g.bezierCurveTo(-8, 3, -7, -2, 0, -11); g.closePath(); g.fill(); g.stroke();
      shine(g, -3, 3, 2.2, 3.4, 0.3); g.restore(); };
    dr(24, 22, 1); dr(24, 40, 0.6);
    g.fillStyle = 'rgba(63,167,224,.35)'; g.beginPath(); g.ellipse(24, 47, 12, 2.6, 0, 0, 7); g.fill();   // a little splash below
  }
  // 🌳 YARD: a patch of grass with a white picket fence, a small tree and a ball — no house (🏡 reads HOME)
  function yard(g){
    g.save(); g.translate(0, -2); g.scale(1.1, 1.1);
    const gr = g.createLinearGradient(0, -6, 0, 44); gr.addColorStop(0, '#A8E36F'); gr.addColorStop(1, '#5FAE3A');
    g.fillStyle = gr; lineSet(g, INK, 3.4); g.beginPath(); g.ellipse(0, 22, 48, 22, 0, 0, 7); g.fill(); g.stroke();
    lineSet(g, 'rgba(40,110,30,.55)', 2); [[-30, 30], [-8, 36], [16, 32], [34, 22], [-36, 16]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y - 5); g.lineTo(x + 3, y); g.stroke(); });
    // 🌳 the tree (behind the fence)
    g.fillStyle = '#9A6232'; lineSet(g, INK, 3); rr(g, 20, -16, 8, 26, 3); g.fill(); g.stroke();
    g.fillStyle = '#4FAE45'; [[24, -30, 16], [12, -22, 11], [36, -22, 11]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = '#4FAE45'; [[24, -30, 14], [12, -22, 9], [36, -22, 9]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); });
    shine(g, 18, -36, 6, 3, -0.4);
    // the picket fence across the back of the yard
    g.fillStyle = '#FFFFFF'; lineSet(g, INK, 3);
    rr(g, -46, -2, 92, 6, 2); g.fill(); g.stroke(); rr(g, -46, 10, 92, 6, 2); g.fill(); g.stroke();
    for(let x = -42; x <= 38; x += 13){ g.beginPath(); g.moveTo(x, 22); g.lineTo(x, -6); g.lineTo(x + 4, -12); g.lineTo(x + 8, -6); g.lineTo(x + 8, 22); g.closePath(); g.fill(); g.stroke(); }
    // ⚽ a ball on the grass
    g.fillStyle = '#FF8A3D'; lineSet(g, INK, 3); g.beginPath(); g.arc(-22, 32, 8, 0, 7); g.fill(); g.stroke();
    lineSet(g, '#FFFFFF', 2.2); g.beginPath(); g.arc(-22, 32, 5, 3.6, 5.4); g.stroke();
    g.restore();
  }
    return {HEAD: head, SEED: seed, AIR: air, BAR: bar, TAP: tap, YARD: yard};
  })();
  const DRAW = Object.assign({SAND: sand, CUP: cup}, D21, D6);   // iw-r6c: + HEAD · SEED · iw-r6d: + AIR · BAR · TAP · YARD   // iw-r5: + 21 (emoji kept where they already show the word: ⏳ 🔧 ⛏️ ☝️ 📯 👩 🧽 📝 🖌️ 🍂)
  const drawn = w => !!(w && DRAW[String(w).toUpperCase()]);
  // ✏️ IwArt.part(g, ch, word, x, y, size[, alpha]) — the word's own drawing when it has one, else the centred emoji (IwArt.pic)
  function part(g, ch, w, x, y, size, alpha){
    if(!w && ch && window.IwMash && IwMash.emoOf) w = IwMash.emoOf(ch) || w;   // 🔍 iw-r19: a 4 Pics / 6 Pics emoji with a matching sticker draws that sticker
    const st = w && window.IwMash && IwMash.clueOf ? (IwMash.clueOf(w) || (IwMash.stickerOf && IwMash.stickerOf(w))) : null;  // 🖼️ iw-r18: a clue word with only a Ta-da sticker (TULIP, KITTEN …) uses it   // 🃏 iw-r16: Aowu's Gemini clue-card sticker wins once loaded (else the drawing / emoji below)
    if(st){ if(!(size > 0.5)) return; const a0 = g.globalAlpha, q = size * 1.2; if(alpha != null) g.globalAlpha = a0 * alpha; g.drawImage(st, x - q / 2, y - q / 2, q, q); g.globalAlpha = a0; return; }
    const d = w && DRAW[String(w).toUpperCase()];
    if(!d) return pic(g, ch, x, y, size, alpha);
    if(!(size > 0.5)) return;
    const a0 = g.globalAlpha; g.save(); g.translate(x, y); const k = size * 1.1 / 100; g.scale(k, k);   // ×1.1 = fills the card like an emoji does
    if(alpha != null) g.globalAlpha = a0 * alpha;   // iw-r6c: this line had slid into the comment above
    try { d(g); } finally { g.restore(); }
  }

  /* ---------- 🎬 beats ---------- */
  // Jumbles' THROW: peek out of the crate · wind the arm back · THROW (contact = the fake letters land in the bank) · giggle · duck down
  const THROW = [{k: 'peek', ms: 150}, {k: 'wind', ms: 190}, {k: 'throw', ms: 90, contact: true}, {k: 'giggle', ms: 320}, {k: 'duck', ms: 230}];
  function timeline(beats){
    const start = []; let t = 0; beats.forEach(b => { start.push(t); t += b.ms; });
    const ci = beats.findIndex(b => b.contact), contactMs = start[ci] + beats[ci].ms;   // the throw lands at the END of its swing
    return {beats, start, total: t, contactMs, at(ms){ let i = beats.length - 1; for(let j = 0; j < beats.length; j++) if(ms < start[j] + beats[j].ms){ i = j; break; }
      return {i, k: beats[i].k, q: cl((ms - start[i]) / beats[i].ms, 0, 1), done: ms >= t}; }};
  }
  // where Jumbles is in his act (rise · arm · mood) — the page draws it every frame
  function throwPose(a){
    if(!a) return {rise: 0.3, arm: 0, mood: 'peek'};
    switch(a.k){
      case 'peek': return {rise: ez(a.q), arm: 0, mood: 'peek'};
      case 'wind': return {rise: 1, arm: -ez(a.q), mood: 'peek'};
      case 'throw': return {rise: 1, arm: -1 + 2 * ezIn(a.q), mood: 'peek'};
      case 'giggle': return {rise: 1, arm: 1 - a.q * 0.7, mood: 'giggle'};
      default: return {rise: a.done ? 0.3 : 1 - 0.7 * ez(a.q), arm: 0.3 * (1 - a.q), mood: 'giggle'};
    }
  }

  /* ---------- 🤖 Mixo ---------- */
  function rr(g, x, y, w, h, r){ g.beginPath(); if(g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function mixo(g, x, y, k, st){
    st = st || {}; const t = st.t || 0, work = !!st.work, pop = st.pop == null ? 9 : st.pop, cheer = st.cheer == null ? 9 : st.cheer;
    const hop = cheer < 0.6 ? Math.sin(cheer / 0.6 * Math.PI) * 6 : 0, bob = Math.sin(t * 2.2) * 0.8 + (work ? Math.sin(t * 22) * 0.6 : 0);
    const sq = pop < 0.25 ? 1 + Math.sin(pop / 0.25 * Math.PI) * 0.12 : 1;
    g.save(); g.translate(x, y - (hop + bob) * k); g.scale(k / sq, k * sq);
    const ink = '#1D3E5C';
    g.lineWidth = 1.6; g.lineJoin = 'round'; g.strokeStyle = ink;
    // wheels
    g.fillStyle = '#2B3350'; [-9, 9].forEach(wx => { g.beginPath(); g.arc(wx, -3, 3.4, 0, 7); g.fill(); g.fillStyle = '#7A86B8'; g.beginPath(); g.arc(wx, -3, 1.2, 0, 7); g.fill(); g.fillStyle = '#2B3350'; });
    // body
    const bg = g.createLinearGradient(0, -28, 0, -5); bg.addColorStop(0, '#5ED6DE'); bg.addColorStop(1, '#2FA3B8');
    g.fillStyle = bg; rr(g, -15, -28, 30, 23, 7); g.fill(); g.stroke();
    // belly window: the mix swirls (fast while cranking)
    g.fillStyle = '#E9FBFF'; g.beginPath(); g.arc(0, -16.5, 6.6, 0, 7); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.arc(0, -16.5, 5.6, 0, 7); g.clip(); const sw = t * (work ? 9 : 1.4);
    ['#FFB020', '#FF7A59', '#7BE06A'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 1.8; g.beginPath(); g.arc(0, -16.5, 2 + i * 1.5, sw + i * 2, sw + i * 2 + 3.4); g.stroke(); });
    g.restore(); g.strokeStyle = ink; g.lineWidth = 1.6;
    // the crank on the right side (turns while Mixo works)
    const ca = work ? t * 14 : Math.sin(t * 0.8) * 0.3 - 0.6, cx = 15, cy = -18;
    g.strokeStyle = '#8C93A8'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(cx, cy); const ex = cx + Math.cos(ca) * 7, ey = cy + Math.sin(ca) * 7; g.lineTo(ex, ey); g.stroke();
    g.fillStyle = '#FF7A59'; g.beginPath(); g.arc(ex, ey, 2.2, 0, 7); g.fill(); g.fillStyle = '#C7CDE0'; g.beginPath(); g.arc(cx, cy, 1.8, 0, 7); g.fill();
    g.strokeStyle = ink; g.lineWidth = 1.6;
    // head dome + face screen
    g.fillStyle = '#EEF4F8'; g.beginPath(); g.ellipse(0, -30, 12.5, 9.5, 0, Math.PI, 0); g.lineTo(12.5, -27); g.lineTo(-12.5, -27); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1B2447'; rr(g, -8.5, -37, 17, 8.5, 3.5); g.fill();
    const happy = cheer < 1.4 || pop < 0.6, blink = (t % 3.7) < 0.12;
    g.strokeStyle = '#7CF0FF'; g.fillStyle = '#7CF0FF'; g.lineWidth = 1.5; g.lineCap = 'round';
    [-4, 4].forEach(ex2 => { if(happy){ g.beginPath(); g.arc(ex2, -32, 2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else if(blink){ g.beginPath(); g.moveTo(ex2 - 1.8, -32.8); g.lineTo(ex2 + 1.8, -32.8); g.stroke(); }
      else { g.beginPath(); g.ellipse(ex2 + (work ? Math.sin(t * 6) * 0.6 : 0), -33, 1.5, 2, 0, 0, 7); g.fill(); } });
    g.lineCap = 'butt'; g.strokeStyle = ink; g.lineWidth = 1.6;
    // hopper funnel on the head (the hint letter pops out of it) + a little puff when it does
    g.fillStyle = '#FFB020'; g.beginPath(); g.moveTo(-5, -38.5); g.lineTo(5, -38.5); g.lineTo(8, -45); g.lineTo(-8, -45); g.closePath(); g.fill(); g.stroke();
    if(pop < 0.5){ const p = pop / 0.5; g.fillStyle = 'rgba(255,255,255,' + (0.8 * (1 - p)).toFixed(3) + ')'; [-1, 0, 1].forEach(i => { g.beginPath(); g.arc(i * (3 + p * 6), -47 - p * 8, 2 + p * 2.5, 0, 7); g.fill(); }); }
    // antenna light (glows while working)
    g.beginPath(); g.moveTo(-10, -33); g.lineTo(-14, -41); g.stroke(); g.fillStyle = work || happy ? '#FFE066' : '#C9A94A';
    if(work || happy){ g.shadowColor = '#FFE066'; g.shadowBlur = 6; } g.beginPath(); g.arc(-14, -42, 2, 0, 7); g.fill(); g.shadowBlur = 0;
    // little arms: one on the crank side, one waving on a cheer
    g.strokeStyle = '#2FA3B8'; g.lineWidth = 2.4; g.lineCap = 'round'; const wave = cheer < 1.2 ? Math.sin(cheer * 18) * 0.5 : 0;
    g.beginPath(); g.moveTo(-14, -20); g.lineTo(-19, cheer < 1.2 ? -30 + wave * 3 : -12); g.stroke(); g.lineCap = 'butt';
    g.restore();
  }
  const mixoTop = (x, y, k) => [x, y - 46 * k];
  const mixoBox = (x, y, k) => ({l: x - 21 * k, t: y - 50 * k, r: x + 22 * k, b: y});

  /* ---------- 🦝 Jumbles + crate ---------- */
  function paw(x, y, k, st){ const s = st || {}, rise = s.rise || 0, arm = s.arm || 0, hy = -24 - rise * 15;
    const a = -0.4 - arm * 1.1; return [x + (-6 + Math.cos(a - Math.PI / 2) * 12) * k, y + (hy + 4 + Math.sin(a - Math.PI / 2) * 12) * k]; }
  function jumbles(g, x, y, k, st){
    st = st || {}; const t = st.t || 0, rise = cl(st.rise == null ? 0.3 : st.rise, 0, 1), arm = st.arm || 0, mood = st.mood || 'peek';
    const shake = mood === 'giggle' ? Math.sin(t * 30) * 0.8 : mood === 'gasp' ? Math.sin(t * 40) * 0.5 : 0;
    g.save(); g.translate(x, y); g.scale(k, k);
    const ink = '#2B2340';
    g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = ink;
    // the striped tail sticks out of the crate's side and wags
    const wag = Math.sin(t * (mood === 'giggle' ? 9 : 2.2)) * 0.25;
    g.save(); g.translate(15, -12); g.rotate(-0.5 + wag);
    for(let i = 0; i < 4; i++){ g.fillStyle = i % 2 ? '#3A3A48' : '#9A9AAA'; g.beginPath(); g.ellipse(4 + i * 4.2, 0, 3.4, 3.8 - i * 0.3, 0, 0, 7); g.fill(); }
    g.restore();
    // the raccoon (behind the crate's front)
    const hy = -24 - rise * 15 + shake;
    if(rise > 0.05){
      // body + far arm (holding / throwing letters)
      g.fillStyle = '#8E8E9E'; g.beginPath(); g.ellipse(0, hy + 13, 9.5, 9, 0, 0, 7); g.fill(); g.stroke();
      if(rise > 0.5 && mood !== 'sulk' && mood !== 'sleep'){ const p = paw(0, 0, 1, {rise, arm}); g.strokeStyle = '#7A7A8A'; g.lineWidth = 3.4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(-6, hy + 6); g.lineTo(p[0], p[1]); g.stroke(); g.fillStyle = '#3A3A48'; g.beginPath(); g.arc(p[0], p[1], 2.4, 0, 7); g.fill();
        if(arm < 0.35){ ['#FF6E5A', '#3F8CFF', '#FFB020'].forEach((c, i) => { g.fillStyle = c; rr(g, p[0] - 4 + i * 2.6, p[1] - 6 - i * 1.4, 4.2, 4.2, 1); g.fill(); }); }
        g.lineCap = 'butt'; g.strokeStyle = ink; g.lineWidth = 1.5; }
      // head: ears · face · black mask · white muzzle · nose
      g.fillStyle = '#9A9AAA'; [-1, 1].forEach(s => { g.beginPath(); g.moveTo(s * 4, hy - 7); g.lineTo(s * 9.5, hy - 13); g.lineTo(s * 10, hy - 3); g.closePath(); g.fill(); g.stroke(); });
      g.fillStyle = '#A8A8B8'; g.beginPath(); g.ellipse(0, hy, 11, 9, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#2E2E3A'; g.beginPath(); g.ellipse(-4.6, hy - 1, 4.4, 3.2, -0.2, 0, 7); g.ellipse(4.6, hy - 1, 4.4, 3.2, 0.2, 0, 7); g.fill();
      g.fillStyle = '#F4F1EA'; g.beginPath(); g.ellipse(0, hy + 4, 5.5, 3.8, 0, 0, 7); g.fill();
      g.fillStyle = '#F4F1EA'; g.beginPath(); g.ellipse(0, hy - 6.5, 3.4, 1.6, 0, 0, 7); g.fill();   // the white brow stripe
      // eyes by mood
      g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FFFFFF'; g.lineWidth = 1.3; g.lineCap = 'round';
      [-4.6, 4.6].forEach(ex => {
        if(mood === 'giggle'){ g.beginPath(); g.arc(ex, hy - 0.4, 1.6, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
        else if(mood === 'sulk' || mood === 'sleep'){ g.beginPath(); g.moveTo(ex - 1.8, hy - 0.8); g.lineTo(ex + 1.8, hy - 0.8); g.stroke(); }
        else if(mood === 'gasp'){ g.beginPath(); g.arc(ex, hy - 1, 1.9, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(ex, hy - 1, 0.9, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; }
        else { g.beginPath(); g.arc(ex, hy - 1, 1.6, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(ex + 0.4, hy - 1, 0.8, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; } });
      g.lineCap = 'butt'; g.fillStyle = '#1B1B24'; g.beginPath(); g.ellipse(0, hy + 2.2, 1.6, 1.1, 0, 0, 7); g.fill();
      g.strokeStyle = ink; g.lineWidth = 1.1; g.beginPath();
      if(mood === 'giggle') g.arc(0, hy + 3.6, 2.2, 0.1 * Math.PI, 0.9 * Math.PI);
      else if(mood === 'sulk'){ g.moveTo(-2.2, hy + 6); g.quadraticCurveTo(0, hy + 4.6, 2.2, hy + 6); }
      else if(mood === 'gasp'){ g.ellipse(0, hy + 5.4, 1.4, 1.8, 0, 0, 7); }
      else { g.moveTo(-1.8, hy + 4.8); g.quadraticCurveTo(0, hy + 5.8, 1.8, hy + 4.8); }
      g.stroke(); g.lineWidth = 1.5;
      // a little grumpy cloud when sulking · "zz" when asleep (🌱 Basic: no fake letters, Jumbles naps)
      if(mood === 'sulk'){ g.fillStyle = 'rgba(120,130,170,.8)'; [[-3, -16], [2, -18], [6, -15.5]].forEach(([cx, cy]) => { g.beginPath(); g.arc(cx, hy + cy, 3.2, 0, 7); g.fill(); }); }
      if(mood === 'sleep'){ g.fillStyle = 'rgba(255,244,214,.85)'; g.font = '700 6px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; const zz = (t * 0.7) % 1; g.globalAlpha = 1 - zz; g.fillText('z', 9 + zz * 4, hy - 10 - zz * 8); g.globalAlpha = 1; }
    }
    // the crate front (planks) — Jumbles hides behind it
    const cg = g.createLinearGradient(0, -22, 0, 0); cg.addColorStop(0, '#D08F54'); cg.addColorStop(1, '#A8693A');
    g.fillStyle = cg; rr(g, -17, -22, 34, 22, 2.5); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 1; [-11, -4].forEach(py => { g.beginPath(); g.moveTo(-16, py); g.lineTo(16, py); g.stroke(); });
    g.beginPath(); g.moveTo(-15, -21); g.lineTo(15, -1); g.stroke();
    g.fillStyle = '#FFE9B8'; g.font = '800 6.5px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABC', 0, -15.5);
    g.restore();
  }
  const crateTop = (x, y, k) => [x, y - 24 * k];
  const jumblesBox = (x, y, k) => ({l: x - 18 * k, t: y - 54 * k, r: x + 34 * k, b: y});

  return {pic, picSprite, part, drawn, DRAWN: Object.keys(DRAW), THROW, timeline, throwPose, mixo, mixoTop, mixoBox, jumbles, paw, crateTop, jumblesBox, VERSION: 'iw-r6d'};
})();
