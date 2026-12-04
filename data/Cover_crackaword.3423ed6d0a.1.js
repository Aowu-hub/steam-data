
/* 🎬 Cover_crackaword — 📏 b6a: the "crackaword" cover, born as its own file by 🧱 new_game.py (cw-r0).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER crackaword START — 🔐 Crackaword (cw-r0 cover draft): an underground treasure vault — stone walls, a giant round steel door
  // cracked open with warm gold light spilling out (like the logo), the dial + gold bolts, 🟩 🟨 ⬛ letter tiles tumbling out of the gap,
  // Lockjaw the grumpy padlock hanging on the door, Keyko the little golden key floating by it; the 🏆 champions stand on the vault floor.
  (function(){
    const geo = (W, H) => { const fy = H * (W > H ? 0.76 : 0.79); return {fy}; };
    const TILE = {g: ['#3BB273', '#23804F'], y: ['#F2C230', '#B88A12'], b: ['#5A6280', '#383E57']};
    function tile(g, x, y, s, rot, k, ch){
      g.save(); g.translate(x, y); g.rotate(rot); const c = TILE[k];
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-s / 2 + s * 0.06, -s / 2 + s * 0.1, s, s);
      const gr = g.createLinearGradient(0, -s / 2, 0, s / 2); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr;
      g.beginPath(); g.roundRect ? g.roundRect(-s / 2, -s / 2, s, s, s * 0.16) : g.rect(-s / 2, -s / 2, s, s); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-s * 0.38, -s * 0.42, s * 0.76, s * 0.12);
      g.fillStyle = '#FFFFFF'; g.font = '700 ' + Math.round(s * 0.6) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, s * 0.04);
      g.restore();
    }
    function door(g, cx, cy, r, open, t){
      // the frame (set in the wall) + the warm light from the gap
      g.fillStyle = '#2A2F45'; g.beginPath(); g.arc(cx, cy, r * 1.12, 0, 7); g.fill();
      const lg = g.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.05); lg.addColorStop(0, '#FFF3B8'); lg.addColorStop(0.5, '#FFC84A'); lg.addColorStop(1, '#C27A12');
      g.fillStyle = lg; g.beginPath(); g.arc(cx, cy, r * 1.02, 0, 7); g.fill();
      // coins + a chest glinting inside
      for(let i = 0; i < 9; i++){ const a = i * 0.7, cr = r * (0.08 + (i % 3) * 0.015); g.fillStyle = i % 2 ? '#FFE27A' : '#F5B731'; g.beginPath(); g.ellipse(cx - r * 0.35 + (i % 5) * r * 0.16, cy + r * 0.55 - Math.floor(i / 5) * r * 0.12, cr, cr * 0.55, 0, 0, 7); g.fill(); }
      // the round steel door, swung open on its hinge (left side): squashed in x = turning away from us
      const sx = Math.max(0.18, 1 - open);
      g.save(); g.translate(cx - r * (1 - sx), cy); g.scale(sx, 1);
      const dg = g.createLinearGradient(-r, -r, r, r); dg.addColorStop(0, '#8E9BB8'); dg.addColorStop(0.45, '#5A6688'); dg.addColorStop(1, '#2F3A5C'); g.fillStyle = dg;
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = '#1E2540'; g.lineWidth = r * 0.04; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = r * 0.025; g.beginPath(); g.arc(0, 0, r * 0.82, 0, 7); g.stroke();
      for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; g.fillStyle = '#C9D2E8'; g.beginPath(); g.arc(Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91, r * 0.035, 0, 7); g.fill(); }
      // the dial (turns) + 5 gold bolts on the edge
      g.save(); g.rotate(t * 0.7); g.fillStyle = '#2F3A5C'; g.beginPath(); g.arc(0, 0, r * 0.34, 0, 7); g.fill(); g.strokeStyle = '#FFC84A'; g.lineWidth = r * 0.03; g.stroke();
      for(let i = 0; i < 20; i++){ const a = i / 20 * Math.PI * 2; g.strokeStyle = i % 5 ? 'rgba(255,200,74,.55)' : '#FFE9A8'; g.lineWidth = r * 0.012; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.26, Math.sin(a) * r * 0.26); g.lineTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32); g.stroke(); }
      for(let i = 0; i < 3; i++){ const a = i / 3 * Math.PI * 2; g.strokeStyle = '#C9D2E8'; g.lineWidth = r * 0.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22); g.stroke(); }
      g.restore();
      g.restore();
    }
    function lockjaw(g, x, y, s, t){   // 🔒 Lockjaw — grumpy padlock with teeth (chomps)
      g.save(); g.translate(x, y + Math.sin(t * 2) * s * 0.06); g.rotate(Math.sin(t * 1.3) * 0.08); g.scale(s, s);
      g.strokeStyle = '#8E9BB8'; g.lineWidth = 7; g.beginPath(); g.arc(0, -16, 14, Math.PI, 0); g.stroke();
      const bg = g.createLinearGradient(0, -18, 0, 22); bg.addColorStop(0, '#FFD45E'); bg.addColorStop(1, '#C98A12'); g.fillStyle = bg; g.strokeStyle = '#6B4A0E'; g.lineWidth = 2.4;
      g.beginPath(); g.roundRect ? g.roundRect(-22, -18, 44, 40, 9) : g.rect(-22, -18, 44, 40); g.fill(); g.stroke();
      g.fillStyle = '#2A1A10'; g.beginPath(); g.moveTo(-14, -8); g.lineTo(-5, -4); g.lineTo(-14, -2); g.fill(); g.beginPath(); g.moveTo(14, -8); g.lineTo(5, -4); g.lineTo(14, -2); g.fill();   // cross brows/eyes
      const chomp = 0.5 + 0.5 * Math.sin(t * 5); g.fillStyle = '#5A1A12'; g.beginPath(); g.ellipse(0, 9, 14, 3 + chomp * 6, 0, 0, 7); g.fill();
      g.fillStyle = '#FFFFFF'; for(let i = -2; i <= 2; i++){ g.beginPath(); g.moveTo(i * 5.6 - 2.6, 9 - 3 - chomp * 6 + 2); g.lineTo(i * 5.6 + 2.6, 9 - 3 - chomp * 6 + 2); g.lineTo(i * 5.6, 9 - chomp * 2); g.fill(); }
      g.restore();
    }
    function keyko(g, x, y, s, t){   // 🗝️ Keyko — a little living golden key, cheering
      g.save(); g.translate(x, y + Math.sin(t * 3) * s * 8); g.rotate(-0.5 + Math.sin(t * 2.4) * 0.15); g.scale(s, s);
      const kg = g.createLinearGradient(-10, -20, 10, 30); kg.addColorStop(0, '#FFF0A0'); kg.addColorStop(1, '#E0A21E'); g.fillStyle = kg; g.strokeStyle = '#8A5A08'; g.lineWidth = 2.2;
      g.beginPath(); g.arc(0, -10, 13, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2F3A5C'; g.beginPath(); g.arc(0, -10, 4.5, 0, 7); g.fill();
      g.fillStyle = kg; g.beginPath(); g.rect(-3.5, 2, 7, 30); g.fill(); g.stroke(); g.beginPath(); g.rect(3.5, 20, 8, 4); g.rect(3.5, 27, 6, 4); g.fill(); g.stroke();
      g.fillStyle = '#2A1A10'; g.beginPath(); g.arc(-5, -12, 2, 0, 7); g.arc(5, -12, 2, 0, 7); g.fill(); g.strokeStyle = '#2A1A10'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -7, 4, 0.2, Math.PI - 0.2); g.stroke();
      g.restore();
    }
    add('crackaword', {
      still(g, W, H){
        const {fy} = geo(W, H);
        // stone vault walls (navy steel light) + a warm floor
        let gr = g.createLinearGradient(0, 0, 0, fy); gr.addColorStop(0, '#141A30'); gr.addColorStop(1, '#2F3A5C'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        const R = rng(17), bw = Math.max(34, W / 12), bh = bw * 0.5;
        for(let row = 0, y = 0; y < fy; row++, y += bh){ for(let x = -(row % 2) * bw / 2; x < W; x += bw){ g.fillStyle = 'rgba(255,255,255,' + (0.03 + R() * 0.05) + ')'; g.fillRect(x + 2, y + 2, bw - 4, bh - 4); } }
        gr = g.createLinearGradient(0, fy, 0, H); gr.addColorStop(0, '#5B4630'); gr.addColorStop(1, '#2E2216'); g.fillStyle = gr; g.fillRect(0, fy, W, H - fy);
        g.strokeStyle = 'rgba(255,220,150,.12)'; g.lineWidth = 1; for(let x = 0; x < W; x += W / 10){ g.beginPath(); g.moveTo(x, fy); g.lineTo(W / 2 + (x - W / 2) * 1.8, H); g.stroke(); }
        // two wall torches
        [0.08, 0.92].forEach(u => { const tx = W * u, ty = fy * 0.42; const tg = g.createRadialGradient(tx, ty, 0, tx, ty, Math.min(W, H) * 0.22); tg.addColorStop(0, 'rgba(255,190,90,.35)'); tg.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = tg; g.beginPath(); g.arc(tx, ty, Math.min(W, H) * 0.22, 0, 7); g.fill(); g.fillStyle = '#4A3420'; g.fillRect(tx - 3, ty, 6, Math.min(W, H) * 0.06); });
      },
      live(g, W, H, t){
        const {fy} = geo(W, H), m = Math.min(W, H);
        // torches flicker
        [0.08, 0.92].forEach((u, i) => { const tx = W * u, ty = fy * 0.42, f = 1 + 0.12 * Math.sin(t * 9 + i * 2); g.fillStyle = '#FF9A3C'; g.beginPath(); g.ellipse(tx, ty - m * 0.012 * f, m * 0.012, m * 0.024 * f, 0, 0, 7); g.fill(); g.fillStyle = '#FFE48A'; g.beginPath(); g.ellipse(tx, ty - m * 0.008, m * 0.006, m * 0.012 * f, 0, 0, 7); g.fill(); });
        // the main piece: the vault door, kept clear of the logo spot
        const r = Math.min(W * 0.24, fy * 0.36), a = away(W * 0.62 - r, fy * 0.5 - r, r * 2.3, r * 2.2, W, H), rr = r * a.s, cx = a.x + rr * 1.05, cy = a.y + rr * 1.05;
        const open = 0.42 + 0.06 * Math.sin(t * 0.8);
        // light spilling on the floor
        const sp = g.createRadialGradient(cx, fy, 0, cx, fy, rr * 2.2); sp.addColorStop(0, 'rgba(255,200,74,.45)'); sp.addColorStop(1, 'rgba(255,200,74,0)'); g.fillStyle = sp; g.fillRect(cx - rr * 2.2, fy - rr * 0.3, rr * 4.4, H - fy + rr * 0.3);
        door(g, cx, cy, rr, open, t);
        // 🟩 🟨 ⬛ tiles tumbling out of the gap
        const W5 = 'CRACK', K5 = ['g', 'y', 'g', 'b', 'g'];
        for(let i = 0; i < 5; i++){ const q = (t * 0.18 + i * 0.2) % 1, tx = cx + rr * (0.2 + q * 1.6) + Math.sin(i * 2.3) * rr * 0.2, ty = cy - rr * 0.2 - Math.sin(q * Math.PI) * rr * 0.9 + q * rr * 0.6;
          g.globalAlpha = q < 0.85 ? 1 : (1 - q) / 0.15; tile(g, tx, ty, rr * 0.3, q * 3 + i, K5[i], W5[i]); g.globalAlpha = 1; }
        for(let i = 0; i < 6; i++) sparkle(g, cx + rr * (Math.sin(t * 1.7 + i) * 0.6), cy + rr * Math.cos(t * 1.3 + i * 1.7) * 0.6, rr * 0.05, 0.4 + 0.3 * Math.sin(t * 3 + i), '#FFF3B8');
        lockjaw(g, cx - rr * 0.95, cy - rr * 0.55, rr / 120, t);
        keyko(g, cx + rr * 1.35, cy - rr * 0.75, rr / 110, t);
      },
      spots(W, H){
        const {fy} = geo(W, H), cands = [];
        for(let i = 0; i <= 20; i++){ const u = i / 20, x = W * (0.06 + u * 0.88); for(let j = 0; j < 3; j++) cands.push({x, y: fy + (H - fy) * (0.3 + j * 0.25), s: 1}); }
        return pick3(cands, W, H, () => clamp(Math.min(H, W * 1.15) / 470, 0.4, 0.95));
      }
    });
  })();
  // 🎬 COVER crackaword END
  K.loaded('crackaword', 'cw-r0');
})(window.GameCovers && window.GameCovers._K);
