
/* ⛳ MotionNogshot (🎬 Motion chat, mo-53, 2026-12-12) — Nogshot's 🥏 disc + ⚽ soccer-golf acts for the 🧊 3D golfer (ThreeChibi avatar), 3D-native.
   Asked by ⛳ Golf (nog-r6p §4, Aowu 12:27 "nogshot go"). Own block, own file: MotionFarm stays the farm file (mo-51 / mo-52).
   ACTS  🥏 nogshot.disc (backhand) · nogshot.putt.disc (push putt) · ⚽ nogshot.kick (run-up) · nogshot.chip (scoop) · nogshot.pass (green tap)
   📖 Stories (Motion law M26: a story first, then the beats):
     🥏 disc — Sunday, the pie is eaten. The kid hugs the empty tin to the chest (still smells of apple), curls it back across the tummy like closing a gate,
        steps at Knot's chains, the hips swing round and — FLICK — the wrist lets it go flat. The arm keeps going and the kid spins round on the toes to watch it sail.
     🥧 putt.disc — inside the chalk circle Knot says "gentle now": the tin flat out in front like carrying a pie, a small knee dip, step and PUSH it straight
        at the chains, the arm stays out pointing, a lean to watch.
     ⚽ kick — Sports Day: the patched feed-sack ball sits on a tuft. Walk back while you pull (eyes on the ball), let go: two quick steps, the left foot plants
        beside the ball, the right leg whips through — THUMP — leg up high, arms out like Knot's scarecrow, hop down and watch it go.
     🪶 chip — over the creek: a short skip, plant close, the foot slides UNDER the ball — POP — the leg stops at the knee, lean back, hold and watch it float.
     🤝 pass — on the green, like passing to a teammate: small swing from the knee, the inside of the foot taps it — tock — the foot follows a little, watch it roll.
   FAIRNESS (Motion rule): the wind-up IS the drag. While aiming the pull scrubs the wind-up; on let-go the act goes on at once (0 ms wait) and the contact
   comes a fixed, short time later = MotionNogshot.contact(name, pull) seconds (disc 0.15 · putt 0.06 · kick 0.30–0.38 · chip 0.26 · pass 0.06).
   USE  (loads after ThreeChibi; needs its 🎬 mo-51 hook CH.addAct)
     • timed (bots, replays, cut-scenes): CH.act(A, 'nogshot.kick', null, onContact) — like any act; contact = CH.ACT_AT[name].
     • live with the drag (the field):  const r = MotionNogshot.pose(CH, A, 'nogshot.disc', {pull, sec, dt, t, yaw, spot, dir})
         pull = 0…1 while aiming (sec = null) · sec = seconds since let go (then pull = the pull at let go) · yaw = root yaw facing the target ·
         spot = ball/tee {x, z} (kick/chip/pass: the root runs up to it from behind; omit to keep the root where it is) · dir = {x, z} unit toward the target.
         returns {at, contact (true once sec ≥ at), len, done, hand: 'handR'|null}.
     • MotionNogshot.hold(A, obj, name) puts the tin (obj) in the right palm, flat, rolled with the wrist (call after pose).
   Joint signs (3D rig): hip [1] + = turn right (legs too) · body [1] = upper body turn · armR [0] − = forward/up, [2] + = out · armL [2] − = out ·
   elbow [0] − = bend · legs [0] − = forward, [2] R + / L − = out · knees [0] + = bend · head [0] + = look down, [1] + = look right. */
(function () {
'use strict';
const LLof = L => (w, list) => { if(w > 0) for(const [n, i, v] of list) L(n, i, v, w); };
const cl = (x, a, b) => x < a ? a : x > b ? b : x;
const SS = (a, b, x) => { const k = cl((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
const amp = A => A && A.nsAmp != null ? A.nsAmp : 1;
/* each act: len · at (timed contact) · w = [w0, w1] the wind-up the pull scrubs (w1 = let go) · run (kick/chip: root run-up {d0, d1} metres behind the plant spot) */
const ACTS = {
  /* 🥏 backhand: ① stance, tin at the chest (0–0.08) → ② reach back across the body (0.08–0.30, = the pull) → ③ step + hip turn (→ 0.39) → ④ SNAP (→ 0.45, contact) → ⑤ follow-through spin (→ 0.70) · settle */
  'nogshot.disc': {len: 1.0, at: 0.45, w: [0.08, 0.30], ease: 26, face: [[0.0, 'focused'], [0.45, 'joy'], [0.8, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L), m = amp(A);
    const st = bw(u, 0, 0.08, 0.36, 0.44), rc = SS(0.08, 0.3, u) * (1 - SS(0.33, 0.43, u)) * m, step = bw(u, 0.3, 0.39, 0.5, 0.75), sn = bw(u, 0.39, 0.45, 0.5, 0.62), fo = bw(u, 0.46, 0.66, 0.78, 1.0);
    LL(st, [['hip', 1, -1.1], ['kneeL', 0, 0.22], ['kneeR', 0, 0.22], ['legL', 2, -0.12], ['legR', 2, 0.12], ['head', 1, 0.95], ['head', 0, 0.05],
      ['armR', 0, -0.75], ['armR', 2, -0.1], ['elbowR', 0, -1.0], ['armL', 0, -0.35], ['armL', 2, -0.35], ['elbowL', 0, -0.5]]);   /* side-on, right shoulder to the chains, tin hugged */
    LL(rc, [['body', 1, -1.1], ['chest', 1, -0.6], ['armR', 0, -1.25], ['armR', 2, -0.55], ['elbowR', 0, -0.12], ['wristR', 0, 0.4], ['head', 1, 1.35],
      ['kneeL', 0, 0.42], ['legL', 0, 0.12], ['armL', 2, -0.7], ['armL', 0, 0.2]]);   /* coil: the tin goes back past the left hip, eyes stay on the target */
    LL(step, [['legR', 2, 0.42], ['kneeR', 0, 0.35], ['hip', 1, -0.75], ['kneeL', 0, 0.15]]);   /* step at the chains */
    LL(sn, [['hip', 1, -0.25], ['body', 1, 0.25], ['chest', 1, 0.15], ['armR', 0, -1.5], ['armR', 2, 0.45], ['elbowR', 0, -0.05], ['wristR', 0, -0.35], ['head', 1, 0.35], ['armL', 2, -0.9]]);   /* FLICK */
    LL(fo, [['hip', 1, 0.55], ['body', 1, 0.45], ['chest', 1, 0.2], ['armR', 0, -1.15], ['armR', 2, 1.3], ['elbowR', 0, -0.2], ['head', 1, -0.6], ['head', 0, -0.12],
      ['armL', 0, -0.2], ['armL', 2, -0.55], ['legL', 0, -0.2], ['kneeL', 0, 0.3]]);   /* spin round on the toes, watch it sail */
    o.air = (o.air || 0) + 0.03 * bw(u, 0.5, 0.62, 0.68, 0.8); }},
  /* 🥧 push putt: ① stand, tin flat in front (0–0.06) → ② small knee dip + draw the tin in (0.06–0.22, = the pull) → ③ PUSH (→ 0.28, contact) → ④ watch, arm still out (→ 0.55) · settle */
  'nogshot.putt.disc': {len: 0.85, at: 0.28, w: [0.06, 0.22], ease: 22, face: [[0.0, 'focused'], [0.3, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L), m = amp(A);
    const st = bw(u, 0, 0.06, 0.6, 0.82), dip = SS(0.06, 0.22, u) * (1 - SS(0.22, 0.3, u)) * m, pu = bw(u, 0.22, 0.28, 0.5, 0.8);
    LL(st, [['armR', 0, -0.9], ['armR', 2, 0.05], ['elbowR', 0, -0.9], ['wristR', 0, 0.2], ['legL', 0, -0.25], ['legR', 0, 0.2], ['kneeL', 0, 0.2], ['kneeR', 0, 0.15], ['armL', 2, -0.3]]);
    LL(dip, [['kneeL', 0, 0.55], ['kneeR', 0, 0.5], ['legL', 0, -0.4], ['legR', 0, 0.05], ['ankleL', 0, -0.2], ['ankleR', 0, -0.2], ['elbowR', 0, -1.45], ['armR', 0, -0.7], ['chest', 0, 0.12], ['head', 0, 0.12]]);
    LL(pu, [['armR', 0, -1.45], ['elbowR', 0, -0.05], ['wristR', 0, -0.15], ['chest', 0, 0.2], ['legL', 0, -0.5], ['kneeL', 0, 0.3], ['legR', 0, 0.3], ['head', 0, -0.05], ['armL', 2, -0.55]]); }},
  /* ⚽ kick: ① walk back with the pull (0–0.2) → let go: two quick steps (0.2–0.40) → ② plant left (→ 0.48, right leg cocked) → ③ STRIKE (→ 0.54, contact) → ④ leg high (→ 0.74) → ⑤ land + watch (→ 0.95) */
  'nogshot.kick': {len: 1.15, at: 0.53, w: [0, 0.2], run: [0.2, 0.45], ease: 30, face: [[0.0, 'focused'], [0.54, 'joy'], [0.95, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L), m = amp(A);
    const ready = bw(u, 0, 0.1, 0.22, 0.3), run = bw(u, 0.2, 0.24, 0.4, 0.46), pl = bw(u, 0.36, 0.44, 0.47, 0.52), sk = bw(u, 0.46, 0.51, 0.57, 0.68), hi = bw(u, 0.52, 0.62, 0.74, 0.9), ld = bw(u, 0.76, 0.9, 1.0, 1.15);
    LL(ready, [['chest', 0, 0.18], ['head', 0, 0.25], ['kneeL', 0, 0.25], ['kneeR', 0, 0.3], ['legR', 0, 0.25], ['armL', 2, -0.3], ['armR', 2, 0.3]]);   /* eyes on the ball */
    if(run > 0){ const ph = cl((u - 0.2) / 0.2, 0, 1) * Math.PI * 2, s = Math.sin(ph);   /* two steps: right, then left lands at the plant */
      LL(run, [['legR', 0, -0.75 * s], ['legL', 0, 0.75 * s], ['kneeR', 0, 0.35 + 0.55 * Math.max(0, -s)], ['kneeL', 0, 0.35 + 0.55 * Math.max(0, s)],
        ['armR', 0, 0.6 * s], ['armL', 0, -0.6 * s], ['elbowR', 0, -1.1], ['elbowL', 0, -1.1], ['chest', 0, 0.25], ['head', 0, 0.2]]); }
    LL(pl, [['legL', 0, -0.25], ['kneeL', 0, 0.4], ['legR', 0, 0.85 * (0.6 + 0.4 * m)], ['kneeR', 0, 1.45], ['chest', 0, 0.05], ['armL', 0, -0.4], ['armL', 2, -0.9], ['armR', 2, 0.7], ['armR', 0, 0.4], ['head', 0, 0.35]]);
    LL(sk, [['legR', 0, -1.05], ['kneeR', 0, 0.1], ['ankleR', 0, 0.3], ['chest', 0, -0.1], ['legL', 0, -0.1], ['kneeL', 0, 0.3]]);   /* THUMP */
    LL(hi, [['legR', 0, -1.65], ['kneeR', 0, 0.05], ['chest', 0, -0.25], ['body', 0, -0.08], ['armL', 2, -1.25], ['armL', 0, 0], ['armR', 2, 1.15], ['armR', 0, 0.1], ['elbowL', 0, -0.2], ['elbowR', 0, -0.2],
      ['head', 0, -0.05], ['kneeL', 0, 0.15]]);   /* scarecrow arms */
    LL(ld, [['legR', 0, -0.2], ['kneeR', 0, 0.35], ['kneeL', 0, 0.3], ['chest', 0, 0.02], ['armL', 2, -0.4], ['armR', 2, 0.4], ['head', 0, -0.12]]);
    o.air = (o.air || 0) + 0.06 * bw(u, 0.56, 0.66, 0.72, 0.84); }},
  /* 🪶 chip: ① step back with the pull (0–0.15) → short skip (→ 0.29) → ② plant close (→ 0.36) → ③ SCOOP under the ball (→ 0.42, contact) → ④ hold at the knee, lean back, watch it float (→ 0.65) */
  'nogshot.chip': {len: 0.9, at: 0.42, w: [0, 0.15], run: [0.15, 0.36], ease: 24, face: [[0.0, 'focused'], [0.43, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L), m = amp(A);
    const ready = bw(u, 0, 0.08, 0.16, 0.22), run = bw(u, 0.15, 0.18, 0.3, 0.35), pl = bw(u, 0.27, 0.34, 0.37, 0.42), sc = bw(u, 0.36, 0.41, 0.65, 0.85);
    LL(ready, [['chest', 0, 0.15], ['head', 0, 0.25], ['kneeL', 0, 0.2], ['kneeR', 0, 0.25], ['legR', 0, 0.2]]);
    if(run > 0){ const s = Math.sin(cl((u - 0.15) / 0.15, 0, 1) * Math.PI); LL(run, [['legR', 0, -0.5 * s], ['legL', 0, 0.3 * s], ['kneeR', 0, 0.5], ['kneeL', 0, 0.4], ['armL', 2, -0.4], ['armR', 2, 0.35]]); }
    LL(pl, [['legL', 0, -0.15], ['kneeL', 0, 0.45], ['legR', 0, 0.6 * (0.6 + 0.4 * m)], ['kneeR', 0, 1.0], ['ankleR', 0, 0.35], ['armL', 2, -0.7], ['armR', 2, 0.55], ['head', 0, 0.35]]);
    LL(sc, [['legR', 0, -0.8], ['kneeR', 0, 0.35], ['ankleR', 0, -0.35], ['chest', 0, -0.14], ['body', 0, -0.04], ['kneeL', 0, 0.35], ['armL', 2, -0.95], ['armR', 2, 0.85], ['armL', 0, -0.3], ['armR', 0, -0.3], ['head', 0, -0.1]]); }},
  /* 🤝 pass: ① stand over it (0–0.06) → ② small swing back from the knee (0.06–0.20, = the pull) → ③ inside-foot TAP (→ 0.26, contact) → ④ foot follows a little, watch it roll (→ 0.5) */
  'nogshot.pass': {len: 0.75, at: 0.26, w: [0.06, 0.2], ease: 22, face: [[0.0, 'focused'], [0.3, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L), m = amp(A);
    const st = bw(u, 0, 0.06, 0.5, 0.72), bk = SS(0.06, 0.2, u) * (1 - SS(0.2, 0.26, u)) * m, tp = bw(u, 0.2, 0.26, 0.4, 0.62);
    LL(st, [['chest', 0, 0.2], ['head', 0, 0.35], ['kneeL', 0, 0.3], ['legL', 0, -0.05], ['legR', 2, 0.25], ['hip', 1, 0.15], ['armL', 2, -0.35], ['armR', 2, 0.35]]);
    LL(bk, [['legR', 0, 0.45], ['kneeR', 0, 0.55], ['legR', 1, 0.6], ['legR', 2, 0.35]]);   /* foot turned out: the inside of the foot faces the ball */
    LL(tp, [['legR', 0, -0.4], ['kneeR', 0, 0.15], ['legR', 1, 0.6], ['legR', 2, 0.18], ['chest', 0, 0.1], ['head', 0, 0.1]]); }}};
const RUNS = {'nogshot.kick': {d0: 0.55, d1: 1.9, plant: 0.32, side: 0.16}, 'nogshot.chip': {d0: 0.4, d1: 0.95, plant: 0.26, side: 0.15}, 'nogshot.pass': {d0: 0.3, d1: 0.3, plant: 0.3, side: 0.2}};
/* contact seconds after let go */
function contact(name){ const d = ACTS[name]; return d ? +(d.at - d.w[1]).toFixed(3) : 0; }
function storyT(name, pull, sec){ const d = ACTS[name]; return sec == null ? d.w[0] + cl(pull || 0, 0, 1) * (d.w[1] - d.w[0]) : Math.min(d.len, d.w[1] + Math.max(0, sec)); }
/* live pose: pull scrubs the wind-up, sec runs the rest. The run-up (kick / chip / pass) puts the root behind the spot: d = lerp(d0, d1, pull) while aiming → plant at let-go + run */
function pose(CH, A, name, o){ const d = ACTS[name]; if(!d || !CH || !A) return null; o = o || {};
  const aiming = o.sec == null, pull = cl(o.pull == null ? 1 : o.pull, 0, 1);
  if(aiming) A.nsPull = pull; A.nsAmp = Math.max(0.35, aiming ? pull : A.nsPull != null ? A.nsPull : pull);
  const t = storyT(name, aiming ? pull : A.nsAmp, o.sec), dt = o.dt != null ? o.dt : 1 / 60;
  if(o.yaw != null) A.root.rotation.y = o.yaw;
  const R = RUNS[name]; if(R && o.spot && o.dir){ const s = A.root.scale.y || 1, D = (R.d0 + (R.d1 - R.d0) * (aiming ? pull : A.nsAmp)) * s, P = R.plant * s;
    let back = D; if(d.run){ const k = SS(d.run[0], d.run[1], t); back = D + (P - D) * k; } else back = P;
    const sx = o.dir.z, sz = -o.dir.x;   /* left of the line (right foot strikes from the left side of the ball) */
    A.root.position.x = o.spot.x - o.dir.x * back + sx * R.side * s; A.root.position.z = o.spot.z - o.dir.z * back + sz * R.side * s; }
  const c = A.carry; if(typeof c === 'number') A.carry = null;   /* the golf field keeps a number in A.carry */
  try { CH.poseAvatar(A, name, t, dt); } finally { if(typeof c === 'number') A.carry = c; }
  const tw = o.clear === false ? 0 : clear(A, Object.assign({dir: name === 'nogshot.disc' ? -1 : 0}, o.clear || {}));   /* 🌀 arm never inside the body */
  if(d.face && A.F && CH.setFace){ let f = null; for(const [ft, m] of d.face) if(t >= ft) f = m; if(f && A.nsFace !== f){ A.nsFace = f; try { CH.setFace(A.F, f); } catch(e){} } }
  const at = contact(name); return {t, at, contact: !aiming && o.sec >= at, len: d.len - d.w[1], done: !aiming && t >= d.len, hand: name.indexOf('disc') >= 0 ? 'handR' : null, twist: tw}; }
/* 🌀 twist-to-clear (Aowu 2026-12-12 13:11 "more body twist than normal so the hand / arm doesn't go into the body"): after the pose, if the forearm
   of an arm comes inside ThreeChibi's torso capsule (hip → neck, r 0.17 + the arm's thickness), turn the body (upper body only, feet stay) a little more until it clears — in the act's own turn direction first.
   clear(A, {arms: ['R'], r: {torso: 0.17, elbow: 0.012, arm: 0.035}, max: 0.7, dir}) → the extra turn used (rad). Works on any ThreeChibi avatar, any pose (the golf swing too). */
let _p, _a, _b, _q;
/* the torso = ThreeChibi's capsule hip → neck, radius RT (0.17 m × scale, like its own bodyGap) · the forearm is sampled (elbow · mid · wrist · hand)
   gap (m) = the closest sample's distance outside the torso minus the arm's own thickness · < 0 = the arm is inside the body */
function segD(p, a, b){ _q.subVectors(b, a); const t = Math.max(0, Math.min(1, _q.dot(_p.clone().sub(a)) / (_q.lengthSq() || 1))); return p.distanceTo(_q.multiplyScalar(t).add(a)); }
function gap(A, S, R){ const J = A.J, k = A.root.scale.y || 1; A.root.updateMatrixWorld(true); J.hip.getWorldPosition(_a); J.neck.getWorldPosition(_b);
  const e = J['elbow' + S].getWorldPosition(new _p.constructor()), w = (J['hand' + S] || J['wrist' + S]).getWorldPosition(new _p.constructor()); let g = 9;
  for(const [t, m] of [[0, R.elbow], [0.33, R.arm], [0.66, R.arm], [1, R.arm]]){ _p.lerpVectors(e, w, t); g = Math.min(g, segD(_p, _a, _b) - (R.torso + m) * k); }
  return g; }
function clear(A, o){ if(!A || !A.J || !A.J.body || !A.J.hip || !A.J.neck) return 0; o = o || {}; const T3 = A.root.position.constructor; if(!_p){ _p = new T3(); _a = new T3(); _b = new T3(); _q = new T3(); }
  const R = Object.assign({torso: 0.17, elbow: 0.012, arm: 0.035}, o.r), max = o.max != null ? o.max : 1.0, arms = o.arms || ['R'], B = A.J.body.rotation, h0 = new T3(), h = new T3();
  let used = 0; for(const S of arms){ if(gap(A, S, R) >= 0) continue; const U = A.J['arm' + S].rotation; A.J['hand' + S].getWorldPosition(h0);
    /* twisting alone can't help (the arm turns with the body): open the arm out of the body (shoulder z) and give the SAME angle to the upper-body twist, so the hand still points about the same way */
    let best = null; for(let k = 1; k * 0.06 <= max && !best; k++){ const d = k * 0.06;
      for(const sa of [-1, 1]) for(const sb of (o.dir ? [o.dir] : [-1, 1])){ U.z += sa * d; B.y += sb * d; const g = gap(A, S, R); A.J['hand' + S].getWorldPosition(h); const mv = h.distanceTo(h0); U.z -= sa * d; B.y -= sb * d;
        if(g >= 0 && (!best || mv < best.mv)) best = {sa, sb, d, mv}; } }
    if(best){ U.z += best.sa * best.d; B.y += best.sb * best.d; used += best.sb * best.d; } }
  A.root.updateMatrixWorld(true); return used; }
/* 🥏 the tin in the right palm: flat, rolled a little with the forearm */
let _v;
function hold(A, obj, name){ if(!A || !obj || !A.J.handR) return; const T3 = obj.position.constructor; _v = _v || new T3(); A.root.updateMatrixWorld(true);
  A.J.handR.getWorldPosition(_v); if(obj.parent && obj.parent !== A.root.parent){ obj.parent.updateMatrixWorld(true); obj.parent.worldToLocal(_v); }
  obj.position.copy(_v); obj.position.y += 0.012 * (A.root.scale.y || 1); const roll = A.J.wristR ? A.J.wristR.rotation.x * 0.3 : 0;
  obj.rotation.set(0.12 + roll, A.root.rotation.y, 0); }
function add(CH){ if(!CH || !CH.addAct || CH.__mn) return CH; CH.__mn = 1; for(const k in ACTS) CH.addAct(k, ACTS[k]); return CH; }
const TC = window.ThreeChibi;
if(TC && TC.make && !TC.make.__mn){ const mk = TC.make; TC.make = function(K){ return add(mk.apply(this, arguments)); }; TC.make.__mn = 1; Object.assign(TC.make, {__mf: mk.__mf}); }
window.MotionNogshot = {VERSION: 'mo-53', ACTS, RUNS, add, pose, hold, clear, gapOf: (A, S, o) => { const T3 = A.root.position.constructor; if(!_p){ _p = new T3(); _a = new T3(); _b = new T3(); _q = new T3(); } return gap(A, S || 'R', Object.assign({torso: 0.17, elbow: 0.012, arm: 0.035}, o)); }, contact, storyT, names: Object.keys(ACTS)};
})();
