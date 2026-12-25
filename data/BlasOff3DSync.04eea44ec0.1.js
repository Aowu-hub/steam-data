
window.BO3Sync = (function(){
'use strict';
const CAP = 72, QUIET = 12, LONG = 60, LOAD = 75, SAME = 40, r2 = v => Math.round(v * 100) / 100, fix = v => Math.round(v * 1e6) / 1e6, isO = v => v !== null && typeof v === 'object';
const LATE = new Set(['goal', 'goldengoal', 'end', 'half', 'kickoff']);   // told only when sure
const SKIP = new Set(['S', 'L', 'rnd', 'log', 'events', '_beat']);
/* 📸 keep: every object of the match with what is in it. back: the same objects get it again, so a wind-up that is still going finds its own kid and ball */
function keep(M){ const seen = new Set(), all = []; (function walk(o, top){ if(seen.has(o)) return; seen.add(o); if(Array.isArray(o)){ all.push([o, o.slice()]); o.forEach(v => { if(isO(v)) walk(v); }); return; } const c = {}; for(const k in o){ if(top && SKIP.has(k)) continue; c[k] = o[k]; if(isO(o[k])) walk(o[k]); } all.push([o, c, top]); })(M, true); return all; }
function back(all){ for(const [o, c, top] of all){ if(Array.isArray(o)){ o.length = 0; for(const v of c) o.push(v); continue; } for(const k in o) if(!(k in c) && !(top && SKIP.has(k))) delete o[k]; Object.assign(o, c); } }
/* the dice live in the match itself, so they go back with it */
function dice(M, seed){ M.dice = seed | 0; M.rnd = () => { const a = M.dice = M.dice + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const F = ['x', 'y', 'z', 'vx', 'vy', 'vz', 'fx', 'fy'];
function even(M){ for(const p of M.players) for(const k of F) if(p[k]) p[k] = fix(p[k]); const b = M.ball; for(const k of F) if(b[k]) b[k] = fix(b[k]); if(b.spin) b.spin = fix(b.spin); for(const c of M.ctrls){ c.ax = fix(c.ax); c.ay = fix(c.ay); } }
const sumOf = M => { let h = M.dice | 0; const add = v => { h = Math.imul(h ^ Math.round(v * 1000), 16777619) ^ h >>> 13; }; for(const p of M.players){ add(p.x); add(p.y); add(p.z); } add(M.ball.x); add(M.ball.y); add(M.ball.z); add(M.ball.owner); add(M.score[0] * 10 + M.score[1]); return h | 0; };

/* o = {BO, boss, side (0 = the host), level, send(kind, data), now() in seconds, first (side with the first ball), seed, names, to (goals to win), gap (seconds between two messages)} */
function make(o){
  const BO = o.BO, DT = BO.DT, me = o.side, it = 1 - me, s = me ? -1 : 1, GAP = o.gap || 0.045;
  const D = {street: true, boss: !!o.boss, solo: false, paused: false, over: false, n: -1, e: 0, C: 0, M: null, P: null, rate: 1, peer: {t: o.now(), seen: false, p: false, s: false, o: false, e: -1, n: 0, v: 0}, moves: 0};
  let base = null, mine = [], theirs = [], q = 0, got = 0, acked = 0, sent = 0, acc = 0, dirty = false, adv = 0, H = {}, their = null, shown = [], out = [], err = [], last = null, lastAt = -9, lastPress = -9, sureOf = null, told = 0, off = 0;
  /* ---------- a kick-off: the first one, or again with a score ---------- */
  D.begin = S => { D.e = S.e; D.K = S; const M = D.M = BO.newMatch({size: 1, level: o.level, seed: 1, twist: false, half: 240, names: [[o.names[0]], [o.names[1]]], humans: [{name: o.names[0], side: 0}, {name: o.names[1], side: 1}]}); M.S = Object.assign({}, M.S, {firstTo: o.to || 3}); M.slow = false; dice(M, S.r); M.score = S.s.slice(); BO.kickoffSetup(M, S.k); M.events = [];
    D.n = D.C = 0; D.solo = false; mine = []; theirs = []; q = got = acked = 0; sent = acc = adv = 0; H = {}; their = null; shown = []; err = []; last = null; dirty = false; D.peer.n = 0; D.peer.v = 0; D.peer.e = -1; base = keep(M); sure(); out.push({k: 'fresh'}); picture(); };
  /* what the other phone needs to stand where I stand: a kick-off with the score both are sure of */
  D.renew = k => { const M = D.M, S = {e: D.e + 1, s: (D.solo ? M : sureOf).score.slice(), k: k == null ? M.kickSide : k, r: Math.floor(o.rnd ? o.rnd() * 1e9 : Math.random() * 1e9)}; D.begin(S); return S; };
  D.turned = S => S; D.stand = () => D.renew();
  const sure = () => { const M = D.M; sureOf = {phase: M.phase, score: M.score.slice(), done: M.done, winner: M.winner, golden: M.golden}; };
  /* ---------- one small step ---------- */
  function act(side, L, k){ for(const e of L){ if(e[1] !== k) continue; const M = D.M, d = side ? -1 : 1; if(e[2] === 's') BO.input(M, side, e[3] * d || 0, e[4] * d || 0, !!e[5]); else if(!(e[4] && M.phase === 'kickoff' && !M.rs)) BO.key(M, side, e[3], !!e[4]); } }   /* e = [number, step, 's', x, y, run] or [number, step, 'k', key, down] · the very first moment of a kick-off: a press would leave it hanging */
  function tick(k, certain){ const M = D.M; if(!M.done){ if(me) { if(!D.solo) act(0, theirs, k); act(1, mine, k); } else { act(0, mine, k); if(!D.solo) act(1, theirs, k); } } BO.step(M, DT); even(M); const E = M.events; M.events = []; for(const e of E) tell(e, k, certain); }
  /* every happening is told once, also when the step is played again a little differently */
  function tell(e, k, certain){ if(LATE.has(e.k)){ if(certain) out.push(turnE(e)); return; } const id = e.k + '|' + (e.by == null ? '' : e.by) + '|' + (e.act || e.kind || e.name || '') + '|' + (e.ok == null ? '' : e.ok); for(const w of shown) if(w[0] === id && Math.abs(w[1] - k) < SAME){ return; } shown.push([id, k]); out.push(turnE(e)); }
  /* ---------- my presses ---------- */
  D.stick = (x, y, run) => { if(!D.M || D.n < 0) return; x = r2(x); y = r2(y); run = run ? 1 : 0; const l = last || [0, 0, 0], big = Math.abs(l[0] - x) + Math.abs(l[1] - y), stop = !x && !y; if(!big && l[2] === run) return; if(!(stop || l[2] === run ? big > 0.16 && D.n - lastAt > 2 || stop : true) && D.n - lastAt < 12) return; last = [x, y, run]; lastAt = D.n; push(['s', x, y, run]); };
  D.key = (k, down) => { if(!D.M || D.n < 0) return; push(['k', k, down ? 1 : 0]); lastPress = o.now(); };
  function push(a){ const e = [++q, D.n].concat(a); mine.push(e); D.moves++; }
  /* ---------- the line ---------- */
  const word = () => o.send('b3st', {p: D.paused ? 1 : 0, s: D.solo ? 1 : 0, o: D.over ? 1 : 0}); D.word = () => { word(); if(D.n >= 0 && !D.solo) post(); };
  function post(){ if(D.n < 0) return; sent = o.now(); const d = {e: D.e, n: D.n, a: got, v: Math.round(adv), L: mine.filter(e => e[0] > acked)}; let k = -1; for(const i in H) if(+i > k) k = +i; if(k >= 0) d.h = [k, H[k]]; o.send('b3in', d); }
  D.near = () => D.peer.seen && o.now() - D.peer.t < 2 && !D.peer.o;
  D.take = (k, d) => { const now = o.now(), p = D.peer; if(!d) return; if(k === 'b3rn'){ p.t = now; p.seen = true; if(d.e > D.e && Array.isArray(d.s)){ const was = D.solo; D.begin(d); if(was && D.onBack) D.onBack(); } return; }
    if(k === 'b3st'){ p.t = now; p.seen = true; if(d.p && !p.p) p.pt = now; if(!d.p) p.pt = 0; p.p = !!d.p; p.s = !!d.s; p.o = !!d.o; return; }
    if(k !== 'b3in') return; p.t = now; p.seen = true; if(d.e < D.e){ p.old = true; return; } if(d.e > D.e || D.solo || !D.M) return; p.old = false; p.e = d.e;
    for(const e of d.L || []) if(e[0] === got + 1){ got++; theirs.push(e); } acked = Math.max(acked, d.a || 0); if(d.L && d.L.length && d.L[d.L.length - 1][0] > got) return; if(d.n > p.n) p.n = d.n; p.v = d.v || 0; adv += (D.n - d.n - adv) * 0.2; dirty = true; if(d.h) their = d.h; };
  /* ---------- a robot plays for the friend, or the friend is back ---------- */
  D.alone = () => { if(D.solo || D.over || !D.M) return; D.solo = true; const M = D.M; settle(D.n); const c = M.ctrls[it]; if(M.players[c.pi]) M.players[c.pi].ctrl = -1; c.pi = -1; c.side = 9; c.ix = c.iy = 0; c.J = c.K = 0; if(D.onSolo) D.onSolo(false); };
  D.beat = () => { const b = o.now(); if(D.b0 && b - D.b0 > 3) D.peer.t = b; D.b0 = b; /* this phone itself was asleep */ if(D.n < 0){ if(b - D.peer.t > LOAD) D.peer.t = b; return; } D.word(); if(D.over) return;
    if(D.solo){ const M = D.M, ball = M.players[M.ball.owner]; if(D.near() && (D.boss || !D.peer.s)){ off++; if(!(M.phase === 'play' && ball && ball.side === me) || off > 10){ off = 0; o.send('b3rn', D.renew(it)); if(D.onBack) D.onBack(); } } else off = 0; return; }
    if(D.peer.old && b - told > 1){ told = b; o.send('b3rn', D.K); }   // the other phone still plays an older kick-off
    const p = D.peer, w = b - p.t; if(w > (!p.seen ? LOAD : p.p ? LONG : QUIET) || p.p && p.pt && b - p.pt > LONG || p.o && !sureOf.done && w > 4) D.alone(); };
  /* ---------- time ---------- */
  function settle(to){ const M = D.M; back(base); for(let k = D.C; k < to; k++){ tick(k, true); if((k + 1) % 120 === 0){ H[k + 1] = sumOf(M); delete H[k + 1 - 960]; } } D.C = to; base = keep(M); sure(); }   // the steps both are sure of
  function truth(){ dirty = false; const to = Math.min(D.n, D.peer.n), was = place(); settle(Math.max(D.C, to)); theirs = theirs.filter(e => e[1] >= D.C); mine = mine.filter(e => e[1] >= D.C || e[0] > acked); shown = shown.filter(w => w[1] > D.C - 200); for(let k = D.C; k < D.n; k++) tick(k, false);
    const is = place(); is.forEach((v, i) => { const E = err[i] = err[i] || [0, 0]; E[0] += was[i][0] - v[0]; E[1] += was[i][1] - v[1]; if(Math.hypot(E[0], E[1]) > 1.8) E[0] = E[1] = 0; });
    if(their && H[their[0]] != null){ const same = H[their[0]] === their[1]; their = null; if(!same){ D.drift = (D.drift || 0) + 1; if(D.boss) o.send('b3rn', D.renew()); } } }
  const place = () => [...D.M.players.map(p => [p.x, p.y]), [D.M.ball.x, D.M.ball.y]];
  /* one speed for both: slow while a ball is in the air for a jump shot, and for the last blink before a goal. ahead of the other phone = a touch slower */
  function pace(){ const M = D.M, b = M.ball; if(M.phase !== 'play' || b.owner >= 0) return 1; if(M.ctrls.some(c => c.liftT > 0)) return 0.6; if(b.shot && Math.abs(b.vx) > 12){ const S = M.S, l = Math.sign(b.vx) * S.Lh - b.x, t = l / b.vx; if(t > 0 && t < 0.13 && Math.abs(b.y + b.vy * t) < S.goalW && b.z + b.vz * t < S.goalH) return 0.35; } return 1; }
  D.ready = () => D.solo || D.peer.e === D.e;
  D.frame = dt => { const M = D.M; if(!M) return; if(dirty && !D.solo) truth(); const p = D.rate = pace(), d = (adv - D.peer.v) / 2; let r = p; if(!D.solo) r *= 1 - Math.max(-0.08, Math.min(0.25, (d - 1) / 40));
    if(D.ready()) acc += dt * r; let n = 0; while(acc >= DT && n++ < 14){ if(!D.solo && D.n - D.C >= CAP){ acc = 0; break; } acc -= DT; tick(D.n, D.solo); D.n++; } if(acc > DT * 14) acc = 0; if(D.solo){ D.C = D.n; mine.length = 0; sure(); }
    D.stall = D.ready() && !D.solo && D.n - D.C >= CAP; const k = Math.exp(-dt * 10); err.forEach(E => { E[0] *= k; E[1] *= k; }); const now = o.now(); if(!D.solo && (now - sent >= GAP || now - lastPress < 0.02 && now - sent > 0.015)) post(); picture(); };
  /* ---------- the picture: turned round for the friend ---------- */
  const seat = i => i === 0 || i === 1 ? me ? 1 - i : i : i;
  function turnE(e){ if(!me) return e; const c = Object.assign({}, e); for(const k of ['side', 'by', 'to', 'on', 'from', 'ci', 'winner', 'assist', 'mate']) if(k in c) c[k] = seat(c[k]); if(Array.isArray(c.score)) c.score = [c.score[1], c.score[0]]; if(c.k === 'curve') c.v = -c.v; return c; }
  const NEG = ['x', 'y', 'vx', 'vy', 'fx', 'fy', 'tx', 'ty', 'ax', 'ay', 'ix', 'iy'], turnP = (t, v) => { Object.assign(t, v); if(me) for(const k of NEG) if(t[k]) t[k] = -t[k]; return t; };
  function picture(){ const M = D.M, P = D.P = D.P || {players: [{}, {}], ctrls: [{}, {}], ball: {}, events: []}, own = P.events; for(const k in M) if(!['players', 'ctrls', 'ball', 'events', 'log'].includes(k)) P[k] = M[k]; P.pens = P.sl = null; P.dice = 0; P.rnd = Math.random;
    M.players.forEach((p, i) => { const t = turnP(P.players[seat(i)], p), E = err[i]; t.i = seat(i); t.side = seat(p.side); if(p.ctrl >= 0) t.ctrl = seat(p.ctrl); if(E){ t.x += E[0] * s; t.y += E[1] * s; } });
    M.ctrls.forEach((c, i) => { const t = turnP(P.ctrls[seat(i)], c); t.ci = seat(i); t.pi = seat(c.pi); t.side = seat(c.side); if(i === me && last && D.n){ t.ax = c.ax * s; t.ay = c.ay * s; } });
    { const b = M.ball, t = turnP(P.ball, b), E = b.owner >= 0 ? err[b.owner] : err[2]; for(const k of ['owner', 'last', 'lastSide', 'lock', 'passer', 'passTo']) t[k] = seat(b[k]); if(E){ t.x += E[0] * s; t.y += E[1] * s; } if(b.shot) t.shot = Object.assign({}, b.shot, {side: seat(b.shot.side), by: seat(b.shot.by)}); }
    const S = sureOf; P.score = me ? [S.score[1], S.score[0]] : S.score.slice(); P.done = S.done; P.winner = seat(S.winner); P.golden = S.golden; if(M.phase !== S.phase && (M.phase === 'goal' || M.phase === 'end')) P.phase = S.phase; P.kickSide = seat(M.kickSide); if(M.goalSide != null) P.goalSide = seat(M.goalSide); P.stats = me ? [M.stats[1], M.stats[0]] : M.stats; P.events = own; for(const e of out) own.push(e); out = []; return P; }
  /* one short line while we wait */
  D.words = nm => { if(D.solo || D.over || D.n < 0) return ''; const p = D.peer, w = o.now() - p.t; if(p.p) return nm + ' has paused'; if(!D.ready()) return 'Waiting for ' + nm + ' on the pitch'; if(w > 1.5 && D.stall) return 'Waiting for ' + nm + '’s phone'; return ''; };
  D.kept = () => base;   // for the test
  return D; }
return {make, keep, back, CAP};
})();
