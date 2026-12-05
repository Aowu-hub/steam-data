
// ENGINE START
(function(root){
'use strict';
const D = root.DBE; if(!D) return;
const NS = [3, 3, 4, 4, 5, 5], B = 1.2, BASE = 1.5, NETY = 0.55, SPEED = 4.3, JT = 0.5, TIP = 1.0, REST = 1.3, FT = 2.4, CLIMB = 1.4, START = 2.4,
  DROPS = [5, 5, 6, 6, 7, 8], W0 = [5.4, 4.8, 4.3, 3.8, 3.4, 3.0], WMIN = [3.6, 3.2, 2.8, 2.5, 2.2, 2.0], SHRINK = 0.92;
const SIDES = {E: [1, 0], W: [-1, 0], N: [0, 1], S: [0, -1]}, SK = ['E', 'W', 'N', 'S'];
function geo(n){ const h = n * B / 2; return {n, h, CY: BASE + h, TOPY: BASE + n * B}; }
const cxOf = (S, c) => -S.h + B * (c + 0.5), cellOf = (S, v) => D.clamp(Math.floor((v + S.h) / B), 0, S.n - 1);
/* the top-edge cells of a side (the boxes whose outside face is on that side) */
function edge(S, side){ const n = S.n, o = []; for(let k = 0; k < n; k++){ if(side === 'E') o.push([n - 1, k]); if(side === 'W') o.push([0, k]); if(side === 'N') o.push([k, n - 1]); if(side === 'S') o.push([k, 0]); } return o; }
function setup(c){ const R = D.rng(c.seed), L = c.lvl, n = NS[L], g = geo(n), padX = -g.h - 2.1;
  const run = Array.from({length: c.n}, (_, i) => { const z = c.n > 1 ? (i / (c.n - 1) - 0.5) * Math.min(2 * g.h - 0.8, (c.n - 1) * 1.05) : 0, tz = D.clamp(z, -g.h + 0.35, g.h - 0.35);
    return {x: -g.h + B * 0.5, z: tz, ix: 0, iz: 0, yaw: Math.PI / 2, moving: false, jt: -1, sl: 0, slcd: 0, st: 'climb', ft: -(0.35 + i * 0.14), f0: [padX, z], f1: [-g.h + B * 0.5, tz], fdir: [-1, 0], falls: 0, out: false, outT: null, stays: 0,
      think: 0.3 + i * 0.15, tx: null, tz2: null, seen: 9e9, wrong: false, fix: false}; });
  let dur = START + REST; for(let k = 0; k < DROPS[L]; k++) dur += Math.max(WMIN[L], W0[L] * Math.pow(SHRINK, k)) + TIP + REST;   /* ⏳ the HUD clock (a stretched warning adds its extra) */
  return Object.assign({t: 0, dur, L, R, B, run, ph: 'calm', next: START, dk: 0, drops: DROPS[L], cur: null, tips: [], endT: null, cnt: 0, events: [], hard: L === 5, padX}, g); }
function busyLeft(S, P){ return P.st === 'climb' ? CLIMB - P.ft : P.st === 'fall' ? FT - P.ft : 0; }   /* seconds before it stands on the top again */
function landAt(P){ return P.st === 'run' ? [P.x, P.z] : P.f1; }
/* 🌀 a new drop: pick a side + a box on its top edge that EVERY runner can reach in time (else stretch the warning) */
function newDrop(S){ const R = S.R, L = S.L, t = S.t, k = S.dk, Wl = Math.max(WMIN[L], W0[L] * Math.pow(SHRINK, k));
  const live = S.run.filter(P => !P.out);
  const need = (c, r) => { let m = 0; live.forEach(P => { const a = landAt(P), d = Math.hypot(cxOf(S, c) - a[0], cxOf(S, r) - a[1]); m = Math.max(m, busyLeft(S, P) + d / SPEED * 1.12 + 0.6); }); return m; };
  const cand = []; SK.forEach(side => edge(S, side).forEach(([c, r]) => cand.push({side, c, r, need: need(c, r)})));
  const prev = S.cur ? S.cur.side : null, ok = cand.filter(q => q.need <= Wl && q.side !== prev), pool = ok.length ? ok : cand.filter(q => q.need <= Wl);
  const pick = pool.length ? pool[Math.floor(R() * pool.length)] : cand.slice().sort((a, b) => a.need - b.need)[0];
  const W = Math.max(Wl, pick.need); S.dur += W - Wl;
  S.cur = {k, side: pick.side, c: pick.c, r: pick.r, w0: t, W, tip: t + W, need: pick.need}; S.ph = 'warn'; S.cnt = Math.min(3, Math.floor(W));
  S.events.push({type: 'lit', k, side: pick.side, c: pick.c, r: pick.r, W, tip: t + W, need: pick.need});
  S.run.forEach(P => { P.seen = 9e9; P.wrong = false; P.fix = false; P.tx = null; }); }
const inCell = (S, P, c, r) => Math.abs(P.x - cxOf(S, c)) <= B / 2 + 0.04 && Math.abs(P.z - cxOf(S, r)) <= B / 2 + 0.04;
function fall(S, i, P, side){ const d = SIDES[side], fd = [-d[0], -d[1]];   /* the top slopes down AWAY from the face that goes up */
  P.falls++; P.st = 'fall'; P.ft = 0; P.f0 = [P.x, P.z]; P.fdir = fd; P.stay = false;
  const ex = fd[0] ? fd[0] * (S.h - B / 2) : cxOf(S, cellOf(S, P.x)), ez = fd[1] ? fd[1] * (S.h - B / 2) : cxOf(S, cellOf(S, P.z));
  P.f1 = [ex, ez]; P.jt = -1; P.sl = 0; S.events.push({type: 'fall', i});
  if(S.hard){ P.out = true; P.outT = S.t; S.events.push({type: 'out', i}); } }
function tipNow(S){ const Q = S.cur, d = SIDES[Q.side]; S.ph = 'tip'; Q.t0 = S.t; S.tips.push(Q.side); S.events.push({type: 'tip', side: Q.side, k: Q.k});
  S.run.forEach((P, i) => { if(P.out) return;
    if(P.st === 'run' && inCell(S, P, Q.c, Q.r)){ P.stay = true; P.r0 = [P.x, P.z]; P.stays++; if(d[0]) P.x = -P.x; else P.z = -P.z; P.jt = -1; P.sl = 0; S.events.push({type: 'stay', i}); }
    else if(P.st === 'run') fall(S, i, P, Q.side);
    else { P.stay = false; } }); }
function input(S, i, o){ const P = S.run[i]; if(!P || P.out) return;
  if('mx' in o){ P.ix = o.mx; P.iz = o.mz; }
  if(o.jump && P.jt < 0 && P.st === 'run' && P.sl <= 0 && S.ph !== 'tip'){ P.jt = 0; S.events.push({type: 'jump', i}); }
  if(o.slide && P.sl <= 0 && P.slcd <= 0 && P.st === 'run' && P.jt < 0 && S.ph !== 'tip'){ P.sl = 0.38; P.slcd = 0.95; S.events.push({type: 'slide', i}); } }
function tick(S, dt){ S.t += dt; const t = S.t;
  if((S.ph === 'calm' || S.ph === 'rest') && S.endT == null && t >= S.next) newDrop(S);
  if(S.ph === 'warn'){ const left = S.cur.tip - t; if(S.cnt > 0 && left <= S.cnt){ S.events.push({type: 'count', n: S.cnt}); S.cnt--; } if(t >= S.cur.tip) tipNow(S); }
  else if(S.ph === 'tip' && t >= S.cur.t0 + TIP){ S.ph = 'rest'; S.dk++; S.next = t + REST; S.run.forEach(P => { P.stay = false; }); if(S.dk >= S.drops) S.endT = t + REST; }
  S.run.forEach((P, i) => { P.slcd = Math.max(0, P.slcd - dt);
    if(P.st === 'climb' || (P.st === 'fall' && !P.out)){ P.ft += dt; const T0 = P.st === 'climb' ? CLIMB : FT; if(P.ft >= T0){ P.st = 'run'; P.x = P.f1[0]; P.z = P.f1[1]; if(P.falls || P.stays) S.events.push({type: 'back', i}); } return; }
    if(P.out || P.st !== 'run') return;
    if(P.jt >= 0){ P.jt += dt; if(P.jt >= JT) P.jt = -1; }
    if(S.ph === 'tip'){ P.moving = false; return; }   /* riding the box round (or already sliding off) */
    let mx = P.ix, mz = P.iz, sp = SPEED; const m = Math.hypot(mx, mz); if(m > 1){ mx /= m; mz /= m; }
    if(P.sl > 0){ P.sl -= dt; mx = Math.sin(P.yaw); mz = Math.cos(P.yaw); sp = SPEED * 1.8; }
    P.moving = Math.hypot(mx, mz) > 0.08; if(P.moving && P.sl <= 0) P.yaw = Math.atan2(mx, mz);
    const lim = S.h - 0.22; P.x = D.clamp(P.x + mx * sp * dt, -lim, lim); P.z = D.clamp(P.z + mz * sp * dt, -lim, lim); }); }
function goTo(S, i, f){ const P = S.run[i]; if(P.tx == null) return input(S, i, {mx: 0, mz: 0}); const dx = P.tx - P.x, dz = P.tz2 - P.z, L = Math.hypot(dx, dz);
  if(L < 0.08){ return input(S, i, {mx: 0, mz: 0}); } input(S, i, {mx: dx / L * Math.min(f, L * 3), mz: dz / L * Math.min(f, L * 3)}); }
/* 🤖 bot: notices the ⬆️ after `react` s · sometimes runs to the WRONG box (the mirror edge — a real 3D-thinking slip), may notice and rush back */
function bot(S, i, dt){ const P = S.run[i], Bt = D.LEVELS[S.L].bot; if(P.out || P.st !== 'run') return;
  if(S.ph !== 'warn'){ P.tx = null; return goTo(S, i, 1); }
  const Q = S.cur; if(P.seen > 1e8) P.seen = Q.w0 + Bt.react * (0.8 + S.R() * 0.9) + (P.ft < 0 ? 0 : 0);
  if(S.t < P.seen) return input(S, i, {mx: 0, mz: 0});
  if(P.tx == null){ P.wrong = S.R() < Bt.slip * 1.25; const d = SIDES[Q.side];
    let c = Q.c, r = Q.r; if(P.wrong){ if(S.R() < 0.6){ if(d[0]) c = S.n - 1 - c; else r = S.n - 1 - r; } else { if(d[0]) r = D.clamp(r + (S.R() < 0.5 ? 1 : -1), 0, S.n - 1); else c = D.clamp(c + (S.R() < 0.5 ? 1 : -1), 0, S.n - 1); if(c === Q.c && r === Q.r) P.wrong = false; } }
    P.tx = cxOf(S, c) + (S.R() - 0.5) * 0.4; P.tz2 = cxOf(S, r) + (S.R() - 0.5) * 0.4; }
  if(P.wrong && !P.fix && Q.tip - S.t < 1.3 && S.R() < 0.007){ P.fix = true; P.tx = cxOf(S, Q.c); P.tz2 = cxOf(S, Q.r); }   /* "oh — THAT box!" */
  goTo(S, i, 1); }
/* 🧪 careful auto-player: sees the ⬆️ at once and runs to the middle of the lit box */
function auto(S, i){ const P = S.run[i]; if(P.out || P.st !== 'run') return; if(S.ph === 'warn'){ P.tx = cxOf(S, S.cur.c); P.tz2 = cxOf(S, S.cur.r); } else P.tx = null; goTo(S, i, 1); }
function done(S){ return (S.endT != null && S.t >= S.endT && S.run.every(P => P.out || P.st === 'run')) || S.run.every(P => P.out) || S.t > 120; }
function result(S){ const idx = S.run.map((P, i) => i), alive = idx.filter(i => !S.run[i].out).sort((a, b) => S.run[a].falls - S.run[b].falls), out = idx.filter(i => S.run[i].out).sort((a, b) => S.run[b].outT - S.run[a].outT);
  const places = []; alive.forEach(i => { const g = places[places.length - 1]; if(g && S.run[g[0]].falls === S.run[i].falls) g.push(i); else places.push([i]); }); out.forEach(i => places.push([i]));
  return {places, falls: S.run.map(P => P.falls), perfect: S.run.map(P => !P.out && P.falls === 0)}; }
D.station('gravity', {NS, B, BASE, NETY, TIP, REST, FT, CLIMB, START, DROPS, W0, WMIN, SIDES, SPEED, setup, input, tick, bot, auto, done, result, cxOf, cellOf, edge, inCell});
})(typeof window !== 'undefined' ? window : globalThis);
// ENGINE END
/* ================= 🌀 the 3D view ================= */
window.DBV = window.DBV || {};
DBV.gravity = (function(){
'use strict';
const AX = 1, LAYER = ['#4FB3FF', '#FF7EB6', '#FFD23F', '#5ED68A', '#A98BFF'];   /* toy-brick colours (brighter, like real bricks) */
let _M, _q, _q2, _v, _s, _C, _e, _ax;
function tmp(T){ if(_M) return; _M = new T.Matrix4(); _q = new T.Quaternion(); _q2 = new T.Quaternion(); _v = new T.Vector3(); _s = new T.Vector3(); _C = new T.Color(); _e = new T.Euler(); _ax = new T.Vector3(); }
/* the 90° turn that brings a side's face to the top (world axes): E → about z +90° · W → z −90° · N → x −90° · S → x +90° */
function turnQ(T, side, f, out){ const a = Math.PI / 2 * f; if(side === 'E') _ax.set(0, 0, 1); else if(side === 'W') _ax.set(0, 0, -1); else if(side === 'N') _ax.set(-1, 0, 0); else _ax.set(1, 0, 0); return (out || new T.Quaternion()).setFromAxisAngle(_ax, a); }
function build(C, S, k){ const {K, P, H} = C, T = K.T, G = K.G, M = K.M, at = P.at, I = H.W.isl[k], root = new T.Group(); tmp(T); root.position.set(AX, 0, 0); I.root.add(root);
  const n = S.n, B = S.B, h = S.h, NETY = window.DBE.ST.gravity.NETY, R = h + 2.7;
  /* 🕸️ the catch-net + rim + 4 posts + 4 spring pads (ONE merged mesh) */
  const net = P.merge([[P.geoOf(b => { b.add(G.cyl8, '#FFFFFF', M(0, NETY - 0.04, 0, 0, Math.PI / 8, 0, R * 2, 0.06, R * 2)); b.add(G.cyl8, '#39C6E8', M(0, NETY, 0, 0, Math.PI / 8, 0, R * 2 - 0.5, 0.06, R * 2 - 0.5));
      for(let j = -3; j <= 3; j++){ b.add(G.box, '#FFFFFF', M(j * R / 3.6, NETY + 0.05, 0, 0, 0, 0, 0.05, 0.03, R * 1.75)); b.add(G.box, '#FFFFFF', M(0, NETY + 0.05, j * R / 3.6, 0, 0, 0, R * 1.75, 0.03, 0.05)); }
      for(let i = 0; i < 8; i++){ const a = (i + 0.5) / 8 * Math.PI * 2; b.add(G.cyl8, i % 2 ? '#FF5DA2' : '#FFC93C', M(Math.cos(a) * R * 0.98, NETY / 2, Math.sin(a) * R * 0.98, 0, 0, 0, 0.22, NETY + 0.1, 0.22)); }
      for(const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ const x = dx * (h + 1.35), z = dz * (h + 1.35); b.add(new T.CylinderGeometry(0.55, 0.6, 0.22, 16), '#FF7A45', M(x, NETY + 0.1, z)); b.add(new T.CylinderGeometry(0.4, 0.4, 0.05, 16), '#FFFFFF', M(x, NETY + 0.23, z));
        for(let s = 0; s < 3; s++) b.add(G.cyl8, '#C9CED6', M(x, NETY + 0.3 + s * 0.08, z, 0, 0, 0, 0.42 - s * 0.05, 0.05, 0.42 - s * 0.05)); }
    }), at(0, 0, 0)], [P.flagG('#39C6E8'), at(-R + 0.2, 0, -R * 0.55)], [P.flagG('#FF5DA2'), at(R - 0.2, 0, -R * 0.55)], [P.cloudG ? P.cloudG() : P.flagG('#FFFFFF'), at(-R - 1.2, 1.2, R * 0.6, 0, 1.2)]]);
  root.add(net);
  /* 📦 the cube: n³ boxes = ONE instanced layer inside a group that TURNS (colour by home layer → the stripes show the world turning) */
  const cg = new T.Group(); cg.position.set(0, S.CY, 0); root.add(cg);
  /* 📖 db-r1a9 story (Story > origin > time > Why / How / When, then design) — 🌀 THE PUZZLE CUBE:
     the cloud builders made Sky Isles a giant toy for tonight — a cube of BUILDING BRICKS (studs on every face, so any side can be the top) ·
     brand new + shiny, each layer its own brick colour · its ⬆️ face is the cube's happy face: the face that lights up wants to see the sky, so the cube
     rolls over · runners on the lit brick ride along, everyone else slides into the crew's catch-net and boings back on the spring pads. */
  const bg = P.geoOf(b => { const bb = B * 0.96, st = new T.CylinderGeometry(B * 0.13, B * 0.13, B * 0.07, 10), o = B * 0.22;
    b.add(G.box, '#FFFFFF', M(0, 0, 0, 0, 0, 0, bb, bb, bb), 0.03);
    for(const [ax, sg] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) for(const [u, v] of [[-o, -o], [o, -o], [-o, o], [o, o]]){   /* 🧱 2 × 2 studs on every face */
      const p = [u, v, sg * (bb / 2 + B * 0.03)], pos = ax === 0 ? [p[0], p[2], p[1]] : ax === 1 ? [p[2], p[0], p[1]] : [p[0], p[1], p[2]], rot = ax === 0 ? [sg > 0 ? 0 : Math.PI, 0, 0] : ax === 1 ? [0, 0, -sg * Math.PI / 2] : [sg * Math.PI / 2, 0, 0];
      b.add(st, '#FFFFFF', M(pos[0], pos[1], pos[2], rot[0], rot[1], rot[2])); b.add(new T.CylinderGeometry(B * 0.07, B * 0.07, B * 0.072, 8), '#E6E6E6', M(pos[0], pos[1], pos[2], rot[0], rot[1], rot[2], 1, 1.01, 1)); } });
  const boxes = K.instanced(bg, K.TOON, n * n * n); cg.add(boxes); let q = 0;
  for(let y = 0; y < n; y++) for(let z = 0; z < n; z++) for(let x = 0; x < n; x++){ _M.makeTranslation(-h + B * (x + 0.5), -h + B * (y + 0.5), -h + B * (z + 0.5)); boxes.setMatrixAt(q, _M); boxes.setColorAt(q, _C.set(LAYER[(y + (x === 0 || x === n - 1 || z === 0 || z === n - 1 ? 0 : 0)) % LAYER.length])); q++; }
  K.setCount(boxes, q); boxes.instanceMatrix.needsUpdate = true; if(boxes.instanceColor) boxes.instanceColor.needsUpdate = true;
  /* ⬆️ the glowing face: a gold plate with a white arrow (one solo mesh, put on the lit box's outside face each drop) */
  const arrow = P.solo(P.geoOf(b => { b.add(G.box, '#FFD23F', M(0, 0, 0, 0, 0, 0, B * 0.86, B * 0.86, 0.06)); b.add(G.box, '#FF9F1C', M(0, 0, -0.01, 0, 0, 0, B * 0.94, B * 0.94, 0.04));
    b.add(G.box, '#FFFFFF', M(0, -B * 0.12, 0.05, 0, 0, 0, B * 0.16, B * 0.42, 0.05)); b.add(new T.ConeGeometry(B * 0.26, B * 0.3, 3), '#FFFFFF', M(0, B * 0.22, 0.05, 0, 0, 0, 1, 1, 0.25)); }));
  arrow.visible = false; cg.add(arrow);
  /* ⬆️ a gold beacon bobbing over the lit box (seen from the camera even when the glowing face is on the far side) */
  const beacon = P.solo(P.geoOf(b => { b.add(G.box, '#FFD23F', M(0, -0.12, 0, 0, 0, 0, 0.22, 0.5, 0.22)); b.add(new T.ConeGeometry(0.34, 0.42, 4), '#FFD23F', M(0, 0.32, 0)); b.add(G.box, '#FF9F1C', M(0, -0.4, 0, 0, 0, 0, 0.3, 0.06, 0.3)); }));
  beacon.visible = false; root.add(beacon);
  const rings = P.rings(4); root.add(rings.mesh);
  const fx = P.fx(220); root.add(fx.mesh);
  const octo = P.octo(false); octo.position.set(R + 0.6, 0.2, R * 0.35); octo.rotation.y = -Math.PI / 2 - 0.5; octo.scale.setScalar(0.9); root.add(octo);   /* 🐙 Wobbles watches (and cheers each turn) */
  return {k, root, net, cg, boxes, arrow, beacon, rings, fx, octo, S, Q: new T.Quaternion(), done: 0, cell: null}; }
/* the world turn so far (completed tips) + the one in progress */
function orient(V, S, T){ const tipping = S.ph === 'tip', full = tipping ? S.tips.length - 1 : S.tips.length;
  while(V.done < full){ turnQ(T, S.tips[V.done], 1, _q2); V.Q.premultiply(_q2); V.done++; }
  const u = tipping ? Math.min(1, (S.t - S.cur.t0) / window.DBE.ST.gravity.TIP) : 0, e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;   /* ease in-out */
  if(tipping){ turnQ(T, S.cur.side, e, _q2); V.cg.quaternion.copy(V.Q).premultiply(_q2); } else V.cg.quaternion.copy(V.Q);
  return {u, e}; }
function sync(V, S, C, t, dt, me){ const {K} = C, T = K.T, E = window.DBE.ST.gravity, now = S.t; tmp(T); const o = orient(V, S, T), h = S.h, B = S.B;
  /* a little rumble in the last second before the turn */
  const left = S.ph === 'warn' ? S.cur.tip - now : 9, rum = left < 1 ? (1 - left) * 0.06 * Math.sin(now * 45) : 0; V.cg.position.set(rum, S.CY + Math.abs(rum) * 0.5, 0);
  let nr = 0;
  if(S.cur && (S.ph === 'warn' || S.ph === 'tip')){ const Q = S.cur, sd = E.SIDES[Q.side];
    /* ⬆️ on the outside face of the lit box (found in the cube's own frame, so it turns with the cube) */
    if(!V.cell || V.cell.k !== Q.k){ const inv = V.Q.clone().invert(), w = new T.Vector3(E.cxOf(S, Q.c), h - B / 2, E.cxOf(S, Q.r)).applyQuaternion(inv), nl = new T.Vector3(sd[0], 0, sd[1]).applyQuaternion(inv).round(), up = new T.Vector3(0, 1, 0).applyQuaternion(inv).round();
      const xa = new T.Vector3().crossVectors(up, nl), m = new T.Matrix4().makeBasis(xa, up, nl); V.cell = {k: Q.k, pos: w.add(nl.clone().multiplyScalar(B / 2 + 0.035)), q: new T.Quaternion().setFromRotationMatrix(m)}; }
    V.arrow.visible = true; V.arrow.position.copy(V.cell.pos); V.arrow.quaternion.copy(V.cell.q); const pul = S.ph === 'warn' ? 1 + 0.06 * Math.sin(now * 9) : 1; V.arrow.scale.set(pul, pul, 1);
    if(S.ph === 'warn'){ const x = E.cxOf(S, Q.c), z = E.cxOf(S, Q.r); V.beacon.visible = true; V.beacon.position.set(x, S.TOPY + 3.4 + Math.sin(now * 4) * 0.2, z); V.beacon.scale.setScalar(1.7); V.beacon.rotation.set(0, now * 2, 0); V.rings.put(nr++, x, S.TOPY + 0.03, z, 0.5 + 0.06 * Math.sin(now * 8), '#FFD23F'); if(left < 1.2) V.rings.put(nr++, x, S.TOPY + 0.04, z, 0.25 + (1.2 - left) * 0.5, '#FFFFFF'); } }
  else V.arrow.visible = false;
  if(S.ph !== 'warn') V.beacon.visible = false;
  V.rings.done(nr);
  /* 🐙 Wobbles bounces on every turn */
  const sh = S.ph === 'tip'; V.octo.position.y = 0.2 + Math.abs(Math.sin(now * (sh ? 12 : 2))) * (sh ? 0.35 : 0.06); V.octo.rotation.z = sh ? Math.sin(now * 16) * 0.15 : Math.sin(now * 1.3) * 0.04;
  V.fx.tick(dt); }
const lerp = (a, b, u) => a + (b - a) * u;
function runnerAt(V, S, i, t){ const P = S.run[i], E = window.DBE.ST.gravity, T = V.root.parent ? null : null, h = S.h, B = S.B, o = {x: AX + P.x, y: S.TOPY, z: P.z, yaw: P.yaw, pose: P.moving ? 'run' : 'idle', air: -1, lie: 0, sq: 1, shake: 0, spin: 0, tx: 0, tz: 0, emo: null};
  const pad = (d, top) => [d[0] ? d[0] * (h + 1.35) : top[0], d[1] ? d[1] * (h + 1.35) : top[1]];
  if(P.st === 'climb'){ const u = Math.max(0, P.ft) / E.CLIMB, a = P.f0, b = P.f1; if(P.ft < 0){ o.x = AX + a[0]; o.z = a[1]; o.y = 0.33; o.pose = 'idle'; o.yaw = Math.PI / 2; return o; }
    o.x = AX + lerp(a[0], b[0], u); o.z = lerp(a[1], b[1], u); o.y = lerp(0.33, S.TOPY, u) + Math.sin(u * Math.PI) * 2.4; o.air = u; o.pose = 'jump'; o.yaw = Math.PI / 2; o.spin = u > 0.3 && u < 0.8 ? (u - 0.3) * Math.PI * 4 : 0; return o; }
  if(P.stay && S.ph === 'tip'){ const sd = E.SIDES[S.cur.side], u0 = Math.min(1, (S.t - S.cur.t0) / E.TIP), e = u0 < 0.5 ? 2 * u0 * u0 : 1 - Math.pow(-2 * u0 + 2, 2) / 2, a = Math.PI / 2 * e;
    const bx = E.cxOf(S, E.cellOf(S, P.r0[0])), bz = E.cxOf(S, E.cellOf(S, P.r0[1])), by = h - B / 2, ox = P.r0[0] - bx, oz = P.r0[1] - bz;
    let px, py, pz; if(sd[0]){ const s = sd[0]; px = bx * Math.cos(a) - by * Math.sin(a) * s; py = bx * Math.sin(a) * s + by * Math.cos(a); pz = bz + oz; px += ox * (1 - 2 * e); }
    else { const s = sd[1]; pz = bz * Math.cos(a) - by * Math.sin(a) * s; py = bz * Math.sin(a) * s + by * Math.cos(a); px = bx + ox; pz += oz * (1 - 2 * e); }
    o.x = AX + px; o.y = S.CY + py + B / 2; o.z = pz; o.pose = 'crouch'; o.shake = 0.4; o.emo = u0 < 0.1 ? '😮' : null; return o; }
  if(P.st === 'fall' || (P.out && P.f0)){ const u = P.out ? 1 : P.ft / E.FT, d = P.fdir, a = P.f0, b = P.f1, ex = [d[0] ? d[0] * (h + 0.2) : a[0], d[1] ? d[1] * (h + 0.2) : a[1]], nx = [d[0] ? d[0] * (h + 1.6) : a[0], d[1] ? d[1] * (h + 1.6) : a[1]], pd = pad(d, b);
    o.emo = '😵'; o.yaw = Math.atan2(d[0], d[1]);
    if(P.out){ o.x = AX + nx[0]; o.z = nx[1]; o.y = E.NETY + 0.05; o.pose = 'sit'; return o; }
    if(u < 0.28){ const v = u / 0.28; o.x = AX + lerp(a[0], ex[0], v * v); o.z = lerp(a[1], ex[1], v * v); o.y = S.TOPY - v * 0.3; o.pose = 'sit'; o.lie = 0.5; o.tx = 0.3; }
    else if(u < 0.5){ const v = (u - 0.28) / 0.22; o.x = AX + lerp(ex[0], nx[0], v); o.z = lerp(ex[1], nx[1], v); o.y = lerp(S.TOPY - 0.3, E.NETY, v * v) + Math.sin(v * Math.PI) * 0.6; o.pose = 'bend'; o.air = v; o.spin = v * Math.PI; }
    else if(u < 0.66){ const v = (u - 0.5) / 0.16; o.x = AX + lerp(nx[0], pd[0], v); o.z = lerp(nx[1], pd[1], v); o.y = E.NETY + Math.abs(Math.sin(v * Math.PI * 2)) * 0.5; o.pose = v < 0.5 ? 'sit' : 'run'; o.yaw = Math.atan2(-d[0], -d[1]); }
    else { const v = (u - 0.66) / 0.34; o.x = AX + lerp(pd[0], b[0], v); o.z = lerp(pd[1], b[1], v); o.y = lerp(E.NETY + 0.3, S.TOPY, v) + Math.sin(v * Math.PI) * 2.6; o.pose = 'jump'; o.air = v; o.yaw = Math.atan2(-d[0], -d[1]); o.emo = null; }
    return o; }
  if(P.jt >= 0){ const u = P.jt / E.SPEED * 0 + P.jt / 0.5; o.air = u; o.y += Math.sin(u * Math.PI) * 0.55; }
  if(P.sl > 0){ o.pose = 'sit'; o.lie = 0.6; }
  if(S.ph === 'warn' && S.cur.tip - S.t < 1) o.shake = 0.35;
  return o; }
function onEvent(V, S, C, e, t){ const fx = V.fx, E = window.DBE.ST.gravity;
  if(e.type === 'lit'){ const x = E.cxOf(S, e.c), z = E.cxOf(S, e.r), sd = E.SIDES[e.side]; fx.burst(x + sd[0] * S.B * 0.6, S.TOPY - S.B * 0.5, z + sd[1] * S.B * 0.6, ['#FFD23F', '#FFFFFF'], 10, {up: 2, spread: 1.2, life: 0.7, size: 0.1, g: 2}); }
  if(e.type === 'stay'){ const P = S.run[e.i]; fx.burst(P.r0[0], S.TOPY + 0.3, P.r0[1], ['#FFD23F', '#7BE05A', '#FFFFFF'], 10, {up: 3, spread: 1, life: 0.7, size: 0.1, g: 5}); }
  if(e.type === 'fall'){ const P = S.run[e.i]; fx.burst(P.f0[0], S.TOPY + 0.2, P.f0[1], ['#FFFFFF', '#8FD0FF'], 8, {up: 2, spread: 0.8, life: 0.6, size: 0.1, g: 4, puff: true}); }
  if(e.type === 'tip') fx.burst(0, S.CY, 0, ['#FFFFFF', '#CFEBFF'], 18, {up: 1.5, spread: S.h + 1.5, life: 0.9, size: 0.14, g: 0.5, puff: true});
  if(e.type === 'back'){ const P = S.run[e.i]; fx.burst(P.x, S.TOPY + 0.1, P.z, ['#FF7A45', '#FFFFFF'], 6, {up: 1.5, spread: 0.6, life: 0.5, size: 0.08, g: 3}); }
  if(e.type === 'jump'){ const P = S.run[e.i]; fx.burst(P.x, S.TOPY, P.z, ['#FFFFFF'], 4, {up: 0.6, spread: 0.6, life: 0.4, size: 0.08, g: 1, puff: true}); } }
function trapFx(){}
/* 🎥 behind-high over the cube top — the CAMERA STAYS UPRIGHT, only the world turns */
function cam(V, S, me, aspect, t){ const P = S.run[me], up = aspect < 0.6 ? 1.75 : aspect < 0.8 ? 1.4 : 1, w = 0.8 + S.n * 0.08, top = P.st === 'run' || P.stay;
  const px = top ? P.x : 0, pz = top ? P.z : 0, back = (S.h + 6.2) * up * w;
  return {pos: [AX + px * 0.35, S.TOPY + 5.6 * up * w, pz * 0.3 - back], look: [AX + px * 0.45, S.TOPY - 1.2, pz * 0.45 + 0.4], fov: aspect < 0.8 ? 60 : 50}; }
function start(S, i){ const P = S.run[i]; return [AX + P.f0[0], 0.33, P.f0[1]]; }
function exit(S){ return [AX + S.h + 3.4, 0.33, -S.h - 2.6]; }
function dispose(V){ if(V.root.parent) V.root.parent.remove(V.root); V.root.traverse(o => { if(o.isMesh && o.geometry) try { o.geometry.dispose(); } catch(e){} }); }
return {build, sync, runnerAt, trapFx, onEvent, cam, start, exit, dispose, AX};
})();
if(window.GameParts) GameParts.loaded('DashboreeGravity', 'db-r1a9');   /* 📏 a lazy part of DashboreeParts (GameParts.need when a run needs it) */
