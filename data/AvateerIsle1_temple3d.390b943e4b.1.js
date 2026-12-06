
/* 🛕 Av3D.isle('temple', CARD) — the card the world asks (⭐ ONE BRAIN: G walks, talks, fights; this module only shapes ④ and gives the game its things)
   CARD.hole(mx, my, {L}) → true = no ground here (🌊 av-3d3g: the moat band, so the world's smooth ground has a round hole) · CARD.cells(cells, {L, LV}) → the islet's map cells before they are drawn (full + silhouette): terrace cells up to +0.6 · the moat band's causeway cells go (the deck mesh is the floor)
   CARD.build(ctx) → inst (full only) · ctx = {K, T, G, M, Bld, CH, L, I, S, LV, TX, TZ, grp, state(), lang(), say(t), hook(id), talk(id), marker(pid), busy(), walk(i, j), solid(mx, my, r),
     merge(objs, parent), hero(), heroAct(pose, fn), faceHero(mx, my), toScreen(mx, my, y), root}
   inst = {skip(kind) (the world's family card stays off: this module drew it) · hAt(mx, my) → floor y | null (terrace · stair · prang flights · naga stair · riddle steps) ·
     targets() → the ✋ things for the game's reach list (🔔 ring · 🐉 go down / 👀 look · 🪜 · 🛕 · 🙏 talk) · step(t, dt, env) · stale() (story state moved → rebuild) · dispose() · info()} */
AvWorld.data('il1.temple3d', function(){
if(!window.Av3D || !Av3D.isle) return;
const LVT = {water: -0.4, beach: -0.12, ground: 0, terrace: 0.6}, RISER = 0.2, TREAD = 0.4;
/* 📜 SETTING CARD (Build Guide §0) — lore ① ⑤ (walking temples "long ago") · ② ③ (the bells' song stopped, "has not rung in years") · ④ (Phaya Naga sleeps under the temple) · Islet Design Guide ④ (hushed · old · mysterious) */
const SETTING = {islet: 'temple', era: 'built ~600 years ago by the walking-temple people', quiet: 'still for years, since the gong cracked', climate: 'river · humid · shade on the north',
  stone: {age: 0.95}, wood: {age: 0.55}, bronze: {age: 0.8}};
const ringOf = L => (L.tiles || []).find(t => t.t === 'water' && t.ring);
let RIG = null;   /* 💡 the real lights: made ONCE, never removed (a light added / taken away = every shader rebuilds) — off while ④ is not built */

function cells(C, o){ const ring = ringOf(o.L); if(!ring) return; const [rx, ry, r0, r1] = ring.ring;
  for(const [k, c] of [...C]){ const [i, j] = k.split(',').map(Number), dR = Math.hypot(i + 0.5 - rx, j + 0.5 - ry);
    if(dR > r0 - 0.75 && dR < r1 + 0.35){ C.delete(k); continue; }   /* 🌊 the moat band = banks + causeway meshes */
    if(dR <= r0 - 0.75) C.set(k, {t: 'stone', y: LVT.terrace}); } }

/* 🌊 av-3d3g: the world's smooth ground asks where ④ has NO ground — the moat band (banks + causeway cover its rims) */
function hole(mx, my, o){ const ring = ringOf(o.L); if(!ring) return null; const [rx, ry, r0, r1] = ring.ring, dR = Math.hypot(mx - rx, my - ry); return dR > r0 - 0.75 && dR < r1 + 0.22; }

function build(ctx){ const {K, T, G, M, Bld, CH, L, I, S} = ctx, g = new T.Group(); g.name = 'temple3d';
const STATE = ctx.state(), NEGLECT = {asleep: 1, waking: 0.55, alive: 0.15}[STATE] || 1, GOLD_NOW = STATE === 'alive' ? '#FFD24A' : STATE === 'waking' ? '#E8B923' : '#B9974A';
const LV = LVT, SH = AvWorld.shapeOf(L), CX = SH.cx, CY = SH.cy, TX = x => (x - CX) * S, TZ = y => (y - CY) * S, FX = x => x / S + CX, FY = z => z / S + CY;   /* ④'s own frame (the old view's) → g sits at the islet centre */
g.position.set(ctx.TX(CX), 0, ctx.TZ(CY)); ctx.grp.add(g);
const grass = (x, y) => AvWorld.dOf(L, x, y) < (L.beach || 0.94), WATER = (L.tiles || []).filter(t => t.t === 'water'), wet = (i, j) => WATER.some(t => AvWorld.tileHit(t, i, j, i + 0.5, j + 0.5));
const segD = (px, py, [ax, ay], [bx, by]) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
const pathD = (x, y) => Math.min(9, ...(L.paths || []).flatMap(p => p.slice(1).map((b, k) => segD(x, y, p[k], b))));
const ring = ringOf(L), RMAX = Math.max(...Array.from(SH.R)) * S;
let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, mk = fn => { const b = new Bld(); fn(b); return b.mesh(); }, add = o => { g.add(o); return o; };
/* 🍃 WEATHERING KIT — every amount = material age × neglect; seeded per prop (never changes between visits) */
function wx(b, sd0, mat){ let sd = sd0 * 9301 + 49297; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, age = (SETTING[mat || 'stone'] || SETTING.stone).age, kM = age * (0.45 + 0.55 * NEGLECT), kV = age * NEGLECT;
  const MOSS = ['#6FA04A', '#5E9440', '#7FAF52'], LEAF = ['#3F8A3E', '#4E9A45', '#2F7A3A'];
  return {r, kM, kV,
    moss(x, y, z, w, d, k = 1){ const n = Math.round(w * d * 5 * kM * k); for(let i = 0; i < n; i++){ const nz = r() < 0.65 ? -1 : 1; b.add(G.ico1, MOSS[i % 3], M(x + (r() - 0.5) * w, y + 0.015, z + nz * r() * d / 2, 0, r() * 6, 0, 0.14 + r() * 0.2, 0.05 + r() * 0.04, 0.12 + r() * 0.18)); } },
    vine(x, yTop, z, len, face = 0, k = 1){ const Ln = len * kV * k * (0.6 + r() * 0.5); if(Ln < 0.15) return; const n = Math.ceil(Ln / 0.16), fx = Math.sin(face), fz = Math.cos(face);
      for(let i = 0; i < n; i++){ const y = yTop - i * 0.16, sw = Math.sin(i * 1.7 + sd0) * 0.08; b.add(G.cyl6, '#4A6B2E', M(x + fx * 0.03 + sw, y - 0.08, z + fz * 0.03, 0, 0, 0, 0.04, 0.17, 0.04));
        b.add(G.cone4, LEAF[i % 3], M(x + fx * 0.06 + sw + (i % 2 ? 0.07 : -0.07), y - 0.05, z + fz * 0.06, Math.PI / 2 * fz, 0, (i % 2 ? -1 : 1) * 0.9, 0.2, 0.24, 0.05)); }
      b.add(G.ico1, LEAF[0], M(x + fx * 0.05, yTop + 0.02, z + fz * 0.05, 0, 0, 0, 0.22, 0.1, 0.18)); },
    chips(x, z, rad, k = 1, cols){ const n = Math.round(4 * age * k); for(let i = 0; i < n; i++){ const a = r() * 6.28, d = rad + r() * 0.5, s = 0.12 + r() * 0.16;
      b.add(G.box, (cols || ['#D8CDB6', '#C4B89E', '#B8AB90'])[i % 3], M(x + Math.cos(a) * d, s * 0.35, z + Math.sin(a) * d, r() * 0.6, r() * 6, r() * 0.6, s * 1.3, s * 0.7, s), 0.03); } },
    crack(x, y, z, h, face = 0){ if(age < 0.5) return; b.add(G.box, '#6E6354', M(x, y, z, 0, face, 0.25 + r() * 0.3, 0.025, h, 0.02)); b.add(G.box, '#6E6354', M(x + 0.04, y - h * 0.4, z, 0, face, -0.4, 0.02, h * 0.45, 0.02)); },
    tuft(x, y, z){ if(r() > kM + 0.15) return; for(let i = 0; i < 3; i++) b.add(G.cone4, i ? '#7DC45A' : '#5FAE48', M(x + (r() - 0.5) * 0.1, y + 0.05, z + (r() - 0.5) * 0.1, (r() - 0.5) * 0.5, r() * 6, (r() - 0.5) * 0.5, 0.05, 0.14, 0.03)); },
    litter(x, y, z, w, d){ const n = Math.round(w * d * 3 * NEGLECT); for(let i = 0; i < n; i++) b.add(G.box, ['#C9A24A', '#B07A3A', '#9C8A3E'][i % 3], M(x + (r() - 0.5) * w, y + 0.012, z + (r() - 0.5) * d, 0, r() * 6, 0, 0.12, 0.01, 0.07)); },
    garland(x0, x1, y, z){ if(STATE !== 'alive') return; const n = 9; for(let i = 0; i <= n; i++){ const t = i / n, sag = Math.sin(t * Math.PI) * 0.22; b.add(G.ico1, i % 2 ? '#FF9F1C' : '#FFD23F', M(x0 + (x1 - x0) * t, y - sag, z, 0, 0, 0, 0.16)); } }}; }

/* ---------- 🌊 moat (sunk 0.4 m) · stone banks · raised temple terrace · causeway + stair (📐 Build Guide §3–§5) ---------- */
let water = null; const FOAM = [], RW = {};
if(ring){ const [rx, ry, r0, r1] = ring.ring, cx = TX(rx), cz = TZ(ry), R0 = r0 * S, R1 = r1 * S, cwW = ring.gap ? (ring.gap[1] - ring.gap[0]) * S : 1.6, cwX = ring.gap ? TX((ring.gap[0] + ring.gap[1]) / 2) : cx;
  Object.assign(RW, {cx, cz, R0, R1, cwW, cwX, stair0: cz - R0 - 3 * TREAD});
  const onCw = x => Math.abs(x - cwX) < cwW / 2;
  const ringGeo = (a, b, y) => { const gg = new T.RingGeometry(a, b, 64, 1); gg.rotateX(-Math.PI / 2); gg.translate(cx, y, cz); return gg; };
  water = add(new Bld().add(ringGeo(R0 - 0.1, R1 + 0.1, LV.water - 0.01), '#62D2E6').add(ringGeo(R0 + 0.55, R1 - 0.55, LV.water), '#2FA9CF').mesh(null, false));   /* shallow edge · deep middle */
  add(new Bld().add(new T.CylinderGeometry(R1 + 0.3, R1 + 0.3, 0.3, 48), '#2A86A8', M(cx, LV.water - 0.2, cz)).mesh(null, false));
  for(const [r, k] of [[R0 + 0.06, 0], [R1 - 0.06, 1]]){ const f = add(new Bld().add(ringGeo(r - 0.07, r + 0.07, LV.water + 0.012), '#F2FBFF').mesh(null, false)); f.userData.k = k; FOAM.push(f); }   /* 🫧 foam where water meets stone */
  const tz = new Bld().add(new T.CylinderGeometry(R0, R0 + 0.12, 1.3, 40), '#CFC2A3', M(cx, LV.terrace - 0.65, cz)).add(new T.CylinderGeometry(R0 + 0.08, R0 + 0.08, 0.1, 40), '#EDE3CC', M(cx, LV.terrace - 0.04, cz));
  tz.add(new T.CylinderGeometry(R0 + 0.125, R0 + 0.125, 0.16, 40, 1, true), '#7E8A5E', M(cx, LV.water + 0.12, cz));   /* 🟫 waterline stain */
  { const W = wx(tz, 71); for(let k = 0; k < 40; k++){ const a = k / 40 * 6.28, d = R0 - 0.2 - W.r() * 3.6; W.tuft(cx + Math.cos(a) * d, LV.terrace, cz + Math.sin(a) * d); }
    W.litter(cx, LV.terrace, cz, R0 * 1.3, R0 * 1.3); for(let k = 0; k < 14; k++){ const a = k / 14 * 6.28 + 0.2; if(Math.abs(Math.sin(a) + 1) < 0.25) continue; W.vine(cx + Math.cos(a) * (R0 + 0.1), LV.terrace - 0.02, cz + Math.sin(a) * (R0 + 0.1), 0.9, -a + Math.PI / 2); W.moss(cx + Math.cos(a) * (R0 - 0.1), LV.terrace - 0.03, cz + Math.sin(a) * (R0 - 0.1), 0.5, 0.3, 1.5); } }
  add(tz.mesh());
  const bank = new Bld(), N = 56; for(let k = 0; k < N; k++){ const a = k / N * Math.PI * 2, x = cx + Math.cos(a) * (R1 + 0.18), z = cz + Math.sin(a) * (R1 + 0.18); if(onCw(x) && z < cz) continue;
    bank.add(G.box, k % 2 ? '#C9BC9C' : '#BBAE8E', M(x, (LV.water - 0.3 + 0.04) / 2, z, 0, -a, 0, 0.42, 0.04 - (LV.water - 0.3), 2 * Math.PI * (R1 + 0.18) / N + 0.02), 0.03); }
  { const W = wx(bank, 83); for(let k = 0; k < N; k += 2){ const a = k / N * Math.PI * 2, x = cx + Math.cos(a) * (R1 + 0.18), z = cz + Math.sin(a) * (R1 + 0.18); if(onCw(x) && z < cz) continue;
      bank.add(G.box, '#7E8A5E', M(x - Math.cos(a) * 0.215, LV.water + 0.1, z - Math.sin(a) * 0.215, 0, -a, 0, 0.01, 0.14, 2 * Math.PI * (R1 + 0.18) / N)); if(k % 6 === 0) W.moss(x, 0.04, z, 0.42, 0.5, 2); if(k % 8 === 2) W.vine(x - Math.cos(a) * 0.22, 0.02, z - Math.sin(a) * 0.22, 0.5, -a - Math.PI / 2); } }
  add(bank.mesh());
  const z0 = cz - R1 - 0.45, z1 = RW.stair0, cw = new Bld(); cw.add(G.box, '#DCCFB1', M(cwX, (LV.water - 0.3) / 2, (z0 + z1) / 2, 0, 0, 0, cwW, -(LV.water - 0.3), z1 - z0));
  cw.add(G.box, '#EFE6D2', M(cwX, -0.02, (z0 + z1) / 2, 0, 0, 0, cwW - 0.1, 0.04, z1 - z0));
  for(const sx of [-1, 1]){ cw.add(G.box, '#CFC2A3', M(cwX + sx * (cwW / 2 - 0.08), 0.15, (z0 + z1) / 2, 0, 0, 0, 0.16, 0.3, z1 - z0), 0.02); for(const zz of [z0 + 0.1, z1 - 0.1]) cw.add(G.box, '#E9DFC6', M(cwX + sx * (cwW / 2 - 0.08), 0.25, zz, 0, 0, 0, 0.24, 0.5, 0.24)); }
  for(let k = 0; k < 3; k++){ const top = (k + 1) * RISER, zz = z1 + k * TREAD; cw.add(G.box, k % 2 ? '#E7DCC2' : '#DDD1B5', M(cwX, (top + LV.water - 0.3) / 2, zz + (cz - R0 + 0.3 - zz) / 2, 0, 0, 0, cwW, top - (LV.water - 0.3), cz - R0 + 0.3 - zz)); }
  { const W = wx(cw, 97); W.litter(cwX, 0.02, (z0 + z1) / 2, cwW * 0.8, z1 - z0); for(let k = 0; k < 8; k++) W.tuft(cwX + (W.r() - 0.5) * (cwW - 0.4), 0.02, z0 + W.r() * (z1 - z0)); W.moss(cwX, 0.3, (z0 + z1) / 2, cwW, z1 - z0, 0.25); }
  add(cw.mesh()); }
/* 🦶 floors (Build Guide §2b): terrace · causeway stair treads · + prop floors (prang flights · naga stair + dais · riddle steps), each a box in its prop's own space */
const FLOORS = [];   /* {x, z, ry, y0, boxes: [[x0, x1, z0, z1, y]]} */
function hLocal(x, z){ let y = null;
  if(RW.R0 != null){ const d = Math.hypot(x - RW.cx, z - RW.cz); if(d <= RW.R0 + 0.05) y = LV.terrace;
    else if(Math.abs(x - RW.cwX) < RW.cwW / 2 && z >= RW.stair0 && z <= RW.cz) y = (Math.min(2, Math.floor((z - RW.stair0) / TREAD)) + 1) * RISER;
    else if(Math.abs(x - RW.cwX) < RW.cwW / 2 + 0.2 && z < RW.cz && d < RW.R1 + 0.5) y = 0; }
  for(const F of FLOORS){ const dx = x - F.x, dz = z - F.z, c = Math.cos(F.ry), s = Math.sin(F.ry), lx = dx * c - dz * s, lz = dx * s + dz * c;
    for(const [x0, x1, za, zb, yy] of F.boxes) if(lx >= x0 && lx <= x1 && lz >= za && lz <= zb) y = Math.max(y == null ? 0 : y, F.y0 + yy); }
  return y; }

/* ---------- 🛕 the shell's named props → code shapes (Build Guide §5 scale) ---------- */
const OLD = STATE === 'alive' ? ['#F4EDDD', '#E6DCC6', '#D3C8AE'] : STATE === 'waking' ? ['#ECE4D3', '#DCD1BA', '#C8BCA2'] : ['#E2D9C4', '#CFC3AA', '#B9AC90'], GOLD = '#E8B923', RED = '#C2452E', MOSS = '#7DAE5A';
const SHAPES = {
  prang: () => mk(b => { [[0, 3.4, 0.5], [0.5, 2.9, 0.45], [0.95, 2.4, 0.4]].forEach(([y, w, h], i) => b.add(G.box, OLD[i % 2], M(0, y + h / 2, 0, 0, 0, 0, w, h, w), 0.02));
    for(const [sx, sz, ry] of [[0, 1, 0], [0, -1, 0], [1, 0, Math.PI / 2], [-1, 0, Math.PI / 2]]){
      for(let s = 0; s < 3; s++){ const d = 1.7 + (2 - s) * 0.3 + 0.15, hh = (s + 1) * 0.5 / 3; b.add(G.box, OLD[s % 2], M(sx * d, hh / 2, sz * d, 0, ry, 0, 0.95, hh, 0.3), 0.02); }
      for(const c of [-1, 1]){ const ox = sz ? c * 0.56 : 0, oz = sx ? c * 0.56 : 0; b.add(G.box, OLD[2], M(sx * 2.15 + ox, 0.3, sz * 2.15 + oz, 0, ry, 0, 0.16, 0.6, 0.9), 0.02); }
      b.add(G.box, OLD[0], M(sx * 1.08, 1.85, sz * 1.08, 0, ry, 0, 0.75, 0.9, 0.3)); b.add(G.prism, OLD[1], M(sx * 1.08, 2.3, sz * 1.08, 0, ry, 0, 0.9, 0.5, 0.32)); b.add(G.box, '#5B4A3A', M(sx * 1.23, 1.75, sz * 1.23, 0, ry, 0, 0.36, 0.6, 0.04)); }
    b.add(G.cyl8, OLD[0], M(0, 2.05, 0, 0, 0, 0, 1.9, 1.0, 1.9), 0.02);
    for(let t = 0; t < 6; t++){ const w = 1.75 - t * 0.27, y = 2.6 + t * 0.52; b.add(G.cyl8, OLD[t % 2], M(0, y, 0, 0, t * 0.2, 0, w, 0.5, w), 0.03); if(t % 2 === 0) b.add(G.ico1, MOSS, M(w * 0.42, y - 0.1, w * 0.25, 0, 0, 0, 0.34, 0.18, 0.3)); }
    b.add(G.cone6, OLD[0], M(0, 6.0, 0, 0, 0, 0, 0.6, 0.8, 0.6)); b.add(G.cyl6, GOLD_NOW, M(0, 6.55, 0, 0, 0, 0, 0.07, 0.55, 0.07)); b.add(G.cone4, GOLD_NOW, M(0, 6.9, 0, 0, 0, 0, 0.14, 0.3, 0.14));
    const W = wx(b, 11); W.moss(0, 0.5, 0, 3.3, 3.3, 0.7); W.moss(0, 0.95, 0, 2.8, 2.8, 0.8); W.moss(0, 1.35, 0, 2.3, 2.3, 0.9);
    for(const [x, z, f, y, l] of [[-0.25, -1.24, Math.PI, 2.3, 1.0], [0.3, -1.24, Math.PI, 2.2, 0.8], [-1.24, 0.25, -Math.PI / 2, 2.3, 0.9], [-1.0, -1.71, Math.PI, 0.95, 0.6], [1.71, -0.8, Math.PI / 2, 0.95, 0.55], [0.6, 1.71, 0, 0.95, 0.5]]) W.vine(x, y, z, l, f);
    W.crack(1.71, 0.25, 0.4, 0.35, Math.PI / 2); W.crack(-0.5, 0.7, -1.46, 0.3, 0); W.crack(0.3, 3.3, -0.62, 0.4, 0); W.chips(0, 0, 2.7, 1.4);
    for(let k = 0; k < 10; k++){ const a = k * 0.63; W.tuft(Math.cos(a) * 1.72, 0, Math.sin(a) * 1.72); } }),
  il1_bellframe: () => { const PAINT = STATE === 'alive' ? ['#C2452E', '#E07A3A'] : STATE === 'waking' ? ['#A9584A', '#C98A5E'] : ['#94604F', '#B08A6C'];
    const o = new T.Group(); o.add(mk(b => { for(const x of [-0.8, 0.8]) b.add(G.box, PAINT[0], M(x, 1.1, 0, 0, 0, 0, 0.18, 2.2, 0.18)); b.add(G.box, '#3B2A20', M(0, 0.06, 0, 0, 0, 0, 2.2, 0.12, 1.0));
    b.add(G.prism, PAINT[1], M(0, 2.25, 0, 0, 0, 0, 2.4, 0.7, 1.1)); b.add(G.box, GOLD_NOW, M(0, 2.24, 0, 0, 0, 0, 2.5, 0.08, 1.15)); b.add(G.box, '#5B3A22', M(0, 2.02, 0, 0, 0, 0, 1.7, 0.12, 0.14));
    const W = wx(b, 23, 'wood'); W.vine(-0.8, 2.0, 0.1, 1.7, 0); W.vine(0.8, 1.6, -0.1, 1.2, Math.PI); W.moss(0, 0.12, 0, 2.0, 0.9, 0.6); W.garland(-0.75, 0.75, 1.95, 0.16); }));
    const piv = new T.Group(); piv.position.y = 2.0; piv.add(mk(b => { b.add(G.cyl6, '#8A6A20', M(0, -0.1, 0, 0, 0, 0, 0.06, 0.22, 0.06)); b.add(G.cone6, STATE === 'alive' ? '#E3B53C' : '#8E8A5A', M(0, -0.5, 0, 0, 0, 0, 0.75, 0.7, 0.75), 0.03);
      b.add(G.cyl8, '#9C7E3A', M(0, -0.85, 0, 0, 0, 0, 0.78, 0.08, 0.78)); })); o.add(piv); o.userData.bell = piv; return o; },
  il1_nagastair: () => mk(b => { for(let s = 0; s < 5; s++) b.add(G.box, OLD[s % 2], M(0, (s + 1) * 0.1, -s * 0.42, 0, 0, 0, 1.6, (s + 1) * 0.2, 0.45), 0.02);
    b.add(G.box, OLD[1], M(0, 0.5, -2.75, 0, 0, 0, 2.6, 1.0, 1.4), 0.02); b.add(G.box, OLD[0], M(0, 1.02, -2.75, 0, 0, 0, 2.7, 0.06, 1.5));
    for(const sx of [-1, 1]){ for(let k = 0; k < 7; k++){ const t = k / 6; b.add(G.ico1, k % 2 ? '#3FA36B' : '#2E8B57', M(sx * 1.0, 0.35 + t * 0.95, 0.6 - t * 2.3, 0, 0, 0, 0.42, 0.36, 0.5)); }
      b.add(G.ico1, '#2E8B57', M(sx * 1.0, 1.75, -2.0, 0, 0, 0, 0.6, 0.55, 0.62)); for(let f = 0; f < 5; f++) b.add(G.cone4, f % 2 ? GOLD : '#3FA36B', M(sx * (1.0 + (f - 2) * 0.16), 2.25 - Math.abs(f - 2) * 0.12, -2.12, 0, 0, sx * (f - 2) * 0.25, 0.16, 0.6, 0.12));
      b.add(G.ico0, STATE === 'asleep' ? '#8A7A50' : '#FFE680', M(sx * 1.18, 1.85, -1.75, 0, 0, 0, 0.12)); b.add(G.ico0, STATE === 'asleep' ? '#8A7A50' : '#FFE680', M(sx * 0.82, 1.85, -1.75, 0, 0, 0, 0.12)); }
    const W = wx(b, 61); W.moss(0, 1.0, -2.75, 2.6, 1.4, 1.2); for(let s = 0; s < 5; s++) W.moss(0, (s + 1) * 0.2, -s * 0.42, 1.6, 0.42, 0.8); W.vine(-1.3, 1.0, -2.05, 0.9, 0); W.vine(1.3, 1.0, -2.05, 0.8, 0); W.chips(0, -1.2, 1.9, 0.8); }),
  il1_leafspiral: () => mk(b => { for(let k = 0; k < 16; k++){ const a = k * 0.7, r = 0.25 + k * 0.11; b.add(G.cone4, k % 3 ? '#5DBB63' : '#E3C45A', M(Math.cos(a) * r, 0.04, Math.sin(a) * r, Math.PI / 2, -a, 0, 0.36, 0.5, 0.06)); } }),
  stairs: () => mk(b => { for(let s = 0; s < 3; s++) b.add(G.box, OLD[(s + 1) % 3], M(0, (s + 1) * 0.1, -0.9 + s * 0.4, 0, 0, 0, 1.3, (s + 1) * 0.2, 0.4), 0.03);
    b.add(G.box, OLD[1], M(0, 0.3, 0.9, 0, 0, 0, 1.9, 0.6, 1.6), 0.03); b.add(G.box, OLD[0], M(0, 0.62, 0.9, 0, 0, 0, 2.0, 0.06, 1.7));
    b.add(G.cyl8, OLD[0], M(-0.6, 1.05, 1.3, 0, 0, 0, 0.26, 0.8, 0.26), 0.04); b.add(G.cyl8, OLD[2], M(0.6, 0.85, 1.3, 0.2, 0, 0.1, 0.26, 0.4, 0.26), 0.05); b.add(G.ico1, MOSS, M(0.55, 0.68, 0.4, 0, 0, 0, 0.45, 0.16, 0.35)); const W = wx(b, 53); W.moss(0, 0.62, 0.9, 1.9, 1.6); W.vine(-0.6, 1.45, 1.17, 1.2, Math.PI); W.chips(0, 0.9, 1.1, 1.2); W.litter(0, 0.62, 0.9, 1.8, 1.4); for(let k = 0; k < 3; k++) W.tuft(-0.5 + k * 0.5, (k + 1) * 0.2, -0.7 + k * 0.4); }),
  shrine: () => mk(b => { b.add(G.box, OLD[1], M(0, 0.15, 0, 0, 0, 0, 2.2, 0.3, 2.0), 0.03);
    [[-0.85, -0.75, 1.6], [0.85, -0.75, 1.6], [-0.85, 0.75, 1.6], [0.85, 0.75, 0.7]].forEach(([x, z, h]) => b.add(G.cyl8, OLD[0], M(x, 0.3 + h / 2, z, 0, 0, 0, 0.22, h, 0.22), 0.04));
    b.add(G.prism, '#B5452E', M(0, 2.05, -0.1, 0.12, 0, -0.18, 2.3, 0.7, 1.7), 0.02); b.add(G.box, '#8E9A8A', M(0.6, 0.38, 0.75, 0.4, 0.3, 0.9, 0.24, 0.7, 0.22));
    b.add(G.box, GOLD, M(0, 0.55, -0.2, 0, 0, 0, 0.32, 0.5, 0.22)); b.add(G.ico1, GOLD, M(0, 0.9, -0.2, 0, 0, 0, 0.24)); b.add(G.ico1, MOSS, M(-0.6, 0.4, 0.5, 0, 0, 0, 0.5, 0.25, 0.4)); const W = wx(b, 37); W.vine(-0.85, 1.9, -0.75, 1.5, Math.PI); W.vine(0.85, 1.9, -0.75, 1.4, Math.PI); W.vine(-0.85, 1.9, 0.75, 1.0, 0); W.moss(0, 0.3, 0, 2.1, 1.9); W.moss(0, 2.35, -0.1, 1.6, 1.0, 0.5); W.chips(0, 0, 1.3, 1.2); W.litter(0, 0.3, 0, 1.8, 1.6); W.garland(-0.85, 0.85, 1.85, 0.76); }),
  gate: () => mk(b => { for(const x of [-1.1, 1.1]){ b.add(G.box, OLD[2], M(x, 0.1, 0, 0, 0, 0, 0.6, 0.2, 0.6)); b.add(G.box, OLD[0], M(x, 1.1, 0, 0, 0, 0, 0.42, 2.2, 0.42)); b.add(G.cone4, OLD[1], M(x, 2.45, 0, 0, Math.PI / 4, 0, 0.5, 0.5, 0.5)); b.add(G.ico1, GOLD, M(x, 2.75, 0, 0, 0, 0, 0.14)); }
    b.add(G.box, STATE === 'asleep' ? '#9E4A36' : RED, M(0, 2.0, 0, 0, 0, 0, 2.6, 0.24, 0.3)); b.add(G.prism, STATE === 'asleep' ? '#B8714A' : '#E07A3A', M(0, 2.12, 0, 0, Math.PI / 2, 0, 0.5, 0.36, 2.9)); const W = wx(b, 41); W.vine(-1.1, 2.0, 0.22, 1.9, 0); W.vine(1.1, 1.7, -0.22, 1.3, Math.PI); W.moss(-1.1, 0.2, 0, 0.6, 0.6, 1.5); W.moss(1.1, 0.2, 0, 0.6, 0.6, 1.5); W.chips(0, 0, 1.5, 0.6); W.garland(-1.0, 1.0, 1.82, 0.17); }),
  il1_ferrydock: () => mk(b => { for(let k = 0; k < 4; k++) b.add(G.box, k % 2 ? '#B07A45' : '#9C6A3A', M(-k * 0.5, 0.02, 0, 0, 0, 0, 0.46, 0.1, 1.5), 0.02);
    for(const [x, z] of [[-1.6, -0.7], [-1.6, 0.7], [0, -0.7], [0, 0.7]]) b.add(G.cyl6, '#7A5232', M(x, -0.1, z, 0, 0, 0, 0.16, 0.7, 0.16)); }),
  il1_ferrypost: () => mk(b => { b.add(G.cyl6, '#8A5A32', M(0, 0.8, 0, 0, 0, 0, 0.16, 1.6, 0.16)); b.add(G.box, '#5B3A22', M(0.22, 1.55, 0, 0, 0, 0, 0.5, 0.08, 0.08));
    b.add(G.cyl6, RED, M(0.4, 1.3, 0, 0, 0, 0, 0.24, 0.34, 0.24)); b.add(G.ico1, '#FFD86B', M(0.4, 1.3, 0, 0, 0, 0, 0.18)); })};
/* turn (look approved in av-3d0p) · solid = [local x, local z, r] (gate: 2 pillars, walk between) · floor = the walkable tops in the prop's own space */
const TURN = {gate: Math.PI / 2, il1_bellframe: 0.3, il1_nagastair: Math.PI, stairs: -Math.PI / 2, shrine: 0.4};
const SOLID_OF = {prang: [[0, 0, 1.75]], il1_bellframe: [[-0.8, 0, 0.3], [0.8, 0, 0.3]], il1_nagastair: [[-1, -1, 0.6], [1, -1, 0.6], [-1, -2, 0.6], [1, -2, 0.6]], stairs: [[0, 0.9, 1.0]],
  shrine: [[0, 0, 1.25]], gate: [[-1.1, 0, 0.35], [1.1, 0, 0.35]], il1_ferrypost: [[0, 0, 0.22]]};
const FLOOR_OF = {
  prang: (() => { const out = []; for(let s = 0; s < 3; s++){ const d = 1.7 + (2 - s) * 0.3 + 0.15, y = (s + 1) * 0.5 / 3; out.push([-0.48, 0.48, d - 0.15, d + 0.15, y], [-0.48, 0.48, -d - 0.15, -d + 0.15, y], [d - 0.15, d + 0.15, -0.48, 0.48, y], [-d - 0.15, -d + 0.15, -0.48, 0.48, y]); } return out; })(),
  il1_nagastair: [0, 1, 2, 3, 4].map(s => [-0.8, 0.8, -s * 0.42 - 0.225, -s * 0.42 + 0.225, (s + 1) * 0.2]).concat([[-1.35, 1.35, -3.5, -2.0, 1.05]]),
  stairs: [0, 1, 2].map(s => [-0.65, 0.65, -0.9 + s * 0.4 - 0.2, -0.9 + s * 0.4 + 0.2, (s + 1) * 0.2]).concat([[-1.0, 1.0, 0.05, 1.75, 0.65]])};
const PROPS = {}, AT = {}, mine = (I.props || []).filter(r => AvWorld.dOf(L, r[1] + 0.5, r[2] + 0.5) < 1.05 && SHAPES[r[0]]), SOLID = [];
for(const [kind, x, y, op] of mine){ const o = SHAPES[kind](); let px = TX(x + 0.5), pz = TZ(y + 0.5); const ry = TURN[kind] || 0;
  if(ring && Math.hypot(x + 0.5 - ring.ring[0], y + 0.5 - ring.ring[1]) < 1.5){ px = TX(ring.ring[0]); pz = TZ(ring.ring[1]); }   /* 📐 Guide §5: a landmark on a court snaps to the court's centre */
  const y0 = hLocal(px, pz) || 0; o.position.set(px, y0, pz); o.rotation.y = ry; add(o); const id = (op && op.id) || kind; PROPS[id] = o; AT[id] = {x: FX(px), y: FY(pz)};
  if(FLOOR_OF[kind]) FLOORS.push({x: px, z: pz, ry, y0, boxes: FLOOR_OF[kind]});
  (SOLID_OF[kind] || []).forEach(([lx, lz, r]) => SOLID.push([px + lx * Math.cos(ry) + lz * Math.sin(ry), pz - lx * Math.sin(ry) + lz * Math.cos(ry), r])); }
const DRAWN = new Set(mine.map(r => r[0]));

/* ---------- 🌙 NIGHT LIGHTS (Guide §8 + §9) — stone lanterns (lit by story state) · fireflies · the naga's deep glow + fireballs. ONE Points layer each, additive ---------- */
const NL = {lamps: [], cores: []};
{ const lan = new Bld(), spots = [];   /* [x, y, z, litFrom] litFrom: 0 asleep (always) · 1 waking · 2 alive */
  if(RW.R0){ const zA = RW.cz - RW.R1 - 0.45, zB = RW.stair0; for(const sx of [-1, 1]) for(const zz of [zA, zB]) spots.push([RW.cwX + sx * (RW.cwW / 2 + 0.25), 0, zz, 1]);
    for(let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2 + Math.PI / 8; spots.push([RW.cx + Math.cos(a) * (RW.R0 - 0.35), LV.terrace, RW.cz + Math.sin(a) * (RW.R0 - 0.35), 2]); } }
  for(const [x, y, z] of spots){ lan.add(G.box, '#CFC3A8', M(x, y + 0.08, z, 0, 0, 0, 0.3, 0.16, 0.3), 0.02).add(G.cyl6, '#D8CDB6', M(x, y + 0.42, z, 0, 0, 0, 0.12, 0.55, 0.12)).add(G.box, '#BFB295', M(x, y + 0.78, z, 0, 0.785, 0, 0.32, 0.22, 0.32), 0.02).add(G.cone4, '#B8AB90', M(x, y + 0.98, z, 0, 0.785, 0, 0.42, 0.2, 0.42)); }
  if(spots.length) add(lan.mesh());
  NL.lamps = spots.map(([x, y, z, lf]) => ({x, y: y + 0.78, z, lf}));
  spots.forEach(([x, , z]) => SOLID.push([x, z, 0.2]));
  const coreGeo = new Bld().add(G.box, '#FFC860', M(0, 0, 0, 0, 0, 0, 0.34, 0.12, 0.34)).geo(), cm = new T.MeshBasicMaterial({color: 0xFFC860});
  NL.cores = NL.lamps.map(Lp => { const m = new T.Mesh(coreGeo, cm); m.position.set(Lp.x, Lp.y, Lp.z); m.visible = false; add(m); return m; }); }
const GLOWTEX = (K.radialTex || (() => null))([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]);
function glowLayer(n, size){ const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); gg.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(0), 3));
  const m = new T.PointsMaterial({size, map: GLOWTEX, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true}); const pts = new T.Points(gg, m); pts.frustumCulled = false; pts.renderOrder = 5; add(pts); return pts; }
/* 🕯️ LIGHT MATERIAL (Guide §9a): candela = lumens / 4π × shade · range = where the floor gets < 0.05 lux (2…8 m) · floor pool + halo grow with the same number */
const SOURCES = {candle: {lm: 12, col: 0xFF8A2A, flick: 0.10}, oil: {lm: 40, col: 0xFF9A3C, flick: 0.12}, torch: {lm: 150, col: 0xFF7A22, flick: 0.28}, naga: {lm: 60, col: 0x3FF2E0, flick: 0}};
const SHADES = {stone: 0.35, paper: 0.6, glass: 0.85, open: 1, water: 0.5};
function lampOf(src, shade){ const S0 = SOURCES[src], cd = S0.lm / (4 * Math.PI) * SHADES[shade], range = Math.max(2, Math.min(8, Math.sqrt(cd / 0.05)));
  return {src, shade, col: S0.col, flick: S0.flick, cd, range, pool: range * 0.55, poolA: Math.min(0.55, cd / 0.78 / 0.78 * 0.25), halo: 0.6 + Math.sqrt(S0.lm * SHADES[shade]) * 0.28}; }
const LAMP_TYPES = {lantern: lampOf('oil', 'stone'), naga: lampOf('naga', 'water')}, LAN = LAMP_TYPES.lantern;
const FERRY = PROPS.ferrypost4 ? {x: PROPS.ferrypost4.position.x + 0.4 * Math.cos(PROPS.ferrypost4.rotation.y), y: 1.3, z: PROPS.ferrypost4.position.z - 0.4 * Math.sin(PROPS.ferrypost4.rotation.y), lf: 0} : null;
const ALL = NL.lamps.concat(FERRY ? [FERRY] : []);
NL.lampPts = glowLayer(Math.max(1, ALL.length), LAN.halo);
NL.flies = glowLayer(40, 0.9); NL.fly = Array.from({length: 40}, () => { for(let t = 0; t < 40; t++){ const x = CX - RMAX / S * 0.9 + R() * 1.8 * RMAX / S, y = CY - RMAX / S * 0.9 + R() * 1.8 * RMAX / S;
  if(grass(x, y) && !wet(Math.floor(x), Math.floor(y)) && (!ring || Math.hypot(x - ring.ring[0], y - ring.ring[1]) > ring.ring[3] + 1)) return {x: TX(x), z: TZ(y), h: 0.5 + R() * 1.2, p: R() * 6.28, s: 0.4 + R() * 0.6}; } return {x: 0, z: 0, h: -9, p: 0, s: 1}; });
if(RW.R0){ const gr = new T.RingGeometry(RW.R0 + 0.2, RW.R1 - 0.2, 64, 1); gr.rotateX(-Math.PI / 2); gr.translate(RW.cx, LV.water + 0.02, RW.cz);
  NL.glow = add(new T.Mesh(gr, new T.MeshBasicMaterial({color: 0x3FF2E0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending}))); NL.glow.renderOrder = 4;
  NL.balls = glowLayer(6, 2.0); NL.ball = Array.from({length: 6}, (_, i) => ({a: i / 6 * 6.28 + 0.4, r: (RW.R0 + RW.R1) / 2 + (i % 2 ? 0.6 : -0.6), t: i / 6})); }
/* 💡 LIGHT RULE (Guide §9): a FIXED pool of real lights — 3 warm omni lights follow the lit lamps nearest the hero · 1 cyan light under the moat (the naga) · floor pools (ONE instanced layer) · the hero's lamp shadow */
if(!RIG){ RIG = {real: [0, 1, 2].map(() => { const l = new T.PointLight(LAN.col, 0, LAN.range, 2); ctx.scene.add(l); return l; }), naga: new T.PointLight(LAMP_TYPES.naga.col, 0, LAMP_TYPES.naga.range + 3, 1.6)}; ctx.scene.add(RIG.naga); }
const OX = g.position.x, OZ = g.position.z; if(RW.R0) RIG.naga.position.set(RW.cx + OX, LV.water - 0.3, RW.cz + OZ);
const LP = {};
{ const POOLTEX = (K.radialTex || (() => null))([[0, 'rgba(255,170,90,1)'], [0.45, 'rgba(255,150,70,0.38)'], [1, 'rgba(255,140,60,0)']]), pg = new T.PlaneGeometry(1, 1); pg.rotateX(-Math.PI / 2);
  LP.pools = add(new T.InstancedMesh(pg, new T.MeshBasicMaterial({map: POOLTEX, transparent: true, opacity: LAN.poolA, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4}), Math.max(1, ALL.length))); LP.pools.frustumCulled = false; LP.pools.renderOrder = 3;
  const STEX = (K.radialTex || (() => null))([[0, 'rgba(10,10,30,0.75)'], [0.6, 'rgba(10,10,30,0.35)'], [1, 'rgba(10,10,30,0)']]), sg = new T.PlaneGeometry(1, 1); sg.rotateX(-Math.PI / 2); sg.translate(0, 0, 0.5);
  LP.shadow = add(new T.Mesh(sg, new T.MeshBasicMaterial({map: STEX, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6}))); LP.shadow.renderOrder = 4; LP.shadow.visible = false; }
const _m4 = new T.Matrix4(), _q = new T.Quaternion(), _sv = new T.Vector3(), _pv = new T.Vector3();
function nightLights(t, dt, H, NIGHT){ const lit = {asleep: 0, waking: 1, alive: 2}[STATE] || 0;
  const on = ALL.map((Lp, i) => ({L: Lp, i, k: Lp.lf <= lit ? NIGHT * (1 - LAN.flick + LAN.flick * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.3 + i)) : 0}));
  on.forEach(({L: Lp, k}, i) => { const sz = LAN.pool * 2 * (k > 0.01 ? 1 : 0.0001); _m4.compose(_pv.set(Lp.x, (hLocal(Lp.x, Lp.z) || 0) + 0.03, Lp.z), _q.identity(), _sv.set(sz, 1, sz)); LP.pools.setMatrixAt(i, _m4); }); LP.pools.instanceMatrix.needsUpdate = true;
  const near = on.filter(o => o.k > 0.01).sort((a, b) => Math.hypot(a.L.x - H.x, a.L.z - H.z) - Math.hypot(b.L.x - H.x, b.L.z - H.z));
  RIG.real.forEach((l, i) => { const o = near[i]; if(o){ l.position.set(o.L.x + OX, o.L.y + 0.05, o.L.z + OZ); l.intensity = LAN.cd * o.k; } else l.intensity = 0; });
  RIG.naga.intensity = NIGHT * LAMP_TYPES.naga.cd * (STATE === 'alive' ? 1 : STATE === 'waking' ? 0.6 : 0.3) * (0.75 + 0.25 * Math.sin(t * (STATE === 'alive' ? 1.4 : 0.5)));
  const nl = near[0], d = nl ? Math.hypot(nl.L.x - H.x, nl.L.z - H.z) : 99;   /* 🌑 lamp shadow: away from the lamp · hard near → soft far */
  if(nl && d < LAN.range){ const a = Math.atan2(H.x - nl.L.x, H.z - nl.L.z), len = 0.5 + d * 0.45, w = 0.55 + d * 0.06; LP.shadow.visible = true; LP.shadow.position.set(H.x, (H.y || 0) + 0.025, H.z); LP.shadow.rotation.set(0, a, 0);
    LP.shadow.scale.set(w, 1, len); LP.shadow.material.opacity = nl.k * Math.max(0, 1 - d / LAN.range) * 0.9; } else LP.shadow.visible = false;
  NL.cores.forEach((m, i) => { m.visible = NIGHT > 0.2 && NL.lamps[i].lf <= lit; });
  const P = NL.lampPts.geometry.attributes.position, C = NL.lampPts.geometry.attributes.color;
  ALL.forEach((Lp, i) => { const k = Lp.lf <= lit ? NIGHT * (0.85 + 0.15 * Math.sin(t * 7 + i * 2.1) * Math.sin(t * 3.3 + i)) : 0; P.setXYZ(i, Lp.x, Lp.y, Lp.z); C.setXYZ(i, 1.15 * k, 0.75 * k, 0.32 * k); }); P.needsUpdate = C.needsUpdate = true;
  const fP = NL.flies.geometry.attributes.position, fC = NL.flies.geometry.attributes.color, fk = Math.max(0, NIGHT * 1.15 - 0.15);
  NL.fly.forEach((f, i) => { const w = t * f.s + f.p; fP.setXYZ(i, f.x + Math.sin(w * 0.7) * 0.6, f.h + Math.sin(w * 1.3) * 0.25, f.z + Math.cos(w * 0.5) * 0.6); const b = fk * Math.max(0, Math.sin(w * 2.2)) ** 2; fC.setXYZ(i, 1.1 * b, 1.6 * b, 0.5 * b); }); fP.needsUpdate = fC.needsUpdate = true;
  if(NL.glow){ const deep = STATE === 'alive' ? 0.34 : STATE === 'waking' ? 0.22 : 0.13, sp = STATE === 'alive' ? 1.4 : 0.5; NL.glow.material.opacity = NIGHT * deep * (0.65 + 0.35 * Math.sin(t * sp)); }
  if(NL.balls){ const bP = NL.balls.geometry.attributes.position, bC = NL.balls.geometry.attributes.color, onB = STATE === 'alive' ? NIGHT : 0;   /* 🔥 naga fireballs only when the naga is happy (lore ④) */
    NL.ball.forEach((b, i) => { b.t = (b.t + dt * 0.12) % 1; const y = LV.water + b.t * 6, k = onB * Math.sin(b.t * Math.PI); bP.setXYZ(i, RW.cx + Math.cos(b.a) * b.r, y, RW.cz + Math.sin(b.a) * b.r); bC.setXYZ(i, 1.0 * k, 0.45 * k, 0.55 * k); }); bP.needsUpdate = bC.needsUpdate = true; } }

/* ---------- 🚧 solids → the game's walk map (⭐ one brain: G walks, so a 3D prop / tree / lantern blocks its map cells while ④ is built) ---------- */
SOLID.forEach(([x, z, r]) => ctx.solid(FX(x), FY(z), r / S));

/* ---------- 🌳 decor → K.models (seeded · off paths · moat · props · act points · spots), merged per material · trees + rocks block their cell ---------- */
const spotsHere = Object.entries(I.spots || {}).filter(([k, v]) => AvWorld.dOf(L, v[0], v[1]) < 1.1).map(([k, v]) => [v[0], v[1], 2.6]);
const keepOff = mine.map(([k, x, y]) => [x + 0.5, y + 0.5, k === 'prang' ? 5.8 : 2.4]).concat(spotsHere), placed = [], decor = [];
const okAt = (x, y, pad) => grass(x, y) && !wet(Math.floor(x), Math.floor(y)) && ctx.walk(Math.floor(x), Math.floor(y)) && pathD(x, y) > 1.6 + pad && (!ring || Math.hypot(x - ring.ring[0], y - ring.ring[1]) > ring.ring[3] + 0.8) && keepOff.every(([sx, sy, r]) => Math.hypot(x - sx, y - sy) > r);
const KIND = [['nature/tree_a', 2.2, '#4FAF5A', 14, 0.45], ['nature/tree_b', 2.0, '#3E9A4C', 12, 0.45], ['nature/bush_a', 0.8, null, 14, 0.35], ['nature/bush_b', 0.9, null, 10, 0.35], ['nature/rock_b', 0.5, '#CBBFA6', 10, 0.35], ['nature/rock_e', 0.6, '#BDB098', 8, 0.4], ['nature/flower_a', 0.5, null, 14, 0], ['nature/flower_b', 0.55, null, 12, 0]];
for(const [name, h, tint, n, sol] of KIND){ let got = 0, tries = 0; while(got < n && tries++ < 900){ const x = CX - RMAX / S + R() * 2 * RMAX / S, y = CY - RMAX / S + R() * 2 * RMAX / S, pad = h > 1.5 ? 0.6 : 0;
    if(!okAt(x, y, pad) || placed.some(([px, py, r]) => Math.hypot(px - x, py - y) < r)) continue; placed.push([x, y, h > 1.5 ? 2.6 : 1.1]); got++; if(sol) ctx.solid(x, y, 0.1);
    const hh = h * (0.85 + R() * 0.3), ry = R() * 6.28; decor.push(K.models.load(name, Object.assign({height: hh}, tint ? {tint} : {})).then(o => { o.position.set(TX(x), 0, TZ(y)); o.rotation.y = ry; return o; })); } }
if(ring){ const [rx, ry0, r0, r1] = ring.ring; for(let k = 0; k < 11; k++){ const a = k / 11 * Math.PI * 2 + 0.3, r = (r0 + r1) / 2 + (R() - 0.5) * 2.4; if(Math.abs(Math.sin(a) + 1) < 0.18) continue;
    decor.push(K.models.load('nature/waterlily', {height: 0.12}).then(o => { o.position.set(TX(rx) + Math.cos(a) * r * S, LV.water + 0.01, TZ(ry0) + Math.sin(a) * r * S); o.rotation.y = a; return o; })); }
  const lotus = new Bld(); for(let k = 0; k < 6; k++){ const a = k * 1.13 + 0.7, r = ((r0 + r1) / 2) * S + (k % 2) * 0.9, lx = TX(rx) + Math.cos(a) * r, lz = TZ(ry0) + Math.sin(a) * r;
    for(let p = 0; p < 5; p++) lotus.add(G.cone4, p % 2 ? '#FF9EC4' : '#FFC2DA', M(lx, LV.water + 0.06, lz, 0.35 * Math.cos(p * 1.26), p * 1.26, 0.35 * Math.sin(p * 1.26), 0.16, 0.36, 0.1)); lotus.add(G.ico0, '#FFE066', M(lx, LV.water + 0.09, lz, 0, 0, 0, 0.1)); }
  add(lotus.mesh()); }

/* ---------- 🙏 Luang Ta Kaew — ④'s elder (dialogue m5 · s9 · m6 · t3): a 3D body + ❗ marker here, the TALK is the game's (talkTo → Story.meet, same as 2.5D) ---------- */
const tw = (en, th) => ctx.lang() === 'th' ? th : en;
/* 📐 3D stand point (Guide §10): his shell spot sits inside the ruin shrine → he steps out along the same line (the shell spot never moves) */
const STAND = {luangta: {from: 'ruinshrine', d: 3.2}};
function standAt(spot){ const s = I.spots[spot]; if(!s) return null; let x = TX(s[0]), z = TZ(s[1]); const st = STAND[spot], P0 = st && PROPS[st.from];
  if(P0){ const p = P0.position, d = Math.hypot(x - p.x, z - p.z) || 1; x = p.x + (x - p.x) / d * st.d; z = p.z + (z - p.z) / d * st.d; } return {x, z}; }
const ROBE = {top: '#E8892B', bottom: '#D9771E', trim: '#F2A64B', outfit: 'dress', shoe: '#8A5A3A'};   /* ⭐ av-3d2p Q5: saffron robe + shaved head (skin-coloured short hair until 📨 3DKit adds 'bald') */
const dressMonk = lk => { Object.assign(lk, ROBE); lk.hairdo = 'short'; lk.hairCol = lk.skin; lk.hl = 0; return lk; };
const PEOPLE4 = [{pid: 'avateer.luangtakaew', id: 'luangtakaew', spot: 'luangta', monk: true, en: 'Luang Ta Kaew', th: 'หลวงตาแก้ว',
  hi: [['🙏 Welcome, child. I am Luang Ta Kaew. The temple has been quiet for a long, long time.', '🙏 ยินดีต้อนรับนะหนู หลวงตาชื่อแก้ว วัดเงียบมานานมากแล้วนะ']]}];   /* hi = his line when the story has no scene for him yet */
const FOLK = [];
for(const p of PEOPLE4){ const at = standAt(p.spot); if(!at) continue; let av = null; try { const s = window.Story && Story.person(p.pid); av = s && s.look ? s.look : null; } catch(e){}
  const lk = CH.lookOf(av || {skin: 3, hair: 0, hairColor: 9, outfit: 7, outfitColor: 5}); if(p.monk) dressMonk(lk);
  const A = CH.makeAvatar({preset: p.monk ? 'dress' : 'adv', main: 'none', off: 'none'}, {look: lk}); A.baseY = hLocal(at.x, at.z) || 0; A.root.position.set(at.x, A.baseY, at.z); add(A.root);
  const toP = STAND[p.spot] && PROPS[STAND[p.spot].from]; A.root.rotation.y = toP ? Math.atan2(at.x - toP.position.x, at.z - toP.position.z) : 0;
  const mc = document.createElement('canvas'), dpr = Math.min(2, devicePixelRatio || 1); mc.width = mc.height = 64 * dpr; mc.className = 'v3mk'; mc.style.display = 'none'; ctx.root.appendChild(mc);
  FOLK.push({p, A, x: at.x, z: at.z, mx: FX(at.x), my: FY(at.z), mk: mc, g2: mc.getContext('2d'), dpr}); ctx.solid(FX(at.x), FY(at.z), 0.1); }
function markers(t){ const busy = ctx.busy() || document.body.classList.contains('talking');
  FOLK.forEach(f => { const m = !busy && f.A.root.visible && g.visible ? ctx.marker(f.p.pid) : null; if(!m || !window.Story){ f.mk.style.display = 'none'; return; }
    const v = ctx.toScreen(f.mx, f.my, f.A.baseY + 1.72); if(!v || v.behind){ f.mk.style.display = 'none'; return; } const r = ctx.root.getBoundingClientRect();
    f.mk.style.display = ''; f.mk.style.left = (v.x - r.left - 32) + 'px'; f.mk.style.top = (v.y - r.top - 52) + 'px';
    f.g2.setTransform(f.dpr, 0, 0, f.dpr, 0, 0); f.g2.clearRect(0, 0, 64, 64); try { Story.marker(f.g2, 32, 40, 1, m.kind, m.state, t, {lv: m.lv}); } catch(e){} }); }

/* ---------- 🤝 the things of ④ → the game's ✋ reach list (⭐ one brain: the ✋ petal / E / a tap on it, same as every 2.5D thing) ---------- */
const BELL = {t: 9, amp: 0, prop: PROPS.bellframe}, WAVE = add(new T.Mesh(new T.RingGeometry(0.42, 0.5, 40), new T.MeshBasicMaterial({color: '#FFD24A', transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide})));
WAVE.rotation.x = -Math.PI / 2; WAVE.renderOrder = 3;
const tone = (f, d, o) => { try { if(window.UISound && UISound.tone) UISound.tone(f, d, o || {}); } catch(e){} };
function ringBell(){ const alive = STATE === 'alive'; BELL.t = 0; BELL.amp = alive ? 0.42 : STATE === 'waking' ? 0.2 : 0.1; BELL.n = (BELL.n || 0) + 1;
  if(BELL.prop){ const p = BELL.prop.position; WAVE.position.set(p.x, alive ? p.y + 1.2 : p.y + 0.06, p.z); WAVE.material.color.set(alive ? '#FFD24A' : '#C9B89A'); }
  if(alive){ tone(392, 1.6, {type: 'sine', gain: 0.16}); setTimeout(() => tone(588, 1.2, {type: 'sine', gain: 0.08}), 40); } else tone(118, 0.14, {type: 'triangle', gain: 0.16});
  ctx.say(alive ? tw('🔔 DONGGG — the bell sings!', '🔔 หง่างงง — ระฆังร้องเพลงแล้ว!') : tw('🔕 …tok. The little bell makes no sound.', '🔕 …ต๊อก ระฆังลูกไม่มีเสียงเลย')); ctx.hook('t.bell'); }
function bellStep(dt){ if(BELL.t > 6 || !BELL.prop) return; BELL.t += dt; const k = Math.exp(-BELL.t * (STATE === 'alive' ? 0.9 : 2.6)), piv = BELL.prop.userData.bell;
  if(piv) piv.rotation.z = Math.sin(BELL.t * 7.5) * BELL.amp * k; const w = Math.min(1, BELL.t / 1.3); WAVE.scale.setScalar(1 + w * (STATE === 'alive' ? 9 : 3)); WAVE.material.opacity = (1 - w) * (STATE === 'alive' ? 0.7 : 0.45); }
const act = (id, pose, fn) => () => { const a = AT[id]; if(a) ctx.faceHero(a.x, a.y); ctx.heroAct(pose, fn); };
const lookSay = (en, th) => () => ctx.say(typeof en === 'function' ? en() : tw(en, th));
const THINGS = [];
if(AT.bellframe) THINGS.push({id: 'bellframe', at: AT.bellframe, k: 'ring', r: 3.4, pri: 0.5, name: () => tw('Temple bell', 'ระฆังวัด'), run: act('bellframe', 'use', ringBell)});
if(AT.nagastair) THINGS.push(STATE === 'alive'
  ? {id: 'nagastair', at: AT.nagastair, k: 'go', r: 3.3, pri: 0.5, name: () => tw('Naga stair', 'บันไดนาค'), run: act('nagastair', 'use', () => { ctx.say(tw('🐉 The naga stair glows… the river ride comes soon!', '🐉 บันไดนาคเรืองแสง… ล่องแม่น้ำเร็ว ๆ นี้!')); ctx.hook('t.stair'); })}
  : {id: 'nagastair', at: AT.nagastair, k: 'look', r: 3.3, pri: 0.3, name: () => tw('Naga stair', 'บันไดนาค'), run: act('nagastair', 'peer', lookSay(() => STATE === 'waking' ? tw('🐍 The stone scales feel warm… is it waking up?', '🐍 เกล็ดหินอุ่น ๆ… กำลังจะตื่นหรือเปล่า?') : tw('🐍 Stone scales… is it sleeping?', '🐍 เกล็ดหิน… หลับอยู่หรือเปล่านะ?')))});
if(AT.riddlesteps) THINGS.push({id: 'riddlesteps', at: AT.riddlesteps, k: 'look', r: 3.3, pri: 0.3, name: () => tw('Riddle steps', 'บันไดปริศนา'), run: act('riddlesteps', 'peer', lookSay('🪜 Old steps — someone carved riddles in them.', '🪜 บันไดเก่า — มีคนสลักปริศนาไว้'))});
if(AT.prang) THINGS.push({id: 'prang', at: AT.prang, k: 'look', r: 4.2, pri: 0.2, name: () => tw('Old prang', 'ปรางค์เก่า'), run: act('prang', 'peer', lookSay(() => STATE === 'alive' ? tw('🛕 The old tower shines in the sun.', '🛕 ปรางค์เก่าส่องประกายกลางแดด') : tw('🛕 A very old tower. Moss in every crack.', '🛕 ปรางค์เก่ามาก มีมอสทุกรอยแตก')))});
FOLK.forEach(f => THINGS.push({id: f.p.id, at: {x: f.mx, y: f.my}, k: 'talk', r: 1.9, pri: 1, name: () => tw(f.p.en, f.p.th), run: () => { ctx.faceHero(f.mx, f.my); Promise.resolve(ctx.talk(f.p.id)).then(r => { if(!r || r.go === 'none'){ const l = (f.p.hi || [])[0]; if(l) ctx.say(tw(l[0], l[1])); } }).catch(() => {}); }}));   /* 💬 the game's talk scene · no scene yet = his hello line */

return Promise.all(decor).then(async DEC => { const merged = await ctx.merge(DEC, g);
  return {
    skip: k => DRAWN.has(k),
    hAt(mx, my){ return hLocal(TX(mx), TZ(my)); },
    dress(id, lk){ const p = PEOPLE4.find(q => q.id === id); if(p && p.monk) dressMonk(lk); },
    targets(){ if(!g.visible) return []; return THINGS.map(o => ({at: o.at, k: o.k, r: o.r, pri: o.pri, name: o.name(), run: o.run, src: 'temple3d', id: o.id})); },
    step(t, dt, env){ const H = {x: env.hx - OX, z: env.hz - OZ, y: env.hy}; bellStep(dt); FOAM.forEach(f => { const k = 1 + Math.sin(t * 1.3 + f.userData.k * 2) * 0.004; f.scale.set(k, 1, k); });
      FOLK.forEach(f => { f.A.root.visible = g.visible && Math.hypot(f.x - H.x, f.z - H.z) < (env.range || 40) + 1; if(f.A.root.visible) CH.poseAvatar(f.A, 'idle', t + f.x, dt); });
      nightLights(t, dt, H, env.night || 0); markers(t); },
    stale: () => ctx.state() !== STATE,
    dispose(){ FOLK.forEach(f => { f.mk.remove(); try { CH.disposeAvatar(f.A); } catch(e){} }); RIG.real.forEach(l => { l.intensity = 0; }); RIG.naga.intensity = 0; },
    info: () => ({state: STATE, props: mine.map(r => r[0]), drawn: [...DRAWN], solids: SOLID.length, decor: DEC.length, merged, modelMissing: DEC.filter(o => o.userData.modelMissing).map(o => o.userData.modelMissing), lamps: NL.lamps.length, folk: FOLK.map(f => f.p.id), things: THINGS.map(o => o.id), bell: {n: BELL.n || 0, t: BELL.t, rot: BELL.prop && BELL.prop.userData.bell ? BELL.prop.userData.bell.rotation.z : 0}, rw: Object.assign({}, RW)}),
    get PROPS(){ return PROPS; }, get RW(){ return RW; }, ringBell, get bell(){ return BELL; }, get folk(){ return FOLK; }, get NL(){ return NL; }, LAMP_TYPES, SETTING, group: g}; }); }

Av3D.isle('temple', {cells, hole, build, version: 'av-3d3a-f'});
});
