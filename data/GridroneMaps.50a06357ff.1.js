
(function(){
const COL = {sea: '#2f8fa0', sea2: '#24788a', deep: '#1f6a7c', shallow: '#6cc3c6', sand: '#ecd59a', land: '#8fc46a', land2: '#6fae55', ink: '#2b2116', paper: '#f3e6c4', ice: '#f4fbff', gold: '#e8b04b'};
const E = () => window.GridroneEngine;
/* 🗺️ the 🎮 STEAM Playground World — each island = one game's place (drawn small, in that game's colours; never loads another game's files) */
const PLAY = {id: 'play', name: 'STEAM Playground World', icon: '🎮', box: {lat0: -30, lat1: 30, lon0: -30, lon1: 30}, hq: {lat: 0, lon: 0},
  islands: [
    {id: 'hq', name: 'Map Lighthouse', lat: 0.5, lon: -0.5, r: 3.2, seed: 11, look: 'lighthouse'},
    {id: 'pp1', name: 'Paintpult Isles', lat: 17, lon: -19, r: 4, seed: 21, look: 'paint', game: 'paintpult'},
    {id: 'pp2', name: '', lat: 21.5, lon: -12.5, r: 2.4, seed: 22, look: 'paint', game: 'paintpult'},
    {id: 'pp3', name: '', lat: 12, lon: -24, r: 2, seed: 23, look: 'paint2', game: 'paintpult'},
    {id: 'so', name: 'Sortopus Bay', lat: 18, lon: 19, r: 5.6, seed: 31, look: 'bay', game: 'sortopus', bite: [-40, 2.6]},
    {id: 'ng', name: 'Nogshot Greens', lat: -17, lon: -16, r: 5.2, seed: 41, look: 'golf', game: 'nogshot', sx: 1.3},
    {id: 'ty', name: 'The Letter Line', lat: -18, lon: 17, r: 3.6, seed: 51, look: 'rail', game: 'typonster', sx: 2.3, sy: 0.62},
    /* gd-r3b1 🧭 Mira's logbook rocks (no game, no name — the storm washed her places off; GridronePlaces draws them back once visited) */
    {id: 'hook', name: '', lat: 10.5, lon: -10, r: 2.4, seed: 81, look: 'hook', sx: 1.2, bite: [200, 1.1]},
    {id: 'cone', name: '', lat: 24, lon: -1, r: 2.8, seed: 82, look: 'cone'},
    /* far islands — the rest of the planet (R4 dresses them): one per game, plain palms + the game's flag */
    {id: 'db', name: 'Dashboree Atoll', lat: 34, lon: 62, r: 5, seed: 61, look: 'plain', flag: '#ff7a59'},
    {id: 'fl', name: 'Flingdom Cliffs', lat: -38, lon: 70, r: 6, seed: 62, look: 'plain', flag: '#7a5cff'},
    {id: 'tg', name: 'Taglight Reef', lat: 8, lon: 105, r: 4.5, seed: 63, look: 'plain', flag: '#ffd447'},
    {id: 'bx', name: 'Boxstery Rock', lat: 46, lon: 140, r: 5.5, seed: 64, look: 'plain', flag: '#c2410c'},
    {id: 'bo', name: 'BlasOff Fields', lat: -22, lon: 150, r: 7, seed: 65, look: 'plain', flag: '#22c55e', sx: 1.4},
    {id: 'av', name: 'Avateer Gate', lat: 30, lon: -150, r: 6, seed: 66, look: 'plain', flag: '#e11d48'},
    {id: 'sc', name: 'Sciencetory Lab', lat: -40, lon: -120, r: 6.5, seed: 67, look: 'plain', flag: '#0ea5e9'},
    {id: 'gp', name: 'GOpalm Isle', lat: 4, lon: -95, r: 5, seed: 68, look: 'plain', flag: '#111827'},
    {id: 'mq', name: 'Math Quest Mesa', lat: 48, lon: -70, r: 7, seed: 69, look: 'plain', flag: '#f59e0b', sx: 1.5},
    {id: 'pk', name: 'Pokadif Point', lat: -48, lon: -40, r: 5, seed: 70, look: 'plain', flag: '#a855f7'},
    {id: 'td', name: 'Tower Tales', lat: 52, lon: 8, r: 6, seed: 71, look: 'plain', flag: '#64748b', sx: 1.6},
    {id: 'pd', name: 'PyraDive Sands', lat: -44, lon: 18, r: 5.5, seed: 72, look: 'plain', flag: '#fb923c'},
    {id: 'dl', name: 'Date-Line Isle', lat: -6, lon: 178, r: 4.5, seed: 73, look: 'plain', flag: '#14b8a6'}],
  /* where each mover lives (sea lanes / land fields), inside the play corner */
  lanes: {whale: {lat0: 3, lat1: 12, lon0: 4, lon1: 13}, raft: {lat0: -11, lat1: -4, lon0: -12, lon1: 1}, goat: {lat0: -19.5, lat1: -14.5, lon0: -21, lon1: -11},
    turtle: {lat0: -10, lat1: -3, lon0: 12, lon1: 24}, boat: {lat0: 5, lat1: 13, lon0: -26, lon1: -14}, kite: {lat0: 20, lat1: 27, lon0: -18, lon1: -8},
    /* gd-r2: the full set — 🏝️ sand bar in the south shallows · 🐦 Snatch hops round the Paintpult isles · 🦩 flamingos wade off Sortopus Bay */
    sandbar: {lat0: -28, lat1: -22, lon0: -6, lon1: 8}, bird: {lat0: 11, lat1: 24, lon0: -25, lon1: -11}, flamingo: {lat0: 24, lat1: 29, lon0: 9, lon1: 25},
    /* 💀 decoys sit where their look-alike swims */
    decoy: {raft: {lat0: -12, lat1: -2, lon0: -14, lon1: 4}, whale: {lat0: 1, lat1: 14, lon0: 2, lon1: 16}}}};
const WORLDS = {play: PLAY};
/* a seeded blob outline (degrees); bite = [angle°, depth°] cuts a bay into it */
const SHAPES = new Map();
function shapeOf(I){ if(SHAPES.has(I)) return SHAPES.get(I);
  const R = E().rng(I.seed * 97 + 5), n = 30, w = [R(), R(), R(), R()].map(v => v * 6.283), a = [0.16, 0.1, 0.07, 0.05].map(v => v * (0.6 + R() * 0.8)), pts = [];
  for(let i = 0; i < n; i++){ const t = i / n * 6.2832; let r = 1 + a[0] * Math.sin(2 * t + w[0]) + a[1] * Math.sin(3 * t + w[1]) + a[2] * Math.sin(5 * t + w[2]) + a[3] * Math.sin(7 * t + w[3]);
    if(I.bite){ const d = Math.abs(Math.atan2(Math.sin(t - I.bite[0] * 0.01745), Math.cos(t - I.bite[0] * 0.01745))); if(d < 0.7) r -= (I.bite[1] / I.r) * Math.cos(d / 0.7 * 1.5708); }
    pts.push([I.lat + Math.sin(t) * I.r * r * (I.sy || 1), I.lon + Math.cos(t) * I.r * r * (I.sx || 1) / Math.max(0.35, Math.cos(I.lat * 0.01745))]); }
  SHAPES.set(I, pts); return pts; }
function path(g, V, pts, k, c){ g.beginPath(); pts.forEach((p, i) => { const la = c[0] + (p[0] - c[0]) * k, lo = c[1] + (p[1] - c[1]) * k, x = V.x(la, lo), y = V.y(la, lo);
  if(i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
function hashN(a, b){ let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

/* ✏️ the chart — sea, waves, ice, islands, landmarks, names. V may be the flat view or the planet texture (same drawing). */
/* 🏷️ gd-fx1 (Aowu 2026-12-12 21:5x "island in the map … overlap wrong layer"): a map name is drawn only where it has room — not on top of another name, not under
   the HUD cards over the chart (HQ board · Note tag · 🛟 shelf · 📻 tape · globe) and not under Mira's 🚀 moon window (MAPS.block, set by GridroneGarden). room(g, txt, x, y) uses g's font / align / baseline. */
let LB = [], OB = null, OBat = 0;
function obs(){ if(typeof document === 'undefined') return []; const now = Date.now(); if(OB && now - OBat < 400) return OB; OBat = now; const cv = document.getElementById('cv'); if(!cv) return (OB = []); const cr = cv.getBoundingClientRect();
  OB = Array.from(document.querySelectorAll('#gd-hq,#gd-globe,#gt-tag,#gr-shelf,#gd-av,.gr-tape')).filter(e => e.offsetParent !== null).map(e => e.getBoundingClientRect()).filter(b => b.width > 0)
    .map(b => ({l: b.left - cr.left, t: b.top - cr.top, r: b.right - cr.left, b: b.bottom - cr.top})); return OB; }
function room(g, txt, x, y){ const w = g.measureText(txt).width + 6, m = /(\d+(?:\.\d+)?)px/.exec(g.font), h = (m ? +m[1] : 14) + 4, al = g.textAlign, bl = g.textBaseline;
  const l = al === 'left' || al === 'start' ? x - 3 : al === 'right' || al === 'end' ? x - w + 3 : x - w / 2, t = bl === 'top' ? y - 2 : bl === 'bottom' || bl === 'alphabetic' ? y - h + 2 : y - h / 2, R = {l, t, r: l + w, b: t + h};
  const hit = o => R.l < o.r && R.r > o.l && R.t < o.b && R.b > o.t; if(LB.some(hit) || obs().some(hit) || (api.block || []).some(hit) || (api.pip && hit(api.pip))) return false; LB.push(R); return true; }
function draw(g, V, o){ o = o || {}; LB = []; api.tex = !!o.tex; const W = o.world || PLAY, s = V.s, t = o.t || 0, tex = !!o.tex, lw = Math.max(1, Math.min(2.2, s * 0.16));
  if(W.draw) return W.draw(g, V, o);   /* 🌍 gd-r4a: a sheet that draws itself (GridroneEarth = Mira's Old World sheet) — flat chart AND planet texture */
  // 🌊 sea (paper teal) + soft depth bands
  g.fillStyle = COL.sea; g.fillRect(0, 0, V.w, V.h);
  // 〰️ wave marks every 6°, jittered (in map space, so they travel with the map)
  if(s > 2.2){ const la0 = Math.floor(V.lat1 / 6) * 6, lo0 = Math.floor(V.lon0 / 6) * 6; g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = Math.max(1, s * 0.09); g.lineCap = 'round';
    for(let la = la0; la >= V.lat0 - 6; la -= 6) for(let lo = lo0; lo <= V.lon1 + 6; lo += 6){ const wl = E().wrapLon(lo), j = hashN(la, wl), j2 = hashN(wl, la); if(j < 0.35) continue;
      const x = V.x(la + j * 4, lo + j2 * 4), y = V.y(la + j * 4, lo + j2 * 4), r = s * (0.5 + j2 * 0.5), wob = Math.sin(t * 0.8 + j * 9) * s * 0.12;
      g.beginPath(); g.arc(x - r * 0.9, y + wob, r * 0.55, 3.6, 5.8); g.arc(x + r * 0.1, y + wob, r * 0.55, 3.6, 5.8); g.stroke(); } }
  // 🧊 ice at the poles (wobbly edge)
  g.fillStyle = COL.ice; g.strokeStyle = 'rgba(43,33,22,.35)'; g.lineWidth = lw;
  for(const sg of [1, -1]){ if(sg > 0 ? V.lat1 < 66 : V.lat0 > -66) continue; g.beginPath(); const lo0 = V.lon0 - 2, lo1 = V.lon1 + 2;
    g.moveTo(V.x(sg * 90, lo0), V.y(sg * 90, lo0)); for(let lo = lo0; lo <= lo1; lo += 2){ const la = sg * (72 + 2.2 * Math.sin(lo * 0.21) + 1.2 * Math.sin(lo * 0.53)); g.lineTo(V.x(la, lo), V.y(la, lo)); }
    g.lineTo(V.x(sg * 90, lo1), V.y(sg * 90, lo1)); g.closePath(); g.fill(); g.stroke(); }
  // 🏝️ islands: shallow halo → sand → grass → ink line
  const vis = I => { const m = I.r * (I.sx || 1) * 2 + 3; return I.lat + m > V.lat0 && I.lat - m < V.lat1 && V.lonIn(I.lon, m); };
  W.islands.forEach(I => { if(!vis(I)) return; const P = shapeOf(I), c = [I.lat, I.lon], L = V.lonShift(I.lon), Pp = P.map(p => [p[0], p[1] + L]), cc = [c[0], c[1] + L];
    g.fillStyle = COL.shallow; path(g, V, Pp, 1.32, cc); g.fill();
    g.fillStyle = COL.sand; path(g, V, Pp, 1, cc); g.fill(); g.strokeStyle = COL.ink; g.lineWidth = lw; g.stroke();
    g.fillStyle = I.look === 'golf' ? '#7cc95a' : COL.land; path(g, V, Pp, 0.78, cc); g.fill();
    g.fillStyle = 'rgba(0,0,0,.08)'; path(g, V, Pp.map(p => [p[0] - I.r * 0.08, p[1] + I.r * 0.05]), 0.62, [cc[0] - I.r * 0.08, cc[1] + I.r * 0.05]); g.fill();
    landmark(g, V, I, cc, s, t, tex); });
  // 🏷️ names (flat chart only, once big enough to read)
  if(!tex && s >= 7){ g.textAlign = 'center'; g.textBaseline = 'top'; g.font = '700 ' + Math.round(Math.min(15, 8 + s * 0.35)) + 'px Fredoka, Nunito, sans-serif';
    W.islands.forEach(I => { if(!I.name || !vis(I)) return; const L = V.lonShift(I.lon), x = V.x(I.lat - I.r * (I.sy || 1) * 1.15, I.lon + L), y = V.y(I.lat - I.r * (I.sy || 1) * 1.15, I.lon + L) + 2;
      if(!room(g, I.name, x, y)) return; g.lineWidth = 3.5; g.strokeStyle = 'rgba(243,230,196,.9)'; g.strokeText(I.name, x, y); g.fillStyle = COL.ink; g.fillText(I.name, x, y); }); }
}
/* landmarks: small drawn props per game place (vector, no emoji in the frame loop) */
function landmark(g, V, I, c, s, t, tex){ const x = V.x(c[0], c[1]), y = V.y(c[0], c[1]), u = Math.max(2, s * I.r * 0.28), ink = COL.ink, lw = Math.max(1, u * 0.09);
  g.lineWidth = lw; g.strokeStyle = ink; g.lineJoin = 'round';
  if(I.look === 'lighthouse'){ // 🗼 Map Lighthouse: red-white tower, lamp, a turning beam
    if(!tex){ const a = t * 0.9; g.save(); g.globalAlpha = 0.22; g.fillStyle = '#fff6b0'; g.beginPath(); g.moveTo(x, y - u * 2.1); g.arc(x, y - u * 2.1, u * 7, a - 0.18, a + 0.18); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - u * 0.55, y + u * 0.5); g.lineTo(x - u * 0.32, y - u * 1.8); g.lineTo(x + u * 0.32, y - u * 1.8); g.lineTo(x + u * 0.55, y + u * 0.5); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e0483e'; [[-0.3, 0.05], [-1.0, -0.65]].forEach(([a, b]) => { g.beginPath(); g.moveTo(x - u * (0.5 - (0.3 + a) * 0.05), y + u * a); g.lineTo(x + u * (0.5 - (0.3 + a) * 0.05), y + u * a); g.lineTo(x + u * 0.43, y + u * b); g.lineTo(x - u * 0.43, y + u * b); g.closePath(); g.fill(); });
    g.fillStyle = '#ffe680'; g.fillRect(x - u * 0.36, y - u * 2.35, u * 0.72, u * 0.55); g.strokeRect(x - u * 0.36, y - u * 2.35, u * 0.72, u * 0.55);
    g.fillStyle = '#e0483e'; g.beginPath(); g.moveTo(x - u * 0.48, y - u * 2.35); g.lineTo(x, y - u * 2.8); g.lineTo(x + u * 0.48, y - u * 2.35); g.closePath(); g.fill(); g.stroke(); return; }
  if(I.look === 'hook'){ // 🪨 gd-r3b1 Hook Rock: a bare stony hill, two boulders, grass tufts (the ruins come back when you visit)
    g.fillStyle = '#a99c86'; g.beginPath(); g.ellipse(x - u * 0.15, y - u * 0.1, u * 1.15, u * 0.6, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.ellipse(x - u * 0.35, y - u * 0.42, u * 0.5, u * 0.14, -0.2, 0, 7); g.fill();
    g.fillStyle = '#8c7f68'; [[0.9, 0.12, 0.32], [-1.05, 0.2, 0.26]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(x + dx * u, y + dy * u, r * u, r * u * 0.75, 0, 0, 7); g.fill(); g.stroke(); });
    g.strokeStyle = '#4f7a34'; g.lineWidth = Math.max(1, u * 0.08); [[-0.6, -0.05], [0.35, -0.1], [0.05, 0.2]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(x + (dx - 0.08) * u, y + dy * u); g.lineTo(x + dx * u, y + (dy - 0.22) * u); g.lineTo(x + (dx + 0.08) * u, y + dy * u); g.stroke(); });
    return; }
  if(I.look === 'cone'){ // 🌋 gd-r3b1 Smoky Cone: a sleepy little volcano (its puff + Mira's rope come back when you visit, R3b-2)
    g.fillStyle = '#8a6a50'; g.beginPath(); g.moveTo(x - u * 1.25, y + u * 0.35); g.lineTo(x - u * 0.32, y - u * 1.3); g.lineTo(x + u * 0.32, y - u * 1.3); g.lineTo(x + u * 1.25, y + u * 0.35); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(x - u * 0.3, y - u * 1.25); g.lineTo(x - u * 0.85, y - u * 0.1); g.lineTo(x - u * 0.55, y - u * 0.1); g.closePath(); g.fill();
    g.fillStyle = '#6f8f4a'; g.beginPath(); g.moveTo(x - u * 1.25, y + u * 0.35); g.quadraticCurveTo(x, y - u * 0.2, x + u * 1.25, y + u * 0.35); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#5a463a'; g.beginPath(); g.ellipse(x, y - u * 1.3, u * 0.32, u * 0.1, 0, 0, 7); g.fill(); g.stroke(); return; }
  if(I.look === 'paint' || I.look === 'paint2'){ // 🏝️ Paintpult: little forts + paint splats
    const cols = ['#ef4444', '#3b82f6', '#facc15', '#22c55e'], R = E().rng(I.seed);
    for(let i = 0; i < (I.look === 'paint' ? 3 : 2); i++){ const fx = x + (R() - 0.5) * u * 2.2, fy = y + (R() - 0.5) * u * 1.4; g.fillStyle = cols[(i + I.seed) % 4];
      g.beginPath(); for(let k = 0; k < 9; k++){ const a = k / 9 * 6.283, r = u * (0.35 + (k % 2) * 0.18); g.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r * 0.7); } g.closePath(); g.fill(); }
    if(I.look === 'paint'){ g.fillStyle = '#c9a36a'; g.fillRect(x - u * 0.5, y - u * 0.9, u, u * 0.9); g.strokeRect(x - u * 0.5, y - u * 0.9, u, u * 0.9);
      for(let k = 0; k < 3; k++){ g.fillRect(x - u * 0.5 + k * u * 0.38, y - u * 1.15, u * 0.24, u * 0.25); g.strokeRect(x - u * 0.5 + k * u * 0.38, y - u * 1.15, u * 0.24, u * 0.25); }
      g.beginPath(); g.moveTo(x, y - u * 1.15); g.lineTo(x, y - u * 1.9); g.stroke(); g.fillStyle = '#ef4444'; g.beginPath(); g.moveTo(x, y - u * 1.9); g.lineTo(x + u * 0.55, y - u * 1.72); g.lineTo(x, y - u * 1.55); g.closePath(); g.fill(); }
    return; }
  if(I.look === 'bay'){ // 🐙 Sortopus Bay: the shop hut on the shore + Sortopus waving from the water
    g.fillStyle = '#f4a261'; g.fillRect(x - u * 0.6, y - u * 0.6, u * 1.2, u * 0.8); g.strokeRect(x - u * 0.6, y - u * 0.6, u * 1.2, u * 0.8);
    g.fillStyle = '#e76f51'; g.beginPath(); g.moveTo(x - u * 0.8, y - u * 0.6); g.lineTo(x, y - u * 1.2); g.lineTo(x + u * 0.8, y - u * 0.6); g.closePath(); g.fill(); g.stroke();
    const ox = V.x(c[0] - I.r * 0.15, c[1] - I.r * 0.55 / Math.cos(c[0] * 0.01745)), oy = V.y(c[0] - I.r * 0.15, c[1] - I.r * 0.55 / Math.cos(c[0] * 0.01745)), ou = u * 0.75;
    g.strokeStyle = '#7b3fa0'; g.lineWidth = Math.max(1.2, ou * 0.22); g.lineCap = 'round';
    for(let k = 0; k < 8; k++){ const a = 0.25 + k / 7 * 2.65, wv = Math.sin(t * 2 + k) * 0.25; g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(ox + Math.cos(a + wv) * ou, oy + Math.sin(a) * ou * 0.9, ox + Math.cos(a - wv) * ou * 1.6, oy + Math.sin(a + wv) * ou * 1.3); g.stroke(); }
    g.fillStyle = '#a05ad0'; g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.ellipse(ox, oy - ou * 0.2, ou * 0.62, ou * 0.7, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#fff'; [-0.22, 0.22].forEach(d => { g.beginPath(); g.arc(ox + d * ou, oy - ou * 0.3, ou * 0.15, 0, 7); g.fill(); }); g.fillStyle = ink; [-0.22, 0.22].forEach(d => { g.beginPath(); g.arc(ox + d * ou, oy - ou * 0.28, ou * 0.07, 0, 7); g.fill(); }); return; }
  if(I.look === 'golf'){ // ⛳ Nogshot Greens: a lighter green, a sand trap, the flag in the cup
    g.fillStyle = '#a6e07a'; g.beginPath(); g.ellipse(x + u * 0.4, y - u * 0.1, u * 1.2, u * 0.75, -0.3, 0, 7); g.fill();
    g.fillStyle = COL.sand; g.beginPath(); g.ellipse(x - u * 1.2, y + u * 0.6, u * 0.55, u * 0.32, 0.4, 0, 7); g.fill(); g.stroke();
    g.fillStyle = ink; g.beginPath(); g.ellipse(x + u * 0.5, y, u * 0.12, u * 0.06, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(x + u * 0.5, y); g.lineTo(x + u * 0.5, y - u * 1.4); g.stroke(); g.fillStyle = '#ef4444'; const fw = Math.sin(t * 3) * u * 0.08;
    g.beginPath(); g.moveTo(x + u * 0.5, y - u * 1.4); g.lineTo(x + u * 1.15, y - u * 1.22 + fw); g.lineTo(x + u * 0.5, y - u * 1.04); g.closePath(); g.fill(); g.stroke(); return; }
  if(I.look === 'rail'){ // 👾 The Letter Line: a rail along the island, letter planks, a station
    const sx = I.sx || 1, x0 = V.x(c[0], c[1] - I.r * sx * 0.85 / Math.cos(c[0] * 0.01745)), x1 = V.x(c[0], c[1] + I.r * sx * 0.85 / Math.cos(c[0] * 0.01745));
    g.strokeStyle = '#8b5a2b'; g.lineWidth = Math.max(1, u * 0.16); const n = Math.max(4, Math.round((x1 - x0) / (u * 0.45)));
    for(let k = 0; k <= n; k++){ const xx = x0 + (x1 - x0) * k / n; g.beginPath(); g.moveTo(xx, y - u * 0.3); g.lineTo(xx, y + u * 0.3); g.stroke(); }
    g.strokeStyle = '#4b5563'; g.lineWidth = Math.max(1, u * 0.1); [-0.2, 0.2].forEach(d => { g.beginPath(); g.moveTo(x0, y + u * d); g.lineTo(x1, y + u * d); g.stroke(); });
    g.fillStyle = '#2f6fb5'; g.strokeStyle = ink; g.lineWidth = lw; g.fillRect(x1 - u * 0.2, y - u * 1.1, u * 0.9, u * 0.7); g.strokeRect(x1 - u * 0.2, y - u * 1.1, u * 0.9, u * 0.7);
    if(u > 6 && !tex){ g.fillStyle = '#fff'; g.font = '800 ' + Math.round(u * 0.42) + 'px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'ABC'.split('').forEach((ch, k) => g.fillText(ch, x0 + (x1 - x0) * (0.2 + k * 0.18), y - u * 0.62)); }
    return; }
  // 🌴 plain far island: two palms + the game's flag
  [[-0.5, 0.1], [0.45, -0.2]].forEach(([dx, dy], k) => { const px = x + dx * u * 1.4, py = y + dy * u; g.strokeStyle = '#7c4a1e'; g.lineWidth = Math.max(1, u * 0.14);
    g.beginPath(); g.moveTo(px, py + u * 0.4); g.quadraticCurveTo(px + u * 0.2, py - u * 0.3, px + u * 0.1, py - u * 0.9); g.stroke(); g.fillStyle = '#3f9a4a';
    for(let a = 0; a < 5; a++){ const an = -2.6 + a * 0.55; g.beginPath(); g.ellipse(px + u * 0.1 + Math.cos(an) * u * 0.42, py - u * 0.9 + Math.sin(an) * u * 0.22, u * 0.42, u * 0.12, an, 0, 7); g.fill(); } });
  g.strokeStyle = ink; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y + u * 0.3); g.lineTo(x, y - u * 1.3); g.stroke(); g.fillStyle = I.flag || '#fff';
  g.beginPath(); g.moveTo(x, y - u * 1.3); g.lineTo(x + u * 0.8, y - u * 1.1); g.lineTo(x, y - u * 0.9); g.closePath(); g.fill(); g.stroke();
}
/* 🌐 the planet texture: equirectangular, the same drawing + the lat / long lines as rings (they meet at the poles once it curls up) */
function texture(world, w, h, o){ o = o || {}; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), s = w / 360;
  const V = {s, w, h, lat0: -90, lat1: 90, lon0: -180, lon1: 180, x: (la, lo) => (lo + 180) * s, y: (la, lo) => (90 - la) * s, lonIn: () => true, lonShift: () => 0};
  // islands near the seam: draw again one world over, so nothing is cut at the date line
  draw(g, V, {world, t: 0, tex: true});
  const V2 = Object.assign({}, V, {x: (la, lo) => (lo + 180 - 360) * s}), V3 = Object.assign({}, V, {x: (la, lo) => (lo + 180 + 360) * s});
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); (world || PLAY).islands.forEach(I => { if(I.lon > 165) drawOne(g, V2, I, s); if(I.lon < -165) drawOne(g, V3, I, s); }); g.restore();
  // grid: every 10°, the Equator + Mira's Prime line in gold
  g.lineWidth = Math.max(1, s * 0.12); for(let la = -80; la <= 80; la += 10){ g.strokeStyle = la === 0 ? COL.gold : 'rgba(43,33,22,.35)'; g.lineWidth = la === 0 ? s * 0.45 : Math.max(1, s * 0.12); g.beginPath(); g.moveTo(0, V.y(la)); g.lineTo(w, V.y(la)); g.stroke(); }
  for(let lo = -180; lo < 180; lo += 10){ g.strokeStyle = lo === 0 ? COL.gold : 'rgba(43,33,22,.35)'; g.lineWidth = lo === 0 ? s * 0.45 : Math.max(1, s * 0.12); g.beginPath(); g.moveTo(V.x(0, lo), 0); g.lineTo(V.x(0, lo), h); g.stroke(); }
  // the play corner, inked (where the flat chart's game happens)
  const B = (world || PLAY).box; g.strokeStyle = 'rgba(232,176,75,.95)'; g.setLineDash([s * 1.2, s * 0.8]); g.lineWidth = s * 0.35; g.strokeRect(V.x(0, B.lon0), V.y(B.lat1), (B.lon1 - B.lon0) * s, (B.lat1 - B.lat0) * s); g.setLineDash([]);
  return cv; }
function drawOne(g, V, I, s){ const P = shapeOf(I), c = [I.lat, I.lon]; g.fillStyle = COL.shallow; path(g, V, P, 1.32, c); g.fill(); g.fillStyle = COL.sand; path(g, V, P, 1, c); g.fill();
  g.strokeStyle = COL.ink; g.lineWidth = Math.max(1, s * 0.16); g.stroke(); g.fillStyle = COL.land; path(g, V, P, 0.78, c); g.fill(); landmark(g, V, I, c, s, 0, true); }

const api = window.GridroneMaps = {COL, WORLDS, shapeOf, draw, texture, room, labels: () => LB, block: [], VERSION: 'gd-r4b'};   /* gd-fx1: room · labels · block */
})();
