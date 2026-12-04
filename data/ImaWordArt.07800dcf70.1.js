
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
  const DRAW = {SAND: sand, CUP: cup};
  const drawn = w => !!(w && DRAW[String(w).toUpperCase()]);
  // ✏️ IwArt.part(g, ch, word, x, y, size[, alpha]) — the word's own drawing when it has one, else the centred emoji (IwArt.pic)
  function part(g, ch, w, x, y, size, alpha){
    const d = w && DRAW[String(w).toUpperCase()];
    if(!d) return pic(g, ch, x, y, size, alpha);
    if(!(size > 0.5)) return;
    const a0 = g.globalAlpha; g.save(); g.translate(x, y); const k = size * 1.1 / 100; g.scale(k, k);   // ×1.1 = fills the card like an emoji does if(alpha != null) g.globalAlpha = a0 * alpha;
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
      if(mood === 'sleep'){ g.fillStyle = 'rgba(255,244,214,.85)'; g.font = '700 6px Fredoka, sans-serif'; g.textAlign = 'center'; const zz = (t * 0.7) % 1; g.globalAlpha = 1 - zz; g.fillText('z', 9 + zz * 4, hy - 10 - zz * 8); g.globalAlpha = 1; }
    }
    // the crate front (planks) — Jumbles hides behind it
    const cg = g.createLinearGradient(0, -22, 0, 0); cg.addColorStop(0, '#D08F54'); cg.addColorStop(1, '#A8693A');
    g.fillStyle = cg; rr(g, -17, -22, 34, 22, 2.5); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,50,20,.55)'; g.lineWidth = 1; [-11, -4].forEach(py => { g.beginPath(); g.moveTo(-16, py); g.lineTo(16, py); g.stroke(); });
    g.beginPath(); g.moveTo(-15, -21); g.lineTo(15, -1); g.stroke();
    g.fillStyle = '#FFE9B8'; g.font = '800 6.5px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ABC', 0, -15.5);
    g.restore();
  }
  const crateTop = (x, y, k) => [x, y - 24 * k];
  const jumblesBox = (x, y, k) => ({l: x - 18 * k, t: y - 54 * k, r: x + 34 * k, b: y});

  return {pic, picSprite, part, drawn, DRAWN: Object.keys(DRAW), THROW, timeline, throwPose, mixo, mixoTop, mixoBox, jumbles, paw, crateTop, jumblesBox, VERSION: 'iw-r4b'};
})();
