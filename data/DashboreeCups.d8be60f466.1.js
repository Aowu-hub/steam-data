
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const SP = 2.3, CZ = 3.4, RZ = 1.5, LINE = -2.4, XW = 7.2, ZMIN = -5.4, SPEED = 4.6, JT = 0.55, RR = 0.95;
const CUPS = [3, 3, 4, 4, 5, 6], ROUNDS = [3, 3, 4, 4, 4, 5], CH = [6.5, 6, 5.5, 5, 4.6, 4.2], SW = [0.95, 0.82, 0.68, 0.58, 0.48, 0.38], NSW = [3, 3, 4, 5, 5, 6],
  FAKE = [0, 0, 0, 0.22, 0.25, 0.3], KNOW = [0.62, 0.68, 0.74, 0.8, 0.84, 0.88], BONUS = [5, 3, 2, 1, 1];
const ITEMS = ['apple', 'fish', 'star'], SURPRISE = ['bubble', 'chicken', 'confetti'];
const slotX = (s, n) => (s - (n - 1) / 2) * SP;
function setup(c){ const R = D.rng(c.seed), L = c.lvl, n = CUPS[L], NR = ROUNDS[L], ev = [], rounds = [];
  const run = Array.from({length: c.n}, (_, i) => { const hx = (i - (c.n - 1) / 2) * 1.5;
    return {x: hx, z: LINE - 0.6, hx, ix: 0, iz: 0, jt: -1, sl: 0, slcd: 0, yaw: 0, moving: false, ring: -1, ringT: 0, pick: -1, score: 0, right: 0, wrong: 0, out: false, outT: null, sur: null, surT: -9, rightT: -9, plan: null, think: 0, tx: null, tz: null}; });
  let t = 0.8;
  for(let r = 0; r < NR; r++){ const twist = r >= 2, items = Array(n).fill(null), cups = D.shuffle([...Array(n).keys()], R); let target;
    if(twist){ const its = D.shuffle(ITEMS, R); for(let k = 0; k < 3; k++) items[cups[k]] = its[k]; target = its[Math.floor(R() * 3)]; }
    else { for(let k = 0; k < (L === 4 ? 2 : 1); k++) items[cups[k]] = 'ball'; target = 'ball'; }
    const show = t, drop = show + (twist ? 2.4 : 1.7), sh = drop + 0.55, sw = SW[L] * (1 - 0.07 * r), k = NSW[L] + r, steps = [];
    let slots = [...Array(n).keys()];   /* slots[s] = the cup standing in slot s */
    for(let j = 0; j < k; j++){ const a = Math.floor(R() * n); let b = Math.floor(R() * (n - 1)); if(b >= a) b++; const fake = j > 0 && R() < FAKE[L];
      steps.push({a, b, fake, t0: sh + j * sw, d: sw, before: slots.slice()}); if(!fake){ slots = slots.slice(); [slots[a], slots[b]] = [slots[b], slots[a]]; } }
    const ask = sh + k * sw + 0.3, ch = ask + 0.8, lock = ch + CH[L], back = lock + 2.4, end = back + 1.1;
    const ans = slots.map((cup, s) => items[cup] === target ? s : -1).filter(s => s >= 0);
    rounds.push({r, twist, items, target, show, drop, sh, steps, final: slots, ask, ch, lock, back, end, ans});
    ev.push({t: show, type: 'show', r}, {t: drop, type: 'drop', r}); steps.forEach((st, j) => ev.push({t: st.t0, type: 'swap', r, j, fake: st.fake}));
    ev.push({t: ask, type: 'ask', r, target}, {t: ch, type: 'choose', r}, {t: lock - 3, type: 'count', r, n: 3}, {t: lock - 2, type: 'count', r, n: 2}, {t: lock - 1, type: 'count', r, n: 1}, {t: lock, type: 'lock', r}, {t: back, type: 'back', r});
    t = end; }
  ev.sort((a, b) => a.t - b.t);
  return {t: 0, L, R, n, NR, SP, CZ, RZ, LINE, rounds, ev, ei: 0, rk: 0, cap: t + 0.3, run, isl: c.isl, events: [], hard: L === 5, humans: c.bots.map(b => !b)}; }
function phase(S){ const Q = S.rounds[S.rk], t = S.t; if(!Q) return 'end'; if(t < Q.show) return 'wait'; if(t < Q.sh) return 'show'; if(t < Q.ask) return 'shuffle'; if(t < Q.ch) return 'ask'; if(t < Q.lock) return 'choose'; if(t < Q.back) return 'reveal'; return 'back'; }
/* where every cup stands at time t (x, z; a swap = two cups trade places on an arc · a fake-out = they start and go back) */
function cupXZ(S, Q, t){ const n = S.n, out = []; let base = null, mv = null, u = 0;
  for(let j = Q.steps.length - 1; j >= 0; j--){ const st = Q.steps[j]; if(t >= st.t0){ if(t < st.t0 + st.d){ base = st.before; mv = st; u = (t - st.t0) / st.d; } else base = j + 1 < Q.steps.length ? Q.steps[j + 1].before : Q.final; break; } }
  if(!base) base = Q.steps.length ? Q.steps[0].before : Q.final;
  base.forEach((cup, s) => { out[cup] = {x: slotX(s, n), z: CZ}; });
  if(mv){ const e = mv.fake ? 0.42 * Math.sin(u * Math.PI) : u * u * (3 - 2 * u), ca = mv.before[mv.a], cb = mv.before[mv.b], xa = slotX(mv.a, n), xb = slotX(mv.b, n), arc = Math.sin(u * Math.PI) * (mv.fake ? 0.55 : 1.1);
    out[ca] = {x: xa + (xb - xa) * e, z: CZ - arc}; out[cb] = {x: xb + (xa - xb) * e, z: CZ + arc}; }
  return out; }
function lift(Q, t){ const up = (a, b) => t < a ? 0 : t < b ? (t - a) / (b - a) : 1, H = 2.3;
  if(t < Q.drop) return up(Q.show, Q.show + 0.35) * H;
  if(t < Q.drop + 0.45) return (1 - (t - Q.drop) / 0.45) * H;
  if(t >= Q.lock && t < Q.back + 0.2) return up(Q.lock + 0.3, Q.lock + 0.7) * H;   /* ✨ a beat of suspense, then up */
  if(t >= Q.back + 0.2 && t < Q.back + 0.7) return (1 - (t - Q.back - 0.2) / 0.5) * H;
  return 0; }
function ringOf(S, x, z){ if(Math.abs(z - RZ) > RR) return -1; for(let s = 0; s < S.n; s++) if(Math.hypot(x - slotX(s, S.n), z - RZ) < RR) return s; return -1; }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.sl <= 0){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.jt < 0){ P.sl = 0.4; P.slcd = 0.95; S.events.push({type: 'slide', i}); } }
function judge(S, Q){ const right = [];
  S.run.forEach((P, i) => { if(P.out) return; const s = ringOf(S, P.x, P.z); P.pick = s;
    if(s >= 0 && Q.ans.includes(s)) right.push(i);
    else { P.wrong++; P.sur = SURPRISE[Math.floor(S.R() * 3)]; P.surT = S.t; S.events.push({type: 'wrong', i, r: Q.r, s, kind: P.sur});
      if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } } });
  right.sort((a, b) => S.run[a].ringT - S.run[b].ringT || a - b).filter(i => !S.run[i].ghost).concat(right.filter(i => S.run[i].ghost)).forEach((i, k) => { if(S.run[i].ghost) k = 99;   /* 👻 a ghost never takes a speed bonus */ const P = S.run[i]; P.right++; P.score += 10 + (BONUS[k] || 0); P.rightT = S.t; S.events.push({type: 'right', i, r: Q.r, rank: k}); });
  S.events.push({type: 'reveal', r: Q.r, ans: Q.ans.slice()}); }
function tick(S, dt){ S.t += dt; const t = S.t;
  while(S.ei < S.ev.length && S.ev[S.ei].t <= t){ const e = S.ev[S.ei++]; S.events.push(Object.assign({}, e));
    if(e.type === 'lock') judge(S, S.rounds[e.r]); if(e.type === 'choose') S.run.forEach(P => { P.plan = null; P.ring = -1; }); }
  const Q = S.rounds[S.rk]; if(Q && t >= Q.end) S.rk++;
  const ph = phase(S);
  S.run.forEach(P => { P.slcd = Math.max(0, P.slcd - dt); if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    let mx = P.ix, mz = P.iz, sp = SPEED;
    const home = ph === 'back' || ph === 'end' || (ph !== 'choose' && ph !== 'reveal' && P.z > LINE + 0.05);   /* 🚶 after the reveal everyone walks back behind the line */
    if(P.out || ph === 'reveal' || (P.surT > 0 && t - P.surT < 2.1)){ mx = mz = 0; }
    else if(home){ const dx = P.hx - P.x, dz = (LINE - 0.6) - P.z, L = Math.hypot(dx, dz); if(L > 0.08){ mx = dx / L * Math.min(1, L * 3); mz = dz / L * Math.min(1, L * 3); sp = SPEED * 1.45; } else mx = mz = 0; }
    const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    if(P.sl > 0){ P.sl -= dt; if(!home && !P.out && ph !== 'reveal'){ mx = Math.sin(P.yaw); mz = Math.cos(P.yaw); sp = SPEED * 1.8; } }
    P.moving = Math.hypot(mx, mz) > 0.08; if(P.moving) P.yaw = Math.atan2(mx, mz);
    const zmax = ph === 'choose' ? RZ + 0.45 : ph === 'reveal' ? Math.max(LINE, P.z) : home ? 9 : LINE;   /* 🐞 db-sol1: the reveal used to snap everyone from the rings back onto the line in one tick (zmax = LINE) — now they stand still on their ring while the cups lift, then walk back */
    P.x = D.clamp(P.x + mx * sp * dt, -XW, XW); P.z = D.clamp(P.z + mz * sp * dt, ZMIN, Math.max(zmax, home ? P.z : zmax));
    if(ph === 'choose' && !P.out){ const r = ringOf(S, P.x, P.z); if(r !== P.ring){ P.ring = r; P.ringT = t; } } }); }
/* 🤖 bot: follows the ball with a "lose track" chance by level · sometimes wobbles between two cups and switches at the last second */
function steer(S, i, f){ const P = S.run[i]; if(P.tx == null) return input(S, i, {mx: 0, mz: 0}); const dx = P.tx - P.x, dz = P.tz - P.z, L = Math.hypot(dx, dz);
  if(L < 0.08) return input(S, i, {mx: 0, mz: 0}); input(S, i, {mx: dx / L * Math.min(f, L * 2), mz: dz / L * Math.min(f, L * 2)}); }
function bot(S, i, dt){ const P = S.run[i], B = D.LEVELS[S.L].bot, ph = phase(S), Q = S.rounds[S.rk]; if(P.out) return;
  if(ph !== 'choose'){ P.think -= dt; if(P.think <= 0){ P.think = 1 + S.R() * 2; P.tx = P.hx + (S.R() - 0.5) * 1.2; P.tz = LINE - 0.5 - S.R() * 1.4; } steer(S, i, 0.4); return; }
  if(!P.plan){ const swaps = Q.steps.reduce((a, s) => a + (s.fake ? 0.5 : 1), 0), all = [...Array(S.n).keys()], wrong = all.filter(s => !Q.ans.includes(s));
    const pk = D.clamp(KNOW[S.L] - 0.025 * swaps - (Q.twist ? 0.08 : 0) + (S.L === 0 ? 0.15 : 0), 0.3, 0.95), knows = S.R() < pk;
    const good = Q.ans.slice().sort((a, b) => Math.abs(slotX(a, S.n) - P.x) - Math.abs(slotX(b, S.n) - P.x))[0], fin = knows || !wrong.length ? good : wrong[Math.floor(S.R() * wrong.length)];
    const wob = S.R() < 0.3, others = all.filter(s => s !== fin), first = wob ? others[Math.floor(S.R() * others.length)] : fin;
    P.plan = {go: S.t + B.react + S.R() * 0.8, first, fin, sw: wob ? Q.lock - 1.0 - S.R() * 1.3 : 0, ox: ((i % 3) - 1) * 0.3, oz: i % 2 ? 0.2 : -0.2, f: 0.82 + S.R() * 0.18}; }
  const pl = P.plan; if(S.t < pl.go) return input(S, i, {mx: 0, mz: 0});
  const s = pl.sw && S.t >= pl.sw ? pl.fin : pl.first; P.tx = slotX(s, S.n) + pl.ox; P.tz = RZ + pl.oz; steer(S, i, pl.f); }
/* 🧪 careful auto-player: straight to the nearest right ring the moment you may run */
function auto(S, i){ const P = S.run[i], ph = phase(S), Q = S.rounds[S.rk]; if(P.out) return;
  if(ph !== 'choose'){ P.tx = null; return input(S, i, {mx: 0, mz: 0}); }
  const s = Q.ans.slice().sort((a, b) => Math.abs(slotX(a, S.n) - P.x) - Math.abs(slotX(b, S.n) - P.x))[0]; P.tx = slotX(s, S.n); P.tz = RZ; steer(S, i, 1); }
function done(S){ return S.t >= S.cap || S.run.every(P => P.out); }
function result(S){ const idx = S.run.map((_, i) => i).sort((a, b) => (S.run[a].out - S.run[b].out) || S.run[b].score - S.run[a].score || a - b), places = [];
  idx.forEach(i => { const g = places[places.length - 1], P = S.run[i]; if(g && S.run[g[0]].score === P.score && S.run[g[0]].out === P.out) g.push(i); else places.push([i]); });
  return {places, falls: S.run.map(P => P.wrong), perfect: S.run.map(P => !P.out && P.wrong === 0)}; }
D.station('cups', {solidR: 0.3, CUPS, ROUNDS, CH, SW, ITEMS, SP, CZ, RZ, LINE, RR, setup, input, tick, bot, auto, done, result, phase, cupXZ, lift, ringOf, slotX});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🎩 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.cups = (function(){
'use strict';
const AX = 1, TRAPS = 8;
const STYLE = {candy: 'gum', ship: 'barrel', lantern: 'hat', sky: 'cloud'};
/* one cup shape per island (origin = its rim on the floor, 2.1 m tall, closed so the item hides inside) */
function cupGeo(P, G, M, T, st){ return P.geoOf(b => {
  if(st === 'gum'){ b.add(new T.SphereGeometry(0.95, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#FF7EB6', M(0, 0, 0, 0, 0, 0, 1, 2.1, 1)); b.add(G.cyl8, '#FF5DA2', M(0, 0.06, 0, 0, 0, 0, 1.92, 0.12, 1.92));
    for(let k = 0; k < 9; k++){ const a = k * 2.4, y = 0.4 + (k % 4) * 0.4, r = 0.95 * Math.sqrt(Math.max(0.05, 1 - Math.pow(y / 2.1, 2))); b.add(G.ico0, ['#FFFFFF', '#FFE45C', '#8FD0FF'][k % 3], M(Math.cos(a) * r, y, Math.sin(a) * r, 0, 0, 0, 0.16)); } }
  else if(st === 'barrel'){ b.add(new T.CylinderGeometry(0.78, 0.86, 2.0, 14), '#A86B3C', M(0, 1.0, 0)); for(const y of [0.25, 1.0, 1.75]) b.add(new T.CylinderGeometry(0.84, 0.88, 0.12, 14), '#4C5566', M(0, y, 0));
    for(let k = 0; k < 7; k++){ const a = k / 7 * Math.PI * 2; b.add(G.box, '#8A5530', M(Math.cos(a) * 0.82, 1.0, Math.sin(a) * 0.82, 0, -a, 0, 0.03, 1.9, 0.12)); } b.add(G.cyl8, '#C9925A', M(0, 2.0, 0, 0, 0, 0, 1.5, 0.06, 1.5)); }
  else if(st === 'hat'){ b.add(new T.CylinderGeometry(0.62, 0.66, 1.9, 14), '#2B2F4A', M(0, 1.05, 0)); b.add(new T.CylinderGeometry(1.05, 1.05, 0.12, 16), '#2B2F4A', M(0, 0.06, 0));
    b.add(new T.CylinderGeometry(0.665, 0.67, 0.26, 14), '#7B5FE0', M(0, 0.4, 0)); for(let k = 0; k < 5; k++){ const a = k * 1.25; b.add(G.oct, '#FFE45C', M(Math.cos(a) * 0.64, 1.2 + (k % 2) * 0.4, Math.sin(a) * 0.64, 0, a, 0.6, 0.16)); } }
  else if(st === 'cloud'){ [[0, 0.55, 0, 1.0], [0.5, 0.45, 0.25, 0.75], [-0.5, 0.45, -0.2, 0.78], [0.25, 1.15, -0.25, 0.72], [-0.25, 1.2, 0.3, 0.7], [0, 1.7, 0, 0.6], [0.45, 0.4, -0.45, 0.6], [-0.4, 0.4, 0.45, 0.62]].forEach(([x, y, z, s], k) =>
      b.add(G.ico1, k % 2 ? '#FFFFFF' : '#EEF5FF', M(x, y, z, 0, 0, 0, s * 1.4))); b.add(G.cyl8, '#DCE9FF', M(0, 0.05, 0, 0, 0, 0, 1.7, 0.1, 1.7)); }
  else { for(let k = 0; k < 5; k++){ const y0 = k * 0.4, r0 = 0.92 - k * 0.07, r1 = 0.92 - (k + 1) * 0.07; b.add(new T.CylinderGeometry(r1, r0, 0.4, 16), k % 2 ? '#FFFFFF' : '#FF4D6D', M(0, y0 + 0.2, 0)); }
    b.add(new T.CylinderGeometry(0.97, 0.97, 0.1, 16), '#FFC93C', M(0, 0.05, 0)); b.add(G.ico1, '#FFC93C', M(0, 2.12, 0, 0, 0, 0, 0.36)); } }); }
const ITEM = {ball: '#FFFFFF', coin: '#FFD23F', pearl: '#F4F0FF'};
function itemGeo(P, G, M, T, kind, isl){
  if(kind === 'apple') return P.geoOf(b => { b.add(G.ico1, '#FF4D4D', M(0, 0.4, 0, 0, 0, 0, 0.72, 0.66, 0.72)); b.add(G.cyl6, '#6B4A2E', M(0, 0.8, 0, 0, 0, 0.2, 0.06, 0.2, 0.06)); b.add(G.cone4, '#4CC25C', M(0.12, 0.84, 0, 0, 0, -0.9, 0.14, 0.28, 0.07)); });
  if(kind === 'fish') return P.geoOf(b => { b.add(G.ico1, '#39C6E8', M(0, 0.42, 0, 0, 0, 0, 0.9, 0.5, 0.36)); b.add(G.cone4, '#2EA3C9', M(0.55, 0.42, 0, 0, 0, Math.PI / 2, 0.36, 0.3, 0.1)); b.add(G.ico1, '#1E2236', M(-0.26, 0.5, -0.15, 0, 0, 0, 0.08)); });
  if(kind === 'star') return P.geoOf(b => { for(let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; b.add(G.cone4, '#FFD23F', M(Math.sin(a) * 0.2, 0.45 + Math.cos(a) * 0.2, 0, 0, 0, -a, 0.2, 0.36, 0.12)); } b.add(G.ico1, '#FFE45C', M(0, 0.45, 0, 0, 0, 0, 0.32, 0.32, 0.18)); });
  const c = isl === 'ship' ? ITEM.coin : isl === 'lantern' ? ITEM.pearl : ITEM.ball;   /* 🏴‍☠️ a gold coin · 🌙 a glowing pearl · else a ⚪ ball */
  if(isl === 'ship') return P.geoOf(b => { b.add(G.cyl8, c, M(0, 0.3, 0, Math.PI / 2, 0, 0, 0.62, 0.1, 0.62)); b.add(G.cyl8, '#E8B320', M(0, 0.3, -0.06, Math.PI / 2, 0, 0, 0.42, 0.02, 0.42)); });
  return P.geoOf(b => { b.add(G.ico1, c, M(0, 0.36, 0, 0, 0, 0, 0.7)); b.add(G.ico0, '#FFFFFF', M(-0.12, 0.5, -0.2, 0, 0, 0, 0.14)); }); }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); root.position.set(AX, 0, 0); I.root.add(root);
  const n = S.n, st = STYLE[S.isl] || 'party', half = (n - 1) / 2 * S.SP + 1.6, CZ = S.CZ;
  /* 🎪 the stage: a round show floor, a start line, a curtain + 🐙's box behind the cups (ONE merged mesh)
     🎨 db-sc1 Soft Cel+ (FB179673753351434 #5): 🐙 Wobbles' MAGIC SHOW, built like a real little theatre — 🪵 honey plank stage on a gold step · 💜 velvet half-moon under the cups
     (gold stars, a ☀️ spotlight pool at every slot) · 💡 footlights round the front edge · 🎭 round curtain folds + a scalloped valance with gold fringe + tied-back side drapes
     · 🔦 two spot lamps on the gold top bar · 🧰 Wobbles' star trunk · 🟥 a red carpet from the start line. ?sc=0 = the old stage */
  const sc = !(window.DB_SC === 0), RX = half + 0.6, RZD = 3.3, CZ0 = CZ - 0.6;
  const PS = sc && P.poolG && P.poolG('db-stage1', {half, slots: n, gap: S.SP}), PC = P.poolG && P.poolG('db-cup1', {look: st});   /* 3d-up1: stage + cups from the 3D pool */
  const stage = P.merge([[P.geoOf(b => { if(PS){
      b.add(G.box, '#D23A4A', M(0, 0.02, (S.LINE + CZ0 - RZD) / 2 + 0.1, 0, 0, 0, 2.2, 0.03, CZ0 - RZD - S.LINE + 0.4)); for(const s of [-1, 1]) b.add(G.box, '#FFC93C', M(s * 1.12, 0.03, (S.LINE + CZ0 - RZD) / 2 + 0.1, 0, 0, 0, 0.08, 0.03, CZ0 - RZD - S.LINE + 0.4));
      for(let x = -half; x <= half + 0.01; x += 0.8) b.add(G.box, Math.round(x / 0.8) % 2 ? '#FF5DA2' : '#FFFFFF', M(x, 0.06, S.LINE, 0, 0, 0, 0.78, 0.04, 0.2)); return; }
      if(!sc){ b.add(G.cyl8, '#F6E7D2', M(0, 0.12, CZ - 0.6, 0, 0, 0, half * 2 + 1.2, 0.24, 6.6)); b.add(G.cyl8, '#FFC93C', M(0, 0.1, CZ - 0.6, 0, 0, 0, half * 2 + 1.6, 0.18, 7.0));
        for(let x = -half; x <= half + 0.01; x += 0.8) b.add(G.box, Math.round(x / 0.8) % 2 ? '#FF5DA2' : '#FFFFFF', M(x, 0.27, S.LINE, 0, 0, 0, 0.78, 0.04, 0.2));
        for(let x = -half - 0.6; x <= half + 0.61; x += 1.2){ b.add(G.box, Math.round(x / 1.2) % 2 ? '#C0392B' : '#E04B3A', M(x, 2.2, CZ + 2.7, 0, 0, 0, 1.25, 4.4, 0.3)); }
        b.add(G.box, '#FFC93C', M(0, 4.5, CZ + 2.6, 0, 0, 0, half * 2 + 2.6, 0.4, 0.5)); for(const s of [-1, 1]) b.add(G.cyl8, '#FFC93C', M(s * (half + 1.2), 2.25, CZ + 2.6, 0, 0, 0, 0.36, 4.5, 0.36));
        b.add(G.box, '#7B5FE0', M(0, 0.45, CZ + 1.95, 0, 0, 0, 2.2, 0.9, 1.2)); for(let k2 = 0; k2 < 5; k2++) b.add(G.oct, '#FFE45C', M(-0.8 + k2 * 0.4, 0.6, CZ + 1.33, 0, 0, 0.6, 0.16)); return; }
      /* 🪵 the stage: gold step + honey planks (seams follow the round edge) */
      b.add(G.cyl8, '#E8A93A', M(0, 0.08, CZ0, 0, 0, 0, RX * 2 + 0.5, 0.16, RZD * 2 + 0.5)); b.add(G.cyl8, '#FFC93C', M(0, 0.17, CZ0, 0, 0, 0, RX * 2 + 0.22, 0.06, RZD * 2 + 0.22));
      b.add(G.cyl8, '#E9B98A', M(0, 0.12, CZ0, 0, 0, 0, RX * 2, 0.24, RZD * 2));
      for(let z = CZ0 - RZD + 0.55; z < CZ0 + RZD - 0.3; z += 0.62){ const w = 2 * RX * Math.sqrt(Math.max(0, 1 - Math.pow((z - CZ0) / RZD, 2))) - 0.5; if(w > 0.6) b.add(G.box, '#D9A472', M(0, 0.245, z, 0, 0, 0, w, 0.012, 0.035)); }
      /* 💜 velvet half-moon under the cups (gold trim · gold stars) + ☀️ a spotlight pool at each cup slot */
      b.add(G.cyl8, '#FFC93C', M(0, 0.25, CZ + 0.35, 0, 0, 0, half * 2 + 0.5, 0.02, 4.1)); b.add(G.cyl8, '#6B3FA0', M(0, 0.262, CZ + 0.35, 0, 0, 0, half * 2 + 0.2, 0.02, 3.8));
      for(let s2 = 0; s2 < n; s2++) b.add(G.cyl8, '#8E63C9', M(S.slotX ? S.slotX(s2, n) : (s2 - (n - 1) / 2) * S.SP, 0.275, CZ, 0, 0, 0, 2.1, 0.012, 2.1));
      for(let k2 = 0; k2 < 14; k2++){ const x = -half + 0.3 + ((k2 * 0.618) % 1) * (half * 2 - 0.6), z = CZ - 1.2 + ((k2 * 0.382 + 0.17) % 1) * 2.9; if(Math.abs(z - CZ) < 1.15 && Array.from({length: n}, (_, s2) => (s2 - (n - 1) / 2) * S.SP).some(cx => Math.abs(cx - x) < 1.15)) continue;
        b.add(G.oct, '#FFD23F', M(x, 0.28, z, 0, k2, 0, 0.2, 0.03, 0.2)); }
      /* 💡 footlights round the front edge (gold cup + warm bulb) */
      for(let a2 = -1.05; a2 <= 1.051; a2 += 0.21){ const x = Math.sin(a2) * (RX - 0.25), z = CZ0 - Math.cos(a2) * (RZD - 0.25); b.add(G.cyl8, '#C98A1E', M(x, 0.27, z, 0, 0, 0, 0.2, 0.06, 0.2)); b.add(G.ico1, '#FFE680', M(x, 0.34, z, 0, 0, 0, 0.17)); }
      /* 🟥 the red carpet from the start line to the stage (gold edges) + the line itself */
      b.add(G.box, '#D23A4A', M(0, 0.02, (S.LINE + CZ0 - RZD) / 2 + 0.1, 0, 0, 0, 2.2, 0.03, CZ0 - RZD - S.LINE + 0.4)); for(const s of [-1, 1]) b.add(G.box, '#FFC93C', M(s * 1.12, 0.03, (S.LINE + CZ0 - RZD) / 2 + 0.1, 0, 0, 0, 0.08, 0.03, CZ0 - RZD - S.LINE + 0.4));
      for(let x = -half; x <= half + 0.01; x += 0.8) b.add(G.box, Math.round(x / 0.8) % 2 ? '#FF5DA2' : '#FFFFFF', M(x, 0.06, S.LINE, 0, 0, 0, 0.78, 0.04, 0.2));
      /* 🎭 the curtain: round folds (two reds) · scalloped valance + gold fringe · tied-back drapes at both sides · gold stars */
      const cw = half + 0.95; for(let x = -cw, q = 0; x <= cw + 0.01; x += 0.56, q++) b.add(G.cyl8, q % 2 ? '#B0283A' : '#D6404E', M(x, 2.2, CZ + 2.72 + (q % 2) * 0.12, 0, 0, 0, 0.62, 4.4, 0.42));
      for(let x = -cw, q = 0; x <= cw + 0.01; x += 0.7, q++){ b.add(G.ico1, '#8E1F35', M(x, 4.12, CZ + 2.36, 0, 0, 0, 0.78, 0.6, 0.3)); b.add(G.ico0, '#FFD23F', M(x, 3.78, CZ + 2.3, 0, 0, 0, 0.12)); }
      b.add(G.box, '#8E1F35', M(0, 4.32, CZ + 2.42, 0, 0, 0, cw * 2 + 0.9, 0.36, 0.3));
      for(const s of [-1, 1]){ b.add(G.cone6, '#C2333F', M(s * (cw - 0.35), 2.05, CZ + 2.3, 0, 0, s * 0.08, 1.2, 4.1, 0.5)); b.add(G.cyl8, '#FFC93C', M(s * (cw - 0.5), 1.55, CZ + 2.25, 0, 0, s * 0.08, 0.62, 0.16, 0.56)); b.add(G.ico1, '#FFC93C', M(s * (cw - 0.12), 1.48, CZ + 2.2, 0, 0, 0, 0.2)); }
      for(let k2 = 0; k2 < 7; k2++) b.add(G.oct, '#FFE45C', M(-cw + 1.0 + k2 * (cw * 2 - 2) / 6, 2.6 + (k2 % 3) * 0.45, CZ + 2.44, 0, 0, 0, 0.2, 0.26, 0.06));
      /* ✨ gold frame: top bar, round columns with ball tops, 🔦 two spot lamps */
      b.add(G.box, '#FFC93C', M(0, 4.6, CZ + 2.6, 0, 0, 0, half * 2 + 2.9, 0.4, 0.5)); for(const s of [-1, 1]){ b.add(G.cyl8, '#FFC93C', M(s * (half + 1.3), 2.3, CZ + 2.6, 0, 0, 0, 0.4, 4.6, 0.4)); b.add(G.cyl8, '#E8A93A', M(s * (half + 1.3), 0.15, CZ + 2.6, 0, 0, 0, 0.62, 0.3, 0.62)); b.add(G.ico1, '#FFD23F', M(s * (half + 1.3), 4.95, CZ + 2.6, 0, 0, 0, 0.42));
        b.add(G.cyl8, '#2B2F4A', M(s * half * 0.55, 4.6, CZ + 2.0, 0.75, 0, 0, 0.42, 0.62, 0.42)); b.add(G.cyl8, '#FFF2B3', M(s * half * 0.55, 4.38, CZ + 1.78, 0.75, 0, 0, 0.34, 0.06, 0.34)); }
      /* 🧰 Wobbles' magic trunk (gold corners + a star) */
      b.add(G.box, '#7B5FE0', M(0, 0.55, CZ + 1.95, 0, 0, 0, 2.2, 0.6, 1.2)); b.add(G.box, '#5B3FC0', M(0, 0.86, CZ + 1.95, 0, 0, 0, 2.3, 0.08, 1.3));
      for(const sx of [-1, 1]) for(const sz of [-1, 1]) b.add(G.box, '#FFC93C', M(sx * 1.05, 0.55, CZ + 1.95 + sz * 0.55, 0, 0, 0, 0.14, 0.64, 0.14)); b.add(G.oct, '#FFE45C', M(0, 0.56, CZ + 1.34, 0, 0, 0, 0.34, 0.36, 0.08));
     }), at(0, 0, 0)],
    [P.flagG('#FF5DA2'), at(-half - 1.4, 0.2, S.LINE)], [P.flagG('#39C6E8'), at(half + 1.4, 0.2, S.LINE)]].concat(PS ? [[PS, at(0, 0, CZ)]] : []));
  root.add(stage);
  const octo = P.octo(); octo.position.set(0, 0.9, CZ + 1.95); octo.scale.setScalar(0.85); root.add(octo);
  const cups = K.instanced(PC || cupGeo(P, G, M, T, st), K.TOON, n + TRAPS); root.add(cups);
  const items = {}; ['ball', 'apple', 'fish', 'star'].forEach(kd => { items[kd] = K.instanced((P.poolG && P.poolG('db-prize1', {kind: kd !== 'ball' ? kd : S.isl === 'ship' ? 'coin' : S.isl === 'lantern' ? 'pearl' : 'ball'})) || itemGeo(P, G, M, T, kd, S.isl), K.TOON, 2); root.add(items[kd]); });
  const rings = P.rings(n + 2, {mark: 'petals'}); root.add(rings.mesh);
  /* ✏️ db-r1d1 the cup in front of YOUR ring wears the thicker selection line (colour = K.selFor the cream stage + sand) */
  const sel = P.selLayer ? P.selLayer(cups.geometry, 1) : null; if(sel){ root.add(sel.mesh); sel.put(0, mat(T, 0, -40, 0, 0, 1)); sel.done(1); }   /* db-r1d1b: the kit's select line (K.OUT_S) */
  const fx = P.fx(260); root.add(fx.mesh);
  /* 🔥 warm: every layer drawn once before the first show (K.warm sees them all) */
  [cups, ...Object.values(items)].forEach(im => { im.setMatrixAt(0, mat(T, 0, -40, 0, 0, 1)); K.setCount(im, 1); im.instanceMatrix.needsUpdate = true; });
  return {k, root, stage, octo, cups, items, rings, fx, sel, S, popped: {}}; }
const P0ink = C => !!(C.P && C.P.ink && C.P.ink.kit);
let _M = null, _q, _v, _s, _e;
function mat(T, x, y, z, ry, s, sy){ if(!_M){ _M = new T.Matrix4(); _q = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _e = new T.Euler(); }
  _q.setFromEuler(_e.set(0, ry || 0, 0)); return _M.compose(_v.set(x, y, z), _q, _s.set(s, sy == null ? s : sy, s)); }
const SUR = {bubble: ['#BDEBFF', '#FFFFFF', '#9FD3F5'], chicken: ['#FFFFFF', '#FFE45C', '#FF8A3D'], confetti: ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0']};
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, D = window.DBE, E = D.ST.cups, Q = S.rounds[Math.min(S.rk, S.NR - 1)], ph = E.phase(S), now = S.t;
  const pos = E.cupXZ(S, Q, now), up = E.lift(Q, now), n = S.n; let nc = 0, nr = 0; const cnt = {ball: 0, apple: 0, fish: 0, star: 0};
  for(let c = 0; c < n; c++){ const p = pos[c], wob = ph === 'shuffle' ? Math.sin(now * 18 + c) * 0.04 : 0;
    V.cups.setMatrixAt(nc++, mat(T, p.x, 0.28 + up, p.z, wob + (ph === 'shuffle' ? Math.sin(now * 3 + c) * 0.25 : 0), 1, 1 - (up > 0 && up < 2.2 ? 0 : 0)));
    const it = Q.items[c]; if(it){ const m = V.items[it], hop = up > 1.2 ? Math.abs(Math.sin(now * 6 + c)) * 0.25 : 0; m.setMatrixAt(cnt[it]++, mat(T, p.x, 0.28 + hop, p.z, now * (it === 'star' ? 2 : 0.5), 1)); }
    /* 🌱 the target's cup glows while it moves (a gold ring follows it) */
    if(S.L === 0 && it === Q.target && (ph === 'shuffle' || ph === 'ask')) V.rings.put(nr++, p.x, 0.3, p.z, 1.15 + 0.08 * Math.sin(now * 8), '#FFE45C'); }
  /* 💫 a little cup drops over every wrong runner for 2 s, then lifts (the surprise pops) */
  S.run.forEach((P, i) => { const a = now - P.surT; if(P.surT > 0 && a >= 0 && a < 2.4 && nc < n + 8){ const y = a < 0.35 ? 2.6 * (1 - a / 0.35) : a < 1.9 ? 0 : (a - 1.9) * 6;
      V.cups.setMatrixAt(nc++, mat(T, P.x, 0.28 + y, P.z, 0, 0.72));
      const key = i + ':' + P.surT.toFixed(2); if(a >= 1.9 && !V.popped[key]){ V.popped[key] = 1; V.fx.burst(P.x, 1.0, P.z, SUR[P.sur] || SUR.confetti, P.sur === 'bubble' ? 10 : 16, {up: P.sur === 'bubble' ? 1.2 : 3, spread: 1.1, life: P.sur === 'bubble' ? 1.4 : 0.9, size: P.sur === 'bubble' ? 0.2 : 0.1, g: P.sur === 'bubble' ? -0.6 : 6, puff: P.sur === 'bubble'}); } } });
  K.setCount(V.cups, nc); V.cups.instanceMatrix.needsUpdate = true;
  Object.keys(cnt).forEach(k2 => { K.setCount(V.items[k2], cnt[k2]); V.items[k2].instanceMatrix.needsUpdate = true; });
  /* ⭕ the rings in front of the cups: white while you choose (gold = yours) · green = right · red = a wrong pick */
  if(ph === 'choose' || ph === 'reveal' || ph === 'ask'){ const mine = S.run[me] ? E.ringOf(S, S.run[me].x, S.run[me].z) : -1, rev = ph === 'reveal' && now > Q.lock + 0.6;
    for(let s = 0; s < n; s++){ const pulse = ph === 'choose' ? 0.86 + 0.06 * Math.sin(now * 6 + s) : 0.9; let col = s === mine ? '#FFC93C' : '#FFFFFF';
      if(rev) col = Q.ans.includes(s) ? '#4CD964' : S.run.some(P => P.pick === s) ? '#FF4D4D' : '#C9D3E0';
      V.rings.put(nr++, E.slotX(s, n), 0.31, S.RZ, pulse, col); } }
  V.rings.done(nr);
  if(V.sel){ const mine = ph === 'choose' && S.run[me] && !S.run[me].out ? E.ringOf(S, S.run[me].x, S.run[me].z) : -1; let ns = 0;
    if(mine >= 0){ const sx = E.slotX(mine, n); let c = 0; for(let q = 1; q < n; q++) if(Math.abs(pos[q].x - sx) < Math.abs(pos[c].x - sx)) c = q; V.sel.put(ns++, mat(T, pos[c].x, 0.28 + up, pos[c].z, 0, 1)); }
    V.sel.done(ns); if(ns && P0ink(C)) C.P.ink.color(window.DB_SC === 0 ? ['#F6E7D2', '#E9C98F', '#FFC93C'] : ['#E9B98A', '#6B3FA0', '#8E63C9', '#FFC93C', '#F6DFAA']); }
  /* 🐙 Wobbles: bobs · shimmies while he shuffles · jumps for the reveal */
  const o = V.octo, sh = ph === 'shuffle'; o.position.y = 0.9 + Math.abs(Math.sin(now * (sh ? 9 : 2))) * (sh ? 0.12 : 0.06) + (ph === 'reveal' && now - Q.lock < 0.8 ? Math.sin((now - Q.lock) / 0.8 * Math.PI) * 0.5 : 0);
  o.rotation.z = sh ? Math.sin(now * 12) * 0.08 : Math.sin(now * 1.5) * 0.03; o.rotation.y = sh ? Math.sin(now * 5) * 0.25 : 0;
  V.fx.tick(dt); }
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.cups, ph = E.phase(S), o = {x: AX + P.x, y: 0.33, z: P.z, yaw: P.moving ? P.yaw : 0, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  if(P.jt >= 0){ const u = P.jt / 0.55; o.air = u; o.y += Math.sin(u * Math.PI) * 0.45; }
  if(P.sl > 0){ o.pose = 'sit'; o.lie = 0.6; }
  const a = S.t - P.surT; if(P.surT > 0 && a >= 0 && a < 2.4){ o.pose = 'idle'; o.sq = a < 1.9 ? 0.9 : 1; if(a >= 1.9) o.emo = {bubble: '🫧', chicken: '🐔', confetti: '🎊'}[P.sur]; o.shake = a > 0.35 && a < 1.9 ? 0.4 : 0; }
  const b = S.t - P.rightT; if(P.rightT > 0 && b >= 0.6 && b < 2.0){ o.pose = 'jump'; o.y += Math.abs(Math.sin((b - 0.6) * 6)) * 0.4; o.emo = '🎉'; }
  if(ph === 'choose' && !P.moving && P.ring >= 0) o.pose = 'idle';   /* 🙆 settle on your ring (arms crossed) */
  if(P.out){ o.pose = 'sit'; o.emo = '😵'; }
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, E = window.DBE.ST.cups, Q = S.rounds[e.r != null ? e.r : Math.min(S.rk, S.NR - 1)];
  if(e.type === 'show') fx.burst(0, 3.4, S.CZ + 1.6, ['#FFE45C', '#FFFFFF', '#C9B8FF'], 14, {up: 2.4, spread: 1.6, life: 0.9, size: 0.09, g: 2});
  if(e.type === 'swap' && Q){ const st = Q.steps[e.j]; if(st) fx.burst((E.slotX(st.a, S.n) + E.slotX(st.b, S.n)) / 2, 0.4, S.CZ, ['#FFFFFF', '#EDE6FF'], 5, {up: 0.8, spread: 1.2, life: 0.5, size: 0.12, g: 0, puff: true}); }
  if(e.type === 'reveal') e.ans.forEach(s => fx.burst(E.slotX(s, S.n), 1.4, S.CZ, ['#FFE45C', '#FFFFFF', '#7BE05A'], 16, {up: 3, spread: 1.2, life: 1, size: 0.1, g: 3}));
  if(e.type === 'right'){ const P = S.run[e.i]; fx.burst(P.x, 1.6, P.z, ['#FF5DA2', '#39C6E8', '#FFC93C', '#7B5FE0'], 12, {up: 3, spread: 1, life: 1, size: 0.09, g: 5}); } }
function trapFx(){}
/* 🎥 behind-high, the whole row of cups in view (wider rows + upright phones pull back) · the camera dips low for the reveal */
function cam(V, S, me, aspect, t){ const P = S.run[me], E = window.DBE.ST.cups, ph = E.phase(S), Q = S.rounds[Math.min(S.rk, S.NR - 1)], w = 1 + (S.n - 3) * 0.1, up = (aspect < 0.6 ? 2.05 : aspect < 0.8 ? 1.6 : 1) * w;
  const rev = ph === 'reveal' && S.t > Q.lock + 0.2 ? Math.min(1, (S.t - Q.lock - 0.2) / 0.6) : 0, lx = P.x * 0.25;
  return {pos: [AX + lx, (7.6 - rev * 3.2) * up, S.LINE - 6.6 * up + rev * 2.2], look: [AX + lx, 0.9 + rev * 0.4, S.RZ + 0.6], fov: aspect < 0.8 ? 62 : 50}; }
function start(S, i){ const P = S.run[i]; return [AX + P.hx, 0.33, S.LINE - 0.6]; }
function exit(S){ return [AX + 3.5, 0.33, S.LINE - 2.2]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX};
})();
if(window.GameParts) GameParts.loaded('DashboreeCups', 'db-r0b2');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
