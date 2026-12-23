
// 🗂️ FAMILY pp START — 🏝️ Paintpult pieces (sunny toy look, 1 unit = 1 board square, built along +X from the first square's centre; bright colours kept) · copied from 🏝️ Paintpult3DPieces pp-r4b (3d-pr3) — the 🏝️ chat swaps to PR.make in its own round
window.ThreeProps.family('pp', P => {
  const T = P.T, G = P.G, M = (...a) => P.M0(...a), TAU = Math.PI * 2;
  let X = null;   /* the recipe being built: Paintpult's own code below runs unchanged, its Bld writes into the pool builder */
  class Bld { constructor(){ const x = X, base = x.M(); this.add = (g, c, m, j) => { x.b.add(g, c, m ? x.mm(base, m) : base, j); return this; };
    this.tri = (p, q, r, c) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([p.x, p.y, p.z, q.x, q.y, q.z, r.x, r.y, r.z], 3)); return this.add(g, c); }; } mesh(){ return null; } geo(){ return null; } }
const PAL = {sand: '#F3D9A0', sand2: '#E9C98A', grass: '#7CCB6A', grass2: '#5DB35A', rock: '#9A7556', rock2: '#6E5140', dirt: '#B5895F', water: '#46BFE8', water2: '#7BD6F2',
  wood: '#B07A4A', wood2: '#8A5A33', wood3: '#6B4A2E', stone: '#D9BE92', stone2: '#C9A97A', roof: '#E8574B', roof2: '#4E8FD6', white: '#F7F4EC', thatch: '#E8C66A', yellow: '#FFD23F',
  leaf: '#46B34E', leaf2: '#2F9A47', trunk: '#A0703F', cloud: '#FFFFFF', cloud2: '#E3EEF8'};
P.mats(PAL);   /* 🪵 3d-tex1: the names of the colours tell the kit which surface they are */
const Q = Math.PI / 2;

/* ================= 🏰 pieces — local origin = the centre of the first square, the piece runs along +X; y = 0 is the deck ================= */
function pad(b, len, col){ b.add(G.box, col || PAL.sand, M((len - 1) / 2, 0.05, 0, 0, 0, 0, len - 0.1, 0.12, 0.9), 0.04); }   // a sand pad: buildings stand on land even in a lagoon
function fort(){ const b = new Bld(), L = 5; pad(b, L);
  b.add(G.box, PAL.stone, M(2, 0.38, 0, 0, 0, 0, 4.5, 0.56, 0.74), 0.05);                                   // the wall
  for(let i = 0; i < 9; i++) for(const z of [-0.31, 0.31]) b.add(G.box, PAL.stone2, M(0.05 + i * 0.49, 0.72, z, 0, 0, 0, 0.24, 0.16, 0.12), 0.05);   // battlements
  for(const x of [0, 4]){ b.add(new T.CylinderGeometry(0.4, 0.46, 1.05, 8), PAL.stone, M(x, 0.6, 0), 0.05); b.add(new T.CylinderGeometry(0.47, 0.47, 0.12, 8), PAL.stone2, M(x, 1.16, 0));
    b.add(new T.ConeGeometry(0.52, 0.62, 8), PAL.roof, M(x, 1.52, 0), 0.05); }
  b.add(G.box, '#E2C99E', M(2, 0.72, 0, 0, 0, 0, 1.1, 0.7, 0.62), 0.05); b.add(G.cone4, PAL.roof, M(2, 1.32, 0, 0, Q / 2, 0, 1.15, 0.5, 0.95), 0.05);   // the keep
  b.add(G.box, PAL.wood3, M(2, 0.3, 0.38, 0, 0, 0, 0.34, 0.4, 0.04)); b.add(G.cyl6, PAL.wood2, M(2, 1.9, 0, 0, 0, 0, 0.05, 0.75, 0.05)); b.add(G.box, PAL.yellow, M(2.2, 2.08, 0, 0, 0, 0, 0.36, 0.22, 0.03));
  for(const x of [1, 3]) b.add(G.box, '#3A4A6B', M(x, 0.42, 0.375, 0, 0, 0, 0.16, 0.2, 0.02));   // little windows
  return {b, tops: [1.75, 0.82, 1.55, 0.82, 1.75]}; }
function lighthouse(){ const b = new Bld(), L = 4; pad(b, L, '#C9B48E');
  for(let i = 0; i < 6; i++) b.add(G.ico0, i % 2 ? PAL.rock : '#B39272', M(-0.3 + i * 0.75, 0.1, (i % 3 - 1) * 0.28, i, i * 2, 0, 0.42, 0.26, 0.4));   // rocks round the base
  const band = (y, h, r0, r1, col) => b.add(new T.CylinderGeometry(r1, r0, h, 10), col, M(0, y + h / 2, 0), 0.03);
  band(0.1, 0.38, 0.4, 0.37, PAL.white); band(0.48, 0.36, 0.37, 0.34, PAL.roof); band(0.84, 0.36, 0.34, 0.31, PAL.white); band(1.2, 0.34, 0.31, 0.28, PAL.roof);
  b.add(new T.CylinderGeometry(0.38, 0.38, 0.07, 10), '#3A2B36', M(0, 1.58, 0)); b.add(new T.CylinderGeometry(0.22, 0.22, 0.3, 8), '#FFE27A', M(0, 1.76, 0));
  b.add(new T.ConeGeometry(0.3, 0.34, 8), PAL.roof, M(0, 2.08, 0), 0.04); b.add(G.ico0, PAL.yellow, M(0, 2.3, 0, 0, 0, 0, 0.1));
  b.add(G.box, PAL.white, M(2.1, 0.42, 0, 0, 0, 0, 2.1, 0.64, 0.7), 0.04); b.add(G.cone4, PAL.roof2, M(2.1, 1.07, 0, 0, Q / 2, 0, 2.35, 0.7, 0.92), 0.04);   // keeper's house
  b.add(G.box, PAL.wood3, M(1.7, 0.33, 0.36, 0, 0, 0, 0.28, 0.42, 0.03)); for(const x of [2.3, 2.85]) b.add(G.box, '#7BC4F0', M(x, 0.48, 0.36, 0, 0, 0, 0.22, 0.2, 0.02));
  b.add(G.box, PAL.roof, M(2.7, 1.12, -0.15, 0, 0, 0, 0.14, 0.34, 0.14));   // chimney
  return {b, tops: [2.35, 1.2, 1.25, 1.2]}; }
function hut(){ const b = new Bld(), L = 3; pad(b, L);
  for(const x of [-0.3, 2.3]) for(const z of [-0.28, 0.28]) b.add(G.cyl6, PAL.wood3, M(x, 0.2, z, 0, 0, 0, 0.09, 0.4, 0.09));   // stilts
  b.add(G.box, PAL.wood, M(1, 0.42, 0, 0, 0, 0, 2.9, 0.09, 0.86), 0.04);
  b.add(G.box, '#D9A66B', M(1, 0.74, 0, 0, 0, 0, 2.4, 0.56, 0.64), 0.06); for(let i = 0; i < 7; i++) b.add(G.box, '#C48F55', M(-0.1 + i * 0.37, 0.74, 0.325, 0, 0, 0, 0.05, 0.56, 0.02));   // bamboo walls
  b.add(G.box, PAL.wood3, M(1, 0.66, 0.33, 0, 0, 0, 0.32, 0.42, 0.03));
  b.add(G.cone4, PAL.thatch, M(1, 1.5, 0, 0, Q / 2, 0, 3.1, 1.05, 1.2), 0.08); b.add(G.box, '#D4AE4E', M(1, 1.0, 0, 0, 0, 0, 2.6, 0.08, 0.84), 0.05);   // thatch roof + its eave
  b.add(G.box, PAL.wood2, M(1, 0.32, 0.6, 0, 0, 0, 0.5, 0.06, 0.3)); for(const dx of [-0.2, 0.2]) b.add(G.cyl6, PAL.wood3, M(1 + dx, 0.15, 0.68, 0, 0, 0, 0.05, 0.32, 0.05));   // the step (3d-pr3: + 2 legs, nothing floats)
  return {b, tops: [1.3, 2.0, 1.3]}; }
function boat(){ const b = new Bld();
  b.add(new T.CylinderGeometry(0.42, 0.3, 2.5, 8), PAL.white, M(1, 0.16, 0, 0, 0, Q, 1, 1, 0.9), 0.03);   // hull (a lying barrel)
  b.add(G.cone6, PAL.white, M(2.55, 0.16, 0, 0, 0, -Q, 0.84, 0.62, 0.76), 0.03); b.add(new T.CylinderGeometry(0.43, 0.43, 2.52, 8), '#2C8BE8', M(1, 0.18, 0, 0, 0, Q, 0.4, 1, 1.02));
  b.add(G.box, '#C98B55', M(1.05, 0.36, 0, 0, 0, 0, 2.6, 0.06, 0.58));   // deck
  b.add(G.cyl6, PAL.wood2, M(0.9, 1.25, 0, 0, 0, 0, 0.07, 1.8, 0.07)); b.add(G.box, PAL.wood2, M(0.45, 0.55, 0, 0, 0, 0, 0.95, 0.05, 0.05));   // mast + boom
  for(const s of [1, -1]){ const z = s * 0.015;   // the sail, both faces
    const tri = (a, c, d, col) => s > 0 ? b.tri(a, c, d, col) : b.tri(a, d, c, col);
    tri(new T.Vector3(0.865, 2.1, z), new T.Vector3(0.865, 0.6, z), new T.Vector3(-0.05, 0.6, z), '#FFFFFF'); tri(new T.Vector3(0.865, 1.05, z), new T.Vector3(0.865, 0.6, z), new T.Vector3(0.33, 0.6, z), '#FF6FA5');   /* 3d-pr3: sails touch the mast */
    tri(new T.Vector3(0.935, 1.85, z), new T.Vector3(0.935, 0.62, z), new T.Vector3(1.85, 0.62, z), '#FFF4DC'); }
  b.add(G.box, '#FF4D6D', M(1.05, 2.12, 0, 0, 0, 0, 0.3, 0.16, 0.02));
  return {b, tops: [0.42, 0.42, 0.42], bob: true}; }
function canoe(){ const b = new Bld();
  b.add(G.ico1, '#D58B4F', M(0.5, 0.12, 0, 0, 0, 0, 2.2, 0.42, 0.66), 0.04); b.add(G.ico1, '#8A5A33', M(0.5, 0.2, 0, 0, 0, 0, 1.8, 0.2, 0.46));   // hull + the inside
  b.add(G.box, '#F2C14E', M(0.5, 0.26, 0, 0, 0, 0, 0.12, 0.04, 0.58)); b.add(G.box, '#F2C14E', M(-0.2, 0.26, 0, 0, 0, 0, 0.12, 0.04, 0.56));
  b.add(G.cyl6, PAL.wood2, M(0.95, 0.42, 0.18, 0.5, 0, 0.9, 0.05, 1.1, 0.05)); b.add(G.box, '#F2C14E', M(1.4, 0.13, 0.42, 0.5, 0, 0.9, 0.2, 0.32, 0.04));   // paddle
  return {b, tops: [0.3, 0.3], bob: true}; }
/* ================= 🧩 pp-r4b shaped pieces (Castle 2×4 · Ferry 2×3 · Raft 2×2 · Cottage L · Market T) =================
   Built in the FIRST way round (x = the cell's column dx, z = its row dy, cell centres on whole numbers), then turned / mirrored by shapeX(k, o) — the
   same math as PPE.orient (mirror x → −x, then quarter turns (x, z) → (−z, x), moved so the box starts at 0, 0). A mirrored part = Rf · m · Rf, so the
   triangles never turn inside out (every part is a box / cylinder / cone / prism, the same on both sides). tops[i] = roof height over canonical cell i. */
function shapeX(k, o){ o = o | 0; const KD = window.PPE && PPE.KINDS[k], cells = KD && KD.cells || [[0, 0]], mir = o >= 4, rot = o & 3;
  let pts = cells.map(([y, x]) => [mir ? -x : x, y]); for(let i = 0; i < rot; i++) pts = pts.map(([x, z]) => [-z, x]);
  const sx = -Math.min(...pts.map(q => q[0])), sz = -Math.min(...pts.map(q => q[1]));
  const X = new T.Matrix4().makeTranslation(sx, 0, sz).multiply(new T.Matrix4().makeRotationY(-rot * Q)), Rf = new T.Matrix4().makeScale(-1, 1, 1);
  const b = new Bld(), mx = m => { const r = mir ? Rf.clone().multiply(m).multiply(Rf) : m.clone(); return r.premultiply(X); };
  return {b, add: (g, col, m, jit) => b.add(g, col, mx(m), jit)}; }
const ROOFS = () => [PAL.roof, PAL.white];
function castle(o){ const S = shapeX('castle', o);   // 🏯 2×4: a walled yard, 4 corner towers in team colour, a keep with a flag
  S.add(G.box, PAL.sand, M(1.5, 0.05, 0.5, 0, 0, 0, 3.9, 0.12, 1.9), 0.04);
  S.add(G.box, PAL.stone, M(1.5, 0.34, 0.5, 0, 0, 0, 3.5, 0.5, 1.5), 0.05);   // the curtain wall block
  for(let i = 0; i < 8; i++) for(const z of [-0.18, 1.18]) S.add(G.box, PAL.stone2, M(0.15 + i * 0.4, 0.66, z, 0, 0, 0, 0.2, 0.15, 0.12), 0.05);   // battlements
  for(let i = 0; i < 3; i++) for(const x of [-0.18, 3.18]) S.add(G.box, PAL.stone2, M(x, 0.66, 0.1 + i * 0.4, 0, 0, 0, 0.12, 0.15, 0.2), 0.05);
  for(const x of [0, 3]) for(const z of [0, 1]){ S.add(new T.CylinderGeometry(0.34, 0.4, 1.1, 8), PAL.stone, M(x, 0.6, z), 0.05); S.add(new T.CylinderGeometry(0.41, 0.41, 0.12, 8), PAL.stone2, M(x, 1.18, z));
    S.add(new T.ConeGeometry(0.46, 0.62, 8), PAL.roof, M(x, 1.52, z), 0.05); S.add(G.box, '#3A4A6B', M(x, 0.8, z + (z ? 0.36 : -0.36), 0, 0, 0, 0.12, 0.2, 0.04)); }
  S.add(G.box, '#E2C99E', M(1.5, 0.9, 0.5, 0, 0, 0, 1.3, 0.75, 0.8), 0.05); S.add(G.prism, PAL.roof, M(1.5, 1.27, 0.5, 0, Q, 0, 0.95, 0.5, 1.45), 0.05);   // the keep + its roof
  S.add(G.box, PAL.wood3, M(1.5, 0.34, 1.26, 0, 0, 0, 0.42, 0.46, 0.04)); S.add(G.box, PAL.wood2, M(1.5, 0.6, 1.27, 0, 0, 0, 0.5, 0.06, 0.04));   // the gate
  S.add(G.cyl6, PAL.wood2, M(1.5, 2.05, 0.5, 0, 0, 0, 0.05, 0.75, 0.05)); S.add(G.box, PAL.yellow, M(1.7, 2.24, 0.5, 0, 0, 0, 0.36, 0.22, 0.03));
  return {b: S.b, tops: [1.75, 1.6, 1.6, 1.75, 1.75, 1.6, 1.6, 1.75]}; }
function ferry(o){ const S = shapeX('ferry', o);   // ⛴️ 2×3: a fat white ferry, a team-colour stripe + twin funnels, round windows
  S.add(G.box, PAL.white, M(1, 0.16, 0.5, 0, 0, 0, 2.55, 0.42, 1.5), 0.03); S.add(G.box, PAL.white, M(2.2, 0.16, 0.5, 0, Q / 2, 0, 1.05, 0.42, 1.05), 0.03);   // hull + its pointed bow
  S.add(G.box, PAL.roof, M(1.1, 0.22, 0.5, 0, 0, 0, 2.6, 0.12, 1.53));   // the stripe
  S.add(G.box, '#C98B55', M(1.05, 0.4, 0.5, 0, 0, 0, 2.6, 0.05, 1.36));   // deck
  S.add(G.box, PAL.white, M(0.75, 0.7, 0.5, 0, 0, 0, 1.6, 0.55, 1.1), 0.03); S.add(G.box, '#3A4A6B', M(0.75, 0.75, 0.5, 0, 0, 0, 1.45, 0.16, 1.13));   // cabin + window band
  S.add(G.box, PAL.white, M(0.4, 1.12, 0.5, 0, 0, 0, 0.7, 0.32, 0.9), 0.03); S.add(G.box, '#9FE0FF', M(0.4, 1.14, 0.5, 0, 0, 0, 0.72, 0.12, 0.8));   // the bridge
  for(const z of [0.22, 0.78]){ S.add(new T.CylinderGeometry(0.16, 0.19, 0.6, 10), PAL.roof, M(1.25, 1.24, z), 0.02); S.add(new T.CylinderGeometry(0.165, 0.165, 0.1, 10), '#2B2D42', M(1.25, 1.55, z)); }
  for(const z of [-0.21, 1.21]) S.add(new T.TorusGeometry(0.12, 0.04, 6, 12), '#FF6B5A', M(1.9, 0.58, z));   // lifebuoys (3d-pr3: rest on the deck edge)
  return {b: S.b, tops: [1.0, 1.0, 0.55, 1.0, 1.0, 0.55], bob: true}; }
function raft(o){ const S = shapeX('raft', o);   // 🛟 2×2: a log raft, a tent in team colour, a barrel + a little flag
  for(let i = 0; i < 6; i++) S.add(new T.CylinderGeometry(0.15, 0.15, 1.85, 8), i % 2 ? PAL.wood : '#C48F55', M(0.5, 0.12, -0.38 + i * 0.35, 0, 0, Q), 0.03);
  for(const x of [-0.25, 1.25]) S.add(G.box, PAL.wood3, M(x, 0.27, 0.5, 0, 0, 0, 0.12, 0.06, 1.95));   // cross beams
  S.add(G.prism, PAL.roof, M(0.4, 0.27, 0.5, 0, 0, 0, 1.0, 0.75, 1.2), 0.04); S.add(G.prism, PAL.white, M(0.4, 0.27, 1.11, 0, 0, 0, 0.6, 0.45, 0.02));   // tent + its door
  S.add(new T.CylinderGeometry(0.17, 0.17, 0.36, 10), PAL.wood2, M(1.15, 0.45, 1.15), 0.03); S.add(new T.CylinderGeometry(0.175, 0.175, 0.05, 10), '#6B4A2E', M(1.15, 0.5, 1.15));
  S.add(G.cyl6, PAL.wood2, M(1.2, 0.85, -0.15, 0, 0, 0, 0.05, 1.2, 0.05)); S.add(G.box, PAL.yellow, M(1.37, 1.32, -0.15, 0, 0, 0, 0.32, 0.2, 0.03));
  return {b: S.b, tops: [1.0, 0.45, 1.0, 0.55], bob: true}; }
function cottage(o){ const S = shapeX('cottage', o);   // 🏡 L: a long house + its wing, red-team roof, chimney, flower boxes
  S.add(G.box, PAL.sand, M(0, 0.05, 1, 0, 0, 0, 0.92, 0.12, 2.9), 0.04); S.add(G.box, PAL.sand, M(0.75, 0.05, 2, 0, 0, 0, 1.4, 0.12, 0.92), 0.04);
  S.add(G.box, '#FFF1D6', M(0, 0.48, 0.95, 0, 0, 0, 0.78, 0.75, 2.6), 0.05); S.add(G.box, '#FFF1D6', M(0.7, 0.48, 2, 0, 0, 0, 1.2, 0.75, 0.78), 0.05);   // walls
  S.add(G.prism, PAL.roof, M(0, 0.86, 0.92, 0, 0, 0, 1.0, 0.62, 2.8), 0.05); S.add(G.prism, PAL.roof, M(0.75, 0.86, 2, 0, Q, 0, 1.0, 0.62, 1.35), 0.05);   // two gables
  S.add(G.box, PAL.stone2, M(0.08, 1.45, 0.3, 0, 0, 0, 0.2, 0.5, 0.2), 0.04);   // chimney
  S.add(G.box, PAL.wood3, M(1.31, 0.38, 2, 0, 0, 0, 0.04, 0.5, 0.3));   // the door (end of the wing)
  for(const z of [0.25, 0.95, 1.65]){ S.add(G.box, '#9FE0FF', M(0.4, 0.55, z, 0, 0, 0, 0.03, 0.24, 0.26)); S.add(G.box, '#FF6FA5', M(0.43, 0.38, z, 0, 0, 0, 0.08, 0.07, 0.3)); }
  return {b: S.b, tops: [1.95, 1.5, 1.5, 1.45]}; }
function market(o){ const S = shapeX('market', o);   // 🏪 T: three striped stalls in a row + a clock tower behind the middle one
  S.add(G.box, PAL.stone, M(1, 0.05, 0.5, 0, 0, 0, 2.9, 0.12, 0.9), 0.04); S.add(G.box, PAL.stone, M(1, 0.05, 1, 0, 0, 0, 0.9, 0.12, 0.95), 0.04);
  const fruit = ['#FF5A5F', '#FFD23F', '#7CCB6A'];
  for(let i = 0; i < 3; i++){ const x = i;
    S.add(G.box, PAL.wood, M(x, 0.3, -0.12, 0, 0, 0, 0.8, 0.36, 0.32), 0.04);   // the counter
    for(let f = 0; f < 3; f++) S.add(G.ico0, fruit[(i + f) % 3], M(x - 0.24 + f * 0.24, 0.53, -0.14, 0, 0, 0, 0.16));
    for(const dx of [-0.36, 0.36]) for(const z of [-0.3, 0.3]) S.add(G.cyl6, PAL.wood2, M(x + dx, 0.5, z, 0, 0, 0, 0.05, 0.9, 0.05));
    for(let st = 0; st < 4; st++) S.add(G.box, st % 2 ? PAL.white : PAL.roof, M(x - 0.3 + st * 0.2, 1.0, 0, 0.32, 0, 0, 0.2, 0.05, 0.82), 0.02); }   // the striped awning
  S.add(G.box, PAL.stone, M(1, 0.75, 1.05, 0, 0, 0, 0.6, 1.4, 0.6), 0.04); S.add(G.cone4, PAL.roof, M(1, 1.7, 1.05, 0, Q / 2, 0, 0.9, 0.5, 0.9), 0.04);   // clock tower
  S.add(new T.CylinderGeometry(0.17, 0.17, 0.04, 14), PAL.white, M(1, 1.2, 0.74, Q, 0, 0)); S.add(G.box, '#2B2D42', M(1, 1.24, 0.715, 0, 0, 0, 0.03, 0.12, 0.02));
  return {b: S.b, tops: [1.15, 1.15, 1.15, 2.0]}; }
const PIECES = {fort, lighthouse, hut, boat, canoe, castle, ferry, raft, cottage, market};
const SHAPED = {castle: 1, ferry: 1, raft: 1, cottage: 1, market: 1};
function windsock(){ const b = new Bld(); b.add(G.cyl6, '#EDEDED', M(0, 0.75, 0, 0, 0, 0, 0.06, 1.5, 0.06)); b.add(G.ico0, PAL.roof, M(0, 1.52, 0, 0, 0, 0, 0.09));
  for(let i = 0; i < 4; i++) b.add(new T.CylinderGeometry(0.15 - i * 0.025, 0.17 - i * 0.025, 0.22, 8), i % 2 ? '#FFFFFF' : '#FF6B3D', M(0.12 + i * 0.22, 1.36, 0, 0, 0, Q), 0.02);
  return b.mesh(); }
function palm(){ const b = new Bld(); for(let i = 0; i < 5; i++) b.add(new T.CylinderGeometry(0.07 - i * 0.006, 0.085 - i * 0.006, 0.34, 6), i % 2 ? PAL.trunk : '#8C5F33', M(0.04 * i * i * 0.4, 0.17 + i * 0.32, 0, 0, 0, -0.05 * i), 0.04);
  for(let i = 0; i < 6; i++){ const a = i / 6 * TAU; b.add(G.ico1, i % 2 ? PAL.leaf : PAL.leaf2, M(0.3 + Math.cos(a) * 0.42, 1.62 - 0.12, Math.sin(a) * 0.42, 0, -a, 0.5, 0.75, 0.08, 0.26), 0.06); }
  b.add(G.ico0, '#7A4E25', M(0.33, 1.52, 0.06, 0, 0, 0, 0.12)); b.add(G.ico0, '#7A4E25', M(0.25, 1.5, -0.07, 0, 0, 0, 0.11)); return b.geo(); }
function rock(){ const b = new Bld(); b.add(G.ico0, '#B8A48A', M(0, 0.12, 0, 0.3, 0.5, 0, 0.5, 0.32, 0.42), 0.08); b.add(G.ico0, '#A08C72', M(0.22, 0.08, 0.12, 0.6, 0.1, 0, 0.28, 0.2, 0.26), 0.08);
  b.add(G.ico1, '#E86A9A', M(-0.18, 0.12, 0.2, 0, 0, 0, 0.16)); b.add(G.ico1, PAL.leaf, M(-0.25, 0.08, 0.1, 0, 0, 0, 0.2, 0.12, 0.2)); return b.geo(); }
  const SZ = {'pp-fort1':  [5.04,  1.04,  2.29],  'pp-lighthouse1':  [4.14,  1.66,  2.43],  'pp-hut1':  [2.9,  2.19,  2.04],  'pp-boat1':  [3.12,  0.88,  2.46],  'pp-canoe1':  [2.2,  0.85,  0.83],  'pp-castle1':  [3.92,  1.92,  2.43],  'pp-ferry1':  [3.22,  1.53,  1.65],  'pp-raft1':  [1.95,  2.05,  1.48],  'pp-cottage1':  [1.95,  2.98,  1.71],  'pp-market1':  [2.9,  1.87,  1.96],  'pp-windsock1':  [0.93,  0.34,  1.56],  'pp-palm1':  [1.5,  1.3,  1.68],  'pp-rock1':  [0.7,  0.47,  0.3]};
  const pc = (code, name, tags, kind, run) => P.add(code, {name, tags, kind, size: SZ[code], story: 'Paintpult paint islands', by: '🏝️ Paintpult3DPieces → 3dkit 3d-pr3'}, x => { X = x; try { const r = run(x.o) || {}; return {tops: r.tops}; } finally { X = null; } });
  pc('pp-fort1', '🏰 fort, 5 squares (2 towers + keep)', 'fort castle wall tower board piece paintpult', 'small', () => fort());
  pc('pp-lighthouse1', '🗼 lighthouse, 4 squares', 'lighthouse tower sea board piece paintpult', 'small', () => lighthouse());
  pc('pp-hut1', '🏠 hut, 3 squares', 'hut house village board piece paintpult', 'small', () => hut());
  pc('pp-boat1', '⛵ boat, 3 squares', 'boat sail ship sea board piece paintpult', 'small', () => boat());
  pc('pp-canoe1', '🛶 canoe, 2 squares', 'canoe boat paddle board piece paintpult', 'small', () => canoe());
  pc('pp-castle1', '🏯 castle 2×4 {dir: 0–7}', 'castle yard towers keep shaped board piece paintpult', 'small', o => castle(o.dir | 0));
  pc('pp-ferry1', '⛴️ ferry 2×3 {dir}', 'ferry boat ship shaped board piece paintpult', 'small', o => ferry(o.dir | 0));
  pc('pp-raft1', '🛟 raft 2×2 {dir}', 'raft logs float shaped board piece paintpult', 'small', o => raft(o.dir | 0));
  pc('pp-cottage1', '🏡 cottage L {dir}', 'cottage house garden shaped board piece paintpult', 'small', o => cottage(o.dir | 0));
  pc('pp-market1', '🏪 market T {dir}', 'market stall shop clock shaped board piece paintpult', 'small', o => market(o.dir | 0));
  pc('pp-windsock1', '💨 windsock', 'windsock wind pole flag paintpult', 'small', () => { windsock(); });
  pc('pp-palm1', '🌴 small palm (edge décor)', 'palm tree beach edge decor paintpult', 'small', () => { palm(); });
  pc('pp-rock1', '🪨 rock + flower (edge décor)', 'rock stone flower edge decor paintpult', 'small', () => { rock(); });
});
/* 🕹️ 3d-pr6 Chase models (📨 🏝️ pp-mo49): from Paintpult_chase.html build3d (pp-r4c c0864ef), shapes line for line · the game runs them along +X → turned to the pool's front (+z) · 1 unit = 1 board square
   Named parts the game moves / recolours each frame (find them with g.getObjectByName): carriage 'body' (built white: give it your own paint material) · Smudge 'body' · 'tail' · 'eyes' · 'coat' (hidden paint blob, white) */
window.ThreeProps.family('pp', P => {
  const T = P.T, G = P.G, M = (...a) => P.M0(...a), Q = Math.PI / 2;
  const turn = x => x.M(0, 0, 0, 0, -Q, 0);   /* game +X → pool +z */
  const A = (x, base) => ({add(g, c, m, j){ x.b.add(g, c, m ? x.mm(base, m) : base, j); return this; }});
  const part = (x, base, name, fill, hidden) => { const b = new P.K.Bld(); fill(b); const m = b.mesh(); m.name = name; if(hidden) m.visible = false; x.extra(m, base); return m; };
  P.add('pp-loco1', {solid: false, name: 'toy steam engine {boiler}', tags: 'train engine loco locomotive steam toy rail chase tagger paintpult', kind: 'small', size: [0.71, 1.22, 1.22], story: 'Train Tagger: it leads the moving train round the island', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const lb = A(x, x.mm(turn(x), M(0, -0.1, 0))), boil = x.o.boiler || '#2F6FD6';
    lb.add(G.box, '#2B2D42', M(0, 0.32, 0, 0, 0, 0, 1.0, 0.16, 0.62), 0.02);
    lb.add(new T.CylinderGeometry(0.27, 0.27, 0.62, 14), boil, M(0.12, 0.6, 0, 0, 0, Q), 0.03); lb.add(new T.CylinderGeometry(0.29, 0.29, 0.05, 14), '#FFD23F', M(0.44, 0.6, 0, 0, 0, Q));
    lb.add(new T.CylinderGeometry(0.09, 0.12, 0.3, 10), '#2B2D42', M(0.32, 0.98, 0), 0.02); lb.add(new T.CylinderGeometry(0.15, 0.09, 0.1, 10), '#2B2D42', M(0.32, 1.17, 0));
    lb.add(G.box, '#F7F4EC', M(-0.3, 0.72, 0, 0, 0, 0, 0.42, 0.62, 0.62), 0.03); lb.add(G.box, '#E8574B', M(-0.3, 1.06, 0, 0, 0, 0, 0.54, 0.07, 0.72), 0.03);
    for(const z of [-0.315, 0.315]) lb.add(G.box, '#9FE0FF', M(-0.3, 0.8, z, 0, 0, 0, 0.24, 0.2, 0.01));
    for(const z of [-0.32, 0.32]) for(const px of [-0.3, 0.05, 0.38]){ lb.add(new T.CylinderGeometry(0.14, 0.14, 0.06, 12), '#C8473B', M(px, 0.24, z, Q, 0, 0), 0.02); lb.add(new T.CylinderGeometry(0.05, 0.05, 0.07, 8), '#FFD23F', M(px, 0.24, z, Q, 0, 0)); }
    lb.add(G.cone4, '#C8473B', M(0.58, 0.24, 0, 0, Q / 2, -Q, 0.42, 0.2, 0.42), 0.02); lb.add(G.ico0, '#FFF3B0', M(0.47, 0.62, 0, 0, 0, 0, 0.08)); });
  P.add('pp-carriage1', {solid: false, name: 'train carriage, paintable body (part \'body\')', tags: 'train carriage wagon car rail paint chase tagger paintpult', kind: 'small', size: [0.67, 1.02, 0.82], story: 'each splat paints a carriage your colour', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const B = x.mm(turn(x), M(0, -0.1, 0)), fb = A(x, B); fb.add(G.box, '#2B2D42', M(0, 0.3, 0, 0, 0, 0, 0.92, 0.12, 0.6), 0.02);
    for(const z of [-0.3, 0.3]) for(const px of [-0.27, 0.27]){ fb.add(new T.CylinderGeometry(0.12, 0.12, 0.06, 12), '#3A3A44', M(px, 0.22, z, Q, 0, 0), 0.02); fb.add(new T.CylinderGeometry(0.045, 0.045, 0.07, 8), '#FFD23F', M(px, 0.22, z, Q, 0, 0)); }
    fb.add(G.box, '#3A3A44', M(0.5, 0.3, 0, 0, 0, 0, 0.1, 0.05, 0.08));
    for(const z of [-0.295, 0.295]) for(const px of [-0.2, 0.2]) fb.add(G.box, '#9FE0FF', M(px, 0.64, z, 0, 0, 0, 0.22, 0.18, 0.01));
    part(x, B, 'body', b => { b.add(G.box, x.o.body || '#FFFFFF', M(0, 0.6, 0, 0, 0, 0, 0.84, 0.46, 0.58), 0.05); b.add(G.box, x.o.body || '#FFFFFF', M(0, 0.88, 0, 0, 0, 0, 0.94, 0.07, 0.66), 0.03); }); });
  P.add('pp-smudge1', {solid: false, name: 'Smudge the raccoon (parts body · tail · eyes · coat)', tags: 'raccoon smudge thief animal character chibi chase catcher paintpult', kind: 'hero', size: [0.5, 1.17, 1.16], story: 'Thief Catcher: the paint-pot thief who hides in the fog', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const B = turn(x);
    part(x, B, 'body', rb => { rb.add(G.ico1, '#8E8A93', M(0, 0.36, 0, 0, 0, 0, 0.34, 0.32, 0.3), 0.04); rb.add(G.ico1, '#D9D3CC', M(0.12, 0.32, 0, 0, 0, 0, 0.2, 0.22, 0.24), 0.02);
      rb.add(G.ico1, '#9A96A0', M(0.08, 0.78, 0, 0, 0, 0, 0.3, 0.27, 0.32), 0.04); rb.add(G.ico1, '#E9E4DE', M(0.3, 0.72, 0, 0, 0, 0, 0.13, 0.1, 0.14));
      rb.add(G.box, '#2A2233', M(0.24, 0.8, 0, 0, 0, 0.1, 0.12, 0.1, 0.5), 0.03); rb.add(G.ico1, '#2A2233', M(0.42, 0.74, 0, 0, 0, 0, 0.045));
      for(const s of [-1, 1]){ rb.add(new T.ConeGeometry(0.1, 0.2, 6), '#8E8A93', M(0.02, 1.06, s * 0.18, s * 0.3, 0, 0), 0.03); rb.add(new T.ConeGeometry(0.05, 0.1, 6), '#2A2233', M(0.04, 1.06, s * 0.18, s * 0.3, 0, 0));
        rb.add(G.cyl6, '#5A5560', M(0.1, 0.1, s * 0.14, 0, 0, 0, 0.07, 0.2, 0.07)); } });
    part(x, B, 'tail', tl => { for(let k = 0; k < 5; k++) tl.add(G.ico1, k % 2 ? '#2A2233' : '#B8B3BC', M(-0.24 - k * 0.11, 0.3 + k * 0.07, 0, 0, 0, 0, 0.12 - k * 0.008)); });
    part(x, B, 'eyes', eb => { for(const s of [-1, 1]){ eb.add(G.ico1, '#FFFFFF', M(0.3, 0.84, s * 0.1, 0, 0, 0, 0.07)); eb.add(G.ico0, '#1A1420', M(0.34, 0.84, s * 0.1, 0, 0, 0, 0.04)); } });
    part(x, B, 'coat', pc => pc.add(G.ico1, '#FFFFFF', M(0.02, 0.6, 0, 0, 0, 0, 0.4, 0.5, 0.36), 0.1), !x.o.coat); });
  P.add('pp-paw1', {solid: false, name: 'paw print (pad + 4 toe beans, flat)', tags: 'paw print footprint track clue raccoon chase catcher paintpult', kind: 'small', size: [0.24, 0.24, 0.03], story: 'a clue: it points the way Smudge ran', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const pw = A(x, x.mm(turn(x), M(0, 0.012, 0))); pw.add(G.ico1, '#5A3E2B', M(0, 0, 0, 0, 0, 0, 0.13, 0.03, 0.11)); [[-0.1, -0.12], [-0.035, -0.16], [0.035, -0.16], [0.1, -0.12]].forEach(([px, z]) => pw.add(G.ico1, '#5A3E2B', M(px, 0, z, 0, 0, 0, 0.04, 0.025, 0.045))); });
  P.add('pp-sock1', {solid: false, name: 'dropped striped sock', tags: 'sock striped clue laundry dropped chase catcher paintpult', kind: 'small', size: [0.48, 0.34, 0.11], story: 'a clue: Smudge drops one every 3rd run', by: '🏝️ Paintpult_chase → 3dkit 3d-pr6'}, x => {
    const sk = A(x, turn(x)); sk.add(G.box, '#FFFFFF', M(0, 0.06, 0, 0, 0, 0, 0.16, 0.1, 0.42), 0.04); sk.add(G.box, '#FFFFFF', M(0.1, 0.06, 0.18, 0, 0, 0, 0.3, 0.1, 0.16), 0.04);
    for(const z of [-0.14, -0.04, 0.06]) sk.add(G.box, '#E8574B', M(0, 0.065, z, 0, 0, 0, 0.17, 0.105, 0.05)); sk.add(G.box, '#2F6FD6', M(0, 0.065, -0.2, 0, 0, 0, 0.17, 0.105, 0.04)); });
});
// 🗂️ FAMILY pp END
