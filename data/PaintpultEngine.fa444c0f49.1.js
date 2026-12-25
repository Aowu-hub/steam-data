
window.PPE = (function(){
  'use strict';
  const KINDS = {
    fort:       {len: 5, icon: '🏰', name: 'Fort', on: 'land'},
    lighthouse: {len: 4, icon: '🗼', name: 'Lighthouse', on: 'land'},
    hut:        {len: 3, icon: '🏠', name: 'Hut', on: 'land'},
    boat:       {len: 3, icon: '⛵', name: 'Sailboat', on: 'water'},
    canoe:      {len: 2, icon: '🛶', name: 'Canoe', on: 'water'},
    // 🧩 pp-r4b shapes: cells = [dy, dx] in the first way round · mirror = an L can flip (a T or a box flipped is only a turn)
    castle:     {icon: '🏯', name: 'Castle', on: 'land', cells: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3]]},
    ferry:      {icon: '⛴️', name: 'Ferry', on: 'water', cells: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]},
    raft:       {icon: '🛟', name: 'Raft', on: 'water', cells: [[0, 0], [0, 1], [1, 0], [1, 1]]},
    cottage:    {icon: '🏡', name: 'Cottage', on: 'land', cells: [[0, 0], [1, 0], [2, 0], [2, 1]], mirror: true},
    market:     {icon: '🏪', name: 'Market', on: 'land', cells: [[0, 0], [0, 1], [0, 2], [1, 1]]}
  };
  // 🧩 orientation o (0–7): mirror (o ≥ 4: x → −x) then o & 3 quarter turns clockwise seen from above ((x, z) → (−z, x)), moved so the box starts at 0, 0
  // — the 3D pieces use the SAME math (Paintpult3DPieces shapeM) so a square of the picture is a square of the rules
  function orient(k, o){ const K0 = KINDS[k]; o = o | 0; let pts = K0.cells.map(([y, x]) => [o >= 4 ? -x : x, y]);
    for(let i = 0; i < (o & 3); i++) pts = pts.map(([x, z]) => [-z, x]);
    const mx = Math.min(...pts.map(q => q[0])), mz = Math.min(...pts.map(q => q[1])); return pts.map(([x, z]) => [z - mz, x - mx]); }
  const cellKey = cs => cs.map(q => q.join(',')).sort().join('|');
  Object.keys(KINDS).forEach(k => { const K0 = KINDS[k]; if(!K0.cells){ K0.thin = K0.len; return; } K0.len = K0.cells.length;
    const seen = {}; K0.ors = []; K0.same = []; for(let o = 0; o < (K0.mirror ? 8 : 4); o++){ const key = cellKey(orient(k, o)); if(!(key in seen)){ seen[key] = o; K0.ors.push(o); } K0.same[o] = seen[key]; }
    const ys = K0.cells.map(q => q[0]), xs = K0.cells.map(q => q[1]); K0.thin = Math.min(Math.max(...ys) - Math.min(...ys), Math.max(...xs) - Math.min(...xs)) + 1; });
  const isShape = k => !!(KINDS[k] && KINDS[k].cells);
  const canMirror = k => !!(KINDS[k] && KINDS[k].mirror);
  // fleet per island size (plan §7: the fleet scales with the size; 10×10 = the classic fleet 5 · 4 · 3 · 3 · 2)
  const FLEETS = {6: ['hut', 'canoe', 'canoe'], 8: ['lighthouse', 'hut', 'boat', 'canoe'], 10: ['fort', 'lighthouse', 'hut', 'boat', 'canoe'],
    12: ['fort', 'lighthouse', 'hut', 'boat', 'canoe', 'canoe']};
  // 🧩 pp-r4b: the mixed fleet (pitch ④: 2×4 · 2×3 · 2×2 · L · T + 1–2 straight ones · 6×6 = 3 pieces)
  const SHAPE_FLEETS = {6: ['cottage', 'raft', 'canoe'], 8: ['ferry', 'cottage', 'market', 'canoe'], 10: ['castle', 'ferry', 'cottage', 'market', 'canoe'],
    12: ['castle', 'ferry', 'raft', 'cottage', 'market', 'boat', 'canoe']};
  // 🤖 the rivals per level (plan §7): how they hunt + kindness (a throw at YOUR island that WOULD splat is swapped for a splash this often) + noise
  // (⚡ sometimes takes the 2nd / 3rd best square). ⚖️ pp-r1 tune (Test Harness/rounds/pp-r1/tune.js): a kid who follows the glow, else throws
  // anywhere, wins 🌱 90–100 · 🐣 70–90 · 🔦 60–80 · ⚡ 30–50 · 🌋 10–20 · 💀 5–15 % (classic, the level's own island).
  const BOTS = [
    {k: 'random', kind: 0.6, ffa: 0.08},                 // 🌱 Basic: random + very kind          (glow-kid wins ~100 % · 👥 ~95 %)
    {k: 'follow', kind: 0.4, ffa: 0.6},                  // 🐣 Junior: follows up a splat          (~86 % · 👥 ~79 %)
    {k: 'hunt', kind: 0.45, ffa: 0.67},                  // 🔦 Intermediate: line + checkerboard   (~68 % · 👥 ~67 %)
    {k: 'prob', kind: 0.4, noise: 0.35, ffa: 0.67},      // ⚡ Hard: where can a piece still fit?   (~47 % · 👥 ~37 %)
    {k: 'prob', kind: 0, ffa: 1.17},                     // 🌋 Extreme: the best square            (~18 % · 👥 ~13 %)
    {k: 'prob', kind: 0, ffa: 1.54}                      // 💀 Hardcore: the best square + throws first (~17 % · 👥 ~10 %)
  ];
  // 👥 the rivals (plan §9: 🦀 Pinchy; Free-for-All brings his friends)
  const FOES = [{id: 'bot', name: 'Pinchy', icon: '🦀', paint: '#FF5A5F'}, {id: 'bot2', name: 'Inky', icon: '🐙', paint: '#9B5DE5'}, {id: 'bot3', name: 'Snapper', icon: '🦞', paint: '#FF8C42'}];
  const POWERS = {scatter: {icon: '💥', name: 'Scatter', sub: 'the square + 3 around it'}, flare: {icon: '🔦', name: 'Flare', sub: 'lights up a 3×3'},
    rainbow: {icon: '🌈', name: 'Rainbow Roll', sub: '3 squares in a line'}};
  const POWER_KINDS = ['scatter', 'flare', 'rainbow'];
  const LETTERS = 'ABCDEFGHIJKL';
  const coord = (r, c) => LETTERS[c] + (r + 1);
  const rng = seed => { let s = (seed >>> 0) || 1; const f = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; f.get = () => s; f.set = v => { s = (v >>> 0) || 1; }; return f; };
  const hashStr = str => { let h = 2166136261; String(str).split('').forEach(ch => { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }); return h >>> 0; };
  const D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  // ---------- boards ----------
  // shot: 0 none · 1 splash · 2 splat · 3 clear (🔦 a flare showed nothing there) · spot: 1 = 🔦 a flare showed a hidden piece square (not painted yet)
  function newBoard(n, land){ return {n, pieces: [], who: new Int16Array(n * n).fill(-1), shot: new Int8Array(n * n), spot: new Uint8Array(n * n), by: new Int8Array(n * n).fill(-1), land: land || null}; }   // by = which side threw there
  function cellsOf(len, r, c, dir){ const out = []; for(let i = 0; i < len; i++) out.push(dir === 'h' ? [r, c + i] : [r + i, c]); return out; }
  function cellsFor(k, r, c, dir){ return isShape(k) ? orient(k, dir).map(([y, x]) => [r + y, c + x]) : cellsOf(KINDS[k].len, r, c, dir); }
  const fitsTerrain = (B, k, i) => !B.land || !k || B.land[i] === (KINDS[k].on === 'land' ? 1 : 0);
  function canPlace(B, len, r, c, dir, noTouch, skip, k){
    const n = B.n, cs = isShape(k) ? cellsFor(k, r, c, dir) : cellsOf(len, r, c, dir);
    for(const [y, x] of cs){
      if(y < 0 || x < 0 || y >= n || x >= n) return false;
      const w = B.who[y * n + x]; if(w >= 0 && w !== skip) return false;
      if(!fitsTerrain(B, k, y * n + x)) return false;
      if(noTouch) for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const yy = y + dy, xx = x + dx;
        if(yy >= 0 && xx >= 0 && yy < n && xx < n){ const o = B.who[yy * n + xx]; if(o >= 0 && o !== skip) return false; } }
    }
    return true;
  }
  function put(B, k, r, c, dir){
    const len = KINDS[k].len, id = B.pieces.length, cells = cellsFor(k, r, c, dir);
    cells.forEach(([y, x]) => { B.who[y * B.n + x] = id; });
    const p = {id, k, len, r, c, dir, cells, hits: 0, painted: false}; B.pieces.push(p); return p;
  }
  function placeRandom(n, fleet, R, noTouch, land){
    for(let tries = 0; tries < 400; tries++){
      const B = newBoard(n, land); let ok = true;
      for(const k of fleet.slice().sort((a, b) => KINDS[b].len - KINDS[a].len)){
        const len = KINDS[k].len; let done = false;
        for(let t = 0; t < 300 && !done; t++){ const dir = isShape(k) ? KINDS[k].ors[Math.floor(R() * KINDS[k].ors.length)] : R() < 0.5 ? 'h' : 'v', r = Math.floor(R() * n), c = Math.floor(R() * n);
          if(canPlace(B, len, r, c, dir, noTouch, undefined, k)){ put(B, k, r, c, dir); done = true; } }
        if(!done){ ok = false; break; }
      }
      if(ok) return B;
    }
    if(noTouch) return placeRandom(n, fleet, R, false, land);
    throw new Error('PPE: fleet does not fit');
  }
  // 🗺️ an island shape: a wobbly land blob in the middle (+ sometimes a small islet), water all round — land 1 · water 0
  function makeTerrain(n, R){
    for(let tries = 0; tries < 60; tries++){
      const land = new Uint8Array(n * n), cx = (n - 1) / 2 + (R() - 0.5) * n * 0.16, cy = (n - 1) / 2 + (R() - 0.5) * n * 0.16;
      const rx = n * (0.3 + R() * 0.09), ry = n * (0.3 + R() * 0.09), a = R() * 6.283, b = R() * 6.283, isl = R() < 0.55;
      const ix = R() < 0.5 ? n * 0.16 : n * 0.84, iy = R() < 0.5 ? n * 0.16 : n * 0.84, ir = n * (0.1 + R() * 0.05);
      for(let r = 0; r < n; r++) for(let c = 0; c < n; c++){
        const dx = (c - cx) / rx, dy = (r - cy) / ry, ang = Math.atan2(dy, dx), wob = 0.17 * Math.sin(3 * ang + a) + 0.09 * Math.sin(5 * ang + b);
        if(dx * dx + dy * dy < (1 + wob) * (1 + wob)) land[r * n + c] = 1;
        if(isl && Math.hypot(c - ix, r - iy) < ir) land[r * n + c] = 1;
      }
      const f = land.reduce((s, v) => s + v, 0) / (n * n);
      if(f >= 0.3 && f <= 0.6) return land;
    }
    const land = new Uint8Array(n * n); for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) if(r > 0 && c > 0 && r < n - 1 && c < n - 1) land[r * n + c] = 1; return land;
  }
  function islandFor(M, R){   // a fresh board for one side (terrain: a new shape until the fleet fits on it)
    if(!M.terrain) return placeRandom(M.n, M.fleet, R, M.noTouch);
    for(let t = 0; t < 40; t++){ const land = makeTerrain(M.n, R); try { return placeRandom(M.n, M.fleet, R, M.noTouch, land); } catch(e){} }
    return placeRandom(M.n, M.fleet, R, M.noTouch);
  }

  // ---------- a match: 2 islands (or 3–4 in 👥 Free-for-All) ----------
  function newMatch(cfg){
    const n = cfg.n || 10, fleet = cfg.fleet || (cfg.shapes ? SHAPE_FLEETS[n] || SHAPE_FLEETS[10] : FLEETS[n] || FLEETS[10]), R = rng(cfg.seed || 1), lvl = Math.max(0, Math.min(5, cfg.level | 0)), mode = cfg.mode || 'classic';
    const np = mode === 'ffa' ? Math.max(3, Math.min(4, cfg.players | 0 || 3)) : 2;
    const M = {n, fleet, mode, level: lvl, bot: BOTS[lvl], noTouch: !!cfg.noTouch, terrain: mode === 'terrain', power: mode === 'power' && lvl < 5, players: np,
      R, seed: cfg.seed || 1, sides: [], turn: cfg.first || 'me', left: 1, over: false, winner: null, events: [], round: 1, started: false,
      aim: mode === 'aim', wind: {x: 0, y: 0}, windy: !!cfg.windy, shapes: fleet.some(isShape), hum: cfg.hum || null};   // 🧩 pp-r4b · ☁️ pp-r4a: the Sky world blows from 🐣 up
    const ids = ['me'].concat(FOES.slice(0, np - 1).map(f => f.id));
    ids.forEach(id => { const F = FOES.find(f => f.id === id);
      M.sides.push({id, name: id === 'me' ? 'me' : F.name, board: islandFor(M, R), shots: 0, hits: 0, misses: 0, streak: 0, best: 0, painted: 0, out: false, balls: [], earned: 0, powers: 0}); });
    M.me = M.sides[0]; M.foe = M.sides[1];
    M.left = shotsPer(M, M.turn); if(M.aim) newWind(M);
    return M;
  }
  const sideOf = (M, who) => M.sides.find(s => s.id === who) || null;
  const isMan = (M, id) => M.hum ? M.hum.includes(id) : id === 'me';   // 📱 lk-pt1: M.hum = the ids played by people (own phones) · none = only you
  const other = who => who === 'me' ? 'bot' : 'me';   // (2 islands)
  const others = (M, who) => M.sides.filter(s => s.id !== who && !s.out);
  function tgtSide(M, who, tgt){ if(tgt) { const T = sideOf(M, tgt); return T && T.id !== who ? T : null; } const o = others(M, who); return M.sides.length === 2 ? sideOf(M, other(who)) : o[0] || null; }
  const targetOf = (M, who, tgt) => { const T = tgtSide(M, who, tgt); return T ? T.board : null; };   // you throw at ANOTHER island
  const piecesLeft = S => S.board.pieces.filter(p => !p.painted).length;
  function shotsPer(M, who){ return M.mode === 'salvo' ? Math.max(1, piecesLeft(sideOf(M, who))) : 1; }
  function reshuffle(M, who, seed){ if(M.started) return false; const S = sideOf(M, who); S.board = islandFor(M, rng(seed || (M.R() * 4294967296))); return true; }
  // ✋ pp-r2b: drag + turn one piece before the first throw (same rules as the shuffle: in bounds · no overlap · 🗺️ terrain · no-touch) → true when it moved
  function movePiece(M, who, id, r, c, dir){ if(M.started) return false; const S = sideOf(M, who), B = S && S.board, p = B && B.pieces[id]; if(!p) return false;
    if(p.r === r && p.c === c && p.dir === dir) return false; if(!canPlace(B, p.len, r, c, dir, M.noTouch, id, p.k)) return false;
    p.cells.forEach(([y, x]) => { B.who[y * B.n + x] = -1; }); p.r = r; p.c = c; p.dir = dir; p.cells = cellsFor(p.k, r, c, dir); p.cells.forEach(([y, x]) => { B.who[y * B.n + x] = id; }); return true; }
  // ✋ turn = the other way round the first square; if it pokes out / bumps, slide it back along the new line until it fits → the new {r, c, dir} or null
  // 🧩 pp-r4b: a shaped piece turns / flips round its middle; if it pokes out or bumps, the nearest spot (≤ 2 squares away) that fits
  function reshape(M, who, id, o){ const S = sideOf(M, who), B = S && S.board, p = B && B.pieces[id]; if(!p || M.started) return null; o = KINDS[p.k].same[o];
    if(o === KINDS[p.k].same[p.dir]) return {r: p.r, c: p.c, dir: p.dir, same: true};   // a 2×2 (or a T flipped) looks the same
    const mid = cs => [cs.reduce((a, q) => a + q[0], 0) / cs.length, cs.reduce((a, q) => a + q[1], 0) / cs.length], m0 = mid(p.cells), m1 = mid(orient(p.k, o));
    const r0 = Math.round(m0[0] - m1[0]), c0 = Math.round(m0[1] - m1[1]), tries = [];
    for(let dr = -2; dr <= 2; dr++) for(let dc = -2; dc <= 2; dc++) tries.push([dr, dc]); tries.sort((a, b) => (Math.abs(a[0]) + Math.abs(a[1])) - (Math.abs(b[0]) + Math.abs(b[1])));
    for(const [dr, dc] of tries) if(movePiece(M, who, id, r0 + dr, c0 + dc, o)) return {r: r0 + dr, c: c0 + dc, dir: o};
    return null; }
  function mirrorPiece(M, who, id){ const S = sideOf(M, who), B = S && S.board, p = B && B.pieces[id]; if(!p || !canMirror(p.k)) return null; return reshape(M, who, id, p.dir ^ 4); }
  function turnPiece(M, who, id){ const S = sideOf(M, who), B = S && S.board, p = B && B.pieces[id]; if(!p || M.started) return null;
    if(isShape(p.k)) return reshape(M, who, id, (p.dir & 4) | ((p.dir + 1) & 3));
    const dir = p.dir === 'h' ? 'v' : 'h';
    for(let k = 0; k < p.len; k++){ for(const sg of [-1, 1]){ const r = dir === 'v' ? p.r + sg * k : p.r, c = dir === 'h' ? p.c + sg * k : p.c;
      if(movePiece(M, who, id, r, c, dir)) return {r, c, dir}; if(!k) break; } }
    return null; }

  function hitCell(M, S, T, r, c){   // one paintball lands on one open square of T's island (no turn logic)
    const B = T.board, n = B.n, i = r * n + c, id = B.who[i]; S.shots++; B.by[i] = M.sides.indexOf(S);
    let res = 'miss', piece = null;
    if(id >= 0){ piece = B.pieces[id]; piece.hits++; B.shot[i] = 2; B.spot[i] = 0; S.hits++; res = 'hit';
      if(piece.hits >= piece.len){ piece.painted = true; S.painted++; res = 'painted'; } }
    else { B.shot[i] = 1; S.misses++; }
    M.events.push({type: 'shot', who: S.id, tgt: T.id, r, c, res, piece: piece ? piece.id : -1, kind: piece ? piece.k : null, streak: S.streak});
    if(res === 'painted') M.events.push({type: 'painted', who: S.id, tgt: T.id, piece: piece.id, kind: piece.k});
    return {res, piece, r, c};
  }
  function nextTurn(M, who){
    const ids = M.sides.map(s => s.id); let i = ids.indexOf(who);
    for(let k = 0; k < ids.length; k++){ i = (i + 1) % ids.length; if(!M.sides[i].out) break; }
    M.turn = ids[i]; M.left = shotsPer(M, M.turn); if(M.turn === 'me'){ M.round++; if(M.aim) newWind(M); } M.events.push({type: 'turn', who: M.turn, shots: M.left});
  }
  function afterThrow(M, S, T, outs, flare){
    if(!flare){ const h = outs.filter(o => o.res !== 'miss').length;
      if(h){ const before = Math.floor(S.streak / 3); S.streak += h; S.best = Math.max(S.best, S.streak);
        const may = M.power && (isMan(M, S.id) || M.level >= 2);   // 🎇 the rivals earn power balls only from 🔦 Intermediate up
        if(may && Math.floor(S.streak / 3) > before && S.balls.length < 3){ const k = POWER_KINDS[Math.floor(M.R() * 3)]; S.balls.push(k); S.earned++; M.events.push({type: 'earn', who: S.id, ball: k}); } }
      else S.streak = 0; }
    if(!T.out && T.board.pieces.every(p => p.painted)){ T.out = true; M.events.push({type: 'out', who: T.id, by: S.id}); }
    const alive = M.sides.filter(s => !s.out);
    if(alive.length === 1 || !alive.some(s => isMan(M, s.id))){   /* nobody left to play against, or no person left */ M.over = true; M.winner = alive.length === 1 ? alive[0].id : S.id; M.events.push({type: 'win', who: M.winner}); return; }
    M.left--; if(M.left <= 0) nextTurn(M, S.id);
  }
  function shoot(M, who, r, c, tgt){
    if(M.over || M.turn !== who) return null;
    const S = sideOf(M, who), T = tgtSide(M, who, tgt); if(!S || !T || T.out) return null;
    const B = T.board, n = B.n; if(r < 0 || c < 0 || r >= n || c >= n || B.shot[r * n + c]) return null;
    M.started = true;
    const o = hitCell(M, S, T, r, c); afterThrow(M, S, T, [o]);
    return {res: o.res, piece: o.piece};
  }
  // 🎇 a power ball instead of one throw
  function powerCells(M, kind, B, r, c, dir, R){
    const n = B.n, open = (y, x) => y >= 0 && x >= 0 && y < n && x < n && !B.shot[y * n + x], out = [];
    if(kind === 'flare'){ for(let y = r - 1; y <= r + 1; y++) for(let x = c - 1; x <= c + 1; x++) if(open(y, x)) out.push([y, x]); return out; }
    if(kind === 'rainbow'){ const h = dir !== 'v'; let a = (h ? c : r) - 1; a = Math.max(0, Math.min(n - 3, a));
      for(let k = 0; k < 3; k++){ const y = h ? r : a + k, x = h ? a + k : c; if(open(y, x)) out.push([y, x]); } return out; }
    // scatter: the square itself + 3 random open squares around it
    if(open(r, c)) out.push([r, c]);
    const ring = []; for(let y = r - 1; y <= r + 1; y++) for(let x = c - 1; x <= c + 1; x++) if((y !== r || x !== c) && open(y, x)) ring.push([y, x]);
    for(let k = 0; k < 3 && ring.length; k++) out.push(ring.splice(Math.floor(R() * ring.length), 1)[0]);
    return out;
  }
  // the squares a power ball COULD touch (the glow before you throw): 💥 the square + its 8 neighbours · 🔦 3×3 · 🌈 the 3 in a line — open squares only
  function powerArea(B, kind, r, c, dir){ if(kind !== 'scatter') return powerCells(null, kind, B, r, c, dir, null);
    const n = B.n, out = []; for(let y = r - 1; y <= r + 1; y++) for(let x = c - 1; x <= c + 1; x++) if(y >= 0 && x >= 0 && y < n && x < n && !B.shot[y * n + x]) out.push([y, x]); return out; }
  function throwPower(M, who, kind, r, c, opt){
    opt = opt || {}; if(M.over || M.turn !== who || !POWERS[kind]) return null;
    const S = sideOf(M, who), T = tgtSide(M, who, opt.tgt); if(!S || !T || T.out) return null;
    const bi = S.balls.indexOf(kind); if(bi < 0) return null;
    const B = T.board, n = B.n; if(r < 0 || c < 0 || r >= n || c >= n) return null;
    const cells = powerCells(M, kind, B, r, c, opt.dir, M.R); if(!cells.length) return null;
    S.balls.splice(bi, 1); S.powers++; M.started = true;
    if(kind === 'flare'){ let found = 0; cells.forEach(([y, x]) => { const i = y * n + x; if(B.who[i] >= 0){ B.spot[i] = 1; found++; } else B.shot[i] = 3; });
      M.events.push({type: 'flare', who, tgt: T.id, r, c, cells, found}); afterThrow(M, S, T, [], true); return {kind, cells, found, outs: []}; }
    M.events.push({type: 'power', who, tgt: T.id, kind, r, c, cells});
    const outs = cells.map(([y, x]) => hitCell(M, S, T, y, x)); afterThrow(M, S, T, outs);
    return {kind, cells, outs};
  }
  // ---------- 🏹 Catapult Aim (pp-r3a) ----------
  // sigma = a bot's aim wobble (squares) · comp = how much of the wind it allows for · wind = the strongest wind per level (⚡ Hard and up)
  // kid model (tune + 🌱 numbers): wobble 0.32, allows for half the wind. ⚖️ tuned with Test Harness/rounds/pp-r3a/tune_aim.js.
  const AIM = {sigma: [0.6, 0.5, 0.45, 0.38, 0.3, 0.26], comp: [1, 1, 1, 0.6, 0.8, 0.92], wind: [0, 0, 0, 0.8, 1.1, 1.4], kid: 0.32, kidComp: 0.5};
  const r2 = v => Math.round(v * 100) / 100;
  function newWind(M){
    const top = AIM.wind[M.level] || (M.windy ? [0, 0.5, 0.65][M.level] || 0 : 0); if(!top){ M.wind = {x: 0, y: 0}; return M.wind; }
    const a = M.R() * Math.PI * 2, f = top * (0.35 + 0.65 * M.R()); M.wind = {x: r2(Math.cos(a) * f), y: r2(Math.sin(a) * f)};
    M.events.push({type: 'wind', x: M.wind.x, y: M.wind.y}); return M.wind;
  }
  function aimLand(M, tgt, x, y){
    const B = targetOf(M, M.turn, tgt) || (sideOf(M, tgt) || {}).board; if(!B) return null;
    const n = B.n, w = M.wind || {x: 0, y: 0}, wx = x + w.x, wy = y + w.y;
    if(!(wx > -0.35 && wy > -0.35 && wx < n + 0.35 && wy < n + 0.35)) return {sea: true, x: wx, y: wy};
    const c = Math.max(0, Math.min(n - 1, Math.floor(wx))), r = Math.max(0, Math.min(n - 1, Math.floor(wy)));
    if(!B.shot[r * n + c]) return {r, c, x: wx, y: wy};
    let best = -1, bd = 1.25;   // a painted / splashed square: the ball rolls to the nearest open square, else it bounces off into the sea
    for(let i = 0; i < n * n; i++){ if(B.shot[i]) continue; const d = Math.hypot((i % n) + 0.5 - wx, Math.floor(i / n) + 0.5 - wy); if(d < bd - 1e-9){ bd = d; best = i; } }
    return best < 0 ? {sea: true, x: wx, y: wy, bounce: true} : {r: Math.floor(best / n), c: best % n, x: wx, y: wy, bounce: true};
  }
  function aimShot(M, who, x, y, tgt){
    if(M.over || M.turn !== who) return null;
    const S = sideOf(M, who), T = tgtSide(M, who, tgt); if(!S || !T || T.out) return null;
    const L = aimLand(M, T.id, x, y); if(!L) return null; M.started = true;
    if(L.sea){ S.shots++; S.misses++; M.events.push({type: 'shot', who, tgt: T.id, r: -1, c: -1, res: 'sea', piece: -1, kind: null, streak: S.streak});
      afterThrow(M, S, T, [{res: 'miss'}]); return {res: 'sea', piece: null, r: -1, c: -1, x: L.x, y: L.y}; }
    const o = hitCell(M, S, T, L.r, L.c); afterThrow(M, S, T, [o]);
    return {res: o.res, piece: o.piece, r: L.r, c: L.c, x: L.x, y: L.y, bounce: !!L.bounce};
  }
  function gauss(R){ const u = Math.max(1e-9, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function aimAt(M, p, sigma, comp){ const w = M.wind || {x: 0, y: 0}; return {x: p[1] + 0.5 - w.x * comp + gauss(M.R) * sigma, y: p[0] + 0.5 - w.y * comp + gauss(M.R) * sigma}; }
  function botAim(M){ const a = botAct(M); if(!a) return null; const q = aimAt(M, [a.r, a.c], AIM.sigma[M.level], AIM.comp[M.level]); return {x: q.x, y: q.y, tgt: a.tgt, r: a.r, c: a.c}; }
  function takeEvents(M){ const e = M.events; M.events = []; return e; }

  // ---------- 🤖 thinking (works on what a player can SEE: splashes, splats, painted pieces, flare marks, the island shape — never the hidden squares) ----------
  function view(M, who, tgt){
    const B = targetOf(M, who, tgt), n = B.n, open = [], live = [];   // live = splats on pieces not yet fully painted + 🔦 spotted squares
    for(let i = 0; i < n * n; i++){ if(!B.shot[i]){ open.push(i); if(B.spot[i]) live.push(i); } else if(B.shot[i] === 2 && !B.pieces[B.who[i]].painted) live.push(i); }
    const sunk = new Uint8Array(n * n); B.pieces.forEach(p => { if(p.painted) p.cells.forEach(([y, x]) => { sunk[y * n + x] = 1; }); });
    const kinds = B.pieces.filter(p => !p.painted).map(p => p.k);   // a player knows which pieces are still hidden (they were told the fleet)
    return {B, n, open, live, sunk, kinds, lens: kinds.map(k => KINDS[k].thin)};   // 🧩 thin = how narrow a piece is (= len for a straight one)
  }
  function neighbours(V){ const out = new Set(); V.live.forEach(i => { const r = Math.floor(i / V.n), c = i % V.n;
    if(!V.B.shot[i]) out.add(i);   // a 🔦 spotted square is itself the best throw
    D4.forEach(([dy, dx]) => { const y = r + dy, x = c + dx; if(y >= 0 && x >= 0 && y < V.n && x < V.n && !V.B.shot[y * V.n + x]) out.add(y * V.n + x); }); }); return [...out]; }
  function lineTargets(V){   // two+ splats in a row → keep going along that line
    const out = new Set(), n = V.n, isLive = i => V.B.shot[i] === 2 && !V.sunk[i];
    V.live.forEach(i => { if(!V.B.shot[i]){ out.add(i); return; } const r = Math.floor(i / n), c = i % n;
      [[0, 1], [1, 0]].forEach(([dy, dx]) => { const nb = (r + dy) * n + (c + dx);
        if(r + dy < n && c + dx < n && isLive(nb)){ let y = r, x = c; while(y >= 0 && x >= 0 && isLive(y * n + x)){ y -= dy; x -= dx; }
          if(y >= 0 && x >= 0 && !V.B.shot[y * n + x]) out.add(y * n + x);
          y = r; x = c; while(y < n && x < n && isLive(y * n + x)){ y += dy; x += dx; }
          if(y < n && x < n && !V.B.shot[y * n + x]) out.add(y * n + x); } }); });
    return [...out];
  }
  function density(V){   // 🧠 for every hidden piece: every place it could still sit (no splash, no clear, no painted square, the right ground) → count, splats ×20
    const n = V.n, d = new Float64Array(n * n), blocked = i => V.B.shot[i] === 1 || V.B.shot[i] === 3 || V.sunk[i];
    V.kinds.forEach(k => { if(isShape(k)){ shapeDensity(V, k, d, blocked); return; } const len = KINDS[k].len; for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) for(const dir of ['h', 'v']){
      if(dir === 'h' ? c + len > n : r + len > n) continue;
      let ok = true, hit = 0; for(let i = 0; i < len; i++){ const q = dir === 'h' ? r * n + c + i : (r + i) * n + c; if(blocked(q) || !fitsTerrain(V.B, k, q)){ ok = false; break; } if(V.B.shot[q] === 2 || V.B.spot[q]) hit++; }
      if(!ok) continue; const w = 1 + hit * 20;
      for(let i = 0; i < len; i++){ const q = dir === 'h' ? r * n + c + i : (r + i) * n + c; if(!V.B.shot[q]) d[q] += w; } } });
    return d;
  }
  function shapeDensity(V, k, d, blocked){   // 🧩 the same count for a shaped piece: every way round (+ mirrored) at every spot
    const n = V.n; KINDS[k].ors.forEach(o => { const off = orient(k, o), h = Math.max(...off.map(q => q[0])), w = Math.max(...off.map(q => q[1]));
      for(let r = 0; r + h < n; r++) for(let c = 0; c + w < n; c++){ let ok = true, hit = 0; const qs = off.map(([y, x]) => (r + y) * n + c + x);
        for(const q of qs){ if(blocked(q) || !fitsTerrain(V.B, k, q)){ ok = false; break; } if(V.B.shot[q] === 2 || V.B.spot[q]) hit++; }
        if(!ok) continue; const wt = 1 + hit * 20; qs.forEach(q => { if(!V.B.shot[q]) d[q] += wt; }); } }); }
  const pickOf = (list, R) => list[Math.floor(R() * list.length)];
  function parity(V){ const m = Math.min(...(V.lens.length ? V.lens : [2])); const p = V.open.filter(i => ((Math.floor(i / V.n) + i % V.n) % m) === 0); return p.length ? p : V.open; }
  function think(M, who, style, R, tgt){
    const V = view(M, who, tgt); if(!V.open.length) return null; let i;
    if(style === 'random') i = pickOf(V.open, R);
    else if(style === 'follow'){ const nb = neighbours(V); i = nb.length ? pickOf(nb, R) : pickOf(V.open, R); }
    else if(style === 'hunt'){ const ln = lineTargets(V), nb = neighbours(V); i = ln.length ? pickOf(ln, R) : nb.length ? pickOf(nb, R) : pickOf(parity(V), R); }
    else { const d = density(V), order = V.open.slice().sort((a, b) => d[b] - d[a] || a - b), top = order.filter(k => d[k] === d[order[0]]);
      i = M.bot.noise && who !== 'me' && R() < M.bot.noise ? order[Math.min(order.length - 1, 1 + Math.floor(R() * 2))] : pickOf(top, R); }
    return [Math.floor(i / V.n), i % V.n];
  }
  // 👥 which island to throw at: one with a live splat first, else any island still in (2 islands: always the other one)
  function chooseTarget(M, who){
    if(M.sides.length === 2) return other(who);
    const o = others(M, who); if(!o.length) return null;
    const live = o.filter(T => T.board.pieces.some(p => !p.painted && p.hits > 0) || T.board.spot.some((v, i) => v && !T.board.shot[i])), pool = live.length ? live : o;
    // ⚖️ a rival aims at YOU with weight bot.ffa (the other rivals = 1) — on low levels they mostly squabble with each other
    const wt = T => who !== 'me' && isMan(M, T.id) && M.bot.ffa !== undefined ? M.bot.ffa * (M.shapes ? SHAPE_FFA[M.level] : 1) : 1, sum = pool.reduce((a, T) => a + wt(T), 0);
    let x = M.R() * sum; for(const T of pool){ x -= wt(T); if(x < 0) return T.id; } return pool[pool.length - 1].id;
  }
  // ⚖️ pp-r4b (/tmp tune, 150 games a level, 10×10): blobs are easy to finish once found (🌋 💀 got too strong) and the 🔦 line hunter loses its lines (too weak)
  const SHAPE_KIND = [0, 0, -0.15, 0, 0.15, 0.1], SHAPE_FFA = [1, 1, 1, 1.35, 1.3, 1.3];   // 👥 FFA: the rivals look at you a bit more
  function kindSwap(M, who, tgt, p){   // 🌱 kind rivals: a splat-to-be on YOUR island is swapped for a splash
    const kind = M.bot.kind + (M.shapes ? SHAPE_KIND[M.level] || 0 : 0);   // 🧩 pp-r4b: shapes shift the bands a little → a nudge per level
    if(!p || !isMan(M, tgt) || kind <= 0) return p; const TB = sideOf(M, tgt).board; if(TB.who[p[0] * M.n + p[1]] < 0 || M.R() >= kind) return p;
    const V = view(M, who, tgt), empty = V.open.filter(i => TB.who[i] < 0 && !TB.spot[i]); if(!empty.length) return p;
    const i = pickOf(empty, M.R); return [Math.floor(i / M.n), i % M.n];
  }
  function botAct(M){
    const who = M.turn; if(M.over || who === 'me') return null;
    const S = sideOf(M, who), tgt = chooseTarget(M, who); if(!tgt) return null;
    let p = think(M, who, M.bot.k, M.R, tgt); if(!p) return null;
    if(S.balls.length){   // 🎇 use a power ball: 🌈 / 💥 near a live splat, 🔦 while searching
      const V = view(M, who, tgt), live = V.live.length;
      const pick = live ? (S.balls.includes('rainbow') ? 'rainbow' : S.balls.includes('scatter') ? 'scatter' : null) : (S.balls.includes('flare') ? 'flare' : S.balls.includes('scatter') ? 'scatter' : null);
      if(pick){ let dir = 'h';
        if(pick === 'rainbow'){ const n = M.n, B = V.B, lv = i => i >= 0 && i < n * n && (B.shot[i] === 2 && !V.sunk[i]); const i = p[0] * n + p[1];
          dir = (p[1] > 0 && lv(i - 1)) || (p[1] < n - 1 && lv(i + 1)) ? 'h' : (lv(i - n) || lv(i + n)) ? 'v' : (M.R() < 0.5 ? 'h' : 'v'); }
        return {r: p[0], c: p[1], tgt, kind: pick, dir}; }
    }
    p = kindSwap(M, who, tgt, p);
    return {r: p[0], c: p[1], tgt};
  }
  function botPick(M){ const a = botAct(M); return a ? [a.r, a.c] : null; }   // (r0 API: the square only)
  // an honest good player (hunts lines, then where pieces can still fit) — tests, 🤖 demo, the 🌱 "show me" hint
  function autoPick(M, who, tgt){ return think(M, who || 'me', 'prob', M.R, tgt); }
  // 🌱 kid help: the open squares next to an unfinished splat (+ 🔦 spotted squares) — the glow "try around it!"
  function glow(M, who, tgt){ const V = view(M, who || 'me', tgt); const ln = lineTargets(V); return (ln.length ? ln : neighbours(V)).map(i => [Math.floor(i / V.n), i % V.n]); }
  // me = 'auto' (good) · 'random' · 'kid': throws next to a splat (🌱 🐣: always — the glow shows where · 🔦 and up, no glow: 60 % of the time,
  // opt.follow), otherwise anywhere; uses a power ball when it has one
  function simulate(cfg, me, opt){
    const M = newMatch(cfg), follow = opt && opt.follow !== undefined ? opt.follow : M.level <= 1 ? 1 : 0.6; let guard = 0;
    while(!M.over && guard++ < 8 * M.n * M.n * M.players){
      if(M.turn === 'me'){ const tgt = chooseTarget(M, 'me'); let p;
        if(me === 'random') p = think(M, 'me', 'random', M.R, tgt);
        else if(me === 'kid'){ const gl = glow(M, 'me', tgt); p = gl.length && (follow >= 1 || M.R() < follow) ? gl[Math.floor(M.R() * gl.length)] : think(M, 'me', 'random', M.R, tgt); }
        else p = autoPick(M, 'me', tgt);
        if(M.aim){ const q = aimAt(M, p, me === 'auto' ? 0 : AIM.kid, me === 'auto' ? 1 : AIM.kidComp); aimShot(M, 'me', q.x, q.y, tgt); }
        else if(M.me.balls.length && me !== 'random'){ const k = M.me.balls[0]; if(!throwPower(M, 'me', k, p[0], p[1], {tgt, dir: M.R() < 0.5 ? 'h' : 'v'})) shoot(M, 'me', p[0], p[1], tgt); }
        else shoot(M, 'me', p[0], p[1], tgt);
      } else if(M.aim){ const a = botAim(M); if(!a) break; aimShot(M, M.turn, a.x, a.y, a.tgt); }
      else { const a = botAct(M); if(!a) break; if(a.kind){ if(!throwPower(M, M.turn, a.kind, a.r, a.c, {tgt: a.tgt, dir: a.dir})) shoot(M, M.turn, a.r, a.c, a.tgt); } else shoot(M, M.turn, a.r, a.c, a.tgt); }
      takeEvents(M);
    }
    M.guard = guard; return M;
  }

  // ---------- ⏩ Continue: a match as a small plain object and back ----------
  const s01 = a => Array.from(a).join('');
  function pack(M){
    return {v: 1, n: M.n, fleet: M.fleet.slice(), mode: M.mode, level: M.level, noTouch: M.noTouch, players: M.players, seed: M.seed, r: M.R.get(),
      turn: M.turn, left: M.left, round: M.round, started: M.started, over: M.over, winner: M.winner, wind: M.aim ? {x: M.wind.x, y: M.wind.y} : undefined, windy: M.windy ? 1 : undefined, hum: M.hum || undefined,
      sides: M.sides.map(S => ({id: S.id, name: S.name, shots: S.shots, hits: S.hits, misses: S.misses, streak: S.streak, best: S.best, painted: S.painted, out: S.out,
        balls: S.balls.slice(), earned: S.earned, powers: S.powers, pieces: S.board.pieces.map(p => [p.k, p.r, p.c, p.dir, p.hits, p.painted ? 1 : 0]),
        shot: s01(S.board.shot), spot: s01(S.board.spot), by: Array.from(S.board.by).map(v => v < 0 ? '-' : String(v)).join(''), land: S.board.land ? s01(S.board.land) : null}))};
  }
  function unpack(o){
    try {
      if(!o || o.v !== 1 || !FLEETS[o.n] && !(o.fleet && o.fleet.length)) return null; const n = o.n | 0; if(n < 4 || n > 12) return null;
      const R = rng(o.seed); R.set(o.r);
      const M = {n, fleet: o.fleet, mode: o.mode, level: o.level | 0, bot: BOTS[o.level | 0], noTouch: !!o.noTouch, terrain: o.mode === 'terrain', power: o.mode === 'power' && (o.level | 0) < 5,
        players: o.players || o.sides.length, R, seed: o.seed, sides: [], turn: o.turn, left: o.left, over: !!o.over, winner: o.winner || null, events: [], round: o.round || 1, started: !!o.started,
        aim: o.mode === 'aim', wind: o.wind && isFinite(o.wind.x) && isFinite(o.wind.y) ? {x: +o.wind.x, y: +o.wind.y} : {x: 0, y: 0}, windy: !!o.windy, hum: o.hum || null};
      o.sides.forEach(s => { const land = s.land ? Uint8Array.from(s.land.split('').map(Number)) : null, B = newBoard(n, land);
        if(s.shot.length !== n * n) throw new Error('size'); (s.kn || []).forEach(([i, id]) => { B.who[i] = id; });   // 📱 kn = the squares of hidden pieces that everybody has seen (a splat, a flare)
        s.pieces.forEach(([k, r, c, dir, hits, painted]) => { if(!KINDS[k]) throw new Error('kind');
          if(r < 0){ B.pieces.push({id: B.pieces.length, k, len: KINDS[k].len, r: 0, c: 0, dir: isShape(k) ? KINDS[k].ors[0] : 'h', cells: [], hits, painted: false, veil: true}); return; }   // 📱 lk-pt1: a friend's hidden piece, this phone does not know where it is
          const p = put(B, k, r, c, dir); p.hits = hits; p.painted = !!painted; });
        B.shot = Int8Array.from(s.shot.split('').map(Number)); B.spot = Uint8Array.from((s.spot || '').padEnd(n * n, '0').split('').map(Number)); if(s.by) B.by = Int8Array.from(s.by.split('').map(ch => ch === '-' ? -1 : Number(ch)));
        M.sides.push({id: s.id, name: s.name, board: B, shots: s.shots, hits: s.hits, misses: s.misses, streak: s.streak, best: s.best, painted: s.painted, out: !!s.out,
          balls: (s.balls || []).filter(k => POWERS[k]), earned: s.earned || 0, powers: s.powers || 0}); });
      if(M.sides.length < 2 || M.sides[0].id !== 'me' || !sideOf(M, M.turn)) return null;
      M.me = M.sides[0]; M.foe = M.sides[1]; return M;
    } catch(e){ return null; }
  }

  // ---------- 🧩 Paint Puzzles (battleship solitaire): hidden pieces that never touch, a count per row + column, a few squares given — ONE answer ----------
  function solve(P, limit){
    limit = limit || 2; const n = P.n, lens = P.fleet.map(k => KINDS[k].len).sort((a, b) => b - a), given = P.given || [];
    const water = new Uint8Array(n * n), want = []; given.forEach(g => { if(g.v) want.push(g.i); else water[g.i] = 1; });
    const rows = P.rows, cols = P.cols, rs = new Int8Array(n), cs = new Int8Array(n), occ = new Uint8Array(n * n), blk = new Int16Array(n * n);
    const PL = {}; lens.forEach(L => { if(PL[L]) return; const list = PL[L] = [];
      for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) for(const dir of L === 1 ? ['h'] : ['h', 'v']){
        if(dir === 'h' ? c + L > n : r + L > n) continue; const cells = []; let ok = true;
        for(let k = 0; k < L; k++){ const i = dir === 'h' ? r * n + c + k : (r + k) * n + c; if(water[i]){ ok = false; break; } cells.push(i); }
        if(!ok) continue; if(dir === 'h' && rows[r] < L) continue; if(dir === 'v' && cols[c] < L) continue;
        if(cells.some(i => rows[Math.floor(i / n)] < 1 || cols[i % n] < 1)) continue;
        const halo = new Set(); cells.forEach(i => { const y = Math.floor(i / n), x = i % n; for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const yy = y + dy, xx = x + dx; if(yy >= 0 && xx >= 0 && yy < n && xx < n) halo.add(yy * n + xx); } });
        list.push({cells, halo: [...halo]}); } });
    let count = 0; const sols = [];
    const feasible = () => {
      for(const i of want) if(!occ[i] && blk[i]) return false;   // a given piece square that can no longer be covered
      for(let r = 0; r < n; r++){ const need = rows[r] - rs[r]; if(need > 0){ let free = 0; for(let c = 0; c < n; c++){ const i = r * n + c; if(!blk[i] && !water[i]) free++; } if(free < need) return false; } }
      for(let c = 0; c < n; c++){ const need = cols[c] - cs[c]; if(need > 0){ let free = 0; for(let r = 0; r < n; r++){ const i = r * n + c; if(!blk[i] && !water[i]) free++; } if(free < need) return false; } }
      return true; };
    function rec(k, from){
      if(count >= limit) return;
      if(k === lens.length){ for(let r = 0; r < n; r++) if(rs[r] !== rows[r] || cs[r] !== cols[r]) return; for(const i of want) if(!occ[i]) return; count++; sols.push(Uint8Array.from(occ)); return; }
      const L = lens[k], list = PL[L], start = k > 0 && lens[k - 1] === L ? from : 0;
      for(let j = start; j < list.length; j++){
        const pl = list[j]; let ok = true;
        for(const i of pl.cells){ if(blk[i]){ ok = false; break; } }
        if(!ok) continue;
        for(const i of pl.cells){ rs[Math.floor(i / n)]++; cs[i % n]++; }
        for(const i of pl.cells){ if(rs[Math.floor(i / n)] > rows[Math.floor(i / n)] || cs[i % n] > cols[i % n]){ ok = false; break; } }
        if(ok){ pl.cells.forEach(i => { occ[i] = 1; }); pl.halo.forEach(i => { blk[i]++; });
          if(feasible()) rec(k + 1, j + 1);
          pl.cells.forEach(i => { occ[i] = 0; }); pl.halo.forEach(i => { blk[i]--; }); }
        for(const i of pl.cells){ rs[Math.floor(i / n)]--; cs[i % n]--; }
        if(count >= limit) return;
      }
    }
    rec(0, 0);
    return {count, sols};
  }
  // level → kid hints on top of the ones the ONE answer needs: 🌱 a square of every piece · 🐣 2 · 🔦 1 · ⚡ 1 · 🌋 0 · 💀 0
  const PUZ_EXTRA = [9, 2, 1, 1, 0, 0];
  function puzzle(cfg){
    const n = cfg.n || 8, fleet = cfg.fleet || FLEETS[n] || FLEETS[8], lvl = Math.max(0, Math.min(5, cfg.level | 0)), R = rng(cfg.seed || 1);
    const B = placeRandom(n, fleet, R, true), sol = new Uint8Array(n * n); for(let i = 0; i < n * n; i++) sol[i] = B.who[i] >= 0 ? 1 : 0;
    const rows = [], cols = []; for(let k = 0; k < n; k++){ let a = 0, b = 0; for(let j = 0; j < n; j++){ a += sol[k * n + j]; b += sol[j * n + k]; } rows.push(a); cols.push(b); }
    const given = [], has = new Set(), add = i => { if(!has.has(i)){ has.add(i); given.push({i, v: sol[i]}); } };
    const order = B.pieces.slice(); for(let i = order.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }   // Fisher–Yates, seeded
    order.slice(0, PUZ_EXTRA[lvl]).forEach(p => { const [y, x] = p.cells[Math.floor(R() * p.len)]; add(y * n + x); });
    const P = {n, fleet: fleet.slice(), rows, cols, given, sol, pieces: B.pieces.map(p => ({k: p.k, cells: p.cells.map(([y, x]) => y * n + x)})), level: lvl, seed: cfg.seed || 1};
    for(let guard = 0; guard < n * n; guard++){
      const s = solve(P, 2); if(s.count === 1) return P;
      if(s.count === 0) throw new Error('PPE: puzzle has no answer');
      // two answers disagree somewhere → show that square (its TRUE value) — prefer a square where an answer puts a piece the real one doesn't
      const diff = []; for(let i = 0; i < n * n; i++) if(!has.has(i) && (s.sols[0][i] !== s.sols[1][i])) diff.push(i);
      add(diff.length ? diff[Math.floor(R() * diff.length)] : Math.floor(R() * n * n));
    }
    return P;
  }
  const dailySeed = date => hashStr('paintpult-daily:' + String(date).slice(0, 10));
  function dailyPuzzle(date){ const P = puzzle({n: 8, level: 1, seed: dailySeed(date)}); P.daily = String(date).slice(0, 10); return P; }

  return {KINDS, FLEETS, BOTS, FOES, POWERS, POWER_KINDS, LETTERS, coord, rng, hashStr, newBoard, canPlace, placeRandom, makeTerrain, newMatch, shoot, throwPower, movePiece, turnPiece,
    takeEvents, powerArea, botAct, botPick, autoPick, glow, chooseTarget, simulate, reshuffle, shotsPer, piecesLeft, other, others, sideOf, targetOf, tgtSide,
    cellsFor, orient, mirrorPiece, isShape, canMirror, SHAPE_FLEETS,
    pack, unpack, puzzle, dailyPuzzle, dailySeed, solve, PUZ_EXTRA,
    AIM, aimLand, aimShot, botAim, newWind, version: 'pp-r4b'};
})();
