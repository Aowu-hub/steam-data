
(function(){
'use strict';
function make(TK, GK){
  const D2R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const LEVELS = ['basic', 'beginner', 'intermediate', 'hard', 'extreme', 'hardcore'];
  const LVN = {basic: '🌱 Basic', beginner: '🐣 Junior', intermediate: '🔦 Intermediate', hard: '⚡ Hard', extreme: '🌋 Extreme', hardcore: '💀 Hardcore'};
  /* §5 numbers · vMax re-solved after the javelin wing (pick 22): 3 ⭐ + 1 💚 at today's best angle ≈ the 💀 goal (node test) */
  const EV = {vMax: 18.4, kind: 'javelin'};
  const GOAL = {basic: 15, beginner: 19, intermediate: 23, hard: 28, extreme: 32, hardcore: 39};
  const WINDL = {basic: 0, beginner: 1, intermediate: 2, hard: 4, extreme: 5, hardcore: 6};
  const HELP = {basic: 2, beginner: 2, intermediate: 1, hard: 1, extreme: 0, hardcore: 0};
  /* World Athletics: runway 4 m · throwing arc radius 8 m · sector 28.96° from the arc's centre (8 m behind the arc) — NOT 34.92° (that is shot / discus / hammer) */
  const RULE = {arcR: 8, half: 14.48, runW: 4};
  const W = {start: 17, check: 7.5, block: 1.7};   /* run-up start · ✔ check mark · block foot (m behind the arc) */
  const REL = {x: -(W.block - 0.9), y: 0.35, z: 2.0};   /* the usual release point (ThrowKit coords: x forward from the arc, y right, z up) */
  const SIZES = [{n: 3, mult: 1}, {n: 5, mult: 1.25}, {n: 6, mult: 1.5}];
  const BOTS = [{name: 'Robo', em: '🤖', look: {skin: 3, hair: 2, outfit: 1, outfitColor: 2, oc2: 5}}, {name: 'Bolt', em: '⚡', look: {skin: 0, hair: 4, outfit: 2, outfitColor: 6, oc2: 1}},
    {name: 'Nova', em: '🌟', look: {skin: 2, hair: 11, outfit: 3, outfitColor: 1, oc2: 9}}];
  /* 🎮 modes (pick 24: the coming ones are shown as 🔜 cards) */
  const MODES = [{k: 'javelin', g: 'field', icon: '🗡️', name: 'Javelin', type: 'A track-and-field game', sub: 'Run, plant and launch the javelin', live: true},
    {k: 'shot', g: 'field', icon: '⚫', name: 'Shot put', type: 'A track-and-field game', sub: '🔜 Glide and push the heavy shot'},
    {k: 'hammer', g: 'field', icon: '🔨', name: 'Hammer', type: 'A track-and-field game', sub: '🔜 Spin, spin, spin — let go on time'},
    {k: 'discus', g: 'field', icon: '🥏', name: 'Discus', type: 'A track-and-field game', sub: '🔜 Turn and fling the flying disc'},
    {k: 'four', g: 'field', icon: '🏅', name: 'Fling Four', type: 'A track-and-field game', sub: '🔜 All 4 throws, one points total'},
    {k: 'target', g: 'bow', icon: '🏹', name: 'Flingbow', type: 'An archery game', sub: '🔜 Ends of 3 arrows at 4 distances'}];

  const measure = (x, y) => Math.hypot(x + RULE.arcR, y) - RULE.arcR;   /* landing mark → inside of the arc, along the line to the arc's centre */
  const inSector = (x, y) => Math.abs(Math.atan2(y, x + RULE.arcR)) <= RULE.half * D2R;
  const fly = (s, wind, rel) => { const r = rel || REL; return TK.path(TK.launch(r.x, r.y, r.z, s.v0, s.ang, s.side, EV.kind), {wind: wind || {x: 0, y: 0}}); };
  /* today's best angle (wind included) for a full-power throw — the honest aim grades against it */
  function reach(wind, rel){ const at = a => { const P = fly({v0: EV.vMax, ang: a, side: 0}, wind, rel); return measure(P.land.x, P.land.y); };
    let bA = 34, bD = -1; for(let a = 18; a <= 60; a += 1){ const d = at(a); if(d > bD){ bD = d; bA = a; } }
    for(let a = bA - 1; a <= bA + 1; a += 0.25){ const d = at(a); if(d > bD){ bD = d; bA = a; } }
    const P = fly({v0: EV.vMax, ang: bA, side: 0}, wind, rel); return {a: bA, d: bD, side: clamp(-Math.atan2(P.land.y, P.land.x + RULE.arcR) / D2R, -10, 10)}; }
  const LW = lv => (GK.LEVELS[lv] || GK.LEVELS.intermediate).win;
  const aimGrade = (ang, best, lv) => { const d = Math.abs(ang - best) / LW(lv); return d <= 2 ? 'P' : d <= 5 ? 'G' : d <= 9 ? 'g' : 'M'; };
  /* §3: the aim decides ANGLE + SIDE only; speed = vMax × (0.65 + 0.35 M) × S% × beat (GaugeKit.power) · the release grade tips the angle + side */
  function shot(aim, g, M, beats, sign){ const pw = GK.power({aim: g.aim, run: g.run, str: g.str, rel: g.rel}, M, beats), r = GK.release(g.rel || 'M', sign || 1);
    return {v0: EV.vMax * pw.v, ang: aim.ang - r.sign * r.ang, side: aim.side + r.side, form: pw.form, pw}; }
  const overRun = (lv, M, relGrade) => lv !== 'basic' && lv !== 'beginner' && M >= 0.85 && relGrade === 'M';   /* 💨 too fast + a late release = over the arc (🔦 and up) */
  function judge(land, lv, over){ if(!land) return {m: 0, foul: true, counts: true, out: true};
    const d = measure(land.x, land.y), out = !inSector(land.x, land.y), foul = out || !!over || d <= 0, shown = lv === 'basic' || lv === 'beginner';   /* 🐣 fouls shown, not counted · 🌱 none */
    return {m: Math.max(0, d), foul, counts: foul && !shown, out}; }
  const bestOf = p => (p.throws || []).reduce((b, t) => t.foul ? b : Math.max(b, t.m), 0);
  const stars = (best, form, lv) => best <= 0 ? 1 : 1 + (best >= GOAL[lv] ? 1 : 0) + (best >= GOAL[lv] && form >= 16 ? 1 : 0);   /* ⭐ finish · ⭐⭐ goal · ⭐⭐⭐ goal + form ≥ 16 / 20 */
  const rank = ps => ps.slice().sort((a, b) => { const A = a.throws.filter(t => !t.foul).map(t => t.m).sort((x, y) => y - x), B = b.throws.filter(t => !t.foul).map(t => t.m).sort((x, y) => y - x);
    for(let i = 0; i < 6; i++){ const d = (B[i] || 0) - (A[i] || 0); if(Math.abs(d) > 1e-6) return d; } return 0; });
  const order = (ps, size) => { const o = []; for(let n = 0; n < size; n++) ps.forEach(p => o.push({n, p})); return o; };   /* a real meet: everyone throws #1, then #2 … */
  const MOF = {P: 0.95, G: 0.8, g: 0.6, M: 0.4}, BEATS = {P: 3, G: 2, g: 1, M: 0}, AERR = {P: 1, G: 3.5, g: 7, M: 12};
  function botGrades(lv, seed, n){ const B = GK.bot(lv, (seed | 0) + n * 7), g = [B.press(), B.press(), B.press(), B.press()];
    return {g, M: MOF[g[1]], beats: BEATS[g[1]], aimErr: AERR[g[0]] * (n % 2 ? 1 : -1), sign: n % 3 ? 1 : -1}; }
  const score = (best, mult, lv) => Math.round(best * 100 * (mult || 1) * (lv === 'hardcore' ? 3 : 1));   /* centimetres × size × 💀 ×3 */
  const theme = size => '🗡️ Javelin · ' + size + ' throws';
  /* fl-j2: + over20 / over30 = fair throws past 20 / 30 m (🎋 Bamboo · 🚀 Rocket unlocks) — the page adds stars3 + win4 (it knows the stars + the meet) */
  const feats = p => { const fair = (p.throws || []).filter(t => !t.foul && !t.shownFoul);
    return {javBest: +bestOf(p).toFixed(2), perfects: (p.throws || []).reduce((c, t) => c + (t.gs || []).filter(x => x === 'P').length, 0), games: 1,
      over20: fair.filter(t => t.m >= 20).length, over30: fair.filter(t => t.m >= 30).length}; };
  /* 🧪 one whole throw without a screen (tests + 🤖): grades → physics → judge */
  function simThrow(lv, g, M, beats, wind, opts){ opts = opts || {}; const R = reach(wind), aimAng = opts.ang != null ? opts.ang : R.a + (opts.aimErr || 0);
    const s = shot({ang: lv === 'basic' ? R.a : aimAng, side: lv === 'basic' ? R.side : R.side}, {aim: g[0], run: g[1], str: g[2], rel: g[3]}, M, beats, opts.sign || 1);
    const P = fly(s, wind), j = judge(P.land, lv, overRun(lv, M, g[3])); return Object.assign({s, P, R}, j, {form: s.form, gs: g}); }
  return {LEVELS, LVN, EV, GOAL, WINDL, HELP, RULE, W, REL, SIZES, BOTS, MODES, measure, inSector, fly, reach, aimGrade, shot, overRun, judge, bestOf, stars, rank, order,
    botGrades, score, theme, feats, simThrow, version: 'fl-j2'};
}
if(typeof window !== 'undefined' && window.ThrowKit && window.GaugeKit) window.FlingdomEngine = make(window.ThrowKit, window.GaugeKit);
if(typeof window !== 'undefined') window.FlingdomEngineMake = make;
if(typeof module !== 'undefined') module.exports = {make};
})();
