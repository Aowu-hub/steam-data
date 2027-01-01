
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const LD = 1.6, XW = 5.2, LOOP = 15, VMAX = 3.6, ACC = 18, JT = 0.5, RR = 0.28, QS = 2.4, QN = 2.6, CART = 1.25, SEAL = 1.3, BONK = 0.5;
/* 🎚️ lanes by level (south → north) · r = cart road · w = log river (water) · d = dock (🕳️ hatches · 🐟 slicks) — db-r1c1b: 60 % longer (Aowu 10:08 "at least 60% more playing range") */
/* db-r1c2: t = 🐢 turtle ferries (a river · 🐣+; they dip under on 🌋+) · T = 🚂 the dock train (a road · ⚡+, whistles 1.5 s first) · one raft carries 🐙 Wobbles on 🌋+ */
const LANES = ['rwdrwdrdwr', 'rwdrtwdrrdw', 'rrwdrtwdrrwdr', 'rrwtdrTwwdrrwdr', 'rrwtdrrTwwtdrrwdr', 'rrwtwdrTrwwtdrrwr'].map(s => s.split(''));
const TELL = 1.6, TRAIN = 6.4, TV = [0, 0, 0, 4.6, 5.2, 5.8], DIP = [0, 0, 0, 0, 1.2, 1.4], DPER = 5.2, WOBP = 3.2, WOBT = 0.8;
const CV = [1.4, 1.6, 1.9, 2.1, 2.4, 2.7], WV = [0.8, 0.9, 1.0, 1.1, 1.25, 1.4], CAP = [75, 80, 90, 100, 105, 110], BSPD = [0.72, 0.78, 0.84, 0.88, 0.92, 0.95];
const BOLD = [0.35, 0.28, 0.2, 0.14, 0.1, 0.06], REACT = [0.45, 0.4, 0.32, 0.26, 0.2, 0.16], DODGE = [0.25, 0.35, 0.45, 0.55, 0.65, 0.75];   /* 🤖 hunches · late starts · how often a bot sees a balloon coming */
/* 🎈 water-balloon war (db-r1c1b, Aowu 10:08 "water balloon toss from all sides, and something from the front and back, randomly"):
   🦦 the otter crew lob balloons from the warehouse roofs (◀ ▶), the lighthouse balcony (▲) and the party boat (▼) — a blue ring marks the landing spot for FT s ·
   🐦 a gull swoops from the lighthouse down a line (shadow first) · 🌊 the party boat's wake rolls up the harbour from behind — jump it · a hit = 💦 soaked (a short stop, not a fall) */
const FT = 1.25, BI = [3.0, 2.7, 2.4, 2.1, 1.9, 1.7], FBI = [9, 8, 7, 6.5, 6, 5.5], SOAK = 0.7, GV = 5.5, WVV = 2.8, GW = 1.3, WW = 1.6;
const HP = [4.8, 4.4, 4.0, 3.7, 3.4, 3.2], HO = [1.1, 1.2, 1.3, 1.4, 1.5, 1.6], HXW = 0.5, HZW = 0.4, SR = 0.5;   /* 🕳️ cargo hatches open on a beat · 🐟 fish slicks */
const wrapX = x => { const h = LOOP / 2; x = (x + h) % LOOP; if(x < 0) x += LOOP; return x - h; };
function setup(c){ const R = D.rng(c.seed), L = c.lvl, kinds = LANES[L], n = kinds.length, zS = QS + n * LD / 2, lanes = [], hatch = [], slick = [];
  kinds.forEach((ch, j) => { const z0 = zS - QS - j * LD, z1 = z0 - LD, pv = lanes[j - 1], it = [], k = ch === 't' ? 'w' : ch === 'T' ? 'r' : ch;
    const dir = pv && pv.k === k ? -pv.dir : (j % 2 ? -1 : 1) * (R() < 0.15 ? -1 : 1);   /* ⚖️ two rivers (or roads) side by side always flow opposite ways — else the logs could line up never */
    if(ch === 'T'){ const v = TV[L] * (0.92 + R() * 0.16), need = v * (LD / VMAX + 0.6) + 2 * RR + 0.3, loop = Math.max(2 * XW + TRAIN + 2.4, TRAIN + need * 1.6);   /* 🚂 one long train, its own loop (hidden in the sheds while it wraps) */
      lanes.push({k, z0, z1, dir, v, it: [{x0: -loop / 2 + R() * loop, len: TRAIN, kind: 3}], train: true, loop}); }
    else if(ch === 't'){ const v = WV[L] * (0.8 + R() * 0.25); let x = -LOOP / 2 + R(); while(x < LOOP / 2 - 1.8){ const nT = R() < 0.6 ? 3 : 2, len = nT * 0.8; it.push({x0: x, len, nT, ph: R() * DPER, sd: it.length % 2 === 1}); x += len + 1.1 + R() * 1.2; }   /* 🐢 2–3 turtles in a row · every other row is a steady one (sd: never dives) */
      lanes.push({k, z0, z1, dir, v, it, turtle: true, dip: DIP[L]}); }
    else if(k === 'r'){ const v = CV[L] * (0.85 + R() * 0.3), cross = LD / VMAX + 0.6, gap = v * cross + CART + 2 * RR + 0.3;   /* ⚖️ the gap a careful kid needs */
      let x = -LOOP / 2 + R() * 2; while(x < LOOP / 2 - CART){ it.push({x0: x, len: CART, kind: Math.floor(R() * 3)}); x += CART + gap * (1 + R() * 0.7); }
      if(it.length > 1 && LOOP - (it[it.length - 1].x0 - it[0].x0) - CART < gap) it.pop();
      lanes.push({k, z0, z1, dir, v, it}); }
    else if(k === 'w'){ const v = WV[L] * (0.85 + R() * 0.3); let x = -LOOP / 2 + R(); while(x < LOOP / 2 - 2){ const len = 2.4 + R() * 1.2; it.push({x0: x, len}); x += len + 1.2 + R() * 1.4; }
      lanes.push({k, z0, z1, dir, v, it}); }
    else { lanes.push({k, z0, z1, dir: 0, v: 0, it}); const zc = (z0 + z1) / 2, hs = [];
      for(let q = 0; q < 2 + (L >= 3 ? 1 : 0); q++){ let x = 0, ok = false; for(let g = 0; g < 20 && !ok; g++){ x = -XW + 1.2 + R() * (2 * XW - 2.4); ok = hs.every(h => Math.abs(h - x) > 2.2); } if(ok){ hs.push(x); hatch.push({j, x, z: zc, per: HP[L], open: HO[L], ph: R() * HP[L]}); } }
      let sx = 0; for(let g = 0; g < 20; g++){ sx = -XW + 1 + R() * (2 * XW - 2); if(hs.every(h => Math.abs(h - sx) > 1.4)) break; } slick.push({x: sx, z: zc + (R() < 0.5 ? -1 : 1) * 0.15}); } });
  if(L >= 4){ const ws = lanes.map((l, j) => j).filter(j => lanes[j].k === 'w' && !lanes[j].turtle); if(ws.length){ const l = lanes[ws[Math.floor(R() * ws.length)]], it = l.it[Math.floor(R() * l.it.length)]; it.wob = true; it.wph = R() * WOBP; } }   /* 🐙 Wobbles' raft */
  const zN = lanes[n - 1].z1, bell = [0, zN - QN + 0.7];
  slick.push({x: (R() < 0.5 ? -1 : 1) * (2 + R() * 2), z: zN - 0.9});   /* + one on the lighthouse pier */
  const run = Array.from({length: c.n}, (_, i) => ({x: (i - (c.n - 1) / 2) * 0.85, z: zS - 0.9, ix: 0, iz: 0, vx: 0, vz: 0, jt: -1, sl: 0, slcd: 0, st: 'run', stT: 0, bank: zS - 0.9, bx: 0,
    log: -1, boings: 0, splashes: 0, soaks: 0, soak: 0, sinv: 0, slip: 0, slipCd: 0, done: false, fin: null, out: false, outT: null, lane: -1, plan: {}, moving: false}));
  return {t: 0, L, R, lanes, zS, zN, bell, cap: CAP[L], run, events: [], hard: L === 5, humans: c.bots.map(b => !b), lastHuman: null, honked: {},
    hatch, slick, balls: [], gulls: [], waves: [], nb: 2.6, nf: 5.5 + R() * 2, nTag: 0}; }
const itemX = (S, ln, it, t) => { if(!ln.loop) return wrapX(it.x0 + ln.dir * ln.v * t); const h = ln.loop / 2; let x = (it.x0 + ln.dir * ln.v * t + h) % ln.loop; if(x < 0) x += ln.loop; return x - h; };
const dipLvl = (ln, it, t) => { if(!ln.dip || it.sd) return 0; const u = (t + it.ph) % DPER; return u < ln.dip ? 1 : u > DPER - TELL ? -(u - (DPER - TELL)) : 0; };   /* 1 = under · <0 = bubbling (about to dip) · 🎚️ db-t2: the tell is TELL s (was 1 s) */
const wobLvl = (it, t) => { if(!it || !it.wob) return 0; const u = (t + it.wph) % WOBP; return u < WOBT ? 1 : u > WOBP - 0.7 ? -1 : 0; };   /* 🐙 1 = rocking · -1 = the tell (Wobbles grins + lifts a tentacle) */
const laneAt = (S, z) => { for(let j = 0; j < S.lanes.length; j++){ const l = S.lanes[j]; if(z <= l.z0 && z > l.z1) return j; } return -1; };
function onLog(S, j, x, t){ const l = S.lanes[j]; for(let k = 0; k < l.it.length; k++){ const it = l.it[k]; if(Math.abs(x - itemX(S, l, it, t)) < it.len / 2 - 0.05 && dipLvl(l, it, t) < 1) return k; } return -1; }
function cartHit(S, j, x, t){ const l = S.lanes[j]; for(const it of l.it) if(Math.abs(x - itemX(S, l, it, t)) < it.len / 2 + RR) return true; return false; }
const hatchOpenAt = (h, t) => ((t + h.ph) % h.per) < h.open;
const hatchLvl = (h, t) => { const u = (t + h.ph) % h.per; return u < h.open ? 1 : u > h.per - 0.6 ? -(u - (h.per - 0.6)) / 0.6 : 0; };   /* 1 = open · <0 = rattling (about to open) */
function hatchHit(S, j, x, z, t){ for(const h of S.hatch) if(h.j === j && Math.abs(x - h.x) < HXW && Math.abs(z - h.z) < HZW && hatchOpenAt(h, t)) return h; return null; }
const gullZ = (g, t) => g.z0 + GV * (t - g.t1), waveZ = (w, t) => w.z0 - WVV * (t - w.t1);
function input(S, i, o){ const P = S.run[i]; if(!P || P.out || P.done) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.st === 'run' && P.soak <= 0){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0 && P.st === 'run' && P.soak <= 0){ P.sl = 0.3; P.slcd = 1.0; S.events.push({type: 'slide', i}); } }   /* 🛝 a quick dash */
/* 🏃 one runner, one fixed step (the bots run the SAME function on a copy to look ahead) → null | {ev: 'boing'|'splash'|'drop'|'soak'|'ring', j, by} */
function move(S, P, dt, t){ P.inv = Math.max(0, (P.inv || 0) - dt); P.sinv = Math.max(0, P.sinv - dt); P.slipCd = Math.max(0, P.slipCd - dt);
  const wet = P.soak > 0; if(wet) P.soak -= dt;
  const m = Math.hypot(P.ix, P.iz), k = m > 1 ? 1 / m : 1, boost = P.sl > 0 ? 1.6 : 1, wx = wet ? 0 : P.ix * k * VMAX * boost, wz = wet ? 0 : P.iz * k * VMAX * boost, air = P.jt >= 0;
  let a = (air ? ACC * 0.5 : ACC) * dt; if(P.slip > 0){ P.slip -= dt; a = ACC * 0.04 * dt; }   /* 🐟 sliding: you can't steer */
  if(!air && P.lane >= 0 && P.log >= 0 && wobLvl(S.lanes[P.lane].it[P.log], t) > 0) a *= 0.25;   /* 🐙 a rocking raft: wobbly legs (never a push) */
  if(P.sl > 0) P.sl -= dt;
  P.vx += D.clamp(wx - P.vx, -a, a); P.vz += D.clamp(wz - P.vz, -a, a);
  if(air){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
  let x = P.x + P.vx * dt, z = P.z + P.vz * dt; const j0 = P.lane;
  if(j0 >= 0 && S.lanes[j0].k === 'w' && P.log >= 0 && !air) x += S.lanes[j0].dir * S.lanes[j0].v * dt;   /* 🪵 the log carries you */
  if(!air && (j0 < 0 || S.lanes[j0].k === 'd') && Math.abs(x) > XW) x -= Math.sign(x) * Math.min(Math.abs(x) - XW, 5 * dt);   /* 🧱 db-q3: a dock keeps you off the shop fronts (a soft push back, never a snap) */
  x = D.clamp(x, -XW - 0.6, XW + 0.6); z = D.clamp(z, S.bell[1] - 0.6, S.zS + 0.2); P.x = x; P.z = z; P.moving = Math.hypot(P.vx, P.vz) > 0.4;
  const j = laneAt(S, z); P.lane = j;
  if(j < 0 || S.lanes[j].k === 'd'){ P.log = -1;
    if(!air && !P.ghost && j >= 0 && hatchHit(S, j, x, z, t)) return {ev: 'drop', j};
    if(Math.abs(x) <= XW){ P.bank = j < 0 ? (z > 0 ? Math.min(z, S.zS - 0.3) : z) : D.clamp(z, S.lanes[j].z1 + 0.25, S.lanes[j].z0 - 0.25); P.bx = x; } }
  else if(S.lanes[j].k === 'r'){ P.log = -1; if(P.inv <= 0 && !P.ghost && cartHit(S, j, x, t)) return {ev: 'boing', j}; }
  else if(!air){ const lg = onLog(S, j, x, t); P.log = lg; if(lg < 0 || Math.abs(x) > XW + 0.3){ P.log = -1; if(!P.ghost) return {ev: 'splash', j}; } }
  if(!air && P.slip <= 0 && P.slipCd <= 0 && (j < 0 || S.lanes[j].k === 'd') && Math.hypot(P.vx, P.vz) > 1) for(const s of S.slick) if(Math.hypot(x - s.x, z - s.z) < SR){ P.slip = 0.55; P.slipCd = 1.4; P.vx *= 1.25; P.vz *= 1.25; break; }
  if(!P.ghost && P.sinv <= 0){ for(const b of S.balls) if(b.tl > t - dt - 1e-9 && b.tl <= t + 1e-9 && Math.hypot(x - b.x, z - b.z) < 0.65) return {ev: 'soak', j, by: 'ball'};
    if(!air){ for(const g of S.gulls) if(t >= g.t1 && Math.abs(x - g.x) < 0.5 && Math.abs(z - gullZ(g, t)) < 0.4) return {ev: 'soak', j, by: 'gull'};
      for(const w of S.waves) if(t >= w.t1 && Math.abs(z - waveZ(w, t)) < 0.3 && (j < 0 || S.lanes[j].k !== 'w' || P.log >= 0)) return {ev: 'soak', j, by: 'wave'}; } }
  if(z <= S.bell[1] + 0.9 && Math.abs(x - S.bell[0]) < 1.6) return {ev: 'ring'};
  return null; }
/* 🎈 the otters / 🐦 the gull / 🌊 the wake — random, aimed near a runner (never the ones who finished) */
function spawn(S, t){ const R = S.R, L = S.L, live = S.run.map((P, i) => i).filter(i => { const P = S.run[i]; return !P.done && !P.out && !P.ghost; }); if(!live.length) return;
  if(t >= S.nb){ const i = live[Math.floor(R() * live.length)], P = S.run[i], src = 'LRFB'[Math.floor(R() * 4)];
    const x = D.clamp(P.x + P.vx * 0.5 + (R() - 0.5) * 1.4, -XW + 0.4, XW - 0.4), z = D.clamp(P.z + P.vz * 0.5 + (R() - 0.5) * 1.2, S.bell[1], S.zS - 0.3);
    const b = {id: ++S.nTag, x, z, t0: t, tl: t + FT, src}; S.balls.push(b); S.events.push({type: 'toss', b, i}); S.nb = t + BI[L] * (0.7 + R() * 0.6); }
  if(t >= S.nf){ const i = live[Math.floor(R() * live.length)], P = S.run[i];
    if(R() < 0.5){ const g = {id: ++S.nTag, x: D.clamp(P.x + (R() - 0.5) * 0.8, -XW + 0.5, XW - 0.5), z0: S.bell[1] - 1.2, t0: t, t1: t + GW}; S.gulls.push(g); S.events.push({type: 'gull', g}); }
    else { const w = {id: ++S.nTag, z0: S.zS + 1.0, t0: t, t1: t + WW}; S.waves.push(w); S.events.push({type: 'wave', w}); }
    S.nf = t + FBI[L] * (0.75 + R() * 0.5); }
  S.balls = S.balls.filter(b => b.tl > t - 0.6); S.gulls = S.gulls.filter(g => gullZ(g, t) < S.zS + 1.5); S.waves = S.waves.filter(w => waveZ(w, t) > S.bell[1] - 1.5); }
function tick(S, dt){ S.t += dt; const t = S.t;
  S.lanes.forEach((l, j) => { if(l.k !== 'r') return; l.it.forEach((it, k) => { const lead = l.train ? 1.5 : 0.6, x = itemX(S, l, it, t + lead) + l.dir * (l.train ? TRAIN / 2 - 0.6 : 0), ent = -l.dir * (XW + 0.6), key = j + ':' + k;   /* 📯 the crab honks 0.6 s before its cart leaves the shed */
    const was = S.honked[key], inn = l.dir > 0 ? x > ent && x < ent + 0.8 : x < ent && x > ent - 0.8; if(inn && !was){ S.honked[key] = true; S.events.push({type: l.train ? 'whistle' : 'honk', k: j, x: ent}); } else if(!inn && was) S.honked[key] = false; }); });
  spawn(S, t); S.balls.forEach(b => { if(b.tl > t - dt && b.tl <= t) S.events.push({type: 'pop', b}); });
  S.run.forEach((P, i) => { P.slcd = Math.max(0, P.slcd - dt);
    if(P.out) return;
    if(P.st === 'boing' || P.st === 'splash'){ P.stT += dt; if(P.stT >= (P.st === 'boing' ? BONK : SEAL)){ if(P.st === 'splash'){ P.z = P.bank; P.x = D.clamp(P.bx, -XW + 0.4, XW - 0.4); P.lane = laneAt(S, P.z); S.events.push({type: 'seal', i}); } P.st = 'run'; P.inv = 0.6; P.sinv = 0.6; P.plan = {}; } return; }
    if(P.done){ P.vx *= 0.8; P.vz *= 0.8; P.moving = false; return; }
    const r = move(S, P, dt, t); if(!r) return;
    if(r.ev === 'boing'){ P.st = 'boing'; P.stT = 0; P.z = S.lanes[r.j].z0 + 0.3; P.lane = laneAt(S, P.z); P.vx = P.vz = 0; P.jt = -1; P.soak = 0; P.boings++; S.events.push({type: 'boing', i, k: r.j}); }
    else if(r.ev === 'splash') splash(S, i, P, r.j);
    else if(r.ev === 'drop'){ const l = S.lanes[r.j]; P.bank = l.z0 - 0.18; P.bx = P.x; splash(S, i, P, r.j, true); }   /* 🕳️ through an open hatch → 🦭 back on the dock's near edge */
    else if(r.ev === 'soak'){ P.soak = SOAK; P.sinv = SOAK + 0.9; P.vx *= 0.3; P.vz *= 0.3; P.sl = 0; P.soaks++; S.events.push({type: 'soak', i, by: r.by}); }
    else { P.done = true; P.fin = t; S.events.push({type: 'ring', i}); S.events.push({type: 'finish', i}); if(S.humans[i]) S.lastHuman = t; } }); }
function splash(S, i, P, j, hatch){ P.st = 'splash'; P.stT = 0; P.sx = P.x; P.sz = P.z; P.vx = P.vz = 0; P.jt = -1; P.log = -1; P.soak = 0; P.slip = 0; P.hatch = !!hatch; P.splashes++; S.events.push({type: hatch ? 'drop' : 'splash', i, k: j});
  if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } }
/* ---------- 🤖 bots + the careful auto-player: wait at a safe spot (quay · dock · a log), LOOK AHEAD with the real step on a copy of yourself,
   go when the whole run to the next safe spot is clear · 🎈 every tick: will my next 1.3 s get me soaked / bumped? → jump · step aside · step back.
   Bots sometimes start a beat late (REACT), go on a hunch (BOLD) or miss a balloon (DODGE) — that is how they get boinged. ---------- */
const DT = 1 / 60;
function target(S, j){ for(let k = j + 1; k < S.lanes.length; k++) if(S.lanes[k].k !== 'r') return k; return S.lanes.length; }
function logMid(S, j, P, t){ const l = S.lanes[j], it = l.it[P.log]; return it ? itemX(S, l, it, t) : P.x; }
function hold(S, P, t){ if(P.lane >= 0 && S.lanes[P.lane].k === 'w' && P.log >= 0){ const c = logMid(S, P.lane, P, t), l = S.lanes[P.lane], it = l.it[P.log]; if(!it) return [0, 0]; const up = c - l.dir * Math.max(0, it.len / 2 - 0.55); return [D.clamp((up - P.x) * 1.5, -0.7, 0.7), 0]; } return [Math.abs(P.x) > XW - 0.8 ? -Math.sign(P.x) * 0.5 : Math.abs(P.x) > 2.6 ? -Math.sign(P.x) * 0.25 : 0, 0]; }   /* (on a dock: back in from the edge, then stroll toward the middle where every raft has room to carry me) */   /* on a log: walk to its upstream end (more ride before the edge) */
function arrived(S, P, go){ const n = S.lanes.length, L = S.lanes[go]; return go >= n ? P.z <= S.lanes[n - 1].z1 - 0.5 : L.k === 'd' ? P.z <= L.z0 - 0.55 && !hatchNear(S, go, P.x, P.z) : P.lane === go && P.log >= 0 && P.z <= L.z0 - LD * 0.5; }
function hatchNear(S, j, x, z){ for(const h of S.hatch) if(h.j === j && Math.abs(x - h.x) < HXW + 0.35 && Math.abs(z - h.z) < HZW + 0.35) return true; return false; }
/* ↩️ retreat: my raft is about to carry me off the edge and nothing ahead is safe → back to the last safe spot behind me */
function backTo(S, j){ for(let k = j - 1; k >= 0; k--) if(S.lanes[k].k !== 'r') return k; return -1; }
function arrivedBack(S, P, tg){ const L = S.lanes[tg]; return tg < 0 ? P.z >= S.lanes[0].z0 + 0.5 : L.k === 'd' ? P.z >= L.z1 + 0.55 && !hatchNear(S, tg, P.x, P.z) : P.lane === tg && P.log >= 0 && P.z >= L.z1 + LD * 0.5; }
const there = (S, P, ch) => ch.back ? arrivedBack(S, P, ch.go) : arrived(S, P, ch.go);
function lookBack(S, P, mx, spd){ const Q = Object.assign({}, P), tg = backTo(S, P.lane); let t = S.t, settle = -1;
  for(let s = 0; s < 240; s++){ t += DT; if(settle >= 0){ const h = hold(S, Q, t); Q.ix = h[0]; Q.iz = h[1]; } else { Q.ix = mx * spd; Q.iz = spd; }
    const r = move(S, Q, DT, t); if(r) return r.ev === 'ring' ? tg : null;
    if(settle < 0){ if(arrivedBack(S, Q, tg)){ if(tg < 0 || S.lanes[tg].k === 'd') return tg; settle = s; } }
    else if(s - settle >= 45) return Math.abs(Q.x + S.lanes[tg].dir * S.lanes[tg].v * 1.5) < XW - 0.6 ? tg : null; }
  return null; }
function edgeT(S, P){ if(P.lane < 0 || S.lanes[P.lane].k !== 'w' || P.log < 0) return 99; const l = S.lanes[P.lane], d = l.dir * l.v; return Math.min(d ? (XW + 0.3 - P.x * Math.sign(d)) / Math.abs(d) : 99, dipT(l, l.it[P.log], S.t)); }
function dipT(l, it, t){ if(!l.dip || !it || it.sd) return 99; const u = (t + it.ph) % DPER; return u < l.dip ? 0 : DPER - u; }   /* 🐢 seconds until my turtles dive */
function look(S, P, mx, spd, wait){ const Q = Object.assign({}, P), n = S.lanes.length, tg = target(S, P.lane < 0 ? (P.z > 0 ? -1 : n) : P.lane); if(tg > n) return false;
  let t = S.t, settle = -1;
  for(let s = 0; s < 330; s++){ t += DT;
    if(s * DT < wait || settle >= 0){ const h = hold(S, Q, t); Q.ix = h[0]; Q.iz = h[1]; }
    else { Q.ix = mx * spd; Q.iz = -spd; }
    const r = move(S, Q, DT, t); if(r) return r.ev === 'ring'; if(Q.slip > 0 && P.slip <= 0) return false;   /* 🐟 a careful path goes round the fish */
    if(settle < 0){ if(tg >= n){ if(Q.z <= S.lanes[n - 1].z1 - 0.5) return true; }
      else { const L = S.lanes[tg]; if(L.k === 'd' && Q.z <= L.z0 - 0.55 && !hatchNear(S, tg, Q.x, Q.z)) settle = s;
        if(L.k === 'w' && Q.lane === tg && Q.log >= 0 && Q.z <= L.z0 - LD * 0.5){ if(dipT(L, L.it[Q.log], t) < 2.2) return false; settle = s; } } }   /* never hop onto turtles about to dive */
    else if(s - settle >= (S.lanes[tg].k === 'd' ? 30 : 60)) return S.lanes[tg].k === 'd' || Math.abs(Q.x + S.lanes[tg].dir * S.lanes[tg].v * 2.2) < XW - 0.6; }   /* stood there a moment · rode the log 1 s and it won't drop me off the edge too soon */
  return false; }
/* what this runner would do for the next ticks (the plan it already has), with an optional dodge in front: jump now · step (dx, dz) for 0.35 s */
function safe(S, P, ch, spd, dodge){ const Q = Object.assign({}, P), n = S.lanes.length; let t = S.t, go = ch.go;
  if(dodge && dodge.jump){ if(Q.jt >= 0 || Q.soak > 0) return false; Q.jt = 0; }
  for(let s = 0; s < 78; s++){ t += DT;
    if(dodge && dodge.dx != null && s < 21){ Q.ix = dodge.dx; Q.iz = dodge.dz; }
    else if(go != null && t >= (ch.at || 0)){ if(ch.back ? arrivedBack(S, Q, go) : arrived(S, Q, go)) go = null; else { Q.ix = ch.mx * spd; Q.iz = ch.back ? spd : -spd; } if(go == null){ const h = hold(S, Q, t); Q.ix = h[0]; Q.iz = h[1]; } }
    else { const kz = kerbOf(S, Q), h = hold(S, Q, t); if(kz != null && Q.z > kz + 0.05){ Q.ix = 0; Q.iz = -spd * (Q.z > kz + 0.4 ? 1 : 0.5); } else { Q.ix = h[0]; Q.iz = h[1]; } }
    const r = move(S, Q, DT, t); if(r) return r.ev === 'ring'; }
  if(go != null || Q.lane < 0) return true; const lq = S.lanes[Q.lane];
  return lq.k === 'd' || lq.k === 'w' && Math.abs(Q.x + lq.dir * lq.v * 2.2) < XW - 0.6 && dipT(lq, lq.it[Q.log], t) > 1.2; }   /* never end a dodge standing on a cart road, or on a raft about to drift off the edge */
const kerbOf = (S, P) => P.lane < 0 ? (P.z > 0 ? S.lanes[0].z0 + 0.32 : null) : S.lanes[P.lane].k === 'd' ? S.lanes[P.lane].z1 + 0.3 : null;
const DODGES = [{jump: true}, {dx: -1, dz: 0}, {dx: 1, dz: 0}, {dx: 0, dz: 1}, {dx: -0.7, dz: 0.7}, {dx: 0.7, dz: 0.7}, {dx: 0, dz: -1}];
function threat(S, P){ return S.balls.length || S.gulls.length || S.waves.length || P.lane >= 0 && S.lanes[P.lane].k === 'd'; }
function think(S, i, careful, spd){ const P = S.run[i]; if(P.out || P.done || P.st !== 'run') return; const ch = P.plan;
  if(ch.dodge){ if(ch.dodge.n-- > 0){ input(S, i, {mx: ch.dodge.dx, mz: ch.dodge.dz}); return; } ch.dodge = null; if(ch.go != null && !ch.back && !look(S, P, ch.mx, spd, 0)) ch.go = null; }   /* after a dodge the old hop starts from a new spot: still good? */
  plan(S, i, careful, spd);
  if(P.soak > 0 || !threat(S, P)) return;
  if(!careful){ ch.dcd = (ch.dcd || 0) - 1; if(ch.dcd > 0) return; ch.dcd = 6; if(S.R() > DODGE[S.L]) return; }
  if(safe(S, P, ch, spd, null)) return;
  for(const d of DODGES) if(safe(S, P, ch, spd, d)){ if(d.jump) input(S, i, {jump: true}); else { ch.dodge = {dx: d.dx, dz: d.dz, n: 20}; input(S, i, {mx: d.dx, mz: d.dz}); } return; } }
function plan(S, i, careful, spd){ const P = S.run[i], ch = P.plan, n = S.lanes.length;
  if(P.lane < 0 && P.z < 0){ input(S, i, {mx: D.clamp(S.bell[0] - P.x, -1, 1) * spd, mz: -spd}); return; }   /* the pier: run to the 🔔 */
  if(ch.go != null){ if(S.t < ch.at){ const h = hold(S, P, S.t); input(S, i, {mx: h[0], mz: h[1]}); return; }
    if(there(S, P, ch) || (ch.back ? P.lane < ch.go : ch.go < n && P.lane > ch.go)){ ch.go = null; ch.back = false; }   /* arrived (or went past it after a dodge) → hold + think again */
    else { input(S, i, {mx: ch.mx * spd, mz: ch.back ? spd : -spd}); return; } }
  const kerbZ = kerbOf(S, P);   /* walk up to the edge of the quay / dock */
  if(kerbZ != null && P.z > kerbZ + 0.05){ const sl = S.slick.find(q => Math.abs(q.x - P.x) < 0.95 && q.z < P.z + 0.3 && q.z > kerbZ - 0.6), hx = sl ? (P.x >= sl.x ? 1 : -1) : P.lane >= 0 && hatchNear(S, P.lane, P.x, P.z - 0.5) ? (P.x > 0 ? -1 : 1) : 0;   /* 🐟 / 🕳️ walk round them */ input(S, i, {mx: hx * spd, mz: -spd * (P.z > kerbZ + 0.4 ? 1 : 0.5)}); return; }
  const onRoad = P.lane >= 0 && S.lanes[P.lane].k === 'r', h = hold(S, P, S.t); input(S, i, onRoad ? {mx: 0, mz: spd} : {mx: h[0], mz: h[1]});   /* stranded on a road (a dodge, a slide) → back off it unless a go is safe */
  ch.cd = (ch.cd || 0) - 1; if(ch.cd > 0 && !onRoad) return; ch.cd = careful ? 2 : 4;
  ch.wait = (ch.wait || 0) + ch.cd / 60;
  const tg = target(S, P.lane < 0 ? -1 : P.lane);
  for(const mx of [0, -0.35, 0.35, -0.7, 0.7]) if(look(S, P, mx, spd, 0)){ ch.go = tg; ch.back = false; ch.mx = mx; ch.at = S.t + (careful ? 0 : S.R() * REACT[S.L]); ch.wait = 0; if(S.t >= ch.at) input(S, i, {mx: mx * spd, mz: -spd}); return; }
  if(edgeT(S, P) < 1.6) for(const mx of [0, -0.5, 0.5]){ const b = lookBack(S, P, mx, spd); if(b != null){ ch.go = b; ch.back = true; ch.mx = mx; ch.at = S.t; ch.wait = 0; input(S, i, {mx: mx * spd, mz: spd}); return; } }
  if(!careful && ch.wait > 1.2 && S.R() < BOLD[S.L] * 0.15){ ch.go = tg; ch.back = false; ch.mx = 0; ch.at = S.t; ch.wait = 0; } }   /* 🎲 a hunch */
function bot(S, i, dt){ think(S, i, false, BSPD[S.L]); }
function auto(S, i){ think(S, i, true, 1); }
function done(S){ const t = S.t; if(t >= S.cap || S.run.every(P => P.done || P.out)) return true;
  const hs = S.run.filter((P, i) => S.humans[i]); return hs.length > 0 && hs.every(P => P.done || P.out) && t >= Math.max(...hs.map(P => P.fin || P.outT || 0)) + 6; }
function result(S){ const idx = S.run.map((_, i) => i), fin = idx.filter(i => S.run[i].done).sort((a, b) => S.run[a].fin - S.run[b].fin), on = idx.filter(i => !S.run[i].done && !S.run[i].out).sort((a, b) => S.run[a].z - S.run[b].z),
    out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  return {places: fin.map(i => [i]).concat(on.map(i => [i]), out.map(i => [i])), falls: S.run.map(P => P.splashes + P.boings), perfect: S.run.map(P => P.done && !P.splashes && !P.boings)}; }
D.station('road', {LD, XW, LOOP, CART, JT, SEAL, BONK, SOAK, FT, GV, WVV, GW, WW, LANES, setup, input, tick, move, bot, auto, done, result, itemX, laneAt, onLog, cartHit, wrapX, hatchLvl, hatchOpenAt, gullZ, waveZ, dipLvl, wobLvl, TRAIN, TELL});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
