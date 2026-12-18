
/* 🎬 Cover_paintpult — 📏 b6a: the "paintpult" cover, born as its own file by 🧱 new_game.py (paintpult-r0).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER paintpult START — 🏝️ Paintpult (🧱 bc-st2 story cover, 2026-12-18 — was the baked 3D battle picture): 🗺️ THE CAPTAIN'S WAR TABLE.
  // Story + origin (= the pp-story skin, 📨 Paintpult pp-st2): the battle is planned on a plank table — a graph-paper sea chart pinned with red pins,
  // your island sketched at the bottom, Pinchy's fort hidden under a torn strip of fog paper; paint cans + a brush on the table. Your little toy
  // catapult flings a paintball up the chart: SPLAT with drips, and the fog over that square is gone. Champions stand on the chart by your island.
  (function(){
    const PAINT = ['#2C8BE8', '#3CB94A', '#F7C51E', '#E8333C', '#FF6FA5'], INK = '#3A2A1E', PAPER = '#FBF6EA';
    function geo(W, H){ const wide = W > H, m = Math.min(W, H);
      const sx = W * (wide ? 0.07 : 0.05), sw = W - sx * 2, sy = H * (wide ? 0.07 : 0.2), sh = H * (wide ? 0.84 : 0.72);
      return {wide, m, sx, sy, sw, sh, at: (u, v) => ({x: sx + sw * u, y: sy + sh * v}),
        me: wide ? {u: 0.24, v: 0.72} : {u: 0.3, v: 0.76}, foe: wide ? {u: 0.74, v: 0.3} : {u: 0.66, v: 0.3}}; }
    function splat(g, x, y, r, col, seed, drips){ const R = rng(seed); g.fillStyle = col; g.beginPath();
      for(let i = 0; i <= 16; i++){ const a = i / 16 * 6.283, rr = r * (0.7 + R() * 0.45); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill();
      for(let i = 0; i < 6; i++){ const a = R() * 6.283, d = r * (1.1 + R() * 0.6); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.08 + R() * 0.12), 0, 7); g.fill(); }
      for(let i = 0; i < (drips || 0); i++){ const dx = x + (R() - 0.5) * r * 1.2, len = r * (0.3 + R() * (drips > 2 ? 0.7 : 0.45)), w = r * (0.045 + R() * 0.035);   // paint runs down the paper
        g.beginPath(); g.roundRect(dx - w, y + r * 0.4, w * 2, r * 0.3 + len, w); g.fill(); g.beginPath(); g.arc(dx, y + r * 0.7 + len, w * 1.5, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - r * 0.25, y - r * 0.3, r * 0.22, r * 0.12, -0.5, 0, 7); g.fill(); }
    function isle(g, x, y, r, seed, fill){ const R = rng(seed); g.beginPath(); for(let i = 0; i <= 20; i++){ const a = i / 20 * 6.283, k = 0.78 + R() * 0.32;
        const px = x + Math.cos(a) * r * 1.25 * k, py = y + Math.sin(a) * r * 0.85 * k; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath();
      g.fillStyle = '#F0DDAA'; g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r * 0.04); g.stroke();
      g.fillStyle = fill; g.beginPath(); g.ellipse(x - r * 0.1, y - r * 0.08, r * 0.75, r * 0.45, 0, 0, 7); g.fill(); }
    function palm(g, x, y, h){ g.strokeStyle = INK; g.lineWidth = Math.max(1.5, h * 0.07); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * 0.15, y - h * 0.5, x + h * 0.1, y - h); g.stroke();
      g.fillStyle = '#3FA34D'; for(let i = 0; i < 5; i++){ const a = -Math.PI / 2 + (i - 2) * 0.62; g.beginPath(); g.ellipse(x + h * 0.1 + Math.cos(a) * h * 0.22, y - h + Math.sin(a) * h * 0.16, h * 0.24, h * 0.07, a, 0, 7); g.fill(); g.stroke(); } }
    function fort(g, x, y, h){ g.fillStyle = '#C9A06A'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, h * 0.05); g.fillRect(x - h * 0.5, y - h * 0.5, h, h * 0.5); g.strokeRect(x - h * 0.5, y - h * 0.5, h, h * 0.5);
      for(let i = 0; i < 4; i++){ g.fillRect(x - h * 0.5 + i * h * 0.28, y - h * 0.66, h * 0.16, h * 0.16); g.strokeRect(x - h * 0.5 + i * h * 0.28, y - h * 0.66, h * 0.16, h * 0.16); }
      g.beginPath(); g.moveTo(x, y - h * 0.66); g.lineTo(x, y - h * 1.1); g.stroke(); g.fillStyle = '#E8333C'; g.beginPath(); g.moveTo(x, y - h * 1.1); g.lineTo(x + h * 0.35, y - h * 0.98); g.lineTo(x, y - h * 0.86); g.fill(); }
    function catapult(g, x, y, h, ang){ const u = h / 100; g.save(); g.translate(x, y); g.strokeStyle = INK; g.lineWidth = Math.max(1.5, 3 * u);
      g.fillStyle = '#B07A4A'; g.fillRect(-36 * u, -22 * u, 72 * u, 12 * u); g.strokeRect(-36 * u, -22 * u, 72 * u, 12 * u); g.fillStyle = '#8A5A30'; g.fillRect(-6 * u, -50 * u, 12 * u, 32 * u); g.strokeRect(-6 * u, -50 * u, 12 * u, 32 * u);
      g.fillStyle = '#5B3A20'; [-24, 24].forEach(wx => { g.beginPath(); g.arc(wx * u, -8 * u, 9 * u, 0, 7); g.fill(); g.stroke(); });
      g.translate(0, -46 * u); g.rotate(ang); g.fillStyle = '#C98B54'; g.fillRect(-4 * u, -50 * u, 8 * u, 56 * u); g.strokeRect(-4 * u, -50 * u, 8 * u, 56 * u);
      g.fillStyle = '#8A5A30'; g.beginPath(); g.arc(0, -52 * u, 11 * u, 0, Math.PI); g.fill(); g.stroke(); g.restore(); }
    function can(g, x, y, r, col){ g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + r * 0.2, y + r * 1.25, r * 1.1, r * 0.3, 0, 0, 7); g.fill();
      g.fillStyle = '#C9CED3'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r * 0.08); g.fillRect(x - r, y - r * 0.8, r * 2, r * 2); g.strokeRect(x - r, y - r * 0.8, r * 2, r * 2);
      g.fillStyle = col; g.fillRect(x - r, y - r * 0.1, r * 2, r * 0.8); g.beginPath(); g.ellipse(x, y - r * 0.8, r, r * 0.3, 0, 0, 7); g.fillStyle = '#9CA3AA'; g.fill(); g.stroke();
      g.fillStyle = col; g.beginPath(); g.ellipse(x, y - r * 0.8, r * 0.8, r * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(x + r * 0.5, y - r * 0.85, r * 0.25, r * 0.9, r * 0.12); g.fill(); }
    function fogStrip(g, G, holes){   // a torn strip of grey fog paper over Pinchy's half (holes = splat spots already painted through)
      const {at, m} = G, a = at(0.4, 0.02), b = at(0.98, 0.56), R = rng(77);
      g.save(); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, a.y); g.lineTo(b.x, b.y);
      for(let i = 0; i <= 14; i++){ const k = i / 14; g.lineTo(b.x - (b.x - a.x) * k, b.y - (b.y - a.y) * 0.25 * k + (R() - 0.5) * m * 0.02); } g.closePath();
      holes.forEach(([u, v, r]) => { const p = at(u, v); g.moveTo(p.x + r, p.y); g.arc(p.x, p.y, r, 0, 7, true); });
      g.fillStyle = 'rgba(176,186,196,.93)'; g.fill('evenodd'); g.clip('evenodd');
      for(let i = 0; i < 14; i++){ const x = a.x + (b.x - a.x) * R(), y = a.y + (b.y - a.y) * R(); cloud(g, x - m * 0.03, y, m / 1500, 0.55); }
      g.restore(); }
    add('paintpult', {
      still(g, W, H){
        const G = geo(W, H), {m, sx, sy, sw, sh, at, me, foe} = G;
        // the plank table
        let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#C0763A'); gr.addColorStop(1, '#9A5A28'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(0,0,0,.18)'; for(let y = 0; y < H; y += m * 0.11) g.fillRect(0, y, W, 2);
        const RW = rng(4); g.strokeStyle = 'rgba(80,40,10,.18)'; g.lineWidth = 1.2; for(let i = 0; i < 26; i++){ const y = RW() * H, x = RW() * W; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + m * 0.08, y + 3, x + m * 0.18, y); g.stroke(); }
        // the graph-paper chart (shadow, sea tint, blue grid)
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(sx + m * 0.015, sy + m * 0.02, sw, sh);
        g.fillStyle = PAPER; g.fillRect(sx, sy, sw, sh);
        g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
        gr = g.createRadialGradient(sx + sw / 2, sy + sh / 2, m * 0.1, sx + sw / 2, sy + sh / 2, Math.max(sw, sh) * 0.7); gr.addColorStop(0, 'rgba(120,200,235,.25)'); gr.addColorStop(1, 'rgba(120,200,235,.42)'); g.fillStyle = gr; g.fillRect(sx, sy, sw, sh);
        const gs = m * 0.045; g.strokeStyle = 'rgba(70,130,200,.22)'; g.lineWidth = 1; for(let x = sx; x < sx + sw; x += gs){ g.beginPath(); g.moveTo(x, sy); g.lineTo(x, sy + sh); g.stroke(); } for(let y = sy; y < sy + sh; y += gs){ g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + sw, y); g.stroke(); }
        g.strokeStyle = 'rgba(70,130,200,.4)'; for(let x = sx; x < sx + sw; x += gs * 4){ g.beginPath(); g.moveTo(x, sy); g.lineTo(x, sy + sh); g.stroke(); } for(let y = sy; y < sy + sh; y += gs * 4){ g.beginPath(); g.moveTo(sx, y); g.lineTo(sx + sw, y); g.stroke(); }
        // old paint stains round the edges
        splat(g, sx + sw * 0.04, sy + sh * 0.5, m * 0.03, 'rgba(255,111,165,.5)', 3, 2); splat(g, sx + sw * 0.96, sy + sh * 0.92, m * 0.035, 'rgba(60,185,74,.45)', 8, 1); splat(g, sx + sw * 0.08, sy + sh * 0.06, m * 0.022, 'rgba(247,197,30,.55)', 12, 1);
        // your island (bottom) with palms + Pinchy's island with his fort (top, under the fog)
        const fp = at(foe.u, foe.v); isle(g, fp.x, fp.y, m * 0.13, 31, '#8CC66A'); fort(g, fp.x + m * 0.02, fp.y + m * 0.01, m * 0.07); palm(g, fp.x - m * 0.1, fp.y + m * 0.02, m * 0.07);
        const mp = at(me.u, me.v); isle(g, mp.x, mp.y, m * 0.16, 17, '#7BC25F'); palm(g, mp.x - m * 0.13, mp.y - m * 0.01, m * 0.1); palm(g, mp.x + m * 0.15, mp.y + m * 0.02, m * 0.08);
        // the dotted aim line drawn in pencil
        g.setLineDash([m * 0.012, m * 0.012]); g.strokeStyle = 'rgba(58,42,30,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(mp.x + m * 0.02, mp.y - m * 0.1); g.quadraticCurveTo((mp.x + fp.x) / 2, Math.min(mp.y, fp.y) - m * 0.12, fp.x, fp.y); g.stroke(); g.setLineDash([]);
        g.restore();
        g.strokeStyle = INK; g.lineWidth = Math.max(2, m * 0.005); g.strokeRect(sx, sy, sw, sh);
        // red pins
        [[0.015, 0.015], [0.985, 0.015], [0.015, 0.985], [0.985, 0.985]].forEach(([u, v]) => { const p = at(u, v); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(p.x + 2, p.y + 3, m * 0.014, 0, 7); g.fill();
          g.fillStyle = '#D7263D'; g.beginPath(); g.arc(p.x, p.y, m * 0.014, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.arc(p.x - m * 0.004, p.y - m * 0.004, m * 0.005, 0, 7); g.fill(); });
        // 🪣 paint cans + a brush along the near edge (on the table)
        const cy = Math.min(H - m * 0.06, sy + sh + m * 0.02), cr = m * 0.035; [0.62, 0.72, 0.82, 0.92].forEach((u, i) => can(g, W * u, cy, cr, PAINT[[0, 3, 2, 1][i]]));
        g.save(); g.translate(W * 0.47, cy + cr * 0.6); g.rotate(-0.3); g.fillStyle = '#B07A4A'; g.fillRect(-m * 0.07, -m * 0.006, m * 0.1, m * 0.012); g.fillStyle = '#9CA3AA'; g.fillRect(m * 0.03, -m * 0.01, m * 0.02, m * 0.02);
        g.fillStyle = PAINT[3]; g.beginPath(); g.roundRect(m * 0.05, -m * 0.012, m * 0.035, m * 0.024, m * 0.008); g.fill(); g.restore();
      },
      live(g, W, H, t){
        const G = geo(W, H), {m, at, me, foe} = G, mp = at(me.u, me.v), fp = at(foe.u, foe.v);
        // 5 s loop: wind-up (0–.15) · fling (.15–.2) · ball flies (.2–.6) · SPLAT + the fog over that square is gone (.6–1)
        const cyc = 5, ph = (t % cyc) / cyc, shot = Math.floor(t / cyc), HIT = [[foe.u - 0.06, foe.v + 0.02], [foe.u + 0.08, foe.v - 0.06], [foe.u + 0.02, foe.v + 0.12]];
        const hit = HIT[shot % 3], hp = at(hit[0], hit[1]), col = PAINT[shot % 5], hr = m * 0.05;
        const holes = [[hit[0], hit[1], ph > 0.6 ? hr * Math.min(1, (ph - 0.6) / 0.06) * 1.25 : 0]].concat(HIT.filter((h, i) => i === (shot + 2) % 3).map(h => [h[0], h[1], hr * 1.15]));
        // earlier splat stays painted
        const old = HIT[(shot + 2) % 3], op = at(old[0], old[1]); splat(g, op.x, op.y, hr * 0.8, PAINT[(shot + 4) % 5], 40 + (shot + 2) % 3, 2);
        if(ph > 0.6) splat(g, hp.x, hp.y, hr * 0.8 * Math.min(1, (ph - 0.6) / 0.05), col, 40 + shot % 3, ph > 0.66 ? 3 : 0);
        fogStrip(g, G, holes.filter(h => h[2] > 0));
        const ang = ph < 0.15 ? 0.55 + ph / 0.15 * 0.35 : ph < 0.2 ? 0.9 - (ph - 0.15) / 0.05 * 1.5 : ph < 0.4 ? -0.6 : -0.6 + Math.min(1, (ph - 0.4) / 0.3) * 1.15;
        const cx = mp.x + m * 0.02, cyy = mp.y + m * 0.03, ch = m * 0.13; catapult(g, cx, cyy, ch, ang);
        if(ph >= 0.2 && ph < 0.6){ const q = (ph - 0.2) / 0.4, sx = cx, sy = cyy - ch * 0.9, top = Math.min(sy, hp.y) - m * 0.18;
          const bx = sx + (hp.x - sx) * q, by = (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * top + q * q * hp.y, r = m * 0.022 * (1 + Math.sin(q * Math.PI) * 0.5);
          for(let i = 1; i < 5; i++){ const qq = Math.max(0, q - i * 0.03), tx = sx + (hp.x - sx) * qq, ty = (1 - qq) * (1 - qq) * sy + 2 * (1 - qq) * qq * top + qq * qq * hp.y; g.globalAlpha = 0.5 - i * 0.1; g.fillStyle = col; g.beginPath(); g.arc(tx, ty, r * (1 - i * 0.15), 0, 7); g.fill(); }
          g.globalAlpha = 1; g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(bx - r * 0.3, by - r * 0.3, r * 0.3, 0, 7); g.fill(); }
        if(ph > 0.6 && ph < 0.8){ const k = (ph - 0.6) / 0.2; for(let i = 0; i < 8; i++){ const a = i / 8 * 6.28, d = hr * (0.8 + k * 1.2); g.globalAlpha = 1 - k; g.fillStyle = col; g.beginPath(); g.arc(hp.x + Math.cos(a) * d, hp.y + Math.sin(a) * d * 0.8, m * 0.008 * (1 - k * 0.5), 0, 7); g.fill(); } g.globalAlpha = 1; }
      },
      spots(W, H){ const G = geo(W, H), {at, me} = G, cands = [];
        for(let i = 0; i <= 16; i++) for(let j = 0; j < 3; j++){ const p = at(me.u - 0.2 + i * 0.03, me.v + 0.1 + j * 0.05); cands.push({x: p.x, y: p.y, s: 1}); }
        for(let i = 0; i <= 16; i++){ const p = at(0.05 + i * 0.056, 0.95); cands.push({x: p.x, y: p.y, s: 1}); }
        return pick3(cands, W, H, () => clamp(Math.min(H, W * 1.15) / 470, 0.4, 0.95)); }
    });
  })();
  // 🎬 COVER paintpult END
  K.loaded('paintpult', 'pp-r2b');
})(window.GameCovers && window.GameCovers._K);
