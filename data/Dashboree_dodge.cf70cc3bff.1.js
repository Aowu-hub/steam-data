
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const X = 4.2, Z = 5.6, SPEED = 4.3, SLIDE = 0.5, SLIDE_V = 7.6, JT = 0.55, GRAV = 7, BR = 0.24;
const CAP = [75, 70, 65, 60, 60, 55], BALL_V = [6.5, 7.2, 8, 8.8, 9.6, 10.4], AIM_ERR = [0.55, 0.42, 0.32, 0.24, 0.17, 0.12], WIND = 0.28;
const lift = P => P.jt >= 0 ? Math.sin(P.jt / JT * Math.PI) * 0.9 : 0;
function area(P){ if(!P.out) return P.team === 0 ? [-X + 0.3, X - 0.3, -Z + 0.3, -0.35] : [-X + 0.3, X - 0.3, 0.35, Z - 0.3];
  return P.team === 0 ? [-X - 0.4, X + 0.4, Z + 0.6, Z + 1.6] : [-X - 0.4, X + 0.4, -Z - 1.6, -Z - 0.6]; }   /* 🟧 jail = behind the OTHER team */
const inArea = (P, a) => P.x >= a[0] - 0.01 && P.x <= a[1] + 0.01 && P.z >= a[2] - 0.01 && P.z <= a[3] + 0.01;
function setup(c){ const R = D.rng(c.seed), n = c.n, half = Math.ceil(n / 2);
  const run = Array.from({length: n}, (_, i) => { const team = i < half ? 0 : 1, k = team ? i - half : i, m = team ? n - half : half;
    return {team, x: (k - (m - 1) / 2) * 2.4, z: team ? Z * 0.55 : -Z * 0.55, ix: 0, iz: 0, yaw: team ? Math.PI : 0, out: false, walk: false, hold: -1, sl: 0, slcd: 0, jt: -1, stun: 0, thr: 0, cd: 0, wind: 0, wdir: null, werr: 0, hits: 0, outs: 0, backs: 0, think: 0.4 + i * 0.2, tx: null, tz: null, moving: false}; });
  const balls = BALLS.map(([x, z], b) => ({b, st: 'free', x, y: BR, z, vx: 0, vy: 0, vz: 0, by: -1, team: -1, t0: 0}));
  const S = {t: 0, L: c.lvl, R, run, balls, cap: CAP[c.lvl], X, Z, events: [], humans: c.bots.map(b => !b), win: -1, rounds: [0, 0], round: 1, pause: 0, home: run.map(P => [P.x, P.z])}; return S; }
/* 🔁 best of 3 rounds: a team with everybody out loses the ROUND → everyone back in, balls back, the next round (Aowu 16:02 dodgeball) */
const BALLS = [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]];
function reset(S){ S.run.forEach((P, i) => { P.out = false; P.walk = false; P.hold = -1; P.x = S.home[i][0]; P.z = S.home[i][1]; P.stun = 0; P.sl = 0; P.jt = -1; P.wind = 0; P.tx = P.tz = null; P.yaw = P.team ? Math.PI : 0; });
  S.balls.forEach((B, k) => { B.st = 'free'; B.x = BALLS[k][0]; B.z = BALLS[k][1]; B.y = BR; B.vx = B.vz = B.vy = 0; B.by = -1; }); S.round++; S.events.push({type: 'round', n: S.round}); }
function nearestFoe(S, P){ let best = null, bd = 1e9; S.run.forEach((Q, j) => { if(Q.team === P.team || Q.out) return; const d = Math.hypot(Q.x - P.x, Q.z - P.z); if(d < bd){ bd = d; best = j; } }); return best; }
function throwBall(S, i, dir, err){ const P = S.run[i], B = S.balls[P.hold]; if(!B) return;
  let dx, dz; const v = BALL_V[S.L] * (S.humans[i] ? 1.08 : 1);
  if(dir && Math.hypot(dir[0], dir[1]) > 0.3){ dx = dir[0]; dz = dir[1]; }
  else { const j = nearestFoe(S, P); if(j == null){ dx = 0; dz = P.team === 0 ? 1 : -1; } else { const Q = S.run[j], d = Math.hypot(Q.x - P.x, Q.z - P.z), t = d / v; dx = Q.x + Q.ix * SPEED * t * 0.6 - P.x; dz = Q.z + Q.iz * SPEED * t * 0.6 - P.z; } }
  let a = Math.atan2(dx, dz); if(err) a += (S.R() - 0.5) * 2 * err; P.yaw = a;
  B.st = 'fly'; B.by = i; B.team = P.team; B.t0 = S.t; B.x = P.x + Math.sin(a) * 0.4; B.z = P.z + Math.cos(a) * 0.4; B.y = 1.15 + lift(P);
  B.vx = Math.sin(a) * v; B.vz = Math.cos(a) * v; B.vy = 1.2; B.jail = P.out; P.hold = -1; P.thr = 0.35; P.cd = 0.35; S.events.push({type: 'throw', i, b: B.b}); }
function input(S, i, o){ const P = S.run[i]; if(!P) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.sl <= 0 && P.stun <= 0 && !P.walk){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0 && P.stun <= 0 && !P.walk){ P.sl = SLIDE; P.slcd = SLIDE + 0.5; S.events.push({type: 'slide', i}); }
  if(o.act && P.hold >= 0 && !P.walk && P.wind <= 0){ if(P.cd <= 0 && P.stun <= 0) windUp(S, i, o.dir, 0); else P.q = {dir: o.dir, t: S.t}; } }   /* a press a moment too early is kept (0.4 s), never lost */
/* 🤾 throw = wind-up (0.28 s, the arm goes back) → release = CONTACT (the ball leaves the hand) */
function windUp(S, i, dir, err){ const P = S.run[i]; P.wind = WIND; P.wdir = dir; P.werr = err; S.events.push({type: 'wind', i}); }
function tick(S, dt){ S.t += dt;
  if(S.pause > 0){ S.pause -= dt; if(S.pause <= 0) reset(S); return; }
  const wiped = [0, 1].find(t => teamIn(S, t) === 0); if(wiped !== undefined && S.rounds[0] < 2 && S.rounds[1] < 2){ const w = 1 - wiped; S.rounds[w]++; S.events.push({type: 'roundWin', team: w, rounds: S.rounds.slice()}); if(S.rounds[w] < 2) S.pause = 1.6; return; }
  S.run.forEach((P, i) => { if(P.wind > 0){ P.wind -= dt; if(P.wind <= 0){ P.wind = 0; if(P.hold >= 0 && P.stun <= 0) throwBall(S, i, P.wdir, P.werr); } }
    P.stun = Math.max(0, P.stun - dt);
    if(P.q){ if(P.hold < 0 || P.walk || S.t - P.q.t > 0.4) P.q = null; else if(P.cd <= dt && P.stun <= 0 && P.wind <= 0){ windUp(S, i, P.q.dir, 0); P.q = null; } } P.thr = Math.max(0, P.thr - dt); P.cd = Math.max(0, P.cd - dt); P.slcd = Math.max(0, P.slcd - dt);
    if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    const a = area(P); let mx = P.ix, mz = P.iz, sp = SPEED;
    if(P.walk){ const tx = (a[0] + a[1]) / 2 + (P.team ? -1 : 1) * (i % 3 - 1) * 1.4, tz = (a[2] + a[3]) / 2, dx = tx - P.x, dz = tz - P.z, L = Math.hypot(dx, dz); if(L < 0.3 || inArea(P, a)) P.walk = false; else { mx = dx / L; mz = dz / L; sp = SPEED * 1.5; } }
    const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    if(P.sl > 0){ P.sl -= dt; const yx = Math.sin(P.yaw), yz = Math.cos(P.yaw); mx = yx; mz = yz; sp = SLIDE_V * Math.max(0.3, P.sl / SLIDE); }
    if(P.stun > 0){ mx *= 0.1; mz *= 0.1; }
    P.moving = Math.hypot(mx, mz) > 0.08; if(P.moving && P.sl <= 0) P.yaw = Math.atan2(mx, mz);
    P.x += mx * sp * dt; P.z += mz * sp * dt; if(!P.walk){ P.x = D.clamp(P.x, a[0], a[1]); P.z = D.clamp(P.z, a[2], a[3]); }
    /* 🔴 run onto a free ball = pick it up (jail players too: balls that roll out behind the court are theirs) */
    if(P.hold < 0 && !P.walk && P.stun <= 0){ const B = S.balls.find(B => B.st === 'free' && Math.hypot(B.x - P.x, B.z - P.z) < 0.72); if(B){ B.st = 'held'; B.by = i; P.hold = B.b; P.cd = 0.25; S.events.push({type: 'pick', i, b: B.b}); } } });
  S.balls.forEach(B => {
    if(B.st === 'held'){ const P = S.run[B.by]; B.x = P.x + Math.sin(P.yaw) * 0.32; B.z = P.z + Math.cos(P.yaw) * 0.32; B.y = 0.95 + lift(P); return; }
    if(B.st === 'fly'){ B.x += B.vx * dt; B.z += B.vz * dt; B.y += B.vy * dt; B.vy -= GRAV * dt;
      for(let i = 0; i < S.run.length; i++){ const P = S.run[i]; if(P.team === B.team || P.out || P.walk) continue;
        const lo = lift(P), hi = lo + (P.sl > 0 ? 0.5 : 1.45); if(Math.hypot(P.x - B.x, P.z - B.z) < 0.48 + BR && B.y > lo - 0.05 && B.y < hi){
          const T = S.run[B.by]; P.out = true; P.walk = true; P.outs++; P.stun = 0.7; if(P.hold >= 0){ const H = S.balls[P.hold]; H.st = 'free'; H.y = BR; P.hold = -1; }
          T.hits++; S.events.push({type: 'hit', i, by: B.by, b: B.b});
          if(T.out && B.jail){ T.out = false; T.walk = true; T.backs++; S.events.push({type: 'back', i: B.by}); }   /* 🟧 a ball thrown FROM the jail that hits = back in! */
          B.st = 'free'; B.vx *= -0.15; B.vz *= -0.15; B.vy = 0; B.y = BR; break; } }
      if(B.st === 'fly' && B.y <= BR){ B.y = BR; B.st = 'roll'; B.vy = 0; B.vx *= 0.45; B.vz *= 0.45; S.events.push({type: 'bounce', b: B.b, x: B.x, z: B.z}); } }
    if(B.st === 'roll' || B.st === 'free'){ B.x += B.vx * dt; B.z += B.vz * dt; const f = Math.exp(-dt * 2.2); B.vx *= f; B.vz *= f; if(B.st === 'roll' && Math.hypot(B.vx, B.vz) < 0.6){ B.st = 'free'; } }
    if(B.st !== 'held'){ const lx = X + 0.6, lz = Z + 1.7;   /* low fence round court + jails: balls bounce off it */
      if(Math.abs(B.x) > lx){ B.x = Math.sign(B.x) * lx; B.vx *= -0.4; } if(Math.abs(B.z) > lz){ B.z = Math.sign(B.z) * lz; B.vz *= -0.4; if(B.st === 'fly'){ B.st = 'roll'; B.y = BR; } } } });
  /* a ball that settles in no-one's reach (the gap between court and jail) slides to the nearest edge someone can reach */
  S.balls.forEach(B => { if(B.st !== 'free') return; const az = Math.abs(B.z); if(az > Z - 0.3 + 0.1 && az < Z + 0.6 - 0.05){ B.z = Math.sign(B.z) * (az < Z + 0.15 ? Z - 0.4 : Z + 0.75); } }); }
function teamIn(S, t){ return S.run.filter(P => P.team === t && !P.out).length; }
function done(S){ return S.t >= S.cap || S.rounds[0] >= 2 || S.rounds[1] >= 2; }
function winner(S){ if(S.rounds[0] !== S.rounds[1]) return S.rounds[0] > S.rounds[1] ? 0 : 1; const a = teamIn(S, 0), b = teamIn(S, 1); if(a !== b) return a > b ? 0 : 1;
  const ha = S.run.filter(P => P.team === 0).reduce((s, P) => s + P.hits, 0), hb = S.run.filter(P => P.team === 1).reduce((s, P) => s + P.hits, 0); return ha === hb ? -1 : ha > hb ? 0 : 1; }
function result(S){ const w = winner(S); S.win = w; const idx = S.run.map((P, i) => i), grp = list => { const out = []; list.sort((a, b) => S.run[b].hits - S.run[a].hits).forEach(i => { const g = out[out.length - 1]; if(g && S.run[g[0]].hits === S.run[i].hits) g.push(i); else out.push([i]); }); return out; };
  const places = w < 0 ? grp(idx) : grp(idx.filter(i => S.run[i].team === w)).concat(grp(idx.filter(i => S.run[i].team !== w)));
  return {places, falls: S.run.map(P => P.outs), perfect: S.run.map(P => P.outs === 0 && (w < 0 || P.team === w)), win: w}; }
/* 🤖 bot: incoming ball → side-step / slide / jump · no ball → run to the nearest one it can reach · ball → wait a beat, throw (aim error by level) */
function think(S, i, dt, B0, safe){ const P = S.run[i]; if(P.walk) return; P.think -= dt;
  const inc = S.balls.find(B => B.st === 'fly' && B.team !== P.team && !P.out && (() => { const rx = P.x - B.x, rz = P.z - B.z, v2 = B.vx * B.vx + B.vz * B.vz, t = (rx * B.vx + rz * B.vz) / v2; if(t < 0 || t > 0.55) return false; const cx = B.x + B.vx * t - P.x, cz = B.z + B.vz * t - P.z; return Math.hypot(cx, cz) < 0.8; })());
  if(inc && (safe || S.R() < 1 - B0.slip * 1.6) && P.think <= 0){ P.think = 0.25; const r = S.R(), v = Math.hypot(inc.vx, inc.vz) || 1;
    if(r < 0.3 && inc.y > 0.6) input(S, i, {slide: true}); else if(r < 0.5 && inc.y < 0.6) input(S, i, {jump: true});
    else { const s = S.R() < 0.5 ? 1 : -1; P.tx = P.x + (-inc.vz / v) * s * 1.6; P.tz = P.z + (inc.vx / v) * s * 1.6; } }
  if(P.hold >= 0){ if(P.think <= 0 && P.cd <= 0 && P.wind <= 0 && nearestFoe(S, P) != null){ P.think = B0.think * (0.9 + S.R() * 0.8); if(P.wind <= 0) windUp(S, i, null, safe ? 0.2 : AIM_ERR[S.L]); }
    else if(P.tx == null){ const a = area(P); P.tx = D.clamp(P.x + (S.R() - 0.5) * 1.5, a[0], a[1]); P.tz = P.out ? P.z : D.clamp(P.team ? 1.2 + S.R() * 1.5 : -1.2 - S.R() * 1.5, a[2], a[3]); } }
  else if(P.think <= 0){ P.think = 0.2 + B0.think * 0.3; const a = area(P); let best = null, bd = 1e9;
    S.balls.forEach(B => { if(B.st !== 'free' && B.st !== 'roll') return; const x = D.clamp(B.x, a[0], a[1]), z = D.clamp(B.z, a[2], a[3]); if(Math.hypot(x - B.x, z - B.z) > 0.6) return; const d = Math.hypot(B.x - P.x, B.z - P.z); if(d < bd){ bd = d; best = [x, z]; } });
    if(best){ P.tx = best[0]; P.tz = best[1]; } else if(P.tx == null || S.R() < 0.2){ P.tx = D.clamp(P.x + (S.R() - 0.5) * 2.4, a[0], a[1]); P.tz = D.clamp(P.z + (S.R() - 0.5) * 2.4, a[2], a[3]); } }
  if(S.pause > 0){ input(S, i, {mx: 0, mz: 0}); return; }
  if(P.tx != null){ const dx = P.tx - P.x, dz = P.tz - P.z, L = Math.hypot(dx, dz); if(L < 0.15){ P.tx = P.tz = null; input(S, i, {mx: 0, mz: 0}); } else input(S, i, {mx: dx / L * Math.min(1, L * 2), mz: dz / L * Math.min(1, L * 2)}); } else input(S, i, {mx: 0, mz: 0}); }
function bot(S, i, dt){ think(S, i, dt, D.LEVELS[S.L].bot, false); }
function auto(S, i){ think(S, i, D.DT, {think: 0.3, slip: 0}, true); }
D.station('dodge', {BALLS, reset, X, Z, CAP, BALL_V, WIND, windUp, BR, SLIDE, lift, area, setup, input, tick, bot, auto, done, result, winner, teamIn, throwBall, nearestFoe});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
