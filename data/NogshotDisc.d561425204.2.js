
(function(){
const chPose = (CH, A, p, t, dt) => { const c = A.carry; A.carry = null; try { CH.poseAvatar(A, p, t, dt); } finally { A.carry = c; } };   /* the field keeps a number in A.carry (club carry blend) — ThreeChibi wants its own */
const D2R = Math.PI / 180, G = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
const TKr = () => (typeof window !== 'undefined' && window.ThrowKit) || (typeof globalThis !== 'undefined' && globalThis.ThrowKit);
/* 🥧 the 3 kitchen discs (pitch §1): v = Perfect full-pull speed (m/s) · bank = how far a tilt turns it · lift = wing · flat carry ≈ 56 · 36 · 20 m */
const DISCS = [{k: 'pie', em: '🥧', name: 'Pie Tin', sub: 'far', v: 24, bank: 24, lift: 0.017, col: '#C9CED6'},
  {k: 'plate', em: '🍽️', name: 'Tin Plate', sub: 'middle', v: 21, bank: 22, lift: 0.017, col: '#F4F1E8'},
  {k: 'lid', em: '🫙', name: 'Jar Lid', sub: 'straight', v: 17, bank: 12, lift: 0.017, col: '#E8473A'}];
const DB = {}; DISCS.forEach(d => DB[d.k] = d);
const TILTS = [{k: -1, id: 'hyzer', em: '↙️', name: 'Lean left'}, {k: 0, id: 'flat', em: '➖', name: 'Flat'}, {k: 1, id: 'anhyzer', em: '↘️', name: 'Lean right'}];
const AIR = {k: 0.007, fade: 0.4, ang: 9, pa: 10, h0: 1.0};   /* drag · late fade (× g, grows as it slows) · launch angle · push-putt angle (nog-r6a: 4 → 10, a soft lob into the chains) · release height */
const SKID = {fairway: 7, tee: 7, green: 8, fringe: 9, rough: 16, sand: 30, deep: 18};   /* m/s² of skid friction → stops in 1–3 m */
const CATCH = {r: 0.42, z0: 0.45, z1: 1.15, v: 11, cage: 0.5};   /* Nog's chain catcher (pitch §2 said in below 6 m/s; nog-r6a tune: kid-scale tins reach the chains at 8–11 m/s on a soft putt → 11, a full throw still clangs) */
const SIDE = {P: 0, G: 3, g: 7, M: 14};
const LVL = {basic: {tilt: false, discs: ['pie']}, beginner: {tilt: true, discs: ['pie']}};
const pickOf = level => LVL[level] || {tilt: true, discs: ['pie', 'plate', 'lid']};

/* 🌳 Nog's Orchard Nine holes = the golf hole maker, shrunk to disc size + orchard rows (pitch §2: par 3 = 35–70 m · par 4 = 75–110 m) */
const LEN = {3: [35, 70], 4: [75, 110], 5: [75, 110]};
function makeHole(E, seed, level, par){ par = Math.min(par || 3, 4); const H0 = E.makeHole(seed, level, par), r = TKr().rng((seed | 0) * 131 + 9), want = LEN[par][0] + (LEN[par][1] - LEN[par][0]) * r(), f = want / H0.len;
  const sp = p => ({x: p.x * f, y: p.y * f}), H = Object.assign({}, H0, {way: 'disc', par, len: Math.round(H0.len * f), f, fair: H0.fair.map(sp), fw: Math.max(9, H0.fw * f * 0.8), green: Object.assign(sp(H0.green), {r: 5, slope: H0.green.slope}),
    cup: Object.assign(sp(H0.cup), {r: CATCH.r}), bunkers: [], bounds: {x0: H0.bounds.x0 * 0.6, x1: H0.bounds.x1 * f + 8, y0: -34, y1: 34}, creek: H0.creek ? {x: H0.creek.x * f, w: Math.max(3, H0.creek.w * 0.7)} : null});
  H.cup.x = H.green.x + (H0.cup.x - H0.green.x) * 0.3; H.cup.y = H.green.y + (H0.cup.y - H0.green.y) * 0.3;
  const fairY = x => E.fairY(H, x), lineD = (x, y) => { let d = 1e9; for(let i = 1; i < H.fair.length; i++){ const a = H.fair[i - 1], b = H.fair[i], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / L, 0, 1); d = Math.min(d, hyp(x - a.x - dx * t, y - a.y - dy * t)); } return d; };
  H.surf = (x, y) => { const dg = hyp(x - H.green.x, y - H.green.y); if(dg < H.green.r) return 'green'; if(dg < H.green.r + 1.2) return 'fringe';
    if(x > -2.5 && x < 2.5 && Math.abs(y) < 1.6) return 'tee'; const ck = H.creek; if(ck && Math.abs(x - ck.x) < ck.w / 2 && lineD(x, y) < H.fw / 2 + 14) return 'water';
    const d = lineD(x, y); if(d < H.fw / 2) return 'fairway'; if(d < H.fw / 2 + 14 && x > H.bounds.x0 && x < H.bounds.x1) return 'rough'; return 'deep'; };
  H.out = (x, y) => H.surf(x, y) === 'deep' || x < H.bounds.x0 || x > H.bounds.x1 || y < H.bounds.y0 || y > H.bounds.y1;
  H.toCup = b => hyp(H.cup.x - b.x, H.cup.y - b.y);
  /* 🍎 orchard rows: 1 row on a par 3, 2 on a par 4, across the line with a gap to curve round (never within 9 m of the tee or the basket) */
  const trees = [], rows = par >= 4 ? 2 : 1;
  for(let i = 0; i < rows; i++){ const x = H.len * (rows === 1 ? 0.45 + r() * 0.15 : i ? 0.66 + r() * 0.08 : 0.3 + r() * 0.08), yc = fairY(x), gap = (r() < 0.5 ? -1 : 1) * (2 + r() * 5);
    for(let j = -4; j <= 4; j++){ const y = yc + j * 4.2 + (r() - 0.5) * 0.8; if(Math.abs(y - (yc + gap)) < 3.2) continue; if(x < 9 || hyp(x - H.cup.x, y - H.cup.y) < 9) continue; trees.push({x: x + (r() - 0.5) * 1.2, y, r: 1.5 + r() * 0.3, trunk: 0.28, h0: 1.3, h1: 3.6, ap: 3 + (r() * 5 | 0)}); } }
  if(r() < 0.8){ const x = H.len * (0.15 + r() * 0.12), side = r() < 0.5 ? -1 : 1, y = fairY(x) + side * (H.fw / 2 + 1 + r() * 2); if(x > 8) trees.push({x, y, r: 1.6, trunk: 0.28, h0: 1.3, h1: 3.6, ap: 4}); }
  H.trees = trees; H.wind = {x: H0.wind.x * 0.6, y: H0.wind.y * 0.6, speed: H0.wind.speed * 0.6, dirDeg: H0.wind.dirDeg};   /* the orchard shelters half the wind */
  return H; }

/* ✈️ the tin's flight: wing lift in the air flow (head wind = more lift, true) · tilt = part of the lift turns sideways · late fade left as it slows · trees: canopy = it drops, trunk = clack */
function path(H, ball, o){ const d = DB[o.disc] || DB.pie, pull = clamp(o.pull == null ? 1 : o.pull, 0, 1.05), v0 = d.v * Math.sqrt(pull), th = (o.tilt || 0) * d.bank * D2R, dir = (o.dir || 0) * D2R, a0 = (o.putt ? (AIR.pa || 4) : AIR.ang) * D2R;
  const w = H.wind || {x: 0, y: 0}, T = H.trees || [], cup = H.cup, pts = [], dt = 1 / 120;
  let s = {x: ball.x, y: ball.y, z: AIR.h0, vx: v0 * Math.cos(a0) * Math.cos(dir), vy: v0 * Math.cos(a0) * Math.sin(dir), vz: v0 * Math.sin(a0)}, t = 0, land = null, inCup = false, hit = null, apex = 0;
  pts.push({x: s.x, y: s.y, z: s.z, t: 0});
  for(let i = 0; i < 1400; i++){ const rx = s.vx - w.x, ry = s.vy - w.y, sh = hyp(rx, ry) || 1e-6, sp = hyp(sh, s.vz), L = hit ? 0 : Math.min(d.lift * sh * sh, 0.97 * G), px = -ry / sh, py = rx / sh, fd = hit ? 0 : AIR.fade * G * Math.max(0, 1 - hyp(s.vx, s.vy) / (0.8 * Math.max(v0, 1)));
    const lat = L * Math.sin(th) - fd; s.vx += (-AIR.k * sp * rx + lat * px) * dt; s.vy += (-AIR.k * sp * ry + lat * py) * dt; s.vz += (-G - AIR.k * sp * s.vz + L * Math.cos(th)) * dt;
    s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; t += dt; apex = Math.max(apex, s.z);
    /* ⛓️ the chain catcher */
    const was = hit, dc = hyp(s.x - cup.x, s.y - cup.y); if(dc < CATCH.r && s.z > CATCH.z0 && s.z < CATCH.z1 && hit !== 'pole'){   /* nog-r6a: a clanged tin can't drop back in */ if(hyp(s.vx, s.vy, s.vz) < CATCH.v){ inCup = true; pts.push({x: cup.x, y: cup.y, z: 0.62, t}); break; } s.vx *= -0.18; s.vy *= -0.18; s.vz = Math.min(s.vz, 0); hit = hit || 'pole'; }
    /* 🍎 trees */
    for(const tr of T){ const dd = hyp(s.x - tr.x, s.y - tr.y); if(s.z > tr.h0 && s.z < tr.h1 && dd < tr.r && !hit){ hit = 'tree'; s.vx *= 0.12; s.vy *= 0.12; s.vz = Math.min(0, s.vz) - 0.5; }
      else if(s.z <= tr.h0 && dd < tr.trunk + 0.12 && hit !== 'trunk'){ hit = 'trunk'; const nx = (s.x - tr.x) / (dd || 1), ny = (s.y - tr.y) / (dd || 1), vn = s.vx * nx + s.vy * ny; s.vx = (s.vx - 2 * vn * nx) * 0.25; s.vy = (s.vy - 2 * vn * ny) * 0.25; } }
    if(hit !== was) pts.push({x: s.x, y: s.y, z: s.z, t, bonk: hit === 'pole' ? 'tin' : hit === 'tree' ? 'leaves' : 'wood'}); else   /* 🔊 snd-7: the clang or bonk is heard on the touch */
    if(i % 3 === 0) pts.push({x: s.x, y: s.y, z: s.z, t});
    if(s.z <= 0){ s.z = 0; land = {x: s.x, y: s.y, t}; break; } }
  if(!inCup && !land) land = {x: s.x, y: s.y, t};
  pts.push({x: s.x, y: s.y, z: Math.max(0, s.z), t});
  return {pts, land: inCup ? null : land, apex, inCup, hit, v: [s.vx, s.vy]}; }
/* 🛷 the skid: a tin doesn't roll — it slides 1–3 m and stops (rough stops it dead) */
function skid(H, P){ const pts = [], L = P.land; if(!L) return {pts, stop: {x: P.pts[P.pts.length - 1].x, y: P.pts[P.pts.length - 1].y}};
  let x = L.x, y = L.y, k0 = Math.min(0.55, 6 / (hyp(P.v[0], P.v[1]) || 1)), vx = P.v[0] * k0, vy = P.v[1] * k0, t = L.t;   /* nog-r6a: a tin slides ≤ 6 m/s → stops in ≤ 3 m */ const dt = 1 / 60;
  for(let i = 0; i < 240; i++){ const sp = hyp(vx, vy); if(sp < 0.05) break; const k = H.surf(x, y), a = SKID[k] || 10, ns = Math.max(0, sp - a * dt); vx *= ns / sp; vy *= ns / sp; x += vx * dt; y += vy * dt; t += dt; if(i % 2 === 0) pts.push({x, y, z: 0, t}); if(k === 'water') break; }
  pts.push({x, y, z: 0, t}); return {pts, stop: {x, y, t}}; }
function shoot(H, ball, o){ const g = o.grade || 'P', sg = (o.err || 0) < 0 ? -1 : 1, near = H.toCup(ball) <= 10, disc = near ? 'lid' : (o.pick && o.pick.disc) || 'pie', tilt = near ? 0 : (o.pick && o.pick.tilt) || 0;
  const side = (near ? SIDE[g] * 0.5 : SIDE[g]) * (g === 'P' ? 0 : sg), dir = (o.aim || 0) + side, lie = H.surf(ball.x, ball.y);
  const P = path(H, ball, {disc, tilt, pull: o.pull * (lie === 'rough' ? 0.9 : 1), dir, putt: near}), S = P.inCup ? {pts: [], stop: {x: H.cup.x, y: H.cup.y}} : skid(H, P);
  const pts = P.pts.concat(S.pts), stop = {x: S.stop.x, y: S.stop.y}, water = !P.inCup && H.surf(stop.x, stop.y) === 'water', out = !P.inCup && (water || H.out(stop.x, stop.y));
  const drop = water ? {x: ball.x, y: ball.y} : null;
  return {P: {pts: P.pts, land: P.land, apex: P.apex}, R: {pts, stop, inCup: P.inCup}, stop, inCup: P.inCup, lie, out, water, drop, sand: false, side, dir, club: disc, disc, tilt, hit: P.hit, putt: near, power: false, over: 0, pshot: false, ctl: null, style: 'classic', way: 'disc'}; }

/* 🎯 plan: the pull + aim that lands a disc on a spot (binary search on pull, aim nudged for the curve) */
const dirTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
function plan(H, ball, target, pick){ const near = H.toCup(ball) <= 10, disc = near ? 'lid' : pick.disc, tilt = near ? 0 : pick.tilt, dist = hyp(target.x - ball.x, target.y - ball.y), H0 = Object.assign({}, H, {trees: []});
  let aim = dirTo(ball, target), pull = 0.6, best = null; const cupT = hyp(target.x - H.cup.x, target.y - H.cup.y) < 0.5;   /* nog-r6a: at the basket = fly INTO the chains (land just past the pole, slow enough), not skid to it */
  for(let pass = 0; pass < 3; pass++){ let lo = 0.05, hi = 1, got = false;
    for(let i = 0; i < 16; i++){ pull = (lo + hi) / 2; const P = path(H0, ball, {disc, tilt, pull, dir: aim, putt: near}); if(P.inCup && cupT){ got = true; best = {x: H.cup.x, y: H.cup.y}; break; }
      const e = P.inCup ? {x: H.cup.x, y: H.cup.y} : cupT ? (P.land || skid(H0, P).stop) : skid(H0, P).stop, de = hyp(e.x - ball.x, e.y - ball.y); if(de < dist + (cupT ? 0.5 : 0) && !(cupT && P.hit === 'pole')) lo = pull; else hi = pull; best = e; }
    if(got) break; if(best){ const off = dirTo(ball, best) - dirTo(ball, target); aim -= off; } }
  return {pull, aim, disc, tilt}; }
const reach = pick => { const d = DB[(pick && pick.disc) || 'pie'] || DB.pie; return d.v * d.v * 0.098; };
/* 🤖 the careful thrower: in reach → the basket, else the furthest safe fairway spot · tries all 3 tilts and keeps the one that lands nearest (trees count)
   nog-r6a: when every straight try clacks a trunk (an orchard row across the line) it also tries shorter spots + spots through the row's gap (±4 · ±8 m) */
function target(H, ball, p){ const d = H.toCup(ball), L = pickOf(H.level), ks = d <= 10 ? ['lid'] : L.discs, tilts = L.tilt && d > 10 ? [-1, 0, 1] : [0], E = typeof window !== 'undefined' && window.NogshotEngine; let best = null;
  const fy = x => E ? E.fairY(H, x) : 0, score = (s, t) => s.inCup ? -1 : hyp(s.stop.x - t.x, s.stop.y - t.y) * 0.5 + H.toCup(s.stop) * 0.5 + (s.out ? 40 : 0) + (s.hit ? 8 : 0) + (H.surf(s.stop.x, s.stop.y) === 'rough' ? 3 : 0);
  const tryT = (t, disc) => { for(const tilt of tilts){ const pl = plan(H, ball, t, {disc, tilt}), s = shoot(H, ball, {pull: pl.pull, aim: pl.aim, grade: 'P', pick: {disc, tilt}}), sc = score(s, t);
    if(!best || sc < best.sc) best = {sc, x: t.x, y: t.y, pick: {disc, tilt}, pull: pl.pull, aim: pl.aim, hit: !!s.hit || s.out}; } };
  const spot = (R) => { let bx = null; for(let x = ball.x + 6; x < H.green.x; x += 2){ const y = fy(x); if(hyp(x - ball.x, y - ball.y) > R) break; bx = {x, y}; } return bx; };
  for(const disc of ks){ const R = reach({disc}) * 0.96; tryT(d <= R ? {x: H.cup.x, y: H.cup.y} : spot(R) || {x: H.cup.x, y: H.cup.y}, disc); }
  if(best && best.hit && d > 10) for(const disc of ks){ const R = reach({disc}) * 0.96;
    for(const f of [0.96, 0.72, 0.5]){ const b = spot(R * f); if(!b) continue; for(const dy of [-8, -4, 0, 4, 8]){ const t = {x: b.x, y: b.y + dy}; if(H.surf(t.x, t.y) === 'water' || H.out(t.x, t.y)) continue; tryT(t, disc); } } }
  return best; }
/* 🤖 nog-r6a Robo-Caddie: throws like the careful thrower, presses like GaugeKit's bot at this level (B = NogshotEngine.bot), pull a little off · seed keeps it the same on a replay */
const BOFF = {P: 0.04, G: 0.1, g: 0.18, M: 0.28};
function botShot(B, a, seed){ const r = TKr().rng((seed | 0) * 7 + 3), g = B && B.press ? B.press() : 'P', off = BOFF[g] || 0;
  return Object.assign({}, a, {grade: g, err: r() < 0.5 ? -0.1 : 0.1, pull: clamp(a.pull * (1 + (r() * 2 - 1) * off), 0.05, 1)}); }
function auto(H, ball, p){ const b = target(H, ball, p); return {pull: b.pull, aim: b.aim, grade: 'P', err: 0, pick: b.pick}; }
function words(H, ball, mark, pick){ const near = H.toCup(ball) <= 10, d = near ? DB.lid : DB[pick.disc] || DB.pie, t = TILTS.find(q => q.k === (near ? 0 : pick.tilt)) || TILTS[1];
  return {club: d.em + ' ' + d.name.toUpperCase(), tilt: near ? '🫙 PUSH PUTT' : t.em + ' ' + t.name.toUpperCase(), max: Math.round(reach(near ? {disc: 'lid'} : pick))}; }

/* 🎨 pictures (SVG, drawn in code) */
const tinSvg = (k, tilt) => { const d = DB[k] || DB.pie, r = (tilt || 0) * -18;
  if(k === 'lid') return `<svg viewBox="0 0 40 30"><g transform="rotate(${r} 20 15)"><ellipse cx="20" cy="17" rx="16" ry="7" fill="#9A2A22"/><ellipse cx="20" cy="14" rx="16" ry="7" fill="#E8473A"/><path d="M8 13 Q20 6 32 13" stroke="#FFF6EA" stroke-width="2" fill="none" stroke-dasharray="3 3"/><ellipse cx="20" cy="14" rx="9" ry="3.6" fill="#FFF6EA" opacity=".7"/></g></svg>`;
  if(k === 'plate') return `<svg viewBox="0 0 40 30"><g transform="rotate(${r} 20 15)"><ellipse cx="20" cy="17" rx="17" ry="7.5" fill="#2F5FA8"/><ellipse cx="20" cy="15" rx="17" ry="7.5" fill="#F4F1E8" stroke="#2F5FA8" stroke-width="2"/><ellipse cx="20" cy="15" rx="10" ry="4" fill="#E6E1D2"/></g></svg>`;
  return `<svg viewBox="0 0 40 30"><g transform="rotate(${r} 20 15)"><ellipse cx="20" cy="18" rx="17" ry="7.5" fill="#8C939E"/><ellipse cx="20" cy="15" rx="17" ry="7.5" fill="#D9DEE5"/><ellipse cx="20" cy="15" rx="17" ry="7.5" fill="none" stroke="#9FA6B0" stroke-width="2.4" stroke-dasharray="2 1.6"/><ellipse cx="20" cy="15.6" rx="10.5" ry="4.2" fill="#B9C0CA"/><ellipse cx="16" cy="13" rx="4" ry="1.4" fill="#fff" opacity=".7"/></g></svg>`; };
const pieSvg = (rows, par) => { const n = Math.max(1, rows.length), R = 64, cx = 75, cy = 75; let s = `<svg class="pie" viewBox="0 0 150 150"><circle cx="${cx}" cy="${cy + 4}" r="${R + 6}" fill="#6E4522"/><circle cx="${cx}" cy="${cy}" r="${R + 6}" fill="#D9A55E"/>`;
  rows.forEach((q, i) => { const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, d = q.s - q.par, fill = d < 0 ? '#F2B53A' : d === 0 ? '#E3A85E' : '#9A5A2A', big = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R, x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R, am = (a0 + a1) / 2;
    s += n === 1 ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${fill}" stroke="#7A4A22" stroke-width="2"/>` : `<path d="M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${big} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${fill}" stroke="#7A4A22" stroke-width="2"/>`;
    s += `<path d="M${(cx + Math.cos(am - 0.12) * R * 0.45).toFixed(1)} ${(cy + Math.sin(am - 0.12) * R * 0.45).toFixed(1)} l3 -2 l3 2" stroke="#7A4A22" stroke-width="1.6" fill="none" opacity=".55"/>`;
    s += `<text x="${(cx + Math.cos(am) * R * 0.68).toFixed(1)}" y="${(cy + Math.sin(am) * R * 0.68 + 6).toFixed(1)}" text-anchor="middle" font-family="Luckiest Guy,Fredoka" font-size="${n > 5 ? 15 : 20}" fill="#FFF8EE" stroke="#7A4A22" stroke-width="3" paint-order="stroke">${q.s}</text>`;
    if(q.ace) s += `<circle cx="${(cx + Math.cos(am) * R * 0.32).toFixed(1)}" cy="${(cy + Math.sin(am) * R * 0.32).toFixed(1)}" r="6" fill="#D8263A" stroke="#7A1420" stroke-width="1.5"/>`; });
  for(let i = 0; i < 28; i++){ const a = i / 28 * Math.PI * 2; s += `<circle cx="${(cx + Math.cos(a) * (R + 4)).toFixed(1)}" cy="${(cy + Math.sin(a) * (R + 4)).toFixed(1)}" r="4" fill="#E9BC74"/>`; }
  return s + '</svg>'; };
function card(o){ const rows = o.rows || [], tot = rows.reduce((a, q) => a + q.s, 0), par = rows.reduce((a, q) => a + q.par, 0), d = tot - par, aces = rows.filter(q => q.ace).length;
  const say = aces ? 'An ace! That’s the cherry on top! 🍒' : d < 0 ? 'That’s a prize pie!' : d === 0 ? 'Baked just right — par!' : d <= rows.length ? 'A good pie. A bit crispy at the edges!' : 'Every pie counts. Same time next Sunday?';
  return `<div class="dg-card"><div class="in"><div class="tt">🥧 Nog’s Orchard${rows.length > 1 ? ' Nine' : ''}<small>${esc(o.name || '')} · ${rows.length} slice${rows.length > 1 ? 's' : ''}</small></div>${pieSvg(rows, par)}
    <div class="rows"><div><b>${tot}</b> throw${tot === 1 ? '' : 's'} · par ${par}</div><div>${d === 0 ? '⛳ level par' : d < 0 ? '🍎 ' + (-d) + ' under par' : '🍂 ' + d + ' over par'}</div>${aces ? '<div>🍒 ' + aces + ' ace' + (aces > 1 ? 's' : '') + '</div>' : ''}
    <div class="key"><span><i style="background:#F2B53A"></i>under</span><span><i style="background:#E3A85E"></i>par</span><span><i style="background:#9A5A2A"></i>over</span></div></div><div class="say">🪵 Nog: “${say}”</div></div></div>`; }
/* 🧊 one pool model as ONE mesh (the field swaps the ball's geometry + material), lifted by dy */
function poolMesh(X, code, o, dy){ const TP = window.ThreeProps; if(!TP || window.NOG_STANDIN) return null; try { const g = TP.make(X.K).make(code, o); let m = null; g.traverse(c => { if(!m && c.isMesh && c.geometry) m = c; }); if(!m) return null; m.geometry = m.geometry.clone(); m.geometry.translate(0, dy, 0); return m; } catch(e){ return null; } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const tile = () => `<svg viewBox="0 0 60 60" width="40" height="40"><rect x="2" y="30" width="56" height="26" rx="5" fill="#E8473A"/><path d="M2 38h56M2 46h56M12 30v26M24 30v26M36 30v26M48 30v26" stroke="#FFF6EA" stroke-width="3" opacity=".8"/><ellipse cx="28" cy="32" rx="20" ry="8" fill="#8C939E"/><ellipse cx="28" cy="29" rx="20" ry="8" fill="#D9DEE5" stroke="#9FA6B0" stroke-width="2" stroke-dasharray="2 2"/><circle cx="50" cy="20" r="7" fill="#D8263A"/><path d="M50 13q2-4 5-4" stroke="#5A8A2A" stroke-width="2.5" fill="none"/></svg>`;
const panel = () => `<div class="dg-panel">${tile().replace('width="40" height="40"', '')}<div class="in">🥧 Pie Tin · 🍽️ Plate · 🫙 Jar Lid — lean the tin to curve round Nog’s apple trees, ring his chains to hole it!</div></div>`;

/* 🎮 the field side (X = the way context from NogshotField: K, T, wrap, HOLE, v3, H, players, refresh, scene, BR, GH) */
let HUD = null;
function hud(X, p, on, level){ if(!HUD){ HUD = document.createElement('div'); HUD.className = 'dg-hud dg-off'; X.wrap.appendChild(HUD);
    HUD.addEventListener('pointerdown', e => { const b = e.target.closest('.dg-t'); if(!b || !HUD.P) return; e.stopPropagation(); e.preventDefault(); const q = HUD.P.wpick;
      if(b.dataset.d) q.disc = b.dataset.d; if(b.dataset.t != null) q.tilt = +b.dataset.t; draw(level); X.refresh && X.refresh(); }); }
  HUD.P = p; HUD.classList.toggle('dg-off', !on); if(on) draw(level);
  function draw(lv){ const q = HUD.P.wpick, L = pickOf(lv || 'basic'), near = X.H && X.H.toCup(HUD.P.ball) <= 10;
    HUD.innerHTML = `<div class="dg-bask">${DISCS.map(d => `<button class="dg-t ${(near ? 'lid' : q.disc) === d.k ? 'on' : ''} ${near || !L.discs.includes(d.k) ? 'lock' : ''}" data-d="${d.k}">${tinSvg(d.k, 0)}<i>${d.name}</i></button>`).join('')}</div>`
      + (L.tilt && !near ? `<div class="dg-rail">${TILTS.map(t => `<button class="dg-t ${q.tilt === t.k ? 'on' : ''}" data-t="${t.k}">${tinSvg(q.disc, t.k)}<i>${t.em}</i></button>`).join('')}</div>` : ''); } }
function crate(X, holeNo, H){ let c = X.wrap.querySelector('.dg-crate'); if(!c){ c = document.createElement('div'); c.className = 'dg-crate'; X.wrap.appendChild(c); } c.innerHTML = `ROW ${holeNo || 1}<small>par ${H.par} · ${H.len} m</small>`; c.style.display = ''; return c; }
/* 🌳 3D: Nog's chain catcher + apple trees + the pallet tee pad · pool models (🧊 3DKit gf-…) when they land, code stand-ins until then */
function dress(X){ const {K, T, HOLE, v3, H} = X, TP = window.ThreeProps, B = new K.Bld(), G2 = K.G, M = K.M;
  const pool = (code, o) => { if(window.NOG_STANDIN) return null; try { return TP ? TP.make(K).make(code, Object.assign({seed: H.seed}, o)) : null; } catch(e){ return null; } };   /* 🧊 3DKit 3d-pr20 gf models (ThreeProps_gf) · ?standin → code stand-ins */
  const d0 = X.tdir(Math.atan2(H.fair[1].y - H.fair[0].y, H.fair[1].x - H.fair[0].x) * 180 / Math.PI), yaw0 = Math.atan2(d0.x, d0.z);   /* the tee faces down the first leg (front +z) */
   /* the pool model once 🧊 3DKit lands it, else the code stand-in */
  /* ⛓️ basket (stand-in): post · tin tray · chain cage · top band · number board */
  const c = v3(H.cup.x, H.cup.y, 0), bk = pool('gf-chainbasket1', {n: X.holeNo || 1});
  if(bk){ bk.position.copy(c); HOLE.add(bk); }
  else { B.add(G2.cyl6, '#7A5232', M(c.x, 0.85, c.z, 0, 0, 0, 0.12, 1.7, 0.12)).add(G2.cyl6, '#B8BFC8', M(c.x, 0.5, c.z, 0, 0, 0, 1.0, 0.16, 1.0)).add(G2.cyl6, '#8C939E', M(c.x, 0.42, c.z, 0, 0, 0, 0.8, 0.06, 0.8))
      .add(G2.cyl6, '#C9CED6', M(c.x, 1.5, c.z, 0, 0, 0, 0.9, 0.08, 0.9)).add(G2.cyl6, '#E8473A', M(c.x, 1.62, c.z, 0, 0, 0, 0.34, 0.12, 0.34));
    for(let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; B.add(G2.cyl6, '#9AA2AC', M(c.x + Math.cos(a) * 0.34, 1.0, c.z + Math.sin(a) * 0.34, 0.1 * Math.sin(a), 0, 0.1 * Math.cos(a), 0.022, 0.95, 0.022)); }
    for(let i = 0; i < 8; i++){ const a = i / 8 * Math.PI * 2 + 0.2; B.add(G2.cyl6, '#7E868F', M(c.x + Math.cos(a) * 0.16, 1.05, c.z + Math.sin(a) * 0.16, 0, 0, 0, 0.02, 0.85, 0.02)); } }
  /* 🍎 apple trees (stand-in): trunk · round crown · red apples */
  (H.trees || []).forEach((tr, i) => { const q = v3(tr.x, tr.y, 0), at = pool('gf-appletree1', {seed: H.seed + i, apples: Math.min(16, tr.ap * 2), h: 3}); if(at){ at.position.copy(q); at.rotation.y = i * 1.7; HOLE.add(at); return; }
    B.add(G2.cyl6, '#7A5232', M(q.x, 0.8, q.z, 0, 0, 0, 0.42, 1.6, 0.42)).add(G2.ico1, i % 2 ? '#4E9A3E' : '#58A548', M(q.x, 2.45, q.z, 0, i, 0, 3.2, 2.3, 3.2)).add(G2.ico1, '#6BB654', M(q.x + 0.5, 2.95, q.z - 0.3, 0, i, 0, 1.9, 1.4, 1.9));
    for(let a = 0; a < tr.ap; a++){ const an = a / tr.ap * Math.PI * 2 + i, rr = 1.45; B.add(G2.ico1, '#D8263A', M(q.x + Math.cos(an) * rr, 2.2 + (a % 2) * 0.55, q.z + Math.sin(an) * rr, 0, 0, 0, 0.26)); } });
  /* 🪵 pallet tee pad */
  const pd = pool('gf-discpad1', {n: X.holeNo || 1}); if(pd){ pd.position.copy(v3(0, 0, 0)).addScaledVector(d0, 0.15); pd.rotation.y = yaw0; HOLE.add(pd); }
  else { for(let k = 0; k < 5; k++) B.add(G2.box, k % 2 ? '#B8834C' : '#A0703F', M(-0.9 + k * 0.42, 0.06, 0.6, 0, 0, 0, 0.36, 0.06, 1.5)); }
  const m = B.mesh(); m.name = 'disc-dress'; HOLE.add(m);
  if(X.hideCup) X.hideCup(); }
function ballMesh(X, i){ const {K} = X, B = new K.Bld(), M = K.M, d = DB.pie, r = 0.17;   /* kid scale (the golf ball is ≈ 3× real, a tin ≈ 1.6×) */
  const pm = poolMesh(X, 'gf-disc1', {look: i ? 'plate' : 'pie'}, -X.BR); if(pm) return pm;
  return B.add(K.G.cyl6, i ? '#F4F1E8' : d.col, M(0, 0, 0, 0, 0, 0, r * 2, 0.045, r * 2)).add(K.G.cyl6, '#8C939E', M(0, -0.012, 0, 0, 0, 0, r * 1.25, 0.03, r * 1.25)).mesh(); }
/* 🎬 the throw on the chibi rig (look-test stand-in until 🎬 Motion + 🧊 3DKit add the backhand `nogshot.disc`): ① stance, tin at the chest · ② turn away with the pull · ③ step + turn to the target · ④ RELEASE (ThreeChibi throw.ball, release 0.42 s) · ⑤ follow-through
   the tin rides in the right palm (CH.throwFrom) until it flies */
const _v = {};
const ss = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
/* 🎬 mo-53 MotionNogshot (🎬 Motion chat, Aowu 13:15 "much better"): the real acts — the wind-up follows the pull, then the act runs on its own clock from let-go */
const actOf = (X, ball, p) => (X.H && X.H.toCup(ball) <= 10 ? 'nogshot.putt.disc' : 'nogshot.disc');
function contactMs(H, p){ const MN = typeof window !== 'undefined' && window.MotionNogshot; if(!MN || !p) return 420; return Math.round(MN.contact(actOf({H}, p.ball, p), p.A && p.A.wpull) * 1000); }
function motionPose(X, A, ph, u, dt, aimDeg, ball, p){ const MN = window.MotionNogshot; if(!MN || !X.CH || A.rotY0 == null) return false;
  if(ph === 'back' || ph === 'addr'){ A.wsec = null; if(ph === 'back') A.wpull = u; } else A.wsec = (A.wsec || 0) + dt;
  const d = X.tdir(aimDeg), b = X.v3(ball.x, ball.y, 0), name = actOf(X, ball, p);
  const r = MN.pose(X.CH, A, name, {pull: ph === 'addr' ? 0 : ph === 'back' ? u : (A.wpull || 1), sec: ph === 'addr' || ph === 'back' ? null : A.wsec, dt, yaw: A.rotY0 + Math.PI / 2, spot: {x: b.x, z: b.z}, dir: {x: d.x, z: d.z}});
  if(p && p.swCarry && p.ballM) MN.hold(A, p.ballM, name);
  return !!r; }
function poseOwn(X, A, ph, u, t, dt, aimDeg, ball, p){ const CH = X.CH; if(!CH || A.rotY0 == null) return false; const T = X.T, hold = p && p.swCarry, J = A.J;
  /* r = reach back across the body (0 stance → 1 full reach) · s = the snap through to the target · turn = hips + shoulders */
  const r = ph === 'back' ? u : ph === 'down' ? 1 - ss(0.12, 0.42, u) : 0, sn = ph === 'down' ? ss(0.12, 0.5, u) : ph === 'fin' ? 1 : 0, fo = ph === 'down' ? ss(0.45, 1, u) : ph === 'fin' ? 1 : 0;
  A.root.rotation.y = A.rotY0 + 0.55 - 0.7 * r + 0.5 * sn;
  chPose(CH, A, ph === 'fin' ? 'idle' : 'idle', t, dt);
  if(J.armR){ J.armR.rotation.x = -1.35 + 0.25 * r - 0.15 * fo; J.armR.rotation.y = 1.2 * r - 1.1 * sn * (1 - 0.4 * fo); J.armR.rotation.z = -0.15; }
  if(J.elbowR) J.elbowR.rotation.x = -1.2 * r - 0.25;
  if(J.armL){ J.armL.rotation.x = -0.5 - 0.4 * sn; J.armL.rotation.z = 0.5 + 0.5 * r; }
  if(J.body) J.body.rotation.y = 0.45 * r - 0.35 * sn;
  if(J.legL && ph === 'down'){ const st = ss(0.05, 0.3, u) - ss(0.7, 1, u); J.legL.rotation.x = -0.45 * st; if(J.kneeL) J.kneeL.rotation.x = 0.35 * st; }
  if(hold && p.ballM){ const v = _v.v || (_v.v = new T.Vector3()); (J.handR || A.root).getWorldPosition(v); p.ballM.position.copy(v); p.ballM.rotation.set(0.25, 0, 0); }
  return true; }

function pose(X, A, ph, u, t, dt, aimDeg, ball, p){ return motionPose(X, A, ph, u, dt, aimDeg, ball, p) || poseOwn(X, A, ph, u, t, dt, aimDeg, ball, p); }

/* 🎪 nog-r6a setup: 1 · 3 · 9 pie slices on Nog's gingham cloth (9 = the Orchard Nine) · rec = this player's NogWays disc {best, plays} */
const SIZES = [{k: '1', n: 1, name: 'One row', sub: 'one hole'}, {k: '3', n: 3, name: 'Three rows', sub: '3 holes'}, {k: '9', n: 9, name: 'Orchard Nine', sub: '9 holes · pie break'}];
const sizeName = k => (SIZES.find(z => z.k === String(k)) || SIZES[0]).name;
function sliceSvg(n){ const R = 22, c = 26; let s = `<svg viewBox="0 0 52 52"><circle cx="${c}" cy="${c}" r="${R + 3}" fill="#E9BC74"/><circle cx="${c}" cy="${c}" r="${R}" fill="#F2C46A"/>`;
  for(let i = 0; i < n && n > 1; i++){ const a = i / n * Math.PI * 2 - Math.PI / 2; s += `<path d="M${c} ${c}L${(c + Math.cos(a) * (R + 3)).toFixed(1)} ${(c + Math.sin(a) * (R + 3)).toFixed(1)}" stroke="#9A5A2A" stroke-width="2"/>`; }
  for(let i = 0; i < 5; i++){ const a = i * 1.3 + 0.4; s += `<circle cx="${(c + Math.cos(a) * 11).toFixed(1)}" cy="${(c + Math.sin(a) * 11).toFixed(1)}" r="2" fill="#C0392B" opacity=".7"/>`; }
  return s + '</svg>'; }
function sizes(sel, rec){ const best = (rec && rec.best) || {};
  return `<div class="dg-cloth">${panel()}<div class="dg-sizes">${SIZES.map(z => `<button class="pick card map" data-k="${z.k}" data-sound="pop">${sliceSvg(z.n)}<div class="nm">${z.name}</div><div class="sub">${z.sub}${best[z.n] ? ' · 🏅 ' + best[z.n] : ''}</div></button>`).join('')}</div></div>`; }
/* ☀️ the noon pie break (pitch "Time": sun high, short shadows) — Nog's line by how the round is going (d = throws vs par so far) */
const noon = d => 'Noon pie break! Have a slice, catch your breath. ' + (d < 0 ? 'You’re ' + (-d) + ' under — save some pie for the back rows!' : d === 0 ? 'Level par — the chains are waiting.' : 'Five more rows, plenty of time to come back.');
const noonArt = () => `<div class="dg-noon"><svg viewBox="0 0 46 46"><circle cx="23" cy="23" r="9" fill="#FFD84A"/>${[0,1,2,3,4,5,6,7].map(i => { const a = i * Math.PI / 4; return `<path d="M${(23 + Math.cos(a) * 13).toFixed(1)} ${(23 + Math.sin(a) * 13).toFixed(1)}L${(23 + Math.cos(a) * 19).toFixed(1)} ${(23 + Math.sin(a) * 19).toFixed(1)}" stroke="#FFB43A" stroke-width="3" stroke-linecap="round"/>`; }).join('')}</svg>NOON PIE BREAK ${sliceSvg(9).replace('<svg ', '<svg width="46" height="46" ')}</div>`;

/* 🔊 snd-7: a tin flies from the hand and drops in the chains */
const need = () => { try { UISound.world(['air', 'tin', 'soft'], ['throw', 'hit', 'clap', 'crowd']); } catch(e){} };
const strike = (s, pull) => { try { UISound.did('throw', 'air', {size: s.putt ? 0.1 : 0.3 + 0.5 * (pull || 0), or: 'whoosh'}); } catch(e){} };
function goal(X, ace){ try { UISound.did('hit', 'tin', {size: 0.8, or: 'success'}); setTimeout(() => ace ? UISound.did('crowd', {v: 0.7}) : UISound.did('clap', {v: 0.7}), 260); } catch(e){} }
const api = {k: 'disc', need, strike, goal, botShot, SIZES, sizes, sizeName, noon, noonArt, sliceSvg, DISCS, DB, TILTS, AIR, SKID, CATCH, SIDE, pickOf, makeHole, path, skid, shoot, plan, reach, target, auto, words, tinSvg, pieSvg, card, tile, panel, hud, crate, dress, ballMesh, pose, contactMs, actOf, camSide: +(typeof URLSearchParams !== 'undefined' && typeof location !== 'undefined' && new URLSearchParams(location.search).get('cs') || 1),
  pick0: level => ({disc: 'pie', tilt: 0}), feats: rows => ({discAces: rows.filter(q => q.ace).length}), version: 'nog-r6a'};
if(typeof window !== 'undefined') window.NogDisc = api; if(typeof module !== 'undefined') module.exports = api;
})();
