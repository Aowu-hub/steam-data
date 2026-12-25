
UISound.need && UISound.need(['body', 'page']);
(function(){
  'use strict';
  if(typeof ENG === 'undefined' || !ENG || !ENG.newDuel) return;
  // 🔄 the turn card's box (made here: a kit file holds only <style> + <script> — the site cuts it)
  if(!document.getElementById('iw-turn')){ const t = document.createElement('div'); t.className = 'iw-turn hidden'; t.id = 'iw-turn'; t.setAttribute('role', 'dialog'); t.setAttribute('aria-label', 'Whose turn');
    t.innerHTML = '<div class="iw-turn-card" id="iw-turn-card"></div>'; document.body.appendChild(t); }
  const COLS = ['#FF7A3C', '#2FB6E8'];   // 🔴 player 1 (the one who opened the game) · 🔵 player 2
  const DMODES = ENG.DUEL_MODES || ['plus', 'tri', 'four', 'six', 'sound'];
  // the duel picks (this device remembers them per player, like every other pick)
  const D = {partner: '', mode: 'plus', way: 'turns', hand: true, lvl2: 0, steal: 'half'};
  const raceOk = () => Math.min(innerWidth, innerHeight) >= 600;   // ⚡ tablets + computers only (📱 phones: the 2 banks get too small — Aowu Q3 ⭐)
  const FIRST = 3;   // ⚡ iw-sp1: 1 v 1 starts on Hard pictures
  const openFor = (name, i) => i <= 4 || (progressOf(name).unlocked || 0) >= 5;   // iw-sp1 (Aowu 2026-12-25 "multiplay need hard images"): every level up to 🌋 Extreme is open in 1 v 1, only 💀 is still earned
  const others = () => S.players.filter(p => p.Name !== S.player);
  const levels = () => [PICK.lvl, D.hand ? D.lvl2 : PICK.lvl];
  const modeOpenAt = (m, lv) => ENG.LEVELS[lv].modes.includes(m);
  function load(){
    const o = others(); D.partner = o.some(p => p.Name === ls.get('duoWho')) ? ls.get('duoWho') : (o[0] ? o[0].Name : '');
    D.mode = DMODES.includes(ls.get('duoMode')) ? ls.get('duoMode') : 'plus'; D.way = ls.get('duoWay') === 'race' && raceOk() ? 'race' : 'turns';
    D.hand = ls.get('duoHand') !== '0'; D.steal = ['half', 'full', 'none'].includes(ls.get('duoSteal')) ? ls.get('duoSteal') : 'half';
    const l2 = Number(ls.get('duoLvl2')); D.lvl2 = D.partner && openFor(D.partner, l2) && ls.get('duoLvl2') != null ? l2 : FIRST;
  }
  const chip = (txt, on, fn, o) => { const b = document.createElement('button'); b.className = 'sp-btn sp-chip chip' + (on ? ' on' : '') + (o && o.cls ? ' ' + o.cls : ''); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('data-sound', o && o.off ? 'none' : 'pop');
    b.innerHTML = txt; if(o && o.off){ b.setAttribute('aria-disabled', 'true'); b.title = o.off; } if(o && o.id) b.id = o.id;
    b.onclick = () => { if(o && o.off){ UISound.play('error'); UI.toast(o.off); return; } fn(); }; return b; };   // house .sp-chip + .on (a GF tick badge would cover short chip words)
  const row = (box, head, items) => { const h = document.createElement('h4'); h.textContent = head; box.appendChild(h); const r = document.createElement('div'); r.className = 'opts'; items.forEach(x => x && r.appendChild(x)); box.appendChild(r); return r; };
  // 👥 the setup box (below 🎚️ Level): who plays with you · puzzle · how · levels · a missed word
  function box(el){
    if(!D.loaded){ load(); D.loaded = true; }
    const o = others(), save = (k, v) => ls.set(k, v), redo = () => renderSetup();
    el.innerHTML = '<h3>👥 4. Two players · one ' + (raceOk() ? 'tablet' : 'phone') + '</h3>'; el.classList.add('iw-duo');
    if(!o.length){ el.insertAdjacentHTML('beforeend', '<p>Add a 2nd player on the Dashboard first — then you can play 1 v 1 here.</p>'); return; }
    if(!o.some(p => p.Name === D.partner)) D.partner = o[0].Name;
    row(el, '🧑‍🤝‍🧑 Play with', o.map(p => { const b = chip('<span class="nm">' + UI.esc(p.Name) + '</span>', p.Name === D.partner, () => { D.partner = p.Name; save('duoWho', p.Name); if(!openFor(p.Name, D.lvl2)) D.lvl2 = FIRST; redo(); }, {cls: 'who'});
      const c = document.createElement('canvas'); c.width = 60; c.height = 70; b.prepend(c); try{ drawPreviewCanvas(c, myAvatar(p.Name), {name: p.Name, t: 1}); }catch(e){} b.dataset.who = p.Name; return b; }));
    const lv = levels();
    row(el, '🧩 Puzzle', DMODES.map(k => { const M = modeOf(k), shut = !lv.every(x => modeOpenAt(k, x));
      return chip(M.icon + ' ' + M.short, k === D.mode, () => { D.mode = k; save('duoMode', k); redo(); }, {off: shut ? M.icon + ' ' + M.short + ' opens at ' + minLevelName(k) + ' — for BOTH players' : '', cls: 'dm'}); }));
    row(el, '🎮 How', [chip('🔄 Take turns', D.way === 'turns', () => { D.way = 'turns'; save('duoWay', 'turns'); redo(); }, {id: 'duo-turns'}),
      chip('⚡ Split race', D.way === 'race', () => { D.way = 'race'; save('duoWay', 'race'); redo(); }, {id: 'duo-race', off: raceOk() ? '' : '⚡ Split race needs a tablet or a computer — on a phone, take turns 🔄'})]);
    row(el, '⚖️ Levels', [chip('⚖️ Each their own', D.hand, () => { D.hand = true; save('duoHand', 1); redo(); }, {id: 'duo-hand'}), chip('🤝 Same level', !D.hand, () => { D.hand = false; save('duoHand', 0); redo(); }, {id: 'duo-same'})]);
    if(D.hand) row(el, '🎚️ ' + D.partner + '\'s level', LEVELS.map((L, i) => chip(L.emoji + ' ' + L.name, i === D.lvl2, () => { D.lvl2 = i; save('duoLvl2', i); redo(); },
      {cls: 'lv', off: openFor(D.partner, i) ? '' : D.partner + ' has not opened ' + L.name + ' yet 🔒'})));
    if(D.way === 'turns') row(el, '🥷 A missed word', [chip('🥷 Steal it · ½ points', D.steal === 'half', () => { D.steal = 'half'; save('duoSteal', 'half'); redo(); }, {id: 'duo-half'}),
      chip('🥷 Steal it · full points', D.steal === 'full', () => { D.steal = 'full'; save('duoSteal', 'full'); redo(); }), chip('No stealing', D.steal === 'none', () => { D.steal = 'none'; save('duoSteal', 'none'); redo(); })]);
    el.insertAdjacentHTML('beforeend', '<p class="note">' + (D.way === 'race' ? (innerWidth > innerHeight ? '⚡ Sit side by side — ' + UI.esc(D.partner) + ' plays the LEFT half.' : '⚡ Sit face to face — the top half is turned round for ' + UI.esc(D.partner) + '.') + ' The SAME word for both: the first clap wins it!'
      : '🔄 ' + ENG.DUEL_TURNS + ' words each — hand the ' + (raceOk() ? 'tablet' : 'phone') + ' over when the card says. ⏭ Pass gives the word to the other player' + (D.steal === 'none' ? '.' : ' to steal!')) + '</p>');
  }
  const mode = () => D.mode;
  const withPlayer = name => { if(!D.loaded){ load(); D.loaded = true; } if(others().some(p => p.Name === name)){ D.partner = name; ls.set('duoWho', name); } };   // iw-sp1: the cover's 👥 Same device names the partner
  const startText = () => { const L1 = LEVELS[PICK.lvl], L2 = LEVELS[levels()[1]], M = modeOf(D.mode);
    return '▶ Start · 👥 ' + (D.way === 'race' ? '⚡ ' : '🔄 ') + M.icon + ' ' + M.short + ' · ' + L1.emoji + (D.hand ? ' v ' + L2.emoji : ''); };

  /* ---------- ▶ start: two players, two avatars, ONE game state (their score sheets swap in on each turn) ---------- */
  function start(){
    if(!D.loaded){ load(); D.loaded = true; }
    if(!D.partner){ UISound.play('error'); UI.toast('Pick who plays with you 👥'); return; }
    if(D.way === 'race' && !raceOk()) D.way = 'turns';
    const lv = levels(); if(!lv.every(x => modeOpenAt(D.mode, x))){ UISound.play('error'); UI.toast(modeOf(D.mode).name + ' opens at ' + minLevelName(D.mode) + ' — for BOTH players'); return; }
    cancelAnimationFrame(rafId); hideResult(); if(Cover) Cover.hide(); closeTurn();
    const names = [S.player, D.partner], seed = ((Date.now() >>> 0) ^ 0x2b3c4d) >>> 0;
    const d = ENG.newDuel(PUZZLES, {levels: lv, mode: D.mode, pack: PICK.pack, seed, way: D.way, steal: D.steal, done: names.map(n => doneIds(n))});
    if(d.over){ UISound.play('error'); UI.toast('No puzzles here yet — pick another pack 🗺️'); return; }
    if(UI.modeTried) try{ UI.modeTried(S.player, GAME_ID, 'duel'); }catch(e){}
    const P = names.map((n, i) => ({name: n, col: COLS[i], lvl: lv[i], L: LEVELS[lv[i]], me: {key: 'p' + i, who: {name: n, av: myAvatar(n)}, act: null}}));
    const R0 = d.way === 'race' ? {mode: D.mode, list: d.list, i: 0, over: false, streak: 0, chain: 0, score: 0, res: [], hints: 0, wrong: 0, best: 0} : d.runs[0];
    if(window.WordPool) try{ WordPool.prefetch((d.list || d.runs[0].list.concat(d.runs[1].list)).map(p => p.word)); }catch(e){}
    G = {lvl: lv[0], L: P[0].L, run: R0, r: null, t: 0, tp: 0, last: performance.now(), pz: {}, paused: false, busy: null, hold: null, fx: [], pops: [], taps: 0, lastTap: 0, first: false, merged: false,
      left: P[0].L.timer || 0, me: P[0].me, duel: {d, P, way: d.way, T: null, cur: 0, passed: [false, false], race: R0}};
    BAR.el.classList.add('iw-duo'); bar();
    BAR.level('👥 ' + (d.way === 'race' ? '⚡ Race' : '1 v 1') + ' · ' + modeOf(D.mode).icon + ' ' + P[0].L.emoji + (lv[0] !== lv[1] ? ' v ' + P[1].L.emoji : ''), '');
    showScreen('play'); G.mood = startMood(); $('stage').classList.toggle('race', d.way === 'race'); topPanel(d.way === 'race');
    next(0, true);
    G.last = performance.now(); rafId = requestAnimationFrame(loop);
  }
  function bar(){ if(!G || !G.duel) return; const X = G.duel, d = X.d, on = X.way === 'race' ? -1 : X.cur;
    BAR.players([0, 1].map(i => ({k: 'duo' + i, av: (Array.from(X.P[i].name)[0] || '?').toUpperCase(), name: X.P[i].name, score: d.score[i], on: i === on, col: X.P[i].col}))); }
  // 🔄 the 2 players swap: their run sheet · level · avatar move into G (the solo game loop needs no change — `swapTo`, client patterns)
  function swapTo(i){ const X = G.duel, p = X.P[i]; X.cur = i; G.me = p.me; G.lvl = p.lvl; G.L = p.L; if(X.way === 'turns') G.run = X.d.runs[i]; }
  // the next table (also the first one): turn card between turns · ⚡ race = both rounds at once
  function next(delay, first){
    const go = () => { if(!G || !G.duel) return; const X = G.duel, d = X.d;
      back();
      if(d.over){ const R = ENG.duelResult(d), w = R.winner < 0 ? 0 : R.winner; swapTo(w); G.run.over = true; X.race.over = true; G.busy = 'cheer'; if(G.r) G.r.state = G.r.state === 'play' ? 'done' : G.r.state; scStart(G.me, 'cheer', G.t + 0.2); bar(); return; }
      const T = ENG.duelRound(d); X.T = T; X.passed = [false, false];
      if(T.race){ swapTo(0); G.r = T.r[0]; G.r2 = T.r[1]; X.race.i = d.k; }
      else { swapTo(T.who); G.r = T.r; G.r2 = null; }
      G.meanTxt = ''; G.tp = G.t; G.busy = null; G.hold = null; G.first = false; G.merged = false; G.merge = null; G.half = null; G.left = G.L.timer || 0; G.born = G.t; G.carry = null;
      jbStart(); hud(); bar(); layout();
      if(!T.race){ const prev = X.lastWho; X.lastWho = T.who; if(first || T.steal || prev !== T.who) showTurn(T, first); }
      else if(first) say('⚡ Same word for both — first clap wins!', 'big'); };
    if(!delay) return go(); G.wait = {at: G.t + delay, go};
  }
  // 🔄 "Mia's turn!" — the game waits until the new player taps ▶ (IW_AUTO tests tap it at once)
  function showTurn(T, first){
    const X = G.duel, p = X.P[T.who], o = X.P[1 - T.who], card = $('iw-turn-card'), d = X.d;
    card.style.setProperty('--pc', p.col);
    card.innerHTML = '<canvas width="220" height="256"></canvas><div class="big">' + (T.steal ? '🥷 Steal it, ' + UI.esc(p.name) + '!' : (first ? '👥 ' : '🔄 ') + UI.esc(p.name) + '\'s turn!') + '</div>'
      + '<div class="sub">' + (T.steal ? UI.esc(o.name) + ' passed this word — make it for ' + (d.stealMul === 1 ? 'full' : '½') + ' points!' : first ? 'You go first · ' + ENG.DUEL_TURNS + ' words each' : 'Hand the ' + (raceOk() ? 'tablet' : 'phone') + ' to ' + UI.esc(p.name) + ' 🤲') + '</div>'
      + (first ? '' : '<div class="score">' + UI.esc(X.P[0].name) + ' ⭐ ' + d.score[0] + ' · ' + UI.esc(X.P[1].name) + ' ⭐ ' + d.score[1] + '</div>')
      + '<button class="btn sp-btn sp-primary" id="iw-turn-go" data-sound="pop">▶ I\'m ' + UI.esc(p.name) + ' — go!</button>';
    try{ drawPreviewCanvas(card.querySelector('canvas'), myAvatar(p.name), {name: p.name, t: 1}); }catch(e){}
    $('iw-turn').classList.remove('hidden'); setPaused(true, 'turn'); snd('page.turn', T.steal ? 'unlock' : 'whoosh');
    $('iw-turn-go').onclick = () => { closeTurn(); if(G){ setPaused(false, 'turn'); G.tp = G.t; } };
    if(window.IW_AUTO && !window.IW_KEEP_TURN) $('iw-turn-go').click();   // 🤖 tests: the next player taps ▶ at once
  }
  function closeTurn(){ const t = $('iw-turn'); if(t) t.classList.add('hidden'); }

  /* ---------- ✔ / ⏭ / 💀 — the engine scores, the page shows it ---------- */
  // the CLAP's contact: the points of whoever clapped (turns: their own sheet · steal ½ · race: the winner)
  function solved(r, sec){ const X = G.duel, T = X.T, w = T.race ? (r === T.r[1] ? 1 : 0) : T.who;
    const pts = ENG.duelSolved(X.d, T, sec, w); if(T.race){ X.race.score = X.d.score[0]; X.race.streak = X.d.streak[w]; X.race.i = X.d.k; X.race.over = X.d.over; } bar();
    if(T.steal) say('🥷 Stolen! +' + pts, 'good'); else if(T.race) say('⚡ ' + X.P[w].name + ' got it first!', 'good');
    if(T.race) $('panel').classList.toggle('won', w === 0), $('panel2').classList.toggle('won', w === 1);
    return pts; }
  // ⏭ pass (both ways) · 💀 time-out (turns) — a miss: the word goes to the other player (steal) or to nobody
  function pass(side){ if(!G || !G.duel || G.paused) return; const X = G.duel, T = X.T; if(!T || G.busy) return;
    if(T.race){ const r = T.r[side]; if(X.passed[side] || r.state !== 'play') return; X.passed[side] = true; snd('page.turn', 'whoosh', {v: .6}); renderTop(); renderPanel();
      if(X.passed[0] && X.passed[1]){ ENG.duelMiss(X.d, T); X.race.i = X.d.k; X.race.over = X.d.over; say('Nobody got it — it was ' + wordOf(T.p) + '!', 'small'); G.busy = 'shown'; next(1.0); } return; }
    UI.confirm({icon: '⏭', title: 'Pass this word?', body: X.d.stealMul ? X.P[1 - T.who].name + ' can steal it' + (T.steal ? '' : ' for ' + (X.d.stealMul === 1 ? 'full' : '½') + ' points') + '.' : 'Nobody gets a point for it.', okText: 'Pass', cancelText: 'Keep trying'})
      .then(ok => { if(!ok || !G || G.busy || X.T !== T) return; miss(); }); }
  function miss(){ const X = G.duel, T = X.T, to = ENG.duelMiss(X.d, T), p = T.race ? T.p : T.r.p; snd('page.turn', 'whoosh'); bar(); if(T.race){ X.race.i = X.d.k; X.race.over = X.d.over; }
    say(T.steal || to < 0 ? 'It was ' + wordOf(p) + '!' : '🥷 ' + X.P[to].name + ' can steal it!', 'small'); G.busy = 'shown'; next(T.steal || to < 0 ? 0.9 : 0.5); }
  function timeout(){ UISound.play('error'); say('Time!', 'big'); G.busy = 'shown'; miss(); }

  /* ---------- ⚡ race: player 2's half (top, turned round) ---------- */
  function topPanel(on){ let p = $('panel2');
    if(!p && on){ const h = document.createElement('div'); h.className = 'iw-half2'; h.id = 'half2'; h.innerHTML = '<div class="iw-scene" id="scene2"><canvas id="cv2" aria-hidden="true"></canvas></div>';
      p = document.createElement('div'); p.className = 'iw-panel iw-top'; p.id = 'panel2'; h.appendChild(p);
      p.innerHTML = '<div class="iw-who" id="who2"><i></i><span></span></div><div class="iw-row" id="slots2" aria-label="The word (player 2)"></div><div class="iw-row" id="bank2" aria-label="Letters (player 2)"></div>'
        + '<div class="iw-tools" id="tools2"><button class="iw-tool" id="h2-letter" data-sound="none"><span class="ic">💡</span><span class="tx">Letter</span></button>'
        + '<button class="iw-tool" id="h2-sweep" data-sound="none"><span class="ic">🧹</span><span class="tx">Sweep</span></button>'
        + '<button class="iw-tool skip" id="h2-pass" data-sound="none"><span class="ic">⏭</span><span class="tx">Pass</span></button></div>';
      $('stage').insertBefore(h, $('stage').firstChild);
      $('h2-letter').onclick = () => hint2('letter'); $('h2-sweep').onclick = () => hint2('sweep'); $('h2-pass').onclick = () => pass(1); }
    const h2 = $('half2'); if(h2) h2.classList.toggle('hidden', !on);
    let w = $('who1'); if(!w && on){ w = document.createElement('div'); w.className = 'iw-who'; w.id = 'who1'; w.innerHTML = '<i></i><span></span>'; $('panel').insertBefore(w, $('panel').firstChild); }
    if(w) w.classList.toggle('hidden', !on);
  }
  const free2 = () => G && G.duel && G.duel.T && G.duel.T.race && !G.busy && !G.paused && G.r2 && G.r2.state === 'play' && !G.duel.passed[1];
  function tap2(i){ if(!free2()) return; const r = G.r2, t = r.bank[i]; if(!t || t.used >= 0 || t.gone) return;
    if(!ENG.place(r, i)) return; snd('land.soft', 'tap', {v: .5, rate: 1.2}); after2(); }
  function untap2(k){ if(!free2()) return; if(G.r2.lock[k]){ UISound.play('bump'); return; } if(ENG.unplace(G.r2, k)){ snd('cloth', 'drop', {v: .6}); renderTop(); } }
  function hint2(kind){ if(!free2()) return; const res = ENG.hint(G.r2, kind); if(res == null){ UISound.play('bump'); return; } UISound.play('unlock'); after2(); }
  // player 2 made the word → THEIR avatar takes the middle and claps (the scene + clap code use G.me / G.r — swapped in for this clap)
  function after2(){ const r = G.r2, last = r.events[r.events.length - 1];
    if(r.state === 'solved'){ const X = G.duel; G.solveSec = G.t - G.tp; swapTo(1); G.r = r; G.busy = 'clap'; renderPanel(); scStart(G.me, r.p.mode === 'tri' && !G.half ? 'clap1' : 'clap', G.t + 0.42); return; }
    if(last && last.type === 'wrong' && !last.seen){ last.seen = true; UISound.play('error'); const sl = $('slots2'); sl.classList.remove('shake'); void sl.offsetWidth; sl.classList.add('shake'); }
    renderTop(); }
  function renderTop(){
    const X = G && G.duel; if(!X || X.way !== 'race') return; const P = X.P;
    [['who1', 0], ['who2', 1]].forEach(([id, i]) => { const w = $(id); if(!w) return; w.style.setProperty('--pc', P[i].col); w.querySelector('span').textContent = P[i].name + ' · ' + P[i].L.emoji + ' ' + P[i].L.name + (X.passed[i] ? ' · ⏭ passed' : ''); });
    $('panel').classList.toggle('passed', !!X.passed[0]); const p2 = $('panel2'); if(!p2) return; p2.classList.toggle('passed', !!X.passed[1]);
    const T = X.T, r = T && T.race ? T.r[1] : null, sl = $('slots2'), bk = $('bank2'); sl.innerHTML = ''; bk.innerHTML = ''; if(!r) return;
    const L = r.L, next = r.slots.indexOf(-1), gap = L.count ? ENG.gapOf(r.p) : -1;
    r.slots.forEach((s, k) => { const ch = s >= 0 ? r.bank[s].ch : ''; if(!L.count && !ch && k !== next) return;
      if(k === gap){ const sp = document.createElement('span'); sp.className = 'iw-gap'; sl.appendChild(sp); }
      const b = document.createElement('button'); b.className = 'iw-slot' + (ch ? '' : ' empty') + (k === next ? ' next' : '') + (r.lock[k] && ch ? ' lock' : ''); b.dataset.k = k; b.setAttribute('data-sound', 'none');
      if(ch) b.innerHTML = tileImg(ch, r.lock[k] ? 'lit' : ''); b.onclick = () => untap2(k); sl.appendChild(b); });
    r.bank.forEach((t, i) => { const b = document.createElement('button'); b.className = 'iw-tile' + (t.used >= 0 ? ' used' : '') + (t.gone ? ' gone' : ''); b.dataset.i = i; b.setAttribute('data-sound', 'none');
      b.innerHTML = tileImg(t.ch); b.onclick = () => tap2(i); bk.appendChild(b); });
    const busy = !!G.busy || r.state !== 'play' || X.passed[1];
    $('h2-letter').classList.toggle('hidden', !L.hints); $('h2-sweep').classList.toggle('hidden', !L.hints || !L.fakes);
    $('h2-letter').disabled = busy; $('h2-sweep').disabled = busy || !r.bank.some(b => b.fake && !b.gone && b.used < 0); $('h2-pass').disabled = busy;
  }
  // after the page's own renderPanel: ⏭ becomes "Pass" (every level — a pass is how a steal starts) · the top half follows
  function panel(){ if(!G || !G.duel) return; const X = G.duel;
    const sk = $('btn-skip'); sk.classList.remove('hidden'); sk.querySelector('.tx').textContent = 'Pass'; sk.title = X.way === 'race' ? 'Give up this word' : 'Pass — the other player can steal it';
    sk.disabled = !!G.busy || !G.r || G.r.state !== 'play' || (X.way === 'race' && (X.passed[0] || G.duel.cur !== 0)); $('tools').classList.remove('hidden');
    if(X.way === 'race'){ const tb = $('tools'); [...tb.children].forEach(b => { if(b.id === 'h-first') b.classList.add('hidden'); });
      // ⚡ player 2 is clapping (G.r = their round for the scene) → the bottom half still shows player 1's OWN letters
      if(X.cur === 1 && X.T && X.T.race && !X.inner){ X.inner = true; const keep = G.r, hold = G.hold; G.r = X.T.r[0]; G.hold = null; try{ renderPanel(); } finally { G.r = keep; G.hold = hold; X.inner = false; } }
      renderTop(); }
  }
  // 🧑 the waiting player stands small at the side of the bench (turns) · ⚡ race: the one who is NOT clapping
  function drawOther(g){ const X = G && G.duel; if(!X) return; const o = X.P[1 - X.cur], k = V.k * 0.62, x = Math.max(20 * k + 4, Math.min(V.mx - 30 * V.mk - 14 * k, V.w * 0.1));
    try{ g.save(); g.globalAlpha = 0.92; g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x, V.feet - 1, 15 * k, 3.5 * k, 0, 0, 7); g.fill(); drawAvatar(g, o.me.who, x, V.feet, k, {t: G.t * 0.7}); g.restore(); }catch(e){ try{ g.restore(); }catch(x2){} } }
  // ⚡ race: player 2's half shows the SAME live scene (pictures · avatars · the clap), copied after every frame — their half is turned to face them
  function drawTop(){
    const X = G && G.duel; if(!X || X.way !== 'race') return; const c2 = $('cv2'); if(!c2) return; const b = c2.getBoundingClientRect(); if(!b.width || !b.height) return;
    const dpr = V.dpr || 1, W = Math.round(b.width * dpr), H = Math.round(b.height * dpr); if(c2.width !== W || c2.height !== H){ c2.width = W; c2.height = H; }
    const k = Math.min(W / cv.width, H / cv.height), w = cv.width * k, h = cv.height * k, x2 = c2.getContext('2d');
    x2.fillStyle = '#1D1840'; x2.fillRect(0, 0, W, H); x2.drawImage(cv, (W - w) / 2, (H - h) / 2, w, h);
  }
  // after a clap in a race: player 1 goes back to the middle
  function back(){ if(G && G.duel && G.duel.way === 'race'){ swapTo(0); ['panel', 'panel2'].forEach(id => { const p = $(id); if(p) p.classList.remove('won'); }); } }

  /* ---------- 🏁 the end: both players' words → their own journals · the winner's card ---------- */
  function finish(quiet){
    if(!G || G.done) return; G.done = true; const thisGame = G, X = G.duel, d = X.d, R = ENG.duelResult(d), secs = Math.max(1, Math.round(G.t));
    stopMood(); try{ UI.callout && UI.callout.setup && UI.callout.setup(null); }catch(e){} $('guide-hand').classList.add('hidden'); closeTurn();
    const all = new Map((d.list || d.runs[0].list.concat(d.runs[1].list)).map(p => [p.id, p]));
    X.P.forEach((p, i) => { const ids = R.ids[i]; if(ids.length) saveJournal(p.name, ids, ids.map(id => ENG.journalRow(all.get(id)))); });
    bookCount(); window.IW_DUEL = {result: R, log: d.log.slice(), way: d.way, levels: d.levels.slice()};
    if(d.log.some(x => !x.miss)) saveDuel(X, R, secs);
    if(quiet) return;
    const P = X.P, w = R.winner, list = d.log.map(x => (x.miss ? '⏭ ' : x.steal ? '🥷 ' : '') + (x.who >= 0 && !x.miss ? (x.who ? '🔵 ' : '🔴 ') : '') + wordOf(all.get(x.id) || {word: x.word})).join(' · ');
    setTimeout(() => { if(G !== thisGame) return;
      GF.result({wrap: $('result'), card: $('result-card'), win: true, icon: w < 0 ? '🤝' : '🏆', title: w < 0 ? 'A draw — ' + d.score[0] + ' each!' : P[w].name + ' wins!',
        sub: list, stars: w < 0 ? null : R.stars[w], steps: GAME_STEPS, score: w < 0 ? d.score[0] : d.score[w],
        stats: [['🔴', P[0].name + ' ⭐ ' + d.score[0]], ['🔵', P[1].name + ' ⭐ ' + d.score[1]], ['🧩', R.words[0] + ' · ' + R.words[1] + ' words'], d.way === 'race' ? ['🔥', 'best streak ' + Math.max(R.best[0], R.best[1])] : ['🥷', 'steals ' + R.steals[0] + ' · ' + R.steals[1]]],
        rewards: [0, 1].filter(i => R.ids[i].length).map(i => ({icon: '📖', text: P[i].name + ': ' + R.ids[i].length + (R.ids[i].length === 1 ? ' word' : ' words') + ' in the journal'})),
        save: 'Saving both players…', buddy: {name: P[w < 0 ? 0 : w].name, av: myAvatar(P[w < 0 ? 0 : w].name)},
        levels: () => backToMenu(), again: () => start(), next: null});
    }, 200);
  }
  // 💾 each player's game row (Scores) + the 👥 duel feat — saveImaDuel on the server (iw-r12b) · offline / old server = only the journals
  function saveDuel(X, R, secs){ const d = X.d, M = modeOf(d.mode), pk = PACKS.find(p => p.k === PICK.pack).name;
    const rows = X.P.map((p, i) => ({name: p.name, level: d.levels[i], score: d.score[i], words: R.words[i], stars: R.stars[i], steals: R.steals[i], won: R.winner === i, draw: R.winner < 0}));
    const payload = {way: d.way, mode: d.mode, theme: '👥 1 v 1 · ' + M.icon + ' ' + M.short + ' · ' + pk, timeSec: secs, rows};
    window.IW_DUEL_SAVE = payload; if(!(window.google && google.script && google.script.run)) return;
    google.script.run.withSuccessHandler(res => { window.IW_DUEL_SAVED = res; const n = $('save-note'); if(n && res && res.ok) n.innerHTML = '✅ Saved for ' + UI.esc(X.P[0].name) + ' + ' + UI.esc(X.P[1].name); })
      .withFailureHandler(() => {}).saveImaDuel(payload); }
  function leave(){ if(BAR && BAR.el) BAR.el.classList.remove('iw-duo'); const st = $('stage'); if(st) st.classList.remove('race'); topPanel(false); closeTurn(); }

  // 🤖 tests: player 2 (top half) taps the next right letter
  function auto2(){ const r = G && G.r2; if(!free2()) return false; const k = r.slots.indexOf(-1); if(k < 0) return false; const i = r.bank.findIndex(b => b.ch === r.p.word[k] && b.used < 0 && !b.gone); if(i >= 0) tap2(i); else hint2('letter'); return true; }
  window.IwDuel = {D, box, withPlayer, auto2, mode, startText, start, next, solved, pass, timeout, panel, drawOther, drawTop, back, finish, leave, raceOk, renderTop};
})();
