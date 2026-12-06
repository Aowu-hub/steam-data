
(function(){
'use strict';
const D2R = Math.PI / 180, G = 9.81;
const BODIES = {
  ball:    {k: 0.0048, cl: 0.0032},   /* golf ball: k = ½ρCdA/m · cl = backspin lift per (spin · speed) */
  javelin: {k: 0.0011, cl: 0, wing: 0.008, wd: 2},   /* fl-c2 💡 a javelin is a little WING: lift = wing · v² · cos²(flight angle) (most when it flies flat, never more than g at game speeds)
                                                        + side-on drag wd · wing · (1 − cos) when the path is steep → best angle ≈ 35° (real javelins 32–36°), not 45° */
  lance:   {k: 0.0013, cl: 0},
  shot:    {k: 0.0004, cl: 0},
  disc:    {k: 0.0016, cl: 0, wing: 0.006, wd: 2.2, air: 1},   /* fl-c3a 💡 a discus is a little wing in the AIR flow (air: 1 = lift from the wind-relative air, not its own motion)
                                                        → best angle ≈ 37° · a HEAD wind makes it go FURTHER (more air over the wing) — true for real discus */
  hammer:  {k: 0.0003, cl: 0},   /* fl-c3a: heavy ball on a wire — almost no air drag → best angle ≈ 43–44° */
  arrow:   {k: 0.0009, cl: 0, vane: 0.004},
  bolt:    {k: 0.0009, cl: 0, vane: 0.003},   /* fl-c4a 🎯 crossbow bolt: short + heavy, short fletching (less cross-wind push) */
  spear:   {k: 0.0005, cl: 0, vane: 0.0015},   /* fl-c4a 🏰 ballista spear: very heavy for its size → almost no air slow-down, the wind hardly moves it */   /* fl-c3b 🏹 fletching: the cross-wind pushes the arrow sideways (vane · speed · cross air) → ≈ 13 cm at 30 m in 4 m/s, ≈ 0.5 m at 50 m in 6 m/s */
  blob:    {k: 0.0035, cl: 0},
  stone:   {k: 0.00025, cl: 0},   /* fl-c1+ 🏰 siege ammo (toy kingdom: kid-safe things to throw at a wall of hay bales): dense stone — air hardly slows it */
  pumpkin: {k: 0.0012, cl: 0},    /* 🎃 round, a little drag */
  hay:     {k: 0.0045, cl: 0},    /* 🌾 a hay bundle: light for its size → slows fast, the wind pushes it */
  balloon: {k: 0.0060, cl: 0},    /* 💧 water balloon: wobbly + light skin → most drag */
  none:    {k: 0, cl: 0}};
/* ground types (fl-c1b, Aowu "grass type · land type · soft / hard drop · spin · curve"):
   e = bounce · soft = steep-landing stop · drag = rolling slow-down (m/s²) · grab = how much the grass grips the ball on a bounce (spin bites, side spin kicks) · plug = lands this fast (m/s down) → stops dead (buried) */
const SURF = {tee: {e: 0.3, drag: 1.4, grab: 0.5, soft: 0.55}, fairway: {e: 0.35, drag: 1.2, grab: 0.55, soft: 0.55}, fringe: {e: 0.28, drag: 1.9, grab: 0.6, soft: 0.6}, green: {e: 0.22, drag: 0.55, grab: 0.8, soft: 0.7},
  rough: {e: 0.18, drag: 3.6, grab: 0.25, soft: 0.75}, deep: {e: 0.08, drag: 7, grab: 0.1, plug: 14, soft: 0.9}, sand: {e: 0.04, drag: 10, grab: 0.05, plug: 9, soft: 0.95}, hard: {e: 0.55, drag: 0.9, grab: 0.15, soft: 0.3},
  wet: {e: 0.12, drag: 2.4, grab: 0.95, plug: 12, soft: 0.85}, ice: {e: 0.4, drag: 0.25, grab: 0.02, soft: 0.1}, stick: {e: 0, drag: 99, grab: 0, soft: 1}};   /* soft (fl-c1c) = how much a STEEP landing eats the forward speed */
/* the lie you hit FROM: v = power kept · spin = spin kept · ctrl = how wide the miss spreads (1 = normal) */
const LIES = {tee: {v: 1, spin: 1, ctrl: 1}, fairway: {v: 1, spin: 1, ctrl: 1}, fringe: {v: 0.97, spin: 0.9, ctrl: 1}, green: {v: 1, spin: 1, ctrl: 1}, rough: {v: 0.88, spin: 0.45, ctrl: 1.3},
  deep: {v: 0.7, spin: 0.25, ctrl: 1.7}, sand: {v: 0.75, spin: 0.8, ctrl: 1.4}, hard: {v: 0.95, spin: 0.7, ctrl: 1.2}, wet: {v: 0.9, spin: 0.6, ctrl: 1.2}};
/* 🏰 fl-c1+ SIEGE — pure machine models (core plan §25–§26). Each machine: dials → {v0, ang, z0, kind, E, eta, steps} · steps = the 🧮 Calc card lines with the kid's own numbers.
   Real formulas, kid scale. Reused by 🏝️ Paintpult + 💣 Flingfort. Units: kg · m · s · J. */
const AMMO = {stone: {m: 5, name: 'Stone', icon: '🪨'}, pumpkin: {m: 4, name: 'Pumpkin', icon: '🎃'}, hay: {m: 2, name: 'Hay bundle', icon: '🌾'}, balloon: {m: 1.5, name: 'Water balloon', icon: '💧'}};
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
function ammoOf(d){ const k = d && d.ammo || 'stone', a = AMMO[k] || AMMO.stone; return {kind: k, m: d && d.m || a.m}; }
const SIEGE = {
  /* 🏰 trebuchet: a heavy weight drops H → E = η·M·g·H → ½ m v² · longer sling = more of the energy reaches the stone (η 0.5 → 0.7) */
  trebuchet(d){ d = d || {}; const M = d.M || 200, H = d.H || 3, L = d.L || 2, A = ammoOf(d), eta = Math.min(0.7, 0.5 + 0.05 * L), E = eta * M * G * H, v = Math.sqrt(2 * E / A.m);
    return {machine: 'trebuchet', v0: v, ang: d.ang != null ? d.ang : 42, z0: 2 + 0.5 * H, kind: A.kind, m: A.m, E, eta,
      formula: 'v = √(2 × η × M × g × H ÷ m)', steps: ['η = 0.5 + 0.05 × ' + L + ' m sling = ' + r2(eta), 'E = ' + r2(eta) + ' × ' + M + ' kg × 9.81 × ' + H + ' m = ' + Math.round(E) + ' J',
        'v = √(2 × ' + Math.round(E) + ' ÷ ' + A.m + ' kg) = ' + r1(v) + ' m/s']}; },
  /* 🪨 catapult: bent wood arm = a spring · E = ½ k x² · v = x·√(k/m)·√η (η 0.8: the arm itself moves too) */
  catapult(d){ d = d || {}; const k = d.k || 2500, x = d.x != null ? d.x : 0.8, A = ammoOf(Object.assign({ammo: 'pumpkin'}, d)), eta = 0.8, E = 0.5 * k * x * x * eta, v = Math.sqrt(2 * E / A.m);
    return {machine: 'catapult', v0: v, ang: d.ang != null ? d.ang : 45, z0: 1.8, kind: A.kind, m: A.m, E, eta,
      formula: 'v = √(2 × ½ × k × x² × η ÷ m)', steps: ['E = ½ × ' + k + ' N/m × ' + x + ' m² × 0.8 = ' + Math.round(E) + ' J', 'v = √(2 × ' + Math.round(E) + ' ÷ ' + A.m + ' kg) = ' + r1(v) + ' m/s']}; },
  /* 🪢 mangonel: a team pulls ropes together · each puller gives J joules (in rhythm = 120 J, off-beat = 60 J) */
  mangonel(d){ d = d || {}; const n = d.n || 6, J = d.J || 120, A = ammoOf(Object.assign({ammo: 'pumpkin'}, d)), eta = 0.7, E = n * J * eta, v = Math.sqrt(2 * E / A.m);
    return {machine: 'mangonel', v0: v, ang: d.ang != null ? d.ang : 38, z0: 2, kind: A.kind, m: A.m, E, eta,
      formula: 'v = √(2 × n × J × η ÷ m)', steps: ['E = ' + n + ' pullers × ' + J + ' J × 0.7 = ' + Math.round(E) + ' J', 'v = √(2 × ' + Math.round(E) + ' ÷ ' + A.m + ' kg) = ' + r1(v) + ' m/s']}; },
  /* 🌀 onager (later): twisted rope · E = ½ κ (2π n)² */
  onager(d){ d = d || {}; const n = d.n || 2, kap = d.kap || 40, A = ammoOf(d), eta = 0.6, E = 0.5 * kap * Math.pow(2 * Math.PI * n, 2) * eta, v = Math.sqrt(2 * E / A.m);
    return {machine: 'onager', v0: v, ang: d.ang != null ? d.ang : 45, z0: 1.5, kind: A.kind, m: A.m, E, eta, formula: 'v = √(2 × ½ × κ × (2π n)² × η ÷ m)', steps: ['E = ½ × ' + kap + ' × (2π × ' + n + ')² × 0.6 = ' + Math.round(E) + ' J', 'v = ' + r1(v) + ' m/s']}; },
  /* 🏹 ballista: the giant bow from BOWS · draw 0–1 */
  ballista(d){ d = d || {}; const dr = d.draw != null ? d.draw : 1, v = BOWS.ballista.v * Math.sqrt(dr);
    return {machine: 'ballista', v0: v, ang: d.ang != null ? d.ang : 6, z0: 2.4, kind: 'spear', m: 3, E: 0.5 * 3 * v * v, eta: 1, formula: 'v = v_full × √draw', steps: ['v = 72 m/s × √' + dr + ' = ' + r1(v) + ' m/s']}; },
  /* 🐏 ram: a log swinging on ropes = a pendulum · v = √(2 g L (1 − cos θ)) · push p = m v · gate damage = p ÷ 100 */
  ram(d){ d = d || {}; const L = d.L || 2, th = d.th != null ? d.th : 60, m = d.m || 300, v = Math.sqrt(2 * G * L * (1 - Math.cos(th * D2R))), p = m * v;
    return {machine: 'ram', v, p, hit: p / 100, formula: 'v = √(2 × g × L × (1 − cos θ)) · p = m × v',
      steps: ['v = √(2 × 9.81 × ' + L + ' m × (1 − cos ' + th + '°)) = ' + r1(v) + ' m/s', 'p = ' + m + ' kg × ' + r1(v) + ' = ' + Math.round(p) + ' kg·m/s']}; },
  /* 🗼 tower: tips when tan(slope) > (base ÷ 2) ÷ CoG height · pushers vs rolling friction + slope */
  tower(d){ d = d || {}; const base = d.base || 4, cog = d.cog || 4, m = d.m || 1500, mu = d.mu != null ? d.mu : 0.05, n = d.n || 6, F1 = d.F1 || 200, slope = d.slope || 0,
      tip = Math.atan((base / 2) / cog) / D2R, need = m * G * (mu * Math.cos(slope * D2R) + Math.sin(slope * D2R)), push = n * F1;
    return {machine: 'tower', tip, tips: slope > tip, need, push, rolls: push > need, a: Math.max(0, (push - need) / m),
      formula: 'tip angle = atan((base ÷ 2) ÷ height) · F = μ m g', steps: ['tip = atan(' + base / 2 + ' ÷ ' + cog + ') = ' + r1(tip) + '°', 'need = ' + Math.round(need) + ' N · push = ' + n + ' × ' + F1 + ' = ' + push + ' N']}; },
  /* 🌉 bridge cart: the span must be longer than the moat · the load must not pass its strength */
  bridge(d){ d = d || {}; const span = d.span || 6, moat = d.moat || 5, load = d.load || 300, strong = d.strong || 500;
    return {machine: 'bridge', ok: span >= moat && load <= strong, short: span < moat, weak: load > strong, steps: [span + ' m ' + (span >= moat ? '≥' : '<') + ' ' + moat + ' m moat', load + ' kg ' + (load <= strong ? '≤' : '>') + ' ' + strong + ' kg']}; },
  /* 🛡️ mantlet: heavier shield = safer but slower · speed = push ÷ (μ g (m_crew + m_shield)) scaled */
  mantlet(d){ d = d || {}; const ms = d.ms || 80, crew = d.crew || 4, block = Math.min(0.95, ms / 120), speed = Math.max(0.2, 1.6 * crew * 60 / (crew * 60 + ms * 2.5));
    return {machine: 'mantlet', block, speed, steps: ['shield ' + ms + ' kg → blocks ' + Math.round(block * 100) + '%', 'speed ' + r2(speed) + ' m/s']}; },
  AMMO,
  /* 🎯 fire a machine result through the real flight: → path() output + land */
  fly(R, env, from){ const o = from || {x: 0, y: 0}, L = launch(o.x || 0, o.y || 0, R.z0, R.v0, R.ang, R.side || 0, R.kind); return path(L, env); },
  /* 🛡️ lead: aim at a MOVING target — the flight takes t, the target moves v·t → aim there. Fixed angle, solves power + side.
     target {x, y, vx, vy} · returns {aim: {x, y}, t, v0, side, lead (m)} */
  lead(target, ang, kind, env, from){ const f = from || {}, o = {x: f.x || 0, y: f.y || 0, z: f.z || 0}; let P = {x: target.x, y: target.y}, t = 0, s = null;
    for(let i = 0; i < 8; i++){ s = solve(P, ang, kind, env, o); if(!s) return null; const pr = path(launch(o.x, o.y, o.z || 0, s.v0, ang, s.side, kind), env); if(!pr.land) return null; t = pr.land.t;
      const nx = target.x + (target.vx || 0) * t, ny = target.y + (target.vy || 0) * t; if(Math.hypot(nx - P.x, ny - P.y) < 0.02){ P = {x: nx, y: ny}; break; } P = {x: nx, y: ny}; }
    s = solve(P, ang, kind, env, o); return s && {aim: P, t, v0: s.v0, side: s.side, lead: Math.hypot(P.x - target.x, P.y - target.y)}; }};
const LEVELS = {basic: 0, beginner: 1, intermediate: 2, hard: 4, extreme: 5, hardcore: 6};
function acc(s, env){ const b = BODIES[s.kind] || BODIES.ball, w = (env && env.wind) || {x: 0, y: 0}, f = Math.min(1.3, 0.7 + 0.1 * Math.max(0, s.z));   /* wind grows a little with height */
  const rx = s.vx - w.x * f, ry = s.vy - w.y * f, rz = s.vz, sp = Math.hypot(rx, ry, rz) || 1e-9;
  let ax = -b.k * sp * rx, ay = -b.k * sp * ry, az = -G - b.k * sp * rz;
  if(b.cl && s.spin){ const hs = Math.hypot(rx, ry) || 1e-9, L = b.cl * s.spin * sp; ax += -L * rz * rx / hs; ay += -L * rz * ry / hs; az += L * hs; }   /* backspin lifts */
  if(b.cl && s.side){ const C = b.cl * 0.8 * s.side * sp; ax += -C * ry; ay += C * rx; }   /* side spin curves: + = to the right (slice / fade), − = left (hook / draw) */
  if(b.vane){ const vs = Math.hypot(s.vx, s.vy, s.vz) || 1e-9, ux = s.vx / vs, uy = s.vy / vs, uz = s.vz / vs, al = rx * ux + ry * uy + rz * uz, cx = rx - al * ux, cy = ry - al * uy, cz = rz - al * uz;
    ax -= b.vane * sp * cx; ay -= b.vane * sp * cy; az -= b.vane * sp * cz; }
  if(b.wing){ const wx = b.air ? rx : s.vx, wy = b.air ? ry : s.vy, gh = Math.hypot(wx, wy) || 1e-9, gs = Math.hypot(gh, s.vz) || 1e-9, c = gh / gs, L = b.wing * gs * gs * c * c, kd = b.wd * b.wing * (1 - c);   /* from the javelin's OWN motion (kid-readable: a tail wind still helps, a head wind still hurts) */
    ax += -L * s.vz * wx / gh / gs - kd * sp * rx; ay += -L * s.vz * wy / gh / gs - kd * sp * ry; az += L * gh / gs - kd * sp * rz; }   /* lift ⟂ the flight path, upward · nose follows the path (ThrowKit3D) so it turns down by itself */
  return [ax, ay, az]; }
function launch(x, y, z, v0, ang, side, kind, spin, lie){ const a = ang * D2R, sd = (side || 0) * D2R, sp = typeof spin === 'object' && spin ? spin : {back: spin || 0, side: 0}, L = LIES[lie] || LIES.fairway, v = v0 * L.v;
  return {kind: kind || 'ball', spin: (sp.back || 0) * L.spin, side: (sp.side || 0) * (L.spin * 0.5 + 0.5), lie: lie || '', x, y, z, vx: v * Math.cos(a) * Math.cos(sd), vy: v * Math.cos(a) * Math.sin(sd), vz: v * Math.sin(a)}; }
function path(L, env){ const s = Object.assign({}, L), dt = (env && env.dt) || 1 / 240, every = Math.max(1, Math.round(1 / 30 / dt)), pts = [{x: s.x, y: s.y, z: s.z, t: 0}]; let t = 0, n = 0, apex = s.z;
  const m = {kind: s.kind, spin: s.spin, side: s.side};
  while(t < 20){ const [ax, ay, az] = acc(s, env), h = dt / 2;   /* RK2 midpoint: ±1 cm across step sizes */
    m.x = s.x + s.vx * h; m.y = s.y + s.vy * h; m.z = s.z + s.vz * h; m.vx = s.vx + ax * h; m.vy = s.vy + ay * h; m.vz = s.vz + az * h; const [bx, by, bz] = acc(m, env);
    const pz = s.z; s.x += m.vx * dt; s.y += m.vy * dt; s.z += m.vz * dt; s.vx += bx * dt; s.vy += by * dt; s.vz += bz * dt; t += dt; n++; if(s.z > apex) apex = s.z;
    if(s.z <= 0 && s.vz < 0){ const f = pz / ((pz - s.z) || 1e-9), back = dt * (1 - f); const land = {x: s.x - s.vx * back, y: s.y - s.vy * back, z: 0, t: t - back, vx: s.vx, vy: s.vy, vz: s.vz, spin: s.spin || 0, side: s.side || 0};
      pts.push({x: land.x, y: land.y, z: 0, t: land.t}); return {pts, land, apex}; }
    if(n % every === 0) pts.push({x: s.x, y: s.y, z: s.z, t}); }
  return {pts, land: null, apex}; }
/* fl-c1c (⛳ Golf 📨): ① the bounce fires only while FALLING (vz < 0) — before, a rolling ball (z = 0, vz = 0) "bounced" 240×/s and putts stopped dead
   ② the forward speed kept on a bounce depends on the landing angle: steep = big stop, low = skips on (keep = 1 − 0.35 · grab − STEEP · sin θ · soft)
   ③ the first landing bounces with the ground's e (it used to fly back up at full speed once) · ④ putt() rolls from a ground state */
const STEEP = 1.3;
function bounce(s, S){ const h = Math.hypot(s.vx, s.vy) || 1e-9, ux = s.vx / h, uy = s.vy / h, sn = -s.vz / Math.hypot(h, s.vz), keep = Math.max(0, 1 - 0.35 * S.grab - STEEP * sn * (S.soft != null ? S.soft : 0.6)),
    nh = h * keep - s.back * S.grab * 2 * (0.4 + sn);   /* grip + angle + backspin bite: big spin on a soft green checks — or spins BACK (nh < 0) */
  const kick = s.side * S.grab * 0.8; s.vx = ux * nh - uy * kick; s.vy = uy * nh + ux * kick; s.back *= 0.4; s.side *= 0.4; s.vz = -s.vz * S.e; s.z = 0; s.bounces++; if(s.vz < 0.6) s.vz = 0; }
function rollOn(s, pts, surf, cup, x0, y0, ux0, uy0){ const dt = 1 / 240; let far = 0, cur = 0, n = 0, inCup = false;
  for(let i = 0; i < 12000; i++){ const S = SURF[surf(s.x, s.y)] || SURF.fairway;
    if(s.z <= 0 && s.vz < 0) bounce(s, S);
    if(s.vz === 0 && s.z === 0){ const sp = Math.hypot(s.vx, s.vy); if(sp < 0.03) break; if(S === SURF.stick) break; const k = Math.max(0, sp - S.drag * dt) / sp; s.vx *= k; s.vy *= k;
      if(cup && Math.hypot(s.x - cup.x, s.y - cup.y) < cup.r && sp < cup.cap){ s.x = cup.x; s.y = cup.y; s.z = -0.06; inCup = true; pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); break; } }
    else { s.vz -= G * dt; s.z = Math.max(0, s.z + s.vz * dt); if(s.z === 0 && s.vz > 0) s.vz = 0; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; cur = (s.x - x0) * ux0 + (s.y - y0) * uy0; if(cur > far) far = cur; if(++n % 8 === 0) pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); }
  pts.push({x: s.x, y: s.y, z: s.z, t: s.t}); return {pts, stop: {x: s.x, y: s.y, t: s.t}, inCup, bounces: s.bounces, checked: Math.max(0, far - cur), plugged: false}; }
function roll(P, surf, cup){ const pts = P.pts.slice(); if(!P.land) return {pts, stop: null, inCup: false, first: null, bounces: 0, checked: 0, plugged: false};
  const L = P.land, first = surf(L.x, L.y), S0 = SURF[first] || SURF.fairway;
  if(S0 === SURF.stick) return {pts, stop: {x: L.x, y: L.y, t: L.t}, inCup: false, first, bounces: 0, checked: 0, plugged: false};
  if(S0.plug && -L.vz > S0.plug){ pts.push({x: L.x, y: L.y, z: -0.03, t: L.t}); return {pts, stop: {x: L.x, y: L.y, t: L.t}, inCup: false, first, bounces: 0, checked: 0, plugged: true}; }   /* 🥚 plugged: lands too steep on soft ground */
  const h = Math.hypot(L.vx, L.vy) || 1, s = {x: L.x, y: L.y, z: 0, vx: L.vx, vy: L.vy, vz: Math.min(-1e-6, L.vz), t: L.t, back: L.spin || 0, side: L.side || 0, bounces: 0};
  const R = rollOn(s, pts, surf, cup, L.x, L.y, L.vx / h, L.vy / h); R.first = first; return R; }
/* ⛳ putt: a ball already ON the ground, rolling at v m/s toward dirDeg (0 = +x forward, 90 = +y right) — no bounce, no spin */
function putt(x, y, v, dirDeg, surf, cup){ const d = (dirDeg || 0) * D2R, ux = Math.cos(d), uy = Math.sin(d), s = {x, y, z: 0, vx: ux * v, vy: uy * v, vz: 0, t: 0, back: 0, side: 0, bounces: 0};
  const R = rollOn(s, [{x, y, z: 0, t: 0}], surf, cup, x, y, ux, uy); R.first = surf(x, y); return R; }
/* 🏹 fl-c3b: bows (core §3.3) — v = arrow speed at full draw (m/s) · hold = seconds you can hold full draw steady before the aim shakes · sway = shake size ×
   (real: kids' bows ≈ 45–50 m/s · longbows ≈ 55 · recurve / composite ≈ 60–65) · 🏹 Bow Rack unlocks + crossbow / ballista = fl-c4a:
   crank = taps to span the string (a lock holds it: no hold time, the aim never gets shakier) · steady = the small fixed shake · body = what flies (bolt / spear) */
const BOWS = {short: {k: 'short', icon: '🏹', name: 'Short bow', v: 48, hold: 2.2, sway: 1.1}, long: {k: 'long', icon: '🏹', name: 'Longbow', v: 56, hold: 3.0, sway: 1.0},
  composite: {k: 'composite', icon: '🏹', name: 'Composite bow', v: 64, hold: 2.6, sway: 0.85},
  crossbow: {k: 'crossbow', icon: '🎯', name: 'Crossbow', v: 58, hold: 99, sway: 0.45, crank: 3, body: 'bolt'},   /* fl-c4a: a lock holds the string — steady aim, slow 3-crank reload */
  ballista: {k: 'ballista', icon: '🏰', name: 'Ballista', v: 72, hold: 99, sway: 0.3, crank: 3, body: 'spear', big: true},
  yumi: {k: 'yumi', icon: '🎌', name: 'Yumi', v: 54, hold: 4, sway: 0.9, tall: true}};   /* 🎌 fl-c4b kyudo: the tall Japanese bow (over 2 m), gripped below the middle — kyudo mode only */   /* fl-c4a: a giant crossbow on a stand — flat + fast, 3-tap team crank */
/* toPlane: fly L until it crosses the plane x = X (a target face) → {y, z, t, vx, vy, vz} · null when it hits the ground first (same RK2 step as path) */
function toPlane(L, X, env){ const s = Object.assign({}, L), dt = (env && env.dt) || 1 / 480, m = {kind: s.kind, spin: s.spin, side: s.side}; let t = 0;
  while(t < 6){ const [ax, ay, az] = acc(s, env), h = dt / 2; m.x = s.x + s.vx * h; m.y = s.y + s.vy * h; m.z = s.z + s.vz * h; m.vx = s.vx + ax * h; m.vy = s.vy + ay * h; m.vz = s.vz + az * h; const [bx, by, bz] = acc(m, env);
    const px = s.x, py = s.y, pz = s.z; s.x += m.vx * dt; s.y += m.vy * dt; s.z += m.vz * dt; s.vx += bx * dt; s.vy += by * dt; s.vz += bz * dt; t += dt;
    if(s.x >= X){ const f = (X - px) / ((s.x - px) || 1e-9); return {y: py + (s.y - py) * f, z: pz + (s.z - pz) * f, t: t - dt * (1 - f), vx: s.vx, vy: s.vy, vz: s.vz}; }
    if(s.z <= 0) return null; }
  return null; }
function at(pts, t){ if(t <= pts[0].t) return pts[0]; for(let i = 1; i < pts.length; i++) if(pts[i].t >= t){ const a = pts[i - 1], b = pts[i], f = (t - a.t) / ((b.t - a.t) || 1); return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, t}; } return pts[pts.length - 1]; }
/* solve: launch speed + side angle that land on target (x, y) for a given launch angle */
function solve(target, ang, kind, env, from){ const o = from || {x: 0, y: 0, z: 0}, dx = target.x - o.x, dy = target.y - o.y; let side = Math.atan2(dy, dx) / D2R, lo = 0.5, hi = 120, best = null;
  for(let pass = 0; pass < 3; pass++){ lo = 0.5; hi = 120;
    for(let i = 0; i < 40; i++){ const v = (lo + hi) / 2, P = path(launch(o.x, o.y, o.z, v, ang, side, kind), env); if(!P.land){ hi = v; continue; }
      const d = (P.land.x - o.x) * Math.cos(side * D2R) + (P.land.y - o.y) * Math.sin(side * D2R); if(d < Math.hypot(dx, dy)) lo = v; else hi = v; best = {v0: v, side, land: P.land}; }
    if(!best) break; const err = Math.atan2(best.land.y - o.y, best.land.x - o.x) / D2R - Math.atan2(dy, dx) / D2R; side -= err; }
  return best; }
function rng(seed){ let s = seed | 0; return () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), ((s ^ s >>> 14) >>> 0) / 4294967296); }
function wind(seed, level){ const r = rng(seed), sp = typeof level === 'number' ? level : (LEVELS[level] != null ? LEVELS[level] : 2), dir = r() * 360, ph = r() * 6.28;
  const w = {speed: sp, dirDeg: dir, x: Math.cos(dir * D2R) * sp, y: Math.sin(dir * D2R) * sp};
  w.gust = t => { const g = 1 + 0.25 * Math.sin(t * 0.7 + ph) + 0.1 * Math.sin(t * 2.3); return {x: w.x * g, y: w.y * g, speed: sp * g}; }; return w; }
const api = {launch, path, roll, putt, at, solve, wind, rng, acc, toPlane, BODIES, SURF, LIES, LEVELS, BOWS, SIEGE, version: 'fl-c1+'};
if(typeof window !== 'undefined') window.ThrowKit = api; if(typeof module !== 'undefined') module.exports = api;
})();
