
(function(){
'use strict';
if(window.PTL) return;
const MODES_ON = ['classic', 'salvo', 'aim', 'terrain', 'power', 'ffa'], IDS = ['me', 'bot', 'bot2', 'bot3'], LOST = 45000, AWAY = 10, SOON = 0.9;
let X = null, wired = false, solo0 = null;   // solo0 = the setup page's own picks, put back when the room game ends
const live = () => !!(X && G && G.net === HOOK), linked = () => !!(X && !X.solo && Link.status() !== 'idle' && Link.status() !== 'closed');
const send = (k, d, to) => { if(!X || X.solo) return; d.id = X.id; try{ Link.send(k, d, to == null ? {sure: true} : {sure: true, to}); }catch(e){} };
const crowd = () => (Link.players() || []).filter(p => p.name && p.on && !p.screen).sort((a, b) => a.seat - b.seat);
const nameOf = i => X.seats[i].name, friends = () => X.seats.map((s, i) => i).filter(i => i !== X.me), modeOf = k => MODES.find(m => m.k === k);
const err = t => { UISound.play('error'); UI.toast(t); };
const seatOf = id => (IDS.indexOf(id) + X.me) % X.np;                       // an island's name on THIS phone → its true number
const turned = (id, j) => id ? IDS[(IDS.indexOf(id) - j + X.np) % X.np] : id;   // an island's name on the boss's phone → its name on phone j
const robot = k => PPE.FOES[(k || 1) - 1], friendName = i => (i < X.seats.length ? nameOf(i) : robot(i).icon + ' ' + robot(i).name);

/* ---------- the room on the cover: what we play ---------- */
function room(){ let r = {}; try{ r = JSON.parse(ls.get('room') || '{}') || {}; }catch(e){}
  return {mode: MODES_ON.includes(r.mode) ? r.mode : 'classic', lvl: LEVELS[r.lvl] && canPlay(r.lvl) ? r.lvl : 0, size: MAP_SIZES.some(m => m.k === r.size) ? r.size : 'std',
    world: window.PPW ? PPW.world(r.world || PICK.world).k : 'sea', shapes: r.shapes ? 1 : 0, isl: r.isl === 4 ? 4 : 3}; }
function pick(k, v){ if(k === 'mode' && !MODES_ON.includes(v)) return; const r = room(); r[k] = v; ls.set('room', JSON.stringify(r)); }
function rows(){ const r = room(), row = (k, icon, label, title, opts) => ({k, icon, label, title, cur: r[k], opts, pick: (v, done) => { pick(k, v); done(); }}), n = levelFor(r.lvl, r.size).n;
  const breeze = r.mode === 'aim' ? ['no wind', 'no wind', 'no wind', '💨 wind', '💨 strong wind', '💨 wild wind'] : null;
  const out = [row('mode', '🎮', 'Game', 'Pick a way to play', MODES_ON.map(k => ({v: k, ic: modeOf(k).icon, name: modeOf(k).name, sub: k === 'ffa' ? '2 to 4 phones, robots fill the empty islands' : '2 phones · ' + modeOf(k).sub}))),
    row('lvl', '🎚️', 'Level', '', LEVELS.map((L, i) => ({v: i, ic: L.emoji, name: L.name, sub: L.n + '×' + L.n + ' island · ' + (breeze ? breeze[i] : L.help ? 'glow helps after a splat' : 'no glow') , lock: !canPlay(i)}))),
    row('size', '🗺️', 'Island', '', MAP_SIZES.map(m => ({v: m.k, ic: m.icon, name: m.k === 'std' ? LEVELS[r.lvl].n + ' × ' + LEVELS[r.lvl].n : m.name, sub: m.k === 'std' ? "The level's own island" : m.sub.split(' · ×')[0]})))];
  if(r.mode === 'ffa') out.push(row('isl', '🏝️', 'Islands', 'How many islands?', [3, 4].map(k => ({v: k, ic: '🏝️', name: k + ' islands', sub: 'Pinchy and his friends take the islands without a phone'}))));
  if(window.PPW) out.push(row('world', '🌍', 'World', 'Where are the islands?', PPW.WORLDS.filter(w => !w.soon).map(w => ({v: w.k, ic: w.icon, name: w.name, sub: w.sub}))));
  out.push(row('shapes', '🧩', 'Pieces', 'What do we hide?', [{v: 0, ic: '⛵', name: 'Straight pieces', sub: 'Boats and buildings in a line'}, {v: 1, ic: '🏯', name: 'Shapes', sub: '2×4, L and T shapes · ' + n + '×' + n + ' island'}]));
  return {rows: out, locked: false}; }
let R_ = null;
function ROOM(){ return R_ = R_ || {game: 'Paintpult', title: '🏝️ Paintpult', page: 'paintpult', kind: 'paintpult', seats: 4, min: 2, url: WEBAPP_URL + '?page=paintpult', bot: false,
  name: () => S.player, av: () => myAvatar(), drawAvatar: (cv, p) => drawPreviewCanvas(cv, myAvatar(p.name), {name: p.name, t: 1}),
  label: () => { const r = room(), m = modeOf(r.mode); return '🏝️ Paintpult · ' + m.icon + ' ' + m.name + ' · ' + LEVELS[r.lvl].name; },
  how: 'Gameroom → 🏝️ Paintpult → 📱 Own devices → 🔗 Join · or scan', picks: () => {},
  canStart: () => { const r = room(); return r.mode !== 'ffa' && crowd().length > 2 ? modeOf(r.mode).icon + ' That way to play is for 2. Pick 👥 Free-for-All for everyone!' : ''; }, onStart: () => go()}; }

/* ---------- start ---------- */
// one paint per island, the same on every phone: the colour of each player's clothes, or the free colour farthest from the ones already taken
function paints(names, np){ if(!window.PPW) return null; const got = [];
  for(let k = 0; k < np; k++){ let c = k === 0 ? myCol() : k < names.length ? PPW.nearest(paintOf(myAvatar(names[k]))) : PPW.col(PPW.RIVAL_DEF[robot(k).id]);
    if(got.some(t => t.k === c.k || PPW.dist(t.hex, c.hex) < 0.12)) c = PPW.COLOURS.filter(q => !got.some(t => t.k === q.k)).map(q => [Math.min(...got.map(t => PPW.dist(t.hex, q.hex))), q]).sort((a, b) => b[0] - a[0])[0][1];
    got.push(c); }
  return got.map(c => c.k); }
function go(again){
  if(!Link.isHost()) return; const r = room(), no = ROOM().canStart(), rest = crowd().filter(p => p.seat !== Link.seat()).slice(0, 3);
  if(!rest.length) return err('📡 Wait for a friend to join'); if(no) return err(no);
  const seats = [{name: S.player, ls: Link.seat()}].concat(rest.map(p => ({name: p.name, ls: p.seat}))), np = r.mode === 'ffa' ? Math.max(r.isl, seats.length) : 2, first = again && X ? (X.cfg.first + 1) % np : 0;   // the first throw goes round after every game
  const cfg = {id: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), mode: r.mode, lvl: r.lvl, size: r.size, world: r.world, shapes: r.shapes, np, first, seats, cols: paints(seats.map(s => s.name), np)};
  const M = PPE.newMatch({n: levelFor(r.lvl, r.size).n, mode: r.mode, level: r.lvl, seed: (Date.now() >>> 0) ^ Math.floor(Math.random() * 0x7fffffff), players: np, first: IDS[first], windy: r.world === 'sky', shapes: !!r.shapes, hum: IDS.slice(0, seats.length)});
  start(cfg, 0, true, M); friends().forEach(sendGo);
}
const sendGo = i => { const T = X.after || G.M; send('ptgo', {cfg: X.cfg, you: i, ph: G.phase === 'battle' ? 'battle' : 'hide', snap: seen(T, i), n: X.n, rd: X.rd}, X.seats[i].ls); };
function start(cfg, me, boss, M){
  solo0 = solo0 || {who: S.player, pick: Object.assign({}, PICK)};
  X = {id: cfg.id, cfg, me, boss, solo: false, np: cfg.np, seats: cfg.seats, rd: {}, away: {}, hot: {}, n: 0, got: 0, after: null, Q: [], tap: {}, sent: 0, lost: 0, beat: 0, wait: 0, M};
  HOOK.go = false; Object.assign(PICK, {mode: cfg.mode, lvl: cfg.lvl, size: cfg.size, world: cfg.world, shapes: !!cfg.shapes, noTouch: false, players: cfg.np});
  if(Cover) Cover.hide(); startGame(cfg.lvl, null, HOOK);
}

/* ---------- 🫣 what one phone may see: the match packed, turned round for phone j, without the secrets ---------- */
function seen(M, j){ const o = PPE.pack(M), np = X.np; o.seed = o.r = 1; o.turn = turned(o.turn, j); o.winner = turned(o.winner, j); o.hum = o.hum && o.hum.map(id => turned(id, j));
  o.sides = o.sides.map((s, k) => { const q = (k + j) % np, B = M.sides[q].board, t = Object.assign({}, o.sides[q], {id: IDS[k]}); t.by = Array.from(B.by, v => v < 0 ? '-' : String((v - j + np) % np)).join('');
    if(!k || M.over) return t; t.balls = []; t.kn = []; B.who.forEach((id, i) => { if(id >= 0 && !B.pieces[id].painted && (B.shot[i] === 2 || B.spot[i])) t.kn.push([i, id]); });
    t.pieces = t.pieces.map(p => p[5] ? p : [p[0], -1, -1, 0, p[4], 0]); return t; });
  return o; }
// a friend's phone: the match as sent → into the match on screen (the same objects stay, the 3D view holds on to them)
const SIDE = ['shots', 'hits', 'misses', 'streak', 'best', 'painted', 'out', 'balls', 'earned', 'powers'];
function sync(o){ const M = G.M, U = PPE.unpack(o); if(!U) return; ['turn', 'left', 'over', 'winner', 'round', 'started', 'wind'].forEach(k => { M[k] = U[k]; });
  M.sides.forEach((A, i) => { const V = U.sides[i]; SIDE.forEach(k => { A[k] = V[k]; }); ['who', 'shot', 'spot', 'by', 'land'].forEach(k => { A.board[k] = V.board[k]; }); A.board.pieces.forEach((p, k) => { p.veil = false; Object.assign(p, V.board.pieces[k]); }); }); }

/* ---------- one paintball: the boss knows what it will do before it flies ---------- */
function play(M, p){   // on a copy of the match → {la, out, ev, M}
  const C = PPE.unpack(PPE.pack(M)); C.shapes = M.shapes; const lite = L => L.map(o => ({res: o.res, r: o.r, c: o.c, piece: o.piece ? o.piece.id : -1})); let la = null, outs = null, pw = null, sea = null;
  if(p.aim){ la = PPE.aimLand(C, p.tgt, p.ax, p.ay); const s = PPE.aimShot(C, p.who, p.ax, p.ay, p.tgt); if(!s) return null; if(s.res === 'sea'){ outs = []; sea = {x: s.x, y: s.y}; } else outs = lite([{res: s.res, piece: s.piece, r: s.r, c: s.c}]); }
  else { if(p.kind){ const w = PPE.throwPower(C, p.who, p.kind, p.r, p.c, {tgt: p.tgt, dir: p.dir}); if(w){ pw = {cells: w.cells, found: w.found || 0}; outs = lite(w.outs); } }
    if(!pw){ const s = PPE.shoot(C, p.who, p.r, p.c, p.tgt); if(!s) return null; outs = lite([{res: s.res, piece: s.piece, r: p.r, c: p.c}]); } }
  return {la, out: {outs, pw, sea}, ev: PPE.takeEvents(C).filter(e => ['turn', 'earn', 'out', 'win', 'wind'].includes(e.type)), M: C}; }
const bare = p => ({who: p.who, tgt: p.tgt, r: p.r, c: p.c, kind: p.kind || undefined, dir: p.dir, aim: p.aim ? 1 : undefined, ax: p.ax, ay: p.ay});
function tell(p){ const R = play(G.M, p); if(!R) return; X.n++; X.after = R.M; X.wait = 0; X.tap = {};
  friends().forEach(i => { if(X.away[i]) return; const t = id => turned(id, i), q = bare(p); q.who = t(q.who); q.tgt = t(q.tgt);
    send('ptev', {n: X.n, p: q, la: R.la, out: R.out, ev: R.ev.map(e => Object.assign({}, e, e.who ? {who: t(e.who)} : {}, e.by ? {by: t(e.by)} : {})), st: seen(R.M, i)}, X.seats[i].ls); }); }
function onTap(d, i){ if(!X.boss || i < 1 || !d.p || G.phase !== 'battle') return; if(d.n === X.n){ X.tap[i] = d.p; return; } sendGo(i); }
function tapNow(){ const i = seatOf(G.M.turn), d = X.tap[i]; if(!d) return; X.tap = {}; const p = bare(d), k = d.tgt | 0; p.who = IDS[i]; p.tgt = IDS[k]; p.aim = !!G.M.aim; p.r |= 0; p.c |= 0; if(p.aim && !(isFinite(p.ax) && isFinite(p.ay)) || k < 0 || k >= X.np || k === i || !play(G.M, p)) return sendGo(i);
  foeThrow(p.who, Object.assign(p, {x: p.ax, y: p.ay})); }
const mine = k => { const B = G.M.me.board; return k === 'land' ? (B.land ? Array.from(B.land).join('') : null) : B.pieces.map(p => [p.r, p.c, p.dir]); };

/* ---------- a friend's phone: show what the boss sent ---------- */
function onThrow(d){ if(X.boss || G.phase !== 'battle' || d.n <= X.got) return; if(d.n > X.got + 1) return ask(); X.got = d.n; X.Q.push(d); }   // got = the last one that came in · X.n = the last one that landed
const ask = () => { if(X.boss) return; X.sent = X.sent && Date.now(); send('ptask', {}); };
function stand(){ G.balls = []; G.pending = null; G.busy = false; }   // whatever was in the air is put down
function quick(q){ X.n = q.n; X.got = Math.max(X.got, q.n); const M = G.M; sync(q.st); M.events = []; if(!M.over && PPE.sideOf(M, G.tgt).out) G.tgt = PPE.others(M, 'me')[0].id; buildTabs(); dockBalls(); tabsMark(); radioShow(); if(M.over && !G.endAt){ G.endAt = G.t + 1.3; G.endActAt = G.t + 0.5; } }
function resync(d){ if(d.rd) X.rd = d.rd; if(G.done || G.ended) return; X.Q = []; X.sent = 0; X.got = d.n; if(d.ph === 'battle'){ stand(); if(G.phase !== 'battle'){ sync(d.snap); fight(); } quick({n: d.n, st: d.snap}); if(!G.M.over) peek(G.M.turn === 'me' ? 'foe' : 'me'); return; }
  if(G.phase === 'ready') sendReady(); else waiting(); }

/* ---------- hiding the pieces, all at the same time ---------- */
const sendReady = () => send('ptready', {p: mine(), land: mine('land')});
const missed = i => X.away[i] && Date.now() - X.away[i] > AWAY * 1000;   // a short blink of the line while hiding is not a reason to start without them
function waiting(){ const left = X.seats.map((s, i) => i).filter(i => i !== X.me && !X.rd[i] && !missed(i)).map(nameOf); if(G.phase === 'ready') $('pp-tip').textContent = left.length ? '⏳ Your pieces are hidden. Waiting for ' + left.join(' and ') + '…' : '⏳ Everybody is ready!'; layout(); }
function onReady(d, i){ if(!X.boss || i < 1 || G.phase === 'battle' || !lay(i, d)) return; X.rd[i] = 1; send('ptrd', {rd: X.rd}); waiting(); allReady(); }
function lay(i, d){   // a friend's island: only if every piece really fits
  const M = G.M, A = M.sides[i], n = M.n, L = A.board.pieces; if(!Array.isArray(d.p) || d.p.length !== L.length) return false;
  const land = M.terrain && typeof d.land === 'string' && d.land.length === n * n ? Uint8Array.from(d.land, ch => ch === '1' ? 1 : 0) : A.board.land, B = PPE.newBoard(n, land);
  for(let q = 0; q < L.length; q++){ const k = L[q].k, [r, c, dir] = d.p[q] || [], sh = PPE.isShape(k); if(![r, c].every(Number.isInteger) || !(sh ? PPE.KINDS[k].ors.includes(dir) : dir === 'h' || dir === 'v') || !PPE.canPlace(B, L[q].len, r, c, dir, M.noTouch, undefined, k)) return false; setPiece(B, {id: q, k, len: L[q].len, hits: 0, painted: false}, r, c, dir); }
  A.board = B; return true; }
function setPiece(B, p, r, c, dir){ Object.assign(p, {r, c, dir, cells: PPE.cellsFor(p.k, r, c, dir), veil: false}); p.cells.forEach(([y, x]) => { B.who[y * B.n + x] = p.id; }); B.pieces[p.id] = p; }
function allReady(){ if(!X.boss || G.phase !== 'ready' || X.seats.some((s, i) => !X.rd[i] && !missed(i))) return; fight(); friends().forEach(i => { if(!X.away[i]) send('ptfight', {snap: seen(G.M, i), n: X.n}, X.seats[i].ls); }); }
function fight(){ HOOK.go = true; $('pp-hide').classList.remove('pp-wait'); G.phase = 'ready'; startBattle(); if(G.M.turn !== 'me' && V.fly) setTimeout(() => { if(live() && G.M.turn !== 'me' && !G.M.over) peek('me'); }, 1200); }

/* ---------- 📶 somebody is gone · back · the host is gone ---------- */
const HELP = '🦀 Pinchy';
function gone(i){ if(X.away[i]) return; X.away[i] = Date.now(); X.hot[i] = 0; delete X.tap[i]; if(!G.M.over) UI.toast('📶 ' + nameOf(i) + ' stepped out. ' + HELP + ' throws for them soon'); if(G.phase !== 'battle') waiting(); }
function back(i){ if(G.phase !== 'battle') delete X.rd[i];   /* a page that was opened again hides its pieces again, one that is still waiting says so by itself */ if(X.away[i]){ delete X.away[i]; if(!G.M.over) UI.toast('👋 ' + nameOf(i) + ' is back!'); } sendGo(i); if(G.phase !== 'battle') waiting(); }
function alone(){ if(!live() || X.boss) return; X.Q.splice(0).concat(G.balls.map(b => b.net), G.pending && G.pending.net).filter(q => q && q.n > X.n).sort((a, b) => a.n - b.n).forEach(quick);   // what the boss already said still counts
  const M = G.M; X.boss = X.solo = true; X.sent = 0; G.balls = []; if(!G.pending || G.pending.net) stand(); else G.pending.hold = false; if(M.over) return;
  hideAgain(M); if(G.pending && !play(M, G.pending)) stand(); M.R = PPE.rng((Date.now() >>> 0) ^ 0x71a5); M.hum = ['me']; friends().forEach(i => { X.away[i] = X.hot[i] = 1; }); if(M.turn !== 'me') G.wait = G.t + 1.2;
  UI.toast('📶 ' + nameOf(0) + ' is gone. ' + HELP + ' plays on with you!'); if(G.phase === 'ready') fight(); }
// the hidden pieces of the others, put back by chance so that they fit everything seen so far: every splat and flare square stays covered by its own piece, no piece lies on a splash
function hideAgain(M){ M.sides.slice(1).forEach(A => { const B = A.board, n = B.n, todo = B.pieces.filter(p => p.veil); if(!todo.length) return;
    const seenBy = p => { const out = []; B.who.forEach((id, i) => { if(id === p.id) out.push(i); }); return out; }, L = todo.map(p => ({p, must: seenBy(p)})).sort((a, b) => b.must.length - a.must.length || b.p.len - a.p.len);
    let left = 6000; const lift = (p, must) => p.cells.forEach(([y, x]) => { if(!must.includes(y * n + x)) B.who[y * n + x] = -1; });
    const fits = (q, near) => { const {p, must} = q, list = [], dirs = PPE.isShape(p.k) ? PPE.KINDS[p.k].ors : ['h', 'v'];
      for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) for(const dir of dirs){ if(!PPE.canPlace(B, p.len, r, c, dir, near, p.id, p.k)) continue; const cs = PPE.cellsFor(p.k, r, c, dir).map(([y, x]) => y * n + x);
        if(must.every(i => cs.includes(i)) && cs.every(i => must.includes(i) || !B.shot[i])) list.push([Math.random(), r, c, dir]); }
      return list.sort((a, b) => a[0] - b[0]); };
    const rec = (k, near) => { if(k === L.length) return true; for(const [, r, c, dir] of fits(L[k], near)){ if(--left < 0) return false; setPiece(B, L[k].p, r, c, dir); if(rec(k + 1, near)) return true; lift(L[k].p, L[k].must); } return false; };
    if(!rec(0, M.noTouch)){ left = 6000; rec(0, false); } }); }

/* ================= what Paintpult.html asks of an own-phones game (G.net) ================= */
const HOOK = {go: false,
  match: () => X.M,
  teams(){ const o = {}; for(let k = 0; k < X.np; k++) o[IDS[k]] = PPW.col(X.cfg.cols[(k + X.me) % X.np]); return o; },
  pals(){ const o = {}; X.pals = {}; for(let k = 1; k < X.np; k++){ const i = (k + X.me) % X.np; if(i < X.seats.length) o[IDS[k]] = {key: IDS[k], who: {name: nameOf(i), av: myAvatar(nameOf(i))}, act: null}; } return o; },
  rival(id){ if(!X || !IDS.includes(id)) return null; const i = seatOf(id); return i < X.seats.length ? {id, name: nameOf(i), icon: '🧑‍🎨', tab: nameOf(i).length > 8 ? nameOf(i).slice(0, 7) + '…' : nameOf(i)} : robot(i); },
  hello(){ const M = G.M, R = rivalOf(M.turn), who = M.turn === 'me' ? '🎯 You throw first!' : R.icon + ' ' + R.name + ' throws first.'; return M.sides.length > 2 ? '👥 ' + who + ' The last island standing wins' : who + ' Find the ' + M.foe.board.pieces.length + ' pieces ' + rivalOf('bot').name + ' has hidden'; },
  ready(){ if(G.phase !== 'hide') return; G.phase = 'ready'; G.place = null; X.rd[X.me] = 1; $('pp-hide').classList.add('pp-wait'); UISound.play('pop'); waiting(); if(X.boss){ send('ptrd', {rd: X.rd}); if(X.solo) fight(); else allReady(); } else sendReady(); },
  can(){ if(X.boss) return true; if(X.sent || X.Q.length) return false; if(Link.status() === 'reconnecting'){ say('📶 Finding the room again…', 'small'); return false; } return true; },
  threw(P){ if(X.boss){ if(!X.solo) tell(P); return; } if(P.net) return; P.hold = true; X.sent = Date.now(); const q = bare(P); q.tgt = seatOf(P.tgt); delete q.who; send('pttap', {n: X.n, p: q}); },   // tgt travels as the island's true number
  far(){ if(!X.boss) return true; const i = seatOf(G.M.turn); if(i >= X.seats.length) return false; if(!X.away[i]){ X.wait = 0; return true; }   // a robot's own island throws by itself · a friend is waited for
    if(!X.wait) X.wait = G.t; if(G.t - X.wait < (X.hot[i] ? SOON : AWAY)) return true; X.wait = 0; X.hot[i] = 1; return false; },
  tick(){ if(X.boss){ if(G.phase === 'battle' && !G.busy && !G.M.over) tapNow(); return; }
    const q = X.Q[0], P = G.pending; if(!q) return;
    if(P && P.hold){ if(q.p.who !== 'me'){ stand(); X.sent = 0; return; } X.Q.shift(); X.sent = 0; Object.assign(P, q.p, {net: q, hold: false, launchAt: Math.max(P.launchAt, G.t)}); return; }
    if(G.busy) return; X.Q.shift(); if(X.Q.length > 2) return quick(q); const p = Object.assign({}, q.p, {x: q.p.ax, y: q.p.ay, net: q});
    if(p.who !== 'me') return foeThrow(p.who, p); G.busy = true; const at = G.t + WIND_UP; actStart(G.me, 'throw', at); G.pending = Object.assign(p, {aim: !!p.aim, launchAt: at}); },   // a robot threw for me while I was away
  land(b){ const q = b.net, M = G.M, T = PPE.sideOf(M, b.tgt).board; X.n = q.n; sync(q.st); M.events = q.ev.slice(); const outs = q.out.outs.map(o => ({res: o.res, r: o.r, c: o.c, piece: o.piece >= 0 ? T.pieces[o.piece] : null})); if(b.aim && outs[0]){ b.r = outs[0].r; b.c = outs[0].c; } return {outs, pw: q.out.pw, sea: q.out.sea}; },
  roomText: () => linked() ? '🚪 Room' : '🎚️ Menu', againText: () => X.me ? '🙋 Ask to play again' : '🔄 Play again',
  again(){ return !linked() ? null : () => { if(!linked()) return err('📡 The room is closed'); if(Link.isHost()) return go(true); send('ptagain', {}); UISound.play('pop'); UI.toast('🙋 ' + nameOf(0) + ' knows you want to play again'); }; },
  leave(){ setPaused(true, 'leave'); const x = X; UI.confirm({icon: '🚪', title: 'Leave this battle?', body: X.solo ? 'This battle is not kept.' : HELP + ' throws for you from now on.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(X !== x || !live()) return; setPaused(false, 'leave'); if(ok) HOOK.toRoom(true); }); },
  toRoom(out){ const s = solo0; if(out || X && X.solo){ try{ if(Link.status() !== 'idle') Link.leave(); }catch(e){} } X = null; solo0 = null; G.net = null; if(s && s.who === S.player) Object.assign(PICK, s.pick); backToMenu(); openCover(); if(Link.cover.active(Cover)) Link.cover.show(Cover); }
};

/* ---------- the wires ---------- */
function wire(){ if(wired || !window.Link) return; wired = true;
  const my = (k, f) => Link.on(k, (d, ls) => { if(d && live() && d.id === X.id) f(d, X.seats.findIndex(s => s.ls === ls)); });
  Link.on('ptgo', d => { if(Link.isHost() || !d || !d.cfg || !d.snap) return; if(live() && X.id === d.cfg.id) return resync(d); if(d.snap.over) return; const M = PPE.unpack(d.snap); if(!M) return; M.shapes = !!d.cfg.shapes;
    hideResult(); start(d.cfg, d.you, false, M); X.n = X.got = d.n; X.rd = d.rd || {}; if(d.ph === 'battle') resync(d); });
  my('ptready', onReady); my('ptrd', d => { if(X.boss) return; X.rd = d.rd || {}; waiting(); });
  my('ptfight', d => { if(X.boss || G.phase === 'battle') return; X.n = X.got = d.n; sync(d.snap); fight(); });
  my('ptev', onThrow); my('pttap', onTap); my('ptask', (d, i) => { if(X.boss && i > 0) sendGo(i); });
  my('ptck', d => { if(X.boss) return; if(d.n > X.got && d.n === X.beat) ask(); X.beat = d.n; });
  my('ptagain', (d, i) => { if(X.boss && G.M.over && i > 0){ UISound.play('pop'); UI.toast('🙋 ' + nameOf(i) + ' wants to play again!'); } });
  Link.on('leave', e => { if(!live() || !X.boss || X.solo) return; const i = X.seats.findIndex(s => s.ls === e.seat); if(i > 0) gone(i); });
  const home = e => { if(!live() || !X.boss || X.solo) return; const nm = ((Link.players() || []).find(p => p.seat === e.seat) || {}).name, i = X.seats.findIndex((s, k) => k && s.name === nm && (s.ls === e.seat || X.away[k])); if(i < 1) return; X.seats[i].ls = e.seat; back(i); };   // also after the last throw: that phone still needs its end card
  Link.on('rejoin', home); Link.on('join', home); Link.on('hostleft', alone);
  setInterval(() => { if(!live()) return; const now = Date.now();
    if(!X.boss){ if(Link.status() !== 'reconnecting' || document.hidden) X.lost = 0; else if(!X.lost) X.lost = now; else if(now - X.lost > LOST){ alone(); try{ Link.leave(); }catch(e){} } if(X.sent && now - X.sent > 5000) ask(); }
    else if(!X.solo && now - X.beat > 2000){ X.beat = now; send('ptck', {n: X.n}); }
    if(X.boss && !X.solo) allReady();
    if(document.hidden && !G.done){ const t = performance.now(); for(let k = 0; k < 40 && live() && t - G.last > 60; k++){ cancelAnimationFrame(rafId); loop(G.last + 50); } } }, 400);   // the boss's tab is behind another one: the game goes on for the friends
  addEventListener('pagehide', () => { try{ if(Link.status() !== 'idle') Link.leave(); }catch(e){} }); }

window.PTL = {ROOM, rows, pick, room, wire, go, get X(){ return X; }, seen, hideAgain};
GameParts.loaded('Paintpult_link', 'lk-pt1');
})();
