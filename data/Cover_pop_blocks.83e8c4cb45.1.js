
/* 🎬 Cover_pop_blocks — 📏 b6a: the "pop-blocks" cover block, moved word for word out of GameCovers.html (🧱 Baseline chat, 2026-11-20).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER pop-blocks START — 🫧 Pop Blocks (🧱 bc-st1 story cover, 2026-12-18 — was a jelly wall on a sunny hill): 🛁 BATH TIME in Grandpa's big tub.
  // Story + origin (= the pb-story skin): the bath toys are stacked in the tub; pop a group of the same toys and they float up as soap bubbles.
  // A sky-blue tiled bathroom, a white claw-foot tub with foamy water round the bottom row, a rubber duck on the rim, a towel on the rail;
  // the pink group glows, POPs into bubbles that drift up, the toys above drop down. Champions stand on the bath mat in front.
  (function(){
    const COL = ['#FF4D8D', '#FF9F1C', '#3D7DD8', '#22C55E', '#A855F7'];
    const WALL = [[1, 2, 4, 2, 1, 3, 2], [3, 0, 0, 1, 4, 1, 4], [2, 0, 0, 3, 2, 4, 1], [4, 1, 3, 3, 1, 2, 3], [1, 2, 4, 2, 4, 3, 2]];   // top → bottom; the 0-group = cols 1–2, rows 1–2
    const GROUP = [[1, 1], [2, 1], [1, 2], [2, 2]];
    const geo = (W, H) => { const wide = W > H; let ww = Math.min(W * (wide ? 0.44 : 0.7), H * (wide ? 0.56 : 0.46)), wx = W / 2 - ww / 2 + (wide ? W * 0.06 : 0), wy = H * (wide ? 0.26 : 0.3);
      { const F = away(wx, wy, ww, ww / 7 * 5.12, W, H); ww *= F.s; wx = F.x; wy = F.y; }   /* 🏷️ 24j-e */
      const cell = ww / 7, wh = cell * 5, wl = wy + wh - cell * 0.5, tubT = wl + cell * 0.2, tubB = tubT + cell * 1.4, seam = tubT + cell * 0.55, gy = tubB + cell * 0.36;
      return {wide, ww, cell, wh, wx, wy, wl, tubT, tubB, seam, gy, at: (c, r) => ({x: wx + (c + 0.5) * cell, y: wy + (r + 0.5) * cell})}; };
    const TILE = '#CFF1F7', GROUT = '#FFFFFF', DEEP = '#1F8FB3', DUCK = '#FFD84A';
    function bubble(g, x, y, r, a){ g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(234,250,255,.55)'; g.strokeStyle = 'rgba(31,143,179,.75)'; g.lineWidth = Math.max(1, r * 0.12); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, 7); g.fill(); g.restore(); }
    // the tub's front + the water line (drawn OVER the toys in the live layer, so the bottom row sits in the bath)
    function tubFront(g, W, H, G, t){
      const {wx, ww, cell, wl, tubT, tubB} = G, x0 = wx - cell * 0.85, x1 = wx + ww + cell * 0.85;
      // foamy water across the tub, the toys' bottoms under it
      g.fillStyle = 'rgba(120,205,230,.85)'; g.beginPath(); g.moveTo(x0 + cell * 0.2, tubT + cell * 0.2);
      for(let x = x0 + cell * 0.2; x <= x1 - cell * 0.2; x += 6) g.lineTo(x, wl + Math.sin(x * 0.05 + t * 2) * cell * 0.05); g.lineTo(x1 - cell * 0.2, tubT + cell * 0.6); g.lineTo(x0 + cell * 0.2, tubT + cell * 0.6); g.fill();
      for(let i = 0; i < 16; i++){ const fx = x0 + cell * 0.4 + (i / 15) * (x1 - x0 - cell * 0.8), fr = cell * (0.16 + 0.08 * Math.sin(i * 2.1)); bubble(g, fx, wl + Math.sin(i + t * 1.5) * cell * 0.04, fr, 0.95); }
      // the white claw-foot tub body
      const gr = g.createLinearGradient(0, tubT, 0, tubB); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#D9EEF5'); g.fillStyle = gr; g.strokeStyle = '#8ED8EC'; g.lineWidth = Math.max(2, cell * 0.06);
      g.beginPath(); g.moveTo(x0, tubT); g.lineTo(x1, tubT); g.bezierCurveTo(x1, tubB - cell * 0.2, x1 - cell * 0.5, tubB, x1 - cell * 1.2, tubB); g.lineTo(x0 + cell * 1.2, tubB); g.bezierCurveTo(x0 + cell * 0.5, tubB, x0, tubB - cell * 0.2, x0, tubT); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(x0 - cell * 0.12, tubT - cell * 0.12, x1 - x0 + cell * 0.24, cell * 0.26, cell * 0.13); g.fill(); g.stroke();   // the rolled rim
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(x0 + cell * 0.9, tubT + cell * 0.55, cell * 0.5, cell * 0.12, -0.15, 0, 7); g.fill();
      // gold claw feet
      [x0 + cell * 0.9, x1 - cell * 0.9].forEach(fx => { g.fillStyle = '#E0A93A'; g.beginPath(); g.moveTo(fx - cell * 0.18, tubB - cell * 0.05); g.quadraticCurveTo(fx - cell * 0.3, tubB + cell * 0.3, fx - cell * 0.12, tubB + cell * 0.34); g.lineTo(fx + cell * 0.14, tubB + cell * 0.34); g.quadraticCurveTo(fx + cell * 0.28, tubB + cell * 0.3, fx + cell * 0.16, tubB - cell * 0.05); g.fill(); });
      // the rubber duck on the rim (bobs a little)
      const dx = x1 - cell * 0.55, dy = tubT - cell * 0.18 + Math.sin(t * 2.4) * cell * 0.03, d = cell * 0.5;
      g.fillStyle = DUCK; g.beginPath(); g.ellipse(dx, dy, d * 0.62, d * 0.4, 0, 0, 7); g.fill(); g.beginPath(); g.arc(dx - d * 0.32, dy - d * 0.45, d * 0.3, 0, 7); g.fill();
      g.fillStyle = '#FF8A1F'; g.beginPath(); g.ellipse(dx - d * 0.66, dy - d * 0.4, d * 0.16, d * 0.08, 0, 0, 7); g.fill();
      g.fillStyle = '#2A1E3A'; g.beginPath(); g.arc(dx - d * 0.38, dy - d * 0.52, d * 0.05, 0, 7); g.fill();
      g.fillStyle = '#F0B800'; g.beginPath(); g.ellipse(dx + d * 0.12, dy - d * 0.04, d * 0.26, d * 0.13, -0.4, 0, 7); g.fill();
    }
    function block(g, x, y, s, col, glow, sq){
      g.save(); g.translate(x, y + s * 0.5); g.scale(1 + (1 - (sq || 1)) * 0.5, sq || 1); g.translate(0, -s * 0.5);
      if(glow){ g.shadowColor = '#FFFFFF'; g.shadowBlur = s * 0.5; }
      g.fillStyle = col; g.beginPath(); g.roundRect(-s * 0.46, -s * 0.46, s * 0.92, s * 0.92, s * 0.22); g.fill(); g.shadowBlur = 0;
      g.fillStyle = shade(col, -0.18); g.beginPath(); g.roundRect(-s * 0.46, s * 0.12, s * 0.92, s * 0.34, [0, 0, s * 0.22, s * 0.22]); g.fill();
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.roundRect(-s * 0.32, -s * 0.36, s * 0.3, s * 0.12, s * 0.06); g.fill();
      // a tiny face
      g.fillStyle = '#2A1E3A'; [-1, 1].forEach(k => { g.beginPath(); g.arc(k * s * 0.13, -s * 0.04, s * 0.045, 0, 7); g.fill(); });
      g.strokeStyle = '#2A1E3A'; g.lineWidth = Math.max(1, s * 0.035); g.beginPath(); g.arc(0, s * 0.04, s * 0.08, 0.3, Math.PI - 0.3); g.stroke();
      g.restore();
    }
    add('pop-blocks', {
      still(g, W, H){
        const G = geo(W, H), {ww, cell, wx, seam} = G, m = Math.min(W, H), T = m * 0.085;
        // sky-blue tiles with white grout (the pb-story bathroom wall)
        g.fillStyle = GROUT; g.fillRect(0, 0, W, seam);
        for(let y = 0; y < seam; y += T) for(let x = 0; x < W; x += T){ const k = ((x / T + y / T) | 0) % 7 === 3; g.fillStyle = k ? '#B6E6F2' : TILE; g.fillRect(x + 1.5, y + 1.5, T - 3, T - 3); }
        let gr = g.createLinearGradient(0, 0, 0, seam); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(31,143,179,.10)'); g.fillStyle = gr; g.fillRect(0, 0, W, seam);
        // a little window of morning light (top right — the title corner stays calm)
        const wn = {x: W * 0.74, y: m * 0.05, w: m * 0.2, h: m * 0.16}; g.fillStyle = '#FFFFFF'; g.fillRect(wn.x - 5, wn.y - 5, wn.w + 10, wn.h + 10);
        gr = g.createLinearGradient(0, wn.y, 0, wn.y + wn.h); gr.addColorStop(0, '#8FD3FF'); gr.addColorStop(1, '#E4F6FF'); g.fillStyle = gr; g.fillRect(wn.x, wn.y, wn.w, wn.h);
        cloud(g, wn.x + wn.w * 0.15, wn.y + wn.h * 0.55, m / 1400, 0.9); g.fillStyle = '#FFFFFF'; g.fillRect(wn.x + wn.w / 2 - 2, wn.y, 4, wn.h); g.fillRect(wn.x, wn.y + wn.h / 2 - 2, wn.w, 4);
        // the shower: a pipe up the wall + a round head over the tub's far end
        const sx = wx + ww + cell * 0.35; g.strokeStyle = '#B9C7CE'; g.lineWidth = Math.max(3, cell * 0.1); g.lineCap = 'round';
        g.beginPath(); g.moveTo(sx, seam - cell * 0.3); g.lineTo(sx, G.wy - cell * 0.4); g.quadraticCurveTo(sx, G.wy - cell * 0.9, sx - cell * 0.5, G.wy - cell * 0.9); g.stroke();
        g.fillStyle = '#C9D6DC'; g.beginPath(); g.ellipse(sx - cell * 0.6, G.wy - cell * 0.82, cell * 0.28, cell * 0.12, 0, 0, 7); g.fill();
        // the towel rail on the left wall with a striped towel
        const rx = Math.max(m * 0.03, wx - cell * 2.6), ry = G.wy + cell * 0.6;
        if(rx + cell * 1.6 < wx - cell * 0.9){ g.fillStyle = '#B9C7CE'; g.fillRect(rx, ry, cell * 1.6, cell * 0.08);
          g.fillStyle = '#FFB3C7'; g.beginPath(); g.roundRect(rx + cell * 0.2, ry, cell * 1.2, cell * 1.6, cell * 0.12); g.fill();
          g.fillStyle = '#FFFFFF'; [0.9, 1.2].forEach(k => g.fillRect(rx + cell * 0.2, ry + cell * k, cell * 1.2, cell * 0.1)); }
        // the floor: checker tiles + a fluffy bath mat (the champions' stage)
        gr = g.createLinearGradient(0, seam, 0, H); gr.addColorStop(0, '#9ED9E8'); gr.addColorStop(1, '#7CCDE3'); g.fillStyle = gr; g.fillRect(0, seam, W, H - seam);
        g.fillStyle = 'rgba(255,255,255,.35)'; const F = m * 0.09; for(let y = seam, i = 0; y < H; y += F * 0.6, i++) for(let x = (i % 2) * F; x < W; x += F * 2) g.fillRect(x, y, F, F * 0.6);
        g.fillStyle = 'rgba(22,78,99,.18)'; g.fillRect(0, seam, W, Math.max(3, m * 0.008));
        const mh = Math.min(cell * 1.1, (H - G.gy) * 0.4), my = Math.min(H - mh - 6, G.gy + (H - G.gy) * 0.72 - mh * 0.7), mw = Math.min(W * 0.62, ww + cell * 1.4), mx = W / 2 - mw / 2 + (G.wide ? W * 0.06 : 0);
        if(mh > 10){ g.fillStyle = 'rgba(22,78,99,.15)'; g.beginPath(); g.roundRect(mx + 3, my + 5, mw, mh, mh * 0.45); g.fill(); g.fillStyle = '#FFE680'; g.beginPath(); g.roundRect(mx, my, mw, mh, mh * 0.45); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.roundRect(mx + 6, my + 6, mw - 12, mh - 12, mh * 0.35); g.stroke(); g.setLineDash([]); }
        // the tub's back wall (inside, behind the toys)
        const x0 = wx - cell * 0.85, x1 = wx + ww + cell * 0.85; g.fillStyle = '#E8F6FA'; g.beginPath(); g.roundRect(x0, G.tubT - cell * 0.1, x1 - x0, cell * 0.5, cell * 0.2); g.fill();
      },
      live(g, W, H, t){
        const G = geo(W, H), {cell, wh, ww, wx, wy, at} = G, S = cell * 0.98;
        // 5 s loop: the pink group glows (tap!) → squash → POP → blocks above fall 2 rows → new ones drop in
        const cyc = 5, ph = (t % cyc) / cyc, glow = ph > 0.12 && ph < 0.36, popped = ph >= 0.36, fallQ = ph < 0.42 ? 0 : Math.min(1, (ph - 0.42) / 0.16), e = fallQ * fallQ;
        WALL.forEach((row, r) => row.forEach((k, c) => {
          const inG = GROUP.some(([gc, gr]) => gc === c && gr === r);
          if(inG){ if(!popped){ const p = at(c, r), sq = glow ? 1 - 0.08 * Math.max(0, Math.sin((ph - 0.12) / 0.24 * Math.PI * 3)) : 1; block(g, p.x, p.y, S, COL[k], glow && Math.sin(t * 14) > 0, sq); } return; }
          let p = at(c, r); if(popped && (c === 1 || c === 2) && r === 0){ const a = at(c, 0), b = at(c, 2); p = {x: a.x, y: lerp(a.y, b.y, e)}; }
          block(g, p.x, p.y, S, COL[k], false, (popped && fallQ >= 1 && ph < 0.66 && (c === 1 || c === 2) && r === 0) ? 1 - 0.14 * Math.sin((ph - 0.58) / 0.08 * Math.PI) : 1);
        }));
        if(popped && fallQ > 0){ g.save(); g.beginPath(); g.rect(wx - cell * 0.1, wy - cell * 0.06, ww + cell * 0.2, wh + cell); g.clip(); [[1, 0], [2, 0], [1, 1], [2, 1]].forEach(([c, r], i) => { const a = at(c, r - 2.6), b = at(c, r); block(g, b.x, lerp(a.y, b.y, e), S, COL[(c + r * 2 + 1) % 5], false); }); g.restore(); }
        tubFront(g, W, H, G, t);
        // 🫧 the pop: the toys float up as soap bubbles
        if(popped && ph < 0.8){ const q = (ph - 0.36) / 0.44, mid = at(1.5, 1.5);
          for(let i = 0; i < 9; i++){ const a = i * 0.7, x = mid.x + Math.cos(a * 2.3) * cell * (0.4 + q * 1.4), y = mid.y - q * cell * 2.6 - (i % 3) * cell * 0.3, r = cell * (0.2 + (i % 3) * 0.09);
            g.save(); g.globalAlpha = 1 - q; g.fillStyle = 'rgba(224,242,254,.55)'; g.strokeStyle = 'rgba(61,125,216,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, 7); g.fill(); g.restore(); }
          for(let i = 0; i < 14; i++){ const a = i / 14 * 7, x = mid.x + Math.cos(a) * cell * 2 * q, y = mid.y + Math.sin(a) * cell * 1.4 * q + q * q * cell; g.save(); g.globalAlpha = 1 - q; g.translate(x, y); g.rotate(a + t * 5); g.fillStyle = COL[i % 5]; g.fillRect(-cell * 0.07, -cell * 0.035, cell * 0.14, cell * 0.07); g.restore(); }
          if(ph < 0.62){ g.save(); g.globalAlpha = 1 - (ph - 0.36) / 0.26; g.font = '900 ' + Math.round(cell * 0.6) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.fillStyle = '#FF4D8D'; g.strokeText('POP!', mid.x, mid.y - cell * 0.3); g.fillText('POP!', mid.x, mid.y - cell * 0.3); g.restore(); } }
        for(let i = 0; i < 6; i++){ const x = wx - cell * 0.4 + (i / 5) * (ww + cell * 0.8), y = G.wl - ((t * 18 + i * 57) % (G.wl * 0.95)), r = cell * (0.1 + (i % 3) * 0.05); bubble(g, x + Math.sin(t + i) * cell * 0.2, y, r, 0.6 * Math.min(1, y / (G.wl * 0.3))); }
      },
      spots(W, H){ const {gy} = geo(W, H), k = clamp(Math.min(H, W * 1.15) / 560, 0.4, 0.95), y = Math.min(H - 36 * k, gy + (H - gy) * 0.72);
        const W3 = W > H ? [0.5, 0.2, 0.8] : [0.5, 0.18, 0.82], X = f => clamp(W * f, 64 * k, W - 64 * k);
        return [{x: X(W3[0]), y, k}, {x: X(W3[1]), y: y - 4 * k, k: k * 0.95, from: -1}, {x: X(W3[2]), y: y - 4 * k, k: k * 0.95, from: 1, dir: -1}]; }
    });
  })();
  // 🎬 COVER pop-blocks END
  K.loaded('pop-blocks', 'b6a');
})(window.GameCovers && window.GameCovers._K);
