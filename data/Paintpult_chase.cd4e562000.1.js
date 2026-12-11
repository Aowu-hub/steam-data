
/* 🕹️ Paintpult — CHASE ways (pp-r4c, 🏝️ Paintpult chat, 2026-12-11 — `Paintpult — R4 pitch.md` picks ⑥ ⑦, Aowu "go" 21:51 = all ⭐ · Tell us FB179600321538421).
   Born split: Paintpult_chase.html (GameParts.need('Paintpult_chase')) — edit Test Harness/parts/Paintpult/chase.js, then build_parts.py.
   The page keeps the battle loop (turns on G.M.turn · G.pending → launch → G.balls → land · 🧊 PP3D draws); a chase match = a 2-island match with NO pieces,
   and these hooks own the rules (Paintpult.html calls them when G.ch is set):
     PpChase.setup(G) · begin() · tap(r, c) · launched(ball) · land(ball) · bot() · step() · hud() · finish(quiet) · draw2d() · top3d()
     PP3D: build3d(A) once per match · frame3d(A) every frame (A = {K, T, P, W, G, I, root, dt, cellW, ptW, setI, fxBurst, team, shadow})
   🚂 TRAIN TAGGER — a toy train loops round the rival's island; pull back + let go (the 🏹 Aim controls) and LEAD the train: the ball flies ~1 s, so aim where a
      carriage WILL be (STEAM: speed × time). 5 throws each (you, then 🦀 Pinchy) · a splat paints that carriage in your colour (or paints over his!) · most carriages wins.
      🌱 🐣 slow + a rounded-square track + the landing target · 🔦 ⚡ faster + round curves · 🌋 💀 fast, a wavy track + a 🕳️ tunnel (a carriage inside can't be hit) · ⚡+ 💨 wind (PPE).
   🕵️ THIEF CATCHER — 🦝 Smudge hides on the foggy island. Throw paint at a square: on him = caught (painted!) · a miss = wet paint there (he never steps on it) and he
      runs 1 square (💀: 2) leaving CLUES — 👣 paw prints pointing the way he went (seen next to your paint or in a 🔦 flare's light) · 🧦 a dropped sock every 3rd run ·
      🌿 a bush rustles when he dives in. 🔦 flares (3 · 2 · 1) light a 3×3 for good, and catch his eyes if he is in it (a flare does not scare him).
      🌱 🐣: the squares where he could be now glow. Solo: as few throws as you can (⭐⭐⭐) · 🦀 Pinchy on: take turns, whoever paints him wins · 3 × n throws and he gets away.
      👣 THIEF MAP (Aowu 22:10 "2-4 players thief map, player move there Avatar one block, and shoot one"): every player is ON the island — 1–4 players (you + 🦀 🐙 🦞),
      each turn = 👣 step 1 square (or stay) → 🎯 throw at a square within 3 of you · detectives see clues right round them · Smudge never steps on a player · walk onto
      him and he bolts (a run + clues). */
window.PpChase = (function(){
'use strict';
const ROUND = 'pp-r4c';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const IS = m => m === 'train' || m === 'thief';
const TR = {speed: [0.62, 0.8, 1.0, 1.25, 1.5, 1.8], cars: [3, 4, 4, 5, 5, 6], hitR: [0.82, 0.7, 0.6, 0.52, 0.48, 0.44], shape: [0, 0, 1, 1, 2, 2], tunnel: [0, 0, 0, 0, 1, 1], throws: 5, gap: 1.3, scale: 1.2};
const TH = {steps: [1, 1, 1, 1, 1, 2], flares: [3, 3, 2, 2, 1, 1], glow: [1, 1, 0, 0, 0, 0], bush: 0.12};
const BOT_SIGMA = [0.62, 0.52, 0.44, 0.38, 0.32, 0.28];
let C = null, uid = 0;   // C = G.ch (this match's chase state)
function rnd(){ return C && C.R ? C.R() : Math.random(); }
function gauss(){ const u = Math.max(1e-9, rnd()), v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function foeId(){ return G.M.foe.id; }
function botOn(){ return !!C.bot; }
function nameOf(who){ return who === 'me' ? 'You' : rivalOf(who).name; }

/* ================= 🚂 the track: a closed loop in square units (x = column, y = row), sampled + measured ================= */
function trackPts(n, shape){ const cx = n / 2, cy = n / 2, a = n / 2 - 1, out = [], N = 360;
  for(let i = 0; i < N; i++){ const t = i / N * Math.PI * 2, ct = Math.cos(t), st = Math.sin(t);
    let x, y;
    if(shape === 0){ const p = 6, k = Math.pow(Math.pow(Math.abs(ct), p) + Math.pow(Math.abs(st), p), -1 / p); x = ct * k; y = st * k; }   // 🌱 a rounded square
    else if(shape === 1){ const p = 2.6, k = Math.pow(Math.pow(Math.abs(ct), p) + Math.pow(Math.abs(st), p), -1 / p); x = ct * k; y = st * k * 0.9; }   // 🔦 round curves
    else { const w = 1 + 0.13 * Math.sin(3 * t + 0.6), p = 3.2, k = Math.pow(Math.pow(Math.abs(ct), p) + Math.pow(Math.abs(st), p), -1 / p) * w; x = ct * k; y = st * k; }   // 🌋 wavy
    out.push([cx + x * a, cy + y * a]); }
  return out; }
function makeTrack(n, shape, tunnel){ const pts = trackPts(n, shape), L = [0]; for(let i = 1; i <= pts.length; i++){ const p = pts[i - 1], q = pts[i % pts.length]; L.push(L[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); }
  const len = L[pts.length], T0 = {pts, L, len};
  if(tunnel){ const mid = len * 0.62; T0.tun = [mid - 1.25, mid + 1.25]; }   // 🕳️ 2.5 squares of tunnel
  return T0; }
function at(T0, s){ s = ((s % T0.len) + T0.len) % T0.len; const L = T0.L, pts = T0.pts; let lo = 0, hi = pts.length; while(hi - lo > 1){ const m = (lo + hi) >> 1; if(L[m] <= s) lo = m; else hi = m; }
  const p = pts[lo], q = pts[(lo + 1) % pts.length], u = (s - L[lo]) / Math.max(1e-6, L[lo + 1] - L[lo]); return {x: p[0] + (q[0] - p[0]) * u, y: p[1] + (q[1] - p[1]) * u, h: Math.atan2(q[1] - p[1], q[0] - p[0]), s}; }
function inTunnel(s){ const tu = C.track.tun; if(!tu) return false; const L = C.track.len; s = ((s % L) + L) % L; return s > tu[0] - 0.35 && s < tu[1] + 0.35; }
function headS(t){ return C.s0 + C.v * t; }
function carS(k, t){ return headS(t) - (k + 1) * TR.gap; }   // carriage k's middle (0 = right behind the engine)
function carAt(k, t){ return at(C.track, carS(k, t)); }
// what a ball landing at (x, y) at time t hits: {car: k} · {loco} · {tunnel} · null
function hitAt(x, y, t){ const r = TR.hitR[G.lvl]; let best = null, bd = 1e9;
  for(let k = 0; k < C.cars.length; k++){ const p = carAt(k, t), d = Math.hypot(p.x - x, p.y - y); if(d < bd){ bd = d; best = k; } }
  const hp = at(C.track, headS(t) + 0.1), dl = Math.hypot(hp.x - x, hp.y - y);
  if(dl < r * 0.9 && dl < bd) return inTunnel(hp.s) ? {tunnel: true} : {loco: true};
  if(best != null && bd < r) return inTunnel(carS(best, t)) ? {tunnel: true} : {car: best};
  if(C.track.tun){ for(let s = C.track.tun[0]; s <= C.track.tun[1]; s += 0.25){ const p = at(C.track, s); if(Math.hypot(p.x - x, p.y - y) < 0.55) return {tunnel: true}; } }
  return null; }
function counts(){ const o = {}; C.cars.forEach(w => { if(w) o[w] = (o[w] || 0) + 1; }); return o; }

/* ================= 🕵️ the thief: moves, clues, what you can know ================= */
const NB = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function painted(i){ return G.M.foe.board.shot[i] === 2; }
function inside(r, c){ const n = G.M.n; return r >= 0 && c >= 0 && r < n && c < n; }
function stepsFrom(i){ const n = G.M.n, r = Math.floor(i / n), c = i % n, out = []; NB.forEach(([dr, dc]) => { const rr = r + dr, cc = c + dc; if(inside(rr, cc) && !painted(rr * n + cc) && !avAt(rr * n + cc)) out.push(rr * n + cc); }); return out; }
const REACH = 3;   // 🎯 a detective throws at a square within 3 of where they stand
function avAt(i){ return C.av ? Object.keys(C.av).find(k => C.av[k] === i) || null : null; }
const cheb = (a, b) => { const n = G.M.n; return Math.max(Math.abs(Math.floor(a / n) - Math.floor(b / n)), Math.abs(a % n - b % n)); };
function nearAv(i){ return C.av ? Object.keys(C.av).some(k => cheb(C.av[k], i) <= 1) : false; }
// a clue square can be seen: lit by a 🔦 flare, or right next to wet paint (any side, corners too)
function seeable(i){ if(C.lit[i] || nearAv(i)) return true; const n = G.M.n, r = Math.floor(i / n), c = i % n, k = G.lvl <= 1 ? 2 : 1;   // 🌱 🐣: 2 squares round your paint
  for(let dr = -k; dr <= k; dr++) for(let dc = -k; dc <= k; dc++){ const rr = r + dr, cc = c + dc; if(inside(rr, cc) && painted(rr * n + cc)) return true; } return false; }
// one run = a path of cells [from, …, to] → what anyone could see of it (the SAME rule for the real run and every "what if") — sorted, so order never matters
function sigOf(path, moveNo){ const n = G.M.n, out = [];
  if(path.length === 1) return 'stay';
  for(let k = 0; k + 1 < path.length; k++){ const a = path[k], b = path[k + 1]; if(seeable(a)) out.push('p' + a + '>' + b); }
  if(moveNo % 3 === 2) out.push('s' + path[0]);
  const end = path[path.length - 1]; if(C.bush[end]) out.push('b' + end); if(C.lit[end]) out.push('e' + end);
  return out.sort().join(','); }
function pathsFrom(i, k){ let P = [[i]]; for(let s = 0; s < k; s++){ const nx = []; P.forEach(p => { const st = stepsFrom(p[p.length - 1]).filter(j => p.indexOf(j) < 0); if(!st.length) nx.push(p); else st.forEach(j => nx.push(p.concat(j))); }); P = nx; } return P; }
// 🦝 his run: away from the splat, a little random (🌱: a lot)
function runSmudge(from){ const k = TH.steps[G.lvl], n = G.M.n; let path = [C.pos];
  for(let s = 0; s < k; s++){ const cur = path[path.length - 1], st = stepsFrom(cur).filter(j => path.indexOf(j) < 0); if(!st.length) break;
    const fr = Math.floor(from / n), fc = from % n, wild = G.lvl <= 1 ? 1.6 : 0.7;
    st.sort((a, b) => (Math.hypot(Math.floor(b / n) - fr, b % n - fc) + rnd() * wild) - (Math.hypot(Math.floor(a / n) - fr, a % n - fc) + rnd() * wild));
    path.push(st[0]); }
  return path; }
// "where can he be now?" — every square that fits everything anyone has seen (the 🌱 🐣 glow + 🦀 Pinchy's guesses)
function thinkAfterRun(sig, moveNo){ const n = G.M.n, next = new Uint8Array(n * n), k = TH.steps[G.lvl];
  for(let i = 0; i < n * n; i++){ if(!C.P[i]) continue; pathsFrom(i, k).forEach(p => { if(sigOf(p, moveNo) === sig) next[p[p.length - 1]] = 1; }); }
  if(!next.some(Boolean)) next[C.pos] = 1;   // (never empty — safety)
  C.P = next; }
function maybeCount(){ return C.P.reduce((a, v) => a + v, 0); }
function placeClues(path, moveNo){ const t = G.t;
  for(let k = 0; k + 1 < path.length; k++) C.clues.push({k: 'paw', i: path[k], to: path[k + 1], t: t + k * 0.25, move: moveNo});
  if(moveNo % 3 === 2) C.clues.push({k: 'sock', i: path[0], t, move: moveNo});
  const end = path[path.length - 1]; if(C.bush[end]) C.rustle = {i: end, t: t + 0.3};
  const keep = C.clues.filter(q => q.k === 'paw').slice(-6); C.clues = C.clues.filter(q => q.k !== 'paw' || keep.indexOf(q) >= 0); }
function clearMap(){ const n = G.M.n, cl = C.clear; cl.fill(0);
  for(let i = 0; i < n * n; i++) if(C.lit[i]) cl[i] = 1;
  C.clues.forEach(q => { if(q.k === 'sock' || seeable(q.i)) cl[q.i] = 1; });
  if(C.seen || C.caught) cl[C.pos] = 1; }

/* ================= ▶ a chase match ================= */
function setup(g){ const M = g.M, n = M.n, train = g.mode === 'train';
  M.sides.forEach(S0 => { const B = S0.board; B.pieces = []; B.who.fill(-1); });
  M.foe.board.land = new Uint8Array(n * n).fill(1);   // the chase island is all grass (the 🚂 track · 🦝 Smudge's hiding squares)
  M.power = !train; M.turn = g.lvl === 5 && PICK.chaseBot !== false && train ? M.foe.id : 'me'; M.left = 1;
  C = g.ch = {id: ++uid, mode: g.mode, train, R: PPE.rng(((Date.now() >>> 0) ^ 0x7a1) >>> 0), bot: train ? PICK.chaseBot !== false : (PICK.thiefPlayers || 1) > 1, throws: {}, over: false};
  C.throws.me = 0; C.throws[M.foe.id] = 0;
  if(train){ C.track = makeTrack(n, TR.shape[g.lvl], TR.tunnel[g.lvl]); C.v = TR.speed[g.lvl] * (n / 8 * 0.5 + 0.5); C.s0 = C.R() * C.track.len;
    C.cars = new Array(TR.cars[g.lvl]).fill(null); C.nofog = true; C.tag = 'Train island'; C.left = {me: TR.throws}; C.left[M.foe.id] = C.bot ? TR.throws : 0; C.flash = []; if(!C.bot) M.turn = 'me'; }
  else { C.pos = Math.floor(C.R() * n * n); C.P = new Uint8Array(n * n).fill(1); C.lit = new Uint8Array(n * n); C.clear = new Uint8Array(n * n); C.bush = new Uint8Array(n * n); C.clues = []; C.tag = 'Smudge’s hideout'; C.moves = 0; C.max = n * 3; C.seen = false; C.caught = null;
    for(let i = 0; i < n * n; i++) if(C.R() < TH.bush && i !== C.pos) C.bush[i] = 1;
    M.me.balls = new Array(TH.flares[g.lvl]).fill('flare');
    // 👣 every detective stands on the island (corners: you nearest your dock), Smudge starts ≥ 3 away from all of them
    C.who = ['me'].concat(PPE.FOES.slice(0, clamp((PICK.thiefPlayers || 1) - 1, 0, 3)).map(f => f.id)); C.av = {}; C.walk = {}; C.phase = 'move';
    const corners = [(n - 1) * n, n - 1, 0, n * n - 1]; C.who.forEach((id, k) => { C.av[id] = corners[k]; C.throws[id] = 0; });
    for(let k = 0; k < 60; k++){ const p = Math.floor(C.R() * n * n); if(C.who.every(id => cheb(C.av[id], p) >= 3) && !C.bush[p]){ C.pos = p; break; } }
    C.bush[C.pos] = 0; C.who.forEach(id => { C.bush[C.av[id]] = 0; }); }
  g.guideShown = true; g.help = false; g.leftTxt = ''; return C; }   // (the battle's 🌱 glow reads pieces — a chase has none; it has its own)
function begin(){ if(!G || !G.ch) return; C = G.ch; G.phase = 'battle';
  if(C.who && C.who.length > 2 && window.PPW && G.me.col) G.teams = PPW.teams(G.me.col.k, C.who.slice(1));   // 👥 3–4 detectives: far-apart colours
  $('pp-hide').classList.add('hidden'); G.tgt = foeId(); buildTabs(); layout(); peek('foe'); dockBalls(); G.wait = G.t + 0.9;
  if(C.train) UI.banner && UI.banner(G.lvl <= 1 ? 'Pull back + let go — throw where the train WILL be!' : 'Lead the train: the paint takes a second to fly' + (G.M.wind.x || G.M.wind.y ? ' · 💨 mind the wind' : ''), {icon: '🚂'});
  else UI.banner && UI.banner('👣 Step 1 square, then throw paint near you — Smudge is hiding in the fog!' + (TH.glow[G.lvl] ? ' The glow shows where he could be.' : ''), {icon: '🦝'}); }

/* 👆 🕵️ a tap on the foggy island (a 🔦 flare when one is ready) */
function tap(r, c){ const M = G.M, n = M.n, i = r * n + c;
  if(C.train) return tryAim(c + 0.5, r + 0.5);
  if(C.phase === 'move') return stepTo('me', i);
  if(cheb(C.av.me, i) > REACH){ UISound.play('error'); say('Too far — throw within ' + REACH + ' squares of you 👣', 'small'); return; }
  if(painted(i)){ UISound.play('error'); say('Wet paint there already — Smudge never steps on it!', 'small'); return; }
  const fl = G.armed === 'flare'; if(fl){ const k = M.me.balls.indexOf('flare'); if(k >= 0) M.me.balls.splice(k, 1); G.armed = null; G.armIx = -1; dockBalls(); }
  G.busy = true; G.aimed = false; const at = G.t + WIND_UP; actStart(G.me, 'throw', at); parrotAct('squawk', at, (fl ? '🔦 ' : '') + PPE.coord(r, c));
  G.pending = {who: 'me', r, c, tgt: G.tgt, launchAt: at, fromCell: C.av.me}; C.nextFlare = fl; }
// 👣 a step (or stay): 4 ways, never onto another detective · onto Smudge = he bolts
function stepTo(id, i){ const n = G.M.n, at0 = C.av[id];
  if(i !== at0 && (cheb(i, at0) > 1 || (Math.floor(i / n) !== Math.floor(at0 / n) && i % n !== at0 % n))){ if(id === 'me'){ UISound.play('error'); say('👣 One square: up, down, left or right (or tap yourself to stay)', 'small'); } return false; }
  const o = avAt(i); if(o && o !== id){ if(id === 'me'){ UISound.play('error'); say('Someone is standing there!', 'small'); } return false; }
  C.walk[id] = {from: at0, to: i, t: G.t}; C.av[id] = i; C.phase = 'throw'; UISound.play(i === at0 ? 'tap' : 'pop'); if(id === 'me') moment('place', G.t);
  if(i === C.pos && !C.caught && stepsFrom(i).length === 0){ C.caught = id; C.over = true; G.M.winner = id; G.M.over = true; G.endAt = G.t + 1.4; G.endActAt = G.t + 0.5; clearMap(); say('🦝 Smudge is cornered — ' + (id === 'me' ? 'you tagged him!' : rivalOf(id).name + ' tagged him!'), 'big'); return true; }
  if(i === C.pos && !C.caught){ C.seen = false; const path = runSmudge(i), mv = C.moves; C.pos = path[path.length - 1]; placeClues(path, mv); thinkAfterRun(sigOf(path, mv), mv); C.moves++; C.runAt = G.t; clearMap();
    if(id === 'me') say('👀 Eek! Smudge jumped out of that bush and ran!', 'big'); }
  else if(id === 'me') say('🎯 Now throw — a square within ' + REACH + ' of you', 'small');
  clearMap(); return true; }
function launched(b){ if(!C) return;
  if(C.train){ const w = G.M.wind || {x: 0, y: 0}, x = b.ax + w.x, y = b.ay + w.y, n = G.M.n, sea = !(x > -0.35 && y > -0.35 && x < n + 0.35 && y < n + 0.35), hit = sea ? null : hitAt(x, y, b.land);
    b.chase = {x, y, sea, hit}; b.exact = {x, y, sea, h: hit && (hit.car != null || hit.loco) ? 0.78 : hit && hit.tunnel ? 0.95 : 0.12}; }
  else { b.flare = b.who === 'me' ? !!C.nextFlare : false; if(b.who === 'me') C.nextFlare = false; b.fromCell = C.av ? C.av[b.who] : null; } }

/* 🎯 a ball lands */
function land(b){ const M = G.M; C = G.ch; G.busy = false; if(C.train) landTrain(b); else landThief(b);
  hud(); if(C.over){ M.over = true; G.endAt = G.t + 1.4; G.endActAt = G.t + 0.5; return; } G.wait = G.t + 0.6; }
function nextTurn(who){ const M = G.M, other = who === 'me' ? foeId() : 'me';
  if(C.train){ const can = w => (C.left[w] || 0) > 0; M.turn = can(other) ? other : can(who) ? who : null; if(M.turn === 'me' && M.aim) PPE.newWind(M), PPE.takeEvents(M); }
  else { const k = C.who.indexOf(who); M.turn = C.who[(k + 1) % C.who.length]; C.phase = 'move'; }
  if(M.turn === null){ C.over = true; } }
function landTrain(b){ const M = G.M, me = b.who === 'me', H = b.chase || {}, col = b.col; C.throws[b.who] = (C.throws[b.who] || 0) + 1; C.left[b.who]--;
  if(H.hit && H.hit.car != null){ const k = H.hit.car, was = C.cars[k]; C.cars[k] = b.who; C.flash.push({k, t: G.t, col});
    UISound.play(was && was !== b.who ? 'success' : 'drop');
    if(me){ moment('cheer', G.t); actNow(G.me, 'cheer'); rivalAct(foeId(), was === foeId() ? 'shell' : 'duck'); parrotAct('flap', G.t, '🚃!');
      say(was === b.who ? '🚃 That one was yours already!' : was ? '🎨 Painted over ' + rivalOf(was).name + '’s carriage — it’s yours now!' : ['🚃 Splat — a carriage in your colour!', '🎯 Great lead!', '🚃 Got one!'][C.throws.me % 3], was && was !== 'me' ? 'big' : 'good'); }
    else { moment('botOther', G.t); rivalAct(b.who, 'dance'); if(was === 'me'){ say('Oh no — ' + rivalOf(b.who).name + ' painted over your carriage!', 'good'); actNow(G.me, 'oops'); parrotAct('hide'); } } }
  else { const n = M.n; UISound.play(H.sea ? 'bump' : 'bump');
    if(!H.sea && H.x >= 0 && H.y >= 0 && H.x < n && H.y < n && !H.hit){ const i = Math.floor(H.y) * n + Math.floor(H.x), B = M.foe.board; if(!B.shot[i]){ B.shot[i] = 2; B.by[i] = me ? 0 : 1; G.splats[foeId() + ':' + i] = {col, hit: true, t: G.t, seed: i * 7 + (me ? 3 : 41)}; } }
    if(me){ moment('oops', G.t); actNow(G.me, 'oops'); rivalAct(foeId(), 'snap'); parrotAct('hide');
      say(H.sea ? '🌊 Sploosh — into the sea! Pull a little less' : H.hit && H.hit.tunnel ? '🕳️ Bonk — the tunnel roof! Wait till it comes out' : H.hit && H.hit.loco ? '🚂 Toot! That’s the engine — paint the carriages' : behind(H) ? '💨 Just behind it — throw further ahead!' : '🚂 Missed — aim where it WILL be', 'small'); }
    else moment('botMiss', G.t); }
  nextTurn(b.who); if(!C.over && C.left.me <= 0 && (!C.bot || C.left[foeId()] <= 0)) C.over = true;
  if(C.over){ const o = counts(), mine = o.me || 0, best = Math.max(0, ...Object.keys(o).filter(k => k !== 'me').map(k => o[k])); M.winner = mine > best ? 'me' : mine === best ? (C.bot ? 'tie' : 'me') : foeId(); if(!C.bot) M.winner = mine > 0 ? 'me' : foeId(); } }
function behind(H){ if(H.x == null) return false; const t = G.t; let bd = 1e9, bk = -1; for(let k = 0; k < C.cars.length; k++){ const p = carAt(k, t), d = Math.hypot(p.x - H.x, p.y - H.y); if(d < bd){ bd = d; bk = k; } }
  if(bk < 0 || bd > 2.2) return false; const p = carAt(bk, t), dx = Math.cos(p.h), dy = Math.sin(p.h); return (H.x - p.x) * dx + (H.y - p.y) * dy < 0; }
function landThief(b){ const M = G.M, n = M.n, i = b.r * n + b.c, me = b.who === 'me', B = M.foe.board; C.throws[b.who] = (C.throws[b.who] || 0) + 1;
  if(b.flare){ let saw = false; for(let dr = -1; dr <= 1; dr++) for(let dc = -1; dc <= 1; dc++){ const rr = b.r + dr, cc = b.c + dc; if(!inside(rr, cc)) continue; const j = rr * n + cc; C.lit[j] = 1; B.spot[j] = 1; if(j === C.pos) saw = true; else C.P[j] = 0; }
    if(saw){ C.seen = true; C.P.fill(0); C.P[C.pos] = 1; } UISound.play('pop'); clearMap();
    if(me){ moment(saw ? 'cheer' : 'oops', G.t); actNow(G.me, saw ? 'cheer' : 'oops'); parrotAct(saw ? 'flap' : 'squawk', G.t, saw ? '👀!' : '🔦'); say(saw ? '👀 Two shiny eyes in the light — Smudge is right THERE! Paint him!' : '🔦 Nobody in the light — look for clues 👣', saw ? 'big' : 'small'); }
    nextTurn(b.who); return; }
  if(i === C.pos){ C.caught = b.who; C.over = true; B.shot[i] = 2; B.by[i] = me ? 0 : 1; G.splats[foeId() + ':' + i] = {col: b.col, hit: true, t: G.t, seed: i * 7 + 3}; M.winner = me ? 'me' : b.who; clearMap(); UISound.play('success');
    if(me){ moment('cheer', G.t); actNow(G.me, 'cheer'); parrotAct('cheer', G.t, '🦝🎨!'); say('🎨🦝 CAUGHT! Smudge is painted ' + (G.me.col ? G.me.col.name.toLowerCase() : 'all over') + '!', 'big'); }
    else { rivalAct(b.who, 'dance'); say(rivalOf(b.who).icon + ' ' + rivalOf(b.who).name + ' painted Smudge first!', 'big'); }
    return; }
  B.shot[i] = 2; B.by[i] = me ? 0 : 1; G.splats[foeId() + ':' + i] = {col: b.col, hit: false, t: G.t, seed: i * 7 + (me ? 3 : 41)}; C.P[i] = 0; UISound.play('bump');
  C.seen = false; const path = runSmudge(i), mv = C.moves; C.pos = path[path.length - 1]; placeClues(path, mv); const sig = sigOf(path, mv); thinkAfterRun(sig, mv); C.moves++; C.runAt = G.t; C.runPath = path; clearMap();
  if(C.lit[C.pos]) C.seen = true;
  const tot = (C.throws.me || 0) + (C.throws[foeId()] || 0);
  if(me){ moment('oops', G.t); actNow(G.me, 'oops'); parrotAct('hide');
    const ws = C.clues.filter(q => q.move === mv), tell = C.rustle && C.rustle.t > G.t - 1 ? '🌿 A bush rustles!' : ws.some(q => q.k === 'sock') ? '🧦 He dropped a sock!' : ws.some(q => q.k === 'paw' && seeable(q.i)) ? '👣 Paw prints by your paint!' : C.seen ? '👀 He ran into the light!' : '💨 Scurry… he ran off in the fog';
    say(tell + (TH.glow[G.lvl] ? ' (' + maybeCount() + ' squares glow)' : ''), 'small'); }
  else moment('botMiss', G.t);
  if((C.throws.me || 0) >= C.max){ C.over = true; M.winner = 'smudge'; say('🦝 Smudge slipped away with the paint pots!', 'big'); return; }
  nextTurn(b.who); }

/* 🦀 Pinchy's turn */
function bot(){ const M = G.M, id = M.turn; if(!id || id === 'me' || C.over) return; G.busy = true; const wait = 0.6, launchAt = G.t + wait;
  if(C.train){ const flight = FLIGHT * (G.flight || 1), tl = launchAt + flight, mine = C.cars.map((w, k) => k).filter(k => C.cars[k] !== id && !inTunnel(carS(k, tl)));
    const pick = mine.length ? mine[Math.floor(rnd() * mine.length)] : Math.floor(rnd() * C.cars.length), p = carAt(pick, tl), w = M.wind || {x: 0, y: 0}, cp = PPE.AIM.comp[G.lvl] || 1, sg = BOT_SIGMA[G.lvl];
    G.pending = {who: id, aim: true, ax: p.x - w.x * cp + gauss() * sg, ay: p.y - w.y * cp + gauss() * sg, tgt: foeId(), launchAt, r: Math.floor(p.y), c: Math.floor(p.x)}; }
  else { const n = M.n, me0 = C.av[id];
    if(C.phase === 'move'){ G.busy = false; const goal = []; for(let i = 0; i < n * n; i++) if(C.P[i]) goal.push(i); const dist = j => goal.length ? Math.min(...goal.map(q => cheb(q, j))) : 0;
      const opts = [me0].concat(NB.map(([dr, dc]) => [Math.floor(me0 / n) + dr, me0 % n + dc]).filter(([r, c]) => inside(r, c)).map(([r, c]) => r * n + c).filter(j => !avAt(j)));
      opts.sort((a, b) => dist(a) + rnd() * 0.8 - dist(b) - rnd() * 0.8); stepTo(id, opts[0]); G.wait = G.t + 0.7; return; }
    const cand = []; for(let i = 0; i < n * n; i++) if(!painted(i) && C.P[i] && cheb(i, me0) <= REACH) cand.push(i);
    const all = []; for(let i = 0; i < n * n; i++) if(!painted(i) && cheb(i, me0) <= REACH && !avAt(i)) all.push(i);
    const pool = cand.length && rnd() < [0.55, 0.7, 0.8, 0.9, 0.95, 1][G.lvl] ? cand : all, i = pool[Math.floor(rnd() * pool.length)];
    if(i == null){ G.busy = false; nextTurn(id); G.wait = G.t + 0.4; return; }
    G.pending = {who: id, r: Math.floor(i / n), c: i % n, tgt: foeId(), launchAt, fromCell: me0}; }
  G.foeHop = G.t; rivalAct(id, 'throw', launchAt); }

function step(){ if(!G || !G.ch) return; C = G.ch;
  if(C.train && C.flash) C.flash = C.flash.filter(f => G.t - f.t < 1.2);
  if(!C.train && C.rustle && G.t - C.rustle.t > 1.6) C.rustle = null; }

/* 🏷️ the bar + the island tag */
function hud(){ C = G.ch; const M = G.M;
  if(C.train){ const o = counts(); BAR.score(score(false)); BAR.count('splats', '🚃', String(o.me || 0) + (C.bot ? ' · ' + rivalOf(foeId()).icon + ' ' + (o[foeId()] || 0) : '') + '/' + C.cars.length, 'Carriages in your colour');
    G.leftTxt = '🎯 ' + Math.max(0, C.left.me) + ' throws left'; }
  else { BAR.score(score(false)); BAR.count('splats', '🎯', String(C.throws.me || 0), 'Throws');
    C.pill = M.turn === 'me' ? (C.phase === 'move' ? 'Step 1 square (or tap you)' : G.armed ? 'Flare ready — tap near you' : 'Throw near you') : rivalOf(M.turn).name + (C.phase === 'move' ? ' is walking…' : ' is aiming…'); G.leftTxt = '🔦 ' + M.me.balls.length + ' · 🦝 ' + (C.caught ? 'caught!' : 'hiding'); }
  if(G.t - (G.tabsT || -9) > 0.25){ G.tabsT = G.t; tabsMark(); } }
function stars(win){ if(!win) return 0; if(C.train){ const m = counts().me || 0; return m >= C.cars.length ? 3 : m >= Math.ceil(C.cars.length * 0.6) ? 2 : 1; }
  const n = G.M.n, t = C.throws.me || 0; return t <= n ? 3 : t <= Math.round(n * 1.7) ? 2 : 1; }
function score(win){ const L = G.L, base = C.train ? (counts().me || 0) * 60 + (win ? 100 * (G.lvl + 1) : 0) : (win ? 100 * (G.lvl + 1) + Math.max(0, C.max - (C.throws.me || 0)) * 10 : 0);
  return Math.round(base * (L.sizeMult || 1) * (L.mult || 1)); }

/* 🏁 the end card */
function finish(quiet){ if(!G || G.done) return; G.done = true; C = G.ch; const thisGame = G, M = G.M, L = G.L, win = M.winner === 'me', tie = M.winner === 'tie', secs = Math.max(1, Math.round(G.t)), md = MODES.find(m => m.k === G.mode);
  const st = stars(win), sc = score(win), firstClear = win && ((S.progress[S.player] || {}).unlocked || 0) <= G.lvl, o = C.train ? counts() : null;
  stopMood(); try { UI.callout && UI.callout.setup && UI.callout.setup(null); } catch(e){}
  const stats = C.train ? {carriages: o.me || 0, games: 1} : {thieves: win ? 1 : 0, games: 1};
  saveWin(G.lvl, {timeSec: secs, stars: st, score: sc, theme: md.theme + ' · ' + L.theme, cleared: win, stats});
  if(quiet) return;
  const R = rivalOf(foeId()), rows = C.train ? [['🚃', (o.me || 0) + ' of ' + C.cars.length + ' carriages yours']].concat(C.bot ? [[R.icon, (o[foeId()] || 0) + ' ' + R.name + '’s']] : []).concat([['🎯', C.throws.me + ' throws']])
    : [['🎯', (C.throws.me || 0) + ' throws'], ['🔦', (TH.flares[G.lvl] - M.me.balls.length) + ' flares'], ['🦝', C.moves + ' runs']];
  const title = C.train ? (win ? 'The train wears YOUR colour!' : tie ? 'A draw — same carriages each!' : R.name + ' painted more carriages!') : (win ? 'You caught Smudge!' : M.winner === 'smudge' ? 'Smudge got away!' : rivalOf(M.winner).name + ' caught Smudge first!');
  const sub = C.train ? (win ? 'You led the train like a pro — ' + (o.me || 0) + ' carriages painted.' : 'Aim a little AHEAD of the carriage — it keeps rolling while the paint flies.')
    : (win ? 'Caught in ' + (C.throws.me || 0) + ' throws' + (st === 3 ? ' — a master detective! 🕵️' : '.') : 'Follow the 👣 prints and the 🌿 bushes — he can’t step on wet paint.');
  setTimeout(() => { if(G !== thisGame) return;
    GF.result({wrap: $('result'), card: $('result-card'), win, icon: win ? '🏆' : C.train ? '🚂' : '🦝', title, sub, stars: win ? st : null, steps: GAME_STEPS, misses: 0, first: firstClear, score: sc, stats: rows,
      save: 'Saving your score…', buddy: {name: S.player, av: myAvatar()}, levels: () => backToMenu(), again: () => startGame(G.lvl),
      next: win && G.lvl < LEVELS.length - 1 ? () => { hideResult(); if(canPlay(G.lvl + 1)){ PICK.lvl = G.lvl + 1; ls.set('lvl', PICK.lvl); startGame(PICK.lvl); } else backToMenu(); } : null, nextText: 'Next level ▶'});
    ppResultBadge(); }, 200); }

/* 📋 the flat board (3D off / can't): the track + carriages, the clues as emoji */
function draw2d(){ if(!G || !G.ch || P3()) return; C = G.ch; const B = V.foe, s = B.s, t = G.t;
  if(C.train){ g.lineWidth = Math.max(3, s * 0.12); g.strokeStyle = '#6B6F78'; g.beginPath(); C.track.pts.forEach((p, i) => { const q = boardPt(B, p[0], p[1]); if(i) g.lineTo(q.x, q.y); else g.moveTo(q.x, q.y); }); g.closePath(); g.stroke();
    if(C.track.tun){ g.lineWidth = s * 0.7; g.strokeStyle = 'rgba(90,70,56,.85)'; g.beginPath(); for(let q = C.track.tun[0]; q <= C.track.tun[1]; q += 0.2){ const p = at(C.track, q), w = boardPt(B, p.x, p.y); if(q === C.track.tun[0]) g.moveTo(w.x, w.y); else g.lineTo(w.x, w.y); } g.stroke(); }
    C.cars.forEach((w, k) => { const p = carAt(k, t), q = boardPt(B, p.x, p.y); g.fillStyle = w ? (w === 'me' ? G.me.paint : rivalOf(w).paint) : '#F7F4EC'; g.strokeStyle = '#2B2D42'; g.lineWidth = 2; g.beginPath(); roundRect(q.x - s * 0.36, q.y - s * 0.3, s * 0.72, s * 0.6, s * 0.14); g.fill(); g.stroke(); });
    const hp = at(C.track, headS(t) + 0.1), hq = boardPt(B, hp.x, hp.y); if(typeof emo === 'function') emo(g, '🚂', hq.x, hq.y, Math.round(s * 0.8)); }
  else { const n = G.M.n; clearMap();
    C.clues.forEach(q => { if(!(q.k === 'sock' || seeable(q.i))) return; const r = Math.floor(q.i / n), c = q.i % n, at2 = cellCentre(B, r, c); if(typeof emo === 'function') emo(g, q.k === 'sock' ? '🧦' : '🐾', at2.x, at2.y, Math.round(s * 0.5)); });
    for(let i = 0; i < n * n; i++){ if(C.bush[i]){ const at2 = cellCentre(B, Math.floor(i / n), i % n), sh = C.rustle && C.rustle.i === i ? Math.sin(t * 40) * s * 0.06 : 0; if(typeof emo === 'function') emo(g, '🌿', at2.x + sh, at2.y, Math.round(s * 0.55)); } }
    if(TH.glow[G.lvl] && !C.over){ g.fillStyle = 'rgba(255,230,90,' + (0.25 + 0.12 * Math.sin(t * 5)) + ')'; for(let i = 0; i < n * n; i++) if(C.P[i] && !painted(i)){ const at2 = cellCentre(B, Math.floor(i / n), i % n); g.fillRect(at2.x - s * 0.45, at2.y - s * 0.45, s * 0.9, s * 0.9); } }
    if(C.seen || C.caught){ const at2 = cellCentre(B, Math.floor(C.pos / n), C.pos % n); if(typeof emo === 'function') emo(g, '🦝', at2.x, at2.y, Math.round(s * 0.8)); }
    C.who.forEach(id => { const q = C.av[id], at2 = cellCentre(B, Math.floor(q / n), q % n); if(typeof emo === 'function') emo(g, id === 'me' ? '🧑' : rivalOf(id).icon, at2.x, at2.y, Math.round(s * 0.75)); }); } }
function top3d(){ }

/* ================= 🧊 3D: the train, its track + tunnel · Smudge, bushes, clues (built into the rival island's root) ================= */
function build3d(A){ C = A.G.ch; const {K, T, P} = A, {G: GG, M, Bld, TAU} = K, Q = Math.PI / 2, root = A.root, n = A.I.n, X = (x, y, h) => new T.Vector3(x - n / 2, h, y - n / 2);
  const paintM = hex => { const m = K.TOON.clone(); m.onBeforeCompile = sh => K.patchToon(sh); m.customProgramCacheKey = () => 'toon3'; m.color.set(hex); return m; };
  const D = A.W.chase3 = {cars: [], paint: paintM};
  if(C.train){ const tr = new Bld(), T0 = C.track;
    // 🛤️ rails + sleepers along the loop
    for(let s = 0; s < T0.len; s += 0.36){ const p = at(T0, s); tr.add(GG.box, '#8A5A33', M(p.x - n / 2, 0.16, p.y - n / 2, 0, -p.h, 0, 0.13, 0.05, 0.72), 0.03); }
    for(let s = 0; s < T0.len; s += 0.25){ const p = at(T0, s), q = at(T0, s + 0.27), dx = q.x - p.x, dy = q.y - p.y, L0 = Math.hypot(dx, dy), nx = -dy / L0, ny = dx / L0;
      for(const o of [-0.22, 0.22]) tr.add(GG.box, '#7C808A', M((p.x + q.x) / 2 + nx * o - n / 2, 0.21, (p.y + q.y) / 2 + ny * o - n / 2, 0, -Math.atan2(dy, dx), 0, L0 + 0.02, 0.05, 0.06)); }
    // 🧱 a gravel bed under it
    for(let s = 0; s < T0.len; s += 0.45){ const p = at(T0, s); tr.add(GG.box, '#C9B18A', M(p.x - n / 2, 0.11, p.y - n / 2, 0, -p.h, 0, 0.5, 0.04, 0.95), 0.05); }
    const trackM = tr.mesh(); root.add(trackM);
    // 🕳️ the tunnel: a grassy hill with two stone portals
    if(T0.tun){ const mid = at(T0, (T0.tun[0] + T0.tun[1]) / 2), len = T0.tun[1] - T0.tun[0], tb = new Bld();
      tb.split(new T.SphereGeometry(1, 16, 8, 0, TAU, 0, Q), '#7CBF5C', '#8A6A48', M(0, 0, 0, 0, 0, 0, len / 2 + 0.25, 1.05, 0.95), 0.35, 0.08);
      tb.add(GG.ico0, '#FF8FB1', M(0.2, 1.0, 0.3, 0, 0, 0, 0.09)); tb.add(GG.ico0, '#FFD23F', M(-0.5, 0.86, -0.35, 0, 0, 0, 0.08)); tb.add(GG.ico0, '#FFFFFF', M(0.7, 0.72, -0.2, 0, 0, 0, 0.07));
      for(const sx of [-1, 1]){ tb.add(new T.TorusGeometry(0.44, 0.13, 6, 12, Math.PI), '#9A8C7E', M(sx * (len / 2 + 0.05), 0.12, 0, 0, Q, 0), 0.04); tb.add(new T.CircleGeometry(0.42, 14, 0, Math.PI), '#2A2233', M(sx * (len / 2 + 0.02), 0.12, 0, 0, Q * sx, 0)); }
      const tm = tb.mesh(); tm.position.copy(X(mid.x, mid.y, 0.08)); tm.rotation.y = -mid.h; root.add(tm); D.tunnel = tm; }
    // 🚂 the engine (a toy steam engine in the world's roof colour)
    const lb = new Bld();
    lb.add(GG.box, '#2B2D42', M(0, 0.32, 0, 0, 0, 0, 1.0, 0.16, 0.62), 0.02);
    lb.add(new T.CylinderGeometry(0.27, 0.27, 0.62, 14), '#2F6FD6', M(0.12, 0.6, 0, 0, 0, Q), 0.03); lb.add(new T.CylinderGeometry(0.29, 0.29, 0.05, 14), '#FFD23F', M(0.44, 0.6, 0, 0, 0, Q));
    lb.add(new T.CylinderGeometry(0.09, 0.12, 0.3, 10), '#2B2D42', M(0.32, 0.98, 0), 0.02); lb.add(new T.CylinderGeometry(0.15, 0.09, 0.1, 10), '#2B2D42', M(0.32, 1.17, 0));
    lb.add(GG.box, '#F7F4EC', M(-0.3, 0.72, 0, 0, 0, 0, 0.42, 0.62, 0.62), 0.03); lb.add(GG.box, '#E8574B', M(-0.3, 1.06, 0, 0, 0, 0, 0.54, 0.07, 0.72), 0.03);
    for(const z of [-0.315, 0.315]) lb.add(GG.box, '#9FE0FF', M(-0.3, 0.8, z, 0, 0, 0, 0.24, 0.2, 0.01));
    for(const z of [-0.32, 0.32]) for(const x of [-0.3, 0.05, 0.38]){ lb.add(new T.CylinderGeometry(0.14, 0.14, 0.06, 12), '#C8473B', M(x, 0.24, z, Q, 0, 0), 0.02); lb.add(new T.CylinderGeometry(0.05, 0.05, 0.07, 8), '#FFD23F', M(x, 0.24, z, Q, 0, 0)); }
    lb.add(GG.cone4, '#C8473B', M(0.58, 0.24, 0, 0, Q / 2, -Q, 0.42, 0.2, 0.42), 0.02); lb.add(GG.ico0, '#FFF3B0', M(0.58, 0.62, 0, 0, 0, 0, 0.08));
    const loco = new T.Group(); loco.add(lb.mesh()); loco.scale.setScalar(TR.scale); root.add(loco); D.loco = loco;
    // 🚃 carriages: a dark frame + a paintable body (own material → the thrower's colour)
    C.cars.forEach((w, k) => { const fb = new Bld(); fb.add(GG.box, '#2B2D42', M(0, 0.3, 0, 0, 0, 0, 0.92, 0.12, 0.6), 0.02);
      for(const z of [-0.3, 0.3]) for(const x of [-0.27, 0.27]){ fb.add(new T.CylinderGeometry(0.12, 0.12, 0.06, 12), '#3A3A44', M(x, 0.22, z, Q, 0, 0), 0.02); fb.add(new T.CylinderGeometry(0.045, 0.045, 0.07, 8), '#FFD23F', M(x, 0.22, z, Q, 0, 0)); }
      fb.add(GG.box, '#3A3A44', M(0.5, 0.3, 0, 0, 0, 0, 0.1, 0.05, 0.08));
      const bb = new Bld(); bb.add(GG.box, '#FFFFFF', M(0, 0.6, 0, 0, 0, 0, 0.84, 0.46, 0.58), 0.05); bb.add(GG.box, '#FFFFFF', M(0, 0.88, 0, 0, 0, 0, 0.94, 0.07, 0.66), 0.03);
      const wb = new Bld(); for(const z of [-0.295, 0.295]) for(const x of [-0.2, 0.2]) wb.add(GG.box, '#9FE0FF', M(x, 0.64, z, 0, 0, 0, 0.22, 0.18, 0.01));
      const g0 = new T.Group(), body = bb.mesh(paintM('#F7F4EC')); g0.add(fb.mesh()); g0.add(body); g0.add(wb.mesh(K.TOON, false)); g0.userData.k = TR.scale; root.add(g0); D.cars.push({g: g0, body, owner: undefined}); });
    D.smoke = K.instanced(P.geo.puff, K.TOON, 6, false); K.setCount(D.smoke, 0); root.add(D.smoke);
    D.ghost = K.instanced(P.geo.ring, K.BASIC, 8, false); K.setCount(D.ghost, 0); root.add(D.ghost); }
  else { const n2 = n * n;
    // 🌿 bushes (a clue: one rustles when Smudge dives in) — 📨 3DKit pool gd-bush1 when ThreeProps joins Paintpult
    const bb = new Bld(); [[0, 0, 0.42], [0.2, 0.12, 0.3], [-0.18, 0.15, 0.28], [0.05, -0.2, 0.26]].forEach(([x, z, r], j) => bb.split(new T.SphereGeometry(r, 12, 8), j % 2 ? '#5DBB4E' : '#4FA845', '#3E8A3C', M(x, r * 0.75, z, 0, 0, 0, 1, 0.9, 1), r * 0.5, 0.03));
    [[0.18, 0.6, 0.18], [-0.2, 0.5, 0.05], [0.02, 0.66, -0.16]].forEach(([x, y, z]) => bb.add(GG.ico0, '#FF8FB1', M(x, y, z, 0, 0, 0, 0.06)));
    const bushG = bb.geo(); D.bushes = [];
    for(let i = 0; i < n2; i++) if(C.bush[i]){ const m = new T.Mesh(bushG, K.TOON), r = Math.floor(i / n), c = i % n; m.position.copy(X(c + 0.5, r + 0.5, 0.18)); m.rotation.y = i * 1.3; m.scale.setScalar(0.9 + (i % 3) * 0.08); root.add(m); D.bushes.push({m, i}); }
    // 🐾 paw prints (4 toe beans + a pad, dark) · 🧦 a striped sock
    const pw = new Bld(); pw.add(GG.ico1, '#5A3E2B', M(0, 0, 0, 0, 0, 0, 0.13, 0.03, 0.11)); [[-0.1, -0.12], [-0.035, -0.16], [0.035, -0.16], [0.1, -0.12]].forEach(([x, z]) => pw.add(GG.ico1, '#5A3E2B', M(x, 0, z, 0, 0, 0, 0.04, 0.025, 0.045)));
    D.paws = K.instanced(pw.geo(), K.TOON, 24, false); K.setCount(D.paws, 0); root.add(D.paws);
    const sk = new Bld(); sk.add(GG.box, '#FFFFFF', M(0, 0.06, 0, 0, 0, 0, 0.16, 0.1, 0.42), 0.04); sk.add(GG.box, '#FFFFFF', M(0.1, 0.06, 0.18, 0, 0, 0, 0.3, 0.1, 0.16), 0.04);
    for(const z of [-0.14, -0.04, 0.06]) sk.add(GG.box, '#E8574B', M(0, 0.065, z, 0, 0, 0, 0.17, 0.105, 0.05)); sk.add(GG.box, '#2F6FD6', M(0, 0.065, -0.2, 0, 0, 0, 0.17, 0.105, 0.04));
    D.sockG = sk.geo(); D.socks = [];
    // 🦝 Smudge: grey chibi raccoon, black mask, ringed tail (the bold line = characters)
    const sm = new T.Group(), body = new T.Group(); sm.add(body);
    const rb = new Bld(); rb.add(GG.ico1, '#8E8A93', M(0, 0.36, 0, 0, 0, 0, 0.34, 0.32, 0.3), 0.04); rb.add(GG.ico1, '#D9D3CC', M(0.12, 0.32, 0, 0, 0, 0, 0.2, 0.22, 0.24), 0.02);
    rb.add(GG.ico1, '#9A96A0', M(0.08, 0.78, 0, 0, 0, 0, 0.3, 0.27, 0.32), 0.04); rb.add(GG.ico1, '#E9E4DE', M(0.3, 0.72, 0, 0, 0, 0, 0.13, 0.1, 0.14));
    rb.add(GG.box, '#2A2233', M(0.24, 0.8, 0, 0, 0, 0.1, 0.12, 0.1, 0.5), 0.03); rb.add(GG.ico1, '#2A2233', M(0.42, 0.74, 0, 0, 0, 0, 0.045));
    for(const s of [-1, 1]){ rb.add(new T.ConeGeometry(0.1, 0.2, 6), '#8E8A93', M(0.02, 1.06, s * 0.18, s * 0.3, 0, 0), 0.03); rb.add(new T.ConeGeometry(0.05, 0.1, 6), '#2A2233', M(0.04, 1.06, s * 0.18, s * 0.3, 0, 0));
      rb.add(GG.cyl6, '#5A5560', M(0.1, 0.1, s * 0.14, 0, 0, 0, 0.07, 0.2, 0.07)); }
    const tl = new Bld(); for(let k = 0; k < 5; k++) tl.add(GG.ico1, k % 2 ? '#2A2233' : '#B8B3BC', M(-0.3 - k * 0.11, 0.3 + k * 0.07, 0, 0, 0, 0, 0.12 - k * 0.008));
    const tail = tl.mesh(); body.add(rb.mesh()); body.add(tail);
    const eb = new Bld(); for(const s of [-1, 1]){ eb.add(GG.ico1, '#FFFFFF', M(0.3, 0.84, s * 0.1, 0, 0, 0, 0.07)); eb.add(GG.ico0, '#1A1420', M(0.34, 0.84, s * 0.1, 0, 0, 0, 0.04)); }
    const eyes = new T.Mesh(eb.geo(), K.BASIC); body.add(eyes);
    const paintCoat = new Bld(); paintCoat.add(GG.ico1, '#FFFFFF', M(0.02, 0.6, 0, 0, 0, 0, 0.4, 0.5, 0.36), 0.1); D.coat = paintCoat.mesh(paintM('#FFFFFF')); D.coat.visible = false; body.add(D.coat);
    K.ink(sm, true); sm.scale.setScalar(1.15); root.add(sm); D.sm = {root: sm, body, tail, eyes, from: null};
    D.glowM = new T.MeshBasicMaterial({color: 0xffffff, transparent: true, opacity: 0.38, depthWrite: false}); D.glow = K.instanced(P.geo.square, D.glowM, n2 + 8, false); D.glow.renderOrder = 3; K.setCount(D.glow, 0); root.add(D.glow);
    const fm = new T.MeshBasicMaterial({color: '#FFD447'}); D.fence = [0, 1, 2, 3].map(() => { const m = new T.Mesh(GG.box, fm); m.visible = false; root.add(m); return m; });   // 🎯 your throw reach: one bright fence round it
    // 👥 the other detectives (🦀 Pinchy is the page's own critter — he walks over from his dock)
    D.crit = {}; C.who.forEach(id => { if(id === 'me' || A.W.crabs[id]) return; const cr = P.critter(id, rivalOf(id).paint); cr.root.scale.setScalar(1.05); K.ink(cr.root, true); root.add(cr.root); D.crit[id] = cr; }); } }
function frame3d(A){ const G0 = A.G; C = G0.ch; const D = A.W.chase3; if(!D) return; const t = G0.t, n = A.I.n, {T} = A, X = (x, y, h) => new T.Vector3(x - n / 2, h, y - n / 2);
  if(C.train){
    const hp = at(C.track, headS(t)), ins = inTunnel(hp.s);
    D.loco.position.copy(X(hp.x, hp.y, 0.08 + Math.abs(Math.sin(t * 9)) * 0.015)); D.loco.rotation.y = -hp.h; D.loco.visible = !inTunnel(hp.s - 0.15) || !D.tunnel;
    C.cars.forEach((w, k) => { const p = carAt(k, t), o = D.cars[k]; o.g.position.copy(X(p.x, p.y, 0.08 + Math.abs(Math.sin(t * 9 + k)) * 0.012)); o.g.rotation.y = -p.h; o.g.visible = !(D.tunnel && inTunnel(p.s));
      if(o.owner !== w){ o.owner = w; o.body.material.color.set(w ? (w === 'me' ? G0.me.paint : rivalOf(w).paint) : '#F7F4EC'); }
      const f = C.flash.find(q => q.k === k), u = f ? clamp((t - f.t) / 0.5, 0, 1) : 1, pop = (u < 1 ? 1 + Math.sin(u * Math.PI) * 0.22 : 1) * TR.scale; o.g.scale.set(pop, pop, pop);
      if(f && !f.fx){ f.fx = 1; const w2 = new T.Vector3(); o.g.getWorldPosition(w2); w2.y += 0.8; A.fxBurst(w2, f.col, 'hit'); }
      if(o.g.visible){ const w2 = new T.Vector3(); o.g.getWorldPosition(w2); A.shadow(w2.x, w2.y - 0.04, w2.z, 1.2, 0.9, 0.8, -p.h); } });
    if(D.loco.visible){ const w2 = new T.Vector3(); D.loco.getWorldPosition(w2); A.shadow(w2.x, w2.y - 0.04, w2.z, 1.3, 0.95, 0.8, -hp.h); }
    // 💨 chimney puffs
    let ns = 0; if(D.loco.visible) for(let i = 0; i < 5; i++){ const u = ((t * 0.9 + i / 5) % 1), w2 = new T.Vector3(0.32 - u * 0.9, 1.25 + u * 0.7, Math.sin(i * 2.3) * 0.08 * u); D.loco.localToWorld(w2); w2.sub(A.root.getWorldPosition(new T.Vector3()));
      A.setI(D.smoke, ns++, w2.x, w2.y, w2.z, i, 0.16 + u * 0.22, null, null, '#FFFFFF'); }
    K_count(A, D.smoke, ns);
    // 🌱 🐣 lead help: faint rings where each carriage WILL be when a ball thrown now lands (speed × time, seen)
    let ng = 0; if(G0.lvl <= 1 && G0.phase === 'battle' && !C.over && G0.M.turn === 'me' && !G0.busy && !G0.pending){ const tl = t + WIND_UP + FLIGHT * (G0.flight || 1), pu = 0.9 + 0.08 * Math.sin(t * 6);
      C.cars.forEach((w, k) => { const p = carAt(k, tl); if(inTunnel(p.s) || w === 'me') return; const w2 = X(p.x, p.y, 0.24); A.setI(D.ghost, ng++, w2.x, w2.y, w2.z, 0, pu * 1.1, 1, pu * 1.1, '#FFFFFF'); }); }
    K_count(A, D.ghost, ng); }
  else { clearMap(); const n2 = n * n, s0 = D.sm;
    // 🌿 bushes (one rustles)
    D.bushes.forEach(b => { const r = C.rustle && C.rustle.i === b.i && t >= C.rustle.t ? clamp(1 - (t - C.rustle.t) / 1.4, 0, 1) : 0; b.m.rotation.z = Math.sin(t * 34) * 0.16 * r; b.m.position.y = 0.18 + r * 0.05 * Math.abs(Math.sin(t * 30)); });
    // 🐾 visible prints: 2 steps per square, pointing the way he went
    let np = 0; C.clues.forEach(q => { if(q.k !== 'paw' || !seeable(q.i) || t < q.t) return; const r = Math.floor(q.i / n), c = q.i % n, r2 = Math.floor(q.to / n), c2 = q.to % n, h = Math.atan2(r2 - r, c2 - c), fade = clamp((t - q.t) / 0.3, 0, 1);
      for(const [f, sd] of [[-0.22, -0.15], [0.22, 0.15]]){ if(np >= 24) break; const x = c + 0.5 + Math.cos(h) * f - Math.sin(h) * sd, y = r + 0.5 + Math.sin(h) * f + Math.cos(h) * sd, w = X(x, y, 0.23); A.setI(D.paws, np++, w.x, w.y, w.z, -h + Math.PI / 2, fade * 1.7, 1, fade * 1.7, '#4A2E1E'); } });
    K_count(A, D.paws, np);
    C.clues.forEach(q => { if(q.k !== 'sock' || q.m) return; const m = new T.Mesh(D.sockG, K_TOON(A)); const r = Math.floor(q.i / n), c = q.i % n; m.position.copy(X(c + 0.62, r + 0.4, 0.2)); m.rotation.y = q.i * 2.1; A.K.ink(m, true); A.root.add(m); q.m = m; });
    // 🌱 🐣 where he could be now
    let ng = 0; const myT = G0.M.turn === 'me' && !G0.busy && !G0.pending && !C.over;
    if(myT && C.phase === 'move'){ const a0 = C.av.me, r0 = Math.floor(a0 / n), c0 = a0 % n, pu = 0.85 + 0.1 * Math.sin(t * 6);
      [[0, 0]].concat(NB).forEach(([dr, dc]) => { const r = r0 + dr, c = c0 + dc, j = r * n + c; if(!inside(r, c) || (j !== a0 && avAt(j))) return; const w = X(c + 0.5, r + 0.5, 0.82); A.setI(D.glow, ng++, w.x, w.y, w.z, 0, pu, 1, pu, dr || dc ? '#5BE37A' : '#BFF5CB'); }); }
    const fen = myT && C.phase === 'throw'; D.fence.forEach(m => { m.visible = fen; });
    if(fen){ const a0 = C.av.me, r0 = Math.floor(a0 / n), c0 = a0 % n, x0 = Math.max(0, c0 - REACH), x1 = Math.min(n, c0 + REACH + 1), y0 = Math.max(0, r0 - REACH), y1 = Math.min(n, r0 + REACH + 1), h = 0.95 + Math.sin(t * 4) * 0.04, k = 0.09;
      [[x0, y0, x1, y0], [x0, y1, x1, y1], [x0, y0, x0, y1], [x1, y0, x1, y1]].forEach(([ax, ay, bx, by], j) => { const m = D.fence[j]; m.position.copy(X((ax + bx) / 2, (ay + by) / 2, h)); m.scale.set(Math.abs(bx - ax) + k, k, Math.abs(by - ay) + k); }); }
    if(TH.glow[G0.lvl] && !C.over && !C.seen && maybeCount() <= Math.max(6, n2 / 3)){   /* (only once it narrows down — a whole glowing island says nothing) */ const pu = 0.8 + 0.12 * Math.sin(t * 5); for(let i = 0; i < n2; i++) if(C.P[i] && !painted(i)){ const w = X(i % n + 0.5, Math.floor(i / n) + 0.5, 0.8); A.setI(D.glow, ng++, w.x, w.y, w.z, 0, pu, 1, pu, '#FFE65A'); } }
    K_count(A, D.glow, ng);
    // 🦝 Smudge: hidden in the fog · 👀 seen (a flare / he ran into the light) · 🎨 caught (painted + dizzy)
    const show = C.seen || !!C.caught, r = Math.floor(C.pos / n), c = C.pos % n; s0.root.visible = show; if(show){ const w = X(c + 0.5, r + 0.5, 0.2); s0.root.position.lerp(w, s0.root.userData.on ? 0.2 : 1); s0.root.userData.on = 1;
      if(C.caught){ if(!s0.paintAt){ s0.paintAt = t; D.coat.material.color.set(C.caught === 'me' ? G0.me.paint : rivalOf(C.caught).paint); D.coat.visible = true; } const u = t - s0.paintAt; s0.root.rotation.y = u * 4; s0.body.position.y = Math.abs(Math.sin(u * 5)) * 0.12 * Math.max(0, 1 - u / 3); s0.eyes.scale.set(1, 0.25 + 0.75 * Math.abs(Math.sin(u * 3)), 1); }
      else { s0.root.rotation.y = -Math.PI / 4 + Math.sin(t * 1.3) * 0.3; s0.body.position.y = Math.abs(Math.sin(t * 3)) * 0.03; s0.tail.rotation.y = Math.sin(t * 4) * 0.3; s0.eyes.scale.y = (t % 2.3) < 0.1 ? 0.2 : 1; const w2 = new T.Vector3(); s0.root.getWorldPosition(w2); A.shadow(w2.x, w2.y, w2.z, 0.8, 0.8, 0.9, 0); } }
    else s0.root.userData.on = 0;
    // 👣 the detectives stand on their squares (a little hop when they step) · face where they last walked
    C.who.forEach(id => { const obj = id === 'me' ? A.W.hero : A.W.crabs[id] || (D.crit && D.crit[id]); if(!obj) return; const wk = C.walk[id], q = C.av[id], u = wk ? clamp((t - wk.t) / 0.35, 0, 1) : 1;
      const f = wk ? wk.from : q, x = (f % n) + ((q % n) - (f % n)) * u + 0.5, y = Math.floor(f / n) + (Math.floor(q / n) - Math.floor(f / n)) * u + 0.5, hop = Math.sin(u * Math.PI) * 0.35 * (wk && wk.from !== wk.to ? 1 : 0);
      const own = !!(D.crit && D.crit[id]), w = own ? X(x, y, 0.2 + hop) : A.ptW(A.I, x, y, 0.2 + hop); obj.root.position.copy(w);
      if(id === 'me') obj.root.scale.setScalar(1.05); else if(!own) obj.root.scale.setScalar(1.0);
      if(wk && wk.from !== wk.to){ const h = Math.atan2(Math.floor(wk.to / n) - Math.floor(wk.from / n), wk.to % n - wk.from % n); obj.root.rotation.y = id === 'me' ? Math.PI / 2 - h : -h; }
      if(own){ obj.body.position.y = Math.abs(Math.sin(t * 2 + id.length)) * 0.03; obj.claws && (obj.claws.rotation.z = Math.sin(t * 3) * 0.08); }
      const ws = own ? A.root.localToWorld(w.clone()) : w; A.shadow(ws.x, ws.y - hop, ws.z, 0.9, 0.9, 0.9, 0); }); } }
function K_count(A, im, n){ A.K.setCount(im, n); im.instanceMatrix.needsUpdate = true; if(im.instanceColor) im.instanceColor.needsUpdate = true; }
function K_TOON(A){ return A.K.TOON; }

return {ROUND, IS, setup, begin, tap, launched, land, bot, step, hud, finish, draw2d, top3d, build3d, frame3d, _track: () => C && C.track, _at: (s) => at(C.track, s), _C: () => C, TR, TH, version: ROUND};
})();
GameParts.loaded('Paintpult_chase', 'pp-r4c');
