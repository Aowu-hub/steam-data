// 🏷️ LOGO gopalm START — ⚫⚪ GOpalm: GpLogo (gp-r0b 31a6bf6, Aowu: keep as is) moved word for word from GOpalm.html
// by rounds/gl-r26/gen_gopalm_logo.py (gl-r26, ⚫⚪ gp-r2 + 🎴 gr-17) · kinds main · wide · badge · looks classic · night
GameLogos.add('gopalm', (function () {
  const LOOK = {
    classic: {rim: ['#FCFFFE', '#DDEFEB', '#AFCBC7'], out: '#1C1F27', side: ['#454A57', '#15171D'], shadow: 'rgba(0,0,0,.42)',
      ink: ['#62656F', '#26272E', '#0A0A0D'], gloss: 'rgba(255,255,255,', bevel: 'rgba(255,255,255,.26)',
      pearl: ['#FFFFFF', '#F7E8FF', '#FFE4F0', '#E2FFF6', '#E4ECFF', '#FDF8FF'], pearlEdge: 'rgba(150,130,190,.55)',
      stone: ['#FFFFFF', '#F3F4F7', '#CDD1DA', '#9097A6'], dot: ['#777A83', '#16161A', '#050507'],
      spark: ['#FFFFFF', '#FFE9A8', '#FFC75A'], smoke: [236, 222, 242], glow: null,
      wood: ['#EDB876', '#CF8D45', '#9A5C26'], woodRim: '#5A3412', grid: 'rgba(92,52,16,.5)'},
    night: {rim: ['#FFFFFF', '#E6FAF5', '#BFE3DD'], out: '#0E1016', side: ['#3B4150', '#101218'], shadow: 'rgba(0,0,0,.6)',
      ink: ['#6C6F7A', '#2A2B33', '#0B0B0E'], gloss: 'rgba(255,255,255,', bevel: 'rgba(255,255,255,.3)',
      pearl: ['#FFFFFF', '#F4E4FF', '#FFE0EE', '#DDFFF4', '#E0E9FF', '#FFFFFF'], pearlEdge: 'rgba(150,130,190,.6)',
      stone: ['#FFFFFF', '#F5F6FA', '#D3D8E2', '#98A0B0'], dot: ['#7C808A', '#18181D', '#050507'],
      spark: ['#FFFFFF', '#FFF0BE', '#FFD27A'], smoke: [226, 214, 246], glow: 'rgba(170,230,255,.55)',
      wood: ['#EDB876', '#CF8D45', '#9A5C26'], woodRim: '#4A2A0E', grid: 'rgba(92,52,16,.5)'}
  };
  const BOX = {main: [640, 250], wide: [600, 176], badge: [100, 100]};
  const F = 100, FONT = '700 ' + F + 'px Fredoka, "Baloo 2", "Arial Rounded MT Bold", sans-serif';
  const cache = new Map(); let lastHoles = {};
  const lookOf = k => LOOK[k] || LOOK.classic;

  // ---- layout in font units (F = 100): G · O(stone) · p · a(pearl) · l · m on a gentle arc ----
  let LAY = null;
  function layout(){
    if (LAY) return LAY;
    const c = document.createElement('canvas').getContext('2d'); c.font = FONT;
    const mG = c.measureText('G'), capH = mG.actualBoundingBoxAscent || 70, D = capH * 1.08, track = 1;
    const chars = [{ch: 'G'}, {ch: 'O', stone: true}, {ch: 'p'}, {ch: 'a', pearl: true}, {ch: 'l'}, {ch: 'm'}];
    let x = 0, top = 0, bot = 0;
    chars.forEach(L => {
      if (L.stone){ L.w = D; L.asc = capH * 0.5 + D / 2 + 1; L.desc = D / 2 - capH * 0.5 + 1; }
      else { const m = c.measureText(L.ch); L.w = m.width; L.asc = m.actualBoundingBoxAscent || capH; L.desc = m.actualBoundingBoxDescent || 0; }
      L.x = x + L.w / 2; x += L.w + track + (L.stone ? 3 : 0);
    });
    const W = x - track, K = 0.17 * F, t0 = 0.3;
    chars.forEach(L => { const t = L.x / W; L.dy = K * ((t - t0) * (t - t0) - t0 * t0 * 0.5); L.rot = Math.atan(2 * K * (t - t0) / W) * 1.15; top = Math.min(top, L.dy - L.asc); bot = Math.max(bot, L.dy + L.desc); });
    LAY = {chars, W, capH, D, top, bot};
    return LAY;
  }

  // ---- small painters ----
  function star(g, x, y, r, col, a){
    g.save(); g.globalAlpha = a == null ? 1 : a; g.translate(x, y); g.beginPath();
    for (let i = 0; i < 8; i++){ const ang = i * Math.PI / 4, rr = i % 2 ? r * 0.26 : r; g.lineTo(Math.cos(ang - Math.PI / 2) * rr, Math.sin(ang - Math.PI / 2) * rr); }
    g.closePath(); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(0.45, col); gr.addColorStop(1, col);
    g.fillStyle = gr; g.shadowColor = col; g.shadowBlur = r * 0.9; g.fill(); g.restore();
  }
  function stoneBall(g, x, y, r, LK, black){   // a Go stone seen from the top-front: sphere shading + gloss
    g.save();
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r * 1.02), C = black ? LK.dot : LK.stone;
    if (black){ gr.addColorStop(0, C[0]); gr.addColorStop(0.45, C[1]); gr.addColorStop(1, C[2]); }
    else { gr.addColorStop(0, C[0]); gr.addColorStop(0.5, C[1]); gr.addColorStop(0.85, C[2]); gr.addColorStop(1, C[3]); }
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.beginPath(); g.ellipse(x - r * 0.28, y - r * 0.42, r * 0.42, r * 0.2, -0.45, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,' + (black ? 0.55 : 0.95) + ')'; g.fill();
    g.beginPath(); g.arc(x + r * 0.38, y + r * 0.42, r * 0.08, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,' + (black ? 0.25 : 0.6) + ')'; g.fill();
    g.restore();
  }
  // each letter in its own frame: centre-bottom on the arc, turned with it
  function each(g, s, ox, oy, fn){
    const Ly = layout();
    Ly.chars.forEach(L => { g.save(); g.translate(ox + L.x * s, oy + L.dy * s); g.rotate(L.rot); fn(L, Ly); g.restore(); });
  }
  function glyph(g, L, Ly, s, how){   // how: 'stroke' | 'fill'
    if (L.stone){ g.beginPath(); g.arc(0, -Ly.capH * 0.5 * s, Ly.D / 2 * s, 0, Math.PI * 2); how === 'fill' ? g.fill() : g.stroke(); return; }
    g.font = FONT.replace(F + 'px', (F * s).toFixed(2) + 'px'); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    how === 'fill' ? g.fillText(L.ch, 0, 0) : g.strokeText(L.ch, 0, 0);
  }

  // find closed letter holes (p · a) on a fill silhouette: flood the outside, what stays empty inside = a hole (gl-r25 method)
  function findHoles(cv){
    const w = cv.width, h = cv.height, A = cv.getContext('2d').getImageData(0, 0, w, h).data, seen = new Uint8Array(w * h), q = new Int32Array(w * h);
    const empty = i => A[i * 4 + 3] < 110;
    let qh = 0, qt = 0; const push = i => { if (!seen[i] && empty(i)){ seen[i] = 1; q[qt++] = i; } };
    for (let x = 0; x < w; x++){ push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++){ push(y * w); push(y * w + w - 1); }
    while (qh < qt){ const i = q[qh++], x = i % w; if (x > 0) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < w * (h - 1)) push(i + w); }
    const holes = [];
    for (let i0 = 0; i0 < w * h; i0++){
      if (seen[i0] || !empty(i0)) continue;
      qh = qt = 0; seen[i0] = 1; q[qt++] = i0; let sx = 0, sy = 0, n = 0, x0 = w, x1 = 0, y0 = h, y1 = 0; const pix = [];
      while (qh < qt){ const i = q[qh++], x = i % w, y = (i / w) | 0; sx += x; sy += y; n++; pix.push(i); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
        const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i >= w ? i - w : -1, i < w * (h - 1) ? i + w : -1];
        nb.forEach(j => { if (j >= 0 && !seen[j] && empty(j)){ seen[j] = 1; q[qt++] = j; } }); }
      if (n > 6) holes.push({x: sx / n, y: sy / n, n, r: Math.min(x1 - x0 + 1, y1 - y0 + 1) / 2, pix});
    }
    return holes;
  }

  // ---- the wordmark at scale s with its arc-box top-left at (ox, oy) ----
  function word(g, s, ox, oy, LK, opt){
    opt = opt || {}; const Ly = layout(), rim = 8.5 * s, out = 2.6 * s, depth = (opt.depth == null ? 7 : opt.depth) * s;
    const bx = ox + (rim + out), by = oy + (rim + out) - Ly.top * s;   // the arc's baseline origin
    g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.miterLimit = 2;
    // 1 · soft drop shadow + extruded dark side
    if (LK.glow){ g.save(); g.shadowColor = LK.glow; g.shadowBlur = 16 * s; g.strokeStyle = LK.out; g.lineWidth = 2 * (rim + out); each(g, s, bx, by, L => glyph(g, L, Ly, s, 'stroke')); g.restore(); }   // 🌙 night: a cool halo
    g.save(); g.shadowColor = LK.shadow; g.shadowBlur = 9 * s; g.shadowOffsetY = depth * 0.9; g.strokeStyle = LK.side[1]; g.fillStyle = LK.side[1]; g.lineWidth = 2 * (rim + out);
    each(g, s, bx, by + depth, L => { glyph(g, L, Ly, s, 'stroke'); }); g.restore();
    const steps = Math.max(2, Math.round(depth / Math.max(1, s * 1.6)));
    for (let k = steps; k >= 1; k--){ const t = k / steps; g.strokeStyle = t > 0.5 ? LK.side[1] : LK.side[0]; g.lineWidth = 2 * (rim + out); each(g, s, bx, by + depth * t, L => glyph(g, L, Ly, s, 'stroke')); }
    // 2 · dark outline + 3 · pale mint rim (a vertical sheen per letter)
    g.strokeStyle = LK.out; g.lineWidth = 2 * (rim + out); each(g, s, bx, by, L => glyph(g, L, Ly, s, 'stroke'));
    each(g, s, bx, by, L => { const gr = g.createLinearGradient(0, -L.asc * s - rim, 0, (L.desc + 4) * s + rim); gr.addColorStop(0, LK.rim[0]); gr.addColorStop(0.55, LK.rim[1]); gr.addColorStop(1, LK.rim[2]);
      g.strokeStyle = gr; g.lineWidth = 2 * rim; glyph(g, L, Ly, s, 'stroke'); });
    // 4 · the letter faces on their own layer (gloss + bevel stay inside the letters)
    const cw = g.canvas.width, ch = g.canvas.height, lay = document.createElement('canvas'); lay.width = cw; lay.height = ch; const f = lay.getContext('2d');
    f.setTransform(g.getTransform());
    each(f, s, bx, by, L => {
      if (L.stone){ f.fillStyle = '#000'; glyph(f, L, Ly, s, 'fill'); return; }
      const gr = f.createLinearGradient(-L.w * 0.4 * s, -L.asc * s, L.w * 0.3 * s, L.desc * s + 2);
      if (L.pearl){ LK.pearl.forEach((c, i) => gr.addColorStop(i / (LK.pearl.length - 1), c)); }
      else { gr.addColorStop(0, LK.ink[0]); gr.addColorStop(0.42, LK.ink[1]); gr.addColorStop(1, LK.ink[2]); }
      f.fillStyle = gr; glyph(f, L, Ly, s, 'fill');
    });
    // holes = where the fills leave closed gaps → pale ring + a tiny black stone (the picture's p · a)
    const holes = opt.holes === false ? [] : findHoles(lay).filter(hh => hh.n < cw * ch * 0.02);
    if (holes.length){
      const hc = document.createElement('canvas'); hc.width = cw; hc.height = ch; const hx = hc.getContext('2d'), im = hx.createImageData(cw, ch), [r, gg, b] = [1, 3, 5].map(k => parseInt(LK.rim[1].substr(k, 2), 16));
      holes.forEach(hh => hh.pix.forEach(i => { im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b; im.data[i * 4 + 3] = 255; })); hx.putImageData(im, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hc, 0, 0); g.restore();
    }
    f.save(); f.globalCompositeOperation = 'source-atop';
    each(f, s, bx, by, L => {
      if (L.stone) return;
      const a = L.asc * s, w = L.w * s;
      const sh = f.createLinearGradient(0, -a, 0, (L.desc + 2) * s); sh.addColorStop(0, f.globalAlpha ? 'rgba(255,255,255,.0)' : 'rgba(255,255,255,0)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, L.pearl ? 'rgba(120,100,170,.22)' : 'rgba(0,0,0,.35)');
      f.fillStyle = sh; f.fillRect(-w, -a - 10 * s, w * 2, a + (L.desc + 20) * s);
      // the glossy streak top-left + a small round shine
      f.fillStyle = LK.gloss + (L.pearl ? 0.95 : 0.78) + ')';
      f.beginPath(); f.ellipse(-w * 0.16, -a * 0.84, Math.max(3 * s, w * 0.17), Math.max(1.6 * s, a * 0.075), -0.35, 0, Math.PI * 2); f.fill();
      f.beginPath(); f.arc(w * 0.12, -a * 0.86, Math.max(1.4 * s, a * 0.04), 0, Math.PI * 2); f.fill();
    });
    // inner bevel: a thin lit crescent on the top-left edge of each face (the letter minus itself moved down-right — strokeText would show
    // the overlapping contours inside Fredoka's p · a · m)
    const bv = document.createElement('canvas'); bv.width = cw; bv.height = ch; const v = bv.getContext('2d'); v.setTransform(g.getTransform());
    each(v, s, bx, by, L => { if (L.stone) return; v.fillStyle = L.pearl ? LK.pearlEdge : LK.bevel; glyph(v, L, Ly, s, 'fill'); });
    v.globalCompositeOperation = 'destination-out'; each(v, s, bx + 2.2 * s, by + 2.6 * s, L => { if (L.stone) return; v.fillStyle = '#000'; glyph(v, L, Ly, s, 'fill'); });
    f.setTransform(1, 0, 0, 1, 0, 0); f.drawImage(bv, 0, 0);
    f.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(lay, 0, 0); g.restore();
    // 5 · the white-stone "O" + tiny black stones in the holes
    each(g, s, bx, by, L => { if (L.stone) stoneBall(g, 0, -Ly.capH * 0.5 * s, Ly.D / 2 * s, LK, false); });
    if (holes.length){ const T = g.getTransform(), inv = T.inverse();
      holes.forEach(hh => { const p = inv.transformPoint({x: hh.x, y: hh.y}), rr = hh.r / Math.hypot(T.a, T.b); stoneBall(g, p.x, p.y, Math.max(1.2 * s, rr * 0.62), LK, true); }); }
    g.restore();
    return {holes: holes.map(hh => ({x: Math.round(hh.x), y: Math.round(hh.y), r: Math.round(hh.r)}))};
  }
  const wordSize = (s, depth) => { const Ly = layout(), e = (8.5 + 2.6) * s; return {w: Ly.W * s + 2 * e, h: (Ly.bot - Ly.top) * s + 2 * e + (depth == null ? 7 : depth) * s + 4 * s}; };

  function smoke(g, x, y, s, LK){   // a soft curl rising after the "m" (the trick's puff)
    g.save(); g.lineCap = 'round'; g.shadowColor = 'rgba(' + LK.smoke.join(',') + ',.8)'; g.shadowBlur = 6 * s;
    [[1, 0.5, 0], [0.7, 0.34, 1]].forEach(([k, a, j]) => {
      const X = x + j * 10 * s, Y = y - j * 4 * s, gr = g.createLinearGradient(0, Y, 0, Y - 60 * s * k);
      gr.addColorStop(0, 'rgba(' + LK.smoke.join(',') + ',' + a + ')'); gr.addColorStop(1, 'rgba(' + LK.smoke.join(',') + ',0)');
      g.strokeStyle = gr; g.lineWidth = 7 * s * k; g.beginPath(); g.moveTo(X, Y);
      g.bezierCurveTo(X + 14 * s * k, Y - 10 * s * k, X - 8 * s * k, Y - 26 * s * k, X + 6 * s * k, Y - 38 * s * k);
      g.bezierCurveTo(X + 16 * s * k, Y - 46 * s * k, X + 4 * s * k, Y - 60 * s * k, X - 6 * s * k, Y - 54 * s * k); g.stroke();
    });
    g.restore();
  }

  // ---- kinds ----
  function paint(g, kind, W, H, LK){
    const out = {};
    if (kind === 'badge'){
      const S = Math.min(W, H), x0 = (W - S) / 2, y0 = (H - S) / 2, R = S * 0.2, P = S * 0.05;
      g.save(); g.beginPath(); g.roundRect(x0 + P, y0 + P, S - 2 * P, S - 2 * P, R);
      const wd = g.createLinearGradient(x0, y0, x0 + S, y0 + S); wd.addColorStop(0, LK.wood[0]); wd.addColorStop(0.55, LK.wood[1]); wd.addColorStop(1, LK.wood[2]);
      g.fillStyle = wd; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = S * 0.06; g.shadowOffsetY = S * 0.03; g.fill(); g.shadowColor = 'transparent';
      g.clip(); g.strokeStyle = LK.grid; g.lineWidth = Math.max(1, S * 0.012);
      for (let i = 1; i < 5; i++){ const t = x0 + P + (S - 2 * P) * i / 5; g.beginPath(); g.moveTo(t, y0); g.lineTo(t, y0 + S); g.stroke(); g.beginPath(); g.moveTo(x0, y0 + P + (S - 2 * P) * i / 5); g.lineTo(x0 + S, y0 + P + (S - 2 * P) * i / 5); g.stroke(); }
      g.restore();
      g.save(); g.beginPath(); g.roundRect(x0 + P, y0 + P, S - 2 * P, S - 2 * P, R); g.lineWidth = Math.max(1.5, S * 0.035); g.strokeStyle = LK.woodRim; g.stroke(); g.restore();
      // "G" + the white stone side by side (same materials as the wordmark), a little tilted
      const s = S / 205, Ly = layout(), G0 = Ly.chars[0], rim = 8.5 * s, ou = 2.6 * s, k = 1.5, gx = x0 + S * 0.33, gy = y0 + S * 0.71, sx = x0 + S * 0.675, sy = y0 + S * 0.49, sr = S * 0.185;
      g.save(); g.lineJoin = 'round'; g.translate(gx, gy); g.rotate(-0.07);
      g.font = FONT.replace(F + 'px', (F * s * k).toFixed(2) + 'px'); g.textAlign = 'center';
      g.strokeStyle = LK.side[1]; g.lineWidth = 2 * (rim + ou) * k * 0.8; g.strokeText('G', 0, 4 * s * k); g.strokeStyle = LK.out; g.strokeText('G', 0, 0);
      const rg = g.createLinearGradient(0, -G0.asc * s * k, 0, 0); rg.addColorStop(0, LK.rim[0]); rg.addColorStop(1, LK.rim[2]); g.strokeStyle = rg; g.lineWidth = 2 * rim * k * 0.8; g.strokeText('G', 0, 0);
      const ig = g.createLinearGradient(-30 * s * k, -70 * s * k, 20 * s * k, 0); ig.addColorStop(0, LK.ink[0]); ig.addColorStop(0.45, LK.ink[1]); ig.addColorStop(1, LK.ink[2]); g.fillStyle = ig; g.fillText('G', 0, 0);
      g.fillStyle = LK.gloss + '0.8)'; g.beginPath(); g.ellipse(-11 * s * k, -G0.asc * s * k * 0.86, 9 * s * k, 3.4 * s * k, -0.35, 0, Math.PI * 2); g.fill();
      g.restore();
      g.save(); const e = (rim + ou) * k * 0.8; g.beginPath(); g.arc(sx, sy + 4 * s * k, sr + e, 0, Math.PI * 2); g.fillStyle = LK.side[1]; g.fill();
      g.beginPath(); g.arc(sx, sy, sr + e, 0, Math.PI * 2); g.fillStyle = LK.out; g.fill();
      const rr = g.createLinearGradient(0, sy - sr, 0, sy + sr); rr.addColorStop(0, LK.rim[0]); rr.addColorStop(1, LK.rim[2]); g.beginPath(); g.arc(sx, sy, sr + rim * k * 0.8, 0, Math.PI * 2); g.fillStyle = rr; g.fill(); g.restore();
      stoneBall(g, sx, sy, sr, LK, false);
      star(g, x0 + S * 0.86, y0 + S * 0.2, S * 0.075, LK.spark[1]); star(g, x0 + S * 0.8, y0 + S * 0.83, S * 0.045, LK.spark[2], 0.9);
      return out;
    }
    const depth = 7, base = wordSize(1, depth), padX = kind === 'main' ? W * 0.07 : W * 0.035, padY = kind === 'main' ? H * 0.12 : H * 0.06;
    const s = Math.min((W - 2 * padX) / base.w, (H - 2 * padY) / base.h), ws = wordSize(s, depth), ox = (W - ws.w) / 2, oy = (H - ws.h) / 2 - (kind === 'main' ? H * 0.02 : 0);
    if (kind === 'main'){
      const Ly = layout(), m = Ly.chars[5], e = 11.1 * s, mx = ox + e + (m.x + m.w * 0.5) * s + 16 * s, my = oy + e - Ly.top * s + m.dy * s;
      smoke(g, mx, my + 2 * s, s, LK);
    }
    const r = word(g, s, ox, oy, LK, {depth}); out.holes = r.holes;
    if (kind === 'main'){
      const Ly = layout(), e = 11.1 * s, X = t => ox + e + t * Ly.W * s, Yb = oy + e - Ly.top * s;
      star(g, X(0.985), Yb - Ly.capH * 1.15 * s, 9 * s, LK.spark[2]);
      star(g, X(0.93), Yb - Ly.capH * 1.42 * s, 5 * s, LK.spark[1], 0.9);
      star(g, X(0.0) - 4 * s, Yb - Ly.capH * 1.05 * s, 6 * s, LK.spark[1], 0.85);
      star(g, X(0.4), Yb + 30 * s, 6.5 * s, LK.spark[2], 0.95);
      star(g, X(0.62), Yb + 26 * s, 4.5 * s, LK.spark[1], 0.9);
      [[0.47, 36], [0.55, 22], [0.7, 34]].forEach(([t, dy]) => { g.beginPath(); g.arc(X(t), Yb + dy * s, 1.6 * s, 0, Math.PI * 2); g.fillStyle = LK.spark[1]; g.fill(); });
    } else star(g, ox + ws.w - 10 * s, oy + 14 * s, 6 * s, LK.spark[2], 0.95);
    return out;
  }

  /* 🆕 gl-r26 (🏷️ logo chat): the kit door. GameLogos hands a canvas already sized px × dpr (= GpLogo.pic's W × H); GpLogo paints on a fresh
     canvas of that size with its own maths, then it is copied over. LAY is measured again each paint (the kit drops its cache when the web fonts arrive). */
  function kitPaint(g, kind, LK){
    LAY = null;
    const cv = g.canvas, c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    paint(c.getContext('2d'), kind, c.width, c.height, LK);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
  }
  return {BOX: BOX, LOOK: LOOK, paint: function (g, kind, T, px) { kitPaint(g, kind, T); }};
})());
// 🏷️ LOGO gopalm END
