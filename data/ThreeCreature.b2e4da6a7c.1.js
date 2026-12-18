
(function(){
'use strict';
if(window.ThreeCreature) return;
window.ThreeCreature = {version: '3d-yk', make(K, CH){
if(CH.makeCreature) return CH;
const T = K.T0 || K.T, TAU = Math.PI * 2;
const EL0 = {
  fire:  {a: '#FF7A2E', b: '#FFC23D', c: '#C8361A', d: '#FFF0A0'}, water: {a: '#3A9BFF', b: '#8FD3FF', c: '#1F5FB0', d: '#E8FBFF'},
  leaf:  {a: '#4CB13A', b: '#9BE07A', c: '#2E7A26', d: '#FFE14D'}, rock:  {a: '#A07850', b: '#D2B48C', c: '#6A4A2E', d: '#F2E3C4'},
  wind:  {a: '#3FC9B8', b: '#B8F2EA', c: '#1F8A80', d: '#FFFFFF'}, bolt:  {a: '#FFC81A', b: '#FFF08A', c: '#C08A00', d: '#5A3AFF'},
  star:  {a: '#FF8FD8', b: '#FFE0F4', c: '#C0479A', d: '#FFF3B0'}, dark:  {a: '#7A5CC8', b: '#B9A3F0', c: '#3E2A78', d: '#FFD23F'}};
const CK = () => window.Creatures || null;
/* size: the kit's own ladder (CI checks this fallback = Creatures.heightFor for every row) */
const CLS = [0, 0.5, 0.75, 1, 1.25, 1.45, 2.1, 2.4, 2.8], FAM_CLS = {slime: 1, bird: 2, bug: 2, spirit: 2, plant: 2, beast: 2, construct: 3, reptile: 3, giant: 6}, RANKCLS = {normal: [1, 4], elite: [2, 5], mini: [4, 5], boss: [6, 8]};
function rankOf(d){ return d.rank || (d.role === 'elite' ? 'elite' : d.size === 'mini' ? 'mini' : d.size === 'boss' ? 'boss' : 'normal'); }
function clsOf(d){ const r = rankOf(d); if(r === 'boss') return Math.min(8, (d.cls || 6)); let c = Array.isArray(d.cls) ? d.cls[0] : (d.cls || FAM_CLS[d.fam] || 2); if(r === 'elite' && !d.cls) c += 1; if(r === 'mini' && !d.cls) c = d.fam === 'slime' ? 4 : 5; const R = RANKCLS[r] || RANKCLS.normal; return Math.max(R[0], Math.min(R[1], c)); }
function heightFor(d, avatarH){ const ck = CK(); return ck && ck.heightFor && !d.pet ? ck.heightFor(d, avatarH) : CLS[clsOf(d)] * avatarH; }
const hex = v => { if(typeof v !== 'string') return null; if(/^#[0-9a-f]{6}$/i.test(v)) return v; const m = v.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i); return m ? '#' + [m[1], m[2], m[3]].map(n => (+n).toString(16).padStart(2, '0')).join('') : null; };
/* row colours (row.col → element) + the extra keys a builder may ask for, so ANY row can wear any builder */
function colOf(d){ const ck = CK(), E = (ck && ck.EL && ck.EL[d.el]) || EL0[d.el] || EL0.leaf, c = {}; for(const k of ['a', 'b', 'c', 'd']) c[k] = hex(E[k]);
  for(const [k, v] of Object.entries(d.col || {})) c[k] = Array.isArray(v) ? v.map(hex) : (hex(v) || v);
  const dft = {nose: c.c, lid: '#C8361A', beak: [c.d, c.b, c.b], beak2: c.c, casque: c.d, casque2: c.c, ring: c.b, band: c.d, head: c.a, hand: c.d, mask: c.d, pad: c.a, pad2: c.b, bands: c.d, pot: '#6A4A2E', bead: '#BFEFFF'};
  for(const k in dft) if(c[k] == null) c[k] = dft[k]; return c; }
/* ---------- parts are recipes (colour · glow · ink on/off), merged into one mesh; never drawn ---------- */
const EMPTY = new T.BufferGeometry();
function Builder(){ const B = {tri: 0, parts: [], tags: {}};
  B.part = (geo, c, parent, pos, rot, scl, o) => { o = o || {}; const m = new T.Mesh(geo); m.userData.r = {c: hex(c) || '#888888', e: o.m && o.m.emissive ? hex(o.m.emissive) : null, ei: o.m && o.m.emissiveIntensity != null ? o.m.emissiveIntensity : 1, ink: o.ink !== false, kind: o.kind || 'matte', under: !!o.under, bend: o.bend || null};   /* 🦵 3d-ykb soft bend: [{y, r, up, down}] = joint lines along the part's joint y: vertices blend up ↔ down over ±r */
    if(pos) m.position.set(...pos); if(rot) m.rotation.set(...rot); if(scl) m.scale.set(...scl); parent.add(m); B.parts.push(m); if(o.tag){ B.tags[o.tag] = (B.tags[o.tag] || 0) + 1; m.userData.tag = o.tag; } return m; };
  B.joint = (parent, pos, name) => { const g = new T.Group(); if(pos) g.position.set(...pos); g.name = name || ''; parent.add(g); return g; };
  return B; }
const G = {   /* low-poly primitives (ico 0–2 · ≤ 12 sides) */
  ball: (d) => new T.IcosahedronGeometry(1, d == null ? 2 : d),
  cyl: (r0, r1, h, s) => new T.CylinderGeometry(r0, r1, h, s || 8, 1),
  cone: (r, h, s) => new T.ConeGeometry(r, h, s || 8, 1),
  lathe: (pts, s) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), s || 10),
  disc: (r, h, s) => new T.CylinderGeometry(r, r, h, s || 12, 1),
  box: (x, y, z) => new T.BoxGeometry(x, y, z),
  petal: () => { const g = new T.SphereGeometry(1, 6, 4, 0, TAU, 0, Math.PI / 2); g.scale(0.35, 1, 0.12); g.rotateX(0); return g; },
  wing: (pts) => { const s = new T.Shape(); pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const g = new T.ExtrudeGeometry(s, {depth: 0.02, bevelEnabled: false, curveSegments: 3}); g.translate(0, 0, -0.01); return g; }};

/* ---------- 👀 eyes: open · wide · closed · squeeze · x (shared by every creature) ---------- */
function eyes(B, parent, x, y, z, r, o){ o = o || {}; const E = [];
  for(const s of [-1, 1]){ const g = B.joint(parent, [s * x, y, z]); g.rotation.y = s * (o.splay || 0.25);
    const ball = B.part(G.ball(1), o.white || '#FFFFFF', g, [0, 0, 0], null, [r, r * 1.15, r * 0.6], {ink: true});
    const pup = B.part(G.ball(1), o.pupil || '#22161E', g, [0, -r * 0.05, r * 0.42], null, [r * 0.62, r * 0.78, r * 0.3], {ink: false});
    const shine = B.part(G.ball(0), '#FFFFFF', g, [r * 0.22, r * 0.3, r * 0.62], null, [r * 0.2, r * 0.2, r * 0.1], {ink: false, m: {emissive: '#FFFFFF'}});
    const lid = B.part(G.box(r * 2.1, r * 0.28, r * 0.3), o.lid || '#3A2B36', g, [0, 0, r * 0.5], null, null, {ink: false});
    const x1 = B.part(G.box(r * 1.9, r * 0.26, r * 0.25), '#3A2B36', g, [0, 0, r * 0.5], [0, 0, 0.8], null, {ink: false}), x2 = x1.clone(); x2.rotation.z = -0.8; g.add(x2);
    E.push({g, ball, pup, shine, lid, x1, x2, s}); }
  return E; }
function setEyes(E, st, look){ for(const e of E){ const half = st === 'half', open = st === 'open' || st === 'wide' || half, closed = st === 'closed' || st === 'squeeze';
  e.ball.visible = e.pup.visible = e.shine.visible = open; e.lid.visible = closed || half; e.x1.visible = e.x2.visible = st === 'x';
  e.g.scale.setScalar(st === 'wide' ? 1.22 : 1); e.pup.scale.set(e.ball.scale.x * (st === 'wide' ? 0.45 : 0.62), e.ball.scale.y * (st === 'wide' ? 0.55 : 0.78), e.ball.scale.z * 0.5);
  e.lid.rotation.z = st === 'squeeze' ? -e.s * 0.45 : half ? e.s * 0.12 : 0; e.lid.position.y = st === 'squeeze' ? 0 : half ? e.ball.scale.y * 0.42 : -e.ball.scale.y * 0.15;
  e.lid.scale.set(1, half ? 2.6 : 1, half ? 1.6 : 1);   // 😏 half = heavy lid over the top half (sleepy-cheeky)
  if(look) e.pup.position.x = look * e.ball.scale.x * 0.25; } }

/* ---------- 🧱 the 13 Island 1 builders (unit height 1 → rig scaled to the size class) · each draws its card's 🎨 look rules (Avateer — creature cards.md) ---------- */
const BUILD = {
  mangobble(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0, 0]); const b = B.part(G.ball(2), c.a, J.body, [0, 0.42, 0], null, [0.5, 0.44, 0.44]);
    B.part(G.ball(2), c.b, J.body, [0.06, 0.56, 0.04], null, [0.36, 0.28, 0.34], {ink: false});
    B.part(G.ball(1), c.c, J.body, [-0.2, 0.3, 0.25], null, [0.16, 0.12, 0.08], {ink: false});
    J.top = B.joint(J.body, [0, 0.84, 0]); B.part(G.cyl(0.03, 0.04, 0.12, 6), '#6A4A2E', J.top, [0, 0.05, 0]);
    B.part(G.ball(1), '#4CB13A', J.top, [0.12, 0.12, 0], [0, 0, -0.6], [0.16, 0.05, 0.08]);
    J.head = J.body; J.eyes = eyes(B, J.body, 0.15, 0.5, 0.36, 0.085);
    J.mouth = B.part(G.ball(1), '#7A2E14', J.body, [0, 0.34, 0.42], null, [0.07, 0.035, 0.03], {ink: false});
    J.feet = [B.part(G.ball(1), c.c, J.body, [-0.2, 0.05, 0.1], null, [0.11, 0.06, 0.12]), B.part(G.ball(1), c.c, J.body, [0.2, 0.05, 0.1], null, [0.11, 0.06, 0.12])];
    J.hum = B.joint(J.body, [0.05, 0.98, 0.05]); for(let i = 0; i < 2; i++) B.part(new T.TorusGeometry(1, 0.1, 4, 14, Math.PI * 0.7), '#5CFF9A', J.hum, [0, i * 0.1, 0], [0, 0, Math.PI * 0.15], [0.14 + i * 0.07, 0.14 + i * 0.07, 0.14], {ink: false, m: {emissive: '#2ECC71', emissiveIntensity: 0.8}});
    return {J, move: 'hop', hook(C, pose, t){ const h = C.J.hum; h.visible = pose === 'attack' && t > 0.4 && t < 1.0; h.scale.setScalar(0.7 + (t - 0.4) * 1.2); }}; },
  gulpot(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0.05, 0]);
    B.part(G.lathe([[0.0, 0], [0.22, 0.02], [0.3, 0.18], [0.27, 0.45], [0.2, 0.62], [0.24, 0.72], [0.23, 0.74]], 12), c.a, J.body, [0, 0, 0]);
    B.part(G.disc(0.19, 0.02, 12), EL0.water.a, J.body, [0, 0.71, 0], null, null, {ink: false, m: {emissive: '#1F5FB0', emissiveIntensity: 0.3}});
    B.part(G.ball(1), c.b, J.body, [0, 0.3, 0.2], null, [0.2, 0.22, 0.1], {ink: false});
    J.lid = B.joint(J.body, [0, 0.74, -0.2]); B.part(G.ball(1), c.lid, J.lid, [0, 0.1, 0.12], [0.3, 0, 0], [0.24, 0.05, 0.2]);
    J.armL = B.joint(J.body, [0.27, 0.35, 0]); B.part(G.ball(1), c.c, J.armL, [0.15, 0, 0], [0, 0, 0.4], [0.18, 0.04, 0.09]);
    J.armR = B.joint(J.body, [-0.27, 0.35, 0]); B.part(G.ball(1), c.c, J.armR, [-0.15, 0, 0], [0, 0, -0.4], [0.18, 0.04, 0.09]);
    J.head = J.body; J.eyes = eyes(B, J.body, 0.11, 0.48, 0.24, 0.07);
    J.mouth = B.part(G.ball(1), '#2E3A16', J.body, [0, 0.38, 0.27], null, [0.06, 0.03, 0.02], {ink: false});
    for(let i = 0; i < 4; i++){ const a = i * TAU / 4 + 0.4; B.part(G.cone(0.05, 0.16, 5), '#6A4A2E', R, [Math.cos(a) * 0.2, 0.04, Math.sin(a) * 0.2], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6], null, {under: true}); }   // roots dig into the mud
    J.mud = B.part(G.ball(1), '#7A5A3A', R, [0, 0.0, 0], null, [0.44, 0.025, 0.38], {ink: false, under: true});   // sits in mud
    B.part(G.ball(0), '#FFFFFF', J.body, [-0.12, 0.742, 0.15], [0, -0.7, 0], [0.07, 0.01, 0.016], {ink: false, m: {emissive: '#FFFFFF', emissiveIntensity: 0.8}});   // slippery rim shine
    J.drip = B.joint(J.body, [0.17, 0.66, 0.13]); B.part(G.ball(1), '#8FD3FF', J.drip, [0, -0.035, 0], null, [0.022, 0.036, 0.022], {ink: false, m: {emissive: '#3A9BFF', emissiveIntensity: 0.4}});
    return {J, move: 'hop', hook(C, pose, t){ C.J.mud.visible = pose !== 'faint'; const d = C.J.drip, k = (t * 0.7) % 1; d.position.y = 0.66 - k * 0.3; d.scale.setScalar(k < 0.85 ? 1 : 0.01); }}; },
  monkeynip(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0.36, 0]); B.part(G.ball(2), c.a, J.body, [0, 0.12, 0], null, [0.2, 0.22, 0.17]);
    B.part(G.ball(1), c.d, J.body, [0, 0.1, 0.1], null, [0.13, 0.15, 0.08], {ink: false});
    J.head = B.joint(J.body, [0, 0.36, 0.02]); B.part(G.ball(2), c.a, J.head, [0, 0.06, 0], null, [0.2, 0.18, 0.18]);
    B.part(G.ball(2), c.d, J.head, [0, 0.02, 0.12], null, [0.14, 0.11, 0.08], {ink: false});
    B.part(G.ball(1), c.nose, J.head, [0, 0.04, 0.2], null, [0.035, 0.025, 0.02], {ink: false});
    for(const s of [-1, 1]){ B.part(G.ball(1), c.a, J.head, [s * 0.2, 0.08, -0.02], null, [0.07, 0.08, 0.03]); B.part(G.ball(1), c.d, J.head, [s * 0.21, 0.08, 0.0], null, [0.045, 0.05, 0.02], {ink: false}); }
    J.jaw = B.joint(J.head, [0, -0.04, 0.14]); B.part(G.ball(1), '#7A2E14', J.jaw, [0, -0.02, 0.03], null, [0.06, 0.02, 0.02], {ink: false});
    J.eyes = eyes(B, J.head, 0.065, 0.09, 0.15, 0.045, {splay: 0.15});
    const limb = (side, y, len, name) => { const j = B.joint(J.body, [side * 0.16, y, 0.02], name); B.part(G.cyl(0.04, 0.035, len, 6), c.a, j, [0, -len / 2, 0]); B.part(G.ball(1), c.c, j, [0, -len, 0.01], null, [0.05, 0.04, 0.05]); return j; };
    J.armL = limb(1, 0.24, 0.26); J.armR = limb(-1, 0.24, 0.26); J.legL = limb(0.6, -0.04, 0.3); J.legR = limb(-0.6, -0.04, 0.3);
    J.snack = B.part(G.ball(1), '#FFB21A', J.armR, [0, -0.3, 0.05], null, [0.06, 0.08, 0.06]);
    J.tail = []; let p = B.joint(J.body, [0, 0, -0.15]); for(let i = 0; i < 4; i++){ B.part(G.cyl(0.025, 0.03, 0.12, 5), c.c, p, [0, 0.06, 0]); J.tail.push(p); p = B.joint(p, [0, 0.12, 0]); }
    J.tail[0].rotation.x = -1.1;
    return {J, move: 'biped'}; },
  rhinobug(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0.2, 0]);
    B.part(new T.SphereGeometry(1, 12, 6, 0, TAU, 0, Math.PI / 2), c.a, J.body, [0, 0, -0.02], null, [0.42, 0.36, 0.48]);
    B.part(G.disc(0.42, 0.04, 12), c.c, J.body, [0, 0, -0.02], null, [1, 1, 1.14]);
    B.part(G.box(0.02, 0.32, 0.9), c.c, J.body, [0, 0.12, -0.02], null, [1, 1, 1], {ink: false});
    for(const [x, z] of [[0.18, 0.1], [-0.2, -0.18], [0.15, -0.26]]) B.part(G.ball(0), c.b, J.body, [x, 0.25, z], null, [0.06, 0.03, 0.06], {ink: false});
    J.head = B.joint(J.body, [0, 0.04, 0.46]); B.part(G.ball(2), c.c, J.head, [0, 0, 0.05], null, [0.2, 0.16, 0.16]);
    J.horn = B.part(G.cone(0.07, 0.3, 7), c.d, J.head, [0, 0.16, 0.12], [-0.5, 0, 0]);
    J.eyes = eyes(B, J.head, 0.1, 0.04, 0.16, 0.045, {splay: 0.6});
    J.legs = []; for(const s of [-1, 1]) for(const z of [0.25, 0, -0.25]){ const j = B.joint(J.body, [s * 0.36, -0.02, z]); B.part(G.cyl(0.03, 0.025, 0.24, 5), '#3E2A1E', j, [s * 0.06, -0.08, 0], [0, 0, s * 0.8]); J.legs.push({j, s, z}); }
    J.dust = B.joint(R, [0, 0.05, 0.62]); for(const [x, y, r] of [[0, 0, 0.09], [0.12, 0.03, 0.07], [-0.12, 0.02, 0.07], [0.05, 0.1, 0.05]]) B.part(G.ball(1), '#E6D3AE', J.dust, [x, y, 0], null, [r, r * 0.8, r], {ink: false});
    return {J, move: 'crawl', hook(C, pose, t, k){ const d = C.J.dust; const a = pose === 'attack' ? k.S(0.45, 0.6, t) * (1 - k.S(0.75, 0.9, t)) : pose === 'walk' ? 0.5 + 0.5 * Math.sin(k.gait * 2) : 0; d.visible = a > 0.05; d.scale.setScalar(0.5 + a * 0.7); }}; },
  rapscal(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0.46, 0]); B.part(G.ball(2), c.a, J.body, [0, 0.04, 0], [0.3, 0, 0], [0.17, 0.17, 0.26]);
    B.part(G.ball(1), c.b, J.body, [0, -0.02, 0.07], [0.3, 0, 0], [0.12, 0.12, 0.18], {ink: false});
    J.neck = B.joint(J.body, [0, 0.12, 0.18]); B.part(G.cyl(0.07, 0.09, 0.2, 7), c.a, J.neck, [0, 0.08, 0.02], [0.5, 0, 0]);
    B.part(new T.TorusGeometry(1, 0.32, 5, 14), '#E07A1A', J.neck, [0, 0.03, 0.0], [Math.PI / 2 + 0.5, 0, 0], [0.095, 0.095, 0.07]);   // 🧣 camp scarf
    J.scarf = B.joint(J.neck, [0, 0.03, -0.08]); B.part(G.box(0.07, 0.015, 0.16), '#C8361A', J.scarf, [0.02, 0, -0.07], [0.3, 0.2, 0]);
    J.head = B.joint(J.neck, [0, 0.2, 0.08]); B.part(G.ball(2), c.a, J.head, [0, 0.02, 0.02], null, [0.13, 0.12, 0.14]);
    B.part(G.box(0.15, 0.08, 0.2), c.a, J.head, [0, 0.0, 0.16]);
    for(let i = 0; i < 3; i++) B.part(G.cone(0.035, 0.12, 4), c.d, J.head, [0, 0.12 - i * 0.02, -0.02 - i * 0.07], [-0.7, 0, 0]);
    J.jaw = B.joint(J.head, [0, -0.05, 0.06]); B.part(G.box(0.13, 0.04, 0.18), c.c, J.jaw, [0, -0.01, 0.1]);
    for(const s of [-1, 1]) B.part(G.cone(0.012, 0.04, 4), '#FFFFFF', J.jaw, [s * 0.04, 0.025, 0.17], null, null, {ink: false});
    J.eyes = eyes(B, J.head, 0.09, 0.06, 0.07, 0.04, {splay: 0.7, pupil: '#3E1A00', white: '#FFD23F'});
    J.armL = B.joint(J.body, [0.1, 0.02, 0.2]); B.part(G.cyl(0.02, 0.018, 0.12, 5), c.c, J.armL, [0, -0.06, 0.02], [0.5, 0, 0]);
    J.armR = B.joint(J.body, [-0.1, 0.02, 0.2]); B.part(G.cyl(0.02, 0.018, 0.12, 5), c.c, J.armR, [0, -0.06, 0.02], [0.5, 0, 0]);
    const leg = (s) => { const j = B.joint(J.body, [s * 0.11, -0.04, -0.02]); B.part(G.ball(1), c.a, j, [0, -0.1, 0.02], null, [0.075, 0.15, 0.1]);
      const k = B.joint(j, [0, -0.22, 0.02]); B.part(G.cyl(0.03, 0.025, 0.2, 5), c.c, k, [0, -0.08, -0.03], [0.4, 0, 0]); B.part(G.box(0.07, 0.03, 0.13), c.c, k, [0, -0.19, 0.0]); return j; };
    J.legL = leg(1); J.legR = leg(-1);
    J.tail = []; let p = B.joint(J.body, [0, 0.02, -0.24]); for(let i = 0; i < 3; i++){ B.part(G.cone(0.07 - i * 0.02, 0.2, 6), i ? c.a : c.a, p, [0, 0, -0.1], [-Math.PI / 2, 0, 0]); J.tail.push(p); p = B.joint(p, [0, 0, -0.17]); }
    return {J, move: 'biped'}; },
  hissvine(B, R, c){ const J = {};
    B.part(G.lathe([[0.001, 0], [0.15, 0.0], [0.2, 0.08], [0.18, 0.17], [0.21, 0.19], [0.2, 0.21], [0.16, 0.2]], 12), c.pot, R, [0, 0, 0]);   // 🏺 cracked pot
    B.part(G.box(0.012, 0.09, 0.01), '#2A1810', R, [0.03, 0.14, 0.195], [0, 0, 0.5], null, {ink: false}); B.part(G.box(0.012, 0.07, 0.01), '#2A1810', R, [0.0, 0.07, 0.205], [0, 0, -0.4], null, {ink: false});
    J.body = B.joint(R, [0, 0.02, 0]); J.seg = []; let p = J.body;
    for(let i = 0; i < 5; i++){ const r0 = 0.1 - i * 0.012; B.part(G.cyl(r0 - 0.01, r0, 0.18, 8), i % 2 ? c.a : c.c, p, [0, 0.09, 0]); J.seg.push(p); p = B.joint(p, [0, 0.17, 0]); }
    J.head = p; B.part(G.ball(2), c.a, J.head, [0, 0.06, 0.04], null, [0.12, 0.1, 0.15]);
    J.hood = B.joint(J.head, [0, 0.04, -0.03]); for(let i = 0; i < 7; i++){ const a = -1.3 + i * 0.43; B.part(G.petal(), i % 2 ? '#FF6FA8' : '#E8407A', J.hood, [Math.sin(a) * 0.095, Math.cos(a) * 0.08, -0.02], [0.1, 0, -a], [0.22, 0.25, 0.33]); }
    J.jaw = B.joint(J.head, [0, 0.01, 0.1]); B.part(G.box(0.12, 0.03, 0.1), c.c, J.jaw, [0, 0, 0.04]);
    J.tongue = B.part(G.box(0.02, 0.01, 0.1), '#E8407A', J.jaw, [0, 0.01, 0.12], null, null, {ink: false});
    J.eyes = eyes(B, J.head, 0.07, 0.1, 0.1, 0.04, {splay: 0.5, white: '#FFF3B0'});
    J.tendrils = []; for(const s of [-1, 1]){ const j = B.joint(J.seg[2], [s * 0.08, 0.06, 0]); B.part(G.cyl(0.012, 0.018, 0.22, 5), c.b, j, [s * 0.1, 0.06, 0], [0, 0, -s * 1.1]); B.part(G.ball(1), '#C9FF6A', j, [s * 0.2, 0.12, 0], null, [0.035, 0.035, 0.035], {ink: false, m: {emissive: '#8AFF3A', emissiveIntensity: 0.8}}); J.tendrils.push(j); }
    return {J, move: 'sway'}; },
  glowmoth(B, R, c){ const J = {};
    J.body = B.joint(R, [0, 0.46, 0]); B.part(G.ball(2), c.b, J.body, [0, 0, 0], null, [0.13, 0.2, 0.13], {m: {emissive: c.a, emissiveIntensity: 0.25}});
    B.part(G.ball(1), c.a, J.body, [0, -0.2, -0.04], [0.3, 0, 0], [0.09, 0.14, 0.09]);
    J.head = B.joint(J.body, [0, 0.2, 0.03]); B.part(G.ball(2), c.d, J.head, [0, 0.03, 0], null, [0.12, 0.11, 0.11]);
    J.eyes = eyes(B, J.head, 0.06, 0.04, 0.09, 0.04, {splay: 0.35, pupil: '#3E1A3A'});
    for(const s of [-1, 1]){ const j = B.joint(J.head, [s * 0.04, 0.12, 0.02]); B.part(G.cyl(0.006, 0.008, 0.16, 4), c.c, j, [s * 0.03, 0.08, 0], [0.2, 0, -s * 0.4]); B.part(G.ball(1), c.d, j, [s * 0.06, 0.16, 0.02], null, [0.03, 0.03, 0.03], {ink: false, m: {emissive: '#FFF3B0'}}); }
    const wingPts = [[0, 0], [0.12, 0.2], [0.36, 0.28], [0.44, 0.12], [0.3, -0.04], [0.36, -0.2], [0.18, -0.26], [0.04, -0.1]];
    J.wingL = B.joint(J.body, [0.06, 0.04, -0.06]); J.wingR = B.joint(J.body, [-0.06, 0.04, -0.06]);
    for(const [j, s] of [[J.wingL, 1], [J.wingR, -1]]){ const w = B.part(G.wing(wingPts), c.a, j, [0, 0, 0], [0, 0, 0], [s, 1, 1], {m: {emissive: c.a, emissiveIntensity: 0.35, side: T.DoubleSide}});
      B.part(G.ball(1), c.d, j, [s * 0.26, 0.13, 0.015], null, [0.06, 0.06, 0.01], {ink: false, m: {emissive: c.d}}); B.part(G.ball(1), '#FFFFFF', j, [s * 0.2, -0.13, 0.015], null, [0.04, 0.04, 0.01], {ink: false, m: {emissive: '#FFFFFF'}}); }
    J.legL = J.body; return {J, move: 'fly', hover: 0.22}; },
  toucanoo(B, R, c){ const J = {};   // 🐦 oriental pied hornbill (av-spine-b): black + white · small cream casque · big pale beak · small blue eye ring
    J.body = B.joint(R, [0, 0.36, 0]); J.body.rotation.x = 0.12;
    B.part(G.ball(2), c.a, J.body, [0, 0.1, -0.02], null, [0.19, 0.25, 0.2]);
    B.part(G.ball(1), c.d, J.body, [0, -0.01, 0.1], null, [0.13, 0.15, 0.1], {ink: false, tag: 'white'});
    J.head = B.joint(J.body, [0, 0.33, 0.05]); B.part(G.ball(2), c.head, J.head, [0, 0.05, 0], null, [0.15, 0.15, 0.15]);
    for(const s of [-1, 1]) B.part(G.ball(1), c.ring, J.head, [s * 0.1, 0.075, 0.076], [0, s * 0.6, 0], [0.034, 0.034, 0.012], {ink: false, tag: 'ring'});
    J.eyes = eyes(B, J.head, 0.1, 0.075, 0.082, 0.024, {splay: 0.6});
    J.beak = B.joint(J.head, [0, 0.04, 0.12]); const bc = c.beak;
    B.part(G.cyl(0.058, 0.058, 0.025, 10), c.beak2, J.beak, [0, -0.005, 0.0], [Math.PI / 2, 0, 0], null, {ink: false});
    B.part(G.cone(0.062, 0.33, 10), bc[0], J.beak, [0, -0.005, 0.17], [Math.PI / 2 + 0.22, 0, 0], null, {tag: 'beak'});
    J.jaw = B.joint(J.beak, [0, -0.035, 0.01]); B.part(G.cone(0.042, 0.27, 8), bc[1], J.jaw, [0, -0.012, 0.135], [Math.PI / 2 + 0.3, 0, 0]);
    B.part(G.ball(2), c.casque, J.beak, [0, 0.062, 0.08], [0.14, 0, 0], [0.04, 0.042, 0.12], {tag: 'casque'});
    B.part(G.ball(1), c.casque2, J.beak, [0, 0.07, 0.185], null, [0.026, 0.028, 0.03], {ink: false});
    J.wingL = B.joint(J.body, [0.18, 0.2, -0.02]); J.wingR = B.joint(J.body, [-0.18, 0.2, -0.02]);
    for(const [j, s] of [[J.wingL, 1], [J.wingR, -1]]){ B.part(G.ball(1), c.a, j, [s * 0.04, -0.1, -0.03], [0, 0, s * 0.2], [0.06, 0.18, 0.13]); B.part(G.ball(1), c.band, j, [s * 0.05, -0.22, -0.06], [0.3, 0, s * 0.2], [0.05, 0.035, 0.1], {ink: false}); }
    J.tail = [B.joint(J.body, [0, -0.08, -0.15])]; J.tail[0].rotation.x = 0.55;
    B.part(G.ball(1), c.a, J.tail[0], [0, -0.14, 0], null, [0.07, 0.17, 0.03]); B.part(G.ball(1), c.band, J.tail[0], [0, -0.29, 0], null, [0.065, 0.045, 0.028], {ink: false});
    for(const s of [-1, 1]){ const j = B.joint(J.body, [s * 0.07, -0.1, 0.02]); B.part(G.cyl(0.018, 0.018, 0.18, 5), c.b, j, [0, -0.09, 0]); B.part(G.box(0.07, 0.02, 0.09), c.b, j, [0, -0.18, 0.03]); J[s > 0 ? 'legL' : 'legR'] = j; }
    return {J, move: 'biped'}; },
  hornboom(B, R, c){ const J = {};   // 🦅 great hornbill ⭐: big yellow casque · white wing band · red eye · boom rings
    J.body = B.joint(R, [0, 0.46, 0]); J.body.rotation.x = 0.2;
    B.part(G.ball(2), c.a, J.body, [0, 0, -0.02], null, [0.2, 0.24, 0.24]);
    B.part(G.ball(1), c.d, J.body, [0, 0.13, 0.1], null, [0.13, 0.13, 0.1], {ink: false});
    J.head = B.joint(J.body, [0, 0.27, 0.08]); B.part(G.ball(2), c.head, J.head, [0, 0.03, 0], null, [0.13, 0.13, 0.14]);
    for(const s of [-1, 1]) B.part(G.ball(1), c.ring, J.head, [s * 0.09, 0.05, 0.07], [0, s * 0.55, 0], [0.034, 0.034, 0.012], {ink: false, tag: 'ring'});
    J.eyes = eyes(B, J.head, 0.09, 0.05, 0.077, 0.024, {splay: 0.65, pupil: '#2A0A0A'});
    J.beak = B.joint(J.head, [0, 0.0, 0.11]);
    B.part(G.cone(0.07, 0.4, 10), c.beak[0], J.beak, [0, -0.02, 0.2], [Math.PI / 2 + 0.24, 0, 0]);
    J.jaw = B.joint(J.beak, [0, -0.045, 0.02]); B.part(G.cone(0.045, 0.33, 8), c.beak[1], J.jaw, [0, -0.01, 0.16], [Math.PI / 2 + 0.3, 0, 0]);
    B.part(G.box(0.09, 0.07, 0.26), c.casque, J.beak, [0, 0.085, 0.09], [0.08, 0, 0], null, {tag: 'casque'});   // the big flat-top casque
    for(const s of [-1, 1]) B.part(G.cone(0.022, 0.06, 6), c.casque2, J.beak, [s * 0.03, 0.13, 0.215], [-0.6, 0, 0], null, {ink: false});
    const wingPts = [[0, 0.05], [0.18, 0.1], [0.4, 0.08], [0.6, 0.02], [0.56, -0.05], [0.4, -0.1], [0.2, -0.12], [0, -0.07]], bandPts = [[0.08, -0.04], [0.42, -0.02], [0.55, -0.04], [0.4, -0.085], [0.08, -0.08]];
    J.flapL = B.joint(J.body, [0.14, 0.08, -0.04]); J.flapR = B.joint(J.body, [-0.14, 0.08, -0.04]);
    for(const [j, s] of [[J.flapL, 1], [J.flapR, -1]]){ B.part(G.wing(wingPts), c.a, j, [0, 0, 0], [Math.PI / 2, 0, 0], [s, 1, 3]); B.part(G.wing(bandPts), c.band, j, [0, 0.035, 0], [Math.PI / 2, 0, 0], [s, 1, 1], {ink: false, tag: 'band'}); }
    J.tail = [B.joint(J.body, [0, -0.12, -0.2])]; J.tail[0].rotation.x = 0.7;
    B.part(G.ball(1), c.band, J.tail[0], [0, -0.16, 0], null, [0.1, 0.18, 0.035]); B.part(G.ball(1), c.a, J.tail[0], [0, -0.17, 0], null, [0.103, 0.04, 0.037], {ink: false});
    for(const s of [-1, 1]){ const j = B.joint(J.body, [s * 0.07, -0.18, 0.04]); B.part(G.cyl(0.02, 0.02, 0.12, 5), c.b, j, [0, -0.06, 0]); B.part(G.box(0.07, 0.02, 0.08), c.b, j, [0, -0.12, 0.02]); J[s > 0 ? 'legL' : 'legR'] = j; }
    J.boom = B.joint(J.beak, [0, -0.02, 0.44]); J.rings = [];
    for(let i = 0; i < 2; i++){ const r = B.part(new T.TorusGeometry(1, 0.07, 5, 22), '#FFF3C4', J.boom, [0, 0, i * 0.14], null, [0.1, 0.1, 0.1], {ink: false, tag: 'boom', m: {emissive: '#FFC93C', emissiveIntensity: 0.9}}); r.visible = false; J.rings.push(r); }
    return {J, move: 'fly', hover: 0.12, hook(C, pose, t, k){ const J = C.J, S = k.S;
      const f = pose === 'sleep' || pose === 'faint' ? -1.25 : pose === 'attack' ? 0.6 - 0.9 * S(0, 0.4, t) + 1.3 * S(0.42, 0.55, t) : 0.25 + Math.sin(t * (pose === 'walk' ? 10 : 6)) * 0.45;
      J.flapL.rotation.z = f; J.flapR.rotation.z = -f;
      const boom = pose === 'attack' ? S(0.45, 0.9, t) : pose === 'notice' ? S(0.15, 0.7, t) : 0;
      J.rings.forEach((r, i) => { const b = Math.max(0, boom - i * 0.25); r.visible = b > 0.02 && b < 0.98; r.scale.setScalar(0.06 + b * 0.22); r.position.z = i * 0.14 + b * 0.25; }); }}; },
  goldtail(B, R, c){ const J = {};   // 🦎 water monitor: low long body · gold-banded tail · forked tongue flick · wet sheen · walks low
    J.body = B.joint(R, [0, 0.17, 0.12]);
    B.part(G.ball(2), c.a, J.body, [0, 0, 0], null, [0.17, 0.12, 0.3]);
    B.part(G.ball(1), c.d, J.body, [0, -0.045, 0.02], null, [0.14, 0.07, 0.26], {ink: false});
    for(let i = 0; i < 4; i++) for(const s of [-1, 1]) B.part(G.ball(0), c.bands, J.body, [s * 0.085, 0.095, 0.17 - i * 0.12], [0, 0, s * 0.5], [0.035, 0.012, 0.028], {ink: false});
    for(const [x, z] of [[0.05, 0.12], [-0.06, -0.04], [0.03, -0.18]]) B.part(G.ball(0), '#FFFFFF', J.body, [x, 0.117, z], null, [0.035, 0.008, 0.012], {ink: false, tag: 'sheen', m: {emissive: '#FFFFFF', emissiveIntensity: 0.7}});
    J.neck = B.joint(J.body, [0, 0.03, 0.27]); B.part(G.cyl(0.075, 0.095, 0.17, 8), c.a, J.neck, [0, 0.01, 0.05], [Math.PI / 2 - 0.25, 0, 0]);
    J.head = B.joint(J.neck, [0, 0.05, 0.15]);
    B.part(G.ball(2), c.a, J.head, [0, 0, 0.02], null, [0.085, 0.068, 0.11]);
    B.part(G.ball(1), c.b, J.head, [0, -0.012, 0.12], null, [0.06, 0.042, 0.1]);
    for(const s of [-1, 1]) B.part(G.ball(0), c.nose, J.head, [s * 0.028, 0.016, 0.205], null, [0.01, 0.008, 0.01], {ink: false});
    J.eyes = eyes(B, J.head, 0.066, 0.034, 0.04, 0.03, {splay: 1.0, white: '#F4E9A8', pupil: '#2A2410'});
    J.jaw = B.joint(J.head, [0, -0.04, 0.07]); B.part(G.ball(1), c.d, J.jaw, [0, -0.002, 0.06], null, [0.052, 0.018, 0.08], {ink: false});
    J.tongue = B.joint(J.head, [0, -0.028, 0.2]); B.part(G.box(0.012, 0.006, 0.1), '#E8407A', J.tongue, [0, 0, 0.05], null, null, {ink: false, tag: 'tongue'});
    for(const s of [-1, 1]) B.part(G.box(0.008, 0.006, 0.04), '#E8407A', J.tongue, [s * 0.009, 0, 0.112], [0, s * 0.45, 0], null, {ink: false});
    J.legs = []; for(const s of [-1, 1]) for(const z of [0.17, -0.15]){ const j = B.joint(J.body, [s * 0.14, -0.02, z]);
      B.part(G.cyl(0.035, 0.03, 0.13, 6), c.a, j, [s * 0.06, -0.015, 0], [0, 0, s * 1.25]); B.part(G.cyl(0.028, 0.024, 0.1, 6), c.a, j, [s * 0.12, -0.07, 0]); B.part(G.ball(1), c.c, j, [s * 0.13, -0.125, 0.025], null, [0.045, 0.02, 0.06]); J.legs.push({j, s, z}); }
    J.tailY = []; let p = B.joint(J.body, [0, 0, -0.27]);
    for(let i = 0; i < 6; i++){ const L = 0.15 - i * 0.01, r0 = 0.08 - i * 0.012; p.rotation.x = -0.07;
      B.part(G.cyl(Math.max(0.012, r0 - 0.012), r0, L, 7), c.a, p, [0, 0, -L / 2], [-Math.PI / 2, 0, 0]);
      B.part(G.cyl(r0 - 0.004, r0 + 0.002, 0.035, 7), c.bands, p, [0, 0, -L * 0.72], [-Math.PI / 2, 0, 0], null, {ink: false, tag: 'bands'});
      J.tailY.push(p); p = B.joint(p, [0, 0, -L]); }
    return {J, move: 'crawl', hook(C, pose, t, k){ const J = C.J, S = k.S; let sw = 0, flick = 0, wave = Math.sin(t * 1.3) * 0.12;
      if(pose === 'idle') flick = ((t * 0.6) % 1) < 0.2 ? 1 : 0;
      if(pose === 'walk') wave = Math.sin(k.gait) * 0.35;
      if(pose === 'notice'){ flick = S(0.05, 0.2, t) * (1 - S(0.55, 0.75, t)); J.neck.rotation.x -= 0.45 * S(0, 0.2, t); }
      if(pose === 'attack'){ sw = -0.9 * S(0, 0.4, t) * (1 - S(0.42, 0.5, t)) + 1.3 * S(0.42, 0.52, t) * (1 - S(0.7, 0.95, t)); C.rig.rotation.y += sw * 0.45; C.rig.rotation.x *= 0.3; }
      if(pose === 'sleep'){ wave = 0.45; J.neck.rotation.y = -0.6; J.neck.rotation.x += 0.2; }
      if(pose !== 'attack') C.rig.rotation.x *= 0.25;   // a long low body tips only a little (it would see-saw)
      J.body.rotation.y += wave * 0.15;
      J.tailY.forEach((j, i) => { j.rotation.y += -wave * 0.22 - sw * (0.22 + i * 0.05) + (pose === 'walk' ? Math.sin(k.gait - i * 0.7) * 0.12 : 0); });
      J.tongue.visible = flick > 0.05; J.tongue.scale.z = Math.max(0.05, flick); }}; },
  whoopa(B, R, c){ const J = {};   // 🐵 white-handed gibbon: very long arms · white hands + face ring · NO tail · "O" whoop mouth
    J.body = B.joint(R, [0, 0.36, 0]);
    B.part(G.ball(2), c.a, J.body, [0, 0.1, 0], null, [0.15, 0.2, 0.13]);
    B.part(G.ball(1), c.b, J.body, [0, 0.07, 0.07], null, [0.1, 0.13, 0.07], {ink: false});
    J.head = B.joint(J.body, [0, 0.32, 0.01]); B.part(G.ball(2), c.a, J.head, [0, 0.05, 0], null, [0.16, 0.15, 0.14]);
    B.part(new T.TorusGeometry(1, 0.22, 5, 16), c.mask, J.head, [0, 0.04, 0.115], null, [0.105, 0.115, 0.06], {tag: 'mask'});
    B.part(G.ball(2), c.c, J.head, [0, 0.04, 0.1], null, [0.092, 0.1, 0.05], {ink: false});
    for(const s of [-1, 1]) B.part(G.ball(1), c.c, J.head, [s * 0.155, 0.05, 0], null, [0.028, 0.038, 0.02]);
    J.eyes = eyes(B, J.head, 0.042, 0.075, 0.135, 0.027, {splay: 0.2, white: '#F4E6D0', pupil: '#1A1410'});
    J.mouth = B.joint(J.head, [0, -0.005, 0.15]); B.part(new T.TorusGeometry(1, 0.42, 5, 12), '#9A7A6A', J.mouth, [0, 0, 0.004], null, [0.018, 0.018, 0.01], {ink: false}); B.part(G.ball(1), c.nose, J.mouth, [0, 0, 0], null, [0.013, 0.013, 0.006], {ink: false});
    const arm = s => { const sh = B.joint(J.body, [s * 0.13, 0.22, 0]); B.part(G.cyl(0.035, 0.03, 0.26, 6), c.a, sh, [0, -0.13, 0]);
      const el = B.joint(sh, [0, -0.26, 0]); B.part(G.cyl(0.03, 0.026, 0.25, 6), c.a, el, [0, -0.125, 0]); B.part(G.ball(1), c.hand, el, [0, -0.27, 0.01], null, [0.04, 0.05, 0.035], {tag: 'hand'}); return [sh, el]; };
    [J.armL, J.elL] = arm(1); [J.armR, J.elR] = arm(-1);
    for(const s of [-1, 1]){ const j = B.joint(J.body, [s * 0.07, -0.07, 0]); B.part(G.cyl(0.04, 0.035, 0.22, 6), c.a, j, [0, -0.11, 0]); B.part(G.ball(1), c.c, j, [0, -0.24, 0.03], null, [0.045, 0.025, 0.065]); J[s > 0 ? 'legL' : 'legR'] = j; }
    return {J, move: 'biped', hook(C, pose, t, k){ const J = C.J, S = k.S, g = k.gait; let aL = [0, 0, 0.22 + Math.sin(t * 1.5) * 0.05], aR = [0, 0, -0.22 - Math.sin(t * 1.5 + 1) * 0.05], eL = 0, eR = 0, O = 1;
      if(pose === 'walk'){ aL = [0, 0, 2.55 + Math.sin(g) * 0.12]; aR = [0, 0, -2.55 + Math.sin(g) * 0.12]; eL = eR = -0.35; C.rig.rotation.z += Math.sin(g) * 0.08; }   // gibbons walk upright, long arms up for balance
      if(pose === 'notice'){ const w = S(0, 0.25, t); aL = [-0.4 * w, 0, 0.22 + 1.5 * w]; aR = [-0.4 * w, 0, -0.22 - 1.5 * w]; eL = eR = -0.6 * w; O = 1 + 1.4 * w; }   // 🎵 whoop!
      if(pose === 'attack'){ const a = S(0, 0.4, t) * (1 - S(0.4, 0.54, t)), h = S(0.4, 0.54, t) * (1 - S(0.7, 0.95, t));   /* 3d-cr1: swing spread over 8 frames (was 1.1 rad in one frame) */ aR = [-2.8 * a + 1.0 * h, 0, -0.22 - 0.5 * a]; eR = -0.3 * a; aL = [0.4 * a - 0.3 * h, 0, 0.6]; C.rig.rotation.y += 0.5 * a - 0.6 * h; O = 1 + h * 1.2; }   // hang · swing · let go · catch
      if(pose === 'hurt'){ aL = [0, 0, 0.9]; aR = [0, 0, -0.9]; }
      if(pose === 'faint'){ aL = [-0.3, 0, 0.35]; aR = [-0.5, 0, -0.25]; eL = eR = -0.4; }   // flops, arms loose along the body
      if(pose === 'sleep'){ aL = [-1.1, 0, -0.5]; aR = [-1.1, 0, 0.5]; eL = eR = -1.2; }
      J.armL.rotation.set(...aL); J.armR.rotation.set(...aR); J.elL.rotation.x = eL; J.elR.rotation.x = eR; J.mouth.scale.setScalar(O); }}; },
  lotuspad(B, R, c){ const J = {};   // 🪷 lotus healer: bud head on a stem · round pad + rolling water beads · petals open to heal · closed at night
    J.pad = B.joint(R, [0, 0.02, 0]);
    { const g = new T.CylinderGeometry(0.46, 0.46, 0.035, 18, 1, false, 0.25, TAU - 0.5); B.part(g, c.pad, J.pad, [0, 0, 0], [0, Math.PI, 0], null, {tag: 'pad'}); }
    B.part(G.disc(0.3, 0.012, 16), c.pad2, J.pad, [0, 0.019, 0], null, null, {ink: false});
    J.beads = []; for(let i = 0; i < 4; i++){ const j = B.joint(J.pad, [0, 0.03, 0]); j.rotation.y = i * TAU / 4 + 0.5; B.part(G.ball(1), c.bead, j, [0, 0.022, 0.37], null, [0.036, 0.03, 0.036], {ink: false, tag: 'bead', m: {emissive: '#8FD3FF', emissiveIntensity: 0.6}}); J.beads.push(j); }
    J.stem = B.joint(R, [0, 0.04, -0.02]); B.part(G.cyl(0.032, 0.042, 0.3, 7), c.c, J.stem, [0, 0.15, 0]);
    J.armL = B.joint(J.stem, [0.03, 0.16, 0]); B.part(G.ball(1), c.c, J.armL, [0.09, 0.02, 0], [0, 0, 0.5], [0.09, 0.022, 0.05]);
    J.armR = B.joint(J.stem, [-0.03, 0.16, 0]); B.part(G.ball(1), c.c, J.armR, [-0.09, 0.02, 0], [0, 0, -0.5], [0.09, 0.022, 0.05]);
    J.body = B.joint(J.stem, [0, 0.29, 0]); J.head = J.body;
    B.part(G.ball(2), c.d, J.body, [0, 0.19, 0], null, [0.155, 0.175, 0.145]);
    J.eyes = eyes(B, J.body, 0.058, 0.235, 0.134, 0.032);
    J.mouth = B.part(G.ball(1), '#C0479A', J.body, [0, 0.168, 0.144], null, [0.024, 0.013, 0.012], {ink: false});
    for(const s of [-1, 1]) B.part(G.ball(1), c.a, J.body, [s * 0.092, 0.19, 0.118], [0, s * 0.6, 0], [0.028, 0.016, 0.01], {ink: false});
    J.lpetals = []; for(let i = 0; i < 8; i++){ const a = (i + 0.5) * TAU / 8, j = B.joint(J.body, [Math.sin(a) * 0.11, 0.0, Math.cos(a) * 0.11]); j.rotation.order = 'YXZ'; j.rotation.y = a;
      B.part(G.petal(), i % 2 ? c.a : c.b, j, [0, 0, 0], null, [0.6, 0.2, 0.72], {tag: 'petal'}); J.lpetals.push({j, front: Math.pow(Math.max(0, Math.cos(a)), 2), side: Math.sign(Math.sin(a))}); }
    J.pod = B.part(G.cyl(0.055, 0.045, 0.03, 10), '#FFD23F', J.body, [0, 0.36, 0], null, null, {ink: false});
    J.sparks = B.joint(J.body, [0, 0.42, 0]); for(let i = 0; i < 3; i++){ const a = i * TAU / 3; const sp = B.part(G.ball(0), '#5CFF9A', J.sparks, [Math.cos(a) * 0.18, i * 0.05, Math.sin(a) * 0.12], null, [0.03, 0.03, 0.03], {ink: false, m: {emissive: '#2ECC71', emissiveIntensity: 1}}); }
    return {J, move: 'hop', hook(C, pose, t, k){ const J = C.J, S = k.S; let open = 0.22 + k.br * 0.04, faceOpen = 1, roll = 0.6, bend = 0;
      if(pose === 'walk') open = 0.18;
      if(pose === 'notice') open = 0.5;
      if(pose === 'attack'){ open = 0.22 + 0.95 * S(0.25, 0.5, t) * (1 - S(0.8, 1.05, t)); roll = 3; }   // 💚 heal: the bloom
      if(pose === 'hurt') open = 0.08;
      if(pose === 'faint'){ open = 0.55; bend = 1.0 * S(0.15, 0.8, t); J.body.rotation.set(0, 0, 0); J.body.position.z = 0; }
      if(pose === 'sleep'){ open = -0.3; faceOpen = 0; bend = 0.3; }   // 🌙 closed at night: front petals fold over the face
      for(const P of J.lpetals){ P.j.rotation.x = 0.05 + open * 1.0; P.j.scale.y = faceOpen ? 1 : 1.75; }   // by day a petal cup under the face; at night the petals grow up + in and shut the bud
      J.stem.rotation.x += bend; J.pod.visible = open > 0.4; J.eyes.forEach(e => { e.g.visible = !!faceOpen; }); J.mouth.visible = !!faceOpen;
      const now = C.clock, bt = C.beadT; C.beadA = now == null ? t * roll : (C.beadA || 0) + (bt == null ? 0 : Math.max(0, Math.min(0.1, now - bt))) * roll; C.beadT = now;   /* 3d-cr1: beads roll on the creature clock (a new act no longer jumps them round the pad) */
      J.beads.forEach((j, i) => { j.rotation.y += C.beadA * (i % 2 ? 1 : 0.8); });
      J.sparks.visible = pose === 'attack' && t > 0.42 && t < 1.0; J.sparks.position.y = 0.42 + (t - 0.42) * 0.3; J.sparks.rotation.y = t * 3; }}; },
  puffwisp(B, R, c){ const J = {};   // ☁️ made-up cloud spirit: 4–5 soft puffs · wind-curl tail · sleepy-cheeky eyes · puffs swell when it acts
    J.body = B.joint(R, [0, 0.42, 0]); J.puffs = [];
    [[0, 0.02, 0.02, 0.23], [0.21, -0.05, -0.02, 0.15], [-0.21, -0.05, -0.02, 0.15], [0.1, 0.17, -0.05, 0.14], [-0.11, 0.16, -0.06, 0.12]].forEach(([x, y, z, r], i) => { const j = B.joint(J.body, [x, y, z]); B.part(G.ball(i > 2 ? 1 : 2), i ? c.b : c.a, j, [0, 0, 0], null, [r, r * 0.88, r], {tag: 'puff'}); J.puffs.push(j); });
    B.part(G.ball(1), c.c, J.body, [0, -0.13, -0.02], null, [0.22, 0.05, 0.15], {ink: false});
    J.head = J.body; J.eyes = eyes(B, J.body, 0.075, 0.05, 0.205, 0.038, {pupil: '#34406E'});
    J.smirk = B.part(G.ball(1), '#3A4A7A', J.body, [0.03, -0.045, 0.222], [0, 0, 0.35], [0.05, 0.014, 0.012], {ink: false});
    J.blow = B.part(G.ball(1), '#5A6A9A', J.body, [0, -0.04, 0.227], null, [0.024, 0.024, 0.01], {ink: false}); J.blow.visible = false;
    for(const s of [-1, 1]) B.part(G.ball(1), '#FFB0C8', J.body, [s * 0.14, -0.02, 0.19], null, [0.04, 0.025, 0.01], {ink: false});
    J.curl = []; let p = B.joint(J.body, [0.2, -0.08, -0.12]); p.rotation.y = 1.0;
    for(let i = 0; i < 6; i++){ const r = 0.07 - i * 0.009; B.part(G.ball(1), i > 3 ? c.c : i % 2 ? c.b : c.a, p, [0, 0, -0.04], null, [r, r, r], {tag: 'curl'}); J.curl.push(p); p = B.joint(p, [0, 0, -0.07]); p.rotation.x = 0.6 + i * 0.08; }
    J.armL = B.joint(J.body, [0.28, -0.02, 0.02]); B.part(G.ball(1), c.a, J.armL, [0.03, 0, 0], null, [0.05, 0.04, 0.04]);
    J.armR = B.joint(J.body, [-0.28, -0.02, 0.02]); B.part(G.ball(1), c.a, J.armR, [-0.03, 0, 0], null, [0.05, 0.04, 0.04]);
    J.gust = B.joint(J.body, [0, -0.02, 0.32]); for(let i = 0; i < 3; i++) B.part(new T.TorusGeometry(1, 0.08, 4, 12, Math.PI * 0.9), '#FFFFFF', J.gust, [0, (i - 1) * 0.09, i % 2 * 0.05], [Math.PI / 2, 0, 0.3 + i * 0.6], [0.07 + i * 0.012, 0.07, 0.07], {ink: false, m: {emissive: '#CFE6FF', emissiveIntensity: 0.8}});
    return {J, move: 'fly', hover: 0.16, hook(C, pose, t, k){ const J = C.J, S = k.S; let sw = 0;
      if(pose === 'notice') sw = 0.12 * S(0, 0.25, t);
      if(pose === 'attack') sw = 0.28 * S(0, 0.4, t) * (1 - S(0.42, 0.5, t)) - 0.08 * S(0.42, 0.5, t);   // swell, then blow
      J.puffs.forEach((j, i) => j.scale.setScalar(1 + sw + Math.sin(t * 2 + i * 1.3) * 0.035));
      J.curl.forEach((j, i) => { j.rotation.y += Math.sin(t * 2.2 - i * 0.6) * 0.12; });
      const blow = pose === 'attack' && t > 0.42 && t < 0.95; J.blow.visible = blow; J.smirk.visible = !blow;
      J.gust.visible = blow; J.gust.scale.setScalar(0.6 + (t - 0.42) * 2); J.gust.position.z = 0.32 + (t - 0.42) * 0.4;
      return {eye: k.eye === 'open' ? 'half' : k.eye}; }}; }};

/* 📖 the card's 🎨 look rules → the part that shows each one (tag → the row colour key it must wear, or null = any). CI: every rule has its part, in the row's colour. */
const LOOK = {
  toucanoo: {casque: 'casque', ring: 'ring', beak: null, white: 'd'},
  hornboom: {casque: 'casque', band: 'band', ring: 'ring', boom: null},
  goldtail: {bands: 'bands', tongue: null, sheen: null},
  whoopa: {hand: 'hand', mask: 'mask'},
  lotuspad: {pad: 'pad', bead: 'bead', petal: null},
  puffwisp: {puff: null, curl: null}};
const ALIAS = {heal: 'attack', cast: 'attack', ko: 'faint'};

/* ---------- 🧩 any other row: its family stand-in in its own colours (until it gets its own builder) ---------- */
const FAMILY = {slime: 'mangobble', beast: 'monkeynip', bird: 'toucanoo', plant: 'gulpot', bug: 'rhinobug', reptile: 'rapscal', spirit: 'puffwisp', construct: 'rhinobug', giant: 'monkeynip', starter: 'monkeynip'};
const FORM = {lotus: 'lotuspad', monitor: 'goldtail', hornbill: 'hornboom', gibbon: 'whoopa', cloud: 'puffwisp', vine: 'hissvine'};
function builderOf(d, id){ const k = id && id.split('.').pop(); if(k && BUILD[k]) return k; const n = String(d.name || '').toLowerCase().replace(/[^a-z]/g, ''); if(BUILD[n]) return n;
  const f = d.shape && d.shape.form; if(f && FORM[f]) return FORM[f]; if(d.shape && d.shape.wings === 'moth') return 'glowmoth'; return FAMILY[d.fam] || 'monkeynip'; }

/* ---------- 🎨 the look: CH.BAKE_M (toon · rim · toy shine) per creature (own uDim for ⚡ / 🌑) + CH.BAKE_O px-constant ink ---------- */
const BM = CH.BAKE_M, BO = CH.BAKE_O, LV = CH.rigLight;
function bodyMat(){ const m = BM.clone(); m.uniforms = Object.assign({}, BM.uniforms, {uDim: {value: 0}}); m.side = T.DoubleSide; return m; }
const KIND = {matte: [0, 1, 0], gloss: [0.9, 1, 0], glow: [0, 0.12, 0]};
let litCam = null, litFrame = -1; const _lv = new T.Vector3();
function lit(m){ m.onBeforeRender = (r, sc, cam) => { const f = r.info.render.frame; if(cam === litCam && f === litFrame) return; litCam = cam; litFrame = f;
  const sun = K.sun; if(sun && LV){ _lv.copy(sun.position); if(sun.target) _lv.sub(sun.target.position); LV.value.copy(_lv).normalize().transformDirection(cam.matrixWorldInverse); } }; return m; }
/* every Object3D a pose may move / hide = a bone; a part that never moves rides on its joint's bone (fewer bones) */
function liveSet(C){ const S = new Set(), add = v => { if(!v) return; if(v.isObject3D) S.add(v); else if(Array.isArray(v)) v.forEach(add); else if(typeof v === 'object') for(const k in v) if(v[k] && v[k].isObject3D) S.add(v[k]); };
  for(const k in C.J) add(C.J[k]); return S; }
const DIRS = []; for(let x = -1; x <= 1; x++) for(let y = -1; y <= 1; y++) for(let z = -1; z <= 1; z++) if(x || y || z) DIRS.push(new T.Vector3(x, y, z).normalize());
function support(SUP, b, v){ let s = SUP.get(b); if(!s){ s = DIRS.map(() => ({d: -1e9, p: new T.Vector3()})); SUP.set(b, s); } DIRS.forEach((d, i) => { const k = d.dot(v); if(k > s[i].d){ s[i].d = k; s[i].p.copy(v); } }); }
function bake(C){ const {root, rig} = C; root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), live = liveSet(C);
  const bones = [], bi = new Map(), boneOf = o => { if(!bi.has(o)){ bi.set(o, bones.length); bones.push(o); } return bi.get(o); };
  const BODY = {p: [], n: [], c: [], k: [], s: [], s2: [], w: [], g: []}, INKD = {p: [], n: [], c: [], k: [], s: [], s2: [], w: []}, SUP = new Map();   /* SUP: bone → support points (26 directions) for the ground keeper */
  const M = new T.Matrix4(), N = new T.Matrix3(), v = new T.Vector3(), nn = new T.Vector3(), col = new T.Color(), emi = new T.Color();
  const anchor = o => { let q = o; while(q !== rig && !live.has(q) && !(q.isGroup && q !== o && !q.isMesh)) q = q.parent; return q; };
  const meshes = []; rig.traverse(o => { if(o.isMesh && o.userData.r) meshes.push(o); });
  for(const o of meshes){ const r = o.userData.r, b = boneOf(anchor(o)); const g0 = o.geometry, g = g0.index ? g0.toNonIndexed() : g0;
    M.multiplyMatrices(inv, o.matrixWorld); N.getNormalMatrix(M); const flip = M.determinant() < 0, P = g.attributes.position, Nn = g.attributes.normal;
    col.setStyle(r.c, T.LinearSRGBColorSpace); let kind = KIND[r.kind] || KIND.matte; const VC = g.attributes.col || null;   /* 👹 3d-yk: a painted part (per-vertex 'col', e.g. porcelain tiles) */
    let BW = null; if(r.bend){ const Lf = new T.Matrix4().multiplyMatrices(inv, o.parent.matrixWorld).invert(); BW = {Lf, list: r.bend.map(e => ({y: e.y, r: e.r, u: boneOf(e.up), d: boneOf(e.down)}))}; }
    if(r.e){ emi.setStyle(r.e, T.LinearSRGBColorSpace); col.lerp(emi, Math.min(0.6, 0.45 * r.ei)).multiplyScalar(1 + 0.15 * r.ei); kind = KIND.glow; }
    for(const D of r.ink ? [BODY, INKD] : [BODY]) for(let i = 0; i < P.count; i += 3) for(const kk of flip ? [0, 2, 1] : [0, 1, 2]){ const j = i + kk;
      v.fromBufferAttribute(P, j).applyMatrix4(M); D.p.push(v.x, v.y, v.z); let s0 = b, s1 = b, w0 = 1;
      if(BW){ const ly = _bl.copy(v).applyMatrix4(BW.Lf).y; let e = BW.list[0], bd = 1e9; for(const q of BW.list){ const dd = Math.abs(ly - q.y); if(dd < bd){ bd = dd; e = q; } } w0 = S(e.y - e.r, e.y + e.r, ly); s0 = e.u; s1 = e.d; }
      if(Nn){ nn.fromBufferAttribute(Nn, j).applyMatrix3(N).normalize(); if(flip) nn.negate(); D.n.push(nn.x, nn.y, nn.z); } else D.n.push(0, 1, 0);
      if(VC && D === BODY) D.c.push(Math.min(1, VC.getX(j)), Math.min(1, VC.getY(j)), Math.min(1, VC.getZ(j))); else D.c.push(Math.min(1, col.r), Math.min(1, col.g), Math.min(1, col.b)); D.k.push(...kind); D.s.push(s0); D.s2.push(s1); D.w.push(w0); if(D === BODY){ D.g.push(r.under ? 0 : 1); if(!r.under) support(SUP, w0 >= 0.5 ? s0 : s1, v); } }
    if(g !== g0) g.dispose(); o.layers.disableAll(); }
  const seen = new Set(); for(const o of meshes){ if(!seen.has(o.geometry)){ seen.add(o.geometry); o.geometry.dispose(); } o.geometry = EMPTY; }
  const skel = new T.Skeleton(bones);
  const make = (D, mat, inkOf) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(D.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(D.n, 3));
    g.setAttribute('col', new T.Float32BufferAttribute(D.c, 3)); g.setAttribute('mk', new T.Float32BufferAttribute(D.k, 3));
    const n = D.s.length, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for(let i = 0; i < n; i++){ si[i * 4] = D.s[i]; sw[i * 4] = D.w[i]; if(D.w[i] < 1){ si[i * 4 + 1] = D.s2[i]; sw[i * 4 + 1] = 1 - D.w[i]; } }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.computeBoundingSphere();
    const m = new T.SkinnedMesh(g, mat); m.frustumCulled = false; m.castShadow = !inkOf; (inkOf || root).add(m); m.updateMatrixWorld(true); m.bind(skel); return m; };
  C.mat = bodyMat(); C.body = lit(make(BODY, C.mat)); C.ink = make(INKD, BO, C.body); C.body.name = 'creatureBody'; C.ink.name = 'creatureInk';
  /* a hidden piece (visible = false anywhere up its chain) folds to a point through its bone */
  const Z = new T.Matrix4().makeScale(0, 0, 0), tmp = new T.Matrix4(), shown = o => { for(let q = o; q && q !== rig; q = q.parent) if(!q.visible) return false; return true; };
  skel.update = function(){ const bm = this.boneMatrices; for(let i = 0; i < this.bones.length; i++){ const b = this.bones[i]; if(shown(b)) tmp.multiplyMatrices(b.matrixWorld, this.boneInverses[i]); else tmp.copy(Z); tmp.toArray(bm, i * 16); } if(this.boneTexture) this.boneTexture.needsUpdate = true; };
  C.sup = []; for(const [b, s] of SUP){ const pts = []; for(const e of s) if(!pts.some(q => q.distanceToSquared(e.p) < 1e-10)) pts.push(e.p.clone()); C.sup.push({b, pts}); }
  C.ground = new Uint8Array(BODY.g);
  C.skel = skel; C.shown = shown; C.bones = bones.length; C.tri = BODY.s.length / 3; C.inkTri = INKD.s.length / 3; C.calls = 2; }

/* ---------- ⭐ elite / ⚠️ mini: ONE layer per scene (halo · ground ring · star / warning badge, instanced) ---------- */
const HALO_V = `varying vec2 vUv; varying vec3 vC; void main(){ vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); float s = length(instanceMatrix[0].xyz); c.xy += position.xy * s; vUv = uv;
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #else
  vC = vec3(1.0);
  #endif
  gl_Position = projectionMatrix * c; }`;
const HALO_F = `varying vec2 vUv; varying vec3 vC; void main(){ float d = length(vUv - 0.5) * 2.0, a = smoothstep(1.0, 0.0, d); a = a * a * 0.55; gl_FragColor = vec4(vC * a, a); }`;
const FXCOL = {elite: new T.Color('#FFD23F'), mini: new T.Color('#FF5A3A')};
function starGeo(){ const s = new T.Shape(); for(let i = 0; i < 10; i++){ const r = i % 2 ? 0.045 : 0.11, a = Math.PI / 2 + i * Math.PI / 5; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  const g = new T.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: false}); g.translate(0, 0, -0.015); return g; }
function creatureFx(parent, cap){ cap = cap || 32; const add = (geo, mat) => { const m = new T.InstancedMesh(geo, mat, cap); m.count = 0; m.frustumCulled = false; m.renderOrder = 2; parent.add(m); return m; };
  const ringG = new T.RingGeometry(0.42, 0.55, 28); ringG.rotateX(-Math.PI / 2); ringG.translate(0, 0.012, 0);
  const L = {parent, cap, slots: [], free: [],
    halo: add(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({vertexShader: HALO_V, fragmentShader: HALO_F, transparent: true, depthWrite: false, blending: T.AdditiveBlending})),
    ring: add(ringG, new T.MeshBasicMaterial({transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide})),
    star: add(starGeo(), new T.MeshBasicMaterial({color: '#FFFFFF'})),
    warn: add(new T.ConeGeometry(0.12, 0.2, 3), new T.MeshBasicMaterial({color: '#FFFFFF'}))};
  const Z = new T.Matrix4().makeScale(0, 0, 0), M = new T.Matrix4(), P = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), pv = new T.Vector3(), sv = new T.Vector3();
  const put = (im, i, m) => { im.setMatrixAt(i, m); im.count = Math.max(im.count, i + 1); im.instanceMatrix.needsUpdate = true; };
  L.add = C => { const i = L.free.length ? L.free.pop() : L.slots.length; if(i >= cap) return null; L.slots[i] = C; const c = FXCOL[C.rank];
    for(const im of [L.halo, L.ring, L.star, L.warn]){ im.setColorAt(i, c); im.instanceColor.needsUpdate = true; put(im, i, Z); } return i; };
  L.drop = C => { const i = C.fx && C.fx.slot; if(i == null) return; for(const im of [L.halo, L.ring, L.star, L.warn]) put(im, i, Z); L.slots[i] = null; L.free.push(i); };
  L.sync = (C, pose, t) => { const i = C.fx.slot; if(i == null) return; C.root.updateWorldMatrix(true, false); parent.updateWorldMatrix(true, false); P.copy(parent.matrixWorld).invert().multiply(C.root.matrixWorld);
    const H = C.H, gone = pose === 'faint', p = 0.5 + 0.5 * Math.sin(t * (C.rank === 'mini' ? 5 : 3)), mini = C.rank === 'mini';
    put(L.halo, i, gone ? Z : M.compose(pv.set(0, H * (0.5 + C.hover), 0), q.identity(), sv.setScalar(H * (1.1 + p * 0.1))).premultiply(P));
    put(L.ring, i, M.compose(pv.set(0, 0, 0), q.identity(), sv.setScalar(H * (1 + p * 0.12))).premultiply(P));
    const by = H * ((mini ? 1.3 : 1.05) + C.hover) + Math.sin(t * 2) * 0.03 * H, bs = H * 1.0;
    put(L.star, i, gone || mini ? Z : M.compose(pv.set(0, by, 0), q.setFromEuler(e.set(0, t * 1.5, 0)), sv.setScalar(bs)).premultiply(P));
    put(L.warn, i, gone || !mini ? Z : M.compose(pv.set(0, by, 0), q.setFromEuler(e.set(0, t * 1.5, 0)), sv.setScalar(bs)).premultiply(P)); };
  L.calls = () => [L.halo, L.ring, L.star, L.warn].filter(m => m.count > 0).length;
  L.dispose = () => { for(const im of [L.halo, L.ring, L.star, L.warn]){ im.parent && im.parent.remove(im); im.geometry.dispose(); im.material.dispose(); im.dispose && im.dispose(); } };
  return L; }

/* ---------- 🐾 make ---------- */
function makeCreature(def, opt){ opt = opt || {}; let id = null; if(typeof def === 'string'){ id = def; const ck = CK(); def = ck ? (ck.get ? ck.get(def) : ck.LIST[def]) : null; if(!def) return null; } else id = def.id || null;
  const key = builderOf(def, id), H = opt.height || heightFor(def, opt.avatarH || 1.43), c = colOf(def);
  const root = new T.Group(), rig = new T.Group(); root.add(rig); rig.scale.setScalar(H); root.userData.ink = true; root.name = 'creature:' + (id || def.name);
  const B = Builder(); const out = BUILD[key](B, rig, c, opt);   /* 👹 3d-yk: opt reaches the builder (opt.form = a boss form) */
  const C = {def, id, key, form: out.form || 0, root, rig, J: out.J, move: out.move, hover: out.hover || 0, hook: out.hook || null, H, rank: rankOf(def), tags: B.tags, parts: B.parts.length, tri: 0, flash: 0, dim: 0, act: null, fx: null};
  C.all = []; rig.traverse(o => { if(o !== rig) C.all.push({o, p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone(), v: o.visible}); });
  bake(C);
  if(C.rank === 'elite' || C.rank === 'mini'){ let L = opt.fx; if(!L){ L = creatureFx(root, 1); C.ownFx = L; } C.fx = {layer: L, slot: L.add(C)}; }
  creaturePose(C, 'idle', 0, 0); return C; }
function disposeCreature(C){ if(!C) return; if(C.fx) C.fx.layer.drop(C); if(C.ownFx) C.ownFx.dispose(); for(const m of [C.body, C.ink]) if(m){ m.geometry.dispose(); m.parent && m.parent.remove(m); }
  if(C.mat) C.mat.dispose(); if(C.skel) C.skel.dispose(); C.root.parent && C.root.parent.remove(C.root); C.body = C.ink = C.skel = null; }
function creatureStats(C){ return {key: C.key, H: C.H, tri: C.tri, inkTri: C.inkTri, bones: C.bones, calls: 2, fxCalls: C.ownFx ? C.ownFx.calls() : 0, parts: C.parts, tags: Object.assign({}, C.tags)}; }
function creatureDim(C, k){ C.dim = k === true ? 1 : k ? +k : 0; C.mat.uniforms.uDim.value = C.dim; }

/* ---------- 🦴 poses: idle walk notice attack hurt faint sleep (3–5 beats each: ready · anticipation · contact · follow-through · settle; t in s) · heal / cast = the attack beats (healers bloom / hum / glow) ---------- */
const POSES = ['idle', 'walk', 'notice', 'attack', 'hurt', 'faint', 'sleep'];
const LEN = {notice: 0.8, attack: 0.9, hurt: 0.5, faint: 1.1};
const AT = {attack: 0.5, hurt: 0.05, notice: 0.25};   // contact beat
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* 🦶 ground keeper: nothing goes under the floor (squash · faint · sleep) — the lowest support point of the posed body sets the lift */
const _bl = new T.Vector3(), _gv = new T.Vector3(), _gm = new T.Matrix4(), _gi = new T.Matrix4();
function keepGround(C){ const rig = C.rig, root = C.root; root.updateMatrixWorld(true); _gi.copy(root.matrixWorld).invert(); let low = 1e9;
  for(const {b, pts} of C.sup){ const bone = C.skel.bones[b]; if(!C.shown(bone)) continue; _gm.multiplyMatrices(_gi, bone.matrixWorld).multiply(C.skel.boneInverses[b]); for(const p of pts){ const y = _gv.copy(p).applyMatrix4(_gm).y; if(y < low) low = y; } }
  C.lift = low < 0 ? -low : 0; if(C.lift){ rig.position.y += C.lift; rig.updateMatrixWorld(true); } }
function rest(C){ for(const b of C.all){ b.o.position.copy(b.p); b.o.rotation.copy(b.r); b.o.scale.copy(b.s); b.o.visible = b.v; } C.rig.position.set(0, 0, 0); C.rig.rotation.set(0, 0, 0); C.rig.scale.setScalar(C.H); }
function creaturePose(C, pose, t, dt){ pose = ALIAS[pose] || pose; rest(C); const J = C.J, R = C.rig, H = C.H, m = C.move; let eye = 'open', y = C.hover, sx = 1, sy = 1, lean = 0, head = 0, jaw = 0, rz = 0, gait = 0, wing = 0.3 + Math.sin(t * 9) * 0.3, tail = Math.sin(t * 2) * 0.2, look = 0;
  const br = Math.sin(t * 2.4);   // breath
  if(pose === 'idle'){ sy = 1 + br * 0.03; sx = 1 - br * 0.02; head = Math.sin(t * 0.9) * 0.08; y += m === 'fly' ? Math.sin(t * 2) * 0.03 : 0; if(((t * 0.37) % 1) < 0.05) eye = 'closed'; }
  if(pose === 'walk'){ gait = t * 7; const b = Math.abs(Math.sin(gait)); if(m === 'hop'){ y += b * 0.12; sy = 1 + (b - 0.5) * 0.14; sx = 1 - (b - 0.5) * 0.08; lean = 0.12; } else if(m === 'fly'){ y += Math.sin(gait) * 0.04; lean = 0.25; wing = 0.3 + Math.sin(t * 14) * 0.6; } else { y += b * 0.03; lean = m === 'biped' ? 0.12 : 0.04; } tail = Math.sin(gait) * 0.35; }
  if(pose === 'notice'){ const k = S(0, 0.25, t) * (1 - S(0.55, 0.8, t)); y += k * 0.12; sy = 1 + k * 0.12; sx = 1 - k * 0.06; head = -0.25 * S(0, 0.2, t); eye = 'wide'; lean = -0.1 * S(0, 0.2, t); tail = 0.5 * S(0, 0.3, t); }
  if(pose === 'attack'){ const ant = S(0, 0.4, t) * (1 - S(0.42, 0.52, t)), hit = S(0.42, 0.52, t) * (1 - S(0.65, 0.9, t)); lean = -0.3 * ant + 0.45 * hit; sy = 1 - ant * 0.12 + hit * 0.08; sx = 1 + ant * 0.1 - hit * 0.05; jaw = hit; R.position.z = hit * 0.18; eye = ant > 0.3 ? 'squeeze' : 'wide'; head = -0.2 * ant + 0.2 * hit; wing = 1.1 * ant - 0.3 * hit; tail = 0.6 * ant; }
  if(pose === 'hurt'){ const k = S(0, 0.08, t) * (1 - S(0.25, 0.5, t)); lean = -0.4 * k; R.position.z = -0.12 * k; sx = 1 + k * 0.1; sy = 1 - k * 0.12; eye = k > 0.2 ? 'squeeze' : 'open'; head = -0.3 * k; C.flash = k; jaw = 0.4 * k; }
  if(pose === 'faint'){ const k = S(0.15, 0.8, t); rz = (m === 'fly' ? 1.4 : 1.45) * k; y = C.hover * (1 - k) + (m === 'fly' ? 0.0 : 0.0); eye = t > 0.15 ? 'x' : 'squeeze'; jaw = 0.5 * k; wing = 0.1; sy = 1 - S(0.7, 0.85, t) * 0.08 + S(0.85, 1.1, t) * 0.08; }
  if(pose === 'sleep'){ eye = 'closed'; y = C.hover * 0.1; sy = 0.9 + br * 0.04; sx = 1.05; head = 0.35; lean = 0.1; wing = 0.05; tail = 0.1; }
  if(J.pad && pose === 'faint'){ J.body.rotation.x = -1.2 * S(0.15, 0.8, t); J.body.position.z = -0.12 * S(0.15, 0.8, t); rz = 0; }
  R.position.y = y * H; R.rotation.x = lean; R.rotation.z = rz; R.scale.set(H * sx, H * sy, H * sx);
  if(pose === 'faint'){ R.position.y += Math.sin(rz) * 0.18 * H; R.position.x = -Math.sin(rz) * 0.1 * H; }
  if(J.head && J.head !== J.body) J.head.rotation.x += head; else if(J.head) J.head.rotation.x += head * 0.4;
  if(J.jaw) J.jaw.rotation.x += jaw * 0.6;
  if(J.lid) J.lid.rotation.x -= (jaw * 1.2 + (pose === 'attack' ? 0.4 : 0) + Math.max(0, br) * 0.15);
  if(J.top) J.top.rotation.z = Math.sin(t * 3) * 0.2 + jaw * 0.4;
  if(J.mouth) J.mouth.scale.y = J.mouth.scale.y * (1 + jaw * 2.5);
  if(J.legL && J.legL !== J.body){ J.legL.rotation.x += Math.sin(gait) * 0.7; J.legR.rotation.x -= Math.sin(gait) * 0.7; }
  if(J.armL){ J.armL.rotation.x += -Math.sin(gait) * 0.5 + (pose === 'attack' ? -1.6 * (S(0, 0.4, t) - S(0.42, 0.55, t) * 1.6) : 0) + (pose === 'sleep' ? 0.4 : 0); J.armR.rotation.x += Math.sin(gait) * 0.5 + (pose === 'attack' ? -2.2 * S(0, 0.4, t) + 2.8 * S(0.42, 0.52, t) : 0) + (pose === 'notice' ? -0.8 * S(0, 0.2, t) : 0); J.armL.rotation.z += pose === 'hurt' ? 0.8 * C.flash : 0; J.armR.rotation.z -= pose === 'hurt' ? 0.8 * C.flash : 0; }
  if(J.legs) for(const L of J.legs){ L.j.rotation.y = Math.sin(gait + L.z * 6 + (L.s > 0 ? 0 : Math.PI)) * 0.5; L.j.rotation.z = L.s * (pose === 'faint' || pose === 'sleep' ? -0.5 : 0) + L.s * Math.max(0, Math.sin(gait + L.z * 6)) * 0.2; }
  if(J.wingL){ J.wingL.rotation.y = -wing - 0.2; J.wingR.rotation.y = wing + 0.2; if(m !== 'fly'){ J.wingL.rotation.y = 0; J.wingR.rotation.y = 0; J.wingL.rotation.z = wing * 0.5; J.wingR.rotation.z = -wing * 0.5; } }
  if(J.tail) J.tail.forEach((j, i) => { j.rotation.z += tail * (0.6 + i * 0.3); if(m === 'biped' && C.key === 'rapscal') j.rotation.x += 0.05 * Math.sin(t * 2 + i) - (pose === 'attack' ? 0.15 : 0); });
  if(J.seg){ J.seg.forEach((j, i) => { j.rotation.x = (pose === 'attack' ? (-0.35 * S(0, 0.4, t) + 0.55 * S(0.42, 0.52, t)) * (i / 4) : 0) + (i ? Math.sin(t * 2 + i) * 0.08 : 0) + (pose === 'sleep' ? 0.45 : 0) - (pose === 'notice' ? 0.1 : 0); j.rotation.z = Math.sin(t * 1.6 + i * 0.8) * (pose === 'walk' ? 0.25 : 0.1); });
    J.hood.scale.setScalar(pose === 'attack' || pose === 'notice' ? 1.25 : pose === 'sleep' ? 0.6 : 1); }
  if(J.tendrils) J.tendrils.forEach((j, i) => { j.rotation.z = Math.sin(t * 3 + i) * 0.3 + (pose === 'attack' ? (i ? -1 : 1) * 0.6 * S(0.42, 0.52, t) : 0); });
  if(J.snack) J.snack.visible = pose !== 'faint';
  if(C.hook){ const r = C.hook(C, pose, t, {S, br, gait, eye}); if(r && r.eye) eye = r.eye; }
  if(J.eyes) setEyes(J.eyes, eye, look);
  if(C.blend && !C.inTick) C.blend = null;   /* a direct creaturePose call (no tick) never keeps a half-done blend */
  if(C.blend) blendPose(C);   /* 🎚️ 3d-cr1: ease from the last shown pose (act start / act end / loop change) */
  keepGround(C);
  C.mat.uniforms.uDim.value = C.dim > 0 ? C.dim : -C.flash * 0.95;   /* ⚡ hurt flash (warm white) · 🌑 C.dim = greyed out */
  if(C.fx) C.fx.layer.sync(C, pose, t);
  if(pose !== 'hurt') C.flash = 0;
  return C; }

/* ---------- 🎬 one-shot acts on a clock (contact fires ONCE) ---------- */
/* 🎚️ 3d-cr1 pose blend (Pose Check pc-2): when the shown pose changes (an act starts · an act ends · the loop pose changes) the body eases from the
   LAST SHOWN pose over CR_BLEND seconds instead of snapping in one frame (was up to 2.06 rad on Grand Yak's attack end). Joints slerp · rig lerps · eyes swap at once.
   in = into an act (hurt is a flinch: shorter) · out = act → loop pose · loop = loop → loop (idle ↔ walk · faint → idle). Games may tune the live table CH.CR_BLEND. */
const BLEND = {in: 0.1, out: 0.22, loop: 0.25, hurt: 0.05, faint: 0.2};   /* faint: a collapse, wings / flaps fold slower */
const _bq = new T.Quaternion();
function snapPose(C, len, dt){ const S0 = C.blend && C.blend.snap || {p: [], q: [], s: [], rp: new T.Vector3(), rq: new T.Quaternion(), rs: new T.Vector3()};
  C.all.forEach((b, i) => { (S0.p[i] = S0.p[i] || new T.Vector3()).copy(b.o.position); (S0.q[i] = S0.q[i] || new T.Quaternion()).copy(b.o.quaternion); (S0.s[i] = S0.s[i] || new T.Vector3()).copy(b.o.scale); });
  S0.rp.copy(C.rig.position); S0.rp.y -= C.lift || 0; S0.rq.copy(C.rig.quaternion); S0.rs.copy(C.rig.scale);   /* ground lift comes off: keepGround solves it again after the blend */
  C.blend = len > dt ? {t: dt, len, dt: dt || 1 / 60, fit: false, snap: S0} : null; }   /* t starts one frame in: the change frame already moves */
function blendPose(C){ const B = C.blend, K = B.snap;
  if(!B.fit){ B.fit = true; let gap = 0; C.all.forEach((b, i) => { if(K.q[i] && b.o.visible) gap = Math.max(gap, K.q[i].angleTo(b.o.quaternion)); });   /* a big gap blends longer: smoothstep peaks at 1.5 × gap / len a second → ≤ ~0.3 rad a frame (cap 0.35 s) */
    B.len = Math.min(0.35, Math.max(B.len, gap * 5 * B.dt)); }
  const w = S(0, B.len, B.t); if(w >= 1){ C.blend = null; return; }
  C.all.forEach((b, i) => { if(!K.q[i]) return; const o = b.o; o.position.lerpVectors(K.p[i], o.position, w); _bq.copy(o.quaternion); o.quaternion.slerpQuaternions(K.q[i], _bq, w); o.scale.lerpVectors(K.s[i], o.scale, w); });
  const R = C.rig; R.position.lerpVectors(K.rp, R.position, w); _bq.copy(R.quaternion); R.quaternion.slerpQuaternions(K.rq, _bq, w); R.scale.lerpVectors(K.rs, R.scale, w); }
function creatureAct(C, act, onContact, onEnd){ act = ALIAS[act] || act; C.act = {name: act, t: 0, fired: false, onContact, onEnd}; return C; }
function creatureTick(C, dt, loopPose){ C.clock = (C.clock || 0) + dt; let a = C.act, pose = ALIAS[loopPose] || loopPose || 'idle', t = C.clock;
  if(a){ a.t += dt; const at = AT[a.name]; if(at != null && !a.fired && a.t >= at){ a.fired = true; a.onContact && a.onContact(C); }
    const len = LEN[a.name] || 0.8; if(a.t >= len && a.name !== 'faint'){ C.act = null; a.onEnd && a.onEnd(C); a = C.act; }   /* onEnd may chain the next act */
    if(a){ pose = a.name; t = Math.min(a.t, LEN[a.name] || 0.8); } }
  const was = C.shownPose, newAct = !!a && a !== C.shownAct; if(was && (was !== pose || newAct) && C.blendOn !== false){   /* the same act started again also blends */ const into = !!a && pose === a.name, from = was !== C.loopShown;
    snapPose(C, into ? (BLEND[pose] != null ? BLEND[pose] : BLEND.in) : from ? BLEND.out : BLEND.loop, dt); }
  else if(C.blend) C.blend.t += dt;
  C.shownPose = pose; C.shownAct = a || null; if(!a) C.loopShown = pose;
  C.inTick = true; try { return creaturePose(C, pose, t, dt); } finally { C.inTick = false; } }

Object.assign(CH, {makeCreature, creaturePose, creatureAct, creatureTick, creatureDim, creatureFx, disposeCreature, creatureStats,
  CR_POSES: POSES.slice(), CR_AT: AT, CR_LEN: LEN, CR_BLEND: BLEND,   /* 3d-as: live tables, so ThreeBoss can add its own acts (rise · gust · shake) */ CR_BUILD: Object.keys(BUILD), CR_KIT: {Builder, G, eyes, setEyes, BUILD, LOOK, S, EL0}, CR_FAMILY: Object.assign({}, FAMILY), CR_LOOK: JSON.parse(JSON.stringify(LOOK)), creatureHeight: heightFor, creatureCls: clsOf});
return CH; }};
})();
