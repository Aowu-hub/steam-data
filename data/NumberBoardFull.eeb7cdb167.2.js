
(function(){
  if(typeof GAME_ID === 'undefined' || GAME_ID !== 'number-board' || !window.BoardRules) return;
  const BR = BoardRules, R = BR.RULES.amath;
  SHOW.pm = '+/−'; SHOW.md = '×/÷'; PTS.pm = 1; PTS.md = 1;
  const SEAT = ['#4DA3FF', '#FF6B9A'], BOTCOL = '#A78BFA';
  const BOT_LV = [['🌱', 0], ['🐣', 1], ['🔦', 2], ['⚡', 3], ['🌋', 4], ['💀', 5]];
  const FULL = {opp: 'bot', blvl: 3, friend: ''};
  try{ Object.assign(FULL, JSON.parse(localStorage.getItem('sp_numberboard_full:' + S.player) || '{}')); }catch(e){}

  /* ================= the rules: read a line the A-Math way ================= */
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while(b){ [a, b] = [b, a % b]; } return a || 1; };
  const fr = (n, d) => { if(d < 0){ n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; };
  const fAdd = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), fSub = (a, b) => fr(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
  const fMul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), fDiv = (a, b) => fr(a[0] * b[1], a[1] * b[0]);
  const fTxt = f => f[1] === 1 ? String(f[0]) : f[0] + '/' + f[1];
  const DIG = t => t.length === 1 && t >= '0' && t <= '9', BIG = t => /^\d\d$/.test(t), OP = t => '+-*/='.indexOf(t) >= 0;
  // toks → {ok, msg, text, value}. Minus: binary, or unary at the very start / right after '=' (guide §5).
  function readFull(toks){
    const items = [], text = toks.map(t => show(t)).join(' ');
    const bad = msg => ({ok: false, msg, text});
    let k = 0;
    while(k < toks.length){
      const t = toks[k], prev = items[items.length - 1];
      if(OP(t)){
        const unary = t === '-' && (!prev || prev.op === '=');
        if(unary){
          const nx = toks[k + 1];
          if(nx == null || OP(nx)) return bad('A minus needs a number right after it');
          if(nx === '0' && !(toks[k + 2] && DIG(toks[k + 2]))) return bad('−0 is not allowed');
          items.push({neg: true}); k++; continue;
        }
        if(!prev) return bad(t === '+' ? 'No + at the start — only a minus can start a line' : 'A line can\'t start with ' + show(t));
        if(prev.op || prev.neg) return bad(prev.op === '=' && t === '+' ? 'No + right after = (only a minus can go there)' : 'Two signs side by side (' + show(prev.op || '-') + ' ' + show(t) + ')');
        items.push({op: t}); k++; continue;
      }
      // a number: a run of 1–3 digit tiles, or ONE 10–20 tile
      if(prev && prev.n !== undefined) return bad('A 10–20 tile can\'t touch another number');
      let s = '', big = false;
      if(BIG(t)){ s = t; big = true; k++; if(k < toks.length && !OP(toks[k])) return bad('A 10–20 tile can\'t touch another number'); }
      else { while(k < toks.length && DIG(toks[k])){ s += toks[k]; k++; } if(k < toks.length && BIG(toks[k])) return bad('A 10–20 tile can\'t touch another number'); }
      if(s.length > 3) return bad('Numbers can have up to 3 digits');
      if(!big && s.length > 1 && s[0] === '0') return bad('A number can\'t start with 0');
      let v = Number(s); if(prev && prev.neg){ items.pop(); v = -v; }
      items.push({n: s, v});
    }
    const last = items[items.length - 1];
    if(!last || last.op || last.neg) return bad('A line can\'t end with a sign');
    if(!items.some(it => it.op === '=')) return bad('Every line needs an =');
    const sides = [[]]; items.forEach(it => { if(it.op === '=') sides.push([]); else sides[sides.length - 1].push(it); });
    const vals = [];
    for(const sd of sides){
      if(!sd.length) return bad('Something is missing next to =');
      const v = [[sd[0].v, 1]], o = [];
      for(let q = 1; q < sd.length; q += 2){
        const op = sd[q].op, b = [sd[q + 1].v, 1];
        if(op === '*' || op === '/'){ const a = v.pop(); if(op === '/' && !b[0]) return bad('You can\'t divide by 0'); v.push(op === '*' ? fMul(a, b) : fDiv(a, b)); }
        else { o.push(op); v.push(b); }
      }
      let r = v[0]; o.forEach((op, q) => { r = op === '+' ? fAdd(r, v[q + 1]) : fSub(r, v[q + 1]); });
      vals.push(r);
    }
    if(vals.some(x => x[0] !== vals[0][0] || x[1] !== vals[0][1])) return bad('The sides make ' + vals.map(fTxt).join(' and ') + ' — not equal');
    return {ok: true, text, value: fTxt(vals[0])};
  }
  // judge for full rules. lenient = score it even when the maths is wrong (the other player may challenge).
  function judgeFull(pend, rackSize, lenient){
    const no = msg => ({ok: false, structural: true, msg});
    if(!pend.length) return no('Put some tiles on the board first');
    const N = G.N, extra = new Map(pend.map(p => [p.i, p.t])), rows = new Set(pend.map(p => (p.i / N) | 0)), cols = new Set(pend.map(p => p.i % N));
    if(rows.size > 1 && cols.size > 1) return no('New tiles must be in one line (across or down)');
    let dir = rows.size === 1 && pend.length > 1 ? 'across' : cols.size === 1 && pend.length > 1 ? 'down' : null;
    if(!dir) dir = lineThrough(pend[0].i, 'across', extra).length >= lineThrough(pend[0].i, 'down', extra).length ? 'across' : 'down';
    const main = lineThrough(pend[0].i, dir, extra);
    if(pend.some(p => main.indexOf(p.i) < 0)) return no('Leave no gaps between your tiles');
    const empty = G.cells.every(c => !c), mid = ((N - 1) / 2) * N + (N - 1) / 2;
    if(empty){ if(!extra.has(mid)) return no('The first line must cover the ⭐'); }
    else if(!pend.some(p => { const r = (p.i / N) | 0, q = p.i % N; return [[r - 1, q], [r + 1, q], [r, q - 1], [r, q + 1]].some(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && G.cells[a * N + b]); })) return no('Join your line to a tile on the board');
    if(main.length < 3) return no('A line needs at least 3 tiles, like 4 = 4');
    const lines = [main]; pend.forEach(p => { const cr = lineThrough(p.i, dir === 'across' ? 'down' : 'across', extra); if(cr.length > 1) lines.push(cr); });
    const out = []; let score = 0, wrong = null;
    for(const ln of lines){
      const res = readFull(ln.map(i => extra.has(i) ? extra.get(i) : G.cells[i].as));
      if(!res.ok && !wrong) wrong = {msg: (ln !== main ? 'Crossing line: ' : '') + res.msg, text: res.text, cells: ln};
      let s = 0, mult = 1;
      ln.forEach(i => { const p = extra.has(i) ? pend.find(q => q.i === i) : null, pt = p ? (p.blank ? 0 : p.dual ? 1 : (PTS[p.t] || 0)) : G.cells[i].pts, pr = p ? G.prem[i] : '';
        s += pt * (pr === '2t' ? 2 : pr === '3t' ? 3 : 1); if(pr === '2e' || pr === 'star') mult *= 2; if(pr === '3e') mult *= 3; });
      s *= mult; score += s; out.push({cells: ln, text: res.text, score: s});
    }
    const bingo = pend.length >= R.rack && rackSize >= R.rack; if(bingo) score += R.bingo;
    if(wrong && !lenient) return {ok: false, msg: wrong.msg, text: wrong.text, cells: wrong.cells};
    return {ok: !wrong, wrong, lines: out, score, bingo, dir, text: out[0].text};
  }
  window.nbReadFull = readFull;   // tests

  /* ================= wraps ================= */
  const _judge = judge; judge = function(pend, rackSize){ return G && G.full ? judgeFull(pend, rackSize, false) : _judge(pend, rackSize); };
  const _makeBag = makeBag; makeBag = function(cfg){
    if(!cfg.full) return _makeBag(cfg);
    const bag = [], add = (t, k) => { for(let i = 0; i < k; i++) bag.push(t); };   // guide §2: 100 tiles
    [5, 6, 6, 5, 5, 4, 4, 4, 4, 4].forEach((k, d) => add(String(d), k));
    add('10', 2); for(let v = 11; v <= 20; v++) add(String(v), v === 12 ? 2 : 1);
    add('+', 4); add('-', 4); add('pm', 5); add('*', 4); add('/', 4); add('md', 4); add('=', 11); add('?', 4);
    return shuffle(bag.map(t => ({id: ++TILE_ID, t})));
  };
  window.nbPickDual = function(kind, done){
    const two = kind === 'pm' ? ['+', '-'] : ['*', '/'], card = $('sheet-card');
    card.innerHTML = '<h2>' + show(kind) + ' tile</h2><div class="lbl">Which one? It stays that way for the rest of the game.</div><div class="nbf-dual">' + two.map(t => '<button type="button" data-t="' + t + '">' + show(t) + '</button>').join('') + '</div><button class="btn soft sp-btn sp-secondary" id="du-x">Cancel</button>';
    card.querySelectorAll('.nbf-dual button').forEach(b => b.onclick = () => { closeSheet(); done(b.dataset.t); });
    $('du-x').onclick = closeSheet; coverOff(); $('sheet').classList.remove('hidden');
  };

  // the 📕 card on the setup page (after the 6 levels, before 👨‍👩‍👧)
  const _renderLevels = renderLevels; renderLevels = function(){
    _renderLevels.apply(this, arguments);
    const box = $('level-list'), tg = $('together-card'); if(!box || $('full-card')) return;
    const f = document.createElement('button'); f.className = 'pick lvl together'; f.id = 'full-card'; f.setAttribute('data-sound', 'pop');
    const saved = BR.loadMatch(myKey());
    let tl = ''; try{ tour(); const L = BR.tour.lad(S.player), c = BR.tour.cupNow(), h = BR.tour.cupHist()[0]; tl = (L.n ? '🪜 ' + BR.tour.TOUR.ranks[BR.tour.rankOf(L.r)][1] + ' ' + L.r : '') + (c && !c.done ? ' · 🏆 Cup on' : h ? ' · 🏆 ' + h.win : ''); tl = tl.replace(/^ · /, ''); }catch(e){}   // 🏆 bg-4
    f.innerHTML = '<div class="big">📕</div><div class="nm">Full rules</div><div class="lives">A-Math · 15 × 15 · 100 tiles · ⏱️ 22 min</div><div class="sub">' + (saved ? '⏩ A match is waiting — continue it' : 'The real tournament game — grown-up rules') + '</div>' + (tl ? '<div class="lives">' + UI.esc(tl) + '</div>' : '');
    f.onclick = openFull; box.insertBefore(f, tg || null);
  };
  /* 🏆 bg-4: 🧑 My Ladder + 👨‍👩‍👧 Family Cup (BoardRules BR.tour). A Cup match saves under 'numberboard:cup' (CUPM = {id, a, b} of the Cup), a match id (MID) makes a result count once. */
  let CUPM = null, CUPSEATS = null, MID = '';
  function myKey(){ return 'numberboard:' + (S.player || ''); }
  function matchKey(){ return CUPM ? 'numberboard:cup' : myKey(); }
  const newMid = () => 'm' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function tour(){ return BR.tour.setup({game: GAME_ID, settings: () => S.settings, players: () => (S.players || []).map(p => p.Name), me: () => S.player, title: 'Algebros', cupName: 'Weigh-Off Cup', icon: '⚖️',
    botName: BOT_NAME, botFace: BOT_FACE, botLevels: BOT_LV.map(([e, i]) => [e, LEVELS[i].name]), drawAv: (cv, n) => drawPreviewCanvas(cv, myAvatar(n), {name: n, t: 1}),
    play: (A, B, info) => { closeSheet(); $('sheet-card').classList.remove('nbf-sheet'); BR.clearMatch('numberboard:cup'); CUPM = info; CUPSEATS = [A, B]; startFull(null); },
    saved: () => BR.loadMatch('numberboard:cup'), resume: () => { const sv = BR.loadMatch('numberboard:cup'); if(sv){ closeSheet(); $('sheet-card').classList.remove('nbf-sheet'); CUPM = sv.cup; CUPSEATS = null; startFull(sv); } }}); }
  const openCup = () => { tour().cup(); }, openLadder = n => { tour().ladder(n || S.player); };
  function tourChips(){
    tour(); const L = BR.tour.lad(S.player), R = BR.tour.TOUR.ranks[BR.tour.rankOf(L.r)], c = BR.tour.cupNow();
    return '<div class="opt-row" id="fu-tour"><button class="o" id="fu-lad" type="button">🪜 My Ladder' + (L.n ? ' · ' + R[1] + ' ' + L.r : '') + '</button><button class="o" id="fu-cup" type="button">🏆 ' + UI.esc(BR.tour && c && !c.done ? 'Weigh-Off Cup · on' : 'Family Cup') + '</button></div>';
  }
  function cupLine(r){ const c = r.cup, nm = i => (c.seats[i].bot ? BOT_FACE + ' ' : '') + c.seats[i].name;
    if(c.done && c.win >= 0) return '<div class="br-lad-note">🏆 <b>' + UI.esc(nm(c.win)) + ' wins the Weigh-Off Cup!</b></div>';
    const nx = BR.tour.cupModel.cupNext(c); return '<div class="br-lad-note">🏆 Weigh-Off Cup: result saved' + (nx ? ' · next: <b>' + UI.esc(nm(nx.a)) + '</b> vs <b>' + UI.esc(nm(nx.b)) + '</b>' : '') + '</div>'; }
  function saveFull(){ try{ localStorage.setItem('sp_numberboard_full:' + S.player, JSON.stringify(FULL)); }catch(e){} }

  function openFull(){
    CUPM = null; CUPSEATS = null;   // 🏆 bg-4: this sheet = your own match
    const saved = BR.loadMatch(matchKey()), others = S.players.map(p => p.Name).filter(n => n !== S.player);
    if(FULL.opp === 'friend' && others.indexOf(FULL.friend) < 0) FULL.friend = others[0] || '';
    const draw = () => {
      const card = $('sheet-card'); card.classList.add('nbf-sheet');
      card.innerHTML = '<div class="big" style="font-size:2.4rem">📕</div><h2>Full rules · A-Math</h2>' +
        (saved ? '<button class="btn sp-btn sp-primary" id="fu-cont">⏩ Continue: ' + UI.esc(saved.players.map(p => p.name + ' ' + p.score).join(' · ')) + '</button>' : '') +
        '<div class="lbl">Play against</div><div class="opt-row" id="fu-opp"><button class="o' + (FULL.opp === 'bot' ? ' on' : '') + '" data-o="bot">' + BOT_FACE + ' ' + BOT_NAME + '</button>' + (others.length ? '<button class="o' + (FULL.opp === 'friend' ? ' on' : '') + '" data-o="friend">👥 Family (pass the device)</button>' : '') + '</div>' +
        (FULL.opp === 'bot' ? '<div class="lbl">' + BOT_NAME + '\'s strength</div><div class="opt-row" id="fu-bot">' + BOT_LV.map(([e, i]) => '<button class="o' + (FULL.blvl === i ? ' on' : '') + '" data-b="' + i + '">' + e + ' ' + LEVELS[i].name + '</button>').join('') + '</div>'
          : '<div class="lbl">Who?</div><div class="opt-row" id="fu-fr">' + others.map(n => '<button class="o' + (FULL.friend === n ? ' on' : '') + '" data-n="' + UI.esc(n) + '"><canvas width="56" height="64"></canvas>' + UI.esc(n) + '</button>').join('') + '</div>') +
        tourChips() + '<div class="nbf-note">⏱️ 22 minutes each · ⚖️ plays are not checked — the other player may challenge · 💾 saved after every turn</div>' +
        '<div class="res-btns"><button class="btn sp-btn ' + (saved ? 'sp-secondary' : 'sp-primary') + '" id="fu-go">▶ ' + (saved ? 'New match' : 'Start') + '</button><button class="btn soft sp-btn sp-secondary" id="fu-book">📖 Rules</button><button class="btn soft sp-btn sp-secondary" id="fu-x">Cancel</button></div>';
      card.querySelectorAll('#fu-opp .o').forEach(b => b.onclick = () => { FULL.opp = b.dataset.o; saveFull(); draw(); });
      card.querySelectorAll('#fu-bot .o').forEach(b => b.onclick = () => { FULL.blvl = Number(b.dataset.b); saveFull(); draw(); });
      card.querySelectorAll('#fu-fr .o').forEach(b => { try{ drawPreviewCanvas(b.querySelector('canvas'), myAvatar(b.dataset.n), {name: b.dataset.n, t: 1}); }catch(e){} b.onclick = () => { FULL.friend = b.dataset.n; saveFull(); draw(); }; });
      if(saved) $('fu-cont').onclick = () => { closeSheet(); card.classList.remove('nbf-sheet'); startFull(saved); };
      $('fu-go').onclick = () => { if(FULL.opp === 'friend' && !FULL.friend) return; closeSheet(); card.classList.remove('nbf-sheet'); if(saved) BR.clearMatch(matchKey()); startFull(null); };
      $('fu-book').onclick = () => openBook();
      $('fu-lad').onclick = () => openLadder(); $('fu-cup').onclick = () => openCup();   // 🏆 bg-4
      $('fu-x').onclick = () => { card.classList.remove('nbf-sheet'); closeSheet(); };
    };
    draw(); coverOff(); $('sheet').classList.remove('hidden');
    try{ if(!localStorage.getItem('sp_numberboard_book:' + S.player)){ localStorage.setItem('sp_numberboard_book:' + S.player, '1'); openBook(); } }catch(e){}
  }

  let RESUME = null;
  function fullLevel(saved){
    const seats = saved ? saved.players.map(p => ({name: p.name, bot: p.bot, blvl: p.blvl}))
      : CUPSEATS ? CUPSEATS.map(s => s.bot ? {name: BOT_NAME, bot: true, blvl: s.blvl} : {name: s.name})   // 🏆 bg-4 a Cup match
      : FULL.opp === 'friend' ? [{name: S.player}, {name: FULL.friend}] : [{name: S.player}, {name: BOT_NAME, bot: true, blvl: FULL.blvl}];
    const two = seats.every(s => !s.bot);
    return {name: 'Full rules', emoji: '📕', n: 15, nums: 20, ops: ['+', '-', '*', '/'], blanks: 4, rounds: 9999, bot: 0.8, hints: 0, check: 'none', full: true, together: two, seats, prem: BR.board('amath')};
  }
  function startFull(saved){
    MID = saved && saved.mid || newMid();   // 🏆 bg-4
    RESUME = saved; startGame(fullLevel(saved)); }

  // after every startGame: dress the play screen for full rules (or undress it)
  const CHECK0 = {};
  /* 🔁 full rules have no rounds: keep the round chip hidden (BAR.round re-creates it each turn) */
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
    G.clock = BR.clock({rule: 'amath', players: G.players.map((P, k) => ({name: P.name, col: P.bot ? BOTCOL : SEAT[k]})), onOverMax: i => { if(G && G.full && !G.over) finishFull('time', i); }});
    BAR.custom('brclock', G.clock.node); BAR.hide('brclock', false); BAR.fit && BAR.fit();
  }
  function tileVal(t){ return t === '?' ? 0 : t === 'pm' || t === 'md' ? 1 : (PTS[t] || 0); }

  const _beginTurn = beginTurn; beginTurn = function(first){
    if(!G || !G.full) return _beginTurn.apply(this, arguments);
    if(!G.clock) mkClock();
    if(RESUME){ applyResume(RESUME); RESUME = null; G.drawn = true; }
    if(!G.drawn) return drawFirst();
    const T = G.trial;
    if(T && !T.done && T.by !== G.cur && cur().bot){   // 🤖 the robot always checks a play — and challenges a wrong one
      T.done = true;
      if(!T.ok){ G.clock.pause(); setMsg('⚖️ ' + THEMES[G.theme].bot + ' ' + BOT_NAME + ' challenges!', 'bad');
        BR.verdict({ok: false, text: T.text, who: G.players[T.by].name, by: BOT_NAME, note: (T.wrong && T.wrong.msg ? T.wrong.msg + '. ' : '') + G.players[T.by].name + ' scores 0 and loses the turn — the tiles go back.'}).then(() => { undoTrial(); if(!afterTrial()) goTurn(first); });
        return; }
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
    const acts = $('acts'), host = document.createElement('div'); host.id = 'nbf-trial';
    acts.style.display = 'none'; acts.parentNode.insertBefore(host, acts);
    setMsg('⚖️ First: is ' + UI.esc(G.players[T.by].name) + '\'s play right?', '');
    const close = () => { host.remove(); acts.style.display = ''; };
    BR.trial(host, {who: G.players[T.by].name, col: G.players[T.by].bot ? '#7A5CFA' : SEAT[T.by], text: T.text, pts: T.score, by: cur().name,
      onChallenge: () => { G.clock.pause(); T.done = true;
        BR.verdict({ok: T.ok, text: T.text, who: G.players[T.by].name, by: cur().name,
          note: T.ok ? G.players[T.by].name + '\'s play stays (' + T.score + ' pts). A-Math challenges are free — no points lost.' : (T.wrong && T.wrong.msg ? T.wrong.msg + '. ' : '') + G.players[T.by].name + ' scores 0 and loses the turn — the tiles go back.'})
          .then(() => { close(); if(!T.ok) undoTrial(); if(afterTrial()) return; G.clock.resume(); setMsg('Tap a tile, then a square', ''); renderRack(false); saveNow(); }); },
      onAccept: () => { T.done = true; close(); if(afterTrial()) return; setMsg('Tap a tile, then a square', ''); saveNow(); }});
  }
  // after a trial: the play stood and was the last tile → game over; or 6 zero turns
  function afterTrial(){
    const T = G.trial; G.trial = null;
    if(T && T.ok && !G.players[T.by].rack.length && !G.bag.length){ finishFull('out', T.by); return true; }
    if(BR.zeroRun(G.zeros, 'amath')){ finishFull('zero'); return true; }
    return false;
  }
  function undoTrial(){
    const T = G.trial; if(!T) return; const P = G.players[T.by], s = T.snap;
    T.pend.forEach(p => { G.cells[p.i] = null; });
    P.rack = s.rack; G.bag = s.bag; P.score = s.score; P.eqs = s.eqs; P.best = s.best; P.bingos = s.bingos;
    G.zeros[G.zeros.length - 1] = 0; G.last = []; T.ok = false;
    paintAll(); updateScores(); showBanner('↩️ ' + P.name + '\'s tiles go back', 'bad'); UISound.play('error');
  }

  const _commit = commit; commit = function(P, pend, j){
    if(!G || !G.full) return _commit.apply(this, arguments);
    const snap = {rack: P.rack.slice(), bag: G.bag.slice(), score: P.score, eqs: P.eqs, best: P.best, bingos: P.bingos};
    G.clock.pause();
    _commit.apply(this, arguments);
    G.turnScore = j.score;
    G.trial = {by: G.cur, ok: j.ok !== false, wrong: j.wrong, text: j.lines.map(l => l.text).join(' · '), score: j.score, pend: pend.map(p => ({i: p.i})), snap};
    setMsg((P.bot ? THEMES[G.theme].bot + ' ' + BOT_NAME + ' played ' : '🕐 ') + '<b>' + G.trial.text + '</b> +' + j.score + (P.bot ? '' : ' — the other player may challenge'), P.bot ? 'bot' : '');
  };
  const _playMove = playMove; playMove = function(){
    if(!G || !G.full) return _playMove.apply(this, arguments);
    if(!canAct()) return;
    const P = cur(), j = judgeFull(G.pend, P.rack.length, true);
    if(j.structural){ G.pend.forEach(p => { p.state = 'bad'; }); paintAll(); setMsg('❌ ' + j.msg, 'bad'); UISound.play('error'); return; }
    commit(P, G.pend, j);
  };
  const _checkMove = checkMove; checkMove = function(loud){ if(G && G.full){ if(loud) UI.toast('📕 No ✅ Check in full rules — the other player may ⚖️ challenge'); return null; } return _checkMove.apply(this, arguments); };
  const _canAct = canAct; canAct = function(){ return _canAct.apply(this, arguments) && !(G && G.full && (document.getElementById('nbf-trial') || (G.trial && !G.trial.done && G.trial.by === G.cur))); };   // a trial to answer · or your own play still on the clock-press beat
  const _toggleSwap = toggleSwap; toggleSwap = function(){
    if(G && G.full && !G.swap && G.bag.length < R.exchangeMin){ UI.toast('🔁 Swap only while ' + R.exchangeMin + '+ tiles are in the bag'); return; }
    return _toggleSwap.apply(this, arguments);
  };
  // 🤖 a stuck robot keeps a playable core (one =, one sign, three small numbers) and swaps the rest — the full bag has no kind racks
  function smartSwap(P){
    const keep = new Set(), take = (f, k) => P.rack.filter(x => f(x.t) && !keep.has(x.id)).slice(0, k).forEach(x => keep.add(x.id));
    take(t => t === '=', 1); take(t => t === '+' || t === '-' || t === 'pm', 1); take(t => t === '?', 2);
    take(t => /^[1-9]$/.test(t) && Number(t) <= 6, 3);
    return P.rack.filter(x => !keep.has(x.id)).map(x => x.id);
  }
  window.nbSmartSwap = smartSwap;
  const _doSwap = doSwap; doSwap = function(P, ids){ if(G && G.full){ if(G.bag.length < R.exchangeMin) return; if(P.bot) ids = smartSwap(P); } return _doSwap.call(this, P, ids); };

  const _endTurn = endTurn; endTurn = function(){
    if(!G || !G.full) return _endTurn.apply(this, arguments);
    if(G.over || (G.lx && G.lx.role === 'guest')) return;
    G.zeros.push(G.turnScore || 0); G.turnScore = 0;
    if(!G.trial && BR.zeroRun(G.zeros, 'amath')) return finishFull('zero');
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

  /* 🎲 who starts: each player draws a tile (blank > 20 … 0 > signs), ties draw again */
  function drawFirst(){
    G.drawn = true; G.zeros = []; let draws, w = -1, guard = 0;
    do { draws = G.players.map(() => G.bag[rnd(G.bag.length)].t); w = BR.firstPlayer('amath', draws); } while(w < 0 && ++guard < 30);
    if(w < 0) w = 0;
    const lbl = t => t === '?' ? '★ blank' : show(t);
    const s = document.createElement('div'); s.className = 'br-sheet';
    s.innerHTML = '<div class="br-card"><div class="br-big">🎲</div><h2>Who starts?</h2><div class="br-note">Each player draws one tile — the highest starts (blank > 20 … 0 > signs).</div>' +
      G.players.map((P, k) => '<div class="br-eq' + (k === w ? '' : '') + '">' + (k === w ? '👑 ' : '') + UI.esc(P.name) + ' drew <b>' + UI.esc(lbl(draws[k])) + '</b></div>').join('') +
      '<button class="br-go" type="button" data-sound="pop">▶ ' + UI.esc(G.players[w].name) + ' starts</button></div>';
    document.body.appendChild(s);
    s.querySelector('.br-go').onclick = () => { s.remove(); G.cur = w; renderScores(); goTurn(true); };
  }

  /* 💾 save / resume */
  function saveNow(){
    if(!G || !G.full || G.over || G.lx) return;
    BR.saveMatch(matchKey(), {v: 1, mid: MID, cup: CUPM, theme: G.theme, cur: G.cur, zeros: G.zeros, clock: G.clock.save(), cells: G.cells.map(c => c ? {as: c.as, pts: c.pts, blank: !!c.blank, dual: !!c.dual, by: c.by} : null),
      bag: G.bag.map(x => x.t), players: G.players.map(P => ({name: P.name, bot: !!P.bot, blvl: P.blvl, rack: P.rack.map(x => x.t), score: P.score, eqs: P.eqs, best: P.best, bingos: P.bingos}))});
  }
  function applyResume(sv){
    G.cells = sv.cells.map(c => c ? Object.assign({fresh: false}, c) : null);
    G.bag = sv.bag.map(t => ({id: ++TILE_ID, t}));
    sv.players.forEach((p, k) => { const P = G.players[k]; if(!P) return; Object.assign(P, {score: p.score, eqs: p.eqs, best: p.best, bingos: p.bingos}); P.rack = p.rack.map(t => ({id: ++TILE_ID, t})); });
    G.cur = sv.cur; G.zeros = sv.zeros || []; G.clock.load(sv.clock); G.last = [];
    paintAll(); renderScores(); updateScores(); showBanner('⏩ Match continues', 'gold');
  }

  /* 🏁 the end: rack out (+2× the other rack) · 6 zero turns / time (each loses own rack) · overtime −10 a started minute */
  function finishFull(why, who){
    if(!G || G.over) return;
    const g = G; g.over = true; g.busy = false; g.clock.stop(); clearInterval(timerId); closeSheet(); dragAbort();
    try{ cheerEnd(why); }catch(e){}
    BR.clearMatch(matchKey());
    const racks = g.players.map(P => P.rack.reduce((a, x) => a + tileVal(x.t), 0)), base = g.players.map(P => P.score);
    const end = BR.endScores('amath', {scores: base, racks, out: why === 'out' ? who : -1});
    const pen = g.players.map((P, k) => g.clock.penalty(k));
    g.players.forEach((P, k) => { P.endScore = end[k] - pen[k]; P.rackPts = end[k] - base[k]; P.pen = pen[k]; });
    let tourNote = ''; const cupM = CUPM;   // 🏆 bg-4: 🧑 My Ladder (+ 👨‍👩‍👧 the Cup)
    try{ tour(); g.ladder = BR.tour.report({id: MID || newMid(), cup: !!cupM, p: g.players.map(P => ({name: P.name, bot: !!P.bot, blvl: P.blvl, score: P.endScore}))}); tourNote = BR.tour.note(g.ladder);
      if(cupM){ const r = BR.tour.cupRecord(cupM.id, cupM.a, cupM.b, g.players[0].endScore, g.players[1].endScore); if(r){ g.cupRes = r; tourNote += cupLine(r); } } }catch(e){}
    const order = g.players.slice().sort((a, b) => b.endScore - a.endScore), top = order[0].endScore, winners = order.filter(P => P.endScore === top);
    const me = g.players.find(P => P.name === S.player && !P.bot), meWon = me && winners.indexOf(me) >= 0 && winners.length === 1;
    const title = winners.length > 1 ? 'A draw!' : winners[0].bot ? BOT_NAME + ' wins' : winners[0].name + ' wins!';
    g.fullWin = {draw: winners.length > 1, name: winners[0].name, bot: !!winners[0].bot, me: !!meWon, scores: order.map(P => [P.name, P.endScore, !!P.bot])};   // 🏆 bg-5: NumberBoardWorld's weigh slip reads this
    try{ window.dispatchEvent(new CustomEvent('br:matchend', {detail: Object.assign({game: GAME_ID, why, cup: !!cupM, done: !!(g.cupRes && g.cupRes.cup.done)}, g.fullWin)})); }catch(e){}   // 🏆 bg-5: 💥 / 📣 / 🎬 hook
    UISound.play(meWon || (!winners[0].bot && g.L.together) ? 'success' : 'pop'); say(title);
    if(g.cupRes && g.cupRes.cup.done) setTimeout(() => confetti(['🏆', '⭐', '🎉', '👑'], 48), 1500);   // 🏆 bg-4 the Cup is won
    if(!winners[0].bot) confetti(['➗', '⭐', '🎉', '🏆'], 36);
    const whyTxt = {out: '🏁 ' + (g.players[who] ? g.players[who].name : '') + ' played the last tile', zero: '🏁 6 turns in a row with no points', time: '⏱️ ' + (g.players[who] ? g.players[who].name : '') + ' went 5 minutes over time'}[why] || '🏁';
    setTimeout(() => {
      if(G !== g) return;
      GF.result({wrap: $('result'), card: $('result-card'), win: !!meWon || (!winners[0].bot && g.L.together), icon: winners[0].bot ? THEMES[g.theme].bot : '🏆', title, sub: whyTxt,
        stats: [['⏱', fmt(elapsed())], ['✏️', g.players.map(P => P.eqs).join(' – ') + ' lines']], buddy: !winners[0].bot ? {name: winners[0].name, av: myAvatar(winners[0].name)} : null, confetti: false,
        levels: () => backToMenu(), levelsText: '🎚️ Levels', again: () => cupM ? openCup() : startFull(null), againText: cupM ? '🏆 Back to the Cup' : '🔁 New match', extra: [{text: '🪜 Ladder', fn: () => openLadder()}, {text: '🕹️ Gameroom', fn: () => goGameroom()}]});
      b3More('<div class="standings full-std">' + order.map((P, k) => '<div class="' + (P.endScore === top ? 'win' : '') + '"><span>' + ['🥇', '🥈'][k] + ' ' + UI.esc(P.name) + '</span><span>' + P.endScore + '</span></div>' +
        '<div class="fs-row"><span>board ' + P.score + (P.rackPts ? ' · tiles ' + (P.rackPts > 0 ? '+' : '') + P.rackPts : '') + (P.pen ? ' · ⏱ −' + P.pen : '') + '</span><span>⚡ best ' + P.best + (P.bingos ? ' · 🌟 ' + P.bingos : '') + '</span></div>').join('') + '</div>' +
        tourNote);
      b3Done(g);
    }, 1400);
  }
  window.nbFinishFull = finishFull;

  /* 📖 the Algebros club handbook (EN ⇄ ไทย) */
  function openBook(){
    BR.book({title: 'Algebros club handbook', icon: '➗', lang: (S.settings && /th/i.test(S.settings.lang || '')) ? 'th' : 'en', pages: [
      {icon: '📕', en: {h: 'The big table', p: ['2 players · 15 × 15 board · 100 tiles · 8 in your hand.', 'Make number lines crossword-style. Every line must be a true equation with at least one =.']},
        th: {h: 'โต๊ะใหญ่', p: ['ผู้เล่น 2 คน · กระดาน 15 × 15 · เบี้ย 100 ตัว · ในมือ 8 ตัว', 'ต่อสมการแบบครอสเวิร์ด ทุกแถวต้องเป็นสมการที่ถูกต้องและมี = อย่างน้อยหนึ่งตัว']}},
      {icon: '🧮', en: {h: 'The tiles', p: ['0–9 can join into numbers up to 3 digits (no 0 in front). 10–20 tiles stand alone.', '+/− and ×/÷ tiles: choose which one when you place it — it stays that way. ★ blank = any tile, 0 points.']},
        th: {h: 'ตัวเบี้ย', p: ['เลข 0–9 ต่อกันได้ไม่เกิน 3 หลัก (ห้ามขึ้นต้นด้วย 0) เบี้ย 10–20 ต้องอยู่เดี่ยว ๆ', 'เบี้ย +/− และ ×/÷ เลือกตอนวาง แล้วเปลี่ยนไม่ได้ ★ ตัวว่าง = เป็นอะไรก็ได้ ได้ 0 คะแนน']},
        tryit: [{tiles: ['1', '2', '+', '3', '=', '1', '5'], ok: true, why: '12 + 3 = 15', whyTh: '12 + 3 = 15'}, {tiles: ['1', '12', '=', '1', '12'], ok: false, why: '10–20 tiles never join', whyTh: 'เบี้ย 10–20 ต่อกับเลขอื่นไม่ได้'}]},
      {icon: '➖', en: {h: 'Minus rules', p: ['A minus can start a line, or sit right after = (that is the ONLY place two signs touch).', 'Never next to + − × ÷, never −0, never a + at the start.']},
        th: {h: 'กฎเครื่องหมายลบ', p: ['ลบวางต้นสมการได้ หรือต่อจาก = ได้ (เป็นที่เดียวที่เครื่องหมายติดกันได้)', 'ห้ามติดกับ + − × ÷ ห้าม −0 และห้ามขึ้นต้นด้วย +']},
        tryit: [{tiles: ['3', '−', '8', '=', '−', '5'], ok: true, why: 'minus right after =', whyTh: 'ลบต่อจาก ='}, {tiles: ['5', '+', '−', '3', '=', '2'], ok: false, why: 'two signs touch', whyTh: 'เครื่องหมายติดกัน'}, {tiles: ['−', '0', '+', '5', '=', '5'], ok: false, why: '−0 is not allowed', whyTh: 'ห้าม −0'}]},
      {icon: '➗', en: {h: 'Order and fractions', p: ['× and ÷ first, then + and −. No brackets.', 'Fractions are fine when both sides match: 1 ÷ 2 = 2 ÷ 4. Never divide by 0. Many = are fine: 2 + 3 = 5 = 10 ÷ 2.']},
        th: {h: 'ลำดับและเศษส่วน', p: ['คูณหารก่อน แล้วค่อยบวกลบ ไม่มีวงเล็บ', 'เศษส่วนได้ถ้าสองข้างเท่ากัน เช่น 1 ÷ 2 = 2 ÷ 4 ห้ามหารด้วย 0 มี = หลายตัวได้ เช่น 2 + 3 = 5 = 10 ÷ 2']},
        tryit: [{tiles: ['1', '÷', '2', '=', '2', '÷', '4'], ok: true, why: 'both make ½', whyTh: 'ทั้งสองข้างได้ ½'}, {tiles: ['5', '÷', '0', '=', '0'], ok: false, why: 'divide by 0', whyTh: 'หารด้วย 0'}]},
      {icon: '🟥', en: {h: 'Scoring', p: ['Squares count only on the turn you cover them. ×2 / ×3 tile first, then add the line, then ×2 / ×3 all.', 'Your new tiles score in every line they make. All 8 tiles in one turn = +40.']},
        th: {h: 'การนับคะแนน', p: ['ช่องพิเศษนับเฉพาะตาที่วางทับ คูณตัวเบี้ยก่อน รวมทั้งแถว แล้วค่อยคูณทั้งสมการ', 'เบี้ยใหม่นับทุกแถวที่มันอยู่ วางครบ 8 ตัวในตาเดียว +40']}},
      {icon: '⚖️', en: {h: 'Challenge', p: ['Plays are not checked when you press the clock. The other player may tap ⚖️ Challenge before their move.', 'Wrong play: tiles go back, 0 points, turn lost. Right play: it stays — A-Math challenges are free. The robot always checks.']},
        th: {h: 'การแย้ง (ชาเลนจ์)', p: ['ตอนกดนาฬิกาเกมยังไม่ตรวจ อีกฝ่ายกด ⚖️ ชาเลนจ์ได้ก่อนเริ่มตาของตัวเอง', 'ถ้าผิด: เก็บเบี้ยคืน ได้ 0 เสียตา ถ้าถูก: อยู่ต่อ ชาเลนจ์ฟรีไม่เสียคะแนน หุ่นยนต์ตรวจทุกครั้ง']}},
      {icon: '⏱️', en: {h: 'Clock and the end', p: ['22 minutes each. Over time: −10 for every started minute; 5 minutes over ends the game.', 'Swap only while 5+ tiles are in the bag. The game ends when someone plays their last tile (+2× the other rack) or after 6 zero turns in a row (each loses their own rack).']},
        th: {h: 'นาฬิกาและการจบเกม', p: ['คนละ 22 นาที เกินเวลา −10 ทุกนาทีที่เริ่ม เกิน 5 นาทีเกมจบ', 'เปลี่ยนเบี้ยได้เมื่อในถุงมี 5 ตัวขึ้นไป เกมจบเมื่อมีคนลงเบี้ยตัวสุดท้าย (+2 เท่าของเบี้ยอีกฝ่าย) หรือได้ 0 คะแนนติดกัน 6 ตา (ต่างคนต่างลบเบี้ยในมือ)']}}
    ]});
  }
  window.nbOpenBook = openBook;
})();
