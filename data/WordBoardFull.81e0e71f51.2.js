
(function(){
  if(typeof GAME_ID === 'undefined' || GAME_ID !== 'word-board' || !window.BoardRules) return;
  const BR = BoardRules, R = BR.RULES.cross, RULE = 'cross';
  const SEAT = ['#4DA3FF', '#FF6B9A'], BOTCOL = '#6FAE3C';
  const BOT_LV = [['🌱', 0], ['🐣', 1], ['🔦', 2], ['⚡', 3], ['🌋', 4], ['💀', 5]];
  const FULL = {opp: 'bot', blvl: 3, friend: ''};
  const fullKey = () => 'sp_wordboard_full:' + (S.player || '');
  function loadFull(){ Object.assign(FULL, {opp: 'bot', blvl: 3, friend: ''}); try{ Object.assign(FULL, JSON.parse(localStorage.getItem(fullKey()) || '{}')); }catch(e){} }
  function saveFull(){ try{ localStorage.setItem(fullKey(), JSON.stringify(FULL)); }catch(e){} }

  /* ================= 📚 the ENABLE word book (site data, loaded when 📕 opens) ================= */
  const ENB = {set: null, src: null, wait: null};
  // front-coded: each word = one base-36 char (letters shared with the word before) + the rest (A–Z)
  function decode(fc){
    const set = new Set(); let p = '', i = 0;
    while(i < fc.length){ const k = parseInt(fc[i], 36); i++; let j = i; while(j < fc.length){ const c = fc.charCodeAt(j); if(c < 65 || c > 90) break; j++; } p = p.slice(0, k) + fc.slice(i, j); set.add(p); i = j; }
    return set;
  }
  function enableReady(){
    if(ENB.set) return Promise.resolve(true);
    if(window.LC_ENABLE_FC){ ENB.set = decode(window.LC_ENABLE_FC); try{ delete window.LC_ENABLE_FC; }catch(e){ window.LC_ENABLE_FC = ''; } return Promise.resolve(true); }
    if(!ENB.src || !(window.UI && UI.loadData)) return Promise.resolve(false);
    if(!ENB.wait) ENB.wait = UI.loadData(ENB.src).then(() => { ENB.wait = null; return enableReady(); }, () => { ENB.wait = null; return false; });
    return ENB.wait;
  }
  const inBook = w => !!(ENB.set && ENB.set.has(w));
  window.LcFull = {sources(m){ if(m && m.enable) ENB.src = m.enable; }, ready: enableReady, has: w => inBook(String(w || '').toUpperCase()), size: () => ENB.set ? ENB.set.size : 0, decode};

  /* ================= the rules: read a word the tournament way ================= */
  let LENIENT = false;
  const _read = readSentence; readSentence = function(toks){
    if(!(G && G.full)) return _read.apply(this, arguments);
    const w = toks.join('');
    if(toks.some(t => t === '?')) return {ok: false, msg: 'Pick a letter for the ★ tile', text: w};
    if(w.length < 2) return {ok: false, msg: 'A word needs at least 2 letters', text: w};
    if(LENIENT || inBook(w)) return {ok: true, text: w};
    return {ok: false, msg: w + ' is not in the word book (ENABLE)', text: w};
  };
  // lenient = how a human play goes down (only the placing rules are checked; the words wait for a ⚖️ challenge)
  function judgeFull(pend, rackSize){
    let j; LENIENT = true; try{ j = _judge(pend, rackSize); } finally { LENIENT = false; }
    if(!j.ok) return Object.assign(j, {structural: true});
    if(j.bingo) j.score += R.bingo - BINGO;   // tournament +50 (kid modes keep +40)
    const bad = j.lines.filter(l => !inBook(l.text));
    if(bad.length){ j.ok = false; j.wrong = {msg: bad.map(l => l.text).join(', ') + (bad.length > 1 ? ' are' : ' is') + ' not in the word book', words: bad.map(l => l.text)}; j.msg = j.wrong.msg; }
    return j;
  }
  window.lcJudgeFull = judgeFull;   // tests

  /* ================= wraps ================= */
  const _judge = judge; judge = function(pend, rackSize){ return G && G.full ? judgeFull(pend, rackSize) : _judge(pend, rackSize); };
  // the English 100-tile set: 98 letters + 2 blanks (points = PTS, the classic table)
  const BAG100 = {A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1, Y: 2, Z: 1, '?': 2};
  const _makeBag = makeBag; makeBag = function(cfg){
    if(!cfg.full) return _makeBag(cfg);
    const bag = []; Object.keys(BAG100).forEach(l => { for(let i = 0; i < BAG100[l]; i++) bag.push(l); });
    return shuffle(bag.map(t => ({id: ++TILE_ID, t})));
  };
  window.lcBag100 = BAG100;

  // the 📕 card on the setup page (after the 6 levels, before 👨‍👩‍👧) — WordBoardWorld names it 🏆 The Guild Trial
  const _renderLevels = renderLevels; renderLevels = function(){
    _renderLevels.apply(this, arguments);
    const box = $('level-list'), tg = $('together-card'); if(!box || $('full-card')) return;
    const f = document.createElement('button'); f.className = 'pick lvl together'; f.id = 'full-card'; f.setAttribute('data-sound', 'pop');
    const saved = BR.loadMatch(myKey());
    let tl = ''; try{ tour(); const L = BR.tour.lad(S.player), c = BR.tour.cupNow(), h = BR.tour.cupHist()[0]; tl = (L.n ? '🪜 ' + BR.tour.TOUR.ranks[BR.tour.rankOf(L.r)][1] + ' ' + L.r : '') + (c && !c.done ? ' · 🏆 Cup on' : h ? ' · 🏆 ' + h.win : ''); tl = tl.replace(/^ · /, ''); }catch(e){}   // 🏆 bg-4
    f.innerHTML = '<div class="big">📕</div><div class="nm">Full rules</div><div class="lives">Crossword · 15 × 15 · 100 tiles · ⏱️ 22 min</div><div class="sub">' + (saved ? '⏩ A match is waiting — continue it' : 'The real tournament game — grown-up rules') + '</div>' + (tl ? '<div class="lives">' + UI.esc(tl) + '</div>' : '');
    f.onclick = openFull; box.insertBefore(f, tg || null);
  };
  /* 🏆 bg-4: 🧑 My Ladder + 👨‍👩‍👧 Family Cup (BoardRules BR.tour). A Cup match saves under 'wordboard:cup' (CUPM = {id, a, b} of the Cup), a match id (MID) makes a result count once. */
  let CUPM = null, CUPSEATS = null, MID = '';
  function myKey(){ return 'wordboard:' + (S.player || ''); }
  function matchKey(){ return CUPM ? 'wordboard:cup' : myKey(); }
  const newMid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function tour(){ return BR.tour.setup({game: GAME_ID, settings: () => S.settings, players: () => (S.players || []).map(p => p.Name), me: () => S.player, title: 'Lettercraft', cupName: 'Guild Cup', icon: '📜',
    botName: BOT_NAME, botFace: BOT_FACE, botLevels: BOT_LV.map(([e, i]) => [e, LEVELS[i].name]), drawAv: (cv, n) => drawPreviewCanvas(cv, myAvatar(n), {name: n, t: 1}),
    play: (A, B, info) => { closeSheet(); $('sheet-card').classList.remove('lcf-sheet'); BR.clearMatch('wordboard:cup'); CUPM = info; CUPSEATS = [A, B]; startFull(null); },
    saved: () => BR.loadMatch('wordboard:cup'), resume: () => { const sv = BR.loadMatch('wordboard:cup'); if(sv){ closeSheet(); $('sheet-card').classList.remove('lcf-sheet'); CUPM = sv.cup; CUPSEATS = null; startFull(sv); } }}); }
  const openCup = () => { tour().cup(); }, openLadder = n => { tour().ladder(n || S.player); };
  function tourChips(){
    tour(); const L = BR.tour.lad(S.player), R = BR.tour.TOUR.ranks[BR.tour.rankOf(L.r)], c = BR.tour.cupNow();
    return '<div class="opt-row" id="fu-tour"><button class="o" id="fu-lad" type="button">🪜 My Ladder' + (L.n ? ' · ' + R[1] + ' ' + L.r : '') + '</button><button class="o" id="fu-cup" type="button">🏆 ' + UI.esc(BR.tour && c && !c.done ? 'Guild Cup · on' : 'Family Cup') + '</button></div>';
  }
  function cupLine(r){ const c = r.cup, nm = i => (c.seats[i].bot ? BOT_FACE + ' ' : '') + c.seats[i].name;
    if(c.done && c.win >= 0) return '<div class="br-lad-note">🏆 <b>' + UI.esc(nm(c.win)) + ' wins the Guild Cup!</b></div>';
    const nx = BR.tour.cupModel.cupNext(c); return '<div class="br-lad-note">🏆 Guild Cup: result saved' + (nx ? ' · next: <b>' + UI.esc(nm(nx.a)) + '</b> vs <b>' + UI.esc(nm(nx.b)) + '</b>' : '') + '</div>'; }

  function openFull(){
    CUPM = null; CUPSEATS = null;   // 🏆 bg-4: this sheet = your own match
    loadFull();
    const saved = BR.loadMatch(matchKey()), others = S.players.map(p => p.Name).filter(n => n !== S.player);
    if(FULL.opp === 'friend' && others.indexOf(FULL.friend) < 0) FULL.friend = others[0] || '';
    const card = $('sheet-card');
    const draw = () => {
      card.classList.add('lcf-sheet');
      card.innerHTML = '<div class="big" style="font-size:2.4rem">📕</div><h2>Full rules · Crossword</h2>' +
        (saved ? '<button class="btn sp-btn sp-primary" id="fu-cont">⏩ Continue: ' + UI.esc(saved.players.map(p => p.name + ' ' + p.score).join(' · ')) + '</button>' : '') +
        '<div class="lbl">Play against</div><div class="opt-row" id="fu-opp"><button class="o' + (FULL.opp === 'bot' ? ' on' : '') + '" data-o="bot">' + BOT_FACE + ' ' + BOT_NAME + '</button>' + (others.length ? '<button class="o' + (FULL.opp === 'friend' ? ' on' : '') + '" data-o="friend">👥 Family (pass the device)</button>' : '') + '</div>' +
        (FULL.opp === 'bot' ? '<div class="lbl">' + BOT_NAME + '\'s strength</div><div class="opt-row" id="fu-bot">' + BOT_LV.map(([e, i]) => '<button class="o' + (FULL.blvl === i ? ' on' : '') + '" data-b="' + i + '">' + e + ' ' + LEVELS[i].name + '</button>').join('') + '</div>'
          : '<div class="lbl">Who?</div><div class="opt-row" id="fu-fr">' + others.map(n => '<button class="o' + (FULL.friend === n ? ' on' : '') + '" data-n="' + UI.esc(n) + '"><canvas width="56" height="64"></canvas>' + UI.esc(n) + '</button>').join('') + '</div>') +
        tourChips() + '<div class="lcf-note">⏱️ 22 minutes each · ⚖️ words are not checked — the other player may challenge (a wrong challenge costs 5) · 📚 ENABLE word book · 💾 saved after every turn</div>' +
        '<div class="res-btns"><button class="btn sp-btn ' + (saved ? 'sp-secondary' : 'sp-primary') + '" id="fu-go">▶ ' + (saved ? 'New match' : 'Start') + '</button><button class="btn soft sp-btn sp-secondary" id="fu-book">📖 Rules</button><button class="btn soft sp-btn sp-secondary" id="fu-x">Cancel</button></div>';
      card.querySelectorAll('#fu-opp .o').forEach(b => b.onclick = () => { FULL.opp = b.dataset.o; saveFull(); draw(); });
      card.querySelectorAll('#fu-bot .o').forEach(b => b.onclick = () => { FULL.blvl = Number(b.dataset.b); saveFull(); draw(); });
      card.querySelectorAll('#fu-fr .o').forEach(b => { try{ drawPreviewCanvas(b.querySelector('canvas'), myAvatar(b.dataset.n), {name: b.dataset.n, t: 1}); }catch(e){} b.onclick = () => { FULL.friend = b.dataset.n; saveFull(); draw(); }; });
      const go = sv => { closeSheet(); card.classList.remove('lcf-sheet'); if(!sv && saved) BR.clearMatch(matchKey()); startFull(sv); };
      if(saved) $('fu-cont').onclick = () => go(saved);
      $('fu-go').onclick = () => { if(FULL.opp === 'friend' && !FULL.friend) return; go(null); };
      $('fu-book').onclick = () => openBook();
      $('fu-lad').onclick = () => openLadder(); $('fu-cup').onclick = () => openCup();   // 🏆 bg-4
      $('fu-x').onclick = () => { card.classList.remove('lcf-sheet'); closeSheet(); };
    };
    draw(); coverOff(); $('sheet').classList.remove('hidden');
    enableReady();   // start loading the word book while the sheet is open
    try{ if(!localStorage.getItem('sp_wordboard_book:' + S.player)){ localStorage.setItem('sp_wordboard_book:' + S.player, '1'); openBook(); } }catch(e){}
  }

  let RESUME = null;
  function fullLevel(saved){
    const seats = saved ? saved.players.map(p => ({name: p.name, bot: p.bot, blvl: p.blvl}))
      : CUPSEATS ? CUPSEATS.map(s => s.bot ? {name: BOT_NAME, bot: true, blvl: s.blvl} : {name: s.name})   // 🏆 bg-4 a Cup match
      : FULL.opp === 'friend' ? [{name: S.player}, {name: FULL.friend}] : [{name: S.player}, {name: BOT_NAME, bot: true, blvl: FULL.blvl}];
    const two = seats.every(s => !s.bot), bl = seats.find(s => s.bot), B = LEVELS[bl ? bl.blvl : 3] || LEVELS[3];
    return {name: 'Full rules', emoji: '📕', n: 15, vocab: B.vocab, maxLen: Math.max(7, B.maxLen), blanks: 2, rounds: 9999, bot: B.bot, hints: 0, check: 'none', full: true, together: two, seats, prem: BR.board(RULE)};
  }
  function startFull(saved){
    MID = saved && saved.mid || newMid();   // 🏆 bg-4
    const c = $('sheet-card');
    const go = () => { RESUME = saved; startGame(fullLevel(saved)); };
    if(ENB.set) return go();
    c.innerHTML = '<div class="big" style="font-size:2.4rem">📚</div><div class="lcf-load"><span class="ui-spin a-bounce">📖</span> Opening the word book…</div>'; coverOff(); $('sheet').classList.remove('hidden');
    enableReady().then(ok => {
      closeSheet();
      if(ok) return go();
      UISound.play('error'); UI.toast('📡 The word book did not load — check the internet and try 📕 again');
    });
  }

  // after every startGame: dress the play screen for full rules (or undress it)
  const CHECK0 = {};
  if(typeof BAR !== 'undefined' && BAR.round){ const _barRound = BAR.round; BAR.round = function(){ const r = _barRound.apply(BAR, arguments); if(G && G.full) BAR.hide('round'); return r; }; }
  const _startGame = startGame; startGame = function(lvl){
    if(G && G.clock) G.clock.stop();
    const r = _startGame.apply(this, arguments);
    const bc = $('b-check');
    if(!CHECK0.html){ CHECK0.html = bc.innerHTML; CHECK0.on = bc.onclick; CHECK0.title = bc.title; }
    if(G && G.full){
      bc.classList.remove('hidden'); bc.innerHTML = '<span class="i">📖</span>Rules'; bc.onclick = () => openBook(); bc.title = 'The rule book';
      BAR.level('📕 Full rules · ' + THEMES[G.theme].icon, 'hc'); BAR.hide('round');
    } else { bc.innerHTML = CHECK0.html; bc.onclick = CHECK0.on; bc.title = CHECK0.title; BAR.hide('round', false); BAR.hide('brclock'); }
    return r;
  };

  function mkClock(){
    G.clock = BR.clock({rule: RULE, players: G.players.map((P, k) => ({name: P.name, col: P.bot ? BOTCOL : SEAT[k]})), onOverMax: i => { if(G && G.full && !G.over) finishFull('time', i); }});
    BAR.custom('brclock', G.clock.node); BAR.hide('brclock', false); BAR.fit && BAR.fit();
  }
  function tileVal(t){ return t === '?' ? 0 : (PTS[t] || 0); }

  const _beginTurn = beginTurn; beginTurn = function(first){
    if(!G || !G.full) return _beginTurn.apply(this, arguments);
    if(!G.clock) mkClock();
    if(RESUME){ applyResume(RESUME); RESUME = null; G.drawn = true; }
    if(!G.drawn) return drawFirst();
    const T = G.trial;
    if(T && !T.done && T.by !== G.cur && cur().bot){   // 🐛 Munch always checks a play — and challenges a wrong one
      T.done = true;
      if(!T.ok){ G.clock.pause(); setMsg('⚖️ ' + BOT_FACE + ' ' + BOT_NAME + ' challenges!', 'bad');
        BR.verdict({ok: false, text: T.text, who: G.players[T.by].name, by: BOT_NAME, note: (T.wrong ? T.wrong.msg + '. ' : '') + G.players[T.by].name + ' scores 0 and loses the turn — the tiles go back.'}).then(() => { undoTrial(); if(!afterTrial()) goTurn(first); });
        return; }
      stood(T);
      if(afterTrial()) return;
    }
    goTurn(first);
  };
  function goTurn(first){
    if(!G || G.over) return;
    _beginTurn(first);
    G.clock.switchTo(G.cur); if(!G.L.together || cur().bot) G.clock.resume();
    const T = G.trial;
    if(T && !T.done && T.by !== G.cur && !cur().bot) showTrial(T);
    else saveNow();
  }
  function showTrial(T){
    const acts = $('acts'), host = document.createElement('div'); host.id = 'lcf-trial';
    acts.style.display = 'none'; acts.parentNode.insertBefore(host, acts);
    setMsg('⚖️ First: are ' + UI.esc(G.players[T.by].name) + '\'s words in the book?', '');
    const close = () => { host.remove(); acts.style.display = ''; };
    BR.trial(host, {who: G.players[T.by].name, col: G.players[T.by].bot ? BOTCOL : SEAT[T.by], text: T.text, pts: T.score, by: cur().name,
      onChallenge: () => { G.clock.pause(); T.done = true; const C = cur();
        if(T.ok){ C.score -= R.challengePen; C.lostCh = (C.lostCh || 0) + 1; updateScores(); }
        BR.verdict({ok: T.ok, text: T.text, who: G.players[T.by].name, by: C.name,
          note: T.ok ? G.players[T.by].name + '\'s play stays (' + T.score + ' pts). Every word is in the book — ' + C.name + ' loses ' + R.challengePen + ' points for a wrong challenge.' : (T.wrong ? T.wrong.msg + '. ' : '') + G.players[T.by].name + ' scores 0 and loses the turn — the tiles go back.'})
          .then(() => { close(); if(!T.ok) undoTrial(); else stood(T); if(afterTrial()) return; G.clock.resume(); setMsg('Tap a letter, then a square', ''); renderRack(false); saveNow(); }); },
      onAccept: () => { T.done = true; close(); stood(T); if(afterTrial()) return; setMsg('Tap a letter, then a square', ''); saveNow(); }});
  }
  // the play stood → now its word cards may show (they wait so a card can't give a wrong word away)
  function stood(T){ if(T && T.learn){ const q = T.learn; T.learn = null; try{ _learnWords.apply(null, q); }catch(e){} } }
  function afterTrial(){
    const T = G.trial; G.trial = null;
    if(T && T.ok && !G.players[T.by].rack.length && !G.bag.length){ finishFull('out', T.by); return true; }
    if(BR.zeroRun(G.zeros, RULE)){ finishFull('zero'); return true; }
    return false;
  }
  function undoTrial(){
    const T = G.trial; if(!T) return; const P = G.players[T.by], s = T.snap;
    T.pend.forEach(p => { G.cells[p.i] = null; });
    P.rack = s.rack; G.bag = s.bag; P.score = s.score; P.eqs = s.eqs; P.best = s.best; P.bingos = s.bingos;
    G.zeros[G.zeros.length - 1] = 0; G.last = []; T.ok = false; T.learn = null;
    paintAll(); updateScores(); showBanner('↩️ ' + P.name + '\'s tiles go back', 'bad'); UISound.play('error');
  }

  const _learnWords = learnWords; learnWords = function(P, j){ if(G && G.full && G.trial && G.trial.pending){ G.trial.learn = [P, j]; return; } return _learnWords.apply(this, arguments); };
  const _commit = commit; commit = function(P, pend, j){
    if(!G || !G.full) return _commit.apply(this, arguments);
    const snap = {rack: P.rack.slice(), bag: G.bag.slice(), score: P.score, eqs: P.eqs, best: P.best, bingos: P.bingos};
    G.clock.pause();
    G.trial = {by: G.cur, ok: j.ok !== false, wrong: j.wrong, text: j.lines.map(l => l.text).join(' · '), score: j.score, pend: pend.map(p => ({i: p.i})), snap, pending: true};
    _commit.apply(this, arguments);
    G.trial.pending = false; G.turnScore = j.score;
    setMsg((P.bot ? BOT_FACE + ' ' + BOT_NAME + ' played ' : '🕐 ') + '<b>' + G.trial.text + '</b> +' + j.score + (P.bot ? '' : ' — the other player may challenge'), P.bot ? 'bot' : '');
  };
  const _playMove = playMove; playMove = function(){
    if(!G || !G.full) return _playMove.apply(this, arguments);
    if(!canAct()) return;
    if(!G.pend.length){ setMsg('Put some tiles on the board first', 'bad'); UISound.play('error'); return; }
    const P = cur(), j = judgeFull(G.pend, P.rack.length);
    if(j.structural){ G.pend.forEach(p => { p.state = 'bad'; }); paintAll(); setMsg('❌ ' + j.msg, 'bad'); UISound.play('error'); return; }
    commit(P, G.pend, j);
  };
  const _checkMove = checkMove; checkMove = function(loud){ if(G && G.full){ if(loud) UI.toast('📕 No checking in full rules — the other player may ⚖️ challenge'); return null; } return _checkMove.apply(this, arguments); };
  const _canAct = canAct; canAct = function(){ return _canAct.apply(this, arguments) && !(G && G.full && (document.getElementById('lcf-trial') || (G.trial && !G.trial.done && G.trial.by === G.cur))); };
  const _toggleSwap = toggleSwap; toggleSwap = function(){
    if(G && G.full && !G.swap && G.bag.length < R.exchangeMin){ UI.toast('🔁 Swap only while ' + R.exchangeMin + '+ tiles are in the bag'); return; }
    return _toggleSwap.apply(this, arguments);
  };
  // 🐛 a stuck Munch keeps a good core (2 vowels · S · ★ · 2 of R S T L N E) and swaps the rest — the full bag has no kind racks
  function smartSwap(P){
    const keep = new Set(), take = (f, k) => P.rack.filter(x => f(x.t) && !keep.has(x.id)).slice(0, k).forEach(x => keep.add(x.id));
    take(t => t === '?', 2); take(t => t === 'S', 1); take(t => t === 'E' || t === 'A' || t === 'I' || t === 'O', 2); take(t => 'RTLND'.indexOf(t) >= 0, 2);
    return P.rack.filter(x => !keep.has(x.id)).map(x => x.id);
  }
  window.lcSmartSwap = smartSwap;
  const _doSwap = doSwap; doSwap = function(P, ids){ if(G && G.full){ if(G.bag.length < R.exchangeMin) return; if(P.bot) ids = smartSwap(P); } return _doSwap.call(this, P, ids); };

  /* ================= 🐛 bg-7 Munch's brain (full rules only) =================
     A word tree (trie) of the words Munch knows + the classic anchor search (every square next to a tile, cross-checked both ways),
     so Munch finds EVERY play its words allow — hooks (CAT → CATS), parallel plays, plays through 2–3 letters — not only words through one tile.
     Munch's words = ENABLE minus the rude / kid-skip list (MUNCH_NO) — players may still play every ENABLE word (Aowu 13:25), Munch never does,
     and every crossing word Munch makes must be one of its own words too.
     Levels stay distinct (MUNCH_LV): 🌱 🐣 🔦 know only everyday words (WordBoard's list, most common first) and pick a middling play;
     ⚡ knows every everyday word and keeps good tiles (leave); 🌋 knows all of Munch's ENABLE words; 💀 + counts the tiles left (endgame) and swaps a bad rack. */
  const MUNCH_LV = [
    {n: 3000, len: 5, pick: 0.35, leave: 0, ms: 250},
    {n: 7000, len: 6, pick: 0.55, leave: 0, ms: 300},
    {n: 16000, len: 7, pick: 0.85, leave: 0.5, ms: 400},
    {n: 1e9, len: 15, pick: 1, top: 4, leave: 1, ms: 500},
    {all: true, len: 15, pick: 1, top: 3, leave: 0.5, ms: 650},
    {all: true, len: 15, pick: 1, leave: 1, end: true, swap: true, ms: 800}];
  // 🚫 words Munch never plays: roots anywhere in a word · stems (+ S ES ED ING ER ERS Y IER IEST IES) · the game's own KID_SKIP + ROBOT_AVOID
  const NO_ROOT = 'FUCK SHIT CUNT WHORE SLUT NIGGER FAGGOT DILDO PORN ORGASM PENIS VAGINA ASSHOLE BITCH BASTARD PISS MOTHERF JACKOFF JERKOFF BLOWJOB HANDJOB SEXUAL SODOM PEDERAST INCEST CLITOR SCROTUM TESTICLE MASTURBAT EJACULAT ERECTION FELLATI CUNNILING GODDAMN COCAINE MARIJUANA NAZI'.split(' ');
  const NO_STEM = new Set(('SEX SEXY SEXPOT COCK COCKSUCKER PRICK PUSSY PUSSIES TWAT WANK TURD DICK BOOB BOOBY BOOBIE TITTY TITTIE CRAP CRAPPY RAPE RAPING HOMO DYKE CHINK KIKE GOOK RETARD ' +
 'ARSE ASS DAMN KILL MURDER IDIOT MORON STUPID DUMB UGLY LOSER HATE JERK FATSO FATTY FOOL DEAD DEATH BOOZE DRUNK NUDE NUDIE NUDITY FART POOP PUKE VOMIT ' +
 'FAG QUEER LESBO TRANNY DAGO KRAUT SPAZ NEGRO HONKY REDSKIN SQUAW YID BOLLOCK BUGGER PIMP HOOKER HUSSY SKANK BIMBO SCHMUCK SHMUCK DOUCHE HORNY LEWD SMUT SMUTTY ' +
 'JISM JIZZ SEMEN SPERM CLIT RECTUM VULVA NIPPLE BREAST STRIPPER SUICIDE GUN BOMB STAB CORPSE BEER WINE VODKA WHISKEY CIGAR SMOKE DRUG OPIUM METH CRACKHEAD BOOZER').split(' '));
  const NO_EXACT = new Set('RAPIST RAPISTS HEROIN HEROINS SPIC SPICS BUTT BUTTS PEE PEES PEED PEEING BRA BRAS STRIPPER STRIPPERS TIT TITS FAT FATS DIE DIES DIED DYING ANUS ANUSES ANAL JAP JAPS GYP GYPS GYPPED GYPPING COON COONS HEBE HEBES WOP WOPS'.split(' '));
  const NO_END = ['', 'S', 'ES', 'ED', 'D', 'ING', 'ER', 'ERS', 'EST', 'Y', 'IER', 'IEST', 'IES', 'ISH'];
  function munchNo(w){
    if(NO_STEM.has(w) || NO_EXACT.has(w) || (typeof KID_SKIP !== 'undefined' && KID_SKIP.has(w)) || (typeof ROBOT_AVOID !== 'undefined' && ROBOT_AVOID.has(w))) return true;
    for(let k = 0; k < NO_ROOT.length; k++) if(w.indexOf(NO_ROOT[k]) >= 0) return true;
    for(let k = 1; k < NO_END.length; k++){ const e = NO_END[k]; if(w.length > e.length + 1 && w.endsWith(e)){ const s = w.slice(0, -e.length); if(NO_STEM.has(s) || (e === 'ING' || e === 'ED' || e === 'ER' || e === 'ERS') && (NO_STEM.has(s + 'E') || s.length > 2 && s[s.length - 1] === s[s.length - 2] && NO_STEM.has(s.slice(0, -1))) || (e === 'IER' || e === 'IEST' || e === 'IES') && NO_STEM.has(s + 'Y')) return true; } }
    return false;
  }
  window.lcMunchNo = munchNo;
  // the word tree: flat arrays (phone-friendly: ~3.5 MB for all of ENABLE), built once per word set from SORTED words
  function buildTrie(words){
    let cap = 1 << 16, n = 1, fc = new Int32Array(cap), sb = new Int32Array(cap), lt = new Uint8Array(cap), en = new Uint8Array(cap), lc = new Int32Array(cap);
    const grow = () => { cap *= 2; const f = a => { const b = new a.constructor(cap); b.set(a); return b; }; fc = f(fc); sb = f(sb); lt = f(lt); en = f(en); lc = f(lc); };
    const path = [0]; let prev = '';
    for(const w of words){
      let p = 0; const m = Math.min(w.length, prev.length); while(p < m && w.charCodeAt(p) === prev.charCodeAt(p)) p++;
      if(p === w.length && p === prev.length) continue;
      path.length = p + 1; let nd = path[p];
      for(let k = p; k < w.length; k++){
        if(n >= cap) grow();
        const c = n++; lt[c] = w.charCodeAt(k) - 65;
        if(lc[nd]) sb[lc[nd]] = c; else fc[nd] = c; lc[nd] = c; nd = c; path.push(c);
      }
      en[nd] = 1; prev = w;
    }
    return {fc: fc.subarray(0, n), sb: sb.subarray(0, n), lt: lt.subarray(0, n), en: en.subarray(0, n), nodes: n, words: words.length};
  }
  function kid(T, nd, c){ for(let x = T.fc[nd]; x; x = T.sb[x]){ const l = T.lt[x]; if(l === c) return x; if(l > c) return 0; } return 0; }
  function trieHas(T, w){ let nd = 0; for(let k = 0; k < w.length; k++){ nd = kid(T, nd, w.charCodeAt(k) - 65); if(!nd) return false; } return !!T.en[nd]; }
  const TRIES = {};
  function munchTrie(lv){
    const L = MUNCH_LV[lv] || MUNCH_LV[3], key = L.all ? 'all' : L.n + ':' + L.len;
    if(TRIES[key]) return TRIES[key];
    if(!ENB.set) return null;
    let words = [];
    if(L.all){ for(const w of ENB.set) if(w.length <= 15 && !munchNo(w)) words.push(w); }   // ENB.set is in A–Z order already
    else { const W = typeof WORDS !== 'undefined' ? WORDS : []; for(let k = 0; k < W.length && k < L.n; k++){ const w = W[k]; if(w && w.length >= 2 && w.length <= L.len && inBook(w) && !munchNo(w)) words.push(w); } words.sort(); }
    return (TRIES[key] = buildTrie(words));
  }
  window.lcMunchTrie = lv => { const T = munchTrie(lv); return T && {nodes: T.nodes, words: T.words, has: w => trieHas(T, w)}; };

  // tiles Munch would like to keep (a classic leave table, per tile) — the ⚡+ brain adds this to the score
  const LEAVE = {'?': 24, S: 8, E: 3.5, X: 3, Z: 2.5, R: 1.5, H: 1, A: 1, N: 0.5, L: 0.5, T: 0.5, D: 0.5, C: 0.5, M: 0.5, I: -1, O: -1.5, P: -0.5, K: -1.5, Y: -1, B: -2, F: -2, G: -2.5, W: -3.5, U: -4, J: -2.5, V: -5.5, Q: -7};
  const LV_MEMO = new Map();
  function leaveVal(left){
    if(!left.length) return 0;
    const key = left.slice().sort().join(''); if(LV_MEMO.has(key)) return LV_MEMO.get(key);
    let v = 0, vow = 0, con = 0; const seen = {};
    for(const t of left){ v += LEAVE[t] || 0; if(seen[t] && t !== '?') v -= t === 'S' ? 4 : 3 + (seen[t] - 1) * 2; seen[t] = (seen[t] || 0) + 1; if('AEIOU'.indexOf(t) >= 0) vow++; else if(t !== '?') con++; }
    if(seen.Q && !seen.U) v -= 4;
    v -= Math.max(0, Math.abs(vow - con) - 1) * 2.5;
    if(LV_MEMO.size > 5000) LV_MEMO.clear(); LV_MEMO.set(key, v); return v;
  }
  window.lcLeaveVal = leaveVal;

  // ALL plays for a rack: [{pend:[{i,t,blank}], score, text, bingo, left}] (time-capped). Scores = the board's squares (same as judge()).
  let MSTAT = null;
  function munchMoves(rack, T, budget){
    const N = G.N, cells = G.cells, prem = G.prem, t0 = performance.now(), moves = [];
    let ticks = 0, late = false; const over = () => { if((++ticks & 1023) === 0 && performance.now() - t0 > budget) late = true; return late; };
    const cnt = new Array(26).fill(0); let blanks = 0; rack.forEach(x => { if(x.t === '?') blanks++; else cnt[x.t.charCodeAt(0) - 65]++; });
    const L = i => cells[i] ? cells[i].as.charCodeAt(0) - 65 : -1, ptsAt = i => cells[i].pts || 0;
    const lm = p => p === '2t' ? 2 : p === '3t' ? 3 : 1, wm = p => p === '2e' || p === 'star' ? 2 : p === '3e' ? 3 : 1;
    const empty = cells.every(c => !c), mid = ((N - 1) / 2) * N + (N - 1) / 2;
    const placed = []; let nPlaced = 0;
    for(const dir of ['across', 'down']){
      if(empty && dir === 'down') break;   // the first word: across and down score the same
      const at = (line, s) => dir === 'across' ? line * N + s : s * N + line;
      // cross-checks: which letters may go on each empty square (the word they make the other way) + that word's tile points
      const mask = new Int32Array(N * N), xsum = new Int32Array(N * N), xhas = new Uint8Array(N * N), anchor = new Uint8Array(N * N);
      for(let i = 0; i < N * N; i++){
        if(cells[i]) continue;
        const r = (i / N) | 0, q = i % N, step = dir === 'across' ? N : 1;
        const back = dir === 'across' ? r : q, fwd = N - 1 - back;
        let a = i, pre = '', post = '', sum = 0;
        for(let k = 1; k <= back && cells[i - k * step]; k++){ a = i - k * step; }
        for(let j = a; j !== i; j += step){ pre += cells[j].as; sum += ptsAt(j); }
        for(let k = 1; k <= fwd && cells[i + k * step]; k++){ post += cells[i + k * step].as; sum += ptsAt(i + k * step); }
        const nb = (q > 0 && cells[i - 1]) || (q < N - 1 && cells[i + 1]) || (r > 0 && cells[i - N]) || (r < N - 1 && cells[i + N]);
        if(nb) anchor[i] = 1;
        if(!pre && !post){ mask[i] = 0x3ffffff; continue; }
        xhas[i] = 1; xsum[i] = sum; let m = 0;
        for(let c = 0; c < 26; c++) if(trieHas(T, pre + String.fromCharCode(65 + c) + post)) m |= 1 << c;
        mask[i] = m;
      }
      if(empty) anchor[mid] = 1;
      for(let line = 0; line < N && !late; line++){
        for(let s = 0; s < N && !late; s++){
          const ai = at(line, s); if(!anchor[ai] || !mask[ai]) continue;
          if(s > 0 && cells[at(line, s - 1)]){   // tiles on the left: they start the word
            let b = s - 1; while(b > 0 && cells[at(line, b - 1)]) b--;
            let nd = 0, sum = 0; for(let k = b; k < s && nd >= 0; k++){ const x = kid(T, nd, L(at(line, k))); nd = x || -1; sum += ptsAt(at(line, k)); }
            if(nd > 0) ext(line, s, s, b, nd, sum, 1, 0);
            continue;
          }
          let lim = 0; while(s - lim - 1 >= 0 && !cells[at(line, s - lim - 1)] && !anchor[at(line, s - lim - 1)]) lim++;
          if(empty) lim = Math.min(lim, 6);
          for(let st = s - lim; st <= s && !late; st++) ext(line, st, s, st, 0, 0, 1, 0);
        }
      }
      function ext(line, pos, anc, start, nd, sum, mult, xs){
        if(over()) return;
        if(pos > anc && T.en[nd] && nPlaced && (pos === N || !cells[at(line, pos)])) record(line, start, pos, sum, mult, xs);
        if(pos >= N) return;
        const i = at(line, pos);
        if(cells[i]){ const x = kid(T, nd, L(i)); if(x) ext(line, pos + 1, anc, start, x, sum + ptsAt(i), mult, xs); return; }
        const m = mask[i]; if(!m) return;
        for(let x = T.fc[nd]; x; x = T.sb[x]){
          const c = T.lt[x]; if(!(m & (1 << c))) continue;
          const real = cnt[c] > 0; if(!real && !blanks) continue;
          const p = prem[i], lp = real ? (PTS[String.fromCharCode(65 + c)] || 0) * lm(p) : 0, w = wm(p);
          if(real) cnt[c]--; else blanks--;
          placed[nPlaced++] = {i, c, blank: !real};
          ext(line, pos + 1, anc, start, x, sum + lp, mult * w, xs + (xhas[i] ? (xsum[i] + lp) * w : 0));
          nPlaced--; if(real) cnt[c]++; else blanks++;
        }
      }
      function record(line, start, end, sum, mult, xs){
        if(dir === 'down' && nPlaced === 1){ const i = placed[0].i, q = i % N; if((q > 0 && cells[i - 1]) || (q < N - 1 && cells[i + 1])) return; }   // one tile: the across pass has it
        if(empty && !placed.some(p => p.i === mid)) return;
        const bingo = nPlaced >= RACK && rack.length >= RACK;
        let word = ''; for(let s = start; s < end; s++){ const i = at(line, s); word += cells[i] ? cells[i].as : String.fromCharCode(65 + placed.find(p => p.i === i).c); }
        moves.push({pend: placed.slice(0, nPlaced).map(p => ({i: p.i, t: String.fromCharCode(65 + p.c), blank: p.blank})), score: sum * mult + xs + (bingo ? R.bingo : 0), text: word, bingo});
      }
    }
    MSTAT = {ms: performance.now() - t0, n: moves.length, late};
    return moves;
  }
  window.lcMunchStat = () => MSTAT;

  // unseen tiles (bag + the other racks), from Munch's seat: the 100-tile set minus the board minus its own rack
  function unseen(P){
    const u = Object.assign({}, BAG100);
    G.cells.forEach(c => { if(c) u[c.blank ? '?' : c.as]--; });
    P.rack.forEach(x => { u[x.t]--; });
    return u;
  }
  let BOTLV = null, SWAPWISH = false;
  const _findMoves = findMoves; findMoves = function(rack, limitMs){
    if(!(G && G.full && BOTLV != null)) return _findMoves.apply(this, arguments);
    const L = MUNCH_LV[BOTLV] || MUNCH_LV[3], T = munchTrie(BOTLV);
    if(!T) return _findMoves.apply(this, arguments);
    let moves = munchMoves(rack, T, L.ms); const bagN = G.bag.length;
    // stuck with its everyday words? 🌱 … ⚡ dig in the bigger book for a small play (the full bag has no kind racks)
    for(let up = BOTLV + 1; !moves.length && up <= 4 && !L.all; up = up < 3 ? 3 : up + 1){ const T2 = munchTrie(up); if(T2) moves = munchMoves(rack, T2, L.ms * 0.5).filter(m => m.pend.length <= 4); }
    const P = cur(), oppPts = L.end && !bagN ? (() => { const u = unseen(P); let s = 0; Object.keys(u).forEach(t => { if(u[t] > 0) s += u[t] * (PTS[t] || 0); }); return s; })() : 0;
    moves.forEach(m => {
      const left = rack.map(x => x.t); m.pend.forEach(p => { const k = left.indexOf(p.blank ? '?' : p.t); if(k >= 0) left.splice(k, 1); });
      m.val = m.score;
      if(L.leave && bagN) m.val += L.leave * leaveVal(left) * (bagN < 7 ? 0.5 : 1);
      if(L.end && !bagN){ const mine = left.reduce((a, t) => a + (PTS[t] || 0), 0); m.val += left.length ? -2 * mine : 2 * oppPts; }
    });
    moves.sort((a, b) => a.val - b.val || a.score - b.score);
    // 💀: a poor best play and a bad rack → swap instead (only with 7+ tiles in the bag)
    if(L.swap && bagN >= R.exchangeMin && moves.length){ const b = moves[moves.length - 1], keep = leaveVal(rack.filter(x => smartSwap(P).indexOf(x.id) < 0).map(x => x.t)); if(b.val < 10 && keep > b.val + 2) return []; }
    return moves;
  };
  const _chooseMove = chooseMove; chooseMove = function(moves, strength){
    if(!(G && G.full && BOTLV != null)) return _chooseMove.apply(this, arguments);
    const L = MUNCH_LV[BOTLV] || MUNCH_LV[3];
    if(strength >= 0.3 && L.top && moves.length) return moves[moves.length - 1 - rnd(Math.min(L.top, moves.length))];   // 🌋 one of its best few
    return _chooseMove(moves, strength >= 0.3 ? L.pick : strength);   // 📡 a dropped player's stand-in (0.3) stays easy
  };
  window.lcMunchSetup = P => { BOTLV = P && P.bot && P.blvl != null ? P.blvl : P ? 3 : null; };   // tests + botTurn
  window.lcMunchMoves = (rack, lv, ms) => { const T = munchTrie(lv); return T ? munchMoves(rack, T, ms || 800) : []; };
  const _botTurn = botTurn; botTurn = function(){
    if(!(G && G.full)) return _botTurn.apply(this, arguments);
    window.lcMunchSetup(cur()); try{ return _botTurn.apply(this, arguments); } finally { BOTLV = null; }
  };

  const _endTurn = endTurn; endTurn = function(){
    if(!G || !G.full) return _endTurn.apply(this, arguments);
    if(G.over || (G.lx && G.lx.role === 'guest')) return;
    G.zeros = G.zeros || []; G.zeros.push(G.turnScore || 0); G.turnScore = 0;
    if(!G.trial && BR.zeroRun(G.zeros, RULE)) return finishFull('zero');
    G.cur = (G.cur + 1) % G.players.length;
    beginTurn(false);
  };
  const _passDevice = passDevice; passDevice = function(P){
    if(!G || !G.full) return _passDevice.apply(this, arguments);
    G.clock.pause(); _passDevice.apply(this, arguments);
    const go = $('pass-go'), was = go && go.onclick; if(go) go.onclick = e => { if(was) was(e); if(G && G.clock && !G.over) G.clock.resume(); };
  };
  const _pauseGame = pauseGame; pauseGame = function(){ _pauseGame.apply(this, arguments); if(G && G.full && G.clock) G.clock.pause(); };
  const _resume = resume; resume = function(){ _resume.apply(this, arguments); if(G && G.full && G.clock && !G.over && $('sheet').classList.contains('hidden') && !document.querySelector('.br-sheet')) G.clock.resume(); };
  const _leavePlay = leavePlay; leavePlay = function(){
    if(!G || !G.full || G.over) return _leavePlay.apply(this, arguments);
    pauseGame();
    UI.confirm({icon: '◀', title: 'Leave this match?', body: 'It is saved — 📕 Full rules → ⏩ Continue brings it back.', okText: 'Leave', cancelText: 'Keep playing'}).then(ok => { if(ok){ saveNow(); G.clock.stop(); backToMenu(); } else resume(); });
  };
  const _finishGame = finishGame; finishGame = function(why, bad){ if(G && G.full) return finishFull(why === 'out' ? 'out' : 'zero', G.cur); return _finishGame.apply(this, arguments); };

  /* 🎲 who starts: each player draws a tile (blank > A … Z), ties draw again */
  function drawFirst(){
    G.drawn = true; G.zeros = []; let draws, w = -1, guard = 0;
    do { draws = G.players.map(() => G.bag[rnd(G.bag.length)].t); w = BR.firstPlayer(RULE, draws); } while(w < 0 && ++guard < 30);
    if(w < 0) w = 0;
    const lbl = t => t === '?' ? '★ blank' : t;
    const s = document.createElement('div'); s.className = 'br-sheet';
    s.innerHTML = '<div class="br-card"><div class="br-big">🎲</div><h2>Who starts?</h2><div class="br-note">Each player draws one tile — closest to A starts (a ★ blank beats A).</div>' +
      G.players.map((P, k) => '<div class="br-eq">' + (k === w ? '👑 ' : '') + UI.esc(P.name) + ' drew <b>' + UI.esc(lbl(draws[k])) + '</b></div>').join('') +
      '<button class="br-go" type="button" data-sound="pop">▶ ' + UI.esc(G.players[w].name) + ' starts</button></div>';
    document.body.appendChild(s);
    s.querySelector('.br-go').onclick = () => { s.remove(); G.cur = w; renderScores(); goTurn(true); };
  }

  /* 💾 save / resume */
  function saveNow(){
    if(!G || !G.full || G.over || G.lx) return;
    BR.saveMatch(matchKey(), {v: 1, mid: MID, cup: CUPM, theme: G.theme, cur: G.cur, zeros: G.zeros, clock: G.clock.save(), cells: G.cells.map(c => c ? {as: c.as, pts: c.pts, blank: !!c.blank, by: c.by} : null),
      bag: G.bag.map(x => x.t), players: G.players.map(P => ({name: P.name, bot: !!P.bot, blvl: P.blvl, rack: P.rack.map(x => x.t), score: P.score, eqs: P.eqs, best: P.best, bingos: P.bingos, lostCh: P.lostCh || 0}))});
  }
  function applyResume(sv){
    G.cells = sv.cells.map(c => c ? Object.assign({fresh: false}, c) : null);
    G.bag = sv.bag.map(t => ({id: ++TILE_ID, t}));
    sv.players.forEach((p, k) => { const P = G.players[k]; if(!P) return; Object.assign(P, {score: p.score, eqs: p.eqs, best: p.best, bingos: p.bingos, lostCh: p.lostCh || 0}); P.rack = p.rack.map(t => ({id: ++TILE_ID, t})); });
    G.cur = sv.cur; G.zeros = sv.zeros || []; G.clock.load(sv.clock); G.last = [];
    paintAll(); renderScores(); updateScores(); showBanner('⏩ Match continues', 'gold');
  }

  /* 🏁 the end: rack out (+ the other rack, they lose it) · 6 zero turns / time (each loses own rack) · overtime −10 a started minute */
  function finishFull(why, who){
    if(!G || G.over) return;
    const g = G; g.over = true; g.busy = false; g.clock.stop(); clearInterval(timerId); closeSheet(); dragAbort();
    try{ cheerEnd(why); }catch(e){}
    try{ saveJournal(g); hideCard(true); }catch(e){}
    BR.clearMatch(matchKey());
    const racks = g.players.map(P => P.rack.reduce((a, x) => a + tileVal(x.t), 0)), base = g.players.map(P => P.score);
    const end = BR.endScores(RULE, {scores: base, racks, out: why === 'out' ? who : -1});
    const pen = g.players.map((P, k) => g.clock.penalty(k));
    g.players.forEach((P, k) => { P.endScore = end[k] - pen[k]; P.rackPts = end[k] - base[k]; P.pen = pen[k]; });
    let tourNote = ''; const cupM = CUPM;   // 🏆 bg-4: 🧑 My Ladder (+ 👨‍👩‍👧 the Cup)
    try{ tour(); g.ladder = BR.tour.report({id: MID || newMid(), cup: !!cupM, p: g.players.map(P => ({name: P.name, bot: !!P.bot, blvl: P.blvl, score: P.endScore}))}); tourNote = BR.tour.note(g.ladder);
      if(cupM){ const r = BR.tour.cupRecord(cupM.id, cupM.a, cupM.b, g.players[0].endScore, g.players[1].endScore); if(r){ g.cupRes = r; tourNote += cupLine(r); } } }catch(e){}
    const order = g.players.slice().sort((a, b) => b.endScore - a.endScore), top = order[0].endScore, winners = order.filter(P => P.endScore === top);
    const me = g.players.find(P => P.name === S.player && !P.bot), meWon = me && winners.indexOf(me) >= 0 && winners.length === 1;
    g.fullWin = {draw: winners.length > 1, name: winners[0].name, bot: !!winners[0].bot, me: !!meWon, scores: order.map(P => [P.name, P.endScore, !!P.bot])};   // WordBoardWorld's guild scroll reads this
    try{ window.dispatchEvent(new CustomEvent('br:matchend', {detail: Object.assign({game: GAME_ID, why, cup: !!cupM, done: !!(g.cupRes && g.cupRes.cup.done)}, g.fullWin)})); }catch(e){}   // 🏆 bg-5: 💥 / 📣 / 🎬 hook
    const title = winners.length > 1 ? 'A draw!' : winners[0].bot ? BOT_NAME + ' won' : winners[0].name + ' wins!';
    if(meWon || (!winners[0].bot && g.L.together)) UISound.did('win', {or: 'success'}); else UISound.did('lose', {or: 'pop'}); say(title);
    if(g.cupRes && g.cupRes.cup.done) setTimeout(() => confetti(['🏆', '⭐', '🎉', '👑'], 48), 1500);   // 🏆 bg-4 the Cup is won
    if(!winners[0].bot) confetti(['🔤', '⭐', '🎉', '🏆', '📜'], 36);
    const whyTxt = {out: '🏁 ' + (g.players[who] ? g.players[who].name : '') + ' played the last tile', zero: '🏁 6 turns in a row with no points', time: '⏱️ ' + (g.players[who] ? g.players[who].name : '') + ' went 5 minutes over time'}[why] || '🏁';
    setTimeout(() => {
      if(G !== g) return;
      GF.result({wrap: $('result'), card: $('result-card'), win: !!meWon || (!winners[0].bot && g.L.together), icon: winners[0].bot ? BOT_FACE : '🏆', title, sub: whyTxt,
        stats: [['⏱', fmt(elapsed())], ['✏️', g.players.map(P => P.eqs).join(' – ') + ' words']], buddy: !winners[0].bot ? {name: winners[0].name, av: myAvatar(winners[0].name)} : null, confetti: false,
        levels: () => backToMenu(), levelsText: '🎚️ Levels', again: () => cupM ? openCup() : startFull(null), againText: cupM ? '🏆 Back to the Cup' : '🔁 New match', extra: [{text: '🪜 Ladder', fn: () => openLadder()}, {text: '🕹️ Gameroom', fn: () => goGameroom()}]});
      b3More('<div class="standings full-std">' + order.map((P, k) => '<div class="' + (P.endScore === top ? 'win' : '') + '"><span>' + ['🥇', '🥈'][k] + ' ' + UI.esc(P.bot ? BOT_FACE + ' ' + P.name : P.name) + '</span><span>' + P.endScore + '</span></div>' +
        '<div class="fs-row"><span>board ' + P.score + (P.rackPts ? ' · tiles ' + (P.rackPts > 0 ? '+' : '') + P.rackPts : '') + (P.pen ? ' · ⏱ −' + P.pen : '') + (P.lostCh ? ' · ⚖️ −' + (P.lostCh * R.challengePen) : '') + '</span><span>⚡ best ' + P.best + (P.bingos ? ' · 🌟 ' + P.bingos : '') + '</span></div>').join('') + '</div>' +
        tourNote);
      b3Done(g);
    }, 1400);
  }
  window.lcFinishFull = finishFull;

  /* 📖 the Lettercraft rule book (EN ⇄ ไทย) — WordBoardWorld calls it the 📜 Guild Book */
  function openBook(){
    BR.book({title: 'The Guild Book', icon: '📜', lang: (S.settings && /th/i.test(S.settings.lang || '')) ? 'th' : 'en', pages: [
      {icon: '📕', en: {h: 'The big table', p: ['2 players · 15 × 15 board · 100 letter tiles · 7 in your hand.', 'Make words crossword-style: across (left to right) or down (top to bottom). The first word must cover the ⭐ in the middle.']},
        th: {h: 'โต๊ะใหญ่', p: ['ผู้เล่น 2 คน · กระดาน 15 × 15 · ตัวอักษร 100 ตัว · ในมือ 7 ตัว', 'ต่อคำแบบครอสเวิร์ด แนวนอน (ซ้ายไปขวา) หรือแนวตั้ง (บนลงล่าง) คำแรกต้องวางทับ ⭐ ตรงกลาง']}},
      {icon: '🔤', en: {h: 'The tiles', p: ['98 letters + 2 ★ blanks. The number on a tile is its points: E = 1 … Q and Z = 10.', 'A ★ blank can be any letter you choose, it stays that letter, and it scores 0.']},
        th: {h: 'ตัวอักษร', p: ['ตัวอักษร 98 ตัว + ตัวว่าง ★ 2 ตัว ตัวเลขบนตัวอักษรคือคะแนน: E = 1 … Q และ Z = 10', 'ตัวว่าง ★ เป็นตัวอะไรก็ได้ที่เลือก แล้วเปลี่ยนไม่ได้ และได้ 0 คะแนน']}},
      {icon: '🧩', en: {h: 'Placing', p: ['All your new tiles go in ONE line, with no gaps, and must join the tiles already on the board.', 'Every line of 2+ letters your tiles touch must be a word — the main word AND every crossing word.']},
        th: {h: 'การวาง', p: ['ตัวใหม่ทั้งหมดต้องอยู่แถวเดียว ไม่เว้นช่อง และต้องต่อกับตัวที่อยู่บนกระดาน', 'ทุกแถวที่มีตั้งแต่ 2 ตัวขึ้นไปต้องเป็นคำ ทั้งคำหลักและทุกคำที่ตัดผ่าน']},
        tryit: [{tiles: ['C', 'A', 'T', 'S'], ok: true, why: 'one line, a real word', whyTh: 'แถวเดียว เป็นคำจริง'}, {tiles: ['C', 'A', '·', 'S'], ok: false, why: 'a gap in the line', whyTh: 'มีช่องว่างในแถว'}]},
      {icon: '🟥', en: {h: 'Scoring', p: ['Squares count only on the turn you cover them: ×2 / ×3 letter first, add the word, then ×2 / ×3 word (⭐ = ×2 word).', 'Every word your tiles make scores. All 7 tiles in one turn = +50.']},
        th: {h: 'การนับคะแนน', p: ['ช่องพิเศษนับเฉพาะตาที่วางทับ: คูณตัวอักษรก่อน รวมทั้งคำ แล้วค่อยคูณทั้งคำ (⭐ = คูณคำ ×2)', 'ทุกคำที่เกิดจากตัวใหม่ได้คะแนน วางครบ 7 ตัวในตาเดียว +50']}},
      {icon: '📚', en: {h: 'The word book', p: ['Words come from ENABLE, a free public word list (172 823 words). No names, no short forms, no hyphens.', 'Odd words count too — if it is in the book, it is a word.']},
        th: {h: 'สมุดคำศัพท์', p: ['คำศัพท์มาจาก ENABLE รายการคำศัพท์สาธารณะ (172,823 คำ) ไม่มีชื่อเฉพาะ ไม่มีคำย่อ ไม่มีขีด', 'คำแปลก ๆ ก็นับ ถ้าอยู่ในสมุดก็เป็นคำ']},
        tryit: [{tiles: ['Q', 'A', 'T'], ok: true, why: 'QAT is in the book', whyTh: 'QAT อยู่ในสมุด'}, {tiles: ['Z', 'E', 'N'], ok: false, why: 'ZEN is not in ENABLE', whyTh: 'ZEN ไม่อยู่ใน ENABLE'}]},
      {icon: '⚖️', en: {h: 'Challenge', p: ['Words are not checked when you press the clock. The other player may tap ⚖️ Challenge before their move.', 'A word not in the book: tiles go back, 0 points, turn lost. All words in the book: the play stays and the challenger loses 5 points. ' + BOT_NAME + ' always checks.']},
        th: {h: 'การแย้ง (ชาเลนจ์)', p: ['ตอนกดนาฬิกาเกมยังไม่ตรวจคำ อีกฝ่ายกด ⚖️ ชาเลนจ์ได้ก่อนเริ่มตาของตัวเอง', 'ถ้ามีคำที่ไม่อยู่ในสมุด: เก็บตัวอักษรคืน ได้ 0 เสียตา ถ้าทุกคำอยู่ในสมุด: อยู่ต่อ และคนที่แย้งเสีย 5 คะแนน ' + BOT_NAME + ' ตรวจทุกครั้ง']}},
      {icon: '⏱️', en: {h: 'Clock and the end', p: ['22 minutes each. Over time: −10 for every started minute; 5 minutes over ends the game.', 'Swap only while 7+ tiles are in the bag. The game ends when someone plays their last tile (they add the other rack, the other player loses it) or after 6 zero turns in a row (each loses their own rack).']},
        th: {h: 'นาฬิกาและการจบเกม', p: ['คนละ 22 นาที เกินเวลา −10 ทุกนาทีที่เริ่ม เกิน 5 นาทีเกมจบ', 'เปลี่ยนตัวอักษรได้เมื่อในถุงมี 7 ตัวขึ้นไป เกมจบเมื่อมีคนลงตัวสุดท้าย (บวกคะแนนตัวในมืออีกฝ่าย อีกฝ่ายลบเท่านั้น) หรือได้ 0 คะแนนติดกัน 6 ตา (ต่างคนต่างลบตัวในมือ)']}}
    ]});
  }
  window.lcOpenBook = openBook;
})();
