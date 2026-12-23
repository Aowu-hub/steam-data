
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
  K.prop('gridrone', 'data:image/webp;base64,UklGRjYYAABXRUJQVlA4WAoAAAAQAAAADAEAjQAAQUxQSFMDAAABkB2Abd1GGg2bYTSMxvbOjW0JfLRfEQGLtpW60QUHgsbmWVFJM9/LmwDwBwFYbRNIKe5JEtBvnuId/SvaJsi40gQMPyybDGhR26qwN+0EsUWt+2qgOEfsyXqSG0qHuZ10nJtJg2CEBfUBeYCNyEkIuQCjkMFfKGQD/XWDPuYuMIuKjJYnIdAGXGQbZCJnMYwyjQG2QbBWMyQDvRn1cGqIj2pjmMojV554JQKoTRHdA5biacBSTQrRYMASlL5u7vrWzGR4fUGQRbQfwkqUpYztFg/HpGRpQ26PTTFeBdM7P6rG3WR2pq/rXWYAl+yZxfZQ3cvIYFCrkzLKOawFoKYyTDVfBN4+mCCJQCFlYDN7dtip3t/Z8v12UKRgctNDCfnLIHxoVz/rdRcHp8o86uNLxBFpLsD97tKpMqCentWsCDwv76lg424IW5edBWndJNLxKuc/2Gbj6D7BcJwjIei0R/T7ZlFCWO0QDb9akA1hNnFt2OgwG5L1LOjYrfcEU4SEQZYNgrwAt6vcc+ozXVVw8qUtj5aQZlHXHTFFFm+BVvC7318eKVOjWw58vccs7gL9pLuA/beg19rhD/82QU4SbkDKAUEZXT2yg3MzgxdD5UanONwBrxP8ODLIKMEO5n763bpmja8nZC0jdF/W6GswCWS3W5d1HTVX4F7akXVK4N6oRu0BbH2QAjXzUf5al0nzYRkUAZGATk3Hymnv76GcZT/FsUh6vG3mI9t3cSMf4uWVbd33UfzcEtBC3+OiPGW9IuAtUdm6G0TxZbvnT+u2wAWGi6LWPyl+MLJYDMJom1Nw3/ZZULD1Q3bbmxNSUvbqUMLHiffOtqSGsgAdeO6xgvMhLOssGbicAJhMgf2jfrrQ5WtSPOJy1tvYN+NScxgcnAVCKI7LNLblT6s0MQuOWTD/NDgiJvE5mAYrJ5f2ecNw+jAKsdYsBGYBjaIwZ1GxZoFISr8jMCtmkTHAqkr4jVKprmFH7/nSfFN7TRj6fBUFoEzd5SoNWZYHYSj4rdT2smiDb81zMKD0t7ibytINhql8g1lqweCT5qCwl1ddmaR2jHP4lymQ1lrXYK2B1k41h7TOlJxaiQO2u35hoEMDtO8fsukzi9KGB677rQ4wfnPhAgBWUDggvBQAABBXAJ0BKg0BjgA+YSqQRaQioZZq5bxABgSm78fHsrGVhrC5/rp3fe/8+W6/EMvqvNXvP9v+vnuS/Nn69/AB+rfncfsB7zP7Z/xvUH/Nv8p65vo7/1/qDf5H0+/VD9Bry6/Zj/cr90Pa8///Z8cCr/a/Pr4k/m/D3zP/LZaXSLl38u9QL8j/oX+o8/OMVz9+48ZX7f/xePHxAvL3vN6AHkvf4v/v/1H5b+3r6u/9vuD/zj+8/9z1x/ZT6Kn7XI05TJmHUeDBGn/3dnLTP/LWTRU+ABUQ3aAqqoPnkA/ZvpPc0y973ve973dcTOWm846qMcUk2Ae6gl+XvtHevfnTebClKUo7tnR11BSFDxAsot6RC5e7nMWkbpN81heY+npSDmgOpJxQ9+G0Wt91Jt9auWVTKUrTwyTW9enLEqyh1LQEwfz7W64PrnbzL9NTPJ3X1qijXdBpGJsMbsV4r8Cj0Mpa3zB/Vcf/Av4cr7z1Utwm+BCZH7CnxkQCmJXeIc60B+4gJJqNdBrEfbhep6Gcp5lrNFVbMA6TZgCVR6klE0n+wnUpVyRV3MxqNje1eto0BjbZUlP1AUhNRbKKrO9yPPSgFC7dO0Z0XSsBXzqRz/9I3STKmWjw9gZT0CspxJn6oK2OCrHohq1OEX6ZM8EBmKenUYQj/WqhDY1T6JligOQU83lletgDWTcCrZPQ1LROE2FJrL9gSXiGDTzSA466fLiiIW2GqdXKgqf/mBFwe0QijDlpYuiiwxfftji8kJH+I8wRj2b34l+TiHeCLmNhtjsCq2F+PlpwXDXF+yzIWTRIL6aeOLqXJ51KFb+Pr+lYJ6c5zlMBvYPN30rtfuHZ9xK0GOYy8wVFAb7MP1aSN+qbiDZTiIAcLWOs/TLGevNhSkEzWmobc0uByjBHersOf3qRr7jGBWc31oQEEQJ3Vpc2AAD+5JwNEwCXM/wclSRoxqB9GzJnbhwDo5lRZ5o9zMvAr0/6BBQlJprGlvuWByr91VFW5voP3tH9gZtWoUl/vH5cVTTwhuNzrfG8Il3n1lTcS67KjeAMQcIFGV7MXHOJHyFU4yiuetDJH2V68rBgGrjiZM7TK1BjlWIBLyXDky6kIvOv7q+Pmj7sn/YVe/FUXVR0wnnfcMo9hKvxkNbpSc5lThN7ukeoNrHXmZjW5hOMZVgorqdeAS/WqYzjkaRy8T4rqEhfar+MfajRazobfgQ532fZhpkLzs0Uq7hY2h6EvcNHz6lmc2PJRTNEKlbAFnhetdf93YxRHDfWsz32lBTfT99ysodKaPGE12ZfMqMB3X0Jk2vwtrZWvpgGeV07WzLkPocmEbHNJWY8i6n+vs6FdnAFAAGxCPPybmyx2cuoxwfTiUQMRaYvfpuFS3hWsvZtRKL9J4PDxo8nmw+06CWPSF5zq4EhpyxYUgwJQnj0dkbNIHrgVud2845MJF1fgEcDdQnVXeX0ubDWV4MXZW0ALC/k5wMJpbLRxQZCPOU+8gviVfOL40QlVVvU21T/zh9A28HGMU3AUUCOXf3gr4QJ+kBddFqmNkojaFYCtxSG8lwNQtPcgmx4IfH+5sCDl2r6pR749FSnoka04wTLMjtPArvLLhsYqua3q+6EA2ysmqPgCnVFIbzgH5vFSZwP+qBoZpRMFgAPReLm9QVpx/Q2GRarxi4GzNCHgEQRGnY2BG9M8FB+8l6EhwKlOcy5V5A8K35wcUAAuGd3//855g0Amw08cGImI0koN/3A7xF6sd4+YblRiw/tG5bU1uE36Wnvm41WosHzd9/qO3iwInXq1DSvbjadSJkHapl2f6IwP9MOjnunGPhZ4+O7jGoTh/gaR4K68eOwKZzbicjpRjihu+uj56mPlzblyqhdhW9bYg8RtfMNSTbPrHr4OHsLEQ7xLXdcaASXJqQ5eXhiF6geSduYNcrg4Pt85ulMpyPgxrWXCEmwYi76G+opuzm8sktS9t/j88UdxwG28LjzH/AYjwA3yQWHb4jamk+LcwNwx6ZwJb/DUnoot66U1G7XBdlZZvrBwWtkzS3lNA1qzlUazKAQRHOP0oOSgfjyStRVvREYI9zby1NM1Regd7spUFgjq/+aTAruLav8eGlQHYmj5d+kUf2P9wXoHeA/GpvHhv4diMjyryDCiz3qrtjzTetwvTf7Pd42E0pRD8Gpjsdqw7Vz7Lnw0iMdrA/pf85gwLEIpQhSBNgDH0W+S+5wrgyu4AyXVIO8f1h+gv3ocgK9Owg8gZERsMRHkt6Fe6+iGa3pitMWE0wZK4wyw3s9XyOkPyH/3n4HBgkUOVjzEMFT/z60z4OHBlC50nkAaAfqlsxEcHQymIp015XiUFiW4yLFmpI+nnbBQvW26kDbNC7H5rh3agAVi3eRbnBN2UkioDcG0uqADrTHCm6b+SMHEUU4KFLZWo+C2sUGm9DktkQcJ6rNu6bpTT5Kq3XcM9dVmCJQzChHj2q7IVJhwdspFZxZSnMEpD0d+cCRlgyclgeX1jLXQfyl18KbOAyQjHCevUfUJcR5CV4mRjNMXmt/7HyKhJBIoPUrPL0VN7nRwVmRte2vJ7T9FIspUaUAzSOQTTGIuYjwJRVAX0FkR7XkeJbejBo1ZzFm8ZyrfQx8nUmx02yxvCAjlJIGb94+UKrZsEVrAap5qppSIMyRMVxEd2Eg2GmaEyXJ7NA2YOltyge32PFdIGHzLmUwvBJLltzPQROPOY6YB+uao+lKAya/OYy3qAM6ApL6jqIhUbz+i8lw1VOzfTeV7GRtfJ6zg/N9NWyc8bOB0nqqDtqvuGsGUTuplTRTfZFGABKbqPBzBXALPoNSOB4aTffU9M/otbx7DzLhcgeLm5mq3OJhAJLNNPuLvJ1jB34oSbH3La6JV3YQxWBl+1A5OB4tx1hVB69/RVJSGkBOSz8Z/8v+ZgDQQLA6khpPurGTp88uEIE/bpSDm9pZAsD5zghHtvF0spl7Cta37ooRhqb/Az3nAU3k5Xs1wps0DMmojlPlhvMkPSbcvd6x6a/RSfSmkdOWxmR7TUQrnmVhd3MHyF6+UDW2g7U0lQIDyu2Z6CKO7DWDLvNrpSX+v4uI/xRMIkwz5tW3nQf9AJw//nOBZs9NzyQGcB4UcitDx4IJqiHZWNU/uwD8K0S/4AZMjqPF2zEjF4ZBpKlVJxdOYP3jMiRFvvPoLzLGoY7Fe5J38guQ7uyPbPTxHk9hl7ghfxshnQAGtnt7S3qGrQltqYknizsxZC6EroZEywZcjRxsyhyXjs82sEshDLeovQkQZoPLPDCyFPnd9OMTLx+K6XSVrjY1dASj7SztShFB3nKijy7W7BoKx904od2p6FGN7DOj6RoFnA3ZE9hGuQeQxkqz7uYrmaBeYKxWMEKnfbkdZpbzo9zCplVBx7HVLfQYuqnsjoiyx3fQlhtr5fAcfUUmzRrIkuQRSURKbfjr6gTsmNi7VjTUyVV6SAkpQGWmyj4EU5fLbcL/Unaz3/O9Bqk0H+21XW3xIPnSPRr416f7ulqRRsYlPkX53tZ87VGL/3MqUJiz6RAdlI7jfYJ3rq+Yrx9ZW+Pnx+gACwm5JzqzgzMz4XQxbJw1lrH2DeZ31Y/L39ZMn8zGyIDOKCYbiYoyuRxBfwHy7G5mb72MqxDVYRC58vUDm+6p695V8LwhennjqdS6OQCYEje/scCmvnolhZkDIs9pt8ChXycXL6jt7IuXff45d5YRxC9/6iB4sZolBGaUX/TWhSNA/QZrUAwD+UmlSGoW0D4t5+x+kW9sWeCyajyeaH8H8s9k6B/letPbBHDLZiE8+a9dk78mvwh09TKbLaxsduCU4YDvFEbgfDCKGqFLnq4bVdfIs1yHX+XSM5kOnejbffvD1zxBReZNjkhnTJnlwnUo/CJaIJpzV19pSIcSY/K39DR6t90eKNEuit31qBAIB1eV6dJJDJXM9lVUvmpPBYpkmj9nH5dRfAAqUN2gYuWWQs63yMb6fISUQoBQyuVcPM4UfgAUNhN/3hpicGxVOvnbRwTfwTX2yJ52wEemVUbFE01tDKRUMzTnbBGUXq5FJiPkl1q1chWYFUIs/gmpPclGdPdDHvP8t9FCh46SoPQxKoVntF8LK9AjUKPaNrY6rRZJW1/p6eRw8y4gB3UFiXIo7k6aWMQEFJL0oaDo/3a7O6H7OqtsOTiWV32H44RHS/SdJarDR49LH0cO0XhsQFIV2cc6We/y9y5rtiXqneeLZGaEdK7y3HeODMOm3sotxnuZbhRHUfDuhZn60ZoHLWQsCCbmm1hPJqUxwX6QCeVlnAxyaRRuRZwqj+GOgJA+kgbPyp/zXTjoRh+pMczrY0htHwrBA61EExp+VTtB1hAFYYj+/ed5HSpoDWQ8YG5WUvDIKRkzForE2zkfIlAMz7ybZPb04NyS9ilSX1xS9BITjM+dPi7ppu5djBmaPt3hy+WV/vtAXdT4qJAX5PdrNHXgGx4dZcDp0XSPkvFQg7YDlrzdw0ZcvL7dqWztYCMSS78nFXy6Um4KXhIV+wcA5Jr6W8gPueBdkYk9ZSc5ZxDMQrgqfZYbfV92nmM73hpxkV7H4l0hP5Y78MRufCIZ12mMO6p1SpL+VhoTwgCXs8p7oINNyS8lsF/zgnfk63mhu2BKBp71UmPZU8OxEY2LBLhNwOkY34tfOkU2d5f1de47IPhh70wQfeVkpkgNpJilXXJCmHy52bEvHxZDb1MTgD9u24+UpUqvNdbRhCKcIFkYF8G+4oFi2t60KDGxrUSKHBLmvjlhJZeYyfbci4fxSeNsLClXUfpy1KL/SSuHGpW3eaL+7F4m2D1xaCcbeFlPMYVEki4ym8ymLDTy0dBxy8QNRW70BiBsOqf4m2JzI7R8qHm0fDbeN2iC/DaweV7L3KUl272JXDFgxHhlxmExZC+YOCwMCpEbRVEM4q2pdAO5mn11j4c4ruT5W9is2q3vD+fFOfAAEocm4RJnOpQfKPFp+1fFVi3RSM//n6+176y3mPcQSqG3SraMNm+cTuaeDN2h/lmLKKI1XTNpZOiFz/9DcEuFXlVa2712LrC+6pxj/OjQvkm6XsGnF8E+7uJCW852KGQv6ye7oY7J8mPX30USWktfno7mD9SfYXq0ktC4lIe97V1DSPgoKl6R8bO54VYvntXIz3sqoD45HL5ySKEHY53JyUSHeh8EVVQzcP021zq009SYu/6KujkBeCEBRDyeU24/4PhoEfjyxWdEDI/0COi1VG2eweI2urSguN9nBj62mkrlFOUzIgHO1SOC4j3NnLH9qn69ftuv2WtCasA056ceRmeuFSPzdmwCve03bn2U1uddkSKIlVCFuWYg2ZXic2jE2X0K22VjZ9AXTWij7nnhINq9wyaEPpY9uDu8jHZBi8wdPteQXJ+XgBzJW3KUh3PariU+Nv3QkXcDG93RcO51MFJpvsuLj/zigfzZmgRdVN8kCiBoacMcfFkf3a/f5jyH56aafgZZnQCzZ0ivtJbsVfo1IxrIb5X4TULQy2x+09BIVFkBLbqSePgphphzu27b6roA1e6N6MIdpj//L0/+ZV//1fCBMGY7GSnJXh9MtPM6MHYAtdW0aJlPzzckti7/xeEakb/v//qtBfz67/+RT0K0N1rMiRfPPHx4Rm5DrF1Cp1QeLdvb4VY4JdXGLV//sDROPuzfpjp9HPGiFu1bzdlBYyiUlFUY4/rVpCUUn6OZOvY8Wwvf8VMGLrCOe2s7pxeRj1zCxaekAr0W9vH+HbqP+GjobMGhpj9aAnvN1QayXdoZFTKLV/UKEmTrCAaqoL6pROyBFJxkBoThCG4LldTzJ+vQGX+z+/w+wnFM+Zh7QzzJT2ZgX+vHecyVG1uoh2F59xQFfbulHkh2ZIH4fFgoRDKdjWT9PDcXsyVQd+19rKDpL93wT+h4EHFf1Mzfn9yT3sO74zkRHFWqHIkjsq4HD6ZDBBs+f8u8ZiqJDxOzCwoO0pr6/82BrPaSu5ZWAgBWwWRAkmFn0Ke7FY/1AQtbme8fnD87K4xEY42TDXRYhwJ8nHQghejgeQ2Ru2HFnvkjJ/fd4v2j3JReLSwJpsa3lEwq9yybpQ8ccVoziDj3yLQV4lIiqZgAirDhjX1Df8GxVOvw/FM0D1qiiLk/YqnVQ2kLEn1xItjultuX6J+RFVMU6/4MkdbhOV4WzepacnDnEJDxcexYRNpwKTWKml4b879DIkEnWZgAAQRWZRfErWYN8gyrMjUEVIkuBtF0LfXFlkoUldd/vHyqALCceXE1Y3W/dYnCyz5XFOFT2j0tmmEup7R4XsBDxT2al1pN9BPS+nABWAuVK7RHuc8oyJi15kLEo4PBwgFaFBAZwEDamurRh5Lt+le3Z1QjOukNgftg+EkLTu8rxDbG8h8grc6iHocoB1hv+Kq70envGRTQDh2pSdwE3INXgtPYc92sDVGrHUalty6HTYFid8ml1szeWDFxI9gR/lptqv/8SRpb9FtBYMP8sWcuSVRsaXBrV57WWqzphvLzDxgYRSrsVAbJQaFkQli2DqC1p3Nqm4QXZnKTA/DEDwH0GilBmYL0jLfEhbU4YtVObsuLSLTN2e6aefYByevTtT0QZ4Ci+unkeOAbyH9piuGIVF73PwIK551Y8QHd2pBb1zd0NzVVdX1Mr3vPyUHCZP8rwo6WUxVydO9Vqap1ucJejC8fLJcu4AAAeIfQBfcrBKa3aGDrkSqO/BOQVCEw0zgmBoMf7y60INUFS0WvIfb7s+7bJoG24EDXCl6yUE2h5j3Q8Jwzx1V3gaOoDJRGQTDDgdhfYwpkIHqwfw7hwOP+CQi1qewkqAVChVBH6yhQ7Vc/7PPSGF7xtbdvPT0o7YAEATsxGFnEzzYS6DNhGL25p9luAQBZ3hdA8GTFnGvGnUle24EKi+4EHyGwtuFJasPyI/8c00t6AVK9CpeFCU+dv0+tC3m0c2vap8aKQuwg1cWu/earoqyyHC2iMwp+s9FnUStWcCNR5ZEsaqi8SB68IUwEb+qvxyh9ZqUb8t0d45fek+Z4dck0I5FdSZga0s3dvyjNbfYUEvb5HQI9k6Qh28ikxL3hoHAywAA=');
  K.loaded('gridrone', 'bc-st2');
})(window.GameCovers && window.GameCovers._K);
