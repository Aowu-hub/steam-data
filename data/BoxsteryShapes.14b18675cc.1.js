
(function(root){
'use strict';
const E = root.BXE; if(!E || !E.SHAPES) return;
/* 🧰 the chest: body x ±1.5 · y ±1 · z ±1 · barrel lid on top (radius 1.25 round y 0.25 → its flat crown band at y 1.5, 0.8 deep) */
const CH_FACES = [
  {k: 'front', n: [0, 0, 1], c: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0], w: 1.5, h: 1, glyph: '●'}, {k: 'right', n: [1, 0, 0], c: [1.5, 0, 0], u: [0, 0, -1], v: [0, 1, 0], w: 1, h: 1, glyph: '▲'},
  {k: 'back', n: [0, 0, -1], c: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0], w: 1.5, h: 1, glyph: '■'}, {k: 'left', n: [-1, 0, 0], c: [-1.5, 0, 0], u: [0, 0, 1], v: [0, 1, 0], w: 1, h: 1, glyph: '◆'},
  {k: 'top', n: [0, 1, 0], c: [0, 1.5, 0], u: [1, 0, 0], v: [0, 0, -1], w: 1.5, h: 0.4, glyph: '⬟'}, {k: 'bottom', n: [0, -1, 0], c: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1], w: 1.5, h: 1, glyph: '✚'}];
const CH_SLOTS = {   /* [u, v, r] per face: front · right · back · left · lid band · bottom (≤ 6 · ≤ 12 · more locks) */
  s: [[[-0.98, 0, 0.36], [0.98, 0, 0.36]], [[0, 0, 0.44]], [[-0.75, 0, 0.42], [0.75, 0, 0.42]], [[0, 0, 0.44]], [[0, 0, 0.24]], [[-0.75, 0, 0.42], [0.75, 0, 0.42]]],
  m: [[[-0.98, 0, 0.36], [0.98, 0, 0.36]], [[-0.47, 0, 0.36], [0.47, 0, 0.36]], [[-1, 0, 0.3], [0, 0, 0.36], [1, 0, 0.3]], [[-0.47, 0, 0.36], [0.47, 0, 0.36]], [[-0.85, 0, 0.24], [0.85, 0, 0.24]], [[-1, 0, 0.3], [0, 0, 0.36], [1, 0, 0.3]]],
  l: [[[-0.98, 0.5, 0.3], [0.98, 0.5, 0.3], [-0.98, -0.5, 0.3], [0.98, -0.5, 0.3]], null, [[-1, 0.5, 0.3], [1, 0.5, 0.3], [0, 0, 0.3], [-1, -0.5, 0.3], [1, -0.5, 0.3]], null,
    [[-0.85, 0, 0.24], [0, 0, 0.24], [0.85, 0, 0.24]], [[-1, 0.5, 0.3], [1, 0.5, 0.3], [0, 0, 0.3], [-1, -0.5, 0.3], [1, -0.5, 0.3]]]};
CH_SLOTS.l[1] = CH_SLOTS.l[3] = E.slotsFor(20);   /* the chest's ends are cube sides */
function chestSlots(n){ return CH_SLOTS[n <= 6 ? 's' : n <= 12 ? 'm' : 'l']; }
/* 🔑 the 🌋 key plate: 2 free slots on an END (cube-like) → a long plate · else one free slot on the back / bottom / an end (never the front, never the lid band) */
function chestKey(M, R){ const L = M.locks, per = chestSlots(L.length), taken = {}, at = (f, u, v) => f + '|' + u + '|' + v, pairs = [];
  L.forEach(l => { taken[at(l.face, l.u, l.v)] = 1; if(l.hunt && l.hunt.kind === 'hunt') taken[at(l.hunt.face, l.hunt.u, l.hunt.v)] = 1; });
  const free = f => per[f].filter(q => !taken[at(f, q[0], q[1])]);
  [1, 3].forEach(f => { const q = free(f); q.forEach((a, i) => q.slice(i + 1).forEach(b => { if(per[f].length === 2) pairs.push({face: f, u: 0, v: 0, wide: true}); else if(a[0] === b[0]) pairs.push({face: f, u: a[0], v: 0, wide: false}); })); });
  if(pairs.length) return pairs[Math.floor(R() * pairs.length)];
  for(const f of [2, 5, 1, 3]){ const q = free(f); if(q.length) return {face: f, u: q[0][0], v: q[0][1], one: true}; }
  return null; }
E.SHAPES.chest = {k: 'chest', faces: CH_FACES, opp: [2, 3, 0, 1, 5, 4], slots: chestSlots, hasp: {face: 0, u: 0, v: 0.3, r: 0.32}, band: false, keySpot: chestKey, mult: 1.1, scale: 0.84};
/* ---------- 🔷🛢💎 pb-r4d: the lighthouse lantern · the letter tube · the star gem (pitch pb-r4p §4) — face 0 = the front (lock 1) · face 4 = the lid (it opens at the end) ---------- */
const R4 = x => Math.round(x * 1e4) / 1e4, V4 = a => a.map(R4), T8 = Math.tan(Math.PI / 8);
function octPoly(ap){ const rc = ap / Math.cos(Math.PI / 8); return [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = (i + 0.5) * Math.PI / 4; return V4([Math.cos(a) * rc, Math.sin(a) * rc]); }); }   /* flats on the u / v axes */
/* 🔷 the lighthouse lantern: 8 tall sides named by the 🧭 compass on its top (N = the front) · top (lid, the compass deck) · bottom */
const LA = 1.1, LH = 1.4, LW = R4(LA * T8);
function lanSide(k, deg, glyph){ const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return {k, n: V4([s, 0, c]), c: V4([s * LA, 0, c * LA]), u: V4([c, 0, -s]), v: [0, 1, 0], w: LW, h: LH, glyph}; }
const LAN_FACES = [lanSide('north', 0, 'N'), lanSide('east', 90, 'E'), lanSide('south', 180, 'S'), lanSide('west', 270, 'W'),
  {k: 'top', n: [0, 1, 0], c: [0, LH, 0], u: [1, 0, 0], v: [0, 0, -1], w: 0.78, h: 0.78, glyph: '⬟', poly: octPoly(LA)},
  {k: 'bottom', n: [0, -1, 0], c: [0, -LH, 0], u: [1, 0, 0], v: [0, 0, 1], w: 0.78, h: 0.78, glyph: '✚', poly: octPoly(LA)},
  lanSide('north-east', 45, 'NE'), lanSide('south-east', 135, 'SE'), lanSide('south-west', 225, 'SW'), lanSide('north-west', 315, 'NW')];
const LAN_SLOTS = {s: [[0, 0, 0.34]], m: [[0, 0.55, 0.32], [0, -0.55, 0.32]], l: [[0, 0.85, 0.3], [0, 0, 0.3], [0, -0.85, 0.3]],
  ts: [[0, 0, 0.3]], tl: [[-0.36, 0.36, 0.24], [0.36, 0.36, 0.24], [-0.36, -0.36, 0.24], [0.36, -0.36, 0.24]]};
function lanSlots(n){ const z = n <= 6 ? 's' : n <= 12 ? 'm' : 'l', cap = z === 'l' ? LAN_SLOTS.tl : LAN_SLOTS.ts; return LAN_FACES.map((f, i) => i === 4 || i === 5 ? cap : LAN_SLOTS[z]); }
/* 🛢 the letter tube (cryptex): a lying 8-sided tube · 5 letter rings round its middle = the LAST lock (a word from the season's diary) · 2 end caps (the right one = the lid) */
const CA = 1.0, CL = 2.0, CW = R4(CA * T8);
function tubeSide(k, deg, glyph){ const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return {k, n: V4([0, s, c]), c: V4([0, s * CA, c * CA]), u: [1, 0, 0], v: V4([0, c, -s]), w: CL, h: CW, glyph}; }
const TUBE_FACES = [tubeSide('front', 0, '●'), tubeSide('top', 90, '▲'), tubeSide('back', 180, '■'), tubeSide('bottom', 270, '◆'),
  {k: 'right end', n: [1, 0, 0], c: [CL, 0, 0], u: [0, 0, -1], v: [0, 1, 0], w: 0.7, h: 0.7, glyph: '⬟', poly: octPoly(CA)},
  {k: 'left end', n: [-1, 0, 0], c: [-CL, 0, 0], u: [0, 0, 1], v: [0, 1, 0], w: 0.7, h: 0.7, glyph: '✚', poly: octPoly(CA)},
  tubeSide('upper front', 45, '★'), tubeSide('upper back', 135, '☾'), tubeSide('lower back', 225, '✿'), tubeSide('lower front', 315, '♣')];
const TUBE_RING = {x0: -0.62, x1: 0.62, n: 5};   /* the rings' band (no lock, no inlay there) */
function tubeSlots(n){ const side = [[-1.3, 0, 0.3], [1.3, 0, 0.3]], cap = n <= 12 ? [[0, 0, 0.34]] : [[-0.36, 0.36, 0.22], [0.36, 0.36, 0.22], [-0.36, -0.36, 0.22], [0.36, -0.36, 0.22]];
  return TUBE_FACES.map((f, i) => i === 4 || i === 5 ? cap : side); }
/* 💎 the star gem: a flat table (lid) · 6 crown facets · 6 pavilion facets down to the point · it sits in a brass claw stand */
const GR = 2.15, GT = 1.25, GTY = 1.15, GGY = 0.09, GCY = 1.95, GAG = GR * Math.cos(Math.PI / 6), GAT = GT * Math.cos(Math.PI / 6);
const GEM_GLYPH = ['●', '▲', '■', '◆', '✚', '★', '☾', '✿', '♣', '♥', '♦', '◐'];
function gemCrown(j){ const a = j * Math.PI / 3, d = [Math.sin(a), 0, Math.cos(a)], dr = GAG - GAT, dy = GTY - GGY, L = Math.hypot(dr, dy), h = L / 2;
  return {k: 'crown ' + (j + 1), n: V4([d[0] * dy / L, dr / L, d[2] * dy / L]), v: V4([-d[0] * dr / L, dy / L, -d[2] * dr / L]), u: V4([Math.cos(a), 0, -Math.sin(a)]),
    c: V4([d[0] * (GAG + GAT) / 2, (GTY + GGY) / 2, d[2] * (GAG + GAT) / 2]), w: R4(GR / 2), h: R4(h), glyph: GEM_GLYPH[j],
    poly: [V4([-GR / 2, -h]), V4([GR / 2, -h]), V4([GT / 2, h]), V4([-GT / 2, h])]}; }
function gemPav(j){ const a = j * Math.PI / 3, d = [Math.sin(a), 0, Math.cos(a)], dr = GAG, dy = GCY - GGY, L = Math.hypot(dr, dy), h = L / 2;
  return {k: 'point ' + (j + 1), n: V4([d[0] * dy / L, -dr / L, d[2] * dy / L]), v: V4([d[0] * dr / L, dy / L, d[2] * dr / L]), u: V4([Math.cos(a), 0, -Math.sin(a)]),
    c: V4([d[0] * GAG / 2, -(GGY + GCY) / 2, d[2] * GAG / 2]), w: R4(GR / 2), h: R4(h), glyph: GEM_GLYPH[6 + j], poly: [V4([-GR / 2, h]), V4([GR / 2, h]), [0, R4(-h)]]}; }
const GEM_TABLE = {k: 'table', n: [0, 1, 0], c: [0, GTY, 0], u: [1, 0, 0], v: [0, 0, -1], w: R4(GT), h: R4(GAT), glyph: '⬟',
  poly: [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 6 + i * Math.PI / 3; return V4([GT * Math.sin(a), -GT * Math.cos(a)]); })};
const GEM_FACES = [gemCrown(0), gemCrown(1), gemCrown(2), gemCrown(3), GEM_TABLE, gemCrown(4), gemCrown(5), gemPav(0), gemPav(1), gemPav(2), gemPav(3), gemPav(4), gemPav(5)];
function gemSlots(n){ const big = n > 12, crown = big ? [[-0.38, -0.12, 0.23], [0.38, -0.12, 0.23]] : [[0, -0.05, 0.28]], pav = [[0, R4(GEM_FACES[7].h - 0.8), 0.28]],
    table = big ? [[-0.36, 0.36, 0.22], [0.36, 0.36, 0.22], [-0.36, -0.36, 0.22], [0.36, -0.36, 0.22]] : [[0, 0, 0.3]];
  return GEM_FACES.map((f, i) => i === 4 ? table : i >= 7 ? pav : crown); }
const GEM_CROWNS = [0, 1, 2, 3, 5, 6], GEM_OPP = GEM_FACES.map((f, i) => i === 4 ? 10 : i >= 7 ? 7 + (i - 7 + 3) % 6 : GEM_CROWNS[(GEM_CROWNS.indexOf(i) + 3) % 6]);
/* 🔑 the 🌋 key plate on a shape with narrow sides: one free slot on a side wide + tall enough (never the front, never the lid) */
function plateKey(M, R){ const S = E.shapeOf(M.shape), F = S.faces, L = M.locks, per = S.slots(L.length), taken = {}, at = (f, u, v) => f + '|' + u + '|' + v, c = [];
  L.forEach(l => { taken[at(l.face, l.u, l.v)] = 1; if(l.hunt && l.hunt.kind === 'hunt') taken[at(l.hunt.face, l.hunt.u, l.hunt.v)] = 1; });
  F.forEach((f, fi) => { if(!fi || fi === 4 || (f.h || 1) < 0.6) return; per[fi].forEach(q => { if(!taken[at(fi, q[0], q[1])] && Math.abs(q[0]) + 0.31 <= (f.w || 1) && Math.abs(q[1]) + 0.31 <= (f.h || 1)) c.push({face: fi, u: q[0], v: q[1], one: true}); }); });
  return c.length ? c[Math.floor(R() * c.length)] : null; }
E.SHAPES.lantern = {k: 'lantern', faces: LAN_FACES, opp: [2, 3, 0, 1, 5, 4, 8, 9, 6, 7], slots: lanSlots, band: false, keySpot: plateKey, mult: 1.25, scale: 0.74, lidAt: [0, LH, -LA], innerY: LH - 0.03};
E.SHAPES.cryptex = {k: 'cryptex', faces: TUBE_FACES, opp: [2, 3, 0, 1, 5, 4, 8, 9, 6, 7], slots: tubeSlots, hasp: {face: 0, u: 0, v: 0, r: 0.3}, rings: TUBE_RING, band: false, keySpot: plateKey, mult: 1.4, scale: 0.7};
E.SHAPES.gem = {k: 'gem', faces: GEM_FACES, opp: GEM_OPP, slots: gemSlots, band: false, keySpot: plateKey, mult: 1.6, scale: 0.62, lidAt: [0, GTY, -GAT], innerY: GTY - 0.03};
/* 🔤 the letter tube's last lock: 5 rings (🌱🐣: 3) · the word = a word from the season's diary · each ring = 16 letters, the right one never at the front ·
   the word's letters hide on locks you open before it (ring 1's letter first) · a ring that shows its letter clicks and stays (no wrong move) */
const TUBE_WORDS = {'wood-cube': {l: ['MAPLE', 'ACORN', 'CIDER', 'HONEY', 'AMBER'], s: ['OAK', 'NUT', 'FOX']}, brass: {l: ['FROST', 'GEARS', 'CLOCK', 'SNOWY', 'SLEDS'], s: ['ICE', 'COG', 'HAT']},
  marble: {l: ['BLOOM', 'PETAL', 'TULIP', 'DAISY', 'MOONS'], s: ['BUD', 'BEE', 'DEW']}, star: {l: ['COMET', 'STARS', 'ORBIT', 'SHELL', 'SANDY'], s: ['SUN', 'SKY', 'MAP']}};
const RING_N = 16, RING_AZ = 'ABCDEFGHIJKLMNOPRSTUWY';
function wordLock(s, i, L, R, tier){ const ws = TUBE_WORDS[L.box] || TUBE_WORDS['wood-cube'], list = tier <= 1 ? ws.s : ws.l, w = list[Math.floor(R() * list.length)], at = [];
  const rings = [...w].map(ch => { const pool = [...RING_AZ].filter(c => c !== ch), out = []; while(out.length < RING_N - 1) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    const a = 1 + Math.floor(R() * (RING_N - 1)); out.splice(a, 0, ch); at.push(a); return out.join(''); });
  return {id: i, face: s.face, u: s.u, v: s.v, r: s.r, mod: 'word', steps: [...w].map((c, k) => ({v: 'ring', k})), step: 0, open: false, hasp: true, word: {w, rings, at}}; }
function wordLetters(M){ const L = M.locks, wl = L[L.length - 1]; if(!wl || !wl.word) return; const n = L.length - 1, len = wl.word.w.length;
  for(let k = 0; k < len; k++){ const id = Math.min(n - 1, Math.floor((k + 0.5) * n / len)); L[id].letter = {k, ch: wl.word.w[k]}; } }
E.SHAPES.cryptex.haspLock = wordLock; E.SHAPES.cryptex.after = wordLetters; E.TUBE_WORDS = TUBE_WORDS; E.RING_N = RING_N;
/* 🗺️ unlocks (pitch §4): 🔷 after a 🐣 box · 🛢 after a 🔦 box · 💎 after a ⚡ box (= the levels a player has cleared) */
E.SHAPE_NEED = {lantern: 2, cryptex: 3, gem: 4};
/* 🗺️ the shelf, in story order */
const SHELF = [
  {k: 'cube', icon: '🧊', name: 'Cube', th: 'ลูกบาศก์', sub: '6 sides · ×1'},
  {k: 'chest', icon: '🧰', name: 'Travel Chest', th: 'หีบเดินทาง', sub: 'Wide · barrel lid · 🔗 hasp last · ×1.1'},
  {k: 'lantern', icon: '🔷', name: 'Lighthouse Lantern', th: 'โคมประภาคาร', sub: '10 sides · 🧭 compass · ×1.25'},
  {k: 'cryptex', icon: '🛢', name: 'Letter Tube', th: 'กระบอกจดหมาย', sub: '🔤 5 letter rings last · ×1.4'},
  {k: 'gem', icon: '💎', name: 'Star Gem', th: 'อัญมณีดาว', sub: '13 facets · claw stand · ×1.6'}];
E.SHELF = SHELF;
if(typeof module !== 'undefined' && module.exports) module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
