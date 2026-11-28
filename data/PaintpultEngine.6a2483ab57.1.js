
window.PPE = (function(){
  'use strict';
  const KINDS = {
    fort:       {len: 5, icon: '🏰', name: 'Fort'},
    lighthouse: {len: 4, icon: '🗼', name: 'Lighthouse'},
    hut:        {len: 3, icon: '🏠', name: 'Hut'},
    boat:       {len: 3, icon: '⛵', name: 'Sailboat'},
    canoe:      {len: 2, icon: '🛶', name: 'Canoe'}
  };
  // fleet per island size (plan §7: the fleet scales with the size; 10×10 = the classic fleet 5 · 4 · 3 · 3 · 2)
  const FLEETS = {6: ['hut', 'canoe', 'canoe'], 8: ['lighthouse', 'hut', 'boat', 'canoe'], 10: ['fort', 'lighthouse', 'hut', 'boat', 'canoe'],
    12: ['fort', 'lighthouse', 'hut', 'boat', 'canoe', 'canoe']};
  // 🤖 Pinchy per level: how he hunts (plan §7) + 🌱 kindness (a shot that WOULD splat is re-rolled to an empty square this often)
  const BOTS = [
    {k: 'random', kind: 0.6},   // 🌱 Basic: random + very kind
    {k: 'follow', kind: 0.35},  // 🐣 Junior: follows up a splat
    {k: 'hunt', kind: 0},       // 🔦 Intermediate: hunts along the line + checkerboard search
    {k: 'prob', kind: 0, noise: 0.35},   // ⚡ Hard: where can a piece still fit? (sometimes takes the 2nd / 3rd best square)
    {k: 'prob', kind: 0},       // 🌋 Extreme: the best square every time
    {k: 'prob', kind: 0}        // 💀 Hardcore: the best square every time
  ];
  const LETTERS = 'ABCDEFGHIJKL';
  const coord = (r, c) => LETTERS[c] + (r + 1);
  const rng = seed => { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
  const D4 = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  function newBoard(n){ return {n, pieces: [], who: new Int16Array(n * n).fill(-1), shot: new Int8Array(n * n)}; }   // shot: 0 none · 1 splash · 2 splat
  function cellsOf(len, r, c, dir){ const out = []; for(let i = 0; i < len; i++) out.push(dir === 'h' ? [r, c + i] : [r + i, c]); return out; }
  function canPlace(B, len, r, c, dir, noTouch, skip){
    const n = B.n, cs = cellsOf(len, r, c, dir);
    for(const [y, x] of cs){
      if(y < 0 || x < 0 || y >= n || x >= n) return false;
      const w = B.who[y * n + x]; if(w >= 0 && w !== skip) return false;
      if(noTouch) for(let dy = -1; dy <= 1; dy++) for(let dx = -1; dx <= 1; dx++){ const yy = y + dy, xx = x + dx;
        if(yy >= 0 && xx >= 0 && yy < n && xx < n){ const o = B.who[yy * n + xx]; if(o >= 0 && o !== skip) return false; } }
    }
    return true;
  }
  function put(B, k, r, c, dir){
    const len = KINDS[k].len, id = B.pieces.length, cells = cellsOf(len, r, c, dir);
    cells.forEach(([y, x]) => { B.who[y * B.n + x] = id; });
    B.pieces.push({id, k, len, r, c, dir, cells, hits: 0, painted: false});
  }
  function placeRandom(n, fleet, R, noTouch){
    for(let tries = 0; tries < 400; tries++){
      const B = newBoard(n); let ok = true;
      for(const k of fleet.slice().sort((a, b) => KINDS[b].len - KINDS[a].len)){
        const len = KINDS[k].len; let done = false;
        for(let t = 0; t < 300 && !done; t++){ const dir = R() < 0.5 ? 'h' : 'v', r = Math.floor(R() * n), c = Math.floor(R() * n);
          if(canPlace(B, len, r, c, dir, noTouch)){ put(B, k, r, c, dir); done = true; } }
        if(!done){ ok = false; break; }
      }
      if(ok) return B;
    }
    if(noTouch) return placeRandom(n, fleet, R, false);
    throw new Error('PPE: fleet does not fit');
  }

  function newMatch(cfg){
    const n = cfg.n || 10, fleet = cfg.fleet || FLEETS[n] || FLEETS[10], R = rng(cfg.seed || 1), lvl = Math.max(0, Math.min(5, cfg.level | 0));
    const side = name => ({name, board: placeRandom(n, fleet, R, !!cfg.noTouch), shots: 0, hits: 0, misses: 0, streak: 0, best: 0, painted: 0});
    const M = {n, fleet, mode: cfg.mode || 'classic', level: lvl, bot: BOTS[lvl], noTouch: !!cfg.noTouch, R, seed: cfg.seed || 1,
      me: side('me'), foe: side('bot'), turn: cfg.first || 'me', left: 1, over: false, winner: null, events: [], round: 1, started: false};
    M.left = shotsPer(M, M.turn);
    return M;
  }
  const other = who => who === 'me' ? 'bot' : 'me';
  const sideOf = (M, who) => who === 'me' ? M.me : M.foe;
  const targetOf = (M, who) => who === 'me' ? M.foe.board : M.me.board;   // you throw at the OTHER island
  const piecesLeft = S => S.board.pieces.filter(p => !p.painted).length;
  function shotsPer(M, who){ return M.mode === 'salvo' ? Math.max(1, piecesLeft(sideOf(M, who))) : 1; }
  function reshuffle(M, who, seed){ if(M.started) return false; const S = sideOf(M, who); S.board = placeRandom(M.n, M.fleet, rng(seed || (M.R() * 4294967296)), M.noTouch); return true; }

  function shoot(M, who, r, c){
    if(M.over || M.turn !== who) return null;
    const B = targetOf(M, who), n = B.n; if(r < 0 || c < 0 || r >= n || c >= n || B.shot[r * n + c]) return null;
    M.started = true;
    const S = sideOf(M, who), id = B.who[r * n + c]; S.shots++;
    let res = 'miss', piece = null;
    if(id >= 0){
      piece = B.pieces[id]; piece.hits++; B.shot[r * n + c] = 2; S.hits++; S.streak++; S.best = Math.max(S.best, S.streak); res = 'hit';
      if(piece.hits >= piece.len){ piece.painted = true; S.painted++; res = 'painted'; }
    } else { B.shot[r * n + c] = 1; S.misses++; S.streak = 0; }
    M.events.push({type: 'shot', who, r, c, res, piece: piece ? piece.id : -1, kind: piece ? piece.k : null, streak: S.streak});
    if(res === 'painted') M.events.push({type: 'painted', who, piece: piece.id, kind: piece.k});
    if(B.pieces.every(p => p.painted)){ M.over = true; M.winner = who; M.events.push({type: 'win', who}); return {res, piece}; }
    M.left--;
    if(M.left <= 0){ M.turn = other(who); M.left = shotsPer(M, M.turn); if(M.turn === 'me') M.round++; M.events.push({type: 'turn', who: M.turn, shots: M.left}); }
    return {res, piece};
  }
  function takeEvents(M){ const e = M.events; M.events = []; return e; }

  // ---------- 🤖 thinking (works on what a player can SEE: splashes, splats, painted pieces — never the hidden squares) ----------
  function view(M, who){   // what `who` knows about the island they throw at
    const B = targetOf(M, who), n = B.n, open = [], live = [];   // live = splats on pieces not yet fully painted
    for(let i = 0; i < n * n; i++){ if(!B.shot[i]) open.push(i); else if(B.shot[i] === 2 && !B.pieces[B.who[i]].painted) live.push(i); }
    const sunk = new Uint8Array(n * n); B.pieces.forEach(p => { if(p.painted) p.cells.forEach(([y, x]) => { sunk[y * n + x] = 1; }); });
    const lens = B.pieces.filter(p => !p.painted).map(p => p.len);   // a player knows which pieces are still hidden (they were told the fleet)
    return {B, n, open, live, sunk, lens};
  }
  function neighbours(V){ const out = new Set(); V.live.forEach(i => { const r = Math.floor(i / V.n), c = i % V.n;
    D4.forEach(([dy, dx]) => { const y = r + dy, x = c + dx; if(y >= 0 && x >= 0 && y < V.n && x < V.n && !V.B.shot[y * V.n + x]) out.add(y * V.n + x); }); }); return [...out]; }
  function lineTargets(V){   // two+ splats in a row → keep going along that line
    const out = new Set(), n = V.n, isLive = i => V.B.shot[i] === 2 && !V.sunk[i];
    V.live.forEach(i => { const r = Math.floor(i / n), c = i % n;
      [[0, 1], [1, 0]].forEach(([dy, dx]) => { const nb = (r + dy) * n + (c + dx);
        if(r + dy < n && c + dx < n && isLive(nb)){ let y = r, x = c; while(y >= 0 && x >= 0 && isLive(y * n + x)){ y -= dy; x -= dx; }
          if(y >= 0 && x >= 0 && !V.B.shot[y * n + x]) out.add(y * n + x);
          y = r; x = c; while(y < n && x < n && isLive(y * n + x)){ y += dy; x += dx; }
          if(y < n && x < n && !V.B.shot[y * n + x]) out.add(y * n + x); } }); });
    return [...out];
  }
  function density(V){   // 🧠 for every hidden piece length: every place it could still sit (no splash, no painted square) → count, splats count ×20
    const n = V.n, d = new Float64Array(n * n), blocked = i => V.B.shot[i] === 1 || V.sunk[i];
    V.lens.forEach(len => { for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) for(const dir of ['h', 'v']){
      if(dir === 'h' ? c + len > n : r + len > n) continue;
      let ok = true, hit = 0; for(let i = 0; i < len; i++){ const k = dir === 'h' ? r * n + c + i : (r + i) * n + c; if(blocked(k)){ ok = false; break; } if(V.B.shot[k] === 2) hit++; }
      if(!ok) continue; const w = 1 + hit * 20;
      for(let i = 0; i < len; i++){ const k = dir === 'h' ? r * n + c + i : (r + i) * n + c; if(!V.B.shot[k]) d[k] += w; } } });
    return d;
  }
  const pickOf = (list, R) => list[Math.floor(R() * list.length)];
  function parity(V){ const m = Math.min(...(V.lens.length ? V.lens : [2])); const p = V.open.filter(i => ((Math.floor(i / V.n) + i % V.n) % m) === 0); return p.length ? p : V.open; }
  function think(M, who, style, R){
    const V = view(M, who); if(!V.open.length) return null; let i;
    if(style === 'random') i = pickOf(V.open, R);
    else if(style === 'follow'){ const nb = neighbours(V); i = nb.length ? pickOf(nb, R) : pickOf(V.open, R); }
    else if(style === 'hunt'){ const ln = lineTargets(V), nb = neighbours(V); i = ln.length ? pickOf(ln, R) : nb.length ? pickOf(nb, R) : pickOf(parity(V), R); }
    else { const d = density(V), order = V.open.slice().sort((a, b) => d[b] - d[a] || a - b), top = order.filter(k => d[k] === d[order[0]]);
      i = M.bot.noise && who === 'bot' && R() < M.bot.noise ? order[Math.min(order.length - 1, 1 + Math.floor(R() * 2))] : pickOf(top, R); }
    return [Math.floor(i / V.n), i % V.n];
  }
  function botPick(M){
    let p = think(M, 'bot', M.bot.k, M.R);
    if(p && M.bot.kind && M.me.board.who[p[0] * M.n + p[1]] >= 0 && M.R() < M.bot.kind){   // 🌱 kind Pinchy: a splat-to-be is swapped for a splash
      const V = view(M, 'bot'), empty = V.open.filter(i => M.me.board.who[i] < 0); if(empty.length){ const i = pickOf(empty, M.R); p = [Math.floor(i / M.n), i % M.n]; } }
    return p;
  }
  // an honest good player (hunts lines, then where pieces can still fit) — tests, 🤖 demo, the 🌱 "show me" hint
  function autoPick(M, who){ return think(M, who || 'me', 'prob', M.R); }
  // 🌱 kid help: the open squares next to an unfinished splat (the glow "try around it!")
  function glow(M, who){ const V = view(M, who || 'me'); const ln = lineTargets(V); return (ln.length ? ln : neighbours(V)).map(i => [Math.floor(i / V.n), i % V.n]); }
  function simulate(cfg, me){   // me = 'auto' (good) · 'random' · 'kid' (glow-follower that otherwise throws at random)
    const M = newMatch(cfg); let guard = 0;
    while(!M.over && guard++ < 4 * M.n * M.n){
      if(M.turn === 'me'){ let p;
        if(me === 'random') p = think(M, 'me', 'random', M.R);
        else if(me === 'kid'){ const gl = glow(M, 'me'); p = gl.length ? gl[Math.floor(M.R() * gl.length)] : think(M, 'me', 'random', M.R); }
        else p = autoPick(M, 'me');
        shoot(M, 'me', p[0], p[1]);
      } else { const p = botPick(M); shoot(M, 'bot', p[0], p[1]); }
      takeEvents(M);
    }
    return M;
  }
  return {KINDS, FLEETS, BOTS, LETTERS, coord, rng, newBoard, canPlace, placeRandom, newMatch, shoot, takeEvents, botPick, autoPick, glow, simulate,
    reshuffle, shotsPer, piecesLeft, other, sideOf, targetOf, version: 'paintpult-r0'};
})();
