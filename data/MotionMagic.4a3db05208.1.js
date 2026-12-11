
/* 🪄 MotionMagic (🎬 Motion chat, mo-39, 2026-11-29) — the MAGIC SET: 🎩 palm trick · 🪙 vanish + reappear in the hand · 🐰 pop from the hat + ✋ the held-thing hook.
   Asked by ⚫⚪ GOpalm (gp-0: place a stone · capture · Hopdini hint) — usable by every game (cards · coins · any small thing). Plan + look tests: Motion rules §119 (v1) · §120 (as built).
   🧍 REAL ARMS (Aowu 2026-11-29 02:03 + 02:06 "A then B"): the flat look, but each arm on its REAL shoulder — facing right the RIGHT arm comes from the screen-LEFT
      shoulder and crosses OVER the body, the LEFT arm (screen-right) stays BEHIND it; facing left = the exact mirror. = the mo-36 walk's flat cheat (hips + chest 10°,
      head flat + AvatarKit's face slide) drawn by MotionTurn with the opt-in pose field farBack (the far arm never comes round in front). The crossing arm reaches toward
      us, so its "forward" reads as "up": the arm angle is lowered (0.3 + (a − 0.3) × 0.55, elbow × 0.8) so the hand stays at the chest, never over the face.
   USE   Motion.need('magic', ok => …)   (online = ONE Motion.sources line, Code.gs INCLUDE_LAZY_ AvatarKit · inline offline + in the harness)
         const run = Acting.play(who, 'magic.palm', {t0, onContact});                       // magic.palm · magic.vanish · magic.hat (⏸ holds) → magic.hat.back
         const H = Motion.magicDraw(g, who, x, y, k, run, t, {to: [bx, by], from: [[x, y]…], paint: Motion.HELD.stone({col: 'b'}), guest, calm, day});
              → draws the avatar (real arms, mirrored when who.dir < 0) + the held thing + the targets (gasp → poof) + FX + the hat and its guest. Returns {items, events, hand}.
              While a magic act plays, the KIT draws its thing (the stone in the hand / flying / snapping on the point, the captured stones until they poof) — hide your own copies.
         Motion.magicAt(run, t, {hand, to, from, r, dir}) → the numbers only (pure: same run + t = same answer) · Motion.magicEvents(run) → [[name, s]] (palm: release · move ·
         vanish: gasp · capture · palm · pocket · hat: tap · pop) · Motion.vanishAt(points, t, {t0, r, k}) = the board-only half (no avatar: gasp → poof, ≤ 1 poof per 6)
         Motion.realArms(P) → the pose drawn with real arms (for round B: every flat act) · Motion.HELD.stone({col: 'b' | 'w'}) · coin() · card({col}) · or (g, x, y, r, s) => {…}
   Adds new names only (acts magic.* · poses mg.* · Motion.magicDraw / magicAt / magicEvents / vanishAt / realArms / HELD / MAGIC). Old acts never change. */
(function () {
const M = window.Motion; if (!M || typeof Acting === 'undefined' || !Acting.add) return;
if (M.MAGIC) return;   // asked twice = once
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u;
const backOut = u => { const s = 1.9; u -= 1; return u * u * ((s + 1) * u + s) + 1; }, outQ = u => 1 - (1 - u) * (1 - u), inQ = u => u * u, sine = u => 0.5 - 0.5 * Math.cos(Math.PI * u);

Acting.add({poses: {
  // 🎩 palm trick — facing right: armR + = forward · elbowR + folds · wristR + = the hand tips down
  'mg.pl-ready':    {farBack: 1, armR: 0.85, elbowR: 0.95, wristR: -0.35, handR: 'open', armL: -0.15, elbowL: 0.35, nod: 0.12, neckTilt: 0.06, legL: 0.08},
  'mg.pl-close':    {farBack: 1, armR: 0.2, elbowR: 1.65, wristR: 0.45, handR: 'fist', armL: -0.35, elbowL: 0.55, bend: -0.06, shift: -2, twist: -0.25, nod: -0.04, legL: 0.12, legR: -0.06, kneeR: 0.1},
  'mg.pl-flick':    {farBack: 1, armR: 1.4, elbowR: 0.08, wristR: -0.55, handR: 'open', armL: -0.6, elbowL: 0.4, bend: 0.16, shift: 2.5, twist: 0.12, legL: 0.32, legR: -0.12, kneeL: 0.2, nod: 0.1},
  'mg.pl-flourish': {farBack: 1, armR: 1.45, elbowR: 0.25, wristR: 0.85, handR: 'open', armL: -0.3, elbowL: 0.5, bend: 0.02, shift: 0.8, legL: 0.15, nod: -0.1, neckTilt: -0.08},
  // 🪙 vanish + reappear — the hand floats over the targets, two fingers up, SNAP down, palm up, then into the pocket
  'mg.vn-over':     {farBack: 1, armR: 1.25, elbowR: 0.45, wristR: 0.35, handR: 'open', armL: -0.2, elbowL: 0.4, bend: 0.06, nod: 0.14, legL: 0.12},
  'mg.vn-up':       {farBack: 1, armR: 1.5, elbowR: 0.75, wristR: -0.2, handR: 'peace', armL: -0.25, elbowL: 0.5, bend: -0.05, shift: -1, nod: -0.06, legL: 0.1, kneeR: 0.08},
  'mg.vn-snap':     {farBack: 1, armR: 1.35, elbowR: 0.15, wristR: 0.45, handR: 'point', armL: -0.5, elbowL: 0.35, bend: 0.12, shift: 2, legL: 0.28, legR: -0.08, kneeL: 0.15},
  'mg.vn-show':     {farBack: 1, armR: 1.05, elbowR: 1.0, wristR: -0.4, handR: 'open', armL: -0.15, elbowL: 0.4, nod: 0.16, neckTilt: 0.1, legL: 0.08},
  'mg.vn-pocket':   {farBack: 1, armR: 0.12, elbowR: 0.35, wristR: 0.2, handR: 'fist', armL: 0.12, elbowL: 0.3, nod: 0.02, legL: 0.03},
  // 🐰 pop from the hat — the OFF hand (L) holds the hat upside down at the waist, the main hand covers · taps · springs up
  'mg.ht-hold':     {farBack: 1, armR: 0.42, elbowR: 0.4, wristR: 0.2, handR: 'grip', armL: -0.25, elbowL: 0.55, handL: 'open', nod: 0.16, legL: 0.06},
  'mg.ht-tap':      {farBack: 1, armR: 0.44, elbowR: 0.42, wristR: 0.2, handR: 'grip', armL: -2.05, elbowL: 1.25, wristL: 0.3, handL: 'point', nod: 0.12, shift: -1, kneeR: 0.08},
  'mg.ht-pop':      {farBack: 1, armR: 0.5, elbowR: 0.38, wristR: 0.15, handR: 'grip', armL: -2.85, elbowL: 0.25, wristL: -0.3, handL: 'open', bend: -0.1, nod: -0.12, shift: -1.5, legL: 0.12, legR: -0.05, sy: 1.02},
  'mg.ht-show':     {farBack: 1, armR: 0.44, elbowR: 0.4, wristR: 0.2, handR: 'grip', armL: -2.2, elbowL: 0.2, wristL: -0.45, handL: 'open', bend: 0.04, nod: 0.06, neckTilt: 0.1, shift: 1},
  'mg.ht-rest':     {farBack: 1, armR: 0.42, elbowR: 0.4, wristR: 0.2, handR: 'grip', armL: -0.2, elbowL: 0.4, handL: 'open', nod: 0.1}
}, acts: {
  'magic.palm':   {tags: ['magic', 'place', 'trick', 'player'], share: true, weight: 'light', overlap: {elbowR: 30, wristR: 45}, lead: 'hand → elbow (30) → wrist (45) → step', about: '🎩 Palm trick: palm up → the hand closes and turns away (hidden) → FLICK, it snaps on the spot → glove flourish',
    beats: [{pose: 'mg.pl-ready', face: 'cheeky', ms: 240, ease: 'sineOut'}, {pose: 'mg.pl-close', face: 'focused', ms: 220, hold: 90},
      {pose: 'mg.pl-flick', face: 'cheeky', ms: 110, tr: 80, contact: true, stop: 60, ease: 'quadIn'}, {pose: 'mg.pl-flourish', face: 'proud', ms: 280, ease: 'backOut'}, {pose: 'idle', face: 'happy', ms: 240, ease: 'sineInOut'}]},
  'magic.vanish': {tags: ['magic', 'capture', 'trick', 'player'], share: true, weight: 'light', overlap: {elbowR: 30, wristR: 45}, lead: 'hand → elbow (30) → wrist (45)', about: '🪙 Vanish + reappear: fingers up (they gasp) → SNAP, poof → they pop into your palm → into the pocket',
    beats: [{pose: 'mg.vn-over', face: 'cheeky', ms: 200, ease: 'sineOut'}, {pose: 'mg.vn-up', face: 'cheeky', ms: 240, hold: 100},
      {pose: 'mg.vn-snap', face: 'joy', ms: 120, tr: 70, contact: true, stop: 70, ease: 'quadIn'}, {pose: 'mg.vn-show', face: 'delighted', ms: 380, ease: 'backOut'}, {pose: 'mg.vn-pocket', face: 'proud', ms: 320, ease: 'sineInOut'}]},
  'magic.hat':    {tags: ['magic', 'hint', 'pet', 'player'], share: true, weight: 'light', hold: 'keep', overlap: {elbowL: 40}, lead: 'free hand → elbow (40) → the hat → the guest', about: '🐰 Pop from the hat: hat out in the main hand → magic finger (it wobbles) → POP, ta-da hand up → present it → it bobs (holds; .back drops it in)',
    beats: [{pose: 'mg.ht-hold', face: 'cheeky', ms: 240, ease: 'sineOut'}, {pose: 'mg.ht-tap', face: 'focused', ms: 260, hold: 80},
      {pose: 'mg.ht-pop', face: 'joy', ms: 140, tr: 70, contact: true, stop: 50, ease: 'quadIn'}, {pose: 'mg.ht-show', face: 'proud', ms: 360, ease: 'backOut'}, {pose: 'mg.ht-rest', face: 'happy', ms: 300, ease: 'sineInOut'}]},
  'magic.hat.back': {tags: ['magic', 'hint', 'player'], share: true, weight: 'light', lead: 'hat dips → the guest sinks', about: '🐰 back in the hat: a small dip, it sinks in, the hat goes home',
    beats: [{pose: 'mg.ht-rest', face: 'happy', ms: 60}, {pose: 'mg.ht-hold', face: 'content', ms: 220, contact: true, tr: 160, ease: 'sineIn'}, {pose: 'idle', face: 'happy', ms: 300, ease: 'sineInOut'}]}
}}, {by: '🎬 Motion chat', block: 'magic', game: 'gopalm', date: '2026-11-29', file: 'MotionMagic'});

// ---------- ✋ held things: painters (cel: rim · main · light band · glint — no font, no emoji) ----------
const rim = (g, w) => { g.lineWidth = w; g.lineJoin = 'round'; g.strokeStyle = '#2B2233'; g.stroke(); };
const HELD = {
  stone: (o) => (g, x, y, r, s) => { o = o || {}; const W = o.col === 'w'; g.save(); g.translate(x, y); g.scale(s.sx || 1, s.sy || 1);
    g.fillStyle = 'rgba(30,20,40,0.22)'; g.beginPath(); g.ellipse(0, r * 0.55, r * 0.95, r * 0.35, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(0, 0, r, r * 0.86, 0, 0, 7); g.fillStyle = W ? '#F3EEE4' : '#26222E'; g.fill(); rim(g, Math.max(1, r * 0.16));
    g.beginPath(); g.ellipse(0, r * 0.18, r * 0.86, r * 0.6, 0, 0, Math.PI); g.fillStyle = W ? '#DCD3C3' : '#17141D'; g.fill();
    g.beginPath(); g.ellipse(-r * 0.32, -r * 0.34, r * 0.42, r * 0.2, -0.5, 0, 7); g.fillStyle = W ? '#FFFFFF' : '#5E5A78'; g.fill();
    g.beginPath(); g.arc(-r * 0.5, -r * 0.42, r * 0.1, 0, 7); g.fillStyle = '#FFFFFF'; g.fill();
    if (W) { g.globalAlpha = 0.35; g.beginPath(); g.ellipse(r * 0.25, r * 0.1, r * 0.4, r * 0.25, 0.4, 0, 7); g.fillStyle = '#F7D6E8'; g.fill(); }   // pearly
    if (s.face) { const e = s.face; g.globalAlpha = 1; g.fillStyle = W ? '#2B2233' : '#FFFFFF';   // 😮 a gasp on the stone (GOpalm's face stones get MotionFeel faces)
      [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * r * 0.3, -r * 0.08, r * 0.1, r * (e > 0.5 ? 0.17 : 0.1), 0, 0, 7); g.fill(); });
      g.beginPath(); g.ellipse(0, r * 0.3, r * 0.12 * (0.5 + e), r * 0.16 * (0.3 + e), 0, 0, 7); g.fill(); }
    g.restore(); },
  coin: () => (g, x, y, r, s) => { g.save(); g.translate(x, y); g.scale((s.sx || 1) * (s.spin == null ? 1 : Math.max(0.12, Math.abs(Math.cos(s.spin)))), s.sy || 1);
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#E2A524'; g.fill(); rim(g, Math.max(1, r * 0.15));
    g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.fillStyle = '#FFC93C'; g.fill(); g.lineWidth = r * 0.08; g.strokeStyle = '#C98A1C'; g.stroke();
    g.beginPath(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.18 : r * 0.42, a = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fillStyle = '#FFF1B8'; g.fill();
    g.beginPath(); g.ellipse(-r * 0.4, -r * 0.45, r * 0.26, r * 0.11, -0.7, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); g.restore(); },
  card: (o) => (g, x, y, r, s) => { o = o || {}; g.save(); g.translate(x, y); g.rotate(s.rot || 0); g.scale(s.sx || 1, s.sy || 1); const w = r * 1.35, h = r * 1.9;
    const rr = (x0, y0, w0, h0, q) => { g.beginPath(); g.moveTo(x0 + q, y0); g.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, q); g.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, q); g.arcTo(x0, y0 + h0, x0, y0, q); g.arcTo(x0, y0, x0 + w0, y0, q); g.closePath(); };
    rr(-w / 2, -h / 2, w, h, r * 0.25); g.fillStyle = '#FFFDF6'; g.fill(); rim(g, Math.max(1, r * 0.13));
    rr(-w / 2 + r * 0.18, -h / 2 + r * 0.18, w - r * 0.36, h - r * 0.36, r * 0.16); g.lineWidth = r * 0.07; g.strokeStyle = '#E45B6E'; g.stroke();
    g.beginPath(); g.moveTo(0, -r * 0.55); g.lineTo(r * 0.38, 0); g.lineTo(0, r * 0.55); g.lineTo(-r * 0.38, 0); g.closePath(); g.fillStyle = o.col || '#E8344F'; g.fill(); g.restore(); }
};

// ---------- the top hat + the guest (STAND-INS: GOpalm draws the real 🐰 Hopdini in GOpalmArt) ----------
function hat(g, x, y, r, s, back) {   // upside down: x, y = the hand grip at the crown's bottom · back = only the far rim + the inside (drawn BEFORE the guest)
  g.save(); g.translate(x, y); g.rotate(s.rot || 0); g.scale(s.sx || 1, s.sy || 1); const w = r, top = -r * 1.1;
  if (back) { g.beginPath(); g.ellipse(0, top, w * 1.45, w * 0.42, 0, Math.PI, 0); g.fillStyle = '#2E2838'; g.fill(); rim(g, Math.max(1, r * 0.1));
    g.beginPath(); g.ellipse(0, top, w * 0.95, w * 0.26, 0, 0, 7); g.fillStyle = '#120E18'; g.fill(); g.restore(); return; }
  g.beginPath(); g.moveTo(-w * 0.95, top); g.lineTo(-w * 0.82, 0); g.quadraticCurveTo(0, w * 0.22, w * 0.82, 0); g.lineTo(w * 0.95, top); g.closePath(); g.fillStyle = '#2E2838'; g.fill(); rim(g, Math.max(1, r * 0.1));
  g.beginPath(); g.moveTo(-w * 0.92, top + w * 0.28); g.lineTo(w * 0.92, top + w * 0.28); g.lineTo(w * 0.9, top + w * 0.5); g.lineTo(-w * 0.9, top + w * 0.5); g.closePath(); g.fillStyle = '#D8344B'; g.fill();
  g.beginPath(); g.moveTo(-w * 0.55, top + w * 0.65); g.lineTo(-w * 0.5, -w * 0.15); g.lineWidth = w * 0.12; g.strokeStyle = 'rgba(255,255,255,0.22)'; g.stroke();
  g.beginPath(); g.ellipse(0, top, w * 1.45, w * 0.42, 0, 0, Math.PI); g.fillStyle = '#3B3448'; g.fill(); rim(g, Math.max(1, r * 0.1));
  g.restore(); }
function bunny(g, x, y, r, s) {   // x, y = where it comes out (the hat opening) · s.up 0…1.3 how far out · s.ear (flop −1…1) · s.sx / sy squash
  const up = s.up || 0; if (up <= 0.02) return; g.save(); g.translate(x, y - up * r * 1.25); g.scale(s.sx || 1, s.sy || 1);
  const ear = (d) => { g.save(); g.translate(d * r * 0.3, -r * 0.62); g.rotate(d * 0.18 + (s.ear || 0) * d * 0.5); g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.22, r * 0.62, 0, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); rim(g, Math.max(1, r * 0.09));
    g.beginPath(); g.ellipse(0, -r * 0.52, r * 0.1, r * 0.44, 0, 0, 7); g.fillStyle = '#FFB3C6'; g.fill(); g.restore(); };
  ear(-1); ear(1);
  g.beginPath(); g.ellipse(0, 0, r * 0.72, r * 0.62, 0, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); rim(g, Math.max(1, r * 0.09));
  g.fillStyle = '#2B2233'; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * r * 0.26, -r * 0.08, r * 0.08, r * (s.blink ? 0.02 : 0.12), 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(d * r * 0.26 - r * 0.03, -r * 0.13, r * 0.03, 0, 7); g.fill(); g.fillStyle = '#2B2233'; });
  g.beginPath(); g.ellipse(0, r * 0.1, r * 0.08, r * 0.06, 0, 0, 7); g.fillStyle = '#FF7FA0'; g.fill();
  g.fillStyle = 'rgba(255,120,150,0.35)'; [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * r * 0.45, r * 0.12, r * 0.12, r * 0.07, 0, 0, 7); g.fill(); });
  if (up > 0.7) { [-1, 1].forEach(d => { g.beginPath(); g.ellipse(d * r * 0.48, r * 0.6, r * 0.17, r * 0.13, 0, 0, 7); g.fillStyle = '#FFFFFF'; g.fill(); rim(g, Math.max(1, r * 0.08)); }); }   // paws on the rim
  g.restore(); }

// ---------- ✋ where the thing is this frame (pure: same run + t = same answer) ----------
// o = {hand: [x, y] (the hand this frame), to: [x, y] (palm: the target spot), from: [[x, y]…] (vanish: the targets), pocket: [x, y], hip: [x, y], r}
function beatT(run, i) { return run.start[i] / 1000 + (run.t0 || 0); }
function contactT(run) { return run.contactT; }   // 🐞 mo-43 (GOpalm gp-r1 note): Acting.play's run.contactT is already absolute (t0 + contactMs) — adding run.t0 again made a t0 > 0 trick land t0 s late
function magicAt(run, t, o) {
  const ct = contactT(run), out = {items: [], fx: [], events: []}, r = o.r || 4;
  const id = o.act || (typeof run.act === 'string' ? run.act : '');
  if (id === 'magic.palm') {
    const rel = ct - 0.5 * (run.D[2].tr || 80) / 1000, b1 = beatT(run, 1);
    if (t < b1 + 0.4 * (beatT(run, 2) - b1)) { const hide = t < b1 ? 0 : clamp((t - b1) / (0.4 * (beatT(run, 2) - b1)), 0, 1);   // 🤏 the fist closes over it
      out.items.push({x: o.hand[0], y: o.hand[1] - r * 0.9 * (1 - hide), s: 1 - hide * hide, layer: 'hand', state: hide > 0 ? 'hiding' : 'show'}); }
    else if (t < rel) out.items.push({state: 'hidden'});
    else if (t < ct) { const u = (t - rel) / (ct - rel), e = inQ(u), hx = o.hand[0], hy = o.hand[1];   // 🎯 flies off the fingertips, a low arc, faster at the end (strike = slow → fast)
      out.items.push({x: lerp(hx, o.to[0], e), y: lerp(hy, o.to[1], e) - Math.sin(Math.PI * u) * r * 3, s: 1, state: 'fly', layer: 'air', trail: [[hx, hy], [lerp(hx, o.to[0], e * 0.6), lerp(hy, o.to[1], e * 0.6) - Math.sin(Math.PI * u * 0.6) * r * 3]]}); }
    else { const u = clamp((t - ct) / 0.16, 0, 1), sq = u < 1 ? Math.sin(Math.PI * u) * (1 - u) : 0;   // 💥 SNAP: squash → overshoot → still
      out.items.push({x: o.to[0], y: o.to[1], s: 1, sx: 1 + 0.32 * sq, sy: 1 - 0.28 * sq, state: 'placed'});
      out.fx.push({kind: 'tock', t0: ct, x: o.to[0], y: o.to[1]}, {kind: 'glint', t0: ct + 0.03, x: o.to[0] + r * 0.6, y: o.to[1] - r * 1.3, r: r * 0.9});
      out.fx.push({kind: 'glint', t0: beatT(run, 3) + 0.02, x: o.hand[0] + (o.dir || 1) * r * 1.2, y: o.hand[1] - r * 1.4, r: r * 0.8, at: 'hand'}); }
    out.events.push(['release', rel], ['move', ct]);
  }
  if (id === 'magic.vanish') {
    const b1 = beatT(run, 1), b3 = beatT(run, 3), b4 = beatT(run, 4), pop = b3 + 0.05;
    const NF = (o.from || []).length, st = NF > 1 ? Math.min(0.06, 0.12 / (NF - 1)) : 0;   // every target gasps before the snap
    (o.from || []).forEach((p, n) => { if (t < ct) { const g = t < b1 ? 0 : clamp((t - b1 - n * st) / 0.18, 0, 1), jig = g > 0 ? Math.sin((t - b1) * 34 + n) * 0.6 : 0;   // 😮 GASP: stretch up, tremble
        out.items.push({x: p[0] + jig, y: p[1] - g * r * 0.5, s: 1, sx: 1 - 0.08 * g, sy: 1 + 0.16 * g, face: g, state: g > 0 ? 'gasp' : 'board'}); }
      if (n % 6 === 0) { const grp = o.from.slice(n, n + 6), cx = grp.reduce((a, q) => a + q[0], 0) / grp.length, cy = grp.reduce((a, q) => a + q[1], 0) / grp.length;   // ≤ 1 poof per 6 targets (P8)
        out.fx.push({kind: 'poof', t0: ct + (n / 6) * Math.max(st, 0.04), x: cx, y: cy - r * 0.4, size: grp.length > 1 ? 0.62 : 0.5, ks: 0.3, calm: o.calm, day: o.day}); } });
    const N = (o.from || []).length || 1;
    if (t >= pop) { const u = clamp((t - pop) / 0.2, 0, 1), s = backOut(u), pk = t < b4 ? 0 : clamp((t - b4) / (Math.max(0.05, run.D[4].ms / 1000)), 0, 1);
      for (let n = 0; n < N; n++) { const off = (n - (N - 1) / 2) * r * 1.5;   // 🫳 they pop up in the palm, side by side, then ride the hand into the pocket and shrink in
        if (pk < 0.75) out.items.push({x: o.hand[0] + off * (1 - pk), y: o.hand[1] - r * 0.95 * (1 - pk) - Math.max(0, 1 - u) * r, s: s * (1 - outQ(clamp((pk - 0.45) / 0.3, 0, 1))), layer: 'hand', state: pk > 0 ? 'pocket' : 'palm'}); }
      out.fx.push({kind: 'puff', t0: pop - 0.02, x: o.hand[0], y: o.hand[1] - r, size: 0.35, at: 'hand'}, {kind: 'glint', t0: pop + 0.08, x: o.hand[0] + r, y: o.hand[1] - r * 2.2, r: r * 0.9, at: 'hand'});
    }
    out.events.push(['gasp', b1], ['capture', ct], ['palm', pop], ['pocket', b4 + 0.7 * run.D[4].ms / 1000]);
  }
  if (id === 'magic.hat') {   // the hat rides the OFF hand · the guest springs out at contact
    const b1 = beatT(run, 1), b2 = beatT(run, 2), b3 = beatT(run, 3), b4 = beatT(run, 4);
    let wob = 0; if (t >= b1 && t < ct) { const u = (t - b1) / (ct - b1); wob = Math.sin(u * Math.PI * 5) * (1 - u * 0.3) * 0.12; }
    let up = 0, sx = 1, sy = 1, ear = 0;
    if (t >= ct) { const u = t - ct; up = u < 0.12 ? outQ(u / 0.12) * 1.3 : u < 0.36 ? lerp(1.3, 0.95, sine((u - 0.12) / 0.24)) : 0.95 + Math.sin((u - 0.36) * 7) * 0.04 * Math.exp(-(u - 0.36) * 2);
      const st = u < 0.1 ? 1 - u / 0.1 : 0; sx = 1 - 0.18 * st; sy = 1 + 0.25 * st;   // stretch on the way out
      ear = u < 0.12 ? -0.6 : u < 0.5 ? -0.6 + 1.4 * sine((u - 0.12) / 0.38) : 0.8 - 0.3 * sine(clamp((u - 0.5) / 0.4, 0, 1)); }
    const hs = t >= ct ? 1 + 0.12 * Math.exp(-(t - ct) * 14) : 1;
    out.hat = {x: o.hand[0], y: o.hand[1] + r * 1.6, rot: wob, sx: hs, sy: 2 - hs, r: r * 2.2};
    out.guest = {up, sx, sy, ear, blink: t > ct + 0.9 && t < ct + 1.0};
    out.fx.push({kind: 'puff', t0: ct, x: o.hand[0], y: o.hand[1] - r * 2.6, size: 0.4}, {kind: 'glint', t0: ct + 0.06, x: o.hand[0] + r * 2.2, y: o.hand[1] - r * 6.2, r: r}, {kind: 'glint', t0: ct + 0.16, x: o.hand[0] - r * 2.4, y: o.hand[1] - r * 5, r: r * 0.7});
    out.events.push(['tap', b1 + 0.5 * (b2 - b1)], ['pop', ct]);
  }
  return out;
}
// draw the fx list (glint · puff · poof from MotionFX2 = the live FX Bible pieces · tock ring + pocket chip = draft)
function drawFx(g, list, t, k) { list.forEach(F => { if (t < F.t0) return;
  if (F.kind === 'tock') { const u = (t - F.t0) / 0.22; if (u > 1) return; g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#FFFFFF'; g.lineWidth = 2 * k * (1 - u) + 0.5; g.beginPath(); g.ellipse(F.x, F.y + 2 * k, (5 + 12 * outQ(u)) * k, (2 + 5 * outQ(u)) * k, 0, 0, 7); g.stroke(); g.restore(); return; }
  const E = M.fx(F.kind, {x: F.x, y: F.y, k: k * (F.ks || 0.75), r: F.r, size: F.size, t0: F.t0, calm: F.calm, day: F.day, seed: (Math.round(F.t0 * 1000) * 31 + Math.round(F.y) * 7) >>> 0}); M.drawFx(g, E, t); }); }   // FX seeded: the same t = the same picture (pure, and the same in a mirror)


// ---------- 🧍 real arms (the flat look, each arm on its real shoulder) ----------
const D10 = 10 * Math.PI / 180;
function realArms(P) {   // the crossing arm reaches toward us, so its 'forward' reads as 'up': lower it (≈ 0.55) so the hand stays at the chest, never over the face
  const Q = Object.assign({}, P, {hipYaw: D10, chestYaw: D10, headYaw: 1e-4, neckTurn: 0.6, farBack: 1});
  if (Q.armR != null && Q.armR > 0.3 && Q.armR < 2.3) { Q.armR = 0.3 + (Q.armR - 0.3) * 0.55; Q.elbowR = (Q.elbowR || 0) * 0.8; }
  return Q; }
function magicEvents(run) { const id = typeof run.act === 'string' ? run.act : ''; return magicAt(run, 0, {act: id, hand: [0, 0], handL: [0, 0], to: [0, 0], from: [[0, 0]]}).events.slice(); }
// ---------- ✋ one call a frame: avatar (real arms) + the thing + the targets + FX + the hat ----------
function magicDraw(g, who, x, y, k, run, t, o) {
  o = o || {}; const d = (who && who.dir) || 1, mir = p => p && [2 * x - p[0], p[1]], W = d < 0 ? Object.assign({}, who, {dir: 1}) : who, r = (o.r || 4.2) * k;
  g.save(); if (d < 0) { g.translate(2 * x, 0); g.scale(-1, 1); }   // facing left = the exact mirror of facing right
  const f = run.at(t), F = Object.assign({}, f, {pose: realArms(f.pose || {})});
  Acting.draw(g, W, x, y, k, F, Object.assign({t, noGlow: true}, o.draw || {}));
  const T = M.TURN && M.TURN.last, hp = sd => T && T.hands && T.hands[sd] ? [x + T.hands[sd][0] * k, y + T.hands[sd][1] * k] : [x + 12 * k, y - 40 * k];
  const HR = hp('R'), HL = hp('L'), id = typeof run.act === 'string' ? run.act : '';
  const to = d < 0 ? mir(o.to) : o.to, from = d < 0 ? (o.from || []).map(mir) : o.from;
  const mg = magicAt(run, t, {act: id, hand: HR, handL: HL, to: to || [HR[0] + 30 * k, y - 20 * k], from, r, dir: 1, calm: o.calm, day: o.day});
  const paint = o.paint || HELD.stone({col: 'b'}), tpaint = o.targetPaint || HELD.stone({col: 'w'});
  mg.items.forEach(i => { if (i.state === 'hidden' || (i.s != null && i.s <= 0.03)) return;
    if (i.trail) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineCap = 'round'; g.lineWidth = r * 1.2; g.globalAlpha = 0.6; g.beginPath(); g.moveTo(i.trail[1][0], i.trail[1][1]); g.lineTo(i.x, i.y); g.stroke(); g.restore(); }
    const p = id === 'magic.vanish' ? tpaint : paint; p(g, i.x, i.y, r * (i.s == null ? 1 : i.s), {sx: i.sx, sy: i.sy, face: i.face, state: i.state}); });
  if (mg.hat) { const hh = mg.hat, gp = o.guest || bunny; hat(g, hh.x, hh.y, hh.r, hh, true); gp(g, hh.x, hh.y - hh.r * 1.1 + 2, r * 1.8, mg.guest); hat(g, hh.x, hh.y, hh.r, hh, false); }
  drawFx(g, mg.fx, t, k);
  g.restore();
  return {items: mg.items.map(i => d < 0 && i.x != null ? Object.assign({}, i, {x: 2 * x - i.x}) : i), events: mg.events, hand: d < 0 ? mir(HR) : HR};
}
// ---------- 🪙 the board-only half (no avatar): gasp → poof, ≤ 1 poof per 6 ----------
function vanishAt(points, t, o) { o = o || {}; const t0 = o.t0 || 0, r = (o.r || 4.2) * (o.k || 1), N = points.length, st = N > 1 ? Math.min(0.06, 0.12 / (N - 1)) : 0, ct = t0 + 0.44, out = {items: [], fx: [], done: t >= ct + 1.1};
  points.forEach((p, n) => { if (t < ct) { const g = t < t0 ? 0 : clamp((t - t0 - n * st) / 0.18, 0, 1), jig = g > 0 ? Math.sin((t - t0) * 34 + n) * 0.6 : 0; out.items.push({x: p[0] + jig, y: p[1] - g * r * 0.5, s: 1, sx: 1 - 0.08 * g, sy: 1 + 0.16 * g, face: g, state: g > 0 ? 'gasp' : 'board'}); }
    if (n % 6 === 0) { const grp = points.slice(n, n + 6), cx = grp.reduce((a, q) => a + q[0], 0) / grp.length, cy = grp.reduce((a, q) => a + q[1], 0) / grp.length; out.fx.push({kind: 'poof', t0: ct + (n / 6) * Math.max(st, 0.04), x: cx, y: cy - r * 0.4, size: grp.length > 1 ? 0.62 : 0.5, ks: 0.3, calm: o.calm, day: o.day}); } });
  out.events = [['gasp', t0], ['capture', ct]]; return out; }

M.HELD = HELD; M.realArms = realArms; M.magicAt = magicAt; M.magicEvents = magicEvents; M.magicDraw = magicDraw; M.vanishAt = vanishAt;
M.MAGIC = {VERSION: 'mo-39', ACTS: ['magic.palm', 'magic.vanish', 'magic.hat', 'magic.hat.back'], HOLDS: ['magic.hat'], PAIRS: {'magic.hat': 'magic.hat.back'}, hat, bunny, drawFx, realArms};
if (M.needDef) M.needDef('magic', {has: () => !!M.MAGIC});
})();
