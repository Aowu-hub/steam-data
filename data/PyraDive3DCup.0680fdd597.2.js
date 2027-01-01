
window.PD3Cup = (function(){
'use strict';
/* cap = the captain you meet [name, hair, hairColor] · col = shirt (outfitColor) · hex the same colour on the table · boast = what the captain says · say = how they play and what helps · fire = the creature of their bowl (for the Climb) */
const CREWS = [
  {id: 'bedrock', name: 'Bedrock', cap: ['Tor', 2, 2], col: 8, hex: '#8D90B8', fire: 'golem', boast: 'Nothing falls here.', say: 'They block almost everything. Play it softly over their hands.', add: {block: 0.35, smart: 0.15, move: -0.3}},
  {id: 'foxfire', name: 'Foxfire', cap: ['Ren', 6, 4], col: 1, hex: '#FF9F1C', fire: 'kitsune', boast: 'Watch my hands. No, the other hand.', say: 'They fake and they tip. Stay near the net.', add: {tricky: 1.4, dink: 0.3}},
  {id: 'rapids', name: 'Rapids', cap: ['Nari', 4, 0], col: 4, hex: '#2CA6DE', fire: 'naga', boast: 'The ball is never really gone.', say: 'They reach every low ball. Aim for the far corners.', add: {reach: 0.25, move: 0.5, power: -0.06}},
  {id: 'thunder', name: 'Storm', cap: ['Zev', 1, 1], col: 6, hex: '#A991FF', fire: 'thunderbird', boast: 'I don\'t aim. I count to three.', say: 'Their serves are wild. Receive calmly, then attack.', add: {jump: 0.5, power: 0.08, err: 0.08}},
  {id: 'hush', name: 'Hush', cap: ['Lune', 5, 3], col: 7, hex: '#FF9CC8', fire: 'ghost', boast: 'We can wait.', say: 'They bring back every ball. Save your breath.', add: {calm: 0.3, wind: 0.3, miss: -0.03, err: -0.1, spike: -0.2}},
  {id: 'blaze', name: 'Blaze', cap: ['Kaya', 3, 4], col: 0, hex: '#FF5470', fire: 'dragon', boast: 'Losing once was enough for me.', say: 'They smash hard and early. Dive for it.', add: {power: 0.12, aim: 0.12, fire: 0.2, spike: 0.15, block: -0.1}},
  {id: 'vigil', name: 'Vigil', cap: ['Orion', 6, 1], col: 9, hex: '#F4F4F4', fire: '', boast: 'We won it three times. It got quiet up here.', say: 'They hold the cup, and they have no weak spot.', add: {power: 0.06, aim: 0.06, reach: 0.12, calm: 0.12, wind: 0.15, err: -0.06, block: 0.08}}];
const MATES = {bedrock: ['Gret', 'Ulf', 'Moss', 'Bryn', 'Hanne'], foxfire: ['Kit', 'Suri', 'Pim', 'Juno', 'Ash'], rapids: ['Bo', 'Delta', 'Finn', 'Wim', 'Isla'], thunder: ['Milo', 'Gale', 'Rai', 'Tess', 'Hugo'], hush: ['Wren', 'Otto', 'Sen', 'Ivy', 'Noor'], blaze: ['Enzo', 'Rosa', 'Inti', 'Bram', 'Etna'], vigil: ['Vega', 'Atlas', 'Lyra', 'Rigel', 'Nova']};
const ROUND = ['Quarter-final', 'Semi-final', 'Final'], ME = 'me', by = id => CREWS.find(t => t.id === id);
const dice = C => { C.seed = C.seed * 16807 % 2147483647; return C.seed / 2147483647; };
function fresh(level, size, seed){ const C = {v: 1, lv: level, n: size, seed: (Math.abs(Math.floor(seed)) % 2147483000) + 1, r: 0, over: '', R: [[], [], []]}, L = CREWS.slice(0, 6).map(t => t.id); dice(C); for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(dice(C) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  C.R[0] = [[ME, L[0]], [L[1], L[2]], [L[3], L[4]], [L[5], 'vigil']].map(t => ({t, s: null})); return C; }
const mine = C => C.over ? null : C.R[C.r].find(m => m.t.includes(ME)), foe = C => { const m = mine(C); return m ? by(m.t.find(x => x !== ME)) : null; };
/* a match without you: first to five, the holders always come through */
function play(C, m){ const w = m.t[1] === 'vigil' ? 1 : m.t[0] === 'vigil' ? 0 : dice(C) < 0.5 ? 0 : 1, l = Math.min(4, 1 + Math.floor(dice(C) * 4)); m.s = w ? [l, 5] : [5, l]; m.w = w; }
function done(C, won, score){ const m = mine(C); if(!m) return C; const i = m.t.indexOf(ME); m.s = i ? [score[1], score[0]] : score.slice(0, 2); m.w = won ? i : 1 - i; C.R[C.r].forEach(q => { if(!q.s) play(C, q); });
  const next = r => { const W = C.R[r].map(q => q.t[q.w]), out = []; for(let k = 0; k < W.length; k += 2) out.push({t: [W[k], W[k + 1]], s: null}); C.R[r + 1] = out; };
  if(won){ if(C.r === 2) C.over = 'won'; else { next(C.r); C.r++; } } else { C.over = 'out'; C.out = C.r; for(let r = C.r; r < 2; r++){ next(r); C.R[r + 1].forEach(q => play(C, q)); } } return C; }
const champ = C => { const f = C.R[2][0]; return f && f.s ? f.t[f.w] : ''; };
/* their way to play on this level. Every round of the cup the other side is more awake (UP, once in the semi-final, twice in the final; in takraw a good half of it, there the robots are stronger already). On Basic nobody calls a creature, and the new tricks are half as strong: the first cup is for everybody */
const UP = {miss: -0.03, err: -0.08, reach: 0.14, move: 0.35, power: 0.05, wind: 0.12, spike: 0.06};
function bot(t, level, round, tk){ const a = {}, k = level === 0 ? 0.5 : 1, r = (round || 0) * k * (tk ? 0.5 : 1); for(const n in t.add) if(n !== 'fire' || level > 0) a[n] = t.add[n] * k; if(r) for(const n in UP) a[n] = (a[n] || 0) + UP[n] * r; return a; }
/* n players: the captain first */
function squad(t, n){ return [[t.cap[0], {outfitColor: t.col, hair: t.cap[1], hairColor: t.cap[2]}]].concat(MATES[t.id].map((nm, i) => [nm, {outfitColor: t.col, hair: (t.cap[1] + 2 + i * 3) % 7, hairColor: (t.cap[2] + 1 + i) % 5}])).slice(0, n); }
const BOWL = '<path d="M14 40h72c0 20-15 31-27 33v6h14v9H27v-9h14v-6C29 71 14 60 14 40z" fill="#C4713A"/><path d="M14 40h72v8H14z" fill="#FFD98A"/><path d="M41 73c6 2 12 2 18 0v6H41z" fill="#8A4A26"/><path d="M26 54c3 8 8 12 13 14" fill="none" stroke="#FFD98A" stroke-width="4" stroke-linecap="round" opacity=".7"/>', FIRE = '<path d="M50 0c4 12 20 17 20 32 0 7-4 10-4 10H34s-5-4-5-12c0-9 7-12 8-19 4 3 6 6 6 9 5-5 8-12 7-20z" fill="#FF7A1E"/><path d="M51 16c2 7 10 10 10 19 0 5-3 7-3 7H42s-3-3-3-7c0-7 9-10 12-19z" fill="#FFE27A"/>';
const svg = (lit, cls) => '<svg class="' + (cls || 'cbw') + '" viewBox="0 0 100 90" aria-hidden="true">' + (lit ? '<g class="cfl">' + FIRE + '</g>' : '<path d="M50 20c2 6 9 9 9 16 0 3-2 5-2 5H43s-2-2-2-5c0-6 7-8 9-16z" fill="#FF7A1E" opacity=".8"/>') + BOWL + '</svg>';
function html(C, me){ const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), now = mine(C);
  const line = (m, i) => { const id = m && m.t[i], t = id && id !== ME ? by(id) : null, lost = m && m.s && m.w !== i; return '<div class="cl' + (id === ME ? ' me' : '') + (lost ? ' out' : '') + '" style="--c:' + (id === ME ? '#FF7A1E' : t ? t.hex : '#00000000') + '"><i></i><span>' + (id === ME ? esc(me) : t ? t.name : '&nbsp;') + '</span>' + (m && m.s ? '<b>' + m.s[i] + '</b>' : '') + '</div>'; };
  const row = (r, n) => '<div class="cst s' + r + '" role="group" aria-label="' + ROUND[r] + '">' + Array.from({length: n}, (_, k) => { const m = C.R[r][k]; return '<div class="cm' + (m && m === now ? ' cnow' : '') + (m ? '' : ' tbd') + '">' + line(m, 0) + line(m, 1) + '</div>'; }).join('') + '</div>';
  return '<div class="cpyr">' + svg(C.over === 'won') + row(2, 1) + row(1, 2) + row(0, 4) + '</div>'; }
/* 🏆 the cup in 3D: a bronze fire bowl, 0.46 m wide, stands on y = 0. The flame is the page's own */
function bowl(T){ const g = new T.Group(), V = (x, y) => new T.Vector2(x, y), br = new T.MeshStandardMaterial({color: '#E08A3C', metalness: 0.7, roughness: 0.3, emissive: '#6A2A08', emissiveIntensity: 0.6, side: T.DoubleSide}), gold = new T.MeshStandardMaterial({color: '#FFD257', metalness: 0.75, roughness: 0.25, emissive: '#7A4A00', emissiveIntensity: 0.6}), add = (geo, m, y) => { const o = new T.Mesh(geo, m); o.position.y = y || 0; o.castShadow = true; o.userData.noSolid = true; g.add(o); return o; };
  add(new T.LatheGeometry([V(0, 0), V(0.12, 0), V(0.12, 0.025), V(0.05, 0.05), V(0.045, 0.09), V(0.13, 0.14), V(0.2, 0.21), V(0.23, 0.29), V(0.215, 0.29), V(0.18, 0.21), V(0.1, 0.16), V(0, 0.15)], 30), br); add(new T.TorusGeometry(0.225, 0.016, 10, 34).rotateX(Math.PI / 2), gold, 0.29); add(new T.TorusGeometry(0.05, 0.012, 8, 20).rotateX(Math.PI / 2), gold, 0.07);
  for(let i = 0; i < 6; i++){ const a = i * Math.PI / 3, o = add(new T.ConeGeometry(0.03, 0.05, 4), gold, 0.205); o.position.x = Math.cos(a) * 0.205; o.position.z = Math.sin(a) * 0.205; } g.name = 'ember-cup'; return g; }
return {CREWS, ROUND, fresh, mine, foe, by, done, champ, bot, squad, html, svg, bowl};
})();
