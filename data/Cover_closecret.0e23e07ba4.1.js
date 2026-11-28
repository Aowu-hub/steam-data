
/* 🎬 Cover_closecret — 📏 b6a: the "closecret" cover, born as its own file by 🧱 new_game.py (cc-r0).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER closecret START — 🌡️ Closecret (cc-r0): a sunny back garden at golden hour, a winding trail to a half-buried glowing box, the big
  // smiling thermometer on a fence post (its mercury rises and falls), Hush the cat peeking from a bush, Sniffy the puppy sniffing along the trail;
  // the 🏆 champions stand on the lawn in front.
  (function(){
    const geo = (W, H) => ({hy: H * (W > H ? 0.5 : 0.46)});
    const trail = (t, W, H, hy) => { const P = [[W * 0.06, H * 0.97], [W * 0.75, H * 0.92], [W * 0.15, hy + H * 0.12], [W * 0.68, hy + H * 0.06]], u = 1 - t;
      return {x: u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0], y: u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1]}; };
    function thermo(g, x, y, h, lvl){
      const w = Math.max(10, h * 0.17), b = w * 1.15; g.save(); g.lineWidth = Math.max(2, h * 0.02); g.strokeStyle = '#5A3B22'; g.fillStyle = '#FFFFFF';
      g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.fill(); g.stroke();
      g.beginPath(); g.arc(x, y + b * 0.55, b, 0, 7); g.fill(); g.stroke();
      const c = lvl > 0.8 ? '#E8452C' : lvl > 0.5 ? '#F2772E' : '#F2B33D'; g.fillStyle = c; g.beginPath(); g.arc(x, y + b * 0.55, b * 0.72, 0, 7); g.fill();
      g.fillRect(x - w * 0.24, y - (h - w * 0.5) * lvl, w * 0.48, (h - w * 0.5) * lvl + b * 0.3);
      g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(x - b * 0.28, y + b * 0.42, Math.max(1.5, b * 0.08), 0, 7); g.arc(x + b * 0.28, y + b * 0.42, Math.max(1.5, b * 0.08), 0, 7); g.fill();
      g.strokeStyle = '#2A1A10'; g.lineWidth = Math.max(1.2, b * 0.07); g.beginPath(); g.arc(x, y + b * 0.6, b * 0.3, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
    }
    function pup(g, x, y, s, t){
      g.save(); g.translate(x, y); g.scale(s, s); g.lineWidth = 2.2; g.strokeStyle = '#5A3B22';
      const sn = Math.sin(t * 6) * 2; g.fillStyle = '#F2E3C6';
      g.save(); g.translate(-17, -20); g.rotate(-0.8 + Math.sin(t * 14) * 0.5); g.beginPath(); g.ellipse(0, -8, 4, 10, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      [-12, -5, 6, 13].forEach(lx => { g.beginPath(); g.rect(lx - 3, -12, 6, 12); g.fill(); g.stroke(); });
      g.beginPath(); g.ellipse(0, -18, 19, 11, 0.15, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#C98A4E'; g.beginPath(); g.ellipse(-4, -22, 7, 5, 0.3, 0, 7); g.fill();
      g.save(); g.translate(18, -20 + sn); g.rotate(0.55); g.fillStyle = '#F2E3C6'; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#B07A45'; g.beginPath(); g.ellipse(-9, 2, 5, 10, 0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(8, 2, 5, 10, -0.4, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(-2, -2, 2.1, 0, 7); g.arc(6, -2, 2.1, 0, 7); g.fill(); g.beginPath(); g.ellipse(6, 3, 3.2, 2.3, 0, 0, 7); g.fill(); g.restore();
      g.restore();
    }
    function cat(g, x, y, s, t){
      g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#3F8F4A'; [[-20, 0, 18], [0, -8, 22], [20, 0, 18]].forEach(([bx, by, r]) => { g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); });
      const p = -16 - Math.max(0, Math.sin(t * 0.8)) * 12; g.fillStyle = '#6F6A7E'; g.strokeStyle = '#3A3546'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(-10, p - 6); g.lineTo(-7, p - 18); g.lineTo(-1, p - 9); g.lineTo(5, p - 18); g.lineTo(8, p - 6); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(-1, p, 11, 9, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#C8F06A'; g.beginPath(); g.ellipse(-5, p - 1, 2.2, 2.8, 0, 0, 7); g.ellipse(3, p - 1, 2.2, 2.8, 0, 0, 7); g.fill();
      g.fillStyle = '#3F8F4A'; g.beginPath(); g.arc(-1, p + 11, 14, 0, 7); g.fill(); g.restore();
    }
    add('closecret', {
      still(g, W, H){
        const {hy} = geo(W, H), m = Math.min(W, H);
        let gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#FFB86B'); gr.addColorStop(0.55, '#FFD9A0'); gr.addColorStop(1, '#FFEBC8'); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 2);
        const sx = W * 0.84, sy = hy * 0.34, rg = g.createRadialGradient(sx, sy, 0, sx, sy, m * 0.28); rg.addColorStop(0, 'rgba(255,246,200,.95)'); rg.addColorStop(0.3, 'rgba(255,230,150,.55)'); rg.addColorStop(1, 'rgba(255,220,140,0)');
        g.fillStyle = rg; g.beginPath(); g.arc(sx, sy, m * 0.28, 0, 7); g.fill(); g.fillStyle = '#FFF4C8'; g.beginPath(); g.arc(sx, sy, m * 0.07, 0, 7); g.fill();
        g.fillStyle = '#7FB86A'; g.beginPath(); g.moveTo(0, hy); for(let x = 0; x <= W; x += W / 10) g.lineTo(x, hy - H * 0.035 - H * 0.03 * Math.abs(Math.sin(x / W * 5.3))); g.lineTo(W, hy); g.fill();
        gr = g.createLinearGradient(0, hy, 0, H); gr.addColorStop(0, '#8CCB72'); gr.addColorStop(1, '#4E9A4E'); g.fillStyle = gr; g.fillRect(0, hy, W, H - hy);
        // fence along the back of the garden
        const fw = Math.max(16, W * 0.04); g.fillStyle = '#E0B07A'; g.strokeStyle = '#A8763F'; g.lineWidth = Math.max(1, m * 0.004);
        for(let x = 0; x < W; x += fw){ g.beginPath(); g.moveTo(x + 2, hy + 2); g.lineTo(x + 2, hy - H * 0.09); g.lineTo(x + fw / 2, hy - H * 0.11); g.lineTo(x + fw - 2, hy - H * 0.09); g.lineTo(x + fw - 2, hy + 2); g.fill(); g.stroke(); }
        // the winding trail
        g.lineCap = 'round'; g.strokeStyle = '#E8C98E'; g.lineWidth = Math.max(10, m * 0.07); g.beginPath(); for(let i = 0; i <= 50; i++){ const p = trail(i / 50, W, H, hy); if(i) g.lineTo(p.x, p.y); else g.moveTo(p.x, p.y); } g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = Math.max(2, m * 0.01); g.setLineDash([m * 0.02, m * 0.035]); g.stroke(); g.setLineDash([]);
        // flowers on the lawn
        const R = rng(5); for(let i = 0; i < 34; i++){ const x = R() * W, y = hy + H * 0.04 + R() * (H - hy) * 0.95; g.fillStyle = ['#FFFFFF', '#FFD84A', '#FF9BC4', '#FF7A5A'][Math.floor(R() * 4)]; g.beginPath(); g.arc(x, y, 1.6 + R() * 2, 0, 7); g.fill(); }
      },
      live(g, W, H, t){
        const {hy} = geo(W, H), m = Math.min(W, H), bp = trail(1, W, H, hy), bs = m / 220;
        // the half-buried glowing box at the end of the trail (main piece — kept clear of the logo)
        const a = away(bp.x - 40 * bs, bp.y - 70 * bs, 80 * bs, 80 * bs, W, H), bx = a.x + 40 * bs * a.s, by = a.y + 70 * bs * a.s, s2 = bs * a.s;
        const gl = g.createRadialGradient(bx, by - 8 * s2, 0, bx, by - 8 * s2, 60 * s2); gl.addColorStop(0, 'rgba(255,220,110,' + (0.45 + 0.25 * Math.sin(t * 3)) + ')'); gl.addColorStop(1, 'rgba(255,220,110,0)');
        g.fillStyle = gl; g.beginPath(); g.arc(bx, by - 8 * s2, 60 * s2, 0, 7); g.fill();
        g.fillStyle = '#7A4A1E'; g.fillRect(bx - 20 * s2, by - 18 * s2, 40 * s2, 20 * s2); g.fillStyle = '#8F5A25'; g.fillRect(bx - 21 * s2, by - 25 * s2, 42 * s2, 8 * s2); g.fillStyle = '#E0A93A'; g.fillRect(bx - 3 * s2, by - 16 * s2, 6 * s2, 9 * s2);
        g.fillStyle = '#6E4A2A'; g.beginPath(); g.ellipse(bx, by + 2 * s2, 30 * s2, 7 * s2, 0, 0, 7); g.fill();
        for(let i = 0; i < 5; i++) sparkle(g, bx + Math.sin(t * 1.3 + i * 1.7) * 34 * s2, by - 30 * s2 - ((t * 18 + i * 13) % 40) * s2, 3 + Math.sin(t * 4 + i), 0.6);
        // the big thermometer on its fence post — the mercury climbs and falls (getting warmer… colder… warmer!)
        const lvl = 0.45 + 0.45 * Math.abs(Math.sin(t * 0.45)); thermo(g, W * 0.12, hy + H * 0.04, H * 0.3, lvl);
        cat(g, bx + 50 * s2, by - 2 * s2, s2 * 0.85, t);
        const q = (t * 0.06) % 1, pp = trail(0.25 + q * 0.5, W, H, hy); pup(g, pp.x, pp.y, clamp(m / 520, 0.5, 1.8), t);
      },
      spots(W, H){
        const {hy} = geo(W, H), cands = [];
        for(let i = 0; i <= 20; i++){ const u = i / 20, x = W * (0.08 + u * 0.84); for(let j = 0; j < 3; j++) cands.push({x, y: hy + (H - hy) * (0.45 + j * 0.2), s: 1}); }
        return pick3(cands, W, H, () => clamp(Math.min(H, W * 1.15) / 470, 0.4, 0.95));
      }
    });
  })();
  // 🎬 COVER closecret END
  K.loaded('closecret', 'cc-r0');
})(window.GameCovers && window.GameCovers._K);
