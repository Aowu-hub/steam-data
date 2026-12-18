
/* 🎬 Cover_checkers — 📏 b6a: the "checkers" cover block, moved word for word out of GameCovers.html (🧱 Baseline chat, 2026-11-20).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER checkers START — ⚫ Checkers (🧱 bc-st2 story cover, 2026-12-18 — was a giant board on a park lawn): 🪑 GRANDPA'S PORCH TABLE.
  // Story + origin (= the ck-story skin): the wooden porch at golden hour, a red-and-white checker cloth on Grandpa's table, his walnut board,
  // red + navy discs; his rocking chair and a glass of lemonade beside it, a lantern on the post, the garden beyond the railing.
  // A navy disc winds up, jumps the red one (poof!), slides to the near row and is crowned 👑. Champions stand on the porch boards.
  (function(){
    const RED = '#D93A3A', BLK = '#26324A';
    const geo = (W, H) => { const hy = H * (W > H ? 0.34 : 0.4), P = persp(W, H, hy, W > H ? 1.55 : 1.3);
      const sq = (c, r, du, dv) => P(0.12 + (c + (du == null ? 0.5 : du)) / 8 * 0.76, 0.03 + (r + (dv == null ? 0.5 : dv)) / 8 * 0.56); return {hy, P, sq}; };
    const rad = (sq, c, r) => (sq(c, r, 1, 0.5).x - sq(c, r, 0, 0.5).x) * 0.36;
    function disc(g, x, y, r, col, crown){
      const h = r * 0.32; g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + r * 0.08, y + h * 0.6, r * 1.05, r * 0.5, 0, 0, 7); g.fill();
      g.fillStyle = shade(col, -0.35); g.beginPath(); g.ellipse(x, y, r, r * 0.48, 0, 0, Math.PI); g.lineTo(x - r, y - h); g.ellipse(x, y - h, r, r * 0.48, 0, Math.PI, 0, true); g.closePath(); g.fill();
      g.fillStyle = col; g.beginPath(); g.ellipse(x, y - h, r, r * 0.48, 0, 0, 7); g.fill();
      g.strokeStyle = shade(col, col === BLK ? 0.25 : -0.18); g.lineWidth = Math.max(1, r * 0.08); g.beginPath(); g.ellipse(x, y - h, r * 0.68, r * 0.32, 0, 0, 7); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x - r * 0.35, y - h - r * 0.14, r * 0.28, r * 0.1, -0.3, 0, 7); g.fill();
      if(crown){ const c = r * 0.72, cy = y - h - r * 0.45; poly(g, [[x - c, cy + c * 0.3], [x - c, cy - c * 0.45], [x - c * 0.5, cy - c * 0.05], [x, cy - c * 0.7], [x + c * 0.5, cy - c * 0.05], [x + c, cy - c * 0.45], [x + c, cy + c * 0.3]], '#FFD84A', '#B8860B', Math.max(1, r * 0.06)); }
    }
    const PIECES = [[1, 0, BLK], [3, 0, BLK], [7, 0, BLK], [0, 1, BLK], [4, 1, BLK], [6, 1, BLK], [5, 2, BLK], [2, 3, BLK], [0, 5, RED], [4, 5, RED], [6, 5, RED], [1, 6, RED], [5, 6, RED], [0, 7, RED], [4, 7, RED], [6, 7, RED]];
    add('checkers', {
      still(g, W, H){
        const {hy, P, sq} = geo(W, H), m = Math.min(W, H);
        // golden-hour sky + the garden beyond the railing
        let gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#F6B26B'); gr.addColorStop(0.6, '#FBD9A0'); gr.addColorStop(1, '#FFEBC7'); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 1);
        g.fillStyle = 'rgba(255,248,214,.95)'; g.beginPath(); g.arc(W * 0.74, hy * 0.62, m * 0.06, 0, 7); g.fill();
        const R = rng(7); for(let x = -20; x < W + 20; x += 26 + R() * 30){ const r = 16 + R() * 24; g.fillStyle = shade('#5E8F4A', -0.15 + R() * 0.2); g.beginPath(); g.arc(x, hy - r * 0.3, r, 0, 7); g.fill(); }
        // the porch roof edge + posts with a lantern
        g.fillStyle = '#7A4A2A'; g.fillRect(0, 0, W, m * 0.035); g.fillStyle = '#5B3520'; g.fillRect(0, m * 0.035, W, m * 0.008);
        [m * 0.03, W - m * 0.07].forEach((x, k) => { g.fillStyle = '#F3E6CC'; g.fillRect(x, 0, m * 0.04, hy + 4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + m * 0.03, 0, m * 0.01, hy + 4);
          if(k){ const lx = x - m * 0.05, ly = hy * 0.4; g.strokeStyle = '#3A2A1E'; g.lineWidth = 2; g.beginPath(); g.moveTo(lx, m * 0.043); g.lineTo(lx, ly - m * 0.02); g.stroke();
            const lg = g.createRadialGradient(lx, ly + m * 0.02, 1, lx, ly + m * 0.02, m * 0.1); lg.addColorStop(0, 'rgba(255,220,140,.6)'); lg.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = lg; g.beginPath(); g.arc(lx, ly + m * 0.02, m * 0.1, 0, 7); g.fill();
            g.fillStyle = '#3A2A1E'; g.fillRect(lx - m * 0.016, ly - m * 0.02, m * 0.032, m * 0.006); g.fillStyle = '#FFD27A'; g.fillRect(lx - m * 0.013, ly - m * 0.014, m * 0.026, m * 0.04); g.fillStyle = '#3A2A1E'; g.fillRect(lx - m * 0.016, ly + m * 0.026, m * 0.032, m * 0.006); } });
        // the railing: top rail + white balusters
        const ry = hy - m * 0.09; g.fillStyle = '#F3E6CC'; for(let x = m * 0.08; x < W - m * 0.06; x += m * 0.035) g.fillRect(x, ry, m * 0.014, hy - ry);
        g.fillStyle = '#FFF6E4'; g.fillRect(0, ry - m * 0.014, W, m * 0.02); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, ry + m * 0.006, W, m * 0.004);
        // porch floor boards running away from you
        gr = g.createLinearGradient(0, hy, 0, H); gr.addColorStop(0, '#A86A3C'); gr.addColorStop(1, '#7A4A2A'); g.fillStyle = gr; g.fillRect(0, hy, W, H - hy);
        g.strokeStyle = 'rgba(50,25,10,.3)'; g.lineWidth = 1.5; for(let u = -0.8; u <= 1.8; u += 0.08){ const a1 = P(u, 0), b1 = P(u, 1); g.beginPath(); g.moveTo(a1.x, a1.y); g.lineTo(b1.x, b1.y); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, hy, W, 3);
        // Grandpa's table under a red-and-white checker cloth (hangs down at the front)
        const t0 = P(0.02, 0), t1 = P(0.98, 0), t2 = P(0.96, 0.66), t3 = P(0.04, 0.66), d2 = P(0.96, 0.74), d3 = P(0.04, 0.74);
        poly(g, [[t3.x, t3.y], [t2.x, t2.y], [d2.x, d2.y + 8], [d3.x, d3.y + 8]], 'rgba(0,0,0,.22)');
        g.save(); poly(g, [[t0.x, t0.y], [t1.x, t1.y], [d2.x, d2.y], [d3.x, d3.y]]); g.clip(); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(214,52,52,.55)'; for(let k = 0; k <= 26; k++){ const u = -0.02 + k * 0.04, a1 = P(u, 0), b1 = P(u + 0.02, 0), c1 = P(u + 0.02, 0.8), d1 = P(u, 0.8); if(k % 2 === 0) poly(g, [[a1.x, a1.y], [b1.x, b1.y], [c1.x, c1.y], [d1.x, d1.y]], 'rgba(214,52,52,.5)'); }
        for(let k = 0; k <= 20; k++){ const v = k * 0.04; if(k % 2) continue; const a1 = P(-0.2, v), b1 = P(1.2, v), c1 = P(1.2, v + 0.02), d1 = P(-0.2, v + 0.02); poly(g, [[a1.x, a1.y], [b1.x, b1.y], [c1.x, c1.y], [d1.x, d1.y]], 'rgba(214,52,52,.5)'); }
        g.restore();
        g.fillStyle = 'rgba(0,0,0,.12)'; poly(g, [[t3.x, t3.y], [t2.x, t2.y], [d2.x, d2.y], [d3.x, d3.y]], 'rgba(0,0,0,.12)');
        // the walnut board: a thick edge, then 8×8 cream + walnut squares
        const a = P(0.1, 0.015), b = P(0.9, 0.015), c = P(0.9, 0.605), d = P(0.1, 0.605);
        poly(g, [[d.x, d.y], [c.x, c.y], [c.x, c.y + 10 * c.s], [d.x, d.y + 10 * d.s]], '#4A2A14');
        poly(g, [[a.x, a.y], [b.x, b.y], [c.x, c.y], [d.x, d.y]], '#6B3E1E');
        for(let r = 0; r < 8; r++) for(let col = 0; col < 8; col++){ const p1 = sq(col, r, 0, 0), p2 = sq(col, r, 1, 0), p3 = sq(col, r, 1, 1), p4 = sq(col, r, 0, 1);
          poly(g, [[p1.x, p1.y], [p2.x, p2.y], [p3.x, p3.y], [p4.x, p4.y]], (r + col) % 2 ? shade('#8A5A34', r * 0.015) : shade('#F3E4C4', -r * 0.01)); }
        // 🍋 a glass of lemonade on the cloth + Grandpa's rocking chair beside the table
        const lp = P(0.94, 0.3), ls = m * 0.05 * lp.s; g.fillStyle = 'rgba(255,240,150,.85)'; g.beginPath(); g.moveTo(lp.x - ls * 0.4, lp.y - ls * 1.4); g.lineTo(lp.x + ls * 0.4, lp.y - ls * 1.4); g.lineTo(lp.x + ls * 0.32, lp.y); g.lineTo(lp.x - ls * 0.32, lp.y); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#FFE04A'; g.beginPath(); g.arc(lp.x + ls * 0.35, lp.y - ls * 1.4, ls * 0.25, 0, 7); g.fill();
        const cp = P(W > H ? -0.06 : -0.1, 0.25), cs = m * 0.16 * cp.s; if(cp.x > -cs * 0.3){ g.strokeStyle = '#5B3520'; g.lineWidth = Math.max(2, cs * 0.06); g.lineCap = 'round';
          g.beginPath(); g.moveTo(cp.x - cs * 0.3, cp.y - cs * 1.1); g.lineTo(cp.x - cs * 0.3, cp.y - cs * 0.3); g.moveTo(cp.x + cs * 0.3, cp.y - cs * 1.1); g.lineTo(cp.x + cs * 0.3, cp.y - cs * 0.3); g.stroke();
          for(let k = 0; k < 4; k++){ g.beginPath(); g.moveTo(cp.x - cs * 0.3, cp.y - cs * (0.95 - k * 0.15)); g.lineTo(cp.x + cs * 0.3, cp.y - cs * (0.95 - k * 0.15)); g.stroke(); }
          g.fillStyle = '#D93A3A'; g.beginPath(); g.roundRect(cp.x - cs * 0.36, cp.y - cs * 0.36, cs * 0.72, cs * 0.14, cs * 0.05); g.fill();
          g.beginPath(); g.moveTo(cp.x - cs * 0.3, cp.y - cs * 0.25); g.lineTo(cp.x - cs * 0.3, cp.y); g.moveTo(cp.x + cs * 0.3, cp.y - cs * 0.25); g.lineTo(cp.x + cs * 0.3, cp.y); g.stroke();
          g.beginPath(); g.moveTo(cp.x - cs * 0.55, cp.y - cs * 0.05); g.quadraticCurveTo(cp.x, cp.y + cs * 0.12, cp.x + cs * 0.55, cp.y - cs * 0.05); g.stroke(); }
      },
      live(g, W, H, t){
        const {sq} = geo(W, H);
        // a 6 s loop: a black disc winds up → hops over the red one at (2, 5) → poof → slides to the near row (2, 7) → 👑 crowned, big and close
        const cyc = 6, ph = (t % cyc) / cyc, jumped = ph > 0.38, crowned = ph > 0.8;
        let c, r, lift = 0, sqz = 1;
        if(ph < 0.22){ c = 1; r = 4; if(ph > 0.14) sqz = 1 - 0.2 * Math.sin((ph - 0.14) / 0.08 * Math.PI); }
        else if(ph < 0.38){ const q = (ph - 0.22) / 0.16, e = q * q * (3 - 2 * q); c = lerp(1, 3, e); r = lerp(4, 6, e); lift = Math.sin(q * Math.PI) * rad(sq, 2, 5) * 3; }
        else if(ph < 0.5){ c = 3; r = 6; sqz = 1 - 0.16 * Math.sin((ph - 0.38) / 0.12 * Math.PI); }
        else if(ph < 0.76){ const q = (ph - 0.5) / 0.26, e = q * q * (3 - 2 * q); c = lerp(3, 2, e); r = lerp(6, 7, e); }
        else { c = 2; r = 7; if(ph < 0.86) sqz = 1 - 0.12 * Math.sin((ph - 0.8) / 0.06 * Math.PI); }
        const list = PIECES.map(p => p.concat([false, 0, 1])); if(!jumped) list.push([2, 5, RED, false, 0, 1]); list.push([c, r, BLK, crowned, lift, sqz, 1]);
        list.sort((a, b) => a[1] - b[1]).forEach(([c, r, col, crown, lift, sqz]) => { const p = sq(c, r); g.save(); g.translate(p.x, p.y - (lift || 0)); g.scale(1 + (1 - sqz) * 0.6, sqz); disc(g, 0, 0, rad(sq, c, r), col, crown); g.restore(); });
        if(ph > 0.36 && ph < 0.54){ const p = sq(2, 5), q = (ph - 0.36) / 0.18, R = rad(sq, 2, 5); g.save(); g.globalAlpha = 1 - q;
          for(let i = 0; i < 9; i++){ const a = i / 9 * 7; g.fillStyle = i % 2 ? '#FFFFFF' : '#FFD9D6'; g.beginPath(); g.arc(p.x + Math.cos(a) * R * (0.5 + q * 1.8), p.y - R * 0.4 + Math.sin(a) * R * (0.3 + q), R * (0.38 - q * 0.22), 0, 7); g.fill(); } g.restore(); }
        if(crowned){ const p = sq(2, 7), R = rad(sq, 2, 7), q = Math.min(1, (ph - 0.8) / 0.08); for(let i = 0; i < 6; i++) sparkle(g, p.x + Math.cos(i * 1.05 + t * 2) * R * 1.7, p.y - R * (1.3 + 0.5 * Math.sin(i + t * 3)), R * 0.22, q * 0.9, '#FFE38A'); }
      },
      spots(W, H){ const {P} = geo(W, H), cands = []; for(let i = 0; i <= 12; i++) for(const v of [0.78, 0.86, 0.94]) cands.push(P(0.08 + i / 12 * 0.84, v));
        return pick3(cands, W, H, s => clamp(s * Math.min(H, W * 1.15) / 520, 0.4, 1.0)); }
    });
  })();
  // 🎬 COVER checkers END
  K.loaded('checkers', 'bc-st2');
})(window.GameCovers && window.GameCovers._K);
