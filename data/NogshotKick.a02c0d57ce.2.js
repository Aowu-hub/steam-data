
(function(){
const D2R = Math.PI / 180, G = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
const TKr = () => (typeof window !== 'undefined' && window.ThrowKit) || (typeof globalThis !== 'undefined' && globalThis.ThrowKit);
/* ⚽ the 5 patches (pitch §3): v = Perfect full-pull kick speed · loft · curl = side spin (− = bends left) · a Perfect drive ≈ 33 m through the air + a long roll ≈ 50 m */
const KICKS = [{k: 'mid', name: 'Straight drive', v: 21, loft: 19, curl: 0, at: [0, 0]},
  {k: 'left', name: 'Curl left', v: 20, loft: 17, curl: -1, at: [1, 0]}, {k: 'right', name: 'Curl right', v: 20, loft: 17, curl: 1, at: [-1, 0]},
  {k: 'chip', name: 'Chip', v: 15, loft: 42, curl: 0, at: [0, 1]}, {k: 'toe', name: 'Toe-poke', v: 17, loft: 6, curl: 0, at: [0, -1]}];
const KB = {}; KICKS.forEach(q => KB[q.k] = q);
const PASS = {v: 9.5, loft: 0}, PASSD = 12;   /* on the green, or ≤ 12 m with clear grass: a soft pass along the ground */
const AIR = {k: 0.011, magnus: 0.15}, BRAD = 0.16;
const ROLL = {tee: 2.1, fairway: 2.1, green: 0.85, fringe: 1.5, rough: 4, sand: 6, deep: 4, wet: 5, water: 9};   /* m/s² rolling slow-down */
const CUP = {r: 0.5, v: 2.5, by: {basic: 3.6, beginner: 3}};   /* the sunk barrel: catches a ball below this speed (kinder on the first levels), a faster one hops over the rim */
const SIDE = {P: 0, G: 3, g: 7, M: 14};
const LVL = {basic: ['mid'], beginner: ['mid', 'left', 'right']};
const pickOf = level => ({kicks: LVL[level] || KICKS.map(q => q.k)});
const LVI = {basic: 0, beginner: 1, intermediate: 2, hard: 3, extreme: 4, hardcore: 5};

/* 🏟️ Sports Day holes = the Meadow's own course maker (NogshotCourse: bends, ponds, hedges, the mill, real trees) at kick size, flat ground. par 3 = 60–80 m · par 4 = 95–130 · par 5 = 145–180.
   + the Old Oak: one tree beside the straight line, so a curl has something to go round · + the crowd behind the barrel (bunting, Bessie the cow, a goose, hay) — they are solid, the ball bounces off */
const LEN = {3: [66, 80], 4: [98, 128], 5: [146, 176]};
const KIND = {3: ['curve', 'narrow', 'curve'], 4: ['curve', 'dogleg', 'scurve', 'windmill'], 5: ['dogleg', 'zigzag', 'scurve', 'ysplit', 'curve']};
const TIPS = {puddle: 'A duck pond in the lane! Bend your kick round it, or chip over the ducks.', windmill: 'Hedges and a windmill! Find the gap in the middle.', ysplit: 'Two lanes! The narrow one is shorter, the wide one is safer.', narrow: 'A thin lane today. Low and straight!'};
const segD = (px, py, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = clamp(((px - a.x) * dx + (py - a.y) * dy) / L, 0, 1), x = a.x + dx * t, y = a.y + dy * t; return {d: hyp(px - x, py - y), x, y, t}; };
const walk = f => { let s = 0; for(let i = 1; i < f.length; i++) s += hyp(f[i].x - f[i - 1].x, f[i].y - f[i - 1].y); return s; };
const along = (f, s) => { for(let i = 1; i < f.length; i++){ const l = hyp(f[i].x - f[i - 1].x, f[i].y - f[i - 1].y); if(s <= l || i === f.length - 1){ const t = clamp(s / (l || 1), 0, 1); return {x: lerp(f[i - 1].x, f[i].x, t), y: lerp(f[i - 1].y, f[i].y, t), a: Math.atan2(f[i].y - f[i - 1].y, f[i].x - f[i - 1].x)}; } s -= l; } return {x: f[0].x, y: f[0].y, a: 0}; };
const nearS = (f, x, y) => { let b = {d: 1e9, s: 0}, s0 = 0; for(let i = 1; i < f.length; i++){ const q = segD(x, y, f[i - 1], f[i]), l = hyp(f[i].x - f[i - 1].x, f[i].y - f[i - 1].y); if(q.d < b.d) b = {d: q.d, s: s0 + q.t * l}; s0 += l; } return b; };
const free = (H, x, y, r) => ['rough', 'deep', 'fairway'].indexOf(H.surf(x, y)) >= 0 && !(H.blocks || []).some(b => b.k === 'tree' ? hyp(x - b.x, y - b.y) < b.r + r : segD(x, y, b.a, b.b).d < b.w / 2 + r) && !H.bunkers.some(b => hyp(x - b.x, y - b.y) < b.r * 1.3 + r);
function makeHole(E, seed, level, par){ par = clamp(par || 3, 3, 5); const C = window.NogCourse, li = LVI[level] == null ? 0 : LVI[level], r = TKr().rng((seed | 0) * 173 + par * 7 + 5), rr = (a, b) => a + (b - a) * r();
  const gr = rr(6.4, 7.6) - li * 0.25, fw = [16, 14.5, 13, 12, 11, 10][li], want = rr(LEN[par][0], LEN[par][1]), ks = KIND[par], kind = ks[Math.floor(r() * ks.length) % ks.length];
  /* the course maker asks the golf engine for the plain numbers: we answer with kick-size ones · LOOP_SEEDS = "no cows or sprinklers in the way" */
  const eng = {LOOP_SEEDS: [seed], makeHole: (sd, lv, p) => { const b = E.makeHole(sd, lv, p), s = b.green.slope, w = b.wind; return {level: b.level, wind: {x: w.x * 0.5, y: w.y * 0.5, speed: w.speed * 0.5, dirDeg: w.dirDeg}, len: want, fw, green: {r: gr, slope: Object.assign({}, s, {x: s.x * 0.8, y: s.y * 0.8, m: s.m * 0.8})}, cup: {r: CUP.r, cap: CUP.by[lv] || CUP.v}}; }};
  const H = C.make(eng, kind, seed, level, par); H.way = 'kick'; H.trees = []; H.tip = TIPS[kind] || null; H.brave = null;
  /* 🦆 the duck pond in the lane (par 3, 🐣+): 7 m of water where a straight drive wants to roll */
  if(par === 3 && li >= 1 && r() < 0.55){ const q = along(H.fair, walk(H.fair) * rr(0.62, 0.7)), sd = r() < 0.5 ? -1 : 1, x = q.x - Math.sin(q.a) * sd * 1.2, y = q.y + Math.cos(q.a) * sd * 1.2;
    if(!H.bunkers.some(b => hyp(x - b.x, y - b.y) < b.r * 1.3 + 5) && free(H, x, y, 4.2)){ H.things.push({k: 'pond', poly: C.blob(x, y, 3.3, (seed | 0) + 77, {wob: 0.14, sx: 1.15, sy: 0.9, rot: q.a}), ducks: 1}); C.finish(H); H.tip = TIPS.puddle; H.puddle = {x, y}; } }
  /* 🌳 the Old Oak: on the straight line's edge, where the drive still flies low */
  { const W = walk(H.fair), first = along(H.fair, Math.min(W, 46)), L = hyp(first.x, first.y) || 1, nx = -first.y / L, ny = first.x / L, sd = r() < 0.5 ? -1 : 1;
    for(const [f, off] of [[0.46, 1.6], [0.52, 1.6], [0.46, -1.6], [0.52, -1.6], [0.4, 2.6], [0.4, -2.6]]){ const x = first.x * f + nx * sd * off, y = first.y * f + ny * sd * off; if(!free(H, x, y, 3.2) || H.surf(x, y) !== 'fairway') continue;
      const o = {k: 'tree', sp: 'oak', x, y, r: 2.7, tr: 0.36, h0: 1.7, h1: 6.6, old: true}; H.things.push(o); H.blocks.push({k: 'tree', sp: 'oak', x, y, r: o.r * 0.9, tr: o.tr, h0: o.h0, h1: o.h1}); H.oak = {x, y}; break; } }
  /* 🐄 the crowd: behind the green, facing the barrel */
  { const g = H.green, fe = H.fair[H.fair.length - 1], a0 = Math.atan2(g.y - fe.y, g.x - fe.x); H.fans = [];
    const row = a => { const d = g.rad(a) + 4.4, c = {x: g.x + Math.cos(a) * d, y: g.y + Math.sin(a) * d}, tx = -Math.sin(a), ty = Math.cos(a), at = (u, v) => ({x: c.x + tx * u + Math.cos(a) * v, y: c.y + ty * u + Math.sin(a) * v});
      const L = [{k: 'bunt', len: 6, a, p: at(0, 0), r: 0.4}, {k: 'cow', a, p: at(-1.2, 2.2), r: 1.5}, {k: 'goose', a, p: at(1.5, 1.7), r: 0.6}, {k: 'bale', a: a + 0.4, p: at(3.4, 2.1), r: 1}], ends = [at(-3, 0), at(3, 0), at(-1.2, 2.2), at(1.5, 1.7), at(3.4, 2.1), at(-2.6, 2.4), at(0.2, 2.4)];
      return ends.every(q => free(H, q.x, q.y, 0.9)) ? L : null; };
    let L = null; for(const da of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4]) if((L = row(a0 + da))) break;
    (L || []).forEach(q => { const f = {k: q.k, x: q.p.x, y: q.p.y, a: q.a, len: q.len}; H.fans.push(f); const tx = -Math.sin(q.a), ty = Math.cos(q.a), wall = (hw, w, h, who) => H.blocks.push({k: 'wall', a: {x: f.x - tx * hw, y: f.y - ty * hw}, b: {x: f.x + tx * hw, y: f.y + ty * hw}, w, h, who});
      if(q.k === 'bunt') [-1, 1].forEach(s => H.blocks.push({k: 'wall', a: {x: f.x + tx * 3 * s, y: f.y + ty * 3 * s}, b: {x: f.x + tx * 3 * s, y: f.y + ty * 3 * s}, w: 0.3, h: 1.9, who: 'post'}));
      else if(q.k === 'cow') wall(0.9, 1.3, 1.6, 'cow'); else if(q.k === 'goose') wall(0.1, 0.7, 0.8, 'goose'); else wall(0.35, 1.1, 0.9, 'bale'); }); }
  return H; }

/* ✈️ + 🛞 the kick: drag + Magnus curl in the air → bounces → a long roll (the curl fades on the grass) → the barrel catches it below its speed.
   Solid things: leaves = it drops · trunk, wall, hedge, animals = a real bounce · bush = it slows inside. marks = [{t, k}] for the sounds */
function path(H, ball, o){ const kq = o.pass ? PASS : KB[o.kick] || KB.mid, pull = clamp(o.pull == null ? 1 : o.pull, 0, 1.05), v0 = kq.v * Math.sqrt(pull), a0 = kq.loft * D2R, dir = (o.dir || 0) * D2R, curl = o.pass ? 0 : kq.curl || 0;
  const w = H.wind || {x: 0, y: 0}, cup = H.cup, cr = cup.r || CUP.r, cv = cup.cap || CUP.v, gs = H.green && H.green.slopeAt, sl = (H.green && H.green.slope) || {x: 0, y: 0}, pts = [], marks = [], dt = 1 / 120;
  const BL = (H.blocks || []).map(b => b.k === 'tree' ? {b, x: b.x, y: b.y, R: b.r + 0.3, in: hyp(ball.x - b.x, ball.y - b.y) < b.r} : {b, x: (b.a.x + b.b.x) / 2, y: (b.a.y + b.b.y) / 2, R: hyp(b.b.x - b.a.x, b.b.y - b.a.y) / 2 + b.w / 2 + 0.3});
  let s = {x: ball.x, y: ball.y, z: 0, vx: v0 * Math.cos(a0) * Math.cos(dir), vy: v0 * Math.cos(a0) * Math.sin(dir), vz: v0 * Math.sin(a0)}, t = 0, land = null, inCup = false, apex = 0, hit = null, sp0 = curl, hop = false;
  pts.push({x: s.x, y: s.y, z: 0, t: 0});
  const bounce = (nx, ny, e) => { const vn = s.vx * nx + s.vy * ny; if(vn >= 0) return false; s.vx -= (1 + e) * vn * nx; s.vy -= (1 + e) * vn * ny; s.vx *= 0.85; s.vy *= 0.85; sp0 = 0; return -vn; };
  const mark = (k, v) => { const l = marks[marks.length - 1]; if(v > 0.6 && !(l && l.k === k && t - l.t < 0.25)) marks.push({t, k, v}); };
  for(let i = 0; i < 3600; i++){ const sh = hyp(s.vx, s.vy) || 1e-6, air = s.z > 0.001 || s.vz > 0.01;
    if(air){ const rx = s.vx - w.x, ry = s.vy - w.y, sp = hyp(rx, ry, s.vz), px = -s.vy / sh, py = s.vx / sh, mg = AIR.magnus * sp0 * sh;
      s.vx += (-AIR.k * sp * rx + mg * px) * dt; s.vy += (-AIR.k * sp * ry + mg * py) * dt; s.vz += (-G - AIR.k * sp * s.vz) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if(s.z > apex) apex = s.z;
      if(s.z <= 0){ s.z = 0; if(!land) land = {x: s.x, y: s.y, t}; const k = H.surf(s.x, s.y); if(k === 'water'){ pts.push({x: s.x, y: s.y, z: 0, t}); break; }
        if(hyp(s.x - cup.x, s.y - cup.y) < cr * 0.8 && !hop){ inCup = true; pts.push({x: cup.x, y: cup.y, z: -0.2, t}); break; }   /* 🛢️ straight in from the air */
        const soft = k === 'sand' || k === 'wet', e = soft ? 0.1 : k === 'green' ? 0.42 : 0.38; if(-s.vz > 1.2){ s.vz = -s.vz * e; const q = soft ? 0.4 : 0.82; s.vx *= q; s.vy *= q; sp0 *= 0.6; } else s.vz = 0; } }
    else { const k = H.surf(s.x, s.y), ns = Math.max(0, sh - (ROLL[k] || 2) * dt), px = -s.vy / sh, py = s.vx / sh, cl = 0.35 * sp0 * Math.min(1, sh / 6);
      s.vx = s.vx * ns / sh + cl * px * dt; s.vy = s.vy * ns / sh + cl * py * dt; if(k === 'green'){ const g = gs ? gs(s.x, s.y) : sl, m = hyp(g.x, g.y), q = m > 0.6 ? 0.6 / m : 1; s.vx += g.x * q * dt; s.vy += g.y * q * dt; } sp0 *= 0.9934; s.x += s.vx * dt; s.y += s.vy * dt;
      const dc = hyp(s.x - cup.x, s.y - cup.y); if(dc < cr){ if(ns < cv){ inCup = true; pts.push({x: cup.x, y: cup.y, z: -0.2, t}); break; } if(!hop && dc < cr * 0.7){ hop = true; hit = hit || 'rim'; mark('rim', 2); s.vx *= 0.7; s.vy *= 0.7; s.vz = 1.5; s.z = 0.01; } } else if(dc > cr * 2) hop = false;
      if(ns < 0.04 || k === 'water') break; }
    for(const q of BL){ const dx = s.x - q.x, dy = s.y - q.y; if(dx > q.R || dx < -q.R || dy > q.R || dy < -q.R) continue; const b = q.b;
      if(b.k === 'tree'){ const d = hyp(dx, dy) || 1e-6; if(b.sp === 'bush'){ if(d < b.r && s.z < b.h1 && !q.in){ const v = hyp(s.vx, s.vy); if(v > 1.2){ if(!q.on){ q.on = true; hit = hit || 'bush'; mark('leaf', v); } s.vx *= 0.93; s.vy *= 0.93; } } continue; }
        if(d < b.tr + BRAD && s.z <= b.h0 + 0.3){ const v = bounce(dx / d, dy / d, 0.45); if(v){ hit = 'tree'; mark('wood', v); } s.x = q.x + dx / d * (b.tr + BRAD); s.y = q.y + dy / d * (b.tr + BRAD); }
        else if(d < b.r && s.z > b.h0 && s.z < b.h1 && !q.on && !q.in){ q.on = true; hit = 'tree'; mark('leaf', 5); s.vx *= 0.2; s.vy *= 0.2; s.vz = Math.min(s.vz, 0); sp0 = 0; } }
      else if(s.z < b.h){ const n = segD(s.x, s.y, b.a, b.b), R = b.w / 2 + BRAD; if(n.d < R){ const nx = (s.x - n.x) / (n.d || 1e-6), ny = (s.y - n.y) / (n.d || 1e-6), v = bounce(nx, ny, b.who === 'bale' || !b.who ? 0.25 : 0.45); if(v){ hit = b.who || 'wall'; mark(b.who || 'wall', v); } s.x = n.x + nx * R; s.y = n.y + ny * R; } } }
    t += dt; if(i % 3 === 0) pts.push({x: s.x, y: s.y, z: Math.max(0, s.z), t}); }
  if(!inCup) pts.push({x: s.x, y: s.y, z: 0, t}); return {pts, land: land || {x: s.x, y: s.y, t}, apex, inCup, hit, marks, stop: {x: inCup ? cup.x : s.x, y: inCup ? cup.y : s.y, t}}; }
/* 🦶 a soft pass: on the green, or close with nothing but grass to the barrel */
function isPass(H, ball){ const k = H.surf(ball.x, ball.y); if(k === 'green') return true; const d = H.toCup(ball); if(d > PASSD || k === 'sand' || k === 'water') return false;
  const n = Math.ceil(d / 0.5); for(let i = 1; i < n; i++){ const x = lerp(ball.x, H.cup.x, i / n), y = lerp(ball.y, H.cup.y, i / n), q = H.surf(x, y); if(q === 'sand' || q === 'water') return false; if((H.blocks || []).some(b => b.k === 'tree' ? hyp(x - b.x, y - b.y) < (b.sp === 'bush' ? b.r : b.tr) + 0.3 : segD(x, y, b.a, b.b).d < b.w / 2 + 0.3)) return false; } return true; }
const lieK = lie => lie === 'rough' || lie === 'wet' ? 0.88 : lie === 'sand' ? 0.7 : 1;
function shoot(H, ball, o){ const g = o.grade || 'P', sg = (o.err || 0) < 0 ? -1 : 1, lie = H.surf(ball.x, ball.y), pass = isPass(H, ball), kick = pass ? 'pass' : (o.pick && o.pick.kick) || 'mid';
  const side = (pass ? SIDE[g] * 0.5 : SIDE[g] * (lie === 'rough' ? 1.3 : lie === 'sand' ? 1.6 : 1)) * (g === 'P' ? 0 : sg), dir = (o.aim || 0) + side;
  const P = path(H, ball, {kick, pass, pull: o.pull * (pass ? 1 : lieK(lie)), dir}), stop = {x: P.stop.x, y: P.stop.y}, water = !P.inCup && H.surf(stop.x, stop.y) === 'water', out = !P.inCup && (water || H.out(stop.x, stop.y));
  const drop = water ? (H.dropAt ? H.dropAt(ball, stop) : {x: ball.x, y: ball.y}) : null, li = P.land ? P.pts.findIndex(q => q.t >= P.land.t) : -1;
  return {P: {pts: li > 0 ? P.pts.slice(0, li + 1) : P.pts, land: pass ? null : P.land, apex: P.apex}, R: {pts: P.pts, stop, inCup: P.inCup}, stop, inCup: P.inCup, lie, out, water, drop, free: water && H.level === 'basic', sand: !P.inCup && H.surf(stop.x, stop.y) === 'sand', side, dir, club: kick, kick, curl: !pass && !!(KB[kick] && KB[kick].curl), spin: pass ? 0 : (KB[kick] && KB[kick].curl) || 0,
    hit: P.hit, marks: P.marks, putt: pass, power: false, over: 0, pshot: false, ctl: null, style: 'classic', way: 'kick'}; }
const dirTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R, ang = a => ((a + 540) % 360) - 180;
/* 📏 how far each kick goes on plain mown grass (worked out once), so a plan starts close to right */
const TAB = {}, FLATH = {surf: () => 'fairway', cup: {x: 9999, y: 9999, r: 0.5}, blocks: [], wind: {x: 0, y: 0}};
function tab(kick){ if(TAB[kick]) return TAB[kick]; const T = []; for(let i = 0; i <= 10; i++){ const e = path(FLATH, {x: 0, y: 0}, {kick, pass: kick === 'pass', pull: i / 10, dir: 0}).stop; T.push({d: hyp(e.x, e.y), a: dirTo({x: 0, y: 0}, e)}); } return (TAB[kick] = T); }
function pullFor(kick, d){ const T = tab(kick); for(let i = 1; i <= 10; i++) if(T[i].d >= d){ const t = (d - T[i - 1].d) / ((T[i].d - T[i - 1].d) || 1); return {pull: (i - 1 + t) / 10, off: T[i].a}; } return {pull: 1, off: T[10].a}; }
/* 🎯 plan: the pull + aim that stops a clean kick on a spot (trees and animals are left out: the kid sees the real line) */
function plan(H, ball, target, pick){ const pass = isPass(H, ball), kick = pass ? 'pass' : (pick && pick.kick) || 'mid', cupT = hyp(target.x - H.cup.x, target.y - H.cup.y) < 0.4, k0 = pass ? 1 : lieK(H.surf(ball.x, ball.y)), dist = hyp(target.x - ball.x, target.y - ball.y) + (cupT ? 0.4 : 0), tdir = dirTo(ball, target), H0 = Object.assign({}, H, {blocks: [], cup: FLATH.cup});
  const s0 = pullFor(kick, dist); let pull = s0.pull, aim = tdir - s0.off, best = null;
  for(let i = 0; i < 9; i++){ const P = path(H0, ball, {kick, pass, pull, dir: aim}), e = P.stop, de = hyp(e.x - ball.x, e.y - ball.y), da = ang(dirTo(ball, e) - tdir), er = hyp(de - dist, de * da * D2R); if(!best || er < best.er) best = {er, pull, aim}; if(er < 0.12) break;
    pull = clamp(pull * clamp(dist / Math.max(0.3, de), 0.55, 1.7), 0.01, k0); aim = ang(aim - da * 0.95); }
  return {pull: Math.min(1, best.pull / k0), aim: best.aim, kick}; }
const reach = (pick, H, ball) => tab(H && ball && isPass(H, ball) ? 'pass' : (pick && pick.kick) || 'mid')[10].d;
/* 🤖 the careful kicker: the barrel when it is in reach, else the farthest safe spot down either lane · every kick is tried for real (trees count) and the one that leaves the shortest way home wins */
function target(H, ball, p){ const d = H.toCup(ball), pass = isPass(H, ball), ks = pass ? ['mid'] : pickOf(H.level).kicks, main = walk(H.fair), fe = H.fair[H.fair.length - 1], endD = hyp(H.cup.x - fe.x, H.cup.y - fe.y); let best = null;
  const home = q => { const n = nearS(H.fair, q.x, q.y), dc = H.toCup(q); let v = n.s >= main - 0.5 ? dc : Math.max(dc, main - n.s + endD); if(H.alt){ const m = nearS(H.alt.fair, q.x, q.y); if(m.d < n.d) v = Math.max(dc, walk(H.alt.fair) - m.s + main - H.alt.joinS + endD); } return v; };
  const tryT = (t, kick) => { const pl = plan(H, ball, t, {kick}), s = shoot(H, ball, {pull: pl.pull, aim: pl.aim, grade: 'P', pick: {kick}}), sf = H.surf(s.stop.x, s.stop.y), sc = s.inCup ? -9 : home(s.stop) + (s.out ? 70 : 0) + (s.hit ? 3 : 0) + (sf === 'sand' ? 12 : sf === 'rough' || sf === 'wet' ? 6 : 0) + (kick === 'mid' ? 0 : 1.2);
    if(!best || sc < best.sc) best = {sc, x: t.x, y: t.y, pick: {kick}, pull: pl.pull, aim: pl.aim, in: s.inCup, bad: s.out || !!s.hit}; };
  if(pass){ tryT({x: H.cup.x, y: H.cup.y}, 'mid'); return best; }
  for(const kick of ks){ const R = reach({kick}) * lieK(H.surf(ball.x, ball.y)); if(d <= R) tryT({x: H.cup.x, y: H.cup.y}, kick); }
  if(best && best.in) return best;
  const spots = (R, dy) => { const out = []; [H.fair].concat(H.alt ? [H.alt.fair] : []).forEach(f => { const s0 = nearS(f, ball.x, ball.y).s, L = walk(f); let b = null; for(let s = s0 + 5; s <= L; s += 2.5){ const q = along(f, s), x = q.x - Math.sin(q.a) * dy, y = q.y + Math.cos(q.a) * dy; if(hyp(x - ball.x, y - ball.y) <= R && H.surf(x, y) === 'fairway') b = {x, y}; } if(b) out.push(b); }); return out; };
  for(const kick of ks){ const R = reach({kick}) * lieK(H.surf(ball.x, ball.y)) * 0.97; for(const f of [1, 0.78]) spots(R * f, 0).forEach(t => tryT(t, kick)); }
  if(!best || best.bad) for(const kick of ks){ const R = reach({kick}) * 0.95; for(const f of [1, 0.6, 0.35]) for(const dy of [-4, 4]) spots(R * f, dy).forEach(t => tryT(t, kick)); }
  if(!best) tryT({x: H.cup.x, y: H.cup.y}, 'mid');
  return best; }
/* 🤖 Robo-Caddie: kicks like the careful one, presses like GaugeKit's bot at this level (B = NogshotEngine.bot), pull a little off · seed keeps it the same on a replay */
const BOFF = {P: 0.04, G: 0.1, g: 0.18, M: 0.28};
function botShot(B, a, seed){ const r = TKr().rng((seed | 0) * 7 + 3), g = B && B.press ? B.press() : 'P', off = BOFF[g] || 0; return Object.assign({}, a, {grade: g, err: r() < 0.5 ? -0.1 : 0.1, pull: clamp(a.pull * (1 + (r() * 2 - 1) * off), 0.05, 1)}); }
function auto(H, ball, p){ const b = target(H, ball, p); return {pull: b.pull, aim: b.aim, grade: 'P', err: 0, pick: b.pick}; }
function words(H, ball, mark, pick){ const pass = isPass(H, ball), q = pass ? {name: 'Pass'} : KB[pick.kick] || KB.mid; return {club: '⚽ ' + q.name.toUpperCase(), tilt: '', max: Math.round(reach(pick, H, ball))}; }

/* 🎨 pictures */
const ART = {mid: '<path d="M13 3l6 7h-4v12h-4V10H7z"/>', left: '<path d="M4 9l8-6v4c7 0 10 5 9 15-2-6-5-8-9-8v4z"/>', right: '<path d="M22 9l-8-6v4c-7 0-10 5-9 15 2-6 5-8 9-8v4z"/>', chip: '<path d="M3 22C4 8 12 3 19 8l3-3v10H12l3-3c-5-3-9 2-9 10z"/>', toe: '<path d="M3 11h11V7l9 6-9 6v-4H3zM3 21h14v2H3z"/>'};
const patch = (k, on) => `<svg viewBox="0 0 26 26" fill="${on ? '#D8463A' : '#FFF3DC'}">${ART[k]}</svg>`;
const bootSvg = '<svg viewBox="0 0 52 44"><path d="M8 6h14l2 14c8 3 18 4 20 10 1 4 0 6-3 6H10c-3 0-4-2-4-5z" fill="#6E4522" stroke="#3A2410" stroke-width="2.5"/><path d="M24 20l-6 2M29 22l-5 3M34 24l-4 3" stroke="#FFF3DC" stroke-width="2.2"/><path d="M8 40h34" stroke="#3A2410" stroke-width="4" stroke-linecap="round" stroke-dasharray="5 5"/></svg>';
const rosette = (c, n, big) => { const R = big ? 26 : 20, cx = 30, cy = 26; let s = `<svg viewBox="0 0 60 ${big ? 92 : 80}"><path d="M${cx - 9} ${cy + 10} L${cx - 15} ${cy + 46} L${cx - 7} ${cy + 40} L${cx - 2} ${cy + 48} L${cx} ${cy + 12}Z" fill="${c[1]}"/><path d="M${cx + 9} ${cy + 10} L${cx + 15} ${cy + 46} L${cx + 7} ${cy + 40} L${cx + 2} ${cy + 48} L${cx} ${cy + 12}Z" fill="${c[1]}"/>`;
  for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; s += `<circle cx="${(cx + Math.cos(a) * R * 0.8).toFixed(1)}" cy="${(cy + Math.sin(a) * R * 0.8).toFixed(1)}" r="${(R * 0.32).toFixed(1)}" fill="${c[0]}"/>`; }
  return s + `<circle cx="${cx}" cy="${cy}" r="${R * 0.62}" fill="#FFF8EE" stroke="${c[1]}" stroke-width="2.5"/><text x="${cx}" y="${cy + (big ? 7 : 6)}" text-anchor="middle" font-family="Luckiest Guy,Fredoka" font-size="${big ? 15 : 17}" fill="${c[1]}">${n}</text></svg>`; };
const RC = {under: ['#3B78C9', '#1F4E8C'], par: ['#D8463A', '#8E2420'], over: ['#F2C53A', '#A07A12'], champ: ['#7B4FC9', '#46288A']};
const bunting = () => { let s = '<svg viewBox="0 0 300 20" preserveAspectRatio="none"><path d="M0 2 Q150 10 300 2" stroke="#6E4522" stroke-width="1.5" fill="none"/>'; const cs = ['#D8463A', '#3B78C9', '#F2C53A', '#4FA35A', '#FFF8EE'];
  for(let i = 0; i < 15; i++){ const x = 4 + i * 20, y = 2 + Math.sin((x / 300) * Math.PI) * 7; s += `<path d="M${x} ${y} l14 0 l-7 11z" fill="${cs[i % 5]}"/>`; } return s + '</svg>'; };
function card(o){ const rows = o.rows || [], tot = rows.reduce((a, q) => a + q.s, 0), par = rows.reduce((a, q) => a + q.par, 0), d = tot - par, curls = rows.reduce((a, q) => a + (q.curl || 0), 0), champ = d <= 0;
  const say = champ ? 'Champion kicker! The big rosette is yours!' : d <= rows.length ? 'A fine sports day! Kick it again?' : 'Every kick counts. Same time next Saturday!';
  return `<div class="kg-card"><div class="bunt">${bunting()}</div><div class="tt">⚽ Sports Day Kick<small>${esc(o.name || '')} · ${rows.length} hole${rows.length > 1 ? 's' : ''}</small></div>
    <div class="ros">${rows.map((q, i) => rosette(q.s < q.par ? RC.under : q.s === q.par ? RC.par : RC.over, q.s)).join('')}</div>
    <div class="paper">${champ ? `<span class="champ">${rosette(RC.champ, '1st', true)}</span>` : ''}<b>${tot}</b><div>kick${tot === 1 ? '' : 's'} · par ${par}<br>${d === 0 ? '⛳ level par' : d < 0 ? '🔵 ' + (-d) + ' under par' : '🟡 ' + d + ' over par'}${curls ? ' · 🎀 ' + curls + ' curl goal' + (curls > 1 ? 's' : '') : ''}</div><div class="say">📣 Knot: “${say}”</div></div></div>`; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const tile = () => `<svg viewBox="0 0 60 60" width="40" height="40"><rect x="6" y="36" width="48" height="20" rx="6" fill="#E8C35A"/><path d="M6 44h48M6 50h48" stroke="#C99A36" stroke-width="2"/><circle cx="30" cy="25" r="15" fill="#D9B57A" stroke="#5A3A1E" stroke-width="2.5"/><path d="M30 14l6 4-2 7h-8l-2-7z" fill="#8A5A2E"/><path d="M0 6 Q30 14 60 6" stroke="#6E4522" stroke-width="1.5" fill="none"/><path d="M6 7l8 1-4 6zM22 10l8 1-4 6zM38 10l8-1-3 7zM52 7l7-1-3 6z" fill="#D8463A"/></svg>`;
const panel = () => `<div class="kg-panel">${tile().replace('width="40" height="40"', '')}<div>Tap the side of Knot’s patched ball: bend it round the oak, chip it over the pond, roll it into the barrel!</div></div>`;
/* 📌 setup: 3 event slips on the Sports Day board (9 = Sports Day Nine, oranges at half-time) · rec = this player's NogWays kick {best, plays} */
const SIZES = [{k: '1', n: 1, name: 'Kick-off', sub: 'one hole'}, {k: '3', n: 3, name: 'Meadow Cup', sub: '3 holes'}, {k: '9', n: 9, name: 'Sports Day Nine', sub: '9 holes · oranges'}];
const sizeName = k => (SIZES.find(z => z.k === String(k)) || SIZES[0]).name;
function sizes(sel, rec){ const best = (rec && rec.best) || {};
  return `<div class="kg-cork"><div class="bunt">${bunting()}</div>${panel()}<div class="kg-slips">${SIZES.map((z, i) => `<button class="pick card map" data-k="${z.k}" data-sound="pop">${rosette([RC.par, RC.under, RC.champ][i], z.n).replace('viewBox="0 0 60 80"', 'viewBox="2 0 56 78"')}<div class="nm">${z.name}</div><div class="sub">${z.sub}${best[z.n] ? ' · 🏅 ' + best[z.n] : ''}</div></button>`).join('')}</div></div>`; }
/* 🍊 half-time (between holes 4 and 5 of the Nine): orange quarters, like every school football team */
const noon = d => 'Half-time! Orange quarters for everyone. ' + (d < 0 ? 'You’re ' + (-d) + ' under, keep those boots on!' : d === 0 ? 'Level par, all to play for.' : 'Five more barrels, plenty of time to come back.');
const orange = '<svg viewBox="0 0 44 30"><path d="M3 6a19 19 0 0 0 38 0z" fill="#F28C1E" stroke="#B4560E" stroke-width="2"/><path d="M7 7a15 15 0 0 0 30 0z" fill="#FFD08A"/><path d="M22 7v14M22 7l-10 9M22 7l10 9M22 7H8M22 7h14" stroke="#F28C1E" stroke-width="2"/></svg>';
const noonArt = () => `<div class="kg-half">${orange}HALF-TIME ORANGES${orange}</div>`;

/* 🎮 field side (X = the way context from NogshotField) */
let HUD = null;
function hud(X, p, on, level){ if(!HUD || HUD.parentNode !== X.wrap){ HUD = document.createElement('div'); HUD.className = 'kg-hud kg-off'; X.wrap.appendChild(HUD);
    HUD.addEventListener('pointerdown', e => { const b = e.target.closest('.kg-p'); e.stopPropagation(); if(!b || !HUD.P) return; e.preventDefault(); HUD.P.wpick.kick = b.dataset.k; draw(HUD.L); try { UISound.play('pop'); } catch(x){} X.refresh && X.refresh(); }); }
  HUD.P = p; HUD.L = level; HUD.classList.toggle('kg-off', !on); if(on) draw(level);
  function draw(lv){ const q = HUD.P.wpick, L = pickOf(lv || 'basic'), pass = X.H && isPass(X.H, HUD.P.ball), cur = KB[q.kick] ? q.kick : 'mid';
    HUD.innerHTML = `<div class="kg-face${pass ? ' pass' : ''}">${KICKS.map(k => `<button class="kg-p ${cur === k.k ? 'on' : ''} ${pass || !L.kicks.includes(k.k) ? 'lock' : ''}" data-k="${k.k}" aria-label="${k.name}" style="left:${50 + k.at[0] * 33}%;top:${50 + k.at[1] * 33}%">${patch(k.k, cur === k.k)}</button>`).join('')}${pass ? `<div class="kg-foot">${bootSvg}PASS</div>` : ''}</div>`; } }
/* 🌳 3D: the sunk barrel · bunting by the tee + behind the green · the crowd (🧊 3DKit pool gf). The trees, hedges, ponds = NogshotCourse */
function dress(X){ const {K, HOLE, v3, H} = X, TP = window.ThreeProps, PR = TP ? K._nogPR || (K._nogPR = TP.make(K)) : null;
  const pool = (code, o) => { try { return PR ? PR.make(code, Object.assign({seed: H.seed}, o)) : null; } catch(e){ return null; } };
  const put = (code, o, x, y, ry) => { const g = pool(code, o); if(!g) return null; g.position.copy(v3(x, y, 0)); g.position.y += X.GH || 0; g.rotation.y = ry || 0; HOLE.add(g); return g; };
  const yaw = a => { const d = X.tdir(a / D2R); return Math.atan2(d.x, d.z); };   /* front +z looks along hole angle a */
  const bc = put('gf-barrelcup1', {parts: {pennant: false}}, H.cup.x, H.cup.y);   /* the field's own flag stays */
  if(bc && X.hideCup) X.hideCup(false);
  const f0 = Math.atan2(H.fair[1].y, H.fair[1].x), tb = {x: Math.cos(f0) * 5 + Math.sin(f0) * 5.6, y: Math.sin(f0) * 5 - Math.cos(f0) * 5.6}; if(free(H, tb.x, tb.y, 1)) put('gf-bunting1', {len: 5}, tb.x, tb.y, yaw(f0) + Math.PI / 2);
  X.fans = (H.fans || []).map((f, i) => { const back = yaw(f.a + Math.PI), g = f.k === 'bunt' ? put('gf-bunting1', {len: f.len}, f.x, f.y, back) : f.k === 'cow' ? put('gf-cow1', {}, f.x, f.y, back + Math.PI / 2 - 0.5) : f.k === 'goose' ? put('gf-goose1', {coat: 'white'}, f.x, f.y, back) : put('gf-haybale1', {}, f.x, f.y, back); return g && {g, k: f.k, i}; }).filter(Boolean);
  X.cheer = 0; X.fanT = 0; }
const FWHO = {cow: 'moo', goose: 'honk'};
function tick(X, dt){ if(!X.fans) return; X.fanT += dt; if(X.cheer > 0) X.cheer -= dt; X.fans.forEach(f => { const A = f.g.userData.act; if(!A) return; const on = X.cheer > 0, L = f.k === 'cow' ? 1.7 : 1.5; try { A(on ? FWHO[f.k] : 'idle', on ? (1.7 - Math.min(1.7, X.cheer)) % L : X.fanT + f.i); } catch(e){ f.g.userData.act = null; } }); }
/* ⚽ the ball: 3DKit's patched leather ball, turned round its own middle · 🎀 the Rosette Ball look = the same ball in cream + blue */
function ballMesh(X, i, bag){ const {K} = X, M = K.M; let m = null; try { const g = window.ThreeProps.make(K).make('gf-kickball1', {}); g.traverse(c => { if(!m && c.isMesh && c.geometry) m = c; }); } catch(e){ m = null; }
  if(!m){ const B = new K.Bld(); B.add(K.G.ico1, '#D9B57A', M(0, 0, 0, 0, 0, 0, BRAD * 2)); for(let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; B.add(K.G.ico1, '#8A5A2E', M(Math.cos(a) * BRAD * 0.82, Math.sin(a) * BRAD * 0.82, (k % 2 ? 1 : -1) * BRAD * 0.25, 0, 0, 0, BRAD * 0.62)); } return B.mesh(); }
  m.geometry = m.geometry.clone(); m.geometry.translate(0, -BRAD, 0); const c = m.geometry.attributes.color, ros = bag && bag.kick === 'rosette';
  if(c && (ros || i)) for(let k = 0; k < c.count; k++){ const l = c.getX(k) * 0.3 + c.getY(k) * 0.59 + c.getZ(k) * 0.11, u = clamp((l - 0.06) / 0.3, 0, 1), D = ros ? [0.03, 0.14, 0.6] : [0.05, 0.06, 0.08]; c.setXYZ(k, lerp(D[0], ros ? 0.85 : 0.7, u), lerp(D[1], ros ? 0.8 : 0.72, u), lerp(D[2], ros ? 0.66 : 0.76, u)); }   /* 🤖 = grey patches, so two balls never look the same */
  return m; }
/* 🔊 */
const snd = (c, old, o) => { const U = window.UISound; try { if(U && U.sfx && U.sfx(c, o)) return; } catch(e){} if(old) old(); };
const need = () => { try { UISound.need(['wood', 'crowd', 'body', 'sport']); } catch(e){} };
const strike = (s, pull) => snd('ball.kick', null, {v: s.putt ? 0.25 + 0.2 * pull : 0.4 + 0.4 * pull, rate: s.kick === 'chip' ? 1.1 : s.kick === 'toe' ? 0.92 : 1});
const HITS = {wood: () => snd('wood.hit', null, {v: 0.5}), post: () => snd('wood.tap', null, {v: 0.6}), leaf: () => snd('land.soft', null, {v: 0.5, rate: 0.8}), bale: () => snd('bag.drop', null, {v: 0.5}), wall: () => snd('land.soft', null, {v: 0.6, rate: 0.76}), cow: () => snd('ball.kick', null, {v: 0.3, rate: 0.8}), goose: () => snd('ball.kick', null, {v: 0.25, rate: 1.2}), rim: () => snd('wood.tap', null, {v: 0.6, rate: 0.9})};
const SAID = {cow: '🐄 MOO!', goose: '🪿 HONK!', rim: '🛢️ TOO FAST!', bale: '🌾 POOF!'};
function fly(X, F){ const L = X.shot && X.shot.marks; if(!L) return; while(X.mi < L.length && F.t >= L[X.mi].t){ const m = L[X.mi++]; if(HITS[m.k]) HITS[m.k](); if(m.k === 'cow' || m.k === 'goose') X.cheer = Math.max(X.cheer, 1.7); if(SAID[m.k] && X.say) X.say(SAID[m.k]); } }
function goal(X, ace){ snd('wood.big', null, {v: 0.5, rate: 1.3}); setTimeout(() => snd(ace ? 'crowd.cheer' : 'crowd.clap', null, {v: 0.7}), 260); X.cheer = 3.4; }
const hitSay = h => ({tree: '🌳 bonk! a tree', bush: '🌿 stuck in a bush', wall: '🌿 off the hedge', rim: '🛢️ over the barrel', cow: '🐄 off the cow', goose: '🪿 off the goose', bale: '🌾 off the hay', post: '🎏 off the post'})[h] || '';
/* 🎬 mo-53 MotionNogshot (🎬 Motion chat, Aowu 13:15 "much better"): the real acts — the wind-up follows the pull (longer pull = longer run-up), then the act runs on its own clock from let-go */
const actOf = (X, ball, p) => (X.H && isPass(X.H, ball) ? 'nogshot.pass' : p && p.wpick && p.wpick.kick === 'chip' ? 'nogshot.chip' : 'nogshot.kick');
function contactMs(H, p){ const MN = typeof window !== 'undefined' && window.MotionNogshot; if(!MN || !p) return 330; return Math.round(MN.contact(actOf({H}, p.ball, p), p.A && p.A.wpull) * 1000); }
function motionPose(X, A, ph, u, dt, aimDeg, ball, p){ const MN = window.MotionNogshot; if(!MN || !X.CH || A.rotY0 == null) return false;
  if(ph === 'back' || ph === 'addr'){ A.wsec = null; if(ph === 'back') A.wpull = u; } else A.wsec = (A.wsec || 0) + dt;
  const d = X.tdir(aimDeg), b = X.v3(ball.x, ball.y, 0), name = actOf(X, ball, p);
  const r = MN.pose(X.CH, A, name, {pull: ph === 'addr' ? 0 : ph === 'back' ? u : (A.wpull || 1), sec: ph === 'addr' || ph === 'back' ? null : A.wsec, dt, yaw: A.rotY0 + Math.PI / 2, spot: {x: b.x, z: b.z}, dir: {x: d.x, z: d.z}});
  
  return !!r; }
const pose = (X, A, ph, u, t, dt, aimDeg, ball, p) => motionPose(X, A, ph, u, dt, aimDeg, ball, p);

const api = {k: 'kick', KICKS, KB, PASS, AIR, ROLL, CUP, SIDE, pickOf, makeHole, path, isPass, shoot, plan, reach, target, auto, botShot, words, rosette, card, tile, panel, SIZES, sizes, sizeName, noon, noonArt, hud, dress, tick, ballMesh, ballR: BRAD, need, strike, fly, goal, hitSay, pose, contactMs, actOf, unit: 'kick',
  pick0: level => ({kick: 'mid'}), feats: rows => { const n = rows.length, tot = rows.reduce((a, q) => a + q.s, 0), par = rows.reduce((a, q) => a + q.par, 0); return {curlGoals: rows.reduce((a, q) => a + (q.curl || 0), 0), kickWins: n >= 3 && tot <= par ? 1 : 0}; }, version: 'nog-r6b'};
if(typeof window !== 'undefined') window.NogKick = api; if(typeof module !== 'undefined') module.exports = api;
})();
