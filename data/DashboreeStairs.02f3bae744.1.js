
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const SD = 0.9, SR = 0.3, Y0 = 0.6, ZS = 9, W = 4.8, XM = W / 2 - 0.35, VMAX = 3.4, ACC = 12, VX = 3.2, AX_ = 20, JT = 0.65, JH = 1.15, PT = 0.95, PH = 2.3, PV = 5.0;
const SLIPT = 0.75, FALLT = 1.2, KNOCKT = 0.55, BR = 0.42;
/* db-r1a2 (Aowu 19:15): 🩷 slippery gel · 🟤 sticky goo treads (2-step patches) · ✋ grab = hold 1 s next to a runner → pull them back, then a cooldown */
/* db-r1a3 (Aowu 20:54 "a pull is too much · a blocking lane · traps easier to see"): ✋ grab now HOLDS them 0.8 s (no pull-back) · 🚧 block walls cover part of a step (⚡+: some slide) */
const HOLD_T = 0.8, BLK_H = 1.3, BLK_EVERY = [11, 10, 9, 8, 7, 6], BLK_MOVE = [0, 0, 0, 0.4, 0.5, 0.6];
const GEL_ACC = 0.2, GEL_SLIDE = 2.4, GOO_V = 0.4, GRAB_T = 1.0, GRAB_CD = 6, BOT_GRAB_CD = 9, GRAB_DX = 0.95, GRAB_S0 = -0.5, GRAB_S1 = 1.4, GRABP = [0, 0.2, 0.35, 0.5, 0.65, 0.8];
const NST = [30, 34, 38, 42, 46, 50], CAP = [55, 52, 50, 48, 46, 44], BSPD = [0.68, 0.74, 0.8, 0.85, 0.9, 0.94], PHAZ = [0.28, 0.32, 0.36, 0.4, 0.44, 0.48];
const BPER = [7.0, 6.0, 5.0, 4.2, 3.6, 3.0], BN = [1, 1, 1, 2, 2, 2], BV = [2.2, 2.5, 2.8, 3.1, 3.4, 3.7], SLOTS = [-1.7, -0.85, 0, 0.85, 1.7], GRACE = [0.28, 0, 0, 0, 0, 0];
const COLS = [{c: '#FFC93C', e: '🟨', n: 'yellow'}, {c: '#A97BFF', e: '🟪', n: 'purple'}, {c: '#4FA3FF', e: '🟦', n: 'blue'}, {c: '#6FD66A', e: '🟩', n: 'green'}];
const LANE = 0.55, laneX = (i, n) => ((n - 1) / 2 - i) * LANE;   /* runner 0 (you) on the right edge — the back cam follows your lane */
function setup(c){ const R = D.rng(c.seed), L = c.lvl, N = NST[L], steps = [];
  for(let k = 0; k < N; k++) steps.push({k: 'plain', c: 0});
  const pool = L === 0 ? ['slide', 'spring', 'slide', 'goo'] : L === 1 ? ['slide', 'fake', 'spring', 'fake', 'goo', 'gel'] : ['slide', 'fake', 'fake', 'spring', 'slide', 'fake', 'goo', 'gel'];
  let next = 3;
  for(let k = 3; k < N - 3; k++){ if(k < next || R() > PHAZ[L]) continue; let kind = pool[Math.floor(R() * pool.length)];
    if(kind === 'spring' && k > N - 9) kind = 'slide'; steps[k].k = kind; if(kind === 'gel' || kind === 'goo') steps[k + 1].k = kind;   /* 🩷 🟤 a 2-step patch */
    next = k + (kind === 'spring' ? 8 : kind === 'gel' || kind === 'goo' ? 5 : 4); }
  if(L >= 1 && !steps.some(q => q.k === 'fake')){ let sl = steps.findIndex(q => q.k === 'slide'); if(sl < 0) sl = steps.findIndex(q => q.k === 'spring'); if(sl < 0){ sl = steps.findIndex(q => q.k === 'gel' || q.k === 'goo'); if(sl > 0) steps[sl + 1].k = 'plain'; } if(sl > 0) steps[sl].k = 'fake'; }
  if(L >= 1 && !steps.some(q => q.k === 'fake')){ for(let k = 5; k < N - 3; k++) if(steps.slice(k - 4, k + 4).every(q => q.k === 'plain') && !steps.slice(Math.max(0, k - 8), k).some(q => q.k === 'spring')){ steps[k].k = 'fake'; break; } }   /* 🧱 at least one fake step from 🐣 up */
  /* 🎨 colours: a fake step = colour B right after colour A · the pair A→B never sits on two real steps */
  const A = Math.floor(R() * 4), B = (A + 1 + Math.floor(R() * 3)) % 4;
  for(let k = 0; k < N; k++){ const q = steps[k], prev = k ? steps[k - 1] : null, nx = steps[k + 1];
    if(q.k === 'fake'){ q.c = B; continue; } if(q.k !== 'plain'){ q.c = -1; continue; }
    if(nx && nx.k === 'fake'){ q.c = A; continue; }
    let cc = Math.floor(R() * 4); for(let t = 0; t < 4 && ((prev && prev.c === A && cc === B) || (prev && cc === prev.c)); t++) cc = (cc + 1) % 4; q.c = cc; }
  /* 🚧 block walls on plain steps (plain on both sides) · width 1.4–2.2 m · the open gap is always ≥ 1.3 m · ⚡+ some slide side to side */
  const blocks = []; for(let k = 5; k < N - 3; k++){ if(blocks.length && k - blocks[blocks.length - 1].k < BLK_EVERY[L]) continue;
    if(!['plain'].includes(steps[k].k) || steps[k - 1].k !== 'plain' || steps[k + 1].k !== 'plain' || steps[k - 2].k === 'spring' || R() > 0.55) continue;
    const w = 1.4 + R() * 0.8, lim = W / 2 - w / 2, mv = R() < BLK_MOVE[L], c = mv ? 0 : (R() < 0.5 ? -1 : 1) * (lim - R() * Math.min(lim, 0.6)) * (R() < 0.25 ? 0 : 1);
    blocks.push({k, c, w, amp: mv ? lim : 0, per: 3.2 + R() * 1.8, ph: R() * 6.28}); }
  /* 🎳 ball waves (the whole schedule is known at the start = same balls for everyone) */
  /* ⚖️ two waves in a row always share a safe spot (≥ 0.97 m from every ball of both) → you never have to cross the whole stairs between two waves */
  const spot = list => { for(let x = -XM; x <= XM + 1e-6; x += 0.05) if(list.every(b => Math.abs(x - b) >= BR + 0.55)) return true; return false; };
  const waves = []; for(let t = 3 + R() * 1.2; t < CAP[L]; t += BPER[L] * (0.85 + R() * 0.3)){ const prev = waves.length ? waves[waves.length - 1].xs : []; let xs;
    for(let k = 0; k < 30; k++){ xs = D.shuffle(SLOTS, R).slice(0, BN[L]); if(spot(prev.concat(xs))) break; } waves.push({t0: t, xs}); }
  const sTop = N * SD, sEnd = sTop + 1.0;
  const run = Array.from({length: c.n}, (_, i) => ({s: -0.7, x: laneX(i, c.n), hx: laneX(i, c.n), ix: 0, iz: 0, vz: 0, vx: 0, jt: -1, y0: Y0, spr: false, st: 'run', ft: 0, fs: 0, rs: 0, stun: 0, inv: 0, gr: 0,
    falls: 0, bonks: 0, slips: 0, grabs: 0, grabbed: 0, gh: false, gc: 0, gcd: 0, gt: -1, done: false, fin: null, out: false, outT: null, moving: false, plan: {}, sl: 0, slcd: 0, why: ''}));
  return {t: 0, L, R, N, steps, blocks, seen: Array(N).fill(false), rule: L >= 1 ? {A, B} : null, cracks: L === 1, waves, wv: 0, sTop, sEnd, cap: CAP[L], run, ZS, Y0, SD, SR, W, events: [], hard: L === 5, humans: c.bots.map(b => !b), lastHuman: null}; }
const stepAt = (S, s) => s < 0 || s >= S.sTop ? -1 : Math.floor(s / SD);
function gY(S, s){ return s < 0 ? Y0 : s >= S.sTop ? Y0 + S.N * SR : Y0 + (Math.floor(s / SD) + 1) * SR; }
const jtOf = P => P.spr ? PT : JT;
function height(S, P){ if(P.jt < 0) return gY(S, P.s); const u = P.jt / jtOf(P); return Math.max(gY(S, P.s), P.y0 + Math.sin(Math.min(1, u) * Math.PI) * (P.spr ? PH : JH)); }
/* a ball's place: s along the stairs (rolling DOWN) */
function ballS(S, w, t){ return S.sEnd + 1.5 - (t - w.t0) * BV[S.L]; }   /* a wave rolls out from behind the 🏁 (finished runners are safe) */
function balls(S, t){ const out = []; S.waves.forEach((w, wi) => { if(t < w.t0) return; const bs = ballS(S, w, t); if(bs < -2.6) return; w.xs.forEach(x => out.push({s: bs, x, w: wi})); }); return out; }
/* the nearest plain step at or below s (where a slip / crumble / bonk puts you) */
function safeBelow(S, s){ let k = Math.min(S.N - 1, Math.floor(s / SD)); while(k >= 0 && S.steps[k].k !== 'plain') k--; return k < 0 ? -0.7 : k * SD + SD / 2; }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out || P.done) return;
  if('mz' in o) P.iz = -o.mz; if('mx' in o) P.ix = o.mx;   /* side cam: screen right = up the stairs (−z) · screen up / down = across */
  if('fwd' in o) P.iz = o.fwd; if('side' in o) P.ix = o.side;
  if(o.jump && P.jt < 0 && P.st === 'run' && P.stun <= 0){ P.jt = 0; P.spr = false; P.y0 = gY(S, P.s); S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0 && P.st === 'run'){ P.sl = 0.3; P.slcd = 1.0; S.events.push({type: 'slide', i}); }
  if('grab' in o){ P.gh = !!o.grab && !P.ghost; if(!P.gh){ P.gc = 0; P.gt = -1; } } }
function knock(S, i, P, st, why, back, T){ P.plan = {}; P.st = st; P.ft = 0; P.fs = P.s; P.rs = safeBelow(S, P.s - back); P.vz = 0; P.jt = -1; P.spr = false; P.why = why; P.dur = T; P.gr = 0; }
/* 🚧 where is a block's middle at time t */
const blockC = (b, t) => b.amp ? b.c + b.amp * Math.sin(t * 6.283 / b.per + b.ph) : b.c;
/* 🎳 a ball that meets a block wall bounces OVER it and lands ~1.8 m lower → right behind a block you're sheltered */
function ballAir(S, bs, bx, t, m){ m = m || 0; for(const b of S.blocks){ const s0 = b.k * SD; if(bs > (b.k + 1) * SD + 0.1 - m || bs < s0 - 1.8 + m) continue; if(Math.abs(bx - blockC(b, t)) < b.w / 2 - m * 0.5 + BR * 0.5) return (bs - (s0 - 1.8)) / ((b.k + 1) * SD + 0.1 - (s0 - 1.8)); } return -1; }
function blockHit(S, s, x, t, pad){ for(const b of S.blocks){ if(s < b.k * SD - 0.05 || s > (b.k + 1) * SD) continue; if(Math.abs(x - blockC(b, t)) < b.w / 2 + (pad == null ? 0.3 : pad)) return b; } return null; }
/* ✋ who can I grab? the nearest runner beside / just ahead (in reach, on the ground, not a 👻, not finished) */
function reach(S, i){ const P = S.run[i]; let best = -1, bd = 9; S.run.forEach((Q, j) => { if(j === i || Q.ghost || Q.done || Q.out || Q.st !== 'run' || Q.jt >= 0) return; const ds = Q.s - P.s, dx = Math.abs(Q.x - P.x);
    if(ds < GRAB_S0 || ds > GRAB_S1 || dx > GRAB_DX) return; const d = Math.hypot(ds, dx); if(d < bd){ bd = d; best = j; } }); return best; }
const tread = (S, P) => { const k = P.jt < 0 ? stepAt(S, P.s) : -1; return k >= 0 ? S.steps[k].k : 'plain'; };
function tick(S, dt){ S.t += dt; const t = S.t, Bs = balls(S, t);
  while(S.wv < S.waves.length && S.waves[S.wv].t0 <= t){ S.events.push({type: 'roll', w: S.wv}); S.wv++; }
  S.run.forEach((P, i) => { P.slcd = Math.max(0, P.slcd - dt); P.gcd = Math.max(0, P.gcd - dt);
    if(P.st !== 'run'){ P.ft += dt; if(P.ft >= P.dur){ P.st = 'run'; P.s = P.rs; P.inv = 0.7; } return; }
    if(P.out) return;
    if(P.done){ P.vz = Math.max(0, P.vz - ACC * 0.5 * dt); P.s = Math.min(P.s + P.vz * dt, S.sEnd + 2.2); P.moving = P.vz > 0.4; if(P.jt >= 0){ P.jt += dt; if(P.jt >= jtOf(P)) P.jt = -1; } return; }
    P.stun = Math.max(0, P.stun - dt); P.inv = Math.max(0, P.inv - dt);
    const air = P.jt >= 0, tr = tread(S, P), gel = tr === 'gel', goo = tr === 'goo', busy = P.gh && P.gc > 0 ? 0.6 : 1,
      boost = P.sl > 0 ? 1.3 : 1, want = P.stun > 0 ? 0 : D.clamp(P.iz, -0.6, 1) * VMAX * boost * (goo ? GOO_V : 1) * busy, acc = (air ? ACC * 0.6 : ACC) * (gel ? GEL_ACC : 1);
    if(P.sl > 0) P.sl -= dt;
    if(gel && P.iz < 0.3 && !air) P.vz -= GEL_SLIDE * dt;   /* 🩷 no grip: stop on gel (no braking either) and you slide down */
    else P.vz += D.clamp(want - P.vz, -acc * dt, acc * dt);
    if(goo) P.vz = Math.min(P.vz, VMAX * GOO_V * boost);   /* 🟤 sticky: slow as you walk through */
    if(P.spr && air) P.vz = Math.max(P.vz, PV);
    P.vx += D.clamp(D.clamp(P.ix, -1, 1) * VX * (goo ? 0.6 : 1) - P.vx, -AX_ * (gel ? 0.35 : 1) * dt, AX_ * (gel ? 0.35 : 1) * dt); P.x = D.clamp(P.x + P.vx * dt, -XM, XM);
    /* ✋ grab: hold 1 s while someone is in reach → pull them back + a little burst for you · a jump breaks the reach */
    if(P.gh && P.gcd <= 0 && !P.ghost){ const j = reach(S, i); if(j < 0 || (P.gt >= 0 && j !== P.gt)){ P.gc = 0; P.gt = j; } else { if(P.gc === 0) S.events.push({type: 'reach', i, j}); P.gt = j; P.gc += dt;
        if(P.gc >= GRAB_T){ const Q = S.run[j]; P.gc = 0; P.gh = !!P.ghHold; P.gcd = S.humans[i] ? GRAB_CD : BOT_GRAB_CD; P.grabs++; Q.grabbed++; P.sl = 0.35;
          Q.plan = {}; Q.st = 'held'; Q.ft = 0; Q.fs = Q.rs = Q.s; Q.vz = 0; Q.jt = -1; Q.spr = false; Q.why = 'grab'; Q.dur = HOLD_T; Q.gr = 0; S.events.push({type: 'grab', i, j}); } } }   /* ✋ db-r1a3: held in place 0.8 s — no pull-back */
    else if(!P.gh){ P.gc = 0; P.gt = -1; }
    { const ns = D.clamp(P.s + P.vz * dt, -1.5, S.sEnd + 3), b = blockHit(S, ns, P.x, S.t);   /* 🚧 a block wall stops you (too tall to jump) */
      if(b && P.s < b.k * SD - 0.04){ P.s = Math.max(P.s, b.k * SD - 0.06); if(P.vz > 0) P.vz = 0; if(!P.bumpT || S.t - P.bumpT > 0.6){ P.bumpT = S.t; S.events.push({type: 'block', i}); } }
      else if(b){ const c = blockC(b, S.t); P.x = D.clamp(c + Math.sign(P.x - c || 1) * (b.w / 2 + 0.31), -XM, XM); P.s = ns; }   /* a sliding block nudges you aside */
      else P.s = ns; }
    P.moving = Math.abs(P.vz) > 0.4 || Math.abs(P.vx) > 0.6;
    if(air){ P.jt += dt; const u = P.jt / jtOf(P), y = P.y0 + Math.sin(Math.min(1, u) * Math.PI) * (P.spr ? PH : JH);
      if(u >= 1 || (u > 0.5 && y <= gY(S, P.s))){ P.jt = -1; P.spr = false; } }
    /* 🎳 balls (👻 ghosts: they roll through) */
    if(!P.ghost && P.inv <= 0) for(const b of Bs){ if(ballAir(S, b.s, b.x, t) < 0 && Math.abs(P.s - b.s) < BR + 0.25 && Math.abs(P.x - b.x) < BR + 0.3 && height(S, P) - gY(S, P.s) < 0.55){
      P.bonks++; knock(S, i, P, 'knock', 'ball', 1.6, KNOCKT); P.stun = 0.35; S.events.push({type: 'bonk', i, by: 'ball'}); return; } }
    /* 🪜 the tread under your feet */
    const k = P.jt < 0 ? stepAt(S, P.s) : -1, q = k >= 0 ? S.steps[k] : null, inner = q && P.s > k * SD + 0.12 && P.s < (k + 1) * SD - 0.12;
    if(inner && q.k === 'spring'){ P.jt = 0; P.spr = true; P.y0 = gY(S, P.s); P.vz = Math.max(P.vz, PV); S.events.push({type: 'boing', i}); }
    else if(inner && q.k === 'slide'){ P.gr += dt; if(P.gr > GRACE[S.L]){ P.slips++; knock(S, i, P, 'slip', 'slide', 3 * SD, SLIPT); S.events.push({type: 'slip', i}); return; } }
    else if(inner && q.k === 'fake'){ P.falls++; S.seen[k] = true; knock(S, i, P, 'fall', 'fake', 2 * SD, FALLT); S.events.push({type: 'fall', i, k}); if(S.hard){ P.out = true; P.outT = t; S.events.push({type: 'out', i}); } return; }
    else P.gr = 0;
    if(P.s >= S.sEnd){ P.done = true; P.fin = t; S.events.push({type: 'finish', i}); if(S.humans[i]) S.lastHuman = t; } }); }
/* the next hazard tread ahead of a runner */
function ahead(S, P){ const k0 = Math.max(0, Math.floor(P.s / SD) + (P.s < 0 ? 0 : 1)); for(let k = k0; k < S.N; k++){ const q = S.steps[k]; if(q.k === 'slide' || q.k === 'fake') return k; } return -1; }
/* is x free of every ball (rolling now or still to come — the schedule is known) that meets the runner within `win` s? */
function xFree(S, P, x, win, lo, rad, blk){ const v = BV[S.L] + Math.max(0.6, P.vz); lo = lo == null ? -0.15 : lo; rad = rad || BR + 0.55;
  if(blk) for(const b of S.blocks){ const d = b.k * SD - P.s; if(d < -0.2 || d > 2.8) continue; const ta = S.t + Math.max(0, d) / Math.max(1.5, P.vz); for(const dt2 of [0, 0.25, 0.5]) if(Math.abs(x - blockC(b, ta + dt2)) < b.w / 2 + 0.45) return false; }   /* clear for the whole crossing */   /* 🚧 a block just ahead = not a place to be */
  for(const w of S.waves){ if(w.t0 > S.t + win + 12) break; const d = ballS(S, w, S.t) - P.s, tm = d / v; if(tm < lo || tm > win || S.t + tm < w.t0 - 0.05) continue;
    for(const bx of w.xs) if(Math.abs(x - bx) < rad && ballAir(S, P.s + Math.max(0, tm) * Math.max(1.2, P.vz), bx, S.t + Math.max(0, tm), 0.6) < 0) return false;   /* the planner trusts the shelter only well inside it */ } return true; }
/* can the runner walk from x0 to x1 without crossing a ball on the way? (each point checked for the balls that arrive while you pass it) */
function pathFree(S, P, x0, x1, win, rad){ const n = Math.ceil(Math.abs(x1 - x0) / 0.2); for(let j = 1; j <= n; j++){ const x = x0 + (x1 - x0) * j / n, tr = Math.abs(x - x0) / VX + 0.1; if(!(j === n ? xFree(S, P, x, win, Math.max(-0.15, tr - 0.25), rad) : xFree(S, P, x, tr + 0.25, tr - 0.25, BR + 0.4))) return false;   /* passing by: the real hit is 0.72 m, keep 0.82 */ } return true; }
/* the ball meeting this runner's x soonest (s from now), else Infinity */
function meetT(S, P){ const v = BV[S.L] + Math.max(1.2, P.vz); let m = Infinity; for(const w of S.waves){ if(w.t0 > S.t + 3) break; const tm = (ballS(S, w, S.t) - P.s) / v; if(tm < -0.15 || S.t + tm < w.t0 - 0.05) continue; for(const bx of w.xs) if(Math.abs(P.x - bx) < BR + 0.4) m = Math.min(m, tm); } return m; }
/* 🤖 bots + the careful auto-player: jump each hazard tread they "know" from the right spot · step aside from balls (bots sometimes miss) */
function think(S, i, err, spd, careful){ const P = S.run[i]; if(P.out || P.done || P.st !== 'run') return; const L = S.L, B = D.LEVELS[L].bot;
  let fwd = spd, tx = P.hx, jump = false; const k = ahead(S, P);
  if(k >= 0){ if(P.plan.k !== k){ const q = S.steps[k], miss = !careful && q.k === 'fake' && S.R() < B.slip * (S.cracks ? 0.9 : 1.7); P.plan = {k, miss: miss && !S.seen[k], at: Math.max(0.04, 0.32 + (careful ? 0 : err()))}; }
    const d = k * SD - P.s; if(!P.plan.miss && P.jt < 0 && d <= P.plan.at && d > -0.05) jump = true; }
  const win = careful ? 2.2 : 0.7 + (1 - B.react) * 0.6;
  if(P.plan.bw == null || S.t > P.plan.bwT){ P.plan.bw = !careful && S.R() < B.slip * 0.8; P.plan.bwT = S.t + 1.2; }   /* 🤖 "didn't see that ball" now and then */
  if(!P.plan.bw && !xFree(S, P, P.x, win)){ let best = null; const m0 = meetT(S, P), wd = Math.min(win, (isFinite(m0) ? Math.max(0, m0) : win) + 0.7); for(const [w2, rd] of careful ? [[win], [wd], [wd, BR + 0.38]] : [[wd]]){ for(const dx of [0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.8, -1.8, 2.4, -2.4, 3.2, -3.2, 4.0, -4.0]){ const x = D.clamp(P.x + dx, -XM, XM); if(Math.abs(x - P.x) > 0.1 && pathFree(S, P, P.x, x, w2, rd)){ best = x; break; } }   /* (not the spot you're already stuck on — at the edge a clamp lands there) */ if(best != null) break; }   /* last try: a tighter (still safe, 0.8 m) gap between two balls */   /* careful: first a spot that is safe for the NEXT wave too */
    if(best == null && P.plan.dodge != null && P.plan.dT > S.t - 0.1) best = P.plan.dodge;   /* no new way? keep going where you were heading */
    if(best != null) tx = best; else tx = P.x; P.plan.dodge = best; P.plan.dT = S.t + 0.4; }
  else if(P.plan.dT > S.t && P.plan.dodge != null) tx = P.plan.dodge;
  else if(!P.plan.bw && !pathFree(S, P, P.x, tx, win)) tx = P.x;   /* back home only along a free path */
  /* 🚧 no ball to dodge? head for the open gap of the next block wall (a ball-safe way there) */
  if(xFree(S, P, P.x, win) && !(P.plan.dT > S.t && P.plan.dodge != null) && !xFree(S, P, P.x, 9, 9, 0, true)){ let best = null, bd = 9;
    for(let x = -XM; x <= XM + 1e-6; x += 0.2) if(Math.abs(x - P.x) < bd && xFree(S, P, x, 9, 9, 0, true) && xFree(S, P, x, win) && pathFree(S, P, P.x, x, win)){ bd = Math.abs(x - P.x); best = x; }
    if(best != null) tx = best; else tx = P.x; }
  if(!P.plan.bw && P.jt < 0){ const m = meetT(S, P); if(m > 0.2 && m < 0.3) jump = true; }   /* nowhere to step? hop it */
  input(S, i, {fwd, side: D.clamp((tx - P.x) * 3, -1, 1)}); if(jump) input(S, i, {jump: true});
  /* 🤖 ✋ bots grab now and then (from 🐣, more on harder levels) — never the careful player */
  if(!careful && !P.ghost && P.gcd <= 0){ if(P.gh){ if(S.t > P.plan.gEnd || reach(S, i) < 0) input(S, i, {grab: false}); }
    else if(reach(S, i) >= 0 && S.t > (P.plan.gNext || 0)){ P.plan.gNext = S.t + 1.5; if(S.R() < GRABP[L]){ input(S, i, {grab: true}); P.plan.gEnd = S.t + 1.4; } } } }
function bot(S, i){ const B = D.LEVELS[S.L].bot; think(S, i, () => (S.R() - 0.5) * 2 * B.slip * 1.6, BSPD[S.L], false); }
function auto(S, i){ think(S, i, () => 0, 1, true); }
function done(S){ const t = S.t; if(t >= S.cap || S.run.every(P => P.done || P.out)) return true;
  const hs = S.run.filter((P, i) => S.humans[i]); return hs.length > 0 && hs.every(P => P.done || P.out) && t >= Math.max(...hs.map(P => P.fin || P.outT || 0)) + 6; }
function result(S){ const idx = S.run.map((_, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin), on = idx.filter(i => !S.run[i].done && !S.run[i].out).sort((a, b) => S.run[b].s - S.run[a].s),
    out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  return {places: fin.map(i => [i]).concat(on.map(i => [i]), out.map(i => [i])), falls: S.run.map(P => P.falls + P.slips), perfect: S.run.map(P => P.done && !P.falls && !P.bonks && !P.slips), grabs: S.run.map(P => P.grabs)}; }
D.station('stairs', {SD, SR, Y0, ZS, W, XM, VMAX, JT, JH, PT, PH, PV, BR, NST, CAP, BV, COLS, SLOTS, setup, input, tick, bot, auto, done, result, laneX, gY, height, balls, ballS, ahead, safeBelow, stepAt, xFree, ballAir, meetT, pathFree, reach, tread, blockC, blockHit, HOLD_T, GRAB_T, GRAB_CD, GEL_SLIDE, GOO_V});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🪜 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.stairs = (function(){
'use strict';
const AX = 1, STONE = '#EADCC6', STONE2 = '#D9C7AC';
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const E = window.DBE.ST.stairs, SD = S.SD, W = S.W, z = s => S.ZS - s, top = S.Y0 + S.N * S.SR, COLS = E.COLS;
  /* 🪜 the staircase: stone body + a coloured tread per step · icy 🛝 treads with arrows · 🧱 cracks (🐣) · 🌀 springs · banister posts · top deck · start pad (ONE merged mesh) */
  const course = P.merge([[P.geoOf(b => {
      b.add(G.box, STONE2, M(0, S.Y0 / 2, z(-1.3), 0, 0, 0, W + 0.4, S.Y0, 2.6), 0.03);
      for(let q = 0; q < 6; q++) b.add(G.box, q % 2 ? '#FFFFFF' : '#FF5DA2', M(-W / 2 + (q + 0.5) * W / 6, S.Y0 + 0.012, z(-0.15), 0, 0, 0, W / 6, 0.03, 0.22));   /* start line */
      S.steps.forEach((q, i) => { const y = S.Y0 + (i + 1) * S.SR, zc = z((i + 0.5) * SD);
        b.add(G.box, i % 2 ? STONE : STONE2, M(0, (y - 0.07) / 2, zc, 0, 0, 0, W + 0.2, y - 0.07, SD), 0.03);
        const col = q.k === 'slide' ? (S.L === 0 ? '#F4FDFF' : '#E6F7FF') : q.k === 'spring' ? '#D9DCE8' : q.k === 'gel' ? '#FF6FB5' : q.k === 'goo' ? '#7A4A2A' : COLS[q.c].c;   /* 🩷 gel = shiny pink · 🟤 goo = chocolate brown — never a rule colour */   /* 🛝 icy = near-white, never one of the 4 rule colours */
        if(q.k === 'fake' && S.cracks){ [[-1.6, 1.5, 0.06], [0.05, 1.6, -0.05], [1.65, 1.4, 0.08]].forEach(([px, pw, rz]) => b.add(G.box, col, M(px, y - 0.045, zc, 0.04 * Math.sign(rz), 0, rz, pw, 0.07, SD - 0.08))); }   /* 🧱 🐣: a REALLY broken step — 3 tilted slabs */
        else b.add(G.box, col, M(0, y - 0.035 - (q.k === 'slide' ? 0.04 : 0), zc, q.k === 'slide' ? 0.1 : 0, 0, 0, W, 0.07, SD - 0.04));   /* 🛝 the icy tread tips down toward you */
        b.add(G.box, '#FFFFFF', M(0, y - 0.02, zc + SD / 2 - 0.05, 0, 0, 0, W, 0.05, 0.08));   /* the bright nose of each step */
        /* 🪧 db-r1a3: every trap shows on the step's FRONT (what the back cam sees most) + a flag on both rails (seen from far) */
        const zf = S.ZS - i * SD + 0.012, yr = y - S.SR / 2, RC = {slide: '#8FD8FF', spring: '#FFC93C', gel: '#FF6FB5', goo: '#5C341C'}[q.k] || (q.k === 'fake' && S.cracks ? '#CDBBA0' : null);
        if(RC) b.add(G.box, RC, M(0, yr, zf, 0, 0, 0, W, S.SR - 0.04, 0.02));
        trapArt(b, G, M, T, S, q, i, y, zc, zf);   /* 🎨 db-r1a3b: real 3D toy traps (Aowu 21:19 "proper design, not \\ \\ \\") */
        const FC = {slide: '#39A7E8', spring: '#FFC93C', gel: '#FF4FA0', goo: '#7A4A2A'}[q.k] || (q.k === 'fake' && S.cracks ? '#8A6A4A' : S.blocks.some(bk => bk.k === i) ? '#FF7A1A' : null);
        if(FC && !(i > 0 && S.steps[i - 1].k === q.k && (q.k === 'gel' || q.k === 'goo'))) for(const sx of [-1, 1]){ const px = sx * (W / 2 + 0.25); b.add(G.cyl8, '#FFFFFF', M(px, y + 0.62, zc, 0, 0, 0, 0.07, 1.24, 0.07)); b.add(new T.SphereGeometry(0.09, 10, 8), '#FFC93C', M(px, y + 1.28, zc));
          b.add(new T.ConeGeometry(0.2, 0.5, 3), FC, M(px + sx * 0.26, y + 1.08, zc, 0, 0, -sx * Math.PI / 2, 1, 1, 0.25)); }   /* 🚩 a pennant in the trap's colour */
        if(i % 3 === 0) for(const sx of [-1, 1]){ b.add(G.cyl8, '#FFFFFF', M(sx * (W / 2 + 0.05), y + 0.45, zc, 0, 0, 0, 0.1, 0.9, 0.1)); b.add(G.ico1, sx > 0 ? '#39C6E8' : '#FF5DA2', M(sx * (W / 2 + 0.05), y + 0.95, zc, 0, 0, 0, 0.16)); } });
      const s0 = S.sTop, Lt = S.sEnd + 3.2 - s0; b.add(G.box, STONE, M(0, (top - 0.07) / 2, z(s0 + Lt / 2), 0, 0, 0, W + 1.0, top - 0.07, Lt), 0.03); b.add(G.box, '#FFE7A8', M(0, top - 0.035, z(s0 + Lt / 2), 0, 0, 0, W + 0.8, 0.07, Lt - 0.05));
      b.add(G.box, '#FFFFFF', M(0, top + 0.012, z(S.sEnd), 0, 0, 0, W, 0.03, 0.5)); for(let q = 0; q < 8; q++) b.add(G.box, '#1E2236', M(-W / 2 + (q + 0.5) * W / 8, top + 0.02, z(S.sEnd) + (q % 2 ? 0.12 : -0.12), 0, 0, 0, W / 8, 0.03, 0.24));
      S.blocks.forEach(bk => { if(bk.amp) return; blockInto(b, G, M, T, S, bk.k, bk.c, bk.w); });   /* 🚧 still blocks = part of the course mesh */
      if(S.rule){ const A = COLS[S.rule.A].c, B = COLS[S.rule.B].c, sx = -W / 2 - 0.5, sz = z(-1.6);   /* 🪧 the colour-rule sign at the bottom: A → B = 💥 */
        b.add(G.cyl6, '#8A5530', M(sx, 0.9, sz, 0, 0, 0, 0.1, 1.8, 0.1)); b.add(G.box, '#FFFFFF', M(sx, 1.95, sz - 1.0, 0, 0, 0, 0.08, 1.0, 2.6));
        b.add(G.box, A, M(sx + 0.06, 1.95, sz - 0.1, 0, 0, 0, 0.04, 0.62, 0.62)); b.add(G.cone4, '#1E2236', M(sx + 0.06, 1.95, sz - 0.62, Math.PI / 2, Math.PI / 4, 0, 0.22, 0.3, 0.05));
        b.add(G.box, B, M(sx + 0.06, 1.95, sz - 1.12, 0, 0, 0, 0.04, 0.62, 0.62));
        for(const r of [-0.8, 0.8]) b.add(G.box, '#FF3B3B', M(sx + 0.07, 1.95, sz - 1.86, r, 0, 0, 0.04, 0.7, 0.12)); }
    }), at(0, 0, 0)],
    [P.archG('#FF5DA2', '#FFC93C'), M(0, S.Y0, z(-0.15), 0, 0, 0, 1.4, 1, 1)], [P.archG('#FFC93C', '#39C6E8'), M(0, top, z(S.sEnd), 0, 0, 0, 1.4, 1.1, 1)],
    [P.flagG('#FF5DA2'), at(-W / 2 - 0.3, top, z(S.sEnd + 1.2))], [P.flagG('#39C6E8'), at(W / 2 + 0.3, top, z(S.sEnd + 1.2))]]);
  root.add(course);
  /* 🎳 striped beach balls = ONE instanced layer */
  const bg = P.geoOf(b => { const GC = ['#FF4D6D', '#FFFFFF', '#39C6E8', '#FFFFFF', '#FFC93C', '#FFFFFF']; for(let a = 0; a < 6; a++) b.add(new T.SphereGeometry(E.BR, 8, 8, a * Math.PI / 3, Math.PI / 3), GC[a], M(0, 0, 0, Math.PI / 2, 0, 0));   /* 🏖️ beach ball: 6 gores round the rolling axis */
    for(const s of [-1, 1]) b.add(G.cyl8, '#FFFFFF', M(s * E.BR * 0.97, 0, 0, 0, 0, Math.PI / 2, E.BR * 0.32, 0.03, E.BR * 0.32)); });
  const balls = K.instanced(bg, K.TOON, 12); root.add(balls); balls.setMatrixAt(0, mat(T, 0, -40, 0, 0)); K.setCount(balls, 1);   /* 🔥 drawn once for K.warm */
  const mvB = S.blocks.filter(bk => bk.amp); let movers = null;
  if(mvB.length){ movers = mvB.map(bk => { const m = P.merge([[P.geoOf(b => blockInto(b, G, M, T, S, null, 0, bk.w)), at(0, 0, 0)]]); root.add(m); return m; }); }   /* 🚧 a sliding Bumper buddy = its own mesh (real width), moved each frame */
  const fx = P.fx(220); root.add(fx.mesh);
  return {k, root, course, balls, movers, mvB, fx, S}; }
/* 🎨 db-r1a3b trap art — chunky rounded toys (Fall-Guys-ish party course), all merged into the course mesh */
const TRAMP_X = [-1.45, 0, 1.45];
function trapArt(b, G, M, T, S, q, i, y, zc, zf){ const W = S.W, SD = S.SD, k = q.k, nose = zc + SD / 2;
  if(k === 'slide'){   /* ❄ frozen step: icy slab, frosty edge, icicles over the front, frost lumps */
    b.add(G.box, '#BDEFFF', M(0, y + 0.012, zc - 0.02, 0.1, 0, 0, W - 0.1, 0.05, SD - 0.12)); b.add(new T.CapsuleGeometry(0.05, W - 0.2, 3, 8), '#FFFFFF', M(0, y - 0.01, nose - 0.04, 0, 0, Math.PI / 2));
    for(let a = 0; a < 9; a++){ const ix = -2.1 + a * 0.525, L = 0.14 + ((a * 37) % 5) * 0.03; b.add(new T.ConeGeometry(0.055, L, 6), a % 2 ? '#5FD0FF' : '#B8EEFF', M(ix, y - 0.07 - L / 2, nose + 0.02, Math.PI, 0, 0)); }
    for(const [fx, fz, s] of [[-2.05, -0.2, 0.16], [2.0, 0.1, 0.13], [-0.6, -0.28, 0.09], [1.1, -0.25, 0.1]]) b.add(G.ico0, '#FFFFFF', M(fx, y + 0.05, zc + fz, 0.3, fx, 0, s * 1.3, s * 0.8, s)); }
  if(k === 'spring') TRAMP_X.forEach(tx => {   /* 🌀 mini trampolines: blue rim · purple mat + white ring · coil springs + legs */
    b.add(new T.TorusGeometry(0.42, 0.075, 6, 16), '#39C6E8', M(tx, y + 0.3, zc, Math.PI / 2, 0, 0)); b.add(new T.CylinderGeometry(0.4, 0.4, 0.035, 16), '#5B3FA0', M(tx, y + 0.29, zc));
    b.add(new T.TorusGeometry(0.2, 0.02, 4, 16), '#FFFFFF', M(tx, y + 0.312, zc, Math.PI / 2, 0, 0));
    for(let r = 0; r < 3; r++) b.add(new T.TorusGeometry(0.16, 0.025, 4, 12), '#C9D2E3', M(tx, y + 0.06 + r * 0.07, zc, Math.PI / 2, 0, 0));
    for(let a = 0; a < 4; a++){ const an = a * Math.PI / 2 + 0.78; b.add(G.cyl6, '#2B3550', M(tx + Math.cos(an) * 0.36, y + 0.13, zc + Math.sin(an) * 0.36, 0, 0, 0, 0.05, 0.26, 0.05)); } });
  if(k === 'gel'){   /* 🩷 jelly slab: glossy domes, bubbles, drips over the front */
    for(let a = 0; a < 4; a++) b.add(new T.SphereGeometry(0.5, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), a % 2 ? '#FF8CC4' : '#FF6FB5', M(-1.8 + a * 1.2, y - 0.01, zc, 0, 0, 0, 1.3, 0.26, SD * 0.85));
    for(let a = 0; a < 7; a++) b.add(new T.SphereGeometry(0.045, 8, 6), '#FFFFFF', M(-2 + a * 0.66, y + 0.1 + (a % 3) * 0.02, zc + (a % 2 ? 0.15 : -0.12)));
    for(let a = 0; a < 5; a++){ const L = 0.1 + (a % 3) * 0.06; b.add(new T.CapsuleGeometry(0.05, L, 3, 8), '#FF4FA0', M(-1.9 + a * 0.95, y - 0.04 - L / 2, nose + 0.02)); } }
  if(k === 'goo'){   /* 🟤 bubbling caramel goo: bubble domes, popped rings, drips */
    b.add(G.box, '#6B3E21', M(0, y + 0.01, zc, 0, 0, 0, W - 0.06, 0.05, SD - 0.06));
    for(const [gx, gz, r] of [[-1.7, 0.1, 0.17], [-0.6, -0.15, 0.12], [0.5, 0.12, 0.19], [1.6, -0.1, 0.13], [2.0, 0.2, 0.08]]) b.add(new T.SphereGeometry(r, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#A86A33', M(gx, y + 0.03, zc + gz, 0, 0, 0, 1, 0.8, 1));
    for(const [gx, gz] of [[-1.1, 0.18], [1.1, -0.2]]) b.add(new T.TorusGeometry(0.1, 0.02, 4, 12), '#C98B4A', M(gx, y + 0.04, zc + gz, Math.PI / 2, 0, 0));
    for(let a = 0; a < 6; a++){ const L = 0.08 + (a % 3) * 0.07; b.add(new T.CapsuleGeometry(0.055, L, 3, 8), '#7A4A2A', M(-2.05 + a * 0.82, y - 0.03 - L / 2, nose + 0.02)); } }
  if(k === 'fake' && S.cracks) for(const [px, pz, s] of [[-0.8, nose - 0.05, 0.08], [0.9, nose - 0.02, 0.06], [-2.1, zc, 0.07]]) b.add(G.ico0, '#BBA98E', M(px, y - 0.02, pz, 0.4, px, 0, s * 1.2, s, s));   /* pebbles from the broken step */
}
/* 🚧 a "Bumper buddy" wall: two puffy cushions with piping between chunky posts with gold ball caps + a friendly face — soft, but you can't get past
   (k = null → built at the origin for a sliding block's own mesh) */
function blockInto(b, G, M, T, S, k, c, w){ const y0 = k == null ? 0 : S.Y0 + (k + 1) * S.SR, z0 = k == null ? 0 : S.ZS - (k + 0.5) * S.SD, L = Math.max(0.3, w - 0.62);
  b.add(G.box, '#E2D3BF', M(c, y0 + 0.04, z0, 0, 0, 0, w, 0.08, 0.62), 0.03);
  for(const [cy, col] of [[0.36, '#FF6F91'], [0.95, '#FF9FB8']]) b.add(new T.CapsuleGeometry(0.3, L, 4, 12), col, M(c, y0 + cy, z0, 0, 0, Math.PI / 2));
  b.add(new T.CapsuleGeometry(0.045, L + 0.3, 3, 8), '#FFFFFF', M(c, y0 + 0.655, z0, 0, 0, Math.PI / 2));
  for(const sx of [-1, 1]){ const px = c + sx * (w / 2 - 0.13); b.add(new T.CylinderGeometry(0.15, 0.17, 1.36, 12), '#FFFFFF', M(px, y0 + 0.7, z0)); b.add(new T.SphereGeometry(0.19, 12, 8), '#FFC93C', M(px, y0 + 1.45, z0)); }
  const fz = z0 + 0.29; for(const ex of [-0.17, 0.17]){ b.add(new T.SphereGeometry(0.085, 10, 8), '#FFFFFF', M(c + ex, y0 + 1.02, fz, 0, 0, 0, 1, 1.15, 0.6)); b.add(new T.SphereGeometry(0.045, 8, 6), '#1E2236', M(c + ex, y0 + 1.0, fz + 0.045)); }
  for(const ex of [-0.32, 0.32]) b.add(new T.SphereGeometry(0.06, 8, 6), '#FF4F7B', M(c + ex, y0 + 0.9, fz - 0.01, 0, 0, 0, 1, 0.6, 0.4)); }
let _M = null, _q, _v, _s, _e, _bm = null;
function mat(T, x, y, z, rx){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); } _q.setFromEuler(_e.set(rx || 0, 0, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); }
/* the ball rides the step noses: a gentle line down the stairs + a small hop on every step */
function ballY(S, s){ const E = window.DBE.ST.stairs; if(s < 0) return S.Y0 + E.BR; if(s >= S.sTop) return S.Y0 + S.N * S.SR + E.BR; const u = s / S.SD; return S.Y0 + (u + 0.5) * S.SR + E.BR + Math.abs(Math.sin(u * Math.PI)) * 0.14; }
function sync(V, S, C, t, dt){ const {K} = C, T = K.T, E = window.DBE.ST.stairs; let n = 0; if(!_bm) _bm = new T.Matrix4();
  E.balls(S, S.t).forEach(b => { if(n >= 12) return; const roll = (S.sTop - b.s) / E.BR; const air = E.ballAir(S, b.s, b.x, S.t); V.balls.setMatrixAt(n++, mat(T, b.x, ballY(S, b.s) + (air >= 0 ? Math.sin(air * Math.PI) * 1.9 : 0), S.ZS - b.s, -roll)); });   /* 🎳 hops OVER a block wall */
  K.setCount(V.balls, n); if(n) V.balls.instanceMatrix.needsUpdate = true;
  if(V.movers) V.mvB.forEach((bk, j) => V.movers[j].position.set(E.blockC(bk, S.t), S.Y0 + (bk.k + 1) * S.SR, S.ZS - (bk.k + 0.5) * S.SD));
  V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.stairs, z = s => S.ZS - s;
  const o = {x: AX + P.x, y: E.height(S, P), z: z(P.s), yaw: P.vz < -0.2 ? 0 : Math.PI, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(Math.abs(P.vx) > 0.8 && Math.abs(P.vz) < 1) o.yaw = P.vx > 0 ? Math.PI / 2 : -Math.PI / 2;
  if(P.jt >= 0){ o.air = Math.min(1, P.jt / (P.spr ? E.PT : E.JT)); if(P.spr) o.spin = o.air * Math.PI * 2; }
  if(P.stun > 0 && P.st === 'run'){ o.pose = 'bend'; o.emo = '💫'; o.tx = Math.sin(P.stun * 20) * 0.1; }
  if(P.sl > 0) o.lie = 0.3;
  if(P.gh && P.gc > 0){ o.pose = 'wave'; o.emo = '✋'; const Q = S.run[P.gt]; if(Q) o.yaw = Math.atan2(Q.x - P.x, -(Q.s - P.s)); }   /* ✋ reaching out */
  if(S.run.some((R, j) => j !== i && R.gh && R.gt === i && R.gc > 0)) o.emo = '❗';   /* someone is reaching for you — jump! */
  if(P.st === 'slip' || P.st === 'knock'){ const u = Math.min(1, P.ft / P.dur), s = P.fs + (P.rs - P.fs) * (1 - (1 - u) * (1 - u)); o.z = z(s); o.y = E.gY(S, s) + Math.sin(u * Math.PI) * 0.2; o.pose = 'sit'; o.lie = 0.55; o.yaw = 0; o.emo = P.st === 'slip' ? '🛝' : P.why === 'grab' ? '✋' : '💫'; }
  if(P.st === 'held'){ o.z = z(P.fs); o.y = E.gY(S, P.fs); o.pose = 'bend'; o.emo = '✋'; o.tx = Math.sin(P.ft * 24) * 0.12; o.shake = 0.6; }   /* ✋ db-r1a3: held in place */
  if(P.st === 'fall'){ const u = P.ft / P.dur, y0 = E.gY(S, P.fs);
    if(u < 0.35){ const v = u / 0.35; o.z = z(P.fs); o.y = y0 - v * v * 0.9; o.pose = 'bend'; } else { const v = (u - 0.35) / 0.65, s = P.fs + (P.rs - P.fs) * v; o.z = z(s); o.y = (y0 - 0.9) + (E.gY(S, P.rs) - y0 + 0.9) * v + Math.sin(v * Math.PI) * 1.4; o.air = v; }
    o.emo = '🧱'; }
  if(P.done){ o.pose = P.moving ? 'run' : 'wave'; }
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; o.x = AX + S.W / 2 + 1.2; o.y = 0.33; o.z = z(-1.2) - i * 0.5; }
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, P = S.run[e.i], E = window.DBE.ST.stairs, z = s => S.ZS - s; if(!P) return;
  const y = E.gY(S, P.s);
  if(e.type === 'boing') fx.burst(P.x, y + 0.3, z(P.s), ['#FFC93C', '#FF4D6D', '#FFFFFF'], 12, {up: 3.2, spread: 0.8, life: 0.6, size: 0.1, g: 6});
  if(e.type === 'slip') fx.burst(P.x, y + 0.1, z(P.s), ['#BDF4FF', '#FFFFFF'], 10, {up: 1.2, spread: 0.9, life: 0.6, size: 0.08, g: 2});
  if(e.type === 'fall'){ const k = e.k, yk = S.Y0 + (k + 1) * S.SR, c = E.COLS[S.steps[k].c].c; fx.burst(P.x, yk, z((k + 0.5) * S.SD), [c, '#BBA98E', '#FFFFFF'], 16, {up: 2.2, spread: 1.6, life: 0.9, size: 0.14, g: 7, puff: true}); }
  if(e.type === 'grab'){ const Q = S.run[e.j]; if(Q) fx.burst(Q.x, E.gY(S, Q.fs) + 1.1, z(Q.fs), ['#C9A7FF', '#FFFFFF', '#FF5DA2'], 12, {up: 1.8, spread: 0.6, life: 0.6, size: 0.1, g: 3}); }
  if(e.type === 'block') fx.burst(P.x, y + 0.9, z(P.s) - 0.3, ['#FF9F43', '#FFFFFF'], 6, {up: 1, spread: 0.4, life: 0.4, size: 0.07, g: 2});
  if(e.type === 'bonk') fx.burst(P.x, y + 1.2, z(P.s), ['#FFE45C', '#FFFFFF'], 8, {up: 1.6, spread: 0.7, life: 0.5, size: 0.09, g: 2});
  if(e.type === 'finish') fx.burst(P.x, S.Y0 + S.N * S.SR + 2.2, z(S.sEnd), ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0'], 18, {up: 3.5, spread: 1.4, life: 1.1, size: 0.1, g: 5}); }
/* 🎥 db-r1a2 (Aowu 19:15 "from the back view and tilt up to the sky"): behind you, low, looking UP the stairs to the 🏁 and the sky
   → stick up = climb · left / right = across (toWorld does it). It follows your lane gently and rises with the steps. */
function cam(V, S, me, aspect, t){ const P = S.run[me], E = window.DBE.ST.stairs, tall = aspect < 0.8, s = P.st === 'run' || P.done ? P.s : P.fs + (P.rs - P.fs) * Math.min(1, P.ft / (P.dur || 1)),
    y = E.gY(S, Math.max(-0.5, s)), x = AX + P.x * (tall ? 0.9 : 0.6), back = tall ? 6.4 : 6.2, z = S.ZS - s;   /* 📱 tall screens follow your lane closely (you stay clear of the buttons) */
  return {pos: [x, y + (tall ? 2.6 : 2.5), z + back], look: [AX + P.x * (tall ? 0.75 : 0.4), y + (tall ? 3.4 : 3.0), z - 7.5], fov: tall ? 66 : 54}; }
function start(S, i){ const P = S.run[i]; return [AX + P.hx, S.Y0, S.ZS + 0.7]; }
function exit(S){ return [AX + 4.2, 0.33, -9]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, onEvent, cam, start, exit, dispose, AX, ballY};
})();
if(window.GameParts) GameParts.loaded('DashboreeStairs', 'db-r1a3');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
