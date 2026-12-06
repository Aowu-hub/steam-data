
/* 👹 ThreeBoss — region bosses in 3D on the ThreeCreature pipeline (one baked mesh + one ink = 2 calls) · 3d-yk Grand Yak (lore 4 §43b porcelain ladder) */
(function(){
'use strict';
if(window.ThreeBoss) return;
window.ThreeBoss = {version: '3d-yk', make(K, CH){
if(!CH.CR_KIT) throw new Error('ThreeBoss needs ThreeCreature first');
if(CH.BOSS_BUILD) return CH;
const T = K.T0 || K.T, TAU = Math.PI * 2, {G, eyes, BUILD, S} = CH.CR_KIT;
const _c = new T.Color();
/* 🎨 per-triangle paint: fn(angle 0..2π from front, y, x, z) → hex · the bake keeps it (porcelain tiles · cracks) */
function paint(geo, fn){ const g = geo.index ? geo.toNonIndexed() : geo; if(g !== geo) geo.dispose(); const P = g.attributes.position, n = P.count, col = new Float32Array(n * 3), cache = {};
  for(let i = 0; i < n; i += 3){ const x = (P.getX(i) + P.getX(i + 1) + P.getX(i + 2)) / 3, y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, z = (P.getZ(i) + P.getZ(i + 1) + P.getZ(i + 2)) / 3;
    const h = fn((Math.atan2(x, z) + TAU) % TAU, y, x, z); let c = cache[h]; if(!c){ _c.setStyle(h, T.LinearSRGBColorSpace); c = cache[h] = [_c.r, _c.g, _c.b]; }
    for(let q = 0; q < 3; q++){ col[(i + q) * 3] = c[0]; col[(i + q) * 3 + 1] = c[1]; col[(i + q) * 3 + 2] = c[2]; } }
  g.setAttribute('col', new T.BufferAttribute(col, 3)); return g; }
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- 👹 Grand Yak (lore 4 §43b + Aowu 09:50 look notes) ----------
   🏺 ev1 Porcelain = a temple-gate yak SET IN PORCELAIN SHARDS: the pattern follows his costume (collar band · chest rosettes · kanok-triangle hem · belt · pant borders + lozenge field · sleeve bands · tiled mace) · eyes half-asleep · jade core DIM
   ✦ ev2 Cracked = cracks glow, tiles falling + already fallen at his feet, bare patches show core-lit skin · core brighter · mace cracked, gold showing through
   ✦✦ ev3 Awakened = the porcelain BURST off (shake = explosive reveal) → jade body powered by the core: glowing veins from the heart · tattoo lines · gold accessories · 4 arms · aura · gold-jade core mace */
const SH = {white: '#F6F1E4', cream: '#EFE3C8', blue: '#2F6FC0', sky: '#8FC6EE', green: '#2E9A6A', mint: '#8FD9B0', orange: '#F28C28', red: '#D9443A', pink: '#F29BB0', gold: '#E8B923', navy: '#24305A'};
const GROUT = '#D8CDB4', JADE = ['#7BDBA6', '#36A874', '#1F6E4C'], GOLD = '#E8B923', GOLD2 = '#B07800', CORE_SKIN = '#FF6A4A', RC = {glow: '#FF5A3A', e: '#FF2A1A', hot: '#FFD0B8'};
const frac = x => x - Math.floor(x);
const pick = (h, arr) => arr[Math.floor(h * arr.length) % arr.length];
/* 🏺 the porcelain = a smooth glazed coat in HORIZONTAL costume bands (clean edges on any mesh) + real shard pieces set on top
   (rosettes · kanok triangles · dots · lozenges) — placed like a temple craftsman sets them, following the costume's shape */
const bandFn = list => (a, y) => { for(const [y0, c] of list) if(y > y0) return c; return list[list.length - 1][1]; };
const BANDS = {
  torso: [[0.235, SH.blue], [0.09, SH.white], [0.035, SH.green], [-9, SH.blue]],
  pants: [[0.065, SH.gold], [-0.075, SH.white], [-9, SH.blue]],
  sleeve: [[0.045, SH.gold], [0.025, SH.red], [-9, SH.green]],
  mace: [[-0.06, SH.white], [-0.1, SH.blue], [-0.15, SH.white], [-9, SH.blue]],
  /* ✦✦ jade skin: tattoo rings follow the same costume lines */
  torso3: [[0.25, JADE[0]], [0.24, JADE[2]], [0.1, JADE[0]], [0.09, JADE[2]], [0.045, JADE[1]], [0.036, JADE[2]], [-9, JADE[1]]],
  pants3: [[0.07, JADE[1]], [0.06, JADE[2]], [-0.07, JADE[1]], [-0.08, JADE[2]], [-9, JADE[1]]],
  sleeve3: [[0.03, JADE[1]], [0.02, JADE[2]], [-9, JADE[1]]]};
/* a piece ON a surface of revolution: angle a round the part, height y, in-surface offset (dx, dy), in-plane turn rz → faces out */
function onSurf(B, par, rAt, a, y, dx, dy, geo, col, scl, rz, o){ const ca = Math.cos(a), sa = Math.sin(a), r = rAt(y + dy) + ((o && o.lift) || 0.004);
  return B.part(geo, col, par, [sa * r + dx * ca, y + dy, ca * r - dx * sa], [0, a, rz || 0], scl, Object.assign({ink: false, kind: 'gloss'}, o || {})); }
const lerpR = P => y => { for(let i = 1; i < P.length; i++){ const [r0, a] = P[i - 1], [r1, b] = P[i]; if((y - a) * (y - b) <= 0) return r0 + (r1 - r0) * (b === a ? 0 : (y - a) / (b - a)); } return P[0][0]; };
/* 🌸 a rosette of shards: gold centre · 8 petals · (✦ some shards gone → core light shows) */
function rosetteAt(B, par, rAt, a, y, R, c1, c2, form, k){ const g = form === 1 && hash(k, 11) > 0.72;
  if(g){ onSurf(B, par, rAt, a, y, 0, 0, G.ball(0), CORE_SKIN, [R * 0.9, R * 0.9, R * 0.1], 0, {m: {emissive: RC.e, emissiveIntensity: 1.2}, lift: 0.001}); return; }
  onSurf(B, par, rAt, a, y, 0, 0, G.ball(0), SH.gold, [R * 0.3, R * 0.3, R * 0.14]);
  for(let i = 0; i < 8; i++){ const f = i / 8 * TAU; if(form === 1 && hash(k, i) > 0.8) continue; onSurf(B, par, rAt, a, y, Math.sin(f) * R * 0.58, Math.cos(f) * R * 0.58, G.ball(0), i % 2 ? c1 : c2, [R * 0.2, R * 0.4, R * 0.1], -f); } }
function grandyak(B, R, c, opt){ const J = {}, form = Math.max(0, Math.min(2, (opt && opt.form) | 0)), skin = JADE, awake = form >= 2, glossK = awake ? 'matte' : 'gloss';
  const core = ['#6A1E1A', '#FF4A30', '#FFD0B8'][form], coreE = [0.2, 1.1, 2.0][form];   /* 🔴 the core: dim ember → bright → blazing (Aowu 10:40: red = the road to the Asura form) */
  const tiled = (geo, kind) => paint(geo, bandFn(BANDS[kind + (awake ? '3' : '')]));
  /* legs: wide stance · porcelain pants (border · lozenge field · cuff) */
  J.body = B.joint(R, [0, 0.3, 0]);
  const leg = (s) => { const j = B.joint(J.body, [s * 0.1, -0.02, 0], s > 0 ? 'legL' : 'legR');
    B.part(tiled(new T.CylinderGeometry(0.075, 0.066, 0.2, 24, 8), 'pants'), SH.white, j, [0, -0.1, 0], null, null, {kind: glossK});
    const rL = y => 0.066 + (y + 0.2) / 0.2 * 0.009;   /* joint space: top y 0 r 0.075 · bottom y -0.2 r 0.066 */
    if(!awake){ for(let row = 0; row < 3; row++) for(let i = 0; i < 9; i++){ const a2 = i / 9 * TAU + row * 0.35, k = s * 100 + row * 10 + i; if(form === 1 && hash(k, 3) > 0.75) continue;
        onSurf(B, j, rL, a2, -0.06 - row * 0.04, 0, 0, G.box(0.024, 0.024, 0.006), row % 2 ? SH.green : SH.orange, null, Math.PI / 4); }   /* lozenges */
      for(let i = 0; i < 12; i++) onSurf(B, j, rL, i / 12 * TAU, -0.172, 0, 0, G.cone(0.011, 0.022, 3), i % 2 ? SH.orange : SH.red, [1, 1, 0.12], 0, {lift: 0.001}); }   /* cuff kanok */
    else for(let i = 0; i < 8; i++) for(const sg of [-1, 1]) onSurf(B, j, rL, i / 8 * TAU, -0.11, 0, 0, G.box(0.004, 0.06, 0.003), JADE[2], null, sg * 0.6, {kind: 'matte'});   /* ✦✦ tattoo X marks */
    B.part(G.cyl(0.05, 0.055, 0.08, 8), skin[1], j, [0, -0.22, 0]);
    B.part(G.ball(1), awake ? JADE[2] : '#3E2A1E', j, [0, -0.27, 0.03], null, [0.07, 0.035, 0.09]);
    B.part(G.cyl(0.058, 0.058, 0.02, 10), GOLD, j, [0, -0.2, 0], null, null, {kind: 'gloss'});
    if(awake){ B.part(new T.TorusGeometry(0.056, 0.01, 5, 14), GOLD, j, [0, -0.245, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'}); for(let i = 0; i < 5; i++){ const a2 = i / 5 * TAU; B.part(G.ball(0), GOLD, j, [Math.sin(a2) * 0.058, -0.258, Math.cos(a2) * 0.058], null, [0.008, 0.012, 0.008], {ink: false, kind: 'gloss'}); } }   /* gold anklets with bells */
    return j; };
  J.legL = leg(1); J.legR = leg(-1);
  /* torso: one porcelain coat whose pattern follows the costume */
  J.torso = B.joint(J.body, [0, 0.02, 0]);
  const TP = [[0.0, -0.04], [0.17, -0.04], [0.18, 0.0], [0.19, 0.04], [0.197, 0.09], [0.2, 0.14], [0.197, 0.18], [0.19, 0.22], [0.17, 0.25], [0.15, 0.27], [0.0, 0.29]];
  const dense = TP.reduce((o, p, i, A) => { if(i){ const q = A[i - 1]; for(let k = 1; k < 5; k++) o.push([q[0] + (p[0] - q[0]) * k / 5, q[1] + (p[1] - q[1]) * k / 5]); } o.push(p); return o; }, []);
  B.part(tiled(G.lathe(dense, 40), 'torso'), SH.white, J.torso, [0, 0, 0], null, null, {kind: glossK});
  const rT = lerpR(TP);
  if(!awake){ for(let i = 0; i < 9; i++){ rosetteAt(B, J.torso, rT, (i + 0.5) / 9 * TAU, 0.125, 0.034, SH.orange, SH.red, form, i); if(i !== 0 && i !== 8) rosetteAt(B, J.torso, rT, i / 9 * TAU, 0.2, 0.03, SH.blue, SH.sky, form, i + 20); }
    for(let i = 0; i < 26; i++) onSurf(B, J.torso, rT, i / 26 * TAU, 0.062, 0, 0, G.cone(0.014, 0.03, 3), i % 2 ? SH.orange : SH.red, [1, 1, 0.12], 0, {lift: 0.001});   /* kanok hem: flat triangles */
    for(let i = 0; i < 20; i++) onSurf(B, J.torso, rT, i / 20 * TAU, 0.252, 0, 0, G.ball(0), SH.white, [0.008, 0.008, 0.004]);   /* collar dots */
    for(let i = 0; i < 24; i++) onSurf(B, J.torso, rT, (i + 0.5) / 24 * TAU, 0.0, 0, 0, G.box(0.014, 0.014, 0.004), SH.gold, null, Math.PI / 4); }
  else for(let i = 0; i < 10; i++){ const a2 = i / 10 * TAU + 0.31; for(const sg of [-1, 1]) onSurf(B, J.torso, rT, a2, 0.165, sg * 0.012, 0, G.box(0.005, 0.045, 0.003), JADE[2], null, sg * 0.75, {kind: 'matte'});   /* ✦✦ tattoo chevrons */
    onSurf(B, J.torso, rT, a2, 0.125, 0, 0, G.ball(0), JADE[2], [0.008, 0.008, 0.003], 0, {kind: 'matte'}); }
  B.part(G.cyl(0.198, 0.198, 0.035, 14), GOLD, J.torso, [0, 0.02, 0], null, null, {kind: 'gloss'});
  B.part(G.box(0.05, 0.05, 0.02), SH.red, J.torso, [0, 0.02, 0.198], null, null, {kind: 'gloss'});
  for(const s of [-1, 1]) B.part(G.ball(1), GOLD, J.torso, [s * 0.15, 0.22, 0.02], null, [0.09, 0.05, 0.1], {kind: 'gloss'});
  /* 💚 the jade power core (heart window): dim → brighter → blazing */
  B.part(G.disc(0.06, 0.02, 14), GOLD, J.torso, [0, 0.15, 0.185], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
  B.part(G.disc(0.047, 0.024, 14), '#14241C', J.torso, [0, 0.15, 0.188], [Math.PI / 2, 0, 0], null, {ink: false});
  J.heart = B.joint(J.torso, [0, 0.15, 0.2]); B.part(G.ball(1), core, J.heart, [0, 0, 0], null, [0.032, 0.035, 0.012], {ink: false, m: {emissive: core, emissiveIntensity: coreE}});
  if(form >= 1){ J.coreGlow = B.joint(J.torso, [0, 0.15, 0.205]); B.part(G.disc(1, 0.002, 16), RC.glow, J.coreGlow, [0, 0, 0], [Math.PI / 2, 0, 0], [0.056, 1, 0.056], {ink: false, m: {emissive: '#2ECC71', emissiveIntensity: 1.4}}); }
  /* 🧣 old red cape over the folded wings */
  J.cape = B.joint(J.torso, [0, 0.27, -0.12]);
  B.part(new T.CylinderGeometry(0.2, 0.25, 0.34, 12, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), '#B5302A', J.cape, [0, -0.17, 0.12]);
  B.part(new T.CylinderGeometry(0.252, 0.252, 0.03, 12, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), GOLD, J.cape, [0, -0.33, 0.12], null, null, {kind: 'gloss'});
  for(const s of [-1, 1]) for(let i = 0; i < 3; i++) B.part(G.ball(1), i % 2 ? '#F4EEDF' : '#D9CFB8', J.cape, [s * (0.07 + i * 0.05), 0.03 - i * 0.02, 0.0], [0.4, 0, s * (0.5 + i * 0.3)], [0.022, 0.045, 0.01]);
  /* arms: porcelain sleeves (ev1/2) · tattooed jade + gold armlets (ev3) */
  const arm = (s, y, name, low) => { const j = B.joint(J.torso, [s * 0.2, y, 0.02], name), r = low ? 0.04 : 0.05;
    B.part(tiled(new T.CylinderGeometry(r, r * 0.9, 0.16, 16, 6), 'sleeve'), SH.white, j, [0, -0.08, 0], null, null, {kind: glossK});
    const rS = y => r * 0.9 + (y + 0.16) / 0.16 * r * 0.1;
    if(!awake) for(let i = 0; i < 7; i++){ if(form === 1 && hash(i, name.length) > 0.7) continue; onSurf(B, j, rS, i / 7 * TAU, -0.11, 0, 0, G.box(0.02, 0.02, 0.005), i % 2 ? SH.mint : SH.white, null, Math.PI / 4); }
    if(awake) B.part(new T.TorusGeometry(r * 1.02, 0.012, 5, 14), GOLD, j, [0, -0.06, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});   /* armlet */
    const el = B.joint(j, [0, -0.16, 0]); B.part(G.cyl(r * 0.85, r * 0.75, 0.13, 8), skin[1], el, [0, -0.065, 0]);
    B.part(G.cyl(r * 0.95, r * 0.95, 0.025, 8), GOLD, el, [0, -0.1, 0], null, null, {kind: 'gloss'});
    B.part(G.ball(1), skin[0], el, [0, -0.15, 0.01], null, [r * 1.15, r * 1.1, r * 1.15]); j.userData.el = el; return j; };
  J.armL = arm(1, 0.22, 'armL'); J.armR = arm(-1, 0.22, 'armR');
  if(awake){   /* 🦾 the 2nd pair grows from the SHOULDER BLADES: its own socket just behind + below the main shoulder, a gold cap over it, fanned out — every arm = shoulder · elbow · hand (3 joints) */
    const arm2 = (s, name) => { const j = B.joint(J.torso, [s * 0.165, 0.19, -0.075], name), r = 0.042;
      B.part(G.ball(1), GOLD, J.torso, [s * 0.165, 0.2, -0.085], null, [0.06, 0.04, 0.06], {kind: 'gloss'});   /* shoulder-blade cap */
      B.part(G.cyl(r, r * 0.9, 0.15, 8), JADE[1], j, [0, -0.075, 0]); B.part(new T.TorusGeometry(r * 1.02, 0.011, 5, 14), GOLD, j, [0, -0.05, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
      const el = B.joint(j, [0, -0.15, 0]); B.part(G.cyl(r * 0.85, r * 0.75, 0.12, 8), JADE[1], el, [0, -0.06, 0]); B.part(G.cyl(r * 0.95, r * 0.95, 0.022, 8), GOLD, el, [0, -0.095, 0], null, null, {kind: 'gloss'});
      B.part(G.ball(1), JADE[0], el, [0, -0.14, 0.01], null, [r * 1.15, r * 1.1, r * 1.15]); j.userData.el = el; j.userData.s = s; return j; };
    J.arm2L = arm2(1, 'arm2L'); J.arm2R = arm2(-1, 'arm2R'); }
  /* 🗿 the mace follows his evolution: ev1 tiled · ev2 tiles cracking off, gold showing · ev3 gold + jade with its own small core */
  J.club = B.joint(J.armR.userData.el, [0, -0.15, 0.02]);
  B.part(G.cyl(0.018, 0.02, 0.12, 8), GOLD2, J.club, [0, -0.02, 0], null, null, {kind: 'gloss'});
  B.part(G.ball(1), GOLD, J.club, [0, 0.05, 0], null, [0.028, 0.02, 0.028], {kind: 'gloss'});
  J.clubHead = B.joint(J.club, [0, -0.08, 0]);
  if(!awake){ B.part(paint(new T.CylinderGeometry(0.045, 0.062, 0.2, 16, 4), (a, y) => bandFn(BANDS.mace)(a, y - 0.1)), SH.white, J.clubHead, [0, -0.1, 0], null, null, {kind: 'gloss'});
    const rM = y => 0.062 - (y + 0.2) / 0.2 * 0.017;
    for(let i = 0; i < 8; i++) for(const [yy, cc] of [[-0.05, SH.orange], [-0.125, SH.red]]){ const gold = form === 1 && hash(i, yy * 100) > 0.6; onSurf(B, J.clubHead, rM, i / 8 * TAU + (yy < -0.1 ? 0.39 : 0), yy, 0, 0, G.ball(0), gold ? GOLD : cc, [0.011, 0.011, 0.005]); }
    if(form === 1) for(let i = 0; i < 3; i++){ const a2 = i * 2.1; const P2 = [0, 1, 2, 3].map(k => new T.Vector3(Math.sin(a2 + (k % 2 ? 0.25 : -0.2)) * 0.06, -0.02 - k * 0.055, Math.cos(a2 + (k % 2 ? 0.25 : -0.2)) * 0.06));
      B.part(new T.TubeGeometry(new T.CatmullRomCurve3(P2), 9, 0.005, 4, false), RC.glow, J.clubHead, null, null, null, {ink: false, m: {emissive: RC.e, emissiveIntensity: 1.3}}); } }
  else { B.part(new T.CylinderGeometry(0.045, 0.064, 0.2, 8, 1), JADE[1], J.clubHead, [0, -0.1, 0], null, null, {kind: 'gloss'});
    for(let i = 0; i < 8; i++){ const a2 = i / 8 * TAU; B.part(G.box(0.012, 0.19, 0.012), GOLD, J.clubHead, [Math.sin(a2) * 0.056, -0.1, Math.cos(a2) * 0.056], [0, a2, 0.05], null, {kind: 'gloss'}); }   /* gold ribs */
    B.part(G.ball(1), RC.hot, J.clubHead, [0, -0.1, 0.06], null, [0.022, 0.026, 0.012], {ink: false, m: {emissive: RC.e, emissiveIntensity: 2}}); }
  for(const y of [-0.02, -0.1, -0.18]) B.part(G.cyl(0.05 - y * 0.07, 0.05 - y * 0.07, 0.018, 8), GOLD, J.clubHead, [0, y, 0], null, null, {kind: 'gloss'});
  B.part(G.cone(0.04, 0.04, 8), GOLD, J.clubHead, [0, -0.22, 0], [Math.PI, 0, 0], null, {kind: 'gloss'});
  /* 👹 head (khon-yak mask, glazed porcelain green on ev1/2) */
  J.head = B.joint(J.torso, [0, 0.29, 0.02]);
  const face = ['#5CC28F', '#49B884', '#36A874'][form], fk = awake ? 'matte' : 'gloss';
  B.part(G.ball(2), face, J.head, [0, 0.12, 0], null, [0.15, 0.14, 0.14], {kind: fk});
  B.part(G.ball(2), skin[2], J.head, [0, 0.06, 0.04], null, [0.13, 0.08, 0.12], {kind: fk});
  for(const s of [-1, 1]){
    B.part(G.ball(1), skin[0], J.head, [s * 0.155, 0.12, -0.01], null, [0.03, 0.05, 0.03]);
    if(awake){ B.part(new T.TorusGeometry(0.02, 0.006, 5, 12), GOLD, J.head, [s * 0.16, 0.07, -0.01], null, null, {kind: 'gloss'}); B.part(G.ball(0), SH.red, J.head, [s * 0.16, 0.045, -0.01], null, [0.008, 0.012, 0.008], {ink: false, kind: 'gloss'}); } }   /* gold earrings */
  J.eyes = eyes(B, J.head, 0.058, 0.155, 0.115, 0.042, {splay: 0.3, white: '#FFF3C4', pupil: '#2A1A10', lid: face});   /* heavy lid = his own face colour (sleepy, never a frown) */
  for(const e of J.eyes) B.part(new T.TorusGeometry(1, 0.18, 5, 14), GOLD, e.g, [0, 0, 0.012], null, [0.046, 0.05, 0.03], {ink: false, kind: 'gloss'});
  for(const e of J.eyes) B.part(new T.TorusGeometry(1, 0.12, 5, 16), '#C8322A', e.g, [0, 0, 0.006], null, [0.058, 0.062, 0.03], {ink: false, kind: 'gloss'});   /* red eye rim (mask) */
  B.part(G.ball(0), SH.red, J.head, [0, 0.235, 0.115], [0, 0, Math.PI / 4], [0.016, 0.016, 0.008], {ink: false, kind: 'gloss'});
  /* 🎭 khon-mask face pattern (the mask's kanok bands, on his green face): flame brows · eye rims · forehead flame · nose curls · lips · cheek spirals · up-curling tusks · scalloped chin edge */
  const KR = '#C8322A', fz = (x, y) => { const a = 1 - (x / 0.15) ** 2 - ((y - 0.12) / 0.14) ** 2, b2 = 1 - (x / 0.13) ** 2 - ((y - 0.06) / 0.08) ** 2; return Math.max(a > 0 ? 0.14 * Math.sqrt(a) : 0, b2 > 0 ? 0.04 + 0.12 * Math.sqrt(b2) : 0, 0.02); };   /* off the face edge → stays on the rim (never flies behind the head) */
  const fp = (x, y, l) => new T.Vector3(x, y, fz(x, y) + (l == null ? 0.004 : l));
  const line = (pts, r, col, o) => B.part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x, y, l]) => fp(x, y, l)), false, 'catmullrom', 0.3), pts.length * 3, r, 4, false), col, J.head, null, null, null, Object.assign({ink: false, kind: 'gloss'}, o || {}));
  const spiral = (cx, cy, s, R0, turns, col, r) => { const P = []; for(let i = 0; i <= 14; i++){ const t = i / 14, a = s * (t * turns * TAU), R2 = R0 * (1 - t * 0.8); P.push([cx + Math.cos(a) * R2 * s, cy + Math.sin(a) * R2]); } line(P, r, col); };
  for(const s of [-1, 1]){
    line([[s * 0.018, 0.2], [s * 0.045, 0.218], [s * 0.08, 0.214], [s * 0.108, 0.198], [s * 0.125, 0.212], [s * 0.118, 0.232], [s * 0.103, 0.226]], 0.009, KR);   /* flame brow, curling up at the end */
    line([[s * 0.022, 0.207], [s * 0.05, 0.223], [s * 0.08, 0.22], [s * 0.104, 0.206]], 0.0035, GOLD);
    line([[s * 0.1, 0.13], [s * 0.088, 0.112], [s * 0.06, 0.106], [s * 0.032, 0.115]], 0.006, KR);   /* under-eye band */
    spiral(s * 0.1, 0.075, s, 0.022, 1.2, GOLD, 0.0035);   /* cheek spiral */
    line([[s * 0.02, 0.1], [s * 0.032, 0.094], [s * 0.028, 0.086]], 0.004, GOLD);   /* nostril curl */
    /* tusk: from the mouth corner, curving UP in front of the cheek (like the mask) */
    const T0 = [s * 0.06, 0.058], tk = [[T0[0], T0[1], 0.012], [s * 0.078, 0.075, 0.02], [s * 0.088, 0.1, 0.022], [s * 0.084, 0.125, 0.018]];
    line(tk, 0.011, '#FFF6E0', {ink: true}); B.part(G.cone(0.011, 0.03, 6), '#FFF6E0', J.head, fp(s * 0.08, 0.14, 0.016).toArray(), [-0.25, 0, s * 0.2], null, {kind: 'gloss'});
    B.part(G.cyl(0.014, 0.014, 0.012, 8), GOLD, J.head, fp(s * 0.062, 0.06, 0.012).toArray(), [Math.PI / 2, 0, 0], null, {kind: 'gloss'}); }   /* gold tusk cuff */
  line([[-0.03, 0.24], [-0.012, 0.222], [0, 0.205], [0.012, 0.222], [0.03, 0.24]], 0.007, KR);   /* forehead flame V */
  B.part(G.ball(1), skin[2], J.head, fp(0, 0.108, -0.006).toArray(), null, [0.026, 0.02, 0.022], {kind: fk});   /* bulb nose */
  line([[-0.08, 0.072], [-0.04, 0.084], [0, 0.088], [0.04, 0.084], [0.08, 0.072]], 0.007, KR);   /* upper lip */
  line([[-0.07, 0.036], [-0.035, 0.026], [0, 0.023], [0.035, 0.026], [0.07, 0.036]], 0.008, KR);   /* lower lip */
  line([[-0.075, 0.03], [-0.04, 0.018], [0, 0.015], [0.04, 0.018], [0.075, 0.03]], 0.003, GOLD, {});
  for(let i = 0; i < 9; i++){ const x = (i - 4) * 0.026, yE = 0.06 - 0.074 * Math.sqrt(Math.max(0, 1 - (x / 0.13) ** 2)) + 0.004; B.part(G.ball(0), i % 2 ? KR : SH.green, J.head, fp(x, yE, 0.0).toArray(), [0, 0, 0], [0.013, 0.01, 0.008], {ink: false, kind: 'gloss'}); }   /* scalloped kanok chin */
  J.jaw = B.joint(J.head, [0, 0.055, 0.152]); B.part(G.box(0.12, 0.03, 0.03), '#7A1E1E', J.jaw, [0, 0, 0.0]);
  for(let i = 0; i < 5; i++) B.part(G.box(0.018, 0.016, 0.012), '#FFFFFF', J.jaw, [(i - 2) * 0.021, 0.01, 0.014], null, null, {ink: false});
  /* 👑 crown */
  J.crown = B.joint(J.head, [0, 0.235, -0.01]);
  B.part(G.cyl(0.13, 0.135, 0.04, 12), GOLD, J.crown, [0, 0, 0], null, null, {kind: 'gloss'});
  for(const x of [-0.08, 0, 0.08]) B.part(G.ball(0), '#E63946', J.crown, [x, 0, 0.128], null, [0.016, 0.016, 0.01], {ink: false, kind: 'gloss'});
  const n = 4 + form; let y = 0.02; for(let i = 0; i < n; i++){ const r = 0.11 * (1 - i / (n + 1.4)), h = 0.045 - i * 0.003;
    B.part(G.cyl(r * 0.86, r, h, 10), GOLD, J.crown, [0, y + h / 2, 0], null, null, {kind: 'gloss'}); B.part(G.cyl(r * 0.9, r * 0.9, 0.008, 10), i % 2 ? SH.red : SH.green, J.crown, [0, y + h * 0.5, 0], null, null, {ink: false}); y += h; }
  B.part(G.cone(0.022, 0.12 + form * 0.04, 8), GOLD, J.crown, [0, y + 0.06 + form * 0.02, 0], null, null, {kind: 'gloss'});
  for(const s of [-1, 1]) B.part(G.box(0.02, 0.1, 0.07), GOLD, J.head, [s * 0.15, 0.17, -0.02], [0, 0, s * 0.35], null, {kind: 'gloss'});
  /* 🐦 Hornboom in the crown */
  J.bird = B.joint(J.crown, [0.07, 0.075, -0.1]); J.bird.rotation.y = 0.9; J.bird.scale.setScalar(1.5);
  B.part(G.ball(1), '#22232E', J.bird, [0, 0, 0], null, [0.025, 0.022, 0.03]); B.part(G.ball(1), '#F4F1E8', J.bird, [0, -0.006, 0.01], null, [0.018, 0.012, 0.02], {ink: false});
  B.part(G.cone(0.009, 0.04, 5), '#FFC93C', J.bird, [0, 0.003, 0.045], [Math.PI / 2, 0, 0]); B.part(G.box(0.012, 0.018, 0.032), '#FFC93C', J.bird, [0, 0.02, 0.03], null, null, {ink: false});
  B.part(G.cyl(0.055, 0.04, 0.02, 8), '#8A6A3A', J.crown, [0.07, 0.055, -0.1]);
  /* ✦ ev2: glowing cracks (green core power seeping out) + tiles falling + tiles already fallen */
  const glowTube = (par, pts, w) => { const V = pts.map(p => new T.Vector3(...p)); B.part(new T.TubeGeometry(new T.CatmullRomCurve3(V, false, 'catmullrom', 0.1), V.length * 3, w || 0.007, 4, false), RC.glow, par, null, null, null, {ink: false, m: {emissive: RC.e, emissiveIntensity: 1.4}}); };
  const onT = (a, y, r) => [Math.sin(a) * (r + 0.007), y, Math.cos(a) * (r + 0.007)];
  if(form === 1){ [[-0.9, 0.0], [0.4, 0.9], [2.2, -0.5], [3.4, 0.6], [-2.3, 0.4], [0.05, 0.3]].forEach(([a0, da], k) => { const pts = []; for(let i = 0; i < 6; i++){ const y = (k === 5 ? 0.2 : 0.26) - i * 0.045, a = a0 + da * i * 0.12 + (i % 2 ? 0.12 : -0.12); pts.push(onT(a, y, 0.197 - Math.max(0, y - 0.2) * 0.6)); } glowTube(J.torso, pts); });
    for(const L of [J.legL, J.legR]) glowTube(L, [0, 1, 2, 3, 4].map(i => onT(0.3 + (i % 2 ? 0.25 : -0.2), -0.02 - i * 0.04, 0.072)));
    for(const A of [J.armL, J.armR]) glowTube(A, [0, 1, 2, 3].map(i => onT((i % 2 ? 0.3 : -0.3), -0.02 - i * 0.045, 0.05)));
    J.falling = []; for(let i = 0; i < 5; i++){ const a2 = 0.6 + i * 1.3, j = B.joint(J.body, [Math.sin(a2) * 0.24, 0.05 + (i % 3) * 0.07, Math.cos(a2) * 0.24]); B.part(G.box(0.03, 0.026, 0.008), pick(hash(i, 3), [SH.blue, SH.orange, SH.white, SH.green]), j, null, [i, i * 2, 0], null, {kind: 'gloss'}); j.userData.y0 = j.position.y; j.userData.k = i * 0.37; J.falling.push(j); }
    for(let i = 0; i < 14; i++){ const a2 = i * 2.4, rr = 0.2 + hash(i, 7) * 0.16; B.part(G.box(0.028, 0.006, 0.024), pick(hash(i, 9), [SH.blue, SH.orange, SH.white, SH.green, SH.red, SH.gold]), R, [Math.sin(a2) * rr, 0.003, Math.cos(a2) * rr], [0, a2, 0], null, {kind: 'gloss', under: true}); } }
  /* ✦✦ ev3: core powers the body — glowing veins from the heart out to the shoulders, belly and legs · gold accessories · aura · shards left round his feet */
  if(awake){ const H0 = [0, 0.15, 0.2];
    [[0.15, 0.24, 0.13], [-0.15, 0.24, 0.13], [0.12, 0.04, 0.17], [-0.12, 0.04, 0.17], [0.19, 0.14, 0.04], [-0.19, 0.14, 0.04]].forEach(([x, y2, z]) => glowTube(J.torso, [H0, [x * 0.45, (0.15 + y2) / 2 + 0.015, 0.2], [x, y2, z]], 0.006));
    for(const L of [J.legL, J.legR]) glowTube(L, [[0, 0.0, 0.07], [0.015, -0.07, 0.072], [-0.01, -0.14, 0.068], [0, -0.19, 0.063]], 0.005);
    for(const A of [J.armL, J.armR]) glowTube(A, [[0, -0.01, 0.05], [0.01, -0.07, 0.05], [0, -0.15, 0.046]], 0.005);
    B.part(new T.TorusGeometry(0.115, 0.012, 6, 20), GOLD, J.torso, [0, 0.262, 0.015], [Math.PI / 2 + 0.2, 0, 0], null, {kind: 'gloss'});   /* necklace */
    for(let i = -3; i <= 3; i++) B.part(G.cone(0.012, 0.035, 5), GOLD, J.torso, [Math.sin(i * 0.28) * 0.12, 0.235 - Math.abs(i) * 0.004, 0.105 + Math.cos(i * 0.28) * 0.02], [Math.PI, 0, 0], null, {kind: 'gloss'});
    for(const s of [-1, 1]) B.part(G.box(0.03, 0.27, 0.012), GOLD, J.torso, [s * 0.075, 0.13, 0.19], [-0.08, 0, s * 0.45], null, {kind: 'gloss'});   /* chest harness, crossing at the core */
    for(let i = -2; i <= 2; i++) B.part(G.ball(0), i ? SH.green : RC.hot, J.torso, [Math.sin(i * 0.35) * 0.2, 0.02, Math.cos(i * 0.35) * 0.2], null, [0.016, 0.016, 0.01], {ink: false, kind: 'gloss'});   /* belt gems */
    J.aura = B.joint(J.torso, [0, 0.3, -0.14]); for(let i = 0; i < 11; i++){ const a2 = (i - 5) * 0.32; B.part(G.cone(0.055, 0.22, 5), i % 2 ? RC.glow : '#FFC23D', J.aura, [Math.sin(a2) * 0.3, Math.cos(a2) * 0.3 - 0.05, 0], [0, 0, -a2], [1, 1, 0.3], {ink: false, m: {emissive: i % 2 ? RC.e : '#FF9F1C', emissiveIntensity: 1.2}}); }
    for(let i = 0; i < 16; i++){ const a2 = i * 2.4, rr = 0.26 + hash(i, 5) * 0.22; B.part(G.box(0.028, 0.006, 0.024), pick(hash(i, 2), [SH.blue, SH.orange, SH.white, SH.green, SH.red]), R, [Math.sin(a2) * rr, 0.003, Math.cos(a2) * rr], [0, a2, 0], null, {kind: 'gloss', under: true}); }
    /* 💥 the burst: tiles + a ground shock ring, shown only during 'shake' */
    J.flyTiles = []; for(let i = 0; i < 18; i++){ const a2 = i / 18 * TAU, j = B.joint(R, [Math.sin(a2) * 0.2, 0.3 + (i % 4) * 0.08, Math.cos(a2) * 0.2]); B.part(G.box(0.045, 0.04, 0.01), pick(hash(i, 4), [SH.blue, SH.orange, SH.white, SH.green, SH.red, SH.gold]), j, null, [0, a2, 0], null, {kind: 'gloss'}); j.userData.a = a2; j.userData.y0 = j.position.y; J.flyTiles.push(j); }
    J.guard = B.joint(J.torso, [0, 0.2, 0.32]); for(const [r, w] of [[0.24, 0.012], [0.17, 0.007]]) B.part(new T.TorusGeometry(r, w, 4, 28), '#7FD3FF', J.guard, null, null, null, {ink: false, m: {emissive: '#3A9BFF', emissiveIntensity: 1.4}});   /* 🔵 Four-Arm Guard glow */
    J.shock = B.joint(R, [0, 0.01, 0]); B.part(new T.TorusGeometry(1, 0.04, 4, 24), RC.hot, J.shock, null, [Math.PI / 2, 0, 0], null, {ink: false, m: {emissive: RC.e, emissiveIntensity: 1.6}}); }
  /* 🏺 ev1 loose tile (idle gag) */
  if(form === 0){ J.tile = B.joint(J.torso, [-0.12, 0.2, 0.13]); B.part(G.box(0.03, 0.03, 0.01), SH.orange, J.tile, [0, 0, 0], [0, -0.6, 0], null, {kind: 'gloss'}); }
  /* 😵 faint: a ground thud ring of dust + porcelain bits popping off his back */
  J.thud = B.joint(R, [0, 0.01, -0.45]); for(let i = 0; i < 10; i++){ const a2 = i / 10 * TAU; B.part(G.ball(1), '#E6D3AE', J.thud, [Math.sin(a2) * 0.28, 0.02, Math.cos(a2) * 0.2], null, [0.06, 0.045, 0.06], {ink: false, under: true}); }
  J.thudBits = []; for(let i = 0; i < 6; i++){ const j = B.joint(R, [((i % 3) - 1) * 0.15, 0.1, -0.3 - (i >> 1) * 0.12]); B.part(G.box(0.03, 0.026, 0.008), pick(hash(i, 6), awake ? [GOLD, JADE[0], '#7CFFB2'] : [SH.blue, SH.orange, SH.white, SH.red]), j, null, [i, i, 0], null, {kind: 'gloss', under: true}); j.userData.p = j.position.clone(); j.userData.i = i; J.thudBits.push(j); }
  /* 🥁 tap dust */
  J.dust = B.joint(R, [-0.22, 0.02, 0.18]); for(const [x, z, r] of [[0, 0, 0.04], [0.05, 0.02, 0.03], [-0.04, 0.03, 0.03]]) B.part(G.ball(1), '#E6D3AE', J.dust, [x, 0.02, z], null, [r, r * 0.7, r], {ink: false});
  const beat = [3.2, 1.6, 0.8][form];
  return {J, form, move: 'biped', hook(C, pose, t, k){ const J = C.J, slow = form === 0 ? 0.6 : 1;
    const hb = (t % beat) / beat, pulse = Math.exp(-hb * 9) + 0.6 * Math.exp(-Math.max(0, hb - 0.12) * 12) * (hb > 0.12 ? 1 : 0);
    J.heart.scale.setScalar(0.8 + pulse * [0.25, 0.6, 0.9][form]); if(J.coreGlow) J.coreGlow.scale.setScalar(0.85 + pulse * 0.4);
    J.dust.visible = false; J.bird.rotation.x = 0; J.bird.position.y = 0.075;
    if(J.aura){ J.aura.rotation.z = Math.sin(t * 2) * 0.05; J.aura.scale.setScalar(1 + pulse * 0.08); }
    if(J.falling) J.falling.forEach(j => { const f = frac(t * 0.5 + j.userData.k); j.position.y = j.userData.y0 - f * f * 0.4; j.rotation.x = f * 6; j.visible = j.position.y > 0.01; });
    if(J.flyTiles) J.flyTiles.forEach(j => { j.visible = false; }); if(J.shock) J.shock.visible = false;
    let eye = form === 0 && (pose === 'idle' || pose === 'tap' || pose === 'walk') ? 'half' : null;   /* 🏺 half-asleep: the slow heart */
    if(pose === 'idle' || pose === 'tap'){ const ph = (t * slow) % 3, tap = Math.max(0, Math.sin(ph * Math.PI * 2)) * (ph < 2.2 ? 1 : 0);
      J.armR.rotation.x = -0.12 - tap * 0.22; J.armR.rotation.z = -0.32; J.armR.userData.el.rotation.x = -0.3 - tap * 0.2; J.dust.visible = tap < 0.08 && ph < 2.2; J.dust.scale.setScalar(0.8 + (1 - tap) * 0.4); J.armL.rotation.z = 0.25;
      if(J.tile && pose === 'idle'){ const g = (t * 0.25) % 1, out = S(0.6, 0.68, g) * (1 - S(0.85, 0.92, g)); J.tile.position.z = 0.13 + out * 0.05; J.tile.rotation.x = out * 0.6;
        if(out > 0.3){ J.armL.rotation.x = -1.2 * out; J.armL.rotation.z = -0.5 * out; } } }
    if(pose === 'nest'){ const k2 = S(0, 0.4, t); J.armL.rotation.x = -2.5 * k2; J.armL.rotation.z = 0.55 * k2; J.armL.userData.el.rotation.x = -1.9 * k2; J.armL.userData.el.rotation.z = -0.6 * k2; J.armR.rotation.x = -0.1; J.armR.rotation.z = -0.3; J.armR.userData.el.rotation.x = -0.3; J.head.rotation.x = 0.15 * k2;
      J.bird.position.y = 0.075 + Math.max(0, Math.sin(t * 9)) * 0.02; J.bird.rotation.x = -0.4; eye = 'wide'; }
    if(pose === 'sleep') J.bird.rotation.x = 0.5;
    J.thud.visible = false; J.thudBits.forEach(j => { j.visible = false; });
    if(pose === 'faint'){   /* 😵 topples BACK (not sideways): sway → fall → THUD (dust ring + bits pop) → the Hornboom circles dizzy over his head */
      const sw = S(0, 0.15, t) * (1 - S(0.15, 0.3, t)), k4 = S(0.2, 0.75, t) * (S(0.2, 0.75, t)), hit = S(0.72, 1.4, t);
      C.rig.rotation.z = 0; C.rig.position.x = 0; C.rig.position.y = 0; C.rig.rotation.x = 0.12 * sw - 1.5 * k4 + Math.sin(Math.min(1, hit) * Math.PI) * 0.06;
      J.armL.rotation.z = 0.25 + 1.0 * k4; J.armR.rotation.z = -0.32 - 1.0 * k4; J.armL.rotation.x = -0.6 * k4; J.armR.rotation.x = -0.6 * k4; J.legL.rotation.x = -0.25 * k4; J.legR.rotation.x = -0.15 * k4;
      const th = C.rig.rotation.x, lf = (C.lift || 0) / C.H, cs = Math.cos(th), sn = Math.sin(th), toRig = (o, x, y, z) => { y -= lf; o.position.set(x, y * cs + z * sn, -y * sn + z * cs); o.rotation.x = -th; };   /* effects stay on the GROUND while he turns */
      J.thud.visible = hit > 0.01 && hit < 0.95; J.thud.scale.setScalar(0.6 + hit * 1.1); toRig(J.thud, 0, 0.01, -0.5);
      J.thudBits.forEach(j => { const f = hit, i = j.userData.i; j.visible = f > 0.01 && f < 0.97; toRig(j, j.userData.p.x * (1 + f * 1.5), 0.05 + Math.sin(f * Math.PI) * (0.15 + i * 0.03), j.userData.p.z - 0.2 - f * 0.15); j.rotation.y = f * 5; });
      if(t > 0.9){ const w = (t - 0.9) * 5; J.bird.position.set(0.07 + Math.cos(w) * 0.12, 0.2, -0.1 + Math.sin(w) * 0.12); J.bird.rotation.y = -w; }
      eye = t > 0.2 ? 'x' : 'squeeze'; }
    if(pose === 'shake' && J.flyTiles){   /* 💥 ✦✦ explosive reveal: shiver → BURST (tiles fly, shock ring, core flares) → arms flung wide */
      const sh = 1 - S(0.35, 0.45, t), k3 = S(0.42, 1.3, t); C.rig.rotation.z = Math.sin(t * 45) * 0.035 * sh;
      J.flyTiles.forEach(j => { j.visible = k3 > 0.01 && k3 < 0.98; const a2 = j.userData.a; j.position.x = Math.sin(a2) * (0.2 + k3 * 0.9); j.position.z = Math.cos(a2) * (0.2 + k3 * 0.9); j.position.y = j.userData.y0 + Math.sin(k3 * Math.PI) * 0.3 - k3 * 0.25; j.rotation.set(k3 * 9, k3 * 7, 0); });
      J.shock.visible = k3 > 0.01 && k3 < 0.8; J.shock.scale.setScalar(0.2 + k3 * 1.1); J.heart.scale.setScalar(1 + (1 - k3) * 1.4 * (t > 0.42 ? 1 : 0));
      const fl = S(0.4, 0.5, t); J.armL.rotation.z = 1.1 * fl; J.armR.rotation.z = -1.1 * fl; J.armL.rotation.x = -0.6 * fl; J.armR.rotation.x = -0.6 * fl; 
      eye = t < 0.42 ? 'squeeze' : 'wide'; }
    if(pose === 'attack'){ J.dust.visible = k.S(0.45, 0.55, t) > 0.5 && t < 0.8; J.dust.scale.setScalar(1.6); J.dust.position.z = 0.32; }
    if(J.arm2L){ const L2 = J.arm2L, R2 = J.arm2R, eL = L2.userData.el, eR = R2.userData.el;   /* rest = fanned out to the sides and a little back, forearms up (a temple-guardian fan) */
      L2.rotation.set(0.35, 0, 1.2); R2.rotation.set(0.35, 0, -1.2); eL.rotation.set(-0.3, 0, 1.3); eR.rotation.set(-0.3, 0, -1.3);   /* upper arm out + back, forearm UP: a fan behind the main arms (never on top of them) */
      const br2 = Math.sin(t * 1.3) * 0.08; L2.rotation.z += br2; R2.rotation.z -= br2;
      if(pose === 'walk'){ L2.rotation.x += Math.sin(k.gait) * 0.35; R2.rotation.x -= Math.sin(k.gait) * 0.35; }
      if(pose === 'attack'){ const an = k.S(0, 0.4, t) * (1 - k.S(0.42, 0.52, t)), ht = k.S(0.42, 0.52, t); L2.rotation.x += 0.6 * an - 0.9 * ht; R2.rotation.x += 0.6 * an - 0.9 * ht; L2.rotation.z -= 0.3 * ht; R2.rotation.z += 0.3 * ht; }   /* swing back with the wind-up, punch forward on the slam */
      if(pose === 'guard'){ const g2 = k.S(0, 0.3, t); for(const [A1, s] of [[J.armL, 1], [J.armR, -1]]){ A1.rotation.x = -1.6 * g2; A1.rotation.z = -s * 0.5 * g2; A1.userData.el.rotation.x = -1.3 * g2; A1.userData.el.rotation.z = -s * 0.4 * g2; }
        for(const [A2, s] of [[L2, 1], [R2, -1]]){ A2.rotation.set(0.35 - 1.3 * g2, 0, s * (1.2 - 1.3 * g2)); A2.userData.el.rotation.set(-0.3 - 0.9 * g2, 0, s * (1.3 - 1.8 * g2)); }
        if(J.guard){ J.guard.visible = g2 > 0.3; J.guard.scale.setScalar(0.8 + g2 * 0.3 + Math.sin(t * 6) * 0.03); } eye = 'squeeze'; }   /* 🙏 Four-Arm Guard: all four cross, blue glow → don't hit */
      if(pose === 'shake'){ const fl = k.S(0.4, 0.5, t); L2.rotation.z += 0.5 * fl; R2.rotation.z -= 0.5 * fl; }
      if(pose === 'faint'){ L2.rotation.z += 0.6; R2.rotation.z -= 0.6; } }
    if(J.guard && pose !== 'guard') J.guard.visible = false;
    return eye ? {eye} : null; }}; }
BUILD.grandyak = grandyak;
CH.CR_BUILD.push('grandyak');
Object.assign(CH, {BOSS_BUILD: ['grandyak'], BOSS_FORMS: {grandyak: ['🏺 Porcelain Yak', '✦ Cracked Porcelain', '✦✦ Awakened']}, BOSS_POSES: ['tap', 'nest', 'shake', 'guard'], bossPaint: paint});
return CH; }};
})();
