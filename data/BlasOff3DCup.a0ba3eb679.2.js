
window.BO3Cup = (function(){
'use strict';
/* cap = the captain you meet (name, hair, hairColor) · col = shirt (outfitColor) · hex the same colour on the table · say = how they play */
const TEAMS = [
  {id: 'harbour', name: 'Harbour Runners', cap: ['Nilo', 3, 1], col: 4, hex: '#2CA6DE', say: 'They are fast. Let the ball do the running.', add: {spd: 0.06}},
  {id: 'hill', name: 'Hill Cannons', cap: ['Greta', 4, 3], col: 0, hex: '#FF4D6D', say: 'They shoot from far away. Get close to them early.', add: {range: 6, shotAcc: 0.05}},
  {id: 'wall', name: 'Old Wall', cap: ['Boris', 2, 2], col: 8, hex: '#5A5E86', say: 'Their goal is hard to beat. Aim for the corners.', add: {keeper: 0.09, tackle: 0.05, spd: -0.04}},
  {id: 'fox', name: 'Market Foxes', cap: ['Suri', 6, 4], col: 1, hex: '#FF9F1C', say: 'They love tricks. Wait, then tackle.', add: {tricky: 0.35}},
  {id: 'station', name: 'Station Passers', cap: ['Emil', 1, 0], col: 6, hex: '#9B84F5', say: 'They pass at once. Stand between two of them.', add: {passAcc: 0.06, react: -0.05}},
  {id: 'mill', name: 'Mill Giants', cap: ['Hedda', 5, 3], col: 7, hex: '#FF8FBD', say: 'They tackle hard. Pass before they reach you.', add: {tackle: 0.12, tkCd: -0.25, spd: -0.03}},
  {id: 'stars', name: 'Lantern Stars', cap: ['Orla', 6, 1], col: 9, hex: '#F4F4F4', say: 'They hold the cup, and they are good at everything.', add: {spd: 0.07, keeper: 0.07, shotAcc: 0.06, passAcc: 0.05, tackle: 0.1, react: -0.05}}];
const ROUND = ['Quarter-final', 'Semi-final', 'Final'], by = id => TEAMS.find(t => t.id === id), ME = 'me';
const dice = C => { C.seed = C.seed * 16807 % 2147483647; return C.seed / 2147483647; };
function fresh(game, level, seed){ const C = {v: 1, g: game, lv: level, seed: (Math.abs(seed | 0) % 2147483000) + 1, r: 0, over: '', pen: null, R: [[], [], []]}, L = TEAMS.slice(0, 6).map(t => t.id); dice(C); for(let i = L.length - 1; i > 0; i--){ const j = Math.floor(dice(C) * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; }
  C.R[0] = [[ME, L[0]], [L[1], L[2]], [L[3], L[4]], [L[5], 'stars']].map(t => ({t, s: null})); return C; }
const mine = C => C.over ? null : C.R[C.r].find(m => m.t.includes(ME)), foe = C => { const m = mine(C); return m ? by(m.t.find(x => x !== ME)) : null; };
/* a match without you: one goal more for the winner, never a draw. The holders always come through */
function play(C, m){ const w = m.t[1] === 'stars' ? 1 : m.t[0] === 'stars' ? 0 : dice(C) < 0.5 ? 0 : 1, l = Math.floor(dice(C) * 3), a = l + 1 + Math.floor(dice(C) * 2); m.s = w ? [l, a] : [a, l]; m.w = w; }
function done(C, won, score, pens){ const m = mine(C); if(!m) return C; const i = m.t.indexOf(ME); m.s = i ? [score[1], score[0]] : score.slice(0, 2); if(pens) m.p = i ? [pens[1], pens[0]] : pens.slice(0, 2); m.w = won ? i : 1 - i; C.pen = null; C.R[C.r].forEach(q => { if(!q.s) play(C, q); });
  const W = C.R[C.r].map(q => q.t[q.w]); if(!won) C.over = 'out'; else if(C.r === 2) C.over = 'won'; if(C.r < 2){ C.R[C.r + 1] = []; for(let k = 0; k < W.length; k += 2) C.R[C.r + 1].push({t: [W[k], W[k + 1]], s: null}); if(!C.over) C.r++; else for(let r = C.r + 1; r < 3; r++){ C.R[r].forEach(q => play(C, q)); if(r < 2){ const w = C.R[r].map(q => q.t[q.w]); C.R[r + 1] = [{t: [w[0], w[1]], s: null}]; } } }
  return C; }
const CUPSVG = '<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M16 6h32v18c0 12-7 19-16 19S16 36 16 24z" fill="#FFD23F"/><path d="M16 11H6c0 13 5 19 13 20M48 11h10c0 13-5 19-13 20" fill="none" stroke="#FFD23F" stroke-width="5" stroke-linecap="round"/><path d="M29 42h6v11h-6z" fill="#E0AE1C"/><path d="M19 53h26v6H19z" fill="#FFD23F"/><path d="M15 59h34v9H15z" fill="#8E5A2B"/><path d="M23 12v13c0 5 2 8 4 10" fill="none" stroke="#FFF3BF" stroke-width="4" stroke-linecap="round"/></svg>';
function html(C, me){ const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), line = (m, i) => { const id = m && m.t[i], t = id && id !== ME ? by(id) : null, lost = m && m.s && m.w !== i; return '<div class="cl' + (id === ME ? ' me' : '') + (lost ? ' out' : '') + (id ? '' : ' tbd') + '" style="--c:' + (id === ME ? '#4CB963' : t ? t.hex : '#3C6E56') + '"><i></i><span>' + (id === ME ? esc(me) : t ? t.name : '?') + '</span>' + (m && m.s ? '<b>' + m.s[i] + (m.p ? '<small> (' + m.p[i] + ')</small>' : '') + '</b>' : '') + '</div>'; };
  const col = (r, n) => '<div class="ccol"><h3>' + ['Quarter', 'Semi', 'Final'][r] + '</h3><div class="ms">' + (r === 2 ? '<div class="cwin">' + CUPSVG : '') + Array.from({length: n}, (_, k) => { const m = C.R[r][k]; return '<div class="cm' + (m && m === mine(C) ? ' cnow' : '') + '">' + line(m, 0) + line(m, 1) + '</div>'; }).join('') + (r === 2 ? '</div>' : '') + '</div></div>'; return '<div class="ctab">' + col(0, 4) + col(1, 2) + col(2, 1) + '</div>'; }
/* 🏆 the cup in 3D: 0.62 m high, stands on y = 0 */
function trophy(T){ const g = new T.Group(), gold = new T.MeshStandardMaterial({color: '#FFC21A', metalness: 0.75, roughness: 0.24, emissive: '#7A4A00', emissiveIntensity: 0.55}), wood = new T.MeshStandardMaterial({color: '#6B3F1D', roughness: 0.6}), add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = true; g.add(o); return o; }, V = (x, y) => new T.Vector2(x, y);
  add(new T.LatheGeometry([V(0, 0.12), V(0.1, 0.12), V(0.1, 0.14), V(0.035, 0.18), V(0.03, 0.25), V(0.07, 0.29), V(0.15, 0.37), V(0.185, 0.48), V(0.195, 0.6), V(0.205, 0.61), V(0.18, 0.61), V(0.165, 0.48), V(0.1, 0.36), V(0, 0.33)], 28), gold); add(new T.CylinderGeometry(0.12, 0.135, 0.12, 24), wood, 0, 0.06); for(const s of [-1, 1]){ const h = add(new T.TorusGeometry(0.095, 0.018, 10, 20, Math.PI * 1.15), gold, s * 0.185, 0.47); h.rotation.z = s > 0 ? -Math.PI * 0.6 : Math.PI * 0.45; } g.name = 'town-cup'; return g; }
return {TEAMS, ROUND, CUPSVG, fresh, mine, foe, by, done, html, trophy};
})();
