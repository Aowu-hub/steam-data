
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const X = 4.2, Z = 5.6, SPEED = 4.3, SLIDE = 0.5, SLIDE_V = 7.6, JT = 0.55, GRAV = 7, BR = 0.24;
const CAP = [75, 70, 65, 60, 60, 55], BALL_V = [6.5, 7.2, 8, 8.8, 9.6, 10.4], AIM_ERR = [0.55, 0.42, 0.32, 0.24, 0.17, 0.12], WIND = 0.28;
const CHARGE = 0.7, ASSIST = 0.32, TAP = 0.4, AIM_Y = 0.72;   /* 🎯 db-r1a4 (Aowu 22:21 "click hold aim release"): hold = aim (feet planted, the arrow snaps to a rival within ~18°) · 0.7 s = full power · let go = throw */
const lift = P => P.jt >= 0 ? Math.sin(P.jt / JT * Math.PI) * 0.9 : 0;
function area(P){ if(!P.out) return P.team === 0 ? [-X + 0.3, X - 0.3, -Z + 0.3, -0.35] : [-X + 0.3, X - 0.3, 0.35, Z - 0.3];
  return P.team === 0 ? [-X - 0.4, X + 0.4, Z + 0.6, Z + 1.6] : [-X - 0.4, X + 0.4, -Z - 1.6, -Z - 0.6]; }   /* 🟧 jail = behind the OTHER team */
const inArea = (P, a) => P.x >= a[0] - 0.01 && P.x <= a[1] + 0.01 && P.z >= a[2] - 0.01 && P.z <= a[3] + 0.01;
function setup(c){ const R = D.rng(c.seed), n = c.n, half = Math.ceil(n / 2);
  const run = Array.from({length: n}, (_, i) => { const team = i < half ? 0 : 1, k = team ? i - half : i, m = team ? n - half : half;
    return {team, x: (k - (m - 1) / 2) * 2.4, z: team ? Z * 0.55 : -Z * 0.55, ix: 0, iz: 0, yaw: team ? Math.PI : 0, out: false, walk: false, hold: -1, sl: 0, slcd: 0, jt: -1, stun: 0, thr: 0, cd: 0, wind: 0, wdir: null, werr: 0, hits: 0, outs: 0, backs: 0, think: 0.4 + i * 0.2, tx: null, tz: null, moving: false, ah: false, aiming: false, ach: 0, adir: null, rel: -9}; });
  const balls = BALLS.map(([x, z], b) => ({b, st: 'free', x, y: BR, z, vx: 0, vy: 0, vz: 0, by: -1, team: -1, t0: 0}));
  const S = {t: 0, L: c.lvl, R, run, balls, cap: CAP[c.lvl], X, Z, events: [], humans: c.bots.map(b => !b), win: -1, rounds: [0, 0], round: 1, pause: 0, home: run.map(P => [P.x, P.z])}; return S; }
/* 🔁 best of 3 rounds: a team with everybody out loses the ROUND → everyone back in, balls back, the next round (Aowu 16:02 dodgeball) */
const BALLS = [[-1.8, -1.2], [1.8, -1.2], [-1.8, 1.2], [1.8, 1.2]];
function reset(S){ S.run.forEach((P, i) => { P.out = false; P.walk = false; P.hold = -1; P.x = S.home[i][0]; P.z = S.home[i][1]; P.stun = 0; P.sl = 0; P.jt = -1; P.wind = 0; P.aiming = false; P.ach = 0; P.rel = -9; P.tx = P.tz = null; P.yaw = P.team ? Math.PI : 0; });
  S.balls.forEach((B, k) => { B.st = 'free'; B.x = BALLS[k][0]; B.z = BALLS[k][1]; B.y = BR; B.vx = B.vz = B.vy = 0; B.by = -1; }); S.round++; S.events.push({type: 'round', n: S.round}); }
function nearestFoe(S, P){ let best = null, bd = 1e9; S.run.forEach((Q, j) => { if(Q.team === P.team || Q.out || Q.ghost) return; const d = Math.hypot(Q.x - P.x, Q.z - P.z); if(d < bd){ bd = d; best = j; } }); return best; }
const lead = (P, Q, v) => { const t = Math.hypot(Q.x - P.x, Q.z - P.z) / v; return [Q.x + Q.ix * SPEED * t * 0.6 - P.x, Q.z + Q.iz * SPEED * t * 0.6 - P.z]; };
const angD = (a, b) => Math.abs(((a - b) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
/* 🎯 where a throw goes: a stick / pointer direction snaps to the rival nearest that line (within ASSIST) · no direction = the nearest rival · {a: angle, j: target or -1} */
function aimSolve(S, i, dir, v){ const P = S.run[i]; v = v || BALL_V[S.L];
  if(dir && Math.hypot(dir[0], dir[1]) > 0.3){ const a0 = Math.atan2(dir[0], dir[1]); let best = -1, bd = ASSIST;
    S.run.forEach((Q, j) => { if(Q.team === P.team || Q.out || Q.ghost || Q.walk) return; const [dx, dz] = lead(P, Q, v), d = angD(Math.atan2(dx, dz), a0); if(d < bd){ bd = d; best = j; } });
    if(best < 0) return {a: a0, j: -1}; const [dx, dz] = lead(P, S.run[best], v); return {a: Math.atan2(dx, dz), j: best}; }
  const j = nearestFoe(S, P); if(j == null) return {a: P.yaw, j: -1}; const [dx, dz] = lead(P, S.run[j], v); return {a: Math.atan2(dx, dz), j}; }
const aimV = (S, i, pw) => BALL_V[S.L] * (S.humans[i] ? (pw < 0 ? 1.08 : 0.95 + 0.3 * pw) : 1);   /* a held throw: 0.95× (tap) → 1.25× (full) */
function throwBall(S, i, dir, err, pw){ const P = S.run[i], B = S.balls[P.hold]; if(!B) return; pw = pw == null ? -1 : D.clamp(pw, 0, 1);
  let dx, dz; const v = aimV(S, i, pw); let a;
  let vy = 1.2; if(pw >= 0){ const r = aimSolve(S, i, dir, v); a = r.a; vy = 1.2 + 0.4 * (1 - pw);
    if(r.j >= 0){ const [lx, lz] = lead(P, S.run[r.j], v), t = Math.max(0.05, (Math.hypot(lx, lz) - 0.4) / v); vy = D.clamp((AIM_Y - 1.15 - lift(P) + GRAV / 2 * t * t) / t, 0.3, 3.6); } }   /* 🎯 a locked-on throw arrives at the rival's tummy (⤴ jump still clears it · 🛝 slide still ducks it) */
  else { if(dir && Math.hypot(dir[0], dir[1]) > 0.3){ dx = dir[0]; dz = dir[1]; }
    else { const j = nearestFoe(S, P); if(j == null){ dx = 0; dz = P.team === 0 ? 1 : -1; } else [dx, dz] = lead(P, S.run[j], v); }
    a = Math.atan2(dx, dz); }
  if(err) a += (S.R() - 0.5) * 2 * err; P.yaw = a;
  B.st = 'fly'; B.by = i; B.team = P.team; B.t0 = S.t; B.x = P.x + Math.sin(a) * 0.4; B.z = P.z + Math.cos(a) * 0.4; B.y = 1.15 + lift(P);
  B.vx = Math.sin(a) * v; B.vz = Math.cos(a) * v; B.vy = vy; B.jail = P.out; B.pw = pw; P.hold = -1; P.thr = 0.35; P.cd = 0.35; S.events.push({type: 'throw', i, b: B.b, pw}); }
function input(S, i, o){ const P = S.run[i]; if(!P) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.sl <= 0 && P.stun <= 0 && !P.walk){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0 && P.stun <= 0 && !P.walk){ P.sl = SLIDE; P.slcd = SLIDE + 0.5; S.events.push({type: 'slide', i}); }
  if('adir' in o) P.adir = o.adir;
  if(o.aim === true){ P.ah = true; } else if(o.aim === false){ if(P.ah && !P.aiming) P.rel = S.t; P.ah = false; }   /* 🎯 press = aim · let go = throw (a quick tap still throws, even a moment before you pick a ball up) */
  if(o.act && P.hold >= 0 && !P.walk && P.wind <= 0){ if(P.cd <= 0 && P.stun <= 0) windUp(S, i, o.dir, 0); else P.q = {dir: o.dir, t: S.t}; } }   /* a press a moment too early is kept (0.4 s), never lost */
/* 🤾 throw = wind-up (0.28 s, the arm goes back) → release = CONTACT (the ball leaves the hand) */
function windUp(S, i, dir, err){ const P = S.run[i]; P.wind = WIND; P.wdir = dir; P.werr = err; S.events.push({type: 'wind', i}); }
function tick(S, dt){ S.t += dt;
  if(S.pause > 0){ S.pause -= dt; if(S.pause <= 0) reset(S); return; }
  const wiped = [0, 1].find(t => teamIn(S, t) === 0); if(wiped !== undefined && S.rounds[0] < 2 && S.rounds[1] < 2){ const w = 1 - wiped; S.rounds[w]++; S.events.push({type: 'roundWin', team: w, rounds: S.rounds.slice()}); if(S.rounds[w] < 2) S.pause = 1.6; return; }
  S.run.forEach((P, i) => { if(P.wind > 0){ P.wind -= dt; if(P.wind <= 0){ P.wind = 0; if(P.hold >= 0 && P.stun <= 0) throwBall(S, i, P.wdir, P.werr); } }
    P.stun = Math.max(0, P.stun - dt);
    if(!P.aiming && (P.ah || S.t - P.rel < TAP) && P.hold >= 0 && !P.walk && P.stun <= 0 && P.wind <= 0 && P.cd <= 0 && P.sl <= 0){ P.aiming = true; P.ach = 0; P.rel = -9; S.events.push({type: 'aim', i}); }
    if(P.aiming){ if(P.hold < 0 || P.walk || P.sl > 0){ P.aiming = false; P.ach = 0; }
      else { P.ach = Math.min(CHARGE, P.ach + dt); P.yaw = aimSolve(S, i, P.adir, aimV(S, i, P.ach / CHARGE)).a; if(!P.ah){ throwBall(S, i, P.adir, 0, P.ach / CHARGE); P.aiming = false; P.ach = 0; } } }
    if(P.q){ if(P.hold < 0 || P.walk || S.t - P.q.t > 0.4) P.q = null; else if(P.cd <= dt && P.stun <= 0 && P.wind <= 0){ windUp(S, i, P.q.dir, 0); P.q = null; } } P.thr = Math.max(0, P.thr - dt); P.cd = Math.max(0, P.cd - dt); P.slcd = Math.max(0, P.slcd - dt);
    if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    const a = area(P); let mx = P.ix, mz = P.iz, sp = SPEED;
    if(P.walk){ const tx = (a[0] + a[1]) / 2 + (P.team ? -1 : 1) * (i % 3 - 1) * 1.4, tz = (a[2] + a[3]) / 2, dx = tx - P.x, dz = tz - P.z, L = Math.hypot(dx, dz); if(L < 0.3 || inArea(P, a)) P.walk = false; else { mx = dx / L; mz = dz / L; sp = SPEED * 1.5; } }
    const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    if(P.sl > 0){ P.sl -= dt; const yx = Math.sin(P.yaw), yz = Math.cos(P.yaw); mx = yx; mz = yz; sp = SLIDE_V * Math.max(0.3, P.sl / SLIDE); }
    if(P.stun > 0){ mx *= 0.1; mz *= 0.1; }
    if(P.aiming){ mx = mz = 0; }   /* 🎯 feet planted while you aim (⤴ jump still works = a jump throw) */
    P.moving = Math.hypot(mx, mz) > 0.08; if(P.moving && P.sl <= 0 && !P.aiming) P.yaw = Math.atan2(mx, mz);
    P.x += mx * sp * dt; P.z += mz * sp * dt; if(!P.walk){ P.x = D.clamp(P.x, a[0], a[1]); P.z = D.clamp(P.z, a[2], a[3]); }
    /* 🔴 run onto a free ball = pick it up (jail players too: balls that roll out behind the court are theirs) */
    if(P.hold < 0 && !P.walk && P.stun <= 0 && !P.ghost){ const B = S.balls.find(B => B.st === 'free' && Math.hypot(B.x - P.x, B.z - P.z) < 0.72); if(B){ B.st = 'held'; B.by = i; P.hold = B.b; P.cd = 0.25; S.events.push({type: 'pick', i, b: B.b}); } } });
  S.balls.forEach(B => {
    if(B.st === 'held'){ const P = S.run[B.by]; B.x = P.x + Math.sin(P.yaw) * 0.32; B.z = P.z + Math.cos(P.yaw) * 0.32; B.y = 0.95 + lift(P); return; }
    if(B.st === 'fly'){ B.x += B.vx * dt; B.z += B.vz * dt; B.y += B.vy * dt; B.vy -= GRAV * dt;
      for(let i = 0; i < S.run.length; i++){ const P = S.run[i]; if(P.team === B.team || P.out || P.walk || P.ghost) continue;   /* 👻 balls fly through ghosts */
        const lo = lift(P), hi = lo + (P.sl > 0 ? 0.5 : 1.45); if(Math.hypot(P.x - B.x, P.z - B.z) < 0.48 + BR && B.y > lo - 0.05 && B.y < hi){
          const T = S.run[B.by]; P.out = true; P.walk = true; P.aiming = false; P.ach = 0; P.outs++; P.stun = 0.7; if(P.hold >= 0){ const H = S.balls[P.hold]; H.st = 'free'; H.y = BR; P.hold = -1; }
          T.hits++; S.events.push({type: 'hit', i, by: B.by, b: B.b});
          if(T.out && B.jail){ T.out = false; T.walk = true; T.backs++; S.events.push({type: 'back', i: B.by}); }   /* 🟧 a ball thrown FROM the jail that hits = back in! */
          B.st = 'free'; B.vx *= -0.15; B.vz *= -0.15; B.vy = 0; B.y = BR; break; } }
      if(B.st === 'fly' && B.y <= BR){ B.y = BR; B.st = 'roll'; B.vy = 0; B.vx *= 0.45; B.vz *= 0.45; S.events.push({type: 'bounce', b: B.b, x: B.x, z: B.z}); } }
    if(B.st === 'roll' || B.st === 'free'){ B.x += B.vx * dt; B.z += B.vz * dt; const f = Math.exp(-dt * 2.2); B.vx *= f; B.vz *= f; if(B.st === 'roll' && Math.hypot(B.vx, B.vz) < 0.6){ B.st = 'free'; } }
    if(B.st !== 'held'){ const lx = X + 0.6, lz = Z + 1.7;   /* low fence round court + jails: balls bounce off it */
      if(Math.abs(B.x) > lx){ B.x = Math.sign(B.x) * lx; B.vx *= -0.4; } if(Math.abs(B.z) > lz){ B.z = Math.sign(B.z) * lz; B.vz *= -0.4; if(B.st === 'fly'){ B.st = 'roll'; B.y = BR; } } } });
  /* a ball that settles in no-one's reach (the gap between court and jail) slides to the nearest edge someone can reach */
  S.balls.forEach(B => { if(B.st !== 'free') return; const az = Math.abs(B.z); if(az > Z - 0.3 + 0.1 && az < Z + 0.6 - 0.05){ B.z = Math.sign(B.z) * (az < Z + 0.15 ? Z - 0.4 : Z + 0.75); } }); }
function teamIn(S, t){ return S.run.filter(P => P.team === t && !P.out && !P.ghost).length; }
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
D.station('dodge', {solidR: 0.3, CHARGE, ASSIST, aimSolve, aimV, BALLS, reset, X, Z, CAP, BALL_V, WIND, windUp, BR, SLIDE, lift, area, setup, input, tick, bot, auto, done, result, winner, teamIn, throwBall, nearestFoe});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ---- 3D view — the same script block since db-r0b1 (a 📏 lazy part = ONE script) ---- */
/* ================= 🤾 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.dodge = (function(){
'use strict';
const AX = 1, TEAM = ['#FF5DA2', '#39C6E8'];
/* 🏟️ db-r1a4 art pass (Aowu 21:19 "need proper design for other part of the game too"): a little sports hall on the island —
   wooden plank floor + painted court lines · 💗 / ⭐ team emblems · padded cushion walls (pink · blue · orange jail ends with bars) · orange crash-mat jails ·
   benches with bottles + towels · a scoreboard whose round lights fill as teams win rounds */
const WOOD = ['#EDBB7E', '#E2AD70', '#F3C690'], PINK = '#FF86B5', BLUE = '#62CFEE', ORANGE = '#FFA24C';
function heartShape(T, s){ const sh = new T.Shape(); for(let k = 0; k <= 48; k++){ const t = k / 48 * Math.PI * 2, x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); k ? sh.lineTo(x / 17 * s, (y + 2) / 17 * s) : sh.moveTo(x / 17 * s, (y + 2) / 17 * s); } return sh; }
function starShape(T, s){ const sh = new T.Shape(); for(let k = 0; k <= 10; k++){ const a = k / 10 * Math.PI * 2, r = k % 2 ? s * 0.45 : s; k ? sh.lineTo(Math.sin(a) * r, Math.cos(a) * r) : sh.moveTo(0, r); } return sh; }
const flat = (T, sh) => { const g = new T.ExtrudeGeometry(sh, {depth: 0.012, bevelEnabled: false, curveSegments: 4}); g.rotateX(Math.PI / 2); return g; };
function gymInto(b, G, M, T, X, Z){
  b.add(G.box, '#5E78B5', M(0, 0.1, 0.7, 0, 0, 0, 13.6, 0.3, 17.8), 0.02);                                   /* blue rubber surround */
  b.add(G.box, '#9C6738', M(0, 0.255, 0, 0, 0, 0, 9.6, 0.03, 14.8));                                          /* seams show through */
  for(let k = 0; k < 16; k++){ const px = -4.8 + 0.3 + k * 0.6; let z = -7.4 - (k * 1.37) % 3.7, n = 0;          /* wooden planks, staggered joints */
    while(z < 7.4){ const z0 = Math.max(z, -7.4), z1 = Math.min(z + 3.7, 7.4); if(z1 - z0 > 0.1) b.add(G.box, WOOD[(k * 2 + n) % 3], M(px, 0.27, (z0 + z1) / 2, 0, 0, 0, 0.58, 0.04, z1 - z0 - 0.03), 0.03); z += 3.7; n++; } }
  const line = (x, z, w, d, c) => b.add(G.box, c || '#FFFFFF', M(x, 0.297, z, 0, 0, 0, w, 0.012, d));
  for(const [x, z, w, d] of [[0, 0, X * 2, 0.16], [-X, 0, 0.1, Z * 2], [X, 0, 0.1, Z * 2], [0, -Z, X * 2, 0.1], [0, Z, X * 2, 0.1]]) line(x, z, w, d);   /* court lines */
  b.add(new T.TorusGeometry(1.05, 0.05, 4, 40), '#FFFFFF', M(0, 0.3, 0, Math.PI / 2, 0, 0, 1, 1, 0.25)); b.add(new T.CylinderGeometry(0.16, 0.16, 0.012, 16), '#FFFFFF', M(0, 0.298, 0));
  for(const [sg, col] of [[-1, '#FF5DA2'], [1, '#39C6E8']]){ const zc = sg * Z / 2, ins = 0.28;                 /* team stripes inside each half */
    line(-X + ins, zc, 0.12, Z - ins * 2, col); line(X - ins, zc, 0.12, Z - ins * 2, col); line(0, sg * (Z - ins), X * 2 - ins * 2, 0.12, col);
    for(const dx of [-1, 1]) for(let d = 0; d < 4; d++) line(dx * (0.9 + d * 0.75), sg * 1.3, 0.38, 0.08, col); }   /* dashed attack line */
  b.add(flat(T, heartShape(T, 1.0)), '#FFFFFF', M(0, 0.304, -Z / 2 - 0.05)); b.add(flat(T, heartShape(T, 0.82)), '#FF5DA2', M(0, 0.306, -Z / 2 - 0.05));   /* 💗 Team Pink */
  b.add(flat(T, starShape(T, 0.95)), '#FFFFFF', M(0, 0.304, Z / 2, 0, Math.PI, 0)); b.add(flat(T, starShape(T, 0.78)), '#39C6E8', M(0, 0.306, Z / 2, 0, Math.PI, 0));   /* ⭐ Team Blue */
  for(const sg of [-1, 1]){ const zc = sg * (Z + 1.1), w = X * 2 + 0.8;                                        /* 🟧 jails: orange crash mats */
    b.add(G.box, ORANGE, M(0, 0.3, zc, 0, 0, 0, w, 0.07, 1.0), 0.03);
    for(const e of [-0.5, 0.5]) b.add(new T.CapsuleGeometry(0.05, w - 0.1, 3, 8), '#F07F1E', M(0, 0.32, zc + e, 0, 0, Math.PI / 2));
    for(let d = 1; d < 5; d++) b.add(G.box, '#E3741C', M(-w / 2 + d * w / 5, 0.337, zc, 0, 0, 0, 0.04, 0.008, 0.9)); }
  const post = (x, z) => { b.add(new T.CylinderGeometry(0.12, 0.14, 0.95, 10), '#FFFFFF', M(x, 0.72, z)); b.add(new T.SphereGeometry(0.15, 10, 8), '#FFC93C', M(x, 1.22, z)); };
  const cush = (x, z, len, rotY, col) => { b.add(G.box, '#FFFFFF', M(x, 0.36, z, 0, rotY, 0, len, 0.22, 0.42), 0.02); b.add(new T.CapsuleGeometry(0.24, len - 0.5, 4, 12), col, M(x, 0.7, z, 0, rotY, Math.PI / 2));
    b.add(new T.CapsuleGeometry(0.035, len - 0.3, 3, 6), '#FFFFFF', M(x, 0.7 + 0.2, z, 0, rotY, Math.PI / 2)); };
  const WX = 5.05, WZ = 7.6;
  for(const sx of [-1, 1]) for(let k = 0; k < 6; k++){ const z0 = -WZ + k * WZ * 2 / 6, zc = z0 + WZ / 6, col = Math.abs(zc) > Z + 0.1 ? ORANGE : zc < 0 ? PINK : BLUE; if(k === 2) b.add(G.box, PINK, M(sx * (WX + 0.1), 0.27, zc, 0, 0, 0, 1.1, 0.05, WZ / 3 - 0.5), 0.02); else cush(sx * WX, zc, WZ * 2 / 6, Math.PI / 2, col);   /* 🚪 db-view1: a gate on each side (a flat mat), so you walk in, not through the cushions */ post(sx * WX, z0); }
  for(const sz of [-1, 1]){ for(let k = 0; k < 4; k++){ const x0 = -WX + k * WX / 2, xc = x0 + WX / 4; cush(xc, sz * WZ, WX / 2, 0, ORANGE); post(x0, sz * WZ); }
    post(WX, sz * WZ); for(let k = 0; k < 15; k++) b.add(new T.CylinderGeometry(0.035, 0.035, 0.75, 6), '#D9DEE8', M(-4.6 + k * 0.657, 1.25, sz * WZ));   /* jail bars */
    b.add(G.box, '#D9DEE8', M(0, 1.62, sz * WZ, 0, 0, 0, WX * 2, 0.07, 0.07)); }
  for(const sx of [-1, 1]) for(const [zc, col] of [[-3.2, '#FF5DA2'], [3.2, '#39C6E8']]){ const bx = sx * 6.15;  /* benches, bottles, towels */
    b.add(G.box, '#C98A4B', M(bx, 0.62, zc, 0, 0, 0, 0.5, 0.1, 3.2), 0.04); b.add(G.box, '#B07740', M(bx, 0.56, zc, 0, 0, 0, 0.42, 0.04, 3.1));
    for(const lz of [-1.4, 1.4]) b.add(G.box, '#4A5270', M(bx, 0.42, zc + lz, 0, 0, 0, 0.42, 0.3, 0.08));
    b.add(new T.CylinderGeometry(0.075, 0.075, 0.3, 10), col, M(bx + 0.05, 0.82, zc - 0.9)); b.add(new T.CylinderGeometry(0.05, 0.05, 0.06, 8), '#FFFFFF', M(bx + 0.05, 1.0, zc - 0.9));
    b.add(new T.CylinderGeometry(0.075, 0.075, 0.3, 10), col, M(bx - 0.08, 0.82, zc - 0.6)); b.add(new T.CylinderGeometry(0.05, 0.05, 0.06, 8), '#FFFFFF', M(bx - 0.08, 1.0, zc - 0.6));
    b.add(G.box, col, M(bx, 0.7, zc + 0.8, 0, 0.2, 0, 0.36, 0.06, 0.5), 0.05); b.add(G.box, '#FFFFFF', M(bx, 0.735, zc + 0.8, 0, 0.2, 0, 0.36, 0.012, 0.08)); }
  const SBZ = 9.0;                                                                                               /* 🏆 scoreboard (round lights are their own meshes) — seen from the pink end, so 💗 sits at +x (screen left) */
  for(const px of [-2.3, 2.3]) b.add(new T.CylinderGeometry(0.1, 0.12, 3.6, 10), '#8A93AD', M(px, 2.0, SBZ));
  b.add(G.box, '#FFFFFF', M(0, 3.0, SBZ, 0, 0, 0, 5.0, 1.75, 0.22), 0.01); b.add(G.box, '#23305A', M(0, 2.95, SBZ - 0.06, 0, 0, 0, 4.7, 1.45, 0.2));
  b.add(G.box, '#FF5DA2', M(1.2, 3.52, SBZ - 0.17, 0, 0, 0, 2.2, 0.3, 0.04)); b.add(G.box, '#39C6E8', M(-1.2, 3.52, SBZ - 0.17, 0, 0, 0, 2.2, 0.3, 0.04));
  b.add(flat(T, heartShape(T, 0.2)), '#FFFFFF', M(1.2, 3.52, SBZ - 0.2, -Math.PI / 2, 0, 0)); b.add(flat(T, starShape(T, 0.17)), '#FFFFFF', M(-1.2, 3.52, SBZ - 0.2, -Math.PI / 2, Math.PI, 0));
  b.add(G.box, '#FFFFFF', M(0, 2.85, SBZ - 0.17, 0, 0, 0, 0.06, 0.9, 0.04)); }
function chevGeo(T){ const sh = new T.Shape(); [[-0.36, -0.12], [0, 0.2], [0.36, -0.12], [0.36, 0.06], [0, 0.38], [-0.36, 0.06]].forEach(([x, y], k) => k ? sh.lineTo(x, -y) : sh.moveTo(x, -y)); const g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; }   /* faces up, points +z (one-sided = the same basic shader as the round lights) */
const NCH = 7;
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const X = S.X, Z = S.Z;
  const stage = P.merge([[P.geoOf(b => gymInto(b, G, M, T, X, Z)), at(0, 0, 0)],
    [P.flagG(TEAM[0]), at(-6.3, 0.25, -7.9)], [P.flagG(TEAM[0]), at(6.3, 0.25, -7.9)], [P.flagG(TEAM[1]), at(-6.3, 0.25, 7.9)], [P.flagG(TEAM[1]), at(6.3, 0.25, 7.9)]]);
  root.add(stage);
  const lg = new T.SphereGeometry(0.2, 14, 10), lights = [1.7, 0.75, -0.75, -1.7].map(x => { const m = new T.Mesh(lg, new T.MeshBasicMaterial({color: '#3A4570'})); m.position.set(x, 2.75, 9.0 - 0.2); root.add(m); return m; });
  const bg = P.geoOf(b => { b.add(G.ico1, '#FFFFFF', M(0, 0, 0, 0, 0, 0, 0.48)); b.add(new T.TorusGeometry(0.24, 0.03, 6, 18), '#FFE9E4', M(0, 0, 0, Math.PI / 2, 0, 0)); b.add(new T.TorusGeometry(0.24, 0.022, 6, 18), '#FFE9E4', M(0, 0, 0, 0, 0, 0)); });
  const balls = K.instanced(bg, K.TOON, 4); root.add(balls); if(K.ink) K.ink(balls, true);   /* the balls are key items → their line stays under softcel */
  const blobs = P.blobs(6, root); if(blobs.mesh.parent !== root) root.add(blobs.mesh);
  const rings = P.rings(6, {mark: 'petals'}); root.add(rings.mesh);
  const fx = P.fx(200); root.add(fx.mesh);
  /* 🎯 the aim arrow: chevrons along the throw line + a soft lane under them + a power ring round your feet */
  const aim = new T.Group(), am = new T.MeshBasicMaterial({color: '#FFE45C', transparent: true, opacity: 0.92, depthWrite: false}), cg = chevGeo(T);
  const chev = Array.from({length: NCH}, () => { const m = new T.Mesh(cg, am); aim.add(m); return m; });
  const lane = new T.Mesh(new T.PlaneGeometry(0.5, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), new T.MeshBasicMaterial({color: '#FFFFFF', transparent: true, opacity: 0.28, depthWrite: false})); aim.add(lane);
  const pg = new T.RingGeometry(0.72, 0.86, 32, 1, -Math.PI / 2, Math.PI * 2); pg.rotateX(-Math.PI / 2); const pring = new T.Mesh(pg, am); aim.add(pring);
  aim.visible = false; aim.renderOrder = 3; root.add(aim);
  return {k, root, stage, balls, blobs, rings, fx, lights, aim, chev, lane, pring, am, S}; }
let _M = null, _q, _v, _s, _C, _e;
function mat(T, x, y, z, r){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _C = new T.Color(); _e = new T.Euler(); } _q.setFromEuler(_e.set(r, r * 0.7, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(1, 1, 1)); }
function sync(V, S, C, t, dt, me){ const T = C.K.T, E = DBE.ST.dodge; let n = 0, nb = 0;
  S.balls.forEach(B => { V.balls.setMatrixAt(n, mat(T, B.x, B.y + 0.04, B.z, B.st === 'held' ? 0 : (B.x + B.z) * 2.5)); V.balls.setColorAt(n, _C.set(B.st === 'fly' ? (B.team === 0 ? '#FF4D8A' : '#2EA8E0') : '#FF5A4D')); n++;
    V.blobs.put(nb++, B.x, 0.3, B.z, 0.55, 1 - Math.min(1, B.y / 3)); });
  C.K.setCount(V.balls, n); V.balls.instanceMatrix.needsUpdate = true; V.balls.instanceColor.needsUpdate = true; V.blobs.done(nb);
  if(V.lights) V.lights.forEach((m, k) => { const tm = k < 2 ? 0 : 1, on = S.rounds[tm] > (tm ? k - 2 : 1 - k); m.material.color.set(on ? (tm ? '#7FE3FF' : '#FF8CC4') : '#3A4570'); m.scale.setScalar(on ? 1 + 0.08 * Math.sin(t * 5) : 1); });   /* 🏆 round lights */
  /* your team ring under you + a glow on the ball you could grab next + 🎯 the rival your aim snaps to */
  let nr = 0; const P0 = S.run[me]; if(P0){ V.rings.put(nr++, P0.x, 0.31, P0.z, 0.62, TEAM[P0.team]);
    if(P0.hold < 0){ let best = null, bd = 1e9; S.balls.forEach(B => { if(B.st !== 'free') return; const d = Math.hypot(B.x - P0.x, B.z - P0.z); if(d < bd){ bd = d; best = B; } }); if(best) V.rings.put(nr++, best.x, 0.31, best.z, 0.42 + 0.05 * Math.sin(t * 6), '#FFD23F'); } }
  const aiming = P0 && P0.aiming; V.aim.visible = !!aiming;
  if(aiming){ const pw = P0.ach / E.CHARGE, r = E.aimSolve(S, me, P0.adir, E.aimV(S, me, pw)), L = 2.2 + 3.6 * pw, full = pw >= 0.999;
    V.aim.position.set(P0.x, 0.315 + E.lift(P0), P0.z); V.aim.rotation.y = r.a;
    const step = L / NCH, off = (t * 2.2) % 1; V.chev.forEach((m, k) => { const u = (k + off) / NCH; m.position.set(0, 0.005, 0.75 + u * L); const sc = 0.75 + u * 0.55; m.scale.set(sc, 1, sc); });
    V.lane.position.z = 0.6; V.lane.scale.set(1, 1, L + 0.3);
    V.am.color.set(full ? (Math.sin(t * 18) > 0 ? '#FF3B3B' : '#FFFFFF') : pw < 0.5 ? '#FFE45C' : '#FF9A3C');
    V.pring.geometry.setDrawRange(0, 6 * Math.max(1, Math.round(32 * pw)));
    if(r.j >= 0){ const Q = S.run[r.j]; V.rings.put(nr++, Q.x, 0.32, Q.z, 0.78 + 0.1 * Math.sin(t * 10), '#FF3B3B'); V.rings.put(nr++, Q.x, 0.33, Q.z, 0.4, '#FFFFFF'); } }
  V.rings.done(nr); V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], L = DBE.ST.dodge.lift(P), o = {x: AX + P.x, y: 0.33 + L, z: P.z, yaw: P.yaw, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.jt >= 0) o.air = P.jt / 0.55;
  if(P.sl > 0){ o.pose = 'sit'; o.lie = 0.62; o.y = 0.33; }
  if(P.wind > 0){ o.pose = 'wave'; o.tx = 0.12; }
  if(P.aiming){ const pw = P.ach / DBE.ST.dodge.CHARGE; o.pose = 'wave'; o.tx = 0.08 + 0.1 * pw; o.shake = pw >= 0.999 ? 0.35 : 0; }   /* 🎯 arm back, a little wobble at full power */
  if(P.thr > 0){ o.pose = 'wave'; o.tx = -0.15; }
  if(P.stun > 0){ o.pose = 'bend'; o.tx = Math.sin((1 - P.stun / 0.7) * Math.PI) * 0.5; o.emo = '💥'; }
  if(P.out && !P.walk && P.hold < 0 && !P.moving) o.pose = 'wave';
  if(P.walk) o.pose = 'walk';
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx;
  if(e.type === 'hit'){ const P = S.run[e.i]; fx.burst(P.x, 1.1, P.z, ['#FFE45C', '#FFFFFF', '#FF5A4D'], 18, {up: 3, spread: 1.6, life: 0.7, size: 0.1}); }
  if(e.type === 'bounce') fx.burst(e.x, 0.3, e.z, ['#E8F6D8', '#FFFFFF'], 6, {up: 1.4, spread: 0.8, life: 0.4, size: 0.07, puff: true});
  if(e.type === 'back'){ const P = S.run[e.i]; fx.burst(P.x, 1.4, P.z, ['#FF5DA2', '#39C6E8', '#FFC93C', '#FFFFFF'], 30, {up: 5, spread: 2, life: 1.1, size: 0.1}); } }
function trapFx(){}
/* 🎥 behind you, the whole court in view · in jail (behind the other team) the camera turns round so you still throw "up" the screen */
function cam(V, S, me, aspect, t){ const P = S.run[me], flip = (P.team === 0) === !P.out ? 1 : -1, up = aspect < 0.8 ? 1.35 : 1, x = AX + P.x * 0.35;
  return {pos: [x, 9.6 * up, -flip * (S.Z + 6.2 * up)], look: [x, 0, flip * 0.8], fov: aspect < 0.8 ? 62 : 52}; }
function start(S, i){ const P = S.run[i]; return [AX + P.x, 0.33, P.z]; }
function exit(S){ return [AX, 0.33, S.Z + 2.4]; }
/* ✏️ db-sel1: 🤾 while you aim, the rival your throw snaps to wears the 3DKit selection line (the page draws it · g = the wood court) */
function selPick(V, S, me){ const P0 = S.run[me], E = window.DBE.ST.dodge; if(!P0 || !P0.aiming) return null; const r = E.aimSolve(S, me, P0.adir, E.aimV(S, me, P0.ach / E.CHARGE)); return r.j >= 0 ? {j: r.j, g: ['#F3C690', '#EDBB7E', '#E2AD70']} : null; }
function dispose(V){ if(V.blobs && V.blobs.remove) V.blobs.remove(); if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, selPick, AX, TEAM};
})();
if(window.GameParts) GameParts.loaded('DashboreeDodge', 'db-r1a4');   /* 📏 db-r0b1: a lazy part of DashboreeParts (GameParts.need when a run needs it) */
