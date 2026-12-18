
/* 🎬 Cover_gridrone — 📏 b6a: the "gridrone" cover, born as its own file by 🧱 new_game.py (gd-r0).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  // 🎬 COVER gridrone START — 🛸 Gridrone (🧱 bc-st2 story cover, 2026-12-18 — was the GameStarter's Star Catch draft): 🗺️ MIRA'S CHART TABLE in the lighthouse.
  // Story + origin (= the gd-story skin): Mira drew the sea charts in her lighthouse; her little drone Pip flies the lat/long grid and radios back what it sees.
  // Dusk through the round window, the lighthouse beam sweeping the sea; on the plank desk her big parchment chart — teal grid, islands, a dotted route,
  // a red ✕ — weighed down by brass number drums, a compass and a curl of telegram tape. Pip hovers over the chart, its radar ring sweeps,
  // a blip pings on a raft. Champions stand on the chart's near edge.
  (function(){
    const INK = '#2b2116', PAPER = '#f3e6c4', GRID = 'rgba(31,122,140,.35)', TEAL = '#1F7A8C', SAND = '#E7CF96', LAND = '#9DBE7C';
    function geo(W, H){ const wide = W > H, hy = H * (wide ? 0.4 : 0.42), P = persp(W, H, hy, wide ? 1.05 : 1.25); return {wide, hy, P}; }
    const CH = {u0: 0.1, u1: 0.9, v0: 0.06, v1: 0.88};
    const cp = (P, u, v) => P(CH.u0 + (CH.u1 - CH.u0) * u, CH.v0 + (CH.v1 - CH.v0) * v);   // a point on the chart (0..1 across, 0..1 down)
    function blob(g, P, cu, cv, ru, rv, seed, fill, stroke){ const R = rng(seed); g.beginPath();
      for(let i = 0; i <= 18; i++){ const a = i / 18 * 6.283, k = 0.75 + R() * 0.4, q = cp(P, cu + Math.cos(a) * ru * k, cv + Math.sin(a) * rv * k); i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }
      g.closePath(); g.fillStyle = fill; g.fill(); if(stroke){ g.strokeStyle = stroke; g.lineWidth = 1.5; g.stroke(); } }
    function drum(g, x, y, r, n){   // a brass number-lock drum lying on the desk
      const gr = g.createLinearGradient(x - r, 0, x + r, 0); gr.addColorStop(0, '#8A6A2A'); gr.addColorStop(0.45, '#F1D27A'); gr.addColorStop(1, '#7A5A20');
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x + r * 0.15, y + r * 1.15, r * 1.1, r * 0.3, 0, 0, 7); g.fill();
      g.fillStyle = gr; g.fillRect(x - r, y - r * 0.9, r * 2, r * 1.9); g.strokeStyle = INK; g.lineWidth = Math.max(1, r * 0.08); g.strokeRect(x - r, y - r * 0.9, r * 2, r * 1.9);
      g.fillStyle = '#fffaf0'; g.fillRect(x - r * 0.55, y - r * 0.35, r * 1.1, r * 0.75); g.strokeRect(x - r * 0.55, y - r * 0.35, r * 1.1, r * 0.75);
      g.fillStyle = INK; for(let i = 0; i < n; i++){ g.fillRect(x - r * 0.35 + i * r * 0.28, y - r * 0.18, r * 0.12, r * 0.42); }   // digits drawn as bars (no text in the art)
      g.strokeStyle = 'rgba(43,33,22,.5)'; for(let i = 1; i < 6; i++){ g.beginPath(); g.moveTo(x - r, y - r * 0.9 + i * r * 0.32); g.lineTo(x - r * 0.6, y - r * 0.9 + i * r * 0.32); g.stroke(); }
    }
    function compass(g, x, y, r){
      g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.arc(x, y, r * 0.78, 0, 7); g.stroke();
      [[0, '#b3261e'], [Math.PI / 2, INK], [Math.PI, INK], [-Math.PI / 2, INK]].forEach(([a, c]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x + Math.sin(a) * r * 0.7, y - Math.cos(a) * r * 0.7);
        g.lineTo(x + Math.cos(a) * r * 0.14, y + Math.sin(a) * r * 0.14); g.lineTo(x - Math.cos(a) * r * 0.14, y - Math.sin(a) * r * 0.14); g.closePath(); g.fill(); });
    }
    function pip(g, x, y, r, t){   // Pip: a round little drone with 4 spinning rotors and one big friendly eye
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(x, y + r * 3.2, r * 1.3, r * 0.35, 0, 0, 7); g.fill();
      g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r * 0.12);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => { const ax = x + dx * r * 1.25, ay = y + dy * r * 0.45 - r * 0.4;
        g.beginPath(); g.moveTo(x + dx * r * 0.5, y - r * 0.1); g.lineTo(ax, ay); g.stroke();
        const sp = Math.abs(Math.sin(t * 40 + dx + dy * 2)); g.fillStyle = 'rgba(43,33,22,.25)'; g.beginPath(); g.ellipse(ax, ay - r * 0.12, r * (0.3 + sp * 0.5), r * 0.1, 0, 0, 7); g.fill(); });
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#FFE9A8'); gr.addColorStop(1, '#F2A93B');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(x, y + r * 0.1, r * 0.48, 0, 7); g.fill(); g.stroke();
      g.fillStyle = TEAL; g.beginPath(); g.arc(x + r * 0.08, y + r * 0.14, r * 0.26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - r * 0.02, y + r * 0.02, r * 0.09, 0, 7); g.fill();
      g.strokeStyle = INK; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.2, y - r * 1.5); g.stroke(); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(x + r * 0.2, y - r * 1.55, r * 0.14, 0, 7); g.fill();
    }
    add('gridrone', {
      still(g, W, H){
        const {hy, P} = geo(W, H), m = Math.min(W, H);
        // the lighthouse room: warm planks, a round window at dusk (top right — the title corner stays calm)
        let gr = g.createLinearGradient(0, 0, 0, hy); gr.addColorStop(0, '#6b4527'); gr.addColorStop(1, '#553519'); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 2);
        g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; for(let x = 0; x < W; x += m * 0.09){ g.beginPath(); g.moveTo(x, 0); g.lineTo(x, hy); g.stroke(); }
        const wx = W * (W > H ? 0.8 : 0.78), wy = hy * 0.46, wr = Math.min(hy * 0.38, m * 0.17);
        g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.clip();
        gr = g.createLinearGradient(0, wy - wr, 0, wy + wr); gr.addColorStop(0, '#2B3A78'); gr.addColorStop(0.5, '#E98A6B'); gr.addColorStop(0.56, '#F6C37A'); gr.addColorStop(0.58, '#2F6F8F'); gr.addColorStop(1, '#1D4C66'); g.fillStyle = gr; g.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
        g.fillStyle = 'rgba(255,240,200,.9)'; g.beginPath(); g.arc(wx - wr * 0.35, wy + wr * 0.08, wr * 0.16, Math.PI, 0); g.fill();
        g.fillStyle = '#26303f'; g.beginPath(); g.moveTo(wx + wr * 0.2, wy + wr * 0.18); g.quadraticCurveTo(wx + wr * 0.55, wy - wr * 0.05, wx + wr, wy + wr * 0.2); g.lineTo(wx + wr, wy + wr * 0.3); g.lineTo(wx + wr * 0.2, wy + wr * 0.3); g.fill();   // a far island
        g.restore();
        g.strokeStyle = '#2b2116'; g.lineWidth = Math.max(4, wr * 0.12); g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.stroke();
        g.strokeStyle = '#c8a76a'; g.lineWidth = Math.max(2, wr * 0.05); g.beginPath(); g.arc(wx, wy, wr * 1.07, 0, 7); g.stroke();
        g.strokeStyle = '#2b2116'; g.lineWidth = Math.max(2, wr * 0.05); g.beginPath(); g.moveTo(wx - wr, wy); g.lineTo(wx + wr, wy); g.moveTo(wx, wy - wr); g.lineTo(wx, wy + wr); g.stroke();
        // the plank desk
        gr = g.createLinearGradient(0, hy, 0, H); gr.addColorStop(0, '#7a5230'); gr.addColorStop(1, '#4a2f18'); g.fillStyle = gr; g.fillRect(0, hy, W, H - hy);
        g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.5; for(let v = 0.08; v < 1; v += 0.11){ const a = P(-1, v), b = P(2, v); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, hy, W, Math.max(3, m * 0.01));
        // Mira's chart: parchment + shadow + inked border
        const c = [cp(P, 0, 0), cp(P, 1, 0), cp(P, 1, 1), cp(P, 0, 1)];
        poly(g, c.map(q => [q.x + m * 0.012, q.y + m * 0.016]), 'rgba(0,0,0,.3)');
        poly(g, c.map(q => [q.x, q.y]), PAPER, INK, Math.max(2, m * 0.006));
        g.save(); poly(g, c.map(q => [q.x, q.y])); g.clip();
        const tea = g.createRadialGradient(c[0].x, c[0].y, 2, c[0].x, c[0].y, m * 0.5); tea.addColorStop(0, 'rgba(140,90,40,.18)'); tea.addColorStop(1, 'rgba(140,90,40,0)'); g.fillStyle = tea; g.fillRect(0, 0, W, H);
        // sea tint + islands
        g.fillStyle = 'rgba(47,143,160,.22)'; g.fillRect(0, 0, W, H);
        [[0.24, 0.3, 0.12, 0.13, 3], [0.66, 0.22, 0.09, 0.1, 9], [0.55, 0.68, 0.16, 0.13, 21], [0.15, 0.78, 0.07, 0.08, 4]].forEach(([u, v, ru, rv, sd]) => {
          blob(g, P, u, v, ru * 1.25, rv * 1.25, sd, SAND); blob(g, P, u, v, ru, rv, sd, LAND, 'rgba(43,33,22,.6)'); });
        // the lat/long grid + edge ticks (numbers would be text — ticks only)
        g.strokeStyle = GRID; g.lineWidth = 1.2; for(let i = 1; i < 8; i++){ const a = cp(P, i / 8, 0), b = cp(P, i / 8, 1); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        for(let i = 1; i < 6; i++){ const a = cp(P, 0, i / 6), b = cp(P, 1, i / 6); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        g.strokeStyle = INK; g.lineWidth = 1.5; for(let i = 0; i <= 32; i++){ const a = cp(P, i / 32, 0), b = cp(P, i / 32, i % 4 ? 0.015 : 0.03); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        // the dotted route + the red ✕
        g.fillStyle = '#b3261e'; for(let i = 0; i <= 26; i++){ const k = i / 26, q = cp(P, 0.18 + 0.42 * k + 0.08 * Math.sin(k * 5), 0.84 - 0.2 * k - 0.1 * Math.sin(k * 3)); g.beginPath(); g.arc(q.x, q.y, Math.max(1.2, m * 0.004 * q.s), 0, 7); g.fill(); }
        const x0 = cp(P, 0.62, 0.53), xs = m * 0.028 * x0.s; g.strokeStyle = '#b3261e'; g.lineWidth = Math.max(2.5, m * 0.009); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x0.x - xs, x0.y - xs * 0.6); g.lineTo(x0.x + xs, x0.y + xs * 0.6); g.moveTo(x0.x + xs, x0.y - xs * 0.6); g.lineTo(x0.x - xs, x0.y + xs * 0.6); g.stroke();
        g.restore();
        // red pins in the chart corners
        [[0.02, 0.03], [0.98, 0.03]].forEach(([u, v]) => { const q = cp(P, u, v); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(q.x, q.y, m * 0.011 * q.s, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(q.x - m * 0.003, q.y - m * 0.003, m * 0.004, 0, 7); g.fill(); });
        // the compass (on the chart, top left of the paper) + two brass drums + telegram tape on the desk
        const cq = cp(P, 0.1, 0.12); compass(g, cq.x, cq.y, m * 0.045 * cq.s);
        const d1 = P(0.04, 0.35), d2 = P(0.96, 0.42); if(d1.x > m * 0.03) drum(g, d1.x, d1.y, m * 0.035 * d1.s, 3); if(d2.x < W - m * 0.03) drum(g, d2.x, d2.y, m * 0.035 * d2.s, 3);
        const tp = P(0.95, 0.15); g.strokeStyle = '#fffaf0'; g.lineWidth = Math.max(4, m * 0.016 * tp.s); g.beginPath(); g.moveTo(tp.x - m * 0.08, tp.y); g.bezierCurveTo(tp.x - m * 0.02, tp.y - m * 0.05, tp.x + m * 0.04, tp.y + m * 0.04, tp.x + m * 0.02, tp.y - m * 0.03); g.stroke();
        g.fillStyle = INK; for(let i = 0; i < 5; i++){ g.beginPath(); g.arc(tp.x - m * 0.07 + i * m * 0.014, tp.y - m * 0.004 - i * m * 0.003, m * 0.0025, 0, 7); g.fill(); }
      },
      live(g, W, H, t){
        const {hy, P} = geo(W, H), m = Math.min(W, H);
        // the lighthouse beam sweeping across the window
        const wx = W * (W > H ? 0.8 : 0.78), wy = hy * 0.46, wr = Math.min(hy * 0.38, m * 0.17);
        g.save(); g.beginPath(); g.arc(wx, wy, wr * 0.95, 0, 7); g.clip(); const ba = Math.sin(t * 0.7) * 1.2;
        g.globalAlpha = 0.35 + 0.2 * Math.cos(t * 0.7); g.fillStyle = '#FFF2B8'; g.beginPath(); g.moveTo(wx - wr * 0.85, wy - wr * 0.1); g.lineTo(wx - wr * 0.85 + Math.cos(ba) * wr * 3, wy - wr * 0.1 + Math.sin(ba) * wr * 0.6 - wr * 0.15); g.lineTo(wx - wr * 0.85 + Math.cos(ba) * wr * 3, wy - wr * 0.1 + Math.sin(ba) * wr * 0.6 + wr * 0.15); g.fill(); g.restore();
        // Pip flies a slow loop over the chart; under it the radar ring sweeps; a blip pings on the raft
        const k = t * 0.25, pu = 0.5 + 0.22 * Math.sin(k), pv = 0.42 + 0.14 * Math.sin(k * 2), base = cp(P, pu, pv);
        const rr = m * 0.15 * base.s; g.save(); g.translate(base.x, base.y); g.scale(1, 0.45);
        g.strokeStyle = 'rgba(31,122,140,.55)'; g.lineWidth = 2; [0.5, 1].forEach(f => { g.beginPath(); g.arc(0, 0, rr * f, 0, 7); g.stroke(); });
        const sa = t * 2.2; const sw = g.createRadialGradient(0, 0, 0, 0, 0, rr); sw.addColorStop(0, 'rgba(31,122,140,.0)'); sw.addColorStop(1, 'rgba(31,122,140,.35)');
        g.fillStyle = sw; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, rr, sa - 0.8, sa); g.closePath(); g.fill(); g.restore();
        const raft = cp(P, 0.36, 0.5), ping = (t * 0.6) % 1; g.fillStyle = '#9A6A3C'; g.fillRect(raft.x - m * 0.018 * raft.s, raft.y - m * 0.008 * raft.s, m * 0.036 * raft.s, m * 0.016 * raft.s);
        g.strokeStyle = 'rgba(179,38,30,' + (1 - ping) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(raft.x, raft.y, m * 0.05 * ping * raft.s + 2, m * 0.022 * ping * raft.s + 1, 0, 0, 7); g.stroke();
        const hov = Math.sin(t * 3) * m * 0.008, a = away(base.x - m * 0.06, base.y - m * 0.2, m * 0.12, m * 0.12, W, H), px = a.x + m * 0.06, py = Math.min(a.y + m * 0.06, base.y - m * 0.15) + hov;
        pip(g, px, py, m * 0.045 * Math.max(0.8, base.s) * a.s, t);
      },
      spots(W, H){ const {P} = geo(W, H), cands = []; for(let v = 0.9; v <= 1.0; v += 0.05) for(let u = 0.05; u <= 0.95; u += 0.05) cands.push(P(u, v));
        return pick3(cands, W, H, s => clamp(s * Math.min(H, W * 1.15) / 520, 0.4, 1.0)); }
    });
  })();
  // 🎬 COVER gridrone END
  K.loaded('gridrone', 'bc-st2');
})(window.GameCovers && window.GameCovers._K);
