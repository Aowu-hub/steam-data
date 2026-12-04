// 🏷️ LOGO paintpult START — 🏝️ Paintpult: PpLogo (paintpult-r0) moved word for word from Paintpult.html (+ PPE.rng from PaintpultEngine.html)
// by rounds/gl-r27/gen_paintpult_logo.py (gl-r27, 🎴 gr-18) · kinds main · wide · badge · looks classic · night
GameLogos.add('paintpult', (function () {
  /* gl-r27: PPE.rng copied word for word from PaintpultEngine.html (the painters call PPE.rng) */
  const rng = seed => { let s = (seed >>> 0) || 1; const f = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; f.get = () => s; f.set = v => { s = (v >>> 0) || 1; }; return f; };
  const PPE = {rng};
  const WORD = 'PAINTPULT', BOX = {wide: [10, 2.6], main: [10, 4.4], badge: [1, 1]}, cache = {};
  const LOOK = {classic: {face: '#FFF4DC', face2: '#F6DDB0', rim: '#3B2E5A', out: '#1E1631', glow: 'rgba(255,255,255,0)'}, night: {face: '#FFF7E6', face2: '#F9E3BC', rim: '#5B4A8A', out: '#0E0A1C', glow: 'rgba(140,200,255,.35)'}};
  const PAINT = {1: '#2C8BE8', 3: '#3CB94A', 4: '#3CB94A', 5: '#F7C51E', 7: '#E8333C'};   // letter index → paint (A · N/T · T · L like the picture)
  function word(W, H, s, L){   // the wordmark into a canvas of W×H at font size s (unit = s)
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), font = '700 ' + s + 'px Fredoka, Nunito, sans-serif';
    x.font = font; x.textBaseline = 'alphabetic'; const ws = [...WORD].map(ch => x.measureText(ch).width * 0.96), tw = ws.reduce((a, b) => a + b, 0), x0 = (W - tw) / 2, base = H * 0.5 + s * 0.36;
    const each = fn => { let cx = x0; [...WORD].forEach((ch, i) => { const bob = Math.sin(i * 1.3) * s * 0.04, rot = Math.sin(i * 2.1) * 0.05; fn(ch, cx + ws[i] / 2, base + bob, rot, i); cx += ws[i]; }); };
    const glyph = (ctx, fill, dx, dy, grow) => each((ch, gx, gy, rot) => { ctx.save(); ctx.translate(gx + dx, gy + dy); ctx.rotate(rot); ctx.font = font; ctx.textAlign = 'center';
      if(grow){ ctx.lineJoin = 'round'; ctx.lineWidth = grow; ctx.strokeStyle = fill; ctx.strokeText(ch, 0, 0); } ctx.fillStyle = fill; ctx.fillText(ch, 0, 0); ctx.restore(); });
    // under the faces: dark outline → purple rim + a deep drop (rims UNDER the face are fine)
    glyph(x, L.out, s * 0.05, s * 0.09, s * 0.3); glyph(x, L.rim, 0, s * 0.05, s * 0.2); glyph(x, L.rim, 0, 0, s * 0.14);
    // faces on their own layer: cream gradient + bevel crescent + paint (source-atop keeps the paint inside the letters)
    const f = document.createElement('canvas'); f.width = W; f.height = H; const fx = f.getContext('2d');
    const gr = fx.createLinearGradient(0, base - s * 0.8, 0, base); gr.addColorStop(0, L.face); gr.addColorStop(1, L.face2); glyph(fx, gr, 0, 0, 0);
    const bv = document.createElement('canvas'); bv.width = W; bv.height = H; const bx = bv.getContext('2d'); glyph(bx, 'rgba(255,255,255,.95)', 0, 0, 0);
    bx.globalCompositeOperation = 'destination-out'; glyph(bx, '#000', s * 0.035, s * 0.05, 0); fx.globalCompositeOperation = 'source-atop'; fx.drawImage(bv, 0, 0);
    each((ch, gx, gy, rot, i) => { const col = PAINT[i]; if(!col) return; const R = PPE.rng(i * 97 + 5); fx.fillStyle = col;
      for(let k = 0; k < 4; k++){ const bx2 = gx + (R() - 0.5) * s * 0.45, by2 = gy - s * (0.2 + R() * 0.5); fx.beginPath(); fx.arc(bx2, by2, s * (0.07 + R() * 0.12), 0, 7); fx.fill(); } });
    fx.globalCompositeOperation = 'source-over'; x.drawImage(f, 0, 0);
    // drips hanging below the painted letters (outside the faces, so they read as running paint)
    each((ch, gx, gy, rot, i) => { const col = PAINT[i]; if(!col || i === 1) return; const len = s * (0.25 + (i % 3) * 0.12), w = s * 0.07; x.fillStyle = col;
      x.beginPath(); x.moveTo(gx - w, gy - s * 0.05); x.lineTo(gx - w * 0.7, gy + len); x.arc(gx, gy + len, w * 0.9, Math.PI, 0, true); x.lineTo(gx + w, gy - s * 0.05); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(gx - w * 0.3, gy + len - w * 0.2, w * 0.3, 0, 7); x.fill(); x.fillStyle = col; });
    return c;
  }
  function splat(x, cx, cy, r, col, seed){ const R = PPE.rng(seed); x.fillStyle = col; x.beginPath(); for(let i = 0; i <= 16; i++){ const a = i / 16 * 6.283, rr = r * (0.7 + R() * 0.45); i ? x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill();
    for(let i = 0; i < 7; i++){ const a = R() * 6.283, d = r * (1.1 + R() * 0.6); x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * (0.08 + R() * 0.14), 0, 7); x.fill(); } }
  function make(kind, look, px){
    const L = LOOK[look] || LOOK.classic, [bw, bh] = BOX[kind] || BOX.wide, W = Math.max(16, Math.round(px)), H = Math.max(16, Math.round(px * bh / bw));
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    if(kind === 'badge'){ splat(x, W / 2, H / 2, W * 0.36, '#2C8BE8', 3); splat(x, W * 0.58, H * 0.44, W * 0.2, '#F7C51E', 9);
      x.fillStyle = L.rim; x.beginPath(); x.arc(W / 2, H / 2, W * 0.3, 0, 7); x.fill(); x.fillStyle = L.face; x.beginPath(); x.arc(W / 2, H / 2, W * 0.25, 0, 7); x.fill();
      x.font = '700 ' + Math.round(W * 0.36) + 'px Fredoka, Nunito, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = L.rim; x.fillText('P', W / 2, H / 2 + W * 0.02);
      x.fillStyle = '#E8333C'; x.beginPath(); x.arc(W * 0.64, H * 0.34, W * 0.06, 0, 7); x.fill(); return c; }
    if(L.glow !== 'rgba(255,255,255,0)'){ const rg = x.createRadialGradient(W / 2, H * 0.6, 0, W / 2, H * 0.6, W * 0.5); rg.addColorStop(0, L.glow); rg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = rg; x.fillRect(0, 0, W, H); }
    if(kind === 'main'){   // the catapult (left) → a dotted arc → a rainbow splat (right), like the picture
      const s = W / 10; splat(x, W * 0.84, H * 0.26, s * 0.55, '#2C8BE8', 4); splat(x, W * 0.88, H * 0.3, s * 0.38, '#F7C51E', 11); splat(x, W * 0.8, H * 0.33, s * 0.3, '#3CB94A', 21); splat(x, W * 0.91, H * 0.36, s * 0.26, '#E8333C', 31);
      x.fillStyle = '#FFF4DC'; for(let i = 0; i <= 14; i++){ const q = i / 14, ax = W * (0.16 + q * 0.62), ay = H * 0.34 - Math.sin(q * Math.PI) * H * 0.22; x.beginPath(); x.ellipse(ax, ay, s * 0.07, s * 0.045, 0, 0, 7); x.fill(); }
      x.save(); x.translate(W * 0.13, H * 0.42); const u = s * 0.012; x.fillStyle = '#9A6A3C'; x.fillRect(-36 * u, -22 * u, 72 * u, 12 * u); x.fillStyle = '#7A5230'; x.fillRect(-6 * u, -50 * u, 12 * u, 30 * u);
      x.fillStyle = '#5B3A20'; x.beginPath(); x.arc(-24 * u, -8 * u, 9 * u, 0, 7); x.arc(24 * u, -8 * u, 9 * u, 0, 7); x.fill(); x.rotate(0.5); x.fillStyle = '#B07A4A'; x.fillRect(-4 * u, -96 * u, 8 * u, 56 * u);
      x.fillStyle = '#8A5A30'; x.beginPath(); x.arc(0, -98 * u, 10 * u, 0, Math.PI); x.fill(); x.restore();
      const ball = (bx, by, r) => { const gg = x.createLinearGradient(bx - r, by - r, bx + r, by + r); gg.addColorStop(0, '#2C8BE8'); gg.addColorStop(0.35, '#3CB94A'); gg.addColorStop(0.7, '#F7C51E'); gg.addColorStop(1, '#E8333C'); x.fillStyle = gg; x.beginPath(); x.arc(bx, by, r, 0, 7); x.fill(); };
      ball(W * 0.27, H * 0.2, s * 0.17);
      x.drawImage(word(W, Math.round(H * 0.62), Math.round(W * 0.122), L), 0, Math.round(H * 0.38)); return c; }
    x.drawImage(word(W, H, Math.round(W * 0.128), L), 0, 0); return c;
  }
  /* 🆕 gl-r27 (🏷️ logo chat): the kit door — PpLogo makes its own canvas as wide as the kit's one, then it is copied over. */
  const KBOX = {main: [500, 220], wide: [500, 130], badge: [100, 100]};   // = BOX × 50 (main · wide) · × 100 (badge): same shapes
  function kitPaint(g, kind, T){
    let look = 'classic'; for(const n in LOOK) if(LOOK[n] === T) look = n;
    const c = make(kind, look, g.canvas.width);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }
  return {BOX: KBOX, LOOK: LOOK, paint: function (g, kind, T, px) { kitPaint(g, kind, T); }};
})());
// 🏷️ LOGO paintpult END
