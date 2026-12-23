
(function(){
'use strict';
const E = window.Pinball3DEngine, {R, FLIP, LEVELS, quad, wall, post, poly, turn, clamp} = E.kit;
const SH = {X: 23, FZ: 64, END: 76, RIDGE: 2.2, gate: [7.4, 11.4],   // half width · flipper line · end of the table · half depth of the strait's rocks · a gate from x to x (each side)
  clams: [[-13.2, 25.5, 'clam1'], [-7.6, 20.5, 'clam2'], [-11.9, 14, 'clam3']], clamR: 2.7, octo: [16.3, 26, 3.1], cave: [18, 14.5], shell: [-4, 34, 1.7], col: {x: -20.2, half: 3.1, z0: 29, z1: 15.5}, serve: [0, 8]};
/* one half in its own player's view: flippers at +z, the strait at z = 0 */
function half(L){
  const P = [], add = a => { Array.isArray(a) ? P.push(...a) : P.push(a); }, FZ = SH.FZ, X = SH.X, Lc = FLIP.len - FLIP.r0 - FLIP.r1, px = L.gap / 2 + FLIP.r1 + Lc * Math.cos(FLIP.rest), H = [0, 3.4];
  add(quad([-X, 0, 0], [X, 0, 0], [X, 0, SH.END + 6], [-X, 0, SH.END + 6], {id: 'field', e: 0.2}));
  [-1, 1].forEach(s => { add(wall([s * (X + 0.5), 0], [s * (X + 0.5), SH.END + 4], {r: 0.5, y: [0, 6], id: 'side'}));
    const gEnd = [s * (px + 1), FZ - 1.6], bend = [gEnd[0] + s * Math.cos(FLIP.rest) * 4.2, gEnd[1] - Math.sin(FLIP.rest) * 4.2];
    add(wall([s * (X + 0.2), 43], bend, {r: 0.4, y: [0, 2.8], id: s < 0 ? 'inlaneL' : 'inlaneR'})); add(wall(bend, gEnd, {r: 0.4, y: [0, 2.8]}));
    const A = [s * 13, 41], B = [s * 13, 50], C = [s * 9.5, 55];
    add(wall(A, C, {sling: 1, kick: 58, r: 0.45, e: 0.45, y: [0, 2.6], id: s < 0 ? 'slingL' : 'slingR'})); add(wall(A, B, {r: 0.45, y: [0, 2.6]})); add(wall(B, C, {r: 0.45, y: [0, 2.6]})); });
  add(post([0, FZ + 5.2], 1.1, {id: 'magicpost', y: [0, 3.4], e: 0.4, off: !L.post}));
  SH.clams.forEach(([x, z, id]) => add(post([x, z], SH.clamR, {kind: 'bump', kick: 72, e: 0.45, id, y: [0, 4]})));
  add(post(SH.shell.slice(0, 2), SH.shell[2], {id: 'songshell', kind: 'target', y: [0, 3.6], e: 0.45, hitEv: 1}));
  add(post(SH.octo.slice(0, 2), SH.octo[2], {id: 'octo', kind: 'target', y: [0, 6], e: 0.4, hitEv: 1}));
  /* 🐙 her cave behind her: in past her left arm, it spits the pearl back down the middle */
  add(wall([12.6, 10.6], [X, 5.4], {r: 0.5, y: H, id: 'caveback'})); add({k: 'sink', c: [SH.cave[0], 0, SH.cave[1]], r: 1.8, id: 'cave', hold: 0.8, out: [-120, 0, 60], vmax: 420});
  /* 🌿 the kelp lane: a straight shot from the right bat; its bubbles bring the pearl to the left inlane */
  const C = SH.col, cr = C.x + C.half; add(wall([cr, C.z0], [cr, C.z1], {r: 0.4, y: H, id: 'kelpR'})); add(wall([-X, C.z1 - 4], [cr, C.z1], {r: 0.4, y: H, id: 'kelpB'}));   // its roof leans, so nothing rests on it
  add({k: 'sink', c: [C.x, 0, C.z1 + 2], r: 2.1, id: 'bubbles', hold: 0.5, out: [0, 0, 60], vmax: 9999, to: [-18.2, R + 0.1, 38], toV: [4, 0, 50], liftHold: 1.2, liftOn: true});
  /* 🌊 my side of the strait's rocks: left rock · the middle rock carries the 🪟 window · right rock */
  const [g0, g1] = SH.gate, D = SH.RIDGE; add(wall([-X, D], [-g1 - 0.6, D], {r: 0.6, y: [0, 4], id: 'rockL'})); add(wall([-g0 + 0.6, D], [g0 - 0.6, D], {r: 0.6, y: [0, 4], id: 'window', kind: 'target', e: 0.45, hitEv: 1})); add(wall([g1 + 0.6, D], [X, D], {r: 0.6, y: [0, 4], id: 'rockR'}));
  [-g1 - 0.6, -g0 + 0.6, g0 - 0.6, g1 + 0.6].forEach(x => add(wall([x, 0], [x, D], {r: 0.6, y: [0, 4], id: 'gateside', fr: 0})));
  const flips = [{side: 1, key: 'L', piv: [-px, FZ], y: 0, sc: 1, id: 'flipL'}, {side: -1, key: 'R', piv: [px, FZ], y: 0, sc: 1, id: 'flipR'}];
  return {P, flips};
}
function shores(lv){ const [a, b] = Array.isArray(lv) ? lv : [lv, lv], LA = LEVELS[clamp(a | 0, 0, 5)], LB = LEVELS[clamp(b | 0, 0, 5)], A = half(LA), B = half(LB), name = (q, k) => Object.assign(q, {id: q.id && k + ':' + q.id, half: k});
  const prims = A.P.map(p => name(Object.assign({}, p), 'A')).concat(B.P.map(p => name(turn(p), 'B')));
  prims.push(wall([-SH.gate[1], 0], [-SH.gate[0], 0], {k: 'trig', id: 'gateL'}), wall([SH.gate[0], 0], [SH.gate[1], 0], {k: 'trig', id: 'gateR'}));
  const flips = A.flips.map(f => name(Object.assign({}, f), 'A')).concat(B.flips.map(f => name(Object.assign({}, f, {piv: [-f.piv[0], -f.piv[1]], o: -1, key: f.key + '2'}), 'B')));
  return {name: 'shores', lvl: LA, lvls: [LA, LB], prims, flips, V: Object.assign({LANE: 1e9}, SH), duo: {z: 0, end: [-SH.END, SH.END]}, lane: {x: 0, z: SH.serve[1]}}; }
/* a new pearl drops out of the middle rock towards its own player */
function serveDuo(W, side, rnd){ const o = side === 'B' ? -1 : 1, r = (rnd || Math.random)(); return Object.assign(W.add([o * SH.serve[0], R, o * SH.serve[1]], [o * (r - 0.5) * 70, 0, o * 20]), {own: side}); }
/* 🤖 one robot player: looks only at the pearls on its own shore */
function duoBot(W, side, rnd){ rnd = rnd || Math.random; const fl = W.flips.filter(f => f.half === side), st = {L: 0, R: 0}, o = side === 'B' ? -1 : 1, KL = o > 0 ? 'L' : 'L2', KR = o > 0 ? 'R' : 'R2';
  return () => { st.L--; st.R--; for(const b of W.balls){ if(b.out || b.held || b.p[2] * o < 0) continue; for(const f of fl) if(E.onBat(f, b) > 2.2 + rnd() * 3) st[f.key[0]] = 9; } return {[KL]: st.L > 0, [KR]: st.R > 0}; }; }
/* 👥 the game for two (c3-pb7b pearls + gifts · c3-pb7c the two modes). Each player has a pearl of their own; one that swims over is a gift: a bonus pearl for the other player, points for the giver, and the giver's own pearl comes back at once.
   Losing a bonus pearl costs nothing. GIFT_MAX = most bonus pearls on one shore; one more gift then just swims in and the giver's pearl waits until that shore has room (never an empty shore).
   duoGame(W, {mode, lv: [a, b], seed, rnd}) → g: g.feed(events) after every W.step → a list of things that happened. No mode = pearls only, for ever (robot tests).
     🤝 mode 'together': one window. Each shore finishes 2 chapters, then both hit the window within DUO_CALL seconds and it breaks.
     🏁 mode 'race': a window each, the same 3 chapters for both. Every chapter cracks your own window; after 3 one hit breaks it. First to free the calf wins.
   What feed says ({k, side, …}): pts {n, e} · gift {from, to, ball} · serve · lost {own, saved, left} · start {ch} · step {ch, n, need, e} · note {n, ch, e} · open · call {sec} (my side of the window rang) · late · out {score, notes, points kept in g.seat} · end {win: 'both' | 'A' | 'B' | 'tie' | null}
   g.score g.gifts g.lost {A, B} · g.seat.A = {lives, notes, need, cur: {id, n, need} | null, open, out, watch, coins} · g.coin(side) = pay another coin: points back to 0, notes stay · g.watch(side) = just watch · g.over */
const DUO_PTS = {bump: 100, sling: 50, octo: 300, songshell: 200, window: 500, cave: 1000, bubbles: 800, gift: 500, note: 2000, free: 10000}, GIFT_MAX = 2;
/* one row per coin: own pearls · ball saver (seconds after a serve, on every pearl or only once a game) · points · chapter size (see DUO_CH) · auto = the next chapter starts by itself, else shoot the octopus's cave */
const DUO_RULES = [{lives: 6, save: 10, saves: 'ball', mult: 1, auto: 1}, {lives: 5, save: 8, saves: 'game', mult: 1, auto: 1}, {lives: 5, save: 0, mult: 1}, {lives: 5, save: 0, mult: 1}, {lives: 4, save: 0, mult: 1}, {lives: 3, save: 0, mult: 3}];
const DUO_CALL = [15, 15, 10, 10, 10, 10];
/* 📖 the chapters: which shots count, how many on each coin, where the light shines */
const DUO_CH = {
  clams: {e: '🐚', name: 'Clam Choir', does: 'Bump the clams', hit: /^clam/, need: [18, 26, 34, 40, 44, 48]},
  echo: {e: '🎵', name: 'Echo Shell', does: 'Hit the song shell', hit: /^songshell$/, need: [4, 7, 10, 11, 12, 13]},
  hugs: {e: '🐙', name: 'Octopus Hug', does: 'Hit the octopus', hit: /^octo$/, need: [4, 7, 9, 11, 12, 14]},
  dive: {e: '🫧', name: 'Deep Dive', does: 'Dive into the cave or the kelp bubbles', hit: /^(cave|bubbles)$/, need: [2, 2, 3, 3, 4, 4]},
  post: {e: '🎁', name: 'Pearl Post', does: 'Send pearls through a gate', hit: null, need: [2, 4, 5, 5, 6, 6]}};
function duoGame(W, o){ o = o || {}; const rnd = o.rnd || Math.random, mode = o.mode || null, lv = o.lv || [0, 0], at = b => b.p[2] < 0 ? 'B' : 'A', other = k => k === 'A' ? 'B' : 'A';
  const g = {mode, score: {A: 0, B: 0}, gifts: {A: 0, B: 0}, lost: {A: 0, B: 0}, over: false, seat: {}, t0: W.time || 0};
  /* the deal: 5 chapters shuffled · race = the same 3 for both · together = 2 for each shore, all different */
  { let s = (o.seed || 1 + Math.floor(rnd() * 2e9)) % 2147483647; const r = () => ((s = s * 16807 % 2147483647) / 2147483647), d = Object.keys(DUO_CH); for(let i = 0; i < 4; i++) r(); for(let i = d.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
    ['A', 'B'].forEach((k, n) => { const RL = DUO_RULES[clamp(lv[n] | 0, 0, 5)]; g.seat[k] = {RL, lv: clamp(lv[n] | 0, 0, 5), lives: RL.lives, notes: 0, need: mode === 'together' ? 2 : 3, deal: mode === 'together' ? [d[n], d[n + 2]] : d.slice(0, 3), cur: null, wait: 1.5, open: false, call: -99, out: false, watch: false, coins: 0, saves: RL.saves === 'game' ? 1 : RL.saves ? 1e9 : 0, served: 0, hits: 0}; }); }
  const serve = k => { const b = serveDuo(W, k, rnd); b.sd = k; b.gift = null; g.seat[k].served = W.time; return b; }, on = k => W.balls.filter(b => !b.out && b.sd === k), own = k => on(k).some(b => !b.gift);
  let callSec = Math.max(DUO_CALL[g.seat.A.lv], DUO_CALL[g.seat.B.lv]); g.callSec = callSec;
  serve('A'); serve('B');
  /* a watching seat never holds the other one up */
  const playing = () => ['A', 'B'].filter(k => !g.seat[k].watch && !(g.seat[k].out && !on(k).length)), ready = () => ['A', 'B'].every(k => g.seat[k].watch || g.seat[k].notes >= g.seat[k].need);
  g.feed = ev => { const out = []; if(g.over) return out; const now = W.time, pts = (k, n, e) => { n *= mode ? g.seat[k].RL.mult : 1; g.score[k] += n; out.push({k: 'pts', side: k, n, e}); };
    const end = win => { g.over = true; g.win = win; g.sec = now - g.t0; out.push({k: 'end', win}); };
    const step = (k, id, e) => { const q = g.seat[k], c = q.cur; if(!c || c.id !== id) return; c.n++; out.push({k: 'step', side: k, ch: id, n: c.n, need: c.need, e}); if(c.n < c.need) return; q.cur = null; q.wait = 2.2; q.notes++; pts(k, DUO_PTS.note, e); out.push({k: 'note', side: k, n: q.notes, ch: id, e}); };
    const start = k => { const q = g.seat[k], id = q.deal[q.notes]; if(q.cur || q.notes >= q.need) return; q.cur = {id, n: 0, need: DUO_CH[id].need[q.lv]}; out.push({k: 'start', side: k, ch: id, need: q.cur.need}); };
    for(const e of ev){ if(g.over) break; const m = /^([AB]):(.*)$/.exec(e.id || ''); if(!m) continue; const k = m[1], id = m[2], n = e.t === 'bump' ? DUO_PTS.bump : e.t === 'sling' ? DUO_PTS.sling : e.t === 'hit' || e.t === 'sink' ? DUO_PTS[id] : 0; if(n) pts(k, n, e);
      if(!mode || !(e.t === 'bump' || e.t === 'hit' || e.t === 'sink')) continue; const q = g.seat[k];
      if(q.cur){ const c = DUO_CH[q.cur.id]; if(c.hit && c.hit.test(id)) step(k, q.cur.id, e); } else if(id === 'cave' && q.wait <= 0) start(k);
      if(id === 'window' && q.open){ if(mode === 'race'){ pts(k, DUO_PTS.free, e); end(k); break; }
        q.call = now; const p = playing(); if(p.length < 2 || p.every(s => now - g.seat[s].call <= callSec)){ p.forEach(s => pts(s, DUO_PTS.free, e)); end('both'); break; } if(!q.rang){ q.rang = true; out.push({k: 'call', side: k, sec: callSec}); } } }
    if(g.over) return out;
    for(const b of [...W.balls]){ const k = at(b);
      if(b.out){ W.balls = W.balls.filter(x => x !== b); if(b.gift){ out.push({k: 'lost', side: k, own: false}); continue; } g.lost[k]++; const q = g.seat[k], saved = !!mode && q.saves > 0 && now - q.served <= q.RL.save; if(saved) q.saves--; else if(mode) q.lives = Math.max(0, q.lives - 1); out.push({k: 'lost', side: k, own: true, saved, left: q.lives}); continue; }
      if(Math.abs(b.p[2]) > 4 && k !== b.sd){ const from = b.sd; b.sd = k; if(b.gift === k) b.gift = null; else b.gift = from;   /* a gift hit straight back is its first owner's pearl again */
        g.gifts[from]++; pts(from, DUO_PTS.gift, null); out.push({k: 'gift', from, to: k, ball: b}); if(mode) step(from, 'post', null); } }
    for(const k of 'AB'){ const q = g.seat[k]; if(own(k) || mode && (q.watch || q.lives < 1)) continue; if(on(other(k)).filter(b => b.gift).length > GIFT_MAX && on(k).length) continue; serve(k); out.push({k: 'serve', side: k}); }
    if(!mode) return out;
    const dt = Math.max(0, now - (g.last == null ? now : g.last)); g.last = now; const rd = ready();
    for(const k of 'AB'){ const q = g.seat[k]; q.wait -= dt; if(q.watch) continue;
      if(!q.cur && q.notes < q.need && q.RL.auto && q.wait <= 0 && on(k).length) start(k);
      const op = q.notes >= q.need && (mode === 'race' || rd); if(op && !q.open){ q.open = true; out.push({k: 'open', side: k}); }
      if(q.rang && now - q.call > callSec){ q.rang = false; out.push({k: 'late', side: k}); }
      if(q.lives < 1 && !on(k).length && !q.out){ q.out = true; out.push({k: 'out', side: k}); } }
    if('AB'.split('').every(k => g.seat[k].watch)){ const a = g.seat.A, b = g.seat.B; end(mode === 'together' ? null : a.notes !== b.notes ? (a.notes > b.notes ? 'A' : 'B') : g.score.A !== g.score.B ? (g.score.A > g.score.B ? 'A' : 'B') : 'tie'); }
    return out; };
  g.coin = k => { const q = g.seat[k]; if(g.over || !q.out) return false; q.out = q.watch = false; q.lives = q.RL.lives; q.coins++; if(q.RL.saves === 'game') q.saves = 1; g.score[k] = 0; g.t0k = W.time; if(!own(k)) serve(k); return true; };
  g.watch = k => { const q = g.seat[k]; if(q.out) q.watch = true; q.cur = null; return q.watch; };
  g.left = k => Math.max(0, callSec - (W.time - g.seat[k].call));
  return g; }
Object.assign(E, {SHORES: SH, shores, serveDuo, duoBot, duoGame, DUO_PTS, DUO_RULES, DUO_CH, DUO_CALL});
})();
