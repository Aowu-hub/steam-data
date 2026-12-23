
/* 🎬 Cover_flingdom — 📏 b6a: the "flingdom" cover, born as its own file by 🧱 new_game.py (fl-c2).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER flingdom START — 🎯 Flingdom (fl-c2): the kingdom's games day. A sunny sky over a castle wall with towers and red / gold banners round a stadium;
  // the green field with its white sector lines runs to the wall; a javelin sails across the sky with a gold trail, a little flag flutters, the crowd bounces;
  // the 🏆 champions stand on the field in front (the podium spots).
  (function(){
    const geo = (W, H) => { const hy = H * (W > H ? 0.6 : 0.64); return {hy}; };
    function tower(g, x, base, w, h, roof){
      g.fillStyle = '#D9D2C3'; g.fillRect(x - w / 2, base - h, w, h); g.fillStyle = '#C3BAA8'; g.fillRect(x + w * 0.18, base - h, w * 0.32, h);
      for(let i = 0; i < 3; i++){ g.fillStyle = '#D9D2C3'; g.fillRect(x - w / 2 + i * w * 0.4, base - h - w * 0.18, w * 0.22, w * 0.2); }
      g.fillStyle = roof; g.beginPath(); g.moveTo(x - w * 0.62, base - h - w * 0.15); g.lineTo(x, base - h - w * 1.05); g.lineTo(x + w * 0.62, base - h - w * 0.15); g.closePath(); g.fill();
      g.fillStyle = '#2B3A55'; g.beginPath(); g.arc(x, base - h * 0.55, w * 0.12, Math.PI, 0); g.lineTo(x + w * 0.12, base - h * 0.42); g.lineTo(x - w * 0.12, base - h * 0.42); g.fill();
    }
    function banner(g, x, y, w, h, col, t, ph){ const sway = Math.sin(t * 2.2 + ph) * w * 0.12;
      g.fillStyle = col; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2 + sway, y + h); g.lineTo(x + sway, y + h * 0.8); g.lineTo(x - w / 2 + sway, y + h); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(x + sway * 0.5, y + h * 0.4, w * 0.16, 0, 7); g.fill(); }
    function javelin(g, x, y, ang, len){ g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = '#F4F6FA'; g.lineWidth = Math.max(2, len * 0.035); g.lineCap = 'round';
      g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len / 2, 0); g.stroke(); g.fillStyle = '#FF5A5F'; g.beginPath(); g.moveTo(len / 2 + len * 0.1, 0); g.lineTo(len / 2 - len * 0.02, -len * 0.035); g.lineTo(len / 2 - len * 0.02, len * 0.035); g.fill();
      g.fillStyle = '#7B5FE0'; g.fillRect(-len * 0.08, -len * 0.025, len * 0.14, len * 0.05); g.restore(); }
    add('flingdom', {
      still(g, W, H){
        const {hy} = geo(W, H), m = Math.min(W, H);
        let gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#5FB8F0'); gr.addColorStop(0.7, '#A9DDFB'); gr.addColorStop(1, '#E3F4FF'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        const R = rng(7); for(let i = 0; i < 4; i++) cloud(g, R() * W, H * (0.08 + R() * 0.18), m / 700 * (0.8 + R() * 0.6), 0.85);   // tu-1: a cloud's size is a scale, not pixels (the clouds were so big that they painted the whole sky white)
        // 🏰 the kingdom wall + towers behind the stadium
        const wb = hy - H * 0.02; g.fillStyle = '#CFC7B6'; g.fillRect(0, wb - H * 0.1, W, H * 0.1);
        for(let x = 0; x < W; x += m * 0.05){ g.fillStyle = '#CFC7B6'; g.fillRect(x, wb - H * 0.1 - m * 0.025, m * 0.03, m * 0.028); }
        g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, wb - H * 0.03, W, H * 0.03);
        [[0.08, 0.2, '#7B5FE0'], [0.32, 0.15, '#C8102E'], [0.68, 0.15, '#C8102E'], [0.92, 0.2, '#7B5FE0']].forEach(([fx, fh, rc]) => tower(g, W * fx, wb, m * 0.09, H * fh + H * 0.08, rc));
        // 🏟️ stands (colour crowd rows) in front of the wall
        for(let r = 0; r < 4; r++){ const y = wb - H * 0.005 + r * H * 0.022; g.fillStyle = ['#B4C0DA', '#A3B1CF', '#93A3C4', '#8496BA'][r]; g.fillRect(0, y, W, H * 0.022);
          const RR = rng(20 + r); for(let x = m * 0.01; x < W; x += m * 0.022){ g.fillStyle = ['#FF5A5F', '#FFC93C', '#2EC4B6', '#7B5FE0', '#FF8A3D', '#4AA3FF', '#FFFFFF', '#43C57A'][Math.floor(RR() * 8)]; g.beginPath(); g.arc(x, y + H * 0.008, m * 0.007, 0, 7); g.fill(); } }
        // 🟩 the field with its sector lines + 10 m arcs (a real javelin sector, seen from behind the arc)
        const fy = wb + H * 0.085; gr = g.createLinearGradient(0, fy, 0, H); gr.addColorStop(0, '#6DBE5A'); gr.addColorStop(1, '#3F9A45'); g.fillStyle = gr; g.fillRect(0, fy, W, H - fy);
        for(let i = 0; i < 6; i++){ g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.04)'; g.fillRect(0, fy + (H - fy) * i / 6, W, (H - fy) / 6); }
        const cx = W * 0.5, by = H * 1.04; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = Math.max(1.5, m * 0.005);
        [-1, 1].forEach(s => { g.beginPath(); g.moveTo(cx + s * W * 0.06, by); g.lineTo(cx + s * W * 0.3, fy + 2); g.stroke(); });
        for(let k = 1; k <= 4; k++){ const y = by - (by - fy) * k / 4.6, half = W * 0.06 + (W * 0.24) * (by - y) / (by - fy); g.beginPath(); g.moveTo(cx - half, y); g.quadraticCurveTo(cx, y - (by - fy) * 0.03, cx + half, y); g.stroke(); }
        // the red runway into the arc
        g.fillStyle = '#C8573F'; g.beginPath(); g.moveTo(cx - W * 0.05, H); g.lineTo(cx + W * 0.05, H); g.lineTo(cx + W * 0.045, H * 0.94); g.lineTo(cx - W * 0.045, H * 0.94); g.fill();
      },
      live(g, W, H, t){
        const {hy} = geo(W, H), m = Math.min(W, H), wb = hy - H * 0.02;
        // banners on the wall
        for(let i = 0; i < 6; i++) banner(g, W * (0.15 + i * 0.14), wb - H * 0.095, m * 0.045, m * 0.09, i % 2 ? '#FFB13D' : '#C8102E', t, i);
        // 🗡️ the javelin sails across the sky (keeps clear of the logo)
        const p = (t * 0.18) % 1, a = away(W * 0.2, H * 0.08, W * 0.6, H * 0.36, W, H), sx = a.x + W * 0.6 * a.s * p, sy = a.y + H * 0.3 * a.s - Math.sin(p * Math.PI) * H * 0.2 * a.s;
        const sx2 = a.x + W * 0.6 * a.s * Math.min(1, p + 0.01), sy2 = a.y + H * 0.3 * a.s - Math.sin(Math.min(1, p + 0.01) * Math.PI) * H * 0.2 * a.s;
        for(let i = 1; i <= 7; i++){ const q = Math.max(0, p - i * 0.02); sparkle(g, a.x + W * 0.6 * a.s * q, a.y + H * 0.3 * a.s - Math.sin(q * Math.PI) * H * 0.2 * a.s, m * 0.012 * (1 - i * 0.1), 0.55 - i * 0.06, '#FFD45C'); }
        javelin(g, sx, sy, Math.atan2(sy2 - sy, sx2 - sx), m * 0.22 * a.s);
        // 🚩 the wind flag by the sector
        const fx = W * 0.82, fy = wb + H * 0.14, sway = Math.sin(t * 3) * m * 0.01; g.strokeStyle = '#F4F4F4'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - m * 0.09); g.stroke();
        g.fillStyle = '#FF5A5F'; g.beginPath(); g.moveTo(fx, fy - m * 0.09); g.lineTo(fx + m * 0.05 + sway, fy - m * 0.075); g.lineTo(fx, fy - m * 0.06); g.fill();
        // the crowd bounces now and then
        const R = rng(5), hop = Math.max(0, Math.sin(t * 1.4)); for(let i = 0; i < 18; i++){ const x = R() * W, y = wb + H * 0.02 + R() * H * 0.05 - hop * Math.abs(Math.sin(t * 9 + i)) * m * 0.008; g.fillStyle = ['#FFC93C', '#FF5A5F', '#FFFFFF', '#2EC4B6'][i % 4]; g.beginPath(); g.arc(x, y, m * 0.006, 0, 7); g.fill(); }
      },
      spots(W, H){
        const {hy} = geo(W, H), cands = [], fy = hy - H * 0.02 + H * 0.085;
        for(let i = 0; i <= 20; i++){ const u = i / 20, x = W * (0.08 + u * 0.84); for(let j = 0; j < 3; j++) cands.push({x, y: fy + (H - fy) * (0.45 + j * 0.18), s: 1}); }
        return pick3(cands, W, H, () => clamp(Math.min(H, W * 1.15) / 470, 0.4, 0.95));
      }
    });
  })();
  // 🎬 COVER flingdom END
  K.loaded('flingdom', 'fl-c2');
})(window.GameCovers && window.GameCovers._K);
