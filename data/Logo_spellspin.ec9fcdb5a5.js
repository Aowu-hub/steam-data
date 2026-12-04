// 🏷️ LOGO spellspin START — 🌀 SpellSpin: the code logo (ss-r0) moved word for word from SpellspinArt.html (logoTo + tile · trail · plant)
// by rounds/gl-r27/gen_spellspin_logo.py (gl-r27, 🎴 gr-18) · kinds main · wide 🆕 · badge 🆕 · one look (classic)
GameLogos.add('spellspin', (function () {
  'use strict';
  const TAU = Math.PI * 2, FONT = '"Fredoka","Baloo 2","Nunito",sans-serif';
  const C = {ink: '#2A1450', cream: '#FFF4DC', cream2: '#F3DDB2', edge: '#C9A774', letter: '#3B2466', p1: '#B46CFF', p2: '#7C5CFF', t1: '#3FE0CF', t2: '#22B8C5', glow: '#C9A8FF'};
  function rr(g, x, y, w, h, r){ r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function sparkle(g, x, y, r, a, col){ if(r <= 0 || a <= 0) return; g.save(); g.globalAlpha *= Math.min(1, a); g.fillStyle = col || '#FFFFFF'; g.beginPath();
    g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.restore(); }
  const RAINBOW = ['#FF6FAE', '#FFB84D', '#FFE45C', '#6BE38F', '#4FC8FF', '#9B7BFF'];

  /* ---------- 🔤 one cream letter tile (the logo's tiles = the game's tiles) ---------- */
  // st: 'idle' | 'on' (picked in a swipe) | 'grid' (found, in the crossword) | 'hint' (opened by 💡) | 'empty' (a crossword square still to find) | 'new' (just landed)
  // 🔤 ss-r1: S.skin = a 🔤 LetterSkins look the player picked ('spell' / null = this cream Spell tile, drawn here)
  const S = {skin: null};
  function skinTile(g, x, y, s, ch, st){
    const px = Math.max(12, Math.round(s / 4) * 4), c = LetterSkins.canvasFor(S.skin, ch, px, {upper: true, state: st === 'on' ? 'lit' : ''}), k = s / px, lift = st === 'on' ? s * 0.06 : 0;
    g.save(); if(st === 'on' || st === 'new'){ g.shadowColor = st === 'on' ? '#FFE680' : '#FFFFFF'; g.shadowBlur = s * 0.45; }
    if(st === 'hint') g.globalAlpha *= 0.72;   // opened by 💡, word not found yet
    g.drawImage(c, x - c.width * k / 2, y - lift - c.height * k / 2, c.width * k, c.height * k); g.restore();
  }
  function tile(g, x, y, s, ch, st, o){
    if(S.skin && S.skin !== 'spell' && st !== 'empty' && ch && window.LetterSkins && LetterSkins.SKINS[S.skin]) return skinTile(g, x, y, s, ch, st);
    o = o || {}; const r = s * 0.2, h = s, w = s, lift = st === 'on' ? s * 0.06 : 0;
    g.save(); g.translate(x, y - lift);
    if(st === 'empty'){
      g.fillStyle = 'rgba(255,255,255,.16)'; rr(g, -w / 2, -h / 2, w, h, r); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = Math.max(1, s * 0.05); g.stroke(); g.restore(); return; }
    if(st === 'on' || st === 'new'){ g.shadowColor = st === 'on' ? '#FFE680' : '#FFFFFF'; g.shadowBlur = s * 0.45; }
    g.fillStyle = 'rgba(42,20,80,.35)'; rr(g, -w / 2, -h / 2 + s * 0.08, w, h, r); g.fill(); g.shadowBlur = 0;   // the tile's thickness
    const gr = g.createLinearGradient(0, -h / 2, 0, h / 2);
    if(st === 'on'){ gr.addColorStop(0, '#FFF6B8'); gr.addColorStop(1, '#FFC94A'); }
    else if(st === 'hint'){ gr.addColorStop(0, '#E9E2FF'); gr.addColorStop(1, '#C9BCF5'); }
    else { gr.addColorStop(0, C.cream); gr.addColorStop(1, C.cream2); }
    g.fillStyle = gr; rr(g, -w / 2, -h / 2, w, h, r); g.fill();
    g.strokeStyle = st === 'on' ? '#C98A10' : C.edge; g.lineWidth = Math.max(1, s * 0.045); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; rr(g, -w / 2 + s * 0.1, -h / 2 + s * 0.07, w - s * 0.2, s * 0.16, s * 0.08); g.fill();   // top shine
    if(ch){ g.fillStyle = st === 'hint' ? '#6A58B8' : C.letter; g.font = '700 ' + Math.round(s * 0.62) + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(ch, 0, s * 0.05); }
    g.restore();
  }

  /* ---------- 🌀 the letter wheel = a spell circle ---------- */
  // returns the tile centres [{x, y}] (so the page hit-tests the SAME spots it draws)

  function trail(g, pts, w, t){
    if(pts.length < 2) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for(let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y); };
    g.shadowColor = '#FFFFFF'; g.shadowBlur = w * 2.2; g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = w * 1.9; path(); g.stroke(); g.shadowBlur = 0;
    const a = pts[0], b = pts[pts.length - 1], gr = g.createLinearGradient(a.x, a.y, b.x + 0.01, b.y + 0.01);
    RAINBOW.forEach((c, i) => gr.addColorStop(i / (RAINBOW.length - 1), c)); g.strokeStyle = gr; g.lineWidth = w; path(); g.stroke();
    for(let i = 0; i < pts.length - 1; i++){ const q = (t * 1.4 + i * 0.3) % 1, x = pts[i].x + (pts[i + 1].x - pts[i].x) * q, y = pts[i].y + (pts[i + 1].y - pts[i].y) * q; sparkle(g, x, y, w * 0.9, 0.9); }
    g.restore();
  }

  function plant(g, k, x, y, s, t, i){
    const sway = Math.sin(t * 1.6) * s * 0.03;
    if(k === 'tree'){ g.fillStyle = '#7A4E2D'; g.fillRect(x - s * 0.07, y - s * 0.55, s * 0.14, s * 0.55);
      const cols = [['#5ED37E', '#2F9A5A'], ['#FF9CC8', '#E0629B'], ['#FFD45C', '#E0A21F']][i % 3]; const gr = g.createRadialGradient(x - s * 0.15 + sway, y - s * 0.95, s * 0.05, x + sway, y - s * 0.8, s * 0.55);
      gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.beginPath(); g.arc(x + sway, y - s * 0.82, s * 0.42, 0, TAU); g.arc(x - s * 0.25 + sway, y - s * 0.66, s * 0.28, 0, TAU); g.arc(x + s * 0.26 + sway, y - s * 0.64, s * 0.3, 0, TAU); g.fill(); }
    else if(k === 'bush'){ g.fillStyle = '#3FA866'; g.beginPath(); g.arc(x - s * 0.18, y - s * 0.16, s * 0.2, 0, TAU); g.arc(x + s * 0.16, y - s * 0.16, s * 0.22, 0, TAU); g.arc(x, y - s * 0.28, s * 0.24, 0, TAU); g.fill();
      g.fillStyle = '#FFE36B'; g.beginPath(); g.arc(x + s * 0.05, y - s * 0.32, s * 0.05, 0, TAU); g.fill(); }
    else { g.strokeStyle = '#2F8F4E'; g.lineWidth = Math.max(1, s * 0.05); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + sway, y - s * 0.25, x + sway * 2, y - s * 0.45); g.stroke();
      const c = ['#FF7BB0', '#FFD45C', '#8FD3FF', '#C59BFF'][i % 4]; g.fillStyle = c; for(let j = 0; j < 5; j++){ const a = j * TAU / 5 + t * 0.3; g.beginPath(); g.arc(x + sway * 2 + Math.cos(a) * s * 0.1, y - s * 0.47 + Math.sin(a) * s * 0.1, s * 0.08, 0, TAU); g.fill(); }
      g.fillStyle = '#FFF4B0'; g.beginPath(); g.arc(x + sway * 2, y - s * 0.47, s * 0.06, 0, TAU); g.fill(); }
  }

  /* ---------- 🏷️ the code logo: glossy purple → teal "SpellSpin", a ring of upright tiles spelling S P E L L S P I N, a rainbow swipe linking S-P-I-N ---------- */
  const LOGO_W = 760, LOGO_H = 420, RING = 'SPELLSPIN'.split('');
  function logoTo(g, W, H, t){
    const k = Math.min(W / LOGO_W, H / LOGO_H); g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-LOGO_W / 2, -LOGO_H / 2); t = t || 0;
    const cx = 380, cy = 198, rx = 320, ry = 160;
    // the glow behind it all
    let gr = g.createRadialGradient(cx, cy, 30, cx, cy, 360); gr.addColorStop(0, 'rgba(180,120,255,.40)'); gr.addColorStop(1, 'rgba(60,224,207,0)'); g.fillStyle = gr; g.fillRect(0, 0, LOGO_W, LOGO_H);
    // grassy hill with crossword bits + little trees (bottom)
    g.fillStyle = '#3FA866'; g.beginPath(); g.ellipse(cx, 392, 230, 34, 0, Math.PI, 0); g.fill(); g.fillStyle = '#6BD17A'; g.beginPath(); g.ellipse(cx - 30, 386, 170, 22, 0, Math.PI, 0); g.fill();
    [[190, 372, 0], [560, 370, 1], [610, 378, 0], [150, 382, 2]].forEach(([x, y, i]) => plant(g, 'tree', x, y, 52, t, i));
    [[300, 380], [330, 380], [330, 352], [460, 378], [490, 378], [490, 350]].forEach(([x, y]) => tile(g, x, y, 26, '', 'idle'));
    // tile ring: "SPELL" over the top + "SPIN" under the bottom, both read left → right (a ring like the game's wheel), tiles upright
    const TOP = [215, 242.5, 270, 297.5, 325], BOT = [146, 112, 78, 44], at = d => ({x: cx + Math.cos(d * Math.PI / 180) * rx, y: cy + Math.sin(d * Math.PI / 180) * ry});
    const ring = TOP.map(at).concat(BOT.map(at));
    trail(g, ring.slice(5), 12, t);   // the swipe that spells S-P-I-N
    RING.forEach((ch, i) => { const p = ring[i]; tile(g, p.x, p.y + Math.sin(t * 2 + i) * 3, 58, ch, i >= 5 ? 'on' : 'idle'); });
    // sparkles
    for(let i = 0; i < 14; i++){ const a = i * 2.39, d = 120 + (i * 37) % 170; sparkle(g, cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d * 0.55, 6 + (i % 3) * 3, 0.5 + 0.4 * Math.sin(t * 3 + i), i % 2 ? '#FFFFFF' : '#FFE680'); }
    // the wordmark
    const text = 'SpellSpin', size = 122; g.font = '700 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = cx, ty = cy + 6;
    g.lineJoin = 'round'; g.shadowColor = 'rgba(180,120,255,.9)'; g.shadowBlur = 34; g.strokeStyle = C.ink; g.lineWidth = 26; g.strokeText(text, tx, ty); g.shadowBlur = 0;
    g.strokeStyle = '#4A2A8A'; g.lineWidth = 16; g.strokeText(text, tx, ty + 5);
    gr = g.createLinearGradient(tx - 330, 0, tx + 330, 0); gr.addColorStop(0, '#C77DFF'); gr.addColorStop(0.45, '#8B7BFF'); gr.addColorStop(0.7, '#4FD9D0'); gr.addColorStop(1, '#3FE0B8');
    g.fillStyle = gr; g.fillText(text, tx, ty);
    // glossy top light: the same text, clipped to its top half, white → clear
    g.save(); g.beginPath(); g.rect(0, ty - size * 0.55, LOGO_W, size * 0.36); g.clip(); const sh = g.createLinearGradient(0, ty - size * 0.55, 0, ty - size * 0.18);
    sh.addColorStop(0, 'rgba(255,255,255,.75)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillText(text, tx, ty); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.strokeText(text, tx, ty);
    g.restore();
  }
  function logo(w){ const c = document.createElement('canvas'); const k = (w || LOGO_W) / LOGO_W; c.width = Math.round(LOGO_W * k); c.height = Math.round(LOGO_H * k); logoTo(c.getContext('2d'), c.width, c.height, 0.6); return c; }

  /* 🆕 gl-r27 (🏷️ logo chat): the wordmark steps of logoTo (ink halo · purple drop · purple → teal face · glossy top · white rim), at any size */
  function word(g, tx, ty, size){
    const k = size / 122, text = 'SpellSpin'; g.save(); g.font = '700 ' + size + 'px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.shadowColor = 'rgba(180,120,255,.9)'; g.shadowBlur = 34 * k; g.strokeStyle = C.ink; g.lineWidth = 26 * k; g.strokeText(text, tx, ty); g.shadowBlur = 0;
    g.strokeStyle = '#4A2A8A'; g.lineWidth = 16 * k; g.strokeText(text, tx, ty + 5 * k);
    const gr = g.createLinearGradient(tx - 330 * k, 0, tx + 330 * k, 0); gr.addColorStop(0, '#C77DFF'); gr.addColorStop(0.45, '#8B7BFF'); gr.addColorStop(0.7, '#4FD9D0'); gr.addColorStop(1, '#3FE0B8');
    g.fillStyle = gr; g.fillText(text, tx, ty);
    g.save(); g.beginPath(); g.rect(tx - 400 * k, ty - size * 0.55, 800 * k, size * 0.36); g.clip(); const sh = g.createLinearGradient(0, ty - size * 0.55, 0, ty - size * 0.18);
    sh.addColorStop(0, 'rgba(255,255,255,.75)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sh; g.fillText(text, tx, ty); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3 * k; g.strokeText(text, tx, ty);
    g.restore();
  }
  function wide(g, small){   // 760 × 200: S-P-I-N tiles on the rainbow swipe (left) + the wordmark (right)
    const pts = [{x: 36, y: 134}, {x: 82, y: 86}, {x: 132, y: 66}, {x: 180, y: 86}];
    g.save(); g.translate(490, 100); g.scale(1, 0.32); const gr = g.createRadialGradient(0, 0, 20, 0, 0, 280); gr.addColorStop(0, 'rgba(180,120,255,.30)'); gr.addColorStop(1, 'rgba(60,224,207,0)'); g.fillStyle = gr; g.fillRect(-280, -280, 560, 560); g.restore();   // a soft oval glow (never cut by the box)
    trail(g, pts, small ? 12 : 9, 0.6);
    'SPIN'.split('').forEach((ch, i) => tile(g, pts[i].x, pts[i].y, 48, ch, 'on'));
    if(!small) for(let i = 0; i < 6; i++){ const a = i * 2.39; sparkle(g, 490 + Math.cos(a) * (150 + i * 30), 100 + Math.sin(a) * 74, 6 + (i % 3) * 3, 0.85, i % 2 ? '#FFFFFF' : '#FFE680'); }
    word(g, 492, 110, 112);
  }
  function icon(g, small){   // 200 × 200: a glowing cream "S" tile in a purple → teal disc, the rainbow swipe round it
    const cx = 100, cy = 100, R = 86;
    g.save(); g.shadowColor = 'rgba(180,120,255,.9)'; g.shadowBlur = 16; g.fillStyle = C.ink; g.beginPath(); g.arc(cx, cy, R + 6, 0, TAU); g.fill(); g.restore();
    let gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R); gr.addColorStop(0, C.p1); gr.addColorStop(0.5, C.p2); gr.addColorStop(1, C.t1);
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    gr = g.createRadialGradient(cx - 30, cy - 40, 4, cx, cy, R); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
    const arc = []; for(let i = 0; i <= 8; i++){ const a = Math.PI * (0.78 + i * 0.12); arc.push({x: cx + Math.cos(a) * 62, y: cy + Math.sin(a) * 62}); }
    trail(g, arc, small ? 10 : 7, 0.6);
    tile(g, cx + 4, cy + 6, small ? 92 : 80, 'S', 'on');
    if(!small){ sparkle(g, cx + 54, cy - 50, 11, 1, '#FFE680'); sparkle(g, cx - 56, cy + 50, 7, 0.9, '#FFFFFF'); }
  }
  const BOX = {main: [LOGO_W, LOGO_H], wide: [760, 200], badge: [200, 200]};
  const LOOK = {classic: {}};   // one look, as the game
  return {BOX: BOX, LOOK: LOOK, paint: function (g, kind, T, px) {
    if(kind === 'main'){ logoTo(g, LOGO_W, LOGO_H, 0.6); return; }   // = SpellArt.logo() (pixel-same at its own 760 px); painted on the kit's canvas, so the kit scales its glow — the game's 34 px glow doesn't shrink and swallows a tiny picture
    if(kind === 'wide') wide(g, px < 320); else icon(g, px < 110);
  }};
})());
// 🏷️ LOGO spellspin END
