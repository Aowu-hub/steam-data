
// ======================= 🐕 MotionDog (🎬 Motion chat, mo-45, 2026-12-11) — a code-drawn dog that ACTS (sniff · dig) + the 🪢 lead between the avatar's hand and its collar =======================
// Asked by 🌡️ Closecret (cc-r0 📨): Sniffy moves out of Closecret.html into a shared dog any game can load. Story cards: Motion rules §135 (law M26).
// BORN SPLIT: its own file MotionDog.html (~25 KB). Works ALONE (Closecret = include('MotionDog') after AvatarKit). Needs nothing; uses Acting (lead acts) when it is there.
//
// ⭐ MotionDog.draw(g, x, feetY, s, o) → {collar, nose, mouth, tail, u}   (s = 1 → about 46 px tall standing; faces RIGHT, o.dir −1 = left)
//      o = {coat: 'sniffy' | 'coco' | 'pepper', dir, t (s), act, ms, mood: 'warm' | 'hot' | 'boil' | 'found' | 'cold' | 'freeze', walk (s, walk clock), carry: '🦴' | true}
//      old Closecret fields still work: o.dig > 0 = the loop dig · o.sneeze > 0 = head back
//      mo-47: o.nose 0…1 = sniff-walk (nose on the scent, head weaving) · o.tilt (rad) = body follows the slope — both from MotionDog.trail
// ⭐ MotionDog.play(act, {t0, onContact}) → run {at(t) → {act, ms, beat, done}, total, contactT}   ·   MotionDog.ACTS · beats(act) · total(act) · contactAt(act) · sample(act, ms)
//      acts: 'sniff.trail' (nose to the ground — "this way!") · 'sniff.thing' (careful stretch at a box / bush) · 'dig.clue' (play bow → paddle → pop up with the clue)
// ⭐ MotionDog.lead(g, hand, collar, {len, t, tugT, col, w}) — droops when slack, straight when taut, twangs after a tug (tugT = when it snapped tight)
// ⭐ MotionDog.hand(who, frame, x, feetY, k) → [x, y] the avatar's front (right) hand from its REAL pose (Motion.rigAt), so the lead stays in the hand in every act
// ⭐ Acting acts (when AvatarKit is on the page): 'pet.lead' (walk holding the lead) · 'pet.tug' (the dog lunges: arm yanked, lean, laugh) — Acting.play(who, 'pet.tug')
(function () {
'use strict';
if (window.MotionDog) return;
const TAU = Math.PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u;
const EASE = {lin: x => x, io: x => x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x), out: x => 1 - (1 - x) * (1 - x), in: x => x * x,
  back: x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }};
// 🎨 coats (Sniffy = Closecret's cream puppy from the logo)
const COATS = {
  sniffy: {body: '#F2E3C6', patch: '#C98A4E', ear: '#B07A45', muzzle: '#FFF6E6', line: '#5A3B22', nose: '#2A1A10', collar: '#D9363E'},
  coco:   {body: '#9A6A44', patch: '#6E4528', ear: '#5A3520', muzzle: '#D9B48E', line: '#3A2414', nose: '#1C120A', collar: '#2F7FD9'},
  pepper: {body: '#EDEDF0', patch: '#3A3A44', ear: '#3A3A44', muzzle: '#FFFFFF', line: '#3A3A44', nose: '#16161C', collar: '#F2B33D'}};
// 🦴 the pose (all deltas from standing): hx / hy head forward / down (px at s 1) · hr head turn (+ = nose down) · bt body tilt (+ = front down)
// fl front legs bend 0…1 · bl back legs (− = bottom UP, + = crouch) · sit 0…1 · pad paw paddle 0…1 · tail angle (+ up) · wag 0…1 · ear (+ perk, − flat)
// sniff 0…1 nose twitch · mouth 0…1 · carry 0/1 the clue in the mouth · dirt 0/1 dirt flies (dig)
const P0 = {hx: 0, hy: 0, hr: 0, bt: 0, fl: 0, bl: 0, sit: 0, pad: 0, tail: 0, wag: 0.25, ear: 0, sniff: 0, mouth: 0, carry: 0, dirt: 0};
/* 🎬 acts — 📖 story first (Motion rules §135, law M26), then ready → anticipation → contact → follow → settle */
const ACTS = {
  // 📖 sniff.trail — Sniffy follows the secret's smell along the ground: nose down, three quick sniffs, head pops up, "this way!"
  'sniff.trail': [{n: 'ready', ms: 120, p: {ear: 0.3}},
    {n: 'anticipation', ms: 280, e: 'io', p: {hy: 14, hr: 0.55, hx: 4, fl: 0.35, bt: 0.16, tail: -0.25, wag: 0, ear: -0.35}},
    {n: 'contact', ms: 480, e: 'out', contact: true, p: {hy: 15, hr: 0.6, hx: 5, fl: 0.35, bt: 0.18, tail: -0.25, wag: 0, ear: -0.35, sniff: 1}},
    {n: 'follow', ms: 260, e: 'back', p: {hy: -4, hr: -0.18, ear: 1, tail: 0.5, wag: 0.4}},
    {n: 'settle', ms: 320, e: 'io', p: {wag: 0.7, ear: 0.3}}],
  // 📖 sniff.thing — a careful neck stretch at something at nose height (the box, a bush): "what is this?" — head tilt, then a happy wag
  'sniff.thing': [{n: 'ready', ms: 100, p: {}},
    {n: 'anticipation', ms: 400, e: 'io', p: {hx: 10, hy: 2, bt: 0.07, bl: 0.18, tail: -0.45, wag: 0, ear: 0.35}},
    {n: 'contact', ms: 440, e: 'out', contact: true, p: {hx: 12, hy: 3, bt: 0.08, bl: 0.18, tail: -0.45, wag: 0, ear: 0.35, sniff: 1}},
    {n: 'follow', ms: 320, e: 'back', p: {hx: 4, hr: -0.4, ear: 0.7, tail: 0.1, wag: 0.1}},
    {n: 'settle', ms: 300, e: 'io', p: {wag: 0.8, ear: 0.2}}],
  // 📖 dig.clue — "there's something here!": look down · PLAY BOW (bottom up, tail high) · fast paddle, dirt flies back · head dips · POP up with the clue (contact) · sits proud
  'dig.clue': [{n: 'ready', ms: 160, p: {hy: 7, hr: 0.35, ear: 0.4, sniff: 0.6}},
    {n: 'anticipation', ms: 300, e: 'back', p: {bt: 0.42, fl: 0.95, bl: -0.35, hy: 9, hr: 0.45, tail: 0.75, wag: 0.9, ear: 0.6}},
    {n: 'paddle', ms: 900, e: 'lin', p: {bt: 0.45, fl: 0.95, bl: -0.35, hy: 10, hr: 0.5, tail: 0.7, wag: 0.6, ear: 0.2, pad: 1, dirt: 1}},
    {n: 'dip', ms: 200, e: 'io', p: {bt: 0.55, fl: 1, bl: -0.3, hy: 13, hr: 0.95, hx: 4, tail: 0.6, wag: 0.3, ear: -0.4}},
    {n: 'contact', ms: 240, e: 'back', contact: true, p: {hy: -3, hr: -0.35, ear: 1, tail: 0.8, wag: 0.6, carry: 1, mouth: 0.2}},
    {n: 'settle', ms: 420, e: 'io', p: {sit: 1, hr: -0.2, hy: -2, tail: 0.3, wag: 1, carry: 1, ear: 0.5}}]};
const HOLD = {'dig.clue': true};   // the last pose stays when the act is over (Sniffy keeps sitting with the clue until the game moves on)
function sample(act, ms) {
  const B = ACTS[act], o = Object.assign({}, P0); if (!B) return Object.assign(o, {beat: 'idle'});
  let t = 0, prev = Object.assign({}, P0);
  for (const b of B) { const next = Object.assign({}, P0, b.p);
    if (ms < t + b.ms) { const u = (EASE[b.e] || EASE.io)(cl((ms - t) / b.ms, 0, 1)); for (const k in P0) o[k] = lerp(prev[k], next[k], u); o.beat = b.n; o.bt0 = t; return o; }
    prev = next; t += b.ms; }
  Object.assign(o, HOLD[act] ? prev : P0); o.beat = 'done'; return o;
}
const total = act => (ACTS[act] || []).reduce((a, b) => a + b.ms, 0);
const contactAt = act => { let t = 0; for (const b of ACTS[act] || []) { if (b.contact) return t; t += b.ms; } return -1; };
const beats = act => { let t = 0; return (ACTS[act] || []).map(b => { const r = {n: b.n, at: t, ms: b.ms, contact: !!b.contact}; t += b.ms; return r; }); };
const beatAt = (act, n) => (beats(act).find(b => b.n === n) || {at: 0, ms: 0});
function play(act, o) { o = o || {}; const t0 = o.t0 || 0, T = total(act) / 1000, cT = t0 + contactAt(act) / 1000; let fired = false;
  return {act, t0, total: T * 1000, contactT: cT, at(t) { const ms = (t - t0) * 1000; if (!fired && t >= cT) { fired = true; try { if (o.onContact) o.onContact(this); } catch (e) {} }
    return {act, ms, beat: sample(act, ms).beat, done: ms >= T * 1000 && !HOLD[act], held: ms >= T * 1000 && !!HOLD[act]}; }};
}

// ---------- 🖌️ draw ----------
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); else g.rect(x, y, w, h); }
function draw(g, x, y, s, o) {
  o = o || {}; const C = COATS[o.coat] || COATS.sniffy, t = o.t || 0, dir = o.dir || 1, mood = o.mood || 'warm';
  const P = o.act ? sample(o.act, o.ms || 0) : Object.assign({}, P0);
  // the old Closecret fields + moods (no act): cold / freeze = sit, hot = fast wag, the loop dig
  if (!o.act) { if (mood === 'freeze' || mood === 'cold') { P.sit = 1; P.wag = 0.05; P.tail = -0.3; P.ear = -0.4; }
    if (o.dig > 0) Object.assign(P, {bt: 0.45, fl: 0.95, bl: -0.35, hy: 10, hr: 0.5, tail: 0.7, pad: 1, dirt: 1});
    if (o.sneeze > 0) { P.hr = -0.35; P.hy = -3; } if (o.carry) P.carry = 1;
    // 👃 mo-47 sniff-walk (o.nose 0…1): nose down to the scent, head weaves over it, tail out straight, ears forward, quick sniffs
    const nz = o.nose > 0 && !P.sit && !P.pad ? cl(o.nose, 0, 1) : 0;
    if (nz) { const wv = Math.sin((o.walk || t) * 3.1); Object.assign(P, {hy: P.hy + nz * (12 + wv * 2.5), hr: P.hr + nz * (0.5 + wv * 0.1), hx: P.hx + nz * (4 + wv * 2), bt: P.bt + nz * 0.12, fl: P.fl + nz * 0.2,
      tail: P.tail + nz * 0.15, wag: lerp(P.wag, 0.12, nz), ear: P.ear - nz * 0.25, sniff: Math.max(P.sniff, nz * (0.55 + 0.45 * Math.max(0, Math.sin((o.walk || t) * 5.3))))}); } }
  const wagSp = mood === 'hot' || mood === 'boil' || mood === 'found' ? 22 : 9, wagAmp = (mood === 'hot' || mood === 'boil' || mood === 'found' ? 0.6 : 0.4) * Math.max(P.wag, mood === 'hot' || mood === 'boil' || mood === 'found' ? 0.8 : 0) + 0.35 * P.wag;
  const wag = Math.sin(t * wagSp) * wagAmp, sit = P.sit, walk = o.walk != null && !P.sit && !P.pad ? o.walk : null;
  const padPh = (o.act ? (o.ms || 0) / 1000 : t) * 18, bob = P.pad ? Math.abs(Math.sin(padPh)) * 1.6 : walk != null ? Math.abs(Math.sin(walk * 10)) * 1.6 : Math.sin(t * 4) * 0.6;
  const tl = o.tilt ? cl(o.tilt, -0.4, 0.4) : 0;   // ⛰️ mo-47 the body follows the slope (+ = nose down hill on screen, already signed for dir)
  g.save(); g.translate(x, y); if (tl) g.rotate(tl); g.scale(dir * s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.lineWidth = 2.2; g.strokeStyle = C.line;
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(2, 1, 23, 5, 0, 0, TAU); g.fill();
  // 🟫 dirt kicked BACK between the back legs (dig) — pure from the act clock: each clod has a birth time, flies a parabola behind the dog
  if (P.dirt > 0.01 || (o.dig > 0)) { const T0 = o.act ? (o.ms || 0) - beatAt(o.act, 'paddle').at : (t * 1000) % 900, life = 520;
    for (let i = 0; i < 16; i++) { const age = T0 - i * 56; if (age < 0 || age > life) continue; const q = age / life, sd = ((i * 37) % 11) / 11;
      const dx = -8 - q * (30 + sd * 22), dy = -2 - (Math.sin(q * Math.PI) * (16 + sd * 12)) + q * 4;
      g.fillStyle = i % 3 ? '#7A5230' : '#9C6E40'; g.globalAlpha = 1 - q * 0.6; g.beginPath(); g.ellipse(dx, dy, 2.6 - q, 2 - q * 0.8, i, 0, TAU); g.fill(); }
    g.globalAlpha = 1; g.fillStyle = '#6E4A2A'; g.beginPath(); g.ellipse(17, 0.5, 9, 2.6, 0, 0, TAU); g.fill(); }   // the hole
  // body frame: back hip at (−12, −14), shoulder at (8, −14) — bt tilts the front down, bl raises (−) / drops (+) the back, sit drops the back to the ground
  const hipY = -14 + P.bl * 14 + sit * 8, shY = -14 + P.fl * 7 - sit * 6, bodyA = Math.atan2(shY - hipY, 20);
  // tail (on the hip)
  g.save(); g.translate(-17, hipY - 6 + bob * 0.3); g.rotate(-0.8 + wag - P.tail * 0.6 + sit * 0.5); g.fillStyle = C.body; g.beginPath(); g.ellipse(0, -8, 4, 10, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
  // legs: back pair from the hip, front pair from the shoulder; pad = front paws paddle (alternate), walk = gait swing
  g.fillStyle = C.body; const leg = (lx, top, len, kick) => { g.beginPath(); rr(g, lx - 3 + kick, top, 6, len, 3); g.fill(); g.stroke(); };
  [-14, -7].forEach((lx, i) => { const sw = walk != null ? Math.sin(walk * 10 + i * Math.PI) * 3 : 0;
    if (sit) { g.beginPath(); g.ellipse(lx + 4, -4, 9, 5, 0, 0, TAU); g.fill(); g.stroke(); return; }   // haunches on the ground
    const top = hipY + 4; leg(lx + sw, top, -top, 0); });
  [5, 12].forEach((lx, i) => { const sw = walk != null ? Math.sin(walk * 10 + (i + 0.5) * Math.PI) * 3 : 0, top = shY + 4;
    if (P.pad > 0.01) { const ph = padPh + i * Math.PI, dig = Math.sin(ph) * 5 * P.pad, lift = Math.max(0, Math.cos(ph)) * 4 * P.pad;
      g.save(); g.translate(lx + 2, top); g.rotate(0.35 + Math.sin(ph) * 0.45 * P.pad); rr(g, -3, 0, 6, Math.max(6, -top - lift)); g.fill(); g.stroke(); g.restore(); return; }
    const len = Math.max(6, -top - P.fl * 2) / Math.cos(P.fl * 0.55); g.save(); g.translate(lx + sw, top); g.rotate(-P.fl * 0.55); rr(g, -3, 0, 6, len, 3); g.fill(); g.stroke(); g.restore(); });
  // body
  const bx = -2, by = (hipY + shY) / 2 - 4 + bob;
  g.save(); g.translate(bx, by); g.rotate(bodyA); g.fillStyle = C.body; g.beginPath(); g.ellipse(0, 0, 19, 11, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = C.patch; g.beginPath(); g.ellipse(-4, -4, 7, 5, 0.3, 0, TAU); g.fill(); g.restore();
  // collar point (on the neck, where the lead clips)
  const hxB = 16 + P.hx - sit * 3, hyB = shY - 18 + P.hy + bob, cx = 11 + P.hx * 0.45 - sit * 2, cy = shY - 8 + P.hy * 0.4 + bob;
  g.strokeStyle = C.collar; g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx - 3, cy - 5); g.lineTo(cx + 4, cy + 3); g.stroke(); g.lineWidth = 2.2; g.strokeStyle = C.line;
  g.fillStyle = '#F2C94C'; g.beginPath(); g.arc(cx + 1, cy + 1, 1.8, 0, TAU); g.fill();
  // head
  const sn = P.sniff > 0.01 ? Math.sin(t * 40) * P.sniff : 0;
  g.save(); g.translate(hxB, hyB); g.rotate(P.hr * 0.9 + sn * 0.04);
  g.fillStyle = C.body; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill(); g.stroke();
  const earA = 0.35 + wag * 0.15 - P.ear * 0.35, earY = 2 - P.ear * 4;
  g.fillStyle = C.ear; g.beginPath(); g.ellipse(-9, earY, 5, 10 - P.ear * 2, earA, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(8, earY, 5, 10 - P.ear * 2, -earA, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = C.muzzle; g.beginPath(); g.ellipse(4 + sn * 0.6, 5, 8, 6, 0, 0, TAU); g.fill();
  const happy = mood === 'found' || (P.carry > 0.5 && P.sit > 0.5);
  if (happy) { g.strokeStyle = C.nose; g.lineWidth = 1.8; g.beginPath(); g.arc(-2, -1, 2.2, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(8.2, -1); g.arc(6, -1, 2.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 2.2; g.strokeStyle = C.line; }
  else { g.fillStyle = C.nose; g.beginPath(); g.arc(-2, -2, 2.1, 0, TAU); g.arc(6, -2, 2.1, 0, TAU); g.fill(); }
  g.fillStyle = C.nose; g.beginPath(); g.ellipse(6 + sn * 0.8, 3, 3.2 + Math.abs(sn) * 0.5, 2.3, 0, 0, TAU); g.fill();
  if (P.carry > 0.5) {   // the clue in the mouth: a bone across the muzzle (or the game's emoji)
    g.save(); g.translate(5, 9); g.rotate(-0.08); g.fillStyle = '#FFF8EC'; g.strokeStyle = C.line; g.lineWidth = 1.6; rr(g, -9, -2, 18, 4, 2); g.fill(); g.stroke();
    [[-9, -2], [-9, 2], [9, -2], [9, 2]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 2.6, 0, TAU); g.fill(); g.stroke(); }); g.restore(); }
  else if (mood !== 'freeze') { g.fillStyle = '#F07A8A'; g.beginPath(); g.ellipse(5, 9 + P.mouth * 2, 2.4, 3 + P.mouth * 1.5, 0, 0, TAU); g.fill(); }
  g.restore();
  // 💨 sniff puffs at the nose (3 little curls, timed with the twitches)
  if (P.sniff > 0.3) { const nx = hxB + Math.cos(P.hr * 0.9) * 10, ny = hyB + Math.sin(P.hr * 0.9) * 10 + 3;
    g.strokeStyle = 'rgba(90,60,40,.55)'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { const q = ((t * 2.4 + i / 3) % 1); g.globalAlpha = (1 - q) * P.sniff;
      g.beginPath(); g.arc(nx + 6 + q * 9, ny - 4 - q * 6 + i * 3, 2 + q * 2.5, Math.PI * 0.2, Math.PI * 1.3); g.stroke(); } g.globalAlpha = 1; }
  g.restore();
  const cT = Math.cos(tl), sT = Math.sin(tl), W = (px, py) => { const a = px * s * dir, b = py * s; return [x + a * cT - b * sT, y + a * sT + b * cT]; };
  return {collar: W(cx + 1, cy + 1), nose: W(hxB + 10, hyB + 3), mouth: W(hxB + 5, hyB + 9), tail: W(-17, hipY - 14), u: s, P};
}

// ---------- 👃 mo-47 the trail walk: Sniffy follows the scent ALONG the path (not a straight slide) ----------
// 📖 the secret leaves a thin golden smell along the path (warmer guess = stronger smell); Sniffy walks it nose-down, his head weaving over it,
// paws stepping only as far as he really goes (no ice-skating), body tilted with the slope; little paw prints stay behind him;
// when he gets to the new spot he stops, does a 👃 sniff.trail ("this way!") and looks up for you.
// ⭐ MotionDog.trail(g, st, path, u, o) — st = the page's own dog state (keeps walk clock + prints), path(u) → {x, y} (u 0…1), u = where the dog is now
//      o = {t, s (dog scale), goal (u of the goal, default 1), heat 0…1 (scent strength), side (px: step beside the path where it climbs away), scent: false = no smell line, prints: false = no paw prints}
//      sets st.dir · st.walk · st.tilt · st.nose (pass them to MotionDog.draw: {dir, walk, tilt, nose}); st.act = 'sniff.trail' for one beat on arrival → returns {x, y, dir, moving}
function trail(g, st, path, u, o) {
  o = o || {}; const t = o.t || 0, s = o.s || 1, p0 = path(u), e = 0.012, a = path(Math.max(0, u - e)), b = path(Math.min(1, u + e));
  const dx = b.x - a.x, dy = b.y - a.y, dir = Math.abs(dx) < 0.01 ? (st.dir || 1) : dx > 0 ? 1 : -1;
  // 🪢 on a steep bit of path (it climbs AWAY up the screen) a dog straight ahead would stand on your head — he steps to the side of the path instead (o.side px, toward screen-right)
  const L0 = Math.hypot(dx, dy) || 1, steep = Math.abs(dy) / L0, sd = (o.side || 0) * steep * steep, p = {x: p0.x + sd * Math.abs(dy) / L0, y: p0.y + sd * (dy > 0 ? -1 : 1) * Math.abs(dx) / L0 * 0.25};
  const last = st.trP, mv = last ? Math.hypot(p.x - last.x, p.y - last.y) : 0, dt = st.trT != null ? Math.max(0.001, Math.min(0.1, t - st.trT)) : 1 / 60;
  st.trP = {x: p.x, y: p.y}; st.trT = t; st.walk = (st.walk || 0) + mv / (19 * s);   // one leg cycle (≈ 0.63 walk) per ≈ 12 px × s — steps match the ground covered
  const going = mv / dt > 6 * s; st.go = (st.go || 0) + ((going ? 1 : 0) - (st.go || 0)) * Math.min(1, dt * (going ? 7 : 3));
  st.nose = st.go; st.dir = dir;
  const slope = Math.atan2(dy, Math.abs(dx) || 0.001) * dir; st.tilt = (st.tilt || 0) + (cl(slope * 0.55, -0.32, 0.32) * Math.min(1, st.go * 1.4) - (st.tilt || 0)) * Math.min(1, dt * 8);
  if (going) st.trWalked = (st.trWalked || 0) + dt; 
  if (!going && st.go < 0.5 && st.trWalked > 0.45 && !st.act) { st.act = 'sniff.trail'; st.act0 = t; st.trAct = true; st.trWalked = 0; st.trSniffs = (st.trSniffs || 0) + 1; }   // 🛑 arrived → "this way!"
  if (st.go > 0.7 && st.trAct) { st.act = null; st.trAct = false; }   // off again for real (not a one-frame jitter as the walk eases out)
  if (st.trAct && st.act === 'sniff.trail' && (t - st.act0) * 1000 > total('sniff.trail')) { st.act = null; st.trAct = false; }
  // 🐾 paw prints: one per step, fade in ~5 s
  const P = st.prints || (st.prints = []), step = Math.floor(st.walk * 10 / Math.PI);
  if (going && step !== st.trStep) { st.trStep = step; const side = step % 2 ? 1 : -1; P.push({x: p.x - dx / (Math.hypot(dx, dy) || 1) * 6 * s, y: p.y + side * 1.6 * s, t, dir}); if (P.length > 28) P.shift(); }
  if (o.prints !== false) { g.save(); for (const q of P) { const age = t - q.t; if (age > 5) continue; g.globalAlpha = 0.45 * (1 - age / 5); g.fillStyle = '#7A5230';
      g.beginPath(); g.ellipse(q.x, q.y, 2.3 * s, 1.5 * s, 0, 0, TAU); g.fill(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(q.x + (2.4 * q.dir + i * 0.4) * s, q.y + i * 1.5 * s, 0.75 * s, 0, TAU); g.fill(); } } g.restore(); }
  if (o.scent !== false) scent(g, path, Math.min(1, u + 0.015), o.goal == null ? 1 : o.goal, {t, s, heat: o.heat});
  return {x: p.x, y: p.y, dir, moving: going};
}
// ⭐ MotionDog.ahead(path, u, dist, max) → u of the point `dist` px further along the path (walks the curve — up-screen counts ×0.7, it is going away — so a bend keeps the dog a lead's length ahead, not under your feet)
function ahead(path, u, dist, max) { max = max == null ? 1 : max; let a = path(u), d = 0, v = u; while (v < max && d < dist) { const w = Math.min(max, v + 0.004), b = path(w); d += Math.hypot(b.x - a.x, (b.y - a.y) * 0.7); a = b; v = w; } return v; }
// ✨ the smell line: a soft golden ribbon drifting a little above the path from the dog's nose toward the goal — wavy, fading with distance, little curls rising
function scent(g, path, u0, u1, o) {
  o = o || {}; const t = o.t || 0, s = o.s || 1, h = cl(o.heat == null ? 0.4 : o.heat, 0, 1), n = 26, span = Math.max(0, Math.min(u1, u0 + 0.12 + h * 0.4) - u0);
  if (span < 0.005) return; g.save(); g.lineCap = 'round';
  const pt = i => { const v = u0 + span * i / n, p = path(v), lift = (13 + 4 * Math.sin(i * 0.9 - t * 3)) * s; return {x: p.x, y: p.y - lift}; };
  for (let i = 0; i < n; i++) { const a = pt(i), b = pt(i + 1), f = 1 - i / n; g.globalAlpha = (0.3 + 0.55 * h) * f * (0.75 + 0.25 * Math.sin(t * 4 - i * 0.7));
    if (i % 3 === 2) continue; const lw = (2 + 2 * h) * s * (0.5 + f * 0.5);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = lw + 2.5 * s; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.strokeStyle = h > 0.6 ? '#F08A1C' : h > 0.3 ? '#E8A93A' : '#C9B27A'; g.lineWidth = lw; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  for (let i = 0; i < 3; i++) { const q = (t * 0.5 + i / 3) % 1, v = u0 + span * (0.15 + 0.3 * i), p = path(Math.min(1, v));   // 3 little curls rising off the line
    g.globalAlpha = (0.3 + 0.55 * h) * (1 - q); g.strokeStyle = '#F08A1C'; g.lineWidth = 1.8 * s; g.beginPath(); g.arc(p.x + Math.sin(q * 6 + i) * 3 * s, p.y - (18 + q * 16) * s, (1.8 + q * 2) * s, 0.3, 4.2); g.stroke(); }
  g.restore();
}

// ---------- 🪢 the lead ----------
// droops by its slack (sag ≈ √(3/8 · len · (len − d)), the cable rule), straight when taut, a quick twang after a tug (tugT), drawn red over a thin dark edge
function lead(g, a, b, o) {
  o = o || {}; const t = o.t || 0, w = o.w || 2.4, d = Math.hypot(b[0] - a[0], b[1] - a[1]), len = o.len || d * 1.15;
  const sag = d < len ? Math.sqrt(0.375 * len * (len - d)) : 0, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const nx = -(b[1] - a[1]) / (d || 1), ny = (b[0] - a[0]) / (d || 1), dt = o.tugT != null ? t - o.tugT : 9, tw = dt >= 0 && dt < 0.6 ? Math.sin(dt * 46) * Math.exp(-dt * 7) * (4 + w) : 0;
  const cx = mx + nx * tw, cy = my + sag * 1.9 + ny * tw;   // the quadratic control point (×2 of the true sag at the middle ≈ 1.9 with the rope's weight)
  g.save(); g.lineCap = 'round';
  g.strokeStyle = 'rgba(60,20,20,.55)'; g.lineWidth = w + 1.6; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke();
  g.strokeStyle = o.col || '#D9363E'; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(cx, cy, b[0], b[1]); g.stroke();
  g.fillStyle = o.col || '#D9363E'; g.strokeStyle = 'rgba(60,20,20,.6)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(a[0], a[1] + w, w * 1.4, w * 2.2, 0, 0, TAU); g.stroke();   // the hand loop
  g.restore(); return {sag, taut: d >= len};
}
// the avatar's front (right) hand in page pixels, from its real pose (falls back to AvatarKit's flat arm)
function hand(who, frame, x, feet, k) {
  const dir = (who && who.dir) || 1, P = (frame && frame.pose) || (window.Acting && Acting.pose && Acting.pose('pet.p.lead')) || {armR: 0.55, elbowR: 0.7};
  try { if (window.Motion && Motion.rigAt) { const h = Motion.rigAt(P, 'handR', k, {frame: 'body'}); if (h && isFinite(h.x)) return [x + h.x * dir, feet + h.y]; } } catch (e) {}
  const len = 16 * k, a = P.armR || 0; return [x + (10 * k + Math.sin(a) * len) * dir, feet - 42 * k + Math.cos(a) * len];
}

// ---------- 🧑 the avatar's lead acts (📖 pet.tug: the dog lunges, the lead snaps tight, the arm is yanked forward, a lean + a step, then a laugh) ----------
function addActs() {
  const A = window.Acting; if (!A || !A.add || (A.act && A.act('pet.tug'))) return;
  A.add({poses: {
    'pet.p.lead':  {armR: 0.55, elbowR: 0.75, nod: 0.05},
    'pet.p.snap':  {armR: 0.95, elbowR: 0.45, nod: -0.1, shift: 1},
    'pet.p.yank':  {armR: 1.5, elbowR: 0.05, bend: 0.22, legL: 0.38, legR: -0.28, kneeR: 0.2, shift: 3, nod: -0.05, armL: 0.6},
    'pet.p.lean':  {armR: 1.2, elbowR: 0.25, bend: -0.12, legL: -0.12, legR: 0.3, kneeL: 0.25, shift: -1, nod: -0.15, armL: -0.4}
  }, acts: {
    'pet.lead': {tags: ['walk', 'pet'], share: true, about: '🐕 walk holding the lead (hand low in front)', beats: [{pose: 'pet.p.lead', face: 'happy', ms: 400}]},
    'pet.tug': {tags: ['pet', 'pulled'], share: true, about: '🐕 the dog lunges: the lead snaps tight, the arm is yanked, lean + step, laugh', beats: [
      {pose: 'pet.p.lead', face: 'happy', ms: 120, ease: 'sineInOut'},
      {pose: 'pet.p.snap', face: 'shock', ms: 120, ease: 'cubicOut'},
      {pose: 'pet.p.yank', face: 'shock', ms: 260, tr: 90, ease: 'cubicOut', contact: true},
      {pose: 'pet.p.lean', face: 'joy', ms: 340, ease: 'sineInOut'},
      {pose: 'pet.p.lead', face: 'happy', ms: 300, ease: 'sineOut'}]}}});
}
addActs(); if (!window.Acting) document.addEventListener('DOMContentLoaded', addActs);

// ======================= 🐱 MotionCat (🎬 Motion chat, mo-48) — Hush, the sneaky cat who hid the box: 🐾 cat.stalk · 🙈 cat.hide · 💥 cat.pounce =======================
// ⭐ MotionCat.draw(g, x, feetY, s, o) → {head, layer: 'back' | 'front', shake}   (s = 1 → about 36 px tall sitting; faces RIGHT, o.dir −1 = left)
//      o = {t (s), act, ms, dir, coat: 'hush', mood: 'sneaky' | 'sulk'}  — no act = sits and peeks (head bobs up to look). The page draws its bush:
//      layer 'back' = the cat is IN the bush (draw the bush's front leaves AFTER her), 'front' = she is out in front (the page draws her AFTER its box / props); shake 0…1 = rustle the bush.
// ⭐ MotionCat.play(act, {t0, onContact}) · ACTS · total(act) · contactAt(act) · sample(act, ms) — x / y in a pose are offsets (px at s 1) from where the page puts her — x = FORWARD (the way she faces), − y = up
const CAT_COATS = {hush: {body: '#6F6A7E', belly: '#8D879C', line: '#3A3546', eye: '#C8F06A', nose: '#E58BA0', inner: '#B9A6C4'}};
// pose: x y (offset; − y = up) · crouch 0…1 belly to the ground · sit 0…1 · bt body tilt (+ = front down) · hx hy head offset · tail (+ up) · flick (tail tip) · wig butt wiggle 0…1
// ear (+ perk, − flat) · eye 1 open … 0 shut · wide 0…1 big pupils · paw front paw lifted 0…1 · reach 0…1 leap stretch (front legs forward, back legs back) · sq landing squash · arc 0→1 = a jump (lift = sin(arc·π)·hop) · hop px
// front 0/1 = she is out in front of the bush · shake bush rustle · sulk 0…1
const CP0 = {x: 0, y: 0, crouch: 0, sit: 1, bt: 0, hx: 0, hy: 0, tail: 0.6, flick: 0, wig: 0, ear: 0.4, eye: 1, wide: 0, paw: 0, reach: 0, sq: 0, arc: 0, hop: 0, front: 0, shake: 0, sulk: 0};
/* 🎬 acts — 📖 story first (Motion rules §139, law M26), 5 beats, ONE contact */
const CAT_ACTS = {
  // 📖 cat.hide — a HOT guess: "they're close!" — ears snap flat, eyes go wide, she DUCKS into the bush (contact), the leaves shiver, then just two eyes + an ear tip peek out
  'cat.hide': [{n: 'ready', ms: 120, p: {ear: 1, wide: 0.3}},
    {n: 'anticipation', ms: 200, e: 'out', p: {ear: -0.8, wide: 1, hy: -2, y: -2, tail: 1}},
    {n: 'contact', ms: 140, e: 'in', contact: true, p: {sit: 0.3, crouch: 1, hy: 14, hx: -3, ear: -1, wide: 1, tail: -0.6, shake: 1}},
    {n: 'follow', ms: 420, e: 'out', p: {sit: 0.3, crouch: 1, hy: 13, hx: -3, ear: -0.9, wide: 0.6, tail: -0.6, shake: 0.5}},
    {n: 'settle', ms: 500, e: 'io', p: {sit: 0.6, crouch: 0.7, hy: 3, hx: -2, ear: -0.4, eye: 0.8, wide: 0.5, tail: -0.6, flick: 1}}],
  // 📖 cat.stalk — a COLD guess: "phew, they're far" — she slips OUT of the bush belly-low, shoulders rolling, creeps out in front of the box toward Sniffy, freezes with one paw up (contact), tail flick, then slinks back in
  'cat.stalk': [{n: 'ready', ms: 160, p: {ear: 0.8, hy: -2}},
    {n: 'anticipation', ms: 360, e: 'io', p: {sit: 0, crouch: 0.9, x: 4, y: 14, bt: 0.12, hx: 3, hy: 4, tail: 0.1, ear: 0.6, eye: 0.55, front: 1}},
    {n: 'creep', ms: 620, e: 'lin', p: {sit: 0, crouch: 0.9, x: 30, y: 20, bt: 0.12, hx: 4, hy: 4, tail: 0.1, ear: 0.6, eye: 0.5, front: 1, walk: 1}},
    {n: 'contact', ms: 520, e: 'out', contact: true, p: {sit: 0, crouch: 0.75, x: 33, y: 20, bt: 0.08, hx: 5, hy: 1, tail: 0.5, flick: 1, ear: 1, eye: 1, wide: 0.7, paw: 1, front: 1}},
    {n: 'settle', ms: 560, e: 'io', p: {sit: 0.4, crouch: 0.3, x: 4, y: 4, tail: 0.6, ear: 0.4, front: 0}}],
  // 📖 cat.pounce — the box is FOUND: "NO, mine!" — eyes lock on the box, BUTT WIGGLE, LEAP out of the bush (contact = she lands ON the open box, squash), then sits on it and sulks
  'cat.pounce': [{n: 'ready', ms: 160, p: {ear: 1, wide: 0.8, hy: -3}},
    {n: 'anticipation', ms: 520, e: 'io', p: {sit: 0, crouch: 1, bt: 0.1, hx: 3, hy: 3, tail: 0.3, wig: 1, ear: 0.9, wide: 1, front: 0}},
    {n: 'leap', ms: 300, e: 'lin', p: {sit: 0, crouch: 0, reach: 1, x: 40, y: -17, arc: 1, hop: 22, bt: -0.15, tail: 0.1, ear: 0.4, wide: 1, front: 1}},
    {n: 'contact', ms: 200, e: 'out', contact: true, p: {sit: 0, crouch: 0.7, sq: 1, x: 42, y: -17, arc: 1, tail: 0.9, ear: 0.2, wide: 0.6, front: 1}},
    {n: 'settle', ms: 620, e: 'io', p: {sit: 1, x: 42, y: -17, arc: 1, tail: -0.5, ear: -0.8, eye: 0.15, sulk: 1, front: 1}}]};
CP0.walk = 0;
const CAT_HOLD = {'cat.pounce': true, 'cat.hide': false};
function catSample(act, ms) {
  const B = CAT_ACTS[act], o = Object.assign({}, CP0); if (!B) return Object.assign(o, {beat: 'idle'});
  let t = 0, prev = Object.assign({}, CP0);
  for (const b of B) { const next = Object.assign({}, CP0, b.p);
    if (ms < t + b.ms) { const u = (EASE[b.e] || EASE.io)(cl((ms - t) / b.ms, 0, 1)); for (const k in CP0) o[k] = lerp(prev[k], next[k], u); o.beat = b.n; o.hopNow = b.p.hop || 0; return o; }
    prev = next; t += b.ms; }
  Object.assign(o, CAT_HOLD[act] ? prev : CP0); o.beat = 'done'; return o;
}
const catTotal = act => (CAT_ACTS[act] || []).reduce((a, b) => a + b.ms, 0);
const catContactAt = act => { let t = 0; for (const b of CAT_ACTS[act] || []) { if (b.contact) return t; t += b.ms; } return -1; };
function catPlay(act, o) { o = o || {}; const t0 = o.t0 || 0, T = catTotal(act), cT = t0 + catContactAt(act) / 1000; let fired = false;
  return {act, t0, total: T, contactT: cT, at(t) { const ms = (t - t0) * 1000; if (!fired && t >= cT) { fired = true; try { if (o.onContact) o.onContact(this); } catch (e) {} }
    return {act, ms, beat: catSample(act, ms).beat, done: ms >= T && !CAT_HOLD[act], held: ms >= T && !!CAT_HOLD[act]}; }};
}
function catDraw(g, x, y, s, o) {
  o = o || {}; const C = CAT_COATS[o.coat] || CAT_COATS.hush, t = o.t || 0, dir = o.dir || 1;
  const P = o.act ? catSample(o.act, o.ms || 0) : Object.assign({}, CP0, o.mood === 'sulk' ? {ear: -0.8, eye: 0.15, sulk: 1, tail: -0.5} : {hy: -Math.max(0, Math.sin(t * 0.9)) * 6, ear: 0.4 + Math.max(0, Math.sin(t * 0.9)) * 0.5});
  const lift = P.arc > 0 && P.arc < 1 ? Math.sin(P.arc * Math.PI) * 22 : 0, wig = P.wig > 0.01 ? Math.sin(t * 26) * 2.2 * P.wig : 0;
  const sq = P.sq, sx = 1 + sq * 0.18 + P.reach * 0.12, sy = 1 - sq * 0.22;
  g.save(); g.translate(x + P.x * s * dir, y + P.y * s - lift * s); g.scale(dir * s * sx, s * sy); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = 2; g.strokeStyle = C.line;
  if (!lift) { g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.ellipse(0, 1, 18, 4, 0, 0, TAU); g.fill(); }
  const cr = P.crouch, sit = P.sit * (1 - P.reach), walk = P.walk ? t * 9 : 0;
  // body frame: hip (−10, hipY), shoulder (9, shY)
  const hipY = -10 + cr * 5 + sit * 4 - P.reach * 2, shY = -11 + cr * 6 + P.bt * 10 - sit * 7 - P.reach * 3, bA = Math.atan2(shY - hipY, 19);
  // tail: from the hip, an S that curls at the tip (flick twitches the tip)
  const ta = P.tail * 1.1 + 0.5 + wig * 0.04, fl = P.flick ? Math.sin(t * 14) * 0.5 * P.flick : 0;
  g.save(); g.translate(-13 + wig, hipY - 2); g.strokeStyle = C.line; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0);
  const tx1 = Math.cos(Math.PI + ta) * 12, ty1 = Math.sin(Math.PI + ta) * 12; g.quadraticCurveTo(tx1 * 0.6 + 2, ty1 * 0.6 + 3, tx1, ty1);
  const tx2 = tx1 + Math.cos(Math.PI + ta + 0.9 + fl) * 10, ty2 = ty1 + Math.sin(Math.PI + ta + 0.9 + fl) * 10; g.quadraticCurveTo(tx1 - 3, ty1 - 7, tx2, ty2); g.stroke();
  g.strokeStyle = C.body; g.lineWidth = 4.2; g.stroke(); g.restore();
  // legs (back from the hip, front from the shoulder) — walk = slinky creep, reach = stretched leap, paw = one front paw up
  g.fillStyle = C.body; const leg = (lx, top, len, rot) => { g.save(); g.translate(lx, top); g.rotate(rot); g.beginPath(); if (g.roundRect) g.roundRect(-2.6, 0, 5.2, Math.max(4, len), 2.6); else g.rect(-2.6, 0, 5.2, Math.max(4, len)); g.fill(); g.stroke(); g.restore(); };
  [-13, -7].forEach((lx, i) => { if (sit > 0.5) { g.beginPath(); g.ellipse(lx + 3 + wig, -4, 8, 5, 0, 0, TAU); g.fill(); g.stroke(); return; }
    const sw = walk ? Math.sin(walk + i * Math.PI) * 2.5 : 0; leg(lx + wig + sw, hipY + 3, -hipY - 3, P.reach * 0.9); });
  [6, 11].forEach((lx, i) => { const sw = walk ? Math.sin(walk + (i + 0.5) * Math.PI) * 2.5 : 0, up = i === 1 ? P.paw : 0;
    leg(lx + sw, shY + 3, -shY - 3 - up * 6, -P.reach * 1.1 - up * 0.9); });
  // body
  g.save(); g.translate(-1 + wig * 0.5, (hipY + shY) / 2 - 3); g.rotate(bA); g.fillStyle = C.body; g.beginPath(); g.ellipse(0, 0, 16 + P.reach * 3, 8.5 - cr * 1.2, 0, 0, TAU); g.fill(); g.stroke();
  g.fillStyle = C.belly; g.beginPath(); g.ellipse(2, 4, 9, 3, 0, 0, TAU); g.fill(); g.restore();
  // head
  const hx = 14 + P.hx + P.reach * 3, hy = shY - 11 + P.hy + sit * 1;
  g.save(); g.translate(hx, hy); g.fillStyle = C.body;
  const eA = P.ear, er = (sx0, flip) => { g.save(); g.translate(sx0, -6); g.rotate(flip * (0.25 - eA * 0.55)); g.beginPath(); g.moveTo(-4, 2); g.lineTo(0, -8 - eA * 2); g.lineTo(4, 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.inner; g.beginPath(); g.moveTo(-2, 1); g.lineTo(0, -5 - eA * 1.5); g.lineTo(2, 1); g.closePath(); g.fill(); g.fillStyle = C.body; g.restore(); };
  er(-5, -1); er(5, 1);
  g.beginPath(); g.ellipse(0, 0, 10.5, 8.5, 0, 0, TAU); g.fill(); g.stroke();
  // eyes: open = green with slit pupils (wide = round pupils), shut / sulk = lines
  const eo = P.eye;
  if (eo < 0.3 || P.sulk > 0.5) { g.strokeStyle = C.line; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-1, -1); g.lineTo(3, P.sulk > 0.5 ? 0.5 : -1); g.moveTo(6, P.sulk > 0.5 ? 0.5 : -1); g.lineTo(9.5, -1); g.stroke(); }
  else { const eh = 2.8 * eo; g.fillStyle = C.eye; g.beginPath(); g.ellipse(1.5, -1, 2.4, eh, 0, 0, TAU); g.ellipse(7.5, -1, 2.4, eh, 0, 0, TAU); g.fill();
    g.fillStyle = '#111'; const pw = 0.5 + P.wide * 1.3; g.beginPath(); g.ellipse(2.2, -1, pw, eh * 0.85, 0, 0, TAU); g.ellipse(8.2, -1, pw, eh * 0.85, 0, 0, TAU); g.fill(); }
  g.fillStyle = C.nose; g.beginPath(); g.moveTo(9, 2.5); g.lineTo(11, 2.5); g.lineTo(10, 3.8); g.closePath(); g.fill();
  g.strokeStyle = C.line; g.lineWidth = 0.9; g.beginPath(); g.moveTo(9, 4); g.lineTo(15, 3); g.moveTo(9, 4.5); g.lineTo(15, 5.5); g.stroke();   // whiskers
  if (P.sulk > 0.5) { g.lineWidth = 1.4; g.beginPath(); g.arc(7, 7.5, 2.2, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }   // a pout
  g.restore(); g.restore();
  const W = (px, py) => [x + (P.x + px) * s * dir, y + (P.y + py - lift) * s];
  return {head: W(hx, hy), layer: P.front > 0.5 ? 'front' : 'back', shake: P.shake, P};
}
window.MotionCat = {VERSION: 'mo-48', COATS: CAT_COATS, ACTS: CAT_ACTS, P0: CP0, sample: catSample, total: catTotal, contactAt: catContactAt, play: catPlay, draw: catDraw};

window.MotionDog = {VERSION: 'mo-48', COATS, ACTS, P0, sample, total, contactAt, beats, play, draw, trail, scent, ahead, lead, hand, addActs};
// 🐾 with CreatureKit on the page: say the dog is here (a CreatureKit family can draw through MotionDog.draw later — no kit edit)
if (window.Creatures && !Creatures.DOG) Creatures.DOG = window.MotionDog;
})();
