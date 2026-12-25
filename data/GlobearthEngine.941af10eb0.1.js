
(function(){
'use strict';
const VERSION = 'ge-r1', D = Math.PI / 180;
const LEVELS = [{k: 'basic', name: 'Basic', em: '🌱'}, {k: 'junior', name: 'Junior', em: '🐣'}, {k: 'intermediate', name: 'Intermediate', em: '🔦'}, {k: 'hard', name: 'Hard', em: '⚡'}, {k: 'extreme', name: 'Extreme', em: '🌋'}, {k: 'hardcore', name: 'Hardcore', em: '💀'}];
const metres = g => g >= 128 ? (g - 128) / 127 * 6400 : -(127 - g) / 127 * 8000;
function km(a, b, c, d){ const p = a * D, q = c * D, s = Math.sin((q - p) / 2), t = Math.sin((d - b) * D / 2), h = Math.min(1, Math.max(0, s * s + Math.cos(p) * Math.cos(q) * t * t)); return 2 * 6371 * Math.asin(Math.sqrt(h)); }
const temp = (lat, elev) => 27 - 0.0074 * lat * lat - Math.max(0, elev) * 0.0065;
function biome(lat, elev, rain){ const t = temp(lat, elev), A = Math.abs(lat), dry = A <= 40 ? 0.2 : A >= 60 ? 0.12 : 0.2 - 0.08 * (A - 40) / 20;
  if(t < -14) return 'ice'; if(t < -6) return 'tundra';
  if(t >= 15) return rain >= 0.66 ? 'rainforest' : rain >= 0.3 ? 'savanna' : rain >= 0.2 ? 'grassland' : 'desert';
  if(t >= 4) return rain >= 0.36 ? 'temperate_forest' : rain >= 0.15 ? 'grassland' : 'desert';
  return rain < dry ? 'desert' : 'cold_forest'; }
const rank = k => LEVELS.findIndex(l => l.k === k);
const atLevel = (places, level, mode) => { const r = typeof level === 'number' ? level : rank(level); return places.filter(p => rank(p.level) <= r && (!mode || p.modes.includes(mode))); };
/* ================= 🎮 ge-r1: the globe hunts + quests (B1) ================= */
const wrap = x => ((x + 180) % 360 + 360) % 360 - 180;
function rng(seed){ let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function pick(list, n, rand){ const a = list.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, n); }
/* a piece = [lat, lon, lat, lon …]; the shapes never cross 180° in one piece, so a plain even–odd test is right */
function inside(f, lat, lon){ let hit = false; for(let i = 0, j = f.length - 2; i < f.length; j = i, i += 2){ const a = f[i], b = f[j]; if((a > lat) !== (b > lat) && lon < (f[j + 1] - f[i + 1]) * (lat - a) / (b - a) + f[i + 1]) hit = !hit; } return hit; }
/* km from a spot to a stretch of coast / river: flat maths around the spot itself (true for the short distances that decide right or wrong) */
function segKm(lat, lon, a, b, c, d){ const k = Math.cos(lat * D), x1 = wrap(b - lon) * k, y1 = a - lat, dx = wrap(d - b) * k, dy = c - a, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / L)) : 0;
  return km(lat, lon, a + (c - a) * t, b + wrap(d - b) * t); }
function shapeKm(shape, f, lat, lon){ if(f.length === 2) return km(lat, lon, f[0], f[1]); if(shape === 'poly' && inside(f, lat, lon)) return 0;
  let m = 1e9; const n = f.length, last = shape === 'poly' ? n : n - 2; for(let i = 0; i < last; i += 2){ const j = (i + 2) % n; m = Math.min(m, segKm(lat, lon, f[i], f[i + 1], f[j], f[j + 1])); } return m; }
function nearest(type, lat, lon, only){ let best = {i: -1, km: 1e9}; type.items.forEach((it, i) => { if(only && it[0] !== only) return; for(const f of it[2]){ const d = shapeKm(type.shape, f, lat, lon); if(d < best.km - (it[0] ? 0 : 1) || (d === best.km && it[0] && !type.items[best.i][0])) best = {i, km: d}; } }); return best; }
/* how far off a finger may land (km): a phone finger covers ≈ 700 km on the whole globe, less once you zoom in */
const TOL = [600, 400, 300, 200, 150, 150], SMALL = 200, lvOf = l => Math.max(0, Math.min(5, typeof l === 'number' ? l : rank(l)));
function spot(type, lat, lon, level, m, only){ const n = nearest(type, lat, lon, only), tol = TOL[lvOf(level)] + (type.shape === 'pt' || type.k === 'canyon' || type.k === 'isthmus' || type.k === 'strait' ? SMALL : 0);
  let ok = n.i >= 0 && n.km <= tol; if(ok && type.k === 'ocean' && !(m < 0)) ok = false;   /* an ocean is water: the shore does not count */ return {ok, km: n.km, item: n.i >= 0 ? type.items[n.i] : null}; }
/* 🏆 how big a place is: anywhere on the Sahara IS the Sahara */
const SIZE = {sahara: 1800, antarctica: 2200, amazon: 1000, greenland: 700, tibet: 900, congo: 700, borneo: 450, taiga: 2400, tundra: 900, great_plains: 800, gobi: 700, gbr: 800, atacama: 500, serengeti: 250, hawaii: 400, philippines: 500, arabia: 900, himalaya: 900, mariana: 700, deccan: 600, fjord: 500, alps: 350, caspian: 450, superior: 200, namib: 450, pantanal: 200, madagascar: 600, vostok: 300, okavango: 100, sundarbans: 100, khao_yai: 60, uyuni: 60, ha_long: 60, tonle_sap: 60, toba: 40, maracaibo: 80};
const HUNT = [1200, 800, 500, 350, 250, 250];
function hunt(p, lat, lon, level){ const d = Math.max(0, km(lat, lon, p.lat, p.lon) - (SIZE[p.id] || 0)), ok = d <= HUNT[lvOf(level)]; return {ok, km: d, heat: ok ? 4 : d < 2500 ? 3 : d < 4500 ? 2 : d < 8000 ? 1 : 0}; }
const points = (tries, d, found) => found ? Math.max(40, 120 - 20 * tries) : Math.max(0, Math.round(40 * (1 - d / 5000)));   /* first try 100 · a miss still earns a little for being close */
const stars = (misses, asked) => misses <= Math.max(1, asked * 0.2) ? 3 : misses <= Math.max(3, asked * 0.8) ? 2 : 1;
function arc(a, b, c, d, n){ const v = (la, lo) => [Math.cos(la * D) * Math.sin(lo * D), Math.sin(la * D), Math.cos(la * D) * Math.cos(lo * D)], A = v(a, b), B = v(c, d), w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), o = [];
  for(let i = 0; i <= n; i++){ const t = i / n; if(w < 1e-6 || Math.PI - w < 1e-6){ o.push([a + (c - a) * t, wrap(b + wrap(d - b) * t)]); continue; } const p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w), V = [0, 1, 2].map(k => p * A[k] + q * B[k]); o.push([Math.asin(Math.max(-1, Math.min(1, V[1]))) / D, Math.atan2(V[0], V[2]) / D]); } return o; }
function middle(item, line){   /* line = a river or a trench: always a spot ON it */  let f = item[2][0]; for(const g of item[2]) if(g.length > f.length) f = g; if(f.length === 2) return [f[0], f[1]]; let x = 0, y = 0, z = 0; const n = f.length / 2; for(let i = 0; i < f.length; i += 2){ const p = f[i] * D, l = f[i + 1] * D; x += Math.cos(p) * Math.cos(l); y += Math.cos(p) * Math.sin(l); z += Math.sin(p); }
  const c = [Math.atan2(z, Math.hypot(x, y)) / D, Math.atan2(y, x) / D]; let b = [f[0], f[1]], m = 1e9; if(!line && inside(f, c[0], c[1])) return c; for(let i = 0; i < f.length; i += 2){ const d = km(c[0], c[1], f[i], f[i + 1]); if(d < m){ m = d; b = [f[i], f[i + 1]]; } } return b; }
/* 🔥 a step may say min / max level (0 Basic …) */
const questSteps = (q, level) => { const l = lvOf(level); return q.steps.filter(s => (s.min == null || l >= s.min) && (s.max == null || l <= s.max)); };
const ASK = [5, 6, 8, 8, 8, 8];
function mix(own, old, n, rand){ const k = Math.max(n - old.length, Math.min(own.length, Math.ceil(n * 0.7))), a = pick(own, k, rand); return pick(a.concat(pick(old, n - a.length, rand)), n, rand); }
/* one round's questions: hunts = places with a clue, spotter = landform kinds; the newest kinds of that level come first so a level always feels new */
function roundOf(mode, level, data, rand){ const l = lvOf(level), n = ASK[l];
  if(mode === 'hunt'){ const all = atLevel(data.places, l, 'hunt').filter(p => data.clues[p.id]), top = Math.min(l, 4), own = all.filter(p => l > 4 ? rank(p.level) > 2 : rank(p.level) === top), old = all.filter(p => !own.includes(p)); return mix(own, old, n, rand).map(p => ({t: 'find', id: p.id})); }
  const all = data.types.filter(t => rank(t.level) <= l), own = all.filter(t => rank(t.level) === l), old = all.filter(t => rank(t.level) < l); return mix(own, old, n, rand).map(t => ({t: 'spot', k: t.k})); }
/* ================= 🌟 ge-r12: the Daily place ================= */
/* bearing = the first direction of the shortest way (0 north, 90 east) · compass = 0 … 7 (north, north-east …) · dest = the spot km away in that direction */
const bearing = (a, b, c, d) => { const p = a * D, q = c * D, l = (d - b) * D; return (Math.atan2(Math.sin(l) * Math.cos(q), Math.cos(p) * Math.sin(q) - Math.sin(p) * Math.cos(q) * Math.cos(l)) / D + 360) % 360; };
const compass = b => Math.round(((b % 360 + 360) % 360) / 45) % 8;
function dest(la, lo, b, k){ const w = k / 6371, p = la * D, t = b * D, q = Math.asin(Math.sin(p) * Math.cos(w) + Math.cos(p) * Math.sin(w) * Math.cos(t)); return [q / D, wrap(lo + Math.atan2(Math.sin(t) * Math.sin(w) * Math.cos(p), Math.cos(w) - Math.sin(p) * Math.sin(q)) / D)]; }
/* one place a day, the same on every phone: every place comes once before any comes again, and none comes back within 20 days. Left out: things that are no single spot on the globe */
const NO_DAILY = ['monsoon', 'current', 'quake', 'fault', 'sky', 'tide'], GAP = 20;
const dayNum = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s || '')); return m ? Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(2026, 0, 1)) / 864e5) : 0; };
function daily(day, places, clues){ const L = places.filter(p => clues[p.id] && !NO_DAILY.includes(p.type)).map(p => p.id).sort(), N = L.length, n = Math.max(0, dayNum(day)), c = Math.floor(n / N); let last = [], o = [];
  for(let i = 0; i <= c; i++){ const raw = pick(L, N, rng(9973 * (i + 1))); for(let k = 0; k < 5; k++) raw.push(raw.shift()); o = raw.filter(x => !last.includes(x)).concat(raw.filter(x => last.includes(x))); last = o.slice(-GAP); } return o[n % N]; }
window.GlobearthEngine = {bearing, compass, dest, dayNum, daily, VERSION, LEVELS, metres, km, temp, biome, atLevel, rng, pick, inside, shapeKm, nearest, spot, hunt, points, stars, arc, middle, questSteps, roundOf, ASK, SIZE, TOL, HUNT, wrap};
})();
