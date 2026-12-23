
(function(){
'use strict';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash(str){ let h = 2166136261; for(const c of String(str)){ h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

/* ⚪🟢🔵🟡🌀 tiers (pitch §2 "Random but fair") — spots = photos to fill the page gauge · weight = draw weight % · shy = how far they hear / see you */
const TIERS = {
  common:    {k: 'common',    em: '⚪', name: 'Common',    spots: 2, weight: 50, shy: 1},
  uncommon:  {k: 'uncommon',  em: '🟢', name: 'Uncommon',  spots: 3, weight: 27, shy: 1.3},
  rare:      {k: 'rare',      em: '🔵', name: 'Rare',      spots: 4, weight: 15, shy: 1.6},
  legendary: {k: 'legendary', em: '🟡', name: 'Legendary', spots: 5, weight: 6,  shy: 2},
  mystical:  {k: 'mystical',  em: '🌀', name: 'Mystical',  spots: 5, weight: 2,  shy: 2.5, legend: true}
};
/* 🗺️ sizes (pitch §2) — m = walkable side in metres · out = creatures out at once · pool = species in the draw · mult = score × */
const SIZES = {
  s:  {k: 's',  name: 'S',  m: 100, min: 5,  out: 8,  pool: 8,  mult: 1},
  m:  {k: 'm',  name: 'M',  m: 160, min: 10, out: 14, pool: 12, mult: 1.25},
  l:  {k: 'l',  name: 'L',  m: 240, min: 15, out: 20, pool: 16, mult: 1.5},
  xl: {k: 'xl', name: 'XL', m: 360, min: 25, out: 28, pool: 99, mult: 2}
};
/* 🎚️ the 3 ways to explore (cs-r6, Aowu 2026-12-23 16:33: no more Basic … Hardcore; photos are unlimited in all of them; the player always presses the shutter)
   show = % of the body that must show · hints 2 = the compass points all the time + calls, 1 = a rustle now and then, 0 = nothing · pace = how fast the animals move · roam = seconds [from, to] between two walks of their own
   · scare 'step' = a loud step makes it move on calmly, 'away' = it flees · all = every animal of the map is out, day and night ones together */
const LEVELS = [
  {k: 'guided',  em: '🧭', name: 'Guided Walk',     show: 25, hints: 2, pace: 0.6,  roam: [14, 20], scare: 'step', times: ['day', 'dusk'],          mult: 1, tapGo: true},
  {k: 'tracker', em: '🐾', name: 'Tracker',         show: 35, hints: 1, pace: 1,    roam: [8, 14],  scare: 'away', times: ['day', 'dusk', 'night'], mult: 1.5},
  {k: 'wild',    em: '🌿', name: 'Wild Rainforest', show: 35, hints: 0, pace: 1.25, roam: [6, 12],  scare: 'away', times: ['dusk', 'night'],        mult: 2.5, all: true}
];
const GOALS = [3, 6, 10];   /* ⭐ · ⭐⭐ · ⭐⭐⭐ = photos of one trip; the trip goes on as long as the player likes */
const tripStars = n => GOALS.filter(g => n >= g).length;
/* 🔊 moves (pitch §0b + 🧍 body moves) — r = noise ring radius in metres (before the tier's shy ×) · see = how far you are seen · spd m/s */
const MOVES = {
  lie:     {k: 'lie',     em: '🛌', r: 0,  see: 3,  spd: 0},
  crawl:   {k: 'crawl',   em: '🐛', r: 1.5,see: 4,  spd: 0.6},
  crouch:  {k: 'crouch',  em: '🧎', r: 2,  see: 6,  spd: 1.1},
  tiptoe:  {k: 'tiptoe',  em: '🐾', r: 2.5,see: 9,  spd: 1.2},
  walk:    {k: 'walk',    em: '🚶', r: 5,  see: 14, spd: 2.2},
  run:     {k: 'run',     em: '🏃', r: 11, see: 18, spd: 5},
  paddle:  {k: 'paddle',  em: '🛶', r: 6,  see: 14, spd: 2.5},
  jeepOff: {k: 'jeepOff', em: '🔑', r: 1,  see: 12, spd: 0},
  jeep:    {k: 'jeep',    em: '🚙', r: 22, see: 24, spd: 9}
};
/* 🌍 map types (pitch §3 · R1 = 🌴 Rainforest; 🏞️ River + 🌊 Ocean arrive in B2 / B3). night = only out at dusk / night · rain = more often in rain */
const MAPS = {
  rainforest: {k: 'rainforest', em: '🌴', name: 'Rainforest', rides: ['foot', 'jeep'], species: [
    {id: 'tokay',     tier: 'common',    em: '🦎', name: 'Tokay gecko', card: 'R-1_1_tokay-gecko'},
    {id: 'elephant',  tier: 'common',    em: '🐘', name: 'Asian elephant', card: 'R-1_2_asian-elephant'},
    {id: 'beetle',    tier: 'common',    em: '🪲', name: 'Siamese rhinoceros beetle', card: 'R-1_6_rhinoceros-beetle'},
    {id: 'atlasmoth', tier: 'common',    em: '🦋', name: 'Atlas moth', card: 'R-1_7_atlas-moth'},
    {id: 'firefly',   tier: 'common',    em: '✨', name: 'Firefly', night: true, card: 'R-1_9_firefly'},
    {id: 'hornbill',  tier: 'uncommon',  em: '🐦', name: 'Great hornbill', card: 'R-1_3_great-hornbill'},
    {id: 'gibbon',    tier: 'uncommon',  em: '🐒', name: 'Lar gibbon', card: 'R-1_4_lar-gibbon'},
    {id: 'flylizard', tier: 'uncommon',  em: '🦎', name: 'Flying lizard', card: 'R-1_5_flying-lizard'},
    {id: 'flyfrog',   tier: 'uncommon',  em: '🐸', name: "Wallace's flying frog", rain: true, card: 'R-1_8_flying-frog'},
    {id: 'stick',     tier: 'rare',      em: '🌿', name: 'Stick insect', card: 'R-2_1_stick-insect'},
    {id: 'loris',     tier: 'rare',      em: '🐵', name: 'Slow loris', night: true, card: 'R-2_2_slow-loris'},
    {id: 'pangolin',  tier: 'rare',      em: '🦔', name: 'Sunda pangolin', night: true, card: 'R-2_3_sunda-pangolin'},
    {id: 'tapir',     tier: 'rare',      em: '🐗', name: 'Malayan tapir', card: 'R-2_4_malayan-tapir'},
    {id: 'tiger',     tier: 'legendary', em: '🐯', name: 'Indochinese tiger', card: 'L-1_1_indochinese-tiger'},
    {id: 'asurapaksi',tier: 'mystical',  em: '🪽', name: 'Asurapaksi (legend)', pack: 'avateer-il1'}
  ]}
};
const ALL = {}; Object.values(MAPS).forEach(m => m.species.forEach(s => { ALL[s.id] = Object.assign({map: m.k}, s); }));
const species = type => (MAPS[type] || MAPS.rainforest).species;
const tierOf = id => ALL[id] ? TIERS[ALL[id].tier] : null;
const seedFor = (type, size, visit) => hash(type + '|' + size + '|' + (visit | 0));

/* 📖 the book = the save (pitch §8): per species gauge, traits seen, best stars, page done · pity = trips a needed species didn't show */
function newBook(){ return {v: 1, pages: {}, pity: {}, trips: 0, photos: 0, actionShots: 0}; }
function pageOf(book, id){ return book.pages[id] || (book.pages[id] = {g: 0, traits: 0, best: 0, done: false, challenge: false}); }
const needs = (book, id) => !(book.pages[id] && book.pages[id].done);

/* 🎲 o.only = the ids this round can show (cs-r2: the ones with a 3D model) · draw who is out this trip (pitch §2): weighted by tier + pity, legendary max 1 (L / XL or 🌟 Daily), mystical max 1 (XL, or night + rain / 🌕, or Daily),
   M+ always ≥ 1 rare, night-only species only at dusk / night. The pity counter of every needed species that didn't show goes up; shown ones reset. */
function draw(book, o){
  o = o || {}; const type = o.type || 'rainforest', size = SIZES[o.size] || SIZES.s, R = rng(o.seed || seedFor(type, size.k, book.trips)), time = o.time || 'day';
  const dark = time === 'night' || time === 'dusk', wet = o.weather === 'rain', moon = o.weather === 'fullmoon';
  const legOK = size.k === 'l' || size.k === 'xl' || !!o.daily, myOK = size.k === 'xl' || !!o.daily || (time === 'night' && (wet || moon));
  let pool = species(type).filter(s => (!o.only || o.only.includes(s.id)) && (!s.night || dark) && (s.tier !== 'legendary' || legOK) && (s.tier !== 'mystical' || myOK));
  const W = s => TIERS[s.tier].weight * (needs(book, s.id) ? 1 + 0.6 * (book.pity[s.id] || 0) : 0.5) * (s.rain && wet ? 2 : 1);
  if(o.all) pool = species(type).filter(s => (!o.only || o.only.includes(s.id)) && s.tier !== 'legendary' && s.tier !== 'mystical');
  const pick = [], want = o.all ? pool.length : Math.min(size.pool, pool.length);
  const take = list => { let sum = 0; list.forEach(s => sum += W(s)); let r = R() * sum; for(const s of list){ r -= W(s); if(r <= 0) return s; } return list[list.length - 1]; };
  if(size.k !== 's'){ const rares = pool.filter(s => s.tier === 'rare'); if(rares.length) pick.push(take(rares)); }
  while(pick.length < want){
    const left = pool.filter(s => !pick.includes(s) && !((s.tier === 'legendary' || s.tier === 'mystical') && pick.some(p => p.tier === s.tier)));
    if(!left.length) break; pick.push(take(left));
  }
  const ids = pick.map(s => s.id);
  species(type).forEach(s => { if(!needs(book, s.id) || (o.only && !o.only.includes(s.id))) return; if(ids.includes(s.id)) book.pity[s.id] = 0; else book.pity[s.id] = (book.pity[s.id] || 0) + 1; });
  book.trips++;
  return {ids, legendary: ids.filter(i => ALL[i].tier === 'legendary').length, mystical: ids.filter(i => ALL[i].tier === 'mystical').length, out: size.out};
}

/* 📍 spawn spots (seeded, new each visit; base camp at the south edge stays clear) — zones: ground · tree (climb / canopy) · water edge */
function spots(type, size, seed){
  const S = SIZES[size] || SIZES.s, R = rng(seed), half = S.m / 2, n = Math.round(S.out * 4), out = [];
  for(let i = 0, tries = 0; out.length < n && tries < n * 30; tries++){
    const x = (R() * 2 - 1) * (half - 6), z = (R() * 2 - 1) * (half - 6);
    if(Math.hypot(x, z - (half - 14)) < 16) continue;                     // 🏕️ base camp (south) stays clear
    if(out.some(p => Math.hypot(p.x - x, p.z - z) < 6)) continue;          // spread out
    const r = R(); out.push({x: +x.toFixed(2), z: +z.toFixed(2), zone: r < 0.55 ? 'ground' : r < 0.85 ? 'tree' : 'water'}); i++;
  }
  return out;
}
/* 👀 in view: cam {x, z, yaw (radians, 0 = −z), fov (deg, horizontal), far} */
function inView(p, c){
  const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz); if(d > (c.far || 80)) return false; if(d < 2) return true;
  const a = Math.atan2(dx, -dz); let diff = Math.abs(((a - (c.yaw || 0)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
  return diff < ((c.fov || 70) / 2 + 12) * Math.PI / 180;
}
/* 🫥 re-hide (pitch §2): a creature appears only in a ring around the player and NEVER inside the view */
function spawnSpot(list, cam, R, o){
  o = o || {}; const rmin = o.rmin || 18, rmax = o.rmax || 45, ok = list.filter(p => { const d = Math.hypot(p.x - cam.x, p.z - cam.z); return d >= rmin && d <= rmax && !inView(p, Object.assign({}, cam, {far: 999})); });
  return ok.length ? ok[Math.floor((R || Math.random)() * ok.length)] : null;
}
/* 🔊 noise (pitch §0b): ring = move radius × tier shy; 🧭 it moves on calmly ('step'), 🐾 🌿 it flees ('away') */
const noiseR = (move, level) => (MOVES[move] || MOVES.walk).r;
function hears(tier, dist, move, level){
  const T = TIERS[tier] || TIERS.common, L = LEVELS[clamp(level | 0, 0, 2)];
  if(dist > noiseR(move, level) * T.shy) return false;
  return L.scare;
}
/* 📷 does the photo count? (pitch §4) m.shown = part of the body showing (ID pass pixels ÷ full outline) · framePct = % of the frame · centred = inside the middle 80 %
   · inRange = within the lens · behind = blocked by a layer the camera can't see through (leaves · trunk · water surface from above) */
function passShot(m, level){
  const L = LEVELS[clamp(level | 0, 0, 2)];
  if(m && m.behind && !(m.shown * 100 >= L.show)) return {ok: false, why: 'behind'};   /* its outline is in the frame but a layer covers it (leaves · trunk · water lid) */
  if(!m || !(m.shown > 0)) return {ok: false, why: 'none'};
  if(m.shown * 100 < L.show) return {ok: false, why: 'almost'};
  if((m.framePct || 0) < (m.minPct || 1)) return {ok: false, why: 'small'};   /* cs-r3: m.minPct = the animal's own floor (tiny 0.3 · small 0.7 · else 1) */   /* cs-r1b: 1 % of the frame (2 % cut out the true-size gecko / frog / beetle even at 4×) */
  if(m.centred === false) return {ok: false, why: 'edge'};
  if(m.inRange === false) return {ok: false, why: 'far'};
  return {ok: true, why: 'ok'};
}
function photoStars(m, action){ let s = 1; if(m.shown >= 0.7 && m.centred !== false) s++; if(action || (m.framePct >= 12 && m.shown >= 0.85)) s++; return clamp(s, 1, 3); }

/* 📖 a counted photo ticks the gauge (● ● ○ ○), shows one more trait; gauge full → 🎯 challenge → page done */
function photo(book, id, o){
  o = o || {}; const T = tierOf(id); if(!T) return null; const p = pageOf(book, id);
  book.photos++; if(o.action) book.actionShots++; p.best = Math.max(p.best, o.stars || 1);
  if(p.g >= T.spots) return {tick: false, gauge: p.g, full: true, trait: p.traits, spots: T.spots};
  p.g++; p.traits = Math.min(p.g, 4); if(p.g >= T.spots) p.challenge = true;
  return {tick: true, gauge: p.g, full: p.g >= T.spots, trait: p.traits, spots: T.spots};
}
function challengeDone(book, id){ const p = pageOf(book, id), T = tierOf(id); if(!T || p.g < T.spots) return false; p.done = true; p.challenge = false; book.pity[id] = 0; return true; }
function pageState(book, id){ const p = book.pages[id], T = tierOf(id); return {g: p ? p.g : 0, spots: T ? T.spots : 0, done: !!(p && p.done), challenge: !!(p && p.challenge), best: p ? p.best : 0}; }
function score(o){ const S = SIZES[o.size] || SIZES.s, L = LEVELS[clamp(o.level | 0, 0, 2)]; return Math.round(((o.photos | 0) * 10 + (o.stars | 0) * 5 + (o.pages | 0) * 100) * S.mult * L.mult); }

window.CreatursueEngine = {version: 'cs-r6', TIERS, SIZES, LEVELS, GOALS, tripStars, MOVES, MAPS, ALL, species, tierOf, rng, hash, seedFor, newBook, draw, spots, inView, spawnSpot, noiseR, hears, passShot, photoStars, photo, challengeDone, pageState, score};
})();
