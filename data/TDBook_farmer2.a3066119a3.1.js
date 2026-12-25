
/* ================= 🎃 TDBook_farmer2 — 👨‍🌾 Farmer Delusion, part 2 (fd-3c, 🏰 TD-Stories chat 2026-12-04, plan §16v → §16y) =================
   Born split (rule 📏): loaded WITH TDBook_farmer (the shell's TD_BOOK_FILES — the farmer book opens once both are in), always after it.
   The engine (🎃 chapter data · ⚖️ Mr. Scales' Weigh-in! · 🎬 wind-ups) stays in TDBook_farmer's FD ENGINE (node tests read it there).
   Here:  🎃 Pay with Pumpkins — the loss chapter's page: 📔 diary words + pictures · 🌙 night town road (🏮 lamps for rocks · ⚖️ the scale for the farmhouse ·
          🚛 the pumpkin truck = your pumpkins, Chewy peeking out) · the result card (no score row; win → the lost chapter again with +3 🎃)
          🎬 act-2 REAL MOVES — 🧑‍🌾 Farmer: one 5-beat move per skill (td.farmer.dig · hammer · lever · lift · place + shared move.*), the skill lands at CONTACT ·
          🐐 Chewy: GMOVES on his own painter (butt · bleat · chew · hop · kick — like book 1's DMOVES) · 🧑‍💼 collectors' tricks (read · scroll · cane · weigh-in)
          📔 scenes — every diary picture with YOUR play heroes (stage + colour, like book 1) · ch 5 long word · ch 6 tractor · 🎃 · 🧺 ending
   Painters fd3cTruck · fd3cScale · fd3cLamp come from Test Harness/farmer-draft/farm_fd3.js (same 13 rules: one dark rim, soft shadow). */
const FD2 = (() => {
  'use strict';
  const RT = (g, w) => { g.strokeStyle = FD_INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; };
  const shade = (g, x, y, rx, k) => fdEll(g, x, y, rx * k, rx * 0.36 * k, 'rgba(40,30,20,.22)');
  const TRUCK_PK = [[-36, -38], [-26, -40], [-16, -39], [-6, -38], [-31, -48], [-20, -50], [-10, -47], [-24, -58]];
  // 🚛 the pumpkin truck — o.n pumpkins on the bed (your 🎃), o.goat = Chewy's head pops out of the pile, o.lights = headlights
  function fd3cTruck(g, x, y, k, t, o){ o = o || {}; const d = o.dir || 1, n = o.n == null ? 8 : Math.max(0, Math.min(8, o.n)); shade(g, x, y, 46, k); g.save(); g.translate(x, y); g.scale(d, 1);
    fdP(g, [[-44, -12], [10, -12], [10, -34], [-44, -34]], k); fdFS(g, '#6E8BA8', FD_INK, 1.4 * k);
    for(let i = 0; i < 6; i++){ g.strokeStyle = '#4E6B88'; g.lineWidth = 1 * k; g.beginPath(); g.moveTo((-40 + i * 9) * k, -32 * k); g.lineTo((-40 + i * 9) * k, -14 * k); g.stroke(); }
    TRUCK_PK.slice(0, n).forEach(([px, py], i) => { if(o.goat && i === 7) return; FP.pumpkin(g, px * k, (py + 10) * k, k * 0.62, 1); });
    if(o.goat){ g.save(); g.translate(-22 * k, (-50 + (o.pop || 0) * -10) * k); TDGoat.draw(g, o.gS || 2, o.gC || null, 0, 0, k * 0.5, t, {dir: -1}); g.restore(); }
    fdP(g, [[10, -12], [40, -12], [40, -26], [30, -40], [10, -40]], k); fdFS(g, '#E5484D', FD_INK, 1.4 * k);
    fdP(g, [[14, -36], [28, -36], [35, -27], [14, -27]], k); fdFS(g, 'rgba(210,240,255,.7)', FD_INK, 1 * k);
    if(o.lights){ fdGlow(g, 46 * k, -18 * k, 42 * k, '#FFF3B0', 0.9); fdEll(g, 40 * k, -18 * k, 2.6 * k, 2.6 * k, '#FFF6C8', FD_INK, 0.8 * k); }
    fd3bWheel(g, -30 * k, -10 * k, 9, k, t); fd3bWheel(g, 26 * k, -10 * k, 9, k, t); g.restore(); }
  // ⚖️ Mr. Scales' giant town scale (the 🎃 chapter's "door") — o.crack: the giant pumpkin broke it · o.giant: the giant pumpkin in the left pan · o.tilt: weigh-in wobble
  function fd3cScale(g, x, y, k, t, o){ o = o || {}; shade(g, x, y, 34, k); g.save(); g.translate(x, y); const tilt = o.crack ? 0.32 : (o.tilt || 0) + Math.sin(t * 1.4) * 0.06;
    fdP(g, [[-16, 0], [16, 0], [10, -8], [-10, -8]], k); fdFS(g, '#7A5636', FD_INK, 1.3 * k);
    fdP(g, [[-3, -8], [3, -8], [2.4, -70], [-2.4, -70]], k); fdFS(g, '#C8A048', FD_INK, 1.2 * k); fdEll(g, 0, -72 * k, 5 * k, 5 * k, FD_GOLD, FD_INK, 1 * k);
    g.save(); g.translate(0, -66 * k); g.rotate(tilt); fdP(g, [[-34, -2], [34, -2], [34, 2], [-34, 2]], k); fdFS(g, '#C8A048', FD_INK, 1.1 * k);
    [-30, 30].forEach((px, n) => { g.strokeStyle = '#8A6A2A'; g.lineWidth = 0.9 * k; g.beginPath(); g.moveTo(px * k, 0); g.lineTo((px - 9) * k, 24 * k); g.moveTo(px * k, 0); g.lineTo((px + 9) * k, 24 * k); g.stroke();
      g.save(); g.translate(px * k, 24 * k); g.rotate(-tilt); g.beginPath(); g.ellipse(0, 0, 13 * k, 4 * k, 0, 0, Math.PI); fdFS(g, '#E0B850', FD_INK, 1 * k);
      if(n === 0 && o.giant) FP.pumpkin(g, 0, -1 * k, k * 1.25, 1); else if(n === 0 && o.pk) FP.pumpkin(g, 0, -1 * k, k * 0.6, 1);
      else if(n === 1){ fdP(g, [[-6, 0], [6, 0], [4, -8], [-4, -8]], k); fdFS(g, '#6E6E7A', FD_INK, 0.8 * k); g.fillStyle = '#FFF'; g.font = '700 ' + (5 * k) + 'px SPThai,Fredoka, Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('1t', 0, -2 * k); }
      g.restore(); }); g.restore();
    if(o.crack){ RT(g, 1.6 * k); g.beginPath(); g.moveTo(0, -60 * k); g.lineTo(3 * k, -48 * k); g.lineTo(-2 * k, -40 * k); g.lineTo(4 * k, -30 * k); g.stroke(); for(let i = 0; i < 6; i++){ const a = i * 1.05; fdStar(g, Math.cos(a) * 22 * k, -60 * k + Math.sin(a) * 14 * k, 3 * k, '#FFE07A', 4); } }
    g.restore(); }
  // 🏮 a street lamp for the night road
  function fd3cLamp(g, x, y, k, t){ fdGlow(g, x, y - 46 * k, 46 * k, '#FFE7A0', 0.55 + 0.08 * Math.sin(t * 3 + x)); fdEll(g, x, y, 24 * k, 9 * k, 'rgba(255,230,150,.3)'); g.fillStyle = '#2B2D42'; g.fillRect(x - 1.6 * k, y - 46 * k, 3.2 * k, 46 * k);
    fdP(g, [[x / k - 6, y / k - 46], [x / k + 6, y / k - 46], [x / k + 4, y / k - 56], [x / k - 4, y / k - 56]], k); fdFS(g, '#FFE38A', FD_INK, 1 * k); fdEll(g, x, y - 57 * k, 3 * k, 1.4 * k, '#2B2D42'); }

  /* ---------- 🌙 the town look (IsoKit night: the shell's SCENE_PAL + paintLights lanterns) ---------- */
  if(typeof SCENE_PAL !== 'undefined') SCENE_PAL.town = {sky1: '#1B2240', sky2: '#3B3F6E', hill1: '#34365F', hill2: '#26284A', g1: '#7FA27A', g2: '#5E8460', g3: '#466A4C', path: '#B9B2A4', edge: '#8C8474', stone: '#A8A196', tint: 'rgba(30,30,100,.22)', sun: '#FFF6C8', night: true};

  /* ---------- 📔 the loss chapter's diary (the shell reads DIARY.farmer.jail + FD2.JAIL) ---------- */
  if(typeof DIARY !== 'undefined' && DIARY.farmer) DIARY.farmer.jail = {
    intro: 'Dear Diary,\nThe bank took my LAST pumpkin. 🎃 The man in grey said: "PAY UP!"\nSo I said: "Fine — I\'ll pay… in PUMPKINS!" The cellar is full of them. 🎃🎃🎃\nTonight the pumpkin truck drives to town, to Mr. Scales and his giant scale. ⚖️\nChewy is hiding somewhere. I can hear chewing. 🐐',
    outro: 'Dear Diary,\nMr. Scales put my BIGGEST pumpkin on his scale. It went CRACK! 💥⚖️\nAnd out of the pile popped… Chewy! "MEEEH!" 🐐 He hid in there all night, nibbling the small ones.\nThe clerks laughed so hard they forgot their papers. Now — back to the farm. This time I\'ll be ready! 🌱',
    lessons: [['⚖️', 'How a balance scale works', 'A balance scale is a beam with a pan on each end. When both pans hold the same weight the beam stays level — the heavier side always goes down.'],
              ['🎃', 'Giant pumpkins', 'Contest pumpkins can weigh more than 1,000 kg — heavier than a small car! Growers give one pumpkin lots of water and pick off the others so it can grow huge.']]};
  const JAIL = {intro: '🎃 Pay with Pumpkins! — the night road to town', outro: '🎃 "MEEEH!" — the scale went CRACK', go: '🚛 Drive to town! ▶', heart: '🎃', back: '👨‍🌾'};

  /* ---------- 🧑 your PLAY heroes (the last build saved for this book — stage + colour) ---------- */
  function playHeroes(){ let r = {}; try{ r = saveRow(null, 'farmer') || {}; }catch(e){} const f = (r.last || {}).farmer || {}, gt = (r.last || {}).goat || {};
    return {fS: FD.stageOf(Number(f.t) || 1), fC: f.m || null, gS: FD.stageOf(Number(gt.t) || 1), gC: gt.m || null}; }

  /* ---------- 🖼️ the 🎃 pictures (diary intro · outro · result) ---------- */
  function townPic(c, o){ if(!c) return; o = o || {}; const g = c.getContext('2d'), W = c.width, H = c.height, t = 0.4, u = Math.min(W, H) / 240, cx = W * 0.5, top = H * 0.6, won = o.won, sq = W > H * 1.6 ? 1 : 0.66, ox = v => cx + v * u * sq;   // sq: the square result card packs closer
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); scSky(g, W, H, '#1B2240', '#4B4590', true, t);
    fdEll(g, W * 0.86, H * 0.16, 14 * u, 14 * u, '#FFF6C8'); fdEll(g, W * 0.86 + 6 * u, H * 0.16 - 4 * u, 12 * u, 12 * u, '#262A55');   // 🌙
    scIsland(g, cx, top, W * 0.46, H * 0.16, '#7FA27A', '#5E8460'); g.fillStyle = 'rgba(185,178,164,.9)'; g.beginPath(); g.ellipse(cx, top + 16 * u, W * 0.38, H * 0.045, 0, 0, 7); g.fill();
    [cx - W * 0.36, cx + W * 0.36].forEach(x => fd3cLamp(g, x, top + 14 * u, u * 0.5, t));
    const fS = o.fS || 2, gS = o.gS || 2;
    if(o.kind === 'intro'){
      fd3cScale(g, ox(84), top + 28 * u, u * 0.8, t, {pk: 1}); FCOL.draw(g, 'ms', ox(122), top + 48 * u, u * 0.64, t, {dir: -1, pose: {armR: -1.8}});
      fd3cTruck(g, ox(-4), top + 44 * u, u * 0.82, t, {dir: 1, n: 8, goat: true, gS, gC: o.gC, lights: true});
      TDFarmer.draw(g, fS, o.fC || null, ox(-92), top + 50 * u, u * 0.78, t, {dir: 1, pose: {armR: -2.6, armL: -2.4}});
      fd3aBubble(g, ox(-92), top - 34 * u, ['in… PUMPKINS! 🎃'], u * 1.05); fd3aBubble(g, ox(122), top - 46 * u, ['PAY UP!'], u * 1.05, {col: '#C0392B'}); return; }
    if(won){
      fd3cScale(g, ox(16), top + 38 * u, u * 1.05, t, {crack: true, giant: true});
      g.save(); g.translate(ox(96), top + 46 * u); g.rotate(-0.25); TDGoat.draw(g, gS, o.gC || null, 0, 0, u * 0.95, t, {dir: -1, pose: {mouth: 1, rise: 6}}); g.restore(); fdStar(g, ox(98), top - 14 * u, 7 * u, '#FFE07A');
      TDFarmer.draw(g, fS, o.fC || null, ox(-84), top + 52 * u, u * 0.78, t, {dir: 1, pose: {armR: -2.8, armL: -2.8}});
      fd3aBubble(g, ox(100), top - 30 * u, ['MEEEH! 🐐'], u * 1.05); emo(g, '💥', ox(16), top - 52 * u, 30 * u); return; }
    fd3cScale(g, ox(54), top + 30 * u, u * 0.72, t, {pk: 1, tilt: -0.18}); FCOL.draw(g, 'ms', ox(92), top + 46 * u, u * 0.52, t, {dir: -1, pose: {armR: -2.6, armL: -2.6}});
    fd3cTruck(g, ox(-30), top + 40 * u, u * 0.6, t, {dir: 1, n: 0}); FCOL.draw(g, 'co', ox(20), top + 48 * u, u * 0.45, t, {dir: 1, pose: {armR: -2.4, armL: -2.4}}); FP.pumpkin(g, ox(20), top + 8 * u, u * 0.7, 1);
    TDFarmer.draw(g, fS, o.fC || null, ox(-92), top + 48 * u, u * 0.58, t, {dir: 1, pose: {armR: 0.8, armL: 0.8}}); emo(g, '😩', ox(-92), top - 18 * u, 16 * u); }

  /* ---------- 📔 every diary picture (the shell calls fdDiaryPic → here first) ---------- */
  function diaryPic(cv, ch, when){ if(!cv) return false; const H = playHeroes();
    if(ch === 'jail'){ townPic(cv, Object.assign({kind: when === 'intro' ? 'intro' : 'diary', won: when !== 'intro'}, H)); return true; }
    if(when === 'ending'){ fdMarket(cv, {fS: Math.max(3, H.fS), fC: H.fC, gS: Math.max(3, H.gS), gC: H.gC}); return true; }
    const n = Number(ch) || 1, fS = Math.max(when === 'intro' ? (n === 1 ? 1 : 2) : n === 1 ? 2 : 3, H.fS), gS = Math.max(when === 'intro' ? (n === 1 ? 1 : 2) : 2, H.gS);
    const g = cv.getContext('2d'), u = Math.min(cv.width, cv.height) / 240, cx = cv.width * 0.5, top = cv.height * 0.6;
    if(n === 6 && when === 'intro'){ fdScene(cv, {kind: 'diary', ch: n, fS, fC: H.fC, gS, gC: H.gC}); fd3bTractor(g, cx + 92 * u, top + 34 * u, u * 0.62, 0.4, {dir: -1, rider: true, smoke: true}); return true; }   // 🚜 he comes on the tractor
    fdScene(cv, {kind: 'diary', ch: n, fS, fC: H.fC, gS, gC: H.gC, collector: when === 'intro' ? ({2: 'um', 3: 'tr', 4: 'bk', 5: 'lw', 6: 'lord'}[n] || 'co') : null, won: when === 'outro' ? true : undefined, rain: n === 2});
    if(n === 5 && when === 'intro') fd3aBubble(g, cx + 80 * u, top - 34 * u, ['📜 NOTWITHSTANDING!', '= even so'], u * 0.7);   // ⚖️ his long word + its true meaning
    if(n === 5 && when === 'outro') emo(g, '🕳️', cx + 70 * u, top + 30 * u, 22 * u);
    return true; }

  /* ---------- 🏁 the 🎃 chapter's result (no score row — book 1's 💍 Jailbreak rules) ---------- */
  function finish(){
    stopLoop(); hideHand(); fdCloseCard(); fdCloseStory(); const won = G.state === 'won', from = G.from || S.jail || {ch: S.chapter, lvl: S.level}, fT = G.trees.farmer, lvl = G.lvl, fS = FD.stageOf(fT.tier), H = playHeroes();
    S.jail = {ch: from.ch, lvl: from.lvl};
    const head = won ? '<div class="rh">💥</div><h2>CRACK! "MEEEH!"</h2><div class="rs">The GIANT pumpkin cracked Mr. Scales\' scale — and Chewy popped out of the pile! 🐐<br>Chapter ' + from.ch + ' is waiting — with <b>+' + JAIL_BONUS + ' 🎃</b> this time.</div>' :
      '<div class="rh">⚖️</div><h2>Weighed — every last one!</h2><div class="rs">Mr. Scales weighed the last pumpkin on the truck. But the cellar still has more… <b>Load the truck again!</b> 🚛</div>';
    showResult(head + '<canvas id="res-cv" width="240" height="240"></canvas><div class="builds"><span>👨‍🌾 ' + UI.esc(TDFarmer.nameOf(fS, fT.main)) + ' ' + SkillKit.barHtml(fT.bar(), {star: !!fT.ult}) + '</span>' +
      '<span style="color:var(--ink-soft)">😭 ' + G.stats.quits + ' gave up · 🎃 ' + G.hearts + ' left · 🌙 ' + G.stats.waves + ' / ' + G.C.waves.length + ' waves</span></div>' +
      '<div class="res-btns"><button class="sp-btn sp-secondary" id="b-menu">🎚️ Levels</button>' + (won ? '<button class="sp-btn sp-primary" id="b-crack">📔 "MEEEH!" ▶</button>' : '<button class="sp-btn sp-primary" id="b-again">🚛 Load the truck again!</button>') + '</div>');
    try{ townPic($('res-cv'), {kind: 'result', won, fS, fC: fT.main || null, gS: H.gS, gC: H.gC}); }catch(e){}
    $('b-menu').onclick = () => { hideResult(); fdLeave(); G = null; S.jail = null; openBook(S.book); };
    if($('b-again')) $('b-again').onclick = () => startGame(from.ch, from.lvl, {jail: true});
    if($('b-crack')) $('b-crack').onclick = () => { hideResult(); fdLeave(); G = null; openDiary('jail', lvl, 'outro'); };
  }

  /* ---------- 🌙 the map in the 🎃 chapter: ⚖️ scale on the farmhouse cells · 🚛 truck on the pile cell (its pumpkins = your 🎃) · 👨‍🌾 on the truck bed · 🏮 rocks = lamps ---------- */
  function lamp(g, r, t){ fd3cLamp(g, IX(r.x, r.y), IY(r.x, r.y, 0), VIEW.s / 34, t); }
  function townItems(items, g, t){ const s = VIEW.s, pX = FD.wx(FD.PILE.i), pY = FD.wx(FD.PILE.j);
    ISO.lanterns = (G.rocks || []).map(r => ({x: r.x, y: r.y}));   // 💡 the shell's paintLights glows them at night
    items.push({y: fdDep(FD.CX, FD.CY) + 0.5, d: () => { const w = G.enemies.find(e => e.S.weigh && !e.gone), tilt = w && w.weighT != null && G.t - w.weighT < 1 ? Math.sin((G.t - w.weighT) * 9) * 0.25 * (1 - (G.t - w.weighT)) : 0;
      fd3cScale(g, IX(FD.CX, FD.CY), IY(FD.CX, FD.CY, 0), s / 26, t, {pk: G.stats.lost > 0, tilt}); }});
    items.push({y: fdDep(pX, pY), d: () => { const H = G.heroes.farmer, x = IX(pX, pY), y = IY(pX, pY, 0), k = s / 40, peek = (Math.sin(t * 0.8) > 0.55) || (G.lastPay != null && G.t - G.lastPay < 1.2);
      fd3cTruck(g, x, y, k, 0, {dir: 1, n: Math.ceil(G.hearts * 8 / Math.max(1, G.heartsMax)), goat: peek, pop: peek ? Math.abs(Math.sin(t * 3)) * 0.3 : 0, gS: FD.stageOf(G.trees.goat.tier) || 1, lights: true});
      const fx = x - 18 * k, feet = y - 32 * k, fk = s / 46; fdMorphDraw(g, 'farmer', fx, feet, fk, t, (st, col) => TDFarmer.draw(g, st, col, fx, feet, fk, t, motFarmerOpt(H, st, col, fx, t))); }}); }

  /* ================= 🎬 act-2 — REAL MOVES (the engine's 'windup' → the move → the skill lands at CONTACT) ================= */
  // 🧑‍🌾 the Farmer = an AvatarKit avatar → one Acting move per skill (shared move.* + this block's td.farmer.*)
  const FMOVE = {a_shot: 'move.throw.overhand', a_whip: 'move.throw.lob', a_cone: 'move.cast.wide', b_gold: 'td.farmer.place', b_haste: 'td.farmer.place', b_sign: 'td.farmer.hammer', b_canal: 'td.farmer.dig',
    c_pit: 'td.farmer.dig', c_net: 'td.farmer.place', c_splash: 'td.farmer.lift', c_flood: 'td.farmer.lift', c_switch: 'td.farmer.lever', d_wall: 'td.farmer.lift', d_heal: 'td.farmer.place', d_shield: 'td.farmer.hammer',
    e_dazzle: 'move.cast.raise', e_slow: 'move.cast.wide', e_sleep: 'move.power.aura', u_meteor: 'move.throw.overhand', u_army: 'td.farmer.place', u_field: 'td.farmer.place', u_fort: 'td.farmer.hammer', u_charm: 'move.cast.raise'};
  // 🐐 Chewy = his own painter (side view) → GMOVES like book 1's DMOVES: 5 beats {ms, ease, pose} — pose = TDGoat o.pose {bx · rise · lean · sy · ha · hx · hy · mouth · kick · shake}
  const GMOVES = {
    butt:  [{ms: 50, pose: {}}, {ms: 230, ease: 'cubicOut', pose: {bx: -6, lean: -0.12, sy: 0.08, ha: 0.25, hy: 1}},                       // 🐐 rears back, head down
            {ms: 70, pose: {bx: 12, lean: 0.22, sy: -0.08, ha: 0.45, hy: 2}, contact: true, stop: 30},                                  // 💥 HEAD BUTT
            {ms: 260, ease: 'backOut', pose: {bx: 4, lean: 0.06, ha: 0.15}}, {ms: 160, pose: {}}],
    bleat: [{ms: 60, pose: {}}, {ms: 240, ease: 'cubicOut', pose: {ha: 0.35, hy: 2, sy: 0.1, lean: 0.08}},                                  // breathes in, head down
            {ms: 90, pose: {ha: -0.5, hy: -3, mouth: 1, sy: -0.06, lean: -0.12, shake: 0.8}, contact: true, stop: 40},                 // 📢 MEEEH!
            {ms: 380, ease: 'sineOut', pose: {ha: -0.35, mouth: 0.8, shake: 0.5, lean: -0.06}}, {ms: 180, pose: {mouth: 0.1}}],
    chew:  [{ms: 40, pose: {}}, {ms: 180, ease: 'cubicOut', pose: {ha: 0.3, hy: 3, lean: 0.1}},                                             // head down to the paper
            {ms: 70, pose: {ha: 0.15, mouth: 0.7, hy: 2}, contact: true},                                                               // 📄 CHOMP
            {ms: 300, ease: 'sineOut', pose: {mouth: 0.3, ha: 0.05}}, {ms: 150, pose: {}}],
    hop:   [{ms: 50, pose: {}}, {ms: 220, ease: 'cubicOut', pose: {sy: 0.14, rise: -1, lean: -0.05}},                                       // crouch
            {ms: 90, pose: {sy: -0.12, rise: 12, lean: -0.15, ha: -0.2}, contact: true},                                                // 🦘 HOP (the call / the drop)
            {ms: 280, ease: 'backOut', pose: {rise: 3, sy: 0.04}}, {ms: 160, pose: {}}],
    kick:  [{ms: 50, pose: {}}, {ms: 220, ease: 'cubicOut', pose: {lean: -0.12, bx: 3, sy: 0.06, kick: -0.3}},                              // weight forward onto the front legs
            {ms: 70, pose: {lean: 0.28, bx: -2, kick: 1, ha: 0.2}, contact: true, stop: 30},                                            // 🦵 BACK-KICK
            {ms: 260, ease: 'backOut', pose: {lean: 0.1, kick: 0.4}}, {ms: 160, pose: {}}]};
  const GMOVE = {a_whip: 'butt', a_bounce: 'kick', a_meteor: 'hop', b_minion: 'hop', b_gold: 'hop', b_haste: 'bleat', b_flyer: 'kick', c_mine: 'kick', c_lava: 'kick', c_splash: 'hop', d_wall: 'hop', d_armor: 'bleat', d_heal: 'chew',
    e_fear: 'bleat', e_confuse: 'hop', e_push: 'bleat', e_chew: 'chew', u_meteor: 'hop', u_army: 'kick', u_field: 'kick', u_fort: 'butt', u_charm: 'bleat'};
  // 🧑‍💼 the collectors' tricks (their own move; the trick happens at contact)
  const TRICK2 = {pa: 'td.col.read', boss5: 'move.cast.raise', boss6: 'td.col.point', ms: 'td.col.weigh'};
  const T_SKILL = {papers: 1, word: 1, weigh: 1, flatten: 1};
  // this book's 🎭 block — acts named td.farmer.* · td.goat.* · td.col.*
  (function(){ if(!window.Acting || !Acting.add) return; const acts = {}, B = (a, b, c, d, e) => [a, b, c, d, e].map((x, i) => Object.assign({ms: [60, 220, 80, 250, 170][i]}, x, i === 2 ? {contact: true} : null));
    acts['td.farmer.dig'] = {tags: ['td', 'farm', 'beat'], hold: 'none', beats: B({pose: 'b.stand', face: 'determined'}, {pose: {armR: -2.6, armL: -2.2, elbowR: -0.6, elbowL: -0.4, bend: -0.2, rot: -0.05}, face: 'fierce'},
      {pose: {armR: 1.4, armL: 1.2, bend: 0.45, kneeL: 0.4, kneeR: 0.4, dy: 2}, face: 'effort', stop: 30}, {pose: {armR: 0.9, armL: 0.8, bend: 0.25, dy: 1}, face: 'proud'}, {pose: 'b.stand', face: 'happy'})};
    acts['td.farmer.hammer'] = {tags: ['td', 'farm', 'beat'], hold: 'none', beats: B({pose: 'b.stand', face: 'determined'}, {pose: {armR: -2.8, elbowR: -0.9, armL: 0.6, bend: -0.15, legR: -0.2}, face: 'fierce'},
      {pose: {armR: 1.0, elbowR: 0.1, armL: 0.4, bend: 0.3, kneeR: 0.3, dy: 1}, face: 'effort', stop: 40}, {pose: {armR: 0.6, bend: 0.12}, face: 'proud'}, {pose: 'b.stand', face: 'happy'})};
    acts['td.farmer.lever'] = {tags: ['td', 'farm', 'beat'], hold: 'none', beats: B({pose: 'b.stand', face: 'focused'}, {pose: {armR: 1.6, armL: 1.4, elbowR: -0.3, bend: 0.25, kneeL: 0.2, shift: 2}, face: 'determined'},
      {pose: {armR: -1.2, armL: -1.0, bend: -0.25, rot: -0.08, shift: -2, legL: 0.3}, face: 'effort', stop: 30}, {pose: {armR: -0.8, armL: -0.6, bend: -0.1}, face: 'proud'}, {pose: 'b.stand', face: 'happy'})};
    acts['td.farmer.lift'] = {tags: ['td', 'farm', 'beat'], hold: 'none', beats: B({pose: 'b.stand', face: 'focused'}, {pose: {armR: 1.2, armL: 1.2, bend: 0.5, kneeL: 0.5, kneeR: 0.5, dy: 3}, face: 'determined'},
      {pose: {armR: -2.6, armL: -2.6, elbowR: -0.2, elbowL: -0.2, bend: -0.1, dy: -1}, face: 'effort', stop: 30}, {pose: {armR: -2.2, armL: -2.2}, face: 'proud'}, {pose: 'b.stand', face: 'happy'})};
    acts['td.farmer.place'] = {tags: ['td', 'farm', 'beat'], hold: 'none', beats: B({pose: 'b.stand', face: 'happy'}, {pose: {armR: -1.2, elbowR: -0.5, bend: -0.1}, face: 'focused'},
      {pose: {armR: 1.2, armL: 0.3, bend: 0.45, kneeR: 0.4, dy: 2}, face: 'determined'}, {pose: {armR: 0.7, bend: 0.2, dy: 1}, face: 'proud'}, {pose: 'b.stand', face: 'happy'})};
    acts['td.col.read'] = {tags: ['td', 'collector', 'beat'], beats: B({pose: 'b.stand', face: 'neutral'}, {pose: {armR: 0.6, armL: 0.6, bend: 0.1}, face: 'focused'},
      {pose: {armR: -1.4, armL: -1.2, elbowR: -0.8, elbowL: -0.8, bend: -0.12}, face: 'smug', stop: 40}, {pose: {armR: -1.2, armL: -1.0, elbowR: -0.8, elbowL: -0.8}, face: 'smug'}, {pose: 'b.stand', face: 'neutral'})};
    acts['td.col.point'] = {tags: ['td', 'collector', 'beat'], beats: B({pose: 'b.stand', face: 'smug'}, {pose: {armR: -2.4, elbowR: -0.6, bend: -0.12}, face: 'fierce'},
      {pose: {armR: 1.5, elbowR: 0.0, bend: 0.18, shift: 2}, face: 'fierce', stop: 30}, {pose: {armR: 1.2, bend: 0.1}, face: 'smug'}, {pose: 'b.stand', face: 'smug'})};
    acts['td.col.weigh'] = {tags: ['td', 'collector', 'beat'], beats: B({pose: 'b.stand', face: 'smug'}, {pose: {armR: -2.6, armL: -2.6, bend: -0.15}, face: 'determined'},
      {pose: {armR: 1.0, armL: 1.0, elbowR: -0.6, elbowL: -0.6, bend: 0.3, shift: 2}, face: 'effort', stop: 40}, {pose: {armR: 0.6, armL: 0.6, bend: 0.12}, face: 'smug'}, {pose: 'b.stand', face: 'smug'})};
    Object.keys(GMOVES).forEach(m => { acts['td.goat.' + m] = {beats: GMOVES[m].map(b => ({pose: {}, ms: b.ms, ease: b.ease, contact: !!b.contact, stop: b.stop || 0})), tags: ['td', 'goat']}; });
    Acting.add({acts}, {by: 'TD-Stories chat', block: 'td-fd3c', game: 'td-stories', date: '2026-12-04'}); })();
  const ACT = window.Acting && Acting.has ? k => Acting.has('acts', k) : () => false;
  let FA = null, GA = null, GB = {last: null}, TA = {};
  function event(e){
    if(!G || !window.Acting) return;
    if(e.k === 'windup' && e.hero === 'farmer'){ const mv = ACT(FMOVE[e.key]) ? FMOVE[e.key] : 'move.cast.raise', f = FD.front ? FD.front(G) : null, H = G.heroes.farmer;
      FA = {g: G, mv, key: e.key, at: e.at, dir: f && IX(f.x, f.y) < IX(H.x, H.y) ? -1 : 1, run: Acting.play({name: 'Farmer'}, mv, {t0: G.t, contactAt: e.at, side: 'player', calm: motCalm(), onContact: () => contact('farmer', mv)})}; return; }
    if(e.k === 'windup' && e.hero === 'goat'){ const m = GMOVE[e.key] || 'hop'; GA = {g: G, move: m, run: Acting.play({name: 'Chewy'}, 'td.goat.' + m, {t0: G.t, contactAt: e.at, onContact: () => contact('goat', m)})}; return; }
    if(e.k === 'fizzle'){ const H = G.heroes[e.hero] || G.heroes.farmer; floatText(H.x, H.y - 1.2, '💨', '#7A5C88', 0.7); return; }
    if(e.k === 'foeSkill' && e.skill === 'weigh'){ if(e.n > 0){ floatText(e.x, e.y - 1.2, '⚖️ Weigh-in!', '#C8A048', 1.1); burst(e.x1, e.y1, 0.6, ['⚖️', '💨'], 5); SHAKE = Math.max(SHAKE, 0.12); }
      if(!G.toldWeigh){ G.toldWeigh = 1; FDV.cry('weigh'); banner('⚖️ "Time for a weigh-in!" — Mr. Scales pulls the nearest clerk 2 tiles closer!', 'bad'); } }
    if(e.k === 'pay' && G.jail){ G.lastPay = G.t; }
    const id = e.k === 'foeSkill' && T_SKILL[e.skill] ? e.id : e.k === 'flatten' ? e.by : null; if(id == null) return;
    const x = G.enemies.find(q => q.id === id); if(!x || x.gone) return; const mv = TRICK2[x.type]; if(!mv || !ACT(mv)) return;
    if(TA.g !== G) TA = {g: G}; TA[id] = {run: Acting.play({name: 'collector'}, mv, {t0: G.t, contactAt: G.t + 0.05, side: 'enemy', calm: motCalm()})}; }
  // a move's CONTACT on screen: a sound + a little punch (the engine casts the skill on the same tick)
  function contact(h, mv){ if(!FX) return; const k = (/dig|hammer|butt|kick/.exec(mv) || [''])[0]; tdSnd(k === 'kick' ? 'butt' : k, /throw|dig|hammer|butt|kick/.test(mv) ? 'whoosh' : /bleat/.test(mv) ? 'pop' : 'tap'); if(/hammer|dig|butt|kick/.test(mv)) SHAKE = Math.max(SHAKE, 0.08); }
  // 🧑‍🌾 called by motFarmerOpt (TDBook_farmer): the Farmer's skill move, while it plays
  function farmerAct(H, st, col, x, t, dir){ const A = FA; if(!A || A.g !== G) return null; const f = A.run.at(G.t); if(!f || f.done){ FA = null; return null; } if(f.prop) delete f.prop; return {dir: A.dir || dir, act: f}; }
  // 🐐 called by fdGoat: Chewy's pose — a skill move, or a small butt on every auto attack
  function gPoseAt(A, t){ const f = A.run.at(t); if(!f || f.done) return null; const B = GMOVES[A.move], i = Math.max(0, Math.min(B.length - 1, f.i | 0)), cur = B[i].pose, prev = i ? B[i - 1].pose : {},
      nm = ['ready', 'anticipation', 'contact', 'follow', 'settle'][i], e = Acting.ease(B[i].ease || (Acting.DEF_EASE && Acting.DEF_EASE[nm]) || 'quadInOut'), q = e(Math.max(0, Math.min(1, f.q || 0))), P = {};
    Object.keys(prev).concat(Object.keys(cur)).forEach(k => { if(k in P) return; const a = prev[k] || 0, b = cur[k] || 0; P[k] = a + (b - a) * q; }); return P; }
  function goatPose(H){ if(!window.Acting || !G) return null;
    if(H.atkT && H.atkT !== GB.last){ GB.last = H.atkT; if(!GA || GA.g !== G) GA = {g: G, move: 'butt', run: Acting.play({name: 'Chewy'}, 'td.goat.butt', {t0: G.t - 0.2, contactAt: G.t})}; }
    if(!GA || GA.g !== G) return null; const P = gPoseAt(GA, G.t); if(!P){ GA = null; return null; } return {pose: P}; }
  // 🧑‍💼 called by fdCollector: a collector doing their trick is drawn live (everyone else stays cached pictures)
  function collector(g, e, set, x, fy, flip, alpha, t){ if(TA.g !== G) return false; const A = TA[e.id]; if(!A || !set || !set.who) return false; if(e.gone){ delete TA[e.id]; return false; }
    const f = A.run.at(G.t); if(!f || f.done){ delete TA[e.id]; return false; } const dir = flip ? -1 : 1;
    g.save(); g.globalAlpha = alpha; Acting.draw(g, Object.assign({}, set.who, {dir}), x, fy, set.k, f, {t, dir}); g.restore(); return true; }
  const reset = () => { FA = null; GA = null; TA = {}; GB = {last: null}; };
  return {version: 'fd-3c', JAIL, FMOVE, GMOVES, GMOVE, TRICK2, fd3cTruck, fd3cScale, fd3cLamp, townPic, diaryPic, playHeroes, finish, lamp, townItems, event, farmerAct, goatPose, gPoseAt, collector, reset};
})();
window.FD2 = FD2;
GameParts.loaded('TDBook_farmer2', 'td-vo2');
