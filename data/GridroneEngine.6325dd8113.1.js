
(function(){
const LEVELS = [
  {id: 'basic',    icon: '🌱', name: 'Basic',    grid: 'letters', movers: 2, speed: 0.6, helpers: 'all'},
  {id: 'easy',     icon: '🌿', name: 'Easy',     grid: 'steps',   step: 10, movers: 3, speed: 0.7, helpers: 'band'},
  {id: 'medium',   icon: '⭐', name: 'Medium',   grid: 'deg',     step: 10, movers: 5, speed: 1,   helpers: 'lock'},
  {id: 'hard',     icon: '🔥', name: 'Hard',     grid: 'deg',     step: 5,  movers: 6, speed: 1.2, helpers: 'none', clouds: true, clock: 180, sos: true},
  {id: 'hardcore', icon: '💀', name: 'Hardcore', grid: 'deg',     step: 1,  movers: 8, speed: 1.6, helpers: 'none', clouds: true, clock: 240, sos: true, decoys: 2, ahead: 2, slack: 0.5}];
const ROWS = 'ABCDEF';
/* a play box = the part of the chart a level uses: {lat0 (south edge), lat1 (north edge), lon0 (west edge), lon1 (east edge)} — lon1 may pass 180 (the chart wraps) */
const BOX = {lat0: 0, lat1: 60, lon0: 0, lon1: 60};
const r1 = v => Math.round(v * 1e6) / 1e6;
function wrapLon(lon){ let x = ((lon + 180) % 360 + 360) % 360 - 180; if(x === -180) x = 180; return r1(x); }
function clampLat(lat){ return Math.max(-90, Math.min(90, lat)); }
function lonDiff(a, b){ return wrapLon(b - a); }   /* + = b lies East of a (the short way round) */
function inBox(box, lat, lon){ return lat >= box.lat0 && lat <= box.lat1 && lonDiff(box.lon0, lon) >= 0 && lonDiff(box.lon0, lon) <= box.lon1 - box.lon0; }
function fmtLat(lat){ const v = Math.abs(r1(lat)); return v === 0 ? '0°' : v + '° ' + (lat > 0 ? 'N' : 'S'); }
function fmtLon(lon){ lon = wrapLon(lon); const v = Math.abs(lon); return v === 0 || v === 180 ? v + '°' : v + '° ' + (lon > 0 ? 'E' : 'W'); }
function fmtCoord(lat, lon){ return fmtLat(lat) + ' · ' + fmtLon(lon); }
function snap(v, step){ return r1(Math.round(v / step) * step); }

function gridFor(level, box){ const L = typeof level === 'number' ? LEVELS[level] : level; box = Object.assign({}, BOX, box || {});
  if(L.grid === 'letters') return {kind: 'letters', box, rows: 6, cols: 6, dLat: (box.lat1 - box.lat0) / 6, dLon: (box.lon1 - box.lon0) / 6};
  if(L.grid === 'steps') return {kind: 'steps', box, step: L.step || 10};
  return {kind: 'deg', box, step: L.step || 10}; }
/* the call a kid makes for a spot: letters → {a: 'B', b: 4}; steps → {a: 3 (N +, S −), b: 2 (E +, W −)}; deg → {a: 30 (lat, N +), b: -40 (lon, E +)} */
function cellOf(grid, lat, lon){
  if(grid.kind === 'letters'){ const B = grid.box, x = lonDiff(B.lon0, lon);
    const row = Math.max(0, Math.min(5, Math.floor((B.lat1 - lat) / grid.dLat))), col = Math.max(0, Math.min(5, Math.floor(x / grid.dLon)));
    return {a: ROWS[row], b: col + 1, label: ROWS[row] + ' ' + (col + 1)}; }
  if(grid.kind === 'steps'){ const a = Math.round(lat / grid.step), b = Math.round(wrapLon(Math.round(wrapLon(lon) / grid.step) * grid.step) / grid.step);   /* 18 W = 18 E on the date line */
    return {a, b, label: Math.abs(a) + (a ? (a > 0 ? ' N' : ' S') : '') + ' · ' + Math.abs(b) + (b ? (b > 0 ? ' E' : ' W') : '')}; }
  const a = snap(clampLat(lat), grid.step), b = wrapLon(snap(wrapLon(lon), grid.step)); return {a, b, label: fmtCoord(a, b)}; }
function centerOf(grid, call){
  if(grid.kind === 'letters'){ const B = grid.box, row = ROWS.indexOf(call.a), col = call.b - 1;
    return {lat: r1(B.lat1 - (row + 0.5) * grid.dLat), lon: wrapLon(B.lon0 + (col + 0.5) * grid.dLon)}; }
  if(grid.kind === 'steps') return {lat: r1(call.a * grid.step), lon: wrapLon(call.b * grid.step)};
  return {lat: r1(call.a), lon: wrapLon(call.b)}; }
function sameCall(x, y){ return !!x && !!y && x.a === y.a && x.b === y.b; }   /* calls from cellOf are already wrapped (180° E = 180° W) */
/* the right call = the cell the mover is in; a wrong half gets a hint (higher / lower · east / west), the right half none — never a shame */
/* ┄ gd-pad3 fair middle (Aowu 2026-12-12 16:02): a mover sitting on the halfway dash (within MID × step of it) is right for BOTH lines (🌿 ⭐ 🔥, steps ≥ 5) */
const MID = 0.08;
function midPair(v, st){ const f = v / st, lo = Math.floor(f); return Math.abs(f - lo - 0.5) <= MID ? [lo, lo + 1] : null; }
function check(grid, truth, call){ const want = cellOf(grid, truth.lat, truth.lon), hint = {lat: null, lon: null};
  let latOk = call.a === want.a, lonOk = grid.kind === 'deg' ? wrapLon(call.b) === want.b : call.b === want.b;
  if(grid.kind !== 'letters' && grid.step >= 5){ const st = grid.step, u = grid.kind === 'steps' ? 1 : st, ml = midPair(clampLat(truth.lat), st), mo = midPair(wrapLon(truth.lon), st);
    if(!latOk && ml && ml.some(k => r1(k * u) === call.a)) latOk = true;
    if(!lonOk && mo && mo.some(k => (grid.kind === 'deg' ? wrapLon(k * st) === wrapLon(call.b) : Math.round(wrapLon(k * st) / st) === call.b))) lonOk = true; }
  if(grid.kind === 'letters'){ if(!latOk) hint.lat = ROWS.indexOf(call.a) > ROWS.indexOf(want.a) ? 'higher' : 'lower';   /* row A is at the top → a later letter = too far South */
    if(!lonOk) hint.lon = call.b < want.b ? 'east' : 'west'; }
  else { const u = grid.kind === 'steps' ? grid.step : 1;
    if(!latOk) hint.lat = call.a < want.a ? 'higher' : 'lower';
    if(!lonOk) hint.lon = lonDiff(call.b * u, want.b * u) > 0 ? 'east' : 'west'; }
  return {ok: latOk && lonOk, latOk, lonOk, hint, want}; }

/* 🎲 one seeded random (same seed = same map, same movers) */
function rng(seed){ let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }
/* 🐋 movers — each moves its own way, always inside the box (a small margin so the grid square is never on an edge) */
const MOVERS = {
  whale: {icon: '🐋', name: 'whale family', sea: true, speed: 1.2, way: 'curve', who: 'The whale family', thanks: 'sings a thank-you song'},
  raft:  {icon: '🛶', name: 'drifting raft', sea: true, speed: 0.9, way: 'drift', who: 'The raft kids', thanks: 'wave their paddles'},
  goat:  {icon: '🐐', name: 'goat herd', sea: false, speed: 0.7, way: 'walk', who: 'The goat farmer', thanks: 'waves his hat'},
  turtle:{icon: '🐢', name: 'turtle', sea: true, speed: 0.5, way: 'line', who: 'Mama turtle', thanks: 'blinks slowly'},
  boat:  {icon: '⛵', name: 'fishing boat', sea: true, speed: 1.4, way: 'curve', who: 'The fisher', thanks: 'rings the boat bell'},
  kite:  {icon: '🪁', name: 'lost kite', sea: false, speed: 1.6, way: 'drift', who: 'A little boy', thanks: 'jumps for joy'},
  /* gd-r2: the full set (pitch §5) */
  sandbar: {icon: '🏝️', name: 'shifting sand bar', sea: true, speed: 0.35, way: 'line', who: 'The ship captains', thanks: 'toot their horns'},
  bird:  {icon: '🐦', name: 'Snatch the bird', sea: false, speed: 1.3, way: 'hop', who: 'Snatch', thanks: 'drops a shiny button for you'},
  flamingo: {icon: '🦩', name: 'flamingo flock', sea: true, speed: 0.8, way: 'curve', who: 'The flamingo flock', thanks: 'all stand on one leg'},
  /* 🌍 gd-r4a Real World movers — true animals + boats of Home Waters (they walk / swim a real path: lane = {path: [[lat, lon] …]}) */
  elephant: {icon: '🐘', name: 'elephant herd', sea: false, speed: 0.5, way: 'walk', who: 'The elephant herd', thanks: 'trumpets a big hello'},
  geese: {icon: '🪿', name: 'bar-headed geese', sea: false, speed: 1.3, way: 'curve', who: 'The geese', thanks: 'honk all together'},
  dolphin: {icon: '🐬', name: 'Irrawaddy dolphins', sea: true, speed: 0.9, way: 'curve', who: 'The river dolphins', thanks: 'blow a bubble ring'},
  whaleshark: {icon: '🦈', name: 'whale shark', sea: true, speed: 0.6, way: 'curve', who: 'The gentle whale shark', thanks: 'opens its huge smile'},
  ship: {icon: '🚢', name: 'cargo ship', sea: true, speed: 0.9, way: 'line', who: 'The ship captain', thanks: 'toots the big horn'},
  /* 🧳 gd-r4b Avateer World movers — each island's friend on Grandma Noi's garden journey + Noi in her rowboat (lane = {path}, GridroneGarden) */
  pudding: {icon: '🐘', name: 'Pudding the elephant', sea: false, speed: 0.5, way: 'walk', who: 'Pudding', thanks: 'sprays a happy fountain'},
  petalfox: {icon: '🦊', name: 'Petalfox', sea: false, speed: 0.9, way: 'curve', who: 'Petalfox', thanks: 'shakes blossom off her tail'},
  scaraboo: {icon: '🪲', name: 'Scaraboo the beetle', sea: false, speed: 0.6, way: 'walk', who: 'Scaraboo', thanks: 'rolls you a tiny sand ball'},
  glowl: {icon: '🦉', name: 'Glowl the owl', sea: false, speed: 1.1, way: 'curve', who: 'Glowl', thanks: 'glows like a lantern'},
  magmole: {icon: '🦔', name: 'Magmole', sea: false, speed: 0.6, way: 'walk', who: 'Magmole', thanks: 'pops up out of the warm soil'},
  bubblefin: {icon: '🐟', name: 'Bubblefin', sea: true, speed: 1.0, way: 'curve', who: 'Bubblefin', thanks: 'blows a ring of bubbles'},
  rowboat: {icon: '🚣', name: "Grandma Noi's rowboat", sea: true, speed: 0.7, way: 'line', who: 'Grandma Noi', thanks: 'waves her straw hat'}};
/* 🌍 gd-r4a: walk a real path there and back (seeded start), a little sway (lane.sway scales it); 'walk' stops to eat now and then */
function pathMover(kind, M, R, B, o){ const P = B.path, seg = []; let L = 0; for(let i = 0; i < P.length - 1; i++){ const d = Math.hypot(P[i + 1][0] - P[i][0], lonDiff(P[i][1], P[i + 1][1])); seg.push(d); L += d; }
  const v = M.speed * (o.speed || 1) * 0.3, ph = R() * 2 * L, sw = (B.sway == null ? 1 : B.sway) * (0.12 + R() * 0.12), wp = R() * 6.283;
  function pos(t){ let x = ph + t * v; if(M.way === 'walk'){ const k = Math.floor(t / 5); x = ph + (k * 3.5 + Math.min(3.5, t - k * 5)) * v; }   /* walk 3.5 s, eat 1.5 s */
    x = ((x % (2 * L)) + 2 * L) % (2 * L); if(x > L) x = 2 * L - x;
    for(let i = 0; i < seg.length; i++){ if(x <= seg[i] || i === seg.length - 1){ const q = seg[i] ? Math.max(0, Math.min(1, x / seg[i])) : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * q, P[i][1] + lonDiff(P[i][1], P[i + 1][1]) * q]; } x -= seg[i]; }
    return P[0]; }
  function at(t){ const a = pos(t), b = pos(t + 0.3), w = Math.sin(t * 0.7 + wp) * sw; return {lat: r1(a[0] + w), lon: wrapLon(a[1] - w * 0.5), dir: Math.atan2(b[0] - a[0], lonDiff(a[1], b[1]) || 1e-6)}; }
  return {kind, icon: M.icon, name: M.name, who: M.who, thanks: M.thanks, sea: M.sea, at, path: P}; }
/* 💀 decoys = look-alikes that never move and leave no wake (a log like a raft, a rock like a whale's back) */
const DECOYS = {raft: {icon: '🛶', real: '🪵', name: 'a floating log'}, whale: {icon: '🐋', real: '🪨', name: "a rock (not a whale's back)"}};
function mover(kind, seed, box, o){ const M = MOVERS[kind] || MOVERS.raft, R = rng(seed), B = Object.assign({}, BOX, box || {}); o = o || {};
  if(B.path && B.path.length > 1) return pathMover(kind, M, R, B, o);   /* 🌍 gd-r4a: a real path (elephants stay on land, ships in the strait) */
  const m = Math.min(4, (B.lat1 - B.lat0) / 8), W = B.lon1 - B.lon0, H = B.lat1 - B.lat0;
  const cLat = B.lat0 + m + R() * (H - 2 * m), cLon = B.lon0 + m + R() * (W - 2 * m), ph = R() * Math.PI * 2, sp = M.speed * (o.speed || 1) * 0.05;
  const rx = Math.min(cLon - B.lon0 - m, B.lon0 + W - m - cLon), ry = Math.min(cLat - B.lat0 - m, B.lat1 - m - cLat);
  const ax = Math.max(0.5, rx * (0.4 + R() * 0.5)), ay = Math.max(0.5, ry * (0.4 + R() * 0.5));
  function at(t){ const a = ph + t * sp; let lat, lon;
    if(M.way === 'curve'){ lat = cLat + Math.sin(a) * ay; lon = cLon + Math.sin(a * 2) * ax; }
    else if(M.way === 'walk'){ const k = Math.floor(a / 1.3), f = Math.min(1, (a / 1.3 - k) * 2);   /* walk, stop to eat */ const p0 = pt(k), p1 = pt(k + 1); lat = p0[0] + (p1[0] - p0[0]) * f; lon = p0[1] + (p1[1] - p0[1]) * f; }
    else if(M.way === 'line'){ lat = cLat + Math.sin(a * 0.7) * ay; lon = cLon + Math.cos(a * 0.7) * ax * 0.3; }
    else if(M.way === 'hop'){ const q = hop(a); lat = q[0]; lon = q[1]; }
    else { lat = cLat + Math.sin(a * 0.9) * ay * 0.8 + Math.sin(a * 2.3) * ay * 0.2; lon = cLon + Math.cos(a * 0.6) * ax; }
    const t2 = at0(t + 0.05); return {lat: r1(lat), lon: wrapLon(lon), dir: Math.atan2(t2[0] - lat, lonDiff(lon, t2[1]) || 1e-6)}; }
  function at0(t){ const a = ph + t * sp; if(M.way === 'curve') return [cLat + Math.sin(a) * ay, cLon + Math.sin(a * 2) * ax];
    if(M.way === 'line') return [cLat + Math.sin(a * 0.7) * ay, cLon + Math.cos(a * 0.7) * ax * 0.3];
    if(M.way === 'hop') return hop(a);
    if(M.way === 'walk'){ const k = Math.floor(a / 1.3), f = Math.min(1, (a / 1.3 - k) * 2), p0 = pt(k), p1 = pt(k + 1); return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]; }
    return [cLat + Math.sin(a * 0.9) * ay * 0.8 + Math.sin(a * 2.3) * ay * 0.2, cLon + Math.cos(a * 0.6) * ax]; }
  function hop(a){ const k = Math.floor(a / 1.1), f = Math.max(0, Math.min(1, (a / 1.1 - k - 0.7) / 0.3)), p0 = pt(k), p1 = pt(k + 1);   /* sit 70 % of the time, then a quick hop */
    return [p0[0] + (p1[0] - p0[0]) * f, p0[1] + (p1[1] - p0[1]) * f]; }
  function pt(k){ const r = rng(seed * 31 + k * 7 + 1000); return [cLat + (r() * 2 - 1) * ay, cLon + (r() * 2 - 1) * ax]; }
  return {kind, icon: M.icon, name: M.name, who: M.who, thanks: M.thanks, sea: M.sea, at}; }
/* 💀 decoys: look-alikes placed in OTHER cells only */
function decoys(grid, truth, n, seed){ const R = rng(seed), want = cellOf(grid, truth.lat, truth.lon), B = grid.box, out = []; let guard = 0;
  while(out.length < n && guard++ < 500){ const lat = B.lat0 + 1 + R() * (B.lat1 - B.lat0 - 2), lon = wrapLon(B.lon0 + 1 + R() * (B.lon1 - B.lon0 - 2));
    if(!sameCall(cellOf(grid, lat, lon), want)) out.push({lat: r1(lat), lon}); }
  return out; }
/* 💀 wind: HQ looks `ahead` s after the call, a little window either side (slack) — the call is right when the mover is in that cell at any moment of the window */
function hitAt(grid, mv, call, t, o){ o = o || {}; const ahead = o.ahead || 0, slack = o.slack || 0, n = slack ? 5 : 1;
  for(let i = 0; i < n; i++){ const tt = t + ahead + (n > 1 ? -slack + 2 * slack * i / (n - 1) : 0), p = mv.at(tt); if(check(grid, p, call).ok) return {ok: true, at: p, t: tt}; }
  return {ok: false, at: mv.at(t + ahead), t: t + ahead}; }
/* ☁️ clouds (🔥 💀): soft puffs drift West → East across the box and wrap; a mover under one is hidden (can't lock on) */
function clouds(seed, box, n){ const R = rng(seed), B = Object.assign({}, BOX, box || {}), W = B.lon1 - B.lon0, H = B.lat1 - B.lat0, list = [];
  for(let i = 0; i < n; i++) list.push({lat: B.lat0 + H * (0.15 + 0.7 * R()), x0: R() * (W + 16), r: 3.2 + R() * 2.6, v: 0.5 + R() * 0.6});
  return {at(t){ return list.map(c => ({lat: c.lat, lon: r1(B.lon0 - 8 + ((c.x0 + t * c.v) % (W + 16))), r: c.r})); }}; }
function hidden(cl, lat, lon){ return cl.some(c => Math.hypot(lat - c.lat, lonDiff(c.lon, lon)) < c.r * 0.8); }
/* 🆘 SOS (🔥 💀 Scout Mission): a raft drifts toward the rocks — radio it before the clock runs out. secs = how long it has */
function sosSecs(level){ const L = typeof level === 'number' ? LEVELS[level] : level; return L && L.sos ? (L.step === 1 ? 45 : 35) : 0; }
/* ⏱ the sunset clock (🔥 💀): m:ss */
function clockText(secs){ secs = Math.max(0, Math.ceil(secs)); return Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0'); }

/* 🔗 Chain Hunt (pitch §2f · gd-r3a): X → note → the next X, or a 🔒 sealed note first ("go beat game Y", read from the shared Scores), last X = the chest.
   chain(seed, grid, n, games?, o?) — o = {from: {lat, lon} (the 🗼 Lighthouse), places: {game: {lat, lon}} (the game's island), seals: how many 🔒 (default 1 when games are given)}.
   Every X sits on its own cell inside the box, each next X is a short hop from the last (never on top of it), the red route never crosses itself,
   a 🔒 step sits on its game's island, never first or last. Same seed → same hunt. */
function cross(p1, p2, p3, p4){ const d = (a, b, c) => (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]);
  const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4); return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0)); }
function chain(seed, grid, n, games, o){ const B = grid.box; games = games || []; o = o || {};
  const W = B.lon1 - B.lon0, H = B.lat1 - B.lat0, lo = Math.min(W, H) * 0.18, hi = Math.max(W, H) * 0.55, places = o.places || {};
  const xy = p => [lonDiff(B.lon0, p.lon), p.lat], from = o.from || {lat: (B.lat0 + B.lat1) / 2, lon: wrapLon(B.lon0 + W / 2)}, home = cellOf(grid, from.lat, from.lon);
  const nSeal = games.length ? Math.max(0, Math.min(Math.ceil((n - 2) / 2), o.seals == null ? 1 : o.seals)) : 0;
  for(let tries = 0; tries < 60; tries++){ const R = rng(seed + tries * 7919), steps = [], used = [home], pts = [xy(from)], relax = tries > 40;
    const sealAt = []; const free = []; for(let i = 1; i < n - 1; i++) free.push(i);
    while(sealAt.length < nSeal && free.length){ const k = free.splice(Math.floor(R() * free.length), 1)[0]; if(!sealAt.some(x => Math.abs(x - k) < 2)) sealAt.push(k); }   /* never two 🔒 in a row */
    const pool = games.slice(); let ok = true;
    for(let i = 0; i < n && ok; i++){ let got = null;
      const fits = (c, at) => { if(used.some(u => sameCall(u, c)) || !inBox(B, at.lat, at.lon)) return false; const q = xy(at), last = pts[pts.length - 1], dd = Math.hypot(q[0] - last[0], q[1] - last[1]);
        if(!relax && (dd < lo || dd > hi)) return false; for(let j = 0; j < pts.length - 2; j++) if(cross(pts[j], pts[j + 1], last, q)) return false; return true; };
      if(sealAt.includes(i)){ for(let g = 0; g < pool.length * 3 && !got; g++){ const game = pool[Math.floor(R() * pool.length)], pl = places[game];
          const c = pl ? cellOf(grid, pl.lat, pl.lon) : cellOf(grid, B.lat0 + 2 + R() * (H - 4), wrapLon(B.lon0 + 2 + R() * (W - 4))), at = centerOf(grid, c);
          if(fits(c, at)){ got = {lat: at.lat, lon: at.lon, call: c, gate: {game}, chest: false}; pool.splice(pool.indexOf(game), 1); } }
        if(!got && !relax){ ok = false; break; } }
      for(let g = 0; g < 400 && !got; g++){ const c = cellOf(grid, B.lat0 + 1 + R() * (H - 2), wrapLon(B.lon0 + 1 + R() * (W - 2))), at = centerOf(grid, c);
        if(fits(c, at)) got = {lat: at.lat, lon: at.lon, call: c, gate: null, chest: false}; }
      if(!got){ ok = false; break; } steps.push(got); used.push(got.call); pts.push(xy(got)); }
    if(ok && steps.length === n){ steps[n - 1].chest = true; return steps; } }
  const R = rng(seed), steps = [], used = [home]; let guard = 0;   /* (never reached on a real chart — a last-resort plain chain) */
  while(steps.length < n && guard++ < 999){ const c = cellOf(grid, B.lat0 + 2 + R() * (H - 4), wrapLon(B.lon0 + 2 + R() * (W - 4))); if(used.some(u => sameCall(u, c))) continue; used.push(c); const at = centerOf(grid, c); steps.push({lat: at.lat, lon: at.lon, call: c, gate: null, chest: false}); }
  if(steps.length) steps[steps.length - 1].chest = true; return steps; }
/* 🛫 gd-r9c page hops (pitch gd-r9p §3 B, Aowu "Yes, start page hops"): a 🔥 / 💀 hunt on the 🌍 sheet runs over 2 / 3 chart pages, only ones whose lighthouse is lit.
   hopLegs(seed, lvl, n, from, lit) → 'home:3,storms:2' (which page holds how many notes; '' = no hop) · legsOf(route, n) → [{k, at, n}] | null · legAt(legs, i) · hopChain(seed, grid level, legs, page(k) → {box, hq}) = one chain() a page,
   the first note on a new page starts at ITS lighthouse · hopArc(a, b, n) = the shortest way over the curve of the Earth. */
function hopLegs(seed, lvl, n, from, lit){ const pool = (lit || []).filter((k, i, a) => k !== from && a.indexOf(k) === i), hops = Math.min(lvl >= 4 ? 2 : lvl === 3 ? 1 : 0, pool.length, Math.floor(n / 2) - 1); if(!(hops > 0)) return '';
  const R = rng(seed * 5 + 29), ks = [from]; for(let i = 0; i < hops; i++) ks.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
  const m = ks.length, b = Math.floor(n / m); return ks.map((k, i) => k + ':' + (b + (i < n - b * m ? 1 : 0))).join(','); }
function legsOf(route, n){ if(!route) return null; let at = 0; const L = String(route).split(',').map(s => { const q = s.split(':'), l = {k: q[0], at, n: Number(q[1]) || 0}; at += l.n; return l; }); return at === n && L.length > 1 && L.every(l => l.k && l.n > 0) ? L : null; }
function legAt(legs, i){ let r = legs[0]; legs.forEach(l => { if(i >= l.at) r = l; }); return r; }
function hopChain(seed, L, legs, page){ const out = []; legs.forEach((l, j) => { const P = page(l.k); chain(seed + j * 1009, gridFor(L, P.box), l.n, [], {from: P.hq}).forEach((s, i) => out.push(Object.assign(s, {chest: j === legs.length - 1 && i === l.n - 1, pg: l.k, hop: j > 0 && i === 0, from: i === 0 ? {lat: P.hq.lat, lon: P.hq.lon} : null}))); }); return out; }
function hopArc(a, b, n){ const v = p => toSphere(p.lat, p.lon, 1), A = v(a), B = v(b), w = gcd(a.lat, a.lon, b.lat, b.lon) * D2R, s = Math.sin(w), out = [];
  for(let i = 0; i <= n; i++){ const f = i / n, p = s < 1e-6 ? 1 - f : Math.sin((1 - f) * w) / s, q = s < 1e-6 ? f : Math.sin(f * w) / s, x = A.x * p + B.x * q, y = A.y * p + B.y * q, z = A.z * p + B.z * q; out.push({lat: Math.asin(Math.max(-1, Math.min(1, y))) / D2R, lon: Math.atan2(x, z) / D2R}); } return out; }
/* 🪜 the clue ladder (gd-r3a): 🌱 a square · 🌿 steps · ⭐ degrees · 🔥 a sum from your last X ("20° South, then 30° West") · 💀 half way between your last X and another spot.
   clueOf(level, step, prev) → {kind: 'call' | 'sum' | 'half', dLat, dLon (sum: + = North / East), other: {lat, lon} (half)} — the page words it. */
function clueOf(level, step, prev){ const L = typeof level === 'number' ? LEVELS[level] : level;
  if(!prev || L.grid !== 'deg' || L.step >= 10) return {kind: 'call'};
  const dLat = r1(step.lat - prev.lat), dLon = lonDiff(prev.lon, step.lon);
  if(L.step === 1){ const other = {lat: r1(2 * step.lat - prev.lat), lon: wrapLon(2 * step.lon - prev.lon)}; if(Math.abs(other.lat) <= 80 && (dLat || dLon)) return {kind: 'half', other, dLat, dLon}; }
  return {kind: 'sum', dLat, dLon}; }
function moveWords(d, pos, neg){ d = r1(d); return d ? Math.abs(d) + '° ' + (d > 0 ? pos : neg) : ''; }
/* 🌐 planet maths (§2e): the flat chart and the planet share lat / lon. lonRel = the longitude from the view's centre (so the seam stays behind the planet). */
const D2R = Math.PI / 180;
function toSphere(lat, lonRel, r){ const p = lat * D2R, l = lonRel * D2R; return {x: r * Math.cos(p) * Math.sin(l), y: r * Math.sin(p), z: r * Math.cos(p) * Math.cos(l)}; }
function toFlat(lat, lonRel, s, r){ return {x: lonRel * s, y: lat * s, z: r}; }
function morph(lat, lonRel, k, r, s){ const a = toFlat(lat, lonRel, s, r), b = toSphere(lat, lonRel, r), e = k < 0 ? 0 : k > 1 ? 1 : k;
  return {x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e}; }
/* 🧭 gd-r3b1 Expeditions (pitch gd-r3bp): Mira's 📔 Rover Logbook — places she found in her boat the Inkpot, washed off the chart by the storm.
   You radio the spot, the Avatar travels there by herself (rows the Inkpot on the sea, walks in boots on land), then you flag 🚩 orders (some places need the right order). */
const ORDERS = {look: {ic: '🔍', w: 'Look closer', flag: 'checks', act: 'look'}, door: {ic: '🚪', w: 'Open door', flag: 'diag', act: 'push'}, inside: {ic: '🔦', w: 'Go inside', flag: 'dot', act: 'torch'},
  dive: {ic: '🤿', w: 'Dive down', flag: 'wave', act: 'dive'}, pull: {ic: '🪝', w: 'Pull it up', flag: 'cross', act: 'pull'},
  climb: {ic: '🧗', w: 'Climb up', flag: 'half', act: 'climb'}, rope: {ic: '🪢', w: 'Rope down', flag: 'diag', act: 'pull'}, peek: {ic: '🔥', w: 'Peek in', flag: 'dot', act: 'look'},
  /* gd-r3b2: 🐋 the whale · 🪺 Snatch's nest · 🌴 the Trail X dig */
  follow: {ic: '🛶', w: 'Follow quietly', flag: 'wave', act: 'row'}, wave: {ic: '👋', w: 'Wave hello', flag: 'checks', act: 'wave'},
  give: {ic: '🎁', w: 'Give a button', flag: 'diag', act: 'give'}, ask: {ic: '🤝', w: 'Ask for the note', flag: 'half', act: 'look'},
  dig: {ic: '⛏️', w: 'Dig here', flag: 'cross', act: 'dig'}, photo: {ic: '📸', w: 'Photo for HQ', flag: 'dot', act: 'spot'},
  /* gd-r6b 🧭 Expedition rescues: the scout gets there herself, then Pip flags the rescue (acts throwRing · towRope · ropeDown = 📨 🎬 Motion, owed; the page falls back to spot) */
  ring: {ic: '🛟', w: 'Throw the ring', flag: 'checks', act: 'throwRing'}, tow: {ic: '🚣', w: 'Tow to shore', flag: 'wave', act: 'towRope'},
  aboard: {ic: '⛵', w: 'Help them aboard', flag: 'half', act: 'pull'}, cut: {ic: '✂️', w: 'Cut the net', flag: 'diag', act: 'pull'}, free: {ic: '🐢', w: 'Let it swim', flag: 'wave', act: 'wave'},
  call: {ic: '📣', w: 'Call out', flag: 'dot', act: 'wave'}, lead: {ic: '🤝', w: 'Lead them out', flag: 'half', act: 'pull'},
  plank: {ic: '🪵', w: 'Lay a plank', flag: 'checks', act: 'push'}, heave: {ic: '💪', w: 'Heave out', flag: 'cross', act: 'pull'},
  shine: {ic: '🔦', w: 'Shine the torch', flag: 'dot', act: 'torch'}, ropedown: {ic: '🪢', w: 'Rope down', flag: 'diag', act: 'ropeDown'}, pullup: {ic: '🙌', w: 'Pull them up', flag: 'cross', act: 'pull'},
  grab: {ic: '🪢', w: 'Catch the rope', flag: 'diag', act: 'pull'}, down: {ic: '🛬', w: 'Bring it down', flag: 'cross', act: 'pull'}};
/* 🧭 gd-r6b: the rescue orders by the call's look (2–3 each, every order its own flag) — orderTry('r:<look>', …) */
const RESCUE_GO = {tipped: ['ring', 'tow'], drift: ['ring', 'tow'], stalled: ['ring', 'tow'], stranded: ['wave', 'aboard'], net: ['cut', 'free'],
  cliff: ['climb', 'rope'], lost: ['call', 'lead'], fog: ['call', 'lead'], mud: ['plank', 'heave'], cave: ['shine', 'ropedown', 'pullup'],
  balloon: ['grab', 'down'], kite: ['grab', 'down'], tether: ['grab', 'down'], aurora: ['shine', 'lead']};
function rescueGo(E){ return (E && RESCUE_GO[E.look]) || (E && E.place === 'under' ? RESCUE_GO.cave : E && E.place === 'sky' ? RESCUE_GO.balloon : E && E.place === 'land' ? RESCUE_GO.lost : RESCUE_GO.tipped); }
/* ready = built (R3b-1: 🏛️ ruins + 🚢 wreck · R3b-2: 🌋 cone · 🐋 whale · 🪺 nest). isle = the island the place stands on (its own small rock on the 🎮 chart) · sea = out on open water */
const PLACES = {
  ruins: {icon: '🏛️', name: 'Old Ruins on Hook Rock', page: 3, lat: 10.8, lon: -10.2, isle: 'hook', sea: false, orders: ['look', 'door', 'inside'], ready: true},
  wreck: {icon: '🚢', name: 'The Saltbiscuit wreck', page: 7, lat: -13, lon: 4, isle: null, sea: true, orders: ['dive', 'pull'], ready: true},
  cone:  {icon: '🌋', name: 'Smoky Cone', page: 11, lat: 24, lon: -1, isle: 'cone', sea: false, orders: ['climb', 'rope', 'peek'], ready: true},
  /* gd-r3b2 🐋 a MOVING place: she spouts at one spot of her lane, dives, swims to the next (there and back). lat / lon = her first spot. */
  whale: {icon: '🐋', name: 'The whale and her calf', page: 15, lat: 7, lon: 3, isle: null, sea: true, moving: true, lane: {lat: 7, lon0: 3, step: 5, n: 5}, orders: ['follow', 'wave'], ready: true},
  nest:  {icon: '🪺', name: 'Snatch\'s nest', page: 19, lat: 17, lon: -21.5, isle: 'pp1', sea: false, orders: ['give', 'ask'], ready: true}};
/* 🌴 the Trail X dig (gd-r3b2): not a logbook page — at every Treasure Trail / Chain Hunt X the scout goes there and you flag ⛏️ Dig, 📸 Photo */
const XDIG = {icon: '🌴', name: 'Trail X', orders: ['dig', 'photo']};
/* 🐋 the whale's day: spout SURF s at a spot, dive + swim SWIM s to the next, there and back along her lane */
const WHALE = {surf: 5, swim: 4};
function swimSpots(P){ const L = P.lane, out = []; for(let k = 0; k < L.n; k++) out.push({k, lat: L.lat, lon: wrapLon(L.lon0 + k * L.step)}); return out; }
function whaleAt(P, t){ const S = swimSpots(P), n = S.length, per = WHALE.surf + WHALE.swim, legs = 2 * (n - 1), q = ((Math.max(0, t) / per) % legs + legs) % legs, j = Math.floor(q), f = (q - j) * per;
  const k = j < n - 1 ? j : legs - j, dir = j < n - 1 ? 1 : -1, to = k + dir, surf = f < WHALE.surf, e = surf ? 0 : (f - WHALE.surf) / WHALE.swim, a = S[k], b = S[to];
  return {k, to, dir, surf, e, lat: a.lat + (b.lat - a.lat) * e, lon: wrapLon(a.lon + lonDiff(a.lon, b.lon) * e)}; }
/* a call on the whale page: below 💀 her spout now (while she swims, where she is going counts too) · 💀 (ahead) only where she spouts NEXT */
function whaleHit(grid, P, call, t, ahead){ const w = whaleAt(P, t), S = swimSpots(P), ok = ahead ? [w.to] : w.surf ? [w.k] : [w.k, w.to];
  const k = ok.find(i => sameCall(cellOf(grid, S[i].lat, S[i].lon), call)); return {ok: k !== undefined, k: k !== undefined ? k : ok[ok.length - 1], spot: S[k !== undefined ? k : ok[ok.length - 1]], w}; }
const EXP_N = [2, 3, 3, 4, 4];   /* pages per level (pitch §4) — capped by the places that are ready */
function inPoly(P, la, lo){ let c = false; for(let i = 0, j = P.length - 1; i < P.length; j = i++){ const a = P[i], b = P[j]; if((a[0] > la) !== (b[0] > la) && lo < (b[1] - a[1]) * (la - a[0]) / (b[0] - a[0]) + a[1]) c = !c; } return c; }
function landTest(islands, shapeOf){ return (la, lo) => { for(const I of islands){ if(Math.abs(I.lat - la) > I.r * 2.2 || Math.abs(lonDiff(I.lon, lo)) > I.r * 3.5) continue; if(inPoly(shapeOf(I), la, I.lon + lonDiff(I.lon, lo))) return I; } return null; }; }
/* the way the Avatar goes: a straight line sampled every ¼°, each sample land or sea (the short way round the date line) */
function route(a, b, land, step){ step = step || 0.25; const dLo = lonDiff(a[1], b[1]), dLa = b[0] - a[0], d = Math.hypot(dLa, dLo), n = Math.max(2, Math.ceil(d / step)), out = [];
  for(let i = 0; i <= n; i++){ const la = r1(a[0] + dLa * i / n), lo = wrapLon(a[1] + dLo * i / n); out.push({lat: la, lon: lo, land: !!(land && land(la, lo)), d: r1(d * i / n)}); }
  return out; }
function legs(R){ const out = []; R.forEach((q, i) => { const L = out[out.length - 1]; if(!L || L.land !== q.land) out.push({land: q.land, from: i, to: i}); else L.to = i; }); return out; }
function swaps(R){ const out = []; for(let i = 1; i < R.length; i++) if(R[i].land !== R[i - 1].land) out.push({i, lat: R[i].lat, lon: R[i].lon, to: R[i].land ? 'land' : 'sea', d: R[i].d}); return out; }
function routeAt(R, p){ const D = R[R.length - 1].d * Math.max(0, Math.min(1, p)); let i = 1; while(i < R.length - 1 && R[i].d < D) i++; const a = R[i - 1], b = R[i], f = Math.max(0, Math.min(1, (D - a.d) / Math.max(1e-9, b.d - a.d)));
  return {lat: a.lat + (b.lat - a.lat) * f, lon: wrapLon(a.lon + lonDiff(a.lon, b.lon) * f), land: f < 0.5 ? a.land : b.land, dir: Math.sign(lonDiff(a.lon, b.lon)) || 1, i}; }
function expPages(seed, level){ const ids = Object.keys(PLACES).filter(k => PLACES[k].ready), R = rng(seed * 13 + 5); R(); R();
  for(let i = ids.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
  return ids.slice(0, Math.min(ids.length, EXP_N[Math.max(0, Math.min(4, level | 0))])); }
/* 🚩 a flagged order: the next one in the list works; any other is a funny bonk (never a fail) */
function orderTry(id, done, k){ const P = id === 'xdig' ? XDIG : /^r:/.test(id) ? (RESCUE_GO[id.slice(2)] ? {orders: RESCUE_GO[id.slice(2)]} : null) : PLACES[id];   /* 🧭 r:<look> = a rescue (gd-r6b) */ if(!P || !P.orders.includes(k)) return {ok: false, bad: true};
  const next = P.orders.find(x => !(done || []).includes(x)); if(!next) return {ok: false, end: true}; if(k !== next) return {ok: false, next, again: (done || []).includes(k)};
  const left = P.orders.filter(x => x !== k && !(done || []).includes(x)); return {ok: true, next: left[0] || null, end: !left.length}; }
/* 🛟 gd-r5a sea rescue events (pitch gd-r4ep §2–§5): Mira's lighthouse was a rescue station. 📻 PAN-PAN → find it → radio its spot → the rescue plays (3–5 beats) → a page of her 🛟 Rescue Log.
   RESCUE[sheet] = sea events {id, place, look 'tipped'|'drift'|'stranded'|'net'|'stalled', icon, ride [emoji], who, call (the tape line), by (who rescues), beats [[emoji, word] × 3–5], thanks}. Nobody is ever lost: the lifeboat always gets them. */
const RESCUE = {
  play: [
    {id: 'tipped', place: 'sea', look: 'tipped', icon: '⛵', ride: ['🧒', '👧'], who: 'two kids from the sailing club', call: 'A little sailboat tipped over! Two kids sit on it, waving.', by: '🚤 the lifeboat crew', beats: [['📻', 'call it in'], ['🚤', 'lifeboat'], ['🛟', 'throw the ring'], ['🧒', 'climb in'], ['👋', 'wave!']], thanks: 'The sailing kids wave from the lifeboat!'},
    {id: 'raft', place: 'sea', look: 'drift', icon: '🛶', ride: ['🧑', '🐕'], who: 'a boy and his dog on a raft', call: 'A raft is drifting out to sea — a boy and his dog!', by: '🚤 the lifeboat crew', beats: [['📻', 'call it in'], ['🚤', 'lifeboat'], ['🪢', 'tow rope'], ['🐕', 'the dog jumps first'], ['👋', 'wave!']], thanks: 'The dog licks the lifeboat captain!'},
    {id: 'isle', place: 'sea', look: 'stranded', icon: '🏝️', ride: ['🙋', '🐕'], who: 'a camper and her dog', call: 'Someone is stuck on a tiny island! SOS in the sand, smoke from a fire.', by: '🚁 the rescue helicopter', beats: [['📻', 'call it in'], ['🚁', 'helicopter'], ['🪜', 'rope ladder'], ['🤗', 'hug'], ['🔥', 'fire out']], thanks: 'The camper hugs her dog all the way home!'}],
  avateer: [
    {id: 'net', place: 'sea', look: 'net', icon: '🐟', ride: ['🐟'], who: 'Bubblefin', call: 'Bubblefin is tangled in an old fishing net!', by: '🚣 Grandma Noi', beats: [['📻', 'call it in'], ['🚣', 'Noi rows over'], ['✂️', 'snip the net'], ['🐟', 'swims free'], ['🫧', 'bubble ring!']], thanks: 'Bubblefin blows a ring of bubbles!'},
    {id: 'oar', place: 'sea', look: 'drift', icon: '🚣', ride: ['👵'], who: 'Grandma Noi (her rowboat lost an oar)', call: 'Grandma Noi dropped an oar! Her rowboat is drifting away.', by: '🐘 Pudding (swims a rope out)', beats: [['📻', 'call it in'], ['🐘', 'Pudding swims out'], ['🪢', 'tow rope'], ['🛶', 'back to the jetty'], ['👒', 'Noi waves her hat']], thanks: 'Noi gives Pudding a whole bunch of bananas!'},
    {id: 'kits', place: 'sea', look: 'stranded', icon: '🦊', ride: ['🦊', '🦊'], who: "Petalfox's two kits", call: "The tide came in! Petalfox's kits are stuck on a sandbar.", by: '🚣 Grandma Noi + 🦉 Glowl', beats: [['📻', 'call it in'], ['🦉', 'Glowl lights the way'], ['🚣', 'Noi rows over'], ['🦊', 'kits hop in'], ['🌸', 'blossom shake!']], thanks: 'Petalfox shakes blossom all over the boat!'}],
  real: [   /* 🌍 true kinds of sea rescue, gentle, no real disaster named (pick 3) */
    {id: 'engine', place: 'sea', look: 'stalled', icon: '🚤', ride: ['🧔', '👦'], who: 'a fisher and his son', call: "A fishing boat's engine stopped — it can't get home!", by: '🚤 the lifeboat crew', beats: [['📻', 'call it in'], ['🚤', 'lifeboat'], ['🪢', 'tow line'], ['⚓', 'back to the harbour'], ['👋', 'wave!']], thanks: 'The fisher shares his catch with the crew!'},
    {id: 'kayak', place: 'sea', look: 'drift', icon: '🛶', ride: ['🧑'], who: 'a kayaker', call: 'The wind blew a kayaker out to sea!', by: '🚁 the rescue helicopter', beats: [['📻', 'call it in'], ['🚁', 'helicopter'], ['🛟', 'ring on a line'], ['🧑', 'lifted up'], ['👍', 'thumbs up!']], thanks: 'The kayaker gives a big thumbs up!'},
    {id: 'turtle', place: 'sea', look: 'net', icon: '🐢', ride: ['🐢'], who: 'a sea turtle', call: 'A sea turtle is caught in a lost fishing net (a "ghost net")!', by: '🤿 the rescue divers', beats: [['📻', 'call it in'], ['🚤', 'boat'], ['🤿', 'dive in'], ['✂️', 'cut the net'], ['🐢', 'swims free']], thanks: 'The turtle swims off — the divers take the old net away so nobody else gets caught.'}]};
/* 🍾 story bottles (fixed lines, never typed, never sent to the server — GridronePost.drop / note): 🆘 a call for help → 🛸 Fly there → the stranded event · 👋 a pen-pal hello (🌍 = true facts) */
const BOTTLES = {
  sos: {from: '🆘 a camper on a tiny island', icon: '🏝️', text: 'HELP! I am stuck on a tiny island with my dog. I lit a smoke fire. Please send a boat to {at}!'},
  map: {from: '🗺️ an old bottle with a torn map', icon: '🗺️', text: 'Half of an old treasure map is rolled up inside! The ink looks just like Mira\'s…'},   /* gd-r6a: on 🗺️ Trail → GridroneTrail.mapGot() */
  hello: {
    play: [{from: 'Ana on Sortopus Bay', icon: '🐙', text: 'Hello! The octopus here sorts shells by colour all day long. What lives near your lighthouse?'},
      {from: 'Kit on Nogshot Greens', icon: '⛳', text: 'Hi! I hit a golf ball right into the sea today. If you find it, it is yours!'},
      {from: 'Bo on PyraDive Sands', icon: '🏜️', text: 'Hello from the hot sand! We dig for old treasure under the pyramids.'}],
    avateer: [{from: "Grandma Noi's river garden", icon: '🪷', text: 'Hello! The lotus in our pond opens in the morning and closes again in the evening.'},
      {from: 'Magmole on the Lava Isles', icon: '🦔', text: 'Hi! The warm ground here makes the sweet potatoes grow fast. Come and taste one!'},
      {from: 'Glowl in Aurora North', icon: '🦉', text: 'Hello! At night the sky here glows with green lights that dance. Mira called them the aurora.'}],
    real: [{from: 'Lek on Ko Tao, Thailand', icon: '🐢', text: 'Hello from Ko Tao! Our island\'s name means "Turtle Island" — sea turtles swim on our reefs.'},
      {from: 'Minh in Ha Long Bay, Vietnam', icon: '⛰️', text: 'Hello from Ha Long Bay! Almost 2,000 limestone islands stand up out of our sea.'},
      {from: 'Siti in Penang, Malaysia', icon: '🚲', text: 'Hello from Penang! Our old town has paintings on the walls — even two kids on a bicycle.'}]}};
/* ⛰️ ⛏️ gd-r5b land + underground rescue events (pitch gd-r4ep §2, §4, §5): they join each sheet's RESCUE list, so eventPick spreads sea · land · under calls.
   ⛰️ land {place 'land', look 'cliff'|'lost'|'mud'|'fog'} = Pip sees the thing itself on an island · ⛏️ under {place 'under', look 'cave', rock 'paint'|'lava'|'sand'|'lime'} = Pip sees only surface clues:
   dust puffs + a 🔦 blinking at the cave mouth, 📢 tap-tap rings above the friends, the tunnel as a faint ghost line — you radio THE CAVE MOUTH (the way in), not the tapping.
   🔥 💀: two cave mouths, only the one with fresh dust is open. isle = the island it happens on (🎮 🧳) · near {lat, lon, r} = the area (🌍, true places, no real disaster named). */
const RESCUE_LAND = {
  play: [
    {id: 'goat', place: 'land', look: 'cliff', icon: '🐐', ride: ['🐐'], who: 'a kid goat', call: 'A kid goat climbed up a cliff and can\'t get down! "Meh-eh-eh!"', by: '🧗 the rope team', beats: [['📻', 'call it in'], ['🧗', 'rope team'], ['🪢', 'rope round the goat'], ['⬇️', 'down gently'], ['🐐', 'hops to mum!']], thanks: 'The kid goat hops all the way home to its mum!'},
    {id: 'maze', place: 'land', look: 'lost', icon: '🌽', ride: ['🧒'], who: 'a kid in the corn maze', call: 'A kid got lost in the corn maze! Look for the red scarf waving.', by: '🐕 the rescue dog', beats: [['📻', 'call it in'], ['🐕', 'rescue dog'], ['👃', 'sniff the trail'], ['🧣', 'found the red scarf'], ['🤗', 'hug!']], thanks: 'The kid shares a corn cob with the rescue dog!'},
    {id: 'mine', place: 'under', look: 'cave', rock: 'paint', isle: 'Paintpult Isles', icon: '⛏️', ride: ['👷', '👷'], who: 'two paint miners', call: 'Tap-tap from under the ground! A mine cart got stuck and two paint miners wait in the tunnel.', by: '🧗 the rope team', beats: [['📻', 'call it in'], ['🧗', 'rope down'], ['🔦', 'light the way'], ['🛒', 'push the cart free'], ['🎨', 'out in a paint splash!']], thanks: 'The miners paint a big THANK YOU on the cave wall!'}],
  avateer: [
    {id: 'mud', place: 'land', look: 'mud', isle: 'Elephant Jungle', icon: '🐘', ride: ['🐘'], who: 'Pudding', call: 'Pudding is stuck in the canal mud! Only her trunk and ears wiggle.', by: '👵 Grandma Noi + 🪲 Scaraboo', beats: [['📻', 'call it in'], ['👵', 'Noi comes running'], ['🪵', 'planks on the mud'], ['🪢', 'pull together'], ['💦', 'a muddy splash!']], thanks: 'Pudding sprays everyone clean with her trunk!'},
    {id: 'petal', place: 'land', look: 'cliff', isle: 'Cherry Mountain', icon: '🦊', ride: ['🦊'], who: 'Petalfox', call: 'The wind blew Petalfox up onto a blossom cliff — too high to jump down!', by: '👵 Grandma Noi + 🦉 Glowl', beats: [['📻', 'call it in'], ['🦉', 'Glowl flies up'], ['🧺', 'a basket on a rope'], ['⬇️', 'down gently'], ['🌸', 'a petal shower!']], thanks: 'Petalfox makes a blossom crown for Grandma Noi!'},
    {id: 'magmole', place: 'under', look: 'cave', rock: 'lava', isle: 'Lava Isles', icon: '🦔', ride: ['🦔'], who: 'Magmole', call: 'Tap-tap under the Lava Isles! Rocks fell into Magmole\'s tunnel and blocked the way out.', by: '🐘 Pudding + 👵 Grandma Noi', beats: [['📻', 'call it in'], ['👵', 'Noi comes'], ['🔦', 'light the way'], ['🐘', 'Pudding pulls the rocks'], ['🍠', 'sweet potato party!']], thanks: 'Magmole shares warm sweet potatoes with everyone!'},
    {id: 'scara', place: 'under', look: 'cave', rock: 'sand', isle: 'Pyramid Sands', icon: '🪲', ride: ['🪲'], who: 'Scaraboo', call: 'Scaraboo slid down a sand hole under Pyramid Sands — tap-tap from below!', by: '👵 Grandma Noi + 🦉 Glowl', beats: [['📻', 'call it in'], ['🦉', 'Glowl lights the hole'], ['🪢', 'rope down'], ['🪲', 'climbs up'], ['✨', 'shiny shell dance!']], thanks: 'Scaraboo rolls a shiny sand ball as a present!'}],
  real: [   /* 🌍 true kinds of land + cave rescue, gentle, no real disaster named */
    {id: 'hikers', place: 'land', look: 'fog', near: {lat: 28, lon: 88, r: 4}, icon: '⛰️', ride: ['🧑', '👩'], who: 'two hikers', call: 'Two hikers lost the path in thick fog on a mountain! They blow a whistle.', by: '🐕 the mountain rescue team', beats: [['📻', 'call it in'], ['🥾', 'the team walks up'], ['🐕', 'the dog finds them'], ['🧣', 'warm blankets'], ['👋', 'safe down!']], thanks: 'The hikers bring the rescue team hot tea!'},
    {id: 'calf', place: 'land', look: 'mud', near: {lat: 19.6, lon: 99.6, r: 1.6}, icon: '🐘', ride: ['🐘'], who: 'a baby elephant', call: 'A baby elephant slipped into a muddy ditch! Its mum is calling.', by: '🐘 the park rangers', beats: [['📻', 'call it in'], ['🚙', 'rangers come'], ['⛏️', 'dig a ramp'], ['🐘', 'climbs out'], ['💕', 'back to mum!']], thanks: 'The baby elephant runs to its mum and they trumpet together!'},
    {id: 'cave', place: 'under', look: 'cave', rock: 'lime', near: {lat: 20.6, lon: 100.6, r: 1.6}, icon: '🔦', ride: ['🧑', '👧'], who: 'two cave explorers', call: 'Tap-tap from a limestone cave! Rain filled the way out, so two explorers wait on a dry ledge.', by: '🤿 the cave divers', beats: [['📻', 'call it in'], ['🤿', 'cave divers'], ['🔦', 'lights + snacks'], ['🪢', 'a guide rope'], ['☀️', 'out into the sun!']], thanks: 'The explorers wave in the sunshine — a big cheer for the cave divers!'}]};
Object.keys(RESCUE_LAND).forEach(s => RESCUE[s].push.apply(RESCUE[s], RESCUE_LAND[s]));
const RESCUE_PLACES = {sea: '🌊 SEA', land: '⛰️ LAND', under: '⛏️ UNDERGROUND'};
/* a clear land spot: on land with land all round it (r°), inside the box (margin m), inside `near` {lat, lon, r} when given, at least `far`° from every `avoid` point */
function landSpot(seed, box, land, o){ o = o || {}; const R = rng(seed * 17 + 7), B = Object.assign({}, BOX, box || {}), m = o.margin == null ? 3 : o.margin, r = o.r == null ? 0.8 : o.r, avoid = o.avoid || [], far = o.far == null ? 6 : o.far, N = o.near;
  for(let k = 0; k < 900; k++){ let lat, lon;
    if(N){ const a = R() * 6.283, d = Math.sqrt(R()) * N.r; lat = r1(N.lat + Math.sin(a) * d); lon = wrapLon(N.lon + Math.cos(a) * d); }
    else { lat = r1(B.lat0 + m + R() * (B.lat1 - B.lat0 - 2 * m)); lon = wrapLon(B.lon0 + m + R() * (B.lon1 - B.lon0 - 2 * m)); }
    if(!inBox(B, lat, lon) || lat < B.lat0 + m || lat > B.lat1 - m || lonDiff(B.lon0, lon) < m || lonDiff(lon, B.lon1) < m || !land(lat, lon)) continue;
    let ok = true; for(let a = 0; ok && a < 8; a++) if(!land(lat + Math.sin(a * 0.785) * r, lon + Math.cos(a * 0.785) * r)) ok = false;
    if(ok && avoid.some(p => Math.hypot(p.lat - lat, lonDiff(p.lon, lon)) < far)) ok = false;
    if(ok) return {lat, lon}; }
  return null; }
/* ⛏️ the cave mouths of a tunnel: from the friends' spot `at`, n mouths `len`° away (every ¼° of the tunnel on land), at least 90° apart — [0] = the open one (fresh dust) */
function caveMouths(seed, at, land, n, len){ const R = rng(seed * 19 + 11), out = []; n = n || 1;
  for(const L of [len || 3, 2.2, 1.5]){ out.length = 0; const a0 = R() * 6.283;
    for(let k = 0; k < 24 && out.length < n; k++){ const a = a0 + k * 0.785 + (k >= 8 ? 0.39 : 0); if(out.some(o => Math.abs(Math.atan2(Math.sin(a - o.a), Math.cos(a - o.a))) < 1.55)) continue;
      let ok = true; for(let d = 0.25; ok && d <= L + 0.01; d += 0.25) if(!land(at.lat + Math.sin(a) * d, at.lon + Math.cos(a) * d)) ok = false;
      if(ok) out.push({a, lat: r1(at.lat + Math.sin(a) * L), lon: wrapLon(at.lon + Math.cos(a) * L)}); }
    if(out.length >= n) return out.map(o => ({lat: o.lat, lon: o.lon})); }
  return null; }
/* ☁️ gd-r5c sky rescue events (pitch gd-r4ep §2, §4, §5, Aowu 2026-12-12 13:26 go): they join each sheet's RESCUE list, so eventPick spreads sea · land · under · sky calls.
   ☁️ sky {place 'sky', look 'balloon'|'kite'|'aurora'|'tether', over 'land'|'sea'} = the thing floats HIGH UP; its shadow lies on the ground (or the sea) right under it —
   you radio THE SHADOW (the point under it), not the thing in the air. ⭐ read the shadow · 🔥 💀 a cloud's shadow is a look-alike · 💀 the wind moves it (call where the shadow WILL be).
   isle = the island it happens over (🧳) · near {lat, lon, r} = the area (🌍 true kinds, gentle, nothing named that really happened). */
const RESCUE_SKY = {
  play: [
    {id: 'balloon', place: 'sky', look: 'balloon', over: 'land', hue: ['#e2483d', '#f2c230'], icon: '🎈', ride: ['🧒', '👧'], who: 'two kids in a hot-air balloon', call: 'A hot-air balloon is blown off course! Two kids wave from the basket.', by: '🪢 the ground crew', beats: [['📻', 'call it in'], ['🛸', 'Pip guides it down'], ['🪢', 'the crew grabs the rope'], ['🌾', 'lands in a field'], ['🥭', 'mangoes from the farmer!']], thanks: 'The farmer shares sweet mangoes with everyone!'},
    {id: 'kite', place: 'sky', look: 'kite', over: 'land', hue: ['#3b82c4', '#f2c230'], icon: '🪁', ride: ['📜'], who: "Lin's kite (a note is tied on!)", call: 'A kite broke its string and flies away — a note is tied to its tail!', by: '🧒 Lin + 🛸 Pip', beats: [['📻', 'call it in'], ['🛸', 'Pip flies up'], ['🪝', 'hook the string'], ['⬇️', 'down gently'], ['🧒', 'back to Lin!']], thanks: 'Lin reads the note: it was a birthday wish — and now it can come true!'}],
  avateer: [
    {id: 'glowl', place: 'sky', look: 'aurora', over: 'land', isle: 'Aurora North', icon: '🦉', ride: ['🦉'], who: 'Glowl', call: 'Glowl flew into the dancing aurora and lost the way home! Hoo-hoo…', by: '👵 Grandma Noi + 🐘 Pudding', beats: [['📻', 'call it in'], ['🏮', 'Noi lights a lantern'], ['🐘', 'Pudding trumpets'], ['🦉', 'Glowl follows the light'], ['🤗', 'a big feather hug!']], thanks: 'Glowl brings Grandma Noi a ribbon of aurora light — it glows all night!'},
    {id: 'tether', place: 'sky', look: 'tether', over: 'sea', icon: '🧑‍🚀', ride: ['🧑‍🚀'], who: 'an astronaut from the Moon Base', call: 'Moon Base calling! An astronaut floated off on a loose tether and drifts over the sea!', by: '🚀 the Moon shuttle', beats: [['📻', 'call it in'], ['🚀', 'Moon shuttle'], ['🪝', 'hook the tether'], ['🔄', 'reel in'], ['🌙', 'back to Moon Base!']], thanks: 'The astronaut waves from the Moon Base window!'}],
  real: [
    {id: 'hotair', place: 'sky', look: 'balloon', over: 'land', hue: ['#3b82c4', '#f4efe2'], near: {lat: 18.9, lon: 99.1, r: 1.4}, icon: '🎈', ride: ['🧑', '👩'], who: 'a balloon pilot and her passenger', call: 'A hot-air balloon is drifting off course over the hills — the wind changed!', by: '🪢 the chase crew', beats: [['📻', 'call it in'], ['🚙', 'the chase crew drives'], ['🪢', 'grab the rope'], ['🌾', 'down in a rice field'], ['🥤', 'cold drinks for all!']], thanks: 'The balloon pilot gives the chase crew a ride next morning!'},
    {id: 'chula', place: 'sky', look: 'kite', over: 'land', hue: ['#c43b31', '#f2c230'], near: {lat: 14.6, lon: 100.4, r: 1.0}, icon: '🪁', ride: ['📜'], who: 'a big star kite (a Thai "chula" kite)', call: 'A big star-shaped kite broke its string over the rice fields!', by: '🧑‍🌾 the kite team', beats: [['📻', 'call it in'], ['🏃', 'the kite team runs'], ['🪢', 'catch the long string'], ['⬇️', 'down gently'], ['⭐', 'flying again!']], thanks: 'Thai star kites (chula) can be taller than a grown-up — the team flies it again!'}]};
Object.keys(RESCUE_SKY).forEach(s => RESCUE[s].push.apply(RESCUE[s], RESCUE_SKY[s]));
RESCUE_PLACES.sky = '☁️ SKY';
/* how high the sky thing floats above its shadow (degrees north on the chart), by level: big on the coarse grids, small on 💀 (the page keeps it ≥ ~2 icons on screen) */
function skyLift(level){ const L = typeof level === 'number' ? LEVELS[level] : level; return L.grid === 'letters' || L.step >= 10 ? 6 : L.step >= 5 ? 4 : 2.5; }
/* 💨 💀 the wind: a short straight path for the shadow (len°), inside the box (2° margin) — sky things float over land AND sea */
function windPath(seed, at, box, len){ const R = rng(seed * 23 + 13), B = Object.assign({}, BOX, box || {}); len = len || 5;
  for(let k = 0; k < 36; k++){ const a = R() * 6.283; let ok = true;
    for(let d = 0.5; ok && d <= len + 0.01; d += 0.5){ const la = at.lat + Math.sin(a) * d, lo = at.lon + Math.cos(a) * d; if(!inBox(B, la, lo) || la < B.lat0 + 2 || la > B.lat1 - 2 || lonDiff(B.lon0, lo) < 2 || lonDiff(lo, B.lon1) < 2) ok = false; }
    if(ok) return [[at.lat, at.lon], [r1(at.lat + Math.sin(a) * len), wrapLon(at.lon + Math.cos(a) * len)]]; }
  return null; }
/* ☁️ 🔥 💀 a cloud's shadow = the look-alike: d° from the real shadow, never on the line up to the thing in the air, inside the box */
function cloudSpot(seed, at, box, d){ const R = rng(seed * 29 + 17), B = Object.assign({}, BOX, box || {}); d = d || 4;
  for(let k = 0; k < 24; k++){ const side = R() < 0.5 ? -1 : 1, la = r1(at.lat - R() * d * 0.5), lo = wrapLon(at.lon + side * d * (0.8 + R() * 0.4));   /* to the side + a bit south: the thing itself floats north */
    if(inBox(B, la, lo) && la > B.lat0 + 2 && la < B.lat1 - 2 && lonDiff(B.lon0, lo) > 2 && lonDiff(lo, B.lon1) > 2) return {lat: la, lon: lo}; }
  return null; }
/* 💌 thank-you postcards (they come the NEXT day into the 📬 rack's 🌍 From the world hole): from (the sign-off), pic (their own drawing: 3 emoji), text (first person) — every rescue sends one */
const POSTCARDS = {
  tipped: {from: 'Tam + Pim from the sailing club', pic: ['⛵', '🚤', '🌊'], text: 'Our boat went SPLASH and you heard us! The lifeboat crew let us steer on the way home.'},
  raft: {from: 'Ben and his dog Biscuit', pic: ['🛶', '🐕', '🚤'], text: 'Biscuit says WOOF thank you! Next time our raft stays tied to the jetty.'},
  isle: {from: 'Dao the camper (and Pepper)', pic: ['🏝️', '🚁', '🐕'], text: 'The helicopter was so loud Pepper barked all the way home. Thank you for finding us!'},
  net: {from: 'Bubblefin', pic: ['🐟', '🫧', '🚣'], text: 'Blub blub! I can swim loops again. Grandma Noi took the old net home to fix her fence.'},
  oar: {from: 'Grandma Noi', pic: ['🚣', '🐘', '👒'], text: 'Pudding towed me home like a little tugboat. I tied my oars on with ribbons now!'},
  kits: {from: "Petalfox's two kits", pic: ['🦊', '🦊', '🌸'], text: 'We hopped in the boat and Glowl showed the way. We will watch the tide next time!'},
  engine: {from: 'Somchai the fisher and his son', pic: ['🚤', '🐟', '⚓'], text: 'Our engine is fixed! We saved the biggest fish for the lifeboat crew.'},
  kayak: {from: 'Ning the kayaker', pic: ['🛶', '🚁', '👍'], text: 'The wind was so strong! Now I always check the weather and wear my life jacket.'},
  turtle: {from: 'The sea turtle (written by the divers)', pic: ['🐢', '🤿', '🪸'], text: 'Free again! The divers carried the old net away so no other turtle gets stuck.'},
  goat: {from: 'The kid goat (and its mum)', pic: ['🐐', '⛰️', '🧗'], text: 'Meh-eh-eh! I only climb the little rocks now. My mum says thank you too.'},
  maze: {from: 'Joy from the corn maze', pic: ['🌽', '🧣', '🐕'], text: 'The rescue dog found my red scarf first! I gave him a corn cob. Yum!'},
  mine: {from: 'The two paint miners', pic: ['⛏️', '🛒', '🎨'], text: 'Our cart rolls again! We painted a rainbow by the cave mouth for you.'},
  mud: {from: 'Pudding the elephant', pic: ['🐘', '💦', '🪵'], text: 'I splashed in the mud and got STUCK. Now I splash in the river only. Toot!'},
  petal: {from: 'Petalfox', pic: ['🦊', '🌸', '🦉'], text: 'The wind blew me up so high! Glowl and the basket brought me down. Blossom kisses!'},
  magmole: {from: 'Magmole', pic: ['🦔', '🍠', '🔦'], text: 'My tunnel is open again! Come over — the sweet potatoes are warm.'},
  scara: {from: 'Scaraboo', pic: ['🪲', '✨', '🪢'], text: 'I rolled a shiny sand ball just for you. It is in the rack, can you see it?'},
  hikers: {from: 'Mai and Lek the hikers', pic: ['⛰️', '🐕', '☕'], text: 'The fog was so thick! The rescue dog found us first. We always carry a whistle now.'},
  calf: {from: 'The park rangers', pic: ['🐘', '🐘', '💕'], text: 'The baby elephant is back with its mum. They trumpeted all the way into the forest!'},
  cave: {from: 'Two cave explorers', pic: ['🔦', '🤿', '☀️'], text: 'We waited on a dry ledge with our snacks. The cave divers were so brave!'},
  balloon: {from: 'Nok + Toey from the balloon', pic: ['🎈', '🌾', '🥭'], text: 'We landed in a field and the farmer gave us mangoes! Thank you for calling the shadow.'},
  kite: {from: 'Lin (age 7)', pic: ['🪁', '🎂', '🛸'], text: 'My kite had my birthday wish on it. Pip brought it back — so the wish can come true!'},
  glowl: {from: 'Glowl', pic: ['🦉', '🏮', '🌌'], text: 'Hoo-hoo! The aurora was so pretty I got lost. I followed Noi\'s lantern home.'},
  tether: {from: 'The Moon Base crew', pic: ['🧑‍🚀', '🚀', '🌙'], text: 'Our astronaut is back inside and the tether has a double knot now. Moon-rock cookies for you!'},
  hotair: {from: 'Captain Fon, balloon pilot', pic: ['🎈', '🚙', '🌾'], text: 'The wind turned but you called the shadow just right. The chase crew got a ride the next morning!'},
  chula: {from: 'The kite team', pic: ['🪁', '⭐', '🌾'], text: 'Our big star kite is flying again! Chula kites fly best in the windy months.'}};
function postcardOf(id){ return POSTCARDS[id] || null; }
/* the card comes the next day: the next local midnight after `now` (ms) */
function nextDay(now){ const d = new Date(now); d.setHours(24, 0, 0, 0); return d.getTime(); }
function rescueList(sheet){ return RESCUE[sheet] || RESCUE.play; }
function rescueOf(sheet, id){ return rescueList(sheet).find(e => e.id === id) || null; }
/* the order the calls come in: the sheet's sea events + 🍾 a bottle, shuffled per seed (same on every phone), never the same twice in a row */
function eventPick(seed, sheet, n, last){ const ids = rescueList(sheet).map(e => e.id).concat(['bottle']), R = rng(seed * 7 + 3), out = []; let prev = last || null;
  while(out.length < n){ const bag = ids.slice(); for(let i = bag.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); const x = bag[i]; bag[i] = bag[j]; bag[j] = x; }
    if(bag[0] === prev) bag.push(bag.shift()); bag.forEach(id => { if(out.length < n){ out.push(id); prev = id; } }); }
  return out; }
/* a clear sea spot: inside the box (margin m), sea all round it (r°), at least `far`° from every `avoid` point (HQ, movers, the last event) */
function seaSpot(seed, box, land, o){ o = o || {}; const R = rng(seed * 11 + 5), B = Object.assign({}, BOX, box || {}), m = o.margin == null ? 4 : o.margin, r = o.r || 1.6, avoid = o.avoid || [], far = o.far == null ? 6 : o.far;
  for(let k = 0; k < 600; k++){ const lat = r1(B.lat0 + m + R() * (B.lat1 - B.lat0 - 2 * m)), lon = wrapLon(B.lon0 + m + R() * (B.lon1 - B.lon0 - 2 * m));
    let ok = !land(lat, lon); for(let a = 0; ok && a < 8; a++) if(land(lat + Math.sin(a * 0.785) * r, lon + Math.cos(a * 0.785) * r)) ok = false;
    if(ok && avoid.some(p => Math.hypot(p.lat - lat, lonDiff(p.lon, lon)) < far)) ok = false;
    if(ok) return {lat, lon}; }
  return null; }
/* 🛶 a drifting event floats along a short straight sea path and back (len°, sea every ¼° and 1° clear of land) — 💀 HQ looks 2 s later, so call where it WILL be */
function driftPath(seed, at, box, land, len){ const R = rng(seed * 13 + 9), B = Object.assign({}, BOX, box || {}); len = len || 6;
  for(let k = 0; k < 36; k++){ const a = R() * 6.283; let ok = true;
    for(let d = 0.25; ok && d <= len + 0.01; d += 0.25){ const la = at.lat + Math.sin(a) * d, lo = at.lon + Math.cos(a) * d; if(land(la, lo) || land(la + 1, lo) || land(la - 1, lo) || land(la, lo + 1) || land(la, lo - 1) || !inBox(B, la, lo) || la < B.lat0 + 2 || la > B.lat1 - 2 || lonDiff(B.lon0, lo) < 2 || lonDiff(lo, B.lon1) < 2) ok = false; }
    if(ok) return [[at.lat, at.lon], [r1(at.lat + Math.sin(a) * len), wrapLon(at.lon + Math.cos(a) * len)]]; }
  return null; }
/* ⏱ how long a call waits, per level (pick 1 + 5): 🌱 🌿 no ring (the lifeboat goes after `quiet` s) · ⭐ a slow soft ring, no loss · 🔥 💀 the red ring (= R2 🆘 raft: 35 / 45 s, +150 before it runs out) */
const RESCUE_T = {first: 20, gap: [90, 120], quiet: 150, soft: 90, offer: 40};
function rescueClock(level){ const L = typeof level === 'number' ? LEVELS[level] : level, red = sosSecs(L);
  return red ? {secs: red, ring: 'red', bonus: 150} : L.id === 'medium' ? {secs: RESCUE_T.soft, ring: 'soft', bonus: 100} : {secs: RESCUE_T.quiet, ring: null, bonus: 100}; }
/* 📻 what the tape tells you (pitch §4): 🌱 the square · 🌿 the way from HQ · ⭐ the place name · 🔥 💀 nothing — find it */
function rescueHint(level, grid, at, hq, place){ const L = typeof level === 'number' ? LEVELS[level] : level;
  if(L.grid === 'letters') return 'near square ' + cellOf(grid, at.lat, at.lon).label;
  if(L.grid === 'steps'){ const dLa = Math.round((at.lat - hq.lat) / (grid.step || 10)), dLo = Math.round(lonDiff(hq.lon, at.lon) / (grid.step || 10)), n = Math.max(Math.abs(dLa), Math.abs(dLo));
    const way = (dLa > 0 ? 'north' : dLa < 0 ? 'south' : '') + (dLa && dLo ? '-' : '') + (dLo > 0 ? 'east' : dLo < 0 ? 'west' : '');
    return way ? way + ' of HQ, about ' + n + ' step' + (n > 1 ? 's' : '') + ' away' : 'right by HQ'; }
  if(L.id === 'medium') return !place ? '' : /^(near|out|far) /.test(place) ? place : 'near ' + place;
  return ''; }
/* ⭐ stars: right calls, wrong calls only cost a little (no lives) */
function stars(right, wrong){ if(right <= 0) return 0; const acc = right / (right + wrong); return acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1; }
function score(right, wrong, level){ return Math.max(0, right * 100 * (1 + level * 0.5) - wrong * 20); }

/* 🌐 gd-r9b Globe Hunt (pitch gd-r9p §3 C, Aowu 09:54 ⭐ "its own mode"): Mira's whole-Earth riddles, answered by tapping the PLANET (true geography, no grid).
   A riddle = {k, n (her words), ask, help (🌱–🔥 only), at? (the true spot), fact, mira}. globeCheck(R, lat, lon, slack, land) → {ok, dist, hint {lat: 'north'|'south'|'', lon: 'east'|'west'|''}, far}
   Kinds: anti (dig straight through from a place = its antipode) · null (0° · 0°) · dateline (the 180° line, at sea) · season (summer when it's winter at home = the south half)
   samelat (home's latitude ring on another side of the world) · samelon (home's longitude line in the other half) · tropic (Capricorn 23.44° S / Cancer 23.44° N) · equator (the Equator on land) */
const GLOBE_SLACK = [12, 9, 6, 4, 2.5];   /* degrees of planet (great-circle) a tap may miss by, per level 🌱 → 💀 */
const GLOBE_N = [3, 4, 4, 5, 5];
const TROPIC = 23.44;
function gcd(la1, lo1, la2, lo2){ const r = Math.PI / 180, c = Math.sin(la1 * r) * Math.sin(la2 * r) + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.cos(lonDiff(lo1, lo2) * r); return Math.acos(Math.max(-1, Math.min(1, c))) / r; }
function antipode(lat, lon){ return {lat: r1(-lat), lon: wrapLon(lon + 180)}; }
const GLOBE_KINDS = {
  anti: P => { const a = antipode(P.lat, P.lon); return {k: 'anti', at: a, of: P.n, ask: 'Dig straight through the Earth from ' + P.n + '. Where do you come out?',
    help: (a.lat >= 0 ? 'North' : 'South') + ' half · ' + (a.lon >= 0 ? 'East' : 'West') + ' half — the latitude flips, the longitude goes half way round.',
    fact: 'The far side of the Earth: same latitude number, other half; longitude 180° away. Straight through is about 12 700 km.', mira: P.far || 'I always wanted a tunnel. Pip found the far end for me!'}; },
  null: () => ({k: 'null', at: {lat: 0, lon: 0}, ask: 'Find where the Equator meets the Prime line (0° · 0°).', help: 'Off the west coast of Africa, at sea.',
    fact: 'Sailors call 0° · 0° "Null Island" — but there is no island, only a weather buoy in the Gulf of Guinea.', mira: 'Every map starts counting from here.'}),
  dateline: () => ({k: 'dateline', line: 'lon', ask: 'Step over the Date Line! Tap a spot on it, out at sea.', help: 'It runs down the middle of the Pacific, at 180°.',
    fact: 'Cross the Date Line going west and the calendar jumps one day ahead.', mira: 'On my voyage I had two Tuesdays in one week!'}),
  season: () => ({k: 'season', line: 'half', ask: 'When it\'s winter in Mira\'s north, where is it summer? Tap any spot there.', help: 'The other half of the planet — below the Equator.',
    fact: 'The Earth leans about 23½°. When the north half leans away from the sun (winter), the south half leans in (summer).', mira: 'I ate ice cream on the beach in December!'}),
  samelat: H => ({k: 'samelat', line: 'lat', at: {lat: H.lat}, home: H.lon, ask: 'Fly along home\'s latitude ring (' + fmtLat(Math.round(H.lat)) + ') to the far side of the world and tap it there.', help: 'Same number of degrees North, but far away East or West.',
    fact: 'Places on one latitude ring are the same distance from the Equator.', mira: 'Same ring, other side — and a whole new coast.'}),
  samelon: H => ({k: 'samelon', line: 'lon', at: {lon: H.lon}, ask: 'Follow home\'s longitude line (' + fmtLon(Math.round(H.lon)) + ') down into the south half and tap it there.', help: 'Same degrees East, below the Equator.',
    fact: 'Along one longitude line the sun is highest at the same moment — noon for everyone on it.', mira: 'Straight south of home there\'s mostly ocean.'}),
  tropic: (H, R) => { const s = R() < 0.6 ? -1 : 1; return {k: 'tropic', line: 'lat', at: {lat: s * TROPIC}, ask: 'Tap the Tropic of ' + (s < 0 ? 'Capricorn' : 'Cancer') + '.', help: (s < 0 ? 'South' : 'North') + ' of the Equator, about 23½°.',
    fact: 'On the Tropic of ' + (s < 0 ? 'Capricorn the sun is straight overhead at noon around 22 December.' : 'Cancer the sun is straight overhead at noon around 21 June.'), mira: 'At that noon a stick makes no shadow!'}; },
  equator: () => ({k: 'equator', line: 'lat', at: {lat: 0}, land: true, ask: 'Land on the Equator — tap a spot where the Equator crosses LAND.', help: 'Try South America, Africa or the islands of Indonesia.',
    fact: 'The Equator crosses 13 countries — some of them have snow on their mountains!', mira: 'Equator ground: half your boots north, half south.'})};
const GLOBE_SETS = [['season', 'null', 'dateline'], ['season', 'null', 'samelon', 'equator'], ['anti', 'null', 'tropic', 'samelat'], ['anti', 'anti2', 'dateline', 'tropic', 'samelat'], ['anti', 'anti2', 'null', 'tropic', 'samelon']];
/* the riddles of one Globe Hunt: home = {n, lat, lon} (Mira's lighthouse) · sisters = [{n, lat, lon, far?}] (lit sister lighthouses: their far sides for 🔥 💀) */
function globeRiddles(seed, level, home, sisters){ const lv = Math.max(0, Math.min(4, level | 0)), R = rng(seed * 13 + 5), set = GLOBE_SETS[lv].slice(), out = [];
  const sis = (sisters || []).filter(s => s && s.n), pickSis = () => sis.length ? sis[Math.floor(R() * sis.length)] : null;
  for(let i = set.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [set[i], set[j]] = [set[j], set[i]]; }
  if(set.includes('anti')){ set.splice(set.indexOf('anti'), 1); set.unshift('anti'); }   /* the home tunnel first — the riddle Mira tells most */
  set.forEach(k => { let Q; if(k === 'anti') Q = GLOBE_KINDS.anti(home); else if(k === 'anti2'){ const s = pickSis(); Q = GLOBE_KINDS.anti(s || {n: 'the Tower of Hercules (Spain)', lat: 43.386, lon: -8.406}); Q.k = 'anti'; }
    else Q = GLOBE_KINDS[k](home, R); Q.slack = GLOBE_SLACK[lv]; if(lv >= 4) Q.help = ''; out.push(Q); });
  return out.slice(0, GLOBE_N[lv]); }
function globeCheck(Q, lat, lon, slack, land){ slack = slack == null ? Q.slack || 6 : slack; lon = wrapLon(lon); let dist = 0, hint = {lat: '', lon: ''};
  if(Q.k === 'dateline'){ dist = Math.abs(lonDiff(180, lon)); if(dist > slack) hint.lon = lonDiff(180, lon) > 0 ? 'west' : 'east';
    const sea = !land || !land(lat, lon); return {ok: dist <= slack && Math.abs(lat) <= 66 && sea, dist, hint, sea}; }
  if(Q.k === 'season'){ dist = Math.max(0, lat + 3); if(dist > 0) hint.lat = 'south'; return {ok: lat <= -3, dist, hint}; }
  if(Q.line === 'lat'){ dist = Math.abs(lat - Q.at.lat); if(dist > slack) hint.lat = lat < Q.at.lat ? 'north' : 'south';
    if(Q.k === 'samelat'){ const far = Math.abs(lonDiff(Q.home || 100.85, lon)); if(far < 60) hint.lon = 'far'; return {ok: dist <= slack && far >= 60, dist, hint}; }
    const onLand = Q.land ? !!(land && land(lat, lon)) : true; return {ok: dist <= slack && onLand, dist, hint, land: onLand}; }
  if(Q.line === 'lon'){ dist = Math.abs(lonDiff(Q.at.lon, lon)); if(dist > slack) hint.lon = lonDiff(Q.at.lon, lon) > 0 ? 'west' : 'east'; if(lat > -3) hint.lat = 'south'; return {ok: dist <= slack && lat <= -3, dist, hint}; }
  dist = gcd(lat, lon, Q.at.lat, Q.at.lon); if(dist > slack){ const dl = Q.at.lat - lat, dn = lonDiff(lon, Q.at.lon); if(Math.abs(dl) > slack * 0.5) hint.lat = dl > 0 ? 'north' : 'south'; if(Math.abs(dn) > slack * 0.5) hint.lon = dn > 0 ? 'east' : 'west'; }
  return {ok: dist <= slack, dist, hint, far: dist > slack * 3}; }
const api = {LEVELS, ROWS, BOX, wrapLon, clampLat, lonDiff, inBox, fmtLat, fmtLon, fmtCoord, snap, gridFor, cellOf, centerOf, sameCall, check, rng, MOVERS, DECOYS, mover, decoys, chain, cross, clueOf, moveWords,
  hitAt, clouds, hidden, sosSecs, clockText, toSphere, toFlat, morph, stars, score, ORDERS, PLACES, EXP_N, inPoly, landTest, route, legs, swaps, routeAt, expPages, orderTry, XDIG, RESCUE_GO, rescueGo, WHALE, swimSpots, whaleAt, whaleHit,
  RESCUE, BOTTLES, RESCUE_T, rescueList, rescueOf, eventPick, seaSpot, driftPath, rescueClock, rescueHint,
  RESCUE_LAND, RESCUE_PLACES, landSpot, caveMouths,
  RESCUE_SKY, skyLift, windPath, cloudSpot, POSTCARDS, postcardOf, nextDay, GLOBE_SLACK, GLOBE_N, GLOBE_KINDS, globeRiddles, globeCheck, antipode, gcd, hopLegs, legsOf, legAt, hopChain, hopArc, VERSION: 'gd-r3b2'};
if(typeof window !== 'undefined') window.GridroneEngine = api; if(typeof module !== 'undefined') module.exports = api;
})();
