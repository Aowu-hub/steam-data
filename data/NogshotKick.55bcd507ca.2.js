
(function(){
const chPose = (CH, A, p, t, dt) => { const c = A.carry; A.carry = null; try { CH.poseAvatar(A, p, t, dt); } finally { A.carry = c; } };   /* the field keeps a number in A.carry (club carry blend) — ThreeChibi wants its own */
const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const D2R = Math.PI / 180, G = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
const TKr = () => (typeof window !== 'undefined' && window.ThrowKit) || (typeof globalThis !== 'undefined' && globalThis.ThrowKit);
/* ⚽ the 5 patches (pitch §3): v = Perfect full-pull kick speed · loft · curl = side spin (− = curls left) · a Perfect drive ≈ 35 m carry + roll ≈ 50 m */
const KICKS = [{k: 'mid', em: '⏺', name: 'Straight drive', v: 21, loft: 19, curl: 0, at: [0, 0]},
  {k: 'left', em: '⬅️', name: 'Curl left', v: 20, loft: 17, curl: -1, at: [-1, 0]}, {k: 'right', em: '➡️', name: 'Curl right', v: 20, loft: 17, curl: 1, at: [1, 0]},
  {k: 'chip', em: '⬇️', name: 'Chip', v: 15, loft: 42, curl: 0, at: [0, 1]}, {k: 'toe', em: '⬆️', name: 'Toe-poke', v: 17, loft: 6, curl: 0, at: [0, -1]}];
const KB = {}; KICKS.forEach(q => KB[q.k] = q);
const PASS = {v: 9.5, loft: 0};   /* on the green / ≤ 12 m: a soft pass along the grass */
const AIR = {k: 0.011, magnus: 0.15};
const ROLL = {tee: 2.1, fairway: 2.1, green: 0.85, fringe: 1.9, rough: 4, sand: 6, deep: 4, water: 9};   /* m/s² rolling slow-down */
const CUP = {r: 0.5, v: 2.5};   /* the sunk barrel: catches below 2.5 m/s (pitch §2.2) */
const SIDE = {P: 0, G: 3, g: 7, M: 14};
const LVL = {basic: ['mid'], beginner: ['mid', 'left', 'right']};
const pickOf = level => ({kicks: LVL[level] || KICKS.map(q => q.k)});

/* 🏟️ Sports Day holes = the golf hole maker at kick size (par 3 = 45–80 m · par 4 = 90–130 · par 5 = 140–180) + a lone oak on a bend to curl round */
const LEN = {3: [45, 80], 4: [90, 130], 5: [140, 180]};
function makeHole(E, seed, level, par){ par = par || 3; const H0 = E.makeHole(seed, level, par), r = TKr().rng((seed | 0) * 173 + 5), want = LEN[par][0] + (LEN[par][1] - LEN[par][0]) * r(), f = want / H0.len;
  const sp = p => ({x: p.x * f, y: p.y * f}), H = Object.assign({}, H0, {way: 'kick', par, len: Math.round(H0.len * f), f, fair: H0.fair.map(sp), fw: Math.max(10, H0.fw * f), green: Object.assign(sp(H0.green), {r: Math.max(6, H0.green.r * 0.7), slope: H0.green.slope}),
    bunkers: H0.bunkers.map(b => Object.assign(sp(b), {r: Math.max(1.6, b.r * 0.7)})), bounds: {x0: -10, x1: H0.bounds.x1 * f + 10, y0: -38, y1: 38}, creek: H0.creek ? {x: H0.creek.x * f, w: Math.max(3, H0.creek.w * 0.7)} : null});
  H.cup = Object.assign({}, H.green, {x: H.green.x + (H0.cup.x - H0.green.x) * 0.6, y: H.green.y + (H0.cup.y - H0.green.y) * 0.6, r: CUP.r, cap: CUP.v});
  H.bunkers.forEach(b => { const dx = b.x - H.green.x, dy = b.y - H.green.y, l = hyp(dx, dy) || 1, need = H.green.r + b.r + 1.4; if(l < need){ b.x = H.green.x + dx / l * need; b.y = H.green.y + dy / l * need; } });
  const lineD = (x, y) => { let d = 1e9; for(let i = 1; i < H.fair.length; i++){ const a = H.fair[i - 1], b = H.fair[i], dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / L, 0, 1); d = Math.min(d, hyp(x - a.x - dx * t, y - a.y - dy * t)); } return d; };
  H.surf = (x, y) => { const dg = hyp(x - H.green.x, y - H.green.y); if(dg < H.green.r) return 'green'; if(dg < H.green.r + 1.4) return 'fringe';
    for(const b of H.bunkers) if(hyp(x - b.x, y - b.y) < b.r) return 'sand'; if(x > -2.5 && x < 2.5 && Math.abs(y) < 2) return 'tee';
    const ck = H.creek; if(ck && Math.abs(x - ck.x) < ck.w / 2 && lineD(x, y) < H.fw / 2 + 16) return 'water';
    const d = lineD(x, y); if(d < H.fw / 2) return 'fairway'; if(d < H.fw / 2 + 16 && x > H.bounds.x0 && x < H.bounds.x1) return 'rough'; return 'deep'; };
  H.out = (x, y) => H.surf(x, y) === 'deep' || x < H.bounds.x0 || x > H.bounds.x1 || y < H.bounds.y0 || y > H.bounds.y1;
  H.toCup = b => hyp(H.cup.x - b.x, H.cup.y - b.y);
  const trees = []; if(H.fair.length > 2){ const b = H.fair[1], a = H.fair[0], c = H.fair[2], ins = -(Math.sign(b.y - (a.y + c.y) / 2) || 1); trees.push({x: b.x, y: b.y + ins * (H.fw * 0.25), r: 2.4, trunk: 0.4, h0: 1.6, h1: 5.2}); }
  else { const x = H.len * (0.4 + r() * 0.2), y = E.fairY(H, x) + (r() < 0.5 ? -1 : 1) * (H.fw / 2 - 1); trees.push({x, y, r: 2.2, trunk: 0.4, h0: 1.6, h1: 5}); }
  H.trees = trees; return H; }

/* ✈️ + 🛞 the kick: drag + Magnus curl in the air → bounces → a long roll (curl fades on the grass) → the barrel catches it below 2.5 m/s */
function path(H, ball, o){ const kq = o.pass ? PASS : KB[o.kick] || KB.mid, pull = clamp(o.pull == null ? 1 : o.pull, 0, 1.05), v0 = kq.v * Math.sqrt(pull), a0 = kq.loft * D2R, dir = (o.dir || 0) * D2R, curl = o.pass ? 0 : kq.curl || 0;
  const w = H.wind || {x: 0, y: 0}, T = H.trees || [], cup = H.cup, sl = (H.green && H.green.slope) || {x: 0, y: 0}, pts = [], dt = 1 / 120;
  let s = {x: ball.x, y: ball.y, z: 0, vx: v0 * Math.cos(a0) * Math.cos(dir), vy: v0 * Math.cos(a0) * Math.sin(dir), vz: v0 * Math.sin(a0)}, t = 0, land = null, inCup = false, apex = 0, hit = null, sp0 = curl;
  pts.push({x: s.x, y: s.y, z: 0, t: 0});
  for(let i = 0; i < 4000; i++){ const sh = hyp(s.vx, s.vy) || 1e-6, air = s.z > 0.001 || s.vz > 0.01;
    if(air){ const rx = s.vx - w.x * 0.5, ry = s.vy - w.y * 0.5, sp = hyp(rx, ry, s.vz), px = -s.vy / sh, py = s.vx / sh, mg = AIR.magnus * sp0 * sh;
      s.vx += (-AIR.k * sp * rx + mg * px) * dt; s.vy += (-AIR.k * sp * ry + mg * py) * dt; s.vz += (-G - AIR.k * sp * s.vz) * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; apex = Math.max(apex, s.z);
      for(const tr of T){ const dd = hyp(s.x - tr.x, s.y - tr.y); if(!hit && ((s.z > tr.h0 && s.z < tr.h1 && dd < tr.r) || (s.z <= tr.h0 && dd < tr.trunk + 0.15))){ hit = 'tree'; s.vx *= -0.25; s.vy *= -0.25; s.vz = Math.min(s.vz, 0); } }
      if(s.z <= 0){ s.z = 0; if(!land) land = {x: s.x, y: s.y, t}; const k = H.surf(s.x, s.y); if(k === 'water'){ pts.push({x: s.x, y: s.y, z: 0, t}); break; } const e = k === 'sand' ? 0.1 : k === 'green' ? 0.42 : 0.38;
        if(-s.vz > 1.2){ s.vz = -s.vz * e; s.vx *= k === 'sand' ? 0.4 : 0.82; s.vy *= k === 'sand' ? 0.4 : 0.82; sp0 *= 0.6; } else { s.vz = 0; } } }
    else { const k = H.surf(s.x, s.y), a = ROLL[k] || 2, ns = Math.max(0, sh - a * dt), px = -s.vy / sh, py = s.vx / sh, cl = 0.35 * sp0 * Math.min(1, sh / 6);
      s.vx = s.vx * ns / sh + cl * px * dt; s.vy = s.vy * ns / sh + cl * py * dt; if(k === 'green'){ s.vx -= sl.x * dt; s.vy -= sl.y * dt; } sp0 *= Math.exp(-dt * 0.8); s.x += s.vx * dt; s.y += s.vy * dt;
      const dc = hyp(s.x - cup.x, s.y - cup.y); if(dc < CUP.r){ if(ns < CUP.v){ inCup = true; pts.push({x: cup.x, y: cup.y, z: -0.2, t}); break; } if(dc < CUP.r * 0.6){ s.vx *= 0.7; s.vy *= 0.7; } }
      if(ns < 0.04 || k === 'water'){ break; } }
    t += dt; if(i % 3 === 0) pts.push({x: s.x, y: s.y, z: Math.max(0, s.z), t}); }
  pts.push({x: s.x, y: s.y, z: 0, t}); return {pts, land: land || {x: s.x, y: s.y, t}, apex, inCup, hit, stop: {x: inCup ? cup.x : s.x, y: inCup ? cup.y : s.y, t}}; }
function shoot(H, ball, o){ const g = o.grade || 'P', sg = (o.err || 0) < 0 ? -1 : 1, lie = H.surf(ball.x, ball.y), pass = lie === 'green' || H.toCup(ball) <= 12, kick = pass ? 'pass' : (o.pick && o.pick.kick) || 'mid';
  const side = (pass ? SIDE[g] * 0.5 : SIDE[g] * (lie === 'rough' ? 1.3 : lie === 'sand' ? 1.6 : 1)) * (g === 'P' ? 0 : sg), dir = (o.aim || 0) + side;
  const P = path(H, ball, {kick, pass, pull: o.pull * (lie === 'rough' ? 0.88 : lie === 'sand' ? 0.6 : 1), dir}), stop = {x: P.stop.x, y: P.stop.y}, water = !P.inCup && H.surf(stop.x, stop.y) === 'water', out = !P.inCup && (water || H.out(stop.x, stop.y));
  const E = typeof window !== 'undefined' && window.NogshotEngine, drop = water ? (E && H.creek ? E.dropOf(H, ball) : {x: ball.x, y: ball.y}) : null, li = P.land ? P.pts.findIndex(q => q.t >= P.land.t) : -1;
  return {P: {pts: li > 0 ? P.pts.slice(0, li + 1) : P.pts, land: pass ? null : P.land, apex: P.apex}, R: {pts: P.pts, stop, inCup: P.inCup}, stop, inCup: P.inCup, lie, out, water, drop, sand: !P.inCup && H.surf(stop.x, stop.y) === 'sand', side, dir, club: kick, kick, curl: !pass && !!(KB[kick] && KB[kick].curl), hit: P.hit, putt: pass, power: false, over: 0, pshot: false, ctl: null, style: 'classic', way: 'kick'}; }
const dirTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / D2R;
function plan(H, ball, target, pick){ const pass = H.surf(ball.x, ball.y) === 'green' || H.toCup(ball) <= 12, kick = pass ? 'pass' : pick.kick, dist = hyp(target.x - ball.x, target.y - ball.y), H0 = Object.assign({}, H, {trees: []}), toCup = hyp(target.x - H.cup.x, target.y - H.cup.y) < 0.1;
  let aim = dirTo(ball, target), pull = 0.6, e = null;
  for(let pass2 = 0; pass2 < 3; pass2++){ let lo = 0.03, hi = 1;
    for(let i = 0; i < 16; i++){ pull = (lo + hi) / 2; const P = path(H0, ball, {kick, pass, pull, dir: aim}); e = P.stop; const de = hyp(e.x - ball.x, e.y - ball.y); if(P.inCup) break; if(de < dist + (toCup ? 0.25 : 0)) lo = pull; else hi = pull; }
    if(e){ aim -= dirTo(ball, e) - dirTo(ball, target); } }
  return {pull, aim, kick}; }
const reach = pick => { const q = KB[(pick && pick.kick) || 'mid'] || KB.mid; return q.v * q.v * 0.11; };
function target(H, ball, p){ const d = H.toCup(ball), pass = H.surf(ball.x, ball.y) === 'green' || d <= 12, ks = pass ? ['mid'] : pickOf(H.level).kicks; let best = null; const E = window.NogshotEngine;
  for(const kick of ks){ const R = reach({kick}) * 0.95; let t = d <= R ? {x: H.cup.x, y: H.cup.y} : null;
    if(!t){ let bx = null; for(let x = ball.x + 6; x < H.green.x; x += 2){ const y = E ? E.fairY(H, x) : 0; if(hyp(x - ball.x, y - ball.y) > R) break; bx = {x, y}; } t = bx || {x: H.cup.x, y: H.cup.y}; }
    const pl = plan(H, ball, t, {kick}), s = shoot(H, ball, {pull: pl.pull, aim: pl.aim, grade: 'P', pick: {kick}}), sc = s.inCup ? -1 : hyp(s.stop.x - t.x, s.stop.y - t.y) + (s.out ? 40 : 0) + (s.hit ? 6 : 0) + (s.sand ? 5 : 0) + H.toCup(s.stop) * 0.15 + (kick === 'mid' ? 0 : 0.5);
    if(!best || sc < best.sc) best = {sc, x: t.x, y: t.y, pick: {kick}, pull: pl.pull, aim: pl.aim}; }
  return best; }
function auto(H, ball, p){ const b = target(H, ball, p); return {pull: b.pull, aim: b.aim, grade: 'P', err: 0, pick: b.pick}; }
function words(H, ball, mark, pick){ const pass = H.surf(ball.x, ball.y) === 'green' || H.toCup(ball) <= 12, q = pass ? {em: '🦶', name: 'Pass'} : KB[pick.kick] || KB.mid; return {club: q.em + ' ' + q.name.toUpperCase(), tilt: '', max: Math.round(reach(pass ? null : pick))}; }

/* 🎨 pictures */
const ballSvg = (on) => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#D9B57A" stroke="#5A3A1E" stroke-width="2.5"/><path d="M20 8l7 5-3 8h-8l-3-8z" fill="#8A5A2E"/><path d="M3 18l10-5M37 18l-10-5M14 21l-6 10M26 21l6 10M16 21l-1 13M24 21l1 13" stroke="#5A3A1E" stroke-width="1.6" stroke-dasharray="2 1.5" fill="none"/>${on ? '' : ''}</svg>`;
const rosette = (c, n, big) => { const R = big ? 26 : 20, cx = 30, cy = 26; let s = `<svg viewBox="0 0 60 ${big ? 92 : 80}"><path d="M${cx - 9} ${cy + 10} L${cx - 15} ${cy + 46} L${cx - 7} ${cy + 40} L${cx - 2} ${cy + 48} L${cx} ${cy + 12}Z" fill="${c[1]}"/><path d="M${cx + 9} ${cy + 10} L${cx + 15} ${cy + 46} L${cx + 7} ${cy + 40} L${cx + 2} ${cy + 48} L${cx} ${cy + 12}Z" fill="${c[1]}"/>`;
  for(let i = 0; i < 14; i++){ const a = i / 14 * Math.PI * 2; s += `<circle cx="${(cx + Math.cos(a) * R * 0.8).toFixed(1)}" cy="${(cy + Math.sin(a) * R * 0.8).toFixed(1)}" r="${(R * 0.32).toFixed(1)}" fill="${c[0]}"/>`; }
  return s + `<circle cx="${cx}" cy="${cy}" r="${R * 0.62}" fill="#FFF8EE" stroke="${c[1]}" stroke-width="2.5"/><text x="${cx}" y="${cy + (big ? 7 : 6)}" text-anchor="middle" font-family="Luckiest Guy,Fredoka" font-size="${big ? 15 : 17}" fill="${c[1]}">${n}</text></svg>`; };
const RC = {under: ['#3B78C9', '#1F4E8C'], par: ['#D8463A', '#8E2420'], over: ['#F2C53A', '#A07A12'], champ: ['#7B4FC9', '#46288A']};
const bunting = () => { let s = '<svg viewBox="0 0 300 20" preserveAspectRatio="none"><path d="M0 2 Q150 10 300 2" stroke="#6E4522" stroke-width="1.5" fill="none"/>'; const cs = ['#D8463A', '#3B78C9', '#F2C53A', '#4FA35A', '#FFF8EE'];
  for(let i = 0; i < 15; i++){ const x = 4 + i * 20, y = 2 + Math.sin((x / 300) * Math.PI) * 7; s += `<path d="M${x} ${y} l14 0 l-7 11z" fill="${cs[i % 5]}"/>`; } return s + '</svg>'; };
function card(o){ const rows = o.rows || [], tot = rows.reduce((a, q) => a + q.s, 0), par = rows.reduce((a, q) => a + q.par, 0), d = tot - par, curls = rows.reduce((a, q) => a + (q.curl || 0), 0), champ = d <= 0;
  const say = champ ? 'Champion kicker! That’s the big rosette!' : d <= rows.length ? 'A fine sports day! Kick it again?' : 'Every kick counts. Same time next Saturday!';
  return `<div class="kg-card"><div class="bunt">${bunting()}</div><div class="tt">⚽ Sports Day Kick<small>${esc(o.name || '')} · ${rows.length} hole${rows.length > 1 ? 's' : ''}</small></div>
    <div class="ros">${rows.map((q, i) => rosette(q.s < q.par ? RC.under : q.s === q.par ? RC.par : RC.over, q.s)).join('')}</div>
    ${champ ? `<div class="champ">${rosette(RC.champ, '1st', true)}</div>` : ''}
    <div class="paper"><b>${tot}</b><div>kick${tot === 1 ? '' : 's'} · par ${par}<br>${d === 0 ? '⛳ level par' : d < 0 ? '🔵 ' + (-d) + ' under par' : '🟡 ' + d + ' over par'}${curls ? ' · 🎀 ' + curls + ' curl goal' + (curls > 1 ? 's' : '') : ''}</div><div class="say">📣 Knot: “${say}”</div></div></div>`; }
function poolMesh(X, code, o, dy){ const TP = window.ThreeProps; if(!TP || window.NOG_STANDIN) return null; try { const g = TP.make(X.K).make(code, o); let m = null; g.traverse(c => { if(!m && c.isMesh && c.geometry) m = c; }); if(!m) return null; m.geometry = m.geometry.clone(); m.geometry.translate(0, dy, 0); return m; } catch(e){ return null; } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const tile = () => `<svg viewBox="0 0 60 60" width="40" height="40"><rect x="6" y="36" width="48" height="20" rx="6" fill="#E8C35A"/><path d="M6 44h48M6 50h48" stroke="#C99A36" stroke-width="2"/><circle cx="30" cy="25" r="15" fill="#D9B57A" stroke="#5A3A1E" stroke-width="2.5"/><path d="M30 14l6 4-2 7h-8l-2-7z" fill="#8A5A2E"/><path d="M0 6 Q30 14 60 6" stroke="#6E4522" stroke-width="1.5" fill="none"/><path d="M6 7l8 1-4 6zM22 10l8 1-4 6zM38 10l8-1-3 7zM52 7l7-1-3 6z" fill="#D8463A"/></svg>`;
const panel = () => `<div class="kg-panel">${tile().replace('width="40" height="40"', '')}<div class="in">⚽ Tap the side of Knot’s patched ball — curl it round the oak, chip it over the creek, roll it into the barrel!</div></div>`;

/* 🎮 field side */
let HUD = null;
function hud(X, p, on, level){ if(!HUD){ HUD = document.createElement('div'); HUD.className = 'kg-hud kg-off'; X.wrap.appendChild(HUD);
    HUD.addEventListener('pointerdown', e => { const b = e.target.closest('.kg-p'); if(!b || !HUD.P) return; e.stopPropagation(); e.preventDefault(); HUD.P.wpick.kick = b.dataset.k; draw(level); X.refresh && X.refresh(); }); }
  HUD.P = p; HUD.classList.toggle('kg-off', !on); if(on) draw(level);
  function draw(lv){ const q = HUD.P.wpick, L = pickOf(lv || 'basic'), pass = X.H && (X.H.surf(HUD.P.ball.x, HUD.P.ball.y) === 'green' || X.H.toCup(HUD.P.ball) <= 12), cur = pass ? null : KB[q.kick] || KB.mid;
    HUD.innerHTML = `<div class="kg-face">${KICKS.map(k => `<button class="kg-p ${!pass && q.kick === k.k ? 'on' : ''} ${pass || !L.kicks.includes(k.k) ? 'lock' : ''}" data-k="${k.k}" style="left:${50 + k.at[0] * 31}%;top:${50 + k.at[1] * 31}%">${k.em}</button>`).join('')}</div>`
      + `<div class="kg-tag"><b>${pass ? '🦶 PASS' : cur.name.toUpperCase()}</b>${pass ? 'soft along the grass' : cur.curl ? 'bends ' + (cur.curl < 0 ? 'left' : 'right') : cur.k === 'chip' ? 'high + short' : cur.k === 'toe' ? 'low, rolls far' : 'straight'}</div>`; } }
function crate(X, holeNo, H){ let c = X.wrap.querySelector('.kg-board'); if(!c){ c = document.createElement('div'); c.className = 'kg-board'; X.wrap.appendChild(c); } c.innerHTML = `HOLE ${holeNo || 1}<small>par ${H.par} · ${H.len} m</small>`; c.style.display = ''; return c; }
function dress(X){ const {K, HOLE, v3, H} = X, TP = window.ThreeProps, B = new K.Bld(), G2 = K.G, M = K.M;
  const pool = (code, o) => { if(window.NOG_STANDIN) return null; try { return TP ? TP.make(K).make(code, Object.assign({seed: H.seed}, o)) : null; } catch(e){ return null; } };   /* 🧊 3DKit 3d-pr20 gf models (ThreeProps_gf) · ?standin → code stand-ins */   /* the pool model once 🧊 3DKit lands it, else the code stand-in */
  const c = v3(H.cup.x, H.cup.y, 0), bc = pool('gf-barrelcup1', {parts: {pennant: false}});   /* the field's own flag stays */
  if(bc){ bc.position.copy(c); HOLE.add(bc); }
  else { B.add(K.G.cyl6, '#FFFFFF', M(c.x, 0.08, c.z, 0, 0, 0, 1.75, 0.02, 1.75)).add(K.G.cyl6, '#A8D88A', M(c.x, 0.085, c.z, 0, 0, 0, 1.55, 0.02, 1.55))
      .add(K.G.cyl6, '#7A4A22', M(c.x, 0.09, c.z, 0, 0, 0, 1.12, 0.04, 1.12)).add(K.G.cyl6, '#3A2410', M(c.x, 0.1, c.z, 0, 0, 0, 0.98, 0.04, 0.98)).add(K.G.cyl6, '#5A5F66', M(c.x, 0.1, c.z, 0, 0, 0, 1.08, 0.05, 1.08))
      .add(K.G.cyl6, '#3A2410', M(c.x, 0.11, c.z, 0, 0, 0, 0.96, 0.04, 0.96)); }
  (H.trees || []).forEach((tr, i) => { const q = v3(tr.x, tr.y, 0); B.add(G2.cyl6, '#6E4A2E', M(q.x, 1.0, q.z, 0, 0, 0, 0.6, 2.0, 0.6)).add(G2.ico1, '#3F8A3A', M(q.x, 3.3, q.z, 0, i, 0, 4.6, 3.0, 4.6)).add(G2.ico1, '#4E9A42', M(q.x - 0.6, 4.1, q.z + 0.4, 0, i, 0, 2.8, 1.9, 2.8)); });
  /* 🎏 bunting on posts by the tee + beside the green */
  const bunt = (x, y, len, rot) => { const q = v3(x, y, 0), cs = ['#D8463A', '#3B78C9', '#F2C53A', '#4FA35A', '#FFF8EE'], n = Math.round(len / 0.7), ca = Math.cos(rot), sa = Math.sin(rot);
    B.add(G2.cyl6, '#8A5A2E', M(q.x - sa * len / 2, 1.0, q.z - ca * len / 2, 0, 0, 0, 0.1, 2.0, 0.1)).add(G2.cyl6, '#8A5A2E', M(q.x + sa * len / 2, 1.0, q.z + ca * len / 2, 0, 0, 0, 0.1, 2.0, 0.1));
    for(let i = 0; i < n; i++){ const f = (i + 0.5) / n - 0.5, sag = 1.9 - 0.25 * (1 - (2 * f) ** 2); B.add(G2.cone6, cs[i % 5], M(q.x + sa * f * len, sag - 0.16, q.z + ca * f * len, Math.PI, rot, 0, 0.32, 0.34, 0.06)); } };
  const bp = (x, y, len, rot) => { const b = pool('gf-bunting1', {len}); if(!b) return bunt(x, y, len, rot); b.position.copy(v3(x, y, 0)); b.rotation.y = rot + Math.PI / 2; HOLE.add(b); };   /* the model's line runs along x */
  bp(-1.5, -3.2, 5, 0); const gq = H.green; bp(gq.x + gq.r + 2, gq.y, 6, Math.PI / 2);
  const m = B.mesh(); m.name = 'kick-dress'; HOLE.add(m);
  if(X.hideCup) X.hideCup(false); }   /* the barrel keeps the hole's pennant */
function ballMesh(X, i){ const {K} = X, B = new K.Bld(), M = K.M, r = 0.16; const pm = !i && poolMesh(X, 'gf-kickball1', {}, -X.BR); if(pm) return pm; B.add(K.G.ico1, i ? '#E8E2D2' : '#D9B57A', M(0, r - X.BR, 0, 0, 0, 0, r * 2));
  for(let k = 0; k < 5; k++){ const a = k / 5 * Math.PI * 2; B.add(K.G.ico1, '#8A5A2E', M(Math.cos(a) * r * 0.82, r - X.BR + Math.sin(a) * r * 0.82, (k % 2 ? 1 : -1) * r * 0.25, 0, 0, 0, r * 0.62)); }
  return B.mesh(); }
/* 🎬 run-up kick on the chibi rig (look-test stand-in until 🎬 Motion adds `nogshot.kick`): ① back off with the pull (longer pull = longer run-up) · ② run · ③ plant · ④ STRIKE · ⑤ follow-through */
/* 🎬 mo-53 MotionNogshot (🎬 Motion chat, Aowu 13:15 "much better"): the real acts — the wind-up follows the pull, then the act runs on its own clock from let-go */
const actOf = (X, ball, p) => (X.H && (X.H.surf(ball.x, ball.y) === 'green' || X.H.toCup(ball) <= 12) ? 'nogshot.pass' : p && p.wpick && p.wpick.kick === 'chip' ? 'nogshot.chip' : 'nogshot.kick');
function contactMs(H, p){ const MN = typeof window !== 'undefined' && window.MotionNogshot; if(!MN || !p) return 330; return Math.round(MN.contact(actOf({H}, p.ball, p), p.A && p.A.wpull) * 1000); }
function motionPose(X, A, ph, u, dt, aimDeg, ball, p){ const MN = window.MotionNogshot; if(!MN || !X.CH || A.rotY0 == null) return false;
  if(ph === 'back' || ph === 'addr'){ A.wsec = null; if(ph === 'back') A.wpull = u; } else A.wsec = (A.wsec || 0) + dt;
  const d = X.tdir(aimDeg), b = X.v3(ball.x, ball.y, 0), name = actOf(X, ball, p);
  const r = MN.pose(X.CH, A, name, {pull: ph === 'addr' ? 0 : ph === 'back' ? u : (A.wpull || 1), sec: ph === 'addr' || ph === 'back' ? null : A.wsec, dt, yaw: A.rotY0 + Math.PI / 2, spot: {x: b.x, z: b.z}, dir: {x: d.x, z: d.z}});
  
  return !!r; }
function poseOwn(X, A, ph, u, t, dt, aimDeg, ball){ const CH = X.CH; if(!CH || A.rotY0 == null) return false; const dir = X.tdir(aimDeg), b = X.v3(ball.x, ball.y, 0), yaw = A.rotY0 + Math.PI / 2;
  const back = ph === 'back' ? 0.7 + 1.6 * u : ph === 'down' ? (0.7 + 1.6 * (A.wpull || 1)) * (1 - clamp(u / 0.42, 0, 1)) + 0.3 * clamp(u / 0.42, 0, 1) : 0.3; if(ph === 'back') A.wpull = u;
  const sx = Math.cos(yaw), sz = -Math.sin(yaw); A.root.position.set(b.x - dir.x * back + sx * 0.16, A.root.position.y, b.z - dir.z * back + sz * 0.16); A.root.rotation.y = yaw;   /* plant foot beside the ball, kicking leg behind it */
  chPose(CH, A, ph === 'down' && u < 0.42 ? 'run' : 'idle', t, dt);
  /* ③ plant · ④ STRIKE · ⑤ follow-through: the right leg swings back → through the ball → high, arms out for balance (leg x: + = back, − = forward) */
  const J = A.J, pl = ph === 'down' ? ss(0.38, 0.5, u) : ph === 'fin' ? 1 : 0, st = ph === 'down' ? ss(0.5, 0.64, u) : ph === 'fin' ? 1 : 0, se = ph === 'fin' ? 1 : ph === 'down' ? ss(0.82, 1, u) : 0;
  if(pl > 0 && J.legR){ const back = pl * (1 - st), thru = st * (1 - 0.7 * se); J.legR.rotation.x = 1.0 * back - 1.45 * thru; if(J.kneeR) J.kneeR.rotation.x = 1.5 * back + 0.1 * thru;
    if(J.legL){ J.legL.rotation.x = -0.15 * pl; } if(J.kneeL) J.kneeL.rotation.x = 0.3 * pl;
    if(J.armL){ J.armL.rotation.z = 0.9 * pl; J.armL.rotation.x = -0.3 * st; } if(J.armR){ J.armR.rotation.z = -0.7 * pl; J.armR.rotation.x = 0.4 * st; }
    if(J.body) J.body.rotation.x = -0.18 * st + 0.1 * back; }
  return true; }

function pose(X, A, ph, u, t, dt, aimDeg, ball, p){ return motionPose(X, A, ph, u, dt, aimDeg, ball, p) || poseOwn(X, A, ph, u, t, dt, aimDeg, ball, p); }

const api = {k: 'kick', KICKS, KB, PASS, AIR, ROLL, CUP, SIDE, pickOf, makeHole, path, shoot, plan, reach, target, auto, words, ballSvg, rosette, card, tile, panel, hud, crate, dress, ballMesh, pose, contactMs, actOf,
  pick0: level => ({kick: 'mid'}), feats: rows => ({curlGoals: rows.reduce((a, q) => a + (q.curl || 0), 0)}), version: 'nog-r6-l'};
if(typeof window !== 'undefined') window.NogKick = api; if(typeof module !== 'undefined') module.exports = api;
})();
