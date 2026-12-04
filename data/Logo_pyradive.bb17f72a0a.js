// 🏷️ LOGO pyradive START — 🔥 PyraDive: PyraLogo (pd-7, Aowu 2026-11-15) moved word for word from PyraDive.html
// by rounds/gl-r26/gen_pyradive_logo.py (gl-r26, 📡 lk-8g Station card) · kinds main · wide · badge 🆕 · sport badges spike · strike · spark · looks = the 8 arenas
GameLogos.add('pyradive', (function () {
  const SPORT = {
    spike: {name: 'Spike', ac: '#FF6A1A', ball: 'volley', court: 'net'},
    strike: {name: 'Strike', ac: '#FFC21A', ball: 'takraw', court: 'net'},
    spark: {name: 'Spark', ac: '#3CC8FF', ball: 'spark', court: 'table'}
  };
  const THEME = {   // glow · rim (2 metal stops) · back (centre, edge) · fire (tip, mid, base)
    classic: {glow: '#FF7A1A', rim: ['#FFE08A', '#B8741E'], back: ['#2A1208', '#07040A'], fire: ['#FFF3A0', '#FF8A1E', '#C2180A']},
    fair:    {glow: '#FFB347', rim: ['#FFE7B0', '#9C5A2A'], back: ['#3A1A30', '#120612'], fire: ['#FFF3A0', '#FF9A3C', '#B8301A']},
    jungle:  {glow: '#9BE15D', rim: ['#F6E7A0', '#7A6A2A'], back: ['#1E2A10', '#070A04'], fire: ['#FFF3A0', '#FF9A2A', '#C2380A']},
    coral:   {glow: '#3BE0D0', rim: ['#E8FBFF', '#3A8AA0'], back: ['#06324A', '#020C14'], fire: ['#E8FFFF', '#3BE0D0', '#E9707A']},
    neon:    {glow: '#FF2BD6', rim: ['#B8F3FF', '#3C5CFF'], back: ['#1A0A3C', '#05020E'], fire: ['#FFFFFF', '#3CF2FF', '#FF2BD6']},
    robot:   {glow: '#FFD23F', rim: ['#E6ECF2', '#5A6676'], back: ['#232B36', '#0A0D12'], fire: ['#FFF7C0', '#FFD23F', '#E0601A']},
    moon:    {glow: '#B8C6FF', rim: ['#FFFFFF', '#7A7C90'], back: ['#151933', '#010208'], fire: ['#FFFFFF', '#B8C6FF', '#5B4EFF']},
    olympus: {glow: '#FFC94A', rim: ['#FFF4C8', '#C9962A'], back: ['#2C5A8C', '#0E2440'], fire: ['#FFFFFF', '#FFD86A', '#E08A1A']}
  };
  const FONT = (w, px) => w + ' ' + px + 'px Fredoka, Nunito, "Arial Rounded MT Bold", sans-serif';
  const cache = {}; let SC = 1;   // SC = current scale (shadow blur is not scaled by the canvas transform)
  const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };
  const rad = (g, x, y, r, st) => { const q = g.createRadialGradient(x, y - r * 0.35, r * 0.05, x, y, r); st.forEach((c, i) => q.addColorStop(i / (st.length - 1), c)); return q; };

  function shield(g){   // unit shield: 200 wide, 240 tall, centre (0,0)
    g.beginPath(); g.moveTo(-100, -104); g.lineTo(-28, -104); g.quadraticCurveTo(0, -122, 28, -104); g.lineTo(100, -104);
    g.lineTo(100, 4); g.quadraticCurveTo(96, 80, 0, 120); g.quadraticCurveTo(-96, 80, -100, 4); g.closePath();
  }
  function flames(g, T, y0, w, h, n, seed){   // a row of flame tongues standing on y0
    g.fillStyle = lin(g, 0, y0 - h, 0, y0, [T.fire[0], T.fire[1], T.fire[2]]);
    g.beginPath(); g.moveTo(-w / 2, y0);
    for(let i = 0; i < n; i++){
      const a = -w / 2 + w * i / n, b = a + w / n, m = (a + b) / 2, hh = h * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + seed))), lean = (i % 2 ? 1 : -1) * w / n * 0.35;
      g.quadraticCurveTo(a, y0 - hh * 0.5, m + lean, y0 - hh); g.quadraticCurveTo(b, y0 - hh * 0.45, b, y0);
    }
    g.closePath(); g.fill();
  }
  function rays(g, T, r, n){ g.save(); g.globalAlpha = 0.13; g.fillStyle = T.glow; for(let i = 0; i < n; i++){ const a = i * Math.PI * 2 / n; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, a, a + Math.PI / n * 0.5); g.closePath(); g.fill(); } g.restore(); }
  function trail(g, T, x, y, r){   // fire trail behind a flying ball (up-left)
    g.save(); g.translate(x, y); g.rotate(-2.4);
    [[2.6, 1, T.fire[2]], [2.1, 0.78, T.fire[1]], [1.5, 0.5, T.fire[0]]].forEach(([L, W, c]) => {
      g.fillStyle = c; g.beginPath(); g.moveTo(0, -r * W);
      g.quadraticCurveTo(r * L * 0.5, -r * W * 1.2, r * L, -r * 0.2); g.quadraticCurveTo(r * L * 0.7, 0, r * L * 1.05, r * 0.35);
      g.quadraticCurveTo(r * L * 0.5, r * W * 1.2, 0, r * W); g.closePath(); g.fill();
    });
    g.restore();
  }
  function ball(g, kind, x, y, r){
    g.save(); g.translate(x, y);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.save(); g.clip();
    if(kind === 'volley'){
      g.fillStyle = rad(g, 0, 0, r, ['#FFFFFF', '#FFF2D0', '#E8C27A']); g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = '#FF8A1E'; g.beginPath(); g.moveTo(-r, -r * 0.1); g.quadraticCurveTo(0, -r * 0.05, r * 0.25, -r); g.lineTo(-r, -r); g.closePath(); g.fill();
      g.fillStyle = '#2C6BFF'; g.beginPath(); g.moveTo(r, r * 0.05); g.quadraticCurveTo(r * 0.05, r * 0.05, -r * 0.2, r); g.lineTo(r, r); g.closePath(); g.fill();
      g.strokeStyle = '#5A3A1A'; g.lineWidth = r * 0.07; g.lineCap = 'round';
      [[-r, -r * 0.1, 0, -r * 0.05, r * 0.25, -r], [r, r * 0.05, r * 0.05, r * 0.05, -r * 0.2, r], [-r * 0.15, -r * 0.08, r * 0.1, r * 0.4, r * 0.75, r * 0.7]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
    } else if(kind === 'takraw'){   // woven rattan: a lattice of 5-sided holes
      g.fillStyle = rad(g, 0, 0, r, ['#FFE3A0', '#E8A94A', '#9C5A1A']); g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = 'rgba(70,32,6,.85)'; const s = r * 0.42;
      for(let j = -3; j <= 3; j++) for(let i = -3; i <= 3; i++){
        const cx = i * s + (j % 2 ? s / 2 : 0), cy = j * s * 0.87, d = Math.hypot(cx, cy) / r; if(d > 1.05) continue;
        const k = 1 - d * d * 0.55, hr = s * 0.3 * k;   // holes shrink toward the edge (round look)
        g.beginPath(); for(let q = 0; q < 5; q++){ const a = q * Math.PI * 2 / 5 - Math.PI / 2; g.lineTo(cx * (0.92 + 0.08 * k) + Math.cos(a) * hr, cy * (0.92 + 0.08 * k) + Math.sin(a) * hr); } g.fill();
      }
    } else if(kind === 'spark'){   // white with blue lightning bands
      g.fillStyle = rad(g, 0, 0, r, ['#FFFFFF', '#F2F7FF', '#B8CCE8']); g.fillRect(-r, -r, 2 * r, 2 * r);
      g.strokeStyle = '#1E6BFF'; g.lineWidth = r * 0.16; g.lineJoin = 'miter';
      [-0.42, 0.38].forEach((oy, n) => { g.beginPath(); for(let q = 0; q <= 6; q++){ const px = -r + q * r / 3, py = r * oy + (q % 2 ? -1 : 1) * r * 0.16 + (n ? r * 0.1 : 0); q ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); });
      g.strokeStyle = '#9FE8FF'; g.lineWidth = r * 0.05; g.stroke();
    } else {   // 'fire' — the PyraDive fireball
      g.fillStyle = rad(g, 0, 0, r, ['#FFFFFF', '#FFF07A', '#FF9A1E', '#D2280A']); g.fillRect(-r, -r, 2 * r, 2 * r);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-r * 0.3, -r * 0.35, r * 0.28, 0, 7); g.fill();
    }
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.22, r * 0.12, -0.6, 0, 7); g.fill();   // shine
    g.lineWidth = r * 0.06; g.strokeStyle = 'rgba(40,16,4,.8)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
    g.restore();
  }
  function court(g, T, kind){
    g.save();
    if(kind === 'net'){   // net band across the shield with a white tape on top
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6;
      for(let x = -100; x <= 100; x += 9){ g.beginPath(); g.moveTo(x, 16); g.lineTo(x, 50); g.stroke(); }
      for(let y = 16; y <= 50; y += 8.5){ g.beginPath(); g.moveTo(-100, y); g.lineTo(100, y); g.stroke(); }
      g.fillStyle = '#FFFFFF'; g.fillRect(-100, 11, 200, 6);
    } else {   // curved net-table (top view from the side): an arch with a low net
      g.fillStyle = lin(g, 0, 22, 0, 54, ['#2C6BFF', '#123A9C']); g.beginPath(); g.moveTo(-86, 52); g.quadraticCurveTo(0, 6, 86, 52); g.lineTo(86, 58); g.quadraticCurveTo(0, 14, -86, 58); g.closePath(); g.fill();
      g.strokeStyle = '#FFFFFF'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-86, 52); g.quadraticCurveTo(0, 6, 86, 52); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(-2, 18, 4, 14);
    }
    g.restore();
  }
  function word(g, x, y, px, a, b, acFill, ink, align){   // "Pyra" + name, one word, two colours
    g.font = FONT('900 italic', px); g.textBaseline = 'middle'; g.lineJoin = 'round';
    const wa = g.measureText(a).width, wb = g.measureText(b).width, x0 = align === 'left' ? x : x - (wa + wb) / 2;
    g.lineWidth = px * 0.26; g.strokeStyle = ink; g.strokeText(a, x0, y); g.strokeText(b, x0 + wa, y);
    g.fillStyle = '#FFFFFF'; g.fillText(a, x0, y); g.fillStyle = acFill; g.fillText(b, x0 + wa, y);
    return wa + wb;
  }

  function badge(g, T, sp, small){   // small = icon only (name sits next to it), bigger ball   // drawn in the unit box (≈ 220 × 260)
    g.save(); g.shadowColor = T.glow; g.shadowBlur = 26 * SC; shield(g); g.lineWidth = 10; g.strokeStyle = T.glow; g.stroke(); g.restore();
    shield(g); g.fillStyle = rad(g, 0, -10, 150, [T.back[0], T.back[1]]); g.fill();
    g.save(); shield(g); g.clip();
    rays(g, T, 170, 22);
    g.globalAlpha = 0.9; flames(g, T, 124, 220, 92, 9, 1); g.globalAlpha = 1;
    court(g, T, sp.court);
    const by = small ? -14 : -42, br = small ? 54 : 40; trail(g, T, 6, by, br); ball(g, sp.ball, 6, by, br);
    g.restore();
    shield(g); g.lineWidth = 6; g.strokeStyle = lin(g, 0, -120, 0, 120, [T.rim[0], T.rim[1], T.rim[0], T.rim[1]]); g.stroke();
    if(small) return;
    // ribbon with the name
    g.save(); g.fillStyle = lin(g, 0, 62, 0, 100, ['#2A0E06', '#100404']);
    g.beginPath(); g.moveTo(-112, 66); g.lineTo(112, 66); g.lineTo(104, 82); g.lineTo(112, 98); g.lineTo(-112, 98); g.lineTo(-104, 82); g.closePath(); g.fill();
    g.lineWidth = 3; g.strokeStyle = T.rim[0]; g.stroke(); g.restore();
    const px = 34; g.font = FONT('900 italic', px); const w = g.measureText('Pyra' + sp.name).width, sc = Math.min(1, 196 / w);
    g.save(); g.translate(0, 82); g.scale(sc, sc); word(g, 0, 1, px, 'Pyra', sp.name, lin(g, 0, -16, 0, 16, ['#FFFFFF', sp.ac, sp.ac]), '#1A0602'); g.restore();
  }

  function tri(g, T){   // the pyramid + fireball, centred near (0, -14): top -112, base 84
    g.save(); g.beginPath(); g.moveTo(0, -112); g.lineTo(120, 84); g.lineTo(-120, 84); g.closePath(); g.fillStyle = rad(g, 0, 20, 140, [T.back[0], T.back[1]]); g.fill(); g.clip();
    rays(g, T, 180, 26); flames(g, T, 88, 260, 110, 9, 2); g.restore();
    g.save(); g.shadowColor = T.glow; g.shadowBlur = 30 * SC; g.lineJoin = 'round'; g.lineWidth = 12;
    g.strokeStyle = lin(g, -120, -112, 120, 84, [T.rim[0], T.glow, T.rim[1]]); g.beginPath(); g.moveTo(0, -112); g.lineTo(120, 84); g.lineTo(-120, 84); g.closePath(); g.stroke(); g.restore();
    [[-120, 84], [120, 84], [0, -112]].forEach(([x, y]) => { g.fillStyle = T.rim[0]; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); });
    trail(g, T, 0, 16, 44); ball(g, 'fire', 0, 16, 44);
  }
  const fireWord = (g, T, y0, y1) => lin(g, 0, y0, 0, y1, [T.fire[0], T.fire[1], T.fire[2]]);
  function wide(g, T){   // the title-row wordmark (≈ 760 × 190): pyramid left, "PyraDive" right
    g.save(); g.translate(-268, 4); g.scale(0.7, 0.7); tri(g, T); g.restore();
    const px = 112; g.font = FONT('900 italic', px); const w = g.measureText('PyraDive').width, sc = Math.min(1, 530 / w);
    g.save(); g.translate(-180, 6); g.scale(sc, sc);
    g.save(); g.shadowColor = T.glow; g.shadowBlur = 18 * SC; word(g, 0, 0, px, 'Pyra', 'Dive', fireWord(g, T, -40, 40), '#1A0602', 'left'); g.restore();
    word(g, 0, 0, px, 'Pyra', 'Dive', fireWord(g, T, -40, 40), '#1A0602', 'left');
    g.restore();
  }
  function main(g, T, small){   // drawn in the unit box (≈ 480 × 360): pyramid + fireball + "PyraDive" + tagline
    g.save(); g.translate(0, -40); tri(g, T); g.restore();
    const ink = '#1A0602';
    g.save(); g.shadowColor = T.glow; g.shadowBlur = 18 * SC; word(g, 0, 98, 78, 'Pyra', 'Dive', lin(g, 0, 70, 0, 128, [T.fire[0], T.fire[1], T.fire[2]]), ink); g.restore();
    word(g, 0, 98, 78, 'Pyra', 'Dive', lin(g, 0, 70, 0, 128, [T.fire[0], T.fire[1], T.fire[2]]), ink);
    if(small) return;   // tagline only where it can be read
    g.font = FONT('800', 22); const parts = [['volley', 'SPIKE'], ['takraw', 'STRIKE'], ['spark', 'SPARK']], gap = 26;
    const ws = parts.map(([, t]) => g.measureText(t).width), tot = ws.reduce((a, b) => a + b, 0) + parts.length * 26 + gap * (parts.length - 1);
    let x = -tot / 2; g.textBaseline = 'middle';
    parts.forEach(([b, t], i) => { ball(g, b, x + 10, 146, 10); g.lineWidth = 5; g.strokeStyle = ink; g.strokeText(t, x + 24, 147); g.fillStyle = '#FFFFFF'; g.fillText(t, x + 24, 147); x += 26 + ws[i] + gap; });
  }


  /* 🆕 gl-r26 (🏷️ logo chat): the icon shield — the pyramid + fireball inside the sport-badge shield (same parts), the "PyraDive" ribbon from 110 px up.
     SC stays 1 in the kit: GameLogos scales shadowBlur by itself. */
  function icon(g, T, small){
    g.save(); g.shadowColor = T.glow; g.shadowBlur = 26 * SC; shield(g); g.lineWidth = 10; g.strokeStyle = T.glow; g.stroke(); g.restore();
    shield(g); g.fillStyle = rad(g, 0, -10, 150, [T.back[0], T.back[1]]); g.fill();
    g.save(); shield(g); g.clip();
    rays(g, T, 170, 22);
    g.globalAlpha = 0.9; flames(g, T, 124, 220, 92, 9, 1); g.globalAlpha = 1;
    const k = small ? 0.66 : 0.5, cy = small ? 6 : -22;
    g.save(); g.translate(0, cy); g.scale(k, k); tri(g, T); g.restore();
    g.restore();
    shield(g); g.lineWidth = 6; g.strokeStyle = lin(g, 0, -120, 0, 120, [T.rim[0], T.rim[1], T.rim[0], T.rim[1]]); g.stroke();
    if(small) return;
    g.save(); g.fillStyle = lin(g, 0, 62, 0, 100, ['#2A0E06', '#100404']);   // ribbon with the name (like the sport badges)
    g.beginPath(); g.moveTo(-112, 66); g.lineTo(112, 66); g.lineTo(104, 82); g.lineTo(112, 98); g.lineTo(-112, 98); g.lineTo(-104, 82); g.closePath(); g.fill();
    g.lineWidth = 3; g.strokeStyle = T.rim[0]; g.stroke(); g.restore();
    const px = 34; g.font = FONT('900 italic', px); const w = g.measureText('PyraDive').width, sc = Math.min(1, 196 / w);
    g.save(); g.translate(0, 82); g.scale(sc, sc); word(g, 0, 1, px, 'Pyra', 'Dive', fireWord(g, T, -16, 16), '#1A0602'); g.restore();
  }
  const BOX = {main: [480, 360], wide: [760, 190], badge: [272, 300], spike: [272, 300], strike: [272, 300], spark: [272, 300]};
  return {BOX: BOX, LOOK: THEME, paint: function (g, kind, T, px) {   // px = CSS width → the game's own size steps (tagline ≥ 260 · ribbon ≥ 110)
    SC = 1; const [bw, bh] = BOX[kind]; g.save(); g.textAlign = 'start';
    if(kind === 'main' && px < 260){ g.translate(bw / 2, bh / 2 + 9); g.scale(1.18, 1.18); }   // gl-r26 (Aowu Q1 B): small (Station cards) = no tagline → pyramid + word centred and 1.18× bigger, so it fills its card like the others
    else g.translate(bw / 2, bh / 2 + (kind === 'main' && px < 260 ? bw * 0.06 : 0));   // = PyraLogo.pic: a small main (no tagline) sits a little lower
    if(kind === 'main') main(g, T, px < 260);
    else if(kind === 'wide') wide(g, T);
    else if(kind === 'badge') icon(g, T, px < 110);
    else badge(g, T, SPORT[kind], px < 110);
    g.restore();
  }};
})());
// 🏷️ LOGO pyradive END
