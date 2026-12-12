
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const LX = [-2.1, -0.7, 0.7, 2.1], XW = 2.8, ZS = 3, TAU = 0.75, KICK = 0.95, VMAX = 5.2, ZONEB = 1.1, LSPD = 5, XSPD = 9, JT = 0.55, SLT = 0.55, TRIP = 1.2, CROSS = 0.45, STALLX = 4.0, ZB = 9, EDGE = 3.1;
/* 🎚️ by level 🌱 → 💀 — the course (pitch §2 table; world units ≈ m, a little shorter than the pitch so a run stays 25–40 s) */
const LEN = [85, 95, 110, 122, 135, 145], NLURE = [3, 4, 6, 6, 6, 6], NFENCE = [2, 3, 3, 3, 4, 4], NTRAP = [0, 1, 2, 2, 2, 3], NBAN = [0, 1, 2, 2, 2, 2];   /* 🎚️ db-t2: was 90 → 228 m (sim: a 5-taps-a-second kid ran 47–65 s on ⚡–💀) → 25–42 s; fewer things on ⚡+ so they stay ≥ 1 s apart at top speed (≈ 1.6 s at a kid's pace) */
const NCART = [0, 0, 0, 1, 1, 2], NGATE = [0, 0, 1, 2, 2, 2], NSYR = [0, 0, 0, 0, 1, 1], SYRL = 2.2, GATEV = 1.6, CARTSEE = 10;   /* db-r1e2: 🛒 carts roll into a half (⚡+, ↔️ cross to dodge) · 🌟 shortcut gates (🔦+) · 🍯 syrup (🌋+) */
const BHELP = [0.6, 0.5, 0.45, 0.4, 0.35, 0.3], HELPZ = 2.4, HELPX = 1.6;   /* 🤝 help a fallen friend up (S10): close + same half */
const PULL = [0.55, 0.65, 0.8, 0.9, 1.0, 1.15], FD = [0.14, 0.17, 0.2, 0.24, 0.28, 0.32], STOP = [1.5, 1.5, 1.5, 1.8, 2.2, 3.0];
const BRATE = [4.2, 4.6, 5.1, 5.5, 5.9, 6.3], BFIGHT = [0.45, 0.55, 0.65, 0.72, 0.8, 0.86], BSLIP = [0.22, 0.18, 0.14, 0.11, 0.08, 0.06], BREACT = [0.5, 0.45, 0.4, 0.35, 0.3, 0.26];
const laneOf = x => { let b = 0; for(let k = 1; k < 4; k++) if(Math.abs(x - LX[k]) < Math.abs(x - LX[b])) b = k; return b; };
const half = l => l < 2 ? 0 : 1;
function setup(c){ const R = D.rng(c.seed), L = c.lvl, len = LEN[L], zF = ZS - len, items = [];
  for(let q = 0; q < NLURE[L]; q++) items.push({t: 'lure'}); for(let q = 0; q < NFENCE[L]; q++) items.push({t: 'fence'}); for(let q = 0; q < NTRAP[L]; q++) items.push({t: 'trap'}); for(let q = 0; q < NBAN[L]; q++) items.push({t: 'banner'});
  for(let q = 0; q < NCART[L]; q++) items.push({t: 'cart'}); for(let q = 0; q < NGATE[L]; q++) items.push({t: 'gate'}); for(let q = 0; q < NSYR[L]; q++) items.push({t: 'syrup'});
  let order = items.slice(); for(let i = order.length - 1; i > 0; i--){ const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for(let i = 1; i < order.length; i++) if(order[i].t === 'lure' && order[i - 1].t === 'lure'){ const j = order.findIndex((o, m) => m > i && o.t !== 'lure'); if(j > 0) [order[i], order[j]] = [order[j], order[i]]; }   /* two stalls in a row → swap one out */
  if(order[0] && order[0].t !== 'lure'){ const j = order.findIndex(o => o.t === 'lure'); if(j > 0) [order[0], order[j]] = [order[j], order[0]]; }   /* 🍬 the first thing you meet = a stall (the lesson first) */
  const z0 = ZS - 12, z1 = zF + 9, gap = (z0 - z1) / Math.max(1, order.length - 1), lures = [], obs = [];
  let nl = 0; order.forEach((o, q) => { const z = z0 - q * gap + (R() - 0.5) * Math.min(1.2, gap * 0.15);
    if(o.t === 'lure'){ const side = R() < 0.5 ? -1 : 1, k = L >= 2 && nl === Math.min(2, NLURE[L] - 1) ? 'wob' : nl % 2 ? 'fans' : 'candy'; lures.push({z, side, k, x: side * STALLX}); nl++; }
    else if(o.t === 'trap'){ const h = R() < 0.5 ? 0 : 1, a = h * 2 + (R() < 0.5 ? 0 : 1), two = L >= 3 && R() < 0.5; obs.push({z, k: 'trap', lanes: two ? [h * 2, h * 2 + 1] : [a]}); }
    else if(o.t === 'cart' || o.t === 'gate' || o.t === 'syrup'){ const h = R() < 0.5 ? 0 : 1; obs.push({z, k: o.t, h, lanes: [h * 2, h * 2 + 1]}); }   /* a whole half: cross ↔️ to dodge (cart · syrup) or to take it (gate) */
    else obs.push({z, k: o.t, lanes: [0, 1, 2, 3]}); });
  const run = Array.from({length: c.n}, (_, i) => { const lane = i % 4; return {x: LX[lane], z: ZS + (i >= 4 ? 0.9 : 0), lane, dx: 0, v: 0, last: null, tapT: -9, taps: 0, jt: -1, sl: 0, st: 'run', stT: 0, stum: 0, cross: 0,
    focus: 1, full: 0, zone: false, lu: lures.map(() => 0), luT: lures.map(() => -1), trips: 0, stops: 0, fights: 0, helps: 0, gates: 0, syr: 0, done: false, fin: null, out: false, outT: null, moving: false, steer: 0, steerT: -9,
    bot: {kind: R() < BHELP[L], next: 0.25 + R() * 0.3, rate: BRATE[L] * (0.88 + R() * 0.22), side: R() < 0.5 ? 'L' : 'R'}}; });
  return {t: 0, L, R, len, zF, lures, obs, run, events: [], cap: len / 2.2 + 22, hard: L === 5, humans: c.bots.map(b => !b), lastHuman: null, shim: lures.map(() => false)}; }
/* 🕹️ input: {tap: 'L' | 'R'} · {lane: -1 | 1} · {cross: true} · {jump: true} · {slide: true} */
function input(S, i, o){ const P = S.run[i]; if(!P || P.out || P.done || P.st !== 'run') return;
  if(o.tap){ if(P.cross > 0) return; if(P.last === o.tap){ P.v *= 0.82; P.stum = 0.25; S.events.push({type: 'stumble', i}); }
    else { if(P.jt < 0) P.v = Math.min(VMAX * (P.zone ? ZONEB : 1), P.v + KICK); P.taps++; S.events.push({type: 'tap', i, side: o.tap}); }
    P.last = o.tap; P.tapT = S.t; return; }
  if(o.lane){ const want = P.lane + o.lane; steerAway(S, i, P, o.lane); if(want >= 0 && want <= 3 && half(want) === half(P.lane)) P.lane = want; return; }   /* ⬅️➡️ inside your half · the middle line needs ↔️ cross */
  if(o.cross){ if(P.cross > 0) return; const to = 3 - P.lane; steerAway(S, i, P, Math.sign(LX[to] - LX[P.lane])); P.lane = to; P.cross = CROSS; S.events.push({type: 'cross', i}); return; }
  if(o.help){ const j = canHelp(S, i); if(j < 0) return; const Q = S.run[j]; Q.stT = TRIP; Q.focus = Math.min(1, Q.focus + 0.3); Q.helped = (Q.helped || 0) + 1; Q.hpT = S.t; P.hT = S.t; P.focus = Math.min(1, P.focus + 0.3); P.v *= 0.5; P.helps++; S.events.push({type: 'help', i, j}); return; }
  if(o.jump && P.jt < 0 && P.sl <= 0){ P.jt = 0; S.events.push({type: 'jump', i}); return; }
  if(o.slide && P.sl <= 0 && P.jt < 0){ P.sl = SLT; S.events.push({type: 'slide', i}); } }
/* 🎯 any steer AWAY from a pulling stall = focus back (even at the edge of your half: the head-shake counts) */
function steerAway(S, i, P, dir){ P.steer = dir; P.steerT = S.t; S.lures.forEach((l, k) => { if(P.lu[k] === 1 && dir === -l.side){ P.lu[k] = 2; P.focus = Math.min(1, P.focus + 0.35); P.fights++; S.events.push({type: 'fight', i, k}); } }); }
const inZone = (l, z) => z < l.z + ZB && z > l.z - 0.6;
/* 🤝 a friend who tripped right next to you (same half, close) and isn't getting up yet → you can help: -1 = nobody */
function canHelp(S, i){ const P = S.run[i]; if(!P || P.st !== 'run' || P.done || P.out) return -1; let best = -1, bd = 9;
  S.run.forEach((Q, j) => { if(j === i || Q.st !== 'trip' || Q.stT > TRIP - 0.15 || Q.out) return; const dz = Math.abs(Q.z - P.z); if(dz < HELPZ && Math.abs(Q.x - P.x) < HELPX && half(laneOf(Q.x)) === half(P.lane) && dz < bd){ bd = dz; best = j; } }); return best; }
function tick(S, dt){ S.t += dt; const t = S.t;
  S.run.forEach((P, i) => { if(P.out) return;
    if(P.done){ P.v *= 0.9; P.z -= P.v * dt; P.moving = P.v > 0.3; return; }
    if(P.st === 'trip' || P.st === 'stop'){ P.stT += dt; P.v = 0; P.moving = false;
      if(P.st === 'stop'){ const l = S.lures[P.sk], tx = l.side * (EDGE - 0.35); P.x += D.clamp(tx - P.x, -LSPD * dt, LSPD * dt); }
      if(P.stT >= (P.st === 'trip' ? TRIP : STOP[S.L])){ if(P.st === 'stop'){ P.dx = 0; P.lane = laneOf(P.x - (S.lures[P.sk].side * 0.2)); S.events.push({type: 'back', i}); } P.st = 'run'; P.stT = 0; P.last = null; }
      return; }
    P.stum = Math.max(0, P.stum - dt); if(P.sl > 0) P.sl -= dt;
    const air = P.jt >= 0; if(air){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    const sy = !air && S.obs.some(ob => ob.k === 'syrup' && P.z <= ob.z && P.z > ob.z - SYRL && ob.lanes.includes(laneOf(P.x)));
    if(sy && !P.inSy) { P.syr++; S.events.push({type: 'syrup', i}); } P.inSy = sy;
    if(!air) P.v -= P.v / TAU * dt * (P.sl > 0 ? 0.35 : 1) * (sy ? 4 : 1);   /* 🛝 a slide keeps your speed · 🍯 syrup = sticky feet */
    const z0 = P.z; P.z -= P.v * dt; P.moving = P.v > 0.3;
    /* 🍬 lures: in the zone and not fought → drift toward the stall + focus drains */
    let pulled = false; S.lures.forEach((l, k) => { const iz = inZone(l, P.z);
      if(iz && P.lu[k] === 0){ P.lu[k] = 1; P.luT[k] = t; S.events.push({type: 'lure', i, k}); if(S.humans[i] && !S.shim[k]){ S.shim[k] = true; S.events.push({type: 'shimmer', i, k}); } }
      if(iz && P.lu[k] === 1){ pulled = true; P.dx += l.side * PULL[S.L] * dt; P.focus -= FD[S.L] * dt; }
      if(!iz && P.lu[k] === 1 && P.z < l.z - 0.6) P.lu[k] = 3; });
    if(!pulled){ P.dx += D.clamp(-P.dx, -3 * dt, 3 * dt); P.focus = Math.min(1, P.focus + 0.25 * dt); }
    P.full = P.focus >= 0.999 && !pulled ? P.full + dt : 0; if(!P.zone && P.full >= 5){ P.zone = true; S.events.push({type: 'zone', i}); }
    if(P.cross > 0) P.cross -= dt;
    const tx = LX[P.lane] + P.dx; P.x += D.clamp(tx - P.x, -(P.cross > 0 ? XSPD : LSPD) * dt, (P.cross > 0 ? XSPD : LSPD) * dt);
    const lk = S.lures.findIndex((l, k) => P.lu[k] === 1 && (P.focus <= 0 || Math.abs(P.x) > EDGE));
    if(lk >= 0){ P.st = 'stop'; P.stT = 0; P.sk = lk; P.lu[lk] = 3; P.v = 0; P.focus = 0.6; P.zone = false; P.full = 0; P.stops++; S.events.push({type: 'stop', i, k: lk}); return; }
    /* 🚧 obstacles: crossing its line this tick */
    for(const ob of S.obs){ if(!(z0 > ob.z && P.z <= ob.z)) continue; const ln = laneOf(P.x);
      if(ob.k === 'syrup') continue;
      if(ob.k === 'gate'){ if(ob.lanes.includes(ln)){ P.v = Math.min(VMAX * 1.3, P.v + GATEV); P.gates++; S.events.push({type: 'gate', i}); } continue; }   /* 🌟 the shortcut gate: a whoosh of speed */
      const ok = ob.k === 'cart' ? !ob.lanes.includes(ln) : ob.k === 'fence' ? P.jt >= 0.06 && P.jt <= JT - 0.04 : ob.k === 'banner' ? P.sl > 0 : !ob.lanes.includes(ln) || (P.jt >= 0.06 && P.jt <= JT - 0.04);
      if(!ok){ P.trips++; P.zone = false; P.full = 0; if(S.hard && ob.k === 'trap'){ P.out = true; P.outT = t; P.v = 0; S.events.push({type: 'out', i}); return; }
        P.st = 'trip'; P.stT = 0; P.v = 0; P.jt = -1; P.sl = 0; S.events.push({type: 'trip', i, ob: ob.k}); return; } }
    if(P.z <= S.zF){ P.done = true; P.fin = t; if(!S.run.some((Q, j) => j !== i && Q.done && Q.fin < t)) S.events.push({type: 'ribbon', i}); S.events.push({type: 'finish', i}); if(S.humans[i]) S.lastHuman = t; } }); }
/* 🤖 bots: a beat (rate by level ± jitter) · see the next obstacle REACT s ahead · some look at the stalls */
function think(S, i, dt, careful){ const P = S.run[i], B = P.bot; if(P.st !== 'run' || P.done || P.out) return;
  const rate = careful ? 6.6 : B.rate; B.next -= dt; if(B.next <= 0){ input(S, i, {tap: B.side}); B.side = B.side === 'L' ? 'R' : 'L'; B.next += 1 / rate * (careful ? 1 : 0.9 + S.R() * 0.2); if(!careful && S.R() < 0.02) B.side = B.side === 'L' ? 'R' : 'L'; }   /* 🎲 a rare same-finger slip */
  const hz = S.obs.find(ob => (ob.k === 'cart' || ob.k === 'syrup' || ob.k === 'gate') && ob.z < P.z && ob.z > P.z - 6.5 && B.cs !== ob);   /* ↔️ whole-half things: cross early */
  if(hz && P.cross <= 0){ B.cs = hz; const mine = half(P.lane) === hz.h, slip = !careful && S.R() < BSLIP[S.L];
    if(hz.k === 'cart' && mine && !slip) input(S, i, {cross: true}); else if(hz.k === 'syrup' && mine && (careful || S.R() < 0.5)) input(S, i, {cross: true}); else if(hz.k === 'gate' && !mine && !careful && S.R() < 0.4) input(S, i, {cross: true}); }
  if(!careful && B.kind && P.cross <= 0){ const j = canHelp(S, i); if(j >= 0 && B.hj !== j + ':' + S.run[j].trips){ B.hj = j + ':' + S.run[j].trips; input(S, i, {help: true}); } }   /* 🤝 kind bots help a friend up */
  const nx = S.obs.find(ob => ob.k !== 'cart' && ob.k !== 'syrup' && ob.k !== 'gate' && ob.z < P.z && ob.z > P.z - 4 && !(B.seen === ob)); if(nx){ const tt = (P.z - nx.z) / Math.max(0.5, P.v), lead = nx.k === 'banner' ? 0.28 : 0.22;
    if(tt <= lead + (careful ? 0.02 : 0)){ B.seen = nx; const miss = !careful && S.R() < BSLIP[S.L];
      if(!miss){ if(nx.k === 'banner') input(S, i, {slide: true}); else input(S, i, {jump: true}); } } }   /* a trap: always hop it (a drift or a lane change can still carry you into its lane) */
  S.lures.forEach((l, k) => { if(P.lu[k] !== 1) return; if(B.lk !== k){ B.lk = k; B.fightAt = careful ? S.t : S.R() < BFIGHT[S.L] ? S.t + BREACT[S.L] * (0.6 + S.R()) : 1e9; }
    if(S.t >= B.fightAt) input(S, i, {lane: -l.side}); }); }
function bot(S, i, dt){ think(S, i, dt || 1 / 60, false); }
function auto(S, i){ const B = S.run[i].bot, dt = B.at != null ? S.t - B.at : 1 / 60; B.at = S.t; think(S, i, Math.min(0.1, Math.max(1 / 60, dt)), true); }   /* ⏩ DB_FF calls auto once per 1/30 s: use the real time since the last call */
function done(S){ const t = S.t; if(t >= S.cap || S.run.every(P => P.done || P.out)) return true;
  const hs = S.run.filter((P, i) => S.humans[i]); return hs.length > 0 && hs.every(P => P.done || P.out) && t >= Math.max(...hs.map(P => P.fin || P.outT || 0)) + 6; }
function result(S){ const idx = S.run.map((_, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin), on = idx.filter(i => !S.run[i].done && !S.run[i].out).sort((a, b) => S.run[a].z - S.run[b].z),
    out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  return {places: fin.map(i => [i]).concat(on.map(i => [i]), out.map(i => [i])), falls: S.run.map(P => P.trips + P.stops), perfect: S.run.map(P => P.done && !P.trips && !P.stops)}; }
D.station('track', {LX, XW, ZS, JT, SLT, TRIP, STALLX, EDGE, ZB, VMAX, KICK, TAU, LEN, STOP, SYRL, CARTSEE, setup, input, tick, bot, auto, done, result, laneOf, inZone, canHelp, half});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
