
(function(){
'use strict';
function make(TK, GK){
  const D2R = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const LEVELS = ['basic', 'beginner', 'intermediate', 'hard', 'extreme', 'hardcore'];
  const LVN = {basic: '🌱 Basic', beginner: '🐣 Junior', intermediate: '🔦 Intermediate', hard: '⚡ Hard', extreme: '🌋 Extreme', hardcore: '💀 Hardcore'};
  const lad = a => ({basic: a[0], beginner: a[1], intermediate: a[2], hard: a[3], extreme: a[4], hardcore: a[5]});
  /* 🏅 the events (core plan §2.3 + §10 goal ladder) · vMax re-solved on the real ThrowKit so 3 ⭐ + 1 💚 at today's best angle ≈ the 💀 goal (node test)
     World Athletics: javelin = 8 m arc · 28.96° sector from the arc's centre · shot + hammer circle Ø 2.135 m · discus Ø 2.50 m · sector 34.92° from the circle's centre */
  const EVENTS = {
    javelin: {k: 'javelin', icon: '🗡️', name: 'Javelin', kind: 'javelin', vMax: 18.4, goal: lad([15, 19, 23, 28, 32, 39]), rule: {arcR: 8, half: 14.48, runW: 4}, rel: {x: -(1.7 - 0.9), y: 0.35, z: 2.0}, a0: 34, aLo: 18, aHi: 60,
      lesson: a => `💡 You found today's best angle: about <b>${a}°</b>. A javelin is a little wing — throw it LOWER than a ball and it glides further.`, foul: 'stepped over the arc'},
    shot: {k: 'shot', icon: '⚫', name: 'Shot put', kind: 'shot', vMax: 9.6, goal: lad([5, 6, 7.5, 8.5, 9.5, 11.5]), rule: {arcR: 1.0675, half: 17.46, circle: true}, rel: {x: -0.35, y: 0.25, z: 2.0}, a0: 40, aLo: 20, aHi: 60,
      lesson: a => `💡 Best angle today: about <b>${a}°</b> — a bit below 45°, because you let go up HIGH: the ball starts its flight already up there!`, foul: 'stepped out of the circle'},
    hammer: {k: 'hammer', icon: '🔨', name: 'Hammer', kind: 'hammer', vMax: 19.5, goal: lad([16, 20, 25, 30, 34, 42]), rule: {arcR: 1.0675, half: 17.46, circle: true, cage: true}, rel: {x: -0.5, y: 0, z: 1.5}, a0: 43, aLo: 22, aHi: 62,
      lesson: a => `💡 Let go and the ball flies straight off the circle — on the <b>tangent</b>. Nothing pulls it round any more! (best angle today ≈ ${a}°)`, foul: 'stepped out of the circle'},
    discus: {k: 'discus', icon: '🥏', name: 'Discus', kind: 'disc', vMax: 16.7, goal: lad([12, 14.5, 18, 22, 25, 31]), rule: {arcR: 1.25, half: 17.46, circle: true, cage: true}, rel: {x: -0.45, y: 0.3, z: 1.5}, a0: 37, aLo: 18, aHi: 60,
      lesson: a => `💡 A discus is a little wing — it flies further <b>INTO</b> the wind, like a kite! (best angle today ≈ ${a}°)`, foul: 'stepped out of the circle'}};
  const WINDL = {basic: 0, beginner: 1, intermediate: 2, hard: 4, extreme: 5, hardcore: 6};
  const HELP = {basic: 2, beginner: 2, intermediate: 1, hard: 1, extreme: 0, hardcore: 0};
  const W = {start: 17, check: 7.5, block: 1.7};   /* 🗡️ run-up start · ✔ check mark · block foot (m behind the arc) */
  const SIZES = [{n: 3, mult: 1}, {n: 5, mult: 1.25}, {n: 6, mult: 1.5}];
  const BOTS = [{name: 'Robo', em: '🤖', look: {skin: 3, hair: 2, outfit: 1, outfitColor: 2, oc2: 5}}, {name: 'Bolt', em: '⚡', look: {skin: 0, hair: 4, outfit: 2, outfitColor: 6, oc2: 1}},
    {name: 'Nova', em: '🌟', look: {skin: 2, hair: 11, outfit: 3, outfitColor: 1, oc2: 9}}];
  /* 🎮 modes (core §11) · fl-c3a: the 4 throws + 🏅 Fling Four are live · fl-c3b: 🏹 Flingbow 🎯 Target live */
  const MODES = [{k: 'javelin', g: 'field', icon: '🗡️', name: 'Javelin', type: 'A track-and-field game', sub: 'Run, plant and launch the javelin', live: true},
    {k: 'shot', g: 'field', icon: '⚫', name: 'Shot put', type: 'A track-and-field game', sub: 'Glide and push the heavy shot', live: true},
    {k: 'hammer', g: 'field', icon: '🔨', name: 'Hammer', type: 'A track-and-field game', sub: 'Spin, spin, spin — let go on time', live: true},
    {k: 'discus', g: 'field', icon: '🥏', name: 'Discus', type: 'A track-and-field game', sub: 'Turn and fling the flying disc', live: true},
    {k: 'four', g: 'field', icon: '🏅', name: 'Fling Four', type: 'A track-and-field game', sub: 'All 4 throws, one points total', live: true},
    {k: 'target', g: 'bow', icon: '🎯', name: 'Target', type: 'An archery game', sub: 'Ends of 3 arrows · 10 to 50 m', live: true}];   /* 🏹 fl-c3b */
  const LW = lv => (GK.LEVELS[lv] || GK.LEVELS.intermediate).win;
  const aimGrade = (ang, best, lv) => { const d = Math.abs(ang - best) / LW(lv); return d <= 2 ? 'P' : d <= 5 ? 'G' : d <= 9 ? 'g' : 'M'; };
  const overRun = (lv, M, relGrade) => lv !== 'basic' && lv !== 'beginner' && M >= 0.85 && relGrade === 'M';   /* 💨 too fast + a late release = over the arc / out of the circle (🔦 and up) */
  const bestOf = p => (p.throws || []).reduce((b, t) => t.foul ? b : Math.max(b, t.m), 0);
  const rank = ps => ps.slice().sort((a, b) => { const A = a.throws.filter(t => !t.foul).map(t => t.m).sort((x, y) => y - x), B = b.throws.filter(t => !t.foul).map(t => t.m).sort((x, y) => y - x);
    for(let i = 0; i < 6; i++){ const d = (B[i] || 0) - (A[i] || 0); if(Math.abs(d) > 1e-6) return d; } return 0; });
  const order = (ps, size) => { const o = []; for(let n = 0; n < size; n++) ps.forEach(p => o.push({n, p})); return o; };   /* a real meet: everyone throws #1, then #2 … */
  const MOF = {P: 0.95, G: 0.8, g: 0.6, M: 0.4}, BEATS = {P: 3, G: 2, g: 1, M: 0}, AERR = {P: 1, G: 3.5, g: 7, M: 12};
  function botGrades(lv, seed, n){ const B = GK.bot(lv, (seed | 0) + n * 7), g = [B.press(), B.press(), B.press(), B.press()];
    return {g, M: MOF[g[1]], beats: BEATS[g[1]], aimErr: AERR[g[0]] * (n % 2 ? 1 : -1), sign: n % 3 ? 1 : -1}; }
  const stars = (best, form, lv, GOAL) => best <= 0 ? 1 : 1 + (best >= GOAL[lv] ? 1 : 0) + (best >= GOAL[lv] && form >= 16 ? 1 : 0);   /* ⭐ finish · ⭐⭐ goal · ⭐⭐⭐ goal + form ≥ 16 / 20 */

  /* one event's engine — the SAME API for every throw */
  function build(k){ const D = EVENTS[k], EV = {vMax: D.vMax, kind: D.kind}, GOAL = D.goal, RULE = D.rule, REL = D.rel;
    const measure = (x, y) => Math.hypot(x + RULE.arcR, y) - RULE.arcR;   /* landing mark → inside of the arc / circle, along the line to its centre */
    const inSector = (x, y) => Math.abs(Math.atan2(y, x + RULE.arcR)) <= RULE.half * D2R;
    const fly = (s, wind, rel) => { const r = rel || REL; return TK.path(TK.launch(r.x, r.y, r.z, s.v0, s.ang, s.side, EV.kind), {wind: wind || {x: 0, y: 0}}); };
    /* today's best angle (wind included) for a full-power throw — the honest aim grades against it */
    function reach(wind, rel){ const at = a => { const P = fly({v0: EV.vMax, ang: a, side: 0}, wind, rel); return measure(P.land.x, P.land.y); };
      let bA = D.a0, bD = -1; for(let a = D.aLo; a <= D.aHi; a += 1){ const d = at(a); if(d > bD){ bD = d; bA = a; } }
      for(let a = bA - 1; a <= bA + 1; a += 0.25){ const d = at(a); if(d > bD){ bD = d; bA = a; } }
      const P = fly({v0: EV.vMax, ang: bA, side: 0}, wind, rel); return {a: bA, d: bD, side: clamp(-Math.atan2(P.land.y, P.land.x + RULE.arcR) / D2R, -10, 10)}; }
    /* §3: the aim decides ANGLE + SIDE only; speed = vMax × (0.65 + 0.35 M) × S% × beat (GaugeKit.power) · the release grade tips the angle + side */
    function shot(aim, g, M, beats, sign){ const pw = GK.power({aim: g.aim, run: g.run, str: g.str, rel: g.rel}, M, beats), r = GK.release(g.rel || 'M', sign || 1);
      return {v0: EV.vMax * pw.v, ang: aim.ang - r.sign * r.ang, side: aim.side + r.side, form: pw.form, pw}; }
    function judge(land, lv, over){ if(!land) return {m: 0, foul: true, counts: true, out: true};
      const d = measure(land.x, land.y), out = !inSector(land.x, land.y), foul = out || !!over || d <= 0, shown = lv === 'basic' || lv === 'beginner';   /* 🐣 fouls shown, not counted · 🌱 none */
      return {m: Math.max(0, d), foul, counts: foul && !shown, out, cage: out && !!RULE.cage}; }
    const theme = size => D.icon + ' ' + D.name + ' · ' + size + ' throws';
    const BESTK = {javelin: 'javBest', shot: 'shotBest', hammer: 'hammerBest', discus: 'discBest'}[k];
    /* fl-j2: javelin over20 / over30 = fair throws past 20 / 30 m (🎋 Bamboo · 🚀 Rocket unlocks) — javelin ONLY · fl-c3a: 🔨 tangent = a ⭐ release (the perfect spot on the circle) */
    const feats = p => { const fair = (p.throws || []).filter(t => !t.foul && !t.shownFoul), o = {[BESTK]: +bestOf(p).toFixed(2), perfects: (p.throws || []).reduce((c, t) => c + (t.gs || []).filter(x => x === 'P').length, 0), games: 1};
      if(k === 'javelin'){ o.over20 = fair.filter(t => t.m >= 20).length; o.over30 = fair.filter(t => t.m >= 30).length; }
      if(k === 'hammer') o.tangent = (p.throws || []).filter(t => t.gs && t.gs[3] === 'P').length;
      return o; };
    /* 🧪 one whole throw without a screen (tests + 🤖): grades → physics → judge */
    function simThrow(lv, g, M, beats, wind, opts){ opts = opts || {}; const R = reach(wind), aimAng = opts.ang != null ? opts.ang : R.a + (opts.aimErr || 0);
      const s = shot({ang: lv === 'basic' ? R.a : aimAng, side: R.side}, {aim: g[0], run: g[1], str: g[2], rel: g[3]}, M, beats, opts.sign || 1);
      const P = fly(s, wind), j = judge(P.land, lv, overRun(lv, M, g[3])); return Object.assign({s, P, R}, j, {form: s.form, gs: g}); }
    const score = (best, mult, lv) => Math.round(best * 100 * (mult || 1) * (lv === 'hardcore' ? 3 : 1));   /* centimetres × size × 💀 ×3 */
    return {k, D, LEVELS, LVN, EV, GOAL, WINDL, HELP, RULE, W, REL, SIZES, BOTS, MODES, measure, inSector, fly, reach, aimGrade, shot, overRun, judge, bestOf,
      stars: (best, form, lv) => stars(best, form, lv, GOAL), rank, order, botGrades, score, theme, feats, simThrow, version: 'fl-c3a'}; }
  const CACHE = {}; const ev = k => CACHE[k] || (CACHE[k] = build(EVENTS[k] ? k : 'javelin'));

  /* 🏅 Fling Four (core §15): javelin → shot → hammer → discus · points per event = round(1000 · (m ÷ 💀 goal)^1.2), cap 1100 · ⭐⭐ = the level's total goal */
  const FOUR = {order: ['javelin', 'shot', 'hammer', 'discus'], goal: lad([1100, 1500, 1900, 2500, 3000, 3800]), medals: [[3500, '🥇', 'Gold'], [2800, '🥈', 'Silver'], [2000, '🥉', 'Bronze']],
    sizes: [{n: 1, mult: 1}, {n: 2, mult: 1.25}, {n: 3, mult: 1.5}]};
  const fourPoints = (k, m) => m > 0 ? Math.min(1100, Math.round(1000 * Math.pow(m / EVENTS[k].goal.hardcore, 1.2))) : 0;
  /* p.events = {javelin: [throws], shot: [...]} → {total, per: {k: {best, pts}}} */
  const fourTotal = p => { const per = {}; let total = 0; FOUR.order.forEach(k => { const b = bestOf({throws: (p.events || {})[k] || []}), pts = fourPoints(k, b); per[k] = {best: b, pts}; total += pts; }); return {total, per}; };
  const fourStars = (total, form, lv) => total <= 0 ? 1 : 1 + (total >= FOUR.goal[lv] ? 1 : 0) + (total >= FOUR.goal[lv] && form >= 16 ? 1 : 0);
  const fourMedal = total => FOUR.medals.find(m => total >= m[0]) || null;
  const fourScore = (total, mult, lv) => Math.round(total * (mult || 1) * (lv === 'hardcore' ? 3 : 1));
  const fourTheme = n => '🏅 Fling Four · ' + n + ' each';
  const fourRank = ps => ps.slice().sort((a, b) => fourTotal(b).total - fourTotal(a).total);
  /* ================= 🏹 Flingbow 🎯 Target (fl-c3b · pitch §7 · core §3.2 + §16.1) =================
     World Archery faces (all real sizes): 10 m → 80 cm · 18 m → 60 cm · 30 m → 80 cm · 50 m → 122 cm · gold centre 1.30 m above the ground · 10 rings (+ the inner X).
     An end = 3 arrows. Score per arrow 10 (gold) … 1 (white), 0 = miss. ⭐⭐ = the level's average per arrow. The bow grows with you: 🌱🐣 Short · 🔦⚡ Long · 🌋💀 Composite. */
  const BOW = {face: {10: 0.8, 18: 0.6, 30: 0.8, 50: 1.22}, centre: 1.3, arrows: 3, eye: 1.45,
    dists: {basic: [10, 18], beginner: [10, 18, 30], intermediate: [18, 30], hard: [18, 30, 50], extreme: [30, 50], hardcore: [30, 50]},
    bow: {basic: 'short', beginner: 'short', intermediate: 'long', hard: 'long', extreme: 'composite', hardcore: 'composite'},
    goal: lad([5, 6, 7, 7.5, 8, 8.5]), sizes: [{n: 4, mult: 1}, {n: 6, mult: 1.25}, {n: 8, mult: 1.5}],
    sway: lad([0, 0.0018, 0.0026, 0.0034, 0.0042, 0.005]),   /* rad of shake before the hold time runs out (grows after it) */
    help: {basic: 2, beginner: 2, intermediate: 1, hard: 0, extreme: 0, hardcore: 0},   /* 2 = ghost dot with wind · 1 = drop only · 0 = none */
    botErr: lad([0.011, 0.009, 0.0068, 0.0052, 0.0042, 0.0034]), windErr: lad([0.6, 0.5, 0.4, 0.3, 0.25, 0.2])};
  const bowOf = lv => TK.BOWS[BOW.bow[lv] || 'long'];
  const endDist = (lv, i, ends) => { const D = BOW.dists[lv] || BOW.dists.intermediate; return D[Math.min(D.length - 1, Math.floor(i * D.length / Math.max(1, ends)))]; };
  /* ring for a hit at (y, z) m from the gold centre on a face of size f (m) */
  const ring = (y, z, f) => { const r = Math.hypot(y, z), R = f / 2; if(r > R) return {s: 0, X: false, r}; return {s: Math.min(10, 10 - Math.floor(r / (R / 10))), X: r <= R / 20, r}; };
  /* 🏹 one arrow: from the bow hand `from` (ThrowKit coords: x forward, y side, z up) toward the aim point (D, ay, BOW.centre + az) · draw 0–1 = speed
     → {hit: {y, z, t} from the centre | null, ring, P (flight points to the face), v0} */
  function arrow(o){ const B = o.bow || bowOf('intermediate'), f = o.from || {x: 0, y: 0, z: BOW.eye}, D = o.dist, dx = D - f.x, dy = o.ay - f.y, dz = BOW.centre + o.az - f.z;
    const v0 = B.v * (0.55 + 0.45 * clamp(o.draw == null ? 1 : o.draw, 0, 1)), ang = Math.atan2(dz, Math.hypot(dx, dy)) / D2R, side = Math.atan2(dy, dx) / D2R, env = {wind: o.wind || {x: 0, y: 0}};
    const L = TK.launch(f.x, f.y, f.z, v0, ang, side, 'arrow'), h = TK.toPlane(L, D, env), P = TK.path(L, env), face = BOW.face[D] || 0.8;
    if(!h) return {hit: null, ring: {s: 0, X: false, r: 9}, P, v0, face};
    const hit = {y: h.y, z: h.z - BOW.centre, t: h.t}, pts = P.pts.filter(q => q.t < h.t); pts.push({x: D, y: h.y, z: h.z, t: h.t});
    return {hit, ring: ring(hit.y, hit.z, face), P: {pts, land: null}, v0, face}; }
  /* the aim offset (from the gold) that lands IN the gold — what a perfect archer aims at (drop + wind) */
  function ideal(dist, bow, wind, from, noWind){ let ay = 0, az = 0; for(let i = 0; i < 6; i++){ const a = arrow({dist, bow, wind: noWind ? null : wind, from, ay, az, draw: 1}); if(!a.hit){ az += 1.5; continue; } ay -= a.hit.y; az -= a.hit.z; } return {ay, az}; }
  const swayAt = (lv, bow, held) => (BOW.sway[lv] || 0) * bow.sway * (1 + Math.max(0, held - bow.hold) * 1.6);   /* rad · grows once you hold longer than the bow's hold time */
  /* 🤖 bot arrow (and FL_AUTO kids): the ideal aim + an error (rad × distance) · seeded */
  function botArrow(lv, seed, i, dist, bow, wind, from){ const r = TK.rng((seed | 0) * 31 + i * 7 + 3), g = () => { let a = 0; for(let k = 0; k < 4; k++) a += r(); return (a - 2) / 0.577; };   /* ≈ normal */
    const I = ideal(dist, bow, wind, from), e = BOW.botErr[lv] || 0.006, w = 1 - (BOW.windErr[lv] || 0.3);
    const W0 = ideal(dist, bow, null, from), ay = W0.ay + (I.ay - W0.ay) * w + g() * e * dist, az = W0.az + (I.az - W0.az) * w + g() * e * dist;
    return {ay, az, draw: 1, hold: 0.8 + r() * 1.2}; }
  const arrowsOf = p => (p.arrows || []);
  const bowTotal = p => arrowsOf(p).reduce((t, a) => t + a.s, 0);
  const bowAvg = p => { const n = arrowsOf(p).length; return n ? bowTotal(p) / n : 0; };
  const bowTens = p => arrowsOf(p).filter(a => a.s === 10).length, bowXs = p => arrowsOf(p).filter(a => a.X).length;
  const bowRank = ps => ps.slice().sort((a, b) => bowTotal(b) - bowTotal(a) || bowTens(b) - bowTens(a) || bowXs(b) - bowXs(a));   /* World Archery ties: 10s, then Xs */
  const bowStars = (avg, tens, ends, lv) => avg <= 0 ? 1 : 1 + (avg >= BOW.goal[lv] ? 1 : 0) + (avg >= BOW.goal[lv] && tens >= ends ? 1 : 0);   /* ⭐⭐⭐ = goal + a 10 per end */
  const bowScore = (total, mult, lv) => Math.round(total * 10 * (mult || 1) * (lv === 'hardcore' ? 3 : 1));
  const bowTheme = n => '🎯 Target · ' + n + ' ends';
  const bowFeats = p => ({bowAvg: +bowAvg(p).toFixed(2), bullseyes: bowTens(p), xs: bowXs(p), arrows: arrowsOf(p).length, games: 1});
  const BOWAPI = {BOW, bowOf, endDist, ring, arrow, ideal, swayAt, botArrow, bowTotal, bowAvg, bowTens, bowXs, bowRank, bowStars, bowScore, bowTheme, bowFeats,
    lesson: '💡 Arrows fall too! Aim a little <b>above</b> far targets — and lean into the wind.'};
  const J = ev('javelin');
  return Object.assign({}, J, BOWAPI, {EVENTS, ev, FOUR, fourPoints, fourTotal, fourStars, fourMedal, fourScore, fourTheme, fourRank, version: 'fl-c3b'}); }
if(typeof window !== 'undefined' && window.ThrowKit && window.GaugeKit) window.FlingdomEngine = make(window.ThrowKit, window.GaugeKit);
if(typeof window !== 'undefined') window.FlingdomEngineMake = make;
if(typeof module !== 'undefined') module.exports = {make};
})();
