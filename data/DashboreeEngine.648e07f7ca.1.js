
// ENGINE START
(function(root){
'use strict';
const VERSION = 'db-r0a', DT = 1 / 60;
const mix = h => { h = (h ^ 0x9E3779B9) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B); h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35); return (h ^ (h >>> 16)) >>> 0; };   /* small seeds (1, 2, 3 …) → well spread starts */
const rng = seed => { let s = mix(seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const shuffle = (a, R) => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* 🎚️ 6 levels — bots: think = seconds between choices · slip = chance of a silly pick · react = seconds before a bot "sees" a new danger */
const LEVELS = [
  {k: 'basic', name: 'Basic', emoji: '🌱', guided: true, ko: false, mult: 1, blurb: 'Slow stations · nobody is out', bot: {think: 1.05, slip: 0.34, react: 0.75}},
  {k: 'junior', name: 'Junior', emoji: '🐣', ko: false, mult: 1, blurb: 'A bit faster', bot: {think: 0.9, slip: 0.26, react: 0.6}},
  {k: 'inter', name: 'Intermediate', emoji: '🔦', ko: false, mult: 1, blurb: 'Smarter bots · back-to-start traps', bot: {think: 0.72, slip: 0.18, react: 0.48}},
  {k: 'hard', name: 'Hard', emoji: '⚡', ko: true, mult: 1, blurb: 'Faster · longer bridges', bot: {think: 0.58, slip: 0.12, react: 0.38}},
  {k: 'extreme', name: 'Extreme', emoji: '🌋', ko: true, mult: 1, blurb: 'Fast · more traps', bot: {think: 0.46, slip: 0.07, react: 0.3}},
  {k: 'hardcore', name: 'Hardcore', emoji: '💀', ko: true, hardcore: true, mult: 3, blurb: 'One hit = out · points ×3', bot: {think: 0.38, slip: 0.04, react: 0.24}}];

/* 🏝️ 8 island types (each its own feeling: sky · light · ground · props · music) — R0a builds 🏖️ + 🌋, R0b the rest */
const ISLANDS = {
  beach:   {icon: '🏖️', name: 'Sunny Beach',   r0a: true, mood: 'ukulele + gulls',  sky: ['#6FC8F2', '#A8E1FA', '#FFF2D2'], sun: '#FFF1DA', fits: ['tiles', 'dash', 'stairs']},
  jungle:  {icon: '🌴', name: 'Jungle Falls',  r0a: true, mood: 'drums + birds',    sky: ['#7CCBB0', '#B9E6C9', '#EAF7DE'], sun: '#F2FFE6', fits: ['dodge', 'maze', 'peg']},
  volcano: {icon: '🌋', name: 'Volcano Ridge', r0a: true, mood: 'bongo + smoke',    sky: ['#F79A5C', '#FFC58A', '#FFE7C6'], sun: '#FFD9B0', fits: ['lava', 'rain']},
  snow:    {icon: '❄️', name: 'Snow Cap',      mood: 'sleigh bells',     sky: ['#9FD3F5', '#D4ECFB', '#F5FBFF'], sun: '#F2F8FF', fits: ['rain', 'stairs']},
  candy:   {icon: '🍭', name: 'Candy Cove',    mood: 'xylophone',        sky: ['#F7A8D4', '#FFD3EA', '#FFF3FA'], sun: '#FFF0F8', fits: ['spot', 'beat']},
  ship:    {icon: '🏴‍☠️', name: 'Shipwreck Bay', mood: 'accordion',     sky: ['#7FB3D6', '#BFDCEB', '#F1E9D8'], sun: '#FFF4E0', fits: ['road', 'tower']},
  lantern: {icon: '🌙', name: 'Lantern Lagoon', mood: 'night + fireflies', sky: ['#24305E', '#3E4C87', '#7C6AA8'], sun: '#C9D4FF', fits: ['beat', 'target']},
  sky:     {icon: '☁️', name: 'Sky Isles',     mood: 'wind chimes',      sky: ['#8FD0FF', '#CFEBFF', '#FFFFFF'], sun: '#FFFFFF', fits: ['gravity', 'target']}};
const LINKS = {rope: {icon: '🌉', name: 'Rope bridge', r0a: true}, boat: {icon: '⛵', name: 'Little boat'}, zip: {icon: '🪂', name: 'Zipline'},
  turtle: {icon: '🐢', name: 'Turtle ride'}, balloon: {icon: '🎈', name: 'Balloon'}, pads: {icon: '🌀', name: 'Bounce pads'}};

/* 🏁 the 14 stations (cards) — `r0a` = playable now; the rest arrive R0b → R3 */
const STATIONS = {
  rain:    {n: 1,  icon: '🌧️', name: 'Rain Run',      goal: 'Dodge the rain!',    view: 'behind-high', r0a: true},
  lava:    {n: 2,  icon: '🌋', name: 'Floor Is Lava', goal: 'Stay on safe tiles!', view: 'behind-high'},
  dash:    {n: 3,  icon: '🏃', name: 'Dash & Jump',   goal: 'Run and jump!',      view: 'side'},
  stairs:  {n: 4,  icon: '🪜', name: 'Trick Stairs',  goal: 'Climb up!',          view: 'side'},
  maze:    {n: 5,  icon: '🧭', name: 'Chase Maze',    goal: 'Find the flag!',     view: 'top'},
  road:    {n: 6,  icon: '🐸', name: 'Road Rush',     goal: 'Cross safely!',      view: 'behind-high'},
  beat:    {n: 7,  icon: '🎵', name: 'Beat Hop',      goal: 'Hop on the beat!',   view: 'behind-high'},
  tower:   {n: 8,  icon: '📦', name: 'Team Tower',    goal: 'Build together!',    view: 'behind-high'},
  spot:    {n: 9,  icon: '🔢', name: 'Spot Swap',     goal: 'Find your number!',  view: 'top'},
  peg:     {n: 10, icon: '🧗', name: 'Peg Wall',      goal: 'Throw and climb!',   view: 'side'},
  gravity: {n: 11, icon: '🌀', name: 'Gravity Drop',  goal: 'Stand on the arrow!', view: 'behind-high'},
  target:  {n: 12, icon: '🎯', name: 'Target Dash',   goal: 'Hit 3 targets!',     view: 'chase'},
  tiles:   {n: 13, icon: '🫧', name: 'Trick Tiles',   goal: 'Find the real tiles!', view: 'behind-high', r0a: true},
  dodge:   {n: 14, icon: '🤾', name: 'Dodge Ball',    goal: 'Throw and dodge!',   view: 'behind-high', r0a: true}};   /* 🤾 NEW (Aowu 16:02): out players keep throwing from the jail */
const R0A = ['tiles', 'rain', 'dodge'];
const PLACE_PTS = [10, 7, 5, 3, 2, 1, 1, 1];
const ST = {};
function station(key, def){ ST[key] = def; return def; }

/* 🎲 plan a run: islands chain (no type twice in a row, never the last chain) + each station on the island it fits */
function plan(seed, o){ o = o || {}; const R = rng((seed ^ 0x9E3779B9) >>> 0), keys = (o.stations || R0A).slice();
  const order = shuffle(keys, R);
  let chain = o.chain ? o.chain.slice() : null;
  if(!chain){ const pool = Object.keys(ISLANDS).filter(k => o.all || ISLANDS[k].r0a), n = clamp(Math.ceil(order.length / 2), Math.min(3, pool.length), Math.min(5, pool.length));
    for(let tries = 0; tries < 20; tries++){ chain = []; while(chain.length < n){ const k = pool[Math.floor(R() * pool.length)]; if(chain[chain.length - 1] !== k && (pool.length < n || !chain.includes(k))) chain.push(k); }
      if(chain.join('>') !== o.last) break; } }
  /* stations spread along the chain in the shuffled order */
  const left = order.slice(), out = order.map((_, k) => { const isl = Math.min(chain.length - 1, Math.floor(k * chain.length / order.length)), fits = ISLANDS[chain[isl]].fits || [];
    let j = left.findIndex(st => fits.includes(st)); if(j < 0) j = 0; return {st: left.splice(j, 1)[0], isl}; });   /* each spot takes a station that fits its island (🌋 → 🌧️ · 🏖️ → 🫧), else the next in the shuffle */
  const links = chain.slice(1).map(() => o.all ? Object.keys(LINKS)[Math.floor(R() * 6)] : 'rope');
  return {chain, order: out, links}; }

/* 🎉 the run: who runs, which station is next, the party points */
function newRun(o){ const seed = (o.seed >>> 0) || 1, P = plan(seed, {stations: o.stations, chain: o.chain, last: o.last}), n = o.runners.length;
  return {v: VERSION, seed, lvl: o.lvl || 0, L: LEVELS[o.lvl || 0], runners: o.runners.map((r, i) => Object.assign({i}, r)), plan: P, k: 0,
    pts: Array(n).fill(0), won: Array(n).fill(0), falls: Array(n).fill(0), perfect: Array(n).fill(0), places: [], done: false}; }
function stationCfg(run){ const o = run.plan.order[run.k]; return {seed: (run.seed * 31 + run.k * 977 + 13) >>> 0, lvl: run.lvl, n: run.runners.length, bots: run.runners.map(r => !!r.bot), st: o.st, isl: run.plan.chain[o.isl]}; }
function placeList(places){ const at = []; let p = 0; places.forEach(g => { g.forEach(i => { at[i] = p; }); p += g.length; }); return at; }
function addResult(run, res){ const at = placeList(res.places);
  at.forEach((p, i) => { run.pts[i] += Math.round((PLACE_PTS[p] || 0) * (run.L.mult || 1)); if(p === 0) run.won[i]++; });
  (res.falls || []).forEach((f, i) => { run.falls[i] += f || 0; }); (res.perfect || []).forEach((b, i) => { if(b) run.perfect[i]++; });
  run.places.push(at); run.k++; if(run.k >= run.plan.order.length) run.done = true; return at; }
function standings(run){ const n = run.runners.length, rows = [];
  for(let i = 0; i < n; i++) rows.push({i, pts: run.pts[i], won: run.won[i], falls: run.falls[i], perfect: run.perfect[i]});
  rows.sort((a, b) => b.pts - a.pts || b.won - a.won || a.falls - b.falls || a.i - b.i);
  rows.forEach((r, k) => { const p = rows[k - 1]; r.place = p && p.pts === r.pts && p.won === r.won && p.falls === r.falls ? p.place : k; }); return rows; }
function stars(run, i){ const s = standings(run).find(r => r.i === i); if(!s || !run.done) return 0; return s.place === 0 && run.perfect[i] > 0 ? 3 : s.place <= 1 ? 2 : 1; }

/* ⏱️ a station at a fixed 60 Hz — the station's own tick + every bot */
function tick(S, dt){ const D = ST[S.key]; if(S.over) return; D.tick(S, dt); S.bots.forEach((b, i) => { if(b) D.bot(S, i, dt); }); if(D.done(S)){ S.over = true; S.events.push({type: 'over', t: S.t}); } }
function step(S, dt){ S.acc = (S.acc || 0) + dt; let n = 0; while(S.acc >= DT && n < 12){ tick(S, DT); S.acc -= DT; n++; } if(n >= 12) S.acc = 0; }
function events(S){ const e = S.events; S.events = []; return e; }
function setup(cfg){ const S = ST[cfg.st].setup(cfg); S.key = cfg.st; S.bots = cfg.bots.slice(); S.events = S.events || []; S.acc = 0; S.over = false; return S; }
/* 🤖 a whole station played by bots + the careful auto-player (tests + balance) */
function simulate(cfg, auto){ const S = setup(cfg), D = ST[cfg.st]; let guard = 0;
  while(!S.over && guard++ < 60 * 400){ S.bots.forEach((b, i) => { if(!b && auto !== false && D.auto) D.auto(S, i); }); tick(S, DT); S.events = []; } return S; }

root.DBE = {VERSION, DT, rng, shuffle, clamp, LEVELS, ISLANDS, LINKS, STATIONS, R0A, PLACE_PTS, ST, station, plan, newRun, stationCfg, addResult, placeList, standings, stars, tick, step, events, setup, simulate};
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
