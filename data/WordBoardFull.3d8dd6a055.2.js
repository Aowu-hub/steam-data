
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
    UISound.play(meWon || (!winners[0].bot && g.L.together) ? 'success' : 'pop'); say(title);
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
