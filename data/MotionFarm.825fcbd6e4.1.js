
/* 🌱 MotionFarm (🎬 Motion chat, mo-51, 2026-12-12) — the farm + fishing acts for the 🧊 3D hero (ThreeChibi avatar), born 3D-native (no 2D flat map).
   Avateer is a no-fight farm journey now (av-farm2 list, Aowu 2026-12-11): the garden and the pond play these instead of the one 'use' bump.
   W1 (this file, mo-51): 🌱 farm.sow · 💧 farm.water · 🧺 farm.pick · ⛏️ farm.hoe · 🎣 fish.cast · fish.wait · fish.strike · fish.reel · fish.show  (Aowu 12:29 "ok" on water + cast)
   W2 (mo-52): 🔨 craft.hammer · 🍲 craft.stir · 🧺 carry.basket (+ MotionFarm.carryBasket) · 🫁 motion.breatheWith (+ MotionFarm.breath clock, A.breathLv) · 🥱 motion.yawn  (Aowu 2026-12-12 13:01 "ok")
   USE   loads after ThreeChibi: every CH = ThreeChibi.make(K) gets the acts by itself (MotionFarm wraps make; old CHs: MotionFarm.add(CH)).
         CH.act(A, 'farm.water', null, onContact) — contact = CH.ACT_AT[name] (pass it, or null, as `at`) · the act sets its story face, then the mood comes back.
   🧍 mo-56 (2026-12-19): on the 🧊 Tripo bodies (A.tri, 3d-av1) the chibi numbers put the hands on the face (small head, long arms) → TV(A, chibi, tripo) numbers in
   farm.pick · farm.hoe · craft.hammer · fish.cast · fish.strike · fish.reel · fish.show · motion.yawn, and those acts pass {fit: false} so ThreeChibi's 3d-av1b hand fit leaves the tool hands alone.
   The chibi (no A.tri) gets the old numbers, except mo-56b motion.breatheWith (back knee 0.9 + toe −0.6: the back toe no longer sinks 4 cm into the floor, all bodies; 🕵️ Pose Check PC-FOOT). CI tests/motionfarm-tripo.test.mjs.
   Needs the 🎬 mo-51 hook in ThreeChibi (CH.addAct). Joint signs (3D rig): armR/armL [0] − = forward / up · [2] armR + / armL − = out to the side · elbow [0] − = bend ·
   chest [0] + = lean forward · [1] = turn · head [0] + = look down · legs [0] − = forward · knees [0] + = bend. Each act = 3–5 beats, ONE contact (law M26 story cards: Motion rules §141). */
(function () {
'use strict';
/* LL(w, [[joint, axis, value] …]) — ease a list of joints toward values by weight w */
const LLof = L => (w, list) => { if(w > 0) for(const [n, i, v] of list) L(n, i, v, w); };
/* 🧍 mo-56 Tripo bodies (3DKit 3d-av1): small head + long arms → the chibi numbers lift the hands to the face. TV(A, chibi, tripo) picks the Tripo number. */
const TV = (A, c, t) => A && A.tri ? t : c;
const ACTS = {
  /* 🌱 farm.sow — story: a pinch of Grandma's seeds from the little cloth bag in the left hand. Squat down by the hole, the right hand dips into the bag,
     reaches to the soil and lets the seed go (contact = the seed drops), pats the soil flat twice, stands up. 1.8 s. */
  'farm.sow': {len: 1.8, at: 0.78, ease: 12, face: [[0.05, 'happy'], [0.78, 'joy'], [1.5, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const sq = bw(u, 0.05, 0.32, 1.45, 1.75), dip = bw(u, 0.2, 0.36, 0.42, 0.55), put = bw(u, 0.5, 0.7, 0.86, 1.0), pat = bw(u, 0.95, 1.05, 1.35, 1.48);
    LL(sq, [['legL', 0, -0.7], ['legR', 0, -0.45], ['kneeL', 0, 1.35], ['kneeR', 0, 1.2], ['ankleL', 0, -0.62], ['ankleR', 0, -0.55], ['body', 0, 0.2], ['chest', 0, 0.22],
      ['head', 0, 0.2], ['armL', 0, -0.6], ['armL', 2, -0.15], ['elbowL', 0, -1.3]]);   /* bag held at the chest */
    LL(dip, [['armR', 0, -0.75], ['armR', 2, -0.12], ['elbowR', 0, -1.4], ['wristR', 0, 0.3]]);
    LL(put, [['armR', 0, -1.05], ['armR', 2, 0.1], ['elbowR', 0, -0.15], ['wristR', 0, 0.45], ['head', 0, 0.35], ['chest', 0, 0.32]]);
    if(pat > 0){ const b = Math.abs(Math.sin((u - 0.98) * Math.PI / 0.2)); LL(pat, [['armR', 0, -1.0 + 0.18 * b], ['armR', 2, 0.1], ['elbowR', 0, -0.25 - 0.15 * b], ['wristR', 0, 0.55 - 0.3 * b], ['head', 0, 0.32]]); } }},
  /* 🧺 farm.pick — story: a ripe one. Lean in, both hands close round it, a little TWIST and tug (contact = it snaps off the stalk), bring it to the chest,
     a proud little lift and a look at it. Chili / corn / melon all read with the same two-hand pick (the melon is just bigger in the hands). 1.6 s. */
  'farm.pick': {fit: false, len: 1.6, at: 0.62, ease: 14, face: [[0.05, 'happy'], [0.35, 'happy'], [0.62, 'joy'], [1.4, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const reach = bw(u, 0.05, 0.3, 0.5, 0.66), tug = bw(u, 0.44, 0.55, 0.62, 0.72), hug = bw(u, 0.62, 0.82, 1.3, 1.55), tw = Math.sin((u - 0.3) * 30) * bw(u, 0.3, 0.36, 0.5, 0.56);
    LL(reach, [['armR', 0, -1.0], ['armR', 2, -0.15], ['elbowR', 0, -0.35], ['armL', 0, -1.0], ['armL', 2, 0.15], ['elbowL', 0, -0.35], ['chest', 0, 0.35], ['body', 0, 0.12],
      ['head', 0, 0.3], ['kneeL', 0, 0.35], ['kneeR', 0, 0.35], ['legL', 0, -0.15]]);
    if(tw){ o.wristR[0] += tw * 0.3; o.wristL[0] -= tw * 0.3; o.chest[1] += tw * 0.05; }
    LL(tug, [['chest', 0, 0.02], ['body', 0, -0.06], ['armR', 0, -0.8], ['armL', 0, -0.8], ['elbowR', 0, -0.9], ['elbowL', 0, -0.9]]);
    LL(hug, [['armR', 0, -0.55], ['armR', 2, -0.28], ['elbowR', 0, TV(A, -1.55, -1.15)], ['armL', 0, -0.55], ['armL', 2, 0.28], ['elbowL', 0, TV(A, -1.55, -1.15)], ['chest', 0, -0.06], ['head', 0, 0.25]]);
    if(u > 0.9 && u < 1.25) o.body[0] -= 0.04 * Math.sin((u - 0.9) / 0.35 * Math.PI); }},
  /* ⛏️ farm.hoe — story: Grandma's short hoe (job 1, the raised bed). Both hands on the handle, lift it up over the right shoulder, weight back,
     CHOP down in front (contact = the blade bites the soil), pull the clod back toward the feet, ready for the next one. 1.5 s. */
  'farm.hoe': {fit: false, len: 1.5, at: 0.7, ease: 18, face: [[0.05, 'happy'], [0.4, 'happy'], [0.7, 'joy'], [1.25, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const up = bw(u, 0.08, 0.5, 0.56, 0.66), chop = bw(u, 0.58, 0.7, 0.82, 0.95), pull = bw(u, 0.85, 1.05, 1.25, 1.45);
    LL(up, [['armR', 0, TV(A, -2.75, -2.55)], ['armR', 2, TV(A, 0.35, 0.95)], ['elbowR', 0, TV(A, -0.7, -0.9)], ['armL', 0, TV(A, -2.6, -1.2)], ['armL', 2, TV(A, 0.05, 0.4)], ['elbowL', 0, TV(A, -0.8, -1.7)], ['wristR', 0, -0.4],
      ['chest', 0, -0.14], ['chest', 1, 0.22], ['legL', 0, -0.25], ['kneeL', 0, 0.15], ['kneeR', 0, 0.2]]);
    LL(chop, [['armR', 0, -1.0], ['armR', 2, 0.05], ['elbowR', 0, -0.2], ['armL', 0, -0.95], ['armL', 2, 0.15], ['elbowL', 0, -0.35], ['wristR', 0, 0.4],
      ['chest', 0, 0.42], ['body', 0, 0.12], ['head', 0, 0.28], ['legL', 0, -0.4], ['kneeL', 0, 0.45], ['kneeR', 0, 0.4]]);
    LL(pull, [['armR', 0, -0.6], ['elbowR', 0, -0.75], ['armL', 0, -0.55], ['armL', 2, 0.15], ['elbowL', 0, -0.85], ['chest', 0, 0.22], ['head', 0, 0.22], ['kneeL', 0, 0.25], ['kneeR', 0, 0.25]]);
    if(chop > 0.3) o.body[0] += 0.05 * Math.sin(Math.min(1, (u - 0.68) / 0.2) * Math.PI); }},
  /* 💧 farm.water — story: Grandma's tin can is heavy and full. The kid lifts it with a little lean back, TIPS it over the hole (contact = the first drops),
     pours slowly and sweeps the stream along the row, knees soft, eyes on the soil; then tips it back up and lets it hang. 2.0 s (the game pours 1.6 s from the call). */
  'farm.water': {len: 2.0, at: 0.32, ease: 12, face: [[0.05, 'happy'], [0.4, 'joy'], [1.7, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const lift = bw(u, 0.04, 0.2, 0.24, 0.36), pour = bw(u, 0.24, 0.4, 1.58, 1.8), back = bw(u, 1.6, 1.72, 1.78, 1.98), sw = Math.sin((u - 0.4) * 4.2) * pour;
    LL(lift, [['armR', 0, -0.55], ['armR', 2, 0.18], ['elbowR', 0, -1.0], ['chest', 0, -0.06], ['armL', 2, -0.3], ['elbowL', 0, -0.4]]);
    LL(pour, [['armR', 0, -1.0], ['armR', 2, 0.12], ['elbowR', 0, -0.3], ['wristR', 0, 0.35], ['chest', 0, 0.16], ['head', 0, 0.22], ['neck', 0, 0.06],
      ['armL', 0, -0.25], ['armL', 2, -0.38], ['elbowL', 0, -0.55], ['kneeL', 0, 0.16], ['kneeR', 0, 0.16], ['legL', 0, -0.1], ['legR', 0, 0.06]]);
    if(pour > 0){ o.chest[1] += sw * 0.14; o.armR[2] += sw * 0.1; o.head[1] += sw * 0.1; }
    LL(back, [['armR', 0, -0.45], ['elbowR', 0, -0.7], ['chest', 0, 0.02], ['head', 0, 0.05]]); }},
  /* 🎣 fish.cast — story: both hands on Grandpa's bamboo rod. Wind it up and back over the right shoulder, weight on the back foot (anticipation),
     a step and a WHIP forward (contact = the float leaves the tip), the arms follow through low, then settle into holding the rod out over the water. 1.4 s. */
  'fish.cast': {fit: false, len: 1.4, at: 0.55, ease: 20, face: [[0.05, 'happy'], [0.35, 'happy'], [0.55, 'joy'], [1.2, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const wind = bw(u, 0.06, 0.4, 0.46, 0.56), cast = bw(u, 0.46, 0.56, 0.66, 0.86), hold = bw(u, 0.66, 1.0, 1.3, 1.4);
    LL(wind, [['armR', 0, TV(A, -2.55, -2.45)], ['armR', 2, TV(A, 0.32, 0.95)], ['elbowR', 0, TV(A, -1.35, -1.0)], ['wristR', 0, -0.3], ['armL', 0, TV(A, -2.15, -1.2)], ['armL', 2, TV(A, 0.12, 0.4)], ['elbowL', 0, TV(A, -1.5, -1.7)],
      ['chest', 0, -0.12], ['chest', 1, 0.32], ['head', 1, -0.18], ['legR', 0, 0.2], ['kneeR', 0, 0.22], ['legL', 0, -0.12], ['hip', 1, 0.1]]);
    LL(cast, [['armR', 0, -1.25], ['armR', 2, 0.1], ['elbowR', 0, -0.25], ['wristR', 0, 0.3], ['armL', 0, -1.1], ['armL', 2, 0.25], ['elbowL', 0, -0.45],
      ['chest', 0, 0.2], ['chest', 1, -0.12], ['head', 0, 0.06], ['legL', 0, -0.38], ['kneeL', 0, 0.32], ['legR', 0, 0.18]]);
    LL(hold, [['armR', 0, -0.85], ['armR', 2, 0.12], ['elbowR', 0, -0.75], ['armL', 0, -0.75], ['armL', 2, 0.22], ['elbowL', 0, -0.9], ['chest', 0, 0.08], ['kneeL', 0, 0.08]]);
    if(cast > 0.2) o.body[0] += 0.05 * Math.sin(Math.min(1, (u - 0.5) / 0.3) * Math.PI); }},
  /* fish.* chain: cast → wait (loops) → strike → reel → show. They all start from the cast's HOLD (rod out over the water, both hands), so the game can chain them. */
  /* ⏳ fish.wait — story: still and patient, eyes on the float. A slow breath, the rod tip bobs a hair, a tiny head tilt (contact = a peek: "was that a nibble?"). 2.4 s, loop it. */
  'fish.wait': {len: 2.4, at: 1.6, ease: 8, face: [[0.05, 'happy'], [1.4, 'happy'], [1.9, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0, 0.15, 2.25, 2.4), br = Math.sin(u / 2.4 * Math.PI * 2), peek = bw(u, 1.35, 1.55, 1.75, 1.95);
    LL(on, [['armR', 0, -0.85 + br * 0.04], ['armR', 2, 0.12], ['elbowR', 0, -0.75], ['armL', 0, -0.75 + br * 0.04], ['armL', 2, 0.22], ['elbowL', 0, -0.9],
      ['chest', 0, 0.08 - br * 0.02], ['head', 0, 0.1], ['kneeL', 0, 0.08]]);
    LL(peek, [['head', 0, 0.22], ['head', 2, 0.14], ['chest', 0, 0.16], ['neck', 0, 0.08]]); }},
  /* ❗ fish.strike — story: the float dips! A sharp JERK of the rod up and back (contact = the hook sets), body snaps back, eyes wide. 0.7 s. */
  'fish.strike': {fit: false, len: 0.7, at: 0.2, ease: 30, face: [[0.0, 'shock'], [0.45, 'joy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const jerk = bw(u, 0.02, 0.14, 0.4, 0.66);
    LL(jerk, [['armR', 0, TV(A, -1.75, -1.3)], ['armR', 2, 0.28], ['elbowR', 0, TV(A, -0.55, -0.75)], ['wristR', 0, -0.35], ['armL', 0, TV(A, -1.55, -1.15)], ['armL', 2, -0.05], ['elbowL', 0, TV(A, -0.7, -0.9)],
      ['chest', 0, -0.16], ['body', 0, -0.08], ['head', 0, -0.1], ['legR', 0, 0.22], ['kneeR', 0, 0.2], ['legL', 0, -0.12]]);
    if(u < 0.3) o.body[0] -= 0.04 * Math.sin(u / 0.3 * Math.PI); }},
  /* 🎣 fish.reel — story: no reel on Grandpa's bamboo rod — the kid leans back and pulls it in with two big heaves, rod high, walking the weight back,
     then a last LIFT (contact = the fish flips out of the water, the game swings it in from info.tip). 1.8 s. */
  'fish.reel': {fit: false, len: 1.8, at: 1.42, ease: 16, face: [[0.0, 'happy'], [0.9, 'happy'], [1.42, 'joy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0, 0.12, 1.6, 1.78), h1 = bw(u, 0.1, 0.35, 0.45, 0.65), h2 = bw(u, 0.6, 0.85, 0.95, 1.15), lift = bw(u, 1.15, 1.4, 1.55, 1.75);
    LL(on, [['armR', 0, -1.3], ['armR', 2, 0.15], ['elbowR', 0, -1.0], ['armL', 0, -1.1], ['armL', 2, 0.22], ['elbowL', 0, -1.15], ['chest', 0, -0.08],
      ['legL', 0, -0.3], ['kneeL', 0, 0.25], ['legR', 0, 0.2], ['kneeR', 0, 0.3]]);
    for(const h of [h1, h2]) LL(h, [['armR', 0, TV(A, -1.6, -1.25)], ['armR', 2, 0.3], ['elbowR', 0, TV(A, -0.6, -0.8)], ['armL', 0, TV(A, -1.45, -1.1)], ['armL', 2, -0.05], ['elbowL', 0, TV(A, -0.75, -0.95)], ['chest', 0, -0.2], ['body', 0, -0.08], ['head', 0, -0.06]]);
    LL(lift, [['armR', 0, TV(A, -2.55, -1.95)], ['armR', 2, 0.32], ['elbowR', 0, TV(A, -0.35, -0.5)], ['armL', 0, TV(A, -2.35, -1.8)], ['armL', 2, -0.05], ['elbowL', 0, TV(A, -0.45, -0.6)], ['chest', 0, -0.24], ['head', 0, -0.2]]); }},
  /* 🐟 fish.show — story: the fish is in the hands! Lift it up with both hands to the chest, then high for everyone to see (contact = the proud hold),
     a happy little bounce, then down to the 🧺 Keep / 💧 Let go card. 1.6 s. */
  'fish.show': {fit: false, len: 1.6, at: 0.6, ease: 14, face: [[0.0, 'joy'], [1.3, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const chest = bw(u, 0.02, 0.25, 0.35, 0.5), high = bw(u, 0.38, 0.6, 1.05, 1.35), down = bw(u, 1.2, 1.4, 1.5, 1.6);
    LL(chest, [['armR', 0, -0.7], ['armR', 2, -0.25], ['elbowR', 0, TV(A, -1.5, -1.15)], ['armL', 0, -0.7], ['armL', 2, 0.25], ['elbowL', 0, TV(A, -1.5, -1.15)], ['head', 0, 0.2]]);
    LL(high, [['armR', 0, -2.7], ['armR', 2, TV(A, 0.1, 0.3)], ['elbowR', 0, TV(A, -0.45, -0.2)], ['armL', 0, -2.7], ['armL', 2, TV(A, -0.1, -0.3)], ['elbowL', 0, TV(A, -0.45, -0.2)], ['chest', 0, -0.1], ['head', 0, -0.3]]);
    LL(down, [['armR', 0, -0.6], ['armR', 2, -0.25], ['elbowR', 0, -1.3], ['armL', 0, -0.6], ['armL', 2, 0.25], ['elbowL', 0, -1.3], ['head', 0, 0.15]]);
    if(high > 0.5){ const b = Math.abs(Math.sin((u - 0.6) * Math.PI / 0.22)); o.kneeL[0] += 0.18 * b; o.kneeR[0] += 0.18 * b; } }}};
/* ---------- W2 (mo-52): 🔨 craft · 🍲 cook · 🧺 carry · 🫁 bedtime — Aowu 2026-12-12 "ok" (plan mo-50p §4 W2) ---------- */
const W2 = {
  /* 🔨 craft.hammer — story: Grandma's workbench, a peg in the basket frame has come loose. The left hand holds the peg steady, eyes on it; the right lifts
     the wooden mallet up by the ear (weight back a hair), TAP — down on the peg (contact = the knock), a small bounce back, one softer check-tap, a proud little nod. 1.6 s. */
  'craft.hammer': {fit: false, len: 1.6, at: 0.72, ease: 22, face: [[0.05, 'focused'], [0.72, 'effort'], [0.95, 'focused'], [1.3, 'proud']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.2, 1.4, 1.6), up = bw(u, 0.18, 0.55, 0.6, 0.7), hit = bw(u, 0.62, 0.72, 0.8, 0.92), up2 = bw(u, 0.86, 0.98, 1.0, 1.06), hit2 = bw(u, 1.0, 1.08, 1.14, 1.26), nod = bw(u, 1.25, 1.36, 1.42, 1.55);
    LL(on, [['armL', 0, -0.95], ['armL', 2, 0.12], ['elbowL', 0, -0.75], ['wristL', 0, 0.3], ['chest', 0, 0.26], ['body', 0, 0.08], ['head', 0, 0.32], ['kneeL', 0, 0.18], ['kneeR', 0, 0.18],
      ['legL', 0, -0.12], ['armR', 0, -0.9], ['armR', 2, 0.1], ['elbowR', 0, -0.9]]);   /* lean over the bench, peg hand down, mallet ready */
    LL(up, [['armR', 0, TV(A, -2.85, -2.1)], ['armR', 2, TV(A, 0.22, 0.8)], ['elbowR', 0, TV(A, -0.75, -1.1)], ['wristR', 0, -0.6], ['chest', 0, 0.12], ['chest', 1, 0.14]]);
    LL(hit, [['armR', 0, -1.05], ['armR', 2, 0.06], ['elbowR', 0, -0.45], ['wristR', 0, 0.45], ['chest', 0, 0.34], ['chest', 1, -0.04], ['head', 0, 0.38]]);
    LL(up2, [['armR', 0, -1.5], ['elbowR', 0, -1.1], ['wristR', 0, -0.2]]);
    LL(hit2, [['armR', 0, -1.05], ['elbowR', 0, -0.5], ['wristR', 0, 0.35]]);
    if(hit > 0.5) o.body[0] += 0.04 * Math.sin(Math.min(1, (u - 0.7) / 0.18) * Math.PI);   /* the knock goes through the body */
    LL(nod, [['head', 0, 0.05], ['chest', 0, 0.12]]); }},
  /* 🍲 craft.stir — story: the curry pot on Grandma's clay อั้งโล่ stove, bubbling. Knees bent down to the pot, the left hand on the knee, the right stirs two slow circles
     with the wooden ladle, eyes in the pot; then lifts the ladle, blows, a little TASTE (contact = "mm!"), a happy wiggle. 2.4 s (loop the first 1.4 s for a longer stir: CH.act(A, 'craft.stir', 4.8)). */
  'craft.stir': {len: 2.4, at: 1.72, ease: 14, face: [[0.05, 'focused'], [1.45, 'curious'], [1.72, 'joy'], [2.15, 'content']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = A.once && A.once.p === 'craft.stir' ? A.once.len : 2.4, x = len > 2.45 ? Math.max(0, len - 2.4) : 0, v = u < 1.4 + x ? (u < 0.2 ? u : 0.2 + ((u - 0.2) % 1.2)) : u - x;   /* longer stir = more circles */
    const on = bw(u, 0.02, 0.2, len - 0.3, len), st = bw(v, 0.1, 0.25, 1.32, 1.45), taste = bw(v, 1.42, 1.62, 1.85, 2.05), wig = bw(v, 1.85, 1.95, 2.1, 2.3), a = (v - 0.2) / 0.6 * Math.PI;
    LL(on, [['kneeL', 0, 0.3], ['kneeR', 0, 0.3], ['legL', 0, -0.2], ['legR', 0, -0.1], ['ankleL', 0, -0.12], ['ankleR', 0, -0.12], ['body', 0, 0.06], ['chest', 0, 0.16], ['head', 0, 0.42],
      ['armL', 0, TV(A, -0.35, -0.5)], ['armL', 2, TV(A, 0.25, -0.08)], ['elbowL', 0, TV(A, -0.35, -0.25)]]);   /* left hand rests on the knee */
    LL(st, [['armR', 0, -1.3 + 0.16 * Math.cos(a)], ['armR', 2, TV(A, -0.42, -0.3) + 0.16 * Math.sin(a)], ['elbowR', 0, -0.6], ['wristR', 0, 0.75]]);
    if(st > 0.5){ o.chest[1] += 0.06 * Math.sin(a); o.head[1] += 0.05 * Math.sin(a); }
    LL(taste, [['armR', 0, -1.25], ['armR', 2, -0.18], ['elbowR', 0, -2.15], ['wristR', 0, 0.2], ['chest', 0, 0.06], ['head', 0, 0.08], ['kneeL', 0, 0.3], ['kneeR', 0, 0.3]]);
    if(wig > 0){ const s = Math.sin((v - 1.85) * 28) * wig; o.body[2] += 0.05 * s; o.head[2] -= 0.08 * s; } }},
  /* 🧺 carry.basket — story: the basket is full of chilies now, too heavy for one hand. Bend the knees, both hands on the rim, HEAVE it up to the chest (contact = lifted:
     the game calls CH.carryBegin(A, basket, null, 'box'), or use MotionFarm.carryBasket), a little hitch-up bounce, and off you walk (the 🎒 Carry Book 'box' card carries it). 1.3 s. */
  'carry.basket': {len: 1.3, at: 0.66, ease: 16, face: [[0.05, 'happy'], [0.4, 'effort'], [0.72, 'proud'], [1.1, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const dn = bw(u, 0.04, 0.3, 0.46, 0.66), lift = bw(u, 0.5, 0.66, 0.8, 1.0), hitch = bw(u, 0.8, 0.9, 0.98, 1.1);
    LL(dn, [['kneeL', 0, 1.1], ['kneeR', 0, 1.0], ['legL', 0, -0.62], ['legR', 0, -0.5], ['ankleL', 0, -0.5], ['ankleR', 0, -0.45], ['body', 0, 0.2], ['chest', 0, 0.3], ['head', 0, 0.3],
      ['armR', 0, -0.75], ['armR', 2, 0.22], ['elbowR', 0, -0.2], ['armL', 0, -0.75], ['armL', 2, -0.22], ['elbowL', 0, -0.2]]);
    LL(lift, [['chest', 0, -0.12], ['body', 0, -0.05], ['head', 0, -0.1], ['armR', 0, -0.7], ['armR', 2, -0.1], ['elbowR', 0, -1.2], ['armL', 0, -0.7], ['armL', 2, 0.1], ['elbowL', 0, -1.2]]);
    if(hitch > 0){ const b = Math.sin((u - 0.8) / 0.3 * Math.PI) * hitch; o.kneeL[0] += 0.22 * b; o.kneeR[0] += 0.22 * b; o.chest[0] -= 0.05 * b; } }},
  /* 🫁 motion.breatheWith — story: bedtime, thunder far away, and Pudding can't settle. The kid kneels by him, a hand on his side, and breathes SLOW: in (chest up,
     shoulders rise, chin lifts) … out (all of it lets go). Pudding's quick breaths slow down to match; on the 2nd breath they breathe together (contact = in sync — the game
     merges the two breath balloons), the kid smiles. 7.2 s, loops by its length (CH.act(A, 'motion.breatheWith', 12)). The game's own breath (Motion.breatheWith B.at(t).you.lv)
     can drive it: A.breathLv = 0…1 each frame (else the act breathes by itself, MotionFarm.breath(u) = the same clock for Pudding). */
  'motion.breatheWith': {len: 7.2, at: 4.6, ease: 8, face: [[0.05, 'content'], [1.2, 'relieved'], [2.4, 'content'], [3.7, 'relieved'], [4.6, 'happy'], [6.0, 'relieved']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = A.once && A.once.p === 'motion.breatheWith' ? A.once.len : 7.2, on = bw(u, 0.02, 0.6, len - 0.6, len), lv = A.breathLv != null ? A.breathLv : breath(u);
    LL(on, [['legL', 0, -0.95], ['legR', 0, -0.2], ['kneeL', 0, 1.6], ['kneeR', 0, 0.9], ['ankleL', 0, -0.55], ['ankleR', 0, -0.6], ['body', 0, 0.1], ['chest', 0, 0.12],
      ['armL', 0, -0.62], ['armL', 2, -0.42], ['elbowL', 0, -0.25], ['wristL', 0, 0.35],   /* left palm on Pudding's side */
      ['armR', 0, -0.35], ['armR', 2, 0.08], ['elbowR', 0, -0.9], ['head', 0, 0.12]]);   /* right hand on the chest, feels the breath */
    if(on > 0){ const b = (lv - 0.5) * on; o.chest[0] -= 0.16 * b; o.head[0] -= 0.14 * b; o.neck[0] -= 0.05 * b; o.armL[2] -= 0.06 * b; o.armR[2] += 0.08 * b; o.armR[0] -= 0.08 * b; o.body[0] -= 0.04 * b; } }},
  /* 🥱 motion.yawn — story: bedtime on the porch. A slow stretch, both arms up high, back arched, head tipped back, a big O with the eyes shut (contact = the yawn's peak),
     a rub of the eye with the right fist, shoulders drop, sleepy. 2.2 s. */
  'motion.yawn': {fit: false, len: 2.2, at: 0.9, ease: 9, face: [[0.05, 'tired'], [0.45, 'sleepy'], [1.4, 'tired'], [1.95, 'sleepy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const up = bw(u, 0.08, 0.7, 1.05, 1.35), rub = bw(u, 1.15, 1.35, 1.65, 1.85), drop = bw(u, 1.6, 1.85, 2.0, 2.2);
    LL(up, [['armR', 0, TV(A, -2.85, -2.75)], ['armR', 2, TV(A, 0.35, 0.7)], ['elbowR', 0, -0.35], ['armL', 0, TV(A, -2.85, -2.75)], ['armL', 2, TV(A, -0.35, -0.7)], ['elbowL', 0, -0.35], ['chest', 0, -0.2], ['body', 0, -0.06],
      ['head', 0, -0.38], ['neck', 0, -0.1], ['ankleL', 0, 0.25], ['ankleR', 0, 0.25]]);
    if(up > 0.6) o.head[2] += 0.06 * Math.sin((u - 0.5) * 3);
    LL(rub, [['armR', 0, -1.35], ['armR', 2, -0.2], ['elbowR', 0, -2.25], ['wristR', 0, 0.3], ['armL', 0, -0.2], ['armL', 2, -0.12], ['elbowL', 0, -0.3], ['head', 0, 0.12], ['head', 2, 0.12]]);
    if(rub > 0.5) o.wristR[2] += 0.25 * Math.sin((u - 1.3) * 22);
    LL(drop, [['armR', 0, 0.05], ['armL', 0, 0.05], ['elbowR', 0, -0.2], ['elbowL', 0, -0.2], ['chest', 0, 0.16], ['head', 0, 0.24], ['kneeL', 0, 0.1], ['kneeR', 0, 0.1]]); }}};
/* 🫁 one slow breath clock: 0 = all out … 1 = full in · 2.4 s a breath (in 1.1 s · out 1.3 s) — Pudding can follow it */
function breath(u){ const p = (u % 2.4) / 2.4; return p < 0.46 ? 0.5 - 0.5 * Math.cos(p / 0.46 * Math.PI) : 0.5 + 0.5 * Math.cos((p - 0.46) / 0.54 * Math.PI); }
/* 🧺 MotionFarm.carryBasket(CH, A, basket, done) — the lift act, then the 🎒 Carry Book carries it ('box' = two hands at the chest); put it down with CH.act(A, 'putdown') → CH.carryEnd(A) */
function carryBasket(CH, A, obj, done){ CH.act(A, 'carry.basket', null, () => { if(CH.carryBegin) CH.carryBegin(A, obj, null, 'box'); }, null, done || null); }
/* ---------- 🧭 W3 (mo-57, 2026-12-19): shared TRAVEL acts — the 🧳 Avateer hero sails to the other islands, the 🛸 Gridrone scout goes on expeditions.
   🚣 rowing is NOT here: it lives in 🎞 AvateerMoves3D (AvMove3D.row / grip) — use that. These are the other three ways to travel:
   🎒 travel.pack (swing the pack on; the walk is the 🎒 Carry Book 'back' card C7) · 🤿 travel.dive + travel.swim (loop) · 🧗 travel.climb (loop, + MotionFarm.climbRise).
   Loops: CH.act(A, 'travel.swim', 6) / CH.act(A, 'travel.climb', 4.2) play the cycle for as long as you ask (one contact, at the first cycle). */
const loopLen = (A, n, d) => A.once && A.once.p === n ? A.once.len : d;
const W3 = {
  /* 🎒 travel.pack — story: the trip pack waits on the ground (Grandma's rattan pack · Mira's map satchel). Crouch, both hands on the straps, a twist and a HEAVE
     up over the right shoulder (contact = it lands on the back: the game calls CH.carryBegin(A, pack, null, 'back'), or use MotionFarm.packOn), a little hitch-up
     bounce, chin up, eyes on the road. Then walk: the Carry Book 'back' card (C7, straps + lean) carries it. 1.6 s. */
  'travel.pack': {fit: false, len: 1.6, at: 0.82, ease: 16, face: [[0.05, 'happy'], [0.45, 'effort'], [0.82, 'proud'], [1.25, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const dn = bw(u, 0.04, 0.3, 0.42, 0.6), heave = bw(u, 0.42, 0.66, 0.8, 0.98), hitch = bw(u, 0.82, 0.92, 1.0, 1.12);
    LL(dn, [['kneeL', 0, 1.3], ['kneeR', 0, 1.45], ['legL', 0, -0.65], ['legR', 0, -0.8], ['ankleL', 0, -0.62], ['ankleR', 0, -0.62], ['body', 0, 0.25], ['chest', 0, 0.35], ['chest', 1, 0.3],
      ['head', 0, 0.3], ['armR', 0, -0.7], ['armR', 2, 0.3], ['elbowR', 0, -0.25], ['armL', 0, -0.75], ['armL', 2, -0.05], ['elbowL', 0, -0.3]]);   /* both hands on the straps, low on the right */
    LL(heave, [['chest', 0, -0.1], ['chest', 1, -0.38], ['body', 0, -0.04], ['head', 0, -0.05], ['head', 1, 0.2], ['kneeL', 0, 0.2], ['kneeR', 0, 0.2],
      ['armR', 0, TV(A, -2.3, -2.1)], ['armR', 2, TV(A, 0.85, 0.8)], ['elbowR', 0, TV(A, -1.5, -1.5)],   /* the right fist swings the pack up past the shoulder, behind */
      ['armL', 0, TV(A, -0.9, -0.55)], ['armL', 2, -0.35], ['elbowL', 0, TV(A, -1.2, -0.8)]]);
    if(hitch > 0){ const b = Math.sin((u - 0.82) / 0.3 * Math.PI) * hitch; o.kneeL[0] += 0.3 * b; o.kneeR[0] += 0.3 * b; o.ankleL[0] -= 0.12 * b; o.ankleR[0] -= 0.12 * b; o.chest[0] += 0.08 * b; }
  }},   /* from the contact on, the 🎒 Carry Book 'back' card (C7 straps) holds the arms + the lean */
  /* 🤿 travel.dive — story: the wreck is right below (Gridrone) · the pearl bed by the reef (Avateer). Mask down, toes curl over the edge of the boat / dock, arms swing BACK
     and the knees bend (anticipation), the arms swing UP over the head, hands together like an arrow, SPRING out, the body tips head-first and the hands cut the water
     (contact = the splash: the game drops A.baseY to the water line, rings + bubbles), then a streamlined glide. Root motion is the game's: move the hero forward ~0.6 m
     through 0.55 … 1.0 s. Then CH.act(A, 'travel.swim', sec). 1.5 s. */
  'travel.dive': {fit: false, len: 1.5, at: 0.98, ease: 18, face: [[0.05, 'focused'], [0.5, 'determined'], [0.7, 'joy'], [1.3, 'focused']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const cr = bw(u, 0.05, 0.34, 0.42, 0.6), up = bw(u, 0.32, 0.56, 1.5, 1.51), tip = SS(0.55, 1.0, u), glide = SS(1.0, 1.35, u);
    LL(cr, [['kneeL', 0, 1.0], ['kneeR', 0, 1.0], ['legL', 0, -0.55], ['legR', 0, -0.55], ['ankleL', 0, -0.48], ['ankleR', 0, -0.48], ['body', 0, 0.3], ['chest', 0, 0.35], ['head', 0, 0.25],
      ['armR', 0, 0.75], ['armR', 2, 0.15], ['elbowR', 0, -0.15], ['armL', 0, 0.75], ['armL', 2, -0.15], ['elbowL', 0, -0.15]]);   /* arms swung back */
    LL(up, [['armR', 0, TV(A, -2.75, -2.8)], ['armR', 2, TV(A, 0.38, 0.3)], ['elbowR', 0, -0.05], ['armL', 0, TV(A, -2.75, -2.8)], ['armL', 2, TV(A, -0.38, -0.3)], ['elbowL', 0, -0.05],
      ['wristR', 0, 0.1], ['wristL', 0, 0.1], ['head', 0, 0.1]]);   /* hands together over the head = the arrow */
    const sw = bw(u, 0.34, 0.44, 0.5, 0.62); o.armR[2] += 0.55 * sw; o.armL[2] -= 0.55 * sw;   /* the arms swing up round the sides (a big circle), never past the face */
    o.hip[0] += 2.05 * tip - 0.5 * glide; o.air += 0.32 * Math.sin(SS(0.52, 1.0, u) * Math.PI) * (1 - glide);   /* tip head-first through the arc, level out under water */
    const str = SS(0.55, 0.8, u); o.legL[0] += (0.05 - o.legL[0]) * str; o.legR[0] += (0.12 - o.legR[0]) * str; o.kneeL[0] += (0.05 - o.kneeL[0]) * str; o.kneeR[0] += (0.1 - o.kneeR[0]) * str;
    o.ankleL[0] += (0.55 - o.ankleL[0]) * str; o.ankleR[0] += (0.55 - o.ankleR[0]) * str; o.footL[0] += (0.3 - o.footL[0]) * str; o.footR[0] += (0.3 - o.footR[0]) * str;   /* toes pointed */
    o.body[0] *= 1 - str; o.chest[0] *= 1 - str * 0.9; o.head[0] += (-0.15 - o.head[0]) * glide; }},
  /* 🏊 travel.swim — story: kid breaststroke with the head up (eyes on the wreck flag / Pudding): arms reach forward together, sweep out and back (contact = the first
     pull: the hero surges), hands come back under the chin, frog kick, glide. Loops: CH.act(A, 'travel.swim', sec). Set A.baseY a little under the water line so the
     shoulders ride at the surface (the body lies flat at the base). 1.2 s a stroke. */
  'travel.swim': {fit: false, len: 1.2, at: 0.42, ease: 14, face: [[0.05, 'determined'], [0.42, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = loopLen(A, 'travel.swim', 1.2), on = bw(u, 0, 0.25, len - 0.25, len + 0.01), v = (u % 1.2) / 1.2, pi = Math.PI;
    const reach = 1 - SS(0.15, 0.5, v) + SS(0.8, 1.0, v), sweep = bw(v, 0.15, 0.4, 0.55, 0.75), tuck = bw(v, 0.45, 0.62, 0.78, 0.92), kick = bw(v, 0.5, 0.68, 0.78, 0.95);
    LL(on, [['hip', 0, 1.3], ['head', 0, -0.95], ['neck', 0, -0.25], ['chest', 0, -0.12]]);
    const aF = -2.7 * reach - 1.2 * tuck - 1.5 * sweep, aO = 0.15 + 0.95 * sweep + 0.25 * tuck, eB = -0.1 - TV(A, 1.65, 1.7) * tuck - 0.35 * sweep;
    LL(on, [['armR', 0, aF], ['armR', 2, aO], ['elbowR', 0, eB], ['armL', 0, aF], ['armL', 2, -aO], ['elbowL', 0, eB], ['wristR', 0, 0.3 * sweep], ['wristL', 0, 0.3 * sweep],
      ['legL', 0, -0.75 * kick + 0.15], ['legR', 0, -0.75 * kick + 0.15], ['legL', 2, -0.35 * kick], ['legR', 2, 0.35 * kick], ['kneeL', 0, 0.15 + 1.5 * kick], ['kneeR', 0, 0.15 + 1.5 * kick],
      ['ankleL', 0, 0.5 - 0.9 * kick], ['ankleR', 0, 0.5 - 0.9 * kick]]);
    if(on > 0){ const s = Math.sin(v * 2 * pi); o.hip[0] -= 0.06 * sweep * on; o.chest[0] -= 0.08 * sweep * on; o.head[0] += 0.04 * s * on; o.air += 0.012 * s * on; } }},
  /* 🧗 travel.climb — story: up the rope ladder on Smoky Cone's cliff (Gridrone) / up the boat's side and the mango tree (Avateer). Face the wall (turn the hero to it),
     the right hand reaches HIGH and grips the rung, the left knee comes up to the next rung, PULL (contact = the body rises one rung), then the other side.
     Loops: CH.act(A, 'travel.climb', sec) — 1.4 s = two pulls. The game lifts the hero with MotionFarm.climbRise(t) (0 → 2 rungs a cycle, steps on each pull):
     A.baseY = y0 + rung * MotionFarm.climbRise(t). */
  'travel.climb': {fit: false, len: 1.4, at: 0.5, ease: 16, face: [[0.05, 'determined'], [0.5, 'effort'], [0.9, 'determined']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = loopLen(A, 'travel.climb', 1.4), on = bw(u, 0, 0.2, len - 0.2, len + 0.01), v = (u % 1.4) / 1.4;
    const R = bw(v, -0.3, 0.05, 0.42, 0.62) + bw(v, 0.92, 1.25, 1.5, 1.6), Lh = bw(v, 0.42, 0.55, 0.92, 1.12) + bw(v, -0.6, -0.4, -0.08, 0.12);   /* which hand is HIGH (reaching) */
    const kL = bw(v, 0.0, 0.18, 0.4, 0.55), kR = bw(v, 0.5, 0.68, 0.9, 1.05);   /* the knee that steps up */
    const hiA = TV(A, -2.95, -2.4), loA = TV(A, -1.45, -1.3), hiE = -0.12, loE = TV(A, -1.3, -0.9), hiO = TV(A, 0.52, 0.3), lg = TV(A, -0.15, -0.35);   /* chibi: the high hand goes out past the big head */
    LL(on, [['chest', 0, TV(A, 0.02, 0.12)], ['body', 0, TV(A, 0.0, 0.08)], ['head', 0, -0.35], ['neck', 0, -0.1],
      ['armR', 0, loA + (hiA - loA) * R], ['armR', 2, 0.2 + (hiO - 0.2) * R], ['elbowR', 0, loE + (hiE - loE) * R], ['wristR', 0, 0.25],
      ['armL', 0, loA + (hiA - loA) * Lh], ['armL', 2, -0.2 - (hiO - 0.2) * Lh], ['elbowL', 0, loE + (hiE - loE) * Lh], ['wristL', 0, 0.25],
      ['legL', 0, lg - 1.05 * kL], ['kneeL', 0, 0.25 + 1.35 * kL], ['ankleL', 0, -0.2 * kL], ['legR', 0, lg - 1.05 * kR], ['kneeR', 0, 0.25 + 1.35 * kR], ['ankleR', 0, -0.2 * kR]]);
    if(on > 0){ o.chest[2] += 0.06 * (R - Lh) * on; o.head[2] -= 0.05 * (R - Lh) * on; o.hip[1] += 0.05 * (R - Lh) * on; } }}};
/* 🧗 climbRise(t) — rungs climbed after t seconds of travel.climb: the body rises on each pull (0.25 … 0.5 and 0.95 … 1.2 of the 1.4 s cycle), holds while the hand re-grips */
function climbRise(t){ const c = Math.floor(t / 1.4), v = t % 1.4; return c * 2 + SS(0.3, 0.62, v) + SS(1.0, 1.32, v); }
function SS(a, b, y){ const t = Math.min(1, Math.max(0, (y - a) / (b - a))); return t * t * (3 - 2 * t); }
/* 🎒 MotionFarm.packOn(CH, A, pack, done) — the swing-on act, then the 🎒 Carry Book 'back' card carries it (walk with it as usual); take it off with CH.act(A, 'putdown') → CH.carryEnd(A) */
function packOn(CH, A, obj, done){ CH.act(A, 'travel.pack', null, () => { if(CH.carryBegin) CH.carryBegin(A, obj, null, 'back'); }, null, done || null); }
/* ---------- 🌸 I2 (mo-59, 2026-12-19): Island 2 · Cherry Mountain kid acts (Avateer pitch av-farm6p §10, Aowu 2026-12-19 "go all"). 15 acts, all {fit: false}
   (no face touches: hands stay ≥ 1.1 head radii off the face on chibi + Tripo Fem / Masc, TV numbers where the long Tripo arms need their own).
   🌾 terraces (av-farm6b first): rice.sow · compost.tip · compost.turn · rake.sweep (loop) · rice.plant  🍵 tea.pick · tea.bow  🎋 tenkara.cast  📜 bark.strip
   🏮 lantern.hang · 🎏 streamer.raise · 🐟 koi.feed · 🥁 drum.taiko (don… don… DON) · 🐰 mochi.pound (loop, partner timing: MotionFarm.mochiBeat) · 🧺 picnic.sit (loop)
   Loops: CH.act(A, 'rake.sweep', sec) · CH.act(A, 'mochi.pound', sec) · CH.act(A, 'picnic.sit', sec) — one contact (the first stroke / the first pound / seated). */
let AIRT = 0.02;   /* 🦶 the push-up lift going down / up, Tripo (ThreeChibi grounds on the ankle/foot joints; the knees fold below them for a moment) */
const I2 = {
  /* 🌾 rice.sow — story: Grandpa Ume's nursery bed. The seed rice is in a little straw basket on the left forearm. The right hand dips in, takes a handful,
     a small swing back, then a wide low SWEEP left → right with the fingers opening (contact = the seeds fan out over the wet bed), a step on the left foot,
     follow through, and back to the basket. 1.8 s (play it again for the next handful). */
  'rice.sow': {fit: false, len: 1.8, at: 0.86, ease: 16, face: [[0.05, 'focused'], [0.86, 'joy'], [1.5, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.2, 1.6, 1.8), dip = bw(u, 0.1, 0.3, 0.42, 0.58), sw = bw(u, 0.55, 0.68, 1.2, 1.5), s = SS(0.62, 1.12, u);
    LL(on, [['armL', 0, -0.5], ['armL', 2, 0.12], ['elbowL', 0, -1.5], ['wristL', 0, 0.2], ['chest', 0, 0.12], ['head', 0, 0.22]]);   /* the basket rests on the left forearm */
    LL(dip, [['armR', 0, -0.62], ['armR', 2, TV(A, -0.38, -0.3)], ['elbowR', 0, TV(A, -1.35, -1.05)], ['wristR', 0, 0.35], ['chest', 1, -0.22], ['head', 0, 0.32]]);
    LL(sw, [['armR', 0, -1.4], ['armR', 2, -0.45 + 1.35 * s], ['elbowR', 0, -0.15], ['wristR', 0, -0.25 + 0.4 * s], ['chest', 1, -0.35 + 0.75 * s], ['chest', 0, 0.16], ['head', 1, -0.2 + 0.4 * s],
      ['legL', 0, -0.32], ['kneeL', 0, 0.22], ['legR', 0, 0.12], ['kneeR', 0, 0.12]]);
    if(sw > 0.5) o.body[0] += 0.04 * Math.sin(SS(0.6, 1.1, u) * Math.PI); }},
  /* 🍂 compost.tip — story: the Terrace Kitchens' leftover pail ("letting go is not wasting"). Both hands on the handle at the chest, a heave UP to the bin's rim
     (lean back a hair), TIP it forward over the bin (contact = the scraps tumble in), two shakes for the last bits, lower it. 1.6 s. */
  'compost.tip': {fit: false, len: 1.6, at: 0.78, ease: 16, face: [[0.05, 'effort'], [0.78, 'joy'], [1.3, 'proud']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const hold = bw(u, 0.02, 0.18, 1.4, 1.6), up = bw(u, 0.2, 0.45, 0.55, 0.7), tip = bw(u, 0.58, 0.76, 1.1, 1.32), sh = bw(u, 0.85, 0.92, 1.05, 1.12);
    LL(hold, [['armR', 0, -0.75], ['armR', 2, -0.12], ['elbowR', 0, -0.9], ['armL', 0, -0.75], ['armL', 2, 0.12], ['elbowL', 0, -0.9], ['kneeL', 0, 0.12], ['kneeR', 0, 0.12]]);
    LL(up, [['armR', 0, -1.2], ['elbowR', 0, TV(A, -1.0, -0.8)], ['armL', 0, -1.2], ['elbowL', 0, TV(A, -1.0, -0.8)], ['chest', 0, -0.1], ['body', 0, -0.04], ['head', 0, 0.05]]);
    LL(tip, [['armR', 0, -1.6], ['armR', 2, -0.05], ['elbowR', 0, -0.25], ['wristR', 0, 0.75], ['armL', 0, -1.5], ['armL', 2, 0.05], ['elbowL', 0, -0.45], ['wristL', 0, 0.75],
      ['chest', 0, 0.28], ['body', 0, 0.06], ['head', 0, 0.35], ['legL', 0, -0.2], ['kneeL', 0, 0.25]]);
    if(sh > 0){ const b = Math.sin((u - 0.85) * 48) * sh; o.wristR[0] += 0.22 * b; o.wristL[0] += 0.22 * b; o.chest[1] += 0.04 * b; } }},
  /* 🍂 compost.turn — story: day two, the heap is warm. The garden fork in both hands (right low on the shaft, left on the top grip): STAB it in, a foot push,
     lever back, LIFT and TURN the forkful over to the left (contact = it flips: dark crumbly soil shows), back to stance. 1.8 s. */
  'compost.turn': {fit: false, len: 1.8, at: 1.02, ease: 16, face: [[0.05, 'focused'], [0.55, 'effort'], [1.02, 'joy'], [1.45, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.2, 1.55, 1.8), stab = bw(u, 0.12, 0.35, 0.5, 0.62), lev = bw(u, 0.5, 0.65, 0.72, 0.85), turn = bw(u, 0.72, 0.98, 1.15, 1.42);
    LL(on, [['armR', 0, -0.85], ['armR', 2, 0.05], ['elbowR', 0, -0.6], ['armL', 0, -1.0], ['armL', 2, 0.2], ['elbowL', 0, -1.1], ['chest', 0, 0.12], ['legL', 0, -0.2], ['kneeL', 0, 0.15], ['kneeR', 0, 0.15]]);
    LL(stab, [['armR', 0, -0.75], ['elbowR', 0, -0.2], ['armL', 0, -0.9], ['elbowL', 0, -0.55], ['chest', 0, 0.38], ['body', 0, 0.1], ['head', 0, 0.3],
      ['legL', 0, -0.45], ['kneeL', 0, 0.45], ['kneeR', 0, 0.35]]);
    LL(lev, [['armR', 0, -0.45], ['elbowR', 0, -0.35], ['armL', 0, -0.55], ['elbowL', 0, -0.9], ['chest', 0, 0.05], ['body', 0, -0.04], ['head', 0, 0.25], ['kneeL', 0, 0.3], ['kneeR', 0, 0.3]]);
    LL(turn, [['armR', 0, -1.05], ['armR', 2, -0.35], ['elbowR', 0, -0.55], ['wristR', 0, -0.4], ['armL', 0, TV(A, -1.3, -1.05)], ['armL', 2, -0.1], ['elbowL', 0, TV(A, -1.2, -0.95)],
      ['chest', 1, -0.42], ['chest', 0, 0.2], ['head', 1, -0.2], ['head', 0, 0.3], ['hip', 1, -0.12]]); }},
  /* 🍂 rake.sweep — story: Kaede's old leaf pile in Maple Gorge. The bamboo rake in both hands: REACH far out, drag the leaves back toward the feet
     (contact = the first pull lands the leaves in the pile), lift the tines and reach again. Loops: CH.act(A, 'rake.sweep', sec) · 1.3 s a stroke. */
  'rake.sweep': {fit: false, len: 1.3, at: 0.85, ease: 14, face: [[0.05, 'focused'], [0.85, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = loopLen(A, 'rake.sweep', 1.3), on = bw(u, 0, 0.2, len - 0.2, len + 0.01), v = u % 1.3;
    const ext = 0.2 + 0.8 * SS(0, 0.35, v) - SS(0.35, 0.85, v) + 0.2 * SS(0.85, 1.3, v), lift = bw(v, 0.85, 0.95, 1.1, 1.3);
    LL(on, [['armR', 0, -0.35 - 1.0 * ext - 0.2 * lift], ['armR', 2, 0.08], ['elbowR', 0, -1.1 + 1.0 * ext], ['wristR', 0, 0.2],
      ['armL', 0, -0.6 - 0.9 * ext - 0.2 * lift], ['armL', 2, 0.18], ['elbowL', 0, TV(A, -1.3, -1.1) + 0.95 * ext], ['wristL', 0, 0.2],
      ['chest', 0, 0.05 + 0.45 * ext], ['body', 0, 0.04 + 0.14 * ext], ['head', 0, 0.3], ['legL', 0, -0.28], ['kneeL', 0, 0.2 + 0.15 * ext], ['kneeR', 0, 0.2], ['legR', 0, 0.1]]);
    if(on > 0) o.chest[1] += 0.06 * Math.sin(v / 1.3 * Math.PI * 2) * on; }},
  /* 🌱 rice.plant — story: the finale dawn, knee-deep in the full paddy with both villages. Bent low, the left hand holds the seedling bundle at the waist,
     the right takes three seedlings, PUSHES them into the mud with two fingers (contact = planted, it stands up), a little rise, and a shuffle back for the next.
     1.6 s (play it again along the row). */
  'rice.plant': {fit: false, len: 1.6, at: 0.8, ease: 16, face: [[0.05, 'focused'], [0.8, 'joy'], [1.3, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.28, 1.35, 1.6), take = bw(u, 0.2, 0.38, 0.45, 0.58), push = bw(u, 0.5, 0.72, 0.84, 1.0), rise = bw(u, 0.95, 1.1, 1.25, 1.4);
    LL(on, [['body', 0, 0.42], ['chest', 0, 0.42], ['head', 0, 0.05], ['neck', 0, -0.1], ['legL', 0, -0.62], ['legR', 0, -0.38], ['kneeL', 0, 0.55], ['kneeR', 0, 0.48],
      ['ankleL', 0, -0.12], ['ankleR', 0, -0.05], ['armL', 0, -0.55], ['armL', 2, 0.1], ['elbowL', 0, -1.25], ['armR', 0, -0.6], ['elbowR', 0, -0.6]]);
    LL(take, [['armR', 0, -0.65], ['armR', 2, -0.3], ['elbowR', 0, -1.1], ['wristR', 0, 0.2]]);
    LL(push, [['armR', 0, -1.1], ['armR', 2, 0.12], ['elbowR', 0, -0.12], ['wristR', 0, 0.45], ['chest', 0, 0.5], ['head', 0, 0.2]]);
    LL(rise, [['chest', 0, 0.28], ['body', 0, 0.32], ['armR', 0, -0.75], ['elbowR', 0, -0.7], ['head', 0, 0.0]]); }},
  /* 🍵 tea.pick — story: "two leaves and a bud" with Obaa Hana on the tea rows. The little basket hangs from the left hand at the hip; the right hand reaches
     to the top of the bush, PINCHES the tip and snaps it (contact = the bud comes off), and drops it into the basket. 1.2 s (again and again along the row). */
  'tea.pick': {fit: false, len: 1.2, at: 0.5, ease: 18, face: [[0.05, 'focused'], [0.5, 'happy'], [1.0, 'content']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.15, 1.05, 1.2), reach = bw(u, 0.1, 0.32, 0.48, 0.62), drop = bw(u, 0.6, 0.78, 0.9, 1.1), sn = bw(u, 0.42, 0.48, 0.52, 0.58);
    LL(on, [['armL', 0, -0.25], ['armL', 2, -0.22], ['elbowL', 0, -0.95], ['wristL', 0, 0.15], ['chest', 0, 0.16], ['head', 0, 0.3], ['kneeL', 0, 0.1], ['kneeR', 0, 0.1]]);
    LL(reach, [['armR', 0, -1.05], ['armR', 2, 0.1], ['elbowR', 0, -0.45], ['wristR', 0, 0.3], ['chest', 0, 0.26], ['head', 0, 0.36], ['body', 0, 0.04]]);
    if(sn > 0) o.wristR[0] -= 0.35 * sn;   /* the pinch-and-snap */
    LL(drop, [['armR', 0, -0.4], ['armR', 2, -0.22], ['elbowR', 0, -1.0], ['wristR', 0, 0.25], ['chest', 1, -0.15], ['head', 1, -0.15], ['head', 0, 0.38]]); }},
  /* 🍵 tea.bow — story: Hana pours the first cup of YOUR tea. Take the cup in both hands (right holds it, left under it) at the chest, a small polite BOW
     (contact = "thank you"), straighten up, lift it a little to smell it, a happy calm smile. 2.0 s. */
  'tea.bow': {fit: false, len: 2.0, at: 0.95, ease: 12, face: [[0.05, 'happy'], [0.6, 'content'], [0.95, 'content'], [1.4, 'happy'], [1.8, 'relieved']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.3, 1.75, 2.0), bow = bw(u, 0.55, 0.85, 1.02, 1.3), up = bw(u, 1.25, 1.45, 1.7, 1.9);
    LL(on, [['armR', 0, -0.72], ['armR', 2, -0.22], ['elbowR', 0, TV(A, -1.4, -1.15)], ['wristR', 0, 0.15], ['armL', 0, -0.68], ['armL', 2, 0.28], ['elbowL', 0, TV(A, -1.45, -1.2)], ['wristL', 0, 0.2],
      ['head', 0, 0.22]]);
    LL(bow, [['body', 0, 0.22], ['chest', 0, 0.3], ['head', 0, 0.4], ['neck', 0, 0.08]]);
    LL(up, [['armR', 0, -0.95], ['elbowR', 0, TV(A, -1.3, -1.0)], ['armL', 0, -0.92], ['elbowL', 0, TV(A, -1.35, -1.05)], ['head', 0, 0.16], ['chest', 0, -0.04]]); }},
  /* 🎋 tenkara.cast — story: Kinoko's bamboo rod, no reel, one hand. A LIGHT cast: lift the rod to one o'clock and stop (the line loads behind), then a crisp
     flick forward and stop high at ten o'clock (contact = the line lays out and the fly lands), the rod tip stays up, eyes on the float. 1.2 s (then fish.wait). */
  'tenkara.cast': {fit: false, len: 1.2, at: 0.62, ease: 24, face: [[0.05, 'focused'], [0.62, 'happy'], [1.0, 'focused']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.15, 1.05, 1.2), back = bw(u, 0.12, 0.32, 0.44, 0.52), fwd = bw(u, 0.48, 0.58, 0.72, 0.85), hold = bw(u, 0.75, 0.95, 1.1, 1.2);
    LL(on, [['armR', 0, -0.95], ['armR', 2, 0.25], ['elbowR', 0, -0.85], ['wristR', 0, 0.1], ['armL', 0, -0.35], ['armL', 2, -0.12], ['elbowL', 0, -0.8], ['legL', 0, -0.18], ['kneeL', 0, 0.12]]);
    LL(back, [['armR', 0, TV(A, -1.55, -1.45)], ['armR', 2, TV(A, 0.42, 0.55)], ['elbowR', 0, TV(A, -1.45, -1.25)], ['wristR', 0, -0.55], ['chest', 0, -0.06], ['chest', 1, 0.1]]);
    LL(fwd, [['armR', 0, -1.2], ['armR', 2, 0.25], ['elbowR', 0, -0.5], ['wristR', 0, 0.38], ['chest', 0, 0.12], ['chest', 1, -0.05], ['head', 0, 0.08]]);
    LL(hold, [['armR', 0, -1.0], ['armR', 2, 0.22], ['elbowR', 0, -0.75], ['wristR', 0, 0.12], ['chest', 0, 0.06], ['head', 0, 0.12]]); }},
  /* 📜 bark.strip — story: washi craft C1. A steamed kozo stem: the left hand holds its foot low in front, the stem leans up and away; the right hand pinches the
     bark at the top and PULLS it down the whole stem in one long peel (contact = the strip comes off in one piece), a shake, and it goes onto the pile on the right. 1.6 s. */
  'bark.strip': {fit: false, len: 1.6, at: 0.86, ease: 16, face: [[0.05, 'focused'], [0.5, 'effort'], [0.86, 'joy'], [1.3, 'proud']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.2, 1.4, 1.6), top = bw(u, 0.12, 0.3, 0.42, 0.55), pull = bw(u, 0.42, 0.78, 0.92, 1.05), toss = bw(u, 0.95, 1.12, 1.28, 1.48);
    LL(on, [['armL', 0, -0.78], ['armL', 2, 0.12], ['elbowL', 0, -0.55], ['wristL', 0, -0.25], ['chest', 0, 0.12], ['head', 0, 0.22], ['legL', 0, -0.15], ['kneeL', 0, 0.12]]);
    LL(top, [['armR', 0, TV(A, -1.55, -1.4)], ['armR', 2, 0.05], ['elbowR', 0, TV(A, -0.95, -0.7)], ['wristR', 0, 0.3], ['head', 0, 0.05], ['chest', 0, 0.06]]);
    LL(pull, [['armR', 0, -0.55], ['armR', 2, 0.3], ['elbowR', 0, -0.25], ['wristR', 0, 0.1], ['chest', 0, -0.06], ['body', 0, -0.04], ['head', 0, 0.3]]);
    LL(toss, [['armR', 0, -0.7], ['armR', 2, 0.7], ['elbowR', 0, -0.35], ['chest', 1, 0.22], ['head', 1, 0.2]]);
    if(toss > 0.5) o.wristR[0] += 0.25 * Math.sin((u - 1.1) * 40) * toss; }},
  /* 🏮 lantern.hang — story: lantern night. Your own washi lantern in the right hand: up on tiptoes, both hands lift it HIGH to the hook on the cherry branch
     (contact = it hangs and glows), let go slowly, step back, hands together at the chest and look up at it. 1.8 s. */
  'lantern.hang': {fit: false, len: 1.8, at: 0.95, ease: 12, face: [[0.05, 'happy'], [0.5, 'focused'], [0.95, 'joy'], [1.35, 'content']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const up = bw(u, 0.08, 0.55, 0.98, 1.18), back = bw(u, 1.05, 1.3, 1.7, 1.8), toe = bw(u, 0.35, 0.55, 0.95, 1.1);
    LL(up, [['armR', 0, TV(A, -2.65, -2.55)], ['armR', 2, TV(A, 0.2, 0.32)], ['elbowR', 0, -0.25], ['wristR', 0, -0.2], ['armL', 0, TV(A, -2.35, -2.2)], ['armL', 2, TV(A, -0.08, -0.22)], ['elbowL', 0, -0.5],
      ['chest', 0, -0.14], ['head', 0, -0.4], ['neck', 0, -0.1]]);
    LL(toe, [['ankleL', 0, 0.3], ['ankleR', 0, 0.3], ['legL', 0, -0.06], ['legR', 0, -0.06]]);
    LL(back, [['armR', 0, -0.55], ['armR', 2, -0.32], ['elbowR', 0, TV(A, -1.55, -1.25)], ['armL', 0, -0.55], ['armL', 2, 0.32], ['elbowL', 0, TV(A, -1.55, -1.25)],
      ['chest', 0, -0.1], ['head', 0, -0.32], ['legR', 0, 0.22], ['kneeR', 0, 0.12]]); }},
  /* 🎏 streamer.raise — story: launch day at Cedar Slip. The carp streamer's rope runs up the bamboo pole: hand over hand, right reaches HIGH and pulls down
     to the chest, then the left, twice each, leaning back a little, eyes up the pole (contact = the carp reaches the top and catches the wind), hold the rope, proud. 2.0 s. */
  'streamer.raise': {fit: false, len: 2.0, at: 1.5, ease: 18, face: [[0.05, 'determined'], [0.6, 'effort'], [1.5, 'joy'], [1.8, 'proud']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.28, 1.85, 2.0), hR = bw(u, 0.04, 0.26, 0.28, 0.5) + bw(u, 0.72, 0.9, 0.94, 1.2), hL = bw(u, 0.36, 0.54, 0.58, 0.86) + bw(u, 1.08, 1.26, 1.3, 1.52);
    const hiA = TV(A, -2.6, -2.45), loA = -0.72, hiE = -0.2, loE = TV(A, -1.4, -1.15), hiO = TV(A, 0.12, 0.22);
    LL(on, [['armR', 0, loA + (hiA - loA) * hR], ['armR', 2, -0.12 + (hiO + 0.12) * hR], ['elbowR', 0, loE + (hiE - loE) * hR],
      ['armL', 0, loA + (hiA - loA) * hL], ['armL', 2, 0.12 - (hiO + 0.12) * hL], ['elbowL', 0, loE + (hiE - loE) * hL],
      ['chest', 0, -0.1], ['body', 0, -0.05], ['head', 0, -0.38], ['neck', 0, -0.08], ['legL', 0, -0.25], ['kneeL', 0, 0.2], ['kneeR', 0, 0.22]]);
    if(on > 0){ o.chest[1] += 0.08 * (hR - hL) * on; o.chest[2] += 0.04 * (hR - hL) * on; } }},
  /* 🐟 koi.feed — story: Koiko's pond. Crouch at the edge, the paper bag of food in the left hand; the right takes a pinch and SPRINKLES it out over the water
     with a little wrist flick (contact = the food lands: the koi rise, mouths open), lean in to watch, a happy bounce. 1.6 s. */
  'koi.feed': {fit: false, len: 1.6, at: 0.82, ease: 16, face: [[0.05, 'happy'], [0.82, 'joy'], [1.2, 'curious'], [1.45, 'joy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.25, 1.4, 1.6), pinch = bw(u, 0.15, 0.32, 0.42, 0.55), spr = bw(u, 0.5, 0.68, 0.95, 1.1), look = bw(u, 0.9, 1.1, 1.35, 1.55);
    LL(on, [['kneeL', 0, 0.75], ['kneeR', 0, 0.7], ['legL', 0, -0.45], ['legR', 0, -0.3], ['ankleL', 0, -0.32], ['ankleR', 0, -0.3], ['body', 0, 0.12], ['chest', 0, 0.12], ['head', 0, 0.28],
      ['armL', 0, -0.75], ['armL', 2, 0.1], ['elbowL', 0, -1.25]]);   /* bag at the chest */
    LL(pinch, [['armR', 0, -0.7], ['armR', 2, TV(A, -0.32, -0.25)], ['elbowR', 0, TV(A, -1.4, -1.1)], ['wristR', 0, 0.2]]);
    LL(spr, [['armR', 0, -1.15], ['armR', 2, 0.18], ['elbowR', 0, -0.3], ['wristR', 0, 0.25], ['chest', 0, 0.22], ['head', 0, 0.38]]);
    if(spr > 0.4) o.wristR[0] += 0.3 * Math.sin((u - 0.62) * 36) * Math.max(0, 1 - (u - 0.62) / 0.4);
    LL(look, [['chest', 0, 0.3], ['body', 0, 0.16], ['head', 0, 0.42], ['armR', 0, -0.6], ['elbowR', 0, -0.9]]);
    if(u > 1.3) { const b = Math.max(0, Math.sin((u - 1.3) / 0.25 * Math.PI)); o.kneeL[0] -= 0.12 * b; o.kneeR[0] -= 0.12 * b; } }},
  /* 🥁 drum.taiko — story: the Summit drum, uncovered at last (Hanami) · Gorogoro's rain count at the tower (T3). Wide low stance, a stick in each hand:
     don (right) … don (left) … DON — both sticks up high and down together (contact = the big third beat: the rain cloud grows / the festival starts),
     a shout, the sticks rest on the drum. 2.4 s. Beat times for the sound: MotionFarm.TAIKO = [0.55, 1.15, 1.92]. */
  'drum.taiko': {fit: false, len: 2.4, at: 1.92, ease: 22, face: [[0.05, 'determined'], [0.55, 'effort'], [1.15, 'effort'], [1.5, 'determined'], [1.92, 'joy'], [2.25, 'proud']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const on = bw(u, 0.02, 0.25, 2.2, 2.4), r1 = bw(u, 0.12, 0.42, 0.46, 0.55), h1 = bw(u, 0.48, 0.55, 0.62, 0.8), l1 = bw(u, 0.68, 1.02, 1.06, 1.15), h2 = bw(u, 1.08, 1.15, 1.22, 1.4);
    const r3 = bw(u, 1.3, 1.72, 1.78, 1.86), h3 = bw(u, 1.82, 1.92, 2.1, 2.3);
    const HI = TV(A, -2.7, -2.55), HO = TV(A, 0.5, 0.5);
    LL(on, [['legL', 0, -0.38], ['legR', 0, 0.3], ['kneeL', 0, 0.5], ['kneeR', 0, 0.4], ['ankleL', 0, -0.15], ['ankleR', 0, -0.3], ['body', 0, 0.06], ['chest', 0, 0.06],
      ['armR', 0, -1.05], ['armR', 2, 0.2], ['elbowR', 0, -0.7], ['armL', 0, -1.05], ['armL', 2, -0.2], ['elbowL', 0, -0.7]]);   /* sticks ready over the drum skin */
    const up = (S2, w, hi) => LL(w, [['arm' + S2, 0, hi], ['arm' + S2, 2, S2 === 'R' ? HO : -HO], ['elbow' + S2, 0, -0.55], ['wrist' + S2, 0, -0.4]]);
    const hit = (S2, w) => LL(w, [['arm' + S2, 0, -1.25], ['arm' + S2, 2, S2 === 'R' ? 0.18 : -0.18], ['elbow' + S2, 0, -0.2], ['wrist' + S2, 0, 0.4]]);
    up('R', r1, HI); hit('R', h1); up('L', l1, HI); hit('L', h2); up('R', r3, HI - 0.12); up('L', r3, HI - 0.12); hit('R', h3); hit('L', h3);
    LL(r3, [['chest', 0, -0.14], ['head', 0, -0.12]]); LL(h3, [['chest', 0, 0.3], ['head', 0, 0.12], ['kneeL', 0, 0.55], ['kneeR', 0, 0.45]]);
    if(h1 > 0.5 || h2 > 0.5) o.chest[1] += 0.08 * (h1 - h2); }},
  /* 🐰 mochi.pound — story: full moon on Moon Mochi Isle, the Rabbit turns the mochi in the stone usu and you pound with the big wooden kine. Both hands on the
     handle, swing it UP over the right shoulder, DOWN into the mortar (contact = the first thump: "yoisho!"), lift it clear and hold while the Rabbit turns
     (its hand goes in only while MotionFarm.mochiBeat(t).turn is true), again. Loops: CH.act(A, 'mochi.pound', sec) · 1.6 s a pound. */
  'mochi.pound': {fit: false, len: 1.6, at: 0.72, ease: 20, face: [[0.05, 'determined'], [0.5, 'effort'], [0.72, 'joy'], [1.1, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = loopLen(A, 'mochi.pound', 1.6), on = bw(u, 0, 0.2, len - 0.25, len + 0.01), v = u % 1.6;
    const up = bw(v, 0.0, 0.42, 0.52, 0.64), dn = bw(v, 0.56, 0.7, 0.82, 1.0), hold = bw(v, 0.85, 1.05, 1.45, 1.6), e = on;
    LL(e, [['armR', 0, -0.95], ['armR', 2, 0.1], ['elbowR', 0, -0.5], ['armL', 0, -1.0], ['armL', 2, 0.2], ['elbowL', 0, -0.55], ['legL', 0, -0.3], ['kneeL', 0, 0.3], ['kneeR', 0, 0.3]]);
    LL(Math.min(e, up), [['armR', 0, TV(A, -2.15, -2.55)], ['armR', 2, TV(A, 0.95, 0.95)], ['elbowR', 0, TV(A, -0.9, -0.9)], ['armL', 0, TV(A, -1.2, -1.2)], ['armL', 2, TV(A, 0.45, 0.4)],
      ['elbowL', 0, TV(A, -1.5, -1.45)], ['wristR', 0, -0.4], ['chest', 0, -0.14], ['chest', 1, TV(A, 0.45, 0.22)], ['kneeL', 0, 0.12], ['kneeR', 0, 0.18]]);
    LL(Math.min(e, dn), [['armR', 0, -1.0], ['armR', 2, 0.05], ['elbowR', 0, -0.18], ['armL', 0, -0.95], ['armL', 2, 0.15], ['elbowL', 0, -0.3], ['wristR', 0, 0.35],
      ['chest', 0, 0.42], ['body', 0, 0.12], ['head', 0, 0.3], ['legL', 0, -0.42], ['kneeL', 0, 0.48], ['kneeR', 0, 0.42]]);
    LL(Math.min(e, hold), [['armR', 0, -1.3], ['elbowR', 0, -0.55], ['armL', 0, -1.25], ['elbowL', 0, -0.65], ['chest', 0, 0.12], ['head', 0, 0.3]]);
    if(dn > 0.3 && v < 0.9) o.body[0] += 0.04 * Math.sin(Math.min(1, (v - 0.68) / 0.2) * Math.PI); }},
  /* 🧺 picnic.sit — story: Hanami, both villages on one mat under the blossoms. Kneel down onto the mat and sit back on the heels (seiza) (contact = seated),
     then eat: the bento bowl in the left hand at the chest, chopsticks in the right, a bite (the sticks stop at the mouth, the hand stays below the chin), chew, a happy
     look up at the petals, again. Loops: CH.act(A, 'picnic.sit', sec) · the last 0.9 s stands back up. 3.4 s by default. */
  'picnic.sit': {fit: false, len: 3.4, at: 1.0, ease: 12, face: [[0.05, 'happy'], [1.0, 'content'], [1.6, 'joy'], [2.4, 'content'], [3.0, 'happy']], fn(o, u, A, L, bw){ const LL = LLof(L);
    const len = loopLen(A, 'picnic.sit', 3.4), on = bw(u, 0.05, 0.95, len - 0.9, len), eat = bw(u, 0.9, 1.2, len - 1.05, len - 0.8), v = Math.max(0, u - 1.2) % 1.8;
    const ON2 = bw(u, 0.35, 0.95, len - 1.3, len - 0.7); LL(ON2, [['ankleL', 0, 1.1], ['ankleR', 0, 1.1]]);   /* toes flat behind; they come back first when standing up */
    LL(on, [['legL', 0, -0.95], ['legR', 0, -0.95], ['kneeL', 0, 2.5], ['kneeR', 0, 2.5], ['legL', 2, 0.04], ['legR', 2, -0.04],
      ['body', 0, 0.1], ['chest', 0, 0.02], ['armR', 0, -0.4], ['armR', 2, -0.05], ['elbowR', 0, -0.7], ['armL', 0, -0.4], ['armL', 2, 0.05], ['elbowL', 0, -0.7]]);   /* hands on the thighs */
    const bite = bw(v, 0.15, 0.45, 0.6, 0.85), chew = bw(v, 0.7, 0.85, 1.25, 1.4), up = bw(v, 1.2, 1.4, 1.6, 1.8);
    LL(Math.min(on, eat), [['armL', 0, -0.85], ['armL', 2, 0.18], ['elbowL', 0, TV(A, -1.65, -1.35)], ['wristL', 0, 0.2], ['armR', 0, -0.75], ['armR', 2, -0.12], ['elbowR', 0, TV(A, -1.4, -1.15)], ['wristR', 0, 0.25], ['head', 0, 0.22]]);
    LL(Math.min(on, eat, bite), [['armR', 0, TV(A, -1.05, -0.95)], ['armR', 2, 0.05], ['elbowR', 0, TV(A, -1.85, -1.45)], ['wristR', 0, -0.2], ['head', 0, 0.12], ['chest', 0, 0.12]]);
    if(chew > 0 && eat > 0.5) o.head[0] += 0.04 * Math.sin((v - 0.7) * 30) * chew;
    LL(Math.min(on, eat, up), [['head', 0, -0.32], ['chest', 0, -0.06]]);
    if(A.tri) o.air -= 0.045 * ON2 * ON2;   /* 🦶 Tripo: the long pointed foot sits higher than ThreeChibi's ankle/foot ground guess → let the knees down onto the mat (Pose Check PC-FLOAT) */
    if(u < 0.95) o.air += TV(A, 0.02, AIRT) * Math.sin(SS(0.15, 0.95, u) * Math.PI);   /* lower down gently onto the knees */
    if(u > len - 0.95) o.air += TV(A, 0.035, AIRT) * Math.sin(SS(len - 0.95, len - 0.1, u) * Math.PI);   /* a little push up off the heels as the kid stands (toes never dig into the mat) */ }}};
/* 🥁 the three taiko beats (seconds into drum.taiko): don … don … DON (the contact) */
const TAIKO = [0.55, 1.15, 1.92];
/* 🐰 mochiBeat(t) — t = seconds into mochi.pound: {n: pounds so far, turn: true while the mallet is up and clear (the partner's hand may go in to turn the mochi)} */
function mochiBeat(t){ const c = Math.floor(t / 1.6), v = t - c * 1.6; return {n: c + (v >= 0.72 ? 1 : 0), turn: v >= 0.92 && v <= 1.42}; }
Object.assign(ACTS, W2, W3, I2);
function add(CH){ if(!CH || !CH.addAct || CH.__mf) return CH; CH.__mf = 1; MF.last = CH; for(const k in ACTS) CH.addAct(k, ACTS[k]); return CH; }
const TC = window.ThreeChibi; let MF;
if(TC && TC.make && !TC.make.__mf){ const mk = TC.make; TC.make = function(K){ return add(mk.apply(this, arguments)); }; TC.make.__mf = 1; }
MF = window.MotionFarm = {VERSION: 'mo-59', ACTS, add, names: Object.keys(ACTS), breath, carryBasket, packOn, climbRise, TAIKO, mochiBeat, I2: Object.keys(I2)};
})();
