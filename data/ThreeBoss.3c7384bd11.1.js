
/* 👹 ThreeBoss — region bosses in 3D on the ThreeCreature pipeline (one baked mesh + one ink = 2 calls) · 3d-yk Grand Yak (lore 4 §43b porcelain ladder) */
(function(){
'use strict';
if(window.ThreeBoss) return;
window.ThreeBoss = {version: '3d-ykb', make(K, CH){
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
/* 👹 the khon-yak head + crown + 🐦 Hornboom — shared by every form (3d-as: ✦✦✦ Asurapaksi wears the same face, a 7-tier crown) */
function yakHead(B, J, form, awake, skin){
  J.head = B.joint(J.torso, [0, 0.29, 0.02]);
  const face = ['#5CC28F', '#49B884', '#36A874', '#36A874'][form], fk = awake ? 'matte' : 'gloss';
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
}
function grandyak(B, R, c, opt){ if(((opt && opt.form) | 0) >= 3) return asurapaksi(B, R, c, opt);
  const J = {}, form = Math.max(0, Math.min(2, (opt && opt.form) | 0)), skin = JADE, awake = form >= 2, glossK = awake ? 'matte' : 'gloss';
  const core = ['#6A1E1A', '#FF4A30', '#FFD0B8'][form], coreE = [0.2, 1.1, 2.0][form];   /* 🔴 the core: dim ember → bright → blazing (Aowu 10:40: red = the road to the Asura form) */
  const tiled = (geo, kind) => paint(geo, bandFn(BANDS[kind + (awake ? '3' : '')]));
  /* legs: wide stance · porcelain pants (border · lozenge field · cuff) */
  J.body = B.joint(R, [0, 0.3, 0]);
  const leg = (s) => { const j = B.joint(J.body, [s * 0.1, -0.02, 0], s > 0 ? 'legL' : 'legR'), kn = B.joint(j, [0, -0.12, 0], s > 0 ? 'knL' : 'knR');   /* 🦵 3d-ykb: a real knee */
    const pants = B.part(tiled(new T.CylinderGeometry(0.075, 0.066, 0.2, 20, 10), 'pants'), SH.white, j, [0, -0.1, 0], null, null, {kind: glossK, bend: [{y: -0.02, r: 0.03, up: J.body, down: j}, {y: -0.12, r: 0.035, up: j, down: kn}]});   /* soft hip + knee */
    const rL = y => 0.066 + (y + 0.2) / 0.2 * 0.009;   /* joint space: top y 0 r 0.075 · bottom y -0.2 r 0.066 */
    if(!awake){ for(let row = 0; row < 3; row++) for(let i = 0; i < 9; i++){ const a2 = i / 9 * TAU + row * 0.35, k = s * 100 + row * 10 + i; if(form === 1 && hash(k, 3) > 0.75) continue;
        onSurf(B, j, rL, a2, -0.06 - row * 0.04, 0, 0, G.box(0.024, 0.024, 0.006), row % 2 ? SH.green : SH.orange, null, Math.PI / 4); }   /* lozenges */
      for(let i = 0; i < 12; i++) onSurf(B, j, rL, i / 12 * TAU, -0.172, 0, 0, G.cone(0.011, 0.022, 3), i % 2 ? SH.orange : SH.red, [1, 1, 0.12], 0, {lift: 0.001}); }   /* cuff kanok */
    else for(let i = 0; i < 8; i++) for(const sg of [-1, 1]) onSurf(B, j, rL, i / 8 * TAU, -0.11, 0, 0, G.box(0.004, 0.06, 0.003), JADE[2], null, sg * 0.6, {kind: 'matte'});   /* ✦✦ tattoo X marks */
    B.part(G.cyl(0.05, 0.055, 0.08, 8), skin[1], j, [0, -0.22, 0]);
    B.part(G.ball(1), awake ? JADE[2] : '#3E2A1E', j, [0, -0.27, 0.03], null, [0.07, 0.035, 0.09]);
    B.part(G.cyl(0.058, 0.058, 0.02, 10), GOLD, j, [0, -0.2, 0], null, null, {kind: 'gloss'});
    if(awake){ B.part(new T.TorusGeometry(0.056, 0.01, 5, 14), GOLD, j, [0, -0.245, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'}); for(let i = 0; i < 5; i++){ const a2 = i / 5 * TAU; B.part(G.ball(0), GOLD, j, [Math.sin(a2) * 0.058, -0.258, Math.cos(a2) * 0.058], null, [0.008, 0.012, 0.008], {ink: false, kind: 'gloss'}); } }   /* gold anklets with bells */
    j.updateMatrixWorld(true); for(const m of j.children.slice()) if(m.isMesh && m !== pants && m.position.y < -0.112) kn.attach(m);   /* everything below the knee rides the shin */
    j.userData.kn = kn; return j; };
  J.legL = leg(1); J.legR = leg(-1); J.knL = J.legL.userData.kn; J.knR = J.legR.userData.kn;
  /* torso: one porcelain coat whose pattern follows the costume */
  J.torso = B.joint(J.body, [0, 0.02, 0]);
  const TP = [[0.0, -0.04], [0.17, -0.04], [0.18, 0.0], [0.19, 0.04], [0.197, 0.09], [0.2, 0.14], [0.197, 0.18], [0.19, 0.22], [0.17, 0.25], [0.15, 0.27], [0.0, 0.29]];
  const dense = TP.reduce((o, p, i, A) => { if(i){ const q = A[i - 1]; for(let k = 1; k < 5; k++) o.push([q[0] + (p[0] - q[0]) * k / 5, q[1] + (p[1] - q[1]) * k / 5]); } o.push(p); return o; }, []);
  B.part(tiled(G.lathe(dense, 40), 'torso'), SH.white, J.torso, [0, 0, 0], null, null, {kind: glossK, bend: [{y: 0.0, r: 0.035, up: J.torso, down: J.body}]});   /* soft waist */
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
  if(form >= 1){ J.coreGlow = B.joint(J.torso, [0, 0.15, 0.205]); B.part(G.disc(1, 0.002, 16), RC.glow, J.coreGlow, [0, 0, 0], [Math.PI / 2, 0, 0], [0.056, 1, 0.056], {ink: false, m: {emissive: RC.e, emissiveIntensity: 1.4}}); }   /* 3d-as: ring red like the core */
  /* 🧣 old red cape over the folded wings */
  J.cape = B.joint(J.torso, [0, 0.27, -0.12]);
  B.part(new T.CylinderGeometry(0.2, 0.25, 0.34, 12, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), '#B5302A', J.cape, [0, -0.17, 0.12]);
  B.part(new T.CylinderGeometry(0.252, 0.252, 0.03, 12, 1, true, Math.PI / 2 + 0.25, Math.PI - 0.5), GOLD, J.cape, [0, -0.33, 0.12], null, null, {kind: 'gloss'});
  for(const s of [-1, 1]) for(let i = 0; i < 3; i++) B.part(G.ball(1), i % 2 ? '#F4EEDF' : '#D9CFB8', J.cape, [s * (0.07 + i * 0.05), 0.03 - i * 0.02, 0.0], [0.4, 0, s * (0.5 + i * 0.3)], [0.022, 0.045, 0.01]);
  /* arms: porcelain sleeves (ev1/2) · tattooed jade + gold armlets (ev3) */
  const arm = (s, y, name, low) => { const j = B.joint(J.torso, [s * 0.2, y, 0.02], name), r = low ? 0.04 : 0.05, el = B.joint(j, [0, -0.16, 0]);
    B.part(tiled(new T.CylinderGeometry(r, r * 0.9, 0.16, 14, 8), 'sleeve'), SH.white, j, [0, -0.08, 0], null, null, {kind: glossK, bend: [{y: 0.0, r: 0.03, up: J.torso, down: j}, {y: -0.16, r: 0.035, up: j, down: el}]});   /* soft shoulder + elbow */
    const rS = y => r * 0.9 + (y + 0.16) / 0.16 * r * 0.1;
    if(!awake) for(let i = 0; i < 7; i++){ if(form === 1 && hash(i, name.length) > 0.7) continue; onSurf(B, j, rS, i / 7 * TAU, -0.11, 0, 0, G.box(0.02, 0.02, 0.005), i % 2 ? SH.mint : SH.white, null, Math.PI / 4); }
    if(awake) B.part(new T.TorusGeometry(r * 1.02, 0.012, 5, 14), GOLD, j, [0, -0.06, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});   /* armlet */
    B.part(G.cyl(r * 0.85, r * 0.75, 0.13, 8), skin[1], el, [0, -0.065, 0]);
    B.part(G.cyl(r * 0.95, r * 0.95, 0.025, 8), GOLD, el, [0, -0.1, 0], null, null, {kind: 'gloss'});
    B.part(G.ball(1), skin[0], el, [0, -0.15, 0.01], null, [r * 1.15, r * 1.1, r * 1.15]); j.userData.el = el; return j; };
  J.armL = arm(1, 0.22, 'armL'); J.armR = arm(-1, 0.22, 'armR');
  if(awake){   /* 🦾 the 2nd pair grows from the SHOULDER BLADES: its own socket just behind + below the main shoulder, a gold cap over it, fanned out — every arm = shoulder · elbow · hand (3 joints) */
    const arm2 = (s, name) => { const j = B.joint(J.torso, [s * 0.165, 0.19, -0.075], name), r = 0.042, el = B.joint(j, [0, -0.15, 0]);
      B.part(G.ball(1), GOLD, J.torso, [s * 0.165, 0.2, -0.085], null, [0.06, 0.04, 0.06], {kind: 'gloss'});   /* shoulder-blade cap */
      B.part(new T.CylinderGeometry(r, r * 0.9, 0.15, 8, 6), JADE[1], j, [0, -0.075, 0], null, null, {bend: [{y: 0.0, r: 0.025, up: J.torso, down: j}, {y: -0.15, r: 0.03, up: j, down: el}]}); B.part(new T.TorusGeometry(r * 1.02, 0.011, 5, 14), GOLD, j, [0, -0.05, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
      B.part(G.cyl(r * 0.85, r * 0.75, 0.12, 8), JADE[1], el, [0, -0.06, 0]); B.part(G.cyl(r * 0.95, r * 0.95, 0.022, 8), GOLD, el, [0, -0.095, 0], null, null, {kind: 'gloss'});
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
  yakHead(B, J, form, awake, skin);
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
  /* 🌬️🪨⛰️ 3d-ykb: Whisper Gust · Rock Rain · Hill Stomp (lore 4 §43b blocks) — low-poly FX, few bones (≤ 6 more), hidden outside their act */
  const FACE = ['#5CC28F', '#49B884', '#36A874'][form], AIR = '#EAF7FF', AIRE = '#BFE6FF';
  J.cheeks = B.joint(J.head, [0, 0.075, 0.105]); for(const s of [-1, 1]) B.part(G.ball(1), FACE, J.cheeks, [s * 0.098, 0, 0], null, [0.066, 0.056, 0.06], {kind: awake ? 'matte' : 'gloss'});   /* 😤 puffed cheeks */
  J.gust = B.joint(R, [0, 0.64, 0.22]);   /* 💨 the gale: curling wind streaks + a swirl ring + leaves, all on ONE joint (it stretches out) */
  for(let i = 0; i < 4; i++){ const P = [], sd = i % 2 ? 1 : -1, ox = (i - 1.5) * 0.045, oy = (i % 2 - 0.5) * 0.06;
    for(let q = 0; q <= 6; q++){ const z = q / 6, cu = q > 4 ? (q - 4) / 2 : 0; P.push(new T.Vector3(ox + Math.sin(cu * 2.6) * 0.05 * sd, oy + Math.sin(z * 5 + i) * 0.012 + (1 - Math.cos(cu * 2.6)) * 0.05, z * 0.9)); }
    B.part(new T.TubeGeometry(new T.CatmullRomCurve3(P), 8, 0.011 + (i % 2) * 0.004, 3, false), i % 2 ? AIR : AIRE, J.gust, null, null, null, {ink: false, under: true, m: {emissive: '#9FD8FF', emissiveIntensity: 0.6}}); }
  B.part(new T.TorusGeometry(0.09, 0.008, 3, 14), AIR, J.gust, [0, -0.02, 0.55], null, null, {ink: false, under: true, m: {emissive: '#9FD8FF', emissiveIntensity: 0.5}});   /* 🌀 swirl */
  [[0.09, 0.03, 0.35], [-0.1, -0.04, 0.6], [0.05, -0.07, 0.8], [-0.04, 0.06, 0.95]].forEach((p, i) => B.part(G.ball(0), i === 2 ? '#E8B923' : '#6CC04A', J.gust, p, [i, i * 2, i], [0.022, 0.004, 0.034], {under: true}));   /* 🍃 leaves + a gold bodhi leaf */
  /* 🪨 Rock Rain: 7 drop spots in front (the gaps = clear tiles) · shadows show at the stomp, then soft faceted pebbles drop in 2 waves, land "tok", bounce once */
  J.rainSpots = [[-0.55, 0.5], [0.02, 0.62], [0.55, 0.48], [-0.3, 0.98], [0.36, 0.95], [0.86, 0.86], [-0.86, 0.84]];   /* × C.H = metres from his feet, his front = +z */
  const disc = new T.CircleGeometry(1, 8); disc.rotateX(-Math.PI / 2);
  J.rainSh = B.joint(R, [0, 0.004, 0]); J.rainWave = [B.joint(R, [0, 1.4, 0]), B.joint(R, [0, 1.4, 0])];
  J.rainSpots.forEach(([x, z], i) => { B.part(disc.clone(), '#2B2433', J.rainSh, [x, 0, z], null, [0.075, 1, 0.075], {ink: false, under: true});
    B.part(G.ball(0), pick(hash(i, 8), ['#B9A58A', '#A08E78', '#C98B5A', '#D9C7A6']), J.rainWave[i % 2], [x, 0.06, z], [i, i * 0.7, 0], [0.075, 0.06, 0.07], {under: true}); });
  disc.dispose();
  /* ⛰️ Flattened-Hill Stomp (✦✦ only): 3 rings of earth on ONE joint — it grows, so the OUTER ring reaches you first, then 2, then 3 (jump each) */
  if(awake){ J.rip = B.joint(R, [0, 0.01, 0]); [1, 0.68, 0.36].forEach((r, i) => B.part(new T.TorusGeometry(r, 0.03 - i * 0.004, 3, 24), i ? '#C08A4A' : '#B5793A', J.rip, null, [Math.PI / 2, 0, 0], [1, 1, 0.9], {under: true, m: {emissive: '#FFB020', emissiveIntensity: 0.25}})); }
  /* 🥁 tap dust */
  J.dust = B.joint(R, [-0.22, 0.02, 0.18]); for(const [x, z, r] of [[0, 0, 0.04], [0.05, 0.02, 0.03], [-0.04, 0.03, 0.03]]) B.part(G.ball(1), '#E6D3AE', J.dust, [x, 0.02, z], null, [r, r * 0.7, r], {ink: false});
  const beat = [3.2, 1.6, 0.8][form];
  return {J, form, move: 'biped', hook(C, pose, t, k){ const J = C.J, slow = form === 0 ? 0.6 : 1;
    const hb = (t % beat) / beat, pulse = Math.exp(-hb * 9) + 0.6 * Math.exp(-Math.max(0, hb - 0.12) * 12) * (hb > 0.12 ? 1 : 0);
    J.heart.scale.setScalar(0.8 + pulse * [0.25, 0.6, 0.9][form]); if(J.coreGlow) J.coreGlow.scale.setScalar(0.85 + pulse * 0.4);
    J.dust.visible = false; J.bird.rotation.x = 0; J.bird.position.y = 0.075;
    if(J.aura){ J.aura.rotation.z = Math.sin(t * 2) * 0.05; J.aura.scale.setScalar(1 + pulse * 0.08); }
    if(J.falling) J.falling.forEach(j => { const f = frac((C.clock != null ? C.clock : t) * 0.5 + j.userData.k);   /* 3d-cr1: chips fall on the creature clock (an act no longer restarts them) */
     j.position.y = j.userData.y0 - f * f * 0.4; j.rotation.x = f * TAU; j.visible = j.position.y > 0.01 && f > 0.03 && f < 0.97; });   /* 3d-cr1: one whole tumble per fall + hidden at the wrap (no 0.33 rad pop on respawn) */
    if(J.flyTiles) J.flyTiles.forEach(j => { j.visible = false; }); if(J.shock) J.shock.visible = false;
    let eye = form === 0 && (pose === 'idle' || pose === 'tap' || pose === 'walk') ? 'half' : null;   /* 🏺 half-asleep: the slow heart */
    if(pose === 'idle' || pose === 'tap'){ const ph = (t * slow) % 3, tap = Math.max(0, Math.sin(ph * Math.PI * 2)) * (ph < 2.2 ? 1 : 0);
      J.armR.rotation.x = -0.12 - tap * 0.22; J.armR.rotation.z = -0.32; J.armR.userData.el.rotation.x = -0.3 - tap * 0.2; J.dust.visible = tap < 0.08 && ph < 2.2; J.dust.scale.setScalar(0.8 + (1 - tap) * 0.4); J.armL.rotation.z = 0.25;
      if(J.tile && pose === 'idle'){ const g = (t * 0.25) % 1, out = S(0.6, 0.68, g) * (1 - S(0.85, 0.92, g)); J.tile.position.z = 0.13 + out * 0.05; J.tile.rotation.x = out * 0.6;
        const w = S(0.05, 0.3, out); if(w > 0){ J.armL.rotation.x += (-1.2 * out - J.armL.rotation.x) * w; J.armL.rotation.z += (-0.5 * out - J.armL.rotation.z) * w; } } }   /* 3d-cr1: the arm eases in + out (was a 0.6 rad snap at out = 0.3) */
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
      if(t > 0.9){ const w = (t - 0.9) * 5, u = S(0.9, 1.05, t); J.bird.position.set(0.07 + Math.cos(w) * 0.12 * u, 0.075 + 0.125 * u, -0.1 + Math.sin(w) * 0.12 * u); J.bird.rotation.y = 0.9 + (-w - 0.9) * u; }   /* 3d-cr1: the bird takes off (was a 0.9 rad pop into its circle) */
      eye = t > 0.2 ? 'x' : 'squeeze'; }
    if(pose === 'shake' && J.flyTiles){   /* 💥 ✦✦ explosive reveal: shiver → BURST (tiles fly, shock ring, core flares) → arms flung wide */
      const sh = 1 - S(0.35, 0.45, t), k3 = S(0.42, 1.3, t); C.rig.rotation.z = Math.sin(t * 45) * 0.035 * sh;
      J.flyTiles.forEach(j => { j.visible = k3 > 0.01 && k3 < 0.98; const a2 = j.userData.a; j.position.x = Math.sin(a2) * (0.2 + k3 * 0.9); j.position.z = Math.cos(a2) * (0.2 + k3 * 0.9); j.position.y = j.userData.y0 + Math.sin(k3 * Math.PI) * 0.3 - k3 * 0.25; j.rotation.set(k3 * 9, k3 * 7, 0); });
      J.shock.visible = k3 > 0.01 && k3 < 0.8; J.shock.scale.setScalar(0.2 + k3 * 1.1); J.heart.scale.setScalar(1 + (1 - k3) * 1.4 * (t > 0.42 ? 1 : 0));
      const fl = S(0.4, 0.5, t); J.armL.rotation.z = 1.1 * fl; J.armR.rotation.z = -1.1 * fl; J.armL.rotation.x = -0.6 * fl; J.armR.rotation.x = -0.6 * fl; 
      eye = t < 0.42 ? 'squeeze' : 'wide'; }
    if(pose === 'attack'){ J.dust.visible = k.S(0.45, 0.55, t) > 0.5 && t < 0.8; J.dust.scale.setScalar(1.6); J.dust.position.z = 0.32; }
    J.cheeks.visible = false; J.gust.visible = false; J.rainSh.visible = false; J.rainWave.forEach(j => { j.visible = false; }); if(J.rip) J.rip.visible = false;
    const lf = () => (C.rig.position.y / C.H);   /* ground FX hang on the rig: undo his own lift so they stay on the floor */
    if(pose === 'whisper'){   /* 🌬️ Whisper Gust (✦): leans in "psst…", hand by the mouth, cheeks PUFF (tell 0–0.75) → "HOO" — a gale, not a whisper (0.8) → the gale pushes HIM back too → oops, hand over the mouth */
      const lean = S(0, 0.6, t) * (1 - S(0.75, 0.85, t)), blow = S(0.76, 0.84, t) * (1 - S(1.15, 1.4, t)), oops = S(1.2, 1.4, t) * (1 - S(1.75, 2.0, t));
      C.rig.rotation.x += 0.2 * lean - 0.16 * blow + 0.12 * oops; C.rig.position.z += (0.05 * lean - 0.06 * blow) * C.H;
      J.head.rotation.x += 0.12 * lean - 0.3 * blow + 0.25 * oops; J.head.rotation.y = 0.18 * lean;
      J.armL.rotation.x = -2.15 * lean - 1.6 * oops - 0.4 * blow; J.armL.rotation.z = -0.35 * lean - 0.6 * oops + 0.6 * blow; J.armL.userData.el.rotation.x = -1.75 * lean - 0.45 * oops; J.armL.userData.el.rotation.z = -0.5 * lean - 0.3 * oops;   /* oops = the hand goes OVER the mouth (solved in node: hand ≤ 2 cm from the lips) */
      J.armR.rotation.x = -0.15 - 0.3 * blow; J.armR.rotation.z = -0.32 - 0.25 * blow; J.armR.userData.el.rotation.x = -0.35;
      const pf = lean * (1 + Math.sin(t * 30) * 0.05 * S(0.45, 0.6, t)); J.cheeks.visible = pf > 0.05; J.cheeks.scale.set(1, 0.5 + pf * 0.6, 0.3 + pf * 0.9);
      J.jaw.rotation.x += 0.5 * blow;
      const g = S(0.78, 1.6, t); J.gust.visible = t > 0.79 && g < 0.97; J.gust.position.set(0, 0.64 - lf() - g * 0.22, 0.22 + g * 0.5); J.gust.rotation.set(0.2, Math.sin(g * 5) * 0.08, 0); J.gust.scale.set(1 + g * 1.3, 1 + g * 0.9, 0.12 + g * 2.3);
      eye = blow > 0.3 ? 'wide' : oops > 0.4 ? 'closed' : lean > 0.3 ? 'squeeze' : null; }
    if(pose === 'rockrain'){   /* 🪨 Rock Rain (✦): one big stomp — the right leg swings up and out (tell 0.05–0.55) → STOMP (0.6, dust ring) → pebble shadows grow on the floor → soft pebbles drop one by one "tok" (0.85–1.35) */
      const up = S(0.05, 0.5, t) * (1 - S(0.52, 0.6, t)), hit = S(0.55, 0.6, t), sq = hit * (1 - S(0.62, 0.95, t));
      J.legR.rotation.z = -0.95 * up; J.legR.rotation.x = -0.25 * up; J.legL.rotation.z = 0.1 * up;
      C.rig.rotation.z += -0.14 * up; C.rig.position.x += 0.03 * up * C.H; C.rig.scale.y *= 1 - 0.07 * sq; C.rig.scale.x *= 1 + 0.04 * sq;
      J.armL.rotation.z = 0.25 + 0.9 * up; J.armR.rotation.z = -0.32 - 0.7 * up; J.armR.rotation.x = -0.2 - 0.5 * up; J.armR.userData.el.rotation.x = -0.4 - 0.3 * up;   /* arms out for balance, club up */
      J.head.rotation.x += 0.2 * sq - 0.15 * up;
      const th = S(0.58, 1.15, t); J.thud.visible = t > 0.58 && t < 1.15; J.thud.position.set(-0.22, 0.01 - lf(), 0.02); J.thud.scale.setScalar(0.35 + th * 0.9);   /* the faint's dust ring, at his stomping foot */
      J.rainSh.visible = t > 0.6 && t < 1.75; J.rainSh.position.y = 0.004 - lf(); J.rainSh.scale.y = 1;
      J.rainWave.forEach((j, w) => { const t0 = 0.85 + w * 0.22, f = Math.min(1, Math.max(0, (t - t0) / 0.42)), b = Math.max(0, t - t0 - 0.42);
        j.visible = f > 0.01 && b < 0.42; j.position.y = 1.4 * (1 - f * f) + Math.max(0, Math.sin(b * 10)) * 0.05 * (b < 0.32 ? 1 : 0) - lf(); j.scale.y = b > 0.3 ? Math.max(0.05, 1 - (b - 0.3) / 0.12) : 1; });
      eye = up > 0.3 ? 'squeeze' : sq > 0.2 ? 'wide' : null; }
    if(pose === 'hillstomp'){   /* ⛰️ Flattened-Hill Stomp (✦✦): crouch, all arms UP (tell 0–0.32) → jumps, BOTH FEET UP (0.32–0.72) → lands like a falling hill (0.76) → 3 ripple rings run out 1 · 2 · 3 (jump each) */
      const cr = S(0, 0.3, t) * (1 - S(0.3, 0.4, t)), air = S(0.32, 0.52, t) * (1 - S(0.58, 0.74, t)), land = S(0.72, 0.77, t), sq = land * (1 - S(0.8, 1.15, t));
      C.rig.position.y += (air * 0.3 - cr * 0.035 - sq * 0.02) * C.H; C.rig.scale.y *= 1 - 0.1 * sq - 0.06 * cr + 0.05 * air; C.rig.scale.x *= 1 + 0.06 * sq + 0.03 * cr;
      J.legL.rotation.x = -0.75 * air; J.legR.rotation.x = -0.75 * air; J.legL.rotation.z = 0.35 * air + 0.12 * cr; J.legR.rotation.z = -0.35 * air - 0.12 * cr;   /* both feet up, knees out */
      const au = Math.max(cr, air), ad = sq; J.armL.rotation.z = 0.25 + 2.0 * au - 0.2 * ad; J.armR.rotation.z = -0.32 - 1.7 * au + 0.1 * ad; J.armL.rotation.x = -0.3 * au + 0.3 * ad; J.armR.rotation.x = -0.4 * au + 0.5 * ad; J.armR.userData.el.rotation.x = -0.6 * au;
      J.head.rotation.x += -0.2 * air + 0.25 * sq;
      J.thud.visible = t > 0.75 && t < 1.3; J.thud.position.set(0, 0.01 - lf(), 0.02); J.thud.scale.setScalar(1 + S(0.75, 1.3, t) * 1.6);
      if(J.rip){ const f = (t - 0.76) / 1.5; J.rip.visible = f > 0 && f < 1; J.rip.position.y = 0.01 - lf(); const r = 0.35 + f * 1.6; J.rip.scale.set(r, 1 + Math.sin(f * Math.PI) * 0.8, r); }
      eye = air > 0.3 ? 'wide' : sq > 0.2 || cr > 0.3 ? 'squeeze' : null; }
    { const kL = J.knL, kR = J.knR, kS = k.S;   /* 🦵 3d-ykb knees: every act bends them (thigh forward + shin back keeps the foot under him) */
      const bend = (a, b) => { J.legL.rotation.x -= a * 0.5; kL.rotation.x += a; J.legR.rotation.x -= b * 0.5; kR.rotation.x += b; };
      if(pose === 'walk'){ kL.rotation.x += Math.max(0, Math.sin(k.gait + 1.2)) * 0.7; kR.rotation.x += Math.max(0, -Math.sin(k.gait + 1.2)) * 0.7; }
      if(pose === 'attack'){ const h = kS(0.42, 0.52, t) * (1 - kS(0.65, 0.9, t)), a = kS(0, 0.4, t) * (1 - kS(0.42, 0.5, t)); bend(0.5 * h + 0.2 * a, 0.5 * h + 0.2 * a); }
      if(pose === 'whisper'){ const l = kS(0, 0.6, t) * (1 - kS(0.75, 0.85, t)); bend(0.25 * l, 0.15 * l); }
      if(pose === 'rockrain'){ const up = kS(0.05, 0.5, t) * (1 - kS(0.52, 0.6, t)), sq = kS(0.55, 0.6, t) * (1 - kS(0.62, 0.95, t)); J.legR.rotation.x -= 0.55 * up; kR.rotation.x += 1.25 * up; bend(0.3 * up + 0.6 * sq, 0.6 * sq); }   /* sumo-style: the lifted knee bends, the foot hangs under it */
      if(pose === 'hillstomp'){ const cr = kS(0, 0.3, t) * (1 - kS(0.3, 0.4, t)), air = kS(0.32, 0.52, t) * (1 - kS(0.58, 0.74, t)), sq = kS(0.72, 0.77, t) * (1 - kS(0.8, 1.15, t)); bend(1.3 * cr + 1.1 * air + 1.2 * sq, 1.3 * cr + 1.1 * air + 1.2 * sq); J.legL.rotation.z += 0.3 * (cr + sq); J.legR.rotation.z -= 0.3 * (cr + sq); }   /* sumo squat: knees out */
      if(pose === 'faint') bend(0.5, 0.35); }
    if(J.arm2L){ const L2 = J.arm2L, R2 = J.arm2R, eL = L2.userData.el, eR = R2.userData.el;   /* rest = fanned out to the sides and a little back, forearms up (a temple-guardian fan) */
      L2.rotation.set(0.35, 0, 1.2); R2.rotation.set(0.35, 0, -1.2); eL.rotation.set(-0.3, 0, 1.3); eR.rotation.set(-0.3, 0, -1.3);   /* upper arm out + back, forearm UP: a fan behind the main arms (never on top of them) */
      const br2 = Math.sin(t * 1.3) * 0.08; L2.rotation.z += br2; R2.rotation.z -= br2;
      if(pose === 'walk'){ L2.rotation.x += Math.sin(k.gait) * 0.35; R2.rotation.x -= Math.sin(k.gait) * 0.35; }
      if(pose === 'attack'){ const an = k.S(0, 0.4, t) * (1 - k.S(0.42, 0.52, t)), ht = k.S(0.42, 0.52, t); L2.rotation.x += 0.6 * an - 0.9 * ht; R2.rotation.x += 0.6 * an - 0.9 * ht; L2.rotation.z -= 0.3 * ht; R2.rotation.z += 0.3 * ht; }   /* swing back with the wind-up, punch forward on the slam */
      if(pose === 'guard'){ const g2 = k.S(0, 0.3, t); for(const [A1, s] of [[J.armL, 1], [J.armR, -1]]){ A1.rotation.x = -1.6 * g2; A1.rotation.z = -s * 0.5 * g2; A1.userData.el.rotation.x = -1.3 * g2; A1.userData.el.rotation.z = -s * 0.4 * g2; }
        for(const [A2, s] of [[L2, 1], [R2, -1]]){ A2.rotation.set(0.35 - 1.3 * g2, 0, s * (1.2 - 1.3 * g2)); A2.userData.el.rotation.set(-0.3 - 0.9 * g2, 0, s * (1.3 - 1.8 * g2)); }
        if(J.guard){ J.guard.visible = g2 > 0.3; J.guard.scale.setScalar(0.8 + g2 * 0.3 + Math.sin(t * 6) * 0.03); } eye = 'squeeze'; }   /* 🙏 Four-Arm Guard: all four cross, blue glow → don't hit */
      if(pose === 'shake'){ const fl = k.S(0.4, 0.5, t); L2.rotation.z += 0.5 * fl; R2.rotation.z -= 0.5 * fl; }
      if(pose === 'faint'){ L2.rotation.z += 0.6; R2.rotation.z -= 0.6; }
      if(pose === 'hillstomp'){ const au = k.S(0, 0.3, t) * (1 - k.S(0.6, 0.76, t)), sl = k.S(0.72, 0.78, t) * (1 - k.S(0.9, 1.3, t)); L2.rotation.z += 0.6 * au - 0.9 * sl; R2.rotation.z -= 0.6 * au - 0.9 * sl; eL.rotation.z += 0.4 * au; eR.rotation.z -= 0.4 * au; }   /* all four up, then slam down with the landing */
      if(pose === 'rockrain'){ const up = k.S(0.05, 0.5, t) * (1 - k.S(0.52, 0.6, t)); L2.rotation.z += 0.4 * up; R2.rotation.z -= 0.4 * up; }
      if(pose === 'whisper'){ const bl = k.S(0.76, 0.84, t) * (1 - k.S(1.15, 1.4, t)); L2.rotation.x -= 0.5 * bl; R2.rotation.x -= 0.5 * bl; } }
    if(J.guard && pose !== 'guard') J.guard.visible = false;
    return eye ? {eye} : null; }}; }
/* ---------- 🪽 ✦✦✦ Asurapaksi อสุรปักษี (3d-as) — Grand Yak's 4th form: the yak head on a Himmaphan bird body (Avateer lore §26j · CreatureSky = the 2D look + fight data)
   The road: ev3's red core burns hotter, the OLD RED CAPE FALLS, and the 2nd pair of arms from his shoulder blades OPENS AS WINGS.
   Look (CreatureSky av-asura v5 → 3D): same khon face, 7-tier crown, 🐦 Hornboom · jade scale body, gold collar, chest chain crossing at the RED core · Muay Thai rope wraps on the fists
   · feathered jade thigh pants, gold scaled bird legs + talons · GOLD wings (a bone per wing part, jade shafts, kranok flame crest at the wrist) · gold flame-tip tail · jade lotus club on his back.
   Respect (Story Bible S15): never the state-emblem pose (always ¾, wings UNEVEN at rest, never both arms up with both wings spread flat) · no red body (only the core glows red) · no beak. */
const SC = ['#86C4A0', '#4E9474', '#2C5E4A'], ROPE = ['#FFF6E2', '#E8D8B4', '#A89068'], GL = '#FFE58A', GD = '#B07800';
let FEATHER = null;
function featherGeo(){ if(FEATHER) return FEATHER; const P = []; for(let i = 0; i <= 7; i++){ const u = i / 7; P.push([Math.max(0.001, Math.pow(Math.sin(Math.PI * Math.min(0.98, u * 0.92 + 0.04)), 0.7) * (1 - 0.35 * u)), u]); }
  const g = new T.LatheGeometry(P.map(p => new T.Vector2(p[0], p[1])), 6); g.scale(1, 1, 0.16); FEATHER = g; return g; }
/* one gold feather: base at the joint, length L, width w · tip = light gold, base = deep gold, a jade shaft down the middle */
function feather(B, par, pos, rz, L, w, o){ o = o || {}; const g = paint(featherGeo().clone(), (a, y, x) => Math.abs(x) < 0.16 && y < 0.93 ? (o.shaft || SC[1]) : y > 0.7 ? (o.tip || GL) : y > 0.32 ? (o.mid || GOLD) : (o.base || GD));
  const m = B.part(g, GOLD, par, pos, [o.rx || 0, o.ry || 0, rz], [w, L, w], {kind: 'gloss'}); return m; }
function asurapaksi(B, R, c, opt){ const J = {}, form = 3, skin = JADE, H0 = [0, 0.16, 0.17];
  J.body = B.joint(R, [0, 0.39, 0]);
  /* 🦵 bird legs: feathered jade thigh pants → gold scaled tarsus → 3 toes + a back toe, dark talons */
  const leg = s => { const j = B.joint(J.body, [s * 0.085, -0.01, 0], s > 0 ? 'legL' : 'legR');
    B.part(G.cyl(0.07, 0.06, 0.12, 10), SC[1], j, [0, -0.05, 0.01]);
    for(let r = 0; r < 2; r++) for(let i = 0; i < 9; i++){ const a2 = i / 9 * TAU + r * 0.35; B.part(G.cone(0.032, 0.07, 4), r ? '#9AD3B0' : SC[0], j, [Math.sin(a2) * 0.066, -0.075 - r * 0.045, 0.01 + Math.cos(a2) * 0.066], [Math.PI + Math.cos(a2) * 0.25, a2, -Math.sin(a2) * 0.25], [1, 1, 0.35]); }   /* feather pants: 2 rows of scallops */
    const kn = B.joint(j, [0, -0.15, 0.025]); B.part(G.cyl(0.04, 0.03, 0.1, 8), SC[2], kn, [0, -0.04, -0.02], [-0.35, 0, 0]);
    const an = B.joint(kn, [0, -0.09, -0.045]); B.part(G.cyl(0.024, 0.026, 0.145, 8), GOLD, an, [0, -0.07, 0.015], [0.2, 0, 0], null, {kind: 'gloss'});
    for(let i = 0; i < 5; i++) B.part(G.cyl(0.03, 0.03, 0.01, 8), GD, an, [0, -0.02 - i * 0.026, 0.004 + i * 0.006], [0.2, 0, 0], null, {kind: 'gloss'});   /* tarsus scale rings */
    B.part(G.ball(0), '#E63946', an, [0, -0.005, 0.03], null, [0.012, 0.012, 0.01], {ink: false, kind: 'gloss'});
    const ft = B.joint(an, [0, -0.14, 0.028]);
    for(const [ry, Lg] of [[-0.45, 0.075], [0, 0.09], [0.45, 0.075], [Math.PI, 0.05]]){ B.part(G.cyl(0.013, 0.016, Lg, 6), GOLD, ft, [Math.sin(ry) * Lg * 0.5, 0.008, Math.cos(ry) * Lg * 0.5], [Math.PI / 2, ry, 0], null, {kind: 'gloss'});
      B.part(G.cone(0.011, 0.03, 5), '#2A1A10', ft, [Math.sin(ry) * (Lg + 0.01), 0.004, Math.cos(ry) * (Lg + 0.01)], [Math.PI / 2 + 0.5, ry, 0]); }   /* talons */
    j.userData.kn = kn; j.userData.an = an; return j; };
  J.legL = leg(1); J.legR = leg(-1);
  /* 🫀 torso: jade scales (scallop rows) · gold scale shorts · belt + panel · gold collar · chest chain crossing at the RED core */
  J.torso = B.joint(J.body, [0, 0.03, 0]);
  const TP = [[0.0, -0.05], [0.13, -0.05], [0.145, 0.0], [0.15, 0.05], [0.165, 0.1], [0.185, 0.15], [0.19, 0.19], [0.18, 0.23], [0.155, 0.26], [0.12, 0.28], [0.0, 0.29]];
  const dense = TP.reduce((o, p, i, A) => { if(i){ const q = A[i - 1]; for(let k = 1; k < 4; k++) o.push([q[0] + (p[0] - q[0]) * k / 4, q[1] + (p[1] - q[1]) * k / 4]); } o.push(p); return o; }, []);
  B.part(paint(G.lathe(dense, 28), (a, y) => { if(y < 0.03) return frac(a / TAU * 20 + (Math.floor(y * 50) % 2) * 0.5) < 0.5 ? GOLD : GD;   /* gold scale shorts */
    const row = Math.floor((y - 0.03) * 34), k = frac(a / TAU * 22 + (row % 2) * 0.5); return k < 0.07 || k > 0.93 ? SC[1] : row % 2 ? '#9AD3B0' : SC[0]; }), SC[1], J.torso, [0, 0, 0]);   /* jade scales */
  const rT = lerpR(TP);
  B.part(G.cyl(0.152, 0.152, 0.03, 16), GOLD, J.torso, [0, 0.035, 0], null, null, {kind: 'gloss'});   /* belt */
  B.part(G.box(0.07, 0.12, 0.012), GOLD, J.torso, [0, -0.02, 0.15], [0.08, 0, 0], null, {kind: 'gloss'}); B.part(G.cone(0.035, 0.05, 3), '#C8322A', J.torso, [0, -0.1, 0.156], [Math.PI, 0, 0], [1, 1, 0.25]);   /* front panel + kranok tip */
  B.part(G.box(0.03, 0.03, 0.014), '#E63946', J.torso, [0, 0.035, 0.158], [0, 0, Math.PI / 4], null, {ink: false, kind: 'gloss'});
  B.part(new T.TorusGeometry(0.13, 0.02, 6, 20), GOLD, J.torso, [0, 0.262, 0.0], [Math.PI / 2 + 0.12, 0, 0], null, {kind: 'gloss'});   /* collar */
  for(let i = -4; i <= 4; i++) B.part(G.cone(0.016, 0.045, 4), i % 2 ? '#C8322A' : GOLD, J.torso, [Math.sin(i * 0.3) * 0.15, 0.235 - Math.abs(i) * 0.003, Math.cos(i * 0.3) * 0.15 - 0.012], [Math.PI - 0.35, i * 0.3, 0], [1, 1, 0.45], {kind: 'gloss'});   /* collar kranok points */
  for(const s of [-1, 1]) B.part(G.box(0.022, 0.3, 0.012), GOLD, J.torso, [0, 0.145, 0.166], [-0.12, 0, s * 0.55], null, {kind: 'gloss'});   /* chest chain, crossing at the core */
  /* 🔴 the core, blazing: gold rim · red gem · white-hot centre · glow ring */
  B.part(G.disc(0.045, 0.02, 14), GOLD, J.torso, [0, H0[1], H0[2]], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
  J.heart = B.joint(J.torso, [0, H0[1], H0[2] + 0.012]); B.part(G.ball(1), '#FF3A22', J.heart, [0, 0, 0], null, [0.032, 0.036, 0.014], {ink: false, m: {emissive: '#FF2A1A', emissiveIntensity: 2.2}});
  B.part(G.ball(0), RC.hot, J.heart, [0, 0, 0.01], null, [0.012, 0.014, 0.006], {ink: false, m: {emissive: '#FFF0E0', emissiveIntensity: 2.5}});
  J.coreGlow = B.joint(J.torso, [0, H0[1], H0[2] + 0.006]); B.part(G.disc(1, 0.002, 16), RC.glow, J.coreGlow, [0, 0, 0], [Math.PI / 2, 0, 0], [0.06, 1, 0.06], {ink: false, m: {emissive: RC.e, emissiveIntensity: 1.4}});
  for(const s of [-1, 1]) B.part(G.ball(1), GOLD, J.torso, [s * 0.15, 0.235, 0.0], null, [0.075, 0.045, 0.085], {kind: 'gloss'});   /* gold shoulder caps */
  /* 💪 arms: jade skin · gold armlet · Muay Thai rope wraps (prajiad on the arm, rope on the forearm) · fists */
  const arm = (s, name) => { const j = B.joint(J.torso, [s * 0.175, 0.225, 0.0], name), r = 0.042;
    B.part(G.cyl(r, r * 0.88, 0.15, 10), skin[1], j, [0, -0.075, 0]);
    B.part(new T.TorusGeometry(r * 1.05, 0.011, 5, 14), GOLD, j, [0, -0.04, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
    B.part(new T.TorusGeometry(r * 1.0, 0.008, 4, 12), '#C8322A', j, [0, -0.06, 0], [Math.PI / 2, 0, 0]); B.part(G.box(0.012, 0.05, 0.006), '#C8322A', j, [s * r, -0.085, 0.01], [0, 0, s * 0.3]);   /* prajiad band + tail */
    const el = B.joint(j, [0, -0.15, 0]); B.part(G.cyl(r * 0.86, r * 0.78, 0.12, 8), skin[1], el, [0, -0.06, 0]);
    for(let i = 0; i < 4; i++) B.part(new T.TorusGeometry(r * 0.84, 0.007, 4, 10), ROPE[i % 2], el, [0, -0.05 - i * 0.018, 0], [Math.PI / 2 + 0.15 * (i % 2 ? 1 : -1), 0, 0]);   /* rope turns */
    B.part(G.ball(1), ROPE[1], el, [0, -0.135, 0.008], null, [r * 1.12, r * 1.05, r * 1.12]); B.part(G.ball(0), ROPE[0], el, [0, -0.135, r * 0.95], null, [r * 0.8, r * 0.35, r * 0.25], {ink: false});   /* rope-wrapped fist + knuckle band */
    j.userData.el = el; return j; };
  J.armL = arm(1, 'armL'); J.armR = arm(-1, 'armR');
  /* 🪽 wings — they grow from the same shoulder-blade sockets as ev3's 2nd arms: humerus · forearm · hand, each its own bone; feathers ride the bone they grow on */
  const wing = s => { const w0 = B.joint(J.torso, [s * 0.09, 0.22, -0.13], s > 0 ? 'wL' : 'wR');
    B.part(G.ball(1), GOLD, J.torso, [s * 0.09, 0.22, -0.125], null, [0.06, 0.05, 0.05], {kind: 'gloss'});   /* socket cap */
    B.part(G.cyl(0.03, 0.026, 0.16, 8), GOLD, w0, [0, 0.08, 0], null, null, {kind: 'gloss'});
    const w1 = B.joint(w0, [0, 0.16, 0]); B.part(G.cyl(0.026, 0.02, 0.25, 8), GOLD, w1, [0, 0.125, 0], null, null, {kind: 'gloss'});
    const w2 = B.joint(w1, [0, 0.25, 0]);
    /* 🦾→🪽 the rise: the same 3 bones first wear ev3's 2nd ARM (jade skin · gold armlet · fist), then feathers sprout and the skin turns gold */
    const f0 = B.joint(w0, [0, 0, 0]), f1 = B.joint(w1, [0, 0, 0]), f2 = B.joint(w2, [0, 0, 0]), k0 = B.joint(w0, [0, 0, 0]), k1 = B.joint(w1, [0, 0, 0]), k2 = B.joint(w2, [0, 0, 0]);
    B.part(G.cyl(0.042, 0.038, 0.16, 8), JADE[1], k0, [0, 0.08, 0]); B.part(new T.TorusGeometry(0.044, 0.011, 5, 14), GOLD, k0, [0, 0.12, 0], [Math.PI / 2, 0, 0], null, {kind: 'gloss'});
    B.part(G.cyl(0.037, 0.032, 0.25, 8), JADE[1], k1, [0, 0.125, 0]); B.part(G.cyl(0.04, 0.04, 0.022, 8), GOLD, k1, [0, 0.22, 0], null, null, {kind: 'gloss'}); B.part(G.ball(1), JADE[0], k2, [0, 0.02, 0], null, [0.05, 0.048, 0.05]);
    B.part(G.cyl(0.02, 0.012, 0.16, 6), GOLD, f2, [0, 0.08, 0], null, null, {kind: 'gloss'});   /* the hand bone grows with its feathers */
    /* feathers fan OUT from the arm's outer edge: near the root they point sideways-down, toward the tip they lean along the arm (2D: beta 1.25 → 0.05) */
    const out = b => -s * b;   /* rotation.z that turns the bone's +Y outward by b */
    for(let i = 0; i < 3; i++) feather(B, f0, [s * 0.012, 0.06 + i * 0.045, -0.004], out(1.85 - i * 0.08), 0.26 + i * 0.04, 0.065);
    for(let i = 0; i < 6; i++) feather(B, f1, [s * 0.012, 0.01 + i * 0.044, -0.004 - i * 0.001], out(1.75 - i * 0.16), 0.42 + i * 0.025, 0.07);
    for(let i = 0; i < 6; i++) feather(B, f2, [s * 0.01, 0.0 + i * 0.03, -0.006], out(0.75 - i * 0.13), 0.55 - i * 0.035, 0.065, {tip: '#FFF4C2'});
    /* coverts: 2 rows of short jade-gold scallops along the arm (front face) */
    for(const [W, n, L0] of [[f0, 4, 0.16], [f1, 6, 0.25]]) for(let i = 0; i < n; i++) feather(B, W, [s * 0.01, 0.015 + i * L0 / n, 0.012], out(2.0 - i * 0.12), 0.11, 0.055, {base: SC[1], mid: SC[0], tip: GOLD, shaft: GD});
    /* 🔥 kranok flame crest at the wrist */
    for(let i = 0; i < 3; i++) B.part(G.cone(0.018 - i * 0.003, 0.08 - i * 0.012, 4), i === 1 ? '#FF9F1C' : GOLD, f1, [-s * 0.02 + -s * i * 0.012, 0.25 + i * 0.006, 0.0], [0, 0, s * (0.5 + i * 0.25)], [1, 1, 0.4], {kind: 'gloss'});
    w0.userData.s = s; w0.userData.w1 = w1; w0.userData.w2 = w2; w0.userData.F = [f0, f1, f2]; w0.userData.K = [k0, k1, k2]; return w0; };
  J.wL = wing(1); J.wR = wing(-1);
  /* 🪶 tail: gold flame-tip feathers fanning down behind */
  J.tail2 = B.joint(J.torso, [0, 0.0, -0.13]);
  for(let i = 0; i < 7; i++){ const k = (i - 3) / 3; feather(B, J.tail2, [k * 0.04, 0, 0], k * 0.55, 0.3 - Math.abs(k) * 0.07, 0.05, {rx: -2.55 - Math.abs(k) * 0.05, base: SC[1], mid: GOLD, tip: '#FF9F1C'}); }
  /* 🗡️ the jade lotus club across his back (a club slam brings it to the right fist: C.J.club shows, C.J.clubBack hides) */
  const club = (par, pos, rot) => { const j = B.joint(par, pos); if(rot) j.rotation.set(...rot);
    B.part(G.cyl(0.016, 0.018, 0.16, 8), GD, j, [0, 0.0, 0], null, null, {kind: 'gloss'}); B.part(G.ball(1), GOLD, j, [0, 0.085, 0], null, [0.025, 0.018, 0.025], {kind: 'gloss'});
    B.part(G.cyl(0.04, 0.058, 0.18, 8), JADE[1], j, [0, -0.17, 0], null, null, {kind: 'gloss'});
    for(let i = 0; i < 8; i++){ const a2 = i / 8 * TAU; B.part(G.cone(0.022, 0.07, 4), GOLD, j, [Math.sin(a2) * 0.045, -0.105, Math.cos(a2) * 0.045], [Math.PI - 0.5 * Math.cos(0), a2, 0], [1, 1, 0.4], {kind: 'gloss'}); }   /* lotus petals round the neck */
    B.part(G.ball(1), RC.hot, j, [0, -0.17, 0.052], null, [0.02, 0.024, 0.01], {ink: false, m: {emissive: RC.e, emissiveIntensity: 2}});
    B.part(G.cone(0.035, 0.04, 8), GOLD, j, [0, -0.28, 0], [Math.PI, 0, 0], null, {kind: 'gloss'}); return j; };
  J.clubBack = club(J.torso, [0.0, 0.17, -0.17], [0, 0, 2.5]);
  J.club = club(J.armR.userData.el, [0, -0.14, 0.03], [Math.PI, 0, 0]); J.club.visible = false;
  /* 👹 the khon face + 7-tier crown + 🐦 Hornboom */
  yakHead(B, J, 3, true, skin);
  /* ✦✦✦ the rise: the old RED CAPE (falls off) · a gong ring · drifting gold feathers */
  J.cape = B.joint(J.torso, [0, 0.27, -0.12]);
  B.part(new T.CylinderGeometry(0.2, 0.27, 0.38, 12, 1, true, Math.PI / 2 + 0.2, Math.PI - 0.4), '#B5302A', J.cape, [0, -0.19, 0.12], null, null, {under: true});
  B.part(new T.CylinderGeometry(0.272, 0.272, 0.03, 12, 1, true, Math.PI / 2 + 0.2, Math.PI - 0.4), GOLD, J.cape, [0, -0.37, 0.12], null, null, {kind: 'gloss', under: true});
  J.gong = B.joint(J.torso, [0, 0.16, 0.0]); for(const [r, w] of [[0.5, 0.014], [0.38, 0.008]]) B.part(new T.TorusGeometry(r, w, 4, 32), '#FFE070', J.gong, null, null, null, {ink: false, m: {emissive: '#FFB020', emissiveIntensity: 1.6}});
  J.flash = B.joint(J.torso, [0, H0[1], H0[2] + 0.03]); B.part(G.ball(1), '#FFF0E0', J.flash, null, null, [1, 1, 0.3], {ink: false, m: {emissive: '#FF5A3A', emissiveIntensity: 2.5}});
  J.drift = []; for(let i = 0; i < 8; i++){ const j = B.joint(R, [(hash(i, 7) - 0.5) * 0.9, 0.6 + hash(i, 8) * 0.5, -0.1 + (hash(i, 9) - 0.5) * 0.4]); feather(B, j, [0, 0, 0], 0, 0.07, 0.03); j.userData.p = j.position.clone(); j.userData.i = i; J.drift.push(j); }
  return {J, form, move: 'biped', hook(C, pose, t, k){ return asuraPose(C, pose, t, k); }}; }
/* ---------- 🪽 Asurapaksi poses: the shared creature beats + 'rise' (✦✦✦ entrance) · 'fly' (hover, wing-beats) · 'gust' (wing gust) + the Muay Thai stance at idle ---------- */
function asuraPose(C, pose, t, k){ const J = C.J, S = k.S, s = (a, b) => S(a, b, t);
  const beat = 0.8, hb = (t % beat) / beat, pulse = Math.exp(-hb * 9) + 0.6 * Math.exp(-Math.max(0, hb - 0.12) * 12) * (hb > 0.12 ? 1 : 0);
  J.heart.scale.setScalar(0.85 + pulse * 0.5); J.coreGlow.scale.setScalar(0.9 + pulse * 0.4);
  J.cape.visible = false; J.gong.visible = false; J.flash.visible = false; J.drift.forEach(j => { j.visible = false; }); J.club.visible = false; J.clubBack.visible = true;
  let open = 0.72, flap = 0, eye = null, guard = 1, sprout = [1, 1, 1], skin = 0;   /* sprout = feathers per bone (0 → 1) · skin = ev3's arm skin on the wing bones */   /* open: 0 folded under the cape → 1 spread · flap: a wing-beat offset */
  const wingsAt = (op, fl) => { for(const W of [J.wL, J.wR]){ const sd = W.userData.s, un = sd > 0 ? 1 : 0.82;   /* 🪽 UNEVEN at rest: his left wing a little higher + wider (never the emblem pose) */
      const o = Math.min(1.2, op * un);
      const oc = Math.min(1, o); W.rotation.set(-0.3 - 0.1 * o + fl * 0.2, sd * 0.55 * oc, -sd * (Math.PI * (1 - oc) + 0.1 + 0.32 * o + fl * 0.45));   /* closed = hangs DOWN behind the back (under the cape) → swings out through the side and up */
      W.userData.w1.rotation.set(0, 0, sd * (2.7 * (1 - oc) - 0.2 * o + fl * 0.3));   /* forearm folds back down along the humerus when closed */
      W.userData.w2.rotation.set(0, 0, -sd * (2.4 * (1 - oc)) + sd * 0.28 * o - sd * fl * 0.4);
      W.scale.setScalar(0.15 + 0.85 * Math.min(1, o / 0.6)); } };   /* folded = tucked small under the cape */   /* closed = tucked small under the cape */
  /* 🥊 Muay Thai stance (idle): weight back, lead fist at the chin, rear fist by the jaw, a light bounce */
  const stance = (w) => { const bo = Math.sin(t * 4.2) * 0.012 * w; C.rig.position.y += bo * C.H;
    J.armL.rotation.x += -1.05 * w; J.armL.rotation.z += 0.32 * w; J.armL.userData.el.rotation.x += -1.75 * w; J.armL.userData.el.rotation.z += -0.25 * w;
    J.armR.rotation.x += -0.75 * w; J.armR.rotation.z += -0.45 * w; J.armR.userData.el.rotation.x += -2.05 * w; J.armR.userData.el.rotation.z += 0.3 * w;
    J.legL.rotation.x += -0.22 * w; J.legR.rotation.x += 0.18 * w; J.legL.userData.kn.rotation.x += 0.4 * w; J.legR.userData.kn.rotation.x += 0.3 * w; J.torso.rotation.y += 0.18 * w; J.head.rotation.y -= 0.12 * w; };
  if(pose === 'idle' || pose === 'notice' || pose === 'hurt'){ stance(1); flap = Math.sin(t * 1.3) * 0.06; }
  if(pose === 'walk'){ stance(0.6); flap = Math.sin(k.gait) * 0.08; }
  if(pose === 'rise'){   /* ✦✦✦ 0 ready (cape, wings folded, core pulses) → 0.3 anticipation (crouch, core swells) → 0.85 CONTACT (flash · cape flies off · gong · wings snap open) → 1.1 overshoot → 1.7 settle into the stance */
    const cr = s(0.25, 0.8) * (1 - s(0.85, 1.0)), op = s(0.95, 1.3), ov = s(1.1, 1.35) * (1 - s(1.35, 1.8));
    open = 0.5 + 0.12 * cr + 0.5 * op - 0.14 * s(1.4, 1.9) + ov * 0.25; guard = s(1.2, 1.75);
    sprout = [s(0.84, 1.0), s(0.89, 1.06), s(0.94, 1.14)]; skin = 1 - s(0.86, 1.02);   /* 🦾→🪽 feathers burst out along the arm, shoulder → hand · the jade skin melts into gold */
    flap = -0.35 * cr;
    C.rig.position.y -= cr * 0.06 * C.H; J.torso.rotation.x += cr * 0.35 - ov * 0.12; J.head.rotation.x += cr * 0.3 - ov * 0.25;
    J.armL.rotation.x += -0.4 * cr; J.armR.rotation.x += -0.4 * cr; J.armL.rotation.z += 0.9 * ov; J.armR.rotation.z -= 0.9 * ov;
    J.legL.userData.kn.rotation.x += 0.6 * cr; J.legR.userData.kn.rotation.x += 0.6 * cr; J.legL.rotation.x -= 0.5 * cr; J.legR.rotation.x -= 0.5 * cr;
    J.heart.scale.setScalar(0.85 + pulse * 0.5 + cr * 1.2 + s(0.8, 0.9) * (1 - s(0.9, 1.3)) * 2.2);
    const ck = s(0.85, 1.9); J.cape.visible = t < 2.3; if(ck > 0){ const th = C.rig.rotation.x; J.cape.position.set(0, 0.27 - ck * 0.32 + Math.sin(ck * Math.PI) * 0.12, -0.12 - ck * 0.45); J.cape.rotation.x = -ck * 1.35; }
    J.flash.visible = t > 0.82 && t < 0.98; J.flash.scale.setScalar(0.04 + Math.sin(s(0.82, 0.98) * Math.PI) * 0.12);
    const g = s(0.85, 1.6); J.gong.visible = g > 0.01 && g < 0.98; J.gong.scale.setScalar(0.4 + g * 1.4);
    J.drift.forEach(j => { const f = s(0.9 + j.userData.i * 0.03, 2.3); j.visible = f > 0.01 && f < 0.99; j.position.set(j.userData.p.x * (1 + f * 0.6), j.userData.p.y - f * 0.45 + Math.sin(f * 6 + j.userData.i) * 0.03, j.userData.p.z); j.rotation.z = Math.sin(f * 7 + j.userData.i) * 0.8; });
    stance(guard); eye = t < 0.85 ? 'squeeze' : t < 1.3 ? 'wide' : null; }
  if(pose === 'fly'){   /* 🦅 hover: big slow wing-beats, the whole body follows (shoulders + hips lift on the down-stroke), legs dangle, talons ready */
    const ph = t * TAU * 1.25, d = Math.sin(ph); open = 1.0; flap = d * 0.9;
    C.rig.position.y += (0.28 + Math.sin(ph - 0.9) * 0.025) * C.H; C.rig.rotation.x += 0.12;
    J.legL.rotation.x += 0.35 + Math.sin(ph - 1.4) * 0.08; J.legR.rotation.x += 0.5 + Math.sin(ph - 1.6) * 0.08; J.legL.userData.kn.rotation.x += 0.7; J.legR.userData.kn.rotation.x += 0.9; J.legL.userData.an.rotation.x -= 0.6; J.legR.userData.an.rotation.x -= 0.7;
    stance(0.7); J.tail2.rotation.x += Math.sin(ph - 2) * 0.08; }
  if(pose === 'gust'){   /* 💨 wing gust: both wings HIGH (tell) → one huge beat forward (contact 0.55) → settle */
    const up = s(0, 0.45) * (1 - s(0.5, 0.62)), hit = s(0.5, 0.62) * (1 - s(0.75, 1.0)); open = 0.75 + up * 0.45 - hit * 0.1; flap = -up * 0.6 + hit * 1.2;
    J.torso.rotation.x += -0.15 * up + 0.25 * hit; stance(1 - up * 0.5); }
  if(pose === 'attack'){   /* 🗡️ club slam: the club leaves his back for the right fist (beat 1), up HIGH (tell), SLAM at 0.5 */
    const tk = t > 0.18 && t < 0.85; J.club.visible = tk; J.clubBack.visible = !tk; flap = -0.3 * s(0, 0.4) + 0.5 * s(0.42, 0.52); }
  if(pose === 'sleep'){ open = 0.15; guard = 0; }
  if(pose === 'faint'){ open = 1.05; flap = 0.2; }
  wingsAt(open, flap);
  for(const W of [J.wL, J.wR]){ W.userData.F.forEach((f, i) => { const v = sprout[i]; f.visible = v > 0.01; f.scale.setScalar(Math.max(0.01, v < 1 ? v * (1 + 0.25 * Math.sin(v * Math.PI)) : 1)); });
    W.userData.K.forEach(kk => { kk.visible = skin > 0.01; kk.scale.set(0.5 + 0.5 * skin, 1, 0.5 + 0.5 * skin); }); }
  J.tail2.rotation.x += Math.sin(t * 1.7) * 0.06; J.tail2.rotation.y = Math.sin(t * 1.1) * 0.08;
  if(J.bird) { J.bird.position.y = 0.075; J.bird.rotation.x = pose === 'sleep' ? 0.5 : 0; if(pose === 'fly') J.bird.rotation.x = -0.3; }
  return eye ? {eye} : null; }

BUILD.grandyak = grandyak;
CH.CR_BUILD.push('grandyak');
Object.assign(CH, {BOSS_BUILD: ['grandyak'], BOSS_FORMS: {grandyak: ['🏺 Porcelain Yak', '✦ Cracked Porcelain', '✦✦ Awakened', '✦✦✦ Asurapaksi']}, BOSS_POSES: ['tap', 'nest', 'shake', 'guard', 'rise', 'fly', 'gust', 'whisper', 'rockrain', 'hillstomp'], bossPaint: paint});
Object.assign(CH.CR_LEN, {shake: 1.3, rise: 2.2, gust: 1.0, whisper: 2.0, rockrain: 1.9, hillstomp: 2.4}); Object.assign(CH.CR_AT, {shake: 0.42, rise: 0.85, gust: 0.55, whisper: 0.8, rockrain: 0.58, hillstomp: 0.76});   /* 3d-as: boss one-shot acts through CH.creatureAct (contact once, then the loop pose) */
return CH; }};
})();
