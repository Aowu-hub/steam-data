
/* 🎬 Cover_block_drop — 📏 b6a: the "block-drop" cover block, moved word for word out of GameCovers.html (🧱 Baseline chat, 2026-11-20).
   It runs after GameCovers on GameCovers._K (the kit's helpers) and keeps its own Z (the cover logo's spot, 🏷️ 24j-e):
   the kit hands it over before every still / live / spots call, away() measures against it. */
(function(K){
  'use strict';
  if(!K) return;
  const {clamp, lerp, rng, hx, mix, shade, poly, sparkle, cloud, persp, pick3, root} = K;
  let Z = null;
  const away = (x, y, w, h, W, H, opt) => K.awayIn(Z, x, y, w, h, W, H, opt);
  const add = (id, def) => K.add(id, def, z => { Z = z; });
  let D3BD = null;   // 🧊 bc-bd3d: the block-drop3d art (block below) — the Block Drop cover paints it while GF's 2D | 3D switch is on 3D
  const is3d = () => !!(D3BD && root.document && root.document.querySelector('.gf-cover.gf-d3'));
  // 🎬 COVER block-drop3d START — 🧱🧊 Block Drop 3D (🧱 Baseline bc-bd3d, asked by 🧊 Classic 3D c3-bd2): THE CRANE'S LONG NIGHT.
  // Story + origin (= the BlockDrop3D page): one long night in Dipper the crane's cab; Farmer Rua's call from the old volcano —
  // close the deep square pit before the lava gets out. A 3/4 look down (like the game's camera): the pit's tall back walls of stone
  // blocks, red-hot at the bottom, olive at the top; layers of lava-cracked blocks inside; lava spilling over the low front rim onto
  // a field of glowing cracks; Dipper the yellow tower crane lowers an L piece over its cyan landing guide; the smoking volcano,
  // Rua's orange trees on rock islands, the moon. The Block Drop cover paints this while GF's 2D | 3D switch is on 3D (BlockDrop passes dims).
  (function(){
    const N = 4, HB = 6, HF = 2;   // 4×4 pit · back walls 6 blocks high · front rim 2
    const WALL = ['#B8432A', '#A04634', '#7E4E4E', '#625C70', '#5A6078', '#6F6C40'];
    const FILL = ['#3FA34D', '#E8B425', '#3F7CC8', '#8A5CC8', '#E07A2E', '#2FA39A'];
    const GAP = [[1, 0], [1, 1], [1, 2], [2, 2]];   // the L's landing cells in layer 3 (x, z)
    const LAY = 4;   // layers 0..3 inside; layer 3 has the L-shaped hole
    const isGap = (x, z) => GAP.some(([a, b]) => a === x && b === z);
    function geo(W, H){
      const wide = W > H, top = Z ? Z.y + Z.h + H * 0.02 : H * 0.12, bot = H * (wide ? 0.9 : 0.86);
      // span: back-top corner (-1,HB,-1) → front-bottom corner (N+1,0,N+1) = (HB + N + 2) s high; crane mast reaches higher on the left
      let s = Math.min((bot - top) / (HB + N + 2), W * (wide ? 0.05 : 0.085));
      s = Math.max(6, s);
      const ox = W * (wide ? 0.6 : 0.58), oy = bot - (N + 1) * s;
      const P = (x, y, z) => ({x: ox + (x - z) * s * 0.866, y: oy + (x + z) * s * 0.5 - y * s});
      return {wide, s, ox, oy, P, top, bot, hz: wide ? H * 0.36 : H * 0.3};
    }
    const quad = (g, a, b, c, d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); };
    const at = (a, b, c, d, u, v) => ({x: a.x + (b.x - a.x) * u + (d.x - a.x) * v + (a.x - b.x + c.x - d.x) * u * v, y: a.y + (b.y - a.y) * u + (d.y - a.y) * v + (a.y - b.y + c.y - d.y) * u * v});
    function cracks(g, F, R, s, glow){
      const [a, b, c, d] = F; g.save(); g.strokeStyle = glow; g.lineWidth = Math.max(1, s * 0.055); g.lineCap = 'round'; g.lineJoin = 'round';
      for(let k = 0; k < 2; k++){ let u = R() * 0.3 + 0.05, v = R(); const du = 0.22 + R() * 0.1; g.beginPath(); let p = at(a, b, c, d, u, v); g.moveTo(p.x, p.y);
        while(u < 0.95){ u += du; v = clamp(v + (R() - 0.5) * 0.5, 0.05, 0.95); p = at(a, b, c, d, Math.min(u, 0.95), v); g.lineTo(p.x, p.y); } g.stroke(); }
      g.restore();
    }
    // one block: top, +x (right) face, +z (left) face; faces: which to draw
    function cube(g, P, s, x, y, z, col, o){
      o = o || {}; const R = rng(((x + 7) * 131 + (y + 3) * 17 + (z + 7) * 7) | 0);
      const T = [P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)];
      const X = [P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1), P(x + 1, y, z)];
      const Zf = [P(x, y + 1, z + 1), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1), P(x, y, z + 1)];
      const faces = [];
      if(o.top !== false) faces.push([T, shade(col, 0.18)]);
      if(o.px !== false) faces.push([X, shade(col, -0.3)]);
      if(o.pz !== false) faces.push([Zf, shade(col, -0.1)]);
      faces.forEach(([F, f]) => {
        quad(g, F[0], F[1], F[2], F[3], f);
        // soft bevel: a lighter inset rim on every face
        const i = 0.1, A = at(F[0], F[1], F[2], F[3], i, i), B = at(F[0], F[1], F[2], F[3], 1 - i, i), C = at(F[0], F[1], F[2], F[3], 1 - i, 1 - i), D = at(F[0], F[1], F[2], F[3], i, 1 - i);
        g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = Math.max(1, s * 0.05); g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(B.x, B.y); g.lineTo(C.x, C.y); g.lineTo(D.x, D.y); g.closePath(); g.stroke();
        if(o.crack) cracks(g, F, R, s, o.crack);
        g.strokeStyle = 'rgba(20,10,20,.45)'; g.lineWidth = Math.max(1, s * 0.04); g.beginPath(); g.moveTo(F[0].x, F[0].y); g.lineTo(F[1].x, F[1].y); g.lineTo(F[2].x, F[2].y); g.lineTo(F[3].x, F[3].y); g.closePath(); g.stroke();
      });
    }
    function tree(g, x, y, r){
      g.fillStyle = '#5B3A28'; g.fillRect(x - r * 0.12, y - r * 0.6, r * 0.24, r * 0.7);
      [[0, -1.2, 0.75], [-0.5, -0.85, 0.55], [0.5, -0.85, 0.55]].forEach(([dx, dy, k]) => { g.fillStyle = '#3E9A47'; g.beginPath(); g.arc(x + dx * r, y + dy * r, k * r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x + dx * r - k * r * 0.3, y + dy * r - k * r * 0.3, k * r * 0.4, 0, 7); g.fill(); });
      [[-0.3, -1.3], [0.35, -1.05], [-0.55, -0.75], [0.1, -0.7]].forEach(([dx, dy]) => { g.fillStyle = '#FF9A1F'; g.beginPath(); g.arc(x + dx * r, y + dy * r, r * 0.12, 0, 7); g.fill(); });
    }
    function rock(g, x, y, w, h, col){ g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); g.fillStyle = shade(col, -0.35); g.beginPath(); g.ellipse(x, y + h * 0.35, w * 0.96, h * 0.7, 0, 0, Math.PI); g.fill(); }
    // the crane mast foot (grid), jib tip over the pit
    const MAST = {x: -3.2, z: 5.6, h: 7.9}, HOOK = {x: 1.5, z: 1.5};
    const D3 = {
      still(g, W, H){
        const G = geo(W, H), {s, P, hz} = G, R = rng(42);
        // night sky + moon + stars
        let gr = g.createLinearGradient(0, 0, 0, hz); gr.addColorStop(0, '#1B1238'); gr.addColorStop(0.7, '#3B2350'); gr.addColorStop(1, '#6A2E3E'); g.fillStyle = gr; g.fillRect(0, 0, W, hz + 2);
        for(let i = 0; i < 60; i++){ g.fillStyle = 'rgba(255,240,220,' + (0.25 + R() * 0.6) + ')'; g.beginPath(); g.arc(R() * W, R() * hz * 0.85, R() * 1.3 + 0.4, 0, 7); g.fill(); }
        const mr = Math.min(W, H) * 0.045, mx = W * (G.wide ? 0.9 : 0.86), my = hz * 0.35;
        g.fillStyle = 'rgba(255,236,200,.18)'; g.beginPath(); g.arc(mx, my, mr * 1.8, 0, 7); g.fill(); g.fillStyle = '#FFF1CF'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill(); g.fillStyle = '#1B1238'; g.beginPath(); g.arc(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, 0, 7); g.fill();
        // the old volcano on the left horizon: glowing crater, a lava stream, smoke
        const vx = W * (G.wide ? 0.16 : 0.2), vw = Math.min(W, H) * (G.wide ? 0.34 : 0.42), vh = vw * 0.42;
        g.fillStyle = '#2A1A2E'; g.beginPath(); g.moveTo(vx - vw, hz + 2); g.lineTo(vx - vw * 0.18, hz - vh); g.lineTo(vx + vw * 0.18, hz - vh); g.lineTo(vx + vw, hz + 2); g.fill();
        g.strokeStyle = '#FF7A1A'; g.lineWidth = Math.max(1.5, vw * 0.025); g.beginPath(); g.moveTo(vx + vw * 0.05, hz - vh); g.quadraticCurveTo(vx + vw * 0.2, hz - vh * 0.5, vx + vw * 0.12, hz); g.stroke();
        gr = g.createRadialGradient(vx, hz - vh, 0, vx, hz - vh, vw * 0.4); gr.addColorStop(0, 'rgba(255,140,40,.65)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = gr; g.beginPath(); g.arc(vx, hz - vh, vw * 0.4, 0, 7); g.fill();
        // the lava field: dark rock + a web of glowing cracks (iso ground, under the horizon)
        gr = g.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, '#3A1E2A'); gr.addColorStop(1, '#4A2430'); g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
        g.save(); g.beginPath(); g.rect(0, hz, W, H - hz); g.clip();
        const NG = 26, pts = {}; const key = (i, j) => i + ',' + j;
        for(let i = -NG; i <= NG; i++) for(let j = -NG; j <= NG; j++) pts[key(i, j)] = P(i * 1.6 + (R() - 0.5) * 1.1, 0, j * 1.6 + (R() - 0.5) * 1.1);
        const web = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath();
          for(let i = -NG; i < NG; i++) for(let j = -NG; j < NG; j++){ const a = pts[key(i, j)]; if(a.y < hz - s || a.y > H + s || a.x < -s * 3 || a.x > W + s * 3) continue; const b = pts[key(i + 1, j)], c = pts[key(i, j + 1)]; g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.moveTo(a.x, a.y); g.lineTo(c.x, c.y); }
          g.stroke(); };
        web(Math.max(3, s * 0.32), 'rgba(255,90,20,.25)'); web(Math.max(1.5, s * 0.12), '#FF7A1A'); web(Math.max(0.8, s * 0.04), '#FFD27A');
        gr = g.createLinearGradient(0, hz, 0, hz + (H - hz) * 0.35); gr.addColorStop(0, 'rgba(58,30,42,.85)'); gr.addColorStop(1, 'rgba(58,30,42,0)'); g.fillStyle = gr; g.fillRect(0, hz, W, (H - hz) * 0.35);
        g.restore();
        // Rua's orange trees on rock islands (left + right)
        [[0.08, 0.62], [0.2, 0.72], [0.94, 0.64]].forEach(([fx, fy], i) => { const x = W * fx, y = hz + (H - hz) * fy, r = s * (1.1 - i * 0.1); rock(g, x, y, r * 1.9, r * 0.6, '#5A4048'); tree(g, x - r * 0.5, y - r * 0.05, r * 0.9); tree(g, x + r * 0.7, y + r * 0.05, r * 0.75); });
        // the crane's mast (behind the pit on the left): yellow lattice + foot
        const m0 = P(MAST.x, 0, MAST.z), m1 = P(MAST.x, MAST.h, MAST.z), mw = s * 0.7;
        g.fillStyle = '#5A4048'; g.beginPath(); g.ellipse(m0.x, m0.y, mw * 1.4, mw * 0.55, 0, 0, 7); g.fill();
        g.fillStyle = '#C99A10'; g.fillRect(m0.x - mw / 2, m1.y, mw, m0.y - m1.y);
        g.strokeStyle = '#FFD23A'; g.lineWidth = Math.max(1.5, s * 0.08); g.strokeRect(m0.x - mw / 2, m1.y, mw, m0.y - m1.y);
        g.fillStyle = 'rgba(40,20,40,.75)'; for(let y = m1.y; y < m0.y - 1; y += mw){ g.beginPath(); g.moveTo(m0.x - mw / 2 + 2, y + 2); g.lineTo(m0.x + mw / 2 - 2, y + 2); g.lineTo(m0.x - mw / 2 + 2, y + mw - 2); g.fill(); g.beginPath(); g.moveTo(m0.x + mw / 2 - 2, y + 4); g.lineTo(m0.x + mw / 2 - 2, y + mw - 2); g.lineTo(m0.x - mw / 2 + 4, y + mw - 2); g.fill(); }
        // ---- the pit: back walls, the layers inside, the low front rim ----
        const list = [];
        for(let z = -1; z <= N; z++) for(let y = 0; y < HB; y++) list.push({x: -1, y, z, c: WALL[y], o: {pz: z === N}});
        for(let x = 0; x <= N; x++) for(let y = 0; y < HB; y++) list.push({x, y, z: -1, c: WALL[y], o: {px: x === N}});
        for(let y = 0; y < LAY; y++) for(let x = 0; x < N; x++) for(let z = 0; z < N; z++){ if(y === LAY - 1 && isGap(x, z)) continue; if(y < LAY - 1 && x < N - 1 && z < N - 1) continue;
          list.push({x, y, z, c: FILL[(x * 3 + z * 5 + y * 2) % FILL.length], o: {crack: '#FFB13B'}}); }
        for(let z = 0; z <= N; z++) for(let y = 0; y < HF; y++) list.push({x: N, y, z, c: WALL[y], o: {crack: y === 0 ? 'rgba(255,170,60,.8)' : null}});
        for(let x = 0; x < N; x++) for(let y = 0; y < HF; y++) list.push({x, y, z: N, c: WALL[y], o: {crack: y === 0 ? 'rgba(255,170,60,.8)' : null}});
        // a glow under the pit
        const pc = P(N / 2, 0, N / 2); gr = g.createRadialGradient(pc.x, pc.y, 0, pc.x, pc.y, s * 7); gr.addColorStop(0, 'rgba(255,110,30,.5)'); gr.addColorStop(1, 'rgba(255,110,30,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(pc.x, pc.y, s * 7, s * 4, 0, 0, 7); g.fill();
        list.sort((a, b) => (a.x + a.z) - (b.x + b.z) || a.y - b.y).forEach(b => cube(g, P, s, b.x, b.y, b.z, b.c, b.o));
        // the jib (over the walls): from the mast top across the pit, a counter-jib + weight, Dipper's lit cab with two headlight eyes
        const jt = P(HOOK.x + 1.6, MAST.h, HOOK.z - 1.6), cj = P(MAST.x - 2.6, MAST.h, MAST.z + 2.6), jh = s * 0.42;
        g.fillStyle = '#E8B415'; g.beginPath(); g.moveTo(cj.x, cj.y - jh / 2); g.lineTo(jt.x, jt.y - jh / 2); g.lineTo(jt.x, jt.y + jh / 2); g.lineTo(cj.x, cj.y + jh / 2); g.fill();
        g.strokeStyle = '#8A6200'; g.lineWidth = Math.max(1, s * 0.05); for(let q = 0; q < 1; q += 0.06){ const a = {x: lerp(cj.x, jt.x, q), y: lerp(cj.y, jt.y, q)}, b = {x: lerp(cj.x, jt.x, q + 0.03), y: lerp(cj.y, jt.y, q + 0.03)}; g.beginPath(); g.moveTo(a.x, a.y - jh / 2); g.lineTo(b.x, b.y + jh / 2); g.stroke(); }
        g.fillStyle = '#4B4F5C'; g.fillRect(cj.x - s * 0.2, cj.y - s * 0.1, s * 1.1, s * 0.75);
        const ap = {x: m1.x, y: m1.y - s * 1.2}; g.strokeStyle = '#E8B415'; g.lineWidth = Math.max(1, s * 0.07); g.beginPath(); g.moveTo(cj.x, cj.y - jh / 2); g.lineTo(ap.x, ap.y); g.lineTo(jt.x, jt.y - jh / 2); g.moveTo(m1.x - mw / 2, m1.y); g.lineTo(ap.x, ap.y); g.lineTo(m1.x + mw / 2, m1.y); g.stroke();
        const cb = {x: m1.x + mw * 0.6, y: m1.y + jh * 0.6}, cw = s * 1.25, ch = s * 1.0;
        g.fillStyle = '#F2C21B'; g.beginPath(); g.roundRect ? g.roundRect(cb.x - cw / 2, cb.y, cw, ch, s * 0.18) : g.rect(cb.x - cw / 2, cb.y, cw, ch); g.fill();
        g.strokeStyle = '#8A6200'; g.lineWidth = Math.max(1, s * 0.06); g.stroke();
        g.fillStyle = '#FFE9A8'; g.fillRect(cb.x - cw * 0.38, cb.y + ch * 0.14, cw * 0.76, ch * 0.4);
        g.fillStyle = '#2A1E3A'; [-0.2, 0.2].forEach(d => { g.beginPath(); g.arc(cb.x + d * cw, cb.y + ch * 0.36, s * 0.08, 0, 7); g.fill(); });   // Dipper's eyes in the window
        g.strokeStyle = '#2A1E3A'; g.lineWidth = Math.max(1, s * 0.05); g.beginPath(); g.arc(cb.x, cb.y + ch * 0.68, cw * 0.14, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();   // and a smile on the cab
      },
      live(g, W, H, t){
        const G = geo(W, H), {s, P, hz} = G;
        // the volcano smoke
        const vx = W * (G.wide ? 0.16 : 0.2), vw = Math.min(W, H) * (G.wide ? 0.34 : 0.42), vh = vw * 0.42;
        for(let i = 0; i < 4; i++){ const q = ((t * 0.12 + i / 4) % 1); g.fillStyle = 'rgba(120,96,120,' + (0.5 * (1 - q)) + ')'; g.beginPath(); g.arc(vx + q * vw * 0.4, hz - vh - q * vh * 1.6, vw * (0.06 + q * 0.12), 0, 7); g.fill(); }
        // lava spilling over the front rim (two faces), flowing down to the field
        const flows = [[N, 0.6, 1], [N, 2.4, 1], [1.3, N, 0], [3.1, N, 0]];
        flows.forEach(([x, z, side], i) => {
          const top = side ? P(x + 1, HF, z) : P(x, HF, z + 1), bot = side ? P(x + 1, 0, z) : P(x, 0, z + 1), w = s * (0.2 + 0.05 * Math.sin(t * 2 + i)), len = bot.y - top.y + s * 0.5;
          const gr = g.createLinearGradient(0, top.y, 0, top.y + len); const off = (t * 0.6 + i * 0.3) % 1;
          gr.addColorStop(0, '#FFE08A'); gr.addColorStop(clamp(off * 0.6, 0, 1), '#FF9A2A'); gr.addColorStop(clamp(off * 0.6 + 0.2, 0, 1), '#FFC24A'); gr.addColorStop(1, '#E2521A');
          g.fillStyle = gr; g.beginPath(); g.moveTo(top.x - w, top.y); g.quadraticCurveTo(top.x - w * 0.6, top.y + len * 0.5, bot.x - w * 0.9, bot.y + s * 0.2); g.lineTo(bot.x + w * 0.9, bot.y + s * 0.2); g.quadraticCurveTo(top.x + w * 0.6, top.y + len * 0.5, top.x + w, top.y); g.fill();
          g.fillStyle = '#FF8A24'; g.beginPath(); g.ellipse(bot.x, bot.y + s * 0.3, w * 4.2, w * 1.3, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,230,140,.7)'; g.beginPath(); g.ellipse(bot.x - w * 0.8, bot.y + s * 0.2, w * 1.8, w * 0.4, 0, 0, 7); g.fill();
        });
        // the landing guide: a cyan wire L in the hole, pulsing
        const pa = 0.55 + 0.35 * Math.sin(t * 4);
        g.strokeStyle = 'rgba(110,235,255,' + pa + ')'; g.lineWidth = Math.max(1.5, s * 0.07);
        GAP.forEach(([x, z]) => { const y = LAY - 1, a = P(x, y + 1, z), b = P(x + 1, y + 1, z), c = P(x + 1, y + 1, z + 1), d = P(x, y + 1, z + 1); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.stroke(); });
        // the hook + the L piece, swaying a little, lowering and lifting
        const bob = 1.25 + 0.35 * Math.sin(t * 0.9), sw = 0.12 * Math.sin(t * 1.3), py = LAY + bob;
        const jt = P(HOOK.x + 0.5 + sw, MAST.h, HOOK.z + 0.5), hk = P(HOOK.x + 0.5 + sw, py + 1.25, HOOK.z + 0.5);
        g.fillStyle = '#3C3F4A'; g.fillRect(jt.x - s * 0.3, jt.y - s * 0.15, s * 0.6, s * 0.3);   // the trolley
        g.strokeStyle = '#D1D5DB'; g.lineWidth = Math.max(1, s * 0.05); g.beginPath(); g.moveTo(jt.x - s * 0.08, jt.y); g.lineTo(hk.x - s * 0.08, hk.y); g.moveTo(jt.x + s * 0.08, jt.y); g.lineTo(hk.x + s * 0.08, hk.y); g.stroke();
        g.fillStyle = '#F2C21B'; g.fillRect(hk.x - s * 0.28, hk.y - s * 0.12, s * 0.56, s * 0.26);
        GAP.slice().sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([x, z]) => cube(g, P, s, x + sw, py, z, '#E9573F', {crack: '#FFD27A'}));
        // a faint drop line from the piece to its spot
        g.setLineDash([s * 0.2, s * 0.2]); g.strokeStyle = 'rgba(110,235,255,.5)'; g.lineWidth = Math.max(1, s * 0.04); const l0 = P(1.5 + sw, py, 1.5), l1 = P(1.5, LAY, 1.5); g.beginPath(); g.moveTo(l0.x, l0.y); g.lineTo(l1.x, l1.y); g.stroke(); g.setLineDash([]);
        // the mast's red warning light + embers rising out of the cracks
        const m1 = P(MAST.x, MAST.h, MAST.z); if(Math.floor(t * 1.5) % 2 === 0){ g.fillStyle = 'rgba(255,60,48,.35)'; g.beginPath(); g.arc(m1.x, m1.y - s * 1.25, s * 0.4, 0, 7); g.fill(); g.fillStyle = '#FF3B30'; g.beginPath(); g.arc(m1.x, m1.y - s * 1.25, s * 0.14, 0, 7); g.fill(); }
        for(let i = 0; i < 14; i++){ const q = (t * 0.25 + i * 0.137) % 1, x = (i * 0.618 % 1) * W, y = H - q * (H - hz) * 0.9; sparkle(g, x + Math.sin(t + i) * s * 0.4, y, s * 0.18 * (1 - q), 0.8 * (1 - q), '#FFB347'); }
      },
      spots(W, H){ const k = clamp(Math.min(H, W * 1.15) / 560, 0.4, 0.95), y = H - 38 * k, X = f => clamp(W * f, 64 * k, W - 64 * k), W3 = W > H ? [0.5, 0.2, 0.8] : [0.5, 0.17, 0.83];
        return [{x: X(W3[0]), y, k}, {x: X(W3[1]), y: y - 4 * k, k: k * 0.95, from: -1}, {x: X(W3[2]), y: y - 4 * k, k: k * 0.95, from: 1, dir: -1}]; }
    };
    add('block-drop3d', D3); D3BD = D3;
  })();
  // 🎬 COVER block-drop3d END
  K.loaded('block-drop3d', 'bc-bd3d');
  // 🎬 COVER block-drop START — 🧱 Block Drop (🧱 bc-st2 story cover, 2026-12-18 — was a glass well on a neon grid): 🏗️ NIGHT SHIFT AT THE BUILDING SITE.
  // Story + origin (= the bd-story skin): the crane drops blocks into a new building's steel frame; fill a whole floor and it's done.
  // A starry night over the city, the frame of girders with rivets, a yellow tower crane whose cable lowers the L block, floodlights,
  // a hazard-striped fence on the dirt. The full floor flashes, clears ("FLOOR!"), the floors above drop down. Champions stand on the site.
  (function(){
    const COL = ['#3D8BFD', '#FFC21A', '#A855F7', '#22C55E', '#FF4D8D', '#FF8A3D'];
    const NC = 8, NR = 10;
    // the pile (bottom row = index 9); '.' empty, digit = colour. Row 9 has a gap at cols 5–6, row 8 at col 6 → the falling L fills both
    const PILE = { 6: '..1.....', 7: '.21..4..', 8: '0213.4.2', 9: '13024..5' };
    const PIECE = [[5, 9], [6, 9], [6, 8], [6, 7]];   // an L: (5,9) (6,9) (6,8) (6,7) — fills row 9
    const geo = (W, H) => { const wide = W > H, wh = H * (wide ? 0.66 : 0.48), cell = Math.min(wh / NR, W * (wide ? 0.4 : 0.7) / NC), ww = cell * NC, wx = W / 2 - ww / 2 + (wide ? W * 0.06 : 0), wy = H * (wide ? 0.16 : 0.26), gy = wy + cell * NR + cell * 0.25;
      return {wide, cell, ww, wx, wy, gy, at: (c, r) => ({x: wx + c * cell, y: wy + r * cell})}; };
    function sq(g, x, y, s, col, flash){
      g.fillStyle = flash ? '#FFFFFF' : col; g.fillRect(x + 1, y + 1, s - 2, s - 2);
      if(flash) return;
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 1, y + 1); g.lineTo(x + s - 1, y + 1); g.lineTo(x + s - s * 0.18, y + s * 0.18); g.lineTo(x + s * 0.18, y + s * 0.18); g.lineTo(x + s * 0.18, y + s - s * 0.18); g.lineTo(x + 1, y + s - 1); g.fill();
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(x + s - 1, y + s - 1); g.lineTo(x + s - 1, y + 1); g.lineTo(x + s - s * 0.18, y + s * 0.18); g.lineTo(x + s - s * 0.18, y + s - s * 0.18); g.lineTo(x + s * 0.18, y + s - s * 0.18); g.lineTo(x + 1, y + s - 1); g.fill();
    }
    add('block-drop', {
      still(g, W, H){ if(is3d()) return D3BD.still(g, W, H);
        const {cell, ww, wx, wy, gy} = geo(W, H), m = Math.min(W, H), wb = wy + cell * NR;
        let gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, '#0B1230'); gr.addColorStop(0.7, '#1A2A5A'); gr.addColorStop(1, '#3A3F7A'); g.fillStyle = gr; g.fillRect(0, 0, W, gy);
        const R = rng(11); for(let i = 0; i < 70; i++){ g.fillStyle = 'rgba(255,255,255,' + (0.3 + R() * 0.6) + ')'; g.beginPath(); g.arc(R() * W, R() * gy * 0.7, R() * 1.4 + 0.4, 0, 7); g.fill(); }
        // the city behind the site, windows lit
        for(let x = -10; x < W; ){ const w = 18 + R() * 34, h = gy * (0.1 + R() * 0.22); g.fillStyle = 'rgba(14,20,52,.9)'; g.fillRect(x, gy - h, w, h); g.fillStyle = 'rgba(255,214,90,.55)'; for(let y = gy - h + 6; y < gy - 6; y += 9) for(let wx2 = x + 4; wx2 < x + w - 4; wx2 += 8) if(R() > 0.6) g.fillRect(wx2, y, 3, 4); x += w + 4; }
        // the tower crane: lattice mast right of the frame, jib across the top, counterweight
        const mx = Math.min(W - m * 0.06, wx + ww + cell * 1.6), jy = wy - cell * 1.6, mw = cell * 0.55;
        g.strokeStyle = '#F2B705'; g.lineWidth = Math.max(1.5, cell * 0.06);
        g.strokeRect(mx - mw / 2, jy, mw, gy - jy); for(let y = jy; y < gy; y += mw){ g.beginPath(); g.moveTo(mx - mw / 2, y); g.lineTo(mx + mw / 2, y + mw); g.moveTo(mx + mw / 2, y); g.lineTo(mx - mw / 2, y + mw); g.stroke(); }
        const jl = Math.max(wx - cell * 0.5, m * 0.03); g.fillStyle = '#F2B705'; g.fillRect(jl, jy - cell * 0.18, mx + cell * 1.4 - jl, cell * 0.36);
        g.strokeStyle = '#8A6A00'; g.lineWidth = 1; for(let x = jl; x < mx + cell * 1.4; x += cell * 0.36){ g.beginPath(); g.moveTo(x, jy - cell * 0.18); g.lineTo(x + cell * 0.18, jy + cell * 0.18); g.stroke(); }
        g.fillStyle = '#555B66'; g.fillRect(mx + cell * 0.7, jy + cell * 0.18, cell * 0.7, cell * 0.6);
        g.fillStyle = '#2E3440'; g.fillRect(mx - mw * 0.7, jy - cell * 0.75, mw * 1.4, cell * 0.6); g.fillStyle = '#FFE58A'; g.fillRect(mx - mw * 0.45, jy - cell * 0.62, mw * 0.9, cell * 0.28);   // the driver's cab (lit)
        g.strokeStyle = '#F2B705'; g.lineWidth = Math.max(1, cell * 0.04); g.beginPath(); g.moveTo(mx, jy - cell * 0.75); g.lineTo(mx, jy - cell * 1.3); g.lineTo(jl, jy - cell * 0.18); g.moveTo(mx, jy - cell * 1.3); g.lineTo(mx + cell * 1.4, jy - cell * 0.18); g.stroke();
        g.fillStyle = '#FF3B30'; g.beginPath(); g.arc(mx, jy - cell * 1.35, cell * 0.1, 0, 7); g.fill();
        // the dirt site + floodlight cones
        g.fillStyle = '#3B2E2A'; g.fillRect(0, gy, W, H - gy); g.fillStyle = 'rgba(0,0,0,.2)'; for(let i = 0; i < 40; i++){ g.beginPath(); g.ellipse(R() * W, gy + R() * (H - gy), 2 + R() * 4, 1 + R() * 2, 0, 0, 7); g.fill(); }
        [wx - cell * 1.4, wx + ww + cell * 0.4].forEach((lx, i) => { if(lx < 4 || lx > W - 4) return; const ly = wy + cell * 2;
          const cone = g.createLinearGradient(lx, ly, lx, gy); cone.addColorStop(0, 'rgba(255,240,180,.28)'); cone.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = cone;
          g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (i ? -1 : 1) * cell * 4, gy + cell); g.lineTo(lx + (i ? -1 : 1) * cell * 0.6, gy + cell); g.fill();
          g.strokeStyle = '#6B7280'; g.lineWidth = Math.max(2, cell * 0.08); g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx, gy + cell * 0.2); g.stroke(); g.fillStyle = '#FFF4C2'; g.fillRect(lx - cell * 0.22, ly - cell * 0.15, cell * 0.44, cell * 0.25); });
        // the building's steel frame: dark inside, a girder for every floor, I-beam columns with rivets
        g.fillStyle = 'rgba(10,14,36,.75)'; g.fillRect(wx, wy, ww, cell * NR);
        g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 1; for(let c = 1; c < NC; c++){ g.beginPath(); g.moveTo(wx + c * cell, wy); g.lineTo(wx + c * cell, wb); g.stroke(); }
        g.fillStyle = 'rgba(193,68,40,.35)'; for(let r = 1; r < NR; r++) g.fillRect(wx, wy + r * cell - 1, ww, 2);
        const bw = Math.max(3, cell * 0.22); g.fillStyle = '#C14428';
        [wx - bw, wx + ww].forEach(x => { g.fillRect(x, wy - cell * 0.4, bw, cell * NR + cell * 0.4 + bw); g.fillStyle = '#FFD3A8'; for(let y = wy; y < wb; y += cell * 0.5){ g.beginPath(); g.arc(x + bw / 2, y, bw * 0.15, 0, 7); g.fill(); } g.fillStyle = '#C14428'; });
        g.fillRect(wx - bw, wb, ww + bw * 2, bw);
        // the hazard-striped fence in front
        const fy = gy + (H - gy) * 0.12, fh = Math.max(6, cell * 0.28); g.save(); g.beginPath(); g.rect(0, fy, W, fh); g.clip(); g.fillStyle = '#FFC21A'; g.fillRect(0, fy, W, fh);
        g.fillStyle = '#1A1A1A'; for(let x = -fh; x < W + fh; x += fh * 2){ g.beginPath(); g.moveTo(x, fy + fh); g.lineTo(x + fh, fy); g.lineTo(x + fh * 2, fy); g.lineTo(x + fh, fy + fh); g.fill(); } g.restore();
        g.fillStyle = '#9CA3AF'; for(let x = W * 0.05; x < W; x += W * 0.18) g.fillRect(x, fy - fh * 0.3, Math.max(2, fh * 0.25), fh * 2.2);
      },
      live(g, W, H, t){ if(is3d()) return D3BD.live(g, W, H, t);
        const {cell, ww, wx, wy, at} = geo(W, H);
        // 6 s loop: the L falls (step by step) → lands → row 9 flashes 3× → clears → rows above drop one row → pause
        const cyc = 6, ph = (t % cyc) / cyc, landT = 0.42, flashEnd = 0.6, dropEnd = 0.68;
        const steps = Math.min(7, Math.floor(ph / landT * 8)), off = 7 - steps;   // falls 7 rows in steps
        const cleared = ph >= flashEnd, dropQ = ph < flashEnd ? 0 : Math.min(1, (ph - flashEnd) / (dropEnd - flashEnd)), flash = ph >= landT && ph < flashEnd && Math.floor((ph - landT) / (flashEnd - landT) * 6) % 2 === 0;
        Object.keys(PILE).forEach(rs => { const r = +rs; PILE[rs].split('').forEach((ch, c) => { if(ch === '.') return; if(r === 9 && cleared) return; const p = at(c, r + (cleared && r < 9 ? dropQ : 0)); sq(g, p.x, p.y, cell, COL[+ch], r === 9 && flash); }); });
        { const top = PIECE.reduce((a, [c, r]) => Math.min(a, ph < landT ? r - off : 99), 99); if(ph < landT){ const p = at(6, top); g.strokeStyle = '#D1D5DB'; g.lineWidth = Math.max(1, cell * 0.05); g.beginPath(); g.moveTo(p.x + cell / 2, wy - cell * 1.6); g.lineTo(p.x + cell / 2, p.y - cell * 0.25); g.stroke(); g.fillStyle = '#F2B705'; g.fillRect(p.x + cell * 0.2, wy - cell * 1.5, cell * 0.6, cell * 0.2); g.strokeStyle = '#6B7280'; g.lineWidth = Math.max(1.5, cell * 0.07); g.beginPath(); g.arc(p.x + cell / 2, p.y - cell * 0.12, cell * 0.14, Math.PI * 1.1, Math.PI * 2.4); g.stroke(); } }
        PIECE.forEach(([c, r]) => { if(r === 9 && cleared) return; const rr = ph < landT ? r - off : r + (cleared && r < 9 ? dropQ : 0); if(rr < -0.5) return; const p = at(c, rr); sq(g, p.x, p.y, cell, COL[5], r === 9 && flash); });
        if(ph >= landT && ph < dropEnd + 0.08){ const q = (ph - landT) / (dropEnd + 0.08 - landT), y = wy + cell * 9.5; for(let i = 0; i < 10; i++) sparkle(g, wx + ww * (i + 0.5) / 10, y + Math.sin(i * 2 + t * 6) * cell * 0.5 * q, cell * 0.25 * (1 - q * 0.6), 1 - q);
          if(cleared){ g.save(); g.globalAlpha = 1 - (ph - flashEnd) / (dropEnd + 0.08 - flashEnd); g.font = '900 ' + Math.round(cell * 0.9) + 'px SPThai,Fredoka, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#FFE066'; g.strokeStyle = '#2A1E3A'; g.lineWidth = 4; g.strokeText('FLOOR!', wx + ww / 2, y - cell * 1.6); g.fillText('FLOOR!', wx + ww / 2, y - cell * 1.6); g.restore(); } }
      },
      spots(W, H){ if(is3d()) return D3BD.spots(W, H); const {gy} = geo(W, H), k = clamp(Math.min(H, W * 1.15) / 560, 0.4, 0.95), y = Math.min(H - 36 * k, gy + (H - gy) * 0.84);
        const W3 = W > H ? [0.5, 0.2, 0.8] : [0.5, 0.17, 0.83], X = f => clamp(W * f, 64 * k, W - 64 * k);
        return [{x: X(W3[0]), y, k}, {x: X(W3[1]), y: y - 4 * k, k: k * 0.95, from: -1}, {x: X(W3[2]), y: y - 4 * k, k: k * 0.95, from: 1, dir: -1}]; }
    });
  })();
  // 🎬 COVER block-drop END
  K.loaded('block-drop', 'bc-st2');
})(window.GameCovers && window.GameCovers._K);
