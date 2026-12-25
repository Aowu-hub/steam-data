
GameParts.css('Crackaword_chase', "/* 🏦 cw-r3a door chase — the result card's door list (one row a door, scrolls inside the card when ♾️ runs long) */\n.cw-chase{margin:6px 0 4px;min-width:0;max-width:100%;box-sizing:border-box;padding:8px 10px;border-radius:14px;background:rgba(255,255,255,.08);border:2px solid rgba(255,214,120,.45);}\n.cw-chase .cc-h{font:700 clamp(13px,2.2vh,16px) Fredoka,sans-serif;margin-bottom:6px;text-align:center;}\n.cw-chase .cc-list{display:flex;flex-direction:column;gap:4px;max-height:min(30vh,210px);overflow-y:auto;}\n.cw-chase .cc-w{display:grid;grid-template-columns:auto auto auto minmax(0,1fr);min-width:0;width:100%;box-sizing:border-box;align-items:center;gap:6px;text-align:left;padding:4px 8px;border-radius:10px;border:none;\n  background:rgba(59,178,115,.18);color:inherit;font:600 clamp(12px,1.9vh,14px) Nunito,sans-serif;cursor:pointer;min-height:30px;}\n.cw-chase .cc-w.lost{background:rgba(160,70,70,.22);}\n.cw-chase .cc-w .n{font-size:.85em;opacity:.85;white-space:nowrap;}\n.cw-chase .cc-w .p{font-size:1.25em;}\n.cw-chase .cc-w b{font-family:SPThai,Fredoka,sans-serif;letter-spacing:.06em;}\n.cw-chase .cc-w .m{opacity:.85;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}\n");
/* 🏦 Crackaword door chase (cw-r3a, 2026-12-04, 🔐 Crackaword chat) — Lockjaw the thief runs from vault to vault; open every door to corner him.
   📏 born split: a GameParts part (Crackaword_chase), loaded only when a 🏦 Chase mode is picked. It uses the page's own G / CWE / CWArt / lj / kk / say …
   Modes: 🏦 Corner Bank = 3 doors · 🏛️ Grand Vault = 5 doors · ♾️ Endless Chase = until a door beats you (or 🏳️ Stop chase).
   Each door = one normal round (the level's tries + hard rule; length = the 🗺️ pick). Words get harder: +1 band every 2 doors, capped at the level's top (CWE.chaseBand).
   💡 peeks are ONE pool for the whole chase. Door opens (wheel CONTACT) → Lockjaw 'run's off (0.8 s) → the next door slides in from the right (0.7 s) → bolts snap shut (clunk) → "Door n!".
   ♾️ the place changes every 5 doors: 🔐 steel → 🌴 jungle wood → 🌋 lava stone → 🚀 space hatch (room + door look + mood music together).
   Score = every door's points + chase bonus doors² × 10 (CWE.chaseBonus).
     CWChase.is(mode) · .start(mode, lvl, L) → c · .pick(c, done) → answer · .opening(G) · .opened(G) (door contact, not the last door) · .tick(G) · .isLast(G)
     .doorOpts(G, o, t) → the door options for this frame · .ljAt(G, t, x, y, W) → Lockjaw's {x, y} · .peeksUsed(G) · .points(G) · .finish(G) → result info · .words(card, G) */
window.CWChase = (() => {
  const MODES = {corner: {of: 3, icon: '🏦', name: 'Corner Bank'}, grand: {of: 5, icon: '🏛️', name: 'Grand Vault'}, endless: {of: 0, icon: '♾️', name: 'Endless Chase'},
    rush: {of: 0, icon: '⚡', name: 'Vault Rush', rush: 180}};   // ⚡ cw-r3b: as many vaults as you can in 3 min (a missed vault = the next one; the clock stops during a hand-off)
  const PLACE = {steel: {icon: '🔐', name: 'Steel vault', fam: 'detective'}, wood: {icon: '🌴', name: 'Jungle wood', fam: 'story'}, stone: {icon: '🌋', name: 'Lava stone', fam: 'arena'}, space: {icon: '🚀', name: 'Space hatch', fam: 'think'}};
  const SWING = 1.35, RUN = 0.8, SLIDE = 0.7, LOCK = 0.35, FAST = {SWING: 0.8, RUN: 0.45, SLIDE: 0.4, LOCK: 0.2};   // ⚡ Rush = a quick hand-off   // after the wheel contact: the door swings (≈1.35 s) → Lockjaw runs → the next door slides in → bolts lock
  const is = mode => !!MODES[mode];
  function start(mode, lvl, L){
    const M = MODES[mode]; return {mode, M, of: M.of, door: 1, opened: 0, used: new Set(), words: [], peeks: 0, pts: 0, lvl, L, place: 'steel',
      phase: '', at: 0, log: [], rush: M.rush || 0, left: M.rush || 0, T: M.rush ? FAST : {SWING, RUN, SLIDE, LOCK}};
  }
  const placeOf = c => c.of || c.rush ? 'steel' : CWE.chasePlace(c.door);
  function pick(c, done){ const a = CWE.chasePick(c.L.len, c.lvl, c.door, c.used, done); if(a) c.used.add(a.w); return a; }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const goal = c => c.rush ? '⚡ Vault Rush · vault ' + c.door + ' · 🔓 ' + c.opened + ' cracked' : '🏦 Catch Lockjaw! Door ' + c.door + (c.of ? ' of ' + c.of : '') + (c.of ? '' : ' · ♾️');
  // the start of a chase: Lockjaw stands by door 1, laughs, the door locks with a clunk
  function opening(G){
    const c = G.chase; c.place = placeOf(c); G.theme = c.place; c.phase = 'lock'; c.at = G.t; G.busy = true;
    lj('laugh', 0.1); UISound.did('hit', 'metal', {size: .7, or: 'tap'}); c.log.push({t: G.t, ev: 'lock', door: c.door}); feed('lock', c);
    setTimeout(() => { if(G.chase === c && c.phase === 'lock'){ c.phase = ''; G.busy = false; } }, c.T.LOCK * 1000 + 250);
    showMsg(goal(c)); hudDoors(G);
  }
  // a door opened (the wheel act's CONTACT) and it is NOT the last one: Lockjaw runs, the next door comes in after the swing
  function opened(G){
    const c = G.chase, R = G.R; c.opened++; c.pts += CWE.score(R, G.lvl, G.L.mult) || 0; c.counted = true; c.peeks += R.reveals.length;
    c.words.push({w: R.answer, won: true, info: R.info || {}}); markDone(R.answer, true, R.info || {});
    G.open = G.t; lj('run', 0.5); kk('cheer', 0.3); coins(24); UISound.did('hit', 'metal', {size: .9, or: 'success'}); UISound.did('coin', {v: .7, delay: .4});
    c.phase = 'swing'; c.at = G.t; G.busy = true; c.log.push({t: G.t, ev: 'open', door: c.door}); feed('open', c);
    say(c.rush ? 'Next vault!' : c.of && c.door + 1 === c.of ? 'Last door — get him!' : 'After him!', 'big'); hudDoors(G);
  }
  // ⚡ Rush: a vault that beat you (out of tries or ⏭️ skipped) — its word goes on the list, the next vault comes at once
  function missed(G){
    const c = G.chase, R = G.R; c.peeks += R.reveals.length; c.words.push({w: R.answer, won: false, info: R.info || {}}); markDone(R.answer, false, R.info || {}); c.counted = true;
    lj('laugh'); showMsg('🔒 It was <b>' + UI.esc(R.answer) + '</b> — next vault!'); c.phase = 'run'; c.at = G.t; G.busy = true; c.log.push({t: G.t, ev: 'miss', door: c.door}); feed('miss', c); hudDoors(G);
  }
  // the hand-off on the game clock: swing → run → slide (the new round starts here) → lock → play
  function tick(G){
    const c = G.chase; if(!c || G.paused) return; const a = G.t - c.at, T = c.T;
    if(c.rush && !c.phase && !c.timeUp && !G.R.over){ c.left -= G.dt || 0; if(Math.ceil(c.left) !== c.shownLeft){ c.shownLeft = Math.ceil(c.left); hudDoors(G); }
      if(c.left <= 0){ c.left = 0; c.timeUp = true; c.log.push({t: G.t, ev: 'time'}); feed('time', c); UISound.play('error'); if(UI.banner) UI.banner('Time\'s up!', {icon: '⏱'}); if(!G.busy){ CWE.giveUp(G.R); lostIt(); } } return; }
    if(c.rush && c.timeUp && !c.phase && !G.busy && !G.R.over){ CWE.giveUp(G.R); lostIt(); return; }   // the clock ran out mid-flip: end once the row has landed
    if(!c.phase) return;
    if(c.phase === 'swing' && a >= T.SWING - T.RUN){ c.phase = 'run'; c.at = G.t; c.log.push({t: G.t, ev: 'run', door: c.door}); feed('run', c); return; }
    if(c.phase === 'run' && a >= T.RUN){ nextDoor(G); return; }
    if(c.phase === 'slide' && a >= T.SLIDE){ c.phase = 'lock'; c.at = G.t; lj('laugh'); UISound.did('hit', 'metal', {size: .7, or: 'tap'}); c.log.push({t: G.t, ev: 'lock', door: c.door}); feed('lock', c); return; }
    if(c.phase === 'lock' && a >= T.LOCK && !G.held){ /* 💥 cw-r4: a comic mini that holds keeps the lock beat waiting (play stays stopped) */ c.phase = ''; G.busy = false; if(c.timeUp){ CWE.giveUp(G.R); lostIt(); return; } renderBoard(); }
  }
  function nextDoor(G){
    const c = G.chase, before = c.place; c.door++; c.place = placeOf(c); c.counted = false;
    const ans = pick(c, doneSet()); if(!ans){ c.phase = ''; G.busy = false; finishChase(G); return; }
    // a fresh round on the same G: tries reset, peeks carry over (one pool), the board + tumblers + dial start clean
    G.R = CWE.round({answer: ans.w, tries: G.L.tries, hard: !!G.L.hard, always: !!G.L.always, info: ans});
    Object.assign(G, {typed: '', shown: {}, greens: {}, tum: [], lit: {}, open: 0, dialA: 0, dialTo: 0, flash: null, flipRow: null, newFlip: null, guide: false, ended: false,
      pic: G.picAllowed && G.L.pic === 'start' && !!ans.p, picT: G.t + SLIDE, picFx: false, clock: G.L.timer || 0, theme: c.place});
    if(typeof WordPool !== 'undefined') WordPool.prefetch([ans.w]);
    c.phase = 'slide'; c.at = G.t; c.log.push({t: G.t, ev: 'slide', door: c.door, place: c.place}); feed('slide', c); if(c.place !== before) try{ GameComic._feed('place', {place: c.place, door: c.door, from: before}); }catch(e){}
    lj('grump'); BAR.level(G.L.emoji + ' ' + G.L.name + ' · ' + G.L.len + ' letters', G.L.hardcore ? 'hc' : '');
    if(c.place !== before){ swapMood(G, c.place); if(UI.banner) UI.banner('New place: ' + PLACE[c.place].name + '! · Door ' + c.door, {icon: PLACE[c.place].icon}); }
    else if(UI.banner) UI.banner(c.rush ? 'Vault ' + c.door + '!' : 'Door ' + c.door + (c.of ? ' of ' + c.of : '') + '!', {icon: c.rush ? '⚡' : '🚪'});
    showMsg(goal(c)); renderBoard(); hudDoors(G);
  }
  function swapMood(G, place){ try{ if(G.mood && G.mood.stop) G.mood.stop(); G.mood = UISound.mood ? UISound.mood(place === 'steel' && window.cwMoodRecipe ? cwMoodRecipe() : {fam: PLACE[place].fam, id: 'crackaword-' + place}) : null; }catch(e){ G.mood = null; } }   // 🎵 cw-r4: back on steel = the Vault suspense mood
  function feed(ev, c){ try{ if(window.GameComic) GameComic._feed('chase', {ev, door: c.door, of: c.of, place: c.place, mode: c.mode}); }catch(e){} }   // 💥 cw-r4 hand-off moments
  const isLast = G => !!(G.chase && G.chase.of && G.chase.door >= G.chase.of);
  // the door this frame: during the slide the new door comes in from the right with its bolts open, then they snap shut
  function doorOpts(G, o){
    const c = G.chase; if(!c) return o; const a = G.t - c.at;
    if(c.phase === 'slide') o.bolts = 1; else if(c.phase === 'lock') o.bolts = 1 - CWArt.ease(a / c.T.LOCK);
    return o;
  }
  function drawDoor(g, G, vg, W, o){
    const c = G.chase; if(c && c.phase === 'slide') return CWArt.slide(g, vg.cx, vg.cy, vg.r, W, (G.t - c.at) / c.T.SLIDE, o);
    CWArt.door(g, vg.cx, vg.cy, vg.r, o); return vg.cx;
  }
  // Lockjaw: on the rim as always · 'run' = hop-runs off the right edge · on the slide he rides in on the new door's rim
  function ljAt(G, t, x, y, W, vg, doorX){
    const c = G.chase; if(!c) return {x, y};
    if(c.phase === 'run') return CWArt.runPath((G.t - c.at) / c.T.RUN, x, y, W + 60);
    if(c.phase === 'slide') return {x: x + (doorX - vg.cx), y};
    return {x, y};
  }
  const peeksUsed = G => (G.chase ? G.chase.peeks : 0);
  // the bar's score: every opened door (+ the bonus once the chase ends) — the door being cracked adds its points when it opens
  const points = G => { const c = G.chase; if(!c) return 0; return c.total != null ? c.total : c.pts + (c.counted || !G.R.won ? 0 : CWE.score(G.R, G.lvl, G.L.mult) || 0); };
  // the end (a door beat you · 🏳️ stopped · the last door opened): the last round's word joins the list, the bonus is added
  function finish(G){
    const c = G.chase, R = G.R, won = R.won;
    if(!c.counted){ if(won){ c.opened++; c.pts += CWE.score(R, G.lvl, G.L.mult) || 0; } c.peeks += R.reveals.length; c.words.push({w: R.answer, won, info: R.info || {}}); } c.counted = true;
    if(c.rush){ const st = c.opened >= 8 ? 3 : c.opened >= 5 ? 2 : c.opened >= 3 ? 1 : 0; c.total = c.pts; c.log.push({t: G.t, ev: 'end', opened: c.opened}); feed('end', c);
      try{ GameComic._feed('chaseEnd', {rush: true, caught: false, cleared: c.opened >= 3, opened: c.opened, of: 0, stars: st, mode: c.mode}); }catch(e){}
      return {rush: true, caught: false, cleared: c.opened >= 3, stars: st, bonus: 0, score: c.pts, opened: c.opened, of: 0, peeks: c.peeks, M: c.M,
        title: '⚡ ' + c.opened + ' vault' + (c.opened === 1 ? '' : 's') + ' cracked in ' + mmss(c.rush) + '!'}; }
    const bonus = CWE.chaseBonus(c.opened), caught = !!c.of && c.opened >= c.of;
    const cleared = caught || (!c.of && c.opened >= 3);   // ♾️ 3 doors = the level counts as cracked (the same as 🏦 Corner Bank)
    const stars = !cleared ? 0 : c.of ? (c.peeks ? 2 : 3) : c.opened >= 15 ? 3 : c.opened >= 10 ? 2 : 1;
    c.total = c.pts + bonus; c.log.push({t: G.t, ev: 'end', opened: c.opened, caught}); feed('end', c);
    try{ GameComic._feed('chaseEnd', {rush: false, caught, cleared, opened: c.opened, of: c.of, stars, mode: c.mode}); }catch(e){}
    return {caught, cleared, stars, bonus, score: c.pts + bonus, opened: c.opened, of: c.of, peeks: c.peeks, M: c.M,
      title: caught ? c.M.icon + ' You caught Lockjaw!' : c.of ? 'Lockjaw got away — ' + c.opened + ' of ' + c.of + ' doors!' : '♾️ You chased Lockjaw through ' + c.opened + ' door' + (c.opened === 1 ? '' : 's') + '!'};
  }
  function finishChase(G){ if(!G.R.over){ CWE.giveUp(G.R); } lostIt(); }
  // the result card: every door's word with its picture + meaning (🔓 opened · 🔒 the door that beat you) — tap = the shared 📖 card, ‹ › through them
  function words(card, G){
    const c = G.chase, top = card.querySelector('.gf-r-top'); if(!c || !top) return; const old = card.querySelector('.cw-chase'); if(old) old.remove();
    const box = document.createElement('div'); box.className = 'cw-chase'; box.id = 'cw-chase';
    box.innerHTML = '<div class="cc-h">' + c.M.icon + ' ' + c.M.name + ' · 🚪 ' + c.opened + (c.of ? '/' + c.of : '') + ' doors</div><div class="cc-list">' + c.words.map((x, i) => {
      const wp = (typeof WordPool !== 'undefined' && WordPool.peek(x.w)) || {}, m = wp.m || x.info.m || '';
      return '<button type="button" class="cc-w' + (x.won ? '' : ' lost') + '" data-i="' + i + '" data-sound="pop" title="📖 ' + x.w + '"><span class="n">' + (x.won ? '🔓' : '🔒') + ' ' + (i + 1) + '</span><span class="p">' + UI.esc(x.info.p || wp.e || '🔐') + '</span><b>' + UI.esc(x.w) + '</b><span class="m">' + UI.esc(m) + '</span></button>'; }).join('') + '</div>';
    top.after(box); const list = c.words.map(x => x.w);
    box.querySelectorAll('.cc-w').forEach(b => { b.onclick = () => WordPool.card(list, Number(b.dataset.i), Object.assign(dictOpts('chase'), {onOpen: null, onClose: null})); });
  }
  function hudDoors(G){ const c = G.chase; if(!c) return;
    if(c.rush){ BAR.count('doors', '🔓', String(c.opened), 'Vaults cracked'); BAR.count('rush', '⏱', mmss(Math.max(0, Math.ceil(c.left))), 'Rush time left', c.left <= 30); return; }
    BAR.count('doors', '🚪', c.of ? Math.min(c.of, c.door) + '/' + c.of : String(c.door), c.of ? 'Door' : 'Door (♾️)'); }
  return {MODES, PLACE, is, start, pick, opening, opened, missed, tick, isLast, doorOpts, drawDoor, ljAt, peeksUsed, points, finish, words, hudDoors, goal, version: 'cw-r3b', T: {SWING, RUN, SLIDE, LOCK}, FAST};
})();
GameParts.loaded('Crackaword_chase', 'cw-r4');
