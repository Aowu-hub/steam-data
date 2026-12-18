
/* 🎬 Cover_stacking_sim — 📏 b6a: the "stacking-sim" cover block, moved word for word out of GameCovers.html (🧱 Baseline chat, 2026-11-20).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  let D3ST = null;   // 🧊 bc-st3d: the stacking-sim3d art (block below) — the Stack It cover paints it while GF's 2D | 3D switch is on 3D
  const is3d = () => !!(D3ST && root.document && root.document.querySelector('.gf-cover.gf-d3'));
  // 🎬 COVER stacking-sim3d START — 📦🧊 Stack It 3D (🧱 Baseline bc-st3d, asked by 🧊 Classic 3D c3-st2): Grandpa Bo's flooded basement workshop on the same rainy
  //    afternoon — we look in from the doorway: a brick back wall with a rainy high window, a burst pipe spraying, the bulb swinging; the water is already over
  //    the planks (a crate, a foam block and a tyre bob in it). A staircase of his things (wood crate → red toolbox → iron block → a plank) climbs to the
  //    stair-door ledge, the ✨ gold route glows along it and the gold arrow bounces over the way out. On the workbench his 📒 Escape Book stands open (a pencil
  //    sketch of this room + his red stamp). Toy look (flat paint, thin dark lines, no faces). Bottom-right stays plain for GF's 🧊 3D stamp; the door sits clear of the logo.
  (function(){
    const EYE = 1.75, RW = 3, RH = 3.2, ZB = 6, ZN = 1.15, WL = 0.42;   // eye height · room half-width · height · back wall · near cut · water level (m)
    const LEDGE = {x0: -3, x1: -1.55, y: 1.95, z0: 4.9}, DOOR = {x0: -2.75, x1: -1.95, y1: 3.02};
    const geo = (W, H) => { const wide = W > H, f = Math.min(W * (wide ? 0.5 : 0.68), H * (wide ? 0.68 : 0.86)), cx = W / 2; let vy = H * (wide ? 0.44 : 0.47);
      if(Z){ const lim = Z.y + Z.h + f * 0.32; if(lim > vy) vy = Math.min(H * (wide ? 0.74 : 0.6), lim); }   /* the door + its gold arrow stand clear under the logo + its story line */
      const P = (x, y, z) => ({x: cx + x * f / z, y: vy + (EYE - y) * f / z, s: f / z / 100});
      return {wide, vy, f, cx, P}; };
    const Q = (g, P, pts, fill, stroke, lw) => poly(g, pts.map(a => { const p = P(...a); return [p.x, p.y]; }), fill, stroke, lw);
    const LINE = 'rgba(40,24,14,.75)';
    // a toy box: [x0,x1] [y0,y1] [z0,z1] — front, top and the side that faces the middle; detail(face, P) paints on it
    function box(g, P, b, col, detail){
      const {x0, x1, y0, y1, z0, z1} = b, lw = Math.max(1, P(0, 0, z0).s * 1.6);
      if(x1 < 0) Q(g, P, [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], shade(col, -0.28), LINE, lw);
      if(x0 > 0) Q(g, P, [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], shade(col, -0.28), LINE, lw);
      if(y1 < EYE) Q(g, P, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], shade(col, 0.22), LINE, lw);
      Q(g, P, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], col, LINE, lw);
      if(detail) detail(P, b, lw);
      if(y0 < WL){ const t = Math.min(y1, WL), wc = 'rgba(70,160,215,.42)';   // the part under the water gets a blue tint + a bright waterline
        Q(g, P, [[x0, y0, z0], [x1, y0, z0], [x1, t, z0], [x0, t, z0]], wc);
        if(x1 < 0) Q(g, P, [[x1, y0, z0], [x1, y0, z1], [x1, t, z1], [x1, t, z0]], wc); if(x0 > 0) Q(g, P, [[x0, y0, z0], [x0, y0, z1], [x0, t, z1], [x0, t, z0]], wc);
        const a = P(x0, t, z0), c = P(x1, t, z0); g.strokeStyle = 'rgba(225,248,255,.85)'; g.lineWidth = lw * 1.4; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); }
    }
    const crate = (g) => (P, b, lw) => { const {x0, x1, y0, y1, z0} = b; g.strokeStyle = 'rgba(70,40,15,.55)'; g.lineWidth = lw;
      for(let k = 1; k < 3; k++){ const y = lerp(y0, y1, k / 3), a = P(x0, y, z0), c = P(x1, y, z0); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); }
      const a = P(x0 + 0.04, y0 + 0.04, z0), c = P(x1 - 0.04, y1 - 0.04, z0); g.lineWidth = lw * 2.2; g.strokeStyle = 'rgba(120,75,35,.9)'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); };
    const toolbox = (g) => (P, b, lw) => { const {x0, x1, y1, z0, z1} = b, zm = (z0 + z1) / 2, h0 = P(lerp(x0, x1, 0.3), y1, zm), h1 = P(lerp(x0, x1, 0.7), y1, zm), up = (h1.x - h0.x) * 0.35;
      g.strokeStyle = '#2B2B30'; g.lineWidth = lw * 2.4; g.beginPath(); g.moveTo(h0.x, h0.y); g.lineTo(h0.x, h0.y - up); g.lineTo(h1.x, h1.y - up); g.lineTo(h1.x, h1.y); g.stroke();
      const m = P(lerp(x0, x1, 0.5), lerp(b.y0, y1, 0.62), z0); g.fillStyle = '#E9E2D2'; g.fillRect(m.x - 6 * m.s * 2, m.y - 2 * m.s * 2, 12 * m.s * 2, 4 * m.s * 2);
      const l0 = P(x0, lerp(b.y0, y1, 0.8), z0), l1 = P(x1, lerp(b.y0, y1, 0.8), z0); g.strokeStyle = 'rgba(80,10,10,.6)'; g.lineWidth = lw; g.beginPath(); g.moveTo(l0.x, l0.y); g.lineTo(l1.x, l1.y); g.stroke(); };
    const iron = (g) => (P, b) => { const {x0, x1, y0, y1, z0} = b; [[0.12, 0.15], [0.88, 0.15], [0.12, 0.85], [0.88, 0.85]].forEach(([u, v]) => { const p = P(lerp(x0, x1, u), lerp(y0, y1, v), z0); g.fillStyle = '#C9CED6'; g.beginPath(); g.arc(p.x, p.y, Math.max(1, 2.2 * p.s * 2), 0, 7); g.fill(); });
      const a = P(x0 + 0.06, y1 - 0.08, z0), c = P(lerp(x0, x1, 0.45), y1 - 0.08, z0); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = Math.max(1, a.s * 3); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); };
    function bricks(g, P, x0, x1, y0, y1, z0, z1, side){   // brick courses on a wall: the back wall (z0 = z1) or a side wall (x0 = x1)
      const rows = Math.round((y1 - y0) / 0.16); g.strokeStyle = 'rgba(70,25,12,.35)';
      for(let r = 0; r <= rows; r++){ const y = lerp(y0, y1, r / rows), a = P(x0, y, z0), b = P(x1, y, z1); g.lineWidth = Math.max(0.6, a.s * 0.9); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
      const len = side ? Math.abs(z1 - z0) : Math.abs(x1 - x0), n = Math.round(len / 0.34);
      for(let r = 0; r < rows; r++) for(let i = 0; i < n; i++){ const u = (i + (r % 2) * 0.5) / n; if(u >= 1) continue; const xa = lerp(x0, x1, u), za = lerp(z0, z1, u), a = P(xa, lerp(y0, y1, r / rows), za), b = P(xa, lerp(y0, y1, (r + 1) / rows), za);
        g.lineWidth = Math.max(0.6, a.s * 0.9); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    // the steps of the built route (far → near): iron block · red toolbox · wood crate; the plank lies from the iron block up onto the ledge
    const STEPS = [{b: {x0: -1.75, x1: -1.0, y0: 0, y1: 1.45, z0: 4.3, z1: 4.95}, col: '#7C8590', fn: iron},
                   {b: {x0: -1.05, x1: -0.3, y0: 0, y1: 0.95, z0: 3.75, z1: 4.35}, col: '#D8433A', fn: toolbox},
                   {b: {x0: -0.35, x1: 0.4, y0: 0, y1: 0.5, z0: 3.15, z1: 3.75}, col: '#B9834A', fn: crate}];
    const ROUTE = [[0.05, WL + 0.02, 2.6], [0.03, 0.5, 3.4], [-0.66, 0.95, 4.0], [-1.45, 1.45, 4.5], [-1.54, LEDGE.y + 0.06, LEDGE.z0 + 0.12], [-2.0, LEDGE.y + 0.06, 5.4], [-2.35, LEDGE.y + 0.06, 5.85]];
    const D3 = {
      still(g, W, H){
        const {P, f, vy} = geo(W, H), bw = P(-RW, RH, ZB), be = P(RW, 0, ZB);
        // ceiling (beams) + side walls + the plank floor
        g.fillStyle = '#3B2A22'; g.fillRect(0, 0, W, H);
        Q(g, P, [[-RW, RH, ZN], [RW, RH, ZN], [RW, RH, ZB], [-RW, RH, ZB]], '#4A372C');
        for(let i = 0; i < 5; i++){ const z = lerp(ZN + 0.4, ZB - 0.3, i / 4); Q(g, P, [[-RW, RH, z], [RW, RH, z], [RW, RH - 0.14, z + 0.01], [-RW, RH - 0.14, z + 0.01]], '#5E4535', LINE, 1); }
        Q(g, P, [[-RW, 0, ZN], [-RW, 0, ZB], [-RW, RH, ZB], [-RW, RH, ZN]], '#4C4E58');   // the left wall: dark plaster
        Q(g, P, [[RW, 0, ZN], [RW, 0, ZB], [RW, RH, ZB], [RW, RH, ZN]], '#9C4F33'); bricks(g, P, RW, RW, 0, RH, ZN, ZB, true);   // the right wall: shaded brick
        Q(g, P, [[-RW, 0, ZN], [RW, 0, ZN], [RW, 0, ZB], [-RW, 0, ZB]], '#B88A58');
        g.strokeStyle = 'rgba(90,55,25,.4)'; for(let i = 1; i < 14; i++){ const x = -RW + i * 2 * RW / 14, a = P(x, 0, ZN), b = P(x, 0, ZB); g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
        // the back wall: brick
        g.fillStyle = '#B4593A'; g.fillRect(bw.x, bw.y, be.x - bw.x, be.y - bw.y); bricks(g, P, -RW, RW, 0, RH, ZB, ZB, false);
        { const gr = g.createLinearGradient(0, bw.y, 0, be.y); gr.addColorStop(0, 'rgba(30,15,10,.35)'); gr.addColorStop(0.5, 'rgba(255,200,120,.08)'); gr.addColorStop(1, 'rgba(30,15,10,.25)'); g.fillStyle = gr; g.fillRect(bw.x, bw.y, be.x - bw.x, be.y - bw.y); }
        // the high window (rain is live) — right of the logo
        { const a = P(0.9, 2.95, ZB), c = P(2.3, 2.15, ZB); g.fillStyle = '#EDE6D8'; g.fillRect(a.x - 5, a.y - 5, c.x - a.x + 10, c.y - a.y + 10);
          const gr = g.createLinearGradient(0, a.y, 0, c.y); gr.addColorStop(0, '#2E4A6E'); gr.addColorStop(1, '#5D7EA6'); g.fillStyle = gr; g.fillRect(a.x, a.y, c.x - a.x, c.y - a.y);
          g.fillStyle = '#EDE6D8'; g.fillRect((a.x + c.x) / 2 - 2, a.y, 4, c.y - a.y); g.fillStyle = '#7A8899'; g.fillRect(a.x - 7, c.y + 4, c.x - a.x + 14, 5); }
        // the burst pipe along the top of the back wall (its spray is live)
        { const a = P(-RW, 2.78, ZB - 0.05), b = P(RW, 2.78, ZB - 0.05), r = Math.max(3, a.s * 7); g.fillStyle = '#8D949C'; g.fillRect(a.x, a.y - r, b.x - a.x, r * 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(a.x, a.y - r * 0.7, b.x - a.x, r * 0.5);
          [-1.1, 0.4, 2.6].forEach(x => { const p = P(x, 2.78, ZB - 0.05); g.fillStyle = '#6E757D'; g.fillRect(p.x - r * 0.8, p.y - r * 1.3, r * 1.6, r * 2.6); });
          const k = P(0.15, 2.78, ZB - 0.05); g.fillStyle = '#3A3F46'; g.beginPath(); g.moveTo(k.x - r, k.y - r); g.lineTo(k.x + r * 0.2, k.y); g.lineTo(k.x - r * 0.3, k.y + r); g.lineTo(k.x + r, k.y + r * 0.2); g.lineTo(k.x + r * 0.6, k.y - r); g.closePath(); g.fill(); }
        // the shelf of paint tins (back wall, middle) + the tall blue cupboard (back right)
        { const a = P(-0.6, 1.95, ZB), b = P(0.5, 1.95, ZB); g.fillStyle = '#7A5230'; g.fillRect(a.x, a.y, b.x - a.x, Math.max(3, a.s * 6));
          [['#3F7CC8', -0.5], ['#E2453C', -0.3], ['#F2B33B', -0.1], ['#4FAE6A', 0.15], ['#3F7CC8', 0.32]].forEach(([c, x]) => { const p = P(x, 1.95, ZB), q = P(x + 0.14, 2.17, ZB); g.fillStyle = c; g.fillRect(p.x, q.y, q.x - p.x, p.y - q.y); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(p.x, q.y, q.x - p.x, Math.max(1.5, (p.y - q.y) * 0.15)); }); }
        box(g, P, {x0: 2.05, x1: 2.9, y0: 0, y1: 2.0, z0: 5.45, z1: 6}, '#3E6FA8', (P, b, lw) => { const m = P(2.475, 0, 5.45), t = P(2.475, 2.0, 5.45); g.strokeStyle = LINE; g.lineWidth = lw; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(t.x, t.y); g.stroke(); [2.4, 2.55].forEach(x => { const k = P(x, 1.05, 5.45); g.fillStyle = '#E9C46A'; g.beginPath(); g.arc(k.x, k.y, Math.max(1.5, k.s * 3), 0, 7); g.fill(); }); });
        // 🚪 the stairs door (the way out) on its ledge, top left
        { const a = P(DOOR.x0, DOOR.y1, ZB), c = P(DOOR.x1, LEDGE.y, ZB); g.fillStyle = '#4A2E1A'; g.fillRect(a.x - 4, a.y - 4, c.x - a.x + 8, c.y - a.y + 4);
          const gr = g.createLinearGradient(a.x, 0, c.x, 0); gr.addColorStop(0, '#8A5A32'); gr.addColorStop(1, '#6B4122'); g.fillStyle = gr; g.fillRect(a.x, a.y, c.x - a.x, c.y - a.y);
          g.strokeStyle = 'rgba(40,20,8,.5)'; g.lineWidth = 1.2; g.strokeRect(a.x + (c.x - a.x) * 0.14, a.y + (c.y - a.y) * 0.1, (c.x - a.x) * 0.72, (c.y - a.y) * 0.34); g.strokeRect(a.x + (c.x - a.x) * 0.14, a.y + (c.y - a.y) * 0.52, (c.x - a.x) * 0.72, (c.y - a.y) * 0.38);
          const k = P(DOOR.x1 - 0.13, LEDGE.y + 0.5, ZB); g.fillStyle = '#E9C46A'; g.beginPath(); g.arc(k.x, k.y, Math.max(2, k.s * 4), 0, 7); g.fill(); }
        box(g, P, {x0: LEDGE.x0, x1: LEDGE.x1, y0: LEDGE.y - 0.14, y1: LEDGE.y, z0: LEDGE.z0, z1: ZB}, '#8B5E34');
        [-2.7, -1.8].forEach(x => { const a = P(x, LEDGE.y - 0.14, LEDGE.z0 + 0.15), b = P(x, LEDGE.y - 0.75, ZB); g.strokeStyle = '#5A3A1E'; g.lineWidth = Math.max(2, a.s * 4); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); });
        // the water over the floor: its surface + a blue band up the walls
        { const sh = 'rgba(80,165,215,.5)'; Q(g, P, [[-RW, 0, ZB], [RW, 0, ZB], [RW, WL, ZB], [-RW, WL, ZB]], sh); Q(g, P, [[-RW, 0, ZN], [-RW, 0, ZB], [-RW, WL, ZB], [-RW, WL, ZN]], sh); Q(g, P, [[RW, 0, ZN], [RW, 0, ZB], [RW, WL, ZB], [RW, WL, ZN]], sh);
          const n = P(0, WL, ZN), fz = P(0, WL, ZB), gr = g.createLinearGradient(0, fz.y, 0, n.y); gr.addColorStop(0, 'rgba(96,178,222,.82)'); gr.addColorStop(1, 'rgba(38,112,178,.78)');
          Q(g, P, [[-RW, WL, ZN], [RW, WL, ZN], [RW, WL, ZB], [-RW, WL, ZB]], gr);
          g.strokeStyle = 'rgba(30,70,110,.16)'; for(let i = 1; i < 14; i++){ const x = -RW + i * 2 * RW / 14, a = P(x, WL, ZN), b = P(x, WL, ZB); g.lineWidth = 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }   /* the planks under the water */
          const gl = P(0.2, WL, 4.2), rr = gl.s * 160, rg = g.createRadialGradient(gl.x, gl.y, 0, gl.x, gl.y, rr); rg.addColorStop(0, 'rgba(255,225,160,.3)'); rg.addColorStop(1, 'rgba(255,225,160,0)'); g.fillStyle = rg; g.save(); g.translate(gl.x, gl.y); g.scale(1, 0.3); g.translate(-gl.x, -gl.y); g.fillRect(gl.x - rr, gl.y - rr, rr * 2, rr * 2); g.restore(); }   /* the bulb's light on the water */
        // the workbench on the right (legs in the water) + 📒 the Escape Book standing open on it
        { const B = {x0: 1.5, x1: 2.5, z0: 2.95, z1: 4.1}; [[B.x0 + 0.08, B.z0 + 0.05], [B.x1 - 0.12, B.z0 + 0.05]].forEach(([x, z]) => box(g, P, {x0: x, x1: x + 0.08, y0: 0, y1: 1.0, z0: z, z1: z + 0.08}, '#7A5028'));
          box(g, P, {x0: B.x0, x1: B.x1, y0: 1.0, y1: 1.1, z0: B.z0, z1: B.z1}, '#A06A38');
          const y0 = 1.1, h = 0.62, zc = 3.6, lean = 0.16, xl = 1.57, xr = 2.43, xm = (xl + xr) / 2, cv = '#F2B33B';
          Q(g, P, [[xl - 0.04, y0, zc + 0.02], [xr + 0.04, y0, zc + 0.02], [xr + 0.04, y0 + h + 0.03, zc + lean + 0.02], [xl - 0.04, y0 + h + 0.03, zc + lean + 0.02]], cv, LINE, 1.2);   // the yellow cover
          const pl = [[xl, y0 + 0.02, zc - 0.06], [xm, y0 + 0.02, zc], [xm, y0 + h, zc + lean], [xl, y0 + h, zc + lean - 0.06]], pr = [[xm, y0 + 0.02, zc], [xr, y0 + 0.02, zc - 0.06], [xr, y0 + h, zc + lean - 0.06], [xm, y0 + h, zc + lean]];
          Q(g, P, pl, '#FFF6DE', 'rgba(90,60,30,.6)', 1); Q(g, P, pr, '#FFF2D2', 'rgba(90,60,30,.6)', 1);
          const at = (pg, u, v) => { const a = pg[0], b = pg[1], d = pg[3]; return P(a[0] + (b[0] - a[0]) * u, a[1] + (d[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (d[2] - a[2]) * v); };
          g.strokeStyle = 'rgba(120,170,210,.5)'; g.lineWidth = 0.8; [pl, pr].forEach(pg => { for(let k = 1; k < 7; k++){ const a = at(pg, 0.06, k / 7), b = at(pg, 0.94, k / 7); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } });
          // left page: Bo's pencil sketch of this room (box, stair steps, the door ✕)
          g.strokeStyle = '#5B5B66'; g.lineWidth = 1.3; const L = (u0, v0, u1, v1) => { const a = at(pl, u0, v0), b = at(pl, u1, v1); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); };
          L(0.15, 0.15, 0.85, 0.15); L(0.15, 0.15, 0.15, 0.85); L(0.85, 0.15, 0.85, 0.85); L(0.15, 0.85, 0.85, 0.85); L(0.15, 0.3, 0.85, 0.3);
          L(0.6, 0.15, 0.6, 0.35); L(0.6, 0.35, 0.45, 0.35); L(0.45, 0.35, 0.45, 0.5); L(0.45, 0.5, 0.3, 0.5); L(0.3, 0.5, 0.3, 0.68); L(0.3, 0.68, 0.15, 0.68);
          g.strokeStyle = '#C0392B'; g.lineWidth = 1.6; L(0.2, 0.72, 0.28, 0.8); L(0.28, 0.72, 0.2, 0.8);
          // right page: his red stamp + three ticks
          const st = at(pr, 0.5, 0.62), r = Math.max(5, st.s * 12); g.strokeStyle = 'rgba(200,45,40,.85)'; g.lineWidth = Math.max(1.4, r * 0.16); g.beginPath(); g.arc(st.x, st.y, r, 0, 7); g.stroke(); g.beginPath(); g.arc(st.x, st.y, r * 0.72, 0, 7); g.stroke();
          g.fillStyle = 'rgba(200,45,40,.9)'; g.font = '900 ' + Math.round(r * 0.75) + 'px SPThai,Fredoka,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BO', st.x, st.y + r * 0.05);
          g.strokeStyle = '#3D8B4A'; g.lineWidth = 1.5; [0.22, 0.32].forEach(v => { const a = at(pr, 0.18, v), b = at(pr, 0.25, v - 0.05), c = at(pr, 0.36, v + 0.07); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.stroke(); const l0 = at(pr, 0.44, v), l1 = at(pr, 0.85, v); g.strokeStyle = '#5B5B66'; g.beginPath(); g.moveTo(l0.x, l0.y); g.lineTo(l1.x, l1.y); g.stroke(); g.strokeStyle = '#3D8B4A'; });
          const s0 = P(xm, y0 + 0.02, zc), s1 = P(xm, y0 + h, zc + lean); g.strokeStyle = 'rgba(120,80,40,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s0.x, s0.y); g.lineTo(s1.x, s1.y); g.stroke();
          const pc = at(pr, 0.95, 0.1), pd = P(2.4, 1.1, 3.2); g.strokeStyle = '#F2B33B'; g.lineWidth = Math.max(2, pc.s * 4); g.lineCap = 'round'; g.beginPath(); g.moveTo(pd.x, pd.y); g.lineTo(pd.x - pc.s * 30, pd.y - pc.s * 6); g.stroke(); g.lineCap = 'butt'; }   /* ✏️ his pencil */
        { const y = WL - 0.1, z0 = 4.4, z1 = 4.85, xa = 0.4, xb = 0.95, yt = y + 0.4; Q(g, P, [[xa, y, z0], [xa, yt, z0], [xa, yt, z1], [xa, y, z1]], '#3F8A44', LINE, 1); Q(g, P, [[xa, yt, z0], [xa, yt, z1], [xb, y, z1], [xb, y, z0]], '#7DD07A', LINE, 1.2); Q(g, P, [[xa, y, z0], [xb, y, z0], [xa, yt, z0]], '#5BB55A', LINE, 1.2); }   /* a green wedge (triangle prism) resting in the water — drawn in still so the nearer steps cover it */
        // the built route: iron block, toolbox, crate (far → near) and the plank up onto the ledge
        STEPS.forEach(({b, col, fn}) => box(g, P, b, col, fn(g)));
        { const xa = -1.72, xb = -1.36, za = 4.42, zb = LEDGE.z0 + 0.12, ya = 1.45, yb = LEDGE.y + 0.04, d = 0.06;   /* the plank ramp from the iron block up onto the ledge */
          Q(g, P, [[xb, ya - d, za], [xb, yb - d, zb], [xb, yb, zb], [xb, ya, za]], '#A67C46', LINE, 1); Q(g, P, [[xa, ya, za], [xb, ya, za], [xb, yb, zb], [xa, yb, zb]], '#D9AE70', LINE, 1.2); Q(g, P, [[xa, ya - d, za], [xb, ya - d, za], [xb, ya, za], [xa, ya, za]], '#A67C46', LINE, 1);
          g.strokeStyle = 'rgba(120,80,40,.5)'; g.lineWidth = 1; [0.33, 0.66].forEach(u => { const a = P(xa, lerp(ya, yb, u), lerp(za, zb, u)), b = P(xb, lerp(ya, yb, u), lerp(za, zb, u)); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }); }
        // the mess around: a paint tin on the floor (front right), a fallen plank, a little blue barrel by the left wall
        { const c = P(1.35, WL, 2.95), r = 0.22 * c.s * 100, h = 0.3 * c.s * 100; g.fillStyle = '#5AA9FF'; g.fillRect(c.x - r, c.y - h, r * 2, h); g.fillStyle = '#9CCBF0'; g.beginPath(); g.ellipse(c.x, c.y - h, r, r * 0.35, 0, 0, 7); g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.2; g.stroke();
          g.fillStyle = 'rgba(80,165,215,.5)'; g.beginPath(); g.ellipse(c.x, c.y, r * 1.25, r * 0.4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(225,248,255,.8)'; g.stroke(); }
        box(g, P, {x0: -2.85, x1: -2.25, y0: 0, y1: 0.85, z0: 3.4, z1: 4.0}, '#2F6FC0', (P, b, lw) => { [0.25, 0.75].forEach(v => { const a = P(b.x0, lerp(b.y0, b.y1, v), b.z0), c = P(b.x1, lerp(b.y0, b.y1, v), b.z0); g.strokeStyle = '#1E4B85'; g.lineWidth = lw * 2; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); g.stroke(); }); });
      },
      live(g, W, H, t){
        const {P, f, wide} = geo(W, H);
        // 🌧️ rain on the high window
        { const a = P(0.9, 2.95, ZB), c = P(2.3, 2.15, ZB), w = c.x - a.x, h = c.y - a.y; g.save(); g.beginPath(); g.rect(a.x, a.y, w, h); g.clip(); g.strokeStyle = 'rgba(220,235,255,.7)'; g.lineWidth = 1.2;
          for(let i = 0; i < 16; i++){ const x = a.x + ((i * 37.3) % w), y = a.y + ((t * 140 + i * 53) % (h + 16)) - 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 7); g.stroke(); } g.restore(); }
        // 💦 the burst pipe sprays + pours into the water (splash rings)
        { const k = P(0.15, 2.76, ZB - 0.05), s = k.s; for(let i = 0; i < 14; i++){ const q = ((t * 1.2 + i / 14) % 1), a = -0.3 + (i % 5) * 0.15, x = k.x + Math.cos(a) * q * 70 * s, y = k.y + q * 30 * s + q * q * 160 * s;
            g.fillStyle = 'rgba(190,230,255,' + (0.9 - q * 0.6).toFixed(2) + ')'; g.beginPath(); g.arc(x, y, Math.max(1, 2.6 * s * (1 - q * 0.4)), 0, 7); g.fill(); }
          const w0 = P(0.5, WL, ZB - 0.2); for(let i = 0; i < 2; i++){ const q = (t * 0.8 + i * 0.5) % 1; g.strokeStyle = 'rgba(235,250,255,' + (0.8 * (1 - q)).toFixed(2) + ')'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(w0.x, w0.y, (6 + q * 40) * s, (2 + q * 9) * s, 0, 0, 7); g.stroke(); } }
        // the water glints: little bright lines drift on the surface
        { const R = rng(7); g.strokeStyle = 'rgba(240,252,255,.7)'; for(let i = 0; i < 22; i++){ const x = -RW + R() * 2 * RW, z = ZN + 0.3 + R() * (ZB - ZN - 0.4), p = P(x + Math.sin(t * 0.7 + i) * 0.12, WL, z), l = (14 + R() * 18) * p.s * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7));
          g.lineWidth = Math.max(0.8, p.s * 1.5); g.beginPath(); g.moveTo(p.x - l, p.y); g.lineTo(p.x + l, p.y); g.stroke(); } }
        // things bob in the water: a yellow foam block + a tyre (front right), a little crate drifting (front left)
        const bob = (ph, a) => Math.sin(t * 1.6 + ph) * a;
        { const y = WL - 0.08 + bob(0, 0.03); box(g, P, {x0: 0.55, x1: 1.0, y0: y, y1: y + 0.22, z0: 3.15 + bob(1, 0.05), z1: 3.55}, '#FFD43B'); }
        { const c = P(0.3 + bob(2, 0.05), WL + bob(2.3, 0.02), 2.1), rx = 0.3 * c.s * 100, ry = rx * 0.32, w = Math.max(3, rx * 0.34); g.strokeStyle = '#2B2B30'; g.lineWidth = w; g.beginPath(); g.ellipse(c.x, c.y, rx, ry, 0.05, 0, 7); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = w * 0.3; g.beginPath(); g.ellipse(c.x, c.y - w * 0.2, rx, ry, 0.05, Math.PI * 1.1, Math.PI * 1.8); g.stroke(); }
        { const y = WL - 0.03 + bob(6, 0.02), z = 3.2 + bob(7, 0.04), xa = -2.3, xb = -2.05, d = 0.07; Q(g, P, [[xa, y + d, z], [xb, y + d, z], [xb + 0.25, y + d, z + 0.9], [xa + 0.25, y + d, z + 0.9]], '#D9AE70', LINE, 1); Q(g, P, [[xa, y, z], [xb, y, z], [xb, y + d, z], [xa, y + d, z]], '#9A6A3A', LINE, 1); }   /* a loose plank */
        { const y = WL - 0.12 + bob(4, 0.025), z = 2.3; box(g, P, {x0: -1.55 + bob(5, 0.04), x1: -1.15 + bob(5, 0.04), y0: y, y1: y + 0.32, z0: z, z1: z + 0.4}, '#C48C4E', crate(g)); }
        // ✨ the gold route: a glowing dashed line over the steps up to the door
        { const pts = ROUTE.map(a => P(...a)); g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const s = pts[3].s;
          g.strokeStyle = 'rgba(255,210,80,.35)'; g.lineWidth = Math.max(5, 14 * s); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke();
          g.strokeStyle = '#FFD43B'; g.lineWidth = Math.max(2, 5 * s); g.setLineDash([10 * s, 9 * s]); g.lineDashOffset = -t * 40 * s; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.stroke(); g.restore();
          const q = (t * 0.35) % 1, seg = q * (pts.length - 1), i = Math.floor(seg), u = seg - i, a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
          sparkle(g, lerp(a.x, b.x, u), lerp(a.y, b.y, u) - 4 * s, (5 + 2 * Math.sin(t * 6)) * s + 2, 0.95); }
        // ⬇ the gold arrow bounces over the way out
        { const p = P((DOOR.x0 + DOOR.x1) / 2, DOOR.y1 + 0.02, ZB), s = p.s, y = p.y - (10 + 7 * Math.abs(Math.sin(t * 3))) * s * 2, w = 13 * s * 2;
          g.fillStyle = '#FFD43B'; g.strokeStyle = '#8A5A10'; g.lineWidth = Math.max(1.5, s * 3); g.beginPath(); g.moveTo(p.x - w * 0.35, y - w * 1.1); g.lineTo(p.x + w * 0.35, y - w * 1.1); g.lineTo(p.x + w * 0.35, y - w * 0.5); g.lineTo(p.x + w * 0.75, y - w * 0.5); g.lineTo(p.x, y); g.lineTo(p.x - w * 0.75, y - w * 0.5); g.lineTo(p.x - w * 0.35, y - w * 0.5); g.closePath(); g.fill(); g.stroke(); }
        // 💡 the bulb on its cord swings a little and flickers (a warm pool of light)
        { const sw = Math.sin(t * 1.1) * 0.12, top = P(0.2, RH, 4.2), bl = P(0.2 + sw, RH - 0.55, 4.2), fl = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 3.1), r = bl.s * 100 * 0.09;
          const gr = g.createRadialGradient(bl.x, bl.y, 0, bl.x, bl.y, r * 14); gr.addColorStop(0, 'rgba(255,220,140,' + (0.32 * fl).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = gr; g.fillRect(bl.x - r * 14, bl.y - r * 14, r * 28, r * 28);
          g.strokeStyle = '#222'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(bl.x, bl.y - r); g.stroke(); g.fillStyle = '#555'; g.fillRect(bl.x - r * 0.5, bl.y - r * 1.4, r, r * 0.6);
          g.fillStyle = 'rgba(255,236,170,' + fl.toFixed(2) + ')'; g.beginPath(); g.arc(bl.x, bl.y, r, 0, 7); g.fill(); }
      },
      spots(W, H){ const k = clamp(Math.min(H, W * 1.15) / 560, 0.4, 0.95), fy = H - 40 * k, X = f => clamp(W * f, 64 * k, W - 64 * k), W3 = W > H ? [0.5, 0.33, 0.67] : [0.5, 0.24, 0.76];
        return [{x: X(W3[0]), y: fy, k}, {x: X(W3[1]), y: fy - 4 * k, k: k * 0.95, from: -1}, {x: X(W3[2]), y: fy - 4 * k, k: k * 0.95, from: 1, dir: -1}]; }
    };
    add('stacking-sim3d', D3); D3ST = D3;   // the Stack It cover's 3D side borrows it (below)
  })();
  // 🎬 COVER stacking-sim3d END
  // 🎬 COVER stacking-sim START — 📦 Stack It! (bc-st5 story cover): the toy-box building contest on a rainy afternoon indoors — rain on the playroom window, a plank floor, the painted toy box tipped open with ABC blocks spilling out; a wobbly tower on a wooden board, the 🏁 line with a prize ribbon, the toy crane swings the next piece in
  (function(){
    const COLS = ['#FF6B6B', '#FFB23F', '#4FD1A5', '#5AA9FF', '#B57CFF', '#FF7BA9'];
    // the tower: [shape, w, h, dx] from the bottom up (units of the platform width ≈ 1)
    const TOWER = [['box', 0.62, 0.22, 0], ['box', 0.48, 0.2, -0.04], ['box', 0.36, 0.26, 0.05], ['round', 0.42, 0.2, -0.02], ['tri', 0.3, 0.18, 0.02]];
    const geo = (W, H) => { const gy = H * (W > H ? 0.8 : 0.78), u = Math.min(W * (W > H ? 0.24 : 0.46), H * 0.32), cx = W * (W > H ? 0.5 : 0.48); return {gy, u, cx}; };
    function shape(g, kind, w, h, col){
      g.fillStyle = col; g.strokeStyle = shade(col, -0.35); g.lineWidth = Math.max(1.5, w * 0.03); g.lineJoin = 'round'; g.beginPath();
      if(kind === 'box') g.roundRect(-w / 2, -h, w, h, h * 0.15);
      if(kind === 'tri'){ g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(0, -h); g.closePath(); }
      if(kind === 'round'){ g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, -h * 0.4); g.quadraticCurveTo(w / 2, -h, 0, -h); g.quadraticCurveTo(-w / 2, -h, -w / 2, -h * 0.4); g.closePath(); }
      if(kind === 'star'){ for(let i = 0; i < 10; i++){ const a = i * Math.PI / 5 - Math.PI / 2, r = (i % 2 ? 0.22 : 0.5) * Math.min(w, h * 2); g.lineTo(Math.cos(a) * r, -h / 2 + Math.sin(a) * r); } g.closePath(); }
      g.fill(); g.stroke();
      // a happy face on each piece
      const fy = kind === 'star' ? -h / 2 : kind === 'tri' ? -h * 0.32 : -h * 0.5, e = Math.max(1.5, Math.min(w, h) * 0.07);
      g.fillStyle = '#2A1E3A'; [-1, 1].forEach(k => { g.beginPath(); g.arc(k * e * 2.2, fy - e * 0.6, e, 0, 7); g.fill(); });
      g.strokeStyle = '#2A1E3A'; g.lineWidth = Math.max(1, e * 0.7); g.beginPath(); g.arc(0, fy + e * 0.2, e * 1.6, 0.2, Math.PI - 0.2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(-w / 2 + w * 0.1, -h + h * 0.12, w * 0.18, h * 0.12);
    }
    const WIN = {x: 0, y: 0, w: 0, h: 0};
    add('stacking-sim', {
      still(g, W, H){ if(is3d()) return D3ST.still(g, W, H);
        const {gy, u, cx} = geo(W, H);
        const m = Math.min(W, H), wide = W > H;
        // the playroom wall (dotted wallpaper) + a rainy window
        g.fillStyle = '#DDEBF2'; g.fillRect(0, 0, W, gy); g.fillStyle = 'rgba(255,255,255,.6)'; for(let y = 12; y < gy; y += 26) for(let x = (y / 26 % 2) * 13; x < W; x += 26){ g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
        const ww = m * 0.26, wh = ww * 0.8, wx = wide ? W * 0.06 : W * 0.05, wy = gy * 0.12; WIN.x = wx; WIN.y = wy; WIN.w = ww; WIN.h = wh;
        let gr = g.createLinearGradient(0, wy, 0, wy + wh); gr.addColorStop(0, '#7E8EA6'); gr.addColorStop(1, '#B6C3D4'); g.fillStyle = '#FFFFFF'; g.fillRect(wx - 6, wy - 6, ww + 12, wh + 12); g.fillStyle = gr; g.fillRect(wx, wy, ww, wh);
        cloud(g, wx + ww * 0.3, wy + wh * 0.25, ww / 300, 0.55); g.fillStyle = '#FFFFFF'; g.fillRect(wx + ww / 2 - 3, wy, 6, wh); g.fillRect(wx, wy + wh / 2 - 3, ww, 6); g.fillStyle = '#E9F0F6'; g.fillRect(wx - 10, wy + wh + 6, ww + 20, 8);
        g.fillStyle = '#F2A2B8'; [[wx - 18, 1], [wx + ww + 4, -1]].forEach(([x]) => { g.beginPath(); g.moveTo(x, wy - 12); g.lineTo(x + 14, wy - 12); g.quadraticCurveTo(x + 10, wy + wh * 0.6, x + 14, wy + wh + 4); g.lineTo(x, wy + wh + 4); g.fill(); });
        // the plank floor
        gr = g.createLinearGradient(0, gy, 0, H); gr.addColorStop(0, '#D7A56C'); gr.addColorStop(1, '#C08B52'); g.fillStyle = gr; g.fillRect(0, gy, W, H - gy);
        g.strokeStyle = 'rgba(110,60,20,.3)'; g.lineWidth = 1.5; for(let i = 1; i < 5; i++){ const y = gy + (H - gy) * i / 5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.fillStyle = '#B5824A'; g.fillRect(0, gy - 4, W, 6);
        // 🧸 the painted toy box, tipped open, ABC blocks spilling out
        const bx = wide ? cx - u * 1.55 : cx - u * 0.95, bw = u * (wide ? 0.7 : 0.5), bh = bw * 0.62, by = gy + u * 0.04;
        g.fillStyle = '#3F7CC8'; g.beginPath(); g.roundRect(bx - bw / 2, by - bh, bw, bh, bw * 0.05); g.fill(); g.fillStyle = '#FFD84A'; g.fillRect(bx - bw / 2, by - bh * 0.62, bw, bh * 0.12); g.fillStyle = '#E2453C'; g.beginPath(); g.arc(bx, by - bh * 0.3, bh * 0.14, 0, 7); g.fill();
        g.save(); g.translate(bx - bw / 2, by - bh); g.rotate(-0.5); g.fillStyle = '#336BB0'; g.fillRect(0, -bh * 0.16, bw, bh * 0.16); g.restore();
        const abc = (x, y, sz, ch, col, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = col; g.beginPath(); g.roundRect(-sz / 2, -sz, sz, sz, sz * 0.12); g.fill(); g.strokeStyle = shade(col, -0.3); g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#FFFFFF'; g.font = '900 ' + Math.round(sz * 0.62) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, -sz * 0.47); g.restore(); };
        const bs = bw * 0.3; abc(bx + bw * 0.62, by + 2, bs, 'A', '#E2453C', 0.2); abc(bx + bw * 0.98, by + 4, bs * 0.9, 'B', '#3FAE5A', -0.15); abc(bx + bw * 0.78, by - bs * 0.9, bs * 0.85, 'C', '#F2A93B', 0.35);
        // the wooden building board
        g.fillStyle = '#9B6A3A'; g.beginPath(); g.roundRect(cx - u * 0.42, gy - u * 0.08, u * 0.84, u * 0.1, u * 0.02); g.fill(); g.fillStyle = '#7A5028'; g.fillRect(cx - u * 0.36, gy + u * 0.02, u * 0.72, u * 0.05);
        // the crane (right side): mast + jib
        const mx = cx + u * (W > H ? 1.25 : 0.82), top = gy - u * 2.15;
        g.strokeStyle = '#C8925A'; g.lineWidth = Math.max(3, u * 0.03); for(let y = gy; y > top; y -= u * 0.12){ g.beginPath(); g.moveTo(mx - u * 0.05, y); g.lineTo(mx + u * 0.05, y - u * 0.12); g.moveTo(mx + u * 0.05, y); g.lineTo(mx - u * 0.05, y - u * 0.12); g.stroke(); }
        g.fillStyle = '#E2453C'; g.fillRect(mx - u * 0.06, top, u * 0.12, gy - top); g.fillRect(cx - u * 0.35, top - u * 0.06, mx - cx + u * 0.55, u * 0.08);
        g.fillStyle = '#C27A12'; g.fillRect(mx + u * 0.08, top - u * 0.02, u * 0.16, u * 0.14); g.fillStyle = '#9FD8FF'; g.fillRect(mx - u * 0.04, top + u * 0.08, u * 0.1, u * 0.08);
        // the 🏁 line high above the tower
        const fy = gy - u * 1.72; g.setLineDash([u * 0.05, u * 0.04]); g.strokeStyle = 'rgba(42,30,58,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - u * 0.8, fy); g.lineTo(cx + u * 0.6, fy); g.stroke(); g.setLineDash([]);
        for(let i = 0; i < 6; i++) for(let j = 0; j < 2; j++){ g.fillStyle = (i + j) % 2 ? '#2A1E3A' : '#FFFFFF'; g.fillRect(cx - u * 0.8 + i * u * 0.035, fy - u * 0.1 + j * u * 0.035, u * 0.035, u * 0.035); }
        g.fillStyle = '#2A1E3A'; g.fillRect(cx - u * 0.8 - 2, fy - u * 0.1, 3, u * 0.12);
        { const rx = cx - u * 0.95, ry = fy - u * 0.05, r = u * 0.07; g.fillStyle = '#2E6BD1'; [[-1, 1], [1, 1]].forEach(([k]) => { g.beginPath(); g.moveTo(rx + k * r * 0.3, ry); g.lineTo(rx + k * r * 0.9, ry + r * 2.2); g.lineTo(rx + k * r * 0.3, ry + r * 1.8); g.lineTo(rx, ry + r * 2.2); g.closePath(); g.fill(); });   // 🏅 the prize ribbon
          g.fillStyle = '#FFD84A'; g.beginPath(); g.arc(rx, ry, r, 0, 7); g.fill(); g.fillStyle = '#2E6BD1'; g.beginPath(); g.arc(rx, ry, r * 0.6, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.font = '900 ' + Math.round(r * 0.9) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1', rx, ry + 1); }
      },
      live(g, W, H, t){ if(is3d()) return D3ST.live(g, W, H, t);
        const {gy, u, cx} = geo(W, H), sway = Math.sin(t * 1.3) * 0.022;
        if(WIN.w){ g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip(); g.strokeStyle = 'rgba(230,240,255,.8)'; g.lineWidth = 1.3; for(let i = 0; i < 18; i++){ const x = WIN.x + ((i * 37.3) % WIN.w), y = WIN.y + ((t * 160 + i * 53) % (WIN.h + 20)) - 10; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 8); g.stroke(); } g.restore(); }   // 🌧️ rain on the window
        // the tower sways from its base (each piece a bit more)
        g.save(); g.translate(cx, gy - u * 0.08); let y = 0;
        TOWER.forEach(([k, w, h, dx], i) => { g.save(); g.rotate(sway * (i + 1) * 0.35); g.translate(dx * u + sway * u * i * 0.6, -y); shape(g, k, w * u, h * u, COLS[i % COLS.length]); g.restore(); y += h * u * 0.98; });
        g.restore();
        // the crane hook swings, lowers a box, then rises again (a 6 s loop)
        const top = gy - u * 2.15, c = (t % 6) / 6, low = c < 0.5 ? c / 0.5 : 1 - (c - 0.5) / 0.5, e = low * low * (3 - 2 * low), hx = cx + u * 0.12 + Math.sin(t * 1.7) * u * 0.06, hy = top + u * 0.1 + e * u * 0.32;
        g.strokeStyle = '#3A3A48'; g.lineWidth = Math.max(1.5, u * 0.012); g.beginPath(); g.moveTo(cx + u * 0.12, top + u * 0.02); g.lineTo(hx, hy); g.stroke();
        g.save(); g.translate(hx, hy + u * 0.2); g.rotate(Math.sin(t * 1.7) * 0.12); shape(g, 'star', u * 0.3, u * 0.2, '#FFD84A'); g.restore();
        for(let i = 0; i < 3; i++) sparkle(g, cx - u * 0.6 + i * u * 0.45, gy - u * 1.72 - u * 0.12 + Math.sin(t * 2 + i) * 4, u * 0.02 + 2, 0.5 + 0.4 * Math.sin(t * 3 + i));
      },
      spots(W, H){ if(is3d()) return D3ST.spots(W, H); const {gy, u, cx} = geo(W, H), k = clamp(Math.min(H, W * 1.15) / 560, 0.4, 0.95), fy = Math.min(H - 36 * k, gy + (H - gy) * 0.86), sy = gy + (H - gy) * 0.45;
        const inX = x => clamp(x, 64 * k, W - 64 * k);   // the middle champion stands in front of the platform, the others either side of the tower
        return [{x: inX(cx), y: fy, k}, {x: inX(cx - u * 0.82), y: sy, k: k * 0.95, from: -1}, {x: inX(cx + u * 0.82), y: sy, k: k * 0.95, from: 1, dir: -1}]; }
    });
  })();
  // 🎬 COVER stacking-sim END
  K.loaded('stacking-sim', 'bc-st5'); K.loaded('stacking-sim3d', 'bc-st3d');
})(window.GameCovers && window.GameCovers._K);
