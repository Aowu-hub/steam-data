
/* 🎬 Cover_numbrew — 📏 b6a: the "numbrew" cover, born as its own file by 🧱 new_game.py (nb-r1).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER numbrew START — 🧪 Numbrew 24 (nb-r1): the cave café at night. The page hands over its own painting (window.NumbrewCover = {wide}, the same café
  // as inside the game); until it is there (slow internet, Gameroom) a drawn cave with the counter and the 4 brews. Live = lamps breathe, gold motes rise.
  (function(){
    const pics = () => root.NumbrewCover || {}, up = (W, H) => H > W;
    const top = (W, H) => H * (up(W, H) ? 0.8 : 0.84);
    function paint(g, W, H){ const i = pics().wide; if(!i || !i.naturalWidth) return false;
      const k = Math.max(W / i.naturalWidth, H / i.naturalHeight), w = i.naturalWidth * k, h = i.naturalHeight * k; g.drawImage(i, (W - w) / 2, (H - h) * 0.6, w, h);
      const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, 'rgba(27,18,16,.62)'); q.addColorStop(0.4, 'rgba(27,18,16,.08)'); q.addColorStop(1, 'rgba(27,18,16,.4)'); g.fillStyle = q; g.fillRect(0, 0, W, H); return true; }
    function cave(g, W, H){ const m = Math.min(W, H), y = top(W, H); let q = g.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, Math.max(W, H) * 0.75); q.addColorStop(0, '#6b4a33'); q.addColorStop(1, '#231a18'); g.fillStyle = q; g.fillRect(0, 0, W, H);
      g.fillStyle = '#1b1210'; g.beginPath(); g.moveTo(0, 0); const R = rng(7); for(let x = 0; x <= W; x += W / 9) { const d = H * (0.05 + R() * 0.13); g.quadraticCurveTo(x + W / 36, d * 0.4, x + W / 18, d); g.quadraticCurveTo(x + W / 12, d * 0.4, x + W / 9, H * 0.03); } g.lineTo(W, 0); g.closePath(); g.fill();
      q = g.createLinearGradient(0, y, 0, H); q.addColorStop(0, '#a08768'); q.addColorStop(1, '#5a4635'); g.fillStyle = q; g.fillRect(0, y, W, H - y); g.fillStyle = '#c3a883'; g.fillRect(0, y, W, m * 0.012);
      ['#e59a1f', '#2fb6b0', '#e0586c', '#8b5bd0'].forEach((c, i) => { const s = m * 0.085, x = W * 0.5 + (i - 1.5) * s * 2.1; g.fillStyle = c; g.strokeStyle = '#24150d'; g.lineWidth = s * 0.1; g.beginPath(); g.arc(x, y - s * 0.72, s * 0.75, 0, 7); g.fill(); g.stroke(); g.fillRect(x - s * 0.26, y - s * 1.85, s * 0.52, s * 0.6);
        g.fillStyle = '#fff4da'; g.fillRect(x - s * 0.42, y - s, s * 0.84, s * 0.62); g.fillStyle = '#2a1a14'; g.font = '700 ' + s * 0.6 + 'px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText([6, 4, 9, 5][i], x, y - s * 0.47); }); g.textAlign = 'start'; }
    add('numbrew', {
      still(g, W, H){ if(!paint(g, W, H)) cave(g, W, H); },
      live(g, W, H, t){ const m = Math.min(W, H);
        [[0.18, 0.4], [0.8, 0.34], [0.55, 0.62]].forEach((p, i) => { const a = 0.1 + 0.07 * Math.sin(t * (1.1 + i * 0.4) + i * 2), r = m * 0.34, x = W * p[0], y = H * p[1], q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,206,120,' + a + ')'); q.addColorStop(1, 'rgba(255,206,120,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); });
        for(let i = 0; i < 12; i++){ const p = (t * 0.035 * (1 + (i % 3) * 0.4) + i * 0.137) % 1, x = W * ((i * 0.618) % 1) + Math.sin(t * 0.6 + i) * m * 0.03, y = H * (1.02 - p); sparkle(g, x, y, m * 0.006 * (1 + (i % 3) * 0.5), 0.75 * Math.sin(p * Math.PI), i % 4 ? '#FFD98A' : '#8FF0E4'); } },
      spots(W, H){ const y = top(W, H), cands = []; for(let i = 0; i <= 20; i++) for(let j = 0; j < 3; j++) cands.push({x: W * (0.06 + i / 20 * 0.88), y: y + (H - y) * (0.42 + j * 0.18), s: 1}); return pick3(cands, W, H, () => clamp(Math.min(H, W * 1.15) / 470, 0.4, 0.95)); }
    });
  })();
  // 🎬 COVER numbrew END
  K.loaded('numbrew', 'nb-r1');
})(window.GameCovers && window.GameCovers._K);
